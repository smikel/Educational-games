// Original short texts. Pupils label what an existing section does, not
// what all writers must do. The final choices refer to the same words.
const postcards = [
  ['Explanation', ['A question','What causes it','The result'], [
    ['The vanishing puddle','Science',
      ['Why did our puddle shrink?', 'Sunlight warmed the water. Some water turned into invisible water vapour.', 'So there was less water left on the path.'],
      'So', 'It links the cause to the result and helps answer the question.',
      'It tells us who spoke and starts an adventure.', 'It asks the reader to help save water.'],
    ['Shadows on the wall','Science',
      ['Why is there a dark shape on the wall?', 'My hand blocks some light from the torch.', 'That is why a shadow appears behind my hand.'],
      'That is why', 'It connects the shadow to the blocked light.',
      'It invites us to put on a shadow play.', 'It introduces the person who solves a mystery.'],
    ['Counting chairs','Maths',
      ['Why do we need 12 chairs?', 'There are three tables with four children at each table.', 'That makes 12 children altogether. Each needs a seat.'],
      'altogether', 'It shows that the last number combines all three groups.',
      'It asks a friend to bring more chairs.', 'It tells us where the story began.']
  ]],
  ['Story', ['The scene','The trouble','The solution'], [
    ['The kite in the gum tree','English',
      ['On a windy Sunday, Kit flew a kite at the park.', 'Suddenly a gust tangled its tail in a low branch.', 'Kit gently tugged the string and the kite came free.'],
      'Suddenly', 'It signals a surprise that gives Kit a problem.',
      'It asks people to stop flying kites.', 'It gives the final answer to a science question.'],
    ['One small bell','Music',
      ['The band waited on stage for the school concert.', 'Just then, Jay noticed the little bell was missing.', 'Mina shook her pocket. Out fell the bell, just in time.'],
      'Just then', 'It moves the story from waiting to a problem.',
      'It lists the instruments in a band.', 'It asks the audience for a donation.'],
    ['The muddy mural','Art',
      ['Our class was painting a forest on a long sheet of paper.', 'Oh no! A muddy paw print landed in the sky.', 'I added wings and a beak. The mark became a bird.'],
      'Oh no!', 'It shows how the painter feels when something goes wrong.',
      'It asks a reader to join our class.', 'It explains how clouds make rain.']
  ]],
  ['Appeal', ['An opinion','A reason','An action for you'], [
    ['Shade for the oval','Health',
      ['Our oval needs more shade.', 'On sunny days we have nowhere cool to rest after a game.', 'Please vote for a shelter at the school meeting.'],
      'Please vote', 'It turns the reason into something readers can do.',
      'It tells us how many people have already voted.', 'It introduces a hero in a story.'],
    ['Room for frogs','Geography',
      ['We should protect the reeds by our pond.', 'Tiny frogs hide there among the stems.', 'Stay on the path when you visit.'],
      'Stay on the path', 'It gives readers a way to protect the frogs’ hiding place.',
      'It tells us how the reeds grow.', 'It names a character who saves a frog.'],
    ['More time to read','English',
      ['I think we need a reading break every day.', 'A quiet break gives everyone time to finish a favourite book.', 'Ask your class to try a reading break tomorrow.'],
      'Ask your class', 'It invites the reader to act on the opinion.',
      'It reports how many books the class read.', 'It introduces where a story takes place.']
  ]]
];

// Year 5: a named stage is made up of two neighbouring phases. The
// bracket moves between texts. Bar charts are fictional observations or
// records from the story. The values start at zero on a shared scale.
const features = [
  ['Explanation', [
    ['Drying cloths', 'Science', 'Set up a fair test', 0,
      ['Two cloths of the same size held equal amounts of water.',
       'We put one in the sun and one in the shade for an hour.',
       'The cloth in the sun lost more water.',
       'In our test, extra warmth helped water evaporate faster.'],
      ['What stayed the same','What changed','Observation','Explanation'],
      ['Water lost (mL)','Sun',12,'Shade',5], 'equal amounts',
      'The cloths started alike. The taller Sun bar supports faster drying in the sun.',
      'The cloths started alike. The taller Shade bar supports faster drying in the shade.',
      'The bars show how much each cloth held at the start, not how much it lost.'],
    ['The ramp test', 'Science', 'Report the two runs', 1,
      ['We tested how far a toy car rolled from two ramp heights.',
       'First we released the car from the low ramp and marked its stopping point.',
       'Then we repeated the run from the high ramp and marked the new point.',
       'Our car rolled further from the higher start.'],
      ['Aim','First trial','Second trial','Conclusion'],
      ['Distance rolled (cm)','Low',40,'High',75], 'Then',
      'It links the trials in time. The High bar shows which run took the car further.',
      'It links the trials in time. The Low bar shows which run took the car further.',
      'It introduces a reason to buy the car. The bars compare two prices.'],
    ['A cooler lunch', 'Science', 'Interpret the results', 2,
      ['Can a cover slow the warming of a cold drink?',
       'We wrapped one bottle in a towel and left a matching bottle bare.',
       'The covered drink warmed less in ten minutes.',
       'This suggests the towel slowed the transfer of heat.'],
      ['Question','Method','Comparison','Possible explanation'],
      ['Temperature rise (°C)','Covered',2,'Bare',6], 'This suggests',
      'It offers a cautious explanation. The smaller Covered bar shows less warming.',
      'It offers a cautious explanation. The smaller Bare bar shows less warming.',
      'It proves every towel will work. The bars show temperatures in every possible room.']
  ]],
  ['Story', [
    ['The last lantern', 'Adventure', 'Introduce the setting and the goal', 0,
      ['At dusk the river track shone with puddles.',
       'Lani had to carry the last glowing lantern to camp.',
       'Halfway there, a warning flashed: LOW POWER.',
       'She switched to the dim setting and reached camp before the light went out.'],
      ['Time and place','The mission','Danger','Resolution'],
      ['Battery charge (%)','Start',90,'Halfway',12], 'LOW POWER',
      'The capital letters make the warning stand out. The drop in charge puts the mission at risk.',
      'The capital letters mark a celebration. The charge has risen since the start.',
      'The warning introduces the setting. The bars show how far Lani walked.'],
    ['The tiny racers', 'Adventure', 'Show how Pip falls behind', 1,
      ['Our snail team had two laps left to race.',
       'Suddenly Pip slipped on a wet leaf.',
       'While he struggled, the blue snails sped past him.',
       'Pip found a dry path and caught them on the line.'],
      ['Scene','Accident','The cost of the accident','Recovery'],
      ['Laps completed just after the slip','Pip',3,'Blue',4], 'While',
      'It links events happening together. Blue’s extra lap shows why Pip must catch up.',
      'It links events happening together. Pip’s extra lap shows that he leads.',
      'It marks the final result. The bars announce the winner after recovery.'],
    ['The rescue signal', 'Adventure', 'Resolve the problem', 2,
      ['Our balloon drifted behind a hill.',
       'The radio fell silent. We could not call the crew.',
       'I raised the spare aerial above the basket.',
       'At last the crew’s voices crackled through the speaker.'],
      ['Scene','Trouble','An action to fix it','Recovery'],
      ['Signal strength (out of 10)','Before',1,'After',8], 'At last',
      'It marks the relief at the end. The stronger signal after the repair helps explain it.',
      'It marks the relief at the end. The signal is weaker after the repair.',
      'It introduces the danger. The bars measure the height of the hill.']
  ]],
  ['Appeal', [
    ['Room for bikes', 'School council', 'Show why the current rack falls short', 0,
      ['Our bike rack holds only eight bikes.',
       'Yet a dozen pupils ride to school each day.',
       'We need more spaces to keep the path clear.',
       'Please add a second rack this term.'],
      ['Current capacity','Daily demand','Our position','Requested action'],
      ['Bikes and spaces','Spaces',8,'Bikes',12], 'Yet',
      'It contrasts spaces with demand. The longer Bikes bar supports the request.',
      'It contrasts spaces with demand. The longer Spaces bar shows there is spare room.',
      'It describes a result after the work. The chart compares two new racks.'],
    ['A quiet library', 'School council', 'Support the proposal', 1,
      ['We should keep a quiet reading room at lunch.',
       'Last week more pupils chose quiet reading than group games.',
       'A separate room would let those readers concentrate.',
       'Please trial a quiet room next week.'],
      ['Proposal','Survey evidence','Benefit','Specific request'],
      ['Pupils in our survey','Reading',18,'Games',7], 'would let',
      'It predicts a benefit. The chart shows the larger group that could benefit.',
      'It predicts a benefit. The chart shows that more pupils chose games.',
      'It reports a proven effect. The chart measures concentration after the trial.'],
    ['Less packaging', 'Environment club', 'Give a plan for action', 2,
      ['Our class should cut lunch rubbish.',
       'We counted more wrappers than fruit scraps in our bins.',
       'Bring a reusable lunch box on Friday.',
       'Then help us count wrappers again to check the change.'],
      ['Position','Evidence','Action to take','How to check it'],
      ['Items in the first count','Wrappers',20,'Scraps',8], 'Then help us',
      'It invites a follow-up count. The chart gives the first wrapper count to compare with Friday.',
      'It invites a follow-up count. The chart shows fewer wrappers than scraps in the first count.',
      'It celebrates success. The chart already compares the first count with Friday.']
  ]]
];

function shuffle(items,rng) {
  const copy=[...items];
  for (let i=copy.length-1;i>0;i--) {
    const j=Math.floor(rng()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

export function makePostMaps(year,rng=Math.random) {
  if (![3,5].includes(year)) throw new RangeError('Text maps are for Years 3 and 5.');
  const groups=year===3?postcards:features;
  const pools=groups.map(g=>shuffle(g.at(-1),rng));
  function page(group,practice) {
    const [topic,subject,...rest]=pools[group][practice?1:0];
    const [stage,start,lines,labels,chart,quote,answer,foil,other]=year===3
      ? [null,null,rest[0],groups[group][1],null,...rest.slice(1)] : rest;
    const targets=year===3?[0,1,2]:[start,start+1];
    return {year,topic,subject,family:groups[group][0],practice,
      lines,labels,stage,start,chart,quote,answer,
      stamps:shuffle(targets,rng),choices:shuffle([answer,foil,other],rng)};
  }
  return [page(0,true),...shuffle(groups.map((_,i)=>page(i,false)),rng)];
}

// A check concerns one visible move. A valid but incorrect attempt
// never invalidates accepted earlier stamps.
export function checkPostMap(q,step,pick) {
  let target,allowed,clue;
  if (step==='link' && q.year===5) {
    target=q.start;
    allowed=Number.isInteger(pick) && pick>=0 && pick<q.lines.length-1;
    clue='Link '+(target+1)+' and '+(target+2)+': '+q.labels[target].toLowerCase()+' and '+q.labels[target+1].toLowerCase()+'.';
  } else if (Number.isInteger(step) && step>=0 && step<q.stamps.length) {
    target=q.stamps[step];
    allowed=q.stamps.slice(step).includes(pick);
    clue='Look in part '+(target+1)+': “'+q.lines[target]+'”';
  } else if (step==='why') {
    target=q.answer;
    allowed=q.choices.includes(pick);
    clue=target;
  } else {
    return {ready:false,correct:false};
  }
  return {ready:allowed,correct:allowed && pick===target,clue};
}
