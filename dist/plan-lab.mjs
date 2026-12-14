import {mountJourney} from './year3-maths.mjs';

// A school fair: plans operate on whole items, cents, or integer thousandths.
// All multi-step plans explicitly bracket the first two amounts.
export const coinValues=[100,50,20,10,5];
export const coinTotal=pile=>pile.reduce((sum,n)=>sum+n,0);
export function validPiles(piles,target) {
  return piles.length===2&&piles.every(p=>p.length<=8&&p.every(n=>coinValues.includes(n))&&coinTotal(p)===target)&&
    coinValues.some(n=>piles[0].filter(x=>x===n).length!==piles[1].filter(x=>x===n).length);
}
export function decimalText(amount) {
  const suffix=String(amount%1000).padStart(3,'0').replace(/0+$/,'');
  return Math.floor(amount/1000)+(suffix?'.'+suffix:'');
}
export function parseAnswer(text,decimal) {
  if(!(decimal?/^\d+(\.\d{1,3})?$/:/^\d+$/).test(text)) return null;
  const [whole,part='']=text.split('.');
  return decimal?Number(whole)*1000+Number(part.padEnd(3,'0')):Number(whole);
}
export function solvePlan(values,ops) {
  return ops.reduce((total,op,i)=>{
    const next=values[i+1];
    if(op==='+') return total+next;
    if(op==='−') return total-next;
    if(op==='×') return total*next;
    if(op==='÷') return total/next;
    throw new RangeError('Unknown operation');
  },values[0]);
}
export function roundedValues(q) {
  return q.values.map((n,i)=>{
    if(i===q.fixed) return n; // a number of teams or groups, not a measurement
    return (q.roundUp?Math.ceil:Math.round)(n/q.step)*q.step;
  });
}
function mix(values,rng) {
  const copy=[...values];
  for(let i=copy.length-1;i>0;i--) {
    const j=Math.floor(rng()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
const amount=(n,unit)=>unit==='$'?'$'+n:unit==='c'?n+'c':n+' '+unit;
const comparison=(guess,actual)=>guess===actual?'Exact':guess<actual?'Too low':'Too high';

export function makePlanRound(year=3,rng=Math.random) {
  const pick=items=>items[Math.floor(rng()*items.length)];
  const question=(prompt,values,signs,unit,settings={})=>{
    const ops=[...signs],decimal=year===6;
    const q={kind:'plan',prompt,values,ops,unit,decimal,step:decimal?1000:10,...settings};
    q.exact=solvePlan(values,ops);
    q.estimate=solvePlan(roundedValues(q),ops);
    const delta=Math.min(q.step,Math.floor(q.estimate/2));
    q.choices=mix([q.estimate-delta,q.estimate,q.estimate+delta],rng);
    return q;
  };
  const length=(story,a,b,op,unit,settings={})=>question(story,[a,b],op,unit,settings);
  if(year===6) {
    const [roll,used,need]=pick([[3800,1275,2530],[4200,1865,2330]]);
    const [a,b]=pick([[7425,2600],[4160,3705]]);
    const [tank,poured,water]=pick([[13500,3625,9900],[12200,4165,8030]]);
    const [first,next,reach]=pick([[1075,2900,4000],[3400,2175,5500]]);
    const [slow,fast]=pick([[12470,11805],[5825,5460]]);
    const f=decimalText;
    return [
      length('The fun run has two legs: 2.4 km and 1.35 km. How far altogether?',2400,1350,'+','km',
        {target:3500,practice:true,guide:'Join with +. Round to 2 + 1. Slide the lower point under the top one. Enter 3.75, then Yes.'}),
      length('A roll has '+f(roll)+' m of ribbon. The banner uses '+f(used)+' m. How much is left?',roll,used,'−','m',{target:need}),
      length('Link two trail sections of '+f(a)+' km and '+f(b)+' km. Find the full length.',a,b,'+','km'),
      length('The tank had '+f(tank)+' L. We poured out '+f(poured)+' L. How much remains?',tank,poured,'−','L',{target:water}),
      length('Join two ropes of '+f(first)+' m and '+f(next)+' m end to end. Find the total.',first,next,'+','m',{target:reach}),
      length('Two runners took '+f(slow)+' s and '+f(fast)+' s. Find the gap between them.',slow,fast,'−','s',{step:100})
    ].map(q=>({...q,offset:pick([-1,1])}));
  }
  if(year===5) {
    const [stands,fee,delivery]=pick([[3,48,12],[4,37,15]]);
    const [total,save,clubs]=pick([[169,13,4],[146,21,5]]);
    const [acts,takings,rental,target]=pick([[4,36,29,120],[5,28,21,118]]);
    const [boxes,inside,extra,seats]=pick([[6,22,9,140],[7,31,13,235]]);
    const [packs,cost,setup,budget]=pick([[7,24,16,180],[6,32,14,220]]);
    return [
      question('4 tables each need 18 cups. Add 9 spare cups. How many in all?',[4,18,9],'×+','cups',
        {practice:true,fixed:0,target:85,guide:'Choose × then +. Estimate 4 × 20 + 10 = 90. Exactly 81 cups is below 85, so choose No.'}),
      question(stands+' stalls cost $'+fee+' each. One $'+delivery+' delivery covers them all. Find the total cost.',
        [stands,fee,delivery],'×+','$',{fixed:0,roundUp:true}),
      question('Save '+save+' of our '+total+' badges, then share the rest equally among '+clubs+' clubs. How many per club?',
        [total,save,clubs],'−÷','badges',{fixed:2}),
      question(acts+' shows each earn $'+takings+'. Hall hire costs $'+rental+' once. How much do we keep?',
        [acts,takings,rental],'×−','$',{fixed:0,target}),
      question(boxes+' boxes each hold '+inside+' tickets. We find '+extra+' more. How many in all?',
        [boxes,inside,extra],'×+','tickets',{fixed:0,target:seats}),
      question(packs+' craft kits cost $'+cost+' each. Add one $'+setup+' set-up fee. What is the total?',
        [packs,cost,setup],'×+','$',{fixed:0,budget})
    ];
  }
  if(year===4) {
    const [crowd,leave,need]=pick([[86,37,50],[94,42,50]]);
    const [rows,chairs]=pick([[4,28],[6,32]]);
    const [birds,tables]=pick([[93,3],[116,4]]);
    const [cost,goal]=pick([[64,35],[76,25]]);
    const [buses,fee,limit]=pick([[5,19,98],[6,21,125]]);
    return [
      question('39 adults and 23 children come to the fair. How many people in all?',[39,23],'+','people',
        {practice:true,target:60,guide:'Join with +. Round to 40 + 20 = 60. Exactly 62 means Yes, at least 60 people.'}),
      question(crowd+' people arrived. Then '+leave+' went home. How many remain?',[crowd,leave],'−','people',{target:need}),
      question(rows+' rows each hold '+chairs+' chairs. How many seats?',[rows,chairs],'×','seats',{fixed:0}),
      question('Share '+birds+' paper birds equally across '+tables+' tables. How many birds per table?',[birds,tables],'÷','birds',{fixed:1}),
      question('We paid for $'+cost+' of paint with $100. How much change?',[100,cost],'−','$',{target:goal}),
      question(buses+' bus tickets cost $'+fee+' each. What do they cost altogether?',[buses,fee],'×','$',{fixed:0,budget:limit})
    ];
  }
  const stars=pick([34,47]);
  const [total,used,goal]=pick([[41,17,25],[54,21,30]]);
  const [stands,flags]=pick([[4,9],[3,8]]);
  const cents=pick([135,140]);
  const fee=pick([65,75]);
  return [
    question('Join 18 red flags and 14 blue flags. How many flags in all?',[18,14],'+','flags',
      {practice:true,target:31,guide:'Tap + to join. Round to 20 + 10 = 30. Enter 32. That is enough for 31, so pick Yes.'}),
    {kind:'collection',prompt:'Estimate the badge stars to the nearest ten. Then put them in tens to count.',exact:stars,
      estimate:Math.round(stars/10)*10,choices:mix([30,40,50],rng),unit:'stars',target:35},
    question('We made '+total+' paper cones and used '+used+'. How many cones are left?',[total,used],'−','cones',{target:goal}),
    question(stands+' stalls each need '+flags+' flags. How many flags do we need?',[stands,flags],'×','flags',{fixed:0}),
    {kind:'coins',prompt:'The craft stall fee is $1.'+String(cents-100)+'. Make the same amount two different ways.',exact:cents,
      choices:mix([cents,cents-90,cents+100],rng)},
    question('A badge costs '+fee+'c. Pay with $1. How much change in cents?',[100,fee],'−','c',{target:30,change:true})
  ];
}

export function decisionFor(q) {
  if(q.kind==='coins') return null;
  const display=n=>amount(q.decimal?decimalText(n):n,q.unit);
  if(q.roundUp) return {label:'Why round every charge up?',choices:['Reserve enough','Pay less'],correct:'Reserve enough',
    why:'Rounding every charge up leaves room for the actual bill.'};
  if(q.budget!=null) {
    const over=q.exact>q.budget,guessOver=q.estimate>q.budget;
    return {label:'Which goes over the '+display(q.budget)+' budget?',
      choices:['Estimate only','Exact only','Both','Neither'],
      correct:over?(guessOver?'Both':'Exact only'):(guessOver?'Estimate only':'Neither'),
      why:'The estimate '+(guessOver?'exceeds':'fits')+' the budget. The actual bill '+(over?'is too high.':'fits.')};
  }
  if(q.target!=null) {
    return {label:'Is that at least '+display(q.target)+'?',choices:['Yes','No'],correct:q.exact>=q.target?'Yes':'No',
      why:display(q.exact)+(q.exact===q.target?' equals ':q.exact<q.target?' is below ':' is above ')+display(q.target)+'.'};
  }
  return {label:'How did your estimate compare?',choices:['Too low','Exact','Too high'],
    correct:comparison(q.estimate,q.exact),why:display(q.estimate)+(q.estimate===q.exact?' equals ':q.estimate<q.exact?' is below ':' is above ')+display(q.exact)+'.'};
}

export function renderPlan(q,update,{element,button,optionsGroup}) {
  const board=element('div','y3-board pl-board');
  const text=(value,css='pl-label')=>{
    const node=element('div',css,value);
    board.append(node);
    return node;
  };
  const display=n=>q.decimal?decimalText(n):String(n);
  const quantity=n=>amount(display(n),q.unit);
  const signNames={'+':'Add','−':'Subtract','×':'Multiply','÷':'Divide'};
  let tip,why,estimate,decision;
  const tasks=[];
  const refresh=()=>update(tasks.every(t=>t.ready()));
  function ask(title,values,format,receive) {
    text(title);
    const choices=optionsGroup(title,values,format,n=>{receive(n);refresh();});
    if(values.length===4) choices.classList.add('pl-pair');
    board.append(choices);
  }
  function need(ready,correct,help) {
    tasks.push({ready,correct,help});
  }
  function coins(two) {
    // A coin's face and denomination, not an image of legal tender.
    const piles=two?[[],[]]:[[]];
    let active=0;
    const trays=piles.map((pile,i)=>{
      const tray=button('',()=>{active=i;paint();},'pl-tray');
      tray.setAttribute('aria-label',two?'Tray '+(i===0?'A':'B'):'Change tray');
      board.append(tray);
      return tray;
    });
    const controls=element('div','pl-keys pl-coins');
    const coinName=v=>v===100?'$1':v+'c';
    for(const value of coinValues) {
      const add=button(coinName(value),()=>{
        if(piles[active].length<8) piles[active].push(value);
        paint();
      });
      add.setAttribute('aria-label','Add '+coinName(value));
      controls.append(add);
    }
    const undo=button('Undo coin',()=>{piles[active].pop();paint();});
    const status=element('span','pl-status');
    status.setAttribute('role','status');
    const actions=element('div','pl-changes');
    actions.append(status,undo);
    board.append(controls,actions);
    function paint() {
      trays.forEach((tray,i)=>{
        const pile=piles[i];
        const caption=two?(i===0?'Tray A':'Tray B'):'Change';
        tray.setAttribute('aria-pressed',String(i===active));
        tray.replaceChildren(element('span','pl-count',caption));
        const strip=element('span','pl-strip');
        for(const value of pile) strip.append(element('span',value===100?'pl-gold':'',coinName(value)));
        if(!pile.length) strip.append(element('i','','Empty'));
        tray.append(strip);
        tray.setAttribute('aria-label',caption+': '+(pile.map(coinName).join(', ')||'empty'));
      });
      const count=piles[active].length;
      status.textContent=(two?'Tray '+(active===0?'A':'B'):'Change')+' · '+count+' of 8 coins';
      undo.disabled=count===0;
      for(const child of controls.children) child.disabled=count>=8;
      refresh();
    }
    need(()=>piles.every(p=>p.length),()=>two?validPiles(piles,q.exact):coinTotal(piles[0])===q.exact,
      ()=>{
        const i=piles.findIndex(p=>coinTotal(p)!==q.exact);
        if(i===-1) return 'Both totals work. Trade one coin for smaller ones in one tray. Changing the order alone is not a new mix.';
        return (two?'Tray '+(i===0?'A':'B'):'Your change')+' has '+coinTotal(piles[i])+'c. '+
          (two?'Check it against the price.':'The price plus your change must make 100c.');
      });
    paint();
  }
  function equation() {
    const ops=q.ops.map(()=>null);
    let active=0;
    const formula=element('div','pl-sentence');
    const holes=[];
    if(ops.length===2) formula.append(element('span','','('));
    q.values.forEach((n,i)=>{
      if(i===2) formula.append(element('span','',')'));
      if(i) {
        const hole=button('?',()=>{active=i-1;paint();});
        holes.push(hole);
        formula.append(hole);
      }
      formula.append(element('span','',display(n)));
    });
    board.append(formula);
    const symbols=element('div','y3-row');
    symbols.setAttribute('role','group');
    symbols.setAttribute('aria-label','Choose a sign');
    for(const [op,name] of Object.entries(signNames)) {
      const b=button(op,()=>{
        if(active<0) return;
        ops[active]=op;
        active=ops.indexOf(null);
        paint();refresh();
      });
      b.setAttribute('aria-label',name);
      symbols.append(b);
    }
    board.append(symbols);
    function paint() {
      holes.forEach((hole,i)=>{
        hole.textContent=ops[i]??'?';
        hole.setAttribute('aria-label','Sign '+(i+1)+': '+(signNames[ops[i]]??'empty'));
        hole.setAttribute('aria-pressed',String(active===i));
      });
      for(const key of symbols.children) key.disabled=active<0;
    }
    need(()=>ops.every(Boolean),()=>ops.every((op,i)=>op===q.ops[i]),()=>{
      const i=ops.findIndex((op,k)=>op!==q.ops[k]);
      active=i;
      paint();
      const clue={'+':'Join the amounts together.','−':'Take the part away from the total.',
        '×':'You have equal groups. Find their total.','÷':'Share the total into equal groups.'};
      return 'Look at sign '+(i+1)+'. '+clue[q.ops[i]];
    });
    paint();
  }
  function entry() {
    let digits='';
    const row=element('div','pl-answer');
    const result=element('span','pl-readout');
    result.setAttribute('role','status');
    const point=button('.',()=>{digits=(digits||'0')+'.';paint();});
    point.setAttribute('aria-label','Decimal point');
    const erase=button('Erase',()=>{digits=digits.slice(0,-1);paint();});
    row.append(result);
    if(q.decimal) row.append(point);
    row.append(erase);
    const pad=element('div','pl-keys');
    pad.setAttribute('role','group');
    pad.setAttribute('aria-label','Exact answer');
    for(let digit=0;digit<=9;digit++) pad.append(button(digit,()=>{
      digits=(digits==='0'?'':digits)+digit;
      paint();
    }));
    board.append(row,pad);
    function paint() {
      result.textContent='Exact: '+amount(digits||'?',q.unit);
      erase.disabled=!digits;
      const fraction=digits.split('.')[1];
      point.disabled=fraction!=null;
      for(const key of pad.children) key.disabled=fraction!=null?fraction.length>=3:digits.length>=4;
      refresh();
    }
    need(()=>parseAnswer(digits,q.decimal)!=null,()=>parseAnswer(digits,q.decimal)===q.exact,()=>
      q.kind==='collection'?'Count each full row as ten. Add the loose stars only once.':
      q.decimal?'Use the aligned places. Check the thousandths, hundredths and tenths, then the whole units.':
      'Your plan and estimate work. Use the original numbers for the exact answer'+(q.ops.length===2?', starting inside the brackets.':'.'));
    paint();
  }
  function align() {
    let offset=q.offset;
    const mat=element('div','pl-mat');
    mat.setAttribute('role','img');
    const left=button('Slide left',()=>{offset--;paint();});
    const right=button('Slide right',()=>{offset++;paint();});
    const row=element('div','y3-row');
    row.append(left,right);
    board.append(mat,row);
    function paint() {
      mat.replaceChildren();
      q.values.forEach((value,i)=>{
        const [whole,fraction]=display(value).split('.');
        const start=3-whole.length+(i?offset:0);
        const visible=(whole+'.'+fraction).split('');
        const raw=visible.length;
        if(!offset) while(visible.length<whole.length+4) visible.push('0');
        visible.forEach((text,k)=>{
          const digit=element('span',text==='.'?'pl-point':k>=raw?'pl-pad':'',text);
          digit.style.gridColumn=String(1+start+k);
          digit.style.gridRow=String(i+1);
          mat.append(digit);
        });
      });
      mat.setAttribute('aria-label',q.values.map(display).join(' and ')+'. Lower point '+
        (offset===0?'aligned.':offset<0?'one place left.':'one place right.'));
      left.disabled=offset===-1;
      right.disabled=offset===1;
      refresh();
    }
    need(()=>offset===0,()=>true,()=>null);
    paint();
  }
  function collection() {
    let grouped=false;
    const tray=element('div','pl-stars');
    tray.setAttribute('role','img');
    board.append(tray);
    const regroup=button('Make tens',()=>{grouped=!grouped;paint();});
    regroup.disabled=true;
    function paint() {
      // Reflow the same stars. Each complete row holds ten.
      tray.replaceChildren();
      for(let i=0;i<q.exact;i++) {
        const star=element('i','','★');
        const slot=grouped?i:(17*i+9)%60;
        star.style.gridColumn=String(1+slot%10);
        star.style.gridRow=String(1+Math.floor(slot/10));
        tray.append(star);
      }
      tray.setAttribute('aria-label',grouped?
        Math.floor(q.exact/10)+' complete rows of ten and '+q.exact%10+' loose stars.':
        'Six rows with spaces. Stars per row: '+Array.from({length:6},(_,r)=>
          [...tray.children].filter(s=>Number(s.style.gridRow)===r+1).length).join(', ')+'.');
      regroup.textContent=grouped?'Mix again':'Make tens';
      refresh();
    }
    ask('Closest ten stars?',q.choices,String,n=>{estimate=n;regroup.disabled=false;});
    board.append(regroup);
    need(()=>grouped,()=>estimate===q.estimate,()=>'Five or more loose stars? Round up to the next ten. Otherwise keep the full tens.');
    paint();
  }
  if(q.kind==='coins') {
    tip='$1 is 100c. Try replacing a $1 coin with two 50c coins. Both trays must show the price.';
    ask('What is the fee in cents?',q.choices,n=>n+'c',n=>{estimate=n;});
    need(()=>estimate!=null,()=>estimate===q.exact,()=>'One dollar is 100c. Add the extra cents.');
    text('Choose a tray, then tap coins. Make a different mix in the other tray.');
    coins(true);
    why='Both trays show '+q.exact+'c. A different mix of coins can have the same value.';
  } else {
    const decision=decisionFor(q);
    if(q.kind==='collection') {
      collection();
      tip='Imagine rows of ten. Choose an estimate, then tap Make tens. Count the rows and extra stars.';
      why=q.exact+' stars rounds to '+q.estimate+'. '+decision.why;
    } else {
      const exactPlan=values=>q.ops.length===1?display(values[0])+' '+q.ops[0]+' '+display(values[1]):
        '('+display(values[0])+' '+q.ops[0]+' '+display(values[1])+') '+q.ops[1]+' '+display(values[2]);
      const estimatePlan=exactPlan(roundedValues(q));
      const whole=q.decimal?(q.step===100?'the nearest tenth':'whole units'):q.change?'the nearest 10c':'tens';
      const direction=q.roundUp?'Round both charges up to tens.':
        'Round to '+whole+'.'+(q.fixed!=null?' Keep '+q.values[q.fixed]+' exact.':'')+(q.change?' Round 5 up.':'');
      text(q.ops.length===2?'Pick both signs. Brackets first.':q.change?'Choose a sign. $1 is 100c.':'Choose the sign for your plan.');
      equation();
      ask('Estimate: '+direction,q.choices,display,n=>{estimate=n;});
      need(()=>estimate!=null,()=>estimate===q.estimate,()=>'Check the rounded plan: '+estimatePlan+'. Use the estimate, not the exact answer.');
      if(q.decimal) {
        text('Slide the lower strip to line up the points.');
        align();
      }
      tip=(q.change?'Find the change from 100c. ':q.ops.length===2?'First solve the part in brackets. ':'Choose the operation that fits the story. ')+
        direction+' Use the original values for the exact answer.';
      why=estimatePlan+' gives about '+display(q.estimate)+'. '+exactPlan(q.values)+' = '+quantity(q.exact)+'. '+decision.why;
    }
    if(q.change) {
      text('Make the exact change with coins.');
      coins(false);
    } else entry();
    ask(decision.label,decision.choices,String,n=>{decision.chosen=n;});
    need(()=>decision.chosen!=null,()=>decision.chosen===decision.correct,()=>q.roundUp?
      'Every rounded price is a little higher. Think about the money you need to reserve.':
      q.budget!=null?'Compare both amounts separately with the budget. Over means greater than the limit.':
      q.target!=null?'Use the exact answer for this decision. Compare it with the amount in the question.':
      'Compare your rounded estimate with the exact result. Which is bigger?');
  }
  if(q.guide) text(q.guide,'pl-guide');
  refresh();
  function check() {
    const missed=tasks.find(t=>!t.correct());
    return {ok:!missed,message:missed?.help()};
  }
  return {board,tip,why,prompt:q.prompt,check};
}
export function mountPlanLab(host,options={}) {
  return mountJourney(host,'plan-lab',rng=>makePlanRound(options.year,rng),renderPlan,options);
}
