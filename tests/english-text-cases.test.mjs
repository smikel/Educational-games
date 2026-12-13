import test from 'node:test';
import assert from 'node:assert/strict';
import {makeCaseRound,checkCase} from '../dist/english-text-cases.mjs';
import {englishCoverage} from '../dist/english-coverage.mjs';
import {englishScopeGaps} from '../dist/english-curriculum-inventory.mjs';
import {gameYear} from '../dist/year-level.mjs';

// Independent keys: paraphrase, source, why that source fits, measured reply.
const answers={
  'Library chairs':['prams need room','Hill librarian','branch in our plan','in a corner'],
  'A quiet table':['space to talk','Hall survey','space we might change','rest open for chatting'],
  'More sports kits':['need storage','Cricket loans','this sport','keep the football shelf free'],
  'Chess club':['need the later session','Last term’s roll','old lunch sessions','keep the later session'],
  'The new gate':['clear entrance','After opening','new arrangement','check walking space'],
  'Art room':['light from','After the move','room we use now','away from the windows'],
  'More shade':['want a view','Pupil team','observations at noon','keep the swings clear'],
  'The class trip':['outdoor time','Class vote','one vote from every','picnic in the park'],
  'The lunch queue':['pressure on helpers','Queue monitors','instead of guessing','check workloads']
};

function* rounds() {
  let n=708;
  const rng=()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/2**32;
  for(const draw of [()=>0,()=>.9999,...Array(120).fill(rng)]) yield makeCaseRound(5,draw);
}

function bank() {
  const all=new Map();
  for(const cards of rounds()) for(const q of cards) all.set(q.title,q);
  return [...all.values()];
}

test('Cases use a separate coaching example and fresh checks of place, time and collection method',()=>{
  for(const bad of [3,4,6,'5',null]) assert.throws(()=>makeCaseRound(bad),RangeError);
  const independent=new Set();
  const order={view:new Set(),source:new Set(),reason:new Set(),reply:new Set()};
  for(const cards of rounds()) {
    assert.equal(cards.length,4);
    assert.equal(new Set(cards.map(q=>q.title)).size,4);
    assert.deepEqual(cards.map(q=>q.practice),[true,false,false,false]);
    assert.deepEqual(cards.slice(1).map(q=>q.kind).sort(),['method','place','timing']);
    for(const q of cards) {
      assert.equal(q.year,5);
      if(!q.practice) independent.add(q.title);
      for(const [k,list] of Object.entries(q.options)) order[k].add(list.indexOf(q.key[k]));
    }
  }
  assert.deepEqual([...independent].sort(),Object.keys(answers).sort());
  for(const [k,slots] of Object.entries(order)) assert.deepEqual([...slots].sort(),k==='reply'?[0,1,2]:[0,1]);
});

test('The nine records match the concern and question, not simply the newest or most official source',()=>{
  for(const q of bank()) {
    const expected=answers[q.title];
    assert.ok(q.quote && q.plan && q.ask && q.insight);
    for(const [k,i] of [['view',0],['source',1],['reason',2],['reply',3]]) {
      const choices=q.options[k];
      assert.equal(new Set(choices).size,k==='reply'?3:2);
      assert.deepEqual(choices.filter(choice=>choice.includes(expected[i])),[q.key[k]]);
    }
    assert.deepEqual(Object.keys(q.records).sort(),[...q.options.source].sort());
    assert.equal(new Set(Object.values(q.records)).size,2);
    assert.ok(q.options.reply.includes(q.promise) && q.promise!==q.key.reply);
    if(q.title==='Chess club') assert.match(q.records[q.key.source],/lunch chess/);
    if(q.title==='More shade') assert.match(q.records[q.key.source],/mapped the shade/);
  }
});

test('All 216 complete drafts have one supported case per topic, with field-specific feedback',()=>{
  let checked=0;
  for(const q of bank()) {
    let correct=0;
    for(const view of q.options.view) for(const source of q.options.source)
      for(const reason of q.options.reason) for(const reply of q.options.reply) {
        const draft=Object.freeze({view,source,reason,reply});
        const expected=answers[q.title];
        const issue=Object.keys(draft).find((k,i)=>!draft[k].includes(expected[i]));
        const result=checkCase(q,draft);
        checked++;
        assert.ok(result.complete);
        assert.equal(result.correct,!issue);
        if(!issue) { correct++; continue; }
        assert.equal(result.field,issue);
        assert.ok(result.clue);
        if(issue==='view') assert.match(result.clue,/concern/);
        if(issue==='source'||issue==='reason') assert.ok(result.clue.includes(q.insight));
        if(issue==='reply') assert.match(result.clue,reply===q.promise?/promises/:/misses the concern/);
      }
    assert.equal(correct,1);
  }
  assert.equal(checked,216);
});

test('Missing, foreign or malformed choices cannot finish a case',()=>{
  for(const q of bank()) {
    assert.equal(checkCase(q,null).complete,false);
    for(const field of Object.keys(q.key)) for(const value of [null,undefined,'','made up',[],[q.key[field]]]) {
      assert.deepEqual(checkCase(q,{...q.key,[field]:value}),{complete:false,correct:false,field});
    }
  }
});

test('Year 5 keeps AC9E5LA02 partial and explicitly separates fictional records from real research',()=>{
  const row=englishCoverage[5].find(r=>r.evidence.includes('AC9E5LA02'));
  assert.equal(row.status,'partial');
  assert.deepEqual(row.games,['text-trails','sleuth']);
  assert.ok(row.games.every(game=>gameYear(game,5)===5));
  assert.match(row.practice,/Build a case.*fictional.*real/);
  assert.match(englishScopeGaps[5].find(([code])=>code==='AC9E5LA02')[1],/real sources.*your own/);
  assert.ok(!englishCoverage[5].find(r=>r.evidence.includes('AC9E5LY06')).games.includes('text-trails'));
});
