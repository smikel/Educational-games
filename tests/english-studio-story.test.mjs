import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sceneArt} from '../dist/english-studio-story-art.mjs';
import {makePictureStories,checkPicture,checkPictureEvidence} from '../dist/english-studio-story-rounds.mjs';
import {englishCoverage} from '../dist/english-coverage.mjs';
import {englishScopeGaps} from '../dist/english-curriculum-inventory.mjs';

// Independent story keys: observed place or event, pose or dialogue cue,
// and the claim which actually matches both. No universal mood judgement.
const keys={
  3:{
    'A welcome sound':['Sunny wood','Tall and smiling','feel welcoming'],
    'A twig snaps':['Moon and stars','Crouched and worried','scene feel uneasy'],
    'Wish time':['Moon and stars','Tall and smiling','place of wonder'],
    'A lost key':['Gentle ripples','Crouched and worried','contrast with Pip'],
    'The big splash':['Crashing waves','Crouched and worried','support the alarm'],
    'Shell song':['Gentle ripples','Tall and smiling','peaceful hum'],
    'Rain dance':['Driving rain','Tall and smiling','rainy garden playful'],
    'A sudden shower':['Driving rain','Crouched and worried','disappointment'],
    'The apple thump':['Sunny sky','Crouched and worried','adds a surprise']
  },
  4:{
    'Rustling leaves':['Eyes in the dark','Don’t move','wait with Pip'],
    'Who is there?':['A firefly in view','old friend','fright into a welcome'],
    'The brave guide':['Eyes in the dark','go first','bravely despite'],
    'The missing boat':['Boat far out','too late','wondering how'],
    'The return trip':['Boat at the jetty','All aboard','end the long wait'],
    'A first voyage':['Boat at the jetty','Dare I','unsure about boarding'],
    'The kite show':['Kite in a tree','What now','waiting for a solution'],
    'Free at last':['Kite flying free','That did it','plan worked'],
    'A second chance':['Kite in a tree','new plan','room for hope']
  }
};
function* draws(year) {
  let state=873;
  const seeded=()=>(state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32;
  for (const rng of [()=>0,()=>.99999,...Array(100).fill(seeded)]) yield makePictureStories(year,rng);
}
function bank(year) {
  const pages=new Map();
  for (const round of draws(year)) for (const q of round) pages.set(q.title,q);
  return [...pages.values()];
}

test('The picture book has coached and independent pages across three settings with shuffled controls',()=>{
  for (const y of [2,5,6,'3',null]) assert.throws(()=>makePictureStories(y),RangeError);
  for (const year of [3,4]) {
    const seen=new Set(),layouts=new Set();
    for (const round of draws(year)) {
      assert.equal(new Set(round.map(q=>q.title)).size,4);
      assert.deepEqual(round.map(q=>q.practice),[true,false,false,false]);
      assert.deepEqual(round.slice(1).map(q=>q.place).sort(),['orchard','shore','wood']);
      for (const q of round) {
        assert.equal(q.year,year);
        assert.equal(new Set(q.choices).size,3);
        assert.equal(q.choices.includes(q.answer),true);
        assert.equal(!!q.brief,year===4);
        assert.equal(!!q.voices,year===4);
        for (const pair of q.order) assert.deepEqual([...pair].sort(),[0,1]);
        layouts.add(q.order.flat().join(''));
        if (!q.practice) seen.add(q.title);
      }
    }
    assert.deepEqual([...seen].sort(),Object.keys(keys[year]).sort());
    assert.equal(layouts.size,4);
  }
});

test('Both layers visibly change SVG geometry, with no external or scripted content',()=>{
  for (const year of [3,4]) for (const place of ['wood','shore','orchard']) {
    const shapes=new Set();
    for (const setting of [null,0,1]) for (const pose of [null,0,1]) {
      const svg=sceneArt(year,place,setting,pose);
      assert.match(svg,/^<svg aria-hidden="true" viewBox="0 0 320 162" stroke-linejoin="round" stroke-linecap="round">/);
      assert.doesNotMatch(svg,/undefined|NaN|<script|onload=|href=|<foreignObject|url\(/i);
      shapes.add(svg.replace(/ (fill|stroke|opacity)="[^"]*"/g,''));
    }
    assert.equal(shapes.size,9);
  }
  for (const args of [[5,'wood',0,1],[3,'unknown',1,0],[4,'shore','0',1],[3,'wood',1,-1]]) {
    assert.throws(()=>sceneArt(...args),RangeError);
  }
});

test('Each of 18 stories has exactly one supported pair and caption across 216 combinations',()=>{
  let tries=0;
  for (const year of [3,4]) for (const q of bank(year)) {
    const [setting,voice,claim]=keys[year][q.title];
    const scene=q.setting.indexOf(setting);
    const replies=q.voices||q.poses;
    const pose=replies.findIndex(s=>s.includes(voice));
    assert.ok(scene>=0 && pose>=0);
    assert.equal(pose===0,q.poses[pose]==='Tall and smiling');
    assert.deepEqual(q.choices.filter(s=>s.includes(claim)),[q.answer]);
    let wins=0;
    for (const a of [0,1]) for (const b of [0,1]) {
      const draft=Object.freeze([a,b]);
      const expected=a===scene && b===pose;
      const result=checkPicture(q,draft);
      assert.equal(result.ready,true);
      assert.equal(result.correct,expected);
      if (!expected) {
        assert.equal(result.miss,a!==scene?0:1);
        assert.equal(result.clue,a!==scene?setting:replies[pose]);
      }
      for (const evidence of q.choices) {
        const decision=checkPictureEvidence(q,draft,evidence);
        assert.equal(decision.ready,expected);
        assert.equal(decision.correct,expected && evidence.includes(claim));
        if (decision.correct) wins++;
        tries++;
      }
    }
    assert.equal(wins,1);
    for (const bad of [null,[],[1],Array(2),['1',0],[0,2],[1,0,0],{0:0,1:0}]) {
      assert.deepEqual(checkPicture(q,bad),{ready:false,correct:false});
      assert.equal(checkPictureEvidence(q,bad,q.answer).correct,false);
    }
    assert.equal(checkPictureEvidence(q,q.target,'missing').ready,false);
  }
  assert.equal(tries,216);
});

test('Only Years 3–4 literature rows add this mode; readers still discuss longer texts with a person',()=>{
  for (const year of [3,4,5,6]) {
    const id='AC9E'+year+'LE03';
    const row=englishCoverage[year].find(r=>r.evidence.includes(id));
    assert.equal(row.games.includes('studio'),year<=4);
    if (year>4) continue;
    assert.deepEqual(row.games,['studio','sleuth']);
    assert.equal(row.status,'playable');
    assert.match(row.practice,/Picture stories/);
    const [,scope]=englishScopeGaps[year].find(([code])=>code===id);
    assert.match(scope,/whole/);
    assert.match(scope,/discuss/i);
    const reading=englishCoverage[year].find(r=>r.evidence[0].endsWith('LE01'));
    assert.equal(reading.status,'together');
    assert.deepEqual(reading.games,[]);
  }
});
