import { newSenses, newNeighbours, newHistories, newVerse } from './english-bank-garden.mjs';

// Original mini-contexts, not quotations. Each row has two separate jobs
// for the word gardener; two other seeds are plausible in different contexts.
// Year 3: [shared word, clue A, clue B, meaning A, meaning B, foils, hint].
const senses = [
  [
    ['bark', 'The gum tree shed its bark.', 'The dog’s bark woke me.', 'Outer tree layer', 'A sharp animal sound',
      ['A young branch','A muddy paw'], 'The tree sheds a covering. The dog makes a noise.'],
    ['bat', 'A bat hung upside down.', 'My cricket bat hit the ball.', 'A flying mammal', 'A tool for hitting',
      ['A sports ground','A bird’s nest'], 'Look for an animal in one scene and sports gear in the other.'],
    ['bank', 'We sat on the river bank.', 'Our savings are in the bank.', 'Land beside water', 'A place for money',
      ['A bridge','A shopping list'], 'A river has an edge. Savings need a place to be kept.'],
    ...newSenses[0]
  ],[
    ['volume', 'Turn down the volume on the radio.', 'Find the volume of water in the jug.', 'How loud it is', 'Space the water takes up',
      ['How high the note is','How hot the water is'], 'Think about loudness in music and how much space something takes up in maths.'],
    ['scale', 'One scale fell off the fish.', 'On this map, the scale says 1 cm means 1 km.', 'A small skin plate', 'A distance guide',
      ['A fish’s fin','An arrow for north'], 'A fish has many little plates. The map compares two distances.'],
    ['pitch', 'The flute played a note at a high pitch.', 'Two batters stood on the cricket pitch.', 'How high a note sounds', 'A strip of ground',
      ['How loud a note is','A wooden bat'], 'A note can be high but quiet. In a cricket match, find the space between the wickets.'],
    ...newSenses[1]
  ],[
    ['table', 'We ate lunch at the table.', 'The table shows rainfall in rows and columns.', 'A piece of furniture', 'An organised set of data',
      ['A type of lunch','A single raindrop'], 'One table has legs. The other helps you compare numbers.'],
    ['root', 'One root holds the plant in the soil.', 'In playful, the root word is play.', 'Part of a plant', 'The core of a word',
      ['A flower bud','An added ending'], 'Look under the plant, then look for the word left when you remove -ful.'],
    ['current', 'The river current carried a leaf away.', 'Electric current flows through a wire.', 'Moving water', 'Moving electric charge',
      ['The river bed','A light switch'], 'Something moves in each case. What moves in a river? What flows in a circuit?'],
    ...newSenses[2]
  ]
];

// Year 4: one of the distractors may be a synonym or an opposite for
// another sense of the highlighted word, not the sense used here.
const neighbours = [
  [
    ['bright','The torch cast a bright beam across the tent.','shining','dim','clever','foolish','Look at the light in the tent, not a person’s ideas.'],
    ['light','The parcel was light. I lifted it with one finger.','lightweight','heavy','pale','dark','This is about weight, not colour.'],
    ['hard','The hard mattress did not sink when I lay down.','firm','soft','difficult','easy','Imagine pressing the mattress. This is not about a tricky task.'],
    ...newNeighbours[0]
  ],[
    ['sharp','The chef’s sharp knife sliced the tomato easily.','keen-edged','blunt','clever','foolish','Think of a cutting edge rather than a quick mind.'],
    ['fine','The weather report promised a fine day with no rain.','clear','wet','thin','thick','Read it as a forecast, not a description of thread.'],
    ['cool','The cool breeze made us reach for jumpers.','chilly','warm','calm','upset','Jumpers are a clue about temperature, not feelings.'],
    ...newNeighbours[1]
  ],[
    ['quick','We had time for only a quick chat before the train left.','brief','lengthy','alert','sleepy','How long could the chat last?'],
    ['rough','The rough path made the wheels bounce.','uneven','smooth','approximate','exact','Picture a path with bumps, not a rough estimate.'],
    ['quiet','The notice asked us to use quiet voices in the library.','soft','loud','empty','crowded','Focus on the sound of the voices, not the number of visitors.'],
    ...newNeighbours[2]
  ]
];

// Year 5: usage in one setting and the history of a DIFFERENT word.
// [term, example, origin clue, history]. Sources: ai-agent/english-coverage.md.
const histories = [
  [
    ['smog','Pollution left a thick haze hanging over the city.','Which word blends smoke and fog?','Smog blends smoke and fog.'],
    ['brunch','The menu offered one late-morning meal instead of two meals.','Which word blends breakfast and lunch?','Brunch blends breakfast and lunch.'],
    ['motel','Drivers stayed overnight in rooms beside their parking spaces.','Which word blends motor and hotel?','Motel blends motor and hotel.'],
    ['infotainment','The show mixed news reports with jokes and games to amuse viewers.','Which word blends information and entertainment?','Infotainment blends information and entertainment.'],
    ...newHistories[0]
  ],[
    ['tsunami','A sudden shift of the sea floor sent a series of waves towards the coast.','Which word comes from Japanese for harbour and wave?','Tsunami combines Japanese parts for harbour and wave.'],
    ['origami','Our class folded a paper crane from one square sheet.','Which word comes from Japanese parts for folding and paper?','Origami takes its name from folding and paper in Japanese.'],
    ['emoji','I added a tiny smiling face from the symbol keyboard to my message.','Which word comes from Japanese for picture and character?','Emoji comes from Japanese words for picture and character, not emotion.'],
    ...newHistories[1]
  ],[
    ['Celsius','The weather app used the temperature scale on which pure water freezes at 0° under normal conditions.','Which scale is named after the Swedish astronomer Anders C?','The Celsius scale is named after Swedish astronomer Anders Celsius.'],
    ['braille','A reader felt patterns of raised dots under their fingers.','Which word honours Louis B., a French inventor who read by touch?','French inventor Louis Braille developed this reading and writing system.'],
    ['saxophone','A jazz player blew through a reed on a curved brass instrument with a bell.','Which instrument is named after the Belgian instrument maker Adolphe S?','Belgian inventor Adolphe Sax gave his name to the saxophone.'],
    ...newHistories[2]
  ]
];

// Year 6: original couplets. Distinguish the first line’s image from
// the second line’s sound, and match each technique to its effect.
// [title, line 1, line 2, image, sound, wrong image, wrong sound, teaching cue].
const verse = [
  [
    ['Puddle','The puddle shone like a coin.','Drip, drip, drip from the roof.',
      'Simile: a round glint','Drips echo falling drops','Simile: a jagged edge','Drips copy a crowd cheering',
      '“Like” compares the gleam to a coin. The same sound returns for each drop.'],
    ['Moonrise','The moon rose like a silver balloon.','Swish, swish went the reeds below.',
      'Simile: light and round','Swishes echo moving reeds','Simile: heavy and square','Swishes copy a drumbeat',
      'A balloon can rise and look round. Read the soft swishes as the reeds brush together.'],
    ['After dark','Stars glittered like grains of salt.','Hush, hush went the grass in the dark.',
      'Simile: tiny bright specks','Soft hush sounds suggest quiet','Simile: a single dark stripe','Hush sounds copy a crash',
      'Picture many little white grains. Listen for the soft repeated sound of hush.'],
    ...newVerse[0]
  ],[
    ['Hail','The roof became a drum.','Rat-a-tat-tat went the hail.',
      'Metaphor: a roof being struck','Short beats copy hailstones','Simile: a roof like glass','Long vowels suggest stillness',
      'The roof is called a drum, without “like” or “as”. The short beats imitate separate strikes.'],
    ['Sleepy harbour','The sea was a sheet of glass.','Lap, lap, lap at the harbour wall.',
      'Metaphor: a smooth surface','Soft laps echo small waves','Simile: sharp broken waves','A single bang marks a crash',
      'The sea is called glass, not compared using “like”. Repeated laps suggest gentle waves.'],
    ['Night train','The train was a silver snake.','Clackety-clack went the wheels on the track.',
      'Metaphor: a long winding shape','Clacks copy the wheel rhythm','Simile: a train with wings','A soft sigh suggests stillness',
      'The train is named as a snake, suggesting its shape. Read the clacking rhythm aloud.'],
    ...newVerse[1]
  ],[
    ['Windy day','The wind begged me to play.','Whoosh, whoosh through the trees.',
      'Personification: wind asks','Whooshes echo rushing air','Idiom: someone gives up','Hard taps copy a knock',
      'Begging is a human action here. The repeated sound imitates the wind in the trees.'],
    ['Heavy bag','My bag weighs a million tonnes.','Thud, thud, thud down the steps.',
      'Hyperbole: the bag feels heavy','Thuds mark heavy footsteps','Literal: an exact weight','A high whistle suggests speed',
      'A million tonnes is deliberate exaggeration. Each deep thud adds to the sense of weight.'],
    ['Surprise party','I let the cat out of the bag.','Gasp! Gasp! The whole class knew.',
      'Idiom: I gave away a secret','Gasps show sudden surprise','Literal: a pet ran away','Purring shows a sleepy pet',
      'The class found out. There is no real cat. The gasps let you hear the group’s reaction.'],
    ...newVerse[2]
  ]
];

function shuffle(items,rng) {
  const list = [...items];
  for (let i=list.length-1; i>0; i--) {
    const j = Math.floor(rng()*(i+1));
    [list[i],list[j]] = [list[j],list[i]];
  }
  return list;
}

function growTask(year,group,row,rng,otherWord) {
  let title, excerpt = [], plots, seeds, hint, explain;
  if (year===3) {
    const [word,a,b,x,y,foils,why] = row;
    title = word;
    plots = shuffle([[a,x],[b,y]],rng);
    seeds = [x,y,...foils];
    hint = why;
    explain = 'One word, two jobs: '+word+' can mean “'+x.toLowerCase()+'” or “'+y.toLowerCase()+'”.';
  } else if (year===4) {
    const [word,line,same,opposite,foil1,foil2,why] = row;
    title = word;
    excerpt = [line];
    plots = shuffle([['Near synonym',same],['Opposite',opposite]],rng);
    seeds = [same,opposite,foil1,foil2];
    hint = why;
    explain = 'Try the swap: '+line.replace(word,same)+' In this context “'+opposite+'” would reverse the meaning.';
  } else if (year===5) {
    const [word,use,,history] = row;
    const pool = histories[group];
    const origin = otherWord || shuffle(pool.filter(r=>r!==row),rng)[0];
    title = ['Blended words','Borrowed words','Names that stuck'][group];
    const distractors = shuffle(pool.filter(r=>r!==row && r!==origin),rng).slice(0,2);
    plots = [[use,word],[origin[2],origin[0]]];
    seeds = [word,origin[0],...distractors.map(r=>r[0])];
    hint = 'The two words are different. '+origin[3];
    explain = history+' '+origin[3];
  } else {
    const [name,a,b,image,sound,otherImage,otherSound,why] = row;
    title = name;
    excerpt = [a,b];
    plots = [['Line 1 · Meaning',image],['Line 2 · Sound',sound]];
    seeds = [image,sound,otherImage,otherSound];
    hint = why;
    explain = why;
  }
  // Stable source identity (independent of the shuffled pots and seeds).
  const id = year+'-'+group+'-'+row[0].toLowerCase().replace(/[^a-z0-9]+/g,'-') +
    (year===5 ? '-'+plots[1][1].toLowerCase() : '');
  return {id,year,group,title,excerpt,plots,seeds:shuffle(seeds,rng),hint,explain};
}

// Each independent check uses a new text, covering all three topic groups.
export function makeWordGardenRound(year,rng = Math.random) {
  const bank = {3:senses,4:neighbours,5:histories,6:verse}[year];
  if (!Number.isInteger(year) || !bank) throw new RangeError('Word Garden: choose Year 3 to 6.');
  const groups = bank.map(group=>shuffle(group,rng));
  // Use four different target terms across the two Year 5 blend beds.
  const example = growTask(year,0,groups[0][1],rng,year===5 ? groups[0][3] : null);
  const checks = groups.map((rows,i)=>growTask(year,i,rows[0],rng,year===5 && i===0 ? rows[2] : null));
  return [example,...shuffle(checks,rng)].map((task,i)=>({...task,practice:i===0}));
}

// Moving a planted seed swaps it with the other slot, including an empty
// slot. This keeps work reversible and prevents spending one seed twice.
export function plantWord(task,bed,plot,seed) {
  if (![0,1].includes(plot) || !task.seeds.includes(seed)) return bed;
  if (bed[plot]===seed) return bed;
  const next = [...bed];
  const from = bed.indexOf(seed);
  if (from!==-1) next[from] = bed[plot];
  next[plot] = seed;
  return next;
}

export function checkWordGarden(task,bed) {
  if (!Array.isArray(bed) || bed.length!==2 || new Set(bed).size!==2 ||
      !bed.every(seed=>task.seeds.includes(seed))) {
    return {complete:false,correct:false,note:'Put a different seed in each pot.'};
  }
  const miss = task.plots.findIndex((pair,i)=>pair[1]!==bed[i]);
  return miss<0 ? {complete:true,correct:true,note:task.explain} :
    {complete:true,correct:false,miss,note:'Try pot '+(miss+1)+' again. '+task.hint};
}
