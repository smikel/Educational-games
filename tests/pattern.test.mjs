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

test('Challenge has solvable year-specific first and interior gaps, with four distinct choices', async () => {
  const {makePatternChallenge} = await import('../dist/pattern.mjs');
  for (const year of [3,4,5,6]) {
    let state = 9 * year;
    const random = () => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 2 ** 32);
    for (let sample = 0; sample < 502; sample++) {
      const tasks = makePatternChallenge(year, sample === 0 ? () => 0 : sample === 1 ? () => .9999999 : random);
      assert.equal(tasks.length, 10);
      const scale = year === 6 ? 10 : 1;
      for (const [i, q] of tasks.entries()) {
        const {sequence, choices, answer, kind, gapIndex} = q;
        assert.equal(sequence.length, 6);
        assert.equal(sequence.filter(v => v === null).length, 1);
        assert.equal(gapIndex, sequence.indexOf(null));
        assert.ok(i < 5 ? gapIndex === 0 : gapIndex >= 1 && gapIndex <= 4);
        assert.equal(choices.length, 4);
        assert.equal(new Set(choices).size, 4);
        assert.ok(choices.includes(answer));
        assert.ok(choices.every(n => !sequence.includes(n)));
        const scaled = sequence.map(n => n === null ? null : n * scale);
        assert.ok([...scaled.filter(n => n !== null), ...choices.map(n => n * scale)].every(Number.isInteger));
        const givenJumps = new Map(scaled.slice(1).flatMap((n, j) =>
          n == null || scaled[j] == null ? [] : [[j + 1, n - scaled[j]]]));
        const right = scaled[gapIndex + 1];
        const [knownSlot, knownJump] = givenJumps.entries().next().value;
        const recovered = kind === 'double' ? right / 2
          : kind === 'halve' ? right * 2
          : kind === 'alternate' ? right - [...givenJumps].find(([j]) => j % 2 === (gapIndex + 1) % 2)[1]
          : kind === 'growing' ? right - (gapIndex + 1) * knownJump / knownSlot
          : right - knownJump;
        assert.equal(recovered, answer * scale, JSON.stringify(q));
        if (year === 3) assert.ok([2,5,10].includes(Math.abs(knownJump)));
        if (year === 5 && kind === 'common') {
          const [a,b] = q.prompt.match(/\d+/g).map(Number);
          assert.equal(recovered % a, 0);
          assert.equal(recovered % b, 0);
        }
        assert.ok(patternHint(q).length > 10);
      }
    }
  }
});

test('Challenge supplies 1,000 distinct visible patterns per tested year and seed without consuming Standard history', async () => {
  const {createFreshRounds} = await import('../dist/practice-round.mjs');
  const {makePatternChallenge} = await import('../dist/pattern.mjs');
  const key = q => JSON.stringify([q.prompt, q.sequence]);
  for (const year of [3,4,5,6]) {
    for (let initial = 1; initial <= 20; initial++) {
      let seed = (initial * 9551 + year) >>> 0;
      const rng = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 2 ** 32);
      const scope = 'pattern:' + year;
      const local = new Map();
      const storage = {getItem:k=>local.get(k), setItem:(k,v)=>local.set(k,v)};
      createFreshRounds(scope, {key, storage})(() => makePatternPractice(year, rng));
      const before = local.get('little-thinkers-seen-v1:' + scope);
      const seen = new Set();
      for (let i = 0; i < 100; i++) {
        const draw = createFreshRounds(scope + ':challenge', {key, storage,
          onShortfall:missed=>assert.fail('Challenge short by ' + missed)});
        const round = draw(() => makePatternChallenge(year, rng));
        assert.equal(round.length, 10);
        for (const q of round) {
          assert.ok(!seen.has(key(q)), 'Year ' + year + ' repeated a visible question');
          seen.add(key(q));
        }
      }
      assert.equal(seen.size, 1000);
      assert.equal(local.get('little-thinkers-seen-v1:' + scope), before);
    }
  }
});
