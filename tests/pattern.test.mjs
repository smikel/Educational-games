import test from 'node:test';
import assert from 'node:assert/strict';
import { makePatternRound, makePatternPractice, patternHint } from '../dist/pattern.mjs';

test('the six numbers follow one taught rule, with one matching choice', () => {
  let seed = 8;
  const rng = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32);
  const slots = new Set();
  for (let r = 0; r < 1002; r++) {
    const round = makePatternRound(r === 0 ? () => 0 : r === 1 ? () => 0.9999999 : rng, 'extension');
    assert.deepEqual(round.map(q => q.kind), ['up', 'down', 'growing', 'double', 'alternate']);
    for (const q of round) {
      const {sequence, choices, answer} = q;
      assert.equal(sequence.length, 5);
      assert.equal(choices.length, 4);
      assert.equal(new Set(choices).size, 4);
      assert.equal(choices.filter(value => value === answer).length, 1);
      assert.ok(choices.every(value => !sequence.includes(value)));
      const all = [...sequence, answer];
      assert.ok([...all, ...choices].every(x => Number.isInteger(x) && x > 0 && x <= 80));
      const jumps = all.slice(1).map((n, i) => n - all[i]);
      if (q.kind === 'double') {
        assert.ok(all.slice(1).every((n, i) => n === all[i] * 2));
      } else if (q.kind === 'growing') {
        assert.ok([2, 3].includes(jumps[0]));
        assert.ok(jumps.every((n, i) => n === jumps[0] * (i + 1)));
        assert.equal(q.fact, sequence[4] + ' + ' + jumps[4] + ' = ' + answer);
        assert.match(patternHint(q), /bigger/);
      } else if (q.kind === 'alternate') {
        assert.notEqual(jumps[0], jumps[1]);
        assert.ok(jumps.every((n, i) => n === jumps[i % 2]));
      } else {
        assert.ok(jumps.every(n => n === jumps[0]));
        assert.equal(jumps[0] > 0, q.kind === 'up');
      }
      assert.ok(patternHint(q).length > 10);
      assert.ok(q.fact.endsWith('= ' + answer));
      slots.add(choices.indexOf(answer));
    }
  }
  assert.equal(slots.size, 4);
});

test('ten different, solvable patterns per year, even when random draws repeat', () => {
  let state = 43;
  const random = () => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 2 ** 32);
  for (const year of [3,4,5,6]) {
    for (let i = 0; i < 502; i++) {
      const tasks = makePatternPractice(year, i === 0 ? () => 0 : i === 1 ? () => .999999 : random);
      assert.equal(tasks.length,10);
      assert.equal(new Set(tasks.map(q => q.sequence.join(','))).size,10);
      if (year === 3) assert.deepEqual(tasks.map(q => q.jumps[0]), [2,5,10,-5,-10,2,5,10,-5,-10]);
      if (year === 4 || year === 6) assert.deepEqual(tasks.map(q => q.kind),
        ['up','down','growing','double','alternate','up','down','growing','double','alternate']);
      if (year === 5) assert.deepEqual(tasks.map(q => q.kind),
        ['up','down','growing','halve','common','up','down','growing','halve','common']);
      for (const q of tasks) {
        const {sequence, choices, answer, kind} = q;
        assert.equal(choices.length,4);
        assert.equal(new Set(choices).size,4);
        assert.ok(choices.includes(answer) && choices.every(x => !sequence.includes(x)));
        const scale = year === 6 ? 10 : 1;
        assert.ok([...sequence, ...choices].every(x => x > 0 && Number.isInteger(x * scale)));
        assert.equal(sequence.some(x => !Number.isInteger(x)), year === 6);
        const terms = [...sequence,answer].map(x => x * scale);
        const jumps = terms.slice(1).map((v,j) => v - terms[j]);
        if (kind === 'double') assert.ok(terms.slice(1).every((v,j) => v === terms[j]*2));
        else if (kind === 'halve') assert.ok(terms.slice(1).every((v,j) => v === terms[j]/2));
        else if (kind === 'alternate') assert.ok(jumps.every((v,j) => v === jumps[j%2]));
        else if (kind === 'growing') assert.ok(jumps.every((v,j) => v === (j+1)*jumps[0]));
        else assert.ok(jumps.every(v => v === jumps[0]));
        if (kind === 'common') {
          const [a,b] = q.prompt.match(/\d+/g).map(Number);
          assert.ok(terms.every(v => v%a === 0 && v%b === 0));
          for (let n = sequence.at(-1)+1; n < answer; n++) assert.ok(n%a || n%b);
        }
        assert.ok(patternHint(q).length > 10);
        assert.ok(q.fact.endsWith('= ' + answer));
        assert.doesNotMatch(q.fact + patternHint(q),/\.\d{2}/);
      }
    }
  }
});

test('100 full rounds of actually distinct displayed patterns at each year level',async()=>{
  const {createFreshRounds}=await import('../dist/practice-round.mjs');
  const {makePatternPractice}=await import('../dist/pattern.mjs');
  for(const year of [3,4,5,6]){
    let seed=year;
    const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
    const local=new Map(), storage={getItem:k=>local.get(k), setItem:(k,v)=>local.set(k,v)};
    const key=q=>JSON.stringify([q.prompt,q.sequence]);
    const seen=new Set();
    for(let i=0;i<100;i++){
      let batch=0;
      const draw=createFreshRounds('pattern:'+year,{key,storage});
      const round=draw(()=>makePatternPractice(year,rng,{extended:batch++>0}));
      assert.equal(round.length,10);
      for(const q of round){
        assert.ok(!seen.has(key(q)),`Year ${year} repeated ${key(q)}`);
        seen.add(key(q));
        assert.equal(q.choices.filter(c=>c===q.answer).length,1);
      }
    }
    assert.equal(seen.size,1000);
  }
});
