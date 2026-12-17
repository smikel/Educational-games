import { practiceRound } from './practice-round.mjs';
import { makeWordGardenRound, plantWord, checkWordGarden } from './english-word-garden-rounds.mjs';

const guides = {
  3:'The same word can do two jobs. For each pot, plant the meaning that fits the sentence.',
  4:'Use the word as it appears here. A near synonym has a similar meaning. An opposite reverses it.',
  5:'Plant the exact term for the first clue. The second clue tells you how a different word got its name.',
  6:'A simile compares using like or as. Read aloud. Match the picture in line 1 and the sound effect in line 2.'
};

// Original small SVGs. Four kinds of flower grow from empty pots. The
// decorative drawing is never required to understand the words or state.
function flower(stage,style) {
  const stem = '<path fill="none" stroke-width="4" d="M32 48V22"/><path fill="#76bd7a" d="M32 43Q10 43 12 28Q27 27 32 43M32 39Q50 39 53 23Q35 23 32 39"/>';
  const heads = [
    '<path fill="#fa96b1" d="M32 8C40-4 51 6 44 15C58 20 48 33 39 26C35 39 21 34 25 24C10 29 8 15 20 13C14 0 28 0 32 8Z"/>',
    '<path fill="#b4a2f7" d="M31 2L37 11L50 8L45 20L51 30L37 28L31 36L25 27L12 29L18 18L14 8L26 11Z"/>',
    '<path fill="#ffb166" d="M33 8C52-4 59 17 44 20C53 35 29 40 29 27C18 40 5 21 19 17C7 3 28-4 33 8Z"/>',
    '<path fill="#fff0a0" d="M20 31Q12 25 14 5L25 13L32 2L39 13L50 5Q52 35 32 35Q26 35 20 31Z"/>'
  ];
  const bloom = heads[style]+'<circle fill="#ffda68" cx="32" cy="19" r="7"/><path stroke-width="2.5" d="M29 18h.1m5.8 0h.1M30 21q2 2 4 0"/>';
  return '<svg viewBox="0 0 64 66" aria-hidden="true" stroke="#36553a" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+
    (stage==='empty' ? '<ellipse fill="#a27d4d" cx="32" cy="43" rx="17" ry="5"/>' : stem) +
    (stage==='bloom' ? bloom : '') +
    '<path fill="#e78e66" d="M15 48H49L45 63H19Z"/><rect x="12" y="42" width="40" height="8" rx="3" fill="#f7bc8a"/></svg>';
}

export function mountWordGarden(host,{year=3,rng=Math.random,onRoundStart,onAttempt,onComplete}={}) {
  const doc = host.ownerDocument;
  const el = (tag,cls,text='')=>{
    const node = doc.createElement(tag);
    node.className = cls;
    node.textContent = text;
    return node;
  };
  function button(cls,text,run) {
    const b = el('button',cls,text);
    b.type = 'button';
    b.addEventListener('click',run);
    return b;
  }
  function focus(node) {
    node.tabIndex = -1;
    node.focus({preventScroll:true});
    const rect = node.getBoundingClientRect();
    if (rect.top<80 || rect.bottom>doc.documentElement.clientHeight-12) node.scrollIntoView({block:'center'});
  }
  const root = el('section','english-game word-garden-game');
  root.setAttribute('aria-label','Word Garden');
  let tasks,index,firstTry;
  function start() {
    if (!host.contains(root)) return;
    tasks = practiceRound(() => makeWordGardenRound(year,rng));
    index = firstTry = 0;
    onRoundStart?.();
    show();
  }
  function finish() {
    const total = tasks.length-1;
    const title = el('h2','',total+' flowers!');
    const card = el('div','prompt-card english-end');
    const bed = el('div','wg-collection');
    const notes = el('div','wg-notes');
    notes.setAttribute('aria-live','polite');
    function review(i) {
      [...bed.children].forEach((node,n)=>node.setAttribute('aria-pressed',String(i===n)));
      const task = tasks[i];
      notes.replaceChildren();
      for (const line of task.excerpt) notes.append(el('p','wg-line',line));
      for (const [clue,meaning] of task.plots) {
        const pair = el('p','wg-review',clue+' ');
        pair.append(el('strong','',meaning));
        notes.append(pair);
      }
      notes.append(el('p','wg-summary',task.explain));
    }
    tasks.forEach((task,i)=>{
      const tile = button('wg-tile','',()=>review(i));
      const pair = el('span','wg-pair');
      pair.innerHTML = flower('bloom',i)+flower('bloom',(i+1)%4);
      tile.append(pair,el('span','',task.title));
      tile.setAttribute('aria-label',task.title+' · bed '+(i+1));
      bed.append(tile);
    });
    card.append(title,el('p','',firstTry+' of '+total+' checks solved without help. Tap the flowers to revisit a pair.'),bed);
    review(tasks.length-1);
    root.replaceChildren(card,notes,button('primary-btn','Play again',start));
    onComplete?.({game:'word-garden',total,solved:total,firstTry, masteryEligible:true});
    focus(title);
  }

  function show() {
    const task = tasks[index];
    const active = ()=>host.contains(root) && tasks[index]===task;
    let bed = [null,null], selected = 0, solved = false, assisted = false, lastMiss;
    const history = [];
    const status = el('div','play-status',task.practice?'Practice':'Check '+index+' of '+(tasks.length-1));
    const dots = el('span','math-progress');
    dots.setAttribute('aria-hidden','true');
    tasks.forEach((_,i)=>dots.append(el('i',i<index?'done':i===index?'active':'')));
    status.append(dots);
    const heading = el('h3','english-question',task.title);
    const page = el('div','wg-text');
    for (const text of task.excerpt) page.append(el('p','wg-line',text));
    const pots = el('div','wg-pots');
    const tip = el('p','wg-tip');
    tip.setAttribute('role','status');
    const tray = el('div','wg-seeds');
    const feedback = el('p','english-feedback');
    feedback.setAttribute('role','status');
    const actions = el('div','game-actions');
    const slots = task.plots.map(([cue],i)=>{
      const pot = button('wg-pot','',()=>{
        if (!active() || solved) return;
        selected = i;
        feedback.textContent = '';
        paint();
      });
      const art = el('span','wg-art');
      const clue = el('span','wg-clue',cue);
      const planted = el('b','wg-planted');
      pot.append(art,clue,planted);
      pots.append(pot);
      return {pot,art,planted};
    });
    const packets = task.seeds.map(seed=>{
      const packet = button('wg-seed',seed,()=>{
        if (!active() || solved || selected===null) return;
        const next = plantWord(task,bed,selected,seed);
        if (next===bed) return;
        history.push({bed,selected});
        bed = next;
        selected = bed.includes(null) ? bed.indexOf(null) : null;
        feedback.textContent = '';
        paint();
        if (selected===null) focus(tip);
      });
      packet.setAttribute('aria-label',seed);
      const badge = el('span','wg-badge');
      badge.setAttribute('aria-hidden','true');
      packet.append(badge);
      tray.append(packet);
      return {packet,badge};
    });

    const undo = button('outline-btn','Undo',()=>{
      if (!active() || solved || !history.length) return;
      ({bed,selected} = history.pop());
      feedback.textContent = '';
      paint();
    });
    const hint = button('outline-btn','Hint',()=>{
      if (!active() || solved) return;
      assisted = true;
      feedback.className = 'english-feedback help';
      feedback.textContent = task.hint;
      focus(feedback);
    });
    const check = button('primary-btn','Check',()=>{
      if (!active() || solved || check.disabled) return;
      const result = checkWordGarden(task,bed);
      if (!result.complete) return;
      feedback.textContent = result.note;
      if (!result.correct) {
        assisted = true;
        lastMiss = bed;
        selected = result.miss;
        feedback.className = 'english-feedback help';
        paint();
        onAttempt?.(false);
        focus(feedback);
        return;
      }
      solved = true;
      selected = null;
      if (!assisted && !task.practice) firstTry++;
      feedback.className = 'english-feedback solved';
      dots.children[index].className = 'done';
      tray.hidden = tip.hidden = true;
      paint();
      const title = index===tasks.length-1 ? 'See my flowers' : task.practice ? 'Start the checks' : 'Next pair';
      const next = button('primary-btn',title,()=>{
        if (!active() || !solved) return;
        if (++index===tasks.length) finish();
        else show();
      });
      actions.replaceChildren(next);
      onAttempt?.(true);
      focus(pots);
    });
    function paint() {
      const filled = !bed.includes(null);
      slots.forEach(({pot,art,planted},i)=>{
        pot.setAttribute('aria-pressed',String(selected===i));
        pot.setAttribute('aria-label','Pot '+(i+1)+': '+task.plots[i][0]+'. '+(bed[i]||'Empty'));
        pot.disabled = solved;
        art.innerHTML = flower(solved ? 'bloom' : bed[i] ? 'sprout' : 'empty',(index+i)%4);
        art.classList.toggle('grown',solved);
        planted.textContent = (i+1)+' · '+(bed[i] || (selected===i ? 'Plant here' : 'Empty'));
      });
      packets.forEach(({packet,badge},i)=>{
        const pot = bed.indexOf(task.seeds[i]);
        packet.disabled = selected===null || pot===selected;
        packet.setAttribute('aria-pressed',String(pot!==-1));
        badge.textContent = pot===-1 ? '' : String(pot+1);
      });
      tip.textContent = selected===null ? 'Check your pair, or tap a pot to replant.' :
        'Tap a seed for pot '+(selected+1)+(filled ? '. A planted seed swaps places.' : '.');
      check.disabled = solved || !filled || !!lastMiss && lastMiss.every((value,i)=>bed[i]===value);
      undo.disabled = !history.length;
    }
    root.replaceChildren(status);
    if (task.practice) root.append(el('p','english-coach',guides[year]));
    actions.append(undo,hint,check);
    root.append(heading,page,pots,tip,tray,feedback,actions);
    paint();
    focus(status);
  }
  host.replaceChildren(root);
  start();
  return ()=>root.remove();
}
