import {mountJourney} from './year3-maths.mjs';

export function angleName(n) {
  if(!(n>0&&n<=360)) return null;
  if(n<90) return 'Acute';
  if(n===90) return 'Right';
  if(n<180) return 'Obtuse';
  if(n===180) return 'Straight';
  return n<360?'Reflex':'Revolution';
}

export function scaleReading(start,value) {
  // The outer row begins at the left, the inner at the right.
  const inner=start==='right'?value:180-value;
  return {inner,outer:180-inner,scale:start==='right'?'Inner':'Outer'};
}

export const rules={line:'Line: 180°',point:'Point: 360°',opposite:'Opposite: equal'};
export function missingAngle(rule,given) {
  if(rule==='opposite') return given[0];
  return (rule==='line'?180:360)-given.reduce((sum,n)=>sum+n,0);
}

// A sector is either labelled, unknown (?), or unlabelled. An intersection
// really is two complete lines; the unlabelled angles are not extra givens.
export function sectorsOf(q) {
  const unknown=missingAngle(q.rule,q.given);
  if(q.cross) {
    const a=q.given[0],b=180-a;
    const target=q.rule==='opposite'?2:1;
    return [a,b,a,b].map((size,i)=>({size,label:!i?a+'°':i===target?'?':''}));
  }
  const sectors=q.given.map(n=>({size:n,label:n+'°'}));
  sectors.splice(q.position,0,{size:unknown,label:'?'});
  return sectors;
}

export function makeAngleRound(year=3,rng=Math.random) {
  const pick=values=>values[Math.floor(rng()*values.length)];
  const turn=(object,angle,start,sign,practice=false)=>({kind:'turn',object,angle,start,sign,practice});
  const name=(angle,practice=false)=>({kind:'name',angle,practice,
    start:pick([0,60,120,210,300]),sign:pick([1,-1]),longFirst:pick([true,false])});
  const measure=(angle,start,practice=false)=>({kind:'measure',angle,start,practice});
  const make=(angle,start)=>({kind:'make',angle,start});
  const puzzle=(rule,given,position,cross=false,practice=false)=>({
    kind:'reason',rule,given,position,cross,practice,
    start:rule==='line'&&!cross?0:pick([0,15,30])
  });

  if(year===6) return [
    puzzle('line',[120],1,false,true),
    puzzle('line',pick([[65,40],[50,75],[48,60]]),1),
    puzzle('point',pick([[80,105,95],[70,110,80],[105,75,115]]),1),
    puzzle('opposite',[pick([55,125,65])],2,true),
    puzzle('line',[pick([115,125,135])],1,true),
    puzzle('point',pick([[130,105],[120,145],[102,123]]),2)
  ];
  if(year===5) return [
    measure(50,'right',true),
    measure(pick([120,130,140]),'left'),
    measure(pick([30,40,60]),'right'),
    make(pick([40,50,60]),'left'),
    make(pick([120,130,150]),'right'),
    measure(pick([80,100]),pick(['right','left']))
  ];
  if(year===4) {
    const tasks=[name(pick([30,60])),name(pick([120,150])),name(180),name(pick([210,240,300,330])),name(360)];
    for(let i=tasks.length-1;i>0;i--) {
      const j=Math.floor(rng()*(i+1));
      [tasks[i],tasks[j]]=[tasks[j],tasks[i]];
    }
    return [name(90,true),...tasks];
  }
  return [
    turn('gate',90,0,1,true),
    turn('door',45,pick([0,180]),pick([1,-1])),
    turn('gate',135,pick([90,270]),pick([-1,1])),
    turn('spinner',180,90,pick([1,-1])),
    turn('spinner',90,pick([0,180]),pick([1,-1])),
    turn('spinner',270,90,pick([-1,1]))
  ];
}

// Counterclockwise from the right. Screen y grows down. A full turn needs
// two half-arcs or the coincident SVG endpoints would erase the turn.
const rad=degrees=>degrees*Math.PI/180;
// Normalise signed zero at horizontal and vertical axes as well as rounding.
const fixed=x=>Math.round(x*1000)/1000+0;
export const polar=(angle,r)=>[fixed(Math.cos(rad(angle))*r),fixed(-Math.sin(rad(angle))*r)];
const point=(angle,r)=>polar(angle,r).join(' ');
export function arcPath(start,sweep,r) {
  const flag=sweep<0?1:0;
  const segment=(to,large)=>' A'+r+' '+r+' 0 '+large+' '+flag+' '+point(to,r);
  const head='M'+point(start,r);
  if(Math.abs(sweep)===360) return head+segment(start+sweep/2,0)+segment(start+sweep,0);
  return head+segment(start+sweep,Math.abs(sweep)>180?1:0);
}
// The icing is an annular sector, not a rotated decoration. Both edges use
// the same start, sweep and center as the rays; the return arc runs backwards.
export function doughnutSlicePath(start,sweep,outer,inner) {
  if (!sweep) return '';
  return arcPath(start,sweep,outer)+' '+arcPath(start+sweep,-sweep,inner).replace(/^M/,'L')+' Z';
}
const icing = {
  pink:['#ef8bad','#8e3058'],
  mint:['#9ad8bd','#286c59'],
  honey:['#f7c86d','#8d521c'],
  blueberry:['#9ec9e7','#315b7c']
};
function sprinkles(start,sweep,outer,inner,colour) {
  const marks=[], shades=[colour,'#fff7de','#9b537f','#675e9b'];
  const direction=Math.sign(sweep);
  const wrap=x=>(x%360+360)%360;
  for (let i=0;i<19;i++) {
    const a=i*360/19+10, progress=wrap((a-start)*direction);
    if (Math.abs(sweep)<360&&(progress<7||progress>Math.abs(sweep)-7)) continue;
    const r=inner+(outer-inner)*[.34,.71,.49][i%3], [x,y]=polar(a,r);
    marks.push(i%5===2
      ? '<circle cx="'+x+'" cy="'+y+'" r="1.45" fill="'+shades[i%4]+'"/>'
      : '<path d="M-2.6 0 h5.2" transform="translate('+x+' '+y+') rotate('+(58-(i%4)*33-a)+
        ')" stroke="'+shades[i%4]+'" stroke-width="2.2" stroke-linecap="round"/>');
  }
  return marks.join('');
}
function pastry(start,sweep,outer,inner) {
  const plate=Math.abs(sweep)===360
    ? '<circle class="al-sweet-plate" r="'+(outer+13)+'"/><circle class="al-sweet-plate-rim" r="'+(outer+8)+'"/>'
    : '';
  return '<g class="al-sweet-base">'+plate+'<path class="al-sweet-crust" d="'+
    doughnutSlicePath(start,sweep,outer,inner)+'"/><path class="al-sweet-glaze" d="'+
    doughnutSlicePath(start,sweep,outer-3,inner+3)+'"/>'+
    sprinkles(start,sweep,outer,inner,'#ca814d')+'</g>';
}
function frosting(start,sweep,outer,inner,flavour,extra='') {
  if(!sweep) return '';
  const [fill,ink]=icing[flavour];
  return '<g class="al-sweet-frosting '+extra+'"><path class="al-sweet-sector" d="'+
    doughnutSlicePath(start,sweep,outer,inner)+'" fill="'+fill+'"/>'+
    '<path d="'+arcPath(start,sweep,outer-2)+'" fill="none" stroke="'+ink+'" stroke-opacity=".5" stroke-width="1.4"/>'+
    sprinkles(start,sweep,outer,inner,ink)+'</g>';
}
function ray(angle,length,colour,width=4,inner=0,dashed=false) {
  return '<path d="M'+point(angle,inner)+' L'+point(angle,length)+'" stroke="'+colour+
    '" stroke-width="'+width+'" stroke-linecap="round"'+(dashed?' stroke-dasharray="5 5"':'')+'/>';
}
function label(angle,r,text,colour='#19433a',size=16,dy=0) {
  const [x,y]=polar(angle,r);
  return '<text x="'+x+'" y="'+(y+dy)+'" fill="'+colour+'" font-size="'+size+
    '" text-anchor="middle" dominant-baseline="central" stroke="#fffef5" stroke-width="4" paint-order="stroke">'+text+'</text>';
}
const pivot='<circle class="al-pivot" r="5" fill="#fcfcf7" stroke="#164d41" stroke-width="3"/>';
function diagram(scene,label,content,view='-120 -105 240 210') {
  scene.setAttribute('aria-label',label);
  // Source data is all local: generated geometry, fixed words and integer labels.
  scene.innerHTML='<svg aria-hidden="true" viewBox="'+view+'" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>';
}

function turnPicture(scene,q,value,start=q.start,longFirst=false) {
  const {angle,sign}=q;
  const goal=q.kind==='turn'&&q.object!=='spinner';
  const moving=q.kind==='turn';
  const sweep=value*sign;
  const finish=start+sweep;
  const colour=moving?'#006953':'#82224a';
  const distance=longFirst?94:67;
  let art=pastry(0,360,72,27)+frosting(start,sweep,70,29,moving?'mint':'pink','al-selected-sweep');
  if(moving) {
    // A card corner beside the pivot is a right-angle template. It turns
    // with the starting arm instead of always facing the top of the page.
    const [a,b]=[polar(start,22),polar(start+sign*90,22)];
    art+='<path d="M'+a.join(' ')+' L'+(a[0]+b[0])+' '+(a[1]+b[1])+' L'+b.join(' ')+
      ' L0 0 Z" fill="#fffdf4" stroke="#5e638b" stroke-width="1.8"/>';
    if(goal) art+=ray(start+angle*sign,94,'#b45805',8,0,true);
  }
  art+=ray(start,moving?98:distance,'#34506c',4,0,moving);
  art+=ray(finish,moving?75:161-distance,colour,5);
  if(sweep) {
    art+='<path d="'+arcPath(start,sweep,53)+'" fill="none" stroke="'+colour+'" stroke-width="3"/>';
    const head=finish-sign*8;
    art+='<polygon points="'+point(head,53)+' '+point(head-sign*14,46)+' '+point(head-sign*14,60)+'" fill="'+colour+'"/>';
  }
  art+=pivot;
  const direction=sign===1?'anticlockwise':'clockwise';
  const side=a=>['right','top right','up','top left','left','bottom left','down','bottom right'][((a/45)%8+8)%8];
  const clock=a=>((90-a)/30%12+12)%12||12;
  const plain=moving?'Start '+side(start)+'. Turn '+direction+'. '+(goal?'Gold line '+side(start+angle*sign)+'. ':'')+
    'Now pointing '+side(finish)+'. '+value/45+' of 8 steps.':
    'Pink icing goes '+direction+' from '+clock(start)+' o’clock to '+clock(finish)+' o’clock.'+
    (angle===360?' The whole doughnut is highlighted.':'')+' The first arm is '+(longFirst?'longer.':'shorter.');
  diagram(scene,plain,art);
}

export function protractorPicture(scene,start,value,visible,row) {
  const reading=scaleReading(start,value);
  const base=start==='right'?0:180;
  const end=reading.inner;
  let art=pastry(0,180,66,26)+frosting(base,end-base,64,28,'pink','al-selected-sweep');
  if(visible) {
    art+='<path d="'+arcPath(0,180,132)+'" fill="none" stroke="#3b665f" stroke-width="2"/>';
    if(row) art+='<path d="'+arcPath(0,180,row==='Inner'?82:108)+'" fill="none" stroke="#b4e7d5" stroke-width="19"/>';
    for(let i=0;i<=180;i+=5) {
      const large=i%30===0;
      art+=ray(i,132,'#38564e',large?2:1,large?116:i%10===0?121:126);
    }
    art+=ray(0,135,'#375953',2)+ray(180,135,'#375953',2);
  }
  art+=ray(base,140,'#006953',5)+ray(end,143,'#b6500d',3.5);
  if(visible) {
    for(let i=0;i<=180;i+=30) {
      const dy=i===0||i===180?-12:0;
      art+=label(i,108,180-i,'#313965',14,dy)+label(i,82,i,'#285341',14,dy);
    }
  }
  art+=pivot;
  const plain='The green base points '+start+'. '+(visible?
    'Inner row: zero at right, orange ray at '+reading.inner+'°. Outer row: zero at left, orange ray at '+reading.outer+'°.':
    'The orange ray is near the '+(end<70?'upper right':end>110?'upper left':'top')+'.');
  diagram(scene,plain,art,'-150 -150 300 165');
}

function reasoningPicture(scene,q,attempt) {
  const sectors=sectorsOf(q);
  const line=q.rule==='line'&&!q.cross;
  let start=q.start,art=pastry(start,line?180:360,87,23),trial='',edges='',labels='';
  for(const {size,label:name} of sectors) {
    const unknown=name==='?';
    if(unknown||name) art+=frosting(start,size,85,25,unknown?'honey':'pink',unknown?'al-missing-sweep':'');
    if(unknown&&attempt>0&&attempt<360) {
      trial=frosting(start,attempt,47,24,'blueberry','al-attempt-sweep')+ray(start+attempt,47,'#065373',2);
    }
    edges+=ray(start,100,'#33554d',2.8);
    if(name) labels+=label(start+size/2,62,name,unknown?'#66340e':'#402539',16);
    start+=size;
  }
  if(line) edges+=ray(start,100,'#33554d',2.8);
  const context=q.cross?'Two lines cross.':line?'Angles along one edge.':'Angles meet at one point.';
  const description=context+' In order: '+sectors.map(a=>a.label||'unmarked').join(', ')+'.';
  diagram(scene,description,art+trial+edges+labels+pivot,line?'-120 -110 240 130':'-120 -105 240 210');
}

export function renderAngle(q,update,{element,button,optionsGroup}) {
  const board=element('div','y3-board al-board');
  const scene=element('div','al-view');
  scene.setAttribute('role','img');
  board.append(scene);
  const note=(s,cls='al-note')=>{
    const el=element('div',cls,s);
    board.append(el);
    return el;
  };
  const status=()=>{
    const el=note('','al-status');
    el.setAttribute('role','status');
    return el;
  };
  const actions=(...items)=>{
    const row=element('div','y3-row');
    row.append(...items);
    board.append(row);
  };
  const answers=[];
  let ready=()=>true,verify=()=>'',prompt,tip,why;
  const refresh=()=>update(ready()&&answers.every(a=>a.choice!=null));
  function ask(question,values,correct,retry,change,css='') {
    const answer={correct,retry};
    answers.push(answer);
    const block=element('div','al-group');
    const group=optionsGroup(question,values,String,choice=>{
      answer.choice=choice;
      change?.(choice);
      refresh();
    });
    if(css) group.classList.add(css);
    block.append(element('div','al-label',question),group);
    board.append(block);
    return block;
  }
  if(q.kind==='turn') {
    const {angle,object}=q;
    const spinner=object==='spinner';
    const count=angle/90;
    let value=0;
    prompt=spinner?'Give the doughnut '+({1:'a quarter turn',2:'half a turn',3:'three quarters of a turn'})[count]+'.':
      'Turn the doughnut slice from the dotted blue line to the dashed gold line.';
    const message=status();
    const less=button('Turn back',()=>{value-=45;paint();});
    const more=button('Turn more',()=>{value+=45;paint();});
    actions(less,more);
    if(spinner) {
      ask('How many right angles is that turn?',['1','2','3','4'],String(count),
        'One right angle is a quarter turn. Count how many quarters you made.');
    } else {
      ask('Compare with one square corner.',['Smaller','Same','Bigger'],angle===90?'Same':angle<90?'Smaller':'Bigger',
        'The little square is one right angle. Compare the opening with its corner, not the length of the rays.');
    }
    if(q.practice) note('Tap Turn more twice, then Same. The corner of a book makes a right angle.');
    ready=()=>value>0;
    verify=()=>value===angle?'':(value<angle?'Not quite far enough. ':'You went too far. ')+
      (spinner?'Every two steps make a quarter turn.':'Line up the green arm with the gold tip.');
    function paint() {
      turnPicture(scene,q,value);
      less.disabled=value===0;
      more.disabled=value===(spinner?360:180);
      message.textContent=value/45+' of 8 steps. '+(spinner?'Two steps make a quarter turn.':
        'The little square marks a right angle.');
      refresh();
    }
    paint();
    tip=spinner?'Two taps make a quarter turn. Four make half a turn. Each quarter is one square corner.':
      'Tap Turn more until the green arm reaches the gold line. A square corner is one right angle.';
    why=spinner?count+(count===1?' quarter is one right angle.':' quarters make '+count+' right angles.'):
      'The opening is '+(angle<90?'smaller than':angle===90?'the same as':'bigger than')+' one right angle.';
  } else if(q.kind==='name') {
    const {angle}=q;
    let {start,longFirst}=q;
    const draw=()=>turnPicture(scene,q,angle,start,longFirst);
    draw();
    prompt='Name the pink icing angle. How many whole right angles fit inside it?';
    actions(button('Rotate picture',()=>{start=(start+60)%360;draw();}),
      button('Swap lengths',()=>{longFirst=!longFirst;draw();}));
    const label=angleName(angle),quarters=Math.floor(angle/90);
    ask('Angle name',['Acute','Right','Obtuse','Straight','Reflex','Revolution'],label,
      'Look at the whole pink sweep. The length of either arm does not change its angle.',null,'al-three');
    ask('Whole right angles that fit',[0,1,2,3,4],quarters,
      'Count complete quarter turns only. A partial corner does not count.');
    if(q.practice) note('This is a right angle. Choose Right and 1. Try spinning the picture or swapping the arm lengths.');
    tip='Under one square corner is acute. More than one but less than two is obtuse. Two make a straight angle. Beyond two but short of four is reflex. Four make a revolution.';
    const detail={Acute:'Less than one square corner fits.',Right:'One square corner fits exactly.',
      Obtuse:'One whole corner fits, with a bit left over.',Straight:'Half a turn is two right angles.',
      Reflex:'The sweep goes past halfway. It fits '+quarters+' whole square corners.',Revolution:'A complete turn fits four right angles.'};
    why=label+'. '+detail[label]+' Changing arm lengths cannot change the turn.';
  } else if(q.kind==='measure'||q.kind==='make') {
    const {start,angle}=q;
    const make=q.kind==='make';
    let value=make?90:angle,visible=make,row;
    const name=angleName(angle),reading=scaleReading(start,angle);
    scene.classList.add('al-protractor');
    const draw=()=>protractorPicture(scene,start,value,visible,row);
    draw();
    prompt=make?'Construct '+angle+'° from the green arm on the '+start+'. Name the angle.':
      'Estimate the opening from the green arm on the '+start+'. Then measure it.';
    if(!make) {
      const estimate=angle<68?'45°':angle>112?'135°':'90°';
      ask('Closest estimate before measuring',['45°','90°','135°'],estimate,
        'Compare with a square corner. Think about which of the three estimates is closest.',()=>{
          visible=true;
          if(!tool.isConnected) board.insertBefore(tool,board.querySelector('.al-note'));
          draw();
        });
    }
    const tool=element('div','al-tool');
    if(make) board.append(tool);
    const scale=ask('Which row starts at 0° on the '+start+'?',['Outer','Inner'],reading.scale,
      'Find 0° at the green end. Trace that same row of numbers to the orange arm.',choice=>{
        row=choice;
        draw();
      });
    tool.append(scale);
    if(make) {
      const down=button('Smaller',()=>{value-=10;move();});
      const up=button('Larger',()=>{value+=10;move();});
      const guide=note('Start at 90°. Each tap changes the angle by 10°.','al-status');
      actions(down,up);
      function move() {
        down.disabled=value<=10;
        up.disabled=value>=170;
        guide.textContent='Each tap changes the angle by 10°.';
        draw();
        refresh();
      }
      ready=()=>value!==90;
      verify=()=>value===angle?'':'Move the orange arm to the '+angle+'° mark. Start at zero on the '+start+' and follow that row.';
    } else {
      const other=180-angle;
      const nearby=angle<90?angle+10:angle-10;
      const labels=[angle,other,nearby].sort((a,b)=>a-b).map(n=>n+'°');
      tool.append(ask('Read the orange arm',labels,angle+'°',
        'Keep to the row with 0° at your start. The longer ticks between numbers are 10° apart.'));
    }
    const type=ask('Angle name',['Acute','Right','Obtuse'],name,
      'Less than 90° is acute. Exactly 90° is right. More than 90° but less than 180° is obtuse.');
    if(!make) tool.append(type);
    if(q.practice) note('Try 45° first. Follow the inner row from 0° at the right to 50°. That is acute.');
    tip='Find zero at the green end. The inner row starts on the right and the outer row on the left. Big ticks are 10° apart. Compare with 90° before you choose the name.';
    why=reading.scale+' starts at 0° on the '+start+'. The angle is '+angle+'°, '+(angle<90?'less':'more')+' than 90°, so it is '+name.toLowerCase()+'.';
  } else {
    const target=missingAngle(q.rule,q.given);
    const expected=rules[q.rule];
    let digits='';
    prompt='Complete the missing gold slice. Which rule uses just the labelled angles?';
    if(q.rule==='line'&&!q.cross) scene.classList.add('al-half');
    ask('Pick the reason',Object.values(rules),expected,
      'Use only the labelled angles. Do they sit side by side on a line, fit all the way around, or face each other across a crossing?',null,'al-rules');
    const desk=element('div','al-desk');
    const entry=element('span','al-answer');
    entry.setAttribute('role','status');
    const erase=button('Erase',()=>{digits=digits.slice(0,-1);paint();});
    desk.append(entry,erase);
    const keypad=element('div','al-keys');
    keypad.setAttribute('role','group');
    keypad.setAttribute('aria-label','Angle in degrees');
    for(let i=0;i<=9;i++) keypad.append(button(i,()=>{
      if(digits.length===3) return;
      digits=(digits==='0'?'':digits)+i;
      paint();
    }));
    board.append(desk,keypad);
    ready=()=>digits.length>0;
    verify=()=>Number(digits)===target?'':Number(digits)===0?'The gold angle is bigger than zero.':Number(digits)>=360?'The missing part must be less than a whole turn.':
      q.rule==='opposite'?'The two angles face each other across the crossing. Check the labelled angle.':
        'Add the known parts, then subtract from '+(q.rule==='line'?180:360)+'°. The blueberry icing shows your attempt.';
    function paint() {
      reasoningPicture(scene,q,Number(digits));
      entry.textContent='Angle: '+(digits||'?')+'°';
      erase.disabled=!digits;
      for(const key of keypad.children) key.disabled=digits.length===3;
      refresh();
    }
    paint();
    if(q.practice) note('These parts fill a straight line. Choose Line: 180°, then enter 60 because 120 + 60 = 180.');
    tip='A straight angle totals 180°. A full turn around a point totals 360°. Vertically opposite angles are equal.';
    const sum=q.given.concat(target).join('° + ')+'°';
    why=q.rule==='opposite'?'Vertically opposite angles are equal. Both are '+target+'°.':
      q.rule==='line'?sum+' = 180°, a straight line.':sum+' = 360°, a full turn about the point.';
  }
  return {board,prompt,tip,why,check:()=>{
    const missed=answers.find(a=>a.choice!==a.correct);
    const message=missed?missed.retry:verify();
    return {ok:!message,message};
  }};
}

export function mountAngleLab(host,options={}) {
  return mountJourney(host,'angle-lab',rng=>makeAngleRound(options.year,rng),renderAngle,options);
}
