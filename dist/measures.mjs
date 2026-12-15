// Measure Lab uses whole ticks and integer base units, never rounded floats.
import {mountJourney} from './year3-maths.mjs';

const instruments={
  ruler:{name:'Ruler',unit:'cm'},
  scale:{name:'Scales',unit:'g'},
  jug:{name:'Jug',unit:'mL'},
  thermometer:{name:'Thermometer',unit:'°C'},
  timer:{name:'Timer',unit:'s'}
};
const relations={
  'cm/mm':10, 'm/cm':100, 'km/m':1000, 'kg/g':1000, 'L/mL':1000
};
const label=(value,unit)=>value+' '+unit;
const toolNames=['Ruler','Scales','Jug'];
export function tickAt(q,pos) { return q.min+pos*q.step; }

// Base-ten point movement as digit strings. No 1.005 -> 1.00 rounding.
export function movePoint(value,steps) {
  const [whole,part='']=String(value).split('.');
  const digits=whole+part;
  const position=whole.length+steps;
  if(position>=digits.length) return String(Number(digits+'0'.repeat(position-digits.length)));
  const left=position<=0?'0':String(Number(digits.slice(0,position)));
  const right=('0'.repeat(Math.max(-position,0))+digits.slice(Math.max(position,0))).replace(/0+$/,'');
  return right ? left+'.'+right : left;
}

export function makeMeasureRound(year=3,rng=Math.random) {
  const one=xs=>xs[Math.floor(rng()*xs.length)];
  function options(n,step) {
    const values=[n,n-step,n+step];
    const start=Math.floor(rng()*3);
    return [...values.slice(start),...values.slice(0,start)];
  }
  // Label every nth graduation. A partial scale always has labelled endpoints.
  function gauge(instrument,step,count,every,position,extras={}) {
    const q={kind:'read',instrument,unit:instruments[instrument].unit,step,count,every,position,min:0,...extras};
    q.value=tickAt(q,position);
    if(q.kind==='read') q.options=options(q.value,step);
    if(q.gap) q.gaps=options(step,step===25?10:step/2);
    return q;
  }
  function mix(pair,large,small,increment,object,practice=false) {
    const [big,unit]=pair.split('/'),ratio=relations[pair];
    return {kind:'mix',object,big,unit,ratio,increment,large,small,total:large*ratio+small,practice};
  }
  function convert(pair,smallValue,down,story,extra={}) {
    const [big,small]=pair.split('/'),ratio=relations[pair];
    const places=String(ratio).length-1;
    const decimal=movePoint(smallValue,-places);
    return {kind:'convert',big,small,ratio,story,source:down?decimal:String(smallValue),
      from:down?big:small,to:down?small:big,answer:down?String(smallValue):decimal,
      shift:down?places:-places,...extra};
  }
  if(year===4) return [
    gauge('jug',50,6,2,3,{gap:true,practice:true}),
    gauge('ruler',2,10,5,one([2,3,4,6,7,8]),{gap:true}),
    gauge('jug',25,8,4,one([3,5,7]),{kind:'make',gap:true}),
    gauge('scale',50,10,5,one([3,4,6,7]),{compare:250}),
    gauge('thermometer',2,10,5,one([2,3,4,6,7,8]),{min:10,compare:20}),
    gauge('timer',2,10,5,one([2,3,4,6,7,8]),{compare:10})
  ];
  if(year===5) return [
    mix('m/cm',1,30,10,'ribbon',true),
    gauge('ruler',1,10,5,one([2,3,4,6,7,8]),{min:30,unit:'mm',precise:['m','cm','mm']}),
    mix('kg/g',one([1,2,3]),one([100,200,400,500,700]),100,'parcel'),
    gauge('jug',50,10,5,one([1,3,7,9]),{min:1000,precise:['L','mL']}),
    mix('L/mL',one([1,2]),one([250,500,750]),250,'juice'),
    mix('cm/mm',one([4,5,6,7]),one([1,2,3,4,6,7,8,9]),1,'badge')
  ];
  if(year===6) {
    const juice=one([1250,1500,1750]),used=one([350,650,750]);
    const trip=one([1150,1200,1350,1500]),other=one([1050,1600]);
    const box=one([1125,1425,1525,1875]);
    const lengthDown=one([true,false]);
    return [
      convert('L/mL',1250,true,'A jug holds',{practice:true}),
      convert('m/cm',one([105,125,235,340,408]),lengthDown,'A skipping rope is'),
      convert('kg/g',one([1005,1250,1600,2035,2475]),!lengthDown,'A bag of apples weighs'),
      convert('L/mL',juice,true,'A bottle holds',{used,choices:options(juice-used,100).map(v=>movePoint(v,-3))}),
      convert('km/m',trip,true,'The bush track is',{other,choices:options(Math.abs(trip-other),50)}),
      convert('kg/g',box,false,'A parcel weighs',{limit:2000,choices:options(2000-box,100)})
    ];
  }
  const ref=one([3,4,5]);
  const tool=one(['scale','jug','ruler']);
  return [
    gauge('ruler',1,8,1,4,{kind:'make',practice:true}),
    {kind:'estimate',ref,actual:ref*2+1,choices:options(ref*2,ref)},
    gauge('scale',50,6,1,one([1,2,4,5]),{compare:150}),
    gauge('jug',50,6,1,one([2,3,4,5]),{kind:'make'}),
    {kind:'tool',instrument:tool,...instruments[tool],task:{scale:'the mass of an apple',jug:'how much a cup holds',ruler:'the length of a leaf'}[tool]},
    gauge('ruler',1,8,1,one([2,3,5,6,7]),{compare:4})
  ];
}

// The pin, ribbon end and graduations share one coordinate scale. On a
// cropped ruler the off-screen ribbon has no visible starting edge.
export function ribbonRuler(q,at) {
  const x=i=>Number((22+256*i/q.count).toFixed(3)), end=x(at), cropped=q.min>0;
  const ticks=Array.from({length:q.count+1},(_,i)=>i);
  const labels=ticks.filter(i=>i%q.every===0);
  const tickMarks=ticks.map(i=>'<path class="measure-ruler-tick" d="M'+x(i)+' 66v'+
    (i%q.every===0?17:9)+'"/>').join('');
  const values=labels.map(i=>'<text class="measure-ruler-number" x="'+x(i)+'" y="103">'+
    tickAt(q,i)+'</text>').join('');
  const from=cropped?8:x(0);
  const ribbon=end>from?'<path class="measure-ribbon-cloth" d="M'+from+' 34H'+end+'V54H'+from+'Z"/>'+
    '<path class="measure-ribbon-hem" d="M'+from+' 39H'+end+'M'+from+' 49H'+end+'"/>':'';
  const origin=cropped
    ? '<path class="measure-ribbon-continues" d="M17 38l-5 6 5 6"/>'
    : '<path class="measure-ribbon-origin" d="M'+from+' 31V58"/>';
  const marker='<path class="measure-ribbon-edge" d="M'+end+' 33V66"/>'+
    '<path class="measure-ribbon-pin" d="M'+(end-5)+' 60H'+(end+5)+'L'+end+' 66Z"/>';
  const moth='<g transform="translate(276 19)" class="measure-ribbon-moth">'+
    '<path d="M0 1C-4-12-15-10-13-2Q-12 4-4 6c-5 3-2 9 4 4 6 5 9-1 4-4q8-2 9-8C15-10 4-12 0 1Z"/>'+
    '<path class="measure-ribbon-antennae" d="M-2-2q-3-6-6-6M2-2q3-6 6-6"/>'+
    '<ellipse cx="0" cy="2" rx="3.4" ry="5.8" class="measure-ribbon-moth-body"/>'+
    '<circle cx="-1.1" cy=".2" r=".6"/><circle cx="1.1" cy=".2" r=".6"/></g>';
  const svg='<svg aria-hidden="true" viewBox="0 0 300 114">'+
    '<text class="measure-ribbon-heading" x="12" y="21">Moth’s Ribbons</text>'+
    '<text class="measure-ribbon-unit" x="252" y="21">'+(cropped?'Zoom':'Ruler')+' · '+q.unit+'</text>'+
    moth+
    '<rect class="measure-ruler-body" x="8" y="66" width="284" height="43" rx="4"/>'+
    ribbon+origin+tickMarks+values+marker+'</svg>';
  const description=(cropped?'Zoomed ruler. The ribbon continues off the left.':'Ruler. The ribbon starts at zero.')+
    ' Printed labels in '+q.unit+': '+labels.map(i=>tickAt(q,i)).join(', ')+'. '+
    q.every+(q.every===1?' space':' spaces')+' between the labels. The pin at the stitched end lines up '+
    (at===0?'with the first mark.':at+(at===1?' space':' spaces')+' after the first mark.');
  return {description,svg};
}

// The scale is an illustration, not a touch target or a physical ruler.
// Describe tick positions rather than giving away the result in alt text.
function drawGauge(frame,q,at) {
  if(q.instrument==='ruler') {
    const picture=ribbonRuler(q,at);
    frame.classList.add('measure-ribbon-frame');
    frame.setAttribute('role','img');
    frame.setAttribute('aria-label',picture.description);
    frame.innerHTML=picture.svg;
    return;
  }
  const vertical=['jug','thermometer'].includes(q.instrument);
  const ticks=Array.from({length:q.count+1},(_,i)=>i);
  const labels=ticks.filter(i=>i%q.every===0).map(i=>tickAt(q,i));
  const name=instruments[q.instrument].name;
  frame.setAttribute('role','img');
  frame.setAttribute('aria-label',name+' in '+q.unit+'. Labels: '+labels.join(', ')+'. '+
    q.every+(q.every===1?' space':' spaces')+' between labels. Marker: '+at+
    (at===1?' space':' spaces')+' past '+q.min+'.');
  const text=(x,y,s)=>'<text x="'+x+'" y="'+y+'">'+s+'</text>';
  const point=22+256*at/q.count;
  if(vertical) {
    const thermo=q.instrument==='thermometer';
    const top=155-134*at/q.count,left=thermo?110:65;
    const marks=ticks.map(i=>{
      const y=155-134*i/q.count;
      const major=i%q.every===0;
      return '<path d="M'+(major?114:126)+' '+y+'H141" stroke="#204849" stroke-width="2"/>'+
        (major?text(154,y+5,tickAt(q,i)):'');
    }).join('');
    frame.innerHTML='<svg aria-hidden="true" viewBox="0 0 300 180">'+
      (thermo?'<path d="M110 155V18a15 15 0 0 1 30 0V155" fill="#fffdf7" stroke="#486760" stroke-width="3"/>':
      '<path d="M65 34H49Q34 34 34 51V96Q34 109 49 109H65M65 10V155H140V20L153 10" stroke="#486760" stroke-width="3" fill="none"/>')+
      '<path d="M'+(left+1.5)+' 154V'+top+'H138.5V154Z" fill="'+(thermo?'#f5906a':'#93d5ed')+'"/>'+
      (thermo?'<circle cx="125" cy="155" r="17" fill="#f5906a" stroke="#486760" stroke-width="2"/>':'')+
      '<path d="M'+(left-4)+' '+top+'H144" stroke="#a03f22" stroke-width="3"/>'+
      '<path d="M'+(left-6)+' '+top+'l-12 -6v12Z" fill="#a03f22"/>'+marks+text(231,92,q.unit)+'</svg>';
    return;
  }
  const marks=ticks.map(i=>{
    const x=22+256*i/q.count;
    const major=i%q.every===0;
    return '<path d="M'+x+' 56v'+(major?18:10)+'" stroke="#204849" stroke-width="2"/>'+
      (major?text(x,94,tickAt(q,i)):'');
  }).join('');
  frame.innerHTML='<svg aria-hidden="true" viewBox="0 0 300 105" text-anchor="middle">'+
    text(150,21,name+' · '+q.unit)+
    '<rect x="8" y="56" width="284" height="46" rx="4" fill="#fce4a7"/>'+
    '<path d="M'+point+' 27v29m0 0l-6 -9h12Z" stroke="#993d21" stroke-width="3" fill="#993d21"/>'+marks+'</svg>';
}

function drawEstimate(frame,q) {
  frame.setAttribute('role','img');
  frame.setAttribute('aria-label','A short strip is '+q.ref+' cm. A ribbon is just over twice as long as the strip.');
  frame.innerHTML='<svg aria-hidden="true" viewBox="0 0 300 122">'+
    '<text x="12" y="23">Strip · '+q.ref+' cm</text><rect x="12" y="32" width="108" height="18" rx="4" fill="#5e8168"/>'+
    '<text x="12" y="82">Ribbon · ?</text><rect x="12" y="91" width="'+108*q.actual/q.ref+'" height="18" rx="4" fill="#638abf"/>'+
    '<path d="M120 52V108M228 84V108" stroke-dasharray="4 3" stroke="#183e3c" stroke-width="2"/></svg>';
}

export function renderMeasure(q,change,{element,button,optionsGroup}) {
  const board=element('div','y3-board measure-board');
  const frame=element('div','measure-frame');
  const live=element('div','measure-live');
  live.setAttribute('aria-live','polite');
  const answers=[];
  let prompt,tip,why,check;
  const note=text=>board.append(element('p','y3-coach',text));
  const choose=(question,values,unit='')=>{
    const index=answers.push(null)-1;
    board.append(element('span','y3-label',question),
      optionsGroup(question,values,v=>unit?label(v,unit):String(v),v=>{answers[index]=v;refresh();}));
  };
  const readout=text=>board.append(element('div','measure-digital',text));
  // Each step can be reversed before checking. Extra moves never cost carrots.
  const controls=[];
  function stepper(min,max,back,forward,display) {
    const row=element('div','y3-row measure-control');
    const move=amount=>{state.value+=amount;refresh();};
    const state={min,max,value:0,back:button(back,()=>move(-1)),forward:button(forward,()=>move(1))};
    row.append(state.back);
    if(display) {
      state.valueLabel=element('span','measure-count');
      state.valueLabel.setAttribute('aria-live','polite');
      state.display=display;
      row.append(state.valueLabel);
    }
    row.append(state.forward);
    board.append(row);
    controls.push(state);
    return state;
  }
  let draw=()=>{},started=()=>true;
  function refresh() {
    for(const c of controls) {
      c.back.disabled=c.value===c.min;
      c.forward.disabled=c.value===c.max;
      if(c.display) c.valueLabel.textContent=c.display(c.value);
    }
    draw();
    change(started() && answers.every(v=>v!=null));
  }
  const result=(ok,message=tip)=>({ok,message});
  if(q.kind==='estimate') {
    prompt='Which tool measures the ribbon? Estimate its length.';
    tip='Compare the ribbon with two strips end to end. Pick the closest length.';
    why='A ruler measures length. Two strips are '+q.ref*2+' cm. The ribbon is '+q.actual+' cm, just a little longer.';
    drawEstimate(frame,q);
    board.append(frame);
    choose('Tool',toolNames);
    choose('Closest length',q.choices,'cm');
    check=()=>answers[0]!=='Ruler'?result(false,'Look for a tool with centimetre marks.'):result(answers[1]===q.ref*2);
  } else if(q.kind==='tool') {
    prompt='Choose a tool and a unit for '+q.task+'.';
    tip='A ruler shows length. Use a jug for amounts of liquid and scales for mass.';
    why='Use '+(q.instrument==='scale'?'':'a ')+q.name.toLowerCase()+' to measure '+q.task+' in '+q.unit+'.';
    choose('Tool',toolNames);
    choose('Unit',['mL','cm','g']);
    check=()=>answers[0]!==q.name?result(false):result(answers[1]===q.unit,'Right tool. Check its unit.');
  } else if(q.kind==='mix') {
    const units={m:'metres',cm:'centimetres',kg:'kilograms',g:'grams',L:'litres',mL:'millilitres',mm:'millimetres'};
    prompt='Measure the '+q.object+' in whole '+units[q.big]+' and extra '+units[q.unit]+'.';
    const target=label(q.total,q.unit),base=label(q.ratio,q.unit);
    tip='1 '+q.big+' = '+base+'. Count the whole '+units[q.big]+', then add the rest in '+units[q.unit]+'.';
    why=label(q.large,q.big)+' is '+label(q.large*q.ratio,q.unit)+'. Adding '+label(q.small,q.unit)+' makes '+target+'.';
    readout('Target: '+target);
    const large=stepper(0,q.big==='cm'?9:4,'− 1 '+q.big,'+ 1 '+q.big,n=>label(n,q.big));
    const step=label(q.increment,q.unit);
    const small=stepper(0,q.ratio/q.increment-1,'− '+step,'+ '+step,n=>label(n*q.increment,q.unit));
    started=()=>large.value+small.value>0;
    note(q.practice?'100 cm makes 1 m. Tap + 1 m once and + 10 cm three times. That makes 130 cm.':'Use the top row for whole '+units[q.big]+'. Change the smaller amount below.');
    check=()=>large.value!==q.large?result(false,tip):result(small.value*q.increment===q.small,
      'The whole units are right. Subtract '+label(q.large*q.ratio,q.unit)+' from '+target+' to find the rest.');
  } else if(q.kind==='convert') {
    const source=label(q.source,q.from),target=label(q.answer,q.to);
    prompt=q.story+' '+source+'. Convert to '+q.to+'.';
    const relation='1 '+q.big+' = '+label(q.ratio,q.small)+'.';
    tip=relation+' A '+(q.shift>0?'smaller unit needs a bigger number. Move right.':'bigger unit needs a smaller number. Move left.');
    why=source+' = '+target+'. '+relation;
    const dial=stepper(-4,4,'← Left','Right →');
    live.classList.add('measure-point');
    board.prepend(live);
    draw=()=>{live.textContent=label(movePoint(q.source,dial.value),q.to);};
    started=()=>dial.value!==0;
    note(q.practice?'The top number starts unchanged. 1 L = 1000 mL. Move the decimal point three places right: 1.25 becomes 1250.':'Move the decimal point until the top number matches the same amount in '+q.to+'.');
    let remaining,reason;
    if(q.used) {
      remaining=movePoint(Number(q.answer)-q.used,-3);
      choose('Pour out '+q.used+' mL. How much stays in the bottle?',q.choices,'L');
      reason='Subtract in mL, then change the rest back to litres.';
      why+=' '+q.answer+' − '+q.used+' = '+(Number(q.answer)-q.used)+' mL, or '+remaining+' L.';
    } else if(q.other) {
      remaining=Math.abs(Number(q.answer)-q.other);
      choose('The river track is '+q.other+' m. How far apart are the two lengths?',q.choices,'m');
      reason='Use metres for both lengths. Subtract the shorter length from the longer one.';
      why+=' The tracks differ by '+label(remaining,'m')+'.';
    } else if(q.limit) {
      remaining=q.limit-Number(q.source);
      choose('The limit is 2 kg. How much more can you pack?',q.choices,'g');
      reason='The limit is 2000 g. Subtract the original parcel mass in grams.';
      why+=' '+q.limit+' − '+q.source+' = '+remaining+' g spare.';
    }
    check=()=>dial.value!==q.shift?result(false):result(remaining==null || answers[0]===remaining,reason?'Conversion correct. '+reason:'');
  } else {
    const make=q.kind==='make',target=label(q.value,q.unit);
    const nouns={ruler:'ribbon',jug:'juice',scale:'parcel',thermometer:'temperature',timer:'time'};
    const subject=nouns[q.instrument];
    const gapLabel=label(q.step,q.unit);
    const gapReason=q.every===1?'Each mark has a label.':
      'There are '+q.every+' equal steps from '+q.min+' to '+tickAt(q,q.every)+'. Each step is '+gapLabel+'.';
    tip='Count spaces, not lines. '+gapReason;
    if(q.instrument==='ruler') tip='Follow the pin at the stitched edge down to the ruler. '+
      (q.every===1?'The ribbon starts at 0, so read the number at the pin.':
      'Find '+q.every+' equal spaces between '+q.min+' and '+tickAt(q,q.every)+' '+q.unit+
      '. Divide the difference by '+q.every+' to find one step.');
    why=gapReason+' '+(q.min?q.min+' + ':'')+q.position+' × '+q.step+' = '+target+'.';
    board.append(frame);
    let position;
    if(make) {
      const jug=q.instrument==='jug';
      prompt=jug?'Pour '+target+' of juice. Stop at the right mark.':'Make a ribbon '+target+' long.';
      position=stepper(0,q.count,jug?'Pour out':'Shorter',jug?'Pour in':'Longer');
      draw=()=>drawGauge(frame,q,position.value);
      started=()=>position.value>0;
      if(!jug) frame.setAttribute('aria-live','polite');
      if(q.practice) note('The ribbon starts at zero. Tap Longer four times. The pin should line up with 4 before you check.');
      else note('Each tap moves one mark. You can pour some out again.');
    } else {
      prompt=q.precise?'Read the zoomed-in '+(q.instrument==='ruler'?'ruler':'jug')+'. Which unit gives an exact whole number?':
        q.instrument==='ruler'?'Read the length of the ribbon.':q.instrument==='timer'?'Read the timer for run A.':
        'Read the '+(q.instrument==='jug'?'amount of juice':q.instrument==='scale'?'mass of the parcel':'temperature outside')+'.';
      drawGauge(frame,q,q.position);
    }
    if(q.gap) choose('How big is one step?',q.gaps,q.unit);
    if(q.precise) {
      choose('Choose the unit',q.precise);
      tip=(q.instrument==='ruler'?'This close-up starts at '+label(q.min,q.unit)+
        ', not zero. Count the small steps from there to the pin.':
        'The scale starts at '+label(q.min,q.unit)+'. Count the small steps past that number.')+
        ' Use a unit that needs no rounding.';
      why+=' A larger unit would need a fraction or decimal.';
    }
    if(!make) choose(q.precise?'How many of that unit?':'Reading',q.options,q.precise?'':q.unit);
    if(q.practice && !make) note('Two equal steps take you from 0 to 100 mL. Choose 50 mL for one step. The next mark after 100 is 150 mL.');
    let expected;
    if(q.compare!=null) {
      const [other,question,larger,smaller]={
        scale:['Other parcel','This parcel is…','Heavier','Lighter'],
        thermometer:['Inside','Outside is…','Warmer','Cooler'],
        timer:['Run B','Run A took…','More time','Less time'],
        ruler:['Other ribbon','This ribbon is…','Longer','Shorter']
      }[q.instrument];
      readout(other+' · '+label(q.compare,q.unit));
      choose(question,[larger,smaller]);
      expected=q.value>q.compare?larger:smaller;
      why+=' '+q.value+' is '+(q.value>q.compare?'more':'less')+' than '+q.compare+'.';
    }
    check=()=>{
      if(q.gap && answers[0]!==q.step) return result(false);
      if(q.precise && answers[0]!==q.unit) return result(false,tip);
      if(make) {
        const short=position.value<q.position;
        return result(position.value===q.position,q.instrument==='ruler'
          ? (short?'Not there yet. Move the pin one mark at a time with Longer.':
            'Past the target. Use Shorter to move the pin back a mark.')
          : (short?'Not there yet. Move up one mark at a time.':'Past the target. Go back one mark at a time.'));
      }
      if(answers[Number(!!(q.gap||q.precise))]!==q.value) return result(false,tip);
      return result(!expected || answers.at(-1)===expected,'The reading is right. Compare the '+subject+' with the other number.');
    };
  }
  refresh();
  return {board,prompt,tip,why,check};
}

export function mountMeasures(host,options={}) {
  return mountJourney(host,'measures',rng=>makeMeasureRound(options.year,rng),renderMeasure,options);
}
