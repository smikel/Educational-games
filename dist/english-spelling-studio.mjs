import { practiceRound } from './practice-round.mjs';
import { spellingStudioRound, setStamp, liftStamp, checkPrinting } from './english-spelling-studio-rounds.mjs';

const guides = {
  3:'A few letters can spell one sound. Try “igh” for the long i sound in kite.',
  4:'The vowel in day can be spelt “ai”. Keep those letters together and find the two word parts.',
  5:'The letters “ea” can sound like the vowel in me or bed. Use the sentence to work out the word.',
  6:'Sometimes “ch” spells the k sound. Check the letters and their sound, not just one or the other.'
};

export function mountSpellingStudio(host,{year=3,rng=Math.random,onRoundStart,onAttempt,onComplete}={}) {
  const doc = host.ownerDocument;
  const root = el('section','english-game spelling-studio-game');
  root.setAttribute('aria-label','Spelling Studio');
  let deck,index,firstTry;
  function el(tag,cls,text='') {
    const node = doc.createElement(tag);
    node.className = cls;
    node.textContent = text;
    return node;
  }
  function button(cls,label,run) {
    const b = el('button',cls,label);
    b.type = 'button';
    b.addEventListener('click',run);
    return b;
  }
  function focus(node) {
    node.tabIndex = -1;
    node.focus({preventScroll:true});
    const rect = node.getBoundingClientRect();
    if (rect.top<80 || rect.bottom>doc.documentElement.clientHeight-12) node.scrollIntoView({block:'start'});
  }
  function ink(word,letters) {
    const label = el('span','ss-ink');
    const start = word.indexOf(letters);
    label.append(word.slice(0,start),el('mark','',letters),word.slice(start+letters.length));
    label.setAttribute('aria-label',word);
    return label;
  }
  function printPair(task) {
    const ticket = el('div','ss-ticket');
    const arrow = el('span','ss-arrow','→');
    arrow.setAttribute('aria-hidden','true');
    ticket.append(ink(task.model,task.letters),arrow,ink(task.word,task.letters));
    return ticket;
  }
  function start() {
    if (!host.contains(root)) return;
    deck = practiceRound(() => spellingStudioRound(year,rng));
    index = firstTry = 0;
    onRoundStart?.();
    show();
  }
  function finish() {
    const total = deck.length-1;
    const heading = el('h2','',total+' labels printed!');
    const card = el('div','prompt-card english-end');
    const roll = el('div','ss-roll');
    const notes = el('div','ss-notes');
    notes.setAttribute('aria-live','polite');
    function read(i) {
      [...roll.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      const task = deck[i];
      notes.replaceChildren(el('p','',task.clue.replace('___',task.model)),el('p','',task.context.replace('___',task.word)),
        el('p','ss-rule',task.modelNote+' '+task.finishNote));
    }
    deck.forEach((task,i)=>{
      const b = button('ss-label','',()=>read(i));
      b.setAttribute('aria-label','Review '+task.model+' and '+task.word);
      b.append(printPair(task));
      roll.append(b);
    });
    card.append(heading,el('p','',firstTry+' of '+total+' checks solved without help. Tap a label to read the words again.'));
    read(deck.length-1);
    root.replaceChildren(card,roll,notes,button('primary-btn','Play again',start));
    onComplete?.({game:'spelling-studio',total,solved:total,firstTry, masteryEligible:true});
    focus(heading);
  }

  function show() {
    const task = deck[index];
    const status = el('div','play-status',task.practice?'Practice':'Check '+index+' of '+(deck.length-1));
    const dots = el('span','math-progress');
    dots.setAttribute('aria-hidden','true');
    deck.forEach((_,i)=>dots.append(el('i',i<index?'done':i===index?'active':'')));
    status.append(dots);
    const feedback = el('p','english-feedback');
    feedback.setAttribute('role','status');
    let phase = 'repair', assisted = false;
    const active = step=>phase===step && host.contains(root) && deck[index]===task;
    function showHelp(note,wrong=false) {
      assisted = true;
      feedback.className = 'english-feedback help';
      feedback.textContent = note;
      if (wrong) onAttempt?.(false);
      focus(feedback);
    }
    function hint(step,getText) {
      return button('outline-btn','Hint',()=>{ if (active(step)) showHelp(getText()); });
    }
    function stage(name,...children) {
      phase = name;
      feedback.textContent = '';
      root.dataset.phase = phase;
      root.replaceChildren(status,...children);
      focus(status);
    }
    function success() {
      if (phase==='done') return;
      if (!task.practice && !assisted) firstTry++;
      dots.children[index].className = 'done';
      const card = el('div','ss-finished');
      card.append(el('h3','english-question','Label printed!'),printPair(task),
        el('p','ss-context',task.context.replace('___',task.word)),
        el('p','ss-rule',task.modelNote+' '+task.finishNote));
      const label = task.practice?'Start the checks':index===deck.length-1?'See my labels':'Next pair';
      const next = button('primary-btn',label,()=>{
        if (!active('done')) return;
        if (++index===deck.length) finish();
        else show();
      });
      stage('done',card,next);
      onAttempt?.(true);
    }

    // A repaired model gives an example, but transfer to the unseen word is
    // required. Spelling choices are not a judgement of spoken pronunciation.
    function choose(step,values,key,nudge,advance) {
      const choices = el('div','ss-options');
      for (const value of values) {
        const b = button('ss-pick',value,()=>{
          if (!active(step) || b.disabled) return;
          if (value===key) { advance(); return; }
          b.disabled = true;
          showHelp(nudge,true);
        });
        choices.append(b);
      }
      return choices;
    }
    function repair() {
      const parts = task.gap.split('_');
      const label = el('div','ss-model');
      label.setAttribute('aria-label',[parts[0],'missing letters',parts[1]].join(' '));
      label.append(parts[0],el('span','ss-missing','?'),parts[1]);
      const cue = 'Find '+task.firstSound+'. Tap the missing letters.';
      const children = [el('h3','english-question','1 · Mend the word')];
      if (task.practice) children.push(el('p','english-coach',guides[year]));
      const nudge = 'Use “'+task.letters+'” for '+task.firstSound+' here.';
      children.push(el('p','ss-context',task.clue),label,el('p','ss-cue',cue),
        choose('repair',task.stamps,task.letters,nudge,build),feedback,hint('repair',()=>nudge));
      stage('repair',...children);
    }
    function build() {
      let slots = task.pieces.map(()=>null);
      const history = [];
      const model = el('p','ss-rule');
      model.append(ink(task.model,task.letters),' · '+task.firstSound);
      const bed = el('div','ss-bed');
      const tray = el('div','ss-tray');
      const word = el('p','ss-proof');
      word.setAttribute('role','status');
      for (let i=0;i<slots.length;i++) {
        const spot = button('ss-slot','',()=>change(liftStamp(slots,i)));
        bed.append(spot);
      }
      for (const stamp of task.tray) {
        const b = button('ss-stamp',stamp,()=>change(setStamp(task,slots,stamp)));
        tray.append(b);
      }
      const actions = el('div','game-actions');
      const undo = button('outline-btn','Undo',()=>{
        if (!active('build') || !history.length) return;
        slots = history.pop();
        paint();
      });
      const check = button('primary-btn','Check',()=>{
        if (!active('build') || check.disabled) return;
        const result = checkPrinting(task,slots);
        if (!result.complete) return;
        if (!result.correct) {
          check.disabled = true;
          bed.children[result.miss].classList.add('ss-lift');
          showHelp(result.note,true);
          return;
        }
        if (task.bonus) compare();
        else success();
      });
      function change(next) {
        if (!active('build') || next===slots) return;
        history.push(slots);
        slots = next;
        paint();
      }
      function paint() {
        feedback.textContent = '';
        const firstEmpty = slots.indexOf(null);
        [...bed.children].forEach((spot,i)=>{
          const stamp = slots[i];
          spot.className = 'ss-slot'+(firstEmpty===i?' ss-next':'');
          spot.disabled = !stamp;
          spot.textContent = stamp || String(i+1);
          spot.setAttribute('aria-label',stamp?'Lift stamp '+(i+1)+': '+stamp:'Empty space '+(i+1));
        });
        [...tray.children].forEach((b,i)=>b.disabled=firstEmpty===-1 || slots.includes(task.tray[i]));
        word.textContent = firstEmpty===-1?'Your word: '+slots.join(''):'Next space: '+(firstEmpty+1);
        undo.disabled = !history.length;
        check.disabled = firstEmpty!==-1;
      }
      const help = hint('build',()=>{
        const i = task.pieces.findIndex((p,n)=>slots[n]!==p);
        return i<0?'Read your new word in the sentence.':task.hint+' Stamp '+(i+1)+' is “'+task.pieces[i]+'”.';
      });
      const instruction = task.year===5?'Use the same letters for a different vowel sound.':'Use the same letter group in a new word.';
      actions.append(undo,help,check);
      stage('build',el('h3','english-question','2 · Stamp a new word'),model,el('p','ss-cue',instruction),
        el('p','ss-context',task.context),bed,word,tray,
        el('p','ss-tip','Tap the pieces in order. Tap a filled space to lift its stamp.'),feedback,actions);
      paint();
    }
    function compare() {
      const {prompt,options,key,hint:nudge} = task.bonus;
      stage('compare',el('h3','english-question','3 · Check the pattern'),printPair(task),
        el('p','ss-context',task.context.replace('___',task.word)),el('p','ss-cue',prompt),
        choose('compare',options,key,nudge,success),feedback,hint('compare',()=>nudge));
    }
    repair();
  }
  host.replaceChildren(root);
  start();
  return ()=>root.remove();
}
