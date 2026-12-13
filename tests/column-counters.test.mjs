import test from 'node:test';
import assert from 'node:assert/strict';
import {buildColumnProblem, makeColumnRound} from '../dist/columns.mjs';
import {counterStart,counterActions,counterTotal,moveCounters,describeBox} from '../dist/column-counters.mjs';

test('grouping ten ones or tens moves one counter left without changing value', () => {
  const q = buildColumnProblem(378,'+',246);
  const ones = q.steps[0], a = counterStart(q,ones);
  assert.deepEqual(a,[3,7,14]);
  assert.equal(moveCounters(q,ones,a,false,'take'),null);
  const moved = moveCounters(q,ones,a,false,'bundle');
  assert.deepEqual(moved.counts,[3,8,4]);
  assert.equal(counterTotal(moved.counts),counterTotal(a));
  assert.equal(moveCounters(q,ones,moved.counts,false,'bundle'),null);
  const tens = q.steps[1], b = counterStart(q,tens);
  assert.deepEqual(b,[3,12,0]);
  assert.deepEqual(moveCounters(q,tens,b,false,'bundle').counts,[4,2,0]);
});

test('split across zero: hundred to ten to one, then take away in the current place', () => {
  const q = buildColumnProblem(407,'−',168), s = q.steps[0];
  const initial = counterStart(q,s);
  assert.deepEqual(initial,[4,0,7]);
  assert.match(counterActions(q,s,initial,false)[0].label,/Split 1 hundred/);
  assert.equal(moveCounters(q,s,initial,false,'take'),null);
  const a = moveCounters(q,s,initial,false,'split');
  const b = moveCounters(q,s,a.counts,a.taken,'split');
  assert.deepEqual(a.counts,[3,10,7]);
  assert.deepEqual(b.counts,[3,9,17]);
  assert.equal(counterTotal(initial),counterTotal(a.counts));
  assert.equal(counterTotal(b.counts),q.top);
  const c = moveCounters(q,s,b.counts,b.taken,'take');
  assert.deepEqual(c.counts,[3,9,9]);
  assert.equal(counterActions(q,s,c.counts,c.taken).length,0);
});

test('generated counter rounds produce the paper answer and pay no attention to unchecked input', () => {
  let state = 583241;
  const random = () => ((state = (Math.imul(state,1664525)+1013904223)>>>0) / 2**32);
  for (const mode of ['year3','extension']) {
    for (let round=0; round<500; round++) {
      for (const q of makeColumnRound(random,mode)) for (const s of q.steps) {
        let counts = counterStart(q,s), taken = false;
        for (let n=0; n<3; n++) {
          const [action] = counterActions(q,s,counts,taken);
          if (!action) break;
          const before = counterTotal(counts);
          const result = moveCounters(q,s,counts,taken,action.id);
          counts = result.counts;
          taken = result.taken;
          if (action.id!=='take') assert.equal(counterTotal(counts),before);
        }
        assert.equal(counts[s.index],s.answer);
        assert.ok(s.entries.every(field=>describeBox(q,s,field)));
      }
    }
  }
});
