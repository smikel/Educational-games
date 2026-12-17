// Year 4: make a friendly calculation on the second pan. The learner
// controls the unknown term and works out the value of one pan separately.
const pick=(values,rng)=>values[Math.floor(rng()*values.length)];
const change=rng=>pick([3,-2,1,-4,2,-1,4,-3],rng);

function numberBetween(min,max,first, rng, step=1) {
  const i=Math.floor(rng()*(1+Math.floor((max-min)/step)));
  return i===0?first:min+step*(i<=(first-min)/step?i-1:i);
}

export function makeBalanceRound(rng=Math.random) {
  // Keep the same compensation and scaling strategies, but move across the
  // full 2/3-digit range instead of reusing a handful of starting numbers.
  const plus = numberBetween(121,887,246,rng);
  const take = numberBetween(150,985,347,rng);
  const hundred = pick([400,200,300,500,600,700,800,900],rng);
  const other = numberBetween(25,185,76,rng);
  const groups = numberBetween(12,40,12,rng,4);
  const divisor = pick([5,4,8,6,3,7,9,10,11,12],rng);
  return [
    {op:'+',practice:true,source:[48,37],slot:1,friendly:50},
    {op:'+',source:[plus,100-change(rng)],slot:0,friendly:100,reverse:true},
    {op:'−',source:[take,100-change(rng)],slot:0,friendly:100},
    {op:'−',source:[hundred-change(rng),other],slot:1,friendly:hundred,reverse:true},
    {op:'×',source:[numberBetween(12,48,16,rng,2),5],slot:0,friendly:10},
    {op:'÷',source:[divisor*groups,divisor],slot:0,friendly:divisor%2?divisor*2:divisor/2,reverse:true}
  ];
}

function value(op,[a,b]) {
  switch (op) {
    case '+': return a+b;
    case '−': return a-b;
    case '×': return a*b;
    case '÷': return a/b;
    default: throw new RangeError('Invalid operation');
  }
}

const scaling=q=>q.op==='×' || q.op==='÷';
const steps=q=>scaling(q)?['Halve','Double']:['−1','+1'];
function pair(q,number) {
  return q.slot===0?[number,q.friendly]:[q.friendly,number];
}

// Take only short, reversible steps. Even an incorrect division should
// stay within the scope of Year 4 exact division.
export function moveBalance(q,current,move) {
  const start=q.source[q.slot];
  const n=current??start;
  if (move==='Reset' || !steps(q).includes(move)) return null;
  const next=scaling(q) ? (move==='Double'?n*2:n/2) : (move==='+1'?n+1:n-1);
  const inRange=scaling(q)?next>=start/2 && next<=2*start:Math.abs(next-start)<=5;
  if (!inRange || !Number.isInteger(next) || !Number.isInteger(value(q.op,pair(q,next)))) return null;
  return next;
}

const tips={
  '+':'Keep the sum the same. If one number goes up, take the same amount off the other.',
  '−':'Keep the gap the same. Move both numbers up together or down together by the same amount.',
  '×':'Make twice as many groups with half as much in each group. The total stays the same.',
  '÷':'Double both numbers or halve both. Each group gets the same share.'
};

export function weighPans(q,number) {
  const complete=value(q.op,q.source);
  const trial=Number.isInteger(number)?value(q.op,pair(q,number)):null;
  const [left,right]=q.reverse?[trial,complete]:[complete,trial];
  return {left,right,heavier:trial===null?'':left===right?'equal':left>right?'left':'right'};
}

export function checkBalance(q,number,total) {
  const {left,heavier}=weighPans(q,number);
  if (!heavier) return {ok:false,message:'Set the missing number first.'};
  if (heavier!=='equal') return {ok:false,message:(heavier==='left'?'Left':'Right')+' is heavier. '+tips[q.op]};
  if (!Number.isInteger(total) || left!==total) return {ok:false,message:
    'The pans balance! Work out just one side: '+pair(q,number).join(' '+q.op+' ')+'.'};
  return {ok:true};
}

function explanation(q) {
  const [a,b]=q.source;
  const change=q.friendly-q.source[1-q.slot];
  const n=q.source[q.slot];
  const answer={'+':n-change,'−':n+change,'×':n/2,'÷':change<0?n/2:n*2}[q.op];
  const other=pair(q,answer);
  const changed=q.op==='+'?'Move '+Math.abs(change)+' from one part to the other.':
    q.op==='−'?(change>0?'Add ':'Take away ')+Math.abs(change)+(change>0?' to both numbers.':' from both numbers.'):
    q.op==='×'?'Double one factor and halve the other.':
    (change<0?'Halve':'Double')+' both numbers to keep the same share.';
  return changed+' '+[a,b].join(' '+q.op+' ')+' = '+other.join(' '+q.op+' ')+' = '+value(q.op,q.source)+'.';
}

const prompts={'+':'Balance the sums.','−':'Keep the same difference.','×':'Use an easy × 10.','÷':'Keep the same share.'};

export function renderBalance(q,update,{element,button}) {
  const board=element('div','y3-board eb-board');
  const start=q.source[q.slot];
  let number=null, digits='';
  const guide=q.practice?'Both pans must be equal. 48 grew by 2, so take 2 off 37. Tap −1 twice. 50 + 35 = 85. Enter 85 for one pan.':
    q.source[1-q.slot]+' became '+q.friendly+'. How must '+start+' change?';
  board.append(element('div','eb-guide',guide));
  const scale=element('div','eb-scale');
  scale.setAttribute('role','math');
  const spoken={'+':' plus ','−':' minus ','×':' times ','÷':' divided by '}[q.op];
  const fixed=element('div','eb-pan',q.source.join(' '+q.op+' '));
  const changed=element('div','eb-pan');
  const blank=element('strong','eb-blank','?');
  const operation=' '+q.op+' ';
  if (q.slot===0) changed.append(blank,operation+q.friendly);
  else changed.append(q.friendly+operation,blank);
  const sign=element('span','eb-sign','=');
  scale.append(q.reverse?changed:fixed,sign,q.reverse?fixed:changed);
  const pivot=element('div','eb-pivot');
  pivot.setAttribute('aria-hidden','true');
  scale.append(pivot);
  const report=element('div','eb-report');
  report.setAttribute('role','status');
  const controls=element('div','eb-controls');
  controls.setAttribute('role','group');
  controls.setAttribute('aria-label','Change the missing number from '+start);
  const adjust=steps(q).map(move=>button(move,()=>{
    const next=moveBalance(q,number,move);
    if (next!==null) {number=next;refresh();}
  }));
  const reset=button('Reset',()=>{number=null;digits='';refresh();});
  controls.append(...adjust,reset);
  board.append(scale,report,controls);
  const result=element('div','eb-value');
  const readout=element('output','');
  readout.setAttribute('aria-label','Value of one pan');
  const erase=button('Erase',()=>{digits=digits.slice(0,-1);refresh();});
  result.append(element('span','','One pan ='),readout,erase);
  const keypad=element('div','eb-keypad');
  keypad.setAttribute('role','group');
  keypad.setAttribute('aria-label','Value of one pan in digits');
  const keys=[1,2,3,4,5,6,7,8,9,0].map(digit=>button(String(digit),()=>{
    digits+=digit;
    refresh();
  }));
  keypad.append(...keys);
  board.append(result,keypad);
  function refresh() {
    const {heavier}=weighPans(q,number);
    blank.textContent=number??'?';
    sign.textContent=heavier==='left'?'>':heavier==='right'?'<':'=';
    scale.dataset.heavier=heavier;
    const known=q.source.join(spoken);
    const edited=pair(q,number??'missing number').join(spoken);
    const relation={left:' is greater than ',right:' is less than ',equal:' equals ', '':' should equal '}[heavier];
    scale.setAttribute('aria-label',q.reverse?edited+relation+known:known+relation+edited);
    report.textContent=!heavier?'Start at '+start+'. Tap a move.':
      heavier==='equal'?'Balanced! Enter the value of one pan.':
      'Now '+number+'. '+(heavier==='left'?'Left':'Right')+' is heavier.';
    adjust.forEach((item,i)=>item.disabled=moveBalance(q,number,steps(q)[i])===null);
    reset.disabled=number===null && !digits;
    readout.textContent=digits||'?';
    erase.disabled=!digits;
    keys.forEach(key=>key.disabled=digits.length>=3 || !digits && key.textContent==='0');
    update(number!==null && !!digits);
  }
  refresh();
  return {
    board,prompt:prompts[q.op],tip:tips[q.op],why:explanation(q),
    check:()=>checkBalance(q,number,digits?Number(digits):null)
  };
}
