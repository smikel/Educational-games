import test from 'node:test';
import assert from 'node:assert/strict';
import {makeFractionRound4, makeClockRound4, makeMapRound, distance, stamp, duration} from '../dist/year4-maths.mjs';

function* rounds(generate) {
  let state = 4;
  const random = () => ((state = Math.imul(1664525,state) + 1013904223 >>> 0) / 2**32);
  for (let i = 0; i < 1002; i++) {
    const data = generate(i === 0 ? () => 0 : i === 1 ? () => .9999999 : random);
    assert.ok(data[0].practice && data.slice(1).every(q=>!q.practice));
    for (const q of data.filter(t => t.options)) {
      assert.equal(new Set(q.options).size, q.options.length);
      assert.equal(q.options.filter(t => t === q.answer).length, 1);
    }
    yield data;
  }
}

function rational(x) {
  if (!x.includes('/')) return Number(x);
  const [frac,whole] = x.split(' ').reverse();
  const [a,b] = frac.split('/').map(Number);
  return (Number(whole) || 0) + a/b;
}
test('Year 4 line pairs, decimal choices and mixed numbers have a unique correct length', () => {
  const parts = new Set();
  for (const [example, match, equivalent, decimal, read, hop] of rounds(makeFractionRound4)) {
    assert.equal(example.answer / example.d, .5);
    assert.equal(match.answer * match.parts, match.goal * match.d);
    parts.add(match.parts);
    for (const q of [equivalent,decimal,read]) {
      const target = q.n / q.d + Number(q === read);
      const exact = q.options.filter(option => Math.abs(rational(option)-target)<1e-9);
      assert.deepEqual(exact, [q.answer]);
    }
    assert.ok(hop.answer > hop.d && hop.answer < hop.d*2);
    assert.equal(hop.answer, hop.n + hop.d);
  }
  assert.deepEqual([...parts].sort(), [3,4,5]);
});

test('Year 4 clock questions calculate exact elapsed minutes and stay inside the same day', () => {
  assert.deepEqual([0,675,720,735,1439].map(stamp), ['12:00 am','11:15 am','12:00 pm','12:15 pm','11:59 pm']);
  assert.deepEqual([30,60,75,125].map(duration), ['30 min','1 h','1 h 15 min','2 h 5 min']);
  const totals = new Set();
  for (const [example, club, units, advance, reverse, picnic] of rounds(makeClockRound4)) {
    for (const q of [example,club,picnic]) {
      assert.ok(q.end > q.start && q.start >= 0 && q.end < 1440);
      assert.equal(q.answer,duration(q.end-q.start));
      assert.ok(Math.floor(q.start/60) < Math.floor(q.end/60));
    }
    assert.ok(picnic.start < 720 && picnic.end > 720);
    assert.equal(units.answer, duration(units.length));
    totals.add(units.length);
    assert.equal(advance.start + advance.length, advance.end);
    assert.equal(advance.answer,stamp(advance.end));
    assert.ok(advance.start<720 && advance.end>720 && advance.length<60);
    assert.equal(reverse.answer,stamp(reverse.end-reverse.length));
  }
  assert.ok(totals.size>=100);
});

function moved(key, instruction) {
  const [steps,word] = instruction.split(' ');
  const col = key.charCodeAt(0) + steps * ({east:1,west:-1}[word] || 0);
  const row = Number(key[1]) + steps * ({north:1,south:-1}[word] || 0);
  return String.fromCharCode(col)+row;
}
test('Map coordinates and bearings agree; every rotated pond puzzle is solvable in six moves', () => {
  const orientations = new Set();
  const directions = new Set();
  for (const [example,tree,dig,follow,missing,path] of rounds(makeMapRound)) {
    assert.equal(example.answer,'B2');
    assert.notEqual(tree.tree,tree.tent);
    assert.equal(tree.tree,tree.answer);
    assert.match(dig.answer,/^[A-D][1-4]$/);
    assert.notEqual(dig.answer,example.answer);
    const midway = moved(follow.start,follow.first);
    assert.match(midway,/^[A-D][1-4]$/);
    assert.equal(moved(midway,follow.second),follow.answer);
    assert.equal(moved(moved(missing.start,missing.first),'1 ' + missing.answer),missing.end);
    directions.add(missing.answer);
    orientations.add(path.start);
    assert.equal(distance(path.start,path.end),6);
    const visited = new Set([path.start]);
    let open = [path.start];
    for (let n=0;n<path.length;n++) {
      assert.ok(!open.includes(path.end));
      const next = [];
      for (const current of open) for (const dir of ['north','east','south','west']) {
        const square = moved(current,'1 '+dir);
        if (!/^[A-D][1-4]$/.test(square) || path.ponds.includes(square) || visited.has(square)) continue;
        visited.add(square);
        next.push(square);
      }
      open = next;
    }
    assert.ok(open.includes(path.end));
  }
  assert.equal(orientations.size,4);
  assert.equal(directions.size,4);
});

test('Fraction Trail uses expressed mathematical comparisons, totals and hundredths, with one correct result',()=>{
  const proper=new Set(), beyondOne=new Set(), totals=new Set(), decimals=new Set();
  const relations=new Set();
  for (const [,,,,,,first,second,sum,decimal] of rounds(makeFractionRound4)) {
    for(const [question,examples] of [[first,proper],[second,beyondOne]]) {
      const {a,b,c,d,answer}=question;
      const l=a/b, r=c/d;
      assert.equal(answer,Math.abs(l-r)<1e-10?'Equal':l>r?'Left':'Right');
      assert.ok([b,d].every(n=>n>=2&&n<=12));
      relations.add(answer);
      examples.add([a+'/'+b,c+'/'+d].sort().join(' | '));
    }
    assert.ok(first.a < first.b && first.c < first.d);
    assert.ok(second.a > second.b && second.c > second.d);
    assert.ok(Math.abs(rational(sum.answer)-(sum.a+sum.b)/sum.d)<1e-10);
    assert.equal(Number(decimal.answer), decimal.n/100);
    totals.add([sum.a,sum.b,sum.d].join('/'));
    decimals.add(decimal.n);
  }
  assert.ok(proper.size>540 && beyondOne.size>540 && totals.size>120 && decimals.size===99);
  assert.deepEqual([...relations].sort(),['Equal','Left','Right']);
});
