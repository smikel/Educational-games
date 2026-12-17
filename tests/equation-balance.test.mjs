import assert from 'node:assert/strict';
import {test} from 'node:test';
import {makeBalanceRound, moveBalance, weighPans, checkBalance} from '../dist/equation-balance.mjs';
import {mathsCoverage} from '../dist/maths-coverage.mjs';

let seed=427;
const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
const rounds=[makeBalanceRound(()=>0),makeBalanceRound(()=>1-Number.EPSILON),
  ...Array.from({length:1000},()=>makeBalanceRound(rng))];

// Independent calculator: never use the scale to choose a test answer.
function calculate([a,b],op) {
  return {'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[op];
}
function trial(q,n) {
  return calculate(q.slot?[q.friendly,n]:[n,q.friendly],q.op);
}
function paths(q) {
  const moves=q.op==='+' || q.op==='−'?['−1','+1']:['Halve','Double'];
  const steps=new Map([[null,0]]);
  for (const [n,d] of steps) {
    for (const move of moves) {
      const next=moveBalance(q,n,move);
      if (next===null) continue;
      assert.ok(Number.isInteger(next) && next>0 && next<1000);
      const back=moveBalance(q,next,moves.find(x=>x!==move));
      assert.equal(back,n??q.source[q.slot]);
      if (!steps.has(next)) steps.set(next,d+1);
    }
  }
  steps.delete(null);
  return steps;
}

test('Year 4 gets digital strategy practice and unknowns, on the existing route',()=>{
  for (const code of ['AC9M4A01','AC9M4N06']) {
    const row=mathsCoverage[4].find(r=>r.evidence.includes(code));
    assert.equal(row.status,'playable');
    assert.equal(row.games[0],'maths');
  }
  for (const round of rounds) {
    assert.deepEqual(round.map(q=>!!q.practice),[true,false,false,false,false,false]);
    assert.deepEqual(round.map(q=>q.op),['+','+','−','−','×','÷']);
    assert.deepEqual(round.map(q=>!!q.reverse),[false,true,false,true,false,true]);
    assert.deepEqual(round.slice(0,4).map(q=>q.slot),[1,0,0,1]);
  }
});

test('One unknown balances both sides, reachable in at most four moves in every round',()=>{
  for (const round of rounds) for (const q of round) {
    const target=calculate(q.source,q.op);
    assert.ok(Number.isInteger(target) && target>0 && target<1000);
    const moves=paths(q);
    const solutions=[...moves.keys()].filter(n=>trial(q,n)===target);
    assert.equal(solutions.length,1);
    assert.ok(moves.get(solutions[0])<=4);
    assert.notEqual(solutions[0],q.source[q.slot]);
    assert.ok(checkBalance(q,solutions[0],target).ok);
    assert.ok(!checkBalance(q,solutions[0],target+1).ok);
    assert.equal(checkBalance(q,solutions[0],solutions[0]).ok,solutions[0]===target);
    assert.ok(!checkBalance(q,null,target).ok);
    for (const n of moves.keys()) {
      const v=trial(q,n);
      assert.ok(Number.isInteger(v) && v>0 && v<1000);
      const [left,right]=q.reverse?[v,target]:[target,v];
      const heavier=left===right?'equal':left>right?'left':'right';
      assert.deepEqual(weighPans(q,n),{left,right,heavier});
      assert.equal(checkBalance(q,n,target).ok,heavier==='equal');
    }
  }
});

test('Additive challenges exercise compensation and constant differences in both directions',()=>{
  const changes=[new Set(),new Set(),new Set()];
  for (const round of rounds) {
    for (const [i,q] of round.slice(1,4).entries()) {
      const start=q.source[q.slot];
      const delta=q.friendly-q.source[1-q.slot];
      changes[i].add(delta);
      const target=q.op==='+'?start-delta:start+delta;
      const decoy=q.op==='+'?start+delta:start-delta;
      assert.equal(q.friendly%100,0);
      assert.equal(weighPans(q,target).heavier,'equal');
      assert.notEqual(weighPans(q,decoy).heavier,'equal');
      assert.equal(moveBalance(q,start+5,'+1'),null);
      assert.equal(moveBalance(q,start-5,'−1'),null);
      assert.equal(moveBalance(q,start,'Double'),null);
    }
  }
  for (const seen of changes) assert.deepEqual(seen,new Set([-4,-3,-2,-1,1,2,3,4]));
});

test('×10 shortcut changes one factor each way; the exact share scales both together',()=>{
  const directions=new Set();
  for (const round of rounds) {
    const [product,share]=round.slice(-2);
    assert.equal(product.friendly,10);
    assert.equal(product.source[1],5);
    assert.equal(weighPans(product,product.source[0]/2).heavier,'equal');
    const k=share.friendly/share.source[1];
    directions.add(k);
    assert.equal(weighPans(share,k*share.source[0]).heavier,'equal');
    assert.notEqual(weighPans(share,share.source[0]/k).heavier,'equal');
    for (const q of [product,share]) {
      const [a]=q.source;
      assert.equal(moveBalance(q,null,'Halve'),a/2);
      assert.equal(moveBalance(q,null,'Double'),a*2);
      assert.equal(moveBalance(q,a/2,'Halve'),null);
      assert.equal(moveBalance(q,a*2,'Double'),null);
      assert.equal(moveBalance(q,a,'+1'),null);
    }
  }
  assert.deepEqual(directions,new Set([.5,2]));
});

test('Empty, fractional, stale and malformed entries do not pass',()=>{
  const q=rounds[0][0];
  assert.deepEqual(weighPans(q,null),{left:85,right:null,heavier:''});
  assert.ok(checkBalance(q,35,85).ok);
  for (const n of [null,'35',undefined,NaN,Infinity,35.5,{},[35]]) assert.ok(!checkBalance(q,n,85).ok);
  for (const n of [null,'85',undefined,NaN,Infinity,85.5,{},[85]]) assert.ok(!checkBalance(q,35,n).ok);
  assert.equal(moveBalance(q,35,'Reset'),null);
  assert.match(checkBalance(q,38,85).message,/Right is heavier/);
  assert.match(checkBalance(q,32,85).message,/Left is heavier/);
  assert.match(checkBalance(q,35,35).message,/just one side/);
});
