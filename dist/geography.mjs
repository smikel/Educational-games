import { checkGeography, geographyLevels, geographyRound, mapLegend } from './geography-data.mjs';

const seasons = ['Summer','Autumn','Winter','Spring'];
const make = (tag, className, copy) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (copy != null) node.textContent = copy;
  return node;
};
const button = (copy, handler, className) => {
  const node = make('button',className,copy);
  node.type = 'button';
  node.addEventListener('click',handler);
  return node;
};
const tools = {
  map:'Match the symbol to the legend first. The top of the map is north.',
  climate:'Compare bars for the season named in the clue. Both places use the same scale.',
  repair:'Each action should solve one of the two problems. Check the token cost as well.',
  case:'Pick a plan that meets the goal, then choose the observation that most directly supports it.'
};
const group = (label,className) => {
  const node = make('div',className);
  node.setAttribute('role','group');
  node.setAttribute('aria-label',label);
  return node;
};

function mapBoard(q,choose) {
  const wrap = make('div','geo-mapper');
  const legend = group('Map legend','geo-legend');
  for (const [icon,name,symbol] of Object.values(mapLegend)) {
    const key = make('span','geo-key');
    const sign = make('span','',icon+' ');
    sign.setAttribute('aria-hidden','true');
    key.append(sign,make('span','sr-only',symbol+' means '),document.createTextNode(name));
    legend.append(key);
  }
  const grid = group(q.title+' map, columns 1 to 3 and rows A to C. North is at the top.','geo-map');
  const cells = q.cards.map((item,i)=>{
    const coordinate = 'ABC'[Math.floor(i/3)]+(1+i%3);
    const [icon,,symbol] = mapLegend[item];
    const key = button('',()=>choose(i),'geo-cell');
    key.dataset.feature = item;
    key.setAttribute('aria-label',coordinate+', '+symbol);
    key.append(make('span','geo-coordinate',coordinate),make('strong','geo-icon',icon));
    return key;
  });
  grid.append(...cells);
  const north = make('p','geo-north','↑ North');
  wrap.append(north,grid,legend);
  return {wrap,cells};
}

function climateBoard(q) {
  const table = make('table','geo-rain');
  table.append(make('caption','','Seasonal rainfall · model data (mm)'));
  const head = make('thead');
  const row = make('tr');
  ['Season',q.a[0],q.b[0]].forEach(label=>{
    const cell = make('th','',label);
    cell.scope = 'col';
    row.append(cell);
  });
  head.append(row);
  const body = make('tbody');
  seasons.forEach((season,i)=>{
    const tr = make('tr');
    const label = make('th','',season);
    label.scope = 'row';
    tr.append(label);
    [q.a[i+1],q.b[i+1]].forEach(amount=>{
      const datum = make('td');
      const track = make('span','geo-rain-track');
      track.setAttribute('aria-hidden','true');
      const bar = make('span','geo-rain-bar');
      // All tracks represent the same 200 mm scale in every comparison.
      bar.style.width = (amount/2)+'%';
      track.append(bar);
      datum.append(make('strong','',String(amount)),track);
      tr.append(datum);
    });
    body.append(tr);
  });
  table.append(head,body);
  return table;
}

export function mountGeography(root, {year=3,rng=Math.random,onAttempt,onComplete,onRoundStart}={}) {
  const level = geographyLevels[year];
  const wrap = make('div','geo-journey');
  root.replaceChildren(wrap);
  let questions,index,solved,firstTry;
  const headingStyle = node=>{node.tabIndex = -1;return node;};
  function start(moveFocus=false) {
    questions = geographyRound(year,rng);
    index = solved = firstTry = 0;
    onRoundStart?.();
    draw(moveFocus);
  }
  function finish() {
    const h = headingStyle(make('h2','','Expedition complete!'));
    const result = make('div','geo-finish');
    result.append(h,make('p','',solved+' of '+questions.length+' missions solved.'),button('Play again',()=>start(true),'primary-btn'));
    wrap.replaceChildren(result);
    h.focus();
    onComplete?.({game:'geography',total:questions.length,solved,firstTry,masteryEligible:true});
  }
  function draw(moveFocus) {
    const q = questions[index];
    let selected = [], wrong = false, hinted = false, locked = false;
    let refresh = ()=>{};
    const header = make('div','geo-head');
    header.append(make('p','geo-kicker','GEOGRAPHY · YEAR '+year+' · STAGE '+level.stage),
      make('p','geo-intro',level.description));
    const paper = make('section','geo-paper');
    const title = headingStyle(make('h2','geo-mission',q.title));
    const count = make('p','geo-progress','Mission '+(index+1)+' of '+questions.length);
    const prompt = make('p','geo-prompt',q.prompt ?? q.scene);
    const evidenceNote = q.kind === 'map' ? 'Practice map · not to scale'
      : q.kind === 'climate' ? '' : 'Fictional field report';
    paper.append(count,title);
    if (evidenceNote) paper.append(make('p','geo-note',evidenceNote));
    if (q.kind === 'repair') paper.append(make('p','geo-scene',q.scene));
    paper.append(prompt);
    const flags = [];
    const choose = (i,slot=0) => {
      if (locked) return;
      if (q.kind === 'repair') {
        if (selected.includes(i)) selected = selected.filter(value=>value!==i);
        else if (selected.length < 2) selected.push(i);
        else {
          status.textContent = 'Choose just two actions. Deselect one before adding another.';
          return;
        }
      } else selected[slot] = i;
      status.textContent = '';
      refresh();
    };
    const choices = (label, answers, slot=0) => {
      const set = group(label,'geo-choices');
      answers.forEach((answer,i)=>{
        const item = button('',()=>choose(i,slot),'geo-choice');
        if (Array.isArray(answer)) {
          item.append(make('span','',answer[0]),make('small','geo-cost',answer[1]+' tokens'));
        } else item.textContent = answer;
        flags.push({item,i,slot});
        set.append(item);
      });
      return set;
    };
    if (q.kind === 'map') {
      const {wrap:map,cells} = mapBoard(q,choose);
      cells.forEach((item,i)=>flags.push({item,i,slot:0}));
      paper.append(map);
    }
    if (q.kind === 'climate') paper.append(climateBoard(q),choices('Rainfall answer',q.choices));
    const budget = make('p','geo-budget');
    if (q.kind === 'repair') {
      budget.setAttribute('role','status');
      paper.append(budget,choices('Repair actions',q.choices));
    }
    if (q.kind === 'case') {
      paper.append(make('h3','','1. Choose a plan'),choices('Choose a plan',q.choices),
        make('h3','','2. Pin its strongest evidence'),choices('Pin its strongest evidence',q.clues,1));
    }
    const hint = make('p','geo-hint');
    hint.setAttribute('role','status');
    hint.hidden = true;
    const status = make('p','geo-feedback');
    status.setAttribute('role','status');
    const hasAnswer = ()=>q.kind === 'case' ? selected[0] != null && selected[1] != null : selected.length === (q.kind === 'repair'?2:1);
    const showAnswer = button('Show solution',()=>complete(false),'outline-btn');
    showAnswer.hidden = true;
    const hintButton = button('Hint',()=>{
      hinted = true;
      hint.hidden = false;
      hint.textContent = tools[q.kind];
    },'outline-btn');
    const check = button('Check',()=>{
      if (!hasAnswer() || locked) return;
      const correct = checkGeography(q,selected);
      onAttempt?.(correct);
      if (correct) {
        solved += 1;
        if (!wrong && !hinted) firstTry += 1;
        complete(true);
      } else {
        wrong = true;
        status.textContent = q.kind === 'repair' && selected.reduce((sum,i)=>sum+q.choices[i][1],0) > q.budget
          ? 'That plan costs too many tokens. Try a different pair.'
          : 'Not quite. Take another look at the clues and try again.';
        showAnswer.hidden = false;
      }
    },'primary-btn');
    const next = button(index===questions.length-1?'Finish expedition':'Next mission',()=>{
      if (!locked) return;
      if (index===questions.length-1) finish();
      else { index += 1; draw(true); }
    },'primary-btn');
    next.hidden = true;
    function complete(correct) {
      locked = true;
      selected = q.kind === 'repair' ? [...q.answer] : q.kind === 'case' ? [q.answer,q.evidence] : [q.answer];
      refresh();
      status.textContent = (correct?'You got it! ':'Here’s the solution. ')+q.why;
      status.classList.add('geo-success');
      hintButton.hidden = showAnswer.hidden = check.hidden = true;
      next.hidden = false;
      next.focus();
    }
    refresh = ()=>{
      for (const {item,i,slot} of flags) {
        const chosen = q.kind === 'repair' ? selected.includes(i) : selected[slot] === i;
        item.setAttribute('aria-pressed',String(chosen));
        if (locked) item.disabled = true;
      }
      check.disabled = !hasAnswer() || locked;
      if (q.kind === 'repair') budget.textContent = selected.reduce((sum,i)=>sum+q.choices[i][1],0)
        +' of '+q.budget+' tokens used · '+selected.length+' of 2 actions';
    };
    refresh();
    const actions = make('div','geo-actions');
    actions.append(check,hintButton,showAnswer,next);
    paper.append(hint,status,actions);
    wrap.replaceChildren(header,paper);
    if (moveFocus) title.focus();
  }
  start();
}
