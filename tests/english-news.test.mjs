import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNews,makeNewsRound,newsSources} from '../dist/english-news-rounds.mjs';
import {englishCoverage} from '../dist/english-coverage.mjs';
import {englishScopeGaps} from '../dist/english-curriculum-inventory.mjs';

// The article angle and the supporting sentence both matter. Check with
// independent landmarks from the dated sources, not only a generated key.
const keys={
  'One flight, many flights':[['length','first flight','final number'],['first flight on Mars','first flight on Mars']],
  'Looking ahead or back?':[['plan','Proof','new job'],['could fly','flight on Mars was possible']],
  'Helping hands':[['passes on','One machine','scouts'],['send news','scouting from above']],
  'Two landings':[['successful','landing on Mars','end of flying'],['touched down','last landing']],
  'Plan or outcome?':[['still a plan','tally is known','guaranteed'],['before a second test','72 flights']],
  'Evidence and limits':[['Data confirm','Images help','lost signal'],['data relayed','Pictures indicated']],
  'News for reporters':[['Announce','Tell reporters about','all reporters agreed'],['announced a first','join a briefing']],
  'Changing roles':[['document','becomes a scout','unnecessary'],['filmed it','scouted from the air']]
};
const deck=[4,6].flatMap(year=>makeNewsRound(year,()=>.72));

test('Both primary reports retain their publication dates, identifiers and direct NASA links',()=>{
  assert.deepEqual(newsSources.map(s=>[s.date,s.type,s.url]),[
    ['19 April 2021','Release 21-039','https://www.nasa.gov/news-release/nasas-ingenuity-mars-helicopter-succeeds-in-historic-first-flight/'],
    ['25 January 2024','Media advisory 24-017','https://www.nasa.gov/news-release/after-three-years-on-mars-nasas-ingenuity-helicopter-mission-ends/']
  ]);
  const timeline=[0,1].map(i=>deck.flatMap(q=>q.pages[i]).join(' '));
  assert.match(timeline[0],/39\.1 seconds/);
  assert.match(timeline[0],/hover of 30 seconds/);
  assert.doesNotMatch(timeline[0],/72 flights|scouted|the mission (ended|ends)/);
  assert.match(timeline[1],/72 flights/);
  assert.match(timeline[1],/still being investigated/);
  assert.match(timeline[1],/join a briefing/);
});

test('Year 4 compares shared and distinct details. Year 6 checks context and unsupported claims',()=>{
  assert.deepEqual(deck.map(q=>q.title).sort(),Object.keys(keys).sort());
  for(const q of deck) {
    const [labels,evidence]=keys[q.title];
    assert.deepEqual(q.slots,q.year===4?['2021 only','Both','2024 only']:['2021 angle','2024 angle','No support']);
    for(const [i,marker] of labels.entries()) assert.deepEqual(q.labels.filter(line=>line.includes(marker)),[q.labels[i]],q.title);
    for(const [i,marker] of evidence.entries()) {
      assert.equal(q.pages[i].length,2);
      assert.ok(q.pages[i][q.proof[i]].includes(marker),q.title);
      assert.ok(!q.pages[i][1-q.proof[i]].includes(marker),q.title);
    }
  }
});

test('The coached layout stays first, all starting orders need editing, and a replay cannot change source text',()=>{
  for(const year of [3,5,'6',null]) assert.throws(()=>makeNewsRound(year),RangeError);
  for(const year of [4,6]) {
    for(const n of [0,.2,.43,.81,.999999]) {
      const cards=makeNewsRound(year,()=>n);
      assert.deepEqual(cards.map(q=>q.practice),[true,false,false,false]);
      for(const q of cards) {
        assert.notDeepEqual(q.initial,q.labels);
        assert.deepEqual([...q.initial].sort(),[...q.labels].sort());
      }
      cards[0].pages[0][0]='changed';
      assert.notEqual(makeNewsRound(year,()=>n)[0].pages[0][0],'changed');
    }
  }
});

test('All 192 complete layout and proof combinations have one accepted submission per desk',()=>{
  let total=0;
  for(const q of deck) {
    let wins=0;
    for(const lead of q.labels) for(const middle of q.labels.filter(l=>l!==lead)) {
      const order=Object.freeze([lead,middle,q.labels.find(l=>l!==lead&&l!==middle)]);
      const [labels,proof]=keys[q.title];
      const miss=order.findIndex((label,i)=>!label.includes(labels[i]));
      for(const a of [0,1]) for(const b of [0,1]) {
        const result=checkNews(q,order,[a,b]);
        const mismatch=[a,b].findIndex((choice,i)=>!q.pages[i][choice].includes(proof[i]));
        assert.ok(result.complete);
        if(miss!==-1) assert.deepEqual(result,{complete:true,step:'layout',miss});
        else if(mismatch!==-1) assert.deepEqual(result,{complete:true,step:'proof',miss:mismatch});
        else {
          wins++;
          assert.deepEqual(result,{complete:true,step:'done'});
        }
        total++;
      }
    }
    assert.equal(wins,1);
  }
  assert.equal(total,192);
});

test('No incomplete, duplicate or malformed submission earns a point. Both media rows stay partial',()=>{
  for(const q of deck) {
    for(const order of [null,[],[q.labels[0],q.labels[0],q.labels[2]],['a','b','c']])
      assert.deepEqual(checkNews(q,order,q.proof),{complete:false,step:'layout'});
    for(const pins of [null,[],[NaN,1],[0,'1'],[0,2],[1,0,1]])
      assert.deepEqual(checkNews(q,q.labels,pins),{complete:false,step:'proof'});
  }
  for(const year of [4,6]) {
    const id='AC9E'+year+'LY01';
    const row=englishCoverage[year].find(r=>r.evidence.includes(id));
    assert.equal(row.status,'partial');
    assert.ok(row.games.includes('text-trails'));
    assert.match(row.practice,/Mars newsroom/);
    assert.match(englishScopeGaps[year].find(([code])=>code===id)[1],/NASA summaries/);
  }
});
