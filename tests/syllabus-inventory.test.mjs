import test from 'node:test';
import assert from 'node:assert/strict';
import { mathsCurriculum, nswMathsOutcomes } from '../dist/maths-curriculum-inventory.mjs';
import { englishCurriculum, nswEnglishOutcomes } from '../dist/english-curriculum-inventory.mjs';

test('pinned official scope includes each year in both subjects and 197 distinct national codes', () => {
  assert.deepEqual(Object.keys(mathsCurriculum).map(Number), [3,4,5,6]);
  assert.deepEqual(Object.keys(englishCurriculum).map(Number), [3,4,5,6]);
  assert.deepEqual([3,4,5,6].map(y=>mathsCurriculum[y].length), [23,23,24,24]);
  assert.deepEqual([3,4,5,6].map(y=>englishCurriculum[y].length), [28,28,24,23]);
  const codes = [mathsCurriculum,englishCurriculum].flatMap(s=>Object.values(s).flatMap(entries=>entries.map(row=>row[0])));
  assert.equal(new Set(codes).size, 197);
});
test('both NSW stages include the common maths outcome and distinct handwriting outcomes', () => {
  assert.deepEqual([2,3].map(s=>nswMathsOutcomes[s].length),[21,22]);
  assert.deepEqual([2,3].map(s=>nswEnglishOutcomes[s].length),[11,9]);
  for(const stage of [2,3]){
    assert.ok(nswMathsOutcomes[stage].some(row=>row[0]==='MAO-WM-01'));
    for(const suffix of ['01','02']) assert.ok(nswEnglishOutcomes[stage].some(row=>row[0]===`EN${stage}-HANDW-${suffix}`));
  }
});
