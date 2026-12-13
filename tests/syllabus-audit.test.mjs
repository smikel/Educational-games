import test from 'node:test';
import assert from 'node:assert/strict';
import { auditInventory, checkInventory, nationalAppendix, nswInventoryDoc } from '../scripts/syllabus-audit.mjs';
const inventory = [['AC9M3ST01','Gather observations'],['AC9M3ST02','Display counts'],['AC9M3ST03','Investigate a question']];
const practice = [
  { evidence:['AC9M3ST02'],status:'playable',games:['data'] },
  { evidence:['AC9M3ST02'],status:'gap',games:[] },
  { evidence:['AC9M3ST03'],status:'together',games:[] }
];
test('each official code stays visible when the practice map omits it or is mixed', () => {
  const reviewed = auditInventory(inventory, practice, {data:'Data Lab'}, () => 3, 3);
  assert.deepEqual(reviewed.map(row => [row[2],row[3]]), [
    ['Not mapped yet','—'], ['Playable practice linked; Game needed', 'Data Lab'], ['Practise together', '—']
  ]);
});
test('revision is labelled and cannot be mistaken for same year', () => {
  assert.equal(auditInventory(inventory, practice, {data:'Data Lab'}, () => 2, 3)[1][3], 'Data Lab (Year 2 revision)');
});
test('rejects an incomplete inventory containing no entries or wrong/duplicated codes', () => {
  const pattern = /^AC9M3ST[0-9]{2}$/;
  assert.throws(() => checkInventory([],pattern,'Maths'), /no official entries/);
  assert.throws(() => checkInventory([inventory[0],inventory[0]],pattern,'Maths'), /duplicate/);
  assert.throws(() => checkInventory([['AC9M4ST01','Different year']],pattern,'Maths'), /invalid/);
  assert.throws(() => nationalAppendix([{name:'Maths',entries:[inventory[0]],conceptRows:practice,pattern}],{},()=>3,3), /lacks current evidence codes/);
});
test('NSW outcomes are documented by stage, not individually by year', () => {
  const doc = nswInventoryDoc(2,[{name:'Maths',entries:[['MA2-AR-01','Add and subtract']],pattern:/^MA2-AR-01$/}],[]);
  assert.match(doc,/NSW specifies outcomes by stage/);
  assert.match(doc,/\| MA2-AR-01 \| Add and subtract \|/);
});
