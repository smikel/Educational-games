import test from 'node:test';
import assert from 'node:assert/strict';
import {
  angleName,arcPath,doughnutSlicePath,makeAngleRound,missingAngle,polar,protractorPicture,
  scaleReading,sectorsOf
} from '../dist/angle-lab.mjs';
import {mathsCoverage} from '../dist/maths-coverage.mjs';

function samples(year) {
  let state=123;
  const rng=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32);
  return [makeAngleRound(year,()=>0),makeAngleRound(year,()=>.9999999),
          ...Array.from({length:250},()=>makeAngleRound(year,rng))];
}

test('Angle Lab: independent thresholds include right, straight, reflex and a full revolution',()=>{
  assert.equal(angleName(0),null);
  assert.equal(angleName(361),null);
  const classes=new Map();
  for(let n=1;n<=360;n++) {
    const name=angleName(n);
    if(!classes.has(name)) classes.set(name,[]);
    classes.get(name).push(n);
  }
  assert.deepEqual([...classes].map(([name,a])=>[name,a[0],a.at(-1),a.length]),[
    ['Acute',1,89,89],['Right',90,90,1],['Obtuse',91,179,89],
    ['Straight',180,180,1],['Reflex',181,359,179],['Revolution',360,360,1]
  ]);
});

test('Angle Lab: SVG sweeps select the intended side, including complete circles, independent of orientation',()=>{
  assert.deepEqual(polar(0,80),[80,0]);
  assert.deepEqual(polar(90,80),[0,-80]);
  for(const start of [0,15,60,180,330,420]) for(const sign of [1,-1]) {
    for(let n=1;n<=360;n++) {
      const end=start+sign*n;
      const [x,y]=polar(end,47);
      assert.ok(Math.abs(Math.hypot(x,y)-47)<.001);
      assert.ok(Math.abs(Math.sin(Math.atan2(-y,x)-end*Math.PI/180))<.00002);
      const d=arcPath(start,sign*n,47);
      assert.equal(d.split(' A').length,n===360?3:2);
      assert.ok(d.endsWith(' '+x+' '+y));
      const flag=n>180&&n<360?1:0;
      assert.ok(d.includes(' A47 47 0 '+flag+' '+(sign<0?1:0)+' '));
      if(n===360) assert.ok(d.includes(' '+polar(start+180,47).join(' ')+' A'));
    }
  }
});

test('Angle Lab: Year 3 compares actual turns; Year 4 changes arm orientation and practises all six names',()=>{
  for(const round of samples(3)) {
    const [guide,door,gate,...spinner]=round;
    assert.equal(guide.angle,90);
    assert.ok(door.angle>0&&door.angle<90&&gate.angle>90&&gate.angle<180);
    assert.deepEqual(spinner.map(t=>t.angle/90).sort(),[1,2,3]);
    assert.ok(round.every(t=>t.angle%45===0&&t.start%90===0&&Math.abs(t.sign)===1));
  }
  const signatures=new Set();
  for(const round of samples(4)) {
    assert.deepEqual(new Set(round.map(q=>angleName(q.angle))),new Set(['Right','Acute','Obtuse','Straight','Reflex','Revolution']));
    for(const q of round) {
      assert.ok(q.start%30===0&&q.angle%30===0);
      signatures.add([q.start,q.sign,q.longFirst].join());
    }
  }
  assert.equal(signatures.size,20);
});

test('Angle Lab: both protractor scales start from their own zero; construction is reachable and estimates unambiguous',()=>{
  for(const start of ['left','right']) for(let value=0;value<=180;value++) {
    const {inner,outer,scale}=scaleReading(start,value);
    assert.equal(inner+outer,180);
    assert.equal(start==='right'?inner:outer,value);
    assert.equal(scale,start==='right'?'Inner':'Outer');
    const scene={setAttribute(){}};
    protractorPicture(scene,start,value,true,scale);
    assert.equal((scene.innerHTML.match(/<text/g)||[]).length,14);
    assert.ok(scene.innerHTML.includes('M0 0 L'+polar(start==='right'?value:180-value,143).join(' ')+'"'));
    assert.ok(!/NaN|undefined/.test(scene.innerHTML));
    protractorPicture(scene,start,value,false);
    assert.ok(!scene.innerHTML.includes('<text'));
  }
  for(const round of samples(5)) {
    for(const kind of ['measure','make']) {
      const tasks=round.slice(1).filter(t=>t.kind===kind);
      assert.deepEqual(new Set(tasks.map(t=>t.start)),new Set(['left','right']));
      assert.deepEqual(new Set(tasks.map(t=>angleName(t.angle))),new Set(['Acute','Obtuse']));
      for(const {angle} of tasks) {
        assert.ok(angle>=10&&angle<=170&&angle%10===0&&angle!==90);
        const distances=[45,90,135].map(n=>Math.abs(n-angle)).sort((x,y)=>x-y);
        assert.ok(distances[0]<distances[1]);
        assert.equal(new Set([angle,180-angle,angle<90?angle+10:angle-10]).size,3);
      }
    }
  }
});

test('Angle Lab: missing parts close their line or turn; crossed lines distinguish adjacent from opposite',()=>{
  for(const round of samples(6)) {
    const checks=round.slice(1);
    assert.deepEqual(new Set(checks.map(q=>q.rule)),new Set(['line','point','opposite']));
    assert.deepEqual(new Set(checks.filter(q=>q.cross).map(q=>q.rule)),new Set(['line','opposite']));
    for(const q of round) {
      const sectors=sectorsOf(q);
      const total=q.cross||q.rule==='point'?360:180;
      assert.equal(sectors.reduce((a,s)=>a+s.size,0),total);
      assert.equal(sectors.filter(s=>s.label==='?').length,1);
      const i=sectors.findIndex(s=>s.label==='?');
      const known=sectors.filter(s=>s.label&&s.label!=='?').map(s=>s.size);
      assert.deepEqual(known,q.given);
      assert.equal(sectors[i].size,missingAngle(q.rule,q.given));
      assert.ok(sectors.every(s=>s.size>0&&s.size<180&&Number.isInteger(s.size)));
      if(q.cross) {
        assert.equal(sectors[0].size,sectors[2].size);
        assert.equal(sectors[1].size,sectors[3].size);
        assert.equal(i,q.rule==='opposite'?2:1);
        assert.notEqual(sectors[0].size,sectors[1].size);
      } else {
        assert.equal(q.given.reduce((s,a)=>s+a,0)+sectors[i].size,total);
      }
    }
  }
});

test('Angle Lab: only year-specific measurement gaps linked; each round starts with one guided example',()=>{
  for(const year of [3,4,5,6]) {
    const links=mathsCoverage[year].filter(row=>row.games.includes('angle-lab'));
    assert.equal(links.length,1);
    assert.equal(links[0].status,'playable');
    assert.deepEqual(links[0].evidence,['AC9M'+year+(year===3?'M05':'M04')]);
    for(const round of samples(year)) {
      assert.equal(round.length,6);
      assert.ok(round[0].practice&&round.slice(1).every(q=>!q.practice));
    }
  }
  assert.deepEqual(makeAngleRound(undefined,()=>.71),makeAngleRound(3,()=>.71));
});

test('doughnut icing traces both exact rays and leaves the central hole',()=>{
  assert.equal(doughnutSlicePath(30,0,70,29),'');
  for (const start of [0,30,90,240,360]) for (const sweep of [45,90,120,180,270,360,-45,-90,-120,-180,-270,-360]) {
    const path=doughnutSlicePath(start,sweep,70,29);
    assert.ok(path.startsWith('M'+polar(start,70).join(' ')));
    assert.ok(path.includes(' '+polar(start+sweep,70).join(' ')+' L'+polar(start+sweep,29).join(' ')));
    assert.ok(path.endsWith(' '+polar(start,29).join(' ')+' Z'));
    assert.equal(path.split(' A').length-1,Math.abs(sweep)===360?4:2);
    const large=Math.abs(sweep)>180&&Math.abs(sweep)<360?1:0;
    assert.ok(path.includes(' A70 70 0 '+large+' '+Number(sweep<0)+' '));
    assert.ok(path.includes(' A29 29 0 '+large+' '+Number(sweep>0)+' '));
  }
});
