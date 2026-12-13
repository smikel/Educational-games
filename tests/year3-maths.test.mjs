import assert from 'node:assert/strict';
import {test} from 'node:test';
import {makeFractionRound, makeClockRound, timeLabel, hands} from '../dist/year3-maths.mjs';

function* samples() {
  yield () => 0;
  yield () => 1 - Number.EPSILON;
  let state = 32847;
  for (let i = 0; i < 1000; i++) {
    yield () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  }
}

test('Fraction Trail moves beyond a half to read, compare and complete equal lengths', () => {
  const positions = new Set();
  const winners = new Set();
  for (const random of samples()) {
    const round = makeFractionRound(random);
    assert.deepEqual(round.map(q => q.kind), ['hop', 'hop', 'read', 'compare', 'complete', 'read']);
    assert.deepEqual(round.map(q => !!q.practice), [true, false, false, false, false, false]);
    assert.equal(round[0].answer / round[0].d, 1/2);
    for (const q of round) {
      if (q.kind === 'hop') {
        assert.ok(q.answer > 0 && q.answer < q.d);
        continue;
      }
      assert.equal(new Set(q.options).size, q.options.length);
      assert.equal(q.options.filter(o => o === q.answer).length, 1);
      if (q.kind === 'compare') {
        assert.notEqual(q.a, q.b);
        assert.equal(q.answer, 1/q.a > 1/q.b ? 'A' : 'B');
        winners.add(q.answer);
      } else {
        const [a,b] = q.answer.split('/').map(Number);
        assert.equal(b, q.d);
        assert.equal(a, q.kind === 'complete' ? q.d - q.position : q.position);
        assert.ok(q.position >= 1 && q.position < q.d);
        const numericChoices = q.options.map(s => s.split('/').map(Number)).map(([n,d]) => n / d);
        assert.equal(new Set(numericChoices).size, q.options.length);
        assert.ok(numericChoices.every(f => f > 0 && f < 1));
        positions.add(q.answer);
      }
    }
  }
  assert.equal(winners.size, 2);
  assert.ok(positions.size >= 12);
});
test('Clock Quest moves from five-minute steps to exact minutes, with short forward paths', () => {
  const hours = new Set();
  const minutes = new Set();
  for (const random of samples()) {
    const round = makeClockRound(random);
    assert.deepEqual(round.map(q => q.kind), ['read-clock','read-clock','set-clock','read-clock','read-clock','set-clock']);
    assert.equal(round[0].time % 60, 30);
    assert.equal(round[1].time % 60, 45);
    assert.notEqual(round[4].time % 5, 0);
    assert.deepEqual(round.map(q => !!q.practice), [true, false, false, false, false, false]);
    for (const q of round) {
      const [h,m] = q.answer.split(':').map(Number);
      hours.add(h); minutes.add(m);
      assert.ok(q.time >= 0 && q.time < 720);
      assert.equal(h % 12 * 60 + m, q.time);
      assert.match(q.answer, /^([1-9]|1[0-2]):[0-5][0-9]$/);
      const {hour, minute} = hands(q.time);
      const separation = Math.abs(hour - minute);
      assert.ok(separation >= 34 && separation <= 326);
      if (q.kind === 'read-clock') {
        assert.equal(new Set(q.hours).size, 3);
        assert.equal(new Set(q.minutes).size, 4);
        assert.ok(q.hours.includes(h) && q.minutes.includes(m));
        assert.ok(q.hours.every(x=>x>0 && x<=12));
        assert.ok(q.minutes.every(x=>x>=0 && x<60));
      } else {
        assert.ok(q.start >= 0 && q.start < q.time);
        const difference = q.time - q.start;
        assert.ok(Math.floor(difference / 5) + difference % 5 <= 4);
      }
    }
  }
  assert.equal(hours.size, 12);
  assert.ok(minutes.size >= 18);
});
test('Clock Quest shows the last passed hour and proportional hand movement at noon', () => {
  assert.equal(timeLabel(0), '12:00');
  assert.equal(timeLabel(7), '12:07');
  assert.equal(timeLabel(719), '11:59');
  assert.deepEqual(hands(4 * 60 + 45), {hour:142.5, minute:270});
  assert.deepEqual(hands(719), {hour:359.5, minute:354});
});
