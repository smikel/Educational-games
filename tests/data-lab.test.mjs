import test from 'node:test';
import assert from 'node:assert/strict';
import {checkRecords,frequencies,makeDataRound,modeLabels,observedRange} from '../dist/data-lab.mjs';
import {mathsCoverage} from '../dist/maths-coverage.mjs';

const total=xs=>xs.reduce((sum,n)=>sum+n,0);
function* rounds(year) {
  let seed=year;
  const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32;
  for(let i=0;i<1002;i++) {
    const questions=makeDataRound(year,i===0?()=>0:i===1?()=>.99999999:rand);
    assert.deepEqual(questions.map(q=>!!q.practice),[true,false,false,false,false,false]);
    for(const q of questions) {
      if(q.kind==='collect') {
        assert.equal(total(q.counts),q.entries.length);
        assert.equal(modeLabels(q.labels,q.counts).length,1);
        assert.deepEqual(q.counts,q.labels.map(label=>q.entries.reduce((n,v)=>n+Number(v===label),0)));
      }
      if(q.kind==='build') {
        assert.ok(q.counts.every(n=>n%q.step===0 && n/q.step<=4 && n>0));
        assert.equal(q.counts.length,q.labels.length);
      }
      if(q.kind==='paired') {
        assert.equal(total(q.groups[0]),total(q.groups[1]));
        assert.ok(q.groups.flat().every(n=>n>=0 && n<=(q.topic==='shape'?6:5)));
      }
    }
    yield questions;
  }
}

test('Only year-matched statistics skills become playable. Surveys remain together; Data Safari is retained',()=>{
  const rows=Object.values(mathsCoverage).flat();
  assert.deepEqual(rows.filter(r=>r.games.includes('data-lab')).map(r=>[r.id,r.status]),[
    'm3-counts','m3-charts','m4-counts','m4-charts','m5-data','m6-data','m6-claims'
  ].map(id=>[id,'playable']));
  assert.deepEqual(rows.filter(r=>r.games.includes('safari')).map(r=>r.id),['m5-data','m5-charts','m6-data']);
  const surveys=rows.filter(r=>r.id.endsWith('-survey'));
  assert.equal(surveys.length,4);
  assert.ok(surveys.every(r=>r.status==='together' && r.games.length===0));
});

test('Zero is data, missing is not; tickets keep the first valid entry only',()=>{
  const labels=['0','1','2'];
  const rows=[['A','Blank'],['B','0'],['A','1'],['C','2'],['B','1'],['D','?']];
  assert.deepEqual(checkRecords(rows,labels),{reject:[0,4,5],counts:[1,1,1]});
  assert.deepEqual(frequencies(['0','0','2'],labels),[2,0,1]);
  assert.deepEqual(modeLabels(labels,[0,0,0]),[]);
  assert.deepEqual(modeLabels(labels,[2,2,1]),['0','1']);
  assert.equal(observedRange(labels,[0,0,0]),null);
  assert.equal(observedRange(labels,[0,8,0]),0);
  assert.equal(observedRange(['1','1.5','2','2.5','3'],[0,6,0,1,1]),1.5);
});

test('Year 3 tallies carry forward into one-to-one pictures and columns. One draft correction is unique',()=>{
  assert.deepEqual(makeDataRound(undefined,()=>0),makeDataRound(3,()=>0));
  const fixes=new Set();
  for(const qs of rounds(3)) {
    assert.deepEqual(qs.map(q=>q.kind),['collect','collect','build','collect','build','repair']);
    const [demo,visits,pictures,walks,columns,repair]=qs;
    assert.deepEqual(demo.entries,['Fox','Owl','Fox']);
    assert.deepEqual(pictures.counts,visits.counts);
    assert.deepEqual(columns.counts,walks.counts);
    assert.deepEqual(walks.labels,['0','1','2']);
    assert.ok(walks.entries.includes('0'));
    assert.ok(pictures.picture && !columns.picture && pictures.step===1 && columns.step===1);
    assert.deepEqual(repair.counts,visits.counts);
    assert.ok(repair.counts[repair.changed]>=2);
    fixes.add(repair.labels[repair.changed]);
  }
  assert.equal(fixes.size,3);
});

test('Year 4 has a unique picture key, integral scaled columns, one impossible whole symbol and equal-size classes',()=>{
  const steps=new Set();
  for(const [demo,poll,icons,bars,publish,compare] of rounds(4)) {
    assert.deepEqual(demo.counts,[2,4,6]);
    assert.notDeepEqual(icons.counts,demo.counts);
    assert.deepEqual(poll.counts,icons.counts);
    assert.ok(icons.setKey && icons.picture && !bars.picture);
    assert.deepEqual([1,2,4].filter(n=>Math.max(...icons.counts)/n===2),[icons.step]);
    steps.add(bars.step);
    assert.equal(publish.counts.filter(n=>n%2).length,1);
    assert.ok(publish.counts.every(n=>n>=1 && n<=8));
    const even=compare.groups.find(a=>new Set(a).size===1);
    const peak=compare.groups.find(a=>a!==even);
    assert.deepEqual(even,[2,2,2,2,2]);
    assert.ok([4,6].includes(peak[2]));
    assert.deepEqual(modeLabels(compare.labels,peak),['3']);
  }
  assert.deepEqual(steps,new Set([2,3,4]));
});

test('Year 5 rejects duplicates and blanks before charting ordinal responses, including discrete and nominal tasks',()=>{
  const peaks=new Set();
  for(const [demo,ordinal,numbers,plot,shape,nominal] of rounds(5)) {
    assert.deepEqual(demo.reject,[2]);
    assert.deepEqual(demo.counts,[1,2,0]);
    for(const task of [ordinal,nominal]) {
      const {labels,records,counts,reject}=task;
      assert.equal(reject.length,2);
      assert.equal(records.filter(([,v])=>v==='Blank').length,1);
      const valid=records.filter((_,i)=>!reject.includes(i));
      assert.equal(new Set(valid.map(([letter])=>letter)).size,valid.length);
      assert.equal(total(counts),valid.length);
      assert.deepEqual(counts,frequencies(valid.map(([,v])=>v),labels));
      assert.equal(modeLabels(labels,counts).length,1);
    }
    assert.deepEqual(numbers.labels,['0','1','2']);
    assert.deepEqual(plot.labels,['Low','Mid','High']);
    assert.deepEqual(plot.counts,ordinal.counts);
    const modes=modeLabels(shape.labels,shape.counts);
    assert.equal(modes.length,1);
    peaks.add(modes[0]);
  }
  assert.deepEqual(peaks,new Set(['1','3','5']));
});

test('Year 6 compares observed scores, measured jumps and ordered ratings without using bar heights as the range',()=>{
  const scoreModes=new Set(),lengths=new Set(),ratings=new Set();
  for(const [,scores,jumps,camps] of rounds(6)) {
    const narrow=scores.groups.find(xs=>observedRange(scores.labels,xs)===2);
    const wide=scores.groups.find(xs=>xs!==narrow);
    assert.equal(observedRange(scores.labels,wide),4);
    const modes=modeLabels(scores.labels,narrow);
    assert.equal(modes.length,1);
    scoreModes.add(modes[0]);
    const ranges=jumps.groups.map(xs=>observedRange(jumps.labels,xs));
    assert.equal(Math.min(...ranges),1);
    assert.ok(Math.max(...ranges)>1);
    lengths.add(Math.max(...ranges));
    const [lower,higher]=[...camps.groups].sort((a,b)=>a[2]-b[2]);
    assert.ok([3,4].includes(higher[2]-lower[2]));
    assert.deepEqual(modeLabels(camps.labels,higher),['High']);
    ratings.add(modeLabels(camps.labels,lower)[0]);
  }
  assert.deepEqual(scoreModes,new Set(['2','3','4']));
  assert.deepEqual(lengths,new Set([1.5,2]));
  assert.deepEqual(ratings,new Set(['Low','Mid']));
});

test('Cropped columns look doubled; the true counts do not. Both valid and false headlines are tested',()=>{
  const truth=new Set();
  for(const [demo,,,,headline,poll] of rounds(6)) {
    assert.deepEqual(demo.counts,[50,60]);
    assert.ok(headline.floor!==demo.floor);
    for(const q of [demo,headline]){
      const [a,b]=q.counts;
      assert.equal(b-q.floor,2*(a-q.floor));
      assert.notEqual(b,2*a);
      assert.equal(a%(b-a),0);
      assert.equal(b/(b-a),6);
    }
    truth.add(headline.accurate);
    assert.ok([7,8,9].includes(poll.votes));
  }
  assert.deepEqual(truth,new Set([true,false]));
});
