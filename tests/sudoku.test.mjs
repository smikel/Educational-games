import assert from 'node:assert/strict';
import {test} from 'node:test';
import { conflictsAt, makeSudoku, oneFit, quickSolve, solveSudoku } from '../dist/sudoku.mjs';

const random = value => () => {
  value=(Math.imul(value,1664525)+1013904223)>>>0;
  return value/2**32;
};

for (const size of [4,6]) {
  test(size+' by '+size+' puzzles are varied, unique and playable without guessing',()=>{
    const signatures=new Set();
    for(let seed=0;seed<90;seed++){
      const {givens,solution}=makeSudoku(size,random(seed));
      const before=[...givens];
      signatures.add(givens.join(''));
      const entries=givens.filter(Boolean).length;
      assert.ok(entries >= (size===4?8:18) && entries <= (size===4?10:22));
      assert.deepEqual(solveSudoku(size,givens),{count:1,solution});
      assert.deepEqual(givens,before);
      assert.equal(quickSolve(size,givens),true);
      assert.ok(oneFit(size,givens));
      assert.equal(oneFit(size,solution),null);
      for(let i=0;i<givens.length;i++){
        if(givens[i]) assert.equal(givens[i],solution[i]);
        assert.deepEqual(conflictsAt(size,solution,i),[]);
      }
    }
    assert.ok(signatures.size>80);
  });
}

test('an empty board has multiple solutions and duplicate givens have none',()=>{
  const board=Array(16).fill(0);
  assert.equal(solveSudoku(4,board).count,2);
  board[0]=board[1]=2;
  assert.equal(solveSudoku(4,board).count,0);
  assert.deepEqual(conflictsAt(4,board,1),['row','box']);
  board[4]=2;
  assert.ok(conflictsAt(4,board,0).includes('column'));
  assert.deepEqual(solveSudoku(6,board),{count:0,solution:null});
});

