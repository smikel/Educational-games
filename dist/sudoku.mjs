// Little Sudoku: untimed, no-guess puzzles with local progress.
const sizes = [4,6];
const storageKey = 'little-thinkers-sudoku-v1';
const boxRows = 2;
const span = size => size / boxRows;
const fullMask = size => (1 << size) - 1;
const boxAt = (size,row,col) => Math.floor(row/boxRows) * boxRows + Math.floor(col/span(size));
const digitBit = value => value ? 1 << (value-1) : 0;
const digitFor = mask => 32-Math.clz32(mask);
const maskDigits = (mask,size) => Array.from({length:size},(_,i)=>i+1).filter(n=>mask&digitBit(n));
const position = (size,i) => [Math.floor(i/size),i%size];
function shuffle(values,rng) {
  const list = [...values];
  for (let i=list.length-1;i>0;i--) {
    const j=Math.floor(rng()*(i+1));
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}
function boardState(size,values) {
  if (!sizes.includes(size) || !Array.isArray(values) || values.length!==size*size ||
      values.some(n=>!Number.isInteger(n)||n<0||n>size)) return null;
  const rows=Array(size).fill(0), cols=Array(size).fill(0), boxes=Array(size).fill(0);
  for (let i=0;i<values.length;i++) {
    const [row,col]=position(size,i), box=boxAt(size,row,col), bit=digitBit(values[i]);
    if ((rows[row]|cols[col]|boxes[box])&bit) return null;
    rows[row]|=bit; cols[col]|=bit; boxes[box]|=bit;
  }
  const available=i=>{
    const [row,col]=position(size,i);
    return fullMask(size) & ~(rows[row]|cols[col]|boxes[boxAt(size,row,col)]);
  };
  const toggle=(i,bit)=>{
    const [row,col]=position(size,i);
    rows[row]^=bit; cols[col]^=bit; boxes[boxAt(size,row,col)]^=bit;
  };
  return {available,toggle};
}

export function solveSudoku(size,values,{limit=2,rng}={}) {
  const board=boardState(size,values);
  if (!board) return {count:0,solution:null};
  const work=[...values];
  let count=0, solution=null;
  function search() {
    let target=-1, candidates=null;
    for (let i=0;i<work.length;i++) {
      if (work[i]) continue;
      const options=maskDigits(board.available(i),size);
      if (!options.length) return;
      if (!candidates || options.length<candidates.length) [target,candidates]=[i,options];
      if (options.length===1) break;
    }
    if (target<0) {
      if (!solution) solution=[...work];
      count++;
      return;
    }
    for (const n of rng ? shuffle(candidates,rng) : candidates) {
      const bit=digitBit(n);
      work[target]=n; board.toggle(target,bit);
      search();
      board.toggle(target,bit); work[target]=0;
      if (count>=limit) return;
    }
  }
  search();
  return {count,solution};
}

export function oneFit(size,values,preferred=-1) {
  const board=boardState(size,values);
  if (!board) return null;
  const choices=values.flatMap((n,i)=>{
    if (n) return [];
    const mask=board.available(i);
    return mask && !(mask&(mask-1)) ? [{index:i,digit:digitFor(mask)}] : [];
  });
  return choices.find(({index})=>index===preferred) ?? choices[0] ?? null;
}
export function quickSolve(size,values) {
  const work=[...values];
  let single;
  while ((single=oneFit(size,work))) work[single.index]=single.digit;
  return work.every(Boolean) && !!boardState(size,work);
}
export function makeSudoku(size=4,rng=Math.random) {
  if (!sizes.includes(size)) throw new RangeError('Choose a 4 by 4 or 6 by 6 board.');
  const {solution}=solveSudoku(size,Array(size*size).fill(0),{limit:1,rng});
  const givens=[...solution];
  const minimum=size===4?8:18;
  let remaining=givens.length;
  for (const index of shuffle(givens.keys(),rng)) {
    if (remaining===minimum) break;
    const saved=givens[index];
    givens[index]=0;
    // Solving with forced cells proves uniqueness and keeps puzzles deduction-only.
    if (quickSolve(size,givens)) remaining--;
    else givens[index]=saved;
  }
  return {size,givens,solution};
}
export function conflictsAt(size,values,index) {
  if (!values[index]) return [];
  const [row,col]=position(size,index), box=boxAt(size,row,col);
  const conflicts=new Set();
  values.forEach((value,i)=>{
    if (i===index || value!==values[index]) return;
    const [r,c]=position(size,i);
    if (r===row) conflicts.add('row');
    if (c===col) conflicts.add('column');
    if (boxAt(size,r,c)===box) conflicts.add('box');
  });
  return [...conflicts];
}

export function readSudokuSave(value) {
  const empty = {size:4, boards:{}};
  let saved;
  try { saved=JSON.parse(value); } catch { return empty; }
  for (const size of sizes) {
    const row=saved?.boards?.[size];
    if (!row || !Array.isArray(row.givens) || !Array.isArray(row.values) ||
        row.givens.length!==size*size || row.values.length!==size*size ||
        row.values.some((n,i)=>!Number.isInteger(n)||n<0||n>size||(row.givens[i]&&n!==row.givens[i])) ||
        !row.givens.includes(0) || !quickSolve(size,row.givens)) continue;
    const {solution}=solveSudoku(size,row.givens,{limit:1});
    const selected=Number.isInteger(row.selected) && row.selected>=0 && row.selected<size*size ?
      row.selected : row.givens.indexOf(0);
    empty.boards[size]={puzzle:{size,givens:row.givens,solution},values:row.values,selected,
      checked:row.checked===true,
      hinted:row.hinted===true || row.values.some((n,i)=>n!==0 && n!==solution[i])};
  }
  if (sizes.includes(saved?.size) && empty.boards[saved.size]) empty.size=saved.size;
  return empty;
}

export function mountSudoku(host,{onAttempt,onRoundStart,onComplete,rng=Math.random}={}) {
  const doc=host.ownerDocument;
  const make=(tag,className,text)=>{
    const node=doc.createElement(tag);
    node.className=className;
    if (text!==undefined) node.textContent=text;
    return node;
  };
  const button=(text,fn,className='')=>{
    const el=make('button',className,text);
    el.type='button';
    el.addEventListener('click',fn);
    return el;
  };
  const root=make('section','sudoku');
  root.setAttribute('aria-label','Sudoku puzzle');
  const controls=make('div','sudoku-modes');
  controls.setAttribute('role','group');
  controls.setAttribute('aria-label','Board size');
  const modes=[
    button('4 × 4 · Start here',()=>{if(size!==4) start(4,true);}),
    button('6 × 6 · Challenge',()=>{if(size!==6) start(6,true);})
  ];
  controls.append(...modes);
  const how=make('details','sudoku-rules');
  how.open=true;
  how.append(make('summary','','How to play'));
  const rules=make('p','');
  how.append(rules);
  const board=make('div','sudoku-grid');
  board.setAttribute('role','grid');
  const status=make('p','sudoku-status');
  status.setAttribute('role','status');
  status.setAttribute('aria-atomic','true');
  const progress=make('p','sudoku-progress');
  const pad=make('div','sudoku-pad');
  pad.setAttribute('role','group');
  pad.setAttribute('aria-label','Number pad');
  const actions=make('div','game-actions sudoku-actions');
  const erase=button('Erase',()=>write(0));
  const check=button('Check',review,'outline-btn');
  const hint=button('Hint',help,'outline-btn');
  const fresh=button('New puzzle',()=>start(size,true,true),'outline-btn');
  actions.append(check,hint,erase,fresh);
  const finish=make('div','prompt-card sudoku-finished');
  finish.hidden=true;
  const finishHeading=make('h2','','Sudoku solved!');
  finishHeading.tabIndex=-1;
  finish.append(finishHeading,make('p','','Every row, column and box fits.'));
  root.append(controls,how,progress,board,pad,actions,status,finish);
  let saved=readSudokuSave(null);
  try { saved=readSudokuSave(doc.defaultView.localStorage.getItem(storageKey)); } catch {}
  let size=saved.size, puzzle, values, selected, cells, nums, checked, completed, hinted;

  function persist() {
    saved.size=size;
    saved.boards[size]={puzzle,values,selected,checked,hinted};
    const boards=Object.fromEntries(Object.entries(saved.boards).map(([key,state])=>
      [key,{givens:state.puzzle.givens,values:state.values,selected:state.selected,
        checked:state.checked,hinted:state.hinted}]));
    try { doc.defaultView.localStorage.setItem(storageKey,JSON.stringify({size,boards})); } catch {}
  }

  function start(nextSize,focus=false,fresh=false) {
    size=nextSize;
    const existing=saved.boards[size];
    if (existing && !fresh) {
      ({puzzle,values,selected,checked,hinted}=existing);
    } else {
      const previous=existing?.puzzle.givens.join('');
      for (let tries=0;tries<5;tries++) {
        puzzle=makeSudoku(size,rng);
        if (puzzle.givens.join('')!==previous) break;
      }
      values=[...puzzle.givens];
      selected=values.indexOf(0);
      checked=hinted=false;
    }
    completed=values.every((n,i)=>n===puzzle.solution[i]);
    persist();
    cells=[]; nums=[];
    board.style.setProperty('--sudoku-size',size);
    board.setAttribute('aria-label',size+' by '+size+' Sudoku board');
    board.replaceChildren();
    for(let row=0;row<size;row++) {
      const strip=make('div','sudoku-row');
      strip.setAttribute('role','row');
      strip.classList.toggle('sudoku-box-bottom',row===boxRows-1 || (size===6&&row===2*boxRows-1));
      for(let col=0;col<size;col++) {
        const index=row*size+col;
        const cell=button('',()=>select(index), 'sudoku-cell');
        cell.setAttribute('role','gridcell');
        if (puzzle.givens[index]) cell.setAttribute('aria-readonly','true');
        cell.classList.toggle('sudoku-box-right',col===span(size)-1);
        cells.push(cell); strip.append(cell);
      }
      board.append(strip);
    }
    pad.replaceChildren();
    for(let n=1;n<=size;n++) {
      const key=button(String(n),()=>write(n));
      key.setAttribute('aria-label','Place '+n);
      nums.push(key);pad.append(key);
    }
    modes.forEach((mode,i)=>mode.setAttribute('aria-pressed',String(sizes[i]===size)));
    rules.textContent='Use 1 to '+size+' once in each row, column and thick-outlined '+boxRows+' × '+span(size)+
      ' box. Tap a blank square, then a number. Printed numbers stay put. Look for a square with only one number that fits.';
    finish.hidden=!completed;
    status.textContent=completed ? 'Board complete.' : existing && !fresh ?
      'Your puzzle is right where you left it.' : 'Try a row, column or box that is nearly full.';
    onRoundStart?.();
    render();
    if (focus) cells[selected].focus({preventScroll:true});
  }
  function select(index,focus=false) {
    selected=index;
    persist();
    render();
    if (focus) cells[index].focus({preventScroll:true});
  }
  function render() {
    const [activeRow,activeCol]=position(size,selected);
    const activeBox=boxAt(size,activeRow,activeCol);
    cells.forEach((cell,i)=>{
      const [row,col]=position(size,i), fixed=!!puzzle.givens[i];
      const conflict=conflictsAt(size,values,i);
      const revise=checked && values[i] && values[i]!==puzzle.solution[i];
      const flagged=!fixed && (conflict.length>0 || !!revise);
      cell.textContent=values[i] || '';
      cell.classList.toggle('sudoku-given',fixed);
      cell.classList.toggle('sudoku-peer',row===activeRow||col===activeCol||boxAt(size,row,col)===activeBox);
      cell.classList.toggle('sudoku-focus',i===selected);
      cell.classList.toggle('sudoku-conflict',flagged);
      cell.setAttribute('aria-selected',String(i===selected));
      cell.setAttribute('aria-label','Row '+(row+1)+', column '+(col+1)+', '+(values[i] || 'blank')+
        (fixed?', given':'')+(flagged&&conflict.length?', repeats in '+conflict.join(' and '):revise?', check this entry':''));
      if(flagged) {
        const flag=make('span','sudoku-alert','!');
        flag.setAttribute('aria-hidden','true');
        cell.append(flag);
      }
      cell.tabIndex=i===selected?0:-1;
    });
    progress.textContent=values.filter(n=>!n).length+' squares to fill';
    const locked=completed || !!puzzle.givens[selected];
    nums.forEach(key=>key.disabled=locked);
    erase.disabled=locked || !values[selected];
    hint.disabled=check.disabled=completed;
  }
  function write(n) {
    if (completed || puzzle.givens[selected] || !Number.isInteger(n) || n<0 || n>size) return;
    values[selected]=n;
    if (n && n!==puzzle.solution[selected]) hinted=true;
    checked=false;
    const conflict=conflictsAt(size,values,selected);
    status.textContent=conflict.length ? n+' repeats in this '+conflict.join(' and ')+'. Try a different number.' :
      n ? 'Placed '+n+'.' : 'Square cleared.';
    completed=values.every((v,i)=>v===puzzle.solution[i]);
    persist();
    if (completed) {
      const total=puzzle.givens.filter(n=>!n).length;
      status.textContent='Board complete.';
      finish.hidden=false;
      finishHeading.focus({preventScroll:true});
      onAttempt?.(true);
      onComplete?.({game:'sudoku',total,firstTry:hinted?0:total});
    }
    render();
  }
  function review() {
    checked=true;
    const wrong=values.filter((n,i)=>n&&n!==puzzle.solution[i]).length;
    if (wrong) hinted=true;
    persist();
    status.textContent=wrong ? 'Look again at the '+(wrong===1?'square marked !.':wrong+' squares marked !.') :
      'Everything entered so far fits. Keep going!';
    render();
  }
  function help() {
    const wrong=values.findIndex((n,i)=>n&&n!==puzzle.solution[i]);
    if (wrong!==-1) {
      checked=true; hinted=true; select(wrong,true);
      status.textContent='Start by checking the marked square. Look at its row, column and box.';
      return;
    }
    const move=oneFit(size,values,selected);
    if (!move) return; // Every generated puzzle admits a deduction here.
    hinted=true;
    select(move.index,true);
    const [row,col]=position(size,move.index);
    status.textContent='Try row '+(row+1)+', column '+(col+1)+'. Only '+move.digit+' is missing from all three groups it belongs to.';
  }
  root.addEventListener('keydown',event=>{
    if (event.altKey||event.ctrlKey||event.metaKey) return;
    const [row,col]=position(size,selected);
    const moves={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};
    if (Object.hasOwn(moves,event.key) && board.contains(event.target)) {
      const [dr,dc]=moves[event.key], r=row+dr,c=col+dc;
      if(r>=0&&r<size&&c>=0&&c<size) select(r*size+c,true);
    } else if (/^[1-6]$/.test(event.key)) write(Number(event.key));
    else if ((event.key==='Backspace'||event.key==='Delete')&&board.contains(event.target)) write(0);
    else return;
    event.preventDefault();
  });
  host.replaceChildren(root);
  start(size);
  return ()=>root.remove();
}

