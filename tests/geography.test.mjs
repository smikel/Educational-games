import assert from 'node:assert/strict';
import { test } from 'node:test';
import {availableYears,gameYear} from '../dist/year-level.mjs';
import {geographyLevels,geographyRound,mapLegend,checkGeography} from '../dist/geography-data.mjs';

test('geography has four non-fallback levels and five distinct missions per round',()=>{
  const kinds = ['map','climate','repair','case'];
  for (const [i,year] of availableYears.entries()) {
    assert.equal(gameYear('geography',year),year);
    const level = geographyLevels[year];
    assert.equal(level.stage,year<5?2:3);
    assert.equal(level.outcome,'HS'+level.stage+'-GEO-01');
    assert.equal(level.cards.length,8);
    assert.equal(new Set(level.cards.map(q=>q.prompt??q.scene)).size,8);
    const a = geographyRound(year,()=>0);
    const b = geographyRound(year,()=>0.9999);
    assert.equal(a.length,5);
    assert.equal(new Set(a).size,5);
    assert.notDeepEqual(a,b);
    assert.ok(a.every(q=>q.kind===kinds[i]));
  }
  assert.equal(gameYear('geography',2),null);
});

test('every geography mission has a unique supported solution, with valid maps, charts and costs',()=>{
  for (const {cards} of Object.values(geographyLevels)) {
    for (const q of cards) {
      assert.ok(q.title&&q.why);
      if (q.kind==='map') {
        assert.equal(q.cards.length,9);
        assert.ok(q.cards.every(key=>Object.hasOwn(mapLegend,key)));
        assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.cards.length);
      }
      if (q.kind==='climate') {
        assert.ok(q.choices[q.answer]);
        for (const [label,...values] of [q.a,q.b]) {
          assert.ok(label);
          assert.equal(values.length,4);
          assert.ok(values.every(n=>Number.isInteger(n)&&n>=0&&n<=200));
        }
      }
      if (q.kind==='repair') {
        for(const [label,cost] of q.choices) assert.ok(label&&Number.isInteger(cost)&&cost>0);
        assert.equal(q.answer.reduce((sum,i)=>sum+q.choices[i][1],0),q.budget);
        assert.equal(checkGeography(q,[...q.answer].reverse()),true);
        for(let i=0;i<q.choices.length;i++) {
          for(let j=i;j<q.choices.length;j++) {
            assert.equal(checkGeography(q,[i,j]),q.answer.includes(i)&&q.answer.includes(j)&&i!==j);
          }
        }
      } else if (q.kind==='case') {
        assert.ok(q.choices[q.answer]&&q.clues[q.evidence]);
        for(let i=0;i<q.choices.length;i++) {
          for(let j=0;j<q.clues.length;j++) assert.equal(checkGeography(q,[i,j]),i===q.answer&&j===q.evidence);
        }
        assert.equal(checkGeography(q,[q.answer]),false);
        assert.equal(checkGeography(q,[,q.evidence]),false);
      } else {
        assert.equal(checkGeography(q,[q.answer]),true);
        assert.equal(checkGeography(q,[q.answer,q.answer]),false);
        const choiceCount=q.choices?.length??9;
        for(let i=0;i<choiceCount;i++) assert.equal(checkGeography(q,[i]),i===q.answer);
      }
      assert.equal(checkGeography(q,[]),false);
    }
  }
});
