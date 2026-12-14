import assert from 'node:assert/strict';
import {test} from 'node:test';
import { conflictsAt, makeSudoku, oneFit, quickSolve, readSudokuSave, solveSudoku } from '../dist/sudoku.mjs';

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



test('a valid Sudoku save restores both sizes and keeps a mistaken entry',()=>{
  const tiny=makeSudoku(4,random(8)), large=makeSudoku(6,random(9));
  const selected=tiny.givens.indexOf(0), values=[...tiny.givens];
  values[selected]=tiny.solution[selected] === 1 ? 2 : 1;
  const save=readSudokuSave(JSON.stringify({size:6,boards:{
    4:{givens:tiny.givens,values,selected,checked:true},
    6:{givens:large.givens,values:large.solution,selected:-1}
  }}));
  assert.equal(save.size,6);
  assert.deepEqual(save.boards[4],{puzzle:tiny,values,selected,checked:true,hinted:true});
  assert.deepEqual(save.boards[6],{puzzle:large,values:large.solution,
    selected:large.givens.indexOf(0),checked:false,hinted:false});
});

test('invalid saves are isolated from a valid board and cannot replace givens',()=>{
  const tiny=makeSudoku(4,random(8)), large=makeSudoku(6,random(9));
  const corrupt=[...large.givens];
  corrupt[corrupt.findIndex(Boolean)]=0;
  const good={givens:tiny.givens,values:tiny.givens};
  assert.deepEqual(readSudokuSave('{'),{size:4,boards:{}});
  const restored=readSudokuSave(JSON.stringify({size:6,boards:{
    4:good,6:{givens:large.givens,values:corrupt}
  }}));
  assert.deepEqual(Object.keys(restored.boards),['4']);
  assert.equal(restored.size,4);
  assert.equal(readSudokuSave(JSON.stringify({size:'4',boards:{4:good}})).size,4);
});
