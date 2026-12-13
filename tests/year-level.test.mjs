import assert from 'node:assert/strict';
import { test } from 'node:test';
import { availableYears, chooseYear, availableAt, gameYear } from '../dist/year-level.mjs';

test('Year 3 stays the default, and a valid shared link overrides local preference', () => {
  assert.deepEqual(availableYears, [3,4,5,6]);
  assert.equal(chooseYear(null,null),3);
  for (const year of availableYears) {
    assert.equal(chooseYear(null,String(year)),year);
    assert.equal(chooseYear(String(year),'3'),year);
  }
  for (const invalid of ['7','','04','bad','3.0']) assert.equal(chooseYear(invalid,'4'),3);
});

test('routes appear at their first year and never fall back silently to younger defaults', () => {
  for (const [route,first,latest] of [
    ['map',4,6], ['clause',4,5], ['safari',5,5], ['stitch',5,6], ['market',6,6], ['press',6,6],
    ['clock',3,6], ['fractions',3,5], ['workshop',3,6], ['sleuth',3,6], ['spelling',3,6],
    ['garden',3,6], ['maths',3,4], ['match',3,3]
  ]) {
    for (const year of availableYears) assert.equal(availableAt(route,year),year>=first,route+' '+year);
    assert.equal(gameYear(route,6),latest,route);
    assert.equal(gameYear(route,7),null);
  }
  assert.equal(gameYear('map',5),4);
  assert.equal(gameYear('garbage',6),null);
});
