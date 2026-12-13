import test from 'node:test';
import assert from 'node:assert/strict';
import { coverageCounts, groupSkills, validateSkillRows } from '../dist/skills-map.mjs';
import { gameYear } from '../dist/year-level.mjs';
import { gameTitles } from '../dist/game-titles.mjs';

const a = {id:'a',strand:'Number',concept:'Written addition',evidence:['AC9M3N03'],status:'playable',games:['columns'],practice:'Regroup ones.'};
const b = {id:'b',strand:'Space',concept:'Directions',evidence:['AC9M4SP02'],status:'partial',games:['map'],practice:'Review a route grid.'};
const c = {id:'c',strand:'Space',concept:'Compose shapes',evidence:['AC9M4SP01'],status:'gap',games:[],practice:'Build another shape from pieces.'};
const d = {id:'d',strand:'Oral',concept:'Give a presentation',evidence:['AC9E4LY07'],status:'together',games:[],practice:'Explain a favourite animal to a partner.'};

test('readiness is per concept, with playable, partial, planned and adult-led distinct',()=>{
  assert.deepEqual(coverageCounts([a,b,c,d]),{playable:1,partial:1,gap:1,together:1});
  assert.deepEqual([...groupSkills([a,b,c,d],'play').values()].flat(),[a,b]);
  assert.deepEqual([...groupSkills([a,b,c,d],'next').values()].flat(),[b,c,d]);
});

test('earlier revision or a link to the garden cannot masquerade as a ready same-year skill',()=>{
  assert.deepEqual(validateSkillRows([a],{year:3,gameTitles,gameYear}),[]);
  assert.ok(validateSkillRows([a],{year:4,gameTitles,gameYear}).some(x=>x.includes('this year')));
  assert.deepEqual(validateSkillRows([b,c,d],{year:5,gameTitles,gameYear}),[]);
  assert.ok(validateSkillRows([{...a,games:['garden']}],{year:3,gameTitles,gameYear})
    .some(x=>x.includes('unavailable game')));
  assert.ok(validateSkillRows([a,b,{...c,id:'a'}],{year:3,gameTitles,gameYear})
    .some(x=>x.includes('duplicate')));
});
