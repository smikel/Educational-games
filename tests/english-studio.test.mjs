import assert from 'node:assert/strict';
import { test } from 'node:test';
import { englishCoverage } from '../dist/english-coverage.mjs';
import { gameYear } from '../dist/year-level.mjs';
import { makeStudioRound, checkStudio } from '../dist/english-studio-rounds.mjs';
import { labels, studioArt } from '../dist/english-studio-art.mjs';
import { mountStudio } from '../dist/english-studio.mjs';

test('audit: each national English ID once, each activity labelled honestly with a stage link', () => {
  const seen = new Set();
  const range = {3:[11,5,12],4:[12,5,11],5:[9,5,10],6:[9,5,9]};
  for (const year of [3,4,5,6]) {
    const expected = range[year].flatMap((count, i) =>
      Array.from({length:count}, (_,n) => 'AC9E' + year + ['LA','LE','LY'][i] + String(n+1).padStart(2,'0')));
    const rows = englishCoverage[year];
    assert.deepEqual(rows.map(r=>r.evidence[0]).sort(), expected);
    for (const row of rows) {
      assert.ok(!seen.has(row.id));
      seen.add(row.id);
      assert.ok(row.evidence.some(id => id.startsWith(year < 5 ? 'EN2-' : 'EN3-')));
      assert.ok(row.concept && row.practice.length > 15);
      assert.ok(['Language','Literature','Literacy'].includes(row.strand));
      assert.ok(['playable','partial','gap','together'].includes(row.status));
      if (['gap','together'].includes(row.status)) assert.equal(row.games.length, 0);
      if (row.status === 'playable') assert.ok(row.games.some(route => gameYear(route,year) === year));
      for (const route of row.games) assert.ok(gameYear(route,year));
    }
    const visual = rows.find(r => r.evidence[0] === 'AC9E' + year + 'LA' + ({3:'09',4:'10',5:'07',6:'07'})[year]);
    assert.deepEqual(visual.games, ['studio']);
    assert.equal(visual.status, 'playable');
  }
  assert.equal(seen.size, 103);
});

function* draws() {
  let seed = 276;
  yield () => 0;
  yield () => .999999;
  for (let i=0; i<200; i++) yield () => (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
}

function* arrangements(items) {
  if (!items.length) yield [];
  else for (const a of items) for (const rest of arrangements(items.filter(x => x !== a))) yield [a, ...rest];
}

test('every caption, camera brief, comic direction and evidence pin has exactly one complete solution', () => {
  assert.equal(typeof mountStudio,'function');
  assert.throws(() => makeStudioRound(2), RangeError);
  assert.throws(() => studioArt('not-in-bank'));
  const counts = [11,11,12,11];
  for (const year of [3,4,5,6]) {
    const seen = new Set();
    for (const rng of draws()) {
      const round = makeStudioRound(year, rng);
      assert.equal(new Set(round.map(q=>q.text)).size, 4);
      assert.deepEqual(round.map(q=>q.practice), [true,false,false,false]);
      for (const q of round) {
        assert.equal(new Set(q.options).size, q.options.length);
        assert.ok(q.text && q.question && q.hint && q.explain);
        if (year === 5) {
          assert.notDeepEqual(q.options, q.target);
          assert.deepEqual([...q.options].sort(), [...q.target].sort());
        }
        if (seen.has(q.text)) continue;
        seen.add(q.text);
        if (year < 6) for (const id of q.options) {
          const graphic = studioArt(id);
          assert.match(graphic, /^<svg /);
          assert.doesNotMatch(graphic,/undefined|<script|href=|onload=/);
          assert.ok(year === 5 ? q.alts[Number(id.at(-1))] : labels[id]);
        }
        if (q.type === 'bars') {
          const wanted = q.question.includes('busiest') ? Math.max(...q.values) : Math.min(...q.values);
          assert.equal(q.options[q.values.indexOf(wanted)],q.target);
        }
        if (q.type === 'map') assert.equal(q.options.length,6);
        if (q.type === 'flow') assert.equal(q.options.length,4);
        const choices = q.type === 'strip' ? arrangements(q.options) : q.options.map(id=>[id]);
        const captions = q.type === 'frame' ? ['wide','close'] : q.captions ?? [undefined];
        let wins = 0;
        for (const picked of choices) for (const caption of captions) {
          const result = checkStudio(q,picked,caption);
          if (result.correct) wins++;
          assert.ok(result.advice);
          if (picked.length === 1 && q.answer) assert.equal(checkStudio(q,picked).correct,false);
        }
        assert.equal(wins,1);
        for (const invalid of [[],null,[q.options[0],q.options[0]],['missing']]) {
          assert.equal(checkStudio(q,invalid,q.answer).correct,false);
        }
      }
    }
    assert.equal(seen.size,counts[year-3]);
  }
});

test('the same picture sequence can be edited in both directions, with a different message', () => {
  const pairs = new Map();
  for (const rng of draws()) for (const q of makeStudioRound(5,rng)) {
    const id = q.target[1];
    const previous = pairs.get(id);
    if (previous && previous.text !== q.text) {
      assert.deepEqual(previous.target, [...q.target].reverse());
      assert.notEqual(previous.answer,q.answer);
      assert.equal(checkStudio(q, previous.target, q.answer).correct,false);
      assert.equal(checkStudio(q, q.target, previous.answer).correct,false);
    }
    pairs.set(id,q);
  }
  assert.equal(pairs.size,6);
});
