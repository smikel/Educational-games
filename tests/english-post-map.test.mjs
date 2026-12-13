import test from 'node:test';
import assert from 'node:assert/strict';
import {makePostMaps,checkPostMap} from '../dist/english-post-map-rounds.mjs';
import {englishCoverage} from '../dist/english-coverage.mjs';
import {englishScopeGaps} from '../dist/english-curriculum-inventory.mjs';

// Separate keys for the section order, target pair, phrase, graphic and
// explanation. Both section order and chart direction affect the answer.
const cards={
  'The vanishing puddle':['Explanation','So','links the cause','Why','Sunlight','So'],
  'Shadows on the wall':['Explanation','That is why','blocked light','Why','My hand','That is'],
  'Counting chairs':['Explanation','altogether','combines all','Why','There','That makes'],
  'The kite in the gum tree':['Story','Suddenly','gives Kit a problem','On a windy','Suddenly','Kit gently'],
  'One small bell':['Story','Just then','waiting to a problem','The band','Just then','Mina'],
  'The muddy mural':['Story','Oh no!','painter feels','Our class','Oh no','I added'],
  'Shade for the oval':['Appeal','Please vote','readers can do','Our oval','On sunny','Please'],
  'Room for frogs':['Appeal','Stay on the path','protect the frogs','We should','Tiny frogs','Stay on'],
  'More time to read':['Appeal','Ask your class','act on the opinion','I think','A quiet','Ask your']
};
const features={
  'Drying cloths':[0,'What stayed the same','What changed','equal amounts',12,5,'faster drying in the sun'],
  'The ramp test':[1,'First trial','Second trial','Then',40,75,'High bar'],
  'A cooler lunch':[2,'Comparison','Possible explanation','This suggests',2,6,'smaller Covered'],
  'The last lantern':[0,'Time and place','The mission','LOW POWER',90,12,'drop in charge'],
  'The tiny racers':[1,'Accident','The cost of the accident','While',3,4,'Blue’s extra lap'],
  'The rescue signal':[2,'An action to fix it','Recovery','At last',1,8,'stronger signal'],
  'Room for bikes':[0,'Current capacity','Daily demand','Yet',8,12,'longer Bikes'],
  'A quiet library':[1,'Survey evidence','Benefit','would let',18,7,'could benefit'],
  'Less packaging':[2,'Action to take','How to check it','Then help us',20,8,'compare with Friday']
};
const jobs={
  Explanation:['A question','What causes it','The result'],
  Story:['The scene','The trouble','The solution'],
  Appeal:['An opinion','A reason','An action for you']
};

function* rounds(year) {
  let state=382;
  const seeded=()=>(state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32;
  for (const random of [()=>0,()=>.99999,...Array(100).fill(seeded)]) yield makePostMaps(year,random);
}
function bank(year) {
  const pages=new Map();
  for (const deck of rounds(year)) for (const q of deck) pages.set(q.topic,q);
  return [...pages.values()];
}

test('Extra map rounds retain all three genres, a different practice and known year boundaries',()=>{
  for (const year of [2,4,6,'5',undefined,null]) assert.throws(()=>makePostMaps(year),RangeError);
  for (const year of [3,5]) {
    const seen=new Set(),orders=new Set();
    for (const deck of rounds(year)) {
      assert.deepEqual(deck.map(q=>q.practice),[true,false,false,false]);
      assert.equal(new Set(deck.map(q=>q.topic)).size,4);
      assert.deepEqual(deck.slice(1).map(q=>q.family).sort(),['Appeal','Explanation','Story']);
      for (const q of deck) {
        assert.equal(q.year,year);
        assert.equal(q.lines.length,year===3?3:4);
        assert.equal(new Set(q.choices).size,3);
        assert.ok(q.lines.some(line=>line.includes(q.quote)));
        assert.ok(q.choices.includes(q.answer));
        assert.deepEqual([...q.stamps].sort(),year===3?[0,1,2]:[q.start,q.start+1]);
        if (!q.practice) seen.add(q.topic);
        orders.add(q.stamps.map(n=>n-(q.start??0)).join());
      }
    }
    assert.deepEqual([...seen].sort(),Object.keys(year===3?cards:features).sort());
    assert.equal(orders.size,year===3?6:2);
  }
});

test('All 18 whole texts match original-language, phase and graph evidence',()=>{
  for (const q of bank(3)) {
    const [family,quote,evidence,...starts]=cards[q.topic];
    assert.deepEqual(q.labels,jobs[family]);
    assert.equal(q.family,family);
    assert.equal(q.quote,quote);
    assert.equal(q.chart,null);
    assert.ok(q.lines.every((line,i)=>line.startsWith(starts[i])));
    assert.deepEqual(q.choices.filter(v=>v.includes(evidence)),[q.answer]);
    assert.equal(checkPostMap(q,'link',0).ready,false);
  }
  for (const q of bank(5)) {
    const [first,label1,label2,quote,x,y,evidence]=features[q.topic];
    assert.equal(q.start,first);
    assert.deepEqual(q.labels.slice(first,first+2),[label1,label2]);
    assert.equal(q.quote,quote);
    assert.ok(q.stage && q.chart[0] && q.chart[1]!==q.chart[3]);
    assert.deepEqual([q.chart[2],q.chart[4]],[x,y]);
    assert.deepEqual(q.choices.filter(v=>v.includes(evidence)),[q.answer]);
  }
});

test('Every offered move is checkable, without awarding stale or malformed selections',()=>{
  let count=0;
  for (const q of [...bank(3),...bank(5)]) {
    const moves=[];
    if (q.year===5) moves.push(['link',[0,1,2],features[q.topic][0]]);
    q.stamps.forEach((target,i)=>moves.push([i,q.stamps.slice(i),target]));
    moves.push(['why',q.choices,q.answer]);
    for (const [step,options,expected] of moves) {
      assert.equal(checkPostMap(q,step,null).ready,false);
      assert.ok(checkPostMap(q,step,null).clue);
      for (const value of options) {
        const result=checkPostMap(q,step,value);
        assert.ok(result.ready && result.clue);
        assert.equal(result.correct,value===expected);
        count++;
      }
      for (const invalid of ['0',-1,1.5,4,undefined,NaN,{},[],false]) {
        assert.equal(checkPostMap(q,step,invalid).ready,false);
      }
    }
    assert.equal(checkPostMap(q,1,q.stamps[0]).ready,false);
    for (const badStep of [NaN,3,'0','missing',-1]) assert.equal(checkPostMap(q,badStep,0).correct,false);
  }
  assert.equal(count,162);
});

test('Coverage distinguishes literacy practice from spoken comparison and independent creation',()=>{
  for (const year of [3,5]) {
    const code='AC9E'+year+'LA03';
    const row=englishCoverage[year].find(r=>r.evidence.includes(code));
    assert.deepEqual(row.games,['post']);
    assert.equal(row.status,year===3?'playable':'partial');
    assert.match(row.practice,/Map a whole text/);
    const [,limit]=englishScopeGaps[year].find(([id])=>id===code);
    assert.match(limit,/own words/);
    if (year===5) {
      assert.match(row.practice,/spoken/);
      assert.match(limit,/real talk/);
    }
    for (const code of ['LY06','LY07']) {
      assert.ok(!englishCoverage[year].find(r=>r.evidence[0].endsWith(code)).games.includes('post'));
    }
  }
});
