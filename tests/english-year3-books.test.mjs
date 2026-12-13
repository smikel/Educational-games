import {test} from 'node:test';
import assert from 'node:assert/strict';
import {paragraphRound,checkBeds,checkVerb,mountParagraphGarden} from '../dist/english-paragraph-garden.mjs';
import {wordBuildersRound,checkSplit,checkBlend,checkWriting,mountWordBuilders} from '../dist/english-word-builders.mjs';
import {englishCoverage} from '../dist/english-coverage.mjs';
import {englishScopeGaps} from '../dist/english-curriculum-inventory.mjs';
import {gameYear} from '../dist/year-level.mjs';

// Independent keys: the first words of the two details for each topic, the
// original verb, the requested change and their respective jobs.
const gardenKeys={
  'Our class garden':['Flowers','We weed','Mia','Tools','Spades','We put','thinks','says','Thinking','Saying'],
  'At the pet show':['Dogs','One dog','A puppy','Cats','A kitten','Kit','believes','whispers','Thinking','Saying'],
  'Fair day':['Games','Players','Jay','Food','Fruit','Bread','knows','says','Thinking','Saying'],
  'Creek walk':['Wildlife','A lizard','Two frogs','Our gear','The team','Ali','carries','has','Doing','Relating'],
  'Art club':['Supplies','We store','Sam','Our pictures','One drawing','A painting','lifts','has','Doing','Relating'],
  'Music night':['Concert room','Rows','Blue curtains','Instruments','A trumpet','Tess','plays','has','Doing','Relating'],
  'At the beach':['Water play','One child','Lou','Sand play','We build','We dig','loves','remembers','Feeling','Thinking'],
  'Camp diary':['Arriving','The bus','We unload','Evening','We sing','Kai','enjoys','remembers','Feeling','Thinking'],
  'School fair':['Rides','The big','Bea','Prizes','A kite','Everyone','loves','imagines','Feeling','Thinking']
};
const wordKeys={
  raincoat:['rain','ai','rainbow','could','see'],
  playground:['play','ay','playtime','have','two'],
  seashore:['sea','ea','seashell','was','by'],
  toothbrush:['tooth','th','toothpaste','should','know'],
  starfish:['star','sh','goldfish','are','their'],
  lunchbox:['lunch','ch','lunchtime','has','one'],
  nightfall:['night','igh','nightlight','will','write'],
  moonbeam:['moon','oo','moonlight','can','hear'],
  bookshelf:['book','oo','bookcase','found','four']
};

function* draws(draw) {
  let seed=481;
  const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
  for (const rng of [()=>0,()=>.99999,...Array(100).fill(random)]) yield draw(3,rng);
}
function bank(draw) {
  const rows=new Map();
  for (const deck of draws(draw)) for (const q of deck) rows.set(q.title,q);
  assert.equal(rows.size,9);
  return [...rows.values()];
}

test('Each book draws a distinct practice and three varied checks only at Year 3',()=>{
  for (const draw of [paragraphRound,wordBuildersRound]) {
    for (const year of [undefined,'3',2,4,5,6]) assert.throws(()=>draw(year),RangeError);
    const checked=new Set();
    for (const deck of draws(draw)) {
      assert.deepEqual(deck.map(q=>q.practice),[true,false,false,false]);
      assert.equal(new Set(deck.map(q=>q.title)).size,4);
      assert.equal(deck[0].group,0);
      assert.deepEqual(deck.slice(1).map(q=>q.group).sort(),[0,1,2]);
      assert.ok(deck.every(q=>q.year===3));
      deck.slice(1).forEach(q=>checked.add(q.title));
    }
    assert.equal(checked.size,9);
  }
});

test('All 144 topic placements have one defensible grouping per report',()=>{
  let count=0;
  for (const q of bank(paragraphRound)) {
    const [first,a,b,second,c,d]=gardenKeys[q.title];
    assert.deepEqual(q.beds.map(b=>b.heading),[first,second]);
    const key=q.cards.map(card=>{
      const hits=[a,b,c,d].map(start=>card.text.startsWith(start));
      assert.equal(hits.filter(Boolean).length,1);
      return hits.indexOf(true)<2?0:1;
    });
    assert.equal(key.filter(n=>n===1).length,2);
    for (let mask=0;mask<16;mask++) {
      const placement=key.map((_,i)=>(mask>>i)&1);
      const miss=key.findIndex((n,i)=>n!==placement[i]);
      const result=checkBeds(q,placement);
      assert.deepEqual(result,miss<0?{ready:true,correct:true}:{ready:true,correct:false,miss});
      count++;
    }
    for (const bad of [null,[],Array(4),[1,0,2,1],[0,1,'0',1],[...key,0]]) assert.equal(checkBeds(q,bad).ready,false);
  }
  assert.equal(count,144);
});

test('All 135 verb choices check both the original meaning and the requested change',()=>{
  let count=0;
  for (const q of bank(paragraphRound)) {
    const [old,change,job,next]=gardenKeys[q.title].slice(6);
    const marked=q.cards.filter(c=>c.template);
    assert.equal(marked.length,1);
    assert.equal(marked[0].template.replace('*',old),marked[0].text);
    assert.deepEqual([q.old,q.change,q.job,q.next],[old,change,job,next]);
    assert.equal(new Set(q.options).size,3);
    assert.ok(q.options.includes(change));
    for (const [label] of q.jobs) for (const word of q.options) {
      const result=checkVerb(q,label,word);
      assert.equal(result.correct,label===job && word===change);
      assert.equal(result.miss,label!==job?'job':word!==change?'word':undefined);
      count++;
    }
    assert.equal(checkVerb(q,'',change).ready,false);
    assert.equal(checkVerb(q,job,old).ready,false);
  }
  assert.equal(count,135);
});

test('All 81 syllable and grapheme pairs and 108 ordered tile pairs match separate keys',()=>{
  let split=0,blend=0;
  const pages=bank(wordBuildersRound);
  assert.deepEqual(pages.map(q=>q.source).sort(),Object.keys(wordKeys).sort());
  for (const q of pages) {
    const [first,pattern,target]=wordKeys[q.source];
    assert.equal(q.parts.join(''),q.source);
    assert.equal(q.parts[0],first);
    assert.ok(q.parts.some(p=>q.pieces.includes(p)));
    assert.equal(q.pieces.join(''),target);
    assert.equal(new Set(q.tiles).size,4);
    assert.equal(new Set(q.sounds).size,3);
    assert.ok(q.sounds.every(s=>q.source.includes(s)));
    assert.ok(q.breaks.includes(first.length) && q.sounds.includes(pattern));
    for (const cut of q.breaks) for (const letters of q.sounds) {
      const result=checkSplit(q,cut,letters);
      assert.equal(result.correct,cut===first.length && letters===pattern);
      assert.equal(result.miss,cut!==first.length?'cut':letters!==pattern?'sound':undefined);
      split++;
    }
    for (const a of q.tiles) for (const b of q.tiles) {
      const result=checkBlend(q,[a,b]);
      if (a===b) { assert.equal(result.ready,false); continue; }
      assert.equal(result.correct,a+b===target);
      assert.equal(result.miss,a+b===target?undefined:target.startsWith(a)?1:0);
      blend++;
    }
    assert.equal(checkSplit(q,first.length,'').ready,false);
    assert.equal(checkSplit(q,null,pattern).ready,false);
    for (const bad of [undefined,[],Array(2),[q.pieces[0]],['other',q.pieces[1]],[...q.pieces,'x']]) {
      assert.equal(checkBlend(q,bad).ready,false);
    }
  }
  assert.equal(split,81);
  assert.equal(blend,108);
});

test('Both covered words are required, with the first wrong slot retained for correction',()=>{
  for (const q of bank(wordBuildersRound)) {
    const [common,word]=wordKeys[q.source].slice(3);
    assert.deepEqual([q.common,q.word],[common,word]);
    assert.ok(q.homophones.includes(word) && q.homophones.length>=2);
    assert.equal(q.phrase.length,3);
    assert.equal(checkWriting(q,[common.toUpperCase(),word.toUpperCase()]).correct,true);
    assert.equal(checkWriting(q,['x',word]).miss,0);
    for (const candidate of q.homophones) {
      const result=checkWriting(q,[common,candidate]);
      assert.equal(result.correct,candidate===word);
      assert.equal(result.miss,candidate===word?undefined:1);
    }
    for (const bad of [[],Array(2),[common],[common,''],[common,7],[common,'two words'],[common,'longerword'],[common,word,'x']]) {
      assert.deepEqual(checkWriting(q,bad),{ready:false,correct:false});
    }
  }
});

test('Only the four matching Year 3 descriptions link to the books, with residual teaching kept',()=>{
  for (const [route,mount,codes] of [
    ['paragraph-garden',mountParagraphGarden,['AC9E3LA04','AC9E3LA07']],
    ['word-builders',mountWordBuilders,['AC9E3LY09','AC9E3LY12']]
  ]) {
    assert.equal(typeof mount,'function');
    for (const year of [3,4,5,6]) {
      assert.equal(gameYear(route,year),3);
      const linked=englishCoverage[year].filter(row=>row.games.includes(route));
      assert.deepEqual(linked.map(row=>row.evidence[0]),year===3?codes:[]);
      for (const row of linked) {
        assert.equal(row.status,'playable');
        assert.ok(englishScopeGaps[year].some(([id,limit])=>id===row.evidence[0] && limit.length>35));
      }
    }
  }
});
