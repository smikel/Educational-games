import { practiceRound } from './practice-round.mjs';
import {storySoundsRound,checkEdit,toggleBeat,draftLines} from './english-story-sounds-rounds.mjs';

const coach = {
  3:'A sound word copies a noise. Build a rhythm you can see. No timer or sound needed.',
  4:'A pun plays with two meanings. Swap the word and see what happens to both lines.',
  5:'A simile uses “like” or “as”. A metaphor names one thing as another. Personification gives it a human action.',
  6:'These writers are invented. Compare their sentences and word choices, not the subject.'
};

export function mountStorySounds(host,{year=3,rng=Math.random,onRoundStart,onAttempt,onComplete}={}) {
  const doc = host.ownerDocument;
  const root = el('section','english-game story-sounds-game');
  root.setAttribute('aria-label','Story Sounds');
  root.dataset.year = year;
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
    b.addEventListener('click',()=>{ if (root.contains(b) && !b.disabled) run(); });
    return b;
  }
  function focus(node) {
    node.tabIndex = -1;
    node.focus({preventScroll:true});
    const r = node.getBoundingClientRect();
    if (r.top<80 || r.bottom>doc.documentElement.clientHeight-12) node.scrollIntoView({block:'start'});
  }
  function start() {
    deck = practiceRound(() => storySoundsRound(year,rng));
    index = firstTry = 0;
    onRoundStart?.();
    show();
  }
  function sheet(q,choice,pattern,complete=false) {
    const card = el('div','ly-sheet');
    const tab = q.form || (year===6?'Mystery page':year===4?'Wordplay':'Beat poem');
    const lines = draftLines(q,choice,pattern,complete);
    card.append(el('h4','ly-title',q.title),el('small','ly-type',tab));
    lines.forEach((text,n)=>{
      const p = el('p','ly-line',text);
      if (year===3 && n===1) {
        p.classList.add('ly-score');
        p.setAttribute('aria-label',text.split('  ').map(x=>x==='–'?'quiet':x).join(', '));
      }
      if (year===5 && n===1) {
        const letter = text[0].toLowerCase();
        p.replaceChildren();
        for (const word of text.split(' ')) {
          if (word.toLowerCase().startsWith(letter)) p.append(el('mark','',word[0]),word.slice(1),' ');
          else p.append(word+' ');
        }
      }
      card.append(p);
    });
    return card;
  }
  function review(q) {
    const card = el('div','ly-review');
    card.append(sheet(q,q.key,q.pattern,true),el('p','ly-why',q.why));
    if (year===4) {
      const flips = el('div','ly-choices');
      const preview = el('div','ly-preview');
      preview.setAttribute('aria-live','polite');
      for (const word of q.choices) {
        const b = button('ly-card',word,()=>{
          [...flips.children].forEach(c=>c.setAttribute('aria-pressed',String(b===c)));
          preview.replaceChildren(sheet(q,word));
        });
        b.setAttribute('aria-pressed',String(word===q.key));
        flips.append(b);
      }
      preview.append(card.firstChild);
      card.append(el('p','ly-tip','Try a different word and compare both lines.'),flips,preview);
    }
    return card;
  }
  function finish() {
    const total = deck.length-1;
    const heading = el('h2','','Your book is ready!');
    const end = el('div','prompt-card english-end');
    end.append(heading,el('p','',firstTry+' of '+total+' checks solved without help. Open a page to read it again.'));
    const tabs = el('div','ly-tabs');
    const book = el('div','ly-book');
    book.setAttribute('aria-live','polite');
    function open(i) {
      [...tabs.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      book.replaceChildren(review(deck[i]));
    }
    deck.forEach((q,i)=>tabs.append(button('ly-card',q.title,()=>open(i))));
    open(deck.length-1);
    root.dataset.phase = 'review';
    root.replaceChildren(end,tabs,book,button('primary-btn','Play again',start));
    onComplete?.({game:'story-sounds',total,solved:total,firstTry, masteryEligible:true});
    focus(heading);
  }
  function show() {
    const q = deck[index];
    const status = el('div','play-status',q.practice?'Practice':'Check '+index+' of '+(deck.length-1));
    const dots = el('span','math-progress');
    dots.setAttribute('aria-hidden','true');
    deck.forEach((_,i)=>dots.append(el('i',i<index?'done':i===index?'active':'')));
    status.append(dots);
    let choice=null,pattern='0000',assisted=false;
    const feedback = el('p','english-feedback help');
    feedback.setAttribute('role','status');
    function stage(name,...children) {
      root.dataset.phase = name;
      feedback.textContent = '';
      root.replaceChildren(status,...children);
      focus(status);
    }
    function help(message,wrong=false) {
      assisted = true;
      if (wrong) onAttempt?.(false);
      feedback.textContent = message;
      focus(feedback);
    }
    function done() {
      if (!q.practice && !assisted) firstTry++;
      dots.children[index].className = 'done';
      const label = q.practice?'Start the checks':index===deck.length-1?'Read my book':'Next page';
      const next = button('primary-btn',label,()=>{
        if (++index===deck.length) finish();
        else show();
      });
      stage('done',el('h3','english-question','Page saved!'),review(q),next);
      onAttempt?.(true);
    }
    function second() {
      const choices = el('div','ly-finish');
      const tips = {
        3:'Notice the spaces between the sounds.',
        4:'Read both lines with the new word. Only one still fits.',
        5:'Look at the first letter of each word and count the matches.',
        6:'The clue must describe both the sample and the mystery page.'
      };
      for (const line of q.options) {
        const b = button('ly-card',line,()=>{
          if (line===q.answer) { done(); return; }
          b.disabled = true;
          help(tips[year],true);
        });
        choices.append(b);
      }
      const hint = button('outline-btn','Hint',()=>help('Look for: '+q.answer));
      stage('second',sheet(q,choice,pattern),el('h3','english-question',q.after),choices,feedback,hint);
    }

    const preview = el('div','ly-preview');
    preview.setAttribute('aria-live','polite');
    const choices = el('div','ly-choices');
    const beats = el('div','ly-beats');
    const actions = el('div','game-actions');
    const hint = button('outline-btn','Hint',()=>{
      const stamp = year===3?' Try “'+q.key+'” on beats '+[...q.pattern].flatMap((v,i)=>v==='1'?[i+1]:[]).join(', ')+'.':'';
      help(q.hint+stamp);
    });
    const check = button('primary-btn','Check',()=>{
      const result = checkEdit(q,choice,pattern);
      if (result.correct) { second(); return; }
      check.disabled = true;
      help(result.note,true);
    });
    function paint() {
      feedback.textContent = '';
      const selected = year===6?null:choice;
      preview.replaceChildren(sheet(q,selected,pattern));
      [...choices.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(choice===q.choices[i])));
      [...beats.children].forEach((b,i)=>{
        const active = pattern[i]==='1';
        b.setAttribute('aria-pressed',String(active));
        b.setAttribute('aria-label','Beat '+(i+1));
        b.replaceChildren(el('small','',i+1),el('strong','',active?'●':'–'));
      });
      check.disabled = !checkEdit(q,choice,pattern).ready;
    }
    for (const value of q.choices) {
      const b = button('ly-card',value,()=>{
        choice = value===choice?null:value;
        paint();
      });
      if (year===6) b.append(el('small','',q.samples[value]));
      choices.append(b);
    }
    const nodes = [];
    if (q.practice) nodes.push(el('p','english-coach',coach[year]));
    nodes.push(el('h3','english-question',q.prompt),preview,choices);
    if (year===3) {
      for (let i=0;i<4;i++) beats.append(button('ly-beat','',()=>{
        pattern = toggleBeat(pattern,i);
        paint();
      }));
      const play = button('outline-btn','Show beats',()=>{
        const reduce = doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduce) return;
        [...beats.children].forEach((b,i)=>{
          b.getAnimations().forEach(a=>a.cancel());
          b.animate([{outline:'3px solid #5a335a',transform:'translateY(-2px)'},{outline:'3px solid transparent'}],
            {delay:i*380,duration:365});
        });
      });
      const motion = doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
      if (!motion.matches && play.animate) actions.append(play);
      nodes.push(el('p','ly-tip','Tap a word, then tap the beats it lands on. A dash means quiet.'),beats);
    }
    actions.append(hint,check);
    paint();
    stage('edit',...nodes,feedback,actions);
  }
  host.replaceChildren(root);
  start();
  return ()=>root.remove();
}
