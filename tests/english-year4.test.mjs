import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorkshopRound, makeSleuthRound, englishRound, mountClause } from '../dist/english.mjs';
import { words, storyPools } from '../dist/english-year4.mjs';
import { makeClauseRound, checkClause, clauseBank } from '../dist/english-clause.mjs';

const seeded = () => {
  let seed = 830;
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2**32;
};

test('Year 4 extends both English games and leaves Year 3 the default', () => {
  const allWords = new Set(), stories = new Set();
  const rng = seeded();
  for (const random of [() => 0, () => .999999, ...Array(500).fill(rng)]) {
    const round = makeWorkshopRound(random, 4);
    assert.deepEqual(round.map(q => q.practice), [true, true, false, false, false, false]);
    assert.equal(new Set(round.map(q => q.text)).size, 6);
    assert.equal(round.filter(q => q.kind === 'ending').length, 3);
    assert.equal(round.filter(q => q.kind === 'sound').length, 3);
    for (const q of round) {
      assert.equal(q.text.split('___').length, 2);
      if (q.kind === 'ending') {
        const stem = q.base.endsWith('y') ? q.base.slice(0, -1) + 'i' : q.base;
        assert.equal(stem + q.ending, q.answer);
      }
      allWords.add(q.answer);
    }
    const mysteries = makeSleuthRound(random, 4);
    assert.equal(mysteries.length, 8);
    for (let i = 0; i < mysteries.length; i += 2) {
      const a = mysteries[i], evidence = mysteries[i + 1];
      assert.equal(a.lines.length, 4);
      assert.equal(a.practice, !i);
      assert.equal(evidence.inference, a.answer);
      assert.equal(evidence.choices.length, 4);
      assert.ok(a.lines.includes(evidence.answer));
      stories.add(a.question);
    }
    for (const puzzle of [round, mysteries]) {
      const state = englishRound(puzzle);
      for (const q of puzzle) {
        assert.ok(q.hint && q.explain);
        assert.equal(new Set(q.choices).size, q.choices.length);
        assert.equal(state.tryAnswer(q.answer), true);
        assert.equal(state.advance(), true);
      }
      assert.deepEqual(state.score, {total:puzzle.length - 2, firstTry:puzzle.length - 2});
    }
  }
  assert.equal(allWords.size, Object.values(words).flat().length);
  assert.equal(stories.size, storyPools.flat().length);
  assert.deepEqual(makeWorkshopRound(seeded()), makeWorkshopRound(seeded(), 3));
  assert.deepEqual(makeSleuthRound(seeded()), makeSleuthRound(seeded(), 3));
});

test('Clause Quest accepts every equivalent timeline and both orders for reasons', () => {
  assert.equal(typeof mountClause, 'function');
  const allPairs = new Set();
  const random = seeded();
  for (let i = 0; i < 125; i++) {
    const round = makeClauseRound(random);
    assert.deepEqual(round.map(q => q.practice), [true, true, false, false, false, false]);
    assert.equal(new Set(round.map(q => q.prompt)).size, round.length);
    for (const q of round) {
      const { a, b } = q;
      allPairs.add(a + '|' + b);
      const right = q.reason ? [[a, 'because', b], ['because', b, a]]
        : [[a, 'before', b], ['before', b, a], [b, 'after', a], ['after', a, b]];
      for (const join of q.joins) {
        for (const [x, y] of [[a,b], [b,a]]) {
          for (const attempt of [[x,join,y], [join,x,y], [x,y,join]]) {
            const result = checkClause(q, attempt);
            const expected = right.some(correct => correct.every((value,i) => attempt[i] === value));
            assert.equal(result.correct, expected, attempt.join(' | '));
            assert.ok(result.advice);
            if (expected) {
              assert.match(result.sentence, /^[A-Z].+\.$/);
              assert.equal(result.sentence.includes(','), attempt[0] === join);
            }
          }
        }
      }
      for (const malformed of [[], [a,b], [a, 'because', a], ['because', 'before', a], [a, 'unknown', b]]) {
        assert.equal(checkClause(q, malformed).correct, false);
      }
    }
  }
  assert.equal(allPairs.size, clauseBank.why.length + clauseBank.when.length);
});
