import test from 'node:test';
import assert from 'node:assert/strict';
import {makeRound, checkAnswer} from '../dist/math.mjs';
import {makeColumnRound} from '../dist/columns.mjs';
import {makePatternRound} from '../dist/pattern.mjs';
import {makeMatch} from '../dist/match.mjs';

test('the default maths rounds begin with early Stage 2 skills', () => {
  let state = 403;
  const random = () => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 2 ** 32);
  for (let i = 0; i < 1002; i++) {
    const rng = i === 0 ? () => 0 : i === 1 ? () => 0.999999 : random;
    const round = makeRound(undefined, rng);
    assert.deepEqual(round.map(q => q.op), ['+', '+', '−', '+', '−']);
    assert.equal(round[0].total, 20);
    assert.ok(round.every(q => !q.outer && q.total <= 99
      && new Set(q.choices).size === 4
      && q.choices.filter(c => checkAnswer(q, c).correct).length === 1));
    const columns = makeColumnRound(rng);
    assert.deepEqual(columns.map(q => q.steps.length), [2, 2, 2, 2, 3]);
    assert.deepEqual(columns.map(q => q.steps.map(s => s.entries.filter(e => e.slot === 'note').length)),
      [[0, 0], [1, 0], [0, 0], [2, 0], [0, 0, 0]]);
    for (const q of columns) {
      assert.equal(q.result, q.steps.reduce((sum, s) => sum + s.answer * 10 ** (2 - s.index), 0));
    }
    const patterns = makePatternRound(rng);
    assert.deepEqual(patterns.map(q => q.jumps[0]), [2, 5, 10, -5, -10]);
    for (const q of patterns) {
      assert.equal(new Set(q.choices).size, 4);
      assert.ok(q.choices.includes(q.answer));
      assert.ok(!q.choices.some(c => q.sequence.includes(c)));
      assert.equal(q.answer, q.sequence.at(-1) + q.jumps[0]);
    }
    assert.ok(makeMatch(undefined, rng).deck.every(card => !card.face.includes('×')));
  }
});
