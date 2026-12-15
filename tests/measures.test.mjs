import test from 'node:test';
import assert from 'node:assert/strict';
import {makeMeasureRound,movePoint,tickAt,ribbonRuler} from '../dist/measures.mjs';
import {mathsCoverage} from '../dist/maths-coverage.mjs';
import {practiceRound} from '../dist/practice-round.mjs';

function offered(values,answer) {
  assert.equal(new Set(values).size,3);
  assert.equal(values.length,3);
  assert.ok(values.includes(answer));
}
function* rounds(year) {
  let seed=year;
  const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32;
  for(let i=0;i<1002;i++) {
    const qs=makeMeasureRound(year,i===0?()=>0:i===1?()=>.99999999:rand);
    assert.deepEqual(qs.map(q=>!!q.practice),[true,false,false,false,false,false]);
    for(const q of qs.filter(q=>q.kind==='read'||q.kind==='make')) {
      assert.equal(q.count%q.every,0);
      assert.ok(q.position>0 && q.position<q.count);
      assert.equal(tickAt(q,0),q.min);
      for(let p=1;p<=q.count;p++) assert.equal(tickAt(q,p)-tickAt(q,p-1),q.step);
      assert.equal(q.value,q.min+q.position*q.step);
      if(q.options) offered(q.options,q.value);
      if(q.gap) offered(q.gaps,q.step);
      if(q.compare!=null) assert.notEqual(q.compare,q.value);
    }
    yield qs;
  }
}

test('Only the four measurement rows link Measure Lab, including both Year 3 descriptors',()=>{
  const rows=Object.values(mathsCoverage).flat().filter(r=>r.games.includes('measures'));
  assert.deepEqual(rows.map(r=>[r.id,r.status,r.evidence]),[
    ['m3-metric','playable',['AC9M3M01','AC9M3M02']],['m4-metric','playable',['AC9M4M01']],
    ['m5-metric','playable',['AC9M5M01']],['m6-metric','playable',['AC9M6M01']]
  ]);
});

test('Year 3 uses fully labelled instruments and a unique close estimate based on a visible reference',()=>{
  assert.deepEqual(makeMeasureRound(undefined,()=>0),makeMeasureRound(3,()=>0));
  const tools=new Set(),comparisons=new Set();
  for(const round of rounds(3)) {
    assert.deepEqual(round.map(q=>q.kind),['make','estimate','read','make','tool','read']);
    const [demo,estimate,mass,jug,tool,length]=round;
    assert.equal(demo.value,4);
    assert.ok([demo,mass,jug,length].every(q=>q.every===1 && q.min===0));
    assert.deepEqual([demo.unit,mass.unit,jug.unit,length.unit],['cm','g','mL','cm']);
    offered(estimate.choices,2*estimate.ref);
    assert.equal(Math.abs(estimate.actual-2*estimate.ref),1);
    assert.equal(estimate.choices.filter(n=>Math.abs(n-estimate.actual)<=1).length,1);
    tools.add(tool.name+':'+tool.unit);
    for(const q of [mass,length]) comparisons.add(q.unit+Math.sign(q.value-q.compare));
  }
  assert.deepEqual(tools,new Set(['Jug:mL','Ruler:cm','Scales:g']));
  assert.equal(comparisons.size,4);
});

test('Year 4 every task uses a missing label; temperature has a non-zero origin and time is untimed',()=>{
  const differences=new Set();
  for(const round of rounds(4)) {
    assert.deepEqual(round.map(q=>q.instrument),['jug','ruler','jug','scale','thermometer','timer']);
    const [demo,ruler, pour,mass,temp,timer]=round;
    assert.deepEqual([demo.value,demo.step],[150,50]);
    assert.equal(ruler.step,2);
    assert.equal(pour.kind,'make');
    assert.equal(pour.step,25);
    for(const q of round) assert.notEqual(q.position%q.every,0);
    assert.equal(temp.min,10);
    assert.equal(temp.unit,'°C');
    assert.equal(timer.unit,'s');
    for(const q of [mass,temp,timer]) differences.add(q.unit+Math.sign(q.value-q.compare));
  }
  assert.equal(differences.size,6);
});

test('Year 5 finer scales and mixed units have exactly one reachable unrounded representation',()=>{
  for(const round of rounds(5)) {
    const [demo,length,parcel,jug,juice,badge]=round;
    assert.deepEqual(round.map(q=>q.kind),['mix','read','mix','read','mix','mix']);
    assert.equal(demo.total,130);
    for(const [q,ratio] of [[length,10],[jug,1000]]) {
      assert.ok(q.precise.includes(q.unit));
      assert.ok(q.min>0 && q.value%ratio!==0);
    }
    for(const [q,ratio] of [[demo,100],[parcel,1000],[juice,1000],[badge,10]]) {
      assert.equal(q.ratio,ratio);
      assert.equal(q.total,ratio*q.large+q.small);
      assert.ok(q.large>=1 && q.large<=(q.big==='cm'?9:4));
      assert.ok(q.small>0 && q.small<ratio);
      assert.equal(q.small%q.increment,0);
      assert.equal(ratio%q.increment,0);
      assert.equal(Math.trunc(q.total/ratio),q.large);
      assert.equal(q.total%ratio,q.small);
    }
  }
});

test('Point movements are reversible, preserve internal zeros and never leak binary rounding',()=>{
  assert.equal(movePoint('1005',-3),'1.005');
  assert.equal(movePoint('0.005',3),'5');
  assert.equal(movePoint('1.25',3),'1250');
  assert.equal(movePoint('1.05',-4),'0.000105');
  assert.equal(movePoint('0',-4),'0');
  for(let n=1;n<=2500;n++) {
    for(const shift of [-4,-3,-2,-1,0,1,2,3,4]) {
      const text=movePoint(n,shift);
      assert.equal(text,String(shift<0?n/10**-shift:n*10**shift));
      assert.equal(movePoint(text,-shift),String(n));
    }
  }
});

test('Year 6 conversion sense changes; juice, tracks and parcels use exact base-unit arithmetic',()=>{
  const orders=new Set();
  for(const round of rounds(6)) {
    const [demo,rope,apples,juice,trip,box]=round;
    assert.deepEqual([demo.source,demo.answer],['1.25','1250']);
    assert.equal(Math.sign(rope.shift),-Math.sign(apples.shift));
    orders.add(rope.from);
    for(const q of round) {
      assert.equal(q.kind,'convert');
      assert.equal(q.ratio,q.big==='m'?100:1000);
      assert.equal(q.from===q.big,q.shift>0);
      assert.equal(q.answer,movePoint(q.source,q.shift));
      assert.equal(movePoint(q.answer,-q.shift),q.source);
      assert.ok(Math.abs(q.shift)<=4);
      assert.equal(Number(q.shift>0?q.source:q.answer),Number(q.shift>0?q.answer:q.source)/q.ratio);
    }
    offered(juice.choices,String((Number(juice.answer)-juice.used)/1000));
    offered(trip.choices,Math.abs(Number(trip.answer)-trip.other));
    offered(box.choices,2000-Number(box.source));
    assert.ok([juice,trip,box].every(q=>q.choices.every(v=>Number(v)>0)));
  }
  assert.deepEqual(orders,new Set(['m','cm']));
});


test('The tailor’s pin and ribbon edge line up with the correct visible graduation at every position',()=>{
  for(const year of [3,4,5]) {
    const q=makeMeasureRound(year,()=>0).find(q=>q.instrument==='ruler');
    for(let at=0;at<=q.count;at++) {
      const {svg,description}=ribbonRuler(q,at);
      const stops=[...svg.matchAll(/class="measure-ruler-tick" d="M([\d.]+) 66v(\d+)/g)]
        .map(([,x,depth])=>[Number(x),Number(depth)]);
      const edge=Number(svg.match(/class="measure-ribbon-edge" d="M([\d.]+)/)[1]);
      assert.equal(stops.length,q.count+1);
      assert.equal(edge,stops[at][0]);
      for(const [i,[x,depth]] of stops.entries()) {
        assert.ok(Math.abs(x-(22+256*i/q.count))<.001);
        assert.equal(depth,i%q.every===0?17:9);
      }
      const labels=[...svg.matchAll(/class="measure-ruler-number" x="([\d.]+)" y="103">(\d+)<\/text>/g)]
        .map(([,x,value])=>[Number(x),Number(value)]);
      assert.deepEqual(labels,stops.flatMap(([x],i)=>i%q.every===0?[[x,tickAt(q,i)]]:[]));
      const cloth=svg.match(/class="measure-ribbon-cloth" d="M([\d.]+) 34H([\d.]+)/);
      if(q.min>0||at>0) assert.deepEqual(cloth.slice(1).map(Number),[q.min?8:stops[0][0],edge]);
      else assert.equal(cloth,null);
      assert.equal(svg.includes('measure-ribbon-origin'),q.min===0);
      assert.equal(svg.includes('measure-ribbon-continues'),q.min>0);
      assert.match(description,q.min>0?/continues off the left/:/starts at zero/);
      if(at>0) assert.match(description,new RegExp(at+' spaces? after the first mark'));
      else assert.match(description,/with the first mark/);
    }
  }
});

test('A Year 4 round cannot count the same graduations twice just by shuffling the offered steps',()=>{
  let seed=17, rng=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32;
  const [demo,...scored]=practiceRound(()=>makeMeasureRound(4,rng));
  assert.equal(demo.practice,true);
  assert.equal(scored.length,10);
  const keys=scored.map(({options,gaps,...prompt})=>JSON.stringify(prompt));
  assert.equal(new Set(keys).size,10);
  assert.deepEqual(scored.filter(q=>q.instrument==='ruler').map(q=>q.value),[8,6]);
});
