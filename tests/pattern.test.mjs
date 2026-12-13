import test from 'node:test';
import assert from 'node:assert/strict';
import { makePatternRound, patternHint } from '../dist/pattern.mjs';

test('the six numbers follow one taught rule, with one matching choice', () => {
  let seed = 8;
  const rng = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32);
  const slots = new Set();
  for (let r = 0; r < 1002; r++) {
    const round = makePatternRound(r === 0 ? () => 0 : r === 1 ? () => 0.9999999 : rng, 'extension');
    assert.deepEqual(round.map(q => q.kind), ['up', 'down', 'growing', 'double', 'alternate']);
    for (const q of round) {
      const {sequence, choices, answer} = q;
      assert.equal(sequence.length, 5);
      assert.equal(choices.length, 4);
      assert.equal(new Set(choices).size, 4);
      assert.equal(choices.filter(value => value === answer).length, 1);
      assert.ok(choices.every(value => !sequence.includes(value)));
      const all = [...sequence, answer];
      assert.ok([...all, ...choices].every(x => Number.isInteger(x) && x > 0 && x <= 80));
      const jumps = all.slice(1).map((n, i) => n - all[i]);
      if (q.kind === 'double') {
        assert.ok(all.slice(1).every((n, i) => n === all[i] * 2));
      } else if (q.kind === 'growing') {
        assert.ok([2, 3].includes(jumps[0]));
        assert.ok(jumps.every((n, i) => n === jumps[0] * (i + 1)));
        assert.equal(q.fact, sequence[4] + ' + ' + jumps[4] + ' = ' + answer);
        assert.match(patternHint(q), /bigger/);
      } else if (q.kind === 'alternate') {
        assert.notEqual(jumps[0], jumps[1]);
        assert.ok(jumps.every((n, i) => n === jumps[i % 2]));
      } else {
        assert.ok(jumps.every(n => n === jumps[0]));
        assert.equal(jumps[0] > 0, q.kind === 'up');
      }
      assert.ok(patternHint(q).length > 10);
      assert.ok(q.fact.endsWith('= ' + answer));
      slots.add(choices.indexOf(answer));
    }
  }
  assert.equal(slots.size, 4);
});


