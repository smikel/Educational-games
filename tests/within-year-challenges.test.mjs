import test from 'node:test';
import assert from 'node:assert/strict';
import { gameTitles } from '../dist/game-titles.mjs';
import { availableYears, gameYear } from '../dist/year-level.mjs';
import { automaticChallengeRoutes, challengeCases, challengeSkill, hasChallenge } from '../dist/within-year-challenges.mjs';

const excluded=new Set(['2048','spelling-bee','sudoku','garden','skills']);
const random = seed => () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
test('every catalogue learning game and effective year has an explicit same-year companion', () => {
  let count=0;
  for(const route of Object.keys(gameTitles)){
    for(const selected of availableYears){
      const actual=gameYear(route,selected);
      const expected=!!actual&&!excluded.has(route);
      assert.equal(hasChallenge(route,selected),expected&&actual===selected,route+':'+selected);
      if(actual!==null) {
        assert.equal(hasChallenge(route,actual),expected,route+':'+actual);
        if(expected&&selected===actual) count++;
        if(expected) assert.ok(challengeSkill(route,actual)?.length>20,route);
      }
    }
  }
  assert.ok(count>100, String(count));
  for (const route of automaticChallengeRoutes) {
    assert.ok(Object.hasOwn(gameTitles,route));
    assert.ok(availableYears.some(y=>hasChallenge(route,y)));
  }
});
test('every authored and generated challenge has a clear answer, distinct choices and two independent prompts', () => {
  for(const route of Object.keys(gameTitles)) for(const year of availableYears){
    if(!hasChallenge(route,year)) continue;
    for(let seed=0;seed<64;seed++){
      const cases=challengeCases(route,year,random(seed));
      assert.ok(cases.length, route+':'+year);
      for(const c of cases){
        assert.ok(c.scene.length>10,route);
        assert.equal(c.steps.length,2,route);
        assert.notEqual(c.steps[0].prompt,c.steps[1].prompt,route);
        for(const step of c.steps){
          assert.ok(step.choices.length>=3,route+':'+year+' '+step.prompt);
          assert.equal(new Set(step.choices).size,step.choices.length,route);
          assert.equal(step.choices.filter(x=>x===step.answer).length,1,route);
        }
      }
    }
  }
});
test('review-only selections stay in their actual year; Geography has different missions by year', () => {
  assert.equal(gameYear('columns',6),3);
  assert.equal(hasChallenge('columns',6),false);
  assert.equal(challengeCases('columns',6).length,0);
  assert.equal(gameYear('map',5),4);
  assert.equal(challengeCases('map',5).length,0);
  assert.equal(gameYear('map',6),6);
  const scenes=availableYears.map(y=>challengeCases('geography',y)[0].scene);
  assert.equal(new Set(scenes).size,4);
  assert.ok(scenes.every((scene,i)=>i===0||scene.startsWith('Practice')));
});
