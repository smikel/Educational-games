import assert from 'node:assert/strict';
import test from 'node:test';
import { clockTripHistory, clockTripIdentity, createClockTripRounds } from '../dist/clock-trip-challenge.mjs';

function arrivalByClock({depart, walk, bus}) {
  const m = depart % 60 + walk + bus;
  return [Math.floor(depart / 60) + Math.floor(m / 60), m % 60];
}

test('each ten-trip round balances outcomes and the earlier or later departure', () => {
  for (const rng of [() => 0, () => .99999, Math.random]) {
    const draw = createClockTripRounds({rng, storage:{}});
    for (let i = 0; i < 100; i++) {
      const counts = new Map();
      const round = draw();
      assert.equal(round.length, 10);
      for (const {trips, answer} of round) {
        assert.notEqual(trips[0].depart, trips[1].depart);
        for (const trip of trips) {
          assert.ok(trip.depart >= 680 && trip.depart < 720);
          assert.ok(trip.walk >= 4 && trip.walk <= 15 && trip.bus >= 6);
          assert.equal(arrivalByClock(trip)[0], 12);
          const gap = Math.abs(trip.depart / 2 - (trip.depart % 60) * 6);
          assert.ok(Math.min(gap, 360 - gap) >= 22);
        }
        const gap = arrivalByClock(trips[1])[1] - arrivalByClock(trips[0])[1];
        const winner = gap > 0 ? 0 : 1;
        assert.equal(answer, gap === 0 ? 'Same time' : winner ? 'Group B' : 'Group A');
        const label = gap === 0 ? answer : answer + (trips[winner].depart > trips[1-winner].depart ? ' Late' : ' Early');
        counts.set(label, (counts.get(label) ?? 0) + 1);
        assert.equal(clockTripIdentity({trips}),clockTripIdentity({trips:[...trips].reverse()}));
      }
      assert.deepEqual([...counts.values()],[2,2,2,2,2]);
    }
  }
});

test('32 seed simulations play 100 full rounds without repeats through nine reloads each', () => {
  for (let seed = 1; seed <= 32; seed++) {
    let state = seed;
    const rng = () => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 2 ** 32);
    const saved = new Map([['little-thinkers-seen-v1:clock:4:0', '["standard-marker"]']]);
    const seen = new Set();
    for (let reload = 0; reload < 10; reload++) {
      const draw = createClockTripRounds({rng, storage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}});
      for (let r = 0; r < 10; r++) {
        const round = draw();
        assert.equal(round.length, 10);
        for (const q of round) {
          const key = clockTripIdentity(q);
          assert.ok(!seen.has(key), 'repeated visible trip comparison');
          seen.add(key);
        }
      }
    }
    assert.equal(seen.size,1000);
    assert.equal(JSON.parse(saved.get('little-thinkers-seen-v1:' + clockTripHistory)).length,1000);
    assert.equal(saved.get('little-thinkers-seen-v1:clock:4:0'),'["standard-marker"]');
  }
});
