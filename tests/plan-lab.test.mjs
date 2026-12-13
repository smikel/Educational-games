import test from 'node:test';
import assert from 'node:assert/strict';
import {coinTotal,coinValues,decimalText,decisionFor,makePlanRound,parseAnswer,roundedValues,solvePlan,validPiles} from '../dist/plan-lab.mjs';
import {mathsCoverage} from '../dist/maths-coverage.mjs';

function samples(year) {
  let seed=912;
  const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return [makePlanRound(year,()=>0),makePlanRound(year,()=>.999999),
          ...Array.from({length:128},()=>makePlanRound(year,rng))];
}
function signature(q) {
  return [q.ops?.join('')||q.kind,q.estimate??'c',q.exact,decisionFor(q)?.correct??'two piles'].join('|');
}
test('Plan Lab: worked and independent fair examples match exact, estimated and contextual results',()=>{
  const expected={
    3:['+|30|32|Yes','collection|30|34|No','−|20|24|No','×|40|36|Too high','coins|c|135|two piles','−|30|35|Yes'],
    4:['+|60|62|Yes','−|50|49|No','×|120|112|Too high','÷|30|31|Too low','−|40|36|Yes','×|100|95|Estimate only'],
    5:['×+|90|81|No','×+|170|156|Reserve enough','−÷|40|39|Too high','×−|130|115|No','×+|130|141|Yes','×+|160|184|Exact only'],
    6:['+|3000|3750|Yes','−|3000|2525|No','+|10000|10025|Too low','−|10000|9875|No','+|4000|3975|No','−|700|665|Too high']
  };
  for(const year of [3,4,5,6]) {
    const round=makePlanRound(year,()=>0);
    assert.deepEqual(round.map(signature),expected[year]);
  }
  assert.deepEqual(makePlanRound(undefined,()=>.82),makePlanRound(3,()=>.82));
});

test('Plan Lab: dollars and cents have multiple independent solutions; reordered coins do not count twice',()=>{
  assert.deepEqual(coinValues,[100,50,20,10,5]);
  const options=[];
  function enumerate(pile,start) {
    if(pile.length>8||coinTotal(pile)>140) return;
    options.push(pile);
    for(let i=start;i<coinValues.length;i++) enumerate([...pile,coinValues[i]],i);
  }
  enumerate([],0);
  for(const target of [135,140]) {
    const solutions=options.filter(p=>coinTotal(p)===target);
    assert.ok(solutions.length>=3);
    for(const [i,first] of solutions.entries()) {
      assert.equal(validPiles([first,[...first].reverse()],target),false);
      for(const [j,second] of solutions.entries()) assert.equal(validPiles([first,second],target),i!==j);
    }
  }
  assert.equal(validPiles([[100,35],[100,20,10,5]],135),false);
  assert.equal(validPiles([[100,20,20],[100,...Array(8).fill(5)]],140),false);
  for(const round of samples(3)) {
    const [_,stars,,,coins,change]=round;
    assert.ok(coins.choices.includes(coins.exact));
    assert.ok(options.some(p=>coinTotal(p)===change.exact));
    assert.equal(change.values[1]+change.exact,100);
    assert.equal(Math.round(stars.exact/10)*10,stars.estimate);
    assert.equal(new Set(Array.from({length:stars.exact},(_,i)=>(i*17+9)%60)).size,stars.exact);
  }
});

test('Plan Lab: exact integer thousandths survive display and entry; no rounding or partial inputs',()=>{
  for(let n=0;n<=20000;n++) assert.equal(parseAnswer(decimalText(n),true),n);
  for(const text of ['', '.', '.375','3.','3.5555','1e4','+7.4','7,4','-1.2',' ']) assert.equal(parseAnswer(text,true),null);
  assert.equal(parseAnswer('1.5',false),null);
  assert.equal(parseAnswer('1.050',true),1050);
  assert.equal(parseAnswer('0.001',true),1);
  for(const round of samples(6)) {
    assert.ok(round.some(q=>q.ops[0]==='+') && round.some(q=>q.ops[0]==='−'));
    for(const q of round) {
      assert.ok(q.decimal);
      assert.ok(Math.abs(q.offset)===1);
      const [a,b]=q.values.map(decimalText);
      assert.notEqual(a.split('.')[1].length,b.split('.')[1].length);
      let precise=q.values[0]+(q.ops[0]==='+'?1:-1)*q.values[1];
      assert.equal(q.exact,precise);
      assert.ok(q.exact>0&&q.exact<100000);
      assert.ok([100,1000].includes(q.step));
    }
  }
});

test('Plan Lab: rounding respects fixed group counts, compatible division, and distinct estimate choices',()=>{
  for(const year of [3,4,5,6]) for(const round of samples(year)) for(const q of round) {
    assert.equal(new Set(q.choices).size,3);
    assert.ok(q.choices.every(c=>Number.isInteger(c)&&c>=0));
    if(q.kind!=='plan') continue;
    const rounded=roundedValues(q);
    assert.equal(q.ops.length,q.values.length-1);
    assert.ok(q.choices.includes(q.estimate));
    assert.equal(solvePlan(rounded,q.ops),q.estimate);
    assert.ok(Number.isInteger(q.exact));
    for(const [i,value] of q.values.entries()) {
      if(i===q.fixed) assert.equal(rounded[i],value);
      else {
        assert.equal(rounded[i]%q.step,0);
        assert.ok(Math.abs(rounded[i]-value)<=(q.roundUp?q.step:q.step/2));
        if(q.roundUp) assert.ok(rounded[i]>=value);
      }
    }
    const ops=['+','−','×','÷'];
    const combinations=q.ops.length===1?ops.map(a=>[a]):ops.flatMap(a=>ops.map(b=>[a,b]));
    const values=q.decimal?q.values.map(n=>n/1000):q.values;
    const exact=q.decimal?q.exact/1000:q.exact;
    const matches=combinations.filter(symbols=>Math.abs(solvePlan(values,symbols)-exact)<1e-9);
    assert.deepEqual(matches,[q.ops]);
    assert.ok(decisionFor(q).choices.includes(decisionFor(q).correct));
  }
});

test('Plan Lab: the budget check deliberately contrasts estimates and bills on opposite sides of a limit',()=>{
  const decisions=new Set();
  for(const round of samples(4)) {
    const q=round[5];
    assert.notEqual(q.exact>q.budget,q.estimate>q.budget);
    const answer=decisionFor(q).correct;
    assert.equal(answer,q.exact>q.budget?'Exact only':'Estimate only');
    decisions.add(answer);
  }
  assert.equal(decisions.size,2);
  for(const round of samples(5)) {
    assert.ok(round.every(q=>q.values.length===3));
    const reserve=round[1];
    assert.ok(reserve.roundUp&&reserve.estimate>reserve.exact);
    assert.ok(reserve.estimate>=Math.ceil(reserve.exact/10)*10);
  }
  for(const [cost,guess,expected] of [[10,10,'Neither'],[11,9,'Exact only'],[10,11,'Estimate only'],[11,11,'Both']]) {
    assert.equal(decisionFor({budget:10,unit:'$',estimate:guess,exact:cost}).correct,expected);
  }
});

test('Plan Lab: eight targeted rows, no guessing at other maths outcomes or displacing Garden Market',()=>{
  const codes={3:['AC9M3N05','AC9M3N06','AC9M3M06'],4:['AC9M4N07','AC9M4N08'],5:['AC9M5N08','AC9M5N09'],6:['AC9M6N04']};
  for(const year of [3,4,5,6]) {
    const rows=mathsCoverage[year].filter(r=>r.games.includes('plan-lab'));
    assert.deepEqual(rows.flatMap(r=>r.evidence),codes[year]);
    assert.ok(rows.every(r=>r.status==='playable'));
    for(const round of samples(year)) {
      assert.equal(round.length,6);
      assert.ok(round[0].practice&&round[0].guide);
      assert.ok(round.slice(1).every(q=>!q.practice));
      if(year===3) assert.deepEqual(round.map(q=>q.kind),['plan','collection','plan','plan','coins','plan']);
    }
  }
  assert.ok(mathsCoverage[6].find(r=>r.id==='m6-decimal-add').games.includes('market'));
});
