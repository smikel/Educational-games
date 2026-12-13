import test from 'node:test';
import assert from 'node:assert/strict';
import {makeTrailRound,checkTrail} from '../dist/english-clause-trails.mjs';
import {englishCoverage} from '../dist/english-coverage.mjs';
import {englishScopeGaps} from '../dist/english-curriculum-inventory.mjs';
import {gameYear} from '../dist/year-level.mjs';

const keys={
  'The pea patch':['seeds roots shoots','A week later','Later that month, the first flowers opened.'],
  'The school band':['drums flute violin','Next','After that, we brought in a trumpet.'],
  'A busy harbour':['canoe dinghy ferry','Soon afterwards','Later, a yacht sailed into the harbour.'],
  'The mural':['brushes paint canvas','If','We carry the canvas outside to start the mural.'],
  'The book stall':['novels comics atlases','if','We put the comics on sale beside the novels.'],
  'Making soup':['carrots peas onions','If','We stir the onions into the soup with the stock.'],
  'Cricket day':['bat stumps ball','Unless','The coach brings a ball for us to use.'],
  'Star club':['moon planet star','unless','We use the telescope to search for Venus.'],
  'An animal visit':['kitten puppy lamb','Unless','Our group gives the lamb its milk.']
};

function* draws() {
  let state=501;
  const seeded=()=>(state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32;
  for (const rng of [()=>0,()=>.99999,...Array(100).fill(seeded)]) yield makeTrailRound(4,rng);
}
function bank() {
  const all=new Map();
  for (const round of draws()) for (const q of round) all.set(q.title,q);
  return [...all.values()];
}

test('Each Year 4 trail round has a new practice and independent time, if and unless checks',()=>{
  for (const year of [3,5,6,'4',undefined]) assert.throws(()=>makeTrailRound(year),RangeError);
  const checked=new Set();
  const positions=new Set();
  for (const round of draws()) {
    assert.equal(new Set(round.map(q=>q.title)).size,4);
    assert.deepEqual(round.map(q=>q.practice),[true,false,false,false]);
    assert.deepEqual(round.slice(1).map(q=>q.kind).sort(),['if','time','unless']);
    for (const q of round) {
      assert.equal(q.year,4);
      if (!q.practice) checked.add(q.title);
      positions.add(q.choices.indexOf(q.answer));
    }
  }
  assert.deepEqual([...checked].sort(),Object.keys(keys).sort());
  assert.deepEqual([...positions].sort(),[0,1,2]);
});

test('Each page keeps three complete sentences and two different connective functions',()=>{
  for (const q of bank()) {
    assert.equal(q.lines.length,3);
    for (const line of q.lines) {
      const text=line.map(p=>p.text).join('');
      assert.match(text,/^[A-Z][^<>\[\]{}.]+\.$/);
      assert.equal(line.filter(p=>p.kind==='topic').length,1);
      assert.equal(line.filter(p=>p.kind==='other').length,1);
    }
    assert.equal(new Set(q.pairs.flat()).size,6);
    assert.equal(new Set(q.signals).size,2);
    assert.equal(q.signals.filter(word=>/^(if|unless)$/i.test(word)).length,1);
    assert.equal(new Set(q.choices).size,3);
    const [chain,signal,answer]=keys[q.title];
    assert.deepEqual(q.key,chain.split(' '));
    assert.equal(q.link,signal);
    assert.equal(q.answer,answer);
    if (q.kind==='unless') assert.match(q.rule,/if not/);
  }
});

test('Each of 432 full drafts has exactly one defensible answer per page and precise repairs',()=>{
  let count=0;
  for (const q of bank()) {
    const [chain,signal,answer]=keys[q.title];
    const correct=chain.split(' ');
    let wins=0;
    for (let pattern=0;pattern<8;pattern++) {
      const words=Object.freeze(q.pairs.map((pair,i)=>pair[(pattern>>i)&1]));
      const miss=words.findIndex((word,i)=>word!==correct[i]);
      for (const link of q.signals) for (const ending of q.choices) {
        const result=checkTrail(q,words,link,ending);
        assert.ok(result.complete);
        assert.equal(result.correct,miss===-1 && link===signal && ending===answer);
        if (miss>=0) {
          assert.equal(result.step,'words');
          assert.equal(result.miss,miss);
          assert.ok(result.clue.includes(correct[miss]));
        } else if (link!==signal) {
          assert.equal(result.step,'link');
          assert.ok(result.clue.includes(signal));
        } else if (ending!==answer) {
          assert.equal(result.step,'ending');
          assert.ok(result.clue);
        } else {
          assert.equal(result.step,'done');
          wins++;
        }
        count++;
      }
    }
    assert.equal(wins,1);
  }
  assert.equal(count,432);
});

test('Incomplete, malformed and out-of-row choices cannot complete a trail',()=>{
  for (const q of bank()) {
    for (const input of [[],null,new Array(3),[...q.key,'extra'],[...q.key].reverse(),[null,...q.key.slice(1)]]) {
      assert.deepEqual(checkTrail(q,input,q.link,q.answer),{correct:false,complete:false,step:'words'});
    }
    assert.deepEqual(checkTrail(q,q.key,'unknown',q.answer),{correct:false,complete:false,step:'link'});
    assert.deepEqual(checkTrail(q,q.key,q.link),{correct:false,complete:false,step:'ending'});
    assert.equal(checkTrail(q,q.key,q.link,'other').correct,false);
  }
});

test('Year 4 cohesion links to Clause Quest without claiming independent writing or a Year 6 level',()=>{
  const row=englishCoverage[4].find(r=>r.evidence.includes('AC9E4LA04'));
  assert.equal(row.status,'playable');
  assert.deepEqual(row.games,['clause']);
  assert.match(row.practice,/Paragraph trails/);
  assert.match(englishScopeGaps[4].find(([code])=>code==='AC9E4LA04')[1],/own words/);
  assert.ok(!englishCoverage[4].find(r=>r.evidence.includes('AC9E4LY06')).games.includes('clause'));
  assert.deepEqual([3,4,5,6].map(y=>gameYear('clause',y)),[null,4,5,5]);
});
