import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadBuddy, answerBuddy, finishBuddy, dressBuddy, buddyExpression } from '../dist/buddy.mjs';
test('a correct answer adds one carrot and a wrong answer lowers mood without removing rewards', () => {
  let b=loadBuddy(null);
  b=answerBuddy(b,false); assert.equal(buddyExpression(b.mood),'disappointed'); assert.equal(b.carrots,0);
  b=answerBuddy(b,false); assert.equal(buddyExpression(b.mood),'sad');
  b=answerBuddy(b,false); assert.equal(b.mood,-2);
  for (let i=0;i<5;i++) b=answerBuddy(b,true);
  assert.equal(buddyExpression(b.mood),'thrilled'); assert.equal(b.carrots,5);
  b=answerBuddy(b,false); assert.equal(buddyExpression(b.mood),'happy'); assert.equal(b.carrots,5);
  assert.equal(answerBuddy(b,'hint'), b);
});
test('finishing gives one star and only perfect results unlock each accessory once', () => {
  let b=answerBuddy(loadBuddy(null),true);
  let r=finishBuddy(b,'maths',{firstTry:4,total:5});
  assert.equal(r.unlocked,''); assert.equal(r.state.stars,1); assert.equal(r.state.carrots,1);
  r=finishBuddy(r.state,'maths',{firstTry:5,total:5});
  assert.equal(r.unlocked,'maths'); assert.equal(r.state.outfit,'maths');
  r=finishBuddy(r.state,'maths',{firstTry:5,total:5}); assert.equal(r.unlocked,''); assert.equal(r.state.closet.length,1);
  r=finishBuddy(r.state,'match',{turns:7,pairs:6}); assert.equal(r.unlocked,'');
  r=finishBuddy(r.state,'match',{turns:6,pairs:6}); assert.equal(r.unlocked,'match');
  r=finishBuddy(r.state,'spelling',{won:false}); assert.equal(r.unlocked,'');
  r=finishBuddy(r.state,'spelling',{won:true}); assert.equal(r.unlocked,'spelling');
  r=finishBuddy(r.state,'pattern',{firstTry:5,total:5}); assert.equal(r.unlocked,'pattern');
  assert.equal(r.state.stars,8); assert.equal(r.state.carrots,1);
  assert.equal(dressBuddy(r.state,'').outfit,'');
  assert.equal(dressBuddy(r.state,'maths').outfit,'maths');
  assert.equal(dressBuddy(r.state,'fake'),r.state);
});
test('restores only valid local totals and outfits; mood starts fresh', () => {
  assert.deepEqual(loadBuddy('broken'),loadBuddy(null));
  assert.deepEqual(loadBuddy({mood:99,carrots:8,stars:-2,closet:['maths','undocumented','maths'],outfit:'undocumented'}),
    {mood:0,carrots:8,stars:0,closet:['maths'],outfit:''});
});

test('new Year 3 games preserve old outfits and unlock only with a perfect check', () => {
  let b = loadBuddy({ closet:['maths'], outfit:'maths' });
  for (const route of ['fractions','clock','workshop','sleuth']) {
    b = finishBuddy(b, route, { firstTry: 2, total: 3 }).state;
    assert.ok(!b.closet.includes(route));
    const reward = finishBuddy(b, route, { firstTry: 3, total: 3 });
    assert.equal(reward.unlocked, route);
    b = reward.state;
  }
  const restored = loadBuddy(JSON.stringify(b));
  assert.deepEqual(restored.closet, ['maths','fractions','clock','workshop','sleuth']);
  assert.equal(restored.outfit, 'sleuth');
});
