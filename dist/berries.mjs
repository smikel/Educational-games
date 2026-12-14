// Untimed, reversible berry arrangements. No saved answers or personal data.
import {mountJourney} from './year3-maths.mjs';

const range = n => Array.from({length:n},(_,i)=>i+1);
const pick = (items,rng) => items[Math.floor(rng()*items.length)];
const times = (a,b) => a+' × '+b;
const divide = (a,b) => a+' ÷ '+b;
const numberOf = (n,singular,plural=singular+'s') => n+' '+(n===1?singular:plural);
function choices(answer,step,rng) {
  const options = [answer,answer-step>0 ? answer-step : answer+2*step,answer+step];
  const offset = Math.floor(rng()*3);
  return [...options.slice(offset),...options.slice(0,offset)];
}

// Factor pairs are unordered. Only try the shorter side, including a square once.
export function shortSides(total) {
  return range(Math.floor(Math.sqrt(total)));
}
export function factorRows(total) {
  return shortSides(total).filter(r=>total%r===0);
}
export function labelsFor(total) {
  const labels = [total===1?'Neither prime nor composite':factorRows(total).length===1?'Prime':'Composite'];
  if (Number.isInteger(Math.sqrt(total))) labels.push('Square');
  return labels;
}

// A move always deals whole berries from the stock. It can be undone by the
// view without changing an earlier checked challenge or awarding points.
export function deal(stock,counts,basket) {
  const all=basket==='each';
  const needed=all?counts.length:1;
  if ((!all && (!Number.isInteger(basket) || basket<0 || basket>=counts.length)) ||
      counts.reduce((n,v)=>n+v,0)+needed>stock) return counts;
  return counts.map((n,i)=>n+Number(all || basket===i));
}
export function partition(total,size) {
  return {full:Math.floor(total/size),left:total%size,carry:Math.ceil(total/size)};
}

export function makeBerryRound(year=3,rng=Math.random) {
  const one = xs => pick(xs,rng);
  function grow(rows,each,practice=false) {
    return {kind:'grow',rows,each,practice,answer:rows*each,options:choices(rows*each,each,rng)};
  }
  function share(groups,each) {
    return {kind:'share',groups,total:groups*each,answer:each,options:choices(each,1,rng)};
  }
  function pack(capacity,boxes,left=0,practice=false) {
    const total = capacity*boxes+left;
    return {kind:'pack',capacity,total,practice,answer:partition(total,capacity),
      options:choices(boxes,1,rng),carryOptions:choices(boxes+1,1,rng)};
  }
  function family(rows,each) {
    return {kind:'family',rows,each,total:rows*each,answer:[each,rows],
      factorOptions:choices(each,1,rng),divisorOptions:choices(rows,1,rng)};
  }
  function split(rows,each,cut,practice=false) {
    const first=cut*each, last=(rows-cut)*each;
    return {kind:'split',rows,each,cut,practice,first,answer:[last,first+last],
      partOptions:choices(last,each,rng),totalOptions:choices(first+last,each,rng)};
  }
  function pairs(total) { return {kind:'pairs',total,answer:factorRows(total)}; }
  function classify(total,practice=false) { return {kind:'classify',total,answer:labelsFor(total),practice}; }
  if(year===4) return [
    split(7,6,5,true),
    grow(one([6,7,8,9,10]),one([7,8,9,10])),
    share(one([4,5,6,7,8]),one([6,7,8,9,10])),
    split(one([8,9,10]),one([6,7,8,9]),5),
    family(one([6,7,8,9]),one([3,4,5,10])),
    pack(one([7,8,9,10,1,2,3,4,5,6]),one([5,6,7,8,9,10]))
  ];
  if(year===5) {
    const capacity=one([4,5,6,7,8,9]);
    const whole=one([2,3,4]),extra=one([1,2,3]);
    const boxes=one([3,4,5,6,7]);
    // Do not repeat the worked 17 ÷ 4 example in the scored challenge.
    const leftover=one(range(capacity-1).filter(n=>capacity*boxes+n!==17 || capacity!==4));
    const mixed=n=>whole+' '+(n===2?'1/2':n+'/4');
    return [
      pack(4,4,1,true),
      pack(capacity,boxes,leftover),
      pairs(one([20,12,18,24,28,30])),
      family(one([7,8,9,10]),one([4,5,6,11])),
      {kind:'juice',total:whole*4+extra,answer:mixed(extra),options:[mixed(1),mixed(2),mixed(3)]},
      split(one([12,13,14,15]),one([12,13,14,15,16]),10)
    ];
  }
  if(year===6) {
    const side=one([4,5,6,7,8]),extra=one(range(2*side));
    const prime=classify(one([13,17,19,23,29,31]));
    const square=classify(one([16,25,36,49]));
    const [first,last]=one([[prime,square],[square,prime]]);
    return [
      classify(9,true),
      {...pairs(one([18,24,30,32,40,42])),classify:true},
      first,
      {kind:'square',total:side*side+extra,side,answer:extra,options:choices(extra,1,rng)},
      classify(1),
      last
    ];
  }
  return [
    grow(3,2,true),
    grow(3,one([3,4,5,6,7,8,9])),
    share(3,one([2,3,4,5])),
    pack(one([4,5]),one([3,4,5,6])),
    family(one([4,5]),one([2,3,6])),
    grow(one([2,3,4,5]),10)
  ];
}

// Arrays are illustrations, not tiny tap targets. The controls below them
// operate on whole rows; even a 15 × 16 array fits a narrow phone.
function picture(element,rows,each,split=0) {
  const frame=element('div','berry-picture');
  frame.setAttribute('role','img');
  frame.setAttribute('aria-label',numberOf(rows,'row')+' of '+each+(split?', split after row '+split:''));
  if(!rows) {
    frame.textContent='Empty patch';
    return frame;
  }
  const fruit = range(rows).map(r=>range(each).map(c=>
    '<g transform="translate('+((c-1)*20)+' '+((r-1)*20)+')">'+
      '<path d="M3 8Q4 2 10 5Q16 2 17 8Q17 15 10 19Q3 15 3 8" fill="'+(split&&r>split?'#854eaf':'#c43451')+'"/>'+
      '<path d="M5 2L9 4L10 0L12 4L16 2L14 7H6Z" fill="#236037"/>'+
      '<path d="M7 10v1m5-1v1m-2 2v1" stroke="#fff5aa" stroke-width="1.6" stroke-linecap="round"/></g>'
  ).join('')).join('');
  const line=split?'<path d="M0 '+split*20+'H'+each*20+'" stroke="#174939" stroke-width="2"/>':'';
  frame.innerHTML='<svg aria-hidden="true" viewBox="0 0 '+each*20+' '+rows*20+'" width="'+each*23+'" height="'+rows*23+'">'+fruit+line+'</svg>';
  return frame;
}

export function renderBerry(q,change,{element,button,optionsGroup}) {
  const board=element('div','y3-board berry-board');
  const row=(...items)=>{
    const group=element('div','y3-row');
    group.append(...items);
    board.append(group);
    return group;
  };
  const note=text=>board.append(element('p','y3-coach',text));
  const stage=element('div','berry-stage');
  if(['pack','grow','square'].includes(q.kind)) stage.classList.add('berry-growing');
  const status=element('div','berry-status');
  status.setAttribute('aria-live','polite');
  const scene=(rows,each,split)=>stage.replaceChildren(picture(element,rows,each,split));
  const answers=[];
  const choose=(label,values,key=0)=>{
    const choices=optionsGroup(label,values,String,v=>{answers[key]=v;update();});
    board.append(element('span','y3-label',label),choices);
  };
  const ready=()=>change(answers[0]!=null);
  const matched=()=>change(answers[0]!=null && answers[1]!=null);
  let prompt,tip,why,update=ready;
  let check=()=>({ok:answers[0]===q.answer,message:tip});
  board.append(stage,status);
  if(q.kind==='grow'||q.kind==='square') {
    const square=q.kind==='square';
    const needed=square?q.side:q.rows;
    let size=0;
    prompt=square?'Make the largest square you can with '+q.total+' berries.':'Plant '+q.rows+' rows of '+q.each+' berries.';
    tip=square?'A square has the same number of rows and columns. Try one more border, then subtract the berries used.':
      'Add the same number for every row. Count the rows first, then count the berries in each.';
    why=square?times(q.side,q.side)+' = '+q.side*q.side+', leaving '+q.answer+'. The next square needs '+(q.side+1)**2+'.':
      times(q.rows,q.each)+' = '+q.answer+'. Each new row adds '+q.each+'.';
    const minus=button(square?'Shrink':'Remove row',()=>{size--;update();});
    const plus=button(square?'Grow square':'Add row',()=>{size++;update();});
    update=()=>{
      scene(size,square?size:q.each);
      status.textContent=square?times(size,size)+' square':numberOf(size,'row')+' of '+q.each;
      minus.disabled=size===0;
      plus.disabled=size>=(square?9:10);
      change(size>0 && answers[0]!=null);
    };
    row(minus,plus);
    choose(square?'Berries left over?':'How many berries in all?',q.options);
    if(q.practice) note('Tap Add row three times. Count in twos: 2, 4, 6. Choose 6, then Check.');
    update();
    check=()=>({ok:size===needed && answers[0]===q.answer,message:
      size!==needed ? (size>needed ? (square?'That square needs more berries than you have. Shrink it.':'Too many rows. Remove one at a time.') :
      (square?'Your square can grow another border.':'Add another row.')) : tip});
  } else if(q.kind==='share') {
    const {total,groups}=q;
    prompt='Share '+total+' berries equally between '+groups+' baskets.';
    tip='Give one to each basket in turn. All baskets need the same number and none should be left.';
    why=divide(total,groups)+' = '+q.answer+'. Check: '+times(groups,q.answer)+' = '+total+'.';
    let counts=Array(groups).fill(0);
    const history=[];
    const move=basket=>{
      const next=deal(total,counts,basket);
      if(next===counts) return;
      history.push(counts);
      counts=next;
      update();
    };
    const baskets=counts.map((_,i)=>button('',()=>move(i),'berry-basket'));
    stage.classList.add('berry-baskets');
    stage.append(...baskets);
    const each=button('One each',()=>move('each'));
    const undo=button('Undo',()=>{counts=history.pop();update();});
    row(each,undo);
    note('Tap a basket to add one berry, or One each to give every basket one.');
    choose('How many in each basket?',q.options);
    update=()=>{
      const left=total-counts.reduce((a,b)=>a+b,0);
      baskets.forEach((b,i)=>{
        b.textContent=String(counts[i]);
        b.setAttribute('aria-label','Basket '+(i+1)+', '+numberOf(counts[i],'berry','berries'));
        b.disabled=!left;
      });
      status.textContent=left+' still to share';
      each.disabled=left<groups;
      undo.disabled=!history.length;
      change(left===0 && answers[0]!=null);
    };
    update();
    check=()=>{
      const equal=counts.every(n=>n===q.answer);
      return {ok:equal && answers[0]===q.answer,message:equal?'The baskets match. Check the number you picked.':'Uneven baskets. Undo and give the next berry to a smaller basket.'};
    };
  } else if(q.kind==='pack') {
    const remainder=q.answer.left>0;
    let boxes=0;
    prompt='Pack '+q.total+' berries into trays of '+q.capacity+'. Fill as many trays as you can.';
    tip=remainder?'Only full trays can be sold. To carry all the berries, use one more tray for the extras.':
      'Each tray takes one equal group. Keep packing until no berries remain.';
    why=times(q.answer.full,q.capacity)+' = '+q.answer.full*q.capacity+
      (remainder?'. Use one more tray for the leftovers. Take '+q.answer.carry+'.':'. Exactly '+q.answer.full+' full trays.');
    const pack=button('Pack tray',()=>{boxes++;update();});
    const undo=button('Undo',()=>{boxes--;update();});
    row(pack,undo);
    choose(remainder?'Full trays to sell?':'How many full trays?',q.options);
    if(remainder) choose('Trays to carry every berry?',q.carryOptions,1);
    if(q.practice) note('Tap Pack tray four times. Four full trays hold 16. One berry is left, so choose 4 to sell and 5 to carry.');
    update=()=>{
      scene(boxes,q.capacity);
      const left=q.total-boxes*q.capacity;
      status.textContent=numberOf(left,'berry','berries')+' left';
      pack.disabled=left<q.capacity;
      undo.disabled=!boxes;
      change(boxes>0 && answers[0]!=null && (!remainder || answers[1]!=null));
    };
    update();
    check=()=>({ok:boxes===q.answer.full && answers[0]===boxes && (!remainder || answers[1]===q.answer.carry),
      message:boxes<q.answer.full?'There are enough berries to pack another full tray.':
        answers[0]!==boxes?'Count the full rows. Each row is one tray.':tip});
  } else if(q.kind==='family') {
    prompt='Fill both missing numbers for this berry patch.';
    tip='Find the missing factor first. Use that same multiplication fact backwards to divide, even after turning the patch.';
    why=times(q.rows,q.each)+' = '+q.total+' and '+divide(q.total,q.rows)+' = '+q.each+'. Division undoes multiplication.';
    let rotated=false;
    const turn=()=>{
      const [r,c]=rotated?[q.each,q.rows]:[q.rows,q.each];
      scene(r,c);
      status.textContent=r+' rows of '+c+' · '+q.total+' berries';
    };
    row(button('Turn patch',()=>{rotated=!rotated;turn();}));
    turn();
    choose(times(q.rows,'□')+' = '+q.total,q.factorOptions);
    choose(divide(q.total,'□')+' = '+q.each,q.divisorOptions,1);
    update=matched;
    check=()=>({ok:q.answer.every((n,i)=>answers[i]===n),message:answers[0]===q.answer[0]?
      'Multiplication is right. Which number would you divide by to get '+q.each+'?':tip});
  } else if(q.kind==='split') {
    prompt='Split '+times(q.rows,q.each)+' into two smaller products.';
    tip='Multiply the remaining rows by '+q.each+'. Add that part to '+q.first+' for the whole patch.';
    why=times(q.rows,q.each)+' = '+q.first+' + '+q.answer[0]+' = '+q.answer[1]+'.';
    scene(q.rows,q.each);
    status.textContent=q.rows+' rows of '+q.each;
    const split=button('Split after '+q.cut+' rows',()=>{
      split.disabled=true;
      scene(q.rows,q.each,q.cut);
      status.textContent='Top: '+times(q.cut,q.each)+' = '+q.first;
      choose('Bottom: '+times(q.rows-q.cut,q.each)+' = □',q.partOptions);
      choose('Whole patch: '+times(q.rows,q.each)+' = □',q.totalOptions,1);
    });
    row(split);
    if(q.practice) note('Tap Split. Five rows of six make 30. Two more rows make 12. Choose 12 and then 42.');
    update=matched;
    check=()=>({ok:q.answer.every((n,i)=>answers[i]===n),message:answers[0]===q.answer[0]?
      'The bottom part is right. Now add both parts.':tip});
  } else if(q.kind==='juice') {
    prompt='Share '+q.total+' cups of berry juice equally among four jugs. Use every drop.';
    tip='Give a cup to each jug until fewer than four cups remain. Divide the rest into four equal shares.';
    why=divide(q.total,4)+' = '+q.answer+' cups. The '+numberOf(q.total%4,'cup')+' left over went into four equal shares.';
    let whole=0,split=false;
    const pour=button('One cup each',()=>{whole++;update();});
    const divideRest=button('Share rest',()=>{split=true;update();});
    row(pour,divideRest);
    const jugs=range(4).map(()=>element('div','berry-jug'));
    stage.classList.add('berry-jugs');
    stage.append(...jugs);
    choose('Cups in each jug?',q.options);
    update=()=>{
      const left=q.total-whole*4;
      const amount=whole+(split?left/4:0);
      for(const jug of jugs) {
        jug.style.setProperty('--fill',amount*20+'%');
        jug.setAttribute('role','img');
        jug.setAttribute('aria-label',whole+' whole cups'+(split?' plus a quarter of the leftover juice':''));
      }
      status.textContent=split?'All shared · '+numberOf(whole,'whole cup')+' plus a fraction each':numberOf(left,'cup')+' left to pour';
      pour.disabled=split || left<4;
      divideRest.disabled=split || left>=4;
      change(split && answers[0]!=null);
    };
    update();
  } else {
    const pairs=q.kind==='pairs';
    const selected=new Set();
    const options=shortSides(q.total);
    prompt=pairs?'Find all the rectangles you can make with '+q.total+' berries.':'Which labels fit '+q.total+'? Mark every match.';
    tip=pairs?'Test the short side of each rectangle. Keep a pair only when there are no leftovers.':
      'Prime numbers have exactly two factors. Composite numbers have more. A square has equal sides. One has just one factor.';
    const factors=factorRows(q.total);
    const facts=factors.map(n=>times(n,q.total/n)).join(', ');
    why=pairs?'No leftovers for '+facts+'. '+q.total+' is a multiple of each side length.':
      q.total===1?'Only 1 × 1 works. One is a square but neither prime nor composite.':
      factors.length===1?'Only '+facts+' works. Its only factors are 1 and '+q.total+', so it is prime.':
      facts+'. There are more than two factors. '+(q.answer.includes('Square')?'Equal sides also make it a square.':'No equal sides, so not a square.');
    let tried=false;
    let current;
    const save=button('Keep pair',()=>{
      if(selected.has(current)) selected.delete(current); else selected.add(current);
      update();
    });
    save.disabled=true;
    const kept=element('div','berry-status');
    kept.setAttribute('aria-live','polite');
    const side=optionsGroup('Try a short side',options,String,n=>{
      current=n;
      tried=true;
      const {full,left}=partition(q.total,n);
      scene(n,full);
      status.textContent=times(n,full)+' · '+left+' left over';
      update();
    });
    side.classList.add('berry-sides');
    board.append(element('span','y3-label','Try a short side'),side);
    if(pairs) {
      row(save);
      board.append(kept);
      note('Tap a side. If the rows fit exactly, tap Keep pair. Turned pairs count once.');
      if(q.classify) choose('What type of number is it?',['Prime','Composite']);
    } else {
      const tags=element('div','y3-row berry-tags');
      for(const label of ['Prime','Composite','Square','Neither prime nor composite']) {
        const toggle=button(label,()=>{
          if(selected.has(label)) selected.delete(label); else selected.add(label);
          toggle.setAttribute('aria-pressed',String(selected.has(label)));
          update();
        });
        toggle.setAttribute('aria-pressed','false');
        tags.append(toggle);
      }
      board.append(tags);
      if(q.practice) note('Try 3. A 3 × 3 square has more than two factors: 1, 3, 9. Mark Composite and Square.');
      else note('Test a side, then mark all true labels. Tap a label again to undo.');
    }
    scene(1,q.total);
    status.textContent='Tap a side to arrange '+q.total+' berries.';
    update=()=>{
      if(pairs){
        save.disabled=current==null;
        save.textContent=selected.has(current)?'Remove pair':'Keep pair';
        kept.textContent=selected.size?'Kept: '+[...selected].map(n=>times(n,Math.floor(q.total/n))).join(', '):'No pairs kept yet';
      }
      change(tried && selected.size>0 && (!q.classify || answers[0]!=null));
    };
    update();
    if(q.classify) why+=' More than two factors means composite.';
    check=()=>{
      const exact=selected.size===q.answer.length && q.answer.every(v=>selected.has(v));
      const rightType=!q.classify || answers[0]===labelsFor(q.total)[0];
      return {ok:exact && rightType,message:exact?'The rectangles are right. Does a prime have more than two factors?':
        [...selected].every(v=>q.answer.includes(v))?'Those fit. There’s at least one more match.':tip};
    };
  }
  return {board,prompt,tip,why,check};
}

export function mountBerries(host,options={}) {
  return mountJourney(host,'berries',rng=>makeBerryRound(options.year,rng),renderBerry,options);
}
