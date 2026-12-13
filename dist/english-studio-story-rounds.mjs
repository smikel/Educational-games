// Pip's picture book. The brief and the page fix the clues to depict;
// they do not prescribe how a child must feel about a story. Each row:
// title, text, [setting, pose], caption with two observable clues, two foils.
// Year 4 adds a direction and two possible lines for Pip.
const scenes={
  wood:{
    3:['Sunny wood','Moon and stars'],
    4:['A firefly in view','Eyes in the dark']
  },
  shore:{
    3:['Gentle ripples','Crashing waves'],
    4:['Boat at the jetty','Boat far out']
  },
  orchard:{
    3:['Sunny sky','Driving rain'],
    4:['Kite flying free','Kite in a tree']
  }
};
const poses=['Tall and smiling','Crouched and worried'];

const mood={
  wood:[
    ['A welcome sound','Sun lit the forest path. At the sound of a friendly whistle, Pip stood tall and grinned.',[0,0],
      'Sunlight and the grin after the whistle make the path feel welcoming.',
      'The whistle makes Pip shrink back in the sunlight.',
      'Stars light the path as Pip grins at the whistle.'],
    ['A twig snaps','Stars dotted the sky above the trees. Crack! Pip ducked low, ears down.',[1,1],
      'Stars show it is night. Pip crouching at the crack makes the scene feel uneasy.',
      'Sunshine and Pip’s lowered ears make this a daytime surprise.',
      'A proud grin shows Pip enjoying the noise under the stars.'],
    ['Wish time','A star shot past the moon. Pip lifted both ears high and smiled at a secret wish.',[1,0],
      'A smile under the stars turns the dark wood into a place of wonder.',
      'The stars frighten Pip into a low crouch.',
      'Pip smiles as a wish comes true in bright sunshine.']
  ],
  shore:[
    ['A lost key','Tiny ripples tickled the sand. Pip’s key was gone! Pip crouched low, brow creased.',[0,1],
      'The quiet ripples contrast with Pip’s worried face after losing the key.',
      'Crashing waves match Pip’s worry about the key.',
      'The smile shows Pip has already found the key beside the ripples.'],
    ['The big splash','Huge waves crashed ashore. Pip crouched on the sand, ears drooping as the water roared.',[1,1],
      'The high waves and lowered ears support the alarm in “roared”.',
      'Small ripples and drooping ears show the sea is quiet.',
      'A broad grin shows Pip delights in the crashing waves.'],
    ['Shell song','Little ripples lapped the shore. Pip heard a shell hum and stood up with a smile.',[0,0],
      'Soft ripples and Pip’s smile fit the peaceful hum.',
      'Great breakers and a smile suggest noisy excitement.',
      'The hum makes Pip crouch in fear beside the little ripples.']
  ],
  orchard:[
    ['Rain dance','Rain streaked across the orchard. A puddle went splosh! Pip stood tall and beamed.',[1,0],
      'The grin at the splash makes the rainy garden playful.',
      'Pip crouches in alarm when the rain splashes.',
      'Sunshine and the smile show that the rain has stopped.'],
    ['A sudden shower','Rain swept through the apple trees. Pip’s picnic was soaking! Pip sank low, ears drooping.',[1,1],
      'Rain over the trees and Pip’s low ears suggest disappointment at the wet picnic.',
      'A smile shows the wet picnic delights Pip.',
      'Bright sunshine lights the orchard as Pip crouches.'],
    ['The apple thump','The sun shone on the apple trees. Thump! Pip crouched down with a worried frown.',[0,1],
      'The sunny place seems safe, but the frown after the thump adds a surprise.',
      'The wet orchard helps explain why Pip crouches.',
      'Pip’s sunny smile shows the thump was expected.']
  ]
};

const tension={
  wood:[
    ['Rustling leaves','Pip had to lead the way. Something rustled behind a fern.',[1,1],
      'Hidden eyes keep the creature a mystery. “Don’t move” makes us wait with Pip.',
      'The firefly is in full view, so we know what made the noise.',
      '“Come along” and a grin show Pip has no doubts about the eyes.',
      'Keep the creature a mystery and make the guide hesitate.',
      ['“Come along!” Pip grinned.','“Don’t move,” whispered Pip.']],
    ['Who is there?','Pip froze when two lights flashed beside the forest path.',[0,0],
      'We can see the firefly. “Old friend” turns Pip’s fright into a welcome.',
      'The creature remains hidden, so we still have to guess what it is.',
      '“Stay back” keeps Pip afraid even after the firefly appears.',
      'Reveal a harmless visitor and show Pip relaxing.',
      ['“Hello, old friend!” Pip smiled.','“Stay back,” Pip warned.']],
    ['The brave guide','Pip used to hide whenever something moved in the dark wood.',[1,0],
      'We still see only eyes. “I’ll go first” shows Pip acting bravely despite the mystery.',
      'Pip sees a whole firefly, so there is nothing left to wonder about.',
      '“I’ll hide” shows that Pip still reacts in the same way as before.',
      'Keep the creature hidden, but show that Pip has grown braver.',
      ['“I’ll go first,” Pip smiled.','“I’ll hide,” muttered Pip.']]
  ],
  shore:[
    ['The missing boat','Pip promised to be home by supper. The last ferry sounded its horn.',[1,1],
      'The empty jetty and “too late” leave us wondering how Pip will get home.',
      'A boat beside the jetty shows that Pip can board at once.',
      'Pip’s grin and “plenty of time” take away the worry.',
      'Leave the crossing in doubt. Show Pip fears the ferry has gone.',
      ['“We’ve plenty of time!” Pip grinned.','“Am I too late?” Pip frowned.']],
    ['The return trip','Pip had waited for ages to leave the island. At last a sail appeared.',[0,0],
      'The nearby boat and the words “all aboard” end the long wait.',
      'The boat is still far out, so the crossing remains uncertain.',
      'Pip’s low ears and “too rough” raise a fresh worry at the jetty.',
      'End the wait. Put the boat within reach and give Pip a relieved line.',
      ['“All aboard at last!” Pip beamed.','“Is it too rough?” Pip whispered.']],
    ['A first voyage','Pip raced down to catch the ferry. This would be Pip’s first sea trip.',[0,1],
      'The boat is ready, but “dare I” reveals a new problem: Pip is unsure about boarding.',
      'The distant sail means missing the boat is still the problem.',
      '“Here we go” and raised ears settle every doubt about setting off.',
      'Solve the race to catch the boat, then raise a new fear of boarding.',
      ['“Here we go!” Pip smiled.','“Dare I step on?” Pip whispered.']]
  ],
  orchard:[
    ['The kite show','Pip’s first kite show had begun. A gust swept through the apple trees.',[1,1],
      'The branch holds the kite. “What now” leaves the audience waiting for a solution.',
      'The kite soars clear of the tree, so the problem has already passed.',
      '“Easy” and the smile show Pip is confident about freeing the kite.',
      'Trap the kite and make Pip unsure how to save the show.',
      ['“Easy! I know a trick,” Pip grinned.','“What now?” Pip frowned.']],
    ['Free at last','The kite snagged in the orchard. Pip gently loosened the string.',[0,0],
      'The kite is above the branches. “That did it” shows the plan worked.',
      'The kite is still caught, so Pip’s plan has not worked.',
      '“Another gust” leaves Pip worried despite the kite flying free.',
      'Show the rescue worked and give Pip a triumphant response.',
      ['“That did it!” Pip beamed.','“Not another gust,” Pip groaned.']],
    ['A second chance','The kite had escaped the tree once. Now a fresh gust swept it sideways.',[1,0],
      'The snag returns, but Pip’s smile and “new plan” leave room for hope.',
      'A kite clear of the branches shows the gust caused no trouble.',
      '“I give up” and lowered ears show that Pip has lost all hope.',
      'Bring back the same problem but make Pip determined to try again.',
      ['“I’ve a new plan!” Pip smiled.','“I give up,” Pip sighed.']]
  ]
};

function shuffle(items,rng) {
  const copy=[...items];
  for (let i=copy.length-1;i>0;i--) {
    const j=Math.floor(rng()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

export function makePictureStories(year,rng=Math.random) {
  if (![3,4].includes(year)) throw new RangeError('Picture stories are for Years 3 and 4.');
  const source=year===3?mood:tension;
  const pools=Object.fromEntries(Object.entries(source).map(([place,items])=>[place,shuffle(items,rng)]));
  function page(place,practice=false) {
    const [title,text,target,answer,other,foil,brief,voices]=pools[place][practice?1:0];
    return {year,place,practice,title,text,target,answer,brief,voices,
      setting:scenes[place][year],poses,
      order:[shuffle([0,1],rng),shuffle([0,1],rng)],
      choices:shuffle([answer,other,foil],rng)};
  }
  return [page('wood',true),...shuffle(Object.keys(source).map(place=>page(place)),rng)];
}

export function checkPicture(q,layers) {
  if (!Array.isArray(layers) || layers.length!==2 || !q.target.every((_,i)=>[0,1].includes(layers[i]))) {
    return {ready:false,correct:false};
  }
  const miss=q.target.findIndex((target,i)=>layers[i]!==target);
  if (miss===-1) return {ready:true,correct:true};
  const clue=miss===0 ? q.setting[q.target[0]] : q.voices?.[q.target[1]] ?? q.poses[q.target[1]];
  return {ready:true,correct:false,miss,clue};
}

export function checkPictureEvidence(q,layers,pick) {
  if (!checkPicture(q,layers).correct || !q.choices.includes(pick)) return {ready:false,correct:false};
  return {ready:true,correct:pick===q.answer};
}
