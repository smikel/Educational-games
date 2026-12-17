import { practiceRound } from './practice-round.mjs';
import { makeSentenceRound, checkSentence, matchingLetters } from './english-sentences-rounds.mjs';

const coach = {
  3:'Try the switches. One cat jumps, but two cats jump. When you change who, the action may need fixing too.',
  4:'Fix the draft. Because gives a reason, when gives a time, if sets a condition. Match the action and detail too.',
  5:'Add details on both sides of the naming word until only the right item matches. Then check which idea your friend needs first.',
  6:'Put the extra clause beside the person or thing it describes. Match the verb and timing to the notes. Punctuation is automatic.'
};

export function mountSentences(host, {year = 3, rng = Math.random, onRoundStart, onAttempt, onComplete} = {}) {
  const doc = host.ownerDocument;
  const el = (tag,cls,text = '') => {
    const node = doc.createElement(tag);
    node.className = cls;
    node.textContent = text;
    return node;
  };
  const button = (cls,text,run) => {
    const node = el('button',cls,text);
    node.type = 'button';
    node.addEventListener('click',run);
    return node;
  };
  function focus(node) {
    node.tabIndex = -1;
    node.focus({preventScroll:true});
    const {top,bottom} = node.getBoundingClientRect();
    if (top < 80 || bottom > doc.documentElement.clientHeight-16) node.scrollIntoView({block:'center'});
  }

  const root = el('section','english-game sentences-game');
  root.setAttribute('aria-label','Sentence Workshop');
  let tasks, index, firstTry, revisions;
  function start() {
    if (!host.contains(root)) return;
    tasks = practiceRound(() => makeSentenceRound(year,rng));
    index = firstTry = 0;
    revisions = [];
    onRoundStart?.();
    show();
  }
  function finish() {
    const total = revisions.length - 1;
    const title = el('h2','',total+' edits finished');
    const card = el('div','prompt-card english-end');
    card.append(title,el('p','',firstTry+' of '+total+' checks solved without help.'));
    const list = el('div','sentence-notebook');
    const pages = revisions.map((text,i)=>{
      const row = el('div','sentence-entry');
      const copy = el('p','',text);
      row.append(el('b','',tasks[i].topic),copy);
      list.append(row);
      return copy;
    });
    let before = false;
    const compare = button('outline-btn','Show drafts',()=>{
      before = !before;
      compare.textContent = before ? 'Show my edits' : 'Show drafts';
      pages.forEach((copy,i)=>{
        copy.textContent = before ? tasks[i].line(tasks[i].switches.map(s=>s.start)) : revisions[i];
      });
      list.classList.toggle('is-draft',before);
    });
    const actions = el('div','game-actions');
    actions.append(compare,button('primary-btn','Play again',start));
    root.replaceChildren(card,actions,list);
    onComplete?.({game:'sentences',total,solved:total,firstTry, masteryEligible:true});
    focus(title);
  }
  function show() {
    const q = tasks[index];
    const live = () => host.contains(root) && tasks[index] === q;
    const original = q.switches.map(s=>s.start);
    const moves = [];
    let settings = [...original], assisted = false, solved = false, lastMiss = null;
    const status = el('div','play-status',q.practice ? 'Practice' : 'Check '+index+' of '+(tasks.length-1));
    const dots = el('span','math-progress');
    dots.setAttribute('aria-hidden','true');
    tasks.forEach((_,i)=>dots.append(el('i',i<index ? 'done' : i===index ? 'active' : '')));
    status.append(dots);
    const title = el('h3','english-question',q.topic);
    const brief = el('p','sentence-brief',q.brief);
    const preview = el('div','sentence-preview');
    preview.setAttribute('aria-live','polite');
    preview.setAttribute('aria-atomic','true');
    const flag = el('b','sentence-flag');
    const copy = el('p','sentence-copy');
    preview.append(flag,copy);
    const shelf = el('div','sentence-shelf');
    if (q.matches) {
      for (const [i,[first,last]] of q.matches.entries()) {
        const item = el('div','sentence-item');
        const letter = 'ABC'[i];
        item.append(el('b','',letter),el('span','',first+' '+q.noun+' '+last));
        shelf.append(item);
      }
    }
    const controls = el('div','sentence-controls');
    const rows = q.switches.map((part,i)=>{
      const row = el('fieldset','sentence-row');
      const bar = el('div','sentence-bar');
      row.append(el('legend','',part.label),bar);
      for (const label of part.choices) {
        const node = button('sentence-switch',label,()=>{
          if (!live() || solved || label===settings[i]) return;
          moves.push({i,old:settings[i]});
          settings[i] = label;
          paint();
        });
        node.setAttribute('aria-label',label);
        bar.append(node);
      }
      controls.append(row);
      return {row,bar};
    });
    const feedback = el('p','english-feedback');
    feedback.setAttribute('role','status');
    const actions = el('div','game-actions');
    const undo = button('outline-btn','Undo',()=>{
      if (!live() || solved || !moves.length) return;
      const {i,old} = moves.pop();
      settings[i] = old;
      paint();
    });
    function guide(problem) {
      assisted = true;
      rows.forEach(({row},i)=>row.classList.toggle('revisit',i===problem.index));
      feedback.className = 'english-feedback help';
      feedback.textContent = problem.note;
      focus(feedback);
    }
    const hint = button('outline-btn','Hint',()=>{
      if (!live() || solved) return;
      const result = checkSentence(q,settings);
      if (!result.correct) guide(result);
      else guide({note:'Read the whole line against the brief once more, then check it.'});
    });
    const check = button('primary-btn','Check',()=>{
      if (!live() || solved || check.disabled) return;
      const result = checkSentence(q,settings);
      if (!result.correct) {
        lastMiss = [...settings];
        check.disabled = true;
        guide(result);
        onAttempt?.(false);
        return;
      }
      solved = true;
      if (!assisted && !q.practice) firstTry++;
      revisions.push(copy.textContent);
      flag.textContent = 'Edited';
      preview.classList.add('solved');
      controls.hidden = shelf.hidden = true;
      feedback.textContent = result.note;
      feedback.className = 'english-feedback solved';
      dots.children[index].className = 'done';
      const label = index===tasks.length-1 ? 'See my edits' : q.practice ? 'Start the checks' : 'Next sentence';
      const next = button('primary-btn',label,()=>{
        if (!live() || !solved) return;
        if (++index===tasks.length) finish();
        else show();
      });
      actions.replaceChildren(next);
      onAttempt?.(true);
      focus(preview);
    });
    function paint() {
      rows.forEach(({row,bar},i)=>{
        row.classList.remove('revisit');
        [...bar.children].forEach((node,n)=>{
          node.setAttribute('aria-pressed',String(q.switches[i].choices[n]===settings[i]));
        });
      });
      const same = values => values && values.every((value,i)=>value===settings[i]);
      copy.textContent = q.line(settings);
      flag.textContent = same(original) ? 'Draft to fix' : 'Your edit';
      if (q.matches) {
        const letters = matchingLetters(q,settings);
        flag.textContent += ' · Matches: '+(letters.join(', ') || 'none');
        [...shelf.children].forEach((item,i)=>item.classList.toggle('out',!letters.includes('ABC'[i])));
      }
      undo.disabled = !moves.length;
      check.disabled = same(original) || !!same(lastMiss);
      feedback.textContent = '';
    }
    root.replaceChildren(status);
    if (q.practice) root.append(el('p','english-coach',coach[year]));
    root.append(title,brief);
    if (q.matches) root.append(shelf);
    actions.append(undo,hint,check);
    root.append(preview,controls,feedback,actions);
    paint();
    focus(status);
  }
  host.replaceChildren(root);
  start();
  return ()=>root.remove();
}
