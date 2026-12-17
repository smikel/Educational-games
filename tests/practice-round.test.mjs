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

import { createFreshRounds, questionIdentity } from '../dist/practice-round.mjs';
function store() {
  const data = new Map();
  return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
}
test('100 reloads offer 1,000 distinct visible prompts, not shuffled choices or IDs',()=>{
  const storage=store(), seen=new Set(), size=1013;
  let draw=0, exhausted=0;
  const generate=()=>Array.from({length:18},(_,i)=>{
    const cursor=Math.floor(draw/size);
    const value=(draw++*73)%size;
    return {id:'display-copy-'+draw,prompt:'How many gems in '+value+' crates?',answer:value*4,
      choices:cursor%2?[value*4,value]:[value,value*4]};
  });
  for(let i=0;i<100;i++){
    const build=createFreshRounds('test-100',{storage,onShortfall:n=>exhausted+=n});
    const round=build(generate);
    assert.equal(round.length,10);
    for(const q of round){assert.ok(!seen.has(q.prompt));seen.add(q.prompt);}
  }
  assert.equal(seen.size,1000);
  assert.equal(exhausted,0);
});

test('metadata and order cannot disguise a duplicate, and separate modes remain independent',()=>{
  const storage=store();
  const a={prompt:'3 × 7',answer:21,options:[20,21],id:'a',why:'2 groups plus one'};
  const b={id:'b',options:[21,20],answer:21,prompt:'3 × 7',why:'7 + 7 + 7'};
  assert.equal(questionIdentity(a),questionIdentity(b));
  let shortage;
  const generate=()=>[a,b,{...a,prompt:'3 × 8',answer:24}];
  const round=createFreshRounds('small',{storage,onShortfall:n=>shortage=n})(generate,3);
  assert.equal(shortage,1);
  assert.equal(new Set(round.map(q=>q.prompt)).size,2);
  const other=createFreshRounds('another',{storage})(generate,2);
  assert.equal(new Set(other.map(q=>q.prompt)).size,2);
});
