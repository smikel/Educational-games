import { practiceRound } from './practice-round.mjs';
import {dialogueRound,initialEdit,checkDialogue,captionDraft} from './english-dialogue-studio-rounds.mjs';

// A visible reading of each symbol also distinguishes similar-looking marks
// on phone keyboards. No keyboard punctuation or drag gesture is required.
const symbols = {
  ', ‘':'Comma + open',',':'Comma','‘':'Open quote',
  '.’':'Stop + close','’.':'Close + stop','.':'Full stop',
  '?’':'Question + close','’?':'Close + question',',’':'Comma + close','’,':'Close + comma',
  '‘My':'Open + capital','‘my':'Open + small','My':'No quote'
};
const coach = {
  contract:'An apostrophe can take a missing letter’s place. For example, it is becomes it’s.',
  direct:'Keep the exact words inside single speech marks. Try each change in the caption below.',
  report:'A report tells the meaning without quotes. The speaker’s name and pronouns are above the bubble.',
  comma:'An opening phrase can tell when or where. In this book, put a comma after the whole phrase.',
  names:'For a shared item, mark the last name. For separate items, mark both names.'
};

export function mountDialogueStudio(host,{year=3,rng=Math.random,onRoundStart,onAttempt,onComplete}={}) {
  const doc = host.ownerDocument;
  const root = el('section','english-game dialogue-studio-game');
  root.setAttribute('aria-label','Dialogue Studio');
  root.dataset.year = year;
  let deck,index,firstTry;

  function el(tag,cls,text='') {
    const n = doc.createElement(tag);
    n.className = cls;
    n.textContent = text;
    return n;
  }
  function button(cls,text,action) {
    const b = el('button',cls,text);
    b.type = 'button';
    b.addEventListener('click',()=>{ if (root.contains(b) && !b.disabled) action(); });
    return b;
  }
  function focus(node) {
    node.tabIndex = -1;
    node.focus({preventScroll:true});
    const r = node.getBoundingClientRect();
    if (r.top<80 || r.bottom>doc.documentElement.clientHeight-12) node.scrollIntoView({block:'start'});
  }
  function start() {
    deck = practiceRound(() => dialogueRound(year,rng));
    index = firstTry = 0;
    onRoundStart?.();
    show();
  }
  function solved(step) {
    const caption = el('div','ds-correct');
    const line = captionDraft(step,step.fields.map(f=>f.key));
    caption.append(el('strong','',line),el('p','',step.rule));
    return caption;
  }
  function pair(q) {
    const page = el('article','ds-pair');
    page.append(el('h3','english-question',q.title),...q.steps.map(solved));
    return page;
  }
  function finish() {
    const total = deck.length-1;
    const title = el('h2','','Dialogue complete!');
    const card = el('div','prompt-card english-end');
    card.append(title,el('p','',firstTry+' of '+total+' checks solved without help. Revisit a scene to compare the captions.'));
    const tabs = el('div','ds-tabs');
    const book = el('div','ds-book');
    book.setAttribute('aria-live','polite');
    function open(i) {
      [...tabs.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      book.replaceChildren(pair(deck[i]));
    }
    deck.forEach((q,i)=>tabs.append(button('ds-option',q.title,()=>open(i))));
    open(deck.length-1);
    root.dataset.phase = 'review';
    root.replaceChildren(card,tabs,book,button('primary-btn','Play again',start));
    onComplete?.({game:'dialogue-studio',total,solved:total,firstTry});
    focus(title);
  }

  function show() {
    const q = deck[index];
    const status = el('div','play-status');
    const dots = el('span','math-progress');
    dots.setAttribute('aria-hidden','true');
    deck.forEach((_,i)=>dots.append(el('i',i<index?'done':i===index?'active':'')));
    const label = q.practice?'Practice':'Check '+index+' of '+(deck.length-1);
    let assisted = false;
    function done() {
      if (!q.practice && !assisted) firstTry++;
      dots.children[index].className = 'done';
      const next = button('primary-btn',q.practice?'Start the checks':index===deck.length-1?'See my scenes':'Next scene',()=>{
        if (++index===deck.length) finish();
        else show();
      });
      status.replaceChildren(label+' · Saved',dots);
      root.dataset.phase = 'done';
      root.replaceChildren(status,pair(q),next);
      onAttempt?.(true);
      focus(status);
    }
    function edit(n) {
      const step = q.steps[n];
      let picks = initialEdit(step);
      const history = [];
      status.replaceChildren(label+' · Edit '+(n+1)+'/2',dots);
      const bubble = el('div','ds-bubble');
      bubble.append(el('small','',step.speaker),el('p','',step.bubble));
      const draft = el('p','ds-draft');
      draft.setAttribute('aria-live','polite');
      const form = el('div','ds-form');
      const feedback = el('p','english-feedback help');
      feedback.setAttribute('role','status');
      const controls = el('div','game-actions');
      const undo = button('outline-btn','Undo',()=>{
        if (!history.length) return;
        picks = history.pop();
        paint();
      });
      function guide(i,wrong) {
        assisted = true;
        if (wrong) onAttempt?.(false);
        [...form.children].forEach((row,j)=>row.classList.toggle('ds-fix',j===i));
        feedback.textContent = step.fields[i]?.hint || 'Your edits look ready. Tap Check.';
        focus(feedback);
      }
      const hint = button('outline-btn','Hint',()=>{
        // Reveal one unresolved edit only, retaining the child's other work.
        const i = step.fields.findIndex((f,j)=>f.key!==picks[j]);
        guide(i,false);
      });
      const check = button('primary-btn','Check',()=>{
        const result = checkDialogue(step,picks);
        if (!result.ready) return;
        if (!result.correct) {
          check.disabled = true;
          guide(result.miss,true);
        } else if (n===0) edit(1);
        else done();
      });
      function change(i,value) {
        history.push(picks);
        picks = [...picks];
        picks[i] = step.kind==='names'?!picks[i]:picks[i]===value?null:value;
        paint();
      }
      const buttons=[];
      for (const [i,f] of step.fields.entries()) {
        const group = el('div','ds-field');
        group.setAttribute('role','group');
        group.setAttribute('aria-label',f.label);
        const options = el('div','ds-options');
        const names = step.kind==='names';
        if (!names) group.append(el('strong','ds-label',f.label));
        const values = names?[true]:f.options;
        const keys = [];
        for (const v of values) {
          const b = button('ds-option',names?f.label:v,()=>change(i,v));
          if (names) b.setAttribute('aria-label','Ownership mark for '+f.label);
          else if (step.kind==='direct') {
            if (Object.hasOwn(symbols,v)) {
              b.append(el('small','',symbols[v]));
              b.setAttribute('aria-label',symbols[v]);
              b.classList.add('ds-symbol');
            } else {
              const capital = v[0]===v[0].toUpperCase();
              b.setAttribute('aria-label',(capital?'Capital ':'Lower-case ')+v);
            }
          }
          keys.push(b);
          options.append(b);
        }
        buttons.push(keys);
        group.append(options);
        form.append(group);
      }
      function paint() {
        feedback.textContent = '';
        draft.textContent = captionDraft(step,picks);
        for (const [i,f] of step.fields.entries()) {
          form.children[i].classList.remove('ds-fix');
          buttons[i].forEach((b,j)=>{
            const names = step.kind==='names';
            const selected = names?picks[i]:picks[i]===f.options[j];
            b.setAttribute('aria-pressed',String(selected));
            if (names) b.textContent = f.label+(selected?'’s':'');
          });
        }
        undo.disabled = !history.length;
        check.disabled = !checkDialogue(step,picks).ready;
      }
      controls.append(undo,hint,check);
      const nodes = [status,bubble];
      if (q.practice && coach[step.kind]) nodes.push(el('p','english-coach',coach[step.kind]));
      nodes.push(el('h3','english-question',step.prompt),draft,form,feedback,controls);
      if (n===1) {
        const previous = el('details','ds-last');
        previous.append(el('summary','','Read the first edit'),solved(q.steps[0]));
        nodes.push(previous);
      }
      root.dataset.phase = step.kind;
      paint();
      root.replaceChildren(...nodes);
      focus(status);
    }
    edit(0);
  }
  host.replaceChildren(root);
  start();
  return ()=>root.remove();
}
