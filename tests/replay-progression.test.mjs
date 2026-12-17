import test from 'node:test';
import assert from 'node:assert/strict';
import { readReplayProgress, replayRound, replayIdentity } from '../dist/replay-progression.mjs';
import { loadBuddy, finishBuddy } from '../dist/buddy.mjs';

const games = ['pattern','geography','fractions','map','match','spelling'];
const perfect = {total:10,firstTry:10,masteryEligible:true};
const empty = () => readReplayProgress(null, games);
const play = (progress, route='pattern', year=3, result=perfect) => replayRound({progress,route,year,result,usesVariety:games.includes(route)});

test('new replay history does not read old stars as rounds, and restores only valid game-level data', () => {
  assert.deepEqual(readReplayProgress('invalid', games), empty());
  assert.deepEqual(readReplayProgress({stars:50, carrots:20, closet:['pattern']}, games),empty());
  assert.deepEqual(readReplayProgress({last:'other',repeat:2,mastery:{'pattern:3':15,'match:4':2,'fake:3':1,'geography:3':2}}, games),
    {last:'',repeat:0,mastery:{'pattern:3':3,'geography:3':2}});
});
test('the first two completions award stars, third and later still count, and another game resets', () => {
  let r = play(empty());
  assert.equal(r.getsStar,true);
  assert.equal(r.encourageVariety,false);
  r=play(r.progress); assert.equal(r.getsStar,true); assert.equal(r.encourageVariety,true);
  for (let i=0;i<100;i++) {
    r=play(r.progress, 'pattern', i%2 ? 3 : 4);
    assert.equal(r.getsStar,false);
    assert.equal(r.progress.repeat,3);
    assert.equal(r.encourageVariety,true);
  }
  assert.deepEqual(readReplayProgress(JSON.stringify(r.progress),games),r.progress);
  for (const nonIndividual of ['mix','spelling-bee','sudoku','garden','skills']) {
    const ignored=play(r.progress,nonIndividual);
    assert.equal(ignored.getsStar,true); // Normal Mixed Practice reward is unchanged.
    assert.equal(ignored.progress,r.progress);
  }
  r=play(r.progress,'fractions'); assert.equal(r.getsStar,true);
  assert.equal(play(r.progress).getsStar,true);
});
test('geography levels are distinct game identities and ordinary levels are not', () => {
  assert.equal(replayIdentity('geography',3),'geography:3');
  assert.equal(replayIdentity('pattern',3),replayIdentity('pattern',4));
  let p=empty();
  for (let i=0;i<3;i++) p=play(p,'geography',3).progress;
  const next=play(p,'geography',4);
  assert.equal(next.getsStar,true);
  assert.equal(next.progress.last,'geography:4');
});
test('mastery validates unassisted scores, survives interleaving, resets before earning and persists once earned', () => {
  let p=play(empty()).progress;
  assert.equal(p.mastery['pattern:3'],1);
  p=play(p,'geography').progress;
  p=play(p).progress;
  assert.equal(p.mastery['pattern:3'],2);
  for (const invalid of [undefined,{firstTry:10,total:10},{...perfect,total:0},{...perfect,firstTry:11},{...perfect,firstTry:10.5}]) {
    const r=play(p,'pattern',3,invalid ?? {});
    assert.equal(r.nextChallenge,false);
    assert.equal(r.progress.mastery['pattern:3'],2);
  }
  p=play(p,'pattern',3,{...perfect,firstTry:9}).progress;
  assert.equal(p.mastery['pattern:3'],undefined);
  p=play(p).progress; p=play(p).progress;
  const r=play(p); assert.equal(r.nextChallenge,true); assert.equal(r.justMastered,true);
  const after=play(r.progress,'pattern',3,{...perfect,firstTry:9});
  assert.equal(after.nextChallenge,true); assert.equal(after.justMastered,false);
  assert.equal(play(r.progress,'pattern',4).nextChallenge,false);
});
test('the top year still has its own challenge and a harder round does not count as another perfect normal round', () => {
  let r=play(empty(),'pattern',6);
  r=play(r.progress,'pattern',6);
  r=play(r.progress,'pattern',6);
  assert.equal(r.nextChallenge,true);
  assert.equal(r.progress.mastery['pattern:6'],3);
  assert.equal(r.progress.mastery['pattern:5'],undefined);
  const harder=play(empty(),'pattern',6,{...perfect,masteryEligible:false});
  assert.equal(harder.progress.mastery['pattern:6'],undefined);
});
test('completion with no additional star preserves previous rewards and can still unlock an outfit', () => {
  const buddy=loadBuddy({stars:17,carrots:21,closet:['maths'],outfit:'maths'});
  const r=finishBuddy(buddy,'pattern',perfect,{awardStar:false});
  assert.equal(r.state.stars,17);
  assert.equal(r.state.carrots,21);
  assert.deepEqual(r.state.closet,['maths','pattern']);
  assert.equal(finishBuddy(r.state,'mix',perfect).state.stars,18);
});
