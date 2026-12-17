import assert from 'node:assert/strict';
import { test } from 'node:test';
import { earnedGarden, gardenRewards, gardenStarHint, nextGardenStar, newGarden, readGarden, readGardenGames, surpriseRoute } from '../dist/garden.mjs';
const routes = ['maths','spelling','match','garden'];
const ids = result => result.map(item => item.id);

test('stars and carrots unlock specific visible ornaments without spending', () => {
  const totals = Object.freeze({stars:3, carrots:8, games:1});
  assert.deepEqual(ids(earnedGarden(totals)), ['flowers','veggies','pond','mushrooms']);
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

test('eight new illustrated prizes arrive without perfect scores, through the 100th learning round', () => {
  let totals = { stars:0, carrots:0, games:0 };
  const additions = [];
  for (let stars = 1; stars <= 100; stars++) {
    const after = { stars, carrots:stars * 10, games:1 };
    const added = newGarden(totals, after);
    additions.push(...added);
    assert.equal(newGarden(after, after).length, 0);
    totals = after;
  }
  const original = new Set(['flowers','veggies','pond','wings','lantern','tree']);
  assert.deepEqual(additions.filter(item => !original.has(item.id)).map(item => item.goal), [2,5,8,15,25,50,75,100]);
  assert.equal(new Set(additions.map(item => item.id)).size, gardenRewards.length - 1);
  assert.equal(nextGardenStar(totals), null);
  assert.equal(gardenStarHint({stars:1}), '1 more star for Mushroom trio.');
  assert.equal(gardenStarHint({stars:75}), '25 more stars for Starlight dragon.');
  assert.equal(gardenStarHint(totals), '');
});
