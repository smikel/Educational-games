import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorkshopRound, makeSleuthRound, mountPress } from '../dist/english.mjs';
import { roots, storyPools } from '../dist/english-year6.mjs';
import { makeStitchRound, checkStitch } from '../dist/english-stitch.mjs';
import { patches6 } from '../dist/english-stitch-year6.mjs';
import { makePressRound, pressPools, pressPreview, checkPress } from '../dist/english-press.mjs';

function* draws() {
  let seed = 76;
  yield () => 0;
  yield () => 0.999999;
  for (let i = 0; i < 400; i++) yield () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2**32;
}

test('Year 6: technical spelling and viewpoint evidence have distinct guided and independent prompts', () => {
  const answers = new Set(), cases = new Set();
  const expected = new Set(('microphone thermometer inspect transport microscope telescope photograph biology biography geology ' +
    'spectator portable projector eject pendulum pendant megaphone thermal hydrophone barometer hydroelectric dehydration ' +
    'inspection projection import export visible revision telephone phonograph kaleidoscope retrieve sign illuminate cartography symmetry stethoscope pedestrian interlude subsequent periscope horizontal trilogy impression introduction duplicate').split(' '));
  for (const rng of draws()) {
    const words = makeWorkshopRound(rng, 6);
    assert.equal(words.length, 6);
    assert.equal(new Set(words.map(q => q.answer)).size, 6);
    for (const q of words) {
      assert.equal(q.kind, 'root');
      assert.equal(q.text.split('___').length, 2);
      answers.add(q.answer);
    }
    const stories = makeSleuthRound(rng, 6);
    assert.equal(stories.length, 8);
    for (let i = 0; i < stories.length; i += 2) {
      const [q, clue] = stories.slice(i, i + 2);
      cases.add(q.question);
      assert.equal(q.lines.length, 4);
      assert.equal(q.kind, 'infer');
      assert.equal(clue.kind, 'evidence');
      assert.equal(clue.inference, q.answer);
      assert.deepEqual(clue.choices, q.lines);
      assert.ok(q.lines.includes(clue.answer));
    }
    for (const deck of [words, stories]) {
      deck.forEach((q, i) => {
        assert.equal(q.practice, i < 2);
        assert.equal(q.choices.length, new Set(q.choices).size);
        assert.equal(q.choices.filter(v => q.answer === v).length, 1);
        assert.ok(q.hint && q.explain);
      });
    }
  }
  assert.deepEqual(answers, expected);
  assert.equal(answers.size, roots.flat().length);
  assert.equal(cases.size, storyPools.flat().length);
  assert.equal(makeWorkshopRound(() => 0, 5)[0].kind, 'family');
  assert.equal(makeWorkshopRound(() => 0, 4)[0].kind, 'sound');
  assert.equal(makeWorkshopRound(() => 0)[0].kind, 'prefix');
});

function* runs(remaining, n) {
  if (!n) yield [];
  else for (const line of remaining) {
    for (const rest of runs(remaining.filter(item => line !== item), n - 1)) yield [line, ...rest];
  }
}

test('Paragraph Patch: every choice of spare and order is checked; only one wins per story', () => {
  const seen = new Set();
  let attempts = 0;
  for (const rng of draws()) {
    const deck = makeStitchRound(rng, patches6);
    assert.deepEqual(deck.map(q => q.practice), [true, false, false, false]);
    for (const q of deck) {
      assert.deepEqual([...q.choices].sort(), [...q.lines, q.spare].sort());
      assert.equal(new Set(q.choices).size, q.lines.length + 1);
      assert.notDeepEqual(q.choices.slice(0, -1), q.lines);
      if (seen.has(q.topic)) continue;
      seen.add(q.topic);
      let winning = 0;
      for (const attempt of runs(q.choices, q.lines.length)) {
        attempts++;
        const result = checkStitch(q, attempt);
        const diff = attempt.findIndex((line, i) => line !== q.lines[i]);
        if (result.correct) winning++;
        assert.equal(result.correct, diff === -1);
        if (!result.correct) {
          assert.equal(result.fixed, diff);
          assert.equal(result.clue, q.clues[diff]);
          assert.ok(result.clue);
        }
      }
      assert.equal(winning, 1);
    }
  }
  assert.equal(seen.size, patches6.flat().length);
  assert.equal(attempts, 1488);
  assert.ok(makeStitchRound().every(q => !q.spare && q.choices.length === q.lines.length));
});

test('Comma Press: every possible edit, print text, optional last list comma and dialogue placement', () => {
  assert.equal(typeof mountPress, 'function');
  const texts = new Map(pressPools.flat().map(([title, sentence]) => [title, sentence]));
  const seen = new Set();
  for (const rng of draws()) {
    const deck = makePressRound(rng);
    assert.deepEqual(deck.map(q => q.practice), [true, true, true, false, false, false, false]);
    for (const q of deck) {
      if (seen.has(q.headline)) continue;
      seen.add(q.headline);
      const printed = texts.get(q.headline);
      assert.equal(pressPreview(q, q.required), printed);
      assert.equal(checkPress(q, q.draft).correct, false);
      for (const bad of [null, false, [], [...q.required,true], q.required.map(Number), Array(q.words.length)]) {
        assert.equal(checkPress(q, bad).correct, false);
      }
      const accepted = new Set([printed, printed.replace(' and ', ', and ')]);
      let correct = 0;
      const n = q.words.length - 1;
      for (let value = 0; value < 2**n; value++) {
        const marks = q.words.map((_, i) => Boolean(value & (1 << i)));
        const sentence = pressPreview(q, marks);
        assert.doesNotMatch(sentence, /’,/);
        const result = checkPress(q, marks);
        assert.ok(result.advice);
        assert.equal(result.correct, accepted.has(sentence), sentence);
        if (result.correct) correct++;
      }
      assert.equal(correct, accepted.size);
      assert.equal(checkPress(q, [...q.required.slice(0,-1),true]).correct, false);
    }
  }
  assert.equal(seen.size, pressPools.flat().length);
  assert.equal(seen.size, 22);
});
