import assert from 'node:assert/strict';
import { test } from 'node:test';
import { availableYears, chooseYear, availableAt } from '../dist/year-level.mjs';

test('Year 3 remains the default; a valid shared link overrides a saved preference', () => {
  assert.deepEqual(availableYears, [3, 4, 5]);
  assert.equal(chooseYear(null, null), 3);
  assert.equal(chooseYear(null, '4'), 4);
  assert.equal(chooseYear('3', '4'), 3);
  assert.equal(chooseYear('4', '3'), 4);
  assert.equal(chooseYear('5', '3'), 5);
  assert.equal(chooseYear(null, '5'), 5);
  for (const invalid of ['6', '', '04', 'garbage', '3.0']) {
    assert.equal(chooseYear(invalid, '4'), 3);
  }
});

test('Year 4 game routes cannot accidentally mount in the Year 3 catalogue', () => {
  for (const route of ['map', 'clause']) {
    assert.equal(availableAt(route, 3), false);
    assert.equal(availableAt(route, 4), true);
    assert.equal(availableAt(route, 5), true);
  }
  for (const route of ['safari','stitch']) {
    assert.equal(availableAt(route, 3), false);
    assert.equal(availableAt(route, 4), false);
    assert.equal(availableAt(route, 5), true);
  }
  for (const route of ['fractions', 'clock', 'columns', 'workshop', 'sleuth', 'spelling']) {
    assert.equal(availableAt(route, 3), true);
    assert.equal(availableAt(route, 4), true);
    assert.equal(availableAt(route, 6), false);
  }
});
