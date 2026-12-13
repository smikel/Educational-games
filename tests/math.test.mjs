import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRound, hintFor, checkAnswer, evaluate, equationGroups } from '../dist/math.mjs';

function seeded(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

for (const mode of ['basic', 'times']) {
  test(mode + ' has five valid, unique puzzles, and four distinct, unambiguous choices', () => {
    const rng = seeded(80);
    const slots = new Set();
    for (let r = 0; r < 1002; r++) {
      const round = makeRound(mode, r === 0 ? () => 0 : r === 1 ? () => 0.999999 : rng);
      assert.equal(round.length, 5);
      assert.deepEqual(round.map(q => q.op), mode === 'basic' ? ['+', '−', '+', '−', '+'] : Array(5).fill('×'));
      assert.equal(new Set(round.map(q => [q.left, q.op, q.right, q.missing].join('|'))).size, 5);
      assert.deepEqual(new Set(round.map(q => q.missing)), new Set(['left', 'right']));
      for (const q of round) {
        assert.equal(q.choices.length, 4);
        assert.equal(new Set(q.choices).size, 4);
        assert.ok([q.left, q.right, q.total, ...q.choices].every(n => Number.isInteger(n) && n > 0 && n <= 100));
        if (mode === 'times') assert.ok(q.left <= 10 && q.right <= 10);
        const fact = (a, b) => q.op === '+' ? a + b : q.op === '−' ? a - b : a * b;
        assert.equal(fact(q.left, q.right), q.total);
        assert.deepEqual(q.choices.filter(value => checkAnswer(q, value).correct), [q.answer]);
        for (const value of q.choices) {
          const actual = q.missing === 'left' ? fact(value, q.right) : fact(q.left, value);
          const result = checkAnswer(q, value);
          assert.equal(result.correct, actual === q.total);
          if (!result.correct) assert.ok(result.message.endsWith(hintFor(q)));
        }
        slots.add(q.choices.indexOf(q.answer));
      }
    }
    assert.equal(slots.size, 4);
  });
}

test('hints teach the inverse operation or counting strategy', () => {
  const [plus, take, addLeft, from, jump] = makeRound('basic', () => 0);
  assert.match(hintFor(plus), /from 5 to 7/);
  assert.match(hintFor(take), /from 6 to 9/);
  assert.match(hintFor(addLeft), /from 4 to 10, then to 16/);
  assert.match(hintFor(from), /15 \+ 6/);
  assert.match(hintFor(jump), /43 − 32/);
  const [two, five] = makeRound('times', () => 0);
  assert.match(hintFor(two), /Count in 2s/);
  assert.match(hintFor(five), /Count in 5s/);
  assert.equal(checkAnswer(from, 23).fact, '23 − 6 = 17');
  assert.equal(checkAnswer(from, 21).correct, true);
  assert.throws(() => makeRound('not-a-mode'), RangeError);
  assert.throws(() => evaluate(1, '?', 2), RangeError);
});

test('extension generator uses carrying, borrowing, exact division and two inverse steps', () => {
  const rng = seeded(2026);
  const formats = new Set();
  const calculate = (a, op, b) => ({'+': a+b, '−': a-b, '×': a*b, '÷': a/b})[op];
  for (let r = 0; r < 1002; r++) {
    const round = makeRound('challenge', r === 0 ? () => 0 : r === 1 ? () => .999999 : rng);
    assert.deepEqual(round.map(q => q.op).slice(0, 4), ['+', '−', '÷', '×']);
    assert.ok(round[0].left % 10 + round[0].right % 10 >= 10);
    assert.ok(round[1].left % 10 < round[1].right % 10);
    assert.ok(round.slice(0,2).every(q => q.left >= 10 && q.right >= 10));
    assert.ok(round.slice(0,3).every(q => q.outer === null));
    assert.ok(round.slice(3).every(q => q.outer));
    assert.match(hintFor(round[2]), /undo division/);
    for (const q of round) {
      assert.equal(q.choices.length, 4);
      assert.equal(new Set(q.choices).size, 4);
      assert.ok(q.choices.every(x => x > 0 && x < 100 && Number.isInteger(x)));
      const solutions = [];
      for (const x of q.choices) {
        const value = calculate(q.missing === 'left' ? x : q.left, q.op, q.missing === 'right' ? x : q.right);
        const actual = q.outer ? calculate(value, q.outer.op, q.outer.value) : value;
        assert.ok(Number.isInteger(value) && value > 0);
        assert.ok(Number.isInteger(actual) && actual > 0);
        if (actual === q.total) solutions.push(x);
        const check = checkAnswer(q, x);
        assert.equal(check.correct, actual === q.total);
        assert.ok(check.fact.endsWith('= ' + actual));
        if (!check.correct) assert.ok(check.message.endsWith(hintFor(q)));
      }
      assert.deepEqual(solutions, [q.answer]);
      // Wrap only between complete chunks. No numeric term needs more than two digits.
      const groups = equationGroups(q);
      assert.ok(groups.flat().every(term => String(term).length <= 2));
      assert.ok(groups.every(group => group.length <= 5));
      if (q.outer) {
        formats.add(q.op + q.outer.op);
        assert.match(hintFor(q), /Undo the outside step/);
        assert.deepEqual(groups, [['(', q.left, q.op, q.right, ')'], [q.outer.op, q.outer.value, '=', q.total]]);
        assert.ok(groups.every(group => group.join('').length <= 7));
      } else assert.equal(groups.length, 1);
    }
  }
  assert.deepEqual(formats, new Set(['×+', '×−', '−×', '+÷']));
});

