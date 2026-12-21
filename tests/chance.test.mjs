import test from 'node:test';
import assert from 'node:assert/strict';
import {likelihood,makeChanceRound,runSpins,scoreExperiment} from '../dist/chance.mjs';
import {mathsCoverage} from '../dist/maths-coverage.mjs';

function randomSource(seed) {
  let state=seed;
  return () => (state=Math.imul(1664525,state)+1013904223>>>0)/2**32;
}
const count=(xs,target='star')=>xs.filter(x=>x===target).length;
function* rounds(year) {
  const random=randomSource(year);
  for (let i=0;i<1002;i++) {
    const rng=i===0 ? ()=>0 : i===1 ? ()=>.99999999 : random;
    const round=makeChanceRound(year,rng);
    assert.deepEqual(round.map(q=>Boolean(q.practice)),[true,...Array(year===4?10:5).fill(false)]);
    for (const q of round.filter(q=>q.kind!=='field')) assert.ok(q.wheel.length>=4 && q.wheel.length<=8);
    yield round;
  }
}

test('All four maths indexes include the national year descriptors and honest practice labels',()=>{
  // Maxima by strand from the year-specific AC v9 alignment documents.
  const limits={3:[7,3,6,2,3,2],4:[9,2,4,3,3,2],5:[10,2,4,3,3,2],6:[9,3,4,3,3,2]};
  const strands=['N','A','M','SP','ST','P'];
  const ids=new Set();
  for (const year of [3,4,5,6]) {
    const rows=mathsCoverage[year];
    const expected=limits[year].flatMap((max,i)=>Array.from({length:max},(_,j)=>
      'AC9M'+year+strands[i]+String(j+1).padStart(2,'0')));
    assert.deepEqual([...new Set(rows.flatMap(r=>r.evidence))].sort(),expected.sort());
    for (const row of rows) {
      assert.ok(!ids.has(row.id) && row.practice && row.concept && row.strand);
      ids.add(row.id);
      assert.ok(['playable','partial','gap','together'].includes(row.status));
      if (row.status==='playable') assert.ok(row.games.length);
      if (row.status==='together'||row.status==='gap') assert.deepEqual(row.games,[]);
    }
    const chance=rows.filter(row=>row.strand==='Probability');
    assert.deepEqual(chance.flatMap(row=>row.evidence).sort(),['AC9M'+year+'P01','AC9M'+year+'P02']);
    assert.ok(chance.every(row=>row.status==='playable' && row.games.includes('chance')));
  }
});

test('Year 3 distinguishes zero, one, half, likely and unlikely; spin records are not forced to balance',()=>{
  assert.deepEqual([0,1,2,3,4].map(n=>likelihood(n,4)),['Impossible','Unlikely','Even chance','Likely','Certain']);
  for (const [demo,first,second,explain,tally,compare] of rounds(3)) {
    assert.equal(demo.answer,'Likely');
    assert.deepEqual([count(first.wheel),count(second.wheel)].sort(),[0,4]);
    assert.equal(explain.reason,true);
    assert.equal(explain.answer,count(explain.wheel)>2?'Likely':'Unlikely');
    assert.deepEqual(tally.batches,[6]);
    assert.deepEqual(compare.batches,[6,6]);
  }
  for (const fixed of [0,.99999]) {
    const draws=runSpins(['star','heart'],1000,()=>fixed);
    assert.equal(draws.length,1000);
    assert.ok(draws.every(index=>index===(fixed===0?0:1)));
  }
  const wheel=['a','b','c','d'];
  const boundary=[0,.24999,.25,.5,.75,.9999];
  assert.deepEqual(runSpins(wheel,6,()=>boundary.shift()),[0,0,1,2,3,3]);
  assert.deepEqual(wheel,['a','b','c','d']);
});

test('Year 4 ranking is strict; only the draw with replacement restores the original probability',()=>{
  const labels=new Set();
  for (const [demo,sort,keep,returnIt,compare,independent] of rounds(4)) {
    for(const q of [demo,sort]) {
      const totals=q.answer.map(k=>count(q.wheel,k));
      assert.equal(new Set(q.answer).size,3);
      assert.ok(totals[0]<totals[1] && totals[1]<totals[2]);
    }
    for (const q of [keep,returnIt]) {
      const before=count(q.wheel)/q.wheel.length;
      const after=q.wheel.slice();
      if (!q.replace) after.splice(after.indexOf(q.removed),1);
      const next=count(after)/after.length;
      assert.equal(q.answer,next===before?'No change':next<before?'Less likely':'More likely');
      labels.add(q.answer);
    }
    assert.deepEqual(compare.batches,[6,6]);
    assert.deepEqual(scoreExperiment(independent,[{stars:8,total:8}]),['No change']);
  }
  assert.equal(labels.size,3);
});

test('Year 5 and 6 spinner designs are reachable; numeric scales and expectations agree',()=>{
  for(const [demo,outcomes,build,frequent,estimate,fair] of rounds(5)){
    for(const q of [demo,outcomes]) assert.deepEqual(new Set(q.wheel),new Set(q.answer));
    assert.equal(build.answer*2,build.wheel.length);
    assert.notEqual(count(build.wheel),build.answer);
    assert.equal(count(frequent.wheel),2);
    assert.notEqual(count(estimate.wheel),2);
    for(const n of [0,6,12]) {
      const result=scoreExperiment(fair,[{stars:n,total:12}]);
      assert.deepEqual(result,[count(fair.wheel)===2?'Equal chances':'Unequal chances']);
    }
  }
  for(const [demo,match,build,expected,diff,closest] of rounds(6)){
    for(const q of [demo,match]){
      const [f,d,p]=q.answer;
      const [a,b]=f.split('/').map(Number);
      const chance=count(q.wheel)/q.wheel.length;
      assert.equal(a/b,chance);
      assert.equal(Number(d),chance);
      assert.equal(parseInt(p,10),100*chance);
    }
    assert.ok([.25,.75].includes(build.answer/build.wheel.length));
    assert.notEqual(build.answer,count(build.wheel));
    assert.equal(expected.answer*expected.wheel.length,expected.spins*count(expected.wheel));
    assert.deepEqual(diff.batches,[20,80]);
    assert.deepEqual(closest.batches,[10,90,900]);
  }
});

test('All counts and ties are marked from actual records, including an atypical larger run',()=>{
  for(let i=0;i<=6;i++){
    assert.deepEqual(scoreExperiment({kind:'tally',wheel:['star','heart']},[{stars:i,total:6}]),[i]);
    for(let j=0;j<=6;j++){
      const result=scoreExperiment({kind:'compare',wheel:['star','heart']},[{stars:i,total:6},{stars:j,total:6}]);
      assert.deepEqual(result,[i===j?'Same count':i>j?'First':'Second']);
    }
  }
  for(let i=0;i<=20;i++){
    assert.deepEqual(scoreExperiment({kind:'frequent',wheel:['star','heart']},[{stars:i,total:20}]),[i===10?'Tie':i>10?'Star':'Heart']);
    assert.deepEqual(scoreExperiment({kind:'estimate',wheel:['star','heart']},[{stars:i,total:20}]),[i]);
  }
  const q={kind:'closest',wheel:['star','heart','star','heart']};
  const run=(a,b,c)=>[{stars:a,total:10},{stars:b,total:100},{stars:c,total:1000}];
  assert.deepEqual(scoreExperiment(q,run(5,50,500)),[10,100,1000]);
  assert.deepEqual(scoreExperiment(q,run(5,51,530)),[10]);
  assert.deepEqual(scoreExperiment(q,run(6,49,510)),[100,1000]);
  for(let i=0;i<=100;i++) {
    assert.deepEqual(scoreExperiment({...q,kind:'difference'},[{stars:i,total:100}]),[i<50?'Fewer':i>50?'More':'Same']);
  }
  const rng=randomSource(57);
  for(let i=0;i<500;i++){
    const task=makeChanceRound(6,rng).at(-1);
    const draws=runSpins(task.wheel,1000,rng).map(index=>task.wheel[index]);
    const records=[10,100,1000].map(total=>({stars:count(draws.slice(0,total)),total}));
    const errors=records.map(r=>Math.abs(r.stars/r.total-count(task.wheel)/task.wheel.length));
    const best=records.filter((r,i)=>errors[i]-Math.min(...errors)<1e-10);
    assert.deepEqual(scoreExperiment(task,records),best.map(r=>r.total));
  }
});

test('Year 4 replays 100 ten-question rounds with distinct visible decisions, not just shuffled choices',async()=>{
  const {fieldDetails}=await import('../dist/chance-field.mjs');
  const {createFreshRounds}=await import('../dist/practice-round.mjs');
  for(const seed of [4,16,138]){
    const rng=randomSource(seed),stored=new Map(),seen=new Set();
    for(let round=0;round<100;round++){
      // A new storage wrapper each round forces persisted reads rather than the in-memory cache.
      const storage={getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v)};
      const tasks=createFreshRounds('chance:4',{storage})(()=>makeChanceRound(4,rng)).filter(q=>!q.practice);
      assert.equal(tasks.length,10);
      for(const q of tasks){
        let key=JSON.stringify(q);
        if(q.kind==='field'){
          const {rows,prompt,answer,options}=fieldDetails(q);
          key=JSON.stringify([prompt,rows]);
          assert.ok(options.includes(answer));
          if(q.type==='remove'||q.type==='add'){
            const dir=(q.type==='remove'?-1:1)*(q.red*q.b-q.blue*q.a);
            assert.equal(answer,dir===0?'No change':dir>0?'More likely':'Less likely');
          }
        }
        assert.ok(!seen.has(key),key);seen.add(key);
      }
    }
    assert.equal(seen.size,1000);
  }
});
