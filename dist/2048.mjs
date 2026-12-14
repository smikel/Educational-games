// 2048: a repo-native slider with an approachable 3 × 3 first level.
const sizes = [3,4];
const dirs = ['left','up','down','right'];
const storageKey = 'little-thinkers-2048-v1';
const goals = {3:64,4:2048};
const blank = size => Array(size*size).fill(0);

function tilesValid(size,cells) {
  return sizes.includes(size) && Array.isArray(cells) && cells.length===size*size &&
    cells.every(n=>n===0 || (n>=2 && Number.isSafeInteger(n) && Number.isInteger(Math.log2(n))));
}
function linePaths(size,dir) {
  const paths=[];
  for(let i=0;i<size;i++){
    const row=[];
    for(let j=0;j<size;j++){
      const k=dir==='right'||dir==='down' ? size-1-j : j;
      row.push(dir==='left'||dir==='right' ? i*size+k : k*size+i);
    }
    paths.push(row);
  }
  return paths;
}
export function slideTiles(cells,size,dir) {
  if (!tilesValid(size,cells) || !dirs.includes(dir)) throw new RangeError('Unknown board or move.');
  const next=blank(size);
  let gain=0;
  for (const path of linePaths(size,dir)) {
    const values=path.map(i=>cells[i]).filter(Boolean);
    let dst=0;
    for(let i=0;i<values.length;i++){
      let value=values[i];
      if(i+1<values.length&&value===values[i+1]){
        value*=2; gain+=value; i++;
      }
      next[path[dst++]]=value;
    }
  }
  return {cells:next,gain,moved:cells.some((v,i)=>v!==next[i])};
}
export function spawnTile(cells,rng=Math.random) {
  const options=cells.flatMap((n,i)=>n?[]:[i]);
  if (!options.length) return [...cells];
  const copy=[...cells], index=options[Math.floor(rng()*options.length)];
  copy[index]=rng()<.9?2:4;
  return copy;
}
export function noMoves(cells,size) {
  if (!tilesValid(size,cells)) throw new RangeError('Unknown board.');
  if(cells.includes(0)) return false;
  return !cells.some((n,i)=>(
    (i%size<size-1 && n===cells[i+1]) || (i+size<cells.length && n===cells[i+size])
  ));
}
export function newTiles(size,rng=Math.random) {
  if (!sizes.includes(size)) throw new RangeError('Choose 3 × 3 or 4 × 4.');
  return {size,cells:spawnTile(spawnTile(blank(size),rng),rng),score:0,steps:0,
    goalAwarded:false,awaitingContinue:false,usedUndo:false,previous:null};
}
export function playTileMove(state,dir,rng=Math.random,focus='board') {
  if (state.awaitingContinue) return {state,moved:false,reached:false};
  const slide=slideTiles(state.cells,state.size,dir);
  if(!slide.moved) return {state,moved:false,reached:false};
  const cells=spawnTile(slide.cells,rng);
  const reached=!state.goalAwarded && Math.max(...cells)>=goals[state.size];
  const score=state.score+slide.gain;
  const previous=state.size===3&&!state.usedUndo
    ? {cells:state.cells,score:state.score,steps:state.steps,focus}
    : null;
  return {moved:true,reached,state:{...state,cells,score,steps:state.steps+1,previous,
    goalAwarded:state.goalAwarded||reached,awaitingContinue:reached}};
}
export function undoTileMove(state) {
  if(state.size!==3 || state.usedUndo || !state.previous) return {state,focus:null};
  const {cells,score,steps,focus}=state.previous;
  return {state:{...state,cells,score,steps,usedUndo:true,previous:null,awaitingContinue:false},focus};
}

function loadSaved() {
  let raw;
  try { raw=JSON.parse(localStorage.getItem(storageKey)); } catch {}
  function read(n) {
    const v=raw?.boards?.[n];
    const numeric=x=>Number.isSafeInteger(x)&&x>=0;
    if(!v||!tilesValid(n,v.cells)||!v.cells.some(Boolean)||!numeric(v.score)||!numeric(v.steps)) return null;
    const p=v.previous;
    const previous=n===3 && v.usedUndo!==true && p && tilesValid(n,p.cells) && numeric(p.score) &&
      numeric(p.steps) && [...dirs,'board','title'].includes(p.focus) ? {...p} : null;
    return {size:n,cells:v.cells,score:v.score,steps:v.steps,goalAwarded:v.goalAwarded===true,
      awaitingContinue:v.goalAwarded===true && v.awaitingContinue===true,usedUndo:v.usedUndo===true,previous};
  }
  return {mode:sizes.includes(raw?.mode)?raw.mode:3, boards:{3:read(3),4:read(4)}};
}

export function mount2048(host,{onAttempt,onRoundStart,onComplete,rng=Math.random}={}) {
  const doc=host.ownerDocument;
  const make=(tag,css,text)=>{
    const el=doc.createElement(tag);
    el.className=css;
    if(text!==undefined)el.textContent=text;
    return el;
  };
  const button=(text,action,css='')=>{
    const el=make('button',css,text);
    el.type='button';
    el.addEventListener('click',action);
    return el;
  };
  const saved=loadSaved();
  let confirm=false, gesture=null;
  const current=()=>saved.boards[saved.mode];
  const write=state=>{saved.boards[saved.mode]=state;persist();};
  function persist(){ try { localStorage.setItem(storageKey,JSON.stringify(saved)); } catch {} }
  const root=make('section','tiles-game');
  root.setAttribute('aria-label','2048 sliding puzzle');
  const modes=make('div','tiles-modes');
  modes.setAttribute('role','group');
  modes.setAttribute('aria-label','Board size');
  modes.append(button('3 × 3 · Beginner',()=>switchMode(3)),button('4 × 4 · Classic',()=>switchMode(4)));
  const help=make('details','tiles-rules');
  help.open=true;
  help.append(make('summary','','How to play'),make('p','','Swipe, tap an arrow, or use the arrow keys. All tiles slide. When two matching tiles meet, they join: 2 + 2 makes 4. Each tile can join once per move.'));
  const scores=make('div','tiles-scores');
  const score=make('strong','tiles-score');
  const goal=make('strong','tiles-target');
  scores.append(score,goal);
  const board=make('div','tiles-board');
  board.tabIndex=0;
  board.setAttribute('role','group');
  const arrows=make('div','tiles-arrows');
  arrows.setAttribute('role','group');
  arrows.setAttribute('aria-label','Slide tiles');
  const symbols={left:'←',up:'↑',down:'↓',right:'→'};
  const arrowButtons=Object.fromEntries(dirs.map(dir=>{
    const el=button(symbols[dir],()=>move(dir),'tiles-arrow tiles-'+dir);
    el.setAttribute('aria-label','Slide '+dir);
    return [dir,el];
  }));
  arrows.append(...dirs.map(dir=>arrowButtons[dir]));
  const actions=make('div','game-actions tiles-actions');
  const undo=button('Undo',()=>{
    const result=undoTileMove(current());
    if(!result.focus) return;
    write(result.state);
    draw('Last move undone. You have used your one undo.');
    const target=arrowButtons[result.focus];
    (result.focus==='title' ? doc.getElementById('game-title') : target&&!target.disabled ? target : board)?.focus({preventScroll:true});
  },'outline-btn');
  const restart=button('New game',askRestart,'outline-btn');
  actions.append(undo,restart);
  const warning=make('div','tiles-warning');
  const discard=button('Start over',start,'primary-btn');
  const cancel=button('Keep playing',()=>{
    confirm=false;draw('Kept this board.');restart.focus({preventScroll:true});
  },'outline-btn');
  warning.append(make('p','','Start over on this board? Your score and tiles will reset.'),discard,cancel);
  const status=make('p','tiles-status');
  status.setAttribute('role','status');
  status.setAttribute('aria-atomic','true');
  const ending=make('section','prompt-card tiles-ending');
  const endHeading=make('h2','','');
  endHeading.tabIndex=-1;
  const endText=make('p','','');
  const onwards=button('Keep playing',()=>{
    write({...current(),awaitingContinue:false});
    draw('You can keep making bigger tiles.');
    board.focus({preventScroll:true});
  },'primary-btn');
  ending.append(endHeading,endText,onwards);
  root.append(modes,help,scores,board,arrows,actions,warning,status,ending);
  host.replaceChildren(root);
  if(!current())write(newTiles(saved.mode,rng));
  onRoundStart?.();
  draw('Slide the tiles to start.');

  function switchMode(size) {
    if(size===saved.mode)return;
    confirm=false;
    saved.mode=size;
    if(!current())write(newTiles(size,rng));
    else persist();
    onRoundStart?.();
    draw('Goal: make a tile worth '+goals[size]+'.');
    board.focus({preventScroll:true});
  }
  function activeControl() {
    const active=doc.activeElement;
    if(active?.id==='game-title') return 'title';
    return dirs.find(dir=>arrowButtons[dir]===active)??'board';
  }
  function move(dir) {
    if(confirm||current().awaitingContinue||noMoves(current().cells,saved.mode))return;
    const result=playTileMove(current(),dir,rng,activeControl());
    if(!result.moved) { status.textContent='No tiles moved. Try a different arrow.';return; }
    const gain=result.state.score-current().score;
    write(result.state);
    draw(gain?'Merged tiles. Score increased by '+gain+'.':'Tiles slid. A new tile appeared.');
    if(result.reached){
      endHeading.focus({preventScroll:true});
      onAttempt?.(true);
      onComplete?.({game:'2048',total:1,firstTry:1});
    } else if(noMoves(current().cells,saved.mode)) endHeading.focus({preventScroll:true});
  }
  function askRestart() {
    if(!current().steps&&!current().goalAwarded){start();return;}
    confirm=true;
    draw('Confirm to start a fresh board.');
    cancel.focus({preventScroll:true});
  }
  function start() {
    confirm=false;
    write(newTiles(saved.mode,rng));
    onRoundStart?.();
    draw('New board. Find matching tiles.');
    board.focus({preventScroll:true});
  }
  function draw(message) {
    const state=current(), size=saved.mode;
    const lost=noMoves(state.cells,size);
    board.style.setProperty('--tiles-size',size);
    board.dataset.size=String(size);
    const squareLabels=state.cells.map((value,i)=>value||'empty');
    const rowLabels=Array.from({length:size},(_,i)=>squareLabels.slice(i*size,(i+1)*size).join(', '));
    board.setAttribute('aria-label',size+' by '+size+' board. '+rowLabels.map((row,i)=>'Row '+(i+1)+': '+row+'.').join(' '));
    board.replaceChildren(...state.cells.map(n=>{
      const cell=make('span','tile-value',n||'');
      const power=n?Math.log2(n):0;
      cell.dataset.power=String(Math.min(power,11));
      cell.classList.toggle('tile-big',n>=1000);
      cell.setAttribute('aria-hidden','true');
      return cell;
    }));
    const modeButtons=[...modes.children];
    modeButtons.forEach((node,i)=>node.setAttribute('aria-pressed',String(sizes[i]===size)));
    score.textContent='Score '+state.score;
    goal.textContent='Goal '+goals[size];
    restart.disabled=confirm;
    warning.hidden=!confirm;
    undo.hidden=size!==3;
    undo.disabled=confirm||!state.previous||state.usedUndo;
    Object.values(arrowButtons).forEach(b=>b.disabled=confirm||lost||state.awaitingContinue);
    ending.hidden=confirm||(!lost&&!state.awaitingContinue);
    onwards.hidden=!state.awaitingContinue;
    if(state.awaitingContinue){
      endHeading.textContent='You made '+goals[size]+'!';
      endText.textContent='The goal is yours. Keep playing to make an even bigger tile.';
    } else if(lost){
      endHeading.textContent='No moves left';
      endText.textContent=state.previous&&!state.usedUndo ? 'Try your one undo or start a new game.' : 'Start a new game when you’re ready.';
    }
    status.textContent=message;
  }

  const directions={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'};
  function keydown(event) {
    if(!Object.hasOwn(directions,event.key) || event.altKey || event.ctrlKey || event.metaKey || confirm)return;
    if(event.target!==board && event.target!==doc.body && event.target.id!=='game-title' && !arrows.contains(event.target)) return;
    event.preventDefault();
    move(directions[event.key]);
  }
  doc.addEventListener('keydown',keydown);
  board.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || (event.pointerType==='mouse'&&event.button!==0))return;
    gesture={id:event.pointerId,x:event.clientX,y:event.clientY};
    board.setPointerCapture?.(event.pointerId);
  });
  board.addEventListener('pointercancel',()=>{gesture=null;});
  board.addEventListener('pointerup',event=>{
    if(!gesture||event.pointerId!==gesture.id)return;
    const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
    gesture=null;
    if(board.hasPointerCapture?.(event.pointerId))board.releasePointerCapture(event.pointerId);
    if(Math.max(Math.abs(dx),Math.abs(dy))<28)return;
    move(Math.abs(dx)>=Math.abs(dy) ? (dx<0?'left':'right') : (dy<0?'up':'down'));
  });
  return ()=>{
    doc.removeEventListener('keydown',keydown);
    root.remove();
  };
}

