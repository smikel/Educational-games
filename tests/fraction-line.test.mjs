import assert from 'node:assert/strict';
import {test} from 'node:test';
import {makeFractionRound6,checkFractions6} from '../dist/fraction-line.mjs';
import {mathsCoverage} from '../dist/maths-coverage.mjs';

let seed=108;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
const rounds=[makeFractionRound6(()=>0),makeFractionRound6(()=>1-Number.EPSILON),
  ...Array.from({length:1000},()=>makeFractionRound6(random))];
const variants=new Map(rounds.flat().map(q=>[JSON.stringify(q),q]));
const lines=[...variants.values()].filter(q=>q.kind==='line');
const recipes=[...variants.values()].filter(q=>q.kind==='recipe');
const relations=['Before B','Same tick','After B'];

// Match a rational amount to an exact tick using cross products, without
// sharing rounding logic or calling the game to produce our expected answers.
function at([n,d],parts) {
  for (let i=1;i<=parts;i++) if (i*d===n*parts) return i;
  return null;
}
function* lists(length,bound) {
  if (length===0) {yield [];return;}
  for (const rest of lists(length-1,bound)) {
    for (let i=1;i<=bound;i++) yield [...rest,i];
  }
}

test('Year 6 adds a common line, a tie, a sum, a difference and a two-step recipe to Fraction Trail',()=>{
  for (const code of ['AC9M6N03','AC9M6N05']) {
    const row=mathsCoverage[6].find(r=>r.evidence.includes(code));
    assert.equal(row.status,'playable');
    assert.deepEqual(row.games,['fractions']);
  }
  assert.equal(lines.length,9);
  assert.equal(recipes.length,8);
  for (const round of rounds) {
    assert.deepEqual(round.map(q=>!!q.practice),[true,false,false,false,false,false]);
    assert.deepEqual(round.map(q=>q.kind),['line','line','line','recipe','recipe','recipe']);
    assert.deepEqual(round.slice(3).map(q=>q.actions),[['Start','Add'],['Start','Use'],['Start','Add','Use']]);
    const [,distinct,same]=round;
    assert.deepEqual(new Set(distinct.cards.map(([,d])=>d)),new Set([2,3,4]));
    assert.equal(new Set(distinct.cards.map(f=>at(f,distinct.parts))).size,3);
    assert.notDeepEqual(same.cards[0],same.cards[1]);
    assert.equal(at(same.cards[0],same.parts),at(same.cards[1],same.parts));
    assert.notEqual(at(same.cards[0],same.parts),at(same.cards[2],same.parts));
  }
});

test('A shared scale: only one of every possible pin arrangement works, including equivalent labels',()=>{
  for (const q of lines) {
    const {parts,cards}=q;
    const expected=cards.map(f=>at(f,parts));
    assert.ok(expected.every(n=>n>0 && n<parts));
    const [[a,b],[c,d]]=cards;
    const relation=relations[Math.sign(a*d-b*c)+1];
    const gap=Math.abs(expected[1]-expected[0]);
    let solutions=0;
    for (const values of lists(3,parts)) {
      const accepted=checkFractions6(q,{parts,values,relation,gap}).ok;
      assert.equal(accepted,values.every((n,i)=>n===expected[i]));
      if (accepted) solutions++;
    }
    assert.equal(solutions,1);
  }
});

test('Even with perfect pins, order and supporting jump count are both required',()=>{
  const seen=new Set();
  for (const q of lines) {
    const parts=q.parts;
    const values=q.cards.map(f=>at(f,parts));
    const [a,b]=values;
    const answer=a>b?'After B':a<b?'Before B':'Same tick';
    const distance=Math.abs(a-b);
    assert.ok(distance<=3);
    seen.add(answer);
    for (const relation of [...relations,undefined]) for (const gap of [0,1,2,3,undefined]) {
      assert.equal(checkFractions6(q,{parts,values,relation,gap}).ok,relation===answer && gap===distance);
    }
  }
  assert.deepEqual(seen,new Set(relations));
});

test('Each recipe has exactly one fitting cup scale and one valid set of renamed amounts and result',()=>{
  const denominators=new Set();
  for (const q of recipes) {
    assert.equal(new Set(q.choices).size,3);
    const matches=q.choices.filter(d=>q.cards.every(f=>at(f,d)!==null));
    assert.equal(matches.length,1);
    const [common]=matches;
    denominators.add(common);
    const expected=q.cards.map(f=>at(f,common));
    let result=0;
    expected.forEach((n,i)=>{
      result+=q.actions[i]==='Use'?-n:n;
      assert.ok(result>0 && result<=common,'no borrowing or overflow of the one-cup strip');
    });
    expected.push(result);
    let solutions=0;
    for (const parts of q.choices) for (const values of lists(q.cards.length+1,parts)) {
      const accepted=checkFractions6(q,{parts,values}).ok;
      assert.equal(accepted,parts===common && values.every((n,i)=>n===expected[i]));
      if (accepted) solutions++;
    }
    assert.equal(solutions,1);
  }
  assert.deepEqual(denominators,new Set([6,8,12]));
});

test('Malformed entries, a wrong scale and unreconciled sums fail with specific guidance',()=>{
  const [line,,,add]=rounds[0];
  const correct={parts:8,values:[6,4,2],relation:'After B',gap:2};
  assert.ok(checkFractions6(line,correct).ok);
  for (const values of [null,{},[],[6,4],[6,4,2,8],[6,'4',2],[6,4,2.2],[NaN,4,2]]) {
    assert.ok(!checkFractions6(line,{...correct,values}).ok);
  }
  assert.ok(!checkFractions6(line,{...correct,parts:4}).ok);
  assert.match(checkFractions6(add,{parts:4,values:[1,1,2]}).message,/different number/);
  assert.match(checkFractions6(add,{parts:12,values:[4,4,8]}).message,/Check 1\/4/);
  assert.match(checkFractions6(add,{parts:12,values:[4,3,8]}).message,/same size/);
  assert.ok(checkFractions6(add,{parts:12,values:[4,3,7]}).ok);
});
