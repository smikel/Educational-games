import test from 'node:test';
import assert from 'node:assert/strict';
import {makeClockRound4} from '../dist/year4-maths.mjs';
import {makeDataRound} from '../dist/data-lab.mjs';

// These signatures represent information the child has to interpret. Neither
// answer order nor scenery increases the count. All 5 positions have enough
// distinct tasks to be used 200 times each in 100 ten-question rounds.
const timeSignatures = [
  q=>[q.start,q.end],q=>[q.length],q=>[q.start,q.length],
  q=>[q.end,q.length],q=>[q.start,q.end]
];
const dataSignatures = [
  q=>q.entries,q=>[q.counts,q.setKey],q=>[q.counts,q.step],
  q=>q.counts,q=>[...q.groups].sort((a,b)=>a.join().localeCompare(b.join()))
];
function signatures(generate,fingerprints) {
  let state=20261217;
  const rng=()=> (state=Math.imul(state,1664525)+1013904223>>>0)/2**32;
  const observed=fingerprints.map(()=>new Set());
  for(let i=0;i<20000;i++) {
    generate(rng).filter(q=>!q.practice).forEach((q,index)=>{
      observed[index].add(JSON.stringify(fingerprints[index](q)));
    });
  }
  return observed;
}

test('Year 4 clock has 200 per position without counting scenery or choices',()=>{
  const observed=signatures(makeClockRound4,timeSignatures);
  assert.ok(observed.every(bank=>bank.size>=200),observed.map(bank=>bank.size).join(', '));
  const distinctIntervals=new Set([...observed[0],...observed[4]]);
  assert.ok(distinctIntervals.size>=400);
});
test('Year 4 Data Lab has 200 per position with visible mathematical data differing',()=>{
  const observed=signatures(rng=>makeDataRound(4,rng),dataSignatures);
  assert.ok(observed.every(bank=>bank.size>=200),observed.map(bank=>bank.size).join(', '));
});
