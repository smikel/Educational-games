import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {practiceRound} from '../dist/practice-round.mjs';

test('one welcome example, then ten scored challenges using fresh prompts first',()=>{
  let batch=0;
  const rounds=practiceRound(()=>{
    const start=batch++*2;
    return [{practice:true,word:'example'},{id:start},{id:start+1},{id:start+2}];
  });
  assert.equal(rounds.filter(task=>task.practice).length,1);
  assert.deepEqual(rounds.slice(1).map(task=>task.id),[0,1,2,3,4,5,6,7,8,9]);
});

test('finite decks repeat only after available exercises, without immediate repeats',()=>{
  let calls=0;
  const rounds=practiceRound(()=>{
    calls++;
    return [{kind:'pick',text:'first',choices:calls%2?[2,1]:[1,2]},
            {kind:'pick',text:'second',choices:[3,4]}];
  });
  assert.equal(rounds.length,10);
  assert.equal(calls,9);
  assert.ok(rounds.every((task,i)=>i===0 || task.text!==rounds[i-1].text));
});
