// One square per cell throughout. The game never estimates area from screen pixels.
import {mountJourney} from './year3-maths.mjs';

function rectangle(w,h) { return Array(h).fill('#'.repeat(w)); }
const steps=[[0,-1],[1,0],[0,1],[-1,0]];
const sideNames=['Top','Right','Bottom','Left'];
const corners=[[0,0],[1,0],[1,1],[0,1]];
const present=(plot,x,y)=>plot[y]?.[x]==='#';

// Inspect one tile, not the whole answer. A corner touch does not make a join.
export function paverSides(plot,x,y) {
  if(!present(plot,x,y)) return [];
  return steps.map(([dx,dy])=>present(plot,x+dx,y+dy)?'join':'fence');
}

// Each shared side contributes zero to perimeter. Exposed sides run clockwise.
// A design can have several pieces; a fence puzzle must have exactly one loop.
export function measurePlot(plot) {
  const edges=[];
  let area=0;
  const open=[];
  plot.forEach((row,y)=>[...row].forEach((cell,x)=>{
    if(cell!=='#') return;
    if(!area) open.push([x,y]);
    area++;
    steps.forEach(([dx,dy],i)=>{
      if(present(plot,x+dx,y+dy)) return;
      const [ax,ay]=corners[i],[bx,by]=corners[(i+1)%4];
      edges.push([[x+ax,y+ay],[x+bx,y+by]]);
    });
  }));
  const visited=new Set();
  while(open.length) {
    const [x,y]=open.pop();
    if(!present(plot,x,y)||visited.has(x+','+y)) continue;
    visited.add(x+','+y);
    for(const [dx,dy] of steps) open.push([x+dx,y+dy]);
  }
  return {area,perimeter:edges.length,connected:area>0 && visited.size===area,edges};
}

export function fenceLoop(plot) {
  const {edges,connected}=measurePlot(plot);
  const next=new Map(edges.map(([a,b])=>[a.join(),b]));
  if(!connected||edges.length!==next.size) throw Error('Fence needs a single outline');
  const start=edges[0][0],loop=[start];
  while(loop.length<=edges.length) {
    const point=next.get(loop.at(-1).join());
    if(!point) throw Error('Fence cannot have holes or gaps');
    next.delete(loop.at(-1).join());
    loop.push(point);
  }
  if(loop.at(-1).join()!==start.join()) throw Error('Open fence');
  return loop;
}

// Signed distance allows both directions from the same starting corner.
const position=(loop,n)=>loop[n<0?loop.length-1+n:n];
export function moveFence(loop,n,direction) {
  if(Math.abs(n)>=loop.length-1) return n;
  const [x,y]=position(loop,n),[dx,dy]=steps[direction];
  for(const sign of n===0?[1,-1]:[Math.sign(n)]) {
    const [tx,ty]=position(loop,n+sign);
    if(tx===x+dx && ty===y+dy) return n+sign;
  }
  return n;
}

export function checkDesign(plot,area,perimeter) {
  const result=measurePlot(plot);
  if(result.area!==area) return {ok:false,message:'You covered '+result.area+' squares. '+(result.area<area?'Add ':'Remove ')+Math.abs(area-result.area)+'.'};
  if(!result.connected) return {ok:false,message:'Join the patches along sides. Touching just at a corner leaves a gap.'};
  if(perimeter!=null) {
    // A ring would need a second fence inside, unlike the single loop requested.
    try { fenceLoop(plot); }
    catch { return {ok:false,message:'Use one fence. Fill the hole or move a tile to leave a way out.'}; }
  }
  if(perimeter!=null && result.perimeter!==perimeter) return {ok:false,
    message:'Right area! Your fence is '+result.perimeter+' m. '+(result.perimeter>perimeter?'Move a tile in so more sides touch.':'Move a tile out so fewer sides touch.')};
  return {ok:true};
}

export function clippedMeasures(w,h) {
  // The top corners each lose half a square and replace two edges with one diagonal.
  return {area:w*h-1,estimate:Math.round(2*(w+h)-4+2*Math.SQRT2)};
}

export function makeAreaRound(year=3,rng=Math.random) {
  const one=xs=>xs[Math.floor(rng()*xs.length)];
  const swap=(a,b)=>rng()<.5?[a,b]:[b,a];
  const bend=()=>one([['#..','###'],['..#','###'],['##.','###'],['.##','###']]);
  const step=()=>one([['###','##.','#..'],['###','.##','..#'],['##..','####']]);
  const notch=()=>one([['#.#','###'],['###','#.#'],['#.##','####'],['####','##.#']]);
  const compare=(fence=false)=>({kind:'compare',fence,plots:swap(
    ['###.','###.','....'],fence?['####','#...','#...']:one([['##..','#...','#...'],['..##','..##','...#']]))});
  const trace=(plot,unit,practice=false)=>({kind:'trace',plot,unit,practice});
  const design=(area,perimeter)=>({kind:'design',area,perimeter});
  if(year===6) {
    const [w,h,cost]=one([[7,4,3],[8,5,2],[9,5,3]]);
    const [length,width,cutW,cutH]=one([[7,5,2,3],[8,5,3,2],[9,6,4,3]]);
    const [area,perimeter]=one([[24,20],[30,22],[28,22]]);
    return [
      {kind:'rows',task:'discover',w:4,h:3,practice:true},
      {kind:'rows',task:'rule',w:one([5,6,7]),h:one([3,4])},
      {kind:'cost',w,h,cost},
      {kind:'rows',task:'inverse',w:one([5,7,8]),h:one([4,6])},
      {kind:'cut',w:length,h:width,cutW,cutH},
      {kind:'layout',area,perimeter}
    ];
  }
  if(year===5) {
    const n=one([2,3]);
    return [
      trace(rectangle(3,2),'m',true),
      {kind:'cover',plot:rectangle(n,n),unit:'cm',border:true},
      trace(notch(),'m'),
      {kind:'cover',plot:bend(),unit:'m',scale:2,border:true},
      compare(true),
      design(...one([[7,14],[8,16],[7,16]]))
    ];
  }
  const steppedYard=()=>{
    // Every row starts on the left, so the board has one connected outline.
    // Reject the simplest solid rectangles; those are covered in earlier years.
    const w=3+Math.floor(rng()*3),h=4+Math.floor(rng()*3);
    const rows=Array.from({length:h},()=>2+Math.floor(rng()*(w-1)));
    rows[0]=w;
    rows[1]=2;
    return rows.map(n=>'#'.repeat(n)+'.'.repeat(w-n));
  };
  if(year===4) return [
    trace(rectangle(3,2),'stick',true),
    {kind:'cover',plot:step(),unit:'cm',border:true},
    trace(bend(),'m'),
    {kind:'estimate',w:one([3,4]),h:3},
    compare(true),
    design(...one([[6,10],[5,10],[6,12]])),
    ...['tiles','fence','finish','gate','joints'].map(task=>({kind:'yard',task,plot:steppedYard()}))
  ];
  return [
    {kind:'cover',plot:rectangle(3,2),practice:true,unit:'tile'},
    {kind:'cover',plot:rectangle(...one([[4,2],[3,3],[4,3]])),unit:'tile'},
    {kind:'rows',task:'share',w:one([2,3,4]),h:one([2,3,4])},
    {kind:'cover',plot:bend(),unit:'cm'},
    compare(),
    design(one([5,6,7,8]))
  ];
}

// All SVG coordinates come from the internal integer board generator.
// The live drawings are diagrams; input is via large labelled buttons.
function picture(host,plot,{track,travel=0,clip=false,dimensions=false,label=''}={}) {
  const w=plot[0].length,h=plot.length;
  const size=Math.min(216/w,142/h);
  const px=x=>x*size,pt=([x,y])=>px(x)+','+px(y);
  const rw=px(w),rh=px(h);
  const padding=dimensions?24:10;
  const lines=plot.map(row=>[...row].map(c=>c==='#'?'filled':'blank').join(', ')).join('; ');
  let alt=label+(dimensions?' Grid '+w+' across and '+h+' down. ':' ');
  let art='';
  plot.forEach((row,y)=>[...row].forEach((c,x)=>{
    const at='translate('+pt([x,y])+')';
    const tile='width="'+size+'" height="'+size+'" stroke="#679181" stroke-width="1"';
    if(clip && !y && (x===0||x===w-1)) {
      art+='<rect transform="'+at+'" '+tile+' stroke-dasharray="3 3" fill="#fffaeb"/>';
      const triangle=x===0?[[0,1],[1,0],[1,1]]:[[0,0],[1,1],[0,1]];
      art+='<polygon transform="'+at+'" points="'+triangle.map(pt).join(' ')+'" fill="#87cf9e" stroke="#35745c"/>';
    } else if(c==='#') {
      art+='<rect transform="'+at+'" '+tile+' fill="'+(y%2?'#a7ddac':'#c5e9c1')+'"/>';
    } else {
      art+='<rect transform="'+at+'" '+tile+' fill="#fff9e4" stroke-dasharray="3 3"/>';
    }
  }));
  if(clip) {
    const corners=[[1,0],[w-1,0],[w,1],[w,h],[0,h],[0,1]];
    alt+='Grid '+w+' by '+h+' with the top left and top right squares each cut diagonally in half.';
    art+='<polygon points="'+corners.map(pt).join(' ')+'" stroke="#97511f" stroke-width="3" fill="none"/>';
  } else {
    alt+=lines;
    const edges=measurePlot(plot).edges.map(([a,b])=>'M'+pt(a)+'L'+pt(b)).join('');
    art+='<path d="'+edges+'" stroke="#854519" stroke-width="3.5" stroke-linecap="round" fill="none"'+(track?' stroke-dasharray="5 5"':'')+'/>';
  }
  if(track) {
    const done=travel<0?track.slice(travel-1).reverse():track.slice(0,travel+1);
    const [x,y]=position(track,travel);
    alt+='. Starting corner ('+track[0].join(', ')+'). Turtle is at corner ('+x+', '+y+'). Right increases the first number; down increases the second.';
    art+='<polyline points="'+done.map(pt).join(' ')+'" stroke="#234d83" stroke-width="6" stroke-linejoin="round" fill="none"/>';
    art+=track.slice(0,-1).map(([a,b])=>'<circle cx="'+px(a)+'" cy="'+px(b)+'" r="3.5" fill="#6b401c"/>').join('');
    art+='<circle cx="'+px(track[0][0])+'" cy="'+px(track[0][1])+'" r="6" fill="#fff" stroke="#234d83" stroke-width="2.5"/>';
    art+='<g transform="translate('+pt([x,y])+')" data-turtle-position="'+x+','+y+'">'+
      '<circle r="9.5" fill="#fff8d7" stroke="#3d4d2b" stroke-width="1.7"/>'+
      '<path d="M-6 0-8 2-5 2M-3-4-5-6M3-4 5-6M-3 4-5 6M3 4 5 6" fill="none" stroke="#285340" stroke-width="1.4" stroke-linecap="round"/>'+
      '<ellipse cx="0" cy="0" rx="5.3" ry="4.6" fill="#bcd392" stroke="#285340" stroke-width="1.3"/>'+
      '<circle cx="6" cy="0" r="2.2" fill="#8dbc83" stroke="#285340" stroke-width="1"/><circle cx="6.7" cy="-.5" r=".55" fill="#24392f"/>'+
      '</g>';
  }
  if(dimensions) {
    art+='<g fill="#23483a" font-size="16" font-weight="750" text-anchor="middle"><text x="'+rw/2+'" y="-6">'+w+' m</text>'+
      '<text transform="translate(-7 '+rh/2+') rotate(-90)">'+h+' m</text></g>';
  }
  host.setAttribute('role','img');
  host.setAttribute('aria-label',alt.trim());
  host.innerHTML='<svg aria-hidden="true" viewBox="-'+padding+' -'+padding+' '+(rw+padding+9)+' '+(rh+padding+9)+'">'+art+'</svg>';
}

export function renderArea(q,change,{element,button,optionsGroup}) {
  const board=element('div','y3-board al-board');
  function add(tag,css,text) {const item=element(tag,css,text); board.append(item); return item;}
  const note=text=>add('p','y3-coach',text);
  const caption=text=>add('div','al-caption',text);
  const live=()=>{
    const text=add('div','al-status');
    text.setAttribute('role','status');
    return text;
  };
  const picks=[];
  let prompt,tip,why;
  let ready=()=>true;
  let checkMoves=()=>({ok:true});
  const refresh=()=>change(ready() && picks.every(p=>p.value!=null));
  function ask(title,answer,choices,message,stacked=false) {
    const pick={answer,message,value:null};
    picks.push(pick);
    add('span','y3-label',title);
    const group=optionsGroup(title,choices,String,value=>{pick.value=value;refresh();});
    if(stacked) group.classList.add('al-wide');
    board.append(group);
  }
  function number(title,n,suffix,message,step=1) {
    const label=value=>value+suffix;
    const start=Math.max(0,n-((n+title.length)%3)*step);
    const answers=[start,start+step,start+step*2];
    ask(title,label(n),answers.map(label),message);
  }
  function metric(title,n,unit,isArea) {
    const suffix=' '+unit+(isArea?'²':'');
    const same=n+suffix,other=n+' '+unit+(isArea?'':'²'),off=(n+(isArea?1:-1))+suffix;
    const order=[other,same,off];
    const k=(n+title.length)%3;
    ask(title,same,order.slice(k).concat(order.slice(0,k)),
      isArea?'Area counts the square units inside. Look for the small ².':'Perimeter is a length. Count only outside edges, not the joins.');
  }
  const result=(ok,message)=>({ok,message});
  const {plot,unit,w,h}=q;
  const bridge=add('div','al-yard-banner');
  const turtle=element('img','al-yard-turtle');
  turtle.src=new URL('./courtyard-turtle.svg',import.meta.url).href;
  turtle.alt='';
  bridge.append(turtle,element('span','','Turtle Courtyard'));

  if(q.kind==='cover' || q.kind==='design') {
    const design=q.kind==='design';
    const blank=design?rectangle(4,3):plot;
    const selected=blank.map(row=>Array(row.length).fill(false));
    const shape=()=>selected.map(row=>row.map(v=>v?'#':'.').join(''));
    const scale=q.scale??1;
    let inspecting=false, inspected=null;
    if(design) {
      prompt=q.perimeter?'Pave one courtyard: '+q.area+' m² inside and one fence of '+q.perimeter+' m.':
        'Pave one courtyard with '+q.area+' equal tiles.';
      caption(q.perimeter?'One square = 1 m². One edge = 1 m.':'Join your tiles along their sides.');
      tip=q.perimeter?'Tiles side by side share a join. No fence goes on the join. Try moving an end tile.':
        'Start with a row. Add the rest above or below it, touching along sides.';
      why=q.perimeter?'You kept '+q.area+' square metres inside '+q.perimeter+' metres of fence. Shared sides need no fence.':
        'Your '+q.area+' tiles touch along sides. Moving them changes the shape, but not how much ground they cover.';
    } else {
      const m=measurePlot(plot);
      const tile=unit==='tile';
      const side=scale+' '+unit;
      const area=m.area*scale*scale,edge=m.perimeter*scale;
      prompt=tile?'Pave the turtle’s mat. Tap each dot once.':
        unit==='cm'?'Cover the dotted patch on a card.':'Plant the dotted garden plots.';
      caption(tile?'Use equal square tiles, without gaps.':'Each square is '+side+' on each side.');
      tip=tile?'One row has '+plot[0].length+' tiles. Count a whole row at a time.':
        'Count squares inside and edges outside.'+(scale===2?' Each tile covers 4 m². Each edge is 2 m.':' A shared line is not part of the border.');
      why=tile?plot.length+' rows of '+plot[0].length+' tiles cover '+area+' squares.':
        m.area+' squares'+(scale===2?' of 4 m²':'')+' cover '+area+' '+unit+'².'+
          (q.border?' The '+m.perimeter+' outside edges need '+edge+' '+unit+' of border.':'');
    }
    let inspectButton;
    if(design&&q.perimeter) {
      const tools=add('div','al-inspect-tools');
      inspectButton=button('Inspect tile sides',()=>{
        inspecting=!inspecting;
        inspected=null;
        update(false);
      },'al-inspect');
      inspectButton.setAttribute('aria-pressed','false');
      tools.append(inspectButton);
    }
    const grid=add('div','al-grid');
    grid.setAttribute('role','group');
    grid.setAttribute('aria-label',design?'Design a garden':'Cover the dotted squares');
    grid.style.setProperty('--across',blank[0].length);
    const buttons=[];
    blank.forEach((row,y)=>[...row].forEach((target,x)=>{
      const cell=button('',()=>{
        if(inspecting) {
          if(selected[y][x]) inspected={x,y};
          update(false);
          return;
        }
        selected[y][x]=!selected[y][x];
        update();
      },'al-cell'+(target==='.'?' al-path':''));
      cell.setAttribute('aria-label','Row '+(y+1)+', column '+(x+1)+(design?'':target==='.'?', striped path':', dotted patch'));
      const stamp=element('span','al-stamp');
      stamp.setAttribute('aria-hidden','true');
      cell.append(stamp);
      buttons.push({cell,stamp,x,y});
      grid.append(cell);
    }));
    const status=design?live():null;
    const inspection=inspectButton?add('div','al-inspection'):null;
    if(inspection) {
      inspection.setAttribute('role','status');
      inspection.setAttribute('aria-atomic','true');
      inspection.hidden=true;
    }
    function update(advance=true) {
      const current=shape();
      if(inspectButton) inspectButton.setAttribute('aria-pressed',String(inspecting));
      grid.dataset.mode=inspecting?'inspect':'pave';
      for(const {cell,stamp,x,y} of buttons) {
        const filled=selected[y][x];
        const examined=inspecting&&inspected?.x===x&&inspected?.y===y;
        cell.dataset.paved=String(filled);
        cell.dataset.examined=String(examined);
        cell.setAttribute('aria-pressed',String(inspecting?examined:filled));
        cell.disabled=inspecting&&!filled;
        if(design) cell.setAttribute('aria-label','Row '+(y+1)+', column '+(x+1)+(inspecting&&filled?', paved tile':''));
        stamp.textContent=filled?(blank[y][x]==='.'?'×':''):design?'+':blank[y][x]==='.'?'':'•';
        if(design) {
          const sides=paverSides(current,x,y);
          steps.forEach((_,i)=>{
            cell.classList.toggle('al-side-'+i,sides[i]==='fence');
            cell.classList.toggle('al-join-'+i,examined&&sides[i]==='join');
          });
        }
      }
      if(design) {
        const placed='Tiles placed: '+measurePlot(current).area;
        if(status.textContent!==placed) status.textContent=placed;
      }
      if(inspection) {
        inspection.hidden=!inspecting;
        if(inspected) {
          const {x,y}=inspected;
          const sides=paverSides(current,x,y);
          inspection.replaceChildren(element('strong','','Tile at row '+(y+1)+', column '+(x+1)),
            ...sides.map((kind,i)=>element('span','al-inspection-'+kind,sideNames[i]+': '+(kind==='fence'?'fence':'shared join'))));
        } else inspection.replaceChildren(element('p','',current.some(row=>row.includes('#'))?
          'Pick a placed tile to see its fence sides and joins.':
          'No tiles yet. Turn off inspection and lay a tile first.'));
      }
      if(advance) refresh();
    }
    ready=()=>selected.some(row=>row.includes(true));
    update();
    if(design) {
      note('Tap to lay or lift a paving tile. Join sides, not just corners.'+(q.perimeter?' Solid lines mark outside edges.':''));
      checkMoves=()=>checkDesign(shape(),q.area,q.perimeter);
    } else {
      const m=measurePlot(plot);
      if(unit==='tile') {
        number(plot.length+' rows × '+plot[0].length+' tiles = ?',m.area,'',tip);
        if(q.practice) note('Tap all six dots. Two rows of three make six tiles, so choose 6.');
      } else {
        metric('Area covered?',m.area*scale*scale,unit,true);
        if(q.border) metric('Border length?',m.perimeter*scale,unit,false);
        if(plot.join('').includes('.')) note('Leave stripes empty. Tap a square again to undo.');
      }
      checkMoves=()=>{
        if(selected.some((row,y)=>row.some((v,x)=>v && plot[y][x]==='.'))) return result(false,'Take the tile off the striped path. Tap the × to remove it.');
        return result(!selected.some((row,y)=>row.some((v,x)=>!v && plot[y][x]==='#')),'A dot still needs a tile. Leave no gaps inside the patch.');
      };
    }
  } else if(q.kind==='trace') {
    const informal=unit==='stick';
    const loop=fenceLoop(plot);
    const distance=loop.length-1,area=measurePlot(plot).area;
    let moved=0;
    prompt='Walk the turtle around the fence. One move follows one outside edge.';
    caption((informal?'One step = one stick.':'One step = 1 m.')+' Use the direction buttons or arrow keys.');
    const frame=add('div','al-picture');
    const controls=add('div','y3-row al-controls');
    const status=live();
    function walk(i) {
      if(ready()) return;
      const next=moveFence(loop,moved,i);
      if(next===moved) {
        status.textContent='Stay on the dotted edge. Use Undo to go back.';
        return;
      }
      moved=next;
      update();
      if(ready()) undo.focus({preventScroll:true});
    }
    const directionNames=['Up','Right','Down','Left'];
    const arrows=directionNames.map((name,i)=>{
      const b=button(['↑','→','↓','←'][i],()=>walk(i));
      b.setAttribute('aria-label',name);
      return b;
    });
    const undo=button('Undo',()=>{moved-=Math.sign(moved);update();});
    controls.append(arrows[3],arrows[0],arrows[2],arrows[1],undo);
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','Walk the turtle using direction buttons or arrow keys');
    controls.addEventListener('keydown',event=>{
      const direction=event.key.startsWith('Arrow')?directionNames.indexOf(event.key.slice(5)):-1;
      if(direction<0||arrows.every(btn=>btn.disabled)||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey) return;
      event.preventDefault();
      walk(direction);
    });
    ready=()=>Math.abs(moved)===distance;
    function update(){
      picture(frame,plot,{track:loop,travel:moved});
      const [x,y]=position(loop,moved);
      status.textContent=ready()?'Loop closed! Count the outside edges.':
        q.practice?'Steps: '+Math.abs(moved)+' · Follow the dotted line.':'Corner: '+x+' across, '+y+' down. Return to the start.';
      arrows.forEach(b=>{b.disabled=ready();});
      undo.disabled=!moved;
      refresh();
    }
    update();
    tip='One arrow follows one side of one square. Count along every outside edge, including bends. Skip the lines between squares.';
    why='Perimeter is the distance around: '+distance+(informal?' sticks':' m')+'. Area is the inside: '+area+(informal?' tiles.':' m².');
    if(informal) {
      number('Sticks around the edge?',distance,'',tip);
      number('Square tiles inside?',area,'','Count the squares, not the edges.');
    } else {
      metric('Fence length?',distance,unit,false);
      metric('Grass area?',area,unit,true);
    }
    if(q.practice) note('Try → → → ↓ ↓ ← ← ← ↑ ↑. That is 10 '+(informal?'sticks':'m')+' around and 6 '+(informal?'tiles':'m²')+' inside.');
  } else if(q.kind==='yard') {
    const {area,perimeter}=measurePlot(plot);
    const blank=plot[0].length*plot.length-area;
    picture(add('div','al-picture'),plot,{label:'Green tiles and empty grid cells.'});
    caption('Every square covers 1 m². Every edge is 1 m long.');
    const tasks={
      tiles:['How many square metres are already paved?',area,' m²',
        'Count only the green tiles. Try adding the rows.',
        'The rows have '+plot.map(row=>row.replaceAll('.','').length).join(' + ')+' green tiles, or '+area+' m².'],
      fence:['How many metres of fence go around the green yard?',perimeter,' m',
        'Count the edges that meet an empty square or the outside. Skip green-to-green joins.',
        'There are '+perimeter+' exposed edges, each 1 m long.'],
      finish:['How many more square metres would fill the whole rectangle?',blank,' m²',
        'Count the empty squares, not the tiles that are already in place.',
        'There are '+blank+' empty squares in the grid. Each needs 1 m² of paving.'],
      gate:['Leave one edge open for a 1 m gate. How much fence is needed?',perimeter-1,' m',
        'Count the outside edges, then subtract the edge left open for the gate.',
        'The full outline is '+perimeter+' m. With a 1 m gate, that uses '+(perimeter-1)+' m of fence.'],
      joints:['How many joins are there between green tiles?',2*area-perimeter/2,' joins',
        'Count where green tiles touch side to side. Count each shared edge only once.',
        'There are '+(2*area-perimeter/2)+' shared edges. Touching at a corner does not count.']
    };
    let answer,units;
    [prompt,answer,units,tip,why]=tasks[q.task];
    number('Your answer',answer,units,tip);
  } else if(q.kind==='estimate') {
    const {area,estimate}=clippedMeasures(w,h);
    prompt='Two corners are clipped. Pick the closest estimates.';
    caption('One square = one tile. One straight grid edge = one stick.');
    picture(add('div','al-picture'),rectangle(w,h),{clip:true});
    number('About how many tiles inside?',area,'','Pair the two half tiles to make one whole.',2);
    number('About how many sticks around?',estimate,'','A sloping side is longer than one stick but shorter than two.',3);
    tip='Put the half tiles together. For the fence, count the straight steps and allow about three sticks for the two slopes together.';
    why='The two halves make one tile: '+area+' in all. The two slopes take about 3 sticks, plus '+(estimate-3)+' straight sticks. That is about '+estimate+'.';
  } else if(q.kind==='compare') {
    const {plots,fence}=q;
    const [a,b]=plots.map(p=>measurePlot(p)[fence?'perimeter':'area']);
    const winner=(fence?a<b:a>b)?'A':'B';
    const difference=Math.abs(a-b);
    prompt=fence?'Both gardens cover the same ground. Which needs less fence?':'Which bed covers more ground?';
    caption(fence?'One tile edge is 1 m.':'Each green square is one equal tile.');
    const pair=add('div','al-pair');
    plots.forEach((p,i)=>{
      const pane=element('div','');
      const name=i?'B':'A',img=element('div','al-picture');
      picture(img,p,{label:name});
      pane.append(element('strong','',name),img);
      pair.append(pane);
    });
    tip=fence?'Trace the outside edges. Leave out all lines where two green tiles meet.':'Only count green squares. Each one covers the same amount.';
    ask(fence?'Shorter fence?':'Larger area?',winner,['A','B'],tip);
    number(fence?'How many metres saved?':'How many extra tiles?',difference,'','Count each garden first. Take the smaller number from the larger one.');
    const units=fence?' m':' tiles';
    why='A: '+a+units+'. B: '+b+units+'. The difference is '+difference+(fence?' m. Same area, different perimeter!':difference===1?' tile.':' tiles.');
  } else if(q.kind==='rows'||q.kind==='layout') {
    const layout=q.kind==='layout',sharing=q.task==='share',inverse=q.task==='inverse';
    const target=layout?q.area:w*h;
    const max=sharing?4:8;
    let width=layout?2:w,height=1;
    if(layout) {
      prompt='Design a rectangle for '+target+' m² of grass and exactly '+q.perimeter+' m of fence.';
      tip='Try two sides that multiply to '+target+'. Now add all four sides. If that total is too big, try a less skinny rectangle.';
      why='Length × width gives '+target+' m². Going around all four sides uses '+q.perimeter+' m. Turning the design also works.';
    } else if(sharing||inverse) {
      prompt=sharing?'Lay '+target+' tiles in rows of '+w+'. Set the number of rows.':
        'The turtle has '+target+' m² of grass. Make a rectangle '+w+' m across. Set the other side.';
      tip='How many groups of '+w+' make '+target+'? Divide the total by '+w+'.';
      why=target+' ÷ '+w+' = '+h+'. '+h+' rows of '+w+' make '+target+(sharing?' tiles.':' square metres.');
    } else {
      prompt='Make a rectangle '+w+' m across and '+h+' m down. Build it row by row.';
      tip='Each row covers '+w+' m². Count equal rows by multiplying, not by adding the side lengths.';
      why=h+' rows of '+w+' squares give '+h+' × '+w+' = '+target+' m². Area = length × width.';
    }
    caption(sharing?'Add or remove whole rows.':'One square covers 1 m².');
    const diagram=add('div','al-picture al-flex');
    const controls=[];
    function adjust(label,get,set) {
      const row=add('div','y3-row al-stepper');
      const readout=element('strong','');
      readout.setAttribute('aria-live','polite');
      const dec=button('−',()=>{set(get()-1);update();});
      const inc=button('+',()=>{set(get()+1);update();});
      inc.setAttribute('aria-label','Add '+label);
      dec.setAttribute('aria-label','Remove '+label);
      row.append(dec,readout,inc);
      controls.push(()=>{
        const n=get();
        readout.textContent=label+': '+n+(sharing?'':' m');
        dec.disabled=n<=1;
        inc.disabled=n>=max;
      });
    }
    if(layout) adjust('Across',()=>width,n=>{width=n;});
    adjust(sharing?'Rows':'Down',()=>height,n=>{height=n;});
    ready=()=>layout?(width!==2 || height!==1):height!==1;
    function update(){
      picture(diagram,rectangle(width,height),{dimensions:!sharing});
      controls.forEach(draw=>draw());
      refresh();
    }
    update();
    if(q.task==='rule') {
      ask('Which rule gives the area?','Length × width',['Length + width','Length × width','Twice the perimeter'],tip,true);
      number('How much grass?',target,' m²',tip,w);
    } else if(sharing||inverse) {
      const operation=target+' ÷ '+w;
      ask(sharing?'Find the rows:':'Find the missing side:',operation,[target+' × '+w,target+' + '+w,operation],tip);
    } else if(q.practice) {
      ask('What counts all the squares?','3 × 4',['3 × 4','3 + 4','3 + 4 + 3 + 4'],tip,true);
      note('Tap + twice. Three rows of four give 4 + 4 + 4. Choose 3 × 4.');
    }
    checkMoves=()=>{
      if(layout) {
        if(width*height!==target) return result(false,width+' × '+height+' covers '+(width*height)+' m². Try another pair of factors of '+target+'.');
        return result(2*(width+height)===q.perimeter,'Right area! These sides use '+(2*(width+height))+' m of fence. Try another pair.');
      }
      if(height!==h) return result(false,sharing||inverse?'Those rows give '+(height*w)+'. Aim for '+target+'.':
        'Count down the rectangle. You need '+h+' full rows.');
      return result(true);
    };
  } else if(q.kind==='cost') {
    const area=w*h;
    prompt='Turf costs $'+q.cost+' per square metre. How much to grass this whole yard?';
    picture(add('div','al-picture'),rectangle(w,h),{dimensions:true});
    tip='Find the square metres with length × width. Multiply that area by the cost of one square metre.';
    number('Grass area?',area,' m²','Multiply the length and the width.',w);
    const total=area*q.cost;
    const alternatives=[total-area,total,total+area];
    if(w%2) alternatives.push(alternatives.shift());
    ask('Total price?','$'+total,alternatives.map(n=>'$'+n),tip);
    why=w+' × '+h+' = '+area+' m². At $'+q.cost+' each, that costs $'+total+'.';
  } else if(q.kind==='cut') {
    const {cutW,cutH}=q;
    const base=w*h,shed=cutW*cutH;
    prompt='Grass the yard, but not the shed in the corner. How much turf is needed?';
    caption('Whole yard: '+w+' m × '+h+' m. Shed: '+cutW+' m × '+cutH+' m.');
    const yard=rectangle(w,h).map((row,i)=>i<cutH?'#'.repeat(w-cutW)+'.'.repeat(cutW):row);
    picture(add('div','al-picture'),yard,{label:'Blank squares are the shed.'});
    tip='Find the area of the whole rectangle. Take away the area covered by the shed, not its fence length.';
    number('Shed area?',shed,' m²','Multiply the two shorter shed sides.',2);
    number('Grass area left?',base-shed,' m²',tip,shed);
    why=w+' × '+h+' = '+base+' m². Remove '+cutW+' × '+cutH+' = '+shed+' m² for the shed. Grass: '+(base-shed)+' m².';
  }
  refresh();
  function check(){
    const moves=checkMoves();
    if(!moves.ok) return moves;
    const wrong=picks.find(p=>p.value!==p.answer);
    return result(!wrong,wrong?.message);
  }
  return {board,prompt,tip,why,check};
}

export function mountAreaLab(host,options={}) {
  return mountJourney(host,'area-lab',rng=>makeAreaRound(options.year,rng),renderArea,options);
}
