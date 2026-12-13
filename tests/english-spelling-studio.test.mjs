import test from 'node:test';
import assert from 'node:assert/strict';
import {spellingStudioRound,setStamp,liftStamp,checkPrinting} from '../dist/english-spelling-studio-rounds.mjs';
import {mountSpellingStudio} from '../dist/english-spelling-studio.mjs';
import {englishCoverage} from '../dist/english-coverage.mjs';
import {englishScopeGaps} from '../dist/english-curriculum-inventory.mjs';
import {gameYear} from '../dist/year-level.mjs';

const levels = [3,4,5,6];
// Written independently of the tile boundaries and shuffle logic.
const expected = {
  3:[['night','light'],['bright','right'],['sight','flight'],
     ['phone','dolphin'],['graph','photo'],['trophy','elephant'],
     ['catch','match'],['hatch','patch'],['witch','switch']],
  4:[['rainbow','painter','paint + er'],['sailing','unpaid','un + paid'],['mailbox','trainer','train + er'],
     ['boathouse','loading','load + ing'],['soapy','roadside','road + side'],['goalpost','toaster','toast + er'],
     ['greenhouse','keeper','keep + er'],['freezer','speeding','speed + ing'],['seedling','unseen','un + seen']],
  5:[['beach','breadcrumbs','bed'],['head','steamer','me'],['team','threading','bed'],
     ['snowy','clown','cow'],['brown','growing','go'],['throw','downhill','cow'],
     ['tooth','football','good'],['wooden','moonlight','blue'],['boot','cooking','good']],
  6:[['echo','mechanic','chorus'],['anchor','orchestra','chemist'],['stomach','architect','chaos'],
     ['scene','crescent','scent'],['science','fascinate','scenery'],['scissors','descend','scene'],
     ['antique','unique','cheque'],['technique','boutique','plaque'],['plaque','picturesque','antique']]
};
const groups = {3:['igh','ph','tch'],4:['ai','oa','ee'],5:['ea','ow','oo'],6:['ch','sc','que']};

function* decks(year) {
  let seed = 829;
  const random = ()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
  for (const draw of [()=>0,()=>.999999,...Array(100).fill(random)]) yield spellingStudioRound(year,draw);
}
function bank(year) {
  const rows = new Map();
  for (const deck of decks(year)) for (const item of deck) rows.set(item.model,item);
  return rows;
}

test('Spelling Studio has four native routes with a named practice scope and an independent task still to do',()=>{
  assert.equal(typeof mountSpellingStudio,'function');
  for (const bad of [0,2,7,3.5,'3',null,undefined,NaN]) assert.throws(()=>spellingStudioRound(bad),RangeError);
  for (const year of levels) {
    assert.equal(gameYear('spelling-studio',year),year);
    const rows = englishCoverage[year].filter(r=>r.games.includes('spelling-studio'));
    const code = ['AC9E3LY11','AC9E4LY09','AC9E5LY08','AC9E6LY08'][year-3];
    assert.equal(rows.length,1);
    assert.equal(rows[0].status,'playable');
    assert.deepEqual(rows[0].evidence,[code,year<5?'EN2-SPELL-01':'EN3-SPELL-01']);
    assert.ok(englishScopeGaps[year].some(([id,text])=>id===code && /independent|without/.test(text)));
    if (year===4) assert.ok(rows[0].games.includes('workshop'));
  }
});

test('Each round starts coached and checks all three patterns with different words',()=>{
  for (const year of levels) {
    const order = new Set();
    for (const deck of decks(year)) {
      assert.deepEqual(deck.map(q=>q.practice),[true,false,false,false]);
      assert.equal(deck[0].group,0);
      assert.equal(new Set(deck.flatMap(q=>[q.model,q.word])).size,8);
      const checked = deck.slice(1).map(q=>q.letters);
      order.add(checked.join(':'));
      assert.deepEqual(checked.sort(),[...groups[year]].sort());
      for (const q of deck) {
        assert.equal(q.year,year);
        assert.equal(q.letters,groups[year][q.group]);
        assert.deepEqual(q.stamps.filter(s=>s===q.letters),[q.letters]);
        assert.equal(new Set(q.tray).size,q.pieces.length+2);
        assert.equal(q.tray.length,q.pieces.length+2);
        assert.equal(new Set(q.stamps).size,3);
        assert.ok([...q.pieces,...q.stamps].every(s=>q.tray.includes(s)));
        assert.ok(q.pieces.includes(q.letters));
      }
    }
    assert.equal(order.size,6);
  }
});

test('All 36 model repairs, reconstructed spellings, word parts and sound comparisons match the authored keys',()=>{
  for (const year of levels) {
    const rows = bank(year);
    assert.equal(rows.size,9);
    for (const [model,word,key] of expected[year]) {
      const q = rows.get(model);
      assert.equal(q.gap.replace('_',q.letters),model);
      assert.equal(q.word,word);
      assert.equal(q.pieces.join(''),word);
      assert.ok([3,4].includes(q.pieces.length));
      for (const clue of [q.clue,q.context]) assert.equal(clue.split('___').length,2);
      assert.ok(q.modelNote.includes(model) && q.modelNote.includes(q.firstSound));
      if (year===3) { assert.equal(q.bonus,null); continue; }
      assert.equal(q.bonus.key,key);
      assert.ok(q.finishNote.includes(key));
      assert.equal(q.bonus.options.length,3);
      assert.equal(new Set(q.bonus.options).size,3);
      assert.ok(q.bonus.options.includes(key));
      if (year===4) for (const option of q.bonus.options) assert.equal(option.replace(' + ',''),word);
      if (year===5) {
        assert.ok(q.bonus.options.some(option=>q.firstSound==='the vowel in '+option));
        assert.notEqual(q.firstSound,'the vowel in '+key);
      }
      if (year===6) assert.ok(key.includes(q.letters));
    }
  }
});

function* sequences(tray,length) {
  if (!length) { yield []; return; }
  for (const stamp of tray) {
    for (const rest of sequences(tray.filter(s=>s!==stamp),length-1)) yield [stamp,...rest];
  }
}

test('Exactly one printable answer per pair, including all distractors and every tile order',()=>{
  let count=0;
  for (const year of levels) for (const q of bank(year).values()) {
    const solutions=[];
    for (const slots of sequences(q.tray,q.pieces.length)) {
      count++;
      const result=checkPrinting(q,slots);
      assert.equal(result.complete,true);
      assert.equal(result.correct,slots.join('')===q.word);
      if (result.correct) solutions.push(slots);
      else {
        assert.equal(result.miss,slots.findIndex((s,i)=>s!==q.pieces[i]));
        assert.ok(result.note.includes(q.hint));
      }
    }
    assert.deepEqual(solutions,[q.pieces]);
  }
  assert.equal(count,8460);
});

test('A stamp is unique, undo snapshots stay intact, lifting one keeps neighbours and refills the first gap',()=>{
  for (const year of levels) for (const q of bank(year).values()) {
    const empty = Object.freeze(q.pieces.map(()=>null));
    const filled = Object.freeze(q.pieces.reduce((row,p)=>setStamp(q,row,p),empty));
    assert.ok(empty.every(s=>s===null));
    assert.equal(checkPrinting(q,filled).correct,true);
    assert.equal(setStamp(q,filled,q.tray[0]),filled);
    assert.equal(liftStamp(filled,-1),filled);
    assert.equal(liftStamp(filled,1.5),filled);
    const lifted = liftStamp(filled,1);
    assert.equal(liftStamp(lifted,1),lifted);
    assert.equal(setStamp(q,lifted,filled[0]),lifted);
    assert.equal(setStamp(q,lifted,'?'),lifted);
    assert.equal(lifted[0],filled[0]);
    assert.equal(lifted.at(-1),filled.at(-1));
    assert.deepEqual(setStamp(q,lifted,filled[1]),filled);
    assert.equal(lifted[1],null);
    const duplicate = [filled[1],...filled.slice(1)];
    const sparse = [...filled];
    delete sparse[1];
    for (const bad of [null,'',[],empty,lifted,duplicate,sparse,filled.slice(1),[...filled,'?'],['?',...filled.slice(1)]]) {
      const result = checkPrinting(q,bad);
      assert.ok(!result.complete && !result.correct);
    }
  }
});
