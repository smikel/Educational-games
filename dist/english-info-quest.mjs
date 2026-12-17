import { practiceRound } from './practice-round.mjs';
import {infoQuestRound,readBookmark,checkBookmark,directoryClue} from './english-info-quest-pages.mjs';

const starts = {
  contents:'Contents',index:'Index',links:'Home',menu:'Menu',
  headlines:'Headlines',pictures:'Picture links',plan:'Plan',results:'Contents'
};
const instructions = {
  contents:'Open a topic to find its page.',index:'Find a key word from A to Z. Tap to turn the page.',
  links:'Follow a link to open a page.',menu:'Open the menu to see the pages.',
  headlines:'Skim the headlines. Open the story you need.',pictures:'Use the pictures and labels to choose a page.',
  plan:'Skim the headings. Find the printed detail first.',results:'Use the contents to open a chapter or the glossary.'
};
const iconPaths = {
  calendar:'M4 6H28V28H4ZM4 12H28M10 3V9M22 3V9M9 17H13M19 17H23M9 22H13',
  bag:'M11 9V5Q16 1 21 5V9M5 27V14Q5 8 11 8H21Q27 8 27 14V27ZM10 27V18H22V27M10 21H22',
  map:'M3 8L12 4L20 8L29 4V24L20 28L12 24L3 28ZM12 4V24M20 8V28'
};

export function mountInfoQuest(host,{year=3,rng=Math.random,onRoundStart,onAttempt,onComplete}={}) {
  const doc = host.ownerDocument;
  const root = el('section','english-game info-quest-game');
  root.setAttribute('aria-label','Info Quest');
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
    const rect = node.getBoundingClientRect();
    if (rect.top<80 || rect.bottom>doc.documentElement.clientHeight-12) node.scrollIntoView({block:'start'});
  }
  function icon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = doc.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 32 32');
    svg.setAttribute('aria-hidden','true');
    const path = doc.createElementNS(ns,'path');
    path.setAttribute('d',iconPaths[name]);
    svg.append(path);
    return svg;
  }
  function start() {
    deck = practiceRound(() => infoQuestRound(year,rng));
    index = firstTry = 0;
    onRoundStart?.();
    show();
  }
  function pocket(q,mark) {
    const data = readBookmark(q,mark);
    const note = el('div','iq-pocket');
    if (data) {
      const label = data.publication+' › '+data.heading;
      note.append(el('small','',label),el('strong','',data.label+': '+data.value));
    } else note.append(el('span','','Tap a detail on a page to bookmark it.'));
    return note;
  }
  function review(q) {
    const card = el('div','iq-review');
    card.append(el('p','iq-question',q.question),pocket(q,q.goal));
    if (q.check.notice) card.append(el('p','iq-update','Update: '+q.check.notice));
    card.append(el('p','iq-reason',q.check.note));
    return card;
  }
  function finish() {
    const total = deck.length-1;
    const heading = el('h2','',total+' finds saved!');
    const end = el('div','prompt-card english-end');
    end.append(heading,el('p','',firstTry+' of '+total+' checks solved without help. Tap a tab to revisit a find.'));
    const tabs = el('div','iq-tabs');
    const page = el('div','iq-scrapbook');
    page.setAttribute('aria-live','polite');
    function open(i) {
      [...tabs.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      page.replaceChildren(review(deck[i]));
    }
    deck.forEach((q,i)=>tabs.append(button('iq-tab',q.title,()=>open(i))));
    open(deck.length-1);
    root.dataset.phase = 'review';
    root.replaceChildren(end,tabs,page,button('primary-btn','Play again',start));
    onComplete?.({game:'info-quest',total,solved:total,firstTry, masteryEligible:true});
    focus(heading);
  }
  function show() {
    const q = deck[index];
    const status = el('div','play-status',q.practice?'Practice':'Check '+index+' of '+(deck.length-1));
    const dots = el('span','math-progress');
    dots.setAttribute('aria-hidden','true');
    deck.forEach((_,i)=>dots.append(el('i',i<index?'done':i===index?'active':'')));
    status.append(dots);
    const question = el('h3','iq-question',q.question);
    const feedback = el('p','english-feedback help');
    feedback.setAttribute('role','status');
    let source = year===6 ? null : 0;
    let page = null,mark = null,assisted = false,rejected = null;
    const missed = new Set();
    function stage(name,...children) {
      feedback.textContent = '';
      root.dataset.phase = name;
      root.replaceChildren(status,...children);
      focus(status);
    }
    function help(text,wrong=false) {
      assisted = true;
      feedback.textContent = text;
      if (wrong) onAttempt?.(false);
      focus(feedback);
    }
    function done() {
      if (!q.practice && !assisted) firstTry++;
      dots.children[index].className = 'done';
      const label = q.practice?'Start the checks':index===deck.length-1?'See my finds':'Next quest';
      const next = button('primary-btn',label,()=>{
        if (++index===deck.length) finish();
        else show();
      });
      stage('done',el('h3','english-question','Bookmark saved!'),review(q),next);
      onAttempt?.(true);
    }
    function explain() {
      const check = q.check;
      const choices = el('div','iq-stack');
      for (const text of check.options) {
        const b = button('iq-option',text,()=>{
          if (text===check.key) { done(); return; }
          b.disabled = true;
          missed.add(text);
          help(year===5?'Check who the update affects. The printed detail may still be right.':
            'Think about the feature you used. You can look again without losing your bookmark.',true);
        });
        b.disabled = missed.has(text);
        choices.append(b);
      }
      const controls = el('div','game-actions');
      controls.append(button('outline-btn','Look again',()=>{ page=null; browse(); }),
        button('outline-btn','Hint',()=>help('Look for: '+check.key)));
      const nodes = [question,pocket(q,mark)];
      if (check.notice) nodes.push(el('p','iq-update','Update: '+check.notice));
      stage('explain',...nodes,el('h3','english-question',check.prompt),choices,feedback,controls);
    }
    function hint() {
      const data = readBookmark(q,q.goal);
      if (year===6 && source!==q.goal.source) help('In the results, look for '+data.publication+'.');
      else if (page!==q.goal.page) help('Look for '+directoryClue(q)+'.');
      else help('Bookmark the line for '+data.label+'.');
    }
    function browse() {
      const panel = el('div','iq-browser');
      const list = el('div','iq-stack');
      const title = el('div','iq-title',q.title);
      const folder = el('div','iq-folder');
      folder.setAttribute('aria-live','polite');
      const controls = el('div','game-actions');
      const submit = button('primary-btn','Check find',()=>{
        const result = checkBookmark(q,mark);
        if (result.correct) { explain(); return; }
        rejected = mark;
        source = mark.source;
        page = mark.page;
        browse();
        help(result.note,true);
      });
      const rows = [];
      function update() {
        folder.replaceChildren(pocket(q,mark));
        rows.forEach((b,i)=>b.setAttribute('aria-pressed',String(mark?.source===source && mark?.page===page && mark?.row===i)));
        submit.disabled = !mark || mark===rejected;
      }
      function open(selected) {
        page = selected;
        browse();
      }
      const back = name=>button('iq-back','Back to '+name,()=>open(null));
      controls.append(button('outline-btn','Hint',hint),submit);
      panel.dataset.mode = q.mode;
      panel.append(title);
      if (source===null) {
        panel.append(el('p','iq-guide','Guide search · Choose the publisher and year.'));
        for (const n of q.sourceOrder) {
          const result = button('iq-entry iq-result',q.sources[n],()=>{ source=n; open(null); });
          list.append(result);
        }
      } else {
        if (year===6) {
          title.append(el('small','',q.sources[source]));
          panel.append(button('iq-back','Back to results',()=>{ source=null; open(null); }));
        }
        if (page===null) {
          if (q.mode!=='menu') panel.append(el('h4','iq-heading',starts[q.mode]));
          panel.append(el('p','iq-guide',instructions[q.mode]));
          if (q.mode==='menu') {
            const drop = button('iq-menu','Menu ▾',()=>{
              list.hidden = !list.hidden;
              drop.setAttribute('aria-expanded',String(!list.hidden));
              drop.textContent = list.hidden?'Menu ▾':'Menu ▴';
            });
            list.hidden = true;
            drop.setAttribute('aria-expanded','false');
            panel.append(drop);
          }
          if (q.mode==='index') {
            for (const item of q.index) {
              const link = button('iq-entry iq-page',item.label,()=>open(item.page));
              link.append(el('span','','p. '+q.pages[item.page].number));
              list.append(link);
            }
          } else {
            q.pages.forEach((section,i)=>{
              const text = q.mode==='headlines'?section.headline:section.title;
              const link = button('iq-entry',text,()=>open(i));
              if (['contents','results'].includes(q.mode)) {
                link.classList.add('iq-page');
                link.append(el('span','','p. '+section.number));
              } else if (q.mode==='headlines' || q.mode==='plan') {
                link.append(el('small','',section.summary));
              } else if (q.mode==='pictures') link.prepend(icon(section.icon));
              list.append(link);
            });
          }
        } else {
          const section = q.pages[page];
          const prefix = ['contents','index','results'].includes(q.mode)?'p. '+section.number+' · ':'';
          panel.append(back(starts[q.mode].toLowerCase()),el('h4','iq-heading',prefix+section.title));
          section.entries.forEach((entry,i)=>{
            const b = button('iq-detail','',()=>{
              const selected = b.getAttribute('aria-pressed')==='true';
              mark = selected?null:{source,page,row:i};
              feedback.textContent = '';
              update();
            });
            b.append(el('strong','',entry.label),el('span','',entry.values[source]));
            rows.push(b);
            list.append(b);
          });
        }
      }
      panel.append(list);
      update();
      const children = [question];
      if (q.practice && page===null && !mark) children.push(el('p','english-coach',[
        'Match a topic to its page. Tap a detail and check your find. Looking around is free.',
        'Open the menu, choose a page and tap a detail. Go back if you need to.',
        'Skim for the topic. Scan for the right row, then check a new notice.',
        'Choose the right guide first. Use its contents, then bookmark one detail.'
      ][year-3]));
      stage(page!==null?'page':source===null?'search':'directory',...children,panel,folder,feedback,controls);
    }
    browse();
  }
  host.replaceChildren(root);
  start();
  return ()=>root.remove();
}
