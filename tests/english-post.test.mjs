import test from 'node:test';
import assert from 'node:assert/strict';
import { mountPost } from '../dist/english-post.mjs';
import { makePostRound, checkPost, finalCopy } from '../dist/english-post-rounds.mjs';
import { englishCoverage } from '../dist/english-coverage.mjs';
import { gameYear } from '../dist/year-level.mjs';

function seeded(seed) {
  return () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
}
function* drafts(fields, data = {}) {
  if (!fields.length) yield data;
  else {
    const [field, ...remaining] = fields;
    for (const option of field.options) yield* drafts(remaining,{...data,[field.key]:option});
  }
}
const keys = {
  3:['reader','stamp'], 4:['opening','ending'],
  5:['cut','ending','stamp'], 6:['opening','ending','stamp']
};

test('Bunny Post always teaches first, then checks all three purposes on different pages',()=>{
  assert.equal(typeof mountPost,'function');
  for (const y of [2,7,4.5,'4',null]) assert.throws(()=>makePostRound(y),RangeError);
  for (const year of [3,4,5,6]) {
    assert.equal(gameYear('post',year),year);
    const seen = new Set(), firstReaders = new Map();
    for (const rng of [()=>0,()=>.99999,...Array.from({length:100},(_,i)=>seeded(i*98323))]) {
      const tasks = makePostRound(year,rng);
      assert.deepEqual(tasks.map(q=>q.practice),[true,false,false,false]);
      assert.equal(new Set(tasks.map(q=>q.topic)).size,4);
      assert.equal(new Set(tasks.slice(1).map(q=>q.family)).size,3);
      for (const q of tasks) {
        seen.add(q.topic);
        assert.ok(q.brief && q.explain && q.hint);
        assert.equal(q.year,year);
        assert.deepEqual(q.fields.map(f=>f.key),keys[year]);
        for(const f of q.fields) {
          assert.ok(f.options.includes(f.answer) && f.options.length>=2 && f.prompt);
          assert.equal(new Set(f.options).size,f.options.length);
        }
        if (year===3) {
          if (!firstReaders.has(q.topic)) firstReaders.set(q.topic,new Set());
          firstReaders.get(q.topic).add(q.letters[0].reader);
        }
      }
    }
    assert.equal(seen.size,9);
    for (const readers of firstReaders.values()) assert.equal(readers.size,2);
  }
});

test('each of the 36 editing briefs accepts one complete draft and identifies a repair without changing the draft',()=>{
  for (const year of [3,4,5,6]) {
    const seen = new Set(), rng = seeded(year);
    for (let i=0; i<80; i++) for (const task of makePostRound(year,rng)) {
      const key = task.topic + ':' + (task.letters?.[0].reader || '');
      if (seen.has(key)) continue;
      seen.add(key);
      let wins = 0;
      assert.equal(checkPost(task,null).complete,false);
      for (const draft of drafts(task.fields)) {
        const result = checkPost(task,Object.freeze(draft));
        assert.ok(result.complete && result.note);
        if (!result.correct) {
          const item = task.fields.find(f=>f.key===result.key);
          assert.notEqual(draft[item.key], item.answer);
          continue;
        }
        wins++;
        for (const f of task.fields) {
          const missing = checkPost(task,{...draft,[f.key]:'not an option'});
          assert.equal(missing.correct,false);
          assert.equal(missing.complete,false);
          assert.equal(missing.key,f.key);
        }
        const copy = finalCopy(task,draft);
        if (year === 3) {
          assert.equal(draft.stamp,task.family);
          assert.deepEqual(copy,task.letters.map(note=>'To: '+note.reader+'. '+note.text));
        } else if (year === 5) {
          assert.equal(copy[0],task.lead);
          assert.ok(!copy.includes(draft.cut));
          assert.ok(task.fields[0].options.includes(copy[1]));
          assert.equal(copy[2],draft.ending);
          assert.equal(draft.stamp,task.explain);
        } else {
          assert.deepEqual(copy,[draft.opening,task.body,draft.ending]);
          if (year===6) {
            assert.notEqual(task.source[0],copy[0]);
            assert.equal(task.source[1],copy[1]);
            assert.notEqual(task.source[2],copy[2]);
            assert.equal(draft.stamp,task.explain);
          }
        }
      }
      assert.equal(wins,1,task.topic);
    }
    assert.equal(seen.size,year===3 ? 18 : 9);
  }
});

test('Bunny Post records exact year links and keeps incomplete modes and open composition distinct',()=>{
  for (const year of [3,4,5,6]) {
    const rows = englishCoverage[year];
    const linked = rows.filter(r=>r.games.includes('post'));
    assert.deepEqual(linked.map(r=>r.evidence[0]), (year===3 ? ['LA03','LY01','LY03'] : ['LA03','LY03']).map(id=>'AC9E'+year+id));
    for (const row of linked) {
      const subset = row.evidence[0]==='AC9E5LA03';
      if (['AC9E3LA03','AC9E5LA03'].includes(row.evidence[0])) assert.match(row.practice,/Map a whole text/);
      assert.equal(row.status, subset ? 'partial' : 'playable');
      if (subset) assert.match(row.practice,/Next:/);
    }
    assert.equal(rows.find(r=>r.evidence[0].endsWith('LY06')).games.includes('post'),false);
  }
});
