// Two public NASA updates. These are publication dates, not flight dates.
// The short readings and proposed labels are our paraphrases, not quotations.
export const newsSources=[
  {year:2021,date:'19 April 2021',type:'Release 21-039',
    url:'https://www.nasa.gov/news-release/nasas-ingenuity-mars-helicopter-succeeds-in-historic-first-flight/'},
  {year:2024,date:'25 January 2024',type:'Media advisory 24-017',
    url:'https://www.nasa.gov/news-release/after-three-years-on-mars-nasas-ingenuity-helicopter-mission-ends/'}
];

// Each pair of readings has two sentences. Proof indices in Year 4 back
// the same shared idea; in Year 6 they back each report's distinct angle.
const readings={
  4:[
    ['One flight, many flights',
      ['NASA confirms Ingenuity’s first flight on Mars.', 'That helicopter trip lasted 39.1 seconds.'],
      ['Ingenuity’s mission ends after 72 flights.', 'NASA looks back at the first flight on Mars.'],
      ['The length of one trip', 'Ingenuity’s first flight on Mars', 'The final number of trips'], [0,1],
      'One update times a single flight. Years later NASA can count all the flights. Both mention the first one.'],
    ['Looking ahead or back?',
      ['A second test is still being planned.', 'The first test showed a helicopter could fly on Mars.'],
      ['The first trip proved flight on Mars was possible.', 'Ingenuity later helped the rover team by looking ahead from the air.'],
      ['A plan for the next test', 'Proof that flying there worked', 'A new job after the tests'], [1,0],
      'The first success matters to both reports. One looks ahead to a test. The other knows what job came later.'],
    ['Helping hands',
      ['The helicopter rose three metres.', 'The rover Perseverance helped send news of the flight to Earth.'],
      ['The mission lasted nearly three years.', 'The helicopter helped the rover team by scouting from above.'],
      ['The rover passes on flight news', 'One machine helps the other', 'The helicopter scouts for the rover'], [1,1],
      'The reports show teamwork from different sides. First the rover helps the flight team. Later the helicopter helps the rover team.'],
    ['Two landings',
      ['Ingenuity touched down on Mars after its first flight.', 'NASA confirmed that the test worked.'],
      ['Photos suggested damage on Ingenuity’s last landing on Mars.', 'NASA says it cannot fly again.'],
      ['A successful first test', 'A landing on Mars', 'The end of flying'], [0,0],
      'Both updates describe a landing. One marks a successful beginning. The other explains why flying has stopped.']
  ],
  6:[
    ['Plan or outcome?',
      ['NASA confirmed that Ingenuity had flown on Mars.', 'The team would study the data before a second test.'],
      ['Ingenuity made 72 flights in nearly three years.', 'NASA recalled the first flight as a breakthrough.'],
      ['Another test is still a plan', 'The full flight tally is known', 'The final tally was guaranteed from the start'], [1,0],
      'The 2021 release looks forward. The 2024 team can count completed flights. A later result is not an earlier promise.'],
    ['Evidence and limits',
      ['Flight data relayed by the rover confirmed the first success.', 'NASA reported a hover of 30 seconds.'],
      ['The loss of contact was still being investigated.', 'Pictures indicated landing damage that meant no more flights.'],
      ['Data confirm a new achievement', 'Images help explain why flying must stop', 'A lost signal proves exactly what went wrong'], [0,1],
      'NASA could explain why flight was over without knowing why contact was lost. An unfinished investigation is not a proven cause.'],
    ['News for reporters',
      ['NASA announced a first: powered, controlled flight on another planet.', 'The flight took 39.1 seconds.'],
      ['NASA reported the mission had ended.', 'The advisory also gave reporters a time to join a briefing about the ending.'],
      ['Announce a first on another planet', 'Tell reporters about a mission briefing', 'A briefing proves all reporters agreed with NASA'], [0,1],
      'The release shares news of a first. The later advisory also helps reporters attend a briefing. Neither tells us what reporters thought.'],
    ['Changing roles',
      ['NASA called the first flight historic.', 'The rover filmed it and passed flight data back to Earth.'],
      ['Ingenuity later scouted from the air for the rover’s drivers.', 'NASA recalled how the first flight proved the idea worked.'],
      ['The rover helps document the flight', 'The helicopter becomes a scout', 'The helicopter makes the rover unnecessary'], [1,0],
      'Different stages put different helpers in the spotlight. A new scouting role does not mean the rover was replaced.']
  ]
};

function shuffled(items,rng) {
  const copy=[...items];
  for(let i=copy.length-1;i>0;i--) {
    const j=Math.floor(rng()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

export function makeNewsRound(year,rng=Math.random) {
  if(![4,6].includes(year)) throw new RangeError('Mars newsroom has Year 4 and Year 6 material.');
  const [lead,...checks]=readings[year];
  return [lead,...shuffled(checks,rng)].map(([title,a,b,labels,proof,why],index)=>{
    const initial=shuffled(labels,rng);
    if(initial.every((line,i)=>line===labels[i])) initial.push(initial.shift());
    const slots=year===4?['2021 only','Both','2024 only']:['2021 angle','2024 angle','No support'];
    return {year,practice:index===0,title,pages:[[...a],[...b]],labels:[...labels],proof:[...proof],why,initial,slots};
  });
}

export function checkNews(q,layout,pins) {
  if(!Array.isArray(layout) || layout.length!==3 || !q.labels.every(line=>layout.includes(line))) {
    return {step:'layout',complete:false};
  }
  const miss=q.labels.findIndex((line,i)=>line!==layout[i]);
  if(miss>=0) return {step:'layout',complete:true,miss};
  if(!Array.isArray(pins) || pins.length!==2 || !q.proof.every((_,i)=>[0,1].includes(pins[i]))) {
    return {step:'proof',complete:false};
  }
  const wrong=q.proof.findIndex((line,i)=>line!==pins[i]);
  return wrong<0?{step:'done',complete:true}:{step:'proof',complete:true,miss:wrong};
}
