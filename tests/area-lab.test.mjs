import test from 'node:test';
import assert from 'node:assert/strict';
import { measurePlot, fenceLoop, moveFence, checkDesign, clippedMeasures, makeAreaRound, paverSides } from '../dist/area-lab.mjs';
import { mathsCoverage } from '../dist/maths-coverage.mjs';
import { practiceRound } from '../dist/practice-round.mjs';

const pairs = p => p.flatMap((r,y)=>[...r].flatMap((c,x)=>c==='#'?[[x,y]]:[]));
// Independent check: start with four edges per square. Subtract two for each
// touching pair, and merge connected components across horizontal/vertical joins.
function reference(plot) {
  const cells=pairs(plot);
  let perimeter=4*cells.length;
  const parts=cells.map((_,i)=>i);
  cells.forEach(([x,y],i)=>cells.slice(0,i).forEach(([a,b],j)=>{
    if(Math.abs(x-a)+Math.abs(y-b)!==1) return;
    perimeter-=2;
    const old=parts[j];
    parts.forEach((k,index)=>{if(k===old) parts[index]=parts[i];});
  }));
  return {area:cells.length,perimeter,connected:new Set(parts).size===1};
}
const plots=Array.from({length:2**12},(_,mask)=>[0,1,2].map(r=>
  [0,1,2,3].map(c=>mask & (1<<(4*r+c))?'#':'.').join('')));

test('Area Lab: all 4,096 player designs use square units for fill and never bill a shared edge',()=>{
  for(const plot of plots) {
    const {area,perimeter,connected,edges}=measurePlot(plot);
    assert.deepEqual({area,perimeter,connected},reference(plot),plot.join('/'));
    assert.equal(new Set(edges.map(e=>e.join(';'))).size,perimeter);
  }
  assert.equal(checkDesign(['#.', '.#'],2).ok,false);
  assert.equal(checkDesign(['###','#.#','###'],8,16).ok,false);
  assert.equal(checkDesign(['###','###'],6,10).ok,true);
  assert.equal(checkDesign(['##','##','##'],6,10).ok,true);
  assert.equal(checkDesign(['###','###'],6,12).ok,false);
  assert.equal(checkDesign(['###','.#.'],5).ok,false);
  assert.throws(()=>fenceLoop(['#.#']));
  assert.throws(()=>fenceLoop(['###','#.#','###']));
  assert.throws(()=>fenceLoop(['...']));
});

test('Turtle Courtyard: a tile inspection counts every exposed unit edge but never an internal join',()=>{
  for(const p of plots) {
    const sides=pairs(p).flatMap(([x,y])=>paverSides(p,x,y));
    const len=sides.filter(side=>side==='fence').length;
    assert.equal(len,reference(p).perimeter,p.join('/'));
    assert.equal(sides.filter(side=>side==='join').length,reference(p).area*4-len,p.join('/'));
  }
  assert.deepEqual(paverSides(['##','#.'],0,0),['fence','join','join','fence']);
  assert.deepEqual(paverSides(['##','#.'],1,0),['fence','fence','fence','join']);
  assert.deepEqual(paverSides(['#.','.#'],0,0),['fence','fence','fence','fence'],'diagonal contact does not remove an edge');
  assert.deepEqual(paverSides(['#.','.#'],1,0),[],'only placed stones can be inspected');
});

const range=[0,.249,.25,.334,.45,.5,.62,.68,.75,.999999];
test('Area Lab: each target has multiple legal layouts; inverses and turf budgets are attainable',()=>{
  const goals=new Set();
  for(const rand of range) {
    for(const year of [3,4,5]) {
      const goal=makeAreaRound(year,()=>rand).find(q=>q.kind==='design');
      goals.add([goal.area,goal.perimeter].join('/'));
    }
    const [practice,rule,cost,inverse,cut,layout]=makeAreaRound(6,()=>rand);
    assert.equal(practice.task,'discover');
    assert.equal(rule.task,'rule');
    assert.equal(inverse.task,'inverse');
    assert.ok([practice,rule,inverse].every(q=>q.h>1 && q.h<=8 && q.w>1 && q.w<=8));
    assert.ok(cost.w*cost.h*cost.cost>=50);
    assert.ok(cut.cutW<cut.w && cut.cutH<cut.h);
    assert.ok(cut.w*cut.h>cut.cutW*cut.cutH);
    let solutions=0;
    for(let x=1;x<=8;x++) for(let y=1;y<=8;y++) {
      if(x*y===layout.area && 2*(x+y)===layout.perimeter) solutions++;
    }
    assert.equal(solutions,2,'both orientations work');
  }
  assert.equal(goals.size,10);
  for(const goal of goals) {
    const [area,fence]=goal.split('/').map(Number);
    let solutions=0;
    for(const p of plots) {
      const expected=reference(p);
      if(!expected.connected||expected.area!==area||(fence && expected.perimeter!==fence)) continue;
      if(checkDesign(p,area,fence||undefined).ok) solutions++;
    }
    assert.ok(solutions>1,goal);
  }
});

test('Area Lab: every fence is walkable both ways; shortcuts, repeats and overshoots do not count',()=>{
  const fixed=new Map();
  for(const v of range) for(const year of [4,5]) {
    for(const q of makeAreaRound(year,()=>v)) if(q.kind==='trace') fixed.set(q.plot.join('/'),q.plot);
  }
  assert.equal(fixed.size,9);
  for(const plot of fixed.values()){
    const loop=fenceLoop(plot);
    const expected=reference(plot);
    assert.deepEqual(loop[0],loop.at(-1));
    assert.equal(loop.length,expected.perimeter+1);
    const points=new Set(loop.slice(0,-1).map(p=>p.join()));
    assert.equal(points.size,expected.perimeter);
    for(const sign of [1,-1]) {
      const count=expected.perimeter;
      const path=sign===1?loop:[...loop].reverse();
      let offset=0;
      for(let i=0;i<count;i++) {
        const [x,y]=path[i],[a,b]=path[i+1];
        const code=['0,-1','1,0','0,1','-1,0'].indexOf([a-x,b-y].join());
        const choices=[0,1,2,3].filter(d=>moveFence(loop,offset,d)!==offset);
        assert.equal(choices.length,i?1:2);
        assert.ok(choices.includes(code));
        offset=moveFence(loop,offset,code);
        assert.equal(offset,sign*(i+1));
      }
      for(const direction of [0,1,2,3]) assert.equal(moveFence(loop,offset,direction),offset);
    }
  }
});

test('Area Lab: estimates pair half squares and allow one long step per diagonal, not two straight sides',()=>{
  assert.deepEqual(clippedMeasures(3,3),{area:8,estimate:11});
  assert.deepEqual(clippedMeasures(4,3),{area:11,estimate:13});
});

test('Area Lab: progression separates arrays, informal estimates, scaled regular and irregular plots, then formula',()=>{
  for(const year of [3,4,5,6]) {
    const linked=mathsCoverage[year].filter(row=>row.games.includes('area-lab'));
    assert.equal(linked.length,1);
    assert.equal(linked[0].status,'playable');
    assert.deepEqual(linked[0].evidence,[year===3?'AC9M3N04':'AC9M'+year+'M02']);
    for(const n of range) {
      const qs=makeAreaRound(year,()=>n);
      assert.equal(qs.length,year===4?11:6);
      assert.ok(qs[0].practice && qs.slice(1).every(q=>!q.practice));
      if(year===3) {
        assert.notDeepEqual(qs[0].plot,qs[1].plot);
        assert.equal(qs[2].task,'share');
        assert.ok(qs.every(q=>!q.perimeter && !q.fence && !q.border && q.kind!=='trace'));
      }
      if(year===4) {
        assert.equal(qs[0].unit,'stick');
        assert.equal(qs[1].unit,'cm');
        assert.equal(qs[2].unit,'m');
        assert.equal(qs[3].kind,'estimate');
      }
      if(year===5) {
        const sq=qs[1].plot;
        assert.equal(sq.length,sq[0].length);
        assert.equal(reference(sq).area,sq.length**2);
        assert.ok(qs[2].plot.join('').includes('.'));
        assert.equal(qs[3].scale,2);
      }
      for(const q of qs.filter(q=>q.kind==='compare')) {
        const [p,r]=q.plots.map(reference);
        if(q.fence) {
          assert.equal(p.area,r.area);
          assert.notEqual(p.perimeter,r.perimeter);
        } else assert.notEqual(p.area,r.area);
      }
    }
  }
  assert.deepEqual(makeAreaRound(undefined,()=>0),makeAreaRound(3,()=>0));
});

test('Area Lab: the in-game journey still has one unscored warmup and ten scored challenges for every year',()=>{
  for(const year of [3,4,5,6]) {
    for(const sample of range) {
      const round=practiceRound(()=>makeAreaRound(year,()=>sample));
      assert.equal(round.length,11);
      assert.equal(round.filter(task=>task.practice).length,1);
      assert.ok(round[0].practice);
    }
  }
});
