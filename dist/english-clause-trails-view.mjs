import {checkTrail} from './english-clause-trails.mjs';

// Read the original, connected paragraph throughout. In the first pass only
// topic words are controls. In the second, activate the two text links.
function paragraph(q,el,interactive) {
  const body=el('p','trail-copy');
  q.lines.forEach((line,i)=>{
    if (i) body.append(' ');
    for (const {kind,text} of line) {
      const control=interactive?.(kind,text,i);
      if (control) body.append(control);
      else if (kind==='topic') body.append(el('mark','trail-topic',text));
      else if (text===q.link) body.append(el('strong','trail-signal',text));
      else body.append(text);
    }
  });
  return body;
}

function ribbon(el) {
  const line=el('div','trail-thread');
  line.setAttribute('aria-live','polite');
  return line;
}
function connect(line,words,el) {
  line.replaceChildren();
  words.forEach((word,i)=>{
    if (i) line.append(' → ');
    line.append(el('span','',word || '…'));
  });
}
function rule(q) {
  return '“'+q.link+'” '+q.rule;
}

function completedCopy(q,el) {
  const copy=paragraph(q,el);
  copy.append(' ',el('strong','trail-finish',q.answer));
  return copy;
}

export function trailBook(deck,el,button) {
  const book=el('div','trail-book');
  const tabs=el('div','trail-tabs');
  const sheet=el('div','trail-paper');
  sheet.setAttribute('aria-live','polite');
  function open(index) {
    [...tabs.children].forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===index)));
    const q=deck[index];
    const thread=ribbon(el);
    connect(thread,q.key,el);
    sheet.replaceChildren(thread,completedCopy(q,el),el('p','trail-tip',rule(q)));
  }
  deck.forEach((q,i)=>tabs.append(button('trail-tab',q.title,()=>open(i))));
  open(deck.length-1);
  book.append(tabs,sheet);
  return book;
}

function focus(node) {
  node.tabIndex=-1;
  node.focus({preventScroll:true});
  const rect=node.getBoundingClientRect();
  if (rect.top<80 || rect.bottom>node.ownerDocument.documentElement.clientHeight-10) {
    node.scrollIntoView({block:'center'});
  }
}

export function showTrail(q,{el,button,root,status,modes,onAttempt,complete}) {
  const words=[null,null,null];
  let link=null,ending=null,assisted=false;
  const heading=el('h3','english-question',q.title);
  const thread=ribbon(el);
  const paper=el('div','trail-paper');
  const prompt=el('p','trail-task');
  const note=el('p','trail-tip');
  const feedback=el('p','english-feedback');
  feedback.setAttribute('role','status');
  const options=el('div','trail-options');
  const actions=el('div','game-actions clause-controls');
  const coach=el('p','english-coach','Related words hold a paragraph together. A trail about pets might be cat → dog → rabbit.');
  function help(text,wrong=false) {
    assisted=true;
    feedback.className='english-feedback help';
    feedback.textContent=text;
    if (wrong) onAttempt?.(false);
    focus(feedback);
  }
  const hint=button('outline-btn','Hint',()=>{
    if (paper.dataset.step==='words') {
      const i=q.key.findIndex((word,n)=>word!==words[n]);
      help(i<0?'Your three words fit the topic. Check your trail.':
        'Try “'+q.key[i]+'” in sentence '+(i+1)+'.');
    } else if (paper.dataset.step==='link') help(rule(q));
    else help('Follow the link and stay on topic: '+q.answer);
  });

  function finishLine() {
    paper.dataset.step='ending';
    prompt.textContent=q.prompt;
    note.textContent=rule(q);
    const text=paragraph(q,el);
    const last=el('span','trail-preview');
    last.setAttribute('aria-live','polite');
    text.append(' ',last);
    paper.replaceChildren(text);
    const check=button('primary-btn','Check ending',()=>{
      const result=checkTrail(q,words,link,ending);
      if (!result.complete) return;
      if (!result.correct) {
        check.disabled=true;
        help(result.clue,true);
        return;
      }
      paper.dataset.step='done';
      paper.replaceChildren(completedCopy(q,el));
      prompt.remove();
      options.remove();
      feedback.className='english-feedback solved';
      feedback.textContent='The last sentence follows the link and stays on topic.';
      complete(assisted,actions);
    });
    check.disabled=true;
    for (const value of q.choices) {
      const pick=button('trail-ending',value,()=>{
        ending=value;
        feedback.textContent='';
        last.textContent=ending;
        [...options.children].forEach(node=>node.setAttribute('aria-pressed',String(node===pick)));
        check.disabled=false;
      });
      pick.setAttribute('aria-pressed','false');
      options.append(pick);
    }
    actions.replaceChildren(hint,check);
    focus(prompt);
  }

  function chooseLink() {
    paper.dataset.step='link';
    coach.remove();
    feedback.textContent='';
    prompt.textContent=q.kind==='time'?'Tap the words that move the story forward in time.':
      'Tap the word that shows a plan depends on something.';
    if (q.practice) note.textContent='A time link tells us when. A condition tells us what a plan depends on.';
    paper.replaceChildren(paragraph(q,el,(kind,text)=>{
      if (kind!=='link') return;
      const pick=button('trail-link',text,()=>{
        const result=checkTrail(q,words,text);
        if (result.step==='link') {
          pick.disabled=true;
          help(result.clue,true);
          return;
        }
        link=text;
        feedback.textContent='';
        finishLine();
      });
      return pick;
    }));
    actions.replaceChildren(hint);
    focus(prompt);
  }

  function trace() {
    paper.dataset.step='words';
    prompt.textContent='Find '+q.topic+'. Tap one word per sentence.';
    const check=button('primary-btn','Check trail',()=>{
      const result=checkTrail(q,words);
      if (result.step==='link') { chooseLink(); return; }
      if (!result.complete) return;
      check.disabled=true;
      help(result.clue,true);
    });
    const chips=[];
    function paint() {
      feedback.textContent='';
      for (const {i,node} of chips) node.setAttribute('aria-pressed',String(words[i]===node.textContent));
      check.disabled=words.includes(null);
      connect(thread,words,el);
    }
    paper.replaceChildren(paragraph(q,el,(kind,text,i)=>{
      if (kind==='link') return el('span','',text);
      if (kind==='text') return;
      const node=button('trail-word',text,()=>{
        modes?.remove();
        words[i]=words[i]===text?null:text;
        paint();
      });
      chips.push({i,node});
      return node;
    }));
    actions.append(hint,check);
    paint();
  }
  root.replaceChildren(status);
  if (modes) root.append(modes);
  if (q.practice) root.append(coach);
  root.append(heading,prompt,note,paper,thread,options,feedback,actions);
  trace();
  focus(status);
}
