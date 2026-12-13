import assert from 'node:assert/strict';
import { test } from 'node:test';
import { earnedGarden, newGarden, readGarden, readGardenGames, surpriseRoute } from '../dist/garden.mjs';
const routes = ['maths','spelling','match','garden'];
const ids = result => result.map(item => item.id);

test('stars and carrots unlock specific visible ornaments without spending', () => {
  const totals = Object.freeze({stars:3, carrots:8, games:1});
  assert.deepEqual(ids(earnedGarden(totals)), ['flowers','veggies','pond']);
  assert.deepEqual(ids(newGarden({stars:2, carrots:7, games:1}, totals)), ['veggies','pond']);
  assert.deepEqual(ids(earnedGarden({stars:0, carrots:0, games:0})), []);
});

test('three distinct games unlock butterflies; legacy totals never invent a route', () => {
  assert.deepEqual(readGardenGames('["maths","garden","maths","match","unknown"]', routes), ['maths','match']);
  assert.deepEqual(readGardenGames(null, routes), []);
  assert.ok(!ids(earnedGarden({stars:9, carrots:99, games:2})).includes('wings'));
  assert.ok(ids(earnedGarden({stars:3, carrots:10, games:3})).includes('wings'));
});

test('hidden ornaments are sanitised and do not affect unlock eligibility', () => {
  assert.deepEqual(readGarden('["wings","wings","styles.css"]'), ['wings']);
  assert.deepEqual(readGarden('broken'), []);
  assert.deepEqual(readGarden({flowers:1}), []);
});

test('surprise avoids immediately repeating a game and never selects the garden', () => {
  assert.equal(surpriseRoute(routes, 'maths', () => 0), 'spelling');
  assert.equal(surpriseRoute(routes, 'maths', () => .99), 'match');
  assert.equal(surpriseRoute(['garden','maths'], 'maths', () => 0), 'maths');
  assert.equal(surpriseRoute(['garden'], 'maths', () => 0), null);
});
