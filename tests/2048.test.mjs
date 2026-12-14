import assert from 'node:assert/strict';
import {test} from 'node:test';
import { slideTiles, spawnTile, noMoves, newTiles, playTileMove, undoTileMove } from '../dist/2048.mjs';

const empty=n=>Array(n).fill(0);
const board4=(...v)=>[...v,...empty(16-v.length)];
const board3=(...v)=>[...v,...empty(9-v.length)];
const start=(size,cells,extra={})=>({...newTiles(size,()=>0),cells,...extra});

test('equal tiles merge exactly once, from the direction of movement',()=>{
  const board=board4(2,2,2,2,4,4,8,8);
  assert.deepEqual(slideTiles(board,4,'left'),{
    cells:board4(4,4,0,0,8,16,0,0),gain:32,moved:true
  });
  assert.deepEqual(slideTiles(board,4,'right').cells,board4(0,0,4,4,0,0,8,16));
  assert.deepEqual(slideTiles(board4(2,2,4),4,'left').cells,board4(4,4));
  assert.deepEqual(slideTiles(board4(2,2,4),4,'right').cells,board4(0,0,4,4));
  assert.deepEqual(slideTiles(board4(2,0,4,2),4,'left').cells,board4(2,4,2));
  const col=board4(2,0,0,0,2,0,0,0,2,0,0,0,2);
  assert.deepEqual(slideTiles(col,4,'up').cells,board4(4,0,0,0,4));
  assert.deepEqual(slideTiles(col,4,'down').cells,board4(0,0,0,0,0,0,0,0,4,0,0,0,4));
  assert.deepEqual(board,board4(2,2,2,2,4,4,8,8));
});
test('new boards contain two tiles, no-op consumes no RNG, 2 or 4 only after a changed move',()=>{
  for(const size of [3,4]){
    const board=newTiles(size,()=>0);
    assert.equal(board.cells.filter(Boolean).length,2);
    assert.equal(board.score,0);
  }
  const state=start(3,board3(2,4));
  assert.equal(playTileMove(state,'left',()=>{throw Error('No spawn on no-op');}).state,state);
  const draws=[.99,.95];
  assert.deepEqual(playTileMove(state,'right',()=>draws.shift()).state.cells,board3(0,2,4,0,0,0,0,0,4));
  assert.deepEqual(spawnTile(board3(2),()=>0),board3(2,2));
});
test('beginner restores board and score exactly, goal stays counted, classic cannot undo',()=>{
  const initial=start(3,board3(32,32),{score:19,steps:3});
  const first=playTileMove(initial,'left',()=>0,'right');
  assert.equal(first.reached,true);
  assert.equal(first.state.cells[0],64);
  assert.equal(first.state.score,83);
  assert.equal(first.state.awaitingContinue,true);
  assert.equal(playTileMove(first.state,'down',()=>0).state,first.state);
  const rewind=undoTileMove(first.state);
  assert.deepEqual(rewind.state.cells,initial.cells);
  assert.equal(rewind.state.score,19);
  assert.equal(rewind.state.steps,3);
  assert.equal(rewind.focus,'right');
  assert.equal(rewind.state.goalAwarded,true);
  assert.equal(rewind.state.usedUndo,true);
  const reachAgain=playTileMove(rewind.state,'left',()=>0);
  assert.equal(reachAgain.reached,false);
  assert.equal(undoTileMove(reachAgain.state).state,reachAgain.state);
  const classic=playTileMove(start(4,board4(1024,1024)),'left',()=>0);
  assert.equal(classic.state.cells[0],2048);
  assert.equal(classic.reached,true);
  assert.equal(undoTileMove(classic.state).focus,null);
  const afterGoal=playTileMove({...classic.state,awaitingContinue:false},'down',()=>0);
  assert.equal(afterGoal.moved,true);
  assert.equal(afterGoal.reached,false);
});
test('no more moves requires a full board with no neighbouring matches',()=>{
  const before=start(3,[2,4,8,0,16,32,64,128,256],{goalAwarded:true});
  assert.equal(noMoves(before.cells,3),false);
  const after=playTileMove(before,'left',()=>0);
  assert.equal(noMoves(after.state.cells,3),true);
  assert.equal(noMoves([2,4,8,16,32,8,4,2,64],3),false);
  assert.equal(noMoves([2,4,8,16,32,64,4,2,2],3),false);
});

