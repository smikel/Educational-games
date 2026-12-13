import { labels } from './english-studio-art.mjs';

// Picture clues: the caption does not tell the player the answer.
// [words, question, revealing detail, other two objects, coaching, reasoning]
const clues = [
  [
    ['Bunny went outside.', 'What suggests it had just rained?', 'puddle','kite','book', 'Find water left on the ground.', 'A puddle can tell us about recent rain. The words only say Bunny went out.'],
    ['Bunny looked up.', 'Which clue suggests it was after dark?', 'moon','kite','feather', 'Look for a star and a crescent.', 'The moon with a star suggests night. The words do not give a time.']
  ],
  [
    ['A visitor left a clue.', 'Which find points to a bird?', 'feather','acorn','shell', 'Think about what covers a wing.', 'A feather suggests a bird visited. The writing leaves the visitor a mystery.'],
    ['Bunny brought home a souvenir.', 'Which clue suggests a trip to the beach?', 'shell','acorn','flower', 'Look for something waves might wash ashore.', 'A seashell suggests the coast, even though the place is not named.'],
    ['Something fell from the tree.', 'What hints that this is an oak?', 'acorn','kite','feather', 'Look for a nut with its own little cap.', 'An acorn is the nut of an oak. The picture narrows down the type of tree.']
  ],
  [
    ['Bunny packed a bag.', 'Which object suggests an art lesson?', 'paint','torch','cup', 'What could spread colour across paper?', 'The paintbrush adds a reason for packing the bag.'],
    ['Bunny sat down for a break.', 'What adds a clue that the drink is hot?', 'cup','book','medal', 'Look for steam curling upwards.', 'Steam above the cup suggests heat. The caption never mentions the drink.'],
    ['Bunny had something to send.', 'Which clue suggests a letter?', 'envelope','book','kite', 'What holds a folded page in the post?', 'The envelope hints at a letter. The writing only says “something”.']
  ],
  [
    ['Bunny came back smiling.', 'What suggests Bunny won a prize?', 'medal','paint','cat', 'Find something a winner could wear.', 'A medal hints at a win. The words describe the smile, not the reason.'],
    ['Bunny was ready to explore.', 'Which object suggests a very dark place?', 'torch','cup','magnifier', 'Look for something that gives off light.', 'A torch would help Bunny see in the dark. The words do not say where.'],
    ['Bunny wanted a better look.', 'What suggests the mystery object was tiny?', 'magnifier','torch','feather', 'Find a tool that makes things appear larger.', 'A magnifying glass helps with tiny things. A torch adds light, not size.']
  ]
];

// One selected subject moves to the centre of the viewfinder. Close-up
// removes the neighbours. Wide keeps all three details of the setting.
const frames = [
  [
    ['bunny','acorn','cat','a portrait of Bunny'],
    ['frog','flower','bunny','a portrait of the frog']
  ],
  [
    ['cat','book','cup','the cat in its reading nook'],
    ['frog','puddle','flower','the frog in its garden'],
    ['bunny','kite','sun','Bunny on a day out']
  ],
  [
    ['shell','feather','acorn','the ridges on the seashell'],
    ['flower','cat','bunny','the centre of the flower'],
    ['medal','kite','cup','the star on the medal']
  ],
  [
    ['paint','book','flower','the paintbrush in the art display'],
    ['book','cat','torch','the book at story time'],
    ['kite','sun','bunny','the kite on picnic day']
  ]
];

// [panel descriptions, forward editorial brief, reverse brief, forward meaning,
// reverse meaning, clue]. Reversing a sequence can also create a time trick.
const stories = {
  weather: [['Sun', 'Cloud covering sun', 'Rain'], 'Show a shower arriving.', 'Show the sky clearing.',
    'Rain sets in.', 'Sunshine returns.', 'Use the cloud as a bridge between sunshine and rain.'],
  sky: [['Sun just at the hills', 'Sun partly above the hills', 'Sun high in the sky'], 'Show the sun rising.', 'Show the sun setting.',
    'The day begins.', 'The sun sinks towards the hills.', 'Compare the height of the sun above the hills.'],
  balloon: [['Small balloon', 'Medium balloon', 'Large balloon'], 'Show a balloon filling with air.', 'Show air leaking out.',
    'The balloon swells.', 'The balloon shrinks.', 'Which size should the balloon be at the end?'],
  harbour: [['Tiny boat on the horizon', 'Boat halfway towards us', 'Boat filling the frame'], 'Show a boat coming closer.', 'Show a boat sailing away.',
    'The boat seems to approach.', 'The boat seems to move away.', 'The same boat looks larger when it is close.'],
  egg: [['Whole egg', 'Egg with a crack', 'Chick in a shell'], 'Show a chick hatching.', 'Make a magic rewind: end with a whole egg.',
    'A chick hatches.', 'Time seems to run backwards into the egg.', 'The cracked shell connects the whole egg and the chick.'],
  flower: [['Small shoot', 'Pink bud', 'Open flower'], 'Show a plant growing.', 'Make a magic rewind: end with a tiny shoot.',
    'A flower opens as the plant grows.', 'The flower returns to a shoot.', 'Where does the bud fit between the shoot and the flower?']
};

// The label/button is the evidence pin; the chosen caption states what the
// graphic contributes beyond the accompanying text. Maps use north-up cells.
// [source, words, question, labels, pin, precise caption, other captions, clue, explanation, values?]
const evidence = [
  [
    ['map','Our park has a new picnic spot.', 'Pin the picnic spot, then tell a reader where it is.',
      ['Trees','Picnic','Lake','Gate','Café','Swings'], 'Picnic', 'Directly north of the café.', 'Directly south of the café.', 'Directly east of the lake.',
      'North is up. Look in the café’s column.', 'The caption does not locate the picnic spot. The north arrow and positions do.'],
    ['map','You can borrow books in the village.', 'Pin the library, then tell visitors where to find it.',
      ['Pool','Hall','Park','School','Library','Bus'], 'Library', 'Directly south of the hall.', 'Directly west of the school.', 'Directly north of the hall.',
      'North is up. What is just above the library?', 'The north arrow puts the library south of the hall. The words only mention books.']
  ],
  [
    ['map','A class wants a quiet spot beside the river.', 'Pin the place directly west of the river. Which caption fits?',
      ['Oval','Garden','River','Jetty','Gate','Café'], 'Garden', 'Walk north from the gate.', 'Walk west from the gate.', 'Walk south from the gate.',
      'West is left. Find the river’s left neighbour, then look back to the gate.', 'The garden is left of the river and immediately above the gate. The map gives both directions.'],
    ['map','Two new stops are on our village tour.', 'Pin the stop directly east of the museum. Add directions from the pool.',
      ['Museum','Bakery','Post','Wharf','Pool','Shop'], 'Bakery', 'Go north from the pool.', 'Go west from the pool.', 'Go south from the pool.',
      'East is right. Which way is that stop from the pool?', 'The bakery is east of the museum but north of the pool. The reference point changes the direction.'],
    ['map','The walking track passes a lookout.', 'Pin the place directly south of the lookout. Add directions from the hut.',
      ['Creek','Lookout','Falls','Hut','Bridge','Hill'], 'Bridge', 'Follow the row east from the hut.', 'Follow the row west from the hut.', 'Go north from the hut.',
      'Look directly below the lookout. Where is that spot compared with the hut?', 'The bridge is below the lookout and right of the hut. The picture locates it without a written list of directions.']
  ],
  [
    ['flow','Our garden runs on rainwater.', 'Pin the step just before watering. What does the diagram add?',
      ['Rain','Roof','Tank','Garden'], 'Tank', 'Water goes from the roof into storage.', 'The garden sends water up to the roof.', 'Water goes from the tank to the roof.',
      'Read the arrows towards the garden. What holds the water first?', 'The arrows show the roof feeds a tank before water reaches the garden. The text gives only the source.'],
    ['flow','Our school paper has a production team.', 'Pin the step just after a draft. What does the diagram add?',
      ['Draft','Edit','Print','Deliver'], 'Edit', 'The team revises before printing.', 'The team prints before revising.', 'Delivery happens before editing.',
      'Trace the arrow leaving Draft. Which stage follows your choice?', 'The arrows show when revision happens. Naming the team alone does not explain its workflow.'],
    ['flow','We reuse fruit scraps at school.', 'Pin the stage between scraps and soil. What does the diagram add?',
      ['Scraps','Compost','Soil','Plants'], 'Compost', 'The scraps become compost before reaching the soil.', 'Plants are the first stage shown.', 'The soil feeds into the scraps.',
      'Read from left to right, following the arrows.', 'The arrows explain how the scraps return to the garden. The caption only says they are reused.']
  ],
  [
    ['bars','Lots of pupils visited the library.', 'Pin the busiest day. Which detail is supported?',
      ['Mon','Tue','Wed'], 'Tue', 'Visits rose, then fell.', 'Visits increased each day.', 'Visits fell each day.',
      'Each bar uses the same scale. Compare both days either side of Tuesday.', 'The tallest bar marks the peak. The bars on either side show the rise and fall.', [3,7,4]],
    ['bars','The new reading club attracted pupils.', 'Pin the week with the fewest pupils. Which detail is supported?',
      ['Week 1','Week 2','Week 3'], 'Week 1', 'Attendance grew each week.', 'Attendance stayed level.', 'Week 2 was the peak.',
      'Look for the shortest bar. Read the remaining bars in order.', 'The shortest bar comes first and each bar grows. The text does not show this trend.', [2,4,7]],
    ['bars','The class counted birds at lunchtime.', 'Pin the day with the fewest birds. Which detail is supported?',
      ['Mon','Tue','Wed'], 'Wed', 'The count fell each day.', 'The count was steady.', 'The count rose each day.',
      'Compare bar heights from left to right.', 'The lowest bar comes last. Reading all three shows the downward trend missing from the words.', [8,6,3]]
  ]
];

function mix(rows, rng) {
  const items = [...rows];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [items[j], items[i]] = [items[i], items[j]];
  }
  return items;
}
const pick = (items, rng) => items[Math.floor(rng() * items.length)];
const lensReason = {
  close:'A close-up removes the neighbours. The subject fills the frame, so small details stand out.',
  wide:'A wide shot keeps both neighbours in view. The centre still draws our eye, but we can see the setting.'
};

export function makeStudioRound(year, rng = Math.random) {
  let tasks;
  if (year === 3) {
    tasks = clues.map(pool => {
      const [text, question, target, b, c, hint, explain] = pick(pool, rng);
      return { type:'clue', text, question, target, options:mix([target,b,c],rng), hint, explain };
    });
  } else if (year === 4) {
    tasks = frames.map((pool, i) => {
      const [target, b, c, subject] = pick(pool, rng);
      const detail = i % 2 === 0;
      const answer = detail ? 'close' : 'wide';
      return { type:'frame', text:'Photo brief: ' + subject + '.', question: detail
        ? 'Centre the subject and fill the frame with it alone.' : 'Centre the subject and keep the setting visible.',
        target, options:mix([target,b,c],rng), answer,
        hint:'Choose ' + labels[target].toLowerCase() + '. ' + lensReason[answer], explain:lensReason[answer] };
    });
  } else if (year === 5) {
    const topics = [pick(['weather','sky'],rng), ...mix(['egg','flower','harbour','balloon'],rng).slice(0,3)];
    tasks = topics.map(theme => {
      const [alts, forward, backward, before, after, hint] = stories[theme];
      const reverse = rng() < .5;
      const target = alts.map((_,i) => theme + ':' + i);
      if (reverse) target.reverse();
      const options = mix(target,rng);
      if (options.every((id,i) => id === target[i])) options.push(options.shift());
      return { type:'strip', text:reverse ? backward : forward, question:'Tap all three panels in story order.',
        target, options, alts, answer:reverse ? before : after, captions:mix([before,after],rng),
        hint, explain:'Your strip: ' + (reverse ? after : before) + ' In reverse: ' + (reverse ? before : after) };
    });
  } else if (year === 6) {
    tasks = evidence.map(pool => {
      const [type,text,question,options,target,answer,b,c,hint,explain,values] = pick(pool,rng);
      return { type,text,question,options,target,answer,captions:mix([answer,b,c],rng),hint,explain,values };
    });
  } else {
    throw new RangeError('Picture Studio: choose Year 3 to 6.');
  }
  return tasks.map((task, i) => ({...task, practice:i === 0}));
}

export function checkStudio(q, chosen, caption) {
  if (!Array.isArray(chosen)) return { correct:false, advice:q.hint };
  const strip = q.type === 'strip';
  const full = chosen.length === (strip ? 3 : 1) && (!q.answer || caption != null);
  const right = strip ? q.target.every((item, i) => item === chosen[i]) : chosen[0] === q.target;
  if (!full || !right) return { correct:false, advice:q.hint };
  if (q.answer !== caption) {
    const advice = strip ? 'Your panels are in order. Now read them from right to left. What changes?'
      : q.type === 'frame' ? 'The subject is right. ' + lensReason[q.answer] : 'Your pin is right. ' + q.hint;
    return { correct:false, advice };
  }
  return { correct:true, advice:q.explain };
}
