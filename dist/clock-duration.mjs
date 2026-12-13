// Year 3. One challenge uses one base unit throughout. A button advances the
// model instantly. It never consults the system clock or starts a countdown.
const scales = {
  seconds:{small:'second',short:'sec',big:'minute',long:'min',base:60,steps:[60,30,10,5]},
  minutes:{small:'minute',short:'min',big:'hour',long:'hr',base:60,steps:[60,30,10,5]},
  hours:{small:'hour',short:'hr',big:'day',long:'day',base:24,steps:[24,12,6,2]}
};
const count = (n,word)=>n+' '+word+(n===1?'':'s');
const pick = (a,rng)=>a[Math.floor(rng()*a.length)];
function shuffle(a,rng) {
  const list=[...a];
  for (let i=list.length-1;i>0;i--) {
    const j=Math.floor(rng()*(i+1));
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}

export function splitDuration(value,unit) {
  const scale=scales[unit];
  if (!Number.isInteger(value) || value<0 || !scale?.base) return null;
  const big=Math.floor(value/scale.base), small=value%scale.base;
  const text=[big?count(big,scale.big):'',small||!big?count(small,scale.small):''].filter(Boolean).join(' ');
  return {big,small,text};
}

function timer(title, unit, parts, rng, practice=false) {
  const scale=scales[unit];
  const total=parts[0]+parts[1];
  const benchmarks=[scale.base/2,scale.base,scale.base*2];
  const nearest=benchmarks.reduce((a,b)=>Math.abs(a-total)<Math.abs(b-total)?a:b);
  const compare=total===scale.base?'Same':total<scale.base?'Shorter':'Longer';
  const one=count(1,scale.big);
  const estimate=splitDuration(nearest,unit).text;
  const exact=splitDuration(total,unit).text;
  return {
    kind:'timer',practice,unit,total,parts,nearest,compare,
    prompt:title,
    story:count(parts[0],scale.small)+' + '+count(parts[1],scale.small)+'. No break.',
    estimates:shuffle(benchmarks,rng),
    tip:'Every '+scale.base+' '+unit+' makes '+one+'. Add both parts, then compare with that mark.',
    why:one+' = '+scale.base+' '+unit+'. '+parts.join(' + ')+' = '+total+' '+unit+'. '+
      (total>scale.base?'That is '+exact+'. ':'')+
      (compare==='Same'?'It matches '+one+'.':compare+' than '+one+'.')+
      (nearest!==total?' The closest estimate was '+estimate+'.':'')
  };
}

function plan(longer) {
  const limit=longer?2:1;
  const cards = longer ?
    [['Dance',75],['Stretch',30],['Sing',60],['Juggle',45]] :
    [['Clap',15],['Stretch',20],['Dance',45],['Hop',30]];
  return {
    kind:'plan',limit,cards,
    prompt:'Plan a '+limit+'-minute break.',
    story:'Pick two activities that fill the break exactly. Tap again to take one out.',
    tip:'Each minute lasts 60 seconds. Take one activity away from the whole break. What still fits?',
    why:longer?'75 + 45 = 120 seconds. Two groups of 60 make two minutes.':
      '15 + 45 = 60 seconds. That fills one minute exactly.'
  };
}

function order(travel,rng) {
  const cards=travel ?
    [['Bus ride',3,'hour'],['Train trip',22,'hour'],['Island stay',1,'day'],['Ferry trip',26,'hour']] :
    [['Sprint',45,'second'],['Lunch',30,'minute'],['Art class',1,'hour'],['Film',75,'minute']];
  const deck=shuffle(cards,rng);
  // Even the highest legal random draw must require some rearranging.
  if (deck.every((c,i)=>c===cards[i])) deck.push(deck.shift());
  return {
    kind:'order',cards:deck,
    prompt:'Shortest to longest.',
    story:'Tap each event in order. Start with the one that takes the least time.',
    tip:travel?'Compare the hours with 24. A whole day has 24 hours.':
      'A minute has 60 seconds. An hour has 60 minutes. Compare with one hour.',
    why:travel?'One day is 24 hours. It falls between the 22-hour train trip and the 26-hour ferry trip.':
      '45 seconds is less than one minute. Art takes 60 minutes, so the 75-minute film comes last.'
  };
}

export function makeDurationRound(rng=Math.random) {
  return [
    timer('Time two short dances.','seconds',[45,30],rng,true),
    timer('Time two skipping rounds.','seconds',pick([[20,30],[15,20],[40,20],[50,55]],rng),rng),
    timer('Time two shows.','minutes',pick([[55,10],[10,25],[45,15],[55,40],[35,15]],rng),rng),
    timer('Time two long train trips.','hours',pick([[10,12],[6,8],[12,12],[14,16],[20,22]],rng),rng),
    plan(rng()>=0.5),order(rng()>=0.5,rng)
  ];
}

const inSeconds={second:1,minute:60,hour:3600,day:86400};
export function checkDuration(q,state) {
  if (q.kind==='timer') {
    if (state.estimate!==q.nearest) return {ok:false,message:'Try a closer estimate for both parts together. '+q.tip};
    if (state.time!==q.total) return {ok:false,message:state.time>q.total?
      'The timer went too far. Undo a step and try a smaller jump.':
      'The timer is short. Count both parts, not just the first.'};
    if (state.compare!==q.compare) return {ok:false,message:'Your timer fits! Compare that length with one '+scales[q.unit].big+'.'};
    return {ok:true};
  }
  const picks=state.picks;
  if (!Array.isArray(picks) || picks.some(i=>!Number.isInteger(i)||!q.cards[i]) ||
      new Set(picks).size!==picks.length) return {ok:false,message:'Only use each event once.'};
  if (q.kind==='plan') {
    if (picks.length!==2) return {ok:false,message:'Choose two different activities.'};
    const room=q.limit*60;
    if (state.seconds!==room) return {ok:false,message:'Check how many seconds fill the break. One minute has 60 seconds.'};
    const used=picks.reduce((n,i)=>n+q.cards[i][1],0);
    if (used!==room) return {ok:false,message:count(Math.abs(room-used),'second')+
      (used>room?' over. Swap an activity for a shorter one.':' still free. Try a longer activity.')};
    return {ok:true};
  }
  if (picks.length!==q.cards.length) return {ok:false,message:'Use all the events.'};
  const seconds=picks.map(i=>q.cards[i][1]*inSeconds[q.cards[i][2]]);
  const bad=seconds.findIndex((s,i)=>i>0 && s<=seconds[i-1]);
  if (bad>=0) return {ok:false,message:'Compare '+q.cards[picks[bad-1]][0]+' and '+q.cards[picks[bad]][0]+'. '+q.tip};
  return {ok:true};
}

function timerBoard(q,update,{element,button,optionsGroup},board) {
  const scale=scales[q.unit];
  const state={};
  const history=[];
  const label=text=>element('div','cd-label',text);
  const panel=element('div','cd-controls');
  panel.hidden=true;
  if (q.practice) board.append(element('div','cd-guide',
    'About 1 minute. Start at zero. Tap +1 min, +10 sec, then +5 sec. That takes you past a minute.'));
  const estimates=optionsGroup('Nearest estimate',q.estimates,n=>splitDuration(n,q.unit).text,value=>{
    state.estimate=value;
    panel.hidden=false;
    refresh();
  });
  board.append(label('Which estimate is closest?'),estimates,panel);
  const readout=element('div','cd-timer');
  readout.setAttribute('role','timer');
  readout.setAttribute('aria-live','polite');
  const big=element('strong',''), small=element('strong','');
  const field=(digits,name)=>{
    const outer=element('div','cd-digit');
    outer.append(digits,element('span','',name));
    return outer;
  };
  readout.append(field(big,scale.big+'s'),element('b','',':'),field(small,q.unit));
  const increments=element('div','y3-row');
  const steps=scale.steps.map(step=>button('+'+(step===scale.base?'1 '+scale.long:step+' '+scale.short),()=>{
    history.push(step);
    refresh();
  }));
  increments.append(...steps);
  const undo=button('Undo',()=>{history.pop();refresh();});
  const reset=button('Reset timer',()=>{history.length=0;refresh();});
  const edits=element('div','y3-row');
  edits.append(undo,reset);
  const compare='Compared with 1 '+scale.big+'?';
  panel.append(label('Set the exact total. No waiting.'),readout,increments,edits,label(compare),
    optionsGroup(compare,['Shorter','Same','Longer'],String,value=>{state.compare=value;refresh();}));
  function refresh() {
    state.time=history.reduce((sum,n)=>sum+n,0);
    const converted=splitDuration(state.time,q.unit);
    big.textContent=String(converted.big).padStart(2,'0');
    small.textContent=String(converted.small).padStart(2,'0');
    readout.setAttribute('aria-label','Elapsed: '+converted.text);
    steps.forEach((b,i)=>b.disabled=state.time+scale.steps[i]>3*scale.base);
    undo.disabled=reset.disabled=!history.length;
    update(!!state.estimate && state.time>0 && !!state.compare);
  }
  refresh();
  return ()=>checkDuration(q,state);
}

function cardsBoard(q,update,{element,button,optionsGroup},board) {
  const plan=q.kind==='plan';
  const state={picks:[]};
  const deck=element('div','cd-deck');
  const status=element('div','cd-label');
  status.setAttribute('role','status');
  const tiles=q.cards.map(([event,n,unit],i)=>{
    const text=event+' · '+count(n,unit||'second');
    const tile=button('',()=>{
      if (state.picks.includes(i)) {
        if (plan) state.picks=state.picks.filter(x=>x!==i);
        else state.picks.splice(state.picks.indexOf(i));
      } else if (plan && state.picks.length===2) {
        status.textContent='Tap a chosen activity to take it out first.';
        return;
      } else state.picks.push(i);
      refresh();
    });
    tile.append(element('span','cd-number'),element('span','',event),element('span','',count(n,unit||'second')));
    tile.setAttribute('aria-label',text);
    return tile;
  });
  deck.append(...tiles);
  const undo=button('Undo',()=>{state.picks.pop();refresh();});
  const reset=button('Clear',()=>{state.picks=[];refresh();});
  const controls=element('div','y3-row');
  controls.append(undo,reset);
  board.append(status,deck,controls);
  if (plan) board.append(element('div','cd-label','How many seconds fill the break?'),
    optionsGroup('Break in seconds',[60,90,120],n=>n+' sec',value=>{state.seconds=value;refresh();}));
  else board.append(element('div','cd-label','Tap a numbered event to go back to that step.'));
  function refresh() {
    tiles.forEach((tile,i)=>{
      const rank=state.picks.indexOf(i);
      tile.setAttribute('aria-pressed',String(rank!==-1));
      tile.firstChild.textContent=rank!==-1?rank+1:'';
    });
    undo.disabled=reset.disabled=!state.picks.length;
    status.textContent=state.picks.length?state.picks.map(i=>q.cards[i][0]).join(plan?' + ':' → '):
      plan?'Pick two activities.':'Choose the shortest first.';
    update(plan?state.picks.length===2 && !!state.seconds:state.picks.length===4);
  }
  refresh();
  return ()=>checkDuration(q,state);
}

export function renderDuration(q,update,ui) {
  const board=ui.element('div','y3-board cd-board');
  board.append(ui.element('div','cd-story',q.story));
  const draw=q.kind==='timer'?timerBoard:cardsBoard;
  return {board,prompt:q.prompt,tip:q.tip,why:q.why,check:draw(q,update,ui,board)};
}
