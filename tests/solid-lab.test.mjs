import test from 'node:test';
import assert from 'node:assert/strict';
import {cubeCount,cutFace,foldNet,frontView,layersOf,makeSolidRound,netCoordinates,prism,topView} from '../dist/solid-lab.mjs';
import {mathsCoverage} from '../dist/maths-coverage.mjs';

function normalise(points) {
  const left=Math.min(...points.map(([x])=>x)),top=Math.min(...points.map(([,y])=>y));
  return points.map(([x,y])=>[x-left,y-top]).sort(([x,y],[a,b])=>x-a||y-b);
}
function orientations(points) {
  const versions=[];
  let current=points;
  for(let i=0;i<4;i++) {
    versions.push(current,current.map(([x,y])=>[-x,y]));
    current=current.map(([x,y])=>[y,-x]);
  }
  return versions;
}
const key=points=>orientations(points).map(p=>JSON.stringify(normalise(p))).sort()[0];
function grow(shapes) {
  const out=new Map();
  for(const points of shapes) for(const [x,y] of points) {
    for(const [a,b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
      if(points.some(([u,v])=>u===a&&v===b)) continue;
      const larger=[...points,[a,b]];
      out.set(key(larger),larger);
    }
  }
  return [...out.values()];
}
test('Solid Lab: 11 out of the 35 free hexominoes close, invariant under rotations, reflections and starting faces',()=>{
  let shapes=[[[0,0]]];
  for(let n=1;n<6;n++) shapes=grow(shapes);
  assert.equal(shapes.length,35);
  let valid=0;
  for(const shape of shapes){
    const answer=foldNet(shape);
    if(answer) valid++;
    for(const points of orientations(shape)) {
      for(let i=0;i<6;i++) {
        const order=[...points.slice(i),...points.slice(0,i)];
        const folded=foldNet(order);
        assert.equal(Boolean(folded),Boolean(answer));
        if(folded) {
          assert.deepEqual(new Set(folded.axes),new Set([-3,-2,-1,1,2,3]));
          folded.opposite.forEach((other,k)=>{
            assert.equal(folded.opposite[other],k);
            assert.equal((other+i)%6,answer.opposite[(k+i)%6]);
            const [x,y]=order[k],[a,b]=order[other];
            assert.ok(Math.abs(a-x)+Math.abs(b-y)>1,'neighbours cannot be opposite');
          });
        }
      }
    }
  }
  assert.equal(valid,11);
  // Only six distinct edge-connected squares; filling a rectangle is not a net.
  for(const ids of [[1,4,5,6,7],[1,4,5,6,7,7],[0,2,4,6,8,10],[0,1,2,4,5,6]]) {
    assert.equal(foldNet(netCoordinates(ids)),null);
  }
  assert.deepEqual(foldNet(netCoordinates([1,4,5,6,7,9])).opposite,[5,3,4,1,2,0]);
});

const variants=[0,.1,.33,.34,.49,.5,.65,.67,.84,.9999999];
test('Solid Lab: every scaffold has multiple completions and the fold validates the actual player layout',()=>{
  const patterns=new Set();
  for(const value of variants) for(const q of makeSolidRound(5,()=>value).filter(q=>q.kind==='net')) {
    const {fixed,target}=q;
    patterns.add(fixed.join());
    const trials=[];
    for(let i=0;i<12;i++) {
      if(fixed.length===5) trials.push([...fixed,i]);
      else for(let j=i+1;j<12;j++) trials.push([...fixed,i,j]);
    }
    const results=trials.map(c=>foldNet(netCoordinates(c))).filter(Boolean);
    assert.ok(results.length>=2);
    assert.ok(results.length<trials.length);
    for(const f of results) assert.notEqual(f.opposite[target],target);
  }
  assert.equal(patterns.size,5);
  const ordered=netCoordinates([1,4,5,6,7,9]),swapped=netCoordinates([1,4,5,6,9,7]);
  assert.equal(foldNet(ordered).opposite[0],5);
  assert.equal(foldNet(swapped).opposite[0],4);
});

test('Solid Lab: stacks conserve hidden cubes, top views count occupied positions, not height',()=>{
  for(let input=0;input<4**6;input++) {
    const grid=[0,1].map(r=>[0,1,2].map(c=>Math.floor(input/4**(3*r+c))%4));
    const cubes=[];
    grid.forEach((row,r)=>row.forEach((n,c)=>{for(let z=0;z<n;z++) cubes.push([c,r,z]);}));
    assert.equal(cubeCount(grid),cubes.length);
    assert.equal(cubeCount(topView(grid)),new Set(cubes.map(([x,y])=>x+','+y)).size);
    assert.equal(frontView(grid).reduce((a,b)=>a+b,0),new Set(cubes.map(([x,,z])=>x+','+z)).size);
    assert.equal(layersOf(grid).reduce((a,b)=>a+b,0),cubes.length);
  }
  assert.deepEqual(layersOf(prism(3,2,4)),[6,6,6,6]);
  assert.deepEqual(layersOf([[3,3],[1,1]]),[4,2,2]);
});

test('Solid Lab: equal parallel sections are not enough to classify a cylinder as a prism',()=>{
  for(const height of [1,2,3]) {
    assert.deepEqual(cutFace('square',height),{face:'Square',scale:1,rightPrism:true});
    assert.deepEqual(cutFace('triangle',height),{face:'Triangle',scale:1,rightPrism:true});
    assert.deepEqual(cutFace('cylinder',height),{face:'Circle',scale:1,rightPrism:false});
    assert.deepEqual(cutFace('pyramid',height),{face:'Square',scale:[.75,.5,.25][height-1],rightPrism:false});
  }
});

test('Solid Lab: reachable layer targets and grade-level practice, no volume-as-capacity or invented ACARA codes',()=>{
  for(let year=3;year<=6;year++) {
    const links=mathsCoverage[year].filter(r=>r.games.includes('solid-lab'));
    assert.equal(links.length,1);
    assert.equal(links[0].status,'playable');
    assert.deepEqual(links[0].evidence,['AC9M'+year+'SP01']);
    for(const x of variants) {
      const tasks=makeSolidRound(year,()=>x);
      assert.equal(tasks.length,6);
      assert.ok(tasks[0].practice && tasks.slice(1).every(t=>!t.practice));
      if(year===3) assert.equal(tasks.filter(t=>t.kind==='feature').length,2);
      if(year===4) assert.equal(tasks.filter(t=>t.kind==='model').length,4);
      if(year===5) assert.deepEqual(new Set(tasks.filter(t=>t.kind==='panels').map(t=>t.name)),new Set(['tent','pyramid']));
      if(year===6) assert.deepEqual(tasks.slice(0,4).map(q=>q.name),['square','pyramid','triangle','cylinder']);
      for(const q of tasks) {
        if(q.kind==='model') assert.ok(q.plan.flat().every(h=>h>=0 && h<=3));
        if(q.kind==='layers') {
          assert.ok(q.h>=2 && q.h<=4);
          if(q.other) {
            assert.equal(year,6);
            assert.equal(cubeCount(prism(...q.other)),q.w*q.d*q.h);
            assert.notDeepEqual([...q.other].sort(),[q.w,q.d,q.h].sort());
          }
        }
      }
    }
  }
  assert.deepEqual(makeSolidRound(undefined,()=>.24),makeSolidRound(3,()=>.24));
});
