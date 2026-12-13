import test from 'node:test';
import assert from 'node:assert/strict';
import {infoQuestRound,readBookmark,checkBookmark,directoryClue} from '../dist/english-info-quest-pages.mjs';
import {mountInfoQuest} from '../dist/english-info-quest.mjs';
import {englishCoverage} from '../dist/english-coverage.mjs';
import {englishScopeGaps} from '../dist/english-curriculum-inventory.mjs';
import {gameYear} from '../dist/year-level.mjs';

const levels = [3,4,5,6];
const results = {
  'Lantern fair':['Hoops:Blue tent','Puppets:1 pm','First prize:Kite'],
  'Camp handbook':['Wombats:Cabin 5','Art:Smock','Breakfast:7 am'],
  'Pet parade':['Start:Sports oval','Lizard:Sunny','Music:Kit'],
  'Garden guide':['Seed swap:Monday','Beans:Bed 1','Pots:Middle shelf'],
  'Star club':['Planet tour:Notebook','Moon walk:Tuesday','Sky sketch:Art hut'],
  'River festival':['Drum circle:3 pm','Boat models:Shed 4','Frog watch:Torch'],
  'Creative week':['Pottery:Room 6','Collage:Magazines','Weaving:Wednesday'],
  'Bike week':['Park loop:Bridge','Hill ride:Jumper','Lake race:10 am'],
  'Creek camp plan':['Geckos:Water tank→Water tank','Otters:Jetty→Ramp','Herons:Climbing wall→Climbing wall'],
  'Library timetable':['Saturday:11 am→3 pm','Tuesday:1 pm→1 pm','Thursday:5 pm→4 pm'],
  'Market order sheet':['Hill stall:9 bunches→6 bunches','Beach stall:15 apples→15 apples','Lake stall:24 rolls→18 rolls'],
  'Show rehearsal list':['Act 3:Rain→Rain','Act 2:Rope→Lantern','Act 1:Blue→Blue'],
  'Beach patrol':['Meeting point:Flagpole','Turtles:Main beach','Sand bell:Lunch break'],
  'Night hike':['Supper:Ridge','Map colour:Orange','Tail:Last walker'],
  'Puppet festival':['Opening act:Parade','Shadow puppets:Box 3','Gold pass:Staff pass'],
  'Rocket challenge':['Awards:Oval','Design:3 points','Flight log:Score sheet']
};
const focus = {
  3:[/contents/,/index/,/link/],
  4:[/menu/,/headline/,/picture/],
  6:[/contents/,/Subheadings/,/glossary/]
};

function* draws(year) {
  let seed=1842;
  const rng=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
  for (const random of [()=>0,()=>.999999,...Array(100).fill(rng)]) yield infoQuestRound(year,random);
}
function bank(year) {
  const all = new Map();
  for (const deck of draws(year)) for (const q of deck) all.set(q.question,q);
  assert.equal(all.size,12);
  return [...all.values()];
}

test('Info Quest has four native levels with separate remaining-scope guidance',()=>{
  assert.equal(typeof mountInfoQuest,'function');
  for (const bad of [0,2,7,4.5,'3',null,undefined,NaN]) assert.throws(()=>infoQuestRound(bad),RangeError);
  for (const year of levels) {
    assert.equal(gameYear('info-quest',year),year);
    const rows = englishCoverage[year].filter(r=>r.games.includes('info-quest'));
    const code = ['AC9E3LA05','AC9E4LA05','AC9E5LY04','AC9E6LY04'][year-3];
    assert.equal(rows.length,1);
    assert.equal(rows[0].status,'playable');
    assert.deepEqual(rows[0].evidence,[code,year<5?'EN2-RECOM-01':'EN3-RECOM-01']);
    assert.ok(englishScopeGaps[year].some(([id,text])=>id===code && text.length>60));
  }
});

test('One coached book and three separate checks, varied order and publishers',()=>{
  for (const year of levels) {
    const kinds = new Set(),intro = new Set(),orders=new Set();
    for (const deck of draws(year)) {
      assert.deepEqual(deck.map(q=>q.practice),[true,false,false,false]);
      assert.equal(deck[0].kind,0);
      assert.equal(new Set(deck.map(q=>q.title)).size,4);
      const checks = deck.slice(1).map(q=>q.kind);
      kinds.add(checks.join(':'));
      intro.add(deck[0].title);
      assert.deepEqual(checks.sort(),[0,1,2]);
      for (const q of deck) {
        assert.equal(q.year,year);
        orders.add(q.sourceOrder.join(':'));
        assert.deepEqual([...q.sourceOrder].sort(),year===6?[0,1,2]:[0]);
        assert.equal(q.check.options.length,3);
        assert.equal(new Set(q.check.options).size,3);
        assert.ok(q.check.options.includes(q.check.key));
      }
    }
    assert.equal(intro.size,4);
    assert.equal(kinds.size,6);
    assert.equal(orders.size,year===6?6:1);
  }
});

test('All 48 missions agree with the independent answers and relevant feature or update',()=>{
  let changed=0,kept=0;
  const checked = new Set();
  for (const year of levels) for (const q of bank(year)) {
    checked.add(q.title+':'+q.kind);
    const found = readBookmark(q,q.goal);
    const summary = found.label+':'+found.value+(year===5?'→'+q.check.key:'');
    assert.equal(summary,results[q.title][q.kind],q.question);
    if (year===5) {
      assert.ok(q.check.options.includes(found.value));
      assert.ok(q.check.notice.length>30 && q.check.note.includes(q.check.key));
      if (found.value===q.check.key) kept++;
      else changed++;
    } else {
      assert.match(q.check.key,focus[year][q.kind]);
      assert.equal(q.check.key,q.check.note);
    }
  }
  assert.equal(checked.size,48);
  assert.deepEqual([kept,changed],[6,6]);
});

test('Every index, link, preview and labelled graphic points to actual page content',()=>{
  for (const year of levels) for (const q of bank(year)) {
    assert.equal(q.pages.length,3);
    assert.equal(new Set(q.pages.map(p=>p.number)).size,3);
    for (const page of q.pages) {
      assert.equal(page.entries.length,3);
      assert.equal(new Set(page.entries.map(e=>e.label)).size,3);
      for (const line of page.entries) assert.equal(line.values.length,q.sources.length);
    }
    const clue = directoryClue(q);
    const p = q.pages[q.goal.page];
    if (q.mode==='index') {
      const words = q.index.map(x=>x.label);
      assert.deepEqual(words,[...words].sort((a,b)=>a.localeCompare(b,'en-AU')));
      assert.equal(new Set(words).size,9);
      for (const item of q.index) assert.ok(q.pages[item.page].entries.some(e=>e.label===item.label));
      assert.equal(q.index.find(item=>item.label===clue).page,q.goal.page);
    } else assert.equal(clue,q.mode==='headlines'?p.headline:p.title);
    if (year===4) {
      assert.deepEqual(q.pages.map(x=>x.icon).sort(),['bag','calendar','map']);
      assert.ok(q.pages.every(x=>x.summary && x.headline));
    }
    if (year===5) assert.ok(q.pages.every(x=>x.summary));
    if (year===6) {
      const labels = q.pages.at(-1).entries.map(e=>e.label);
      assert.deepEqual(labels,[...labels].sort());
      const [publisher,date] = q.sources[q.goal.source].split(' · ');
      assert.ok(q.question.includes(publisher) && q.question.includes(date));
      assert.equal(new Set(p.entries[q.goal.row].values).size,3);
    }
  }
});

test('One valid bookmark per mission among all 648 source, page and entry combinations',()=>{
  let combinations = 0;
  for (const year of levels) for (const q of bank(year)) {
    const valid = [];
    for (const source of q.sourceOrder) for (const [page,p] of q.pages.entries()) for (const [row,line] of p.entries.entries()) {
      combinations++;
      const mark = {source,page,row};
      const data = readBookmark(q,mark);
      const result = checkBookmark(q,mark);
      assert.equal(data.value,line.values[source]);
      assert.equal(data.publication,q.sources[source]);
      if (result.correct) valid.push(mark);
      else {
        assert.equal(result.miss,source!==q.goal.source?'source':page!==q.goal.page?'page':'row');
        if (result.miss==='page') assert.ok(result.note.includes(directoryClue(q)));
      }
    }
    assert.deepEqual(valid,[q.goal]);
    for (const bad of [null,{},[],{...q.goal,page:99},{...q.goal,row:-1},{...q.goal,source:3},
                       {...q.goal,row:'1'},{...q.goal,page:null},{...q.goal,row:.5}]) {
      assert.equal(readBookmark(q,bad),null);
      assert.equal(checkBookmark(q,bad).miss,'empty');
    }
  }
  assert.equal(combinations,648);
});
