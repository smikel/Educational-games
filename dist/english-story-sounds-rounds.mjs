// All text and pen names in this bank are invented for these activities.
// A beat is a visual position, not a syllable count or a timed target.
const rhythms = [
  {
    pattern:'1111',prompt:'Put a sound on every beat.',
    effect:'Four sounds in a row keep the action moving.',
    lines:[
      ['Roof music','Rain taps the tin above my bed.','drip','roar','crash','Choose a word for one little drop of water.'],
      ['Workshop','The hammer hits the nail again and again.','bang','purr','tweet','The hammer hits hard, not softly.'],
      ['Night train','Wheels cross the joins in the track.','clack','mew','slurp','Find the sharp sound of a wheel on a rail.']
    ]
  },
  {
    pattern:'1010',prompt:'Start with a sound. Leave every second beat quiet.',
    effect:'The gaps spread the sounds out evenly.',
    lines:[
      ['Waiting','The old clock marks the seconds.','tick','splash','snap','Look for the small sound a clock makes.'],
      ['After rain','The last drops land in a puddle.','plop','beep','growl','A single drop lands in water.'],
      ['Slow parade','A huge drum leads the parade.','boom','squeak','chirp','The drum makes a deep, loud sound.']
    ]
  },
  {
    pattern:'1101',prompt:'Make two sounds, leave beat 3 quiet, then make one more.',
    effect:'A pause after the pair makes us wait for the last sound.',
    lines:[
      ['Toy car','I press the little horn twice, wait, then press again.','beep','sizzle','drip','Find the short sound of a little horn.'],
      ['Tree house','A visitor knocks on our wooden door.','tap','hiss','buzz','A knuckle lightly hits the door.'],
      ['Farm gate','A little dog calls from the yard.','woof','clink','whoosh','Choose the word that copies a dog’s bark.']
    ]
  }
];

// Line frames, a pivot that works twice, a substitute for each line,
// then the two senses. Either substitute can be tried in the second phase.
const doubles = [
  [
    ['Night match','I swung the _ and hit the ball.','The _ spread its wings and flew over the wall.','bat','racket','owl','a piece of sports gear','a flying mammal'],
    ['Cool crowd','A _ blew cool air on the band.','A _ cheered from the grandstand.','fan','breeze','spectator','a machine that moves air','a supporter'],
    ['Underwater','A _ kept the jar shut tight.','A _ dived for fish that night.','seal','clip','penguin','a closure','a sea animal']
  ],
  [
    ['Seaside','A _ rolled in and soaked my feet.','I gave my friend a _ from across the street.','wave','breaker','smile','a moving ridge of water','a gesture of greeting'],
    ['Late for tea','A traffic _ blocked our road.','I spread _ on my toast.','jam','queue','honey','a traffic blockage','a fruit spread'],
    ['Savings','I put my savings in the _.','A duck slid down the river _.','bank','safe','slope','a place for money','the edge of a river']
  ],
  [
    ['Race day','I wore my _ to time the race.','I stayed to _ the winners skate.','watch','stopwatch','see','a timepiece','to look at something'],
    ['Night walk','A _ showed us the way at night.','My pack of books felt very _.','light','torch','heavy','something that shines','not heavy'],
    ['Bounce','A _ sent the toy into the sky.','In _ the flowers opened wide.','spring','coil','summer','a bouncy coil','a season']
  ]
];

// The three candidate lines show a simile, a direct metaphor and a human
// action respectively. A second edit builds an alliterative line for the
// requested effect. Alternatives are possible writing, not "bad poetry".
const devices = [
  ['simile','Compare two things with “like” or “as”.'],
  ['metaphor','Call one thing another, without “like” or “as”.'],
  ['personification','Give something non-human a human action.']
];
const edits = [
  [
    ['Silver tide','Poem','Use a simile to show a thin, white wave.','compares the thin, curling wave to a ribbon.',
      ['The wave curled like a ribbon.','The wave was a ribbon.','The wave whispered a secret.'],
      's','a soft slide',['Silver foam slid over sand.','The tide rolled in again.','White water ran up the beach.']],
    ['Toy parade','Chorus','Use a simile to make the drum sound huge.','compares the booming drum to thunder.',
      ['The drum boomed like thunder.','The drum was thunder.','The drum demanded another turn.'],
      'b','a bouncing beat',['Bouncing boots beat time.','The children stepped in time.','Red shoes crossed the floor.']],
    ['Paper plane','Story','Use a simile to show the plane gliding.','compares the gliding plane to a gull.',
      ['My plane floated like a gull.','My plane was a gull.','My plane waved goodbye.'],
      'f','a flutter in flight',['Folded fins flickered above me.','The paper wings moved.','A corner turned in the wind.']]
  ],
  [
    ['Gold path','Story','Use a metaphor to make sunlight a path.','turns sunlight into a road we could follow.',
      ['Sunlight lay like a golden road.','Sunlight was a golden road.','Sunlight invited me outside.'],
      'g','a glittering trail',['Gold grains glowed ahead.','A yellow trail crossed the hill.','I followed the bright trail.']],
    ['Midnight hill','Poem','Use a metaphor that turns stars into lamps.','makes the stars into lamps that light the hill.',
      ['The stars shone like lamps.','The stars were lamps.','The stars winked at me.'],
      'l','little points of light',['Little lights lined the hill.','A thousand sparks shone.','The whole hill gleamed.']],
    ['Sea band','Chorus','Use a metaphor to make the sea an instrument.','turns the sea into a drum for the dancers.',
      ['The sea boomed like a drum.','The sea was a drum.','The sea called my name.'],
      'd','a drumbeat',['Deep drums drove the dance.','The beach began to shake.','The dancers spun around.']]
  ],
  [
    ['Bedtime breeze','Poem','Use personification to make the wind a storyteller.','gives the wind a human voice to tell a tale.',
      ['The wind moved like a page.','The wind was a book.','The wind told me a tale.'],
      'w','a whisper',['Warm words wandered through the leaves.','A branch tapped the roof.','The leaves brushed together.']],
    ['Wake up','Chorus','Use personification to make the sun welcome us.','makes the sun greet us like a friend.',
      ['The sun was like a bright bell.','The sun was a bright bell.','The sun greeted us by name.'],
      'm','a gentle murmur',['Morning mist murmured softly.','Birds flew above the mist.','The morning was mild.']],
    ['The surprise','Story','Use personification to make a gate complain.','makes a gate grumble like someone feeling cold.',
      ['The gate shook like a rattle.','The gate was a rattle.','The gate grumbled about the cold.'],
      'r','a rough rattle',['Rusty rings rattled in the wind.','The chain moved against the post.','A hinge began to squeal.']]
  ]
];

// Three fictional writing circles. The signed samples in each share a topic,
// so subject matter alone cannot identify the mystery writer. The sample,
// anonymous passage and signature clue belong to the same writer.
const voices = [
  [
    ['Lulu Flint','Brake. Bump. Stop. The bus waits.','A late arrival','Flash. Clap. Rain. The storm is here.',
      'Three one-word sentences make a quick, clipped opening.'],
    ['Kit Puddle','I see the bus. I see an empty seat. I see my friend.','First snow','We found a track. We found a feather. We found a nest.',
      'In each piece, three sentences repeat their opening pair of words.'],
    ['Ash Bay','Puff, puff, goes the engine. Ding, ding, goes the bell.','Breakfast','Pop, pop, goes the toast. Hiss, hiss, goes the kettle.',
      'Both sentences open with a doubled sound word, setting a beat.']
  ],
  [
    ['Penny Dune','Can you see the lighthouse? Would you climb the stairs?','The parcel','Will you lift the lid? Do you dare to peek inside?',
      'Two questions speak straight to the reader.'],
    ['Oak Blue','I reached the lighthouse (with a little help) by sunset.','The missing cake','I hid the crumbs (not very well) before Dad came in.',
      'A first-person narrator slips a private comment into brackets.'],
    ['June Tide','Cross the rocks. Climb the stairs. Light the lamp.','The paper boat','Fold the page. Lift the corners. Launch the boat.',
      'Three short commands invite the reader to act.']
  ],
  [
    ['Fin Bloom','The orchard was like a maze. The apples shone like lanterns.','River crossing','The bridge shook like a leaf. My legs wobbled like jelly.',
      'Two comparisons use “like” to paint a picture.'],
    ['Mina Cloud','The trees gossiped. The gate begged them to keep quiet.','Closing time','The clock scolded the chairs. The tables apologised.',
      'Objects behave like people having a conversation.'],
    ['Eden Gale','The orchard is a green ocean. The trees are its waves.','Night sky','The night is a curtain. The stars are its sequins.',
      'Two linked metaphors name one thing as another without “like”.']
  ]
];

const banks = {3:rhythms,4:doubles,5:edits,6:voices};

function mix(items,rng) {
  const copy = [...items];
  for (let i=copy.length-1;i>0;i--) {
    const j = Math.floor(rng()*(i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}

function compose(year,group,id,practice,rng) {
  const data = banks[year][group];
  const base = {year,group,practice};
  if (year===3) {
    const [title,line,key,a,b,hint] = data.lines[id];
    return {
      ...base,title,line,key,choices:mix([key,a,b],rng),pattern:data.pattern,hint,
      prompt:data.prompt,after:'How do your four beats shape the action?',
      options:mix(rhythms.map(r=>r.effect),rng),answer:data.effect,
      why:key+' copies a sound in this scene. '+data.effect
    };
  }
  if (year===4) {
    const [title,first,second,key,a,b,senseA,senseB] = data[id];
    const keep = Math.floor(rng()*2);
    const swap = [a,b][keep];
    const frames = [first,second];
    const options = frames.map(line=>line.replace('_',swap));
    return {
      ...base,title,key,choices:mix([key,a,b],rng),frames,swap,
      prompt:'Try one word in both lines. Find the word that fits both lines literally.',
      hint:'Look for one word meaning '+senseA+' AND '+senseB+'.',
      after:'Swap “'+key+'” for “'+swap+'”. Tap the one line that still makes sense literally.',
      options,answer:options[keep],
      why:'“'+key+'” means '+senseA+' in line 1 and '+senseB+' in line 2. “'+swap+'” fits only line '+(keep+1)+', so the wordplay disappears.'
    };
  }
  if (year===5) {
    const [title,form,prompt,image,lines,letter,aim,endings] = data[id];
    const [device,hint] = devices[group];
    return {
      ...base,title,form,key:lines[group],choices:mix(lines,rng),prompt,hint,
      after:'Add a line with at least three words starting with '+letter+' to suggest '+aim+'.',
      options:mix(endings,rng),answer:endings[0],
      why:'The '+device+' '+image+' Repeating the '+letter+' sound suggests '+aim+'. This is alliteration.'
    };
  }
  const [key,,title,line,answer] = data[id];
  return {
    ...base,title,line,key,choices:mix(data.map(d=>d[0]),rng),
    samples:Object.fromEntries(data.map(d=>[d[0],d[1]])),
    prompt:'Find the writer whose sample shares the mystery passage’s style.',
    hint:['Compare the rhythm and repeated words.','Notice who is speaking and how.','Check how each picture is made.'][group],
    after:'What style clue do both passages share?',options:mix(data.map(d=>d[4]),rng),answer,
    why:key+': '+answer
  };
}

export function storySoundsRound(year,rng=Math.random) {
  if (!Number.isInteger(year) || !Object.hasOwn(banks,year)) throw new RangeError('Choose Year 3 to 6.');
  const pools = banks[year].map(()=>mix([0,1,2],rng));
  const practice = compose(year,0,pools[0][1],true,rng);
  const checks = pools.map(([id],i)=>compose(year,i,id,false,rng));
  return [practice,...mix(checks,rng)];
}

export function checkEdit(q,choice,pattern) {
  if (!q.choices.includes(choice)) return {ready:false,correct:false,note:'Choose a card first.'};
  if (q.year===3 && (typeof pattern!=='string' || !/^[01]{4}$/.test(pattern) || pattern==='0000')) {
    return {ready:false,correct:false,note:'Tap a beat to place a sound.'};
  }
  if (choice!==q.key) return {ready:true,correct:false,note:q.hint};
  if (q.year===3 && pattern!==q.pattern) {
    const i = [...pattern].findIndex((n,i)=>n!==q.pattern[i]);
    return {ready:true,correct:false,note:'Your sound word fits. '+(pattern[i]==='1'?'Leave beat '+(i+1)+' quiet.':'Put a sound on beat '+(i+1)+'.')};
  }
  return {ready:true,correct:true};
}

export function toggleBeat(pattern,i) {
  if (typeof pattern!=='string' || !/^[01]{4}$/.test(pattern) || !Number.isInteger(i) || i<0 || i>3) return pattern;
  return pattern.slice(0,i)+(pattern[i]==='1'?'0':'1')+pattern.slice(i+1);
}

export function draftLines(q,choice,pattern,complete=false) {
  const live = q.choices.includes(choice);
  if (q.year===3) {
    const beats = [...pattern].map(bit=>bit==='1'?(live?choice:'●'):'–');
    return [q.line,beats.join('  ')];
  }
  if (q.year===4) return q.frames.map(s=>s.replace('_',live?choice:'___'));
  if (q.year===5) {
    const first = live?choice:'___';
    return complete?[first,q.answer,...(q.form==='Chorus'?[first]:[])]:[first];
  }
  return live?[q.line,choice+': '+q.samples[choice]]:[q.line];
}
