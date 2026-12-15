import {dialogueSession,initialEdit,checkDialogue,captionDraft,reportChanges} from './english-dialogue-studio-rounds.mjs';

const geckoArt=new URL('./comic-gecko.svg',import.meta.url).href;
const editLabels={
  direct:'Exact speech', report:'Later narration', contract:'Shortened speech',
  owner:'Ownership caption', names:'Ownership caption', comma:'Opening phrase'
};

// A visible reading of each symbol also distinguishes similar-looking marks
// on phone keyboards. No keyboard punctuation or drag gesture is required.
const symbols = {
  ', ‘':'Comma + open',',':'Comma','‘':'Open quote',
  '.’':'Stop + close','’.':'Close + stop','.':'Full stop',
  '?’':'Question + close','’?':'Close + question',',’':'Comma + close','’,':'Close + comma',
  '‘My':'Open + capital','‘my':'Open + small','My':'No quote'
};
const panelLabel=step=>step.kind==='audience'?(step.publicDraft?'More formal message':'Conversational message'):editLabels[step.kind];

const coach = {
  audience:'A friend may know your shorthand. A new reader may need exact names or times. Match the wording to the situation without changing the facts.',
  contract:'An apostrophe can take a missing letter’s place. For example, it is becomes it’s.',
  direct:'Keep the exact words inside single speech marks. Try each change in the speech bubble.',
  report:'A report tells the meaning without quotes. Use the speaker’s name and pronouns from the original bubble.',
  comma:'An opening phrase can tell when or where. In this book, put a comma after the whole phrase.',
  names:'For a shared item, mark the last name. For separate items, mark both names.'
};

function mountDialogueRound(host,{year=3,rng=Math.random,onRoundStart,onAttempt,onComplete}={}) {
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
    deck = dialogueSession(year,rng);
    index = firstTry = 0;
    onRoundStart?.();
    show();
  }
  function sceneCard(q) {
    const card=el('div','ds-studio');
    const art=el('img','ds-gecko');
    art.src=geckoArt;
    art.alt='';
    art.width=60;
    art.height=52;
    const words=el('div','ds-title');
    words.append(el('span','ds-kicker',q.year===6?'GECKO AUDIENCE EDITOR':'GECKO COMIC BOOTH'),el('strong','',q.title));
    card.append(art,words);
    return card;
  }
  function solved(step) {
    const caption = el('div','ds-correct');
    caption.dataset.style=step.kind;
    const line = captionDraft(step,step.fields.map(f=>f.key));
    caption.append(el('span','ds-panel-label',panelLabel(step)));
    if (step.kind==='audience') caption.append(el('span','ds-recipient',step.speaker));
    caption.append(el('strong','',line),el('p','',step.rule));
    return caption;
  }
  function pair(q) {
    const page = el('article','ds-pair');
    const panels=el('div','ds-pair-panels');
    panels.append(...q.steps.map(solved));
    page.append(sceneCard(q));
    if(q.year===6) page.append(el('p','ds-brief',q.steps[0].bubble));
    page.append(panels);
    const changes=reportChanges(q.steps[1]);
    if(changes.length) {
      const explain=el('div','ds-edits');
      const list=el('ul','');
      for(const [from,to] of changes) list.append(el('li','',from+' → '+to));
      explain.append(el('h3','','What changed in the later caption?'),list);
      page.append(explain);
    }
    return page;
  }
  function finish() {
    const total = deck.length-1;
    const title = el('h2','','Dialogue complete!');
    const card = el('div','prompt-card english-end');
    card.append(title,el('p','',firstTry+' of '+total+' checks solved without help. Revisit any scene to compare the edits.'));
    const picker = el('label','ds-scene-picker');
    const menu = el('select','');
    const book = el('div','ds-book');
    book.setAttribute('aria-live','polite');
    deck.forEach((q,i)=>{
      const option=el('option','',q.title+(q.practice?' · practice':''));
      option.value=String(i);
      menu.append(option);
    });
    picker.append(el('span','','Review a scene'),menu);
    function open(i) {
      if (!deck[i]) return;
      menu.value = String(i);
      book.replaceChildren(pair(deck[i]));
    }
    menu.addEventListener('change',()=>open(Number(menu.value)));
    open(deck.length-1);
    root.dataset.phase = 'review';
    root.replaceChildren(card,picker,book,button('primary-btn','Play again',start));
    onComplete?.({game:'dialogue-studio',total,solved:total,firstTry});
    focus(title);
  }

  function show() {
    const q = deck[index];
    const status = el('div','play-status');
    const dots = el('span','math-progress');
    dots.setAttribute('aria-hidden','true');
    deck.slice(1).forEach((_,i)=>dots.append(el('i',i+1<index?'done':i+1===index?'active':'')));
    const label = q.practice?'Practice':'Check '+index+' of '+(deck.length-1);
    let assisted = false;
    function done() {
      if (!q.practice && !assisted) firstTry++;
      if (index) dots.children[index-1].className = 'done';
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
      const source = el('div','ds-comic-source');
      const bubble = el('div','ds-bubble');
      const original = step.kind==='audience'?'Audience and brief':
        step.kind==='direct'||step.kind==='report'?'Original speech':'Scene clue';
      bubble.append(el('span','ds-panel-label',original),el('small','',step.speaker),el('p','',step.bubble));
      source.append(sceneCard(q),bubble);
      const preview = el('div','ds-preview');
      preview.dataset.style=step.kind;
      const draft = el('p','ds-draft');
      draft.setAttribute('aria-live','polite');
      preview.append(el('span','ds-panel-label',panelLabel(step)+' · draft'),draft);
      const form = el('div','ds-form');
      const feedback = el('p','english-feedback help');
      feedback.setAttribute('role','status');
      const controls = el('div','game-actions');
      const undo = button('outline-btn','Undo',()=>{
        if (!history.length) return;
        picks = history.pop();
        paint();
      });
      function guide(i,wrong,note) {
        assisted = true;
        if (wrong) onAttempt?.(false);
        [...form.children].forEach((row,j)=>row.classList.toggle('ds-fix',j===i));
        feedback.textContent = note ?? step.fields[i]?.hint ?? 'Your edits look ready. Tap Check.';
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
          guide(result.miss,true,result.note);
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
        if (step.kind==='audience') {
          preview.hidden=picks[0]===null;
          form.children[1].hidden=picks[0]===null;
        }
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
      const nodes = [status,source];
      if (q.practice && coach[step.kind]) nodes.push(el('p','english-coach',coach[step.kind]));
      nodes.push(el('h3','english-question',step.prompt),preview,form,feedback,controls);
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

export function mountDialogueStudio(host, options={}) {
  if (options.year!==6) return mountDialogueRound(host,options);

  // Year 6 has its own bank. Keep earlier work as visibly labelled review,
  // and don't discard either draft when a learner changes editions.
  const doc=host.ownerDocument;
  const switcher=doc.createElement('div');
  switcher.className='ds-levels';
  switcher.setAttribute('role','group');
  switcher.setAttribute('aria-label','Dialogue Studio level');
  const years=[6,5];
  const panes=years.map(year=>{
    const pane=doc.createElement('div');
    pane.hidden=true;
    pane.id='dialogue-level-'+year;
    return pane;
  });
  let active=-1;
  const clear=[];
  const buttons=['Year 6: Audience edits','Year 5 review'].map((label,i)=>{
    const button=doc.createElement('button');
    button.type='button';
    button.textContent=label;
    button.setAttribute('aria-controls',panes[i].id);
    button.addEventListener('click',()=>show(i));
    switcher.append(button);
    return button;
  });
  function show(i) {
    if (i===active) return;
    active=i;
    panes.forEach((panel,j)=>{
      panel.hidden=j!==i;
      buttons[j].setAttribute('aria-pressed',String(j===i));
    });
    if (!clear[i]) clear[i]=mountDialogueRound(panes[i],{...options,year:years[i]});
  }
  host.replaceChildren(switcher,...panes);
  show(0);
  return ()=>{ clear.forEach(remove=>remove()); switcher.remove(); panes.forEach(pane=>pane.remove()); };
}
