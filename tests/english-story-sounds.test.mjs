import test from 'node:test';
import assert from 'node:assert/strict';
import {storySoundsRound,checkEdit,toggleBeat,draftLines} from '../dist/english-story-sounds-rounds.mjs';
import {mountStorySounds} from '../dist/english-story-sounds.mjs';
import {englishCoverage} from '../dist/english-coverage.mjs';
import {englishScopeGaps} from '../dist/english-curriculum-inventory.mjs';
import {gameYear} from '../dist/year-level.mjs';

const levels = [3,4,5,6];
function* draws(year) {
  let seed=790;
  const rng=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
  for (const random of [()=>0,()=>.999999,...Array(100).fill(rng)]) yield storySoundsRound(year,random);
}
function bank(year,swaps=false) {
  const all = new Map();
  for (const deck of draws(year)) for (const q of deck) all.set(q.title+(swaps?q.swap:''),q);
  assert.equal(all.size,swaps?18:9);
  return [...all.values()];
}

test('Story Sounds links only to its four literature skills and keeps their wider tasks visible',()=>{
  assert.equal(typeof mountStorySounds,'function');
  for (const bad of [0,2,7,4.5,'3',null,undefined,NaN]) assert.throws(()=>storySoundsRound(bad),RangeError);
  for (const year of levels) {
    assert.equal(gameYear('story-sounds',year),year);
    const rows=englishCoverage[year].filter(r=>r.games.includes('story-sounds'));
    const code='AC9E'+year+(year===6?'LE03':'LE04');
    assert.equal(rows.length,1);
    assert.equal(rows[0].status,'playable');
    assert.deepEqual(rows[0].evidence,[code,year<5?'EN2-UARL-01':'EN3-UARL-01']);
    assert.ok(englishScopeGaps[year].some(([id,text])=>id===code && text.length>65));
  }
});

test('A practice page and three fresh checks draw all strategies in varied order',()=>{
  for (const year of levels) {
    const order = new Set();
    for (const deck of draws(year)) {
      assert.deepEqual(deck.map(q=>q.practice),[true,false,false,false]);
      assert.equal(deck[0].group,0);
      assert.equal(new Set(deck.map(q=>q.title)).size,4);
      const checked = deck.slice(1).map(q=>q.group);
      order.add(checked.join(':'));
      assert.deepEqual(checked.sort(),[0,1,2]);
      for (const q of deck) {
        assert.equal(q.year,year);
        assert.equal(q.choices.length,3);
        assert.equal(new Set(q.choices).size,3);
        assert.deepEqual(q.choices.filter(x=>checkEdit(q,x,q.pattern).correct),[q.key]);
        assert.equal(q.options.length,year===4?2:3);
        assert.equal(new Set(q.options).size,q.options.length);
        assert.ok(q.options.includes(q.answer));
        for (const bad of [null,'','not a choice']) assert.equal(checkEdit(q,bad,q.pattern).ready,false);
      }
    }
    assert.equal(order.size,6);
  }
});

test('Year 3: each of 432 word and beat combinations has the expected effect and rest pattern',()=>{
  const keys={
    'Roof music':'drip','Workshop':'bang','Night train':'clack','Waiting':'tick',
    'After rain':'plop','Slow parade':'boom','Toy car':'beep','Tree house':'tap','Farm gate':'woof'
  };
  let count=0;
  for (const q of bank(3)) {
    const target=['1111','1010','1101'][q.group];
    assert.equal(q.pattern,target);
    assert.equal(q.key,keys[q.title]);
    assert.match(q.answer,[/row/,/evenly/,/wait/][q.group]);
    for (let i=0;i<16;i++) {
      const pattern=i.toString(2).padStart(4,'0');
      for (const word of q.choices) {
        count++;
        const result=checkEdit(q,word,pattern);
        assert.equal(result.ready,i!==0);
        assert.equal(result.correct,word===keys[q.title] && pattern===target);
        const lines=draftLines(q,word,pattern);
        assert.deepEqual(lines[1].split('  '),[...pattern].map(x=>x==='1'?word:'–'));
      }
      for (let j=0;j<4;j++) {
        const changed=toggleBeat(pattern,j);
        assert.notEqual(changed,pattern);
        assert.equal(toggleBeat(changed,j),pattern);
      }
    }
    for (const p of [null,1111,'101','ABCDE','00000','000x']) {
      assert.equal(checkEdit(q,q.key,p).ready,false);
      assert.equal(toggleBeat(p,1),p);
    }
    for (const i of [-1,4,.5,'1']) assert.equal(toggleBeat(target,i),target);
  }
  assert.equal(count,432);
});

test('Year 4: both possible swaps for every pun preserve only their intended literal line',()=>{
  const words={
    'Night match':['bat','racket','owl'],'Cool crowd':['fan','breeze','spectator'],
    'Underwater':['seal','clip','penguin'],'Seaside':['wave','breaker','smile'],
    'Late for tea':['jam','queue','honey'],'Savings':['bank','safe','slope'],
    'Race day':['watch','stopwatch','see'],'Night walk':['light','torch','heavy'],
    'Bounce':['spring','coil','summer']
  };
  for (const q of bank(4,true)) {
    const [key,...alternatives]=words[q.title];
    assert.equal(q.key,key);
    assert.ok(alternatives.includes(q.swap));
    assert.deepEqual(q.options,draftLines(q,q.swap));
    assert.equal(q.answer,q.options[alternatives.indexOf(q.swap)]);
    assert.ok(q.frames.every(x=>x.split('_').length===2));
    assert.ok(draftLines(q,key).every(x=>x.includes(key) && !x.includes('_')));
    assert.ok(q.why.includes('line 1') && q.why.includes('line 2'));
  }
});

test('Year 5: each image and sound edit meets the brief; only the chorus repeats',()=>{
  const images={
    'Silver tide':'like a ribbon','Toy parade':'like thunder','Paper plane':'like a gull',
    'Gold path':'was a golden road','Midnight hill':'were lamps','Sea band':'was a drum',
    'Bedtime breeze':'told me a tale','Wake up':'greeted us by name','The surprise':'grumbled about the cold'
  };
  const forms={};
  for (const q of bank(5)) {
    assert.ok(q.key.includes(images[q.title]));
    assert.ok(q.why.includes(['simile','metaphor','personification'][q.group]));
    const letter=q.after.match(/starting with ([a-z]) /)[1];
    const alliteration=s=>s.toLowerCase().split(' ').filter(w=>w.startsWith(letter)).length>=3;
    assert.deepEqual(q.options.filter(alliteration),[q.answer]);
    assert.deepEqual(draftLines(q,q.key,'',true),[q.key,q.answer,...(q.form==='Chorus'?[q.key]:[])]);
    forms[q.form]=(forms[q.form]||0)+1;
  }
  assert.deepEqual(forms,{Poem:3,Story:3,Chorus:3});
});

test('Year 6: each anonymous extract matches a signed sample and a distinctive evidenced trait',()=>{
  const writers={
    'A late arrival':['Lulu Flint',/one-word/],'First snow':['Kit Puddle',/opening pair/],
    'Breakfast':['Ash Bay',/sound word/],'The parcel':['Penny Dune',/questions/],
    'The missing cake':['Oak Blue',/brackets/],'The paper boat':['June Tide',/commands/],
    'River crossing':['Fin Bloom',/“like”/],'Closing time':['Mina Cloud',/conversation/],
    'Night sky':['Eden Gale',/metaphors/]
  };
  for (const q of bank(6)) {
    const [name,clue]=writers[q.title];
    assert.equal(q.key,name);
    assert.match(q.answer,clue);
    assert.deepEqual(Object.keys(q.samples).sort(),[...q.choices].sort());
    assert.ok(!q.line.includes(name));
    assert.ok(q.samples[name]!==q.line);
    assert.deepEqual(draftLines(q,name),[q.line,name+': '+q.samples[name]]);
    assert.ok(q.why.includes(q.answer));
  }
});
