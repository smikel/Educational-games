import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeDurationRound, splitDuration, checkDuration} from '../dist/clock-duration.mjs';
import {mathsCoverage} from '../dist/maths-coverage.mjs';

const bases={seconds:60,minutes:60,hours:24};
const comparisons=['Shorter','Same','Longer'];
let seed=3426;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
const rounds=[makeDurationRound(()=>0),makeDurationRound(()=>1-Number.EPSILON),
  ...Array.from({length:1000},()=>makeDurationRound(random))];

test('How long? covers one practice and five untimed challenges under the existing Clock Quest route',()=>{
  const time=mathsCoverage[3].filter(row=>row.games.includes('clock'));
  assert.deepEqual(time.map(row=>row.evidence),[['AC9M3M03'],['AC9M3M04']]);
  assert.ok(time.every(({status})=>status==='playable'));
  assert.match(time[0].practice,/How long\?/);
  assert.match(time[1].practice,/Clock hands/);
  for (const round of rounds) {
    assert.deepEqual(round.map(q=>q.kind),['timer','timer','timer','timer','plan','order']);
    assert.deepEqual(round.map(q=>!!q.practice),[true,false,false,false,false,false]);
    assert.deepEqual(round.slice(0,4).map(q=>q.unit),['seconds','seconds','minutes','hours']);
    assert.ok(round.every(q=>q.tip && q.why && q.prompt && q.story));
  }
});

test('Timer carries exactly at 60 seconds, 60 minutes and 24 hours, rather than using decimal time',()=>{
  for (const [unit,base] of Object.entries(bases)) {
    for (let i=0;i<=base*3;i++) {
      const {big,small}=splitDuration(i,unit);
      assert.ok(small>=0 && small<base);
      assert.equal(big*base+small,i);
    }
    for (const n of [-1,NaN,Infinity,1.1,{},'1']) assert.equal(splitDuration(n,unit),null);
  }
  assert.equal(splitDuration(100,'days'),null);
  assert.equal(splitDuration(0,'seconds').text,'0 seconds');
  assert.equal(splitDuration(61,'seconds').text,'1 minute 1 second');
  assert.equal(splitDuration(120,'minutes').text,'2 hours');
  assert.equal(splitDuration(42,'hours').text,'1 day 18 hours');
});

test('All timer variants are reachable in four jumps; every estimate and comparison is correct sometimes',()=>{
  for (const i of [0,1,2,3]) {
    const {unit}=rounds[0][i];
    const base=bases[unit];
    const step=base===24?[24,12,6,2]:[60,30,10,5];
    const times=new Set([0]);
    for (let n=0;n<4;n++) for (const t of Array.from(times)) for (const s of step) times.add(t+s);
    const estimates=new Set(),comparisonsSeen=new Set();
    for (const round of rounds) {
      const q=round[i];
      assert.equal(q.parts.length,2);
      assert.ok(q.parts.every(n=>Number.isInteger(n)&&n>0));
      const total=q.parts[0]+q.parts[1];
      assert.ok(total<=base*3 && times.has(total));
      const nearest=[...q.estimates].sort((a,b)=>Math.abs(a-total)-Math.abs(b-total));
      assert.deepEqual([...q.estimates].sort((a,b)=>a-b),[base/2,base,base*2]);
      assert.ok(Math.abs(nearest[0]-total)<Math.abs(nearest[1]-total),'no ambiguous ties');
      assert.equal(q.nearest,nearest[0]);
      assert.equal(q.total,total);
      assert.equal(q.compare,comparisons[Math.sign(total-base)+1]);
      estimates.add(q.nearest);
      comparisonsSeen.add(q.compare);
    }
    if (!i) continue;
    assert.deepEqual(estimates,new Set([base/2,base,base*2]));
    assert.deepEqual(comparisonsSeen,new Set(comparisons));
  }
});

test('An estimate alone or an exact timer with the wrong comparison cannot pass',()=>{
  const checked=new Set();
  for (const round of rounds) for (const q of round.slice(0,4)) {
    const key=q.unit+q.parts.join(',');
    if (checked.has(key)) continue;
    checked.add(key);
    const base=bases[q.unit], total=q.parts[0]+q.parts[1];
    for (let time=0;time<=base*3;time++) for (const estimate of q.estimates) for (const compare of comparisons) {
      const ok=estimate===q.nearest && time===total && compare===comparisons[Math.sign(total-base)+1];
      const result=checkDuration(q,{time,estimate,compare});
      assert.equal(result.ok,ok);
      if (!ok) assert.ok(result.message);
    }
    assert.ok(!checkDuration(q,{}).ok);
  }
  assert.equal(checked.size,15);
});

test('Both break plans accept the unique valid pair in either order, only with a correct conversion',()=>{
  for (const round of rounds.slice(0,2)) {
    const q=round[4];
    const seconds=60*q.limit;
    let solutions=0;
    for (let i=0;i<4;i++) for (let j=0;j<4;j++) for (const value of [60,90,120]) {
      const ok=i!==j && value===seconds && q.cards[i][1]+q.cards[j][1]===seconds;
      assert.equal(checkDuration(q,{picks:[i,j],seconds:value}).ok,ok);
      if (ok) solutions++;
    }
    assert.equal(solutions,2);
    for (const picks of [[],[0],[0,1,2],[0,-1],[0,4],[0,'2']]) assert.ok(!checkDuration(q,{picks,seconds}).ok);
  }
});

function permutations(values) {
  if (!values.length) return [[]];
  return values.flatMap(i=>permutations(values.filter(x=>x!==i)).map(rest=>[i,...rest]));
}

test('Every mixed-unit deck starts unsorted and accepts exactly one of all 24 possible orders',()=>{
  const all=permutations([0,1,2,3]);
  const scales={day:86400,hour:3600,minute:60,second:1};
  for (const round of rounds) {
    const q=round[5];
    const values=q.cards.map(([,n,unit])=>n*scales[unit]);
    assert.equal(new Set(values).size,4);
    const expected=Array.from(values.keys()).sort((a,b)=>values[a]-values[b]);
    assert.notDeepEqual(expected,[0,1,2,3]);
    assert.deepEqual(all.filter(picks=>checkDuration(q,{picks}).ok),[expected]);
    for (const picks of [[],[0,1,2],[0,1,2,2],[0,1,2,4]]) assert.ok(!checkDuration(q,{picks}).ok);
  }
});
