import test from 'node:test';
import assert from 'node:assert/strict';
import { createSleuthReplay, englishRound, sleuthCaseText } from '../dist/english.mjs';
import { sleuthChallengePools } from '../dist/english-sleuth-challenge.mjs';

function localStorage(data = new Map()) {
  return { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
}
function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 0x1_0000_0000;
}

test('all 768 cases have distinct text, distinct answers, and two source lines identifying the answer', () => {
  const seen = new Set(), clueOrders = new Set();
  for (const [poolIndex, rows] of sleuthChallengePools.entries()) {
    for (const row of rows) {
      const [lines, , answer, a, b, pair] = row;
      const id = sleuthCaseText(row);
      assert.ok(!seen.has(id));
      seen.add(id);
      assert.equal(new Set([answer, a, b]).size, 3);
      assert.equal(new Set(lines).size, 4);
      assert.equal(pair.length, 2);
      assert.ok(pair[0] >= 0 && pair[1] < lines.length && pair[0] < pair[1]);
      clueOrders.add(pair.join(','));
      const [setup, result] = pair.map(i => lines[i]);
      if (poolIndex === 0) {
        const timing = setup.match(/only collect supplies (.*)\.$/)[1];
        const slots = result.slice('The supply times are '.length, -1).split('; ');
        assert.deepEqual(slots.filter(slot => slot.endsWith(timing)), [answer + ' ' + timing]);
        for (const place of [answer, a, b]) assert.equal(slots.filter(slot => slot.startsWith(place + ' ')).length, 1);
      } else {
        const [, triangle, circle] = setup.match(/a triangle beside (.*) and a circle beside (.*) in their results\.$/);
        const phrase = result.match(/The triangle-marked version (.*) the circle-marked version\.$/)[1];
        assert.equal(answer, triangle[0].toUpperCase() + triangle.slice(1) + ' ' + phrase + ' ' + circle + '.');
      }
    }
  }
  assert.equal(seen.size, 768);
  assert.equal(clueOrders.size, 6);
});

test('filler and clue positions do not give away an outcome in either text family', () => {
  for (const [family, rows] of sleuthChallengePools.entries()) {
    const filler = family === 0 ? 'The welcome banner is being painted by the helpers.'
      : 'The group left both versions on the bench for the next club meeting.';
    const counts = Array.from({length:3}, () => [0, 0, 0, 0]);
    const pairs = Array.from({length:3}, () => new Map());
    rows.forEach(([lines, , , , , pair], i) => {
      counts[i % 3][lines.indexOf(filler)]++;
      const key = pair.join(',');
      pairs[i % 3].set(key, (pairs[i % 3].get(key) ?? 0) + 1);
    });
    for (const byPosition of counts) {
      assert.ok(Math.max(...byPosition) - Math.min(...byPosition) <= 2, byPosition.join(','));
      assert.deepEqual(byPosition, counts[0]);
    }
    assert.equal(pairs[0].size, 6);
    assert.deepEqual(pairs[0], pairs[1]);
    assert.deepEqual(pairs[1], pairs[2]);
    // History keys ignore original line order, including the layout of a case.
    for (const row of rows) assert.equal(sleuthCaseText(row), sleuthCaseText([[...row[0]].reverse(), row[1]]));
  }
});

test('100 challenge rounds survive recreated storage wrappers with no reused story or scored check', () => {
  for (const seed of [1, 17, 2026]) {
    const rng = random(seed), data = new Map(), cases = new Set(), checks = new Set();
    for (let i = 0; i < 100; i++) {
      const steps = createSleuthReplay(4, {rng, storage:localStorage(data), difficulty:'challenge'})();
      assert.equal(steps.length, 12);
      assert.equal(steps.filter(q => q.practice).length, 2);
      for (let s = 0; s < steps.length; s += 2) {
        const [infer, evidence] = steps.slice(s, s + 2);
        const id = sleuthCaseText([infer.lines, infer.question]);
        assert.ok(!cases.has(id));
        cases.add(id);
        assert.deepEqual(evidence.lines, infer.lines);
        assert.deepEqual(evidence.choices, ['Lines 1 and 2', 'Lines 1 and 3', 'Lines 1 and 4',
          'Lines 2 and 3', 'Lines 2 and 4', 'Lines 3 and 4']);
        assert.equal(evidence.answer, 'Lines ' + evidence.cluePair.map(index => index + 1).join(' and '));
        if (s > 0) for (const task of [infer, evidence]) checks.add(JSON.stringify([id, task.question]));
      }
    }
    assert.equal(cases.size, 600);
    assert.equal(checks.size, 1000);
    assert.deepEqual([...data.keys()], ['little-thinkers-seen-v1:sleuth:cases:4:challenge']);
  }
});

test('standard Year 4 and other years stay unchanged and challenge keeps the existing scorer', () => {
  for (const year of [3, 4, 5, 6]) {
    const original = createSleuthReplay(year,{rng:random(1),storage:localStorage()})();
    const selected = createSleuthReplay(year,{rng:random(1),storage:localStorage(),difficulty:year === 4 ? 'default' : 'challenge'})();
    assert.deepEqual(selected, original);
    assert.ok(selected.every(q => !q.cluePair));
  }
  const storage = localStorage();
  const original = createSleuthReplay(4,{rng:random(42),storage})();
  const steps = createSleuthReplay(4,{rng:random(22),storage,difficulty:'challenge'})();
  const baseline = createSleuthReplay(4,{rng:random(42),storage:localStorage()})();
  assert.deepEqual(original, baseline);
  const round = englishRound(steps);
  steps.forEach((q, i) => {
    if (i === 2) assert.equal(round.tryAnswer(q.choices.find(choice => choice !== q.answer)), false);
    assert.equal(round.tryAnswer(q.answer), true);
    assert.equal(round.tryAnswer(q.answer), undefined);
    assert.equal(round.advance(), true);
  });
  assert.deepEqual(round.score, {firstTry:9, total:10});
});
