import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWordGardenRound, checkWordGarden, plantWord } from '../dist/english-word-garden-rounds.mjs';
import { mountWordGarden } from '../dist/english-word-garden.mjs';
import { englishCoverage } from '../dist/english-coverage.mjs';
import { gameYear } from '../dist/year-level.mjs';

function* rounds(year) {
  let seed = 629;
  const next = () => (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
  for (const draw of [()=>0,()=>.999999,...Array(1000).fill(next)]) yield makeWordGardenRound(year,draw);
}

test('Word Garden: a coached pair, then three different groups and no recycled pairs',()=>{
  assert.equal(typeof mountWordGarden,'function');
  for (const y of ['3', null, 2, 7, 4.5]) assert.throws(()=>makeWordGardenRound(y),RangeError);
  for (const year of [3,4,5,6]) {
    const seen = new Set();
    for (const deck of rounds(year)) {
      assert.deepEqual(deck.map(q=>q.practice),[true,false,false,false]);
      assert.deepEqual(deck.slice(1).map(q=>q.group).sort(),[0,1,2]);
      assert.equal(new Set(deck.map(q=>q.plots.map(([,answer])=>answer).sort().join('|'))).size,4);
      if (year===5) assert.equal(new Set(deck.flatMap(q=>q.plots.map(([,answer])=>answer))).size,8);
      for (const task of deck) {
        assert.ok(task.title && task.hint && task.explain);
        assert.equal(task.plots.length,2);
        assert.equal(new Set(task.seeds).size,4);
        for (const [cue,answer] of task.plots) assert.ok(cue && task.seeds.includes(answer));
        if (year===3) {
          for (const [cue] of task.plots) assert.ok(cue.includes(task.title));
        } else if (year===4) {
          assert.ok(task.excerpt[0].includes(task.title));
          assert.deepEqual(task.plots.map(([cue])=>cue).sort(),['Near synonym','Opposite']);
        } else if (year===5) {
          assert.match(task.plots[1][0],/^Which /);
          assert.ok(task.explain.toLowerCase().includes(task.plots[0][1].toLowerCase()));
        } else {
          assert.equal(task.excerpt.length,2);
          assert.match(task.plots[0][1],/^(Metaphor|Simile|Personification|Idiom|Hyperbole):/);
          assert.equal(task.plots[1][0],'Line 2 · Sound');
        }
        assert.match(task.id,/^[3-6]-[0-2]-[a-z0-9-]+$/);
        seen.add(task.id);
      }
    }
    assert.equal(seen.size,year===5 ? 70 : 18);
  }
});

test('each assignment has exactly one solution; incomplete, repeated and unknown seeds cannot score',()=>{
  for (const year of [3,4,5,6]) {
    const seen = new Set();
    for (const deck of rounds(year)) for (const task of deck) {
      const id = task.plots.map(p=>p[1]).join('|');
      if (seen.has(id)) continue;
      seen.add(id);
      let wins = 0;
      for (const a of task.seeds) for (const b of task.seeds) {
        const result = checkWordGarden(task,[a,b]);
        assert.ok(result.note);
        assert.equal(result.complete,a!==b);
        if (result.correct) {
          wins++;
          assert.deepEqual([a,b],task.plots.map(([,word])=>word));
        } else if (result.complete) assert.notEqual([a,b][result.miss],task.plots[result.miss][1]);
      }
      assert.equal(wins,1);
      for (const bad of [null,[],['unknown',task.seeds[0]],[task.seeds[0],null],task.seeds]) {
        assert.equal(checkWordGarden(task,bad).complete,false);
      }
    }
  }
});

test('moving a seed, swapping full pots, replacing a seed and undoing via snapshots preserve original state',()=>{
  const task = makeWordGardenRound(3)[0];
  const [a,b,c] = task.seeds;
  const empty = Object.freeze([null,null]);
  const left = Object.freeze(plantWord(task,empty,0,a));
  assert.deepEqual(left,[a,null]);
  assert.deepEqual(plantWord(task,left,1,a),[null,a]);
  const both = Object.freeze(plantWord(task,left,1,b));
  assert.deepEqual(plantWord(task,both,0,b),[b,a]);
  assert.deepEqual(plantWord(task,both,1,c),[a,c]);
  assert.equal(plantWord(task,both,0,a),both);
  assert.equal(plantWord(task,both,2,c),both);
  assert.equal(plantWord(task,both,0,'unknown'),both);
  assert.deepEqual(both,[a,b]);
});

test('Word Garden claims only the named vocabulary and poetry practices at that year',()=>{
  const expected = {3:['LA10'],4:['LA11'],5:['LA08'],6:['LA08','LE04']};
  for (const year of [3,4,5,6]) {
    assert.equal(gameYear('word-garden',year),year);
    const rows = englishCoverage[year].filter(r=>r.games.includes('word-garden'));
    assert.deepEqual(rows.map(r=>r.evidence[0]),expected[year].map(code=>'AC9E'+year+code));
    assert.ok(rows.every(r=>r.status==='playable'));
  }
});
