import test from 'node:test';
import assert from 'node:assert/strict';
import {createSleuthReplay, englishRound, makeSleuthReplayCandidates} from '../dist/english.mjs';
import { answersForLength, createWordReplay, WORD_LENGTHS } from '../dist/spelling.mjs';

const storage = () => {
  const data = new Map();
  return () => ({
    getItem: key => data.get(key) ?? null,
    setItem: (key,value) => data.set(key,value),
  });
};

// Compare displayed reading text and prompt, not metadata/case numbers,
// different orders of the same lines, or swapped answer options.
const caseKey = q => [...q.lines].sort().join('\n') + '\n' + q.question;

for (const year of [3,4,5,6]) test('Story Sleuth Year '+year+' has no repeated case in 100 ten-check rounds', () => {
  const newStorage = storage(), previous = new Set(), passages = new Set(), answers = new Set();
  let expected = 0;
  for(let r=0;r<100;r++) {
    // Deliberately degenerate RNG and a fresh storage wrapper each time, like
    // returning via the catalogue or reloading and restoring the saved game.
    const round = createSleuthReplay(year,{rng:()=>0,storage:newStorage()})();
    const state=englishRound(round);
    assert.equal(round.length,12);
    assert.equal(state.score.total,10);
    for(let i=0;i<12;i+=2) {
      const [infer,evidence]=round.slice(i,i+2);
      assert.equal(infer.practice, !i);
      assert.equal(evidence.practice, !i);
      const key=caseKey(infer);
      assert.ok(!previous.has(key),year+' repeat after '+r+' rounds: '+key);
      previous.add(key);
      passages.add([...infer.lines].sort().join('\n'));
      answers.add(infer.answer);
      assert.deepEqual(infer.lines,evidence.choices);
      assert.equal(evidence.inference,infer.answer);
      assert.ok(infer.lines.includes(evidence.answer));
      for(const q of [infer,evidence]) {
        assert.equal(new Set(q.choices).size,q.choices.length);
        assert.equal(q.choices.filter(option=>option===q.answer).length,1);
        assert.equal(state.tryAnswer(q.answer),true);
        assert.equal(state.advance(),true);
      }
      expected++;
    }
    assert.equal(state.score.firstTry,10);
  }
  assert.equal(previous.size,expected);
  assert.equal(passages.size,600,'No recycled passage merely renamed or re-asked');
  assert.ok(answers.size>=85,'Inference answers change, not just scene decorations');
});

test('Sleuth Mixed Practice candidate provider exposes three scored evidence skills', () => {
  let x=42;
  const rng=()=> ((x=Math.imul(x,1664525)+1013904223>>>0)/2**32);
  const pool=new Set();
  for(let r=0;r<200;r++) {
    const cases=makeSleuthReplayCandidates(rng,4).filter(q=>q.kind==='evidence'&&!q.practice);
    assert.equal(cases.length,3);
    for(const q of cases) pool.add(caseKey(q));
  }
  assert.ok(pool.size>300);
});

test('Word Detective retains 100 distinct real answers per length after restarts', () => {
  const newStorage=storage(), seen = new Map(WORD_LENGTHS.map(n=>[n,new Set()]));
  for(let r=0;r<100;r++) {
    const next=createWordReplay({rng:()=>0,storage:newStorage()});
    for(const n of WORD_LENGTHS) {
      const word=next(n), words=seen.get(n);
      assert.ok(answersForLength(n).includes(word));
      assert.ok(!words.has(word),word);
      words.add(word);
    }
  }
});
