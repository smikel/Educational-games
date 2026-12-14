import test from 'node:test';
import assert from 'node:assert/strict';
import { WORDS, guessCount, isWord, evaluateGuess, createRound, submitGuess } from '../dist/spelling.mjs';

test('distinct curated answers; every answer is accepted without relying on a network', () => {
  assert.ok(guessCount >= 12000);
  assert.ok(WORDS.length >= 900);
  assert.equal(new Set(WORDS).size, WORDS.length);
  for (const answer of WORDS) {
    assert.match(answer, /^[A-Z]{5}$/);
    assert.ok(isWord(answer));
    const result = submitGuess(createRound(answer), answer.toLowerCase()).round;
    assert.equal(result.outcome, 'won');
    assert.deepEqual(result.rows[0].states, Array(5).fill('right'));
  }
  for (const word of ['AUDIO','ADIEU','CRANE','SLATE','MATHS','TYRES','YACHT','KOALA','QUEUE']) {
    assert.ok(isWord(word), word);
  }
});

test('reserve exact matches before allocating moved letters, left to right', () => {
  assert.deepEqual(evaluateGuess('APPLE', 'ALLEY'), ['right', 'move', 'out', 'move', 'out']);
  assert.deepEqual(evaluateGuess('APPLE', 'PIPER'), ['move', 'out', 'right', 'move', 'out']);
  assert.deepEqual(evaluateGuess('LEVEL', 'EERIE'), ['move', 'right', 'out', 'out', 'out']);
  assert.deepEqual(evaluateGuess('SHEEP', 'PEEPS'), ['move', 'move', 'right', 'out', 'move']);
  assert.throws(() => evaluateGuess('MOON', 'BOOKS'), RangeError);
});

test('all 59,049 pairs over three letters obey exact-match and occurrence limits', () => {
  const alphabet = ['A', 'B', 'C'];
  let words = [''];
  for (let i = 0; i < 5; i++) words = words.flatMap(w => alphabet.map(l => w + l));
  const count = (w, l) => [...w].filter(x => x === l).length;
  for (const answer of words) for (const guess of words) {
    const states = evaluateGuess(answer, guess);
    for (let i = 0; i < 5; i++) assert.equal(states[i] === 'right', answer[i] === guess[i]);
    for (const letter of alphabet) {
      const marked = states.filter((s, i) => s !== 'out' && guess[i] === letter).length;
      assert.equal(marked, Math.min(count(answer, letter), count(guess, letter)));
    }
  }
});

test('incomplete, unknown and repeated guesses never spend a try', () => {
  const start = createRound('APPLE');
  for (const invalid of ['', 'AB', 'LONGER', 'A1BCD', 'A BCD', 'QZXQX']) {
    assert.ok(submitGuess(start, invalid).error);
    assert.equal(start.rows.length, 0);
  }
  const { round } = submitGuess(start, 'aUdIo');
  assert.equal(round.rows[0].guess, 'AUDIO');
  assert.ok(submitGuess(round, 'AUDIO').error);
  assert.equal(round.rows.length, 1);
  assert.equal(start.rows.length, 0);
});

test('keyboard evidence never downgrades on extra copies', () => {
  const first = submitGuess(createRound('LEVEL'), 'EERIE').round;
  assert.equal(first.keys.E, 'right');
  const second = submitGuess(first, 'EAGLE').round;
  assert.equal(second.keys.E, 'right');
  assert.equal(second.keys.L, 'move');
  const final = submitGuess(second, 'LEVEL').round;
  assert.equal(final.keys.L, 'right');
});

test('hard mode preserves correct positions, moved letters and duplicate counts', () => {
  const a = submitGuess(createRound('APPLE', true), 'ALLEY').round;
  assert.match(submitGuess(a, 'CRANE').error, /Keep A/);
  assert.match(submitGuess(a, 'ALOFT').error, /Move L/);
  assert.match(submitGuess(a, 'ARISE').error, /Use the letter L/);
  assert.equal(submitGuess(a, 'AMPLE').round.rows.length, 2);
  const b = submitGuess(createRound('APPLE', true), 'PIPER').round;
  assert.match(submitGuess(b, 'AMPLE').error, /Use P at least 2/);
  assert.equal(submitGuess(b, 'APPLE').round.outcome, 'won');
  const standard = submitGuess(createRound('APPLE'), 'PIPER').round;
  assert.equal(submitGuess(standard, 'AMPLE').round.rows.length, 2);
});

test('each secret stays reachable after valid first guesses in hard mode', () => {
  for (const answer of WORDS) for (const guess of ['ALLEY', 'EERIE', 'CRANE', 'TREAT', 'MUMMY']) {
    if (answer === guess) continue;
    const round = submitGuess(createRound(answer, true), guess).round;
    assert.equal(submitGuess(round, answer).round.outcome, 'won');
  }
});

test('a win is possible on the sixth try, then the round stops', () => {
  let r = createRound('KOALA');
  for (const guess of ['STAIR','PLANE','ALLEY','MOUSE','FLICK']) {
    r = submitGuess(r, guess).round;
    assert.equal(r.outcome, null);
  }
  const won = submitGuess(r, 'KOALA').round;
  const revealed = submitGuess(r, 'APPLE').round;
  assert.equal(won.outcome, 'won');
  assert.equal(revealed.outcome, 'revealed');
  for (const end of [won, revealed]) {
    assert.equal(end.rows.length, 6);
    assert.ok(submitGuess(end, 'KOALA').error);
  }
});


test('each supported length has its own large answer bank and accepts valid same-length guesses', async () => {
  const { WORD_LENGTHS, answersForLength, guessCounts } = await import('../dist/spelling.mjs');
  assert.deepEqual(WORD_LENGTHS, [4,5,6,7]);
  const examples = { 4:'TYRE', 5:'MATHS', 6:'COLOUR', 7:'HARBOUR' };
  for (const length of WORD_LENGTHS) {
    const answers = answersForLength(length);
    assert.ok(answers.length > 150);
    assert.ok(guessCounts[length] > 5000);
    assert.equal(new Set(answers).size, answers.length);
    assert.ok(isWord(examples[length].toLowerCase()));
    for (const answer of answers) {
      assert.match(answer, new RegExp('^[A-Z]{' + length + '}$'));
      assert.ok(isWord(answer), answer);
      const initial = createRound(answer);
      const wrongLength = answersForLength(length === 4 ? 5 : 4)[0];
      assert.match(submitGuess(initial, wrongLength).error, /letters/);
      assert.ok(submitGuess(initial, answer.slice(0, -1) + '\n').error);
      const solved = submitGuess(initial, answer).round;
      assert.equal(solved.outcome, 'won');
      assert.deepEqual(solved.rows[0].states, Array(length).fill('right'));
    }
    let round = createRound(answers[0]);
    for (const guess of answers.slice(1, 7)) round = submitGuess(round, guess).round;
    assert.equal(round.rows.length, 6);
    assert.equal(round.outcome, 'revealed');
  }
  assert.equal(answersForLength(3).length, 0);
  assert.equal(answersForLength('__proto__').length, 0);
  assert.ok(!isWord('EIGHTLET'));
  assert.throws(() => evaluateGuess('MOON', 'BOOKS'), RangeError);
  assert.throws(() => evaluateGuess('MOON\n', 'BOOK\n'), RangeError);
});

test('seven-letter Hard mode keeps two revealed copies without reducing guesses', () => {
  const round = submitGuess(createRound('BALLOON', true), 'LOONIES').round;
  assert.deepEqual(round.rows[0].states, ['move','move','move','move','out','out','out']);
  assert.match(submitGuess(round, 'NATURAL').error, /Use O at least 2 times/);
  assert.equal(round.rows.length, 1);
  assert.equal(submitGuess(round, 'BALLOON').round.outcome, 'won');
});
