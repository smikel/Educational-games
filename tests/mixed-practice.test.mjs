import assert from 'node:assert/strict';
import {test} from 'node:test';
import { createMixedRounds } from '../dist/mixed-practice.mjs';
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
        assert.deepEqual(round.map(q=>q.topic).sort(),expected);
        assert.notEqual(round[0].topic,last);
        last = round.at(-1).topic;
        for (const {activity,topic,question,draw:render} of round) {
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
      assert.deepEqual([...stories].sort(),['Story Sleuth','Text Trails']);
      assert.ok(english.has('Spelling Studio'));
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

