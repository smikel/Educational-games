import test from 'node:test';
import assert from 'node:assert/strict';
import {makeFractionRound5, makeClockRound5, makeSafariRound, time24} from '../dist/year5-maths.mjs';

function* rounds(generate) {
  let state = 5;
  const random = () => ((state = Math.imul(1664525,state) + 1013904223 >>> 0) / 2**32);
  for (let i = 0; i < 1002; i++) {
    const data = generate(i === 0 ? () => 0 : i === 1 ? () => .9999999 : random);
    assert.deepEqual(data.map(q => Boolean(q.practice)), [true,false,false,false,false,false]);
    for (const q of data.filter(t => t.options)) {
      assert.equal(new Set(q.options).size, q.options.length);
      assert.equal(q.options.filter(t => t === q.answer).length, 1);
    }
    yield data;
  }
}

function rational(x) {
  const [n,d] = x.split('/').map(Number);
  return n/d;
}
test('Year 5: percentages, decimals, ordering and steps match the exact trail lengths', () => {
  const benchmarks = new Set();
  for (const [demo,pct,decode,order,plus,minus] of rounds(makeFractionRound5)) {
    for (const q of [demo,pct]) {
      assert.equal(100*q.answer, q.pct*q.d);
      assert.ok(q.answer>0 && q.answer<q.d && Number.isInteger(q.answer));
    }
    benchmarks.add(decode.pct);
    assert.equal(new Set(decode.f).size,3);
    assert.equal(new Set(decode.decimals).size,3);
    assert.deepEqual(decode.f.filter(x=>rational(x)===decode.pct/100), [decode.answer[0]]);
    assert.deepEqual(decode.decimals.filter(x=>Number(x)===decode.pct/100), [decode.answer[1]]);
    assert.equal(order.d%order.b,0);
    assert.notEqual(order.a*order.d,order.b*order.c);
    assert.equal(rational(order.answer), Math.max(order.a/order.b,order.c/order.d));
    assert.deepEqual([plus.step,minus.step],[1,-1]);
    for (const q of [plus,minus]) {
      assert.equal(q.d%2,0);
      assert.ok(q.answer>=0 && q.answer<=q.d);
      assert.equal(q.answer-q.start, q.step*2);
    }
  }
  assert.deepEqual([...benchmarks].sort((a,b)=>a-b),[10,20,25,40,60,75,80,90]);
});

function minutes(text) {
  const [time,period] = text.split(' ');
  const [hour,minute] = time.split(':').map(Number);
  return 60*(period ? hour%12 + (period==='pm' ? 12 : 0) : hour) + minute;
}
test('Year 5: buildable 12/24-hour clocks, midnight, noon, tickets and a reachable tram arrival', () => {
  assert.deepEqual([0,720,1439].map(time24),['00:00','12:00','23:59']);
  const durations = new Set();
  for (const [demo,convert,midnight,noon,ticket,ride] of rounds(makeClockRound5)) {
    assert.ok(midnight.time<60 && midnight.answer.startsWith('00:'));
    assert.ok(noon.time>=720 && noon.time<780 && noon.answer.endsWith(' pm'));
    for (const q of [demo,convert,midnight,noon]) {
      assert.equal(new Set(q.hours).size,3);
      assert.ok(q.hours.includes(q.answer.split(':')[0]));
      assert.equal(minutes(q.answer), q.time);
      if (q.kind==='to24') assert.equal(q.answer,time24(q.time));
      else assert.match(q.answer,/^([1-9]|1[0-2]):[0-5]\d (am|pm)$/);
    }
    assert.deepEqual(ticket.options.filter(t=>minutes(t)===ticket.time),[ticket.answer]);
    assert.equal(minutes(ride.answer),ride.start+ride.length);
    assert.equal(ride.time, ride.start+ride.length);
    assert.ok(ride.length>0 && ride.length<=60 && ride.length%5===0);
    assert.ok(ride.start%60 + ride.length>=60 && ride.time<1440);
    durations.add(ride.length);
  }
  assert.equal(durations.size,4);
});

test('Data Safari: labels, scaled counts, differences, steepest rise, shared day and mode are unambiguous', () => {
  const days = ['Mon','Tue','Wed','Thu','Fri'];
  const scales = new Set(), animals = new Set();
  for (const [trace,peak,gap,rise,match,mode] of rounds(makeSafariRound)) {
    for (const q of [trace,peak,gap,rise,match]) {
      assert.equal(q.values.length,5);
      for (const v of [...q.values,...(q.second || [])]) {
        assert.ok(v>=0 && v<=5*q.step && v%q.step===0);
      }
    }
    scales.add(peak.step);
    animals.add(peak.animal);
    assert.equal(trace.values[1], trace.answer);
    const indices = (xs,n) => xs.flatMap((v,i)=>v===n ? [i] : []);
    assert.deepEqual(indices(peak.values, Math.max(...peak.values)),[days.indexOf(peak.answer)]);
    assert.equal(gap.values[3] - gap.values[1],gap.answer);
    assert.ok(gap.answer>0);
    const jumps = rise.values.slice(1).map((v,i)=>v-rise.values[i]);
    const largest = Math.max(...jumps);
    assert.ok(largest>0);
    assert.deepEqual(indices(jumps,largest).map(i=>days[i]+' → '+days[i+1]),[rise.answer]);
    assert.deepEqual(days.filter((day,i)=>match.values[i]===match.second[i]),[match.answer]);
    assert.equal(mode.values.length,7);
    assert.deepEqual([...new Set(mode.values)].filter(v=>indices(mode.values,v).length>=3),[mode.answer]);
    assert.equal(indices(mode.values,mode.answer).length,3);
  }
  assert.deepEqual([...scales].sort(),[2,5]);
  assert.equal(animals.size,4);
});
