// Chance Lab. Only choices and readings are checked, never a lucky outcome.
import {fieldChallenges, fieldLesson} from './chance-field.mjs';
import {mountJourney} from './year3-maths.mjs';

const tokens = {
  star: ['★','Star','#ffe39a'], heart: ['♥','Heart','#ffc9d4'],
  dot: ['●','Dot','#bfdef6'], gem: ['◆','Gem','#bfe9cd']
};
const names = Object.keys(tokens);
const name = t => tokens[t][1];
const quantity = (n,t) => n+' '+t+(n===1?'':'s');
const symbol = t => tokens[t][0]+' '+name(t);
const sample = (items,rng) => items[Math.floor(rng()*items.length)];
const count = (list,t='star') => list.filter(x=>x===t).length;
const bag = (stars,n) => Array.from({length:n},(_,i)=>i<stars?'star':'heart');
const sameSet = (selected,answer) => selected.size===answer.length && answer.every(v=>selected.has(v));
const ratio = (n,total) => n+'/'+total;
const percent = (n,total) => Number((n*100/total).toFixed(1))+'%';

export function likelihood(n,total) {
  if (n===0) return 'Impossible';
  if (n===total) return 'Certain';
  return 2*n===total ? 'Even chance' : 2*n>total ? 'Likely' : 'Unlikely';
}

export function makeChanceRound(year=3,rng=Math.random) {
  const pick = xs => sample(xs,rng);
  const predict = (stars,practice=false) => {
    const wheel = bag(stars,4);
    return {kind:'predict',wheel,answer:likelihood(stars,4),practice};
  };
  const order = (counts,practice=false) => {
    const wheel = counts.flatMap((n,i)=>Array(n).fill(names[i]));
    const answer = names.slice(0,3).sort((a,b)=>count(wheel,a)-count(wheel,b));
    return {kind:'order',wheel,answer,practice};
  };
  const draw = (replace,removed) => ({
    kind:'draw',wheel:bag(2,4),replace,removed,
    answer:replace ? 'No change' : removed==='star' ? 'Less likely' : 'More likely'
  });
  const build = (n,target) => ({kind:'build',wheel:bag(pick([1,n-1]),n),answer:target});
  const match = (stars,practice=false) => ({
    kind:'match',wheel:bag(stars,4),practice,
    answer:[ratio(stars,4),String(stars/4),percent(stars,4)]
  });
  const compare = () => ({kind:'compare',wheel:bag(pick([1,2,3]),4),batches:[6,6]});
  if (year===4) return [
    order([1,2,3],true),
    order(pick([[3,1,4],[2,5,1],[4,3,1],[1,5,2]])),
    draw(false,pick(['star','heart'])),
    draw(true,pick(['heart','star'])),
    compare(),
    {kind:'independent',wheel:bag(2,4),batches:[8]},
    ...fieldChallenges(rng)
  ];
  if (year===5) {
    const possible = pick([['star','dot','dot','star'],['heart','gem','gem','heart'],['star','heart','heart','gem']]);
    return [
      {kind:'outcomes',wheel:['star','heart','heart','star'],answer:['star','heart'],practice:true},
      {kind:'outcomes',wheel:possible,answer:[...new Set(possible)]},
      build(6,3),
      {kind:'frequent',wheel:bag(2,4),batches:[20]},
      {kind:'estimate',wheel:bag(pick([1,3]),4),batches:[20]},
      {kind:'fair',wheel:pick([bag(1,4),bag(2,4),bag(3,4)]),batches:[12]}
    ];
  }
  if (year===6) {
    const stars = pick([1,2,3]), spins = pick([20,40,80]);
    return [
      match(2,true),match(pick([1,3])),build(8,pick([2,6])),
      {kind:'expected',wheel:bag(stars,4),spins,answer:spins*stars/4},
      {kind:'difference',wheel:bag(pick([1,3]),4),batches:[20,80]},
      {kind:'closest',wheel:bag(pick([1,2,3]),4),batches:[10,90,900]}
    ];
  }
  const first = pick([0,4]);
  return [
    predict(3,true), predict(first), predict(4-first), {...predict(pick([1,3])),reason:true},
    {kind:'tally',wheel:bag(2,4),batches:[6]}, compare()
  ];
}

// Keep the actual trials, including ties and unusual runs. No rebalancing,
// resampling or assumptions about which batch will look closest to the model.
export function runSpins(wheel,n,rng=Math.random) {
  return Array.from({length:n},()=>Math.floor(rng()*wheel.length));
}
export function scoreExperiment(q,records) {
  const last = records.at(-1);
  const stars = count(q.wheel), size = q.wheel.length;
  const observed = last.stars, total = last.total;
  const expected = stars*total/size;
  if (q.kind==='tally') return [observed];
  if (q.kind==='compare') return [records[0].stars===observed ? 'Same count' :
    records[0].stars>observed ? 'First' : 'Second'];
  if (q.kind==='independent') return ['No change'];
  if (q.kind==='frequent') return [observed*2===total?'Tie':observed*2>total?'Star':'Heart'];
  if (q.kind==='estimate') return [observed];
  if (q.kind==='fair') return [stars*2===size?'Equal chances':'Unequal chances'];
  if (q.kind==='difference') return [observed===expected?'Same':observed>expected?'More':'Fewer'];
  // Cross-multiply the errors to compare proportions exactly, including ties.
  const error = r => Math.abs(r.stars*size-r.total*stars)*(total/r.total);
  const minimum = Math.min(...records.map(error));
  return records.filter(r=>error(r)===minimum).map(r=>r.total);
}

function wheelView(initial,{element,button},onEdit) {
  const slices = [...initial], step = 360/slices.length;
  const view = element('div','chance-wheel'+(onEdit?' chance-edit':''));
  view.setAttribute('role',onEdit?'group':'img');
  const pointer = element('span','chance-pointer');
  pointer.setAttribute('aria-hidden','true');
  let turns = 0;
  function paint() {
    const stops = slices.map((t,i)=>tokens[t][2]+' '+i*step+'deg '+(i+1)*step+'deg').join(',');
    view.style.background = 'repeating-conic-gradient(from '+(-step/2)+'deg, #577564 0deg 2deg, transparent 2deg '+step+'deg),conic-gradient(from '+(-step/2)+'deg,'+stops+')';
    view.setAttribute('aria-label',slices.length+' equal slices: '+slices.map(name).join(', '));
  }
  function fill(cell,i) {
    cell.textContent = tokens[slices[i]][0];
    if (onEdit) cell.setAttribute('aria-label','Slice '+(i+1)+', '+name(slices[i])+'. Tap to swap.');
  }
  slices.forEach((t,i) => {
    const cell = onEdit ? button('',()=>{
      slices[i] = slices[i]==='star'?'heart':'star';
      fill(cell,i);
      paint();
      onEdit(count(slices));
    },'chance-slice') : element('span','chance-slice');
    const angle = step*i*Math.PI/180;
    cell.style.left = 50+35*Math.sin(angle)+'%';
    cell.style.top = 50-35*Math.cos(angle)+'%';
    fill(cell,i);
    view.append(cell);
  });
  paint();
  if (!onEdit) view.append(pointer);
  return {view,spin:i=>{
    pointer.classList.add('chance-spun');
    pointer.style.transform = 'rotate('+(++turns*360+i*step)+'deg)';
  }};
}

function lesson(q,change,ui) {
  const {element,button,optionsGroup} = ui;
  const board = element('div','y3-board chance-board');
  const n = q.wheel.length, stars = count(q.wheel);
  const note = text => board.append(element('p','y3-coach',text));
  const readout = element('div','chance-reading');
  readout.setAttribute('aria-live','polite');
  const mark = (v,ready=true) => { value=v;change(ready); };
  const answers = (label,items,format=String) => {
    const row=optionsGroup(label,items,format,v=>mark(v));
    board.append(row);
    return row;
  };
  const wheel = () => board.append(wheelView(q.wheel,ui).view);
  let prompt, tip, why, value;
  let check = () => ({ok:value===q.answer,message:tip});
  if (q.kind==='predict') {
    prompt = 'What is the chance of a star?';
    tip = 'No stars means impossible. All stars means certain. Otherwise compare the stars with the hearts.';
    why = stars===0 ? 'Not one slice has a star. A star is impossible.' :
      stars===n ? 'Every slice has a star, so a star is certain.' :
      stars+' of '+n+' equal slices have stars. That’s '+(stars*2>n?'more':'less')+' than half.';
    wheel();
    if (q.practice) note('Three of four equal slices have stars. A star is likely, but not certain. Tap Likely, then Check.');
    let reason;
    const chances=optionsGroup('Chance of a star',['Impossible','Unlikely','Likely','Certain'],String,v=>mark(v,!q.reason || Boolean(reason)));
    chances.classList.add('chance-two');
    board.append(chances);
    if(q.reason) {
      board.append(element('span','y3-label','How much of the wheel has stars?'),
        optionsGroup('Give a reason',['Less than half','More than half'],String,v=>{reason=v;change(Boolean(value));}));
      check=()=>({ok:value===q.answer && reason===(stars>2?'More than half':'Less than half'),
        message:value===q.answer?'Good prediction! Compare the star slices with half the wheel.':tip});
    }
  } else if (q.kind==='order') {
    prompt = 'Tap from least likely to most likely.';
    tip = 'Count the slices for each symbol. Begin with the smallest count. Tap Undo to change the last pick.';
    why = q.answer.map(t=>name(t)+' '+count(q.wheel,t)).join(' → ')+'. More equal slices mean a greater chance.';
    wheel();
    const chosen=[];
    const items = element('div','y3-row');
    const buttons = names.slice(0,3).map(t=>button(symbol(t),()=>{chosen.push(t);update();}));
    const undo=button('Undo',()=>{chosen.pop();update();});
    items.append(...buttons);
    const row = element('div','y3-row chance-order');
    row.append(readout,undo);
    board.append(items,row);
    if(q.practice) note('One star, two hearts, three dots. Tap Star, Heart, Dot in that order.');
    function update() {
      buttons.forEach((b,i)=>{b.disabled=chosen.includes(names[i]);});
      undo.disabled=!chosen.length;
      readout.textContent=chosen.length ? chosen.map(name).join(' → ') : 'Your order';
      change(chosen.length===3);
    }
    update();
    check=()=>({ok:chosen.every((t,i)=>t===q.answer[i]),message:tip});
  } else if (q.kind==='draw') {
    prompt = 'Will the chance of a star change on the next draw?';
    const share = q.removed==='star'?'less':'more';
    tip = 'Compare the share of stars before and after. Returning a token restores the original bag.';
    why = q.replace ? 'The bag has two stars out of four again. The draws are independent.' :
      'The bag has '+(q.removed==='star'?'one star':'two stars')+' out of three. Stars now take up '+share+' of the bag. These draws are dependent.';
    const tokensRow=element('div','chance-bag');
    const pulled=q.wheel.indexOf(q.removed);
    const chips=q.wheel.map((t,i)=>element('span',i===pulled?'chance-pulled':'',tokens[t][0]));
    tokensRow.append(...chips);
    readout.textContent='Two stars, two hearts. You draw a '+q.removed+'.';
    const action=button(q.replace?'Put it back':'Keep it out',()=>{
      action.disabled=true;
      if (q.replace) chips[pulled].classList.remove('chance-pulled');
      else chips[pulled].remove();
      readout.textContent=q.replace?'Returned. Four tokens are in the bag.':'Kept out. Three tokens remain.';
      answers('Chance of a star',['Less likely','No change','More likely']);
    });
    const row=element('div','y3-row');
    row.append(action);
    board.append(tokensRow,readout,row);
  } else if (q.kind==='outcomes') {
    prompt = 'Mark every symbol this wheel can land on.';
    tip = 'A symbol is possible even if it appears only once. Tap again to unmark.';
    why = 'Possible symbols: '+q.answer.map(name).join(', ')+'. Each has at least one slice.';
    wheel();
    const row=element('div','y3-row chance-two');
    const marked=new Set();
    for(const t of names) {
      const item=button(symbol(t),()=>{
        if(marked.has(t)) marked.delete(t); else marked.add(t);
        item.setAttribute('aria-pressed',String(marked.has(t)));
        change(marked.size>0);
      });
      item.setAttribute('aria-pressed','false');
      row.append(item);
    }
    board.append(row);
    if (q.practice) note('Two slices each for stars and hearts give equal chances. Tap Star and Heart once each.');
    check=()=>({ok:sameSet(marked,q.answer),message:[...marked].every(t=>q.answer.includes(t))?'Those are possible. Find the other symbols too.':tip});
  } else if (q.kind==='build') {
    const half=q.answer*2===n;
    prompt = half?'Make stars and hearts equally likely.':'Make the chance of a star '+percent(q.answer,n)+'.';
    tip = half?'Give each symbol the same number of equal slices.':'One quarter is 25%. Count how many slices make one quarter first.';
    why = q.answer+' of '+n+' equal slices show stars. '+(half?'Each symbol now has an equal chance.':ratio(q.answer,n)+' = '+percent(q.answer,n)+'.');
    const update=number=>{
      readout.textContent=quantity(number,'star')+' · '+quantity(n-number,'heart');
      mark(number,number!==stars);
    };
    board.append(wheelView(q.wheel,ui,update).view,readout);
    note('Tap a slice to swap its symbol. Tap again to change it back.');
    update(stars);
  } else if (q.kind==='match') {
    prompt = 'Match the chance of a star in all three forms.';
    tip = 'Count star slices out of four. Each quarter is 0.25, or 25%.';
    why = q.answer.join(' = ')+'. Each form shows the same chance.';
    wheel();
    const parts=[];
    const groups=[['1/4','2/4','3/4'],['0.75','0.25','0.5'],['50%','75%','25%']];
    groups.forEach((values,i)=>board.append(optionsGroup(['Fraction','Decimal','Percentage'][i],values,String,v=>{
      parts[i]=v;
      change(parts.filter(Boolean).length===3);
    })));
    if (q.practice) note('Half the slices show stars. Tap 2/4, 0.5 and 50%.');
    check=()=>{
      const i=q.answer.findIndex((v,k)=>v!==parts[k]);
      return {ok:i===-1,message:i===0?tip:i===1?'Fraction right! Divide the top number by four.':'The first two match. Try the percentage again.'};
    };
  } else {
    prompt = 'About how many stars would you expect in '+q.spins+' spins?';
    tip = 'Divide the number of spins by four, then multiply by the number of star slices.';
    why = ratio(stars,n)+' of '+q.spins+' is '+q.answer+'. That is an expectation, not a guarantee.';
    wheel();
    answers('Expected stars',[q.spins/4,q.spins/2,3*q.spins/4,q.spins]);
  }
  return {board,prompt,tip,why,check};
}

const experiments = {
  tally:['Spin, then count the stars in the record.','Count the stars one at a time, including repeats. You might see none.'],
  compare:['Run two batches. Which had more stars?','Compare the star counts, not the last symbol. They can tie.'],
  independent:['After eight spins, how does the next star chance change?','Look at the wheel, not the last few results. Has the number of star slices changed?'],
  frequent:['Run the experiment. Which symbol came up more?','Compare the recorded totals. Equal totals mean a tie.'],
  estimate:['Use the results to estimate the chance of a star.','Use the number of stars you saw out of all 20 spins.'],
  fair:['After the trial, do the two symbols have equal chances on the wheel?','Count the slices, not just the spins. Short runs can be surprising.'],
  difference:['After 100 spins, are there more or fewer stars than expected, or the same?','Find the expected star count out of 100 using the wheel. Compare it with the final count.'],
  closest:['Mark all runs closest to the wheel’s star percentage.','Find the star percentage on the wheel. Compare each run’s distance from that percentage. Ties count.']
};

function experiment(q,change,ui,rng) {
  const {element,button,optionsGroup} = ui;
  const [prompt,tip] = experiments[q.kind];
  const board=element('div','y3-board chance-board');
  const wheel=wheelView(q.wheel,ui);
  const log=element('div','chance-log');
  log.setAttribute('aria-live','polite');
  const stages=element('div','y3-row');
  const records=[], selected=new Set();
  const cumulative=q.kind==='difference'||q.kind==='closest';
  const first=q.batches[0];
  let answer,why;
  const spin=button('Spin '+first+' times',()=>{
    const n=q.batches[records.length];
    const draws=runSpins(q.wheel,n,rng);
    wheel.spin(draws.at(-1));
    const labels=draws.map(i=>q.wheel[i]);
    const previous=cumulative?records.at(-1):null;
    const stars=count(labels)+(previous?.stars||0);
    const total=n+(previous?.total||0);
    records.push({stars,total});
    const text=q.kind==='tally' ? labels.map(t=>tokens[t][0]).join(' ') :
      q.kind==='compare' ? (records.length===1?'First: ':'Second: ')+quantity(stars,'star')+' in '+n :
      cumulative ? total+' spins · '+quantity(stars,'star')+(q.kind==='closest'?' · '+percent(stars,total):'') :
      quantity(stars,'star')+' · '+quantity(n-stars,'heart');
    const record=element('span','',text);
    if(q.kind==='tally') {
      record.setAttribute('role','img');
      record.setAttribute('aria-label',labels.map(name).join(', '));
    }
    log.append(record);
    if(records.length<q.batches.length) {
      spin.textContent=cumulative?'Grow to '+(total+q.batches[records.length])+' spins':'Spin '+n+' again';
      return;
    }
    spin.disabled=true;
    stages.remove();
    answer=scoreExperiment(q,records);
    const chance=count(q.wheel)/q.wheel.length;
    let values,format=String;
    if(q.kind==='tally') {
      values=[0,1,2,3,4,5,6];
      why='You recorded '+quantity(stars,'star')+' from '+n+' spins. A new run can differ.';
    } else if(q.kind==='compare') {
      values=['First','Second','Same count'];
      why='First: '+records[0].stars+'. Second: '+stars+'. Even on the same wheel, batches can differ or tie.';
    } else if(q.kind==='independent') {
      values=['Less likely','No change','More likely'];
      why='Still two star slices out of four. Earlier spins do not affect the next one.';
    } else if(q.kind==='frequent') {
      values=['Star','Heart','Tie'];
      why=quantity(stars,'star')+' and '+quantity(total-stars,'heart')+' this time. Equal chances need not give equal counts.';
    } else if(q.kind==='estimate') {
      const start=Math.max(0,Math.min(stars-1,total-2));
      values=[start,start+1,start+2];
      values.push(...values.splice(0,Math.floor(rng()*3)));
      format=v=>v+' of '+total;
      why='Your estimate is '+stars+' out of '+total+'. Another sample might give a different estimate.';
    } else if(q.kind==='fair') {
      values=['Equal chances','Unequal chances'];
      why=count(q.wheel)+' of four slices show stars. The wheel decides the chance, not this one sample.';
    } else if(q.kind==='difference') {
      values=['Fewer','Same','More'];
      why='Expected '+chance*total+' stars, recorded '+stars+'. A prediction is not a promise.';
    } else {
      why='Target: '+(chance*100)+'%. Closest: '+answer.join(' and ')+' spins. Longer runs need not be closer every time.';
      const row=element('div','y3-row');
      for(const r of records) {
        const item=button(String(r.total)+' spins',()=>{
          if(selected.has(r.total)) selected.delete(r.total); else selected.add(r.total);
          item.setAttribute('aria-pressed',String(selected.has(r.total)));
          change(selected.size>0);
        });
        item.setAttribute('aria-pressed','false');
        row.append(item);
      }
      board.append(row);
    }
    if(values) {
      const row=optionsGroup('Your finding',values,format,v=>{selected.clear();selected.add(v);change(true);});
      if(q.kind==='tally') row.classList.add('chance-count');
      board.append(row);
    }
    // The last spin control disappears. Keep the next decision reachable by keyboard.
    board.lastChild.querySelector('button').focus({preventScroll:true});
  });
  stages.append(spin);
  board.append(wheel.view,log,stages);
  return {board,prompt,tip,get why(){return why;},check:()=>({
    ok:Boolean(answer && sameSet(selected,answer)),message:tip
  })};
}

export function renderChance(q,change,ui,rng) {
  if(q.kind==='field') return fieldLesson(q,change,ui);
  return q.batches ? experiment(q,change,ui,rng) : lesson(q,change,ui);
}

export function mountChance(host,options={}) {
  const {year=3,rng=Math.random}=options;
  return mountJourney(host,'chance',random=>makeChanceRound(year,random),
    (q,change,ui)=>renderChance(q,change,ui,rng),options);
}
