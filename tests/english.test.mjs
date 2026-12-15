import { test } from 'node:test';
import assert from 'node:assert/strict';
import { workshop, cases } from '../dist/english-year3.mjs';
import { makeWorkshopRound, makeSleuthRound, englishRound } from '../dist/english.mjs';
import { practiceRoundSize } from '../dist/practice-round.mjs';

function seeded(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2**32;
}

test('every Year 3 prompt has a unique answer and all affixes form the expected word', () => {
  const desired = new Set(('refill unlock miscount preheat reread unfair rebuild untie replay unwell repaint unpack ' +
    'misspell preview misplace prepay mishear preorder misprint prewash hopping waving running sitting digging hugging cutting ' +
    'swimming skipping tapping riding making smiling taking baking hiding writing sliding recheck unclip precut replant unfold rename misjudge prebook misbehave clapping raking rubbing jogging drumming spinning closing chasing wiping').split(' '));
  const words = new Set();
  const questions = new Set();
  const random = seeded(39);
  for (const rng of [() => 0, () => .999999, ...Array(500).fill(random)]) {
    const round = makeWorkshopRound(rng);
    assert.equal(round.length, 6);
    assert.equal(new Set(round.map(q => q.word)).size, 6);
    assert.deepEqual(round.map(q => !!q.practice), [true, true, false, false, false, false]);
    assert.equal(round.slice(2).filter(q => q.kind === 'prefix').length, 2);
    assert.equal(round.slice(2).filter(q => q.kind === 'suffix' && q.base.endsWith('e')).length, 1);
    for (const q of round) {
      words.add(q.word);
      assert.equal(q.text.split('___').length, 2);
      if (q.kind === 'prefix') assert.equal(q.answer.slice(0, -1) + q.base, q.word);
      else assert.equal(q.answer, q.word);
    }
    const stories = makeSleuthRound(rng);
    assert.equal(stories.length, 8);
    assert.equal(stories.filter(q => q.practice).length, 2);
    for (let i = 0; i < stories.length; i += 2) {
      const [infer, clue] = stories.slice(i, i + 2);
      questions.add(infer.question);
      assert.equal(infer.kind, 'infer');
      assert.equal(clue.kind, 'evidence');
      assert.equal(clue.inference, infer.answer);
      assert.deepEqual(infer.lines, clue.choices);
      assert.equal(infer.lines.length, 3);
    }
    for (const q of [...round, ...stories]) {
      assert.ok(q.question && q.hint && q.explain);
      assert.ok(q.choices.length >= 3);
      assert.equal(new Set(q.choices).size, q.choices.length);
      assert.equal(q.choices.filter(option => option === q.answer).length, 1);
    }
  }
  assert.deepEqual(words, desired);
  assert.equal(words.size, Object.values(workshop.prefix).flat().length + Object.values(workshop.suffix).flat().length);
  assert.equal(questions.size, Object.values(cases).flat().length);
});

test('standalone Sleuth keeps five distinct pairs after practice, even with repeated draws', () => {
  for (const year of [3, 4, 5, 6]) {
    for (const rng of [() => 0, () => .99999, seeded(year)]) {
      const deck = makeSleuthRound(rng, year, practiceRoundSize / 2);
      assert.equal(deck.length, 12);
      assert.equal(englishRound(deck).score.total, 10);
      const questions = new Set();
      for (let i = 0; i < deck.length; i += 2) {
        const [answer, clue] = deck.slice(i, i + 2);
        assert.equal(answer.kind, 'infer');
        assert.equal(clue.kind, 'evidence');
        assert.equal(answer.practice, i === 0);
        assert.equal(clue.practice, i === 0);
        assert.equal(answer.caseNumber, 1 + i / 2);
        assert.equal(clue.caseNumber, answer.caseNumber);
        assert.equal(clue.inference, answer.answer);
        assert.deepEqual(clue.choices, answer.lines);
        questions.add(answer.question);
      }
      assert.equal(questions.size, 6);
    }
  }
});

test('retry, duplicate taps and invalid choices cannot unlock a skipped puzzle or duplicate a carrot', () => {
  for (const build of [makeSleuthRound, makeWorkshopRound]) {
    const steps = build(() => 0);
    const round = englishRound(steps);
    const total = steps.length - 2;
    const first = steps[0];
    assert.equal(round.tryAnswer('not a choice'), undefined);
    assert.equal(round.advance(), false);
    const miss = first.choices.find(c => c !== first.answer);
    assert.equal(round.tryAnswer(miss), false);
    assert.equal(round.tryAnswer(miss), undefined);
    assert.equal(round.advance(), false);
    round.help();
    for (const item of steps) {
      assert.equal(round.current, item);
      assert.equal(round.tryAnswer(item.answer), true);
      assert.equal(round.tryAnswer(item.answer), undefined);
      assert.equal(round.advance(), true);
      assert.equal(round.advance(), false);
    }
    assert.equal(round.current, undefined);
    assert.equal(round.tryAnswer(first.answer), undefined);
    assert.deepEqual(round.score, { firstTry: total, total });
  }
});

test('mistakes and hints are tracked once per independent decision, not as penalties on practice', () => {
  for (const build of [makeWorkshopRound, makeSleuthRound]) {
    const steps = build(() => .95);
    const round = englishRound(steps);
    for (const [index, q] of steps.entries()) {
      if (index === 2) round.help();
      if (index === 3 || index === 0) {
        for (const wrong of q.choices.filter(c => c !== q.answer)) {
          assert.equal(round.tryAnswer(wrong), false);
          assert.equal(round.advance(), false);
        }
      }
      assert.equal(round.tryAnswer(q.answer), true);
      assert.equal(round.advance(), true);
    }
    assert.deepEqual(round.score, { firstTry: steps.length - 4, total: steps.length - 2 });
  }
});
