import test from 'node:test';
import assert from 'node:assert/strict';
import {makeMachineRound,runMachine,checkMachine,inspectTrial} from '../dist/number-machines.mjs';
import {practiceRound} from '../dist/practice-round.mjs';
import {mathsCoverage} from '../dist/maths-coverage.mjs';
import {mathsScopeGaps} from '../dist/maths-curriculum-inventory.mjs';

const years = [3,4,5,6];
const fixed = (year,seed=0) => makeMachineRound(year,()=>seed);
const outputs = (q,blocks) => runMachine(q,blocks).map(row=>row.out);
const gate = yes => yes ? 'Pass' : 'Stop';
function random(seed) {
  let state = seed;
  return () => ((state = (Math.imul(1664525,state)+1013904223) >>> 0) / 4294967296);
}

test('Four years of distinct guided and independent rounds; backwards-compatible default', () => {
  for (const year of years) {
    const round = fixed(year);
    assert.deepEqual(round.map(q=>q.practice),[true,false,false,false,false,false]);
    assert.ok(round[0].coach && round.slice(1).every(q=>!q.coach));
    assert.ok(round.every(q=>q.why && q.tip && q.prompt && q.wiring));
    assert.equal(new Set(round.map(q=>q.prompt + q.wiring + q.goal.map(g=>g.out))).size,6);
  }
  for (const year of [undefined,null,2,7,'5']) assert.equal(fixed(year)[0].prompt,fixed(3)[0].prompt);
});

test('Exhaust every two-block program across 252 rounds per year: unique fit, both branches, unseen prediction and reason', () => {
  for (const y of years) for (let n=0; n<252; n++) {
    const rng = n===0 ? ()=>0 : n===1 ? ()=>0.99999999 : random(n);
    for (const q of makeMachineRound(y,rng)) {
      assert.equal(q.goal.length,4);
      assert.ok(!q.goal.some(g=>g.input===q.last));
      if (q.kind==='loop') assert.deepEqual(new Set(q.goal.map(r=>r.via)),new Set(['Yes','No']));
      if (['gate','sieve'].includes(q.kind)) assert.deepEqual(new Set(q.goal.map(r=>r.out)),new Set(['Pass','Stop']));
      assert.ok(q.choices.length>=2 && q.choices.length<=3);
      assert.equal(new Set(q.choices).size,q.choices.length);
      assert.ok(q.choices.includes(q.prediction));
      assert.equal(new Set(q.reasons).size,2);
      let good=0;
      for (const a of q.slots[0].values) for (const b of q.slots[1].values) {
        const blocks=[a,b], trace=runMachine(q,blocks);
        const ok=trace.every((r,i)=>r.out===q.goal[i].out);
        for (const r of trace) {
          if (typeof r.out==='number') assert.ok(Number.isFinite(r.out) && r.out>=0);
          else assert.ok(['Pass','Stop'].includes(r.out));
        }
        const result=checkMachine(q,blocks,q.prediction,q.reason);
        assert.equal(result.ok,ok);
        if (ok) {
          good++;
          assert.equal(q.step(q.last,a,b).out,q.prediction);
          for (const choice of q.choices) for (const why of q.reasons) {
            assert.equal(checkMachine(q,blocks,choice,why).ok,choice===q.prediction && why===q.reason);
          }
        } else {
          assert.ok(result.message.startsWith('Row ' + (1 + trace.findIndex((r,i)=>r.out!==q.goal[i].out)) + ':'));
        }
      }
      assert.equal(good,1,q.prompt);
    }
  }
});

test('Reject missing, extra and unrecognised blocks, predictions and explanations', () => {
  const q = fixed(3)[0];
  for (const blocks of [undefined,null,'Pass',[],['0'],['1','Pass'],['0','Pass','Stop'],['0',false]]) {
    assert.equal(runMachine(q,blocks),null);
    assert.equal(checkMachine(q,blocks,q.prediction,q.reason).ok,false);
  }
  assert.equal(checkMachine(q,['0 or 5','Pass'],null,q.reason).ok,false);
  assert.equal(checkMachine(q,['0 or 5','Pass'],'Pass',null).ok,false);
});

test('Year 3: both exits work on the full decade cycle, including zero and larger numbers', () => {
  const questions=fixed(3);
  for (let n=0; n<=250; n++) {
    assert.equal(questions[0].step(n,'0 or 5','Pass').out,gate(n%5===0));
    assert.equal(questions[1].step(n,'0 2 4 6 8','Pass').out,gate(Math.floor(n/2)*2===n));
    assert.equal(questions[3].step(n,'0','Stop').out,gate(n%10!==0));
    assert.equal(questions[5].step(n,'0 or 5','Stop').out,gate(n%5!==0));
  }
});

test('Real feedback: a wrong branch changes subsequent inputs; corrected rerun starts afresh', () => {
  const q=fixed(3)[2];
  assert.deepEqual(outputs(q,['+1','×2']),[3,4,5,6]);
  assert.deepEqual(outputs(q,['+2','×2']),[4,6,8,16]);
  assert.deepEqual(q.goal.map(r=>r.input),[2,4,6,8]);
  assert.equal(q.prediction,32);
  assert.deepEqual(outputs(fixed(3)[4],['×2','+2']),[4,8,10,12]);
});

test('Year 4: ones, alternating odd jumps, and products match independent pair counts', () => {
  const q=fixed(4);
  for (let n=1;n<=100;n++) {
    const odd=(n&1)===1;
    assert.equal(q[1].step(n,'0 2 4 6 8','Stop').out,gate(odd));
    assert.equal(q[2].step(n,'+3','+5').out%2,odd?0:1);
    assert.equal(q[3].step(n,'+3','×2').out,odd?2*n:n+3);
    assert.equal(q[5].step(n,'+3','×3').out%2,n<11?Number(!odd):Number(odd));
  }
  assert.deepEqual(outputs(q[4],['×3','+4']),[9,13,17,21]);
});

test('Year 5: AND and inclusive OR differ at single matches; remove full tens', () => {
  const q=fixed(5);
  for (let n=1;n<=120;n++) {
    assert.equal(q[0].step(n,'Multiple of 3','Both').out,gate(n%6===0));
    assert.equal(q[1].step(n,'Multiple of 4','Both').out,gate(n%12===0));
    assert.equal(q[2].step(n,'Factor of 36','Both').out,gate([1,2,3,4,6,12].includes(n)));
    assert.equal(q[3].step(n,'Multiple of 6','At least one').out,gate([0,4,6,8].includes(n%12)));
    assert.equal(q[4].step(n,'Multiple of 10','A but not B').out,gate(n%10===5));
    assert.equal(q[5].step(n,'Multiple of 3','Both').out,gate([3,6,9,12,18,36].includes(n)));
  }
  assert.deepEqual(outputs(fixed(5,0.99)[5],['Multiple of 4','Both']),['Stop','Pass','Stop','Pass']);
});

test('Year 6: quarter tiles change step exactly at one; doubling grows faster than adding two', () => {
  const q=fixed(6);
  assert.equal(q[1].tiles,true);
  assert.deepEqual(outputs(q[1],['+1/4','+2/4']).map(x=>x*4),[2,3,4,6]);
  assert.equal(q[1].step(1,'+1/4','+2/4').out,1.5);
  assert.deepEqual(outputs(q[2],['+1.25','×2']),[1.5,2.75,5.5,11]);
  assert.deepEqual(outputs(q[3],['×2','+2']),[4,8,10,12]);
  assert.deepEqual(outputs(q[3],['×2','×2']),[4,8,16,32]);
});

test('Both Year 6 inverse checks recover the same key for every input, including the unseen example', () => {
  for (const seed of [0,0.49,0.9999]) {
    const [, , , , add,sub]=fixed(6,seed);
    const key=2+Math.floor(seed*3);
    for (const {input,out} of [...add.goal,{input:add.last,out:add.prediction}]) assert.equal(out/3-input,key);
    for (const {input,out} of [...sub.goal,{input:sub.last,out:sub.prediction}]) assert.equal(input-2*out,2*key);
    assert.equal(checkMachine(add,['Multiply by 3',key],add.prediction,add.reason).ok,false);
    assert.equal(checkMachine(sub,['Divide by 2',key*2],sub.prediction,sub.reason).ok,false);
  }
});

test('Skill links advertise only reviewed practice; scope notes retain limitations', () => {
  const official=['AC9M3N07','AC9M4N02','AC9M4N09','AC9M5N02','AC9M5N10','AC9M6A01','AC9M6A02','AC9M6A03'];
  const links=Object.values(mathsCoverage).flat().filter(r=>r.games.includes('number-machines'));
  assert.deepEqual(links.flatMap(r=>r.evidence),official);
  assert.ok(links.every(r=>r.status==='playable' && r.practice));
  for (const code of official.filter(c=>c!=='AC9M5N02')) assert.ok(mathsScopeGaps[Number(code[4])].some(([id])=>id===code));
});


test('Pocket Robot exposes the actual selected rule and result, not the answer', () => {
  const [gate, , loop] = fixed(3);
  const wrong = runMachine(gate,['0','Pass']);
  assert.deepEqual(inspectTrial(gate,['0','Pass'],wrong,0),{
    input:'5',path:'Other digit',operation:'Match 0',output:'Stop',goal:'Pass',matches:false,
  });
  assert.equal(inspectTrial(gate,['0','Pass'],wrong,2).path,'Digit matches');
  assert.equal(inspectTrial(gate,['0','Pass'],wrong,2).matches,true);
  const right = runMachine(gate,['0 or 5','Pass']);
  assert.equal(inspectTrial(gate,['0 or 5','Pass'],right,0).output,'Pass');
  assert.equal(inspectTrial(gate,['0 or 5','Pass'],right,4),null);
  assert.equal(inspectTrial(gate,['0 or 5','Pass'],null,0),null);
  const failed = runMachine(loop,['+1','×2']);
  assert.deepEqual(inspectTrial(loop,['+1','×2'],failed,2),{
    input:'4',path:'Yes branch',operation:'+1',output:'5',goal:'8',matches:false,
  });
  const success = runMachine(loop,['+2','×2']);
  assert.deepEqual(inspectTrial(loop,['+2','×2'],success,3),{
    input:'8',path:'No branch',operation:'×2',output:'16',goal:'16',matches:true,
  });
});

test('Robot explains filters, real operation order and quarter tiles', () => {
  const [sieve] = fixed(5);
  const r = runMachine(sieve,['Multiple of 3','Both']);
  assert.deepEqual(inspectTrial(sieve,['Multiple of 3','Both'],r,1),{
    input:'3',path:'Only test B',operation:'Pass if: Both',output:'Stop',goal:'Stop',matches:true,
  });
  const [,tile,,,add,sub] = fixed(6);
  const tiles = runMachine(tile,['+1/4','+2/4']);
  assert.equal(inspectTrial(tile,['+1/4','+2/4'],tiles,3).output,'6/4');
  const addWrong = runMachine(add,['Multiply by 3',2]);
  assert.deepEqual(inspectTrial(add,['Multiply by 3',2],addWrong,0), {
    input:'4',path:'×3 → 12 → +2',operation:'Two steps',output:'14',goal:'18',matches:false,
  });
  const subRight = runMachine(sub,['Subtract □',4]);
  assert.equal(inspectTrial(sub,['Subtract □',4],subRight,0).path,'−4 → 14 → ÷2');
});

test('The robot uses one warm-up and ten scored challenges in every year', () => {
  for (const year of years) for (const seed of [0,.99999999, .61]) {
    const round = practiceRound(()=>fixed(year,seed));
    assert.equal(round.filter(q=>q.practice).length,1);
    assert.equal(round.filter(q=>!q.practice).length,10);
    for (const q of round) {
      assert.ok(q.goal.length===4 && (q.coach!==null)===q.practice);
    }
  }
});
