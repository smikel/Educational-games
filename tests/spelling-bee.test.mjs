import assert from 'node:assert/strict';
import {test} from 'node:test';
import {beeRound,createBeeReplay,checkSpelling} from '../dist/spelling-bee.mjs';
import {availableYears,availableAt} from '../dist/year-level.mjs';

test('each bee round uses five different written clues and words',()=>{
  for (const rng of [()=>0,()=>0.5,()=>0.999]) {
    const round=beeRound(rng);
    assert.equal(round.length,5);
    assert.equal(new Set(round.map(([word])=>word)).size,5);
    for (const [word,clue] of round) {
      assert.match(word,/^[a-z]{4,9}$/);
      assert.ok(clue && !clue.toLowerCase().includes(word));
    }
  }
  assert.notDeepEqual(beeRound(()=>0),beeRound(()=>0.999));
});
test('the bee accepts typed words case-insensitively, not near misses',()=>{
  assert.ok(checkSpelling('  RAINBOW ', 'rainbow'));
  for (const wrong of ['','ranbow','rain bow','rainbow!']) assert.equal(checkSpelling(wrong,'rainbow'),false);
});
test('the bee can be played from any year without adding year-specific lessons',()=>{
  for (const year of availableYears) assert.equal(availableAt('spelling-bee',year),true);
});

test('one hundred five-word Spelling Bee rounds never repeat a word or clue, even after reload',()=>{
  const store=new Map(), words=new Set(), clues=new Set();
  for(let n=0;n<100;n++){
    const storage={getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value)};
    const round=createBeeReplay({storage,rng:()=>0})();
    assert.equal(round.length,5);
    for(const [word,clue] of round){
      assert.match(word,/^[a-z]{4,9}$/);
      assert.ok(!clue.toLowerCase().includes(word),word);
      assert.ok(!words.has(word),word);
      assert.ok(!clues.has(clue),clue);
      words.add(word);
      clues.add(clue);
    }
  }
  assert.equal(words.size,500);
});
