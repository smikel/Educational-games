import test from 'node:test';
import assert from 'node:assert/strict';
import {makeMapMakerRound, moveDesign, turnStamp, placeStamp, checkFloor} from '../dist/map-maker.mjs';
import {mathsCoverage} from '../dist/maths-coverage.mjs';
import {mathsScopeGaps} from '../dist/maths-curriculum-inventory.mjs';

const years = [3,4,5,6];
const round = (y,n=0) => makeMapMakerRound(y,()=>n);
const range=n=>Array.from({length:n},(_,i)=>i);
const equal=(a,b)=>a.length===b.length && a.every(i=>b.includes(i));
const turns = ['Quarter turn','Half turn'];
const flips = ['Flip left/right','Flip up/down'];
const apply=(shape,...ops)=>ops.reduce((s,op)=>moveDesign(s,op),shape);
const square = i=>[i%4,Math.floor(i/4)];
const coordinate = i=>[i%4,3-Math.floor(i/4)];

test('One guided board and five scored challenges at each level; no Year 7 route',()=>{
  for(const year of years){
    const questions=round(year);
    assert.deepEqual(questions.map(q=>q.practice),[true,false,false,false,false,false]);
    assert.ok(questions.every(q=>q.prompt && q.instructions && q.tip && q.why));
    assert.ok(questions[0].guide);
    assert.equal(new Set(questions.map(q=>JSON.stringify(q))).size,6);
  }
  for(const absent of [null,undefined,2,7,'6'])assert.deepEqual(round(absent),round(3));
});

test('Playground directions reconstruct every place and the reverse question without diagonals',()=>{
  for(const n of [0,0.999999])for(const q of round(3,n)){
    const indexes=[q.positions[0]];
    assert.equal(new Set(q.names).size,q.names.length);
    assert.equal(q.names.length,q.clues.length+1);
    for(const [i,clue] of q.clues.entries()){
      const [,name,count,direction,from]=clue.match(/^(\w+): ([1-3]) steps? (left|right|up|down) from (\w+)\.$/);
      assert.equal(from,q.names[i]);
      assert.equal(name,q.names[i+1]);
      const next=indexes[i]+Number(count)*({left:-1,right:1,up:-4,down:4})[direction];
      const a=square(indexes[i]), b=square(next);
      assert.equal(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]),Number(count));
      assert.ok(next>=0 && next<16 && !indexes.includes(next));
      indexes.push(next);
    }
    assert.deepEqual(indexes,q.positions);
    const [,a,b]=q.ask.match(/^From (\w+), which way to (\w+)\?$/);
    const [x,y]=square(indexes[q.names.indexOf(a)]), [u,v]=square(indexes[q.names.indexOf(b)]);
    assert.ok(x===u || y===v);
    assert.equal(q.answer,x===u?(y<v?'down':'up'):(x<u?'right':'left'));
  }
});

test('Every symmetry task has exactly one minimal completion; distinguish the smallest matching turn',()=>{
  for(const n of [0,0.999999])for(const q of round(4,n)){
    const free=range(16).filter(i=>!q.fixed.includes(i));
    const solutions=[];
    function visit(start,added){
      if(added.length===q.count){
        const cells=[...q.fixed,...added];
        if(equal(cells,moveDesign(cells,q.answer))) solutions.push(cells);
        return;
      }
      for(let i=start;i<free.length;i++)visit(i+1,[...added,free[i]]);
    }
    visit(0,[]);
    assert.equal(solutions.length,1);
    assert.ok(equal(solutions[0],q.goal));
    assert.equal(q.choices.find(m=>equal(moveDesign(q.goal,m),q.goal)),q.answer);
  }
});

test('Every square respects mirror involution, clockwise orientation, right/bottom walls and four-turn identity',()=>{
  for(const i of range(16)){
    const [x,y]=square(i);
    assert.deepEqual(square(moveDesign([i],turns[0])[0]),[3-y,x]);
    assert.deepEqual(square(moveDesign([i],flips[0])[0]),[3-x,y]);
    assert.deepEqual(square(moveDesign([i],flips[1])[0]),[x,3-y]);
    assert.deepEqual(apply([i],turns[0],turns[0]),moveDesign([i],turns[1]));
    for(const m of [...flips,turns[1]])assert.deepEqual(apply([i],m,m),[i]);
    assert.deepEqual(moveDesign([i],'Slide right'),x===3?null:[i+1]);
    assert.deepEqual(moveDesign([i],'Slide down'),y===3?null:[i+4]);
  }
  for(const cells of [[],[-1],[16],[0,99],[0.5],null])assert.equal(moveDesign(cells,'Quarter turn'),null);
  assert.equal(moveDesign([0],'unknown'),null);
});

test('Coordinate pairs put across first, increase upwards and do not describe cell references',()=>{
  for(const n of [0,0.999999])for(const [i,q] of round(5,n).slice(0,3).entries()){
    const [x,y]=coordinate(q.from),[u,v]=coordinate(q.to);
    const pair='('+u+', '+v+')';
    const route=Math.abs(x-u)+(u>x?' right':' left')+', '+Math.abs(y-v)+(v>y?' up':' down');
    assert.equal(q.build,i<2);
    assert.ok(q.instructions.includes(q.build?pair:route));
    assert.equal(q.answer,q.build?route:pair);
    assert.equal(new Set(q.choices).size,2);
    assert.ok(q.why.includes(pair) && q.why.includes(route));
  }
});

test('Asymmetric shapes give distinct slide, mirror and turn targets; all distances preserved',()=>{
  const moves=['Slide right','Slide down','Flip left/right','Quarter turn'];
  function distances(cells) {
    return cells.flatMap(a=>cells.map(b=>{
      const [x,y]=square(a), [u,v]=square(b);
      return (u-x)**2+(v-y)**2;
    })).sort();
  }
  for(const n of [0,0.999999])for(const [i,q] of round(5,n).slice(3).entries()){
    assert.deepEqual(moves.filter(m=>equal(moveDesign(q.start,m),q.goal)),[['Slide right','Flip left/right','Quarter turn'][i]]);
    assert.deepEqual(distances(q.start),distances(q.goal));
  }
});

test('Stamp turns preserve handedness; a reflected L cannot be replaced by any turn',()=>{
  const shape=round(6)[0].shape, reflected=turnStamp(shape,'Flip');
  let turn=shape;
  for(let i=0;i<4;i++){
    assert.notDeepEqual(turn,reflected);
    assert.deepEqual(turnStamp(turnStamp(turn,'Turn left'),'Turn right'),turn);
    turn=turnStamp(turn,'Turn right');
  }
  assert.deepEqual(turn,shape);
  assert.deepEqual(turnStamp(reflected,'Flip'),shape);
  assert.equal(turnStamp(shape,'Invalid'),null);
});

test('Floor refuses overhangs, wraparound, collisions and forged placements',()=>{
  const [q,,mirror]=round(6);
  assert.match(placeStamp(q,q.fixed,q.shape,0).error,/overlap/);
  assert.match(placeStamp(q,q.fixed,q.shape,3).error,/edge/);
  for(const bad of [-1,8,1.25,null]) assert.ok(placeStamp(q,q.fixed,q.shape,bad).error);
  const rotated=turnStamp(turnStamp(q.shape,'Turn right'),'Turn right');
  assert.deepEqual(placeStamp(q,q.fixed,rotated,3).cells,[3,5,6,7]);
  assert.equal(checkFloor(q,[[3,5,6,7]]).ok,true);
  for(const pieces of [[],[[3,3,6,7]],[[3,5,6,8]],[[0,5,6,7]],[[3],[5,6,7]]]) assert.equal(checkFloor(q,pieces).ok,false);
  assert.match(checkFloor(mirror,[[8,9,10,12],[11,13,14,15]]).message,/Flip/);
  assert.equal(checkFloor(mirror,[[8,12,13,14],[9,10,11,15]]).ok,true);
});

// Independent occupancy search: pin each possible orientation to the first
// empty cell. No answer-key placements are fed to the generator.
function countFloors(q) {
  const forms=new Map();
  for(const seed of [q.shape,turnStamp(q.shape,'Flip')]){
    let current=seed;
    for(let r=0;r<4;r++){
      forms.set(JSON.stringify(current),current);
      current=turnStamp(current,'Turn left');
    }
  }
  let count=0;
  function visit(pieces){
    const occupied=[...q.fixed,...pieces].flat();
    const pin=range(q.width*q.height).find(i=>!occupied.includes(i));
    if(pin===undefined) {
      if(checkFloor(q,pieces).ok)count++;
      return;
    }
    for(const shape of forms.values()){
      const candidate=placeStamp(q,[...q.fixed,...pieces],shape,pin);
      if(!candidate.cells)continue;
      const projected=shape.map(([x,y])=>[x-shape[0][0]+pin%q.width,y+Math.floor(pin/q.width)]);
      assert.ok(projected.every(([x,y])=>x>=0&&y>=0&&x<q.width&&y<q.height));
      assert.deepEqual(projected.map(([x,y])=>y*q.width+x),candidate.cells);
      assert.ok(candidate.cells.every(i=>!occupied.includes(i)));
      visit([...pieces,candidate.cells]);
    }
  }
  visit([]);
  return count;
}

test('All printed starting floors, including their reverse variants, can be finished; multiple sound solutions count',()=>{
  for(const n of [0,0.999999]){
    const counts=round(6,n).map(countFloors);
    assert.deepEqual(counts,[1,2,1,2,1,1]);
  }
});

test('Year mapping is limited to the five new skills, with independent tasks left explicit',()=>{
  const expected=['AC9M3SP02','AC9M4SP03','AC9M5SP02','AC9M5SP03','AC9M6SP03'];
  const rows=Object.values(mathsCoverage).flat().filter(r=>r.games.includes('map-maker'));
  assert.deepEqual(rows.flatMap(r=>r.evidence),expected);
  assert.ok(rows.every(r=>r.status==='playable' && r.practice));
  for(const id of expected)assert.ok(mathsScopeGaps[Number(id[4])].some(([k])=>k===id));
  for(const y of [4,6]) assert.deepEqual(mathsCoverage[y].find(r=>r.id==='m'+y+'-maps').games,['map']);
});
