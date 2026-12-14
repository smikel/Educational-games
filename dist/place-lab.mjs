// Place Value Lab uses integer counts of a puzzle's smallest unit. For
// example the integer 1047 with places=3 is 1.047, never a float comparison.
import {mountJourney} from './year3-maths.mjs';

export function numeral(count,places=0) {
  const digits=String(Math.abs(count)).padStart(places+1,'0');
  const whole=digits.slice(0,digits.length-places);
  const fraction=places?digits.slice(-places).replace(/0+$/,''):'';
  const grouped=whole.length>=5?whole.replace(/\B(?=(\d{3})+(?!\d))/g,' '):whole;
  return (count<0?'−':'')+grouped+(fraction?'.'+fraction:'');
}

const names=['thousandths','hundredths','tenths','ones','tens','hundreds','thousands','ten thousands'];
const placeName=power=>names[power+3];
const placeLabel=power=>power>=0?numeral(10**power):numeral(1,-power);
const pad=(value,size)=>String(value).padStart(size,'0').split('').map(Number);
export const bundleValue=counts=>counts.reduce((sum,n)=>sum*10+n,0);

export function splitBundle(counts,index) {
  if(!Number.isInteger(index)||index<0||index>=counts.length-1||counts[index]<1) return null;
  const next=[...counts];
  next[index]--;
  next[index+1]+=10;
  return next;
}

// Reject a move off the rack, rather than silently losing a significant digit.
export function shiftValue(value,direction,size) {
  if(direction==='left') return value*10<10**size?value*10:null;
  if(direction==='right') return value%10===0?value/10:null;
  return null;
}

function shuffled(items,rng) {
  const copy=[...items];
  for(let i=copy.length-1;i>0;i--) {
    const j=Math.floor(rng()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
export function makePlaceRound(year=3,rng=Math.random) {
  const pick=items=>items[Math.floor(rng()*items.length)];
  const mix=items=>shuffled(items,rng);
  const build=(value,places,clue,practice=false)=>({kind:'build',value,places,clue,practice});
  const order=(values,places)=>{
    const cards=mix(values);
    // Never start with the completed sequence laid out below the answer.
    if(cards.every((n,i)=>!i||n>cards[i-1])) cards.reverse();
    return {kind:'order',cards,places};
  };
  const trade=(counts,places,index)=>{
    const value=bundleValue(counts);
    const unit=10**(counts.length-1-index);
    return {kind:'trade',counts,places,index,choices:mix([value,value-unit,value+unit/10])};
  };
  const line=([start,step,index],places,context='number')=>{
    const points=Array.from({length:5},(_,i)=>start+step*i);
    const options=context==='number'?(places?[1,10,100]:[10,100,1000]):
      context==='account'?[-step-1,-step,-step+1]:[0,step,step*2];
    return {kind:'line',points,places,context,index,options:mix(options)};
  };
  const scale=(input,operation,places,practice=false)=>{
    const divide=operation<0, twice=Math.abs(operation)===20;
    const apply=(n,m)=>divide?n/m:n*m;
    const rounded=Math.round(input/10**places)*10**places;
    const estimate=apply(rounded,Math.abs(operation));
    const fact=twice?apply(input,2):input;
    return {kind:'scale',input,operation,places,practice,fact,
      exact:apply(input,Math.abs(operation)),
      factOptions:twice?mix([fact,input,input+10**places]):null,
      estimate,estimates:places?mix([estimate,estimate*10,estimate/10]):null};
  };

  if(year===6) return [
    scale(320,20,2,true),
    scale(pick([370,640,420]),20,2),
    scale(pick([840,1220,1580]),-20,2),
    scale(pick([248,361,753]),100,2),
    line(pick([[-4,2,1],[-6,3,1],[-10,5,1]]),0,'account'),
    line(pick([[-6,3,3],[-8,4,3],[-4,2,3]]),0,'temperature')
  ];
  if(year===5) return [
    build(2047,3,'two and forty-seven thousandths',true),
    build(...pick([[3052,3,'3 + 0.05 + 0.002'],[4708,3,'4 + 0.7 + 0.008'],[1063,3,'1 + 0.06 + 0.003']])),
    trade(pick([[3,1,4,2],[1,3,6,5],[2,5,7,4]]),3,2),
    line(pick([[950,1,1],[804,1,3],[990,1,3]]),3),
    order(pick([[998,990,1001,1000],[749,740,1002,710],[999,909,1010,1009]]),3),
    line(pick([[1540,1,3],[2070,1,3],[4828,1,1]]),3)
  ];
  if(year===4) return [
    build(106,2,'one and six hundredths',true),
    {...build(pick([37,54,72]),2,''),grid:true},
    trade(pick([[1,4,3],[2,5,6],[1,7,2]]),2,1),
    order(pick([[60,56,6],[48,50,5],[9,89,90]]),2),
    scale(pick([14,23,34]),20,0),
    scale(pick([3200,4600,5800]),-100,0)
  ];
  return [
    build(12006,0,'twelve thousand and six',true),
    build(...pick([[14035,0,'fourteen thousand and thirty-five'],[20508,0,'twenty thousand five hundred and eight'],[31007,0,'thirty-one thousand and seven']])),
    trade(pick([[3,4,2,6],[5,3,7,2],[2,6,4,3]]),0,0),
    line(pick([[10500,100,1],[12000,1000,3],[13500,100,3]]),0),
    order(pick([[10204,10024,10240],[12105,12051,12501],[21900,21090,21009]]),0),
    build(...pick([[13702,0,'700 + 10 000 + 2 + 3000'],[24106,0,'4000 + 100 + 20 000 + 6'],[30570,0,'70 + 30 000 + 500']]))
  ];
}

export function renderPlace(q,update,{element,button,optionsGroup}) {
  const board=element('div','y3-board pv-board');
  const text=(value,css='pv-note')=>{
    const el=element('div',css,value);
    board.append(el);
    return el;
  };
  function status() {
    const live=text('','pv-status');
    live.setAttribute('role','status');
    live.setAttribute('aria-atomic','true');
    return live;
  }
  function choose(label,values,select) {
    text(label,'pv-label');
    const group=optionsGroup(label,values,show,select);
    board.append(group);
    return group;
  }
  const show=n=>numeral(n,q.places);
  const ok=()=>({ok:true});
  const fail=message=>({ok:false,message});
  let prompt,tip,why,check;

  // The digits move, never the decimal point. Nonstandard bundles use
  // counts × unit labels instead of writing '14' as if it were one digit.
  function rack(size,select,bundles=false) {
    const frame=element('div','pv-rack');
    frame.setAttribute('role','group');
    frame.setAttribute('aria-label',bundles?'Bundle counts by size':'Place value cards');
    const powers=Array.from({length:size},(_,i)=>size-i-q.places-1);
    const faces=powers.map((p,i)=>{
      if(p===-1&&!bundles) frame.append(element('span','pv-point','.'));
      const slot=element('div','pv-slot');
      slot.append(element('span','pv-unit',placeLabel(p)));
      const face=select?button('',()=>select(i),'pv-card'):element('span','pv-card');
      if(!select) face.setAttribute('role','img');
      slot.append(face);
      frame.append(slot);
      return face;
    });
    board.append(frame);
    return (values,focus=-1)=>{
      faces.forEach((face,i)=>{
        const n=values[i];
        face.textContent=n==null?'':n;
        face.classList.toggle('pv-empty',n==null);
        face.setAttribute('aria-label',placeName(powers[i])+': '+(n??'empty'));
        if(select) face.setAttribute('aria-pressed',String(i===focus));
      });
    };
  }
  if(q.kind==='build') {
    const wanted=pad(q.value,q.places?q.places+1:5);
    const digits=wanted.map(()=>null);
    let place=0;
    prompt=q.grid?'The whole square is 1. Build the shaded part as a decimal.':'Build this number: '+q.clue+'.';
    if(q.grid) {
      const picture=element('div','pv-grid');
      picture.setAttribute('role','img');
      picture.setAttribute('aria-label','Ten rows of ten squares. '+wanted[1]+' whole rows and '+wanted[2]+' more squares shaded.');
      for(let i=0;i<100;i++) picture.append(element('i',i<q.value?'pv-shaded':''));
      board.append(picture);
    }
    const draw=rack(wanted.length,i=>{place=i; paint();});
    const message=status();
    const keys=element('div','pv-keys');
    keys.setAttribute('role','group');
    keys.setAttribute('aria-label','Digit cards');
    for(let n=0;n<10;n++) {
      keys.append(button(n,()=>{
        if(place<0) return;
        digits[place]=n;
        place=digits.indexOf(null);
        paint();
        update(place<0);
      }));
    }
    board.append(keys);
    function paint() {
      draw(digits,place);
      message.textContent=place<0?'Tap a filled place to change it.':'Pick the '+placeName(wanted.length-place-1-q.places)+' digit.';
      for(const key of keys.children) key.disabled=place<0;
    }
    paint();
    const expansion=wanted.map((d,i)=>show(d*10**(wanted.length-i-1))).filter(v=>v!=='0').join(' + ');
    if(q.practice) text('Try '+wanted.join(', ')+'. Use 0 to hold each empty place.');
    tip=q.grid?'Each full row is one tenth. Each small square is one hundredth. There are no whole squares.':
      q.places?'Start with the ones, then tenths and hundredths.'+(q.places===3?' The last place is thousandths.':'')+' Leave the point where it is.':
        'Start with the ten thousands and thousands. If a place has no parts, use 0.';
    why=show(q.value)+' = '+expansion+'. Each digit gets its value from its place.';
    check=()=>{
      const i=digits.findIndex((d,k)=>wanted[k]!==d);
      if(i===-1) return ok();
      place=i;
      paint();
      const label=placeName(wanted.length-i-1-q.places);
      return fail('Look again at the '+label+'. '+(wanted[i]===0?'Use zero to hold an empty place.':'Change just the highlighted digit.'));
    };
  } else if(q.kind==='trade') {
    const value=bundleValue(q.counts);
    const goal=splitBundle(q.counts,q.index);
    const power=q.counts.length-q.index-1-q.places;
    const title=placeName(power-1);
    const unit=i=>i===0?'whole':placeName(i).slice(0,-1);
    prompt='Show '+goal[q.index+1]+' '+title+' without changing the total.';
    text('Each card counts bundles of the size above it.','pv-label');
    const draw=rack(q.counts.length,null,true);
    draw(q.counts);
    let counts=q.counts,answer;
    const caption='Choose one bundle to split into ten.';
    text(caption,'pv-label');
    const labels=q.counts.slice(0,-1).map((_,i)=>'1 '+unit(q.counts.length-i-1-q.places));
    const report=element('div','pv-status','Try a split. Tap another bundle to change it.');
    report.setAttribute('role','status');
    board.append(optionsGroup(caption,labels,String,label=>{
      const index=labels.indexOf(label);
      counts=splitBundle(q.counts,index);
      draw(counts);
      report.textContent=label+' becomes 10 '+placeName(q.counts.length-index-2-q.places)+'.';
      update(answer!=null);
    }),report);
    choose('Which number do the bundles show?',q.choices,n=>{
      answer=n;
      update(counts!==q.counts);
    });
    tip='Find the '+title+'. Split one bundle from the next larger place on the left.';
    why='One '+unit(power)+' is ten '+title+'. The number is still '+show(value)+'.';
    check=()=>counts[q.index+1]!==goal[q.index+1]?fail('Check the '+title+' count. You need '+goal[q.index+1]+' there.'):
      answer!==value?fail('The trade is right. Join those ten bundles back together in your mind to read the original number.'):ok();
  } else if(q.kind==='order') {
    const sorted=[...q.cards].sort((a,b)=>a-b);
    const chosen=[];
    prompt='Tap the cards from smallest to largest.';
    text('Smallest first','pv-label');
    const row=element('div','pv-order');
    row.style.setProperty('--cards',q.cards.length);
    const order=q.cards.map(()=>element('span','pv-token'));
    row.append(...order);
    const tell=status();
    board.insertBefore(row,tell);
    const cards=element('div','pv-order');
    cards.style.setProperty('--cards',q.cards.length);
    const buttons=q.cards.map(n=>button(show(n),()=>{chosen.push(n); paint();}));
    cards.append(...buttons);
    const undo=button('Undo last',()=>{chosen.pop();paint();});
    board.append(cards,undo);
    function paint() {
      buttons.forEach((b,i)=>b.disabled=chosen.includes(q.cards[i]));
      order.forEach((el,i)=>el.textContent=chosen[i]==null?'·':show(chosen[i]));
      undo.disabled=!chosen.length;
      tell.textContent=chosen.length?'Your order: '+chosen.map(show).join(', '):'Choose the smallest card.';
      update(chosen.length===sorted.length);
    }
    paint();
    tip=q.places?'Line up the decimal points. A zero on the far right after the decimal point does not change the value.':
      'Read from the left. The first place where the digits are different decides the order.';
    why=sorted.map(show).join(' < ')+'. '+(q.places?'Compare the same places, starting with the ones.':'Compare the biggest places first.');
    check=()=>{
      const i=chosen.findIndex((value,k)=>k>0&&value<chosen[k-1]);
      return i===-1?ok():fail('Look at '+show(chosen[i-1])+' then '+show(chosen[i])+'. The smaller one goes first. Undo back to that pair.');
    };
  } else if(q.kind==='line') {
    const {points,index,context}=q;
    const target=points[index],step=points[1]-points[0];
    const account=context==='account',weather=context==='temperature';
    prompt=account?'Your account is $'+step+' below zero. Mark its balance on the line.':
      weather?'It was −'+step+'°C. It warmed by '+(2*step)+'°C. Mark the new temperature.':
      'Put the flag at '+show(target)+' on the number line.';
    text(account?'Account balance in dollars':weather?'Temperature in °C':'Four equal jumps','pv-label');
    const ruler=element('div','pv-line');
    ruler.setAttribute('role','group');
    ruler.setAttribute('aria-label','Five marks from '+show(points[0])+' to '+show(points[4]));
    let tick,answer;
    const done=()=>update(tick!=null&&answer!=null);
    const ticks=points.map((value,i)=>{
      const label=i===0||i===4||value===0?show(value):'';
      const mark=button('',()=>{
        tick=i;
        ticks.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
        done();
      });
      mark.append(element('span','pv-flag'),element('span','pv-tick-label',label));
      mark.setAttribute('aria-pressed','false');
      mark.setAttribute('aria-label','Mark '+(i+1)+' of 5'+(label?': '+label:''));
      return mark;
    });
    ruler.append(...ticks);
    board.append(ruler);
    const ask=account?'Which balance is $1 higher?':weather?'How far above 0°C is it now?':'How much is one jump?';
    choose(ask,q.options,n=>{answer=n;done();});
    const expected=account?target+1:weather?target:step;
    tip=account?'Below zero means negative. Move right one dollar to find the higher balance. Each tick can be more than $1 apart.':
      weather?'Count up to zero first. Then use the rest of the rise.':
      'There are four spaces, not five. Divide the difference between the ends by four, then count from the left.';
    why=account?'A debt of $'+step+' is '+show(target)+' dollars. One dollar higher is '+show(expected)+', closer to zero.':
      weather?'It warms '+step+' degrees to zero, then '+step+' more to '+step+'°C.':
      'Each jump adds '+show(step)+'. From '+show(points[0])+', '+index+(index===1?' jump lands':' jumps land')+' at '+show(target)+'.';
    check=()=>tick!==index?fail(account?'Below zero goes to the left. Check how much each jump is worth.':
      weather?'Start below zero, then move right as it gets warmer. Check the size of each jump.':
      'Start at the left label and count the spaces to the flag. All four spaces have equal value.'):
      answer!==expected?fail(account?'Keep your flag. One dollar higher is one dollar less in debt.':
        weather?'Keep your flag. Count how many degrees separate it from zero.':
        'Your flag is right. Count the equal gaps between the two end labels.'):ok();
  } else if(q.kind==='scale') {
    const dividing=q.operation<0;
    const op=dividing?'÷':'×';
    const size=q.places?5:4;
    const jumps=q.factOptions?1:2;
    const direction=dividing?'right':'left';
    const expression=show(q.input)+' '+op+' '+Math.abs(q.operation);
    prompt=q.places?'Use the place cards to solve '+expression+'.':
      dividing?'Share '+show(q.input)+' seeds equally among 100 pots. How many in each pot?':
      'Each tray holds '+show(q.input)+' apples. How many on 20 full trays?';
    let estimate,fact=q.factOptions?null:q.fact,current=fact;
    if(q.estimates) {
      choose('Round to the nearest whole number. Estimate the answer.',q.estimates,n=>{estimate=n;paint();});
    }
    if(q.factOptions) {
      choose('Split 20 into 2 × 10. First, '+show(q.input)+' '+op+' 2 = ?',q.factOptions,n=>{
        fact=current=n;
        paint();
      });
    }
    text((q.factOptions?'Then ':'')+op+' '+(10**jumps)+' by shifting the digits.','pv-label');
    const draw=rack(size);
    const live=status();
    const controls=element('div','y3-row');
    const left=button('← Left',()=>move('left'));
    const reset=button('Reset',()=>{current=fact;paint();});
    const right=button('Right →',()=>move('right'));
    controls.append(left,reset,right);
    board.append(controls);
    function move(way) {
      const next=shiftValue(current,way,size);
      if(next!=null) current=next;
      paint();
    }
    function paint() {
      left.disabled=current==null||shiftValue(current,'left',size)==null;
      right.disabled=current==null||shiftValue(current,'right',size)==null;
      reset.disabled=current===fact;
      const digits=current==null?Array(size).fill(null):pad(current,size);
      // Empty leading positions aren't written zeros. Internal zeros stay put.
      for(let i=0;i<size-q.places-1&&digits[i]===0;i++) digits[i]=null;
      draw(digits);
      live.textContent=current==null?'Solve the first step to get the cards.':'Cards show '+show(current)+'.';
      update(current!==fact&&(!q.estimates||estimate!=null));
    }
    paint();
    if(q.practice) text('3.2 rounds to 3, so expect about 60. Pick 6.4 for the first step. Move left once for × 10.');
    tip=(q.estimates?'Round the starting number, then do the whole calculation for your estimate. ':'')+
      'Each move left makes a digit worth ten times as much. Each move right divides its value by ten.';
    why=expression+' = '+show(q.exact)+'. '+(q.factOptions?'Start with '+show(q.fact)+', then ':'')+
      (q.factOptions?'move':'Move')+' '+(jumps===1?'one place':'two places')+' '+direction+'.'+
      (q.estimates?' That fits the estimate of '+show(q.estimate)+'.':'');
    check=()=>q.estimates&&estimate!==q.estimate?fail('Check the estimate. Round '+show(q.input)+' to the nearest whole, then use '+op+' '+Math.abs(q.operation)+'.'):
      fact!==q.fact?fail('Check the first step. '+(dividing?'Halve ':'Double ')+show(q.input)+' before the place move.'):
      current!==q.exact?fail('Check the shift. Move '+direction+' '+(jumps===1?'once':'twice')+' from '+show(fact)+'. Reset puts those digits back.'):ok();
  }
  return {board,prompt,tip,why,check};
}

export function mountPlaceLab(host,options={}) {
  return mountJourney(host,'place-lab',rng=>makePlaceRound(options.year,rng),renderPlace,options);
}
