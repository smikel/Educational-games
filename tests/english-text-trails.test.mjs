import test from 'node:test';
import assert from 'node:assert/strict';
import { makeTrailRound, checkTrail } from '../dist/english-text-trails-rounds.mjs';
import { mountTextTrails } from '../dist/english-text-trails.mjs';
import { englishCoverage } from '../dist/english-coverage.mjs';
import { englishScopeGaps } from '../dist/english-curriculum-inventory.mjs';
import { gameYear } from '../dist/year-level.mjs';

const years = [3,4,5,6];

function* decks(year) {
  let seed = 4923;
  const random = ()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32;
  for (const draw of [()=>0,()=>.99999,...Array(150).fill(random)]) yield makeTrailRound(year,draw);
}

test('Text Trails keeps both sources intact; practice does not replace any of three different checks',()=>{
  assert.equal(typeof mountTextTrails,'function');
  for (const n of [null,'3',2,7,3.5]) assert.throws(()=>makeTrailRound(n),RangeError);
  const texts = new Set();
  for (const year of years) {
    const pairs = new Map();
    const positions = new Set();
    for (const deck of decks(year)) {
      assert.deepEqual(deck.map(q=>q.practice),[true,false,false,false]);
      assert.deepEqual(deck.slice(1).map(q=>q.group).sort(),[0,1,2]);
      assert.equal(new Set(deck.map(q=>q.title)).size,4);
      for (const q of deck) {
        assert.match(q.instruction,/^Pin /);
        assert.ok(q.title && q.why && q.hint);
        assert.equal(q.pages.length,2);
        assert.equal(new Set(q.options).size,3);
        assert.ok(q.options.includes(q.link));
        positions.add(q.options.indexOf(q.link));
        for (const page of q.pages) {
          assert.ok(page.label);
          assert.equal(new Set(page.lines).size,3);
          assert.ok(page.lines[page.target]);
          for (const line of page.lines) {
            assert.ok(!line.includes('*'));
            assert.match(line,/[.!?]$/);
          }
          texts.add(page.lines.join(' '));
        }
        if (pairs.has(q.title)) assert.deepEqual(q.pages,pairs.get(q.title));
        else pairs.set(q.title,q.pages);
      }
    }
    assert.equal(pairs.size,9);
    assert.equal(positions.size,3);
  }
  assert.equal(texts.size,72);
});

test('Each of 36 pairs accepts exactly one of its 27 evidence-and-link combinations',()=>{
  const visited = new Set();
  for (const year of years) for (const deck of decks(year)) for (const q of deck) {
    if (visited.has(q.title)) continue;
    visited.add(q.title);
    const [a,b] = q.pages.map(p=>p.target);
    let wins = 0;
    for (let i=0;i<3;i++) for (let j=0;j<3;j++) for (const link of q.options) {
      const result = checkTrail(q,[i,j],link);
      assert.equal(result.complete,true);
      assert.equal(result.correct,i===a && j===b && link===q.link,q.title);
      if (result.correct) {
        wins++;
        assert.equal(result.note,q.why);
      } else {
        assert.equal(result.miss,i!==a ? 0 : j!==b ? 1 : 2);
        assert.ok(result.note.includes(q.hint));
      }
    }
    assert.equal(wins,1);
    for (const bad of [[],[a],[a,b,b],[a,null],['0',b],[-1,b],[a,3],[a,.5],null,Array(2)]) {
      assert.equal(checkTrail(q,bad,q.link).complete,false);
    }
    assert.equal(checkTrail(q,[a,b],'').complete,false);
  }
  assert.equal(visited.size,36);
});

test('Text Trails pins evidence in both sources; selecting the right conclusion alone cannot score',()=>{
  const practice = makeTrailRound(3,()=>0)[0];
  assert.equal(practice.title,'Snacks');
  assert.equal(checkTrail(practice,[0,2],'A recommends it more strongly.').correct,true);
  assert.equal(checkTrail(practice,[1,2],practice.link).miss,0);
  assert.equal(checkTrail(practice,[0,0],practice.link).miss,1);
  const comparison = makeTrailRound(6,()=>.99999).find(q=>q.title==='The harbour bridge');
  assert.equal(checkTrail(comparison,[1,2],'A welcomes access. B looks back on lost jobs.').correct,true);
  assert.equal(checkTrail(comparison,[1,2],comparison.options[2]).miss,2);
});

test('The bank is not mutated by a previous playthrough',()=>{
  const fresh = ()=>makeTrailRound(4,()=>0);
  const before = fresh();
  const first = fresh()[0];
  first.pages[0].lines[0]='not a line';
  first.pages[1].target=-1;
  first.options.length=0;
  assert.deepEqual(fresh(),before);
});

test('Fictional historical accounts are partial practice; no spoken delivery or writing credits',()=>{
  const links = {3:['LA02'],4:['LA02','LY01'],5:['LA02','LY01'],6:['LE02','LY01','LY05']};
  for (const year of years) {
    assert.equal(gameYear('text-trails',year),year);
    const rows=englishCoverage[year].filter(row=>row.games.includes('text-trails'));
    assert.deepEqual(rows.map(r=>r.evidence[0]),links[year].map(suffix=>'AC9E'+year+suffix));
    for (const row of rows) {
      const id=row.evidence[0];
      const partial=id==='AC9E4LY01'||id==='AC9E5LA02'||id==='AC9E6LY01';
      assert.equal(row.status,partial?'partial':'playable');
      if (id.endsWith('LY01')) assert.ok(englishScopeGaps[year].some(([code])=>code===id));
    }
  }
});
