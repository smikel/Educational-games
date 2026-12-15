import test from 'node:test';
import assert from 'node:assert/strict';
import {arrayArt,basketArt} from '../dist/berry-counting-art.mjs';
import {deal, factorRows, labelsFor, makeBerryRound, partition, shortSides} from '../dist/berries.mjs';
import {mathsCoverage} from '../dist/maths-coverage.mjs';

const range=n=>Array.from({length:n},(_,i)=>i+1);
const product=({rows,each})=>rows*each;
function offered(options,answer) {
  assert.equal(new Set(options).size,3);
  assert.equal(options.length,3);
  assert.ok(options.includes(answer));
}

function* rounds(year) {
  let seed=year;
  const rng=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32;
  for(let i=0;i<1002;i++) {
    const round=makeBerryRound(year,i===0?()=>0:i===1?()=>.99999999:rng);
    assert.deepEqual(round.map(q=>!!q.practice),[true,false,false,false,false,false]);
    for(const q of round) {
      if(q.kind==='grow') {
        assert.ok(q.rows>0 && q.rows<=10);
        assert.equal(q.answer,product(q));
        offered(q.options,q.answer);
      } else if(q.kind==='split') {
        assert.ok(q.rows>q.cut && q.cut>0);
        assert.equal(q.first,q.cut*q.each);
        assert.deepEqual(q.answer,[(q.rows-q.cut)*q.each,product(q)]);
        offered(q.partOptions,q.answer[0]);
        offered(q.totalOptions,q.answer[1]);
      } else if(q.kind==='share') {
        let counts=Array(q.groups).fill(0);
        for(let j=0;j<q.answer;j++) counts=deal(q.total,counts,'each');
        assert.equal(q.total,q.groups*q.answer);
        assert.ok(counts.every(n=>n===q.answer));
        offered(q.options,q.answer);
      } else if(q.kind==='family') {
        const [factor,divisor]=q.answer;
        assert.equal(q.total,product(q));
        assert.equal(q.rows*factor,q.total);
        assert.equal(q.total/divisor,q.each);
        assert.notEqual(factor,divisor);
        offered(q.factorOptions,factor);
        offered(q.divisorOptions,divisor);
      } else if(q.kind==='pack') {
        const {full,left,carry}=q.answer;
        assert.equal(full*q.capacity+left,q.total);
        assert.ok(left>=0 && left<q.capacity);
        assert.equal(carry,full+Number(!!left));
        offered(q.options,full);
        if(left) offered(q.carryOptions,carry);
      }
    }
    yield round;
  }
}

test('The planner links ten skills; Year 4 strategies need Missing Number alongside Berry Baskets',()=>{
  const rows=Object.values(mathsCoverage).flat().filter(r=>r.games.includes('berries'));
  assert.deepEqual(rows.filter(r=>r.status==='playable').map(r=>r.id).sort(),[
    'm3-facts','m3-groups','m4-facts','m4-strategies','m5-divide','m5-factors','m5-inverse','m5-multiply','m5-unknowns','m6-primes'
  ]);
  assert.deepEqual(rows.filter(r=>r.status!=='playable'),[]);
  const strategies=rows.find(r=>r.id==='m4-strategies');
  assert.deepEqual(strategies.evidence,['AC9M4N06']);
  assert.deepEqual(strategies.games,['maths','berries']);
});

test('Each move conserves stock, handles uneven baskets and preserves snapshots for undo',()=>{
  const start=Object.freeze([0,0,0]);
  const one=deal(6,start,0);
  const uneven=deal(6,one,'each');
  assert.deepEqual(one,[1,0,0]);
  assert.deepEqual(uneven,[2,1,1]);
  assert.equal(deal(6,uneven,'each'),uneven);
  for(const index of [-1,3,1.5,NaN,'0']) assert.equal(deal(6,uneven,index),uneven);
  const even=deal(6,deal(6,uneven,1),2);
  assert.deepEqual(even,[2,2,2]);
  assert.equal(deal(6,even,2),even);
  assert.deepEqual(uneven,[2,1,1]);
  for(const total of range(100)) for(const size of range(10)) {
    const p=partition(total,size);
    assert.equal(p.full*size+p.left,total);
    assert.ok(p.left>=0 && p.left<size);
    assert.ok((p.carry-1)*size<total && p.carry*size>=total);
  }
});

test('Year 3 deliberately includes threes, equal shares, a complete-tray division and tens',()=>{
  assert.deepEqual(makeBerryRound(undefined,()=>0),makeBerryRound(3,()=>0));
  const tables=new Set();
  for(const round of rounds(3)) {
    assert.deepEqual(round.map(q=>q.kind),['grow','grow','share','pack','family','grow']);
    const [demo,build,share,pack,family,tens]=round;
    assert.equal(demo.answer,6);
    assert.equal(build.rows,3);
    assert.equal(share.groups,3);
    assert.equal(pack.answer.left,0);
    assert.equal(tens.each,10);
    [demo.each,build.rows,pack.capacity,family.rows,tens.each].forEach(n=>tables.add(n));
  }
  assert.deepEqual(tables,new Set([2,3,4,5,10]));
});

test('Year 4 builds through 10 × 10, partitions at five and divides only into exact groups',()=>{
  const divisors=new Set(),products=new Set();
  for(const round of rounds(4)) {
    assert.deepEqual(round.map(q=>q.kind),['split','grow','share','split','family','pack']);
    const [demo,grow,share,split,family,pack]=round;
    assert.deepEqual(demo.answer,[12,42]);
    assert.equal(split.cut,5);
    assert.notEqual(split.rows,demo.rows);
    assert.equal(pack.answer.left,0);
    assert.ok([grow.answer,share.total,split.answer[1],family.total,pack.total].every(n=>n<=100));
    divisors.add(pack.capacity);
    products.add(grow.answer);
  }
  assert.deepEqual(divisors,new Set(range(10)));
  assert.ok(products.has(100));
});

test('Year 5 contrasts full trays, rounding up and splitting a remainder into equal fractions',()=>{
  const remainders=new Set(),fractions=new Set();
  for(const round of rounds(5)) {
    assert.deepEqual(round.map(q=>q.kind),['pack','pack','pairs','family','juice','split']);
    const [demo,pack,pairs,,juice,split]=round;
    assert.deepEqual(demo.answer,{full:4,left:1,carry:5});
    assert.ok(pack.total!==demo.total || pack.capacity!==demo.capacity);
    assert.ok(pack.answer.left>0 && pack.answer.carry===pack.answer.full+1);
    remainders.add(pack.answer.left);
    assert.deepEqual(pairs.answer,factorRows(pairs.total));
    assert.equal(split.cut,10);
    assert.ok(split.each>10 && split.rows>10);
    const [whole,fraction]=juice.answer.split(' ');
    const [a,b]=fraction.split('/').map(Number);
    assert.equal(4*(Number(whole)+a/b),juice.total);
    offered(juice.options,juice.answer);
    fractions.add(fraction);
  }
  assert.deepEqual(remainders,new Set(range(8)));
  assert.deepEqual(fractions,new Set(['1/4','1/2','3/4']));
});

test('Year 6 investigates all factor pairs, classifies one, and constructs the largest possible square',()=>{
  for(const n of range(100)) {
    const factors=range(n).filter(d=>n%d===0);
    const short=factors.filter(d=>d<=n/d);
    assert.deepEqual(factorRows(n),short);
    assert.deepEqual(shortSides(n),range(n).filter(d=>d*d<=n));
    const labels=[factors.length===1?'Neither prime nor composite':factors.length===2?'Prime':'Composite'];
    if(factors.some(d=>d*d===n)) labels.push('Square');
    assert.deepEqual(labelsFor(n),labels);
  }
  const orders=new Set();
  for(const round of rounds(6)) {
    assert.deepEqual(round.map(q=>q.kind),['classify','pairs','classify','square','classify','classify']);
    const [demo,pairs,first,square,one,last]=round;
    assert.deepEqual(demo.answer,['Composite','Square']);
    assert.deepEqual(pairs.answer,factorRows(pairs.total));
    assert.equal(pairs.classify,true);
    assert.deepEqual(labelsFor(pairs.total),['Composite']);
    assert.equal(one.total,1);
    assert.deepEqual(one.answer,['Neither prime nor composite','Square']);
    assert.deepEqual(new Set([first.answer.join(),last.answer.join()]),new Set(['Prime','Composite,Square']));
    orders.add(first.answer[0]);
    assert.ok(square.side<=8 && square.side**2<square.total && (square.side+1)**2>square.total);
    assert.equal(square.answer,square.total-square.side**2);
    offered(square.options,square.answer);
  }
  assert.equal(orders.size,2);
});

test('berry art shows exactly one glyph per object, even in dense arrays and uneven baskets', () => {
  const count = (svg,kind) => [...svg.matchAll(new RegExp('data-berry="'+kind+'"','g'))].length;
  const plain = arrayArt(3,2);
  assert.equal(count(plain,'strawberry'),6);
  assert.equal(count(plain,'blueberry'),0);
  const split = arrayArt(15,16,10);
  assert.equal([...split.matchAll(/data-berry-row/g)].length,15);
  assert.equal(count(split,'strawberry'),160);
  assert.equal(count(split,'blueberry'),80);
  for (const amount of [0,1,5,6,10,80]) assert.equal(count(basketArt(amount),'strawberry'),amount);
});
