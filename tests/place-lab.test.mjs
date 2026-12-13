import test from 'node:test';
import assert from 'node:assert/strict';
import {bundleValue,makePlaceRound,numeral,shiftValue,splitBundle} from '../dist/place-lab.mjs';
import {mathsCoverage} from '../dist/maths-coverage.mjs';

const bounds=[0,.12,.32,.34,.47,.50,.65,.67,.84,.99999999];
const rounds=year=>bounds.map(p=>makePlaceRound(year,()=>p));
const tasks=(year,kind)=>rounds(year).flat().filter(q=>q.kind===kind);

test('Place Value Lab: labels keep meaningful zeros, exact thousandths and a true minus sign',()=>{
  assert.equal(numeral(12006),'12 006');
  assert.equal(numeral(0,3),'0');
  assert.equal(numeral(600,3),'0.6');
  assert.equal(numeral(6,3),'0.006');
  assert.equal(numeral(106,2),'1.06');
  assert.equal(numeral(-6),'−6');
  for(let n=-12;n<=10012;n++) for(let p=0;p<=3;p++) {
    const text=numeral(n,p);
    const [whole,frac='']=text.replace(' ','').replace('−','-').split('.');
    assert.ok(frac.length<=p);
    assert.equal(Number(whole+frac.padEnd(p,'0')),n);
  }
});

test('Place Value Lab: every bundle exchange preserves value including nonstandard counts',()=>{
  for(let n=0;n<10000;n++) {
    const original=String(n).padStart(4,'0').split('').map(Number);
    for(let i=0;i<3;i++) {
      const changed=splitBundle(original,i);
      if(!original[i]) assert.equal(changed,null);
      else {
        assert.equal(bundleValue(changed),n);
        assert.equal(changed[i],original[i]-1);
        assert.equal(changed[i+1],original[i+1]+10);
      }
    }
    assert.equal(bundleValue(original),n);
  }
  for(const i of [-1,1.5,3,4]) assert.equal(splitBundle([1,2,3,4],i),null);
  for(const year of [3,4,5]) for(const q of tasks(year,'trade')) {
    const wanted=bundleValue(q.counts);
    assert.equal(new Set(q.choices).size,3);
    assert.ok(q.choices.includes(wanted));
    const results=q.counts.slice(0,-1).map((_,i)=>splitBundle(q.counts,i));
    assert.ok(results.every(r=>r&&bundleValue(r)===wanted));
    assert.equal(results.filter(r=>r[q.index+1]===10+q.counts[q.index+1]).length,1);
  }
});

test('Place Value Lab: the fixed place rack never drops an edge digit or rounds a right shift',()=>{
  for(const width of [4,5]) for(let n=0;n<10**width;n++) {
    const left=shiftValue(n,'left',width),right=shiftValue(n,'right',width);
    if(n>=10**(width-1)) assert.equal(left,null);
    else assert.equal(shiftValue(left,'right',width),n);
    if(n%10) assert.equal(right,null);
    else assert.equal(shiftValue(right,'left',width),n);
  }
  assert.equal(shiftValue(77,'sideways',5),null);
  for(const year of [4,6]) for(const q of tasks(year,'scale')) {
    const width=year===4?4:5;
    const divide=q.operation<0;
    const factor=Math.abs(q.operation);
    const expected=divide?q.input/factor:q.input*factor;
    assert.ok(Number.isInteger(expected));
    assert.equal(q.exact,expected);
    if(factor===20) {
      assert.equal(new Set(q.factOptions).size,3);
      assert.ok(q.factOptions.includes(q.fact));
      assert.equal(q.fact,divide?q.input/2:q.input*2);
    } else {
      assert.equal(factor,100);
      assert.equal(q.fact,q.input);
    }
    const step=divide?'right':'left';
    const once=shiftValue(q.fact,step,width);
    assert.equal(factor===20?once:shiftValue(once,step,width),expected);
    if(year===6) {
      const rounded=Math.round(q.input/100)*100;
      assert.equal(q.estimate,divide?rounded/factor:rounded*factor);
      assert.ok(q.estimates.every(Number.isInteger));
      assert.equal(new Set(q.estimates).size,3);
      assert.ok(q.estimates.includes(q.estimate));
      assert.notEqual(q.estimate,q.exact);
    } else assert.equal(q.estimates,null);
  }
});

test('Place Value Lab: a fixed-spacing line has one interior solution in the specified units',()=>{
  for(const year of [3,5,6]) for(const q of tasks(year,'line')) {
    const [a,b,c,d,e]=q.points;
    const step=(e-a)/4;
    assert.deepEqual([b-a,c-b,d-c,e-d],[step,step,step,step]);
    assert.ok(step>0 && Number.isInteger(step));
    assert.ok(q.index>0 && q.index<4);
    const target=q.points[q.index];
    assert.equal(new Set(q.options).size,3);
    if(q.context==='account') {
      assert.equal(c,0);
      assert.equal(target,-step);
      assert.ok(q.options.includes(target+1));
    } else if(q.context==='temperature') {
      assert.equal(c,0);
      assert.equal(target,-step+2*step);
      assert.ok(q.options.includes(step));
    } else {
      assert.ok(q.options.includes(step));
      if(year===5) assert.equal(q.places,3);
      if(year===3) assert.ok(a>=10000);
    }
  }
  for(const row of rounds(5)) {
    const [below,above]=row.filter(q=>q.kind==='line');
    assert.ok(below.points.every(v=>v<1000));
    assert.ok(above.points.every(v=>v>1000));
  }
});

test('Place Value Lab: distinct orders and valid grid, word and expansion prompts',()=>{
  for(const year of [3,4,5]) {
    for(const {cards,places} of tasks(year,'order')) {
      const labels=cards.map(n=>numeral(n,places));
      assert.equal(new Set(labels).size,cards.length);
      assert.ok(cards.some((n,i)=>i>0&&n<cards[i-1]));
      if(year===5) {
        assert.ok(Math.max(...cards)>1000 && Math.min(...cards)<1000);
        assert.ok(cards.some(v=>v%10===0)&&cards.some(v=>v%10!==0));
      }
    }
  }
  for(const q of tasks(4,'build').filter(q=>q.grid)) {
    assert.ok(q.value>10&&q.value<100&&q.value%10!==0);
  }
  for(const year of [3,5]) for(const q of tasks(year,'build')) {
    if(q.clue.includes('+')) {
      const parts=q.clue.split(' + ').map(term=>Number(term.replace(' ','')));
      assert.equal(parts.reduce((sum,v)=>sum+Math.round(v*10**q.places),0),q.value);
    }
    if(year===3) assert.ok(q.value>10000&&q.value<100000&&String(q.value).includes('0'));
  }
  assert.deepEqual(new Set(tasks(3,'build').filter(q=>!q.clue.includes('+')).map(q=>q.value)),
    new Set([12006,14035,20508,31007]));
});

test('Place Value Lab: one practice, five checks per year; ordered routes preserve existing supplementary games',()=>{
  const evidence={3:['AC9M3N01'],4:['AC9M4N01','AC9M4N05'],5:['AC9M5N01'],6:['AC9M6N01','AC9M6N06']};
  for(const year of [3,4,5,6]) {
    const rows=mathsCoverage[year].filter(r=>r.games.includes('place-lab'));
    assert.deepEqual(rows.flatMap(r=>r.evidence),evidence[year]);
    assert.ok(rows.every(r=>r.status==='playable'));
    for(const round of rounds(year)) {
      assert.equal(round.length,6);
      assert.ok(round[0].practice&&round.slice(1).every(x=>!x.practice));
      assert.ok(new Set(round.map(q=>q.kind)).size>=2);
      if(year===3) assert.ok(round.every(q=>q.places===0));
      if(year===4) assert.deepEqual(round.filter(q=>q.kind==='scale').map(q=>q.operation),[20,-100]);
      if(year===6) assert.deepEqual(round.slice(1,4).map(q=>q.operation),[20,-20,100]);
    }
  }
  assert.ok(mathsCoverage[4].find(r=>r.id==='m4-decimals').games.includes('fractions'));
  assert.ok(mathsCoverage[6].find(r=>r.id==='m6-integers').games.includes('map'));
  assert.deepEqual(makePlaceRound(undefined,()=>.51),makePlaceRound(3,()=>.51));
});
