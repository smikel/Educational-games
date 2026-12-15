import { practiceRound } from './practice-round.mjs';
import { makeTrailRound, checkTrail } from './english-text-trails-rounds.mjs';
import { makeCaseRound } from './english-text-cases.mjs';
import { showCase, caseReview } from './english-text-cases-view.mjs';
import { makeNewsRound } from './english-news-rounds.mjs';
import { showNews, newsReview } from './english-news-view.mjs';

const guides = {
  3:'“Must” is a rule. “Should” gives advice. “Could” or “might” leaves a choice.',
  4:'You can check a fact. A judgement tells you what someone thinks. These reports are made up.',
  5:'Look for a detail that tells you where or when someone wrote. These messages are made up.',
  6:'Compare what the characters do, not just what they say. The stories and reports are fictional.'
};

// The four stops fill as the reader crosses the hills. Text beside the
// illustration and named buttons on the final map convey the same progress.
function track(n) {
  const route = [[23,24],[62,14],[102,26],[149,13]];
  const stops = route.map(([x,y],i)=>
    '<circle cx="'+x+'" cy="'+y+'" r="6" fill="'+(i<n?'#ffbc62':'#fffdf1')+'"/>'+
    (i<n?'<path d="M'+(x-2.6)+' '+y+'l2 2 3.5-4.2" fill="none"/>':'')).join('');
  return '<svg viewBox="0 0 174 40" width="174" height="40" aria-hidden="true" stroke="#21535a" stroke-linecap="round" stroke-width="1.75">'+
    '<rect x="1" y="1" width="172" height="38" rx="16" fill="#daeee9" stroke="none"/>'+
    '<path d="M6 31Q43 8 72 21T168 26Q166 39 148 39H21Q12 39 6 31" fill="#b1deae" stroke="none"/>'+
    '<path d="M23 24C48 29 39 6 62 14S81 34 102 26S124 6 149 13" stroke-dasharray="3 4" fill="none"/>'+stops+'</svg>';
}

export function mountTextTrails(host,{year=3,rng=Math.random,onRoundStart,onAttempt,onComplete}={}) {
  const doc = host.ownerDocument;
  const root = el('section','english-game text-trails-game');
  root.setAttribute('aria-label','Text Trails');
  // One secondary activity per year; the baseline paired reading stays first.
  const extra = year===5 ? {name:'Build a case', make:makeCaseRound, show:showCase, review:caseReview,
    next:'Next case', done:'Cases complete!'} : year===4 || year===6 ?
    {name:'Mars newsroom', make:makeNewsRound, show:showNews, review:newsReview,
    next:'Next layout', done:'Newsroom complete!'} : null;
  let deck, index, firstTry, secondary=false;
  function el(tag,cls,text='') {
    const node = doc.createElement(tag);
    node.className = cls;
    node.textContent = text;
    return node;
  }
  function button(cls,text,run) {
    const b = el('button',cls,text);
    b.type = 'button';
    b.addEventListener('click',()=>{
      if(host.contains(root) && root.contains(b) && !b.disabled) run();
    });
    return b;
  }
  function focus(node) {
    if (node.tagName!=='BUTTON') node.tabIndex = -1;
    node.focus({preventScroll:true});
    const rect = node.getBoundingClientRect();
    if (rect.top<80 || rect.bottom>doc.documentElement.clientHeight-12) node.scrollIntoView({block:'start'});
  }
  function clips(task,pins) {
    const box = el('div','tt-pins');
    task.pages.forEach((page,i)=>{
      const line = el('p','tt-clip');
      line.append(el('b','',i===0?'A':'B'),el('span','',page.lines[pins[i]]));
      box.append(line);
    });
    return box;
  }
  function modes() {
    const bar=el('div','case-modes');
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label','Text Trails activities');
    for(const [alt,name] of [[false,'Pair texts'],[true,extra.name]]) {
      const tab=button('case-tab',name,()=>{
        secondary=alt;
        start();
      });
      tab.disabled=secondary===alt;
      tab.setAttribute('aria-pressed',String(tab.disabled));
      bar.append(tab);
    }
    return bar;
  }
  function start() {
    if (!host.contains(root)) return;
    deck = secondary ? extra.make(year,rng) : practiceRound(() => makeTrailRound(year,rng));
    index = firstTry = 0;
    onRoundStart?.();
    show();
  }
  function finish() {
    const total = deck.length-1;
    const title = el('h2','',secondary?extra.done:'Trail complete!');
    const card = el('div','prompt-card english-end');
    const map = el('div','tt-map');
    map.innerHTML = track(deck.length);
    const stops = el('div','tt-stops');
    const notes = el('div','tt-notes');
    notes.setAttribute('aria-live','polite');
    function visit(i) {
      [...stops.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      const task = deck[i];
      if(secondary) {
        notes.replaceChildren(extra.review(task,el));
        return;
      }
      notes.replaceChildren(clips(task,task.pages.map(p=>p.target)),
        el('strong','tt-conclusion',task.link),el('p','',task.why));
    }
    deck.forEach((task,i)=>stops.append(button('tt-stop',(i+1)+'. '+task.title,()=>visit(i))));
    card.append(title,map,el('p','',firstTry+' of '+total+' checks solved without help. Tap a stop to revisit the clues.'),stops);
    visit(deck.length-1);
    root.replaceChildren(card,notes,button('primary-btn','Play again',start));
    if(extra) root.append(modes());
    onComplete?.({game:'text-trails',total,solved:total,firstTry});
    focus(title);
  }

  function show() {
    const task = deck[index];
    let solved = false, assisted = false, answer = null, lastMiss;
    const pins = [null,null];
    const active = ()=>host.contains(root) && deck[index]===task;
    const status = el('div','play-status',task.practice?'Practice':'Check '+index+' of '+(deck.length-1));
    const map = el('span','tt-map');
    map.innerHTML = track(index);
    status.append(map);
    const paths=extra && index===0 ? modes() : null;
    function advance(actions) {
      const label = index===deck.length-1?'View my trail':task.practice?'Start the checks':secondary?extra.next:'Next pair';
      actions.replaceChildren(button('primary-btn',label,()=>{
        if (!active() || !solved) return;
        if (++index===deck.length) finish();
        else show();
      }));
      onAttempt?.(true);
    }
    if(secondary) {
      extra.show(task,{root,status,modes:paths,focus,el,button,onAttempt,solved:(usedHelp,controls)=>{
        if(!active() || solved) return;
        solved=true;
        if(!task.practice && !usedHelp) firstTry++;
        map.innerHTML=track(index+1);
        advance(controls);
      }});
      return;
    }
    const title = el('h3','english-question',task.title);
    const instruction = el('p','tt-instruction',task.instruction);
    const texts = el('div','tt-pages');
    const step = el('p','tt-step');
    step.setAttribute('role','status');
    const join = el('div','tt-join');
    const question = el('h4','', 'How do your clues fit together?');
    const choices = el('div','tt-choices');
    const feedback = el('p','english-feedback');
    feedback.setAttribute('role','status');
    const actions = el('div','game-actions');
    const pageNodes = task.pages.map((page,i)=>{
      const article = el('section','tt-page');
      const label = (i===0?'A':'B')+' · '+page.label;
      article.setAttribute('aria-label',label);
      const badge = el('span','tt-badge');
      badge.setAttribute('aria-hidden','true');
      const heading = el('h4','',label);
      heading.append(badge);
      article.append(heading);
      const lines = page.lines.map((line,j)=>{
        const item = button('tt-line','',()=>{
          if (!active() || solved) return;
          paths?.remove();
          pins[i] = pins[i]===j ? null : j;
          answer = null;
          feedback.textContent = '';
          paint();
          if (!pins.includes(null)) focus(join);
        });
        const mark = el('span','tt-mark',String(j+1));
        mark.setAttribute('aria-hidden','true');
        item.append(mark,el('span','',line));
        article.append(item);
        return {item,mark};
      });
      texts.append(article);
      return {lines, badge};
    });
    const options = task.options.map(label=>{
      const option = button('tt-option',label,()=>{
        if (!active() || solved || pins.includes(null) || option.disabled) return;
        answer = label;
        feedback.textContent = '';
        paint();
      });
      choices.append(option);
      return option;
    });
    const read = button('outline-btn','Read both',()=>focus(instruction));
    const hint = button('outline-btn','Hint',()=>{
      if (!active() || solved) return;
      assisted = true;
      feedback.className = 'english-feedback help';
      feedback.textContent = task.hint;
      focus(feedback);
    });
    const check = button('primary-btn','Check',()=>{
      if (!active() || solved || check.disabled) return;
      const result = checkTrail(task,pins,answer);
      if (!result.complete) return;
      feedback.textContent = result.note;
      if (!result.correct) {
        assisted = true;
        lastMiss = {pins:[...pins],answer,miss:result.miss};
        feedback.className = 'english-feedback help';
        paint();
        onAttempt?.(false);
        focus(feedback);
        return;
      }
      solved = true;
      if (!task.practice && !assisted) firstTry++;
      feedback.className = 'english-feedback solved';
      map.innerHTML = track(index+1);
      paint();
      advance(actions);
      focus(join);
    });
    function paint() {
      const ready = !pins.includes(null);
      pageNodes.forEach(({lines,badge},i)=>{
        lines.forEach(({item,mark},j)=>{
          item.setAttribute('aria-pressed',String(pins[i]===j));
          item.disabled = solved;
          mark.textContent = pins[i]===j?'●':String(j+1);
        });
        badge.textContent = pins[i]===null?'':'Pinned';
      });
      step.textContent = ready ? 'Tap a new line to move a pin.' : pins.every(i=>i===null) ?
        'Tap one line in A and one in B.' : 'Now tap a line in '+(pins[0]===null?'A':'B')+'.';
      step.hidden = solved;
      join.hidden = read.hidden = !ready;
      if (ready) {
        if (solved) {
          join.replaceChildren(clips(task,pins),el('strong','tt-conclusion',answer));
        } else {
          // Keep the choice buttons mounted when picking a link so keyboard
          // focus and scrolling are not disturbed by a new selection.
          if (!join.contains(choices)) join.append(question,clips(task,pins),choices);
          else join.querySelector('.tt-pins').replaceWith(clips(task,pins));
        }
      }
      const repeat = lastMiss && lastMiss.pins.every((pin,i)=>pin===pins[i]);
      const retry = repeat && lastMiss.miss!==2;
      options.forEach((o,i)=>{
        o.setAttribute('aria-pressed',String(task.options[i]===answer));
        o.disabled = !!retry;
      });
      read.textContent = retry ? 'Change '+(lastMiss.miss===0?'A':'B') : 'Read both';
      if (retry && !feedback.textContent) {
        feedback.className = 'english-feedback help';
        feedback.textContent = 'You tried these lines. Move the pin in '+(lastMiss.miss===0?'A':'B')+' first.';
      }
      check.disabled = solved || !ready || !answer || (repeat && (lastMiss.miss!==2 || lastMiss.answer===answer));
    }
    actions.append(read,hint,check);
    root.replaceChildren(status);
    if (paths) root.append(paths);
    if (task.practice) root.append(el('p','english-coach',guides[year]));
    root.append(title,instruction,step,texts,join,feedback,actions);
    paint();
    focus(status);
  }
  host.replaceChildren(root);
  start();
  return ()=>root.remove();
}
