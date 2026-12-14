import {mountJourney} from './year3-maths.mjs';

// Board indices run from the top left in reading order. Only the coordinate
// plane uses a bottom-left origin; those buttons sit ON lines, not inside cells.
const ordered = values => [...values].sort((a,b)=>a-b);
const same = (a,b) => ordered(a).join(',') === ordered(b).join(',');
const range = n => Array.from({length:n},(_,i)=>i);
const row = (i,w=4) => Math.floor(i/w);
const location = (i,w) => 'row ' + (row(i,w)+1) + ', column ' + (i%w+1);
const point = i => '(' + (i%4) + ', ' + (3-row(i)) + ')';
const swap = (items,rng) => rng()<0.5 ? items : [...items].reverse();

function direction(from,to) {
  const dx = to%4-from%4, dy = row(to)-row(from);
  const dist = Math.abs(dx||dy);
  const way = dx ? (dx<0?'left':'right') : (dy<0?'up':'down');
  return {way,text:dist + (dist===1 ? ' step ' : ' steps ') + way};
}

function playground(cells, names, rng, practice=false) {
  const positions = !practice && rng()>=0.5 ? cells.map(i=>i+3-2*(i%4)) : cells;
  const clues = positions.slice(1).map((to,i) =>
    names[i+1] + ': ' + direction(positions[i],to).text + ' from ' + names[i] + '.');
  const last = positions.length-1;
  const back = positions[last]%4===positions[0]%4 ? 0 : last-1;
  const answer = direction(positions[last],positions[back]).way;
  return {
    kind:'landmarks',practice,positions,names,clues,
    prompt:'Make a playground map.',
    instructions:'Look down from above. Tap an empty square for each place in order.',
    guide:'Find the gate. Move one square right for the tree, then one down for the pond.',
    ask:'From ' + names[last] + ', which way to ' + names[back] + '?',
    answer, choices:['left','right','up','down'],
    tip:'Start on the named place. Do not count its own square. Up means towards the top of the map.',
    why:'From ' + names[last] + ', go ' + direction(positions[last],positions[back]).text + ' to reach ' + names[back] + '.'
  };
}

// Rotate about the board centre, or reflect through the middle of the board.
export function moveDesign(cells, action) {
  if (!Array.isArray(cells) || !cells.length || cells.some(i=>!Number.isInteger(i)||i<0||i>=16)) return null;
  const moved = [];
  for (const i of cells) {
    const x=i%4, y=row(i);
    switch (action) {
      case 'Flip left/right': moved.push(4*y + 3-x); break;
      case 'Flip up/down': moved.push(4*(3-y) + x); break;
      case 'Quarter turn': moved.push(4*x + 3-y); break;
      case 'Half turn': moved.push(15-i); break;
      case 'Slide right': if (x===3) return null; moved.push(i+1); break;
      case 'Slide down': if (y===3) return null; moved.push(i+4); break;
      default: return null;
    }
  }
  return ordered(moved);
}

const flips = ['Flip left/right','Flip up/down'];
const turns = ['Quarter turn','Half turn'];
function symmetry(seeds, mode, rng, practice=false) {
  const fixed = !practice && rng()>=0.5 ? moveDesign(seeds,'Half turn') : seeds;
  const target = new Set(fixed);
  // A quarter turn may need three further copies before closing the orbit.
  let next = fixed;
  do {
    next = moveDesign(next, mode);
    next.forEach(i=>target.add(i));
  } while (!same(next,fixed));
  const mirror = flips.includes(mode);
  const axis = mode===flips[0] ? 'vertical' : mode===flips[1] ? 'horizontal' : 'centre';
  const count = target.size-fixed.length;
  return {
    kind:'symmetry',practice,fixed,axis,goal:ordered(target),count,
    prompt:mirror?'Complete the mirror design.':'Make a ' + mode.toLowerCase() + ' design.',
    instructions:'Add ' + count + ' tiles. ' + (mirror?'Match across the dashed line.':'Turn around the centre dot.') +
      ' Tap again to erase.',
    guide:'The top left tile needs a partner on the top right. Give each tile a partner.',
    ask:mirror?'Try a fold that matches.':'Try the smallest matching turn.',
    answer:mode,choices:mirror?flips:turns,
    tip:mirror?'Stay the same distance from the line on the other side.':'A quarter turn moves a corner to the next one. A half turn moves it to the opposite one.',
    why:mirror?'Every tile has a partner the same distance across the ' + axis + ' line.':
      'A ' + mode.toLowerCase() + ' puts each tile on another tile. The whole picture fits again.'
  };
}

function plane(from, to, build, rng, practice=false) {
  const dx = to%4-from%4, dy = row(from)-row(to);
  const route = (x,y) => Math.abs(x) + (x>0?' right':' left') + ', ' + Math.abs(y) + (y>0?' up':' down');
  const answer = build ? route(dx,dy) : point(to);
  const other = build ? route(-dx,dy) : '(' + (3-row(to)) + ', ' + to%4 + ')';
  return {
    kind:'plane',practice,from,to,build,
    prompt:build?'Build the grid and plot the flag.':'Follow the route from the start.',
    instructions:build?'Label both scales. Then tap the crossing at ' + point(to) + '.':'Move ' + route(dx,dy) + '. Tap the finishing point.',
    guide:'Put both zeros at the bottom left. Count right along the bottom, then up the side. The flag goes on a dot.',
    ask:build?'Which way from the start?':'Which pair names your point?',
    answer,choices:swap([answer,other],rng),
    tip:'The first number counts across from zero. The second counts up. Label the lines, not the spaces.',
    why:'From ' + point(from) + ', go ' + route(dx,dy) + ' to ' + point(to) + '.'
  };
}

const moves = ['Slide right','Slide down','Flip left/right','Quarter turn'];
function motion(mode, rng) {
  // This asymmetric L cannot be reflected by simply turning it.
  const start = rng()<0.5 ? [0,4,8,9] : [0,1,2,4];
  const facts = {
    'Slide right':['What changed in the slide?','Position','Size','A translation moves every square the same distance in the same direction.'],
    'Flip left/right':['Which line mirrors the two copies?','Vertical','Horizontal','A reflection keeps each square the same distance from the mirror line.'],
    'Quarter turn':['What stayed the same?','Area','Facing direction','A rotation turns the shape about the centre. It still covers four squares.']
  };
  const [ask,answer,other,why] = facts[mode];
  return {
    kind:'motion',start,goal:moveDesign(start,mode),ask,answer,choices:swap([answer,other],rng),why,
    prompt:'Move the shape into the outline.',
    instructions:'Try one move from the start. The turn goes clockwise about the centre. A new move replaces the old one.',
    tip:'A slide keeps the same facing. A flip makes a mirror image. A quarter turn spins 90° to the right.'
  };
}

// A floor stamp is a list of small square coordinates in reading order.
// The pin is always on the first actual square, never on empty space.
const hook = [[0,0],[1,0],[2,0],[0,1]];
const corner = [[0,0],[1,0],[0,1]];
const tee = [[0,0],[1,0],[2,0],[1,1]];
export function turnStamp(shape, action) {
  if (!['Turn left','Turn right','Flip'].includes(action)) return null;
  const points = shape.map(([x,y])=>action==='Flip' ? [-x,y] : action==='Turn right' ? [-y,x] : [y,-x]);
  const left = Math.min(...points.map(([x])=>x)), top = Math.min(...points.map(([,y])=>y));
  return points.map(([x,y])=>[x-left,y-top]).sort(([a,b],[x,y])=>b-y||a-x);
}

export function placeStamp(q, pieces, shape, pin) {
  if (!Number.isInteger(pin) || pin<0 || pin>=q.width*q.height) return {error:'Choose a square inside the floor.'};
  const dx = pin%q.width - shape[0][0], dy = row(pin,q.width);
  const cells = [];
  for (const [x,y] of shape) {
    if (x+dx<0 || x+dx>=q.width || y+dy>=q.height) return {error:'Part hangs over the edge. Turn it or move the dot.'};
    const i = (y+dy)*q.width+x+dx;
    if (pieces.some(p=>p.includes(i))) return {error:'Tiles cannot overlap. Try another square for the dot.'};
    cells.push(i);
  }
  return {cells};
}

function floor(width,height,shape,printed,needsFlip,rng,practice=false) {
  const reverse = !practice && rng()>=0.5;
  const fixed = printed.map(p=>reverse?ordered(p.map(i=>width*height-1-i)):p);
  return {
    kind:'floor',practice,width,height,shape,fixed,needsFlip,
    prompt:needsFlip?'Tile the floor with at least one flipped copy.':'Tile the floor without gaps.',
    instructions:'Turn or flip the tile. Tap the floor where its dot should land. Every square needs exactly one layer.',
    guide:'Turn right twice. The dot is now at the top right of the tile. Put it in the top right of the floor.',
    tip:'Fit a corner first. The dot may have squares below and to its left. Undo a stamp if it traps an empty square.',
    why:needsFlip?'You reflected a tile and slid copies into place. Repeating this rectangle covers a larger floor.':
      'Turning and sliding copies made a rectangle without gaps or overlaps. Repeat the rectangle to extend the pattern.'
  };
}

export function makeMapMakerRound(year=3,rng=Math.random) {
  let rounds;
  if (year===6) rounds = [
    floor(4,2,hook,[[0,1,2,4]],false,rng,true),
    floor(3,4,corner,[[0,1,3]],false,rng),
    floor(4,4,hook,[[0,1,2,4],[3,5,6,7]],true,rng),
    floor(4,3,corner,[[0,1,4]],false,rng),
    floor(4,4,tee,[[0,1,2,5]],false,rng),
    floor(4,4,hook,[[0,1,5,9]],true,rng)
  ];
  else if (year===5) {
    const left = rng()<0.5;
    rounds = [
      plane(8,2,true,rng,true),
      plane(left?13:14,left?3:0,true,rng),
      plane(left?11:8,left?2:1,false,rng),
      motion('Slide right',rng), motion('Flip left/right',rng), motion('Quarter turn',rng)
    ];
  } else if (year===4) rounds = [
    symmetry([0,5,9],flips[0],rng,true),
    symmetry([0,2,5],flips[1],rng),
    symmetry([1,4,9,12],flips[0],rng),
    symmetry([0,2,5],turns[1],rng),
    symmetry([1],turns[0],rng),
    symmetry([0,6],turns[0],rng)
  ];
  else rounds = [
    playground([5,6,10],['Gate','Tree','Pond'],rng,true),
    playground([9,1,3],['Hut','Tent','Flag'],rng),
    playground([6,14,12],['Pond','Tree','Gate'],rng),
    playground([7,5,1,3],['Flag','Hut','Tree','Pond'],rng),
    playground([2,14,12,4],['Tree','Tent','Flag','Hut'],rng),
    playground([13,1,3,11],['Gate','Pond','Hut','Tent'],rng)
  ];
  return rounds.map(q=>({width:4,height:4,practice:false,...q}));
}

// Reflection is checked from the placed geometry, never just a click count.
function rotations(shape) {
  const forms = new Set();
  for (let i=0;i<4;i++) {
    forms.add(JSON.stringify(shape));
    shape = turnStamp(shape,'Turn right');
  }
  return forms;
}
export function checkFloor(q,pieces) {
  const size = q.width*q.height;
  const used = new Set();
  const plain = rotations(q.shape), mirrors = rotations(turnStamp(q.shape,'Flip'));
  let reflected = false;
  for (const piece of [...q.fixed,...pieces]) {
    if (!piece.length || piece.some(i=>!Number.isInteger(i)||i<0||i>=size||used.has(i)) ||
      new Set(piece).size!==piece.length) return {ok:false,message:'Keep all tiles on the floor without overlapping.'};
    const x = Math.min(...piece.map(i=>i%q.width)), y = row(Math.min(...piece),q.width);
    const form = JSON.stringify(ordered(piece).map(i=>[i%q.width-x,row(i,q.width)-y]));
    if (!plain.has(form) && !mirrors.has(form)) return {ok:false,message:'Use only copies of the original tile.'};
    if (!plain.has(form)) reflected = true;
    piece.forEach(i=>used.add(i));
  }
  if (used.size!==size) return {ok:false,message:'There are still empty squares to fill.'};
  if (q.needsFlip && !reflected) return {ok:false,message:'It fits, but all the pieces are turns of the original. Undo and try the Flip button.'};
  return {ok:true};
}

const icons = {
  Gate:'M3 20V4h3v16zM18 20V4h3v16zM7 9h10v2H7zM7 15h10v2H7z',
  Tree:'M10 22v-5H2l5-7H4l8-9 8 9h-3l5 7h-8v5z',
  Flag:'M5 22V2h2v1h14l-4 5 4 5H7v9z',
  Pond:'M2 9Q4 2 14 5Q24 6 21 15Q18 22 7 19Q0 18 2 9M5 12Q9 8 13 13Q17 16 19 11Q17 13 13 10Q9 7 5 12',
  Hut:'M3 21V11H1L12 2l11 9h-2v10h-7v-7h-4v7z',
  Tent:'M1 21L11 5 9 2h3l1 1 1-1h2l-2 3 9 16h-7l-4-9-4 9z'
};
function placeIcon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  const path = document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d',icons[name]);
  path.setAttribute('fill','currentColor');
  svg.append(path);
  return svg;
}

export function renderMapMaker(q, update, {element, button, optionsGroup}) {
  const board = element('div','y3-board mm-board');
  const label = text=>element('div','mm-label',text);
  const controls = element('div','mm-controls');
  const grid = element('div','mm-grid mm-' + q.kind + (q.axis?' mm-'+q.axis:''));
  const status = label('');
  status.classList.add('mm-status');
  status.setAttribute('role','status');
  const legend = element('details','mm-words');
  const description = element('div','mm-text');
  legend.append(element('summary','','Map in words'),description);
  grid.setAttribute('role','group');
  grid.setAttribute('aria-label',q.kind==='plane'?'Coordinate plane':'Map, rows from top to bottom');
  grid.style.setProperty('--mm-cols',q.width);
  const cells = range(q.width*q.height).map(i=>q.kind==='motion'?
    element('span','mm-cell'):button('',()=>tap(i),'mm-cell'));
  const axes = [];
  let choice, state;
  function initial() {
    return {places:q.positions?.slice(0,1), added:[], labels:q.build?[]:range(8), pin:null,
      move:null, pieces:[], shape:q.shape};
  }
  state=initial();
  const reset = button('Reset',()=>{
    state=initial();
    choice=undefined;
    board.querySelectorAll('.mm-options button').forEach(b=>b.setAttribute('aria-pressed','false'));
    refresh();
  });
  const undo = button('Undo',()=>{
    if (q.kind==='landmarks') state.places.pop();
    if (q.kind==='floor') state.pieces.pop();
    if (q.kind==='plane') {
      if (state.pin!==null) state.pin=null;
      else state.labels.pop();
    }
    refresh();
  });
  const edit = element('div','y3-row mm-edit');
  if (['landmarks','plane','floor'].includes(q.kind)) edit.append(undo);
  edit.append(reset);
  board.append(element('div','mm-info',q.instructions));
  if (q.practice) board.append(element('div','mm-guide',q.guide));

  function optionRow(title,values,select) {
    const row=optionsGroup(title,values,String,select);
    row.classList.add('mm-options');
    return row;
  }

  if (q.kind==='landmarks') {
    const clues = element('ol','mm-clues');
    q.clues.forEach(clue=>clues.append(element('li','',clue)));
    board.append(clues);
  }
  if (q.kind==='plane') {
    for (const id of range(8)) {
      const item=button('',()=>{
        if (state.labels.includes(id)) return;
        if ((id<4)!==(state.labels.length<4)) {
          status.textContent='Fill the bottom scale first.';
          return;
        }
        state.labels.push(id);
        refresh();
      }, 'mm-axis');
      const horizontal=id<4;
      item.style.gridColumn=horizontal?id+2:1;
      item.style.gridRow=horizontal?5:8-id;
      axes.push(item);
      grid.append(item);
    }
    cells.forEach((c,i)=>{
      c.style.gridColumn=i%4+2;
      c.style.gridRow=row(i)+1;
    });
  }
  if (q.kind==='motion') {
    const actions=optionRow('Try one move',moves,move=>{state.move=move; refresh();});
    actions.classList.add('mm-actions');
    board.append(actions);
  }
  if (q.kind==='floor') {
    const stamp=element('div','mm-stamp');
    stamp.setAttribute('role','img');
    const actions=element('div','mm-turns');
    for (const move of ['Turn left','Turn right','Flip']) {
      actions.append(button(move,()=>{state.shape=turnStamp(state.shape,move);refresh();}));
    }
    controls.append(stamp,actions);
    board.append(controls);
  }
  grid.append(...cells);
  board.append(status,grid,edit);
  if (q.ask) {
    board.append(label(q.ask),optionRow(q.ask,q.choices,value=>{choice=value; refresh();}));
  }
  board.append(legend);

  function tap(i) {
    if (q.kind==='landmarks') {
      if (state.places.includes(i)) {status.textContent='That place is taken. Try an empty square.';return;}
      if (state.places.length===q.names.length) {status.textContent='Use Undo to move the most recent place.';return;}
      state.places.push(i);
    } else if (q.kind==='symmetry') {
      if (q.fixed.includes(i)) return;
      if (state.added.includes(i)) state.added=state.added.filter(cell=>cell!==i);
      else if (state.added.length===q.count) {status.textContent='All tiles used. Tap one you added to move it.';return;}
      else state.added.push(i);
    } else if (q.kind==='plane') {
      if (state.labels.length<8) {status.textContent='Finish both scales before placing the flag.';return;}
      state.pin=i;
    } else if (q.kind==='floor') {
      const next=placeStamp(q,[...q.fixed,...state.pieces],state.shape,i);
      if (next.error) {status.textContent=next.error;return;}
      state.pieces.push(next.cells);
    }
    refresh();
  }

  function showCell(i,css,visual,word) {
    const c=cells[i];
    c.className='mm-cell ' + css;
    c.replaceChildren(visual);
    c.dataset.word=word;
    const where=q.kind==='plane'?'Point ' + point(i):location(i,q.width);
    c.setAttribute('aria-label',where + ': ' + word);
  }

  function drawPlaces() {
    cells.forEach((_,i)=>{
      const name=q.names[state.places.indexOf(i)];
      showCell(i,name?'mm-place mm-'+name:'',name||'',name||'empty');
      if (name) cells[i].prepend(placeIcon(name));
    });
    const next=state.places.length;
    undo.disabled=next===1;
    board.querySelectorAll('.mm-clues li').forEach((li,i)=>li.classList.toggle('mm-current',i===next-1));
    status.textContent=next===q.names.length?'Map ready. Read the question below.':'Place ' + q.names[next] + ' next.';
    return next===q.names.length;
  }

  function drawPattern() {
    const filled=[...q.fixed,...state.added];
    cells.forEach((c,i)=>{
      const marked=filled.includes(i);
      showCell(i,marked?'mm-painted':'',marked?'◆':'',q.fixed.includes(i)?'given tile':marked?'your tile':'empty');
      c.setAttribute('aria-pressed',String(marked));
      c.disabled=q.fixed.includes(i);
    });
    const count=q.count-state.added.length;
    if (choice) {
      const matches=moveDesign(filled,choice).filter(i=>filled.includes(i)).length;
      status.textContent=matches+' of '+filled.length+' line up. ' + (count?'Add '+count+' more.':'');
    } else status.textContent=count?'Tiles left: '+count:q.ask;
    return count===0;
  }

  function drawPlane() {
    const n=state.labels.length;
    axes.forEach((b,id)=>{
      const index=state.labels.indexOf(id);
      const value=index<0?'?':index%4;
      b.textContent=value;
      b.setAttribute('aria-label',(id<4?'Bottom scale, from left ':'Side scale, from bottom ')+(id%4+1)+': '+value);
      b.disabled=index!==-1;
    });
    cells.forEach((c,i)=>{
      const start=q.from===i, end=state.pin===i;
      const symbol=(!start&&!end)?'':end?'⚑':'S';
      const dot=element('span',end?'mm-dot mm-pin':start?'mm-dot mm-start':'mm-dot',symbol);
      showCell(i,'mm-crossing',dot,start?(end?'start and flag':'start'):end?'flag':'crossing');
      c.setAttribute('aria-pressed',String(end));
      c.disabled=n<8;
    });
    undo.disabled=state.pin===null && (!q.build || !n);
    status.textContent=n<8?'Tap the '+(n<4?'bottom':'side')+' scale where '+(n%4)+' belongs.':
      'S = start. ' + (state.pin===null?'Tap a crossing to plant the flag.':'Tap a new crossing to move the flag.');
    return n===8 && state.pin!==null;
  }

  function drawMove() {
    const shape=state.move ? moveDesign(q.start,state.move) : q.start;
    cells.forEach((_,i)=>{
      const inShape=shape.includes(i), inGoal=q.goal.includes(i);
      const start=q.start.includes(i);
      const style=(inShape?'mm-painted ':'')+(inGoal?'mm-outline':'');
      const word=inShape?(inGoal?'shape on target':'shape'):inGoal?'target':'empty';
      showCell(i,style,inShape?'◆':start?'○':'',start?'start, '+word:word);
      cells[i].setAttribute('role','img');
    });
    status.textContent=(state.move?'○ = old position. ':'')+'Solid = shape. Dashed = target. ' + shape.filter(i=>q.goal.includes(i)).length + ' of 4 match.';
    return state.move!==null;
  }

  function drawFloor() {
    const stamp=controls.firstChild;
    const width=1+Math.max(...state.shape.map(([x])=>x)), height=1+Math.max(...state.shape.map(([,y])=>y));
    stamp.style.setProperty('--mm-wide',width);
    stamp.replaceChildren();
    for (const n of range(width*height)) {
      const index=state.shape.findIndex(([x,y])=>y*width+x===n);
      stamp.append(element('span',index<0?'':'mm-painted',index===0?'●':''));
    }
    const offsets=state.shape.slice(1).map(([x,y])=>{
      const dx=x-state.shape[0][0];
      return [y?y+' down':'',dx?Math.abs(dx)+(dx>0?' right':' left'):''].filter(Boolean).join(', ');
    });
    stamp.setAttribute('aria-label','Other squares from the dot: '+offsets.join('; ')+'.');
    const pieces=[...q.fixed,...state.pieces];
    cells.forEach((_,i)=>{
      const j=pieces.findIndex(p=>p.includes(i));
      showCell(i,j<0?'':'mm-piece mm-tone'+j,j<0?'':String(j+1),j<0?'empty':'tile '+(j+1));
    });
    undo.disabled=!state.pieces.length;
    const left=q.width*q.height/q.shape.length-pieces.length;
    status.textContent=left?'Tiles left: '+left+'. Tap where the dot goes.':'Floor covered. Check your pattern.';
    return left===0;
  }

  function refresh() {
    const ready=({landmarks:drawPlaces,symmetry:drawPattern,plane:drawPlane,motion:drawMove,floor:drawFloor})[q.kind]();
    const rows=range(q.height).map(y=>'Row '+(y+1)+': '+cells.slice(y*q.width,(y+1)*q.width).map(c=>c.dataset.word).join(', ')+'.');
    if (q.kind==='floor') rows.push(controls.firstChild.getAttribute('aria-label'));
    if (q.axis) rows.unshift(q.axis==='centre'?'Turn around the dot between the four middle squares.':
      q.axis==='vertical'?'The mirror runs between columns 2 and 3.':'The mirror runs between rows 2 and 3.');
    if (q.kind==='plane') rows.push('Bottom from left: '+axes.slice(0,4).map(b=>b.textContent).join(', ')+
      '. Side from bottom: '+axes.slice(4).map(b=>b.textContent).join(', ')+'.');
    description.textContent='Top to bottom, each row left to right.\n'+rows.join('\n');
    update(ready && (!q.ask || choice!==undefined));
  }

  function check() {
    if (q.kind==='floor') return checkFloor(q,state.pieces);
    if (q.kind==='landmarks') {
      const mistake=state.places.findIndex((p,i)=>p!==q.positions[i]);
      if (mistake>0) return {ok:false,message:'Check '+q.names[mistake]+'. '+q.clues[mistake-1]+' Use Undo to go back.'};
    }
    if (q.kind==='symmetry' && !same([...q.fixed,...state.added],q.goal)) {
      return {ok:false,message:'Not all the tiles match. '+q.tip};
    }
    if (q.kind==='plane') {
      if (state.labels.some((id,i)=>id!==i)) return {ok:false,message:'Check the scales. The zeros meet at bottom left. Count right, then up. Reset to relabel.'};
      if (state.pin!==q.to) return {ok:false,message:'The flag is on '+point(state.pin)+'. '+q.tip};
    }
    if (q.kind==='motion' && !same(moveDesign(q.start,state.move),q.goal)) {
      return {ok:false,message:'Try another move. The solid squares must all sit inside the outline.'};
    }
    if (choice!==q.answer) return {ok:false,message:'Your board fits! Check the words below it. '+q.tip};
    return {ok:true};
  }
  refresh();
  return {board,prompt:q.prompt,tip:q.tip,why:q.why,check};
}

export function mountMapMaker(host,options={}) {
  return mountJourney(host,'map-maker',rng=>makeMapMakerRound(options.year,rng),renderMapMaker,options);
}
