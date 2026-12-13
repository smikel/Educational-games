import test from 'node:test';
import assert from 'node:assert/strict';
import {makeMarketRound, makeClockRound6, makeMapRound6, money} from '../dist/year6-maths.mjs';

function* rounds(generate) {
  let state = 6;
  const random = () => ((state = Math.imul(1664525,state) + 1013904223 >>> 0) / 2**32);
  for (let i=0;i<1002;i++) {
    const data = generate(i===0 ? () => 0 : i===1 ? () => .9999999 : random);
    assert.deepEqual(data.map(q=>Boolean(q.practice)),[true,false,false,false,false,false]);
    yield data;
  }
}

const cost = ({price,off}) => price - price*off/100;
test('Garden Market: exact change, realistic till keys, unique budgets, discount comparisons and one delivery fee', () => {
  assert.deepEqual([0,50,1300,1350].map(money),['$0','$0.50','$13','$13.50']);
  const winners = new Set(), totals = new Set(), orders = new Set();
  for (const [demo,till,estimate,compare,basket,order] of rounds(makeMarketRound)) {
    for (const q of [demo,till]) {
      assert.equal(q.answer,cost(q.offer));
      assert.ok(q.answer>0 && q.answer%50===0 && q.answer<q.offer.price);
    }
    for (const [q,correct] of [[estimate,estimate.answer],[compare,compare.diff],[order,order.change]]) {
      assert.equal(new Set(q.options).size,3);
      assert.ok(q.options.includes(correct));
    }
    const rounded = Math.round(estimate.offer.price/1000)*1000;
    assert.equal(estimate.answer,cost({...estimate.offer,price:rounded}));
    const [cheap,dear] = [...compare.stalls].sort((a,b)=>cost(a)-cost(b));
    assert.equal(cheap.name,compare.answer);
    assert.ok(cost(cheap)<cost(dear));
    assert.equal(cost(dear)-cost(cheap),compare.diff);
    winners.add(cheap.name);
    // Exhaustively evaluate all pairs, independent of the generated winner.
    const possible = [];
    for (let i=0;i<4;i++) for (let j=0;j<i;j++) {
      const a = basket.packs[i], b = basket.packs[j];
      if (cost(a)+cost(b)<=basket.budget) possible.push({sum:cost(a)+cost(b),pair:[a.name,b.name].sort()});
    }
    const max = Math.max(...possible.map(p=>p.sum));
    assert.deepEqual(possible.filter(p=>p.sum===max),[{sum:basket.total,pair:[...basket.answer].sort()}]);
    totals.add(max);
    assert.equal(Math.floor((order.budget-order.fee)/cost(order.offer)),order.answer);
    assert.equal(order.budget-order.fee-order.answer*cost(order.offer),order.change);
    assert.ok(order.answer>=1 && order.answer<=8);
    orders.add(order.answer);
  }
  assert.deepEqual([winners.size,totals.size,orders.size],[2,4,4]);
});

test('Clock Quest Year 6: deadlines, trip length, exact connections and combinations have one answer set', () => {
  const winners = new Set(), windows = new Set();
  for (const [first,latest,fastest,walk,change,window] of rounds(makeClockRound6)) {
    for (const q of [first,latest,fastest,walk,change,window]) {
      let before = -1;
      for (const {depart,arrive} of q.rows) {
        assert.ok(depart>before && depart<arrive && arrive<1440);
        before = depart;
      }
    }
    assert.deepEqual(first.answer,[first.rows.find(r=>r.depart>=first.ready).id]);
    assert.deepEqual(latest.answer,[latest.rows.filter(r=>r.arrive<=latest.deadline).at(-1).id]);
    const shortest = Math.min(...fastest.rows.map(r=>r.arrive-r.depart));
    assert.deepEqual(fastest.rows.filter(r=>r.arrive-r.depart===shortest).map(r=>r.id),fastest.answer);
    winners.add(fastest.answer[0]);
    const bus = walk.rows.find(r=>r.id===walk.ride);
    assert.equal(walk.answer,bus.arrive+walk.walk);
    assert.ok(walk.answer>bus.depart && walk.answer-bus.depart<=60 && (walk.answer-bus.depart)%5===0);
    assert.deepEqual(change.answer,[change.rows.find(r=>r.depart>=change.arrival+change.transfer).id]);
    assert.notEqual(change.rows.find(r=>r.depart>=change.arrival).id,change.answer[0]);
    assert.deepEqual(window.rows.filter(r=>r.depart>=window.ready && r.arrive<=window.deadline).map(r=>r.id),window.answer);
    assert.equal(window.answer.length,2);
    windows.add(window.answer.join(''));
  }
  assert.equal(winners.size,4);
  assert.equal(windows.size,3);
});

test('Treasure Map Year 6: all quadrants, axes, reachable displacements and reverse paths', () => {
  const move = (p,d) => [p[0]+d[0],p[1]+d[1]];
  const directions = new Set(), landings = new Set();
  for (const [demo,plot,read,gate,describe,reverse] of rounds(makeMapRound6)) {
    for (const p of [demo.answer,plot.answer,read.answer,gate.start,gate.answer,
      describe.start,describe.end,reverse.answer,reverse.end]) {
      assert.ok(p.every(v=>Number.isInteger(v) && Math.abs(v)<=2));
    }
    const signs = [demo,plot,read,reverse].map(q=>q.answer.map(Math.sign));
    assert.deepEqual(signs,[[1,1],[-1,1],[1,-1],[-1,-1]]);
    assert.deepEqual(move(gate.start,gate.delta),gate.answer);
    assert.equal(gate.answer.filter(n=>n===0).length,1);
    landings.add(gate.answer.join(','));
    assert.deepEqual(move(describe.start,describe.answer),describe.end);
    for (const n of describe.answer) {
      assert.ok([-4,-2,2,4].includes(n));
      directions.add(n);
    }
    assert.deepEqual(move(reverse.answer,reverse.delta),reverse.end);
  }
  assert.deepEqual([...directions].sort((a,b)=>a-b),[-4,-2,2,4]);
  assert.equal(landings.size,8);
});
