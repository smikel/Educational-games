import assert from 'node:assert/strict';
import {test} from 'node:test';
import { createMixedRounds, chooseMixedFollowUp } from '../dist/mixed-practice.mjs';
import { gameYear } from '../dist/year-level.mjs';
import { contextClueRounds } from '../dist/english-context-clues.mjs';
import { evidenceRounds } from '../dist/english-reading-evidence.mjs';
import { buildColumnProblem } from '../dist/columns.mjs';
import { hands, timeLabel } from '../dist/year3-maths.mjs';

const expected = ['Data and chance','Number','Reading','Shape and measure','Time','Words and sentences'];
for (const year of [3,4,5,6]) {
  test('mixed Year ' + year + ' has six distinct topics and rotates through eligible games',()=>{
    for (const rng of [()=>0,()=>.999999,Math.random]) {
      const draw = createMixedRounds(year,rng);
      let last, stories = new Set(), numbers = new Set(), english = new Set();
      for (let i=0;i<18;i++) {
        const round = draw();
        assert.deepEqual(round.slice(0,6).map(q=>q.topic).sort(),expected);
        assert.notEqual(round[0].topic,last);
        last = round.at(-1).topic;
        assert.equal(round.length,10);
        assert.equal(new Set(round.slice(6).map(q=>q.topic)).size,4);
        assert.ok(round.every((item,i)=>i===0 || item.topic!==round[i-1].topic));
        for (const {activity,topic,route,question,draw:render} of round) {
          assert.equal(gameYear(route,year),year);
          assert.ok(!['sudoku','2048'].includes(route));
          assert.equal(typeof render,'function');
          assert.ok(question && !question.practice);
          if (topic==='Reading') stories.add(activity);
          if (topic==='Words and sentences') english.add(activity);
          if (topic==='Number') numbers.add(activity);
          if (year!==3) assert.notEqual(activity,'Clock hands');
          if (year>4) assert.notEqual(activity,'Missing Number');
          if (year<5) assert.notEqual(activity,'Data Safari');
          if (year!==6) assert.notEqual(activity,'Garden Market');
        }
      }
      assert.deepEqual([...stories].sort(),['Reading Evidence','Story Sleuth','Text Trails']);
      assert.ok(english.has('Spelling Studio'));
      assert.ok(english.has('Context Clues'));
      assert.ok(numbers.has('Fraction Trail'));
      assert.ok(numbers.has('Place Value Lab'));
    }
  });
}
test('real hand angles include the hour’s fractional progress',()=>{
  assert.deepEqual(hands(4*60+45),{hour:142.5,minute:270});
  assert.deepEqual(hands(12*60),{hour:0,minute:0});
  assert.deepEqual(hands(18*60+17),{hour:188.5,minute:102});
  assert.equal(timeLabel(12*60),'12:00');
});
test('regroup across zero keeps 3, 9, 12 in their own columns',()=>{
  const q = buildColumnProblem(402,'−',178);
  assert.deepEqual(q.steps[0].after,[3,9,12]);
  assert.deepEqual([...q.steps].reverse().map(s=>s.answer),[2,2,4]);
  assert.equal(q.result,224);
});


for (const year of [3,4,5,6]) {
  test('mixed Year ' + year + ' uses every year-specific evidence passage before repeating',()=>{
    const draw = createMixedRounds(year,()=>.99);
    const bank = evidenceRounds(year);
    const ids = [];
    for (let i=0;i<15;i++) {
      for (const {question:q} of draw().filter(q=>q.activity==='Reading Evidence')) {
        ids.push(q.id);
        assert.ok(bank.some(item=>item.id===q.id));
        assert.equal(q.conclusions.length,3);
        assert.equal(new Set(q.conclusions).size,3);
        assert.equal(q.conclusions.filter(option=>option===q.answer).length,1);
        assert.ok(q.lines[q.evidence] && q.why);
      }
    }
    assert.deepEqual(new Set(ids.slice(0,3)),new Set(bank.map(q=>q.id)));
    assert.ok(ids.length>=5);
    assert.notEqual(ids[2],ids[3]);
    assert.notEqual(ids[3],ids[4]);
  });
}

for (const year of [3,4,5,6]) {
  test('mixed Year ' + year + ' rotates the full context-clues bank without repeating a case early',()=>{
    const draw = createMixedRounds(year,()=>.99);
    const bank = contextClueRounds(year);
    const ids = [];
    for (let i=0;i<27;i++) {
      const task = draw().find(q=>q.activity==='Context Clues');
      if (!task) continue;
      const q=task.question;
      ids.push(q.id);
      assert.ok(bank.some(item=>item.id===q.id));
      assert.equal(new Set(q.conclusions).size,3);
      assert.ok(q.conclusions.includes(q.answer));
      assert.ok(q.lines[q.evidence] && q.why);
      assert.ok(!q.lines[q.evidence].toLowerCase().includes(q.word.toLowerCase()));
      assert.equal(q.lines.filter(line=>line.toLowerCase().includes(q.word.toLowerCase())).length,1);
    }
    const full = new Set(bank.map(q=>q.id));
    assert.ok(ids.length>=6);
    assert.deepEqual(new Set(ids.slice(0,3)),full);
    assert.deepEqual(new Set(ids.slice(3,6)),full);
    assert.notEqual(ids[2],ids[3]);
  });
}

test('four mixed bonus slots balance across three rounds',()=>{
  const generate = createMixedRounds(5,()=>.62);
  const extras=Array.from({length:3},()=>generate().slice(6)).flat();
  for (const topic of expected) assert.equal(extras.filter(task=>task.topic===topic).length,2);
});


test('mixed follow-up chooses the repeated elapsed-time retries, not a measurement hint or another skill', () => {
  const round = createMixedRounds(4,()=>.6)();
  const outcomes = round.map((task,i)=>({task, hinted:[2,3].includes(i), retried:[2,7].includes(i)}));
  assert.deepEqual(chooseMixedFollowUp(outcomes,4), {route:'clock', skill:'Elapsed time', seen:2, retries:2, hintOnly:0});
  const distinct = {route:'clock', activity:'Clock Quest', question:{kind:'convert'}};
  assert.deepEqual(chooseMixedFollowUp([...outcomes,{task:distinct, hinted:true}],4),
    {route:'clock', skill:'Elapsed time', seen:2, retries:2, hintOnly:0});
});

test('mixed follow-up separates hints from retries, preserves the same year, and ignores fun or unavailable routes', () => {
  const round = createMixedRounds(6,()=>.6)();
  const outcomes = round.map((task,i)=>({task, hinted:i===2}));
  for (const route of ['sudoku','2048','maths']) {
    outcomes.push({task:{route,activity:route}, retried:true});
  }
  assert.deepEqual(chooseMixedFollowUp(outcomes,6), {route:'clock', skill:'Timetables', seen:2, retries:0, hintOnly:1});
  assert.equal(chooseMixedFollowUp(round.map(task=>({task})),6),null);
  const [first]=createMixedRounds(3,()=>.6)().filter(task=>task.route==='clock'&&task.activity!=='Clock hands');
  assert.deepEqual(chooseMixedFollowUp([{task:first,hinted:true}],3),
    {route:'clock', skill:'Durations', seen:1, retries:0, hintOnly:1});
});

test('Year 4 Mix it up: 100 distinct ten-question rounds across reloads',async()=>{
  const {questionIdentity}=await import('../dist/practice-round.mjs');
  for(const initial of [4,42,2048]){
    let state=initial;
    const rng=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32);
    const files=new Map(),storage={getItem:k=>files.get(k),setItem:(k,v)=>files.set(k,v)};
    const seen=new Set();
    for(let cycle=0;cycle<10;cycle++){
      const draw=createMixedRounds(4,rng,10,{persist:true,storage});
      for(let n=0;n<10;n++){
        const round=draw();
        assert.equal(round.length,10);
        assert.deepEqual(round.slice(0,6).map(q=>q.topic).sort(),expected);
        for(const q of round){
          const key=q.route+':'+questionIdentity(q.question);
          assert.ok(!seen.has(key),'Repeated '+q.activity+' in round '+(cycle*10+n+1)+' for seed '+initial);
          seen.add(key);
        }
      }
    }
    assert.equal(seen.size,1000);
  }
});
