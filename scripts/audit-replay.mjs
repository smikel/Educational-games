import {createFreshRounds,questionIdentity} from '../dist/practice-round.mjs';
import {createMixedRounds} from '../dist/mixed-practice.mjs';
import {gameYear} from '../dist/year-level.mjs';

const rounds=100, perRound=10;
const base=[
 ['pattern','pattern','makePatternPractice'],['berries','berries','makeBerryRound'],
 ['place-lab','place-lab','makePlaceRound'],['number-machines','number-machines','makeMachineRound'],
 ['plan-lab','plan-lab','makePlanRound'],['measures','measures','makeMeasureRound'],
 ['area-lab','area-lab','makeAreaRound'],['solid-lab','solid-lab','makeSolidRound'],
 ['angle-lab','angle-lab','makeAngleRound'],['map-maker','map-maker','makeMapMakerRound'],
 ['data-lab','data-lab','makeDataRound'],['chance','chance','makeChanceRound']
];
const byYear={
 3:[['maths','math','makeRound','year3'],['fractions','year3-maths','makeFractionRound'],['clock','year3-maths','makeClockRound'],['clock durations','clock-duration','makeDurationRound']],
 4:[['maths','equation-balance','makeBalanceRound'],['fractions','year4-maths','makeFractionRound4'],['clock','year4-maths','makeClockRound4'],['map','year4-maths','makeMapRound']],
 5:[['fractions','year5-maths','makeFractionRound5'],['clock','year5-maths','makeClockRound5'],['safari','year5-maths','makeSafariRound']],
 6:[['fractions','fraction-line','makeFractionRound6'],['clock','year6-maths','makeClockRound6'],['map','year6-maths','makeMapRound6'],['market','year6-maths','makeMarketRound']]
};
const rngFor=(seed)=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
const storageFor=()=>{
 const data=new Map();
 return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
};
const only=Number(process.argv[2]??4);
if(only && !byYear[only])throw new RangeError('Use Year 3, 4, 5, 6 or 0 for all.');
for(const year of only?[only]:[3,4,5,6]){
 const results=[];
 for(const [route,file,fn,mode] of [...base,...byYear[year]]){
   if(!gameYear(route,year)&&route!=='clock durations')continue;
   const generate=(await import('../dist/'+file+'.mjs'))[fn];
   const rng=rngFor(year*3059), storage=storageFor(), seen=new Set();
   const key=route==='pattern'?q=>JSON.stringify([q.prompt,q.sequence]):questionIdentity;
   let firstRepeat;
   for(let i=1;i<=rounds;i++){
     let batch=0;
     const draw=createFreshRounds(route+':'+year,{key,storage});
     const make=()=>route==='pattern'?generate(year,rng,{extended:batch++>0}):
       base.some(s=>s[0]===route)?generate(year,rng):mode?generate(mode,rng):generate(rng);
     const tasks=draw(make,perRound).filter(t=>!t.practice);
     if(tasks.length!==perRound)throw new Error('Wrong scored count: '+route);
     for(const q of tasks){const k=key(q);if(seen.has(k))firstRepeat??=i;seen.add(k);}
   }
   results.push({route,distinct:seen.size,firstRepeat:firstRepeat??null});
 }
 const mixed=createMixedRounds(year,rngFor(year*1429),perRound,{persist:true,storage:storageFor()});
 const seen=new Set(),topics=new Map();let firstRepeat;
 for(let i=1;i<=rounds;i++)for(const q of mixed()){
   const k=q.route+':'+questionIdentity(q.question);
   if(seen.has(k))firstRepeat??=i;
   seen.add(k);
   if(!topics.has(q.topic))topics.set(q.topic,[0,new Set()]);
   topics.get(q.topic)[0]++;topics.get(q.topic)[1].add(k);
 }
 console.log(JSON.stringify({year,rounds,perRound,mathsQuestionSignatures:results,mixed:{
   distinct:seen.size,firstRepeat:firstRepeat??null,
   topics:[...topics].map(([topic,[total,keys]])=>({topic,total,distinct:keys.size}))
 }},null,2));
}
