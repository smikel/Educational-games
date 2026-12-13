// Missing letter group, clue, printer tiles, transfer clue and a repair note.
// Short tiles can represent sounds; longer tiles can be whole word parts.
// The separators record spelling chunks, not a phonetic transcription.
const trays = {
  3: [
    {
      letters:'igh', extras:['ie','i'], sound:'the long i in kite',
      pairs:[
        ['n_t','The stars came out at ___.','l igh t','Please switch on the ___.','It shines so that you can see.'],
        ['br_t','The sun is too ___ for my eyes.','r igh t','My left sock is blue. My ___ sock is red.','Which side is the opposite of left?'],
        ['s_t','At last, the island came into ___.','fl igh t','Our plane was ready for its first ___.','This trip takes you into the air.']
      ]
    },
    {
      letters:'ph', extras:['f','ff'], sound:'the f sound in fish',
      pairs:[
        ['_one','I called Gran on the ___.','dol ph in','A grey ___ leapt beside our boat.','A sea animal with a curved fin.'],
        ['gra_','We drew a bar ___ to show the votes.','ph o to','Mum took a ___ with her camera.','A picture taken with a camera.'],
        ['tro_y','Our winning team lifted the ___.','ele ph ant','The ___ sprayed water with its trunk.','A very large animal with tusks.']
      ]
    },
    {
      letters:'tch', extras:['ch','sh'], sound:'the ch sound in chip',
      pairs:[
        ['ca_','Can you ___ the ball?','m a tch','Both socks are blue. They ___.','The two socks go together.'],
        ['ha_','We waited for the eggs to ___.','p a tch','I sewed a ___ over the hole.','A small piece of cloth covers the hole.'],
        ['wi_','The storybook ___ flew on a broom.','sw i tch','Press the ___ to turn the fan on.','You can flick this control on or off.']
      ]
    }
  ],
  4: [
    // The last value gives the number of tiles in the first meaningful
    // word part, not a claim that a syllable break must fall there.
    {
      letters:'ai', extras:['ay','ae'], sound:'the vowel in day',
      pairs:[
        ['r_nbow','A ___ curved across the sky after the shower.','p ai nt er','The house ___ dipped a brush into the tin.','Find the action and the ending for a person who does it.',3],
        ['s_ling','We went ___ on the lake in a little boat.','un p ai d','I forgot to pay, so the bill is still ___.','The prefix means not. The rest means settled with money.',1],
        ['m_lbox','The letter went into the ___.','tr ai n er','A dog ___ taught the puppy to sit.','Find the action and the ending for someone who teaches the dog.',3]
      ]
    },
    {
      letters:'oa', extras:['ow','oe'], sound:'the vowel in go',
      pairs:[
        ['b_thouse','We kept our canoe in the ___.','l oa d ing','We are ___ boxes onto the truck.','Find the action before the ending that shows it is happening now.',3],
        ['s_py','We washed the cups in warm ___ water.','r oa d side','We parked by the ___ to check the map.','The two smaller words name a route and its edge.',3],
        ['g_lpost','The ball bounced off the ___.','t oa st er','I put two slices of bread in the ___.','Start with what this kitchen appliance makes.',3]
      ]
    },
    {
      letters:'ee', extras:['ea','ie'], sound:'the vowel in me',
      pairs:[
        ['gr_nhouse','Tomatoes grow in our glass ___.','k ee p er','The zoo ___ brought food to the penguins.','Find the action and the ending for the person who cares for animals.',3],
        ['fr_zer','We store ice cream in the ___.','sp ee d ing','The car was ___ along far too fast.','Find the word for going fast, then its ending.',3],
        ['s_dling','A tiny ___ pushed out of the soil.','un s ee n','The lizard hid behind a rock and stayed ___.','Join a prefix meaning not to a word about what someone saw.',1]
      ]
    }
  ],
  5: [
    // Last two entries give familiar anchor words for the TWO different
    // vowel sounds. Neither an audio feed nor speech grading is required.
    {
      letters:'ea', extras:['ee','e'],
      pairs:[
        ['b_ch','Waves broke on the sandy ___.','br ea d crumbs','We coated the fish in crispy ___.','The first part names the food you slice from a loaf.','me','bed'],
        ['h_d','My hat fits snugly on my ___.','st ea m er','I cook dumplings in a bamboo ___ over boiling water.','The base names the vapour rising from boiling water.','bed','me'],
        ['t_m','Our soccer ___ wore green.','thr ea d ing','I am ___ beads onto a string.','Find the base that names a fine piece of string.','me','bed']
      ]
    },
    {
      letters:'ow', extras:['ou','oa'],
      pairs:[
        ['sn_y','We skied down a ___ slope.','cl ow n','A circus ___ made us laugh.','The performer wore a big red nose.','go','cow'],
        ['br_n','Chocolate is often dark ___ in colour.','gr ow ing','The sunflower is ___ taller each day.','The base word means to get bigger.','cow','go'],
        ['thr_','Please ___ the ball to me.','d ow n hill','Our bikes rolled ___ without any pedalling.','The first part means the opposite of up.','go','cow']
      ]
    },
    {
      letters:'oo', extras:['u','ou'],
      pairs:[
        ['t_th','I lost a baby ___ at lunch.','f oo t ball','The referee blew the whistle to start the ___ match.','This game joins a body part and a round object.','blue','good'],
        ['w_den','We crossed a ___ bridge built from timber.','m oo n light','Pale ___ spilled in through the window after dark.','Think of the light reflected by the object orbiting Earth.','good','blue'],
        ['b_t','My left ___ has a hole in the toe.','c oo k ing','We are ___ dinner on the stove.','The base word means to make food using heat.','blue','good']
      ]
    }
  ],
  6: [
    // Three-way discrimination: same letters and sound, similar letters with
    // another sound, and the same sound written differently.
    {
      letters:'ch', extras:['k','ck'], sound:'the k sound in king',
      pairs:[
        ['e_o','My voice came back as an ___ in the tunnel.','me ch an ic','The ___ repaired the car engine.','This person works on machines.','chorus','chest','kitten'],
        ['an_or','The boat dropped its ___ in the bay.','or ch es tra','The conductor raised a baton and the ___ began to play.','This large group of musicians plays together.','chemist','chase','skate'],
        ['stoma_','My ___ rumbled before lunch.','ar ch i tect','The ___ drew plans for a new library.','This person designs buildings.','chaos','cheese','cover']
      ]
    },
    {
      letters:'sc', extras:['s','ss'], sound:'the s sound in sun',
      pairs:[
        ['_ene','The final ___ of the play was set in a forest.','cre sc ent','Only a thin ___ of the moon was visible.','The shape curves and has two pointed ends.','scent','score','city'],
        ['_ience','We studied magnetism in ___ class.','fa sc in ate','The mysteries of space ___ curious readers.','This verb means to hold someone’s interest.','scenery','scare','listen'],
        ['_issors','A pair of ___ cut the ribbon.','de sc end','The hikers began to ___ the steep hill.','The opposite of climb up.','scene','scarf','sand']
      ]
    },
    {
      letters:'que', extras:['ck','k'], sound:'the final k sound in book',
      pairs:[
        ['anti_','The museum displayed an ___ clock from 1820.','u ni que','Each fingerprint has its own ___ pattern.','An adjective meaning unlike any other.','cheque','quest','music'],
        ['techni_','Our coach showed us a better swimming ___.','bou ti que','The small fashion ___ sold handmade dresses.','A small shop selling special items.','plaque','queen','brick'],
        ['pla_','A brass ___ on the wall named the first principal.','pic tur es que','The village was so ___ that every visitor took a photo.','This adjective means lovely enough for a picture.','antique','question','park']
      ]
    }
  ]
};

function shuffled(values,rng) {
  const result = [...values];
  for (let i=result.length-1;i>0;i--) {
    const other = Math.floor(rng()*(i+1));
    [result[i],result[other]] = [result[other],result[i]];
  }
  return result;
}

function material(year,group,row,practice,rng) {
  const {letters,extras,sound} = trays[year][group];
  const [gap,clue,chunks,context,hint,first,second,third] = row;
  const pieces = chunks.split(' ');
  const word = pieces.join('');
  const model = gap.replace('_',letters);
  const firstSound = year===5?'the vowel in '+first:sound;
  const modelNote = 'In '+model+', '+letters+' spells '+firstSound+'.';
  let finishNote = 'In '+word+', '+letters+' also spells '+firstSound+'.';
  let bonus = null;
  if (year===4) {
    const splits = pieces.slice(1).map((_,i)=>
      pieces.slice(0,i+1).join('')+' + '+pieces.slice(i+1).join(''));
    const key = splits[first-1];
    bonus = {
      prompt:'Where do the two meaningful parts join?',
      options:shuffled(splits,rng),key,hint
    };
    finishNote = 'The word parts join here: '+key+'. The vowel pattern stays in the base.';
  } else if (year===5) {
    bonus = {
      prompt:'Which word has the same vowel sound as “'+letters+'” in '+word+'?',
      options:shuffled([first,second,'day'],rng),key:second,
      hint:'Try the vowel in '+second+'. The letters stay the same, but the sound changes.'
    };
    finishNote = 'In '+word+', '+letters+' now spells the vowel in '+second+'.';
  } else if (year===6) {
    bonus = {
      prompt:'Which other word uses “'+letters+'” for just '+sound+'?',
      options:shuffled([first,second,third],rng),key:first,
      hint:'Check both the spelling and the sound. Try the letters in '+first+'.'
    };
    finishNote = 'In '+word+' and '+first+', '+letters+' spells '+sound+'.';
  }
  return {
    year,group,practice,letters,model,gap,clue,firstSound,modelNote,word,pieces,
    stamps:shuffled([letters,...extras],rng),tray:shuffled([...pieces,...extras],rng),
    context,hint,bonus,finishNote
  };
}

export function spellingStudioRound(year,rng=Math.random) {
  if (!Number.isInteger(year) || !Object.hasOwn(trays,year)) throw new RangeError('Choose Year 3 to 6.');
  const pools = trays[year].map(g=>shuffled(g.pairs,rng));
  const practice = material(year,0,pools[0][1],true,rng);
  const checks = pools.map(([row],i)=>material(year,i,row,false,rng));
  return [practice,...shuffled(checks,rng)];
}

// Preserve the other pieces as the child lifts a stamp. The next one always
// goes in the first visible gap. Each physical stamp can be used once.
export function setStamp(task,slots,stamp) {
  if (!task.tray.includes(stamp) || slots.includes(stamp) || !slots.includes(null)) return slots;
  const next = [...slots];
  next[next.indexOf(null)] = stamp;
  return next;
}

export function liftStamp(slots,index) {
  if (!Number.isInteger(index) || !slots[index]) return slots;
  const next = [...slots];
  next[index] = null;
  return next;
}

export function checkPrinting(task,slots) {
  if (!Array.isArray(slots) || slots.length!==task.pieces.length ||
      new Set(slots).size!==slots.length || !task.pieces.every((_,i)=>task.tray.includes(slots[i]))) {
    return {complete:false,correct:false,note:'Fill every space with a different stamp.'};
  }
  const miss = task.pieces.findIndex((part,i)=>slots[i]!==part);
  if (miss<0) return {complete:true,correct:true,note:task.finishNote};
  return {complete:true,correct:false,miss,
    note:'Lift stamp '+(miss+1)+' and try another piece. '+task.hint};
}
