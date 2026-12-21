// Solid Lab uses small integer models. A row of a stack plan runs left to
// right, with the back row first. Height zero means there is no cube there.
import {mountJourney} from './year3-maths.mjs';

export const cubeCount=rows=>rows.flat().reduce((total,h)=>total+h,0);
export const prism=(width,depth,layers)=>Array.from({length:depth},()=>Array(width).fill(layers));
export const topView=rows=>rows.map(row=>row.map(h=>Number(h>0)));
export const frontView=rows=>rows[0].map((_,i)=>Math.max(...rows.map(r=>r[i])));
export const layersOf=rows=>Array.from({length:Math.max(...rows.flat())},(_,z)=>rows.flat().filter(h=>h>z).length);

// Flat paper squares are located with integer coordinates. Carry a local
// [right, down, outward] basis from one face to the next. Signed axis numbers
// encode the six possible outward directions, not a list of accepted nets.
export function foldNet(cells) {
  if(cells.length!==6 || new Set(cells.map(p=>p.join())).size!==6) return null;
  const frames=[[1,2,3]],todo=[0];
  while(todo.length) {
    const i=todo.pop();
    const [x,y]=cells[i],[u,v,n]=frames[i];
    const neighbours=[[x+1,y,[-n,v,u]],[x-1,y,[n,v,-u]],[x,y+1,[u,-n,v]],[x,y-1,[u,n,-v]]];
    for(const [a,b,next] of neighbours) {
      const j=cells.findIndex(([cx,cy])=>a===cx && b===cy);
      if(j<0) continue;
      if(frames[j]) {
        if(frames[j].some((value,k)=>value!==next[k])) return null;
      } else {
        frames[j]=next;
        todo.push(j);
      }
    }
  }
  if(cells.some((_,i)=>!frames[i])) return null;
  const axes=frames.map(f=>f[2]);
  if(new Set(axes).size!==6) return null;
  return {axes,opposite:axes.map(n=>axes.indexOf(-n))};
}

export const netCoordinates=ids=>ids.map(i=>[i%4,Math.floor(i/4)]);
const cutNames={square:'Square',pyramid:'Square',triangle:'Triangle',cylinder:'Circle'};
export function cutFace(name,quarter) {
  // These are parallel cuts strictly between the base and top. A square
  // pyramid tapers linearly to one point. A cylinder is not a prism.
  return {face:cutNames[name],scale:name==='pyramid'?1-quarter/4:1,
    rightPrism:name==='square'||name==='triangle'};
}

const stackQuestions=[
  ['total','How many cubes are in the whole sculpture?','Count every cube, even those inside a stack.'],
  ['top','How many squares are visible directly from above?','Only the top cube of each non-empty stack shows.'],
  ['front','How many squares are visible directly from the front?','For each column, only the taller height shows from the front.'],
  ['middle','How many cubes are in the second layer?','Start at the bottom: any stack at least two high contributes one cube.'],
  ['highest','How many cubes are in the third layer?','Only stacks three high reach that layer.'],
  ['hidden','How many cubes are hidden when viewed from above?','Every non-empty stack shows one cube. Count the cubes below those tops.'],
  ['difference','What is the difference between the two rows’ cube counts?','Count each row separately and subtract the smaller count from the larger. Equal counts have a difference of zero.'],
  ['level','How many cubes must you add to make all six stacks three high?','Work out what each stack still needs to reach three.'],
  ['shorten','If you remove any cubes in the third layer, how many will remain?','Keep the first two layers. If there are no cubes in the third layer, nothing changes.'],
];
function samplePlan(rng) {
  const n=Math.floor(rng()*4**6);
  const heights=Array.from({length:6},(_,i)=>(n>>(2*i))&3);
  // Every model must contain cubes, and both rows are relevant.
  const back=heights.slice(0,3),front=heights.slice(3);
  if(!back.some(Boolean)) back[1]=1;
  if(!front.some(Boolean)) front[1]=2;
  return [back,front];
}
export function stackAnswer(plan,goal) {
  const total=cubeCount(plan);
  const [base=0,middle=0,highest=0]=layersOf(plan);
  const values={total,top:base,front:frontView(plan).reduce((sum,n)=>sum+n,0),
    middle,highest,hidden:total-base,difference:Math.abs(cubeCount([plan[0]])-cubeCount([plan[1]])),
    level:3*plan.flat().length-total,shorten:total-highest};
  return values[goal];
}

export function makeSolidRound(year=3,rng=Math.random) {
  const pick=values=>values[Math.floor(rng()*values.length)];
  const layers=(w,d,h,practice=false)=>({kind:'layers',w,d,h,year,practice});
  const model=(name,plan,practice=false)=>({kind:'model',name,plan,practice});
  const net=(fixed,target,practice=false)=>({kind:'net',fixed,target,practice});
  const cut=(name,practice=false)=>({kind:'cut',name,practice});
  if(year===6) {
    const [w,d,h]=pick([[3,2,4],[4,2,3],[3,3,2]]);
    const [across,deep,high,other]=pick([[4,1,3,[3,2,2]],[3,2,4,[6,2,2]],[3,1,4,[2,3,2]]]);
    return [cut('square',true),cut('pyramid'),cut('triangle'),cut('cylinder'),
      layers(w,d,h),{...layers(across,deep,high),other}];
  }
  if(year===5) {
    const end=pick(['pyramid','tent']);
    return [
      net([1,4,5,6,7],0,true),
      net(pick([[0,1,5,6,10],[2,3,5,6,9]]),2),
      {kind:'panels',name:end},
      {kind:'panels',name:end==='tent'?'pyramid':'tent'},
      net(pick([[1,4,5,6],[2,5,6,7]]),0),
      {kind:'compare',shapes:pick([[[3,2,2],[2,2,3]],[[4,1,3],[3,2,3]],[[2,3,3],[3,3,2]]])}
    ];
  }
  if(year===4) return [
    model('practice',[[1,2]],true),
    model('copy',samplePlan(rng)),
    {kind:'roof',name:pick(['tent','pyramid'])},
    layers(pick([2,3]),2,pick([2,3])),
    ...stackQuestions.map(([goal])=>({kind:'inspect',goal,plan:samplePlan(rng)})),
  ];
  const ball=pick(['cube','ball']);
  return [
    layers(2,1,2,true),
    {kind:'feature',name:ball},
    layers(...pick([[2,2,2],[3,1,3],[2,1,3]])),
    {kind:'feature',name:'cylinder'},
    {kind:'compare',shapes:pick([[[2,2,2],[3,1,2]],[[2,1,2],[2,2,2]],[[3,2,1],[3,1,3]]])},
    model('stage',pick([[[2,2,2]],[[2,2]]]))
  ];
}

// Repo-native diagrams only. Every construction has a text equivalent. The
// diagrams carry no little hit targets; use the controls immediately below.
function picture(host,viewBox,alt,art) {
  host.setAttribute('role','img');
  host.setAttribute('aria-label',alt);
  host.innerHTML='<svg aria-hidden="true" viewBox="'+viewBox+'">'+art+'</svg>';
}
const poly=(points,fill)=>'<polygon points="'+points.map(p=>p.join(',')).join(' ')+'" fill="'+fill+'" stroke="#315852" stroke-width="1.4" stroke-linejoin="round"/>';
const caption=(x,y,text)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="15" font-weight="800" fill="#183e39">'+text+'</text>';
const frame=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="#315852" stroke-width="1.4"/>';
const colours=[['#aee5bf','#67c3a1','#449988'],['#ffe3a3','#f6bf66','#dc9542'],['#c6ddff','#97baf3','#7494ce'],['#fbd5e6','#ec9abc','#c67198']];

function drawBlocks(host,rows,view='Solid',limit=3) {
  const depth=rows.length,width=rows[0].length;
  const alt='Stack heights from back to front: '+rows.map(r=>r.join(', ')).join('; ')+'.';
  let art='';
  if(view==='Front'||view==='Top') {
    const front=frontView(rows);
    const map=view==='Top'?topView(rows):
      Array.from({length:limit},(_,y)=>front.map(h=>Number(h>=limit-y)));
    map.forEach((row,y)=>row.forEach((c,x)=>{
      art+=frame(x*28,y*28,28,28,c?'#85cdbb':'#fffbe7');
    }));
    picture(host,[-4,-4,width*28+8,map.length*28+8].join(' '),view+' view: '+
      map.map(row=>row.map(v=>v?'filled':'blank').join(', ')).join('; '),art);
    return;
  }
  const split=view==='Layers';
  const rise=split?36:25;
  rows.forEach((row,r)=>row.forEach((height,x)=>{
    const left=32*x+(depth-r-1)*15,base=-(depth-r-1)*10;
    art+='<g transform="translate('+left+' '+base+')">'+poly([[0,0],[32,0],[47,-10],[15,-10]],'#fff8df')+'</g>';
    for(let z=0;z<height;z++) {
      const [top,front,right]=colours[z];
      art+='<g transform="translate('+left+' '+(base-z*rise)+')">'+
        poly([[0,0],[32,0],[32,-25],[0,-25]],front)+
        poly([[32,0],[47,-10],[47,-35],[32,-25]],right)+
        poly([[0,-25],[32,-25],[47,-35],[15,-35]],top)+'</g>';
    }
  }));
  const height=limit*rise+10*depth;
  picture(host,[-4,-height-4,width*32+depth*15+8,height+10].join(' '),view+'. '+alt,art);
}

const letters='ABCDEF';
function drawCube(host,fold,turned) {
  // Turn so that the hidden opposite of each visible face can be inspected.
  const [top,front,right]=(turned?[-3,-1,-2]:[3,2,1]).map(n=>letters[fold.axes.indexOf(n)]);
  picture(host,'0 0 107 97','Top '+top+', front '+front+', right '+right,
    poly([[7,32],[63,32],[63,89],[7,89]],'#aee5bf')+
    poly([[63,32],[99,10],[99,67],[63,89]],'#c6ddff')+
    poly([[7,32],[43,10],[99,10],[63,32]],'#ffe3a3')+
    caption(53,26,top)+caption(35,65,front)+caption(81,54,right));
}
const body=(name,house=false)=>{
  const block=poly([[12,47],[71,47],[71,78],[12,78]],'#a3daba')+
    poly([[71,47],[94,33],[94,64],[71,78]],'#63ac92')+
    poly([[12,47],[35,33],[94,33],[71,47]],'#d1efcf')+
    frame(31,58,17,20,'#ffe3a3');
  const roofs={
    tent:poly([[12,47],[71,47],[41.5,21]],'#fbd1ad')+
      poly([[41.5,21],[64.5,7],[94,33],[71,47]],'#e49072'),
    pyramid:poly([[12,47],[71,47],[53,6]],'#ffd59b')+
      poly([[71,47],[94,33],[53,6]],'#e49b57'),
    box:poly([[12,47],[71,47],[71,22],[12,22]],'#c6ddff')+
      poly([[71,47],[94,33],[94,8],[71,22]],'#97baf3')+
      poly([[12,22],[35,8],[94,8],[71,22]],'#d7e7ff')
  };
  return house?block+(roofs[name]??''):'<g transform="translate(0 13)">'+roofs[name]+'</g>';
};

function drawPanels(host,name,filled) {
  let art='';
  if(name==='tent') {
    for(let x=13;x<112;x+=33) art+=frame(x,33,33,46,'#bde5cb');
    art+=filled?poly([[46,33],[79,33],[62.5,4.42]],'#ffcf87')+poly([[46,79],[79,79],[62.5,107.58]],'#ffcf87'):
      caption(62,24,'?')+caption(62,99,'?');
  } else {
    art=frame(46,39,34,34,'#bde5cb');
    art+=filled?poly([[46,39],[80,39],[63,6]],'#ffcf87')+poly([[46,73],[80,73],[63,106]],'#ffcf87')+
      poly([[46,39],[46,73],[13,56]],'#ffcf87')+poly([[80,39],[80,73],[113,56]],'#ffcf87'):
      caption(63,29,'?')+caption(63,96,'?')+caption(29,61,'?')+caption(97,61,'?');
  }
  const start=name==='tent'?'Three rectangles in a strip':'One square in the centre';
  picture(host,'0 0 126 112',start+(filled?(name==='tent'?', two triangular ends.':', four attached triangles.'):
    name==='tent'?', top and bottom faces missing.':', four faces missing.'),art);
}

function drawCut(host,name,quarter) {
  const {scale,face}=cutFace(name,quarter);
  const s=quarter/4;
  const blue='#8dc8d8',gold='#ffcd73';
  let art='',section='';
  if(name==='cylinder'){
    const bottom='<path d="M13 91v-70h78v70A39 13 0 0 1 13 91" fill="'+blue+'" stroke="#315852" stroke-width="1.4"/>';
    const ring=y=>'<ellipse cx="52" cy="'+y+'" rx="39" ry="13" fill="'+gold+'" stroke="#884a1d" stroke-width="2"/>';
    art=bottom+'<ellipse cx="52" cy="21" rx="39" ry="13" fill="#cde4ef" stroke="#315852"/>'+ring(91-70*s);
    section='<circle cx="181" cy="54" r="36" fill="'+gold+'" stroke="#315852" stroke-width="1.5"/>';
  } else {
    const base=name==='triangle'?[[11,99],[77,99],[91,73]]:[[9,99],[73,99],[95,79],[31,79]];
    const apex=[52,8];
    const top=base.map(([x,y])=>name==='pyramid'?apex:[x,y-68]);
    const cut=base.map(([x,y],i)=>[x+(top[i][0]-x)*s,y+(top[i][1]-y)*s]);
    const side=(i,j,end,fill)=>poly([base[i],base[j],end[j],end[i]],fill);
    art=side(0,1,top,'#d3e8f0')+side(1,2,top,'#b8d7e2')+(name==='pyramid'?'':poly(top,'#daedf2'))+
      side(0,1,cut,blue)+side(1,2,cut,'#68aabc')+poly(cut,gold);
    section=name==='triangle'?poly([[142,86],[220,86],[181,18]],gold):frame(181-36*scale,54-36*scale,72*scale,72*scale,gold);
  }
  const names={square:'Square prism',pyramid:'Square pyramid',triangle:'Triangular prism',cylinder:'Cylinder'};
  picture(host,'0 0 232 133',names[name]+'. Cut at '+quarter+' of 4 equal height steps. '+face+' cross-section at '+scale*100+'% of the base width.',
    art+'<path d="M108 55h22l-6-6m6 6-6 6" stroke="#345d56" stroke-width="2" fill="none"/>'+section+
    caption(52,125,'Cut here')+caption(181,125,'Cut face'));
}
export function renderSolid(q,change,{element,button,optionsGroup}) {
  const board=element('div','y3-board sl-board');
  function add(tag,cls,text){const node=element(tag,cls,text);board.append(node);return node;}
  const note=text=>add('p','y3-coach',text);
  const label=text=>add('div','sl-caption',text);
  const scene=()=>add('div','sl-view');
  const status=()=>{
    const s=add('div','sl-status');
    s.setAttribute('role','status');
    return s;
  };
  function pair(a,b) {
    const row=add('div','sl-pair');
    return [a,b].map(name=>{
      const box=element('div',''),img=element('div','sl-view');
      box.append(element('strong','',name),img);
      row.append(box);
      return img;
    });
  }
  const result=(ok,message)=>({ok,message});
  let prompt,tip,why;
  let active=()=>true;
  let checkWork=()=>result(true);
  const answers=[];
  const refresh=()=>change(active() && answers.every(p=>p.value!=null));
  function ask(title,values,correct,tell,wide=false) {
    const choice={value:null,correct,tell};
    answers.push(choice);
    add('div','y3-label',title);
    const group=optionsGroup(title,values,String,value=>{choice.value=value;refresh();});
    if(wide) group.classList.add('sl-wide');
    board.append(group);
    return group;
  }
  function number(question,n,hint,unit='') {
    const start=Math.max(n===0?0:1,n-((n+question.length)%3));
    const value=k=>k+unit;
    ask(question,[start,start+1,start+2].map(value),value(n),hint);
  }
  function toggle(target,draw) {
    let open=false;
    const btn=button('Separate layers',()=>{
      open=!open;
      btn.textContent=open?'Stack layers':'Separate layers';
      btn.setAttribute('aria-pressed',String(open));
      draw(open?'Layers':'Solid');
    });
    btn.setAttribute('aria-pressed','false');
    target.append(btn);
    return ()=>open?'Layers':'Solid';
  }

  if(q.kind==='layers') {
    const {w,d,h,year,other}=q;
    const per=w*d,total=per*h;
    const unit=other?'m³':'cm³';
    const junior=year===3,extended=year===6;
    prompt=other?'Make a second solid with the same volume as A. Change B’s height.':
      extended?'Build a solid of '+total+' cm³. How many layers will fit?':
      'Build '+h+' full layers of cubes. How many cubes in all?';
    label((other?'B: ':'')+w+' across, '+d+' deep. Each cube is 1 '+unit+'.');
    let work;
    if(other) {
      const [example,edit]=pair('A','B');
      drawBlocks(example,prism(...other),'Solid',other[2]);
      work=edit;
      note('A has '+other[0]+' cubes across, '+other[1]+' deep and '+other[2]+' layers.');
    } else work=scene();
    let count=1;
    const adjust=add('div','y3-row sl-stepper');
    const fewer=button('−',()=>{count--;draw();});
    const more=button('+',()=>{count++;draw();});
    const value=element('strong','');
    value.setAttribute('aria-live','polite');
    more.setAttribute('aria-label','Add layer');
    fewer.setAttribute('aria-label','Remove layer');
    adjust.append(fewer,value,more);
    const display=toggle(add('div','y3-row'),view=>paint(view));
    function paint(view){drawBlocks(work,prism(w,d,count),view,4);}
    active=()=>count!==1;
    function draw() {
      fewer.disabled=count===1;
      more.disabled=count===4;
      value.textContent='Layers: '+count;
      paint(display());
      refresh();
    }
    draw();
    if(extended) {
      number('Cubes in one layer?',per,'Count the rows and cubes per row in one layer.');
      const answer=total+' '+unit;
      ask('Volume of the whole solid?', [total+' '+(other?'m²':'cm²'),answer,per+' '+unit],answer,
        'Volume counts all the cubes, not just the top layer. Use cubic units with the little ³.');
      tip='Count the cubes across and down one layer. Multiply that count by the number of layers. Include the hidden cubes.';
      why=per+' cubes in one layer × '+h+' layers = '+total+' '+unit+'.'+(other?' The shapes are different but take up equal space.':'');
    } else {
      number('Cubes in all?',total,'Count each whole layer, including cubes hidden behind others.');
      if(junior && !q.practice) {
        const cube=w===d && d===h;
        ask('Are all six faces squares?',['Yes','No'],cube?'Yes':'No','A cube has equal lengths across, deep and high.');
      }
      tip='Use Separate layers. Count a whole layer, then add the same number for each new layer.';
      why=Array(h).fill(per).join(' + ')+' = '+total+' cubes. The solid takes up '+total+' cubic centimetres.'+
        (junior&&!q.practice?(w===d&&d===h?' All its faces are squares.':' Its three dimensions are not all equal.'):'');
    }
    if(q.practice) note('Tap + once. Two cubes on the bottom and two on top make four. A cubic centimetre (cm³) is the space one tiny cube takes up.');
    checkWork=()=>result(count===h,extended?'That gives '+(per*count)+' '+unit+'. Adjust the number of layers.':'Change the height to '+h+' layers.');
  } else if(q.kind==='feature') {
    const items=[
      ['Cube',frame(21,22,48,48,'#b9d7ff')+poly([[21,22],[69,22],[86,7],[38,7]],'#dfecff')+poly([[69,22],[86,7],[86,55],[69,70]],'#7ba8df')],
      ['Ball','<circle cx="53" cy="38" r="31" fill="#ffbb8b" stroke="#92442a" stroke-width="2"/><ellipse cx="42" cy="23" rx="10" ry="7" fill="#ffe6c9"/>'],
      ['Cylinder','<path d="M23 57V18H83V57A30 11 0 0 1 23 57" fill="#88caac" stroke="#245845" stroke-width="2"/><ellipse cx="53" cy="18" rx="30" ry="11" fill="#bce4c0" stroke="#245845" stroke-width="2"/>']
    ];
    const descriptions={
      cube:['Pick a parcel that stacks and has six square faces.','Flat square faces','Its matching flat faces sit neatly on each other.'],
      ball:['Pick a toy that can roll smoothly in every direction.','Curved all over','A ball has no edges or flat ends to stop it rolling.'],
      cylinder:['Pick a can that stands on end but rolls on its side.','Two flat ends and a curve','The circular ends can stand flat. The curved side can roll.']
    };
    [prompt,tip,why]=descriptions[q.name];
    const name=items.find(([word])=>word.toLowerCase()===q.name)[0];
    const group=ask('Pick a solid',items.map(([word])=>word),name,'Compare the flat and curved surfaces.');
    items.forEach(([word,art],i)=>{
      const icon=element('span','sl-icon');
      picture(icon,'0 0 106 76',word,art);
      icon.setAttribute('aria-hidden','true');
      group.children[i].prepend(icon);
    });
    ask('Which feature makes it work?',Object.values(descriptions).map(v=>v[1]),tip,'Your choice of solid works. What shape are its surfaces?',true);
    tip='Think about how each shape would sit on a table. Look at the ends and the sides.';
  } else if(q.kind==='model') {
    const {name,plan}=q;
    const goals={
      copy:'Build a sculpture to match the model.',
      practice:'Make two steps. Build one cube on the left and two on the right.',
      stairs:'Copy the stairs. The front and back rows match.',
      chair:'Build a chair. The back is three high. The seat in front is one high.',
      bench:'Make an L-shaped bench. Build each part two cubes high.',
      stage:'Make a flat stage. Every stack should be two cubes high.'
    };
    prompt=goals[name];
    const [target,live]=pair('Model','Yours');
    const cells=plan.map(row=>row.map(()=>0));
    const history=[],buttons=[];
    let view='Solid';
    function paint(){
      drawBlocks(target,plan,view);
      drawBlocks(live,cells,view);
    }
    if(plan.length>1) {
      const tabs=optionsGroup('Look from',['Solid','Front','Top'],String,name=>{view=name;paint();});
      tabs.firstElementChild.setAttribute('aria-pressed','true');
      board.append(tabs);
    }
    label('Tap a stack to add a cube. After 3 it returns to 0.');
    cells.forEach((row,r)=>{
      const line=add('div','y3-row sl-stack');
      if(cells.length>1) line.append(element('strong','',r?'Front':'Back'));
      row.forEach((_,c)=>{
        const btn=button('',()=>{
          history.push([r,c,cells[r][c]]);
          cells[r][c]=(cells[r][c]+1)%4;
          draw();
        });
        buttons.push({r,c,btn});
        line.append(btn);
      });
    });
    const undo=button('Undo',()=>{
      const [r,c,h]=history.pop();
      cells[r][c]=h;
      draw();
    });
    add('div','y3-row').append(undo);
    active=()=>cubeCount(cells)>0;
    function draw(){
      paint();
      undo.disabled=!history.length;
      for(const {r,c,btn} of buttons) {
        btn.textContent=String(cells[r][c]);
        btn.setAttribute('aria-label',(cells.length===1?'Stack':r?'Front stack':'Back stack')+' '+(c+1)+', height '+cells[r][c]);
      }
      refresh();
    }
    draw();
    const total=cubeCount(plan),tops=cubeCount(topView(plan));
    tip='The number on each button is that stack’s height. Count from the bottom up, including hidden cubes.';
    if(name==='stage') {
      ask('Why can a tray rest flat here?',['Equal heights','Pointed ends'],'Equal heights','Look at the top of the stage.');
    } else if(name==='bench') {
      number('Squares visible from above?',tops,'Look down from the top. Only the top of each stack shows.');
    } else {
      number('Cubes in the whole model?',total,tip);
    }
    why='The '+total+' cubes form '+tops+' stacks.'+(name==='bench'?' Only one square per stack shows from above.':
      name==='stage'?' Matching heights give the tray a flat support.':' Small blocks can model a more complicated shape.');
    if(q.practice) note('Tap the left stack once, then the right twice. Choose 3.');
    checkWork=()=>{
      for(const [r,row] of cells.entries()) {
        const c=row.findIndex((height,col)=>height!==plan[r][col]);
        if(c!==-1) return result(false,'Check '+(cells.length>1?(r?'front':'back')+' row, ':'')+'stack '+(c+1)+'. It is '+(row[c]>plan[r][c]?'too tall.':'too short.'));
      }
      return result(true);
    };

  } else if(q.kind==='inspect') {
    const {goal,plan}=q;
    const [,question,clue]=stackQuestions.find(([id])=>id===goal);
    prompt=question;
    tip=clue;
    const target=scene();
    const view=optionsGroup('Look from',['Solid','Front','Top','Layers'],String,name=>drawBlocks(target,plan,name));
    view.firstElementChild.setAttribute('aria-pressed','true');
    board.append(view);
    drawBlocks(target,plan);
    const n=stackAnswer(plan,goal);
    const [back,front]=plan;
    const [base=0,middle=0,top=0]=layersOf(plan);
    const values={
      total:base+' + '+middle+' + '+top+' cubes across the three layers',
      top:n+' stacks have a top you can see',
      front:'From the front, the column heights are '+frontView(plan).join(', '),
      middle:n+' stacks reach the second layer',
      highest:n+' stacks reach the third layer',
      hidden:cubeCount(plan)+' cubes minus '+base+' visible tops',
      difference:'The two rows contain '+cubeCount([back])+' and '+cubeCount([front])+' cubes',
      level:'All six stacks three high would make 18 cubes. '+cubeCount(plan)+' are already there',
      shorten:'The two lower layers have '+base+' and '+middle+' cubes',
    };
    number('How many?',n,clue);
    why=values[goal]+'. Answer: '+n+'.';
  } else if(q.kind==='compare') {
    const plans=q.shapes.map(dims=>prism(...dims));
    const amounts=plans.map(cubeCount);
    const same=amounts[0]===amounts[1];
    prompt='Which model takes up more space? Look inside its layers.';
    label('Each small cube takes up 1 cm³.');
    const views=pair('A','B');
    const show=name=>plans.forEach((model,i)=>drawBlocks(views[i],model,name));
    show('Solid');
    const toggleRow=add('div','y3-row');
    toggle(toggleRow,show);
    tip='Look at a complete layer in each model. Count every layer, even the cubes you cannot see on the outside.';
    ask('Greater volume?', ['A','B','Same'],same?'Same':amounts[0]>amounts[1]?'A':'B',tip);
    number('Volume of A?',amounts[0],tip,' cm³');
    why=plans.map((p,i)=>['A','B'][i]+': '+layersOf(p).join(' + ')+' = '+amounts[i]+' cm³.').join(' ')+(same?' A different arrangement can use the same number of cubes.':'');
  } else if(q.kind==='roof') {
    const prismRoof=q.name==='tent';
    prompt='Build a toy house like the model. Choose the solid for its roof.';
    const [goal,current]=pair('Model','Yours');
    picture(goal,'0 0 106 84',prismRoof?'Box with a long roof ridge.':'Box with a single peak.',body(q.name,true));
    const choices=['Triangular prism','Square pyramid','Box'];
    const question=ask('Roof piece',choices,choices[prismRoof?0:1],'Look at the top. Does the roof end in one point, a ridge or a flat top?',true);
    function roof(index) {
      const name=['tent','pyramid','box'][index];
      picture(current,'0 0 106 84',index==null?'A box without a roof.':'A box with a '+choices[index]+' roof.',body(name,true));
    }
    roof();
    [...question.children].forEach((b,i)=>b.addEventListener('click',()=>roof(i)));
    ask('What is at the top?', ['Ridge','Point','Flat face'],prismRoof?'Ridge':'Point','Check the very top of the roof.');
    tip='A pyramid has one peak. Two matching triangular ends on a prism give a long ridge.';
    why=prismRoof?'Two triangular ends joined by a ridge make a useful roof on a box.':'Four sloping faces meet at a single point above the square base.';
  } else if(q.kind==='net') {
    const target=letters[q.target],needed=6-q.fixed.length;
    prompt='Add '+(needed===1?'one square':'two squares')+' to finish a cube net. Fold it, then find the face opposite '+target+'.';
    label('Tap + to add a face. Tap that letter to remove it.');
    const net=add('div','sl-net');
    const controls=add('div','y3-row');
    const explanation=status();
    const model=scene();
    model.hidden=true;
    let extra=[],fold=null,turned=false;
    const foldBtn=button('Fold',()=>{
      fold=foldNet(netCoordinates([...q.fixed,...extra]));
      if(!fold) {
        explanation.textContent='Not yet. Keep all six faces joined by edges, with no overlap when folded.';
        return;
      }
      turned=false;
      reveal();
    });
    const turn=button('Turn over',()=>{turned=!turned;reveal();});
    controls.append(foldBtn,turn);
    const choices=[...letters].filter(c=>c!==target);
    const question=ask('Opposite '+target+'?',choices,()=>letters[fold.opposite[q.target]],'Those faces share an edge. Turn the cube and look for the face directly across.');
    active=()=>fold!=null;
    const option=answers[0];
    function reveal(){
      model.hidden=false;
      drawCube(model,fold,turned);
      turn.disabled=false;
      explanation.textContent='The net folds! Turn the cube to see the other three faces.';
      refresh();
    }
    const cells=Array.from({length:12},(_,id)=>{
      const fixed=q.fixed.indexOf(id);
      const cell=fixed<0?button('',()=>{
        if(extra.includes(id)) extra=extra.filter(n=>n!==id);
        else if(extra.length===needed) extra[needed-1]=id;
        else extra.push(id);
        update();
      }):element('span','',letters[fixed]);
      if(fixed>=0) cell.setAttribute('aria-label','Row '+(Math.floor(id/4)+1)+', column '+(id%4+1)+', face '+letters[fixed]);
      net.append(cell);
      return cell;
    });
    function update() {
      fold=null;
      model.hidden=true;
      turn.disabled=true;
      foldBtn.disabled=extra.length!==needed;
      option.value=null;
      for(const btn of question.children) btn.setAttribute('aria-pressed','false');
      explanation.textContent=foldBtn.disabled?'Faces still to place: '+(needed-extra.length):'Tap Fold to check the shape.';
      cells.forEach((cell,id)=>{
        if(q.fixed.includes(id)) return;
        const n=extra.indexOf(id);
        cell.textContent=n<0?'+':letters[q.fixed.length+n];
        cell.setAttribute('aria-pressed',String(n>=0));
        cell.setAttribute('aria-label','Row '+(Math.floor(id/4)+1)+', column '+(id%4+1)+(n<0?', add face':', remove '+cell.textContent));
      });
      refresh();
    }
    update();
    if(q.practice) note('Try F just under C. Tap Fold, then Turn over. The face opposite A is F.');
    tip='Imagine the squares as hinged lids. Opposite faces never share an edge. If two faces land on the same side, move one.';
    why='Six square faces close into one cube. Opposite faces sit across the cube from each other, never meeting at an edge.';
  } else if(q.kind==='panels') {
    const tent=q.name==='tent';
    prompt=tent?'Three rectangles form the sides of a tent. Close both ends.':'A square base needs four sloping sides that meet at one point.';
    const [flat,solid]=pair('Net','Folded');
    const expected=tent?'2 triangles':'4 triangles';
    drawPanels(flat,q.name,false);
    picture(solid,'0 0 106 76','Waiting for the missing faces.',caption(53,46,'?'));
    const fills=ask('Add the missing panels',['2 triangles','4 triangles','2 squares'],expected,'Match each empty place with the correct shape.');
    const statusLine=status();
    [...fills.children].forEach(btn=>btn.addEventListener('click',()=>{
      const fits=answers[0].value===expected;
      drawPanels(flat,q.name,fits);
      picture(solid,'0 0 106 76',fits?(tent?'Two triangular ends with three long flat faces.':'Four triangles joining above a square.'):'The net is still open.',
        fits?body(q.name):caption(53,46,'?'));
      statusLine.textContent=fits?'All faces joined. What have you built?':'That set will not close this net.';
    }));
    ask('Which solid forms?',['Cube','Triangular prism','Square pyramid'],tent?'Triangular prism':'Square pyramid',
      'Your panels fit. Look for matching ends or a single point.',true);
    tip='A prism has matching ends. A pyramid has one base and triangular sides that meet at a point.';
    why=tent?'Two matching triangle ends and three rectangles fold into a triangular prism.':'Four triangles meet above one square to make a square pyramid.';
  } else if(q.kind==='cut') {
    const {name}=q;
    const lower=cutFace(name,1),upper=cutFace(name,3);
    const isTapered=upper.scale<lower.scale;
    const subject={square:'square prism',triangle:'triangular prism',pyramid:'square pyramid',cylinder:'cylinder'}[name];
    prompt='Cut a '+subject+' parallel to its base. Compare Low and High.';
    const display=scene();
    const seen=new Set();
    const levels=['Low','Middle','High'];
    const tell=status();
    const switches=optionsGroup('Cut height',levels,String,nameAt=>{
      const i=levels.indexOf(nameAt);
      seen.add(i);
      drawCut(display,name,i+1);
      tell.textContent=active()?'Both cuts checked. Compare their faces.':seen.has(0)?'Look at High too.':'Look at Low too.';
      refresh();
    });
    board.append(switches);
    active=()=>seen.has(0)&&seen.has(2);
    switches.children[1].click();
    ask('Shape of the cut face?', ['Square','Triangle','Circle'],lower.face,'Look at the flat gold shape on the right.');
    ask('Compared with Low, High is…',['Smaller','Same size','Larger'],isTapered?'Smaller':'Same size',
      'Compare the gold shape at the two heights. Is it wider, narrower or unchanged?');
    if(!q.practice) ask('Is this a right prism?',['Yes','No'],lower.rightPrism?'Yes':'No',
      'Look for matching polygon ends with straight sides and upright joins. A circle is not a polygon.');
    if(q.practice) note('Tap Low, then High. Both slices are squares of the same size. The solid does not narrow.');
    tip='The cuts are flat and parallel to the base. A right prism has matching polygon ends. A pyramid narrows to one point.';
    why=isTapered?'The slices are both squares, but higher cuts are smaller as the pyramid narrows.':
      name==='cylinder'?'These circles stay the same size, but a cylinder has a curved side and no polygon ends. It is not a prism.':
      'All these parallel cuts have the same shape and size as the polygon ends of this right prism.';
  }
  function check(){
    const built=checkWork();
    if(!built.ok) return built;
    const missed=answers.find(a=>a.value!==(typeof a.correct==='function'?a.correct():a.correct));
    return result(!missed,missed?.tell);
  }
  refresh();
  return {board,prompt,tip,why,check};
}

export function mountSolidLab(host,options={}) {
  return mountJourney(host,'solid-lab',rng=>makeSolidRound(options.year,rng),renderSolid,options);
}
