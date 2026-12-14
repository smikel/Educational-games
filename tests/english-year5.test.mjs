import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeSleuthRound, makeWorkshopRound, mountStitch} from '../dist/english.mjs';
import {wordPools, storyPools} from '../dist/english-year5.mjs';
import {makeClauseRound5, clauseBank5, checkClause} from '../dist/english-clause.mjs';
import {makeStitchRound, checkStitch, patches} from '../dist/english-stitch.mjs';

function seeded(seed = 35) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2**32;
}

test('Year 5 keeps practice and checks separate and draws all of its own items', () => {
  const words = new Set(), cases = new Set();
  const rng = seeded();
  const answers = new Set(('completion construction mice geese discovery explanation arrival improvement decision applause ' +
    'helpful carefully silently successful powerful patiently children teeth feet oxen sheep deer shelves loaves leaves halves cliffs wolves departure donation Attendance women eyes men length clarity addition steadily working accurately platypuses ponies moose safes proofs knives').split(' '));
  for (const random of [() => 0, () => 0.999999, ...Array(500).fill(rng)]) {
    const workshop = makeWorkshopRound(random, 5);
    const story = makeSleuthRound(random, 5);
    assert.equal(workshop.length, 6);
    assert.equal(story.length, 8);
    assert.equal(workshop.filter(q => q.kind === 'plural').length, 3);
    assert.equal(workshop.filter(q => q.kind === 'family').length, 3);
    assert.equal(new Set(workshop.map(q => q.text)).size, 6);
    for (const q of workshop) {
      assert.equal(q.text.split('___').length, 2);
      words.add(q.answer);
    }
    for (let i = 0; i < story.length; i += 2) {
      cases.add(story[i].question);
      assert.equal(story[i + 1].inference, story[i].answer);
      assert.equal(story[i].lines.length, 4);
      assert.ok(story[i].lines.includes(story[i + 1].answer));
    }
    for (const deck of [workshop, story]) {
      deck.forEach((q, i) => {
        assert.equal(q.practice, i < 2);
        assert.equal(q.choices.length, new Set(q.choices).size);
        assert.equal(q.choices.filter(value => value === q.answer).length, 1);
        assert.ok(q.hint && q.explain);
      });
    }
  }
  assert.deepEqual(words, answers);
  assert.equal(words.size, wordPools.flat().length);
  assert.equal(cases.size, storyPools.flat().length);
});

test('Year 5 keeps the requested main clause and checks condition versus contrast', () => {
  const seen = new Set(), rng = seeded();
  for (let i = 0; i < 100; i++) {
    const round = makeClauseRound5(rng);
    assert.equal(new Set(round.map(q => q.prompt)).size, 6);
    for (const [index,q] of round.entries()) {
      seen.add(q.a);
      assert.equal(q.practice, index < 2);
      const link = q.relation === 'condition' ? 'if' : 'although';
      for (const [x,y] of [[q.a,q.b], [q.b,q.a]]) {
        for (const join of q.joins) {
          const first = checkClause(q, [x,join,y]);
          const second = checkClause(q, [join,x,y]);
          assert.equal(first.correct, join === link && x === q.a);
          assert.equal(second.correct, join === link && x === q.b);
          assert.ok(second.sentence.includes(', '));
          assert.ok(!first.sentence.includes(', '));
        }
      }
    }
  }
  assert.equal(seen.size, clauseBank5.condition.length + clauseBank5.contrast.length);
});

function* permutations(list) {
  if (!list.length) yield [];
  for (const first of list) {
    for (const rest of permutations(list.filter(value => value !== first))) yield [first, ...rest];
  }
}

test('Paragraph Patch starts scrambled; only a fully ordered paragraph wins and the right prefix survives', () => {
  assert.equal(typeof mountStitch, 'function');
  const seen = new Set(), rng = seeded();
  for (const random of [() => 0, () => .999999, ...Array(100).fill(rng)]) {
    const round = makeStitchRound(random);
    assert.deepEqual(round.map(q => q.practice), [true, false, false, false]);
    for (const q of round) {
      assert.equal(q.lines.length, q.practice ? 3 : 4);
      assert.equal(q.clues.length, q.lines.length);
      assert.equal(new Set(q.lines).size, q.lines.length);
      assert.notDeepEqual(q.lines, q.choices);
      assert.deepEqual([...q.lines].sort(), [...q.choices].sort());
      if (seen.has(q.topic)) continue;
      seen.add(q.topic);
      let solutions = 0;
      for (const permutation of permutations(q.lines)) {
        const mismatch = permutation.findIndex((v,i) => v !== q.lines[i]);
        const result = checkStitch(q, permutation);
        if (result.correct) solutions++;
        assert.equal(result.correct, mismatch < 0);
        assert.equal(result.fixed, mismatch < 0 ? q.lines.length : mismatch);
        if (!result.correct) assert.ok(result.clue);
      }
      assert.equal(solutions, 1);
      assert.equal(checkStitch(q, q.lines.slice(0,-1)).correct, false);
      assert.equal(checkStitch(q, [...q.lines, q.lines[0]]).correct, false);
    }
  }
  assert.equal(seen.size, patches.flat().length);
});
