// Shared routine for two distinct Year 3 activities. Only a fully finished
// page triggers a carrot. Looking again or receiving corrective feedback
// marks that check as assisted, without taking away the completed page.
export function shuffle(items,rng) {
  const copy = [...items];
  for (let i=copy.length-1;i>0;i--) {
    const j = Math.floor(rng()*(i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}

export function bookRound(year,groups,build,rng) {
  if (year!==3) throw new RangeError('This is a Year 3 activity.');
  const pools = groups.map(g=>shuffle(g,rng));
  const page = (group,practice)=>({
    year,group,practice,...build(pools[group][practice?1:0],group,rng)
  });
  return [page(0,true),...shuffle(groups.map((_,i)=>page(i,false)),rng)];
}

export function mountBook(host,{year=3,rng=Math.random,onRoundStart,onAttempt,onComplete},
                          {game,title,draw,play,review}) {
  const doc = host.ownerDocument;
  const root = el('section','english-game '+game+'-game');
  root.setAttribute('aria-label',title);
  let deck,index,firstTry;
  function el(tag,cls,text='') {
    const n = doc.createElement(tag);
    n.className = cls;
    n.textContent = text;
    return n;
  }
  function button(cls,text,run) {
    const b = el('button',cls,text);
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
  const ui = {root,el,button};
  function start() {
    deck = draw(year,rng);
    index = firstTry = 0;
    onRoundStart?.();
    show();
  }
  function finish() {
    const total = deck.length-1;
    const heading = el('h2','','Four pages complete!');
    const top = el('div','prompt-card english-end');
    top.append(heading,el('p','',firstTry+' of '+total+' checks solved without help. Tap a page to open it.'));
    const tabs = el('div','book-tabs');
    const page = el('div','book-page');
    page.setAttribute('aria-live','polite');
    function open(i) {
      [...tabs.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      page.replaceChildren(review(deck[i],ui));
    }
    deck.forEach((q,i)=>tabs.append(button('book-tab',q.title,()=>open(i))));
    open(deck.length-1);
    root.dataset.phase='review';
    root.replaceChildren(top,tabs,page,button('primary-btn','Play again',start));
    onComplete?.({game,total,solved:total,firstTry});
    focus(heading);
  }
  function show() {
    const q=deck[index];
    const status=el('div','play-status',q.practice?'Practice':'Check '+index+' of 3');
    const dots=el('span','math-progress');
    dots.setAttribute('aria-hidden','true');
    deck.forEach((_,i)=>dots.append(el('i',i<index?'done':i===index?'active':'')));
    status.append(dots);
    let assisted=false, saved=false;
    const feedback=el('p','english-feedback help');
    feedback.setAttribute('role','status');
    function present(phase,...nodes) {
      feedback.textContent='';
      root.dataset.phase=phase;
      root.replaceChildren(status,...nodes);
      focus(status);
    }
    function help(text,wrong=false) {
      assisted=true;
      feedback.textContent=text;
      if (wrong) onAttempt?.(false);
      focus(feedback);
    }
    function done() {
      if (saved) return;
      saved=true;
      if (!q.practice && !assisted) firstTry++;
      dots.children[index].className='done';
      const label=q.practice?'Start the checks':index===deck.length-1?'Read my book':'Next page';
      const next=button('primary-btn',label,()=>{
        if (++index===deck.length) finish();
        else show();
      });
      present('done',el('h3','english-question','Page saved!'),review(q,ui),next);
      onAttempt?.(true);
    }
    play(q,{...ui,present,feedback,help,done});
  }
  host.replaceChildren(root);
  start();
  return ()=>root.remove();
}
