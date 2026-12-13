// A complete starting sentence, not a pile of clause tiles. Every switch
// changes the edit immediately. Hints refer to the intended meaning, not
// whether another grammatically valid sentence might work elsewhere.
const switchFor = (label, choices, start, target, hint) => ({label,choices,start,target,hint});
const capital = s => s[0].toUpperCase()+s.slice(1);
function mix(values,rng) {
  const out = [...values];
  for (let i=out.length-1;i>0;i--) {
    const j = Math.floor(rng()*(i+1));
    [out[i],out[j]] = [out[j],out[i]];
  }
  return out;
}

// Year 3. Turn a one-person job into a group job (or back again),
// change the time of a completed sentence, then coordinate two events.
const agreement = [
  ['School gate','One pupil','Three pupils','walks','walk','walked','to school',1],
  ['At the beach','One dog','Two dogs','chases','chase','chased','a ball',1],
  ['At the farm','One hen','Four hens','lays','lay','laid','an egg each day',0],
  ['Library time','One child','Two children','reads','read','was reading','in the library',0]
];
const times = [
  ['Box of books','the class',['packed','packs','will pack'],'the books',1,2],
  ['At the pool','Maya',['swam','swims','will swim'],'a lap',2,0],
  ['On the pitch','our team',['played','plays','will play'],'a match',0,2],
  ['At the station','the train',['stopped','stops','will stop'],'here',1,0]
];
const pairs = [
  ['After school','The bell rings','one pupil','the pupils','runs','run','outside',1,'so','show a result'],
  ['A noisy lunch','The classroom is noisy','one child','the children','stays','stay','quiet',0,'but','show a contrast'],
  ['Animal chores','Sam feeds the hens','one helper','two helpers','fills','fill','the water bowl',1,'and','add a second fact'],
  ['The wind','The wind blows hard','one kite','two kites','flies','fly','higher',1,'so','show a result']
];

function year3(row,group,rng) {
  const topic = row[0];
  if (group===0) {
    const [,one,many,v1,v2,past,tail,to] = row;
    const who = [one,many], action = [v1,v2];
    return {topic,kind:'agree',brief:'Change it to '+who[to].toLowerCase()+'. Keep the action in the present.',
      switches:[
        switchFor('Who?',who,who[1-to],who[to],'Start by checking how many there should be.'),
        switchFor('Action',mix([v1,v2,past],rng),action[1-to],action[to],'Try it aloud: '+one.toLowerCase()+' '+v1+'; '+many.toLowerCase()+' '+v2+'.')
      ],
      line:([subject,verb])=>subject+' '+verb+' '+tail+'.',
      why:one+' '+v1+'; '+many.toLowerCase()+' '+v2+'. The verb matches its subject.'};
  }
  if (group===1) {
    const [,who,verbs,tail,from,to] = row;
    const labels = ['Yesterday','Today','Tomorrow'];
    return {topic,kind:'time',brief:to===0 ? 'It happened the day before today. Update the time and action.' :
      'It will happen the day after today. Update the time and action.',
      switches:[
        switchFor('When?',labels,labels[from],labels[to],'Yesterday has gone. Tomorrow has not happened yet.'),
        switchFor('Action',mix(verbs,rng),verbs[from],verbs[to],'Look for the past form or the future helper “will”.')
      ],
      line:([day,verb])=>day+' '+who+' '+verb+' '+tail+'.',
      why:labels[to]+' and “'+verbs[to]+'” put the event in the '+(to===0 ? 'past.' : 'future.')};
  }
  const [,first,one,many,single,plural,tail,to,join,effect] = row;
  const who = [one,many], verbs = [single,plural];
  return {topic,kind:'pair',brief:'Make one sentence. Use '+who[to]+' and '+effect+'.',
    switches:[
      switchFor('Link',['Stop','and','but','so'],'Stop',join,'Use “and” to add, “but” for contrast or “so” for a result.'),
      switchFor('Who?',who,who[1-to],who[to],'Only the second part changes from one to many or back.'),
      switchFor('Action',mix(verbs,rng),verbs[1-to],verbs[to],'Read just the second part: '+who[to]+' '+verbs[to]+'.')
    ],
    line:([link,subject,verb])=>first+(link==='Stop' ? '. '+capital(subject) : ', '+link+' '+subject)+' '+verb+' '+tail+'.',
    why:'“'+capital(join)+'” joins two complete ideas to '+effect+'. Each has its own subject and verb.'};
}

// Year 4: the cue changes the relationship, the verb locates the event
// in time, and the final phrase adds a different kind of information.
// [topic, circumstance, subject, verbs: past/present/future, object,
// details: where/how/when, target detail, original tense]
const scenes = [
  [
    ['Garden report','the soil was dry','we',['watered','water','will water'],'the seedlings',['in the greenhouse','very slowly','at midday'],0,1],
    ['On stage','the baby was asleep','the singers',['sang','sing','will sing'],'the last song',['near the door','very softly','before lunch'],1,2],
    ['Sun protection','the afternoon was hot','our team',['trained','trains','will train'],'',['on the oval','very gently','after sunset'],2,1]
  ],[
    ['Every morning','the bell rings','the pupils',['lined up','line up','will line up'],'',['at the gate','very quietly','just before nine'],0,2],
    ['Reading club','the librarian opens the doors','our class',['entered','enters','will enter'],'',['through the side door','very quietly','at lunchtime'],1,0],
    ['Lunch rush','the lunch bell sounds','the canteen',['opened','opens','will open'],'',['beside the oval','very quickly','at one o’clock'],2,0]
  ],[
    ['Rain plan','it rains tomorrow','we',['played','play','will play'],'chess',['in the hall','quite slowly','after lunch'],0,0],
    ['Fog plan','the fog returns','the ferry',['travelled','travels','will travel'],'',['near the shore','more slowly','at noon'],1,1],
    ['Club trip','the bus is ready','we',['left','leave','will leave'],'',['from the gate','very quietly','after assembly'],2,1]
  ]
];

function year4(row,group,rng) {
  const [topic,clue,subject,verbs,object,details,which,from] = row;
  const links = ['Because','When','If'];
  const roles = ['reason','time','condition'];
  const jobs = ['Report a past event. Explain why it happened.', 'Describe a regular routine. Say when it happens.',
    'The plan is not certain. Give a condition for a future event.'];
  const detailName = ['where','how','when'][which];
  const hints = ['“Because” introduces the cause.','“When” links the routine to its usual trigger.',
    '“If” leaves the plan open: it might not happen.'];
  return {topic,kind:roles[group],brief:jobs[group]+' End by saying '+detailName+'.',
    switches:[
      switchFor('Opening',links,links[from],links[group],hints[group]),
      switchFor('Action',mix(verbs,rng),verbs[from],verbs[group],['Use a past tense for an event that is over.',
        'Use the simple present for a regular habit.','Use “will” for the planned action.'][group]),
      switchFor('Last detail',mix(details,rng),details[(which+1+Math.floor(rng()*2))%3],details[which],
        ['Find a place.','Describe the way the action happens.','Find a time of day or another event.'][which])
    ],
    line:([link,verb,detail])=>[link,clue+',',subject,verb,object,detail].filter(Boolean).join(' ')+'.',
    why:hints[group]+' “'+details[which]+'” tells us '+detailName+'.'};
}

// Year 5: find one item among three by combining detail on both sides
// of its noun. Either split detail alone still matches two candidates.
// [topic, noun, two adjectives, two qualifiers, action, subordinate text]
const objects = [
  [
    ['Lost property','jacket',['blue','green'],['with a hood','with a zip pocket'],'collect','if the office is open'],
    ['Packing for camp','torch',['small','large'],['with a strap','with a clip'],'pack','if there is room'],
    ['Music club','drum',['red','yellow'],['with stars','with stripes'],'bring','if the teacher agrees']
  ],[
    ['After training','ball',['white','orange'],['with spots','with rings'],'return','when the whistle sounds'],
    ['The library','book',['thin','thick'],['about animals','about planets'],'borrow','after the bell rings'],
    ['The school concert','chair',['wooden','plastic'],['with arms','without arms'],'move','before the audience arrives']
  ],[
    ['On the trail','bottle',['metal','plastic'],['with a strap','with a handle'],'take','because the walk is long'],
    ['Art club','apron',['striped','plain'],['with a badge','with a pocket'],'wear','because the paint may splash'],
    ['Garden helpers','basket',['deep','shallow'],['with a lid','without a lid'],'bring','because the beans are ready']
  ]
];

function year5(row,group,rng) {
  const [topic,noun,front,back,verb,extra] = row;
  const [adj,otherAdj] = mix(front,rng), [phrase,otherPhrase] = mix(back,rng);
  const matches = mix([[adj,phrase],[otherAdj,phrase],[adj,otherPhrase]],rng);
  const wanted = matches.findIndex(([x,y])=>x===adj && y===phrase);
  const lead = ['Condition','Time','Reason'][group];
  const first = rng()<.5 ? lead : 'Action';
  const letter = 'ABC'[wanted];
  return {topic,kind:lead.toLowerCase(),noun,matches,letter,
    brief:'Help a friend pick '+letter+'. Put the '+first.toLowerCase()+' first.',
    switches:[
      switchFor('Before “'+noun+'”',['None',...front],'None',adj,'Check the describing word just before “'+noun+'” on card '+letter+'.'),
      switchFor('After “'+noun+'”',['None',...back],'None',phrase,'Check the phrase after the noun. Which item shares the same first word?'),
      switchFor('First idea',['Action',lead],'Action',first,'The action starts with “'+verb+'”. The '+lead.toLowerCase()+' starts with “'+extra.split(' ')[0]+'”.')
    ],
    line:([a,b,top])=>{
      const action = [verb,'the',a==='None' ? '' : a,noun,b==='None' ? '' : b].filter(Boolean).join(' ');
      return capital(top==='Action' ? action+' '+extra : extra+', '+action)+'.';
    },
    why:'Both details narrow the choice to '+letter+'. Either order can work, but here the reader needs the '+first.toLowerCase()+' first.'};
}

export function matchingLetters(task, [adj,phrase]) {
  return task.matches.flatMap(([a,b],i)=>
    (adj==='None'||adj===a) && (phrase==='None'||phrase===b) ? ['ABC'[i]] : []);
}

// Year 6: a single extra clause could refer to either person or object.
// Put it next to its intended noun. The action and adverb choices also
// need to match the timeline and the evidence in the reporter's notes.
// [topic, notes, first noun, other noun, inserted clause, recipient,
// action choices (target first), manner or time choices, explanation]
const reports = [
  [
    ['At the finish','Jo wore a red cap. Before the race began, Jo had already greeted Kim with a silent hand signal.',
      'Jo','Kim','who wore a red cap',0,
      ['had waved to','was waving to','had called to'],['without a word','very loudly'],
      'Jo wore the cap. “Had waved” places the hand signal before the race.'],
    ['Hall duty','Alex had the keys. Before assembly, Pat had already spoken very softly to Alex.',
      'Pat','Alex','who had the keys',1,
      ['had whispered to','was whispering to','had shouted to'],['before assembly','after assembly'],
      'Alex had the keys. “Had whispered” marks quiet speech completed before assembly.'],
    ['The puzzle','Lee solved the clue. Before the bell rang, Lee had already passed the answer to Sam in writing.',
      'Lee','Sam','who solved the clue',0,
      ['had written to','was writing to','had spoken to'],['before the bell','after the bell'],
      'Lee solved the clue. “Had written” shows the message was finished before the bell.']
  ],[
    ['The dog show','The trainer held a treat. At noon the judge was still taking a photo of the trainer from the stage.',
      'The judge','the trainer','who held a treat',1,
      ['was photographing','had photographed','was interviewing'],['from the stage','from the crowd'],
      'The trainer held the treat. “Was photographing” puts the action in progress.'],
    ['The bike ride','The rider wore a vest. At the corner the coach was still following the rider at a safe distance.',
      'The coach','the rider','who wore a vest',1,
      ['was following','had followed','was overtaking'],['at a safe distance','very closely'],
      'The vest belongs to the rider. The coach was still following, not overtaking.'],
    ['Rehearsal','The singer wore a scarf. At the break the singer was still teaching the dancer very patiently.',
      'The singer','the dancer','who wore a scarf',0,
      ['was teaching','had taught','was applauding'],['very patiently','rather impatiently'],
      'The singer wore the scarf. “Was teaching” signals an activity still in progress.']
  ],[
    ['The photo','The photo is faded. Next week it will take the place of the poster in the front window.',
      'The photo','the poster','which is faded',0,
      ['will replace','has replaced','will cover'],['next week','next month'],
      'The photo is faded. Replacing means taking the poster’s place, not hiding it.'],
    ['The new sign','The old sign has a crack. Tomorrow the new sign will take its place.',
      'The new sign','the old sign','which has a crack',1,
      ['will replace','has replaced','will hide'],['tomorrow','yesterday'],
      'The old sign has the crack. The replacement is still to come.'],
    ['The mural','The mural shows the ocean. On Friday it will completely hide the old painting.',
      'The mural','the old painting','which shows the ocean',0,
      ['will cover','has covered','will frame'],['on Friday','on Monday'],
      'The mural shows the ocean. Covering hides the old picture; framing does not.']
  ]
];

function year6(row,group,rng) {
  const [topic,brief,a,b,aside,target,actions,adverbs,why] = row;
  const nouns = [a,b];
  const insert = (id,who,final) => id===who ? nouns[id]+', '+aside+(final?'':',') : nouns[id];
  // Put the adverb before both nouns; it belongs to the main action, not
  // the relative clause that may wind up next to the final full stop.
  return {topic,kind:['earlier','ongoing','future'][group],brief,aside,
    switches:[
      switchFor('“'+aside+'” describes…',['Neither',a,b],'Neither',nouns[target],'Read the first note. Put the extra clause directly after the person or thing it describes.'),
      switchFor('Action',mix(actions,rng),actions[1],actions[0],['Use “had” for an earlier completed action. Choose the verb that fits the evidence.',
        '“Was” plus an -ing form can show something still happening. Check exactly which action.',
        'Look for “will”. Check the precise change, not just the time.'][group]),
      switchFor('Opening detail',mix(adverbs,rng),adverbs[rng()<.5 ? 1 : 0],adverbs[0],'Check the time, place or manner in the notes.')
    ],
    line:([noun,verb,detail])=>{
      const which = nouns.indexOf(noun);
      const first = insert(0,which,false).replace(/^The /,'the ');
      return capital(detail)+', '+first+' '+verb+' '+insert(1,which,true)+'.';
    }, why};
}

export function makeSentenceRound(year, rng = Math.random) {
  const entry = {
    3:[[agreement,times,pairs],year3], 4:[scenes,year4], 5:[objects,year5], 6:[reports,year6]
  }[year];
  if (!Number.isInteger(year) || !entry) throw new RangeError('Sentence Workshop: choose Year 3 to 6.');
  const [bank,build] = entry;
  const groups = bank.map(rows=>mix(rows,rng));
  const example = build(groups[0][1],0,rng);
  const checks = groups.map((rows,i)=>build(rows[0],i,rng));
  return [example,...mix(checks,rng)].map((q,i)=>({...q,year,practice:i===0}));
}

export function checkSentence(task,setting) {
  if (!Array.isArray(setting) || setting.length!==task.switches.length ||
      task.switches.some((s,i)=>!s.choices.includes(setting[i]))) {
    return {correct:false,note:'Use one option on each switch.'};
  }
  const i = task.switches.findIndex((s,i)=>s.target!==setting[i]);
  return i<0 ? {correct:true,note:task.why} : {correct:false,index:i,note:task.switches[i].hint};
}
