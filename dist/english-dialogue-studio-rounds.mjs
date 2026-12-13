// Fictional scenes. Each has a second edit, not another mark on the same
// quiz answer. All letter rails use unique letters as unambiguous targets.
const cards = {
  3:[
    [
      ['Treasure hunt',['I','am','a','ready to start.'],['Do','not','o','forget the map.']],
      ['Pet show',['She','is','i','grooming a pony.'],['We','are','a','brushing the dog.']],
      ['Music practice',['They','are','a','learning a tune.'],['He','is','i','playing a drum.']]
    ],
    [
      ['Tinkling bell','cat','bell','rang.'],
      ['Soup time','dog','bowl','was full.'],
      ['A high home','bird','nest','was in a gum tree.']
    ],
    [
      ['Warm shelter','hen','house','kept out the rain.'],
      ['Open gate','goat','gate','swung open.'],
      ['Tree hollow','owl','hollow','was deep.']
    ]
  ],
  4:[
    [
      ['Practice run','Nina','she','sing on stage'],
      ['A surprise','Kai','he','bring a present'],
      ['Star club','Ella','she','pack a telescope']
    ],
    [
      ['Bike shop','Ari','he','bike'],
      ['Market day','Tia','she','stall'],
      ['Game day','Ben','he','uniform']
    ],
    [
      ['Paper boat','Ivy','she','boat','afloat'],
      ['Art class','Noah','he','painting','dry'],
      ['Lunch break','Mei','she','lunch','cold']
    ]
  ],
  5:[
    // Title, introductory prepositional phrase, complete subject and verb,
    // two owners and the item. Group 2 shares multiple items on purpose.
    [
      ['Harbour trip','At the end of the wooden jetty','we spotted','Bo','Lulu','net'],
      ['Band night','Behind the tall school curtain','I found','Tom','Ali','drum'],
      ['Autumn fair','Near the busiest stall at the fair','we admired','Rae','Ned','kite']
    ],
    [
      ['Race finish','Beyond the last bend in the track','I saw','Kim','Max','bike'],
      ['Watercolour class','On the long table by the window','we found','May','Sol','brush'],
      ['Music club','After the final song of the concert','we collected','Ira','Lou','flute']
    ],
    [
      ['Camping gear','Under the back seat of the van','we found','Nell','Jay','tent'],
      ['Garden club','Beside the garden shed at school','I counted','Ash','Fran','spade'],
      ['Book sale','Inside the box by the library door','we saw','Sid','Eve','book']
    ]
  ]
};

function shuffle(items,rng) {
  const out = [...items];
  for (let i=out.length-1;i>0;i--) {
    const j = Math.floor(rng()*(i+1));
    [out[i],out[j]] = [out[j],out[i]];
  }
  return out;
}

function field(label,options,key,hint,rng) {
  return {label,options:rng?shuffle(options,rng):options,key,hint};
}

function contraction([first,word,missing,tail]) {
  const short = first+word.replace(missing,'’');
  return {
    kind:'contract',first,word,tail,speaker:'Shorten the speech bubble',
    bubble:first+' '+word+' '+tail,
    prompt:'Join “'+first+' '+word+'”. Tap the letter in “'+word+'” that drops out.',
    fields:[field('Replace a letter with ’',[...word],missing,'Leave out “'+missing+'” from “'+word+'”. Put an apostrophe in its place.')],
    rule:'In '+short+', the apostrophe stands for the missing '+missing+'.'
  };
}

function possession([,animal,item,tail],many) {
  const word = animal+'s';
  const key = many?'s':animal.at(-1);
  const owner = many?word+'’':animal+'’s';
  return {
    kind:'owner',word,tail:item+' '+tail,speaker:'Who owns it?',
    bubble:many?'Two '+word+' share one '+item+'.':'One '+animal+' owns the '+item+'.',
    prompt:'Tap a letter. The apostrophe goes right after it.',
    fields:[field('Where should it go?',[...word],key,many?
      'The two owners are '+word+'. Put the apostrophe after the plural s.':
      'One owner is a single '+animal+'. Put the apostrophe before the final s.')],
    rule:'“'+owner+'” shows that the '+item+' belongs to '+(many?'more than one '+animal:'one '+animal)+'.'
  };
}

function speak([,name,pronoun,thing,state],group,rng) {
  const last = group===2;
  const ask = group===1;
  const possessive = pronoun==='he'?'his':'her';
  const verb = ask?'asked':'said';
  const first = ['I','Is','My'][group];
  const rest = ['will '+thing+' tomorrow','my '+thing+' ready',thing+' is '+state+' now'][group];
  const speech = first+' '+rest+(ask?'?':'.');
  const speaker = name+' · '+pronoun+' / '+possessive;
  const fields = last?[
    field('Start the spoken words',['‘My','‘my','My'],'‘My','Open the speech marks and begin My with a capital M.',rng),
    field('After “now”',[',’','.’','’,'],',’','Use a comma inside the closing speech mark before the speaker tag.',rng),
    field('Before '+name,['said','Said'],'said','The reporting words continue this sentence. Use lower-case said.',rng)
  ]:[
    field('After “'+verb+'”',[', ‘',',','‘'],', ‘','Put a comma after '+verb+', then an opening speech mark.',rng),
    field('First spoken word',[first,first.toLowerCase()],first,'Begin the spoken sentence with a capital letter.',rng),
    ask?field('End the question',['?’','’?','.’'],'?’','Keep the question mark inside the closing speech mark.',rng):
      field('End the statement',['.’','’.','.'],'.’','Put the full stop inside the closing speech mark.',rng)
  ];
  const direct = {
    kind:'direct',name,verb,first,rest,speakerLast:last,speaker,bubble:speech,fields,
    prompt:'Keep the exact words. Fix the speech marks, capital and punctuation.',
    rule:last?'The quote comes first. A comma joins it to “said '+name+'”.':
      'Put a comma after “'+verb+'”. The '+(ask?'question mark':'full stop')+' belongs inside the quote.'
  };
  const whose = field('Whose '+thing+'?',[possessive,'my','our'],possessive,'The '+thing+' belongs to '+name+'. Use '+possessive+'.',rng);
  const timing = field('When?',['then','now','next week'],'then','Now meant at that moment. In a later account, use then.',rng);
  const report = {
    kind:'report',name,thing,state,group,speaker,bubble:speech,
    prompt:'Two days later, report what '+name+' '+verb+'. Use past tense and no speech marks.',
    fields:[
      [
        field('Who?',[pronoun,'I','you'],pronoun,'The speaker is '+name+'. Use '+pronoun+' in the report.',rng),
        field('Past form of will',['would','will','can'],'would','Change will to would for this past report.',rng),
        field('When?',['the next day','the day before','two weeks later'],'the next day','Tomorrow meant the day after '+name+' spoke.',rng)
      ],
      [
        field('Link the question',['if','that'],'if','For this yes or no question, use asked if.',rng),whose,
        field('Past form of is',['was','is','will be'],'was','Describe that moment in the past. Change is to was.',rng)
      ],
      [whose,field('Past form of is',['was','is','will be'],'was','For this past account, change is to was.',rng),timing]
    ][group],
    rule:ask?'The report tells us what was asked. It is a statement, so it ends with a full stop.':
      'The report keeps the meaning, not the exact words. It uses no quotation marks.'
  };
  return [direct,report];
}

function caption([,opening,action,a,b,noun],group,rng) {
  const shared = group!==1;
  const item = group===0?noun:noun+(noun.endsWith('sh')?'es':'s');
  const amount = group===0?'one '+item:'two '+item;
  const speaker = a+' and '+b;
  const bubble = shared?'We share '+(group===0?'one '+item:'both '+item)+'.':'We each have our own '+noun+'.';
  const words = opening.split(' ');
  const last = words.at(-1);
  const gap = words.find((v,i)=>i>0 && v.length>3 && v!==last);
  const first = {
    kind:'comma',opening,action,amount,speaker,bubble,
    prompt:'Set off the whole opening phrase with a comma. Tap its last word.',
    fields:[field('Comma after…',[gap,last,action.split(' ')[0]],last,
      'Keep “'+opening+'” together. Add the comma before “'+action+'”.',rng)],
    rule:'“'+opening+'” tells when or where. This caption uses a comma to mark the whole phrase.'
  };
  const second = {
    kind:'names',opening,action,item,speaker,bubble,
    prompt:'Tap each name that needs ’s. Tap again to remove it.',
    fields:[a,b].map((name,i)=>field(name,[false,true],!shared || i===1,
      shared?'They share ownership. Add ’s to the second name only.':'Separate owners: give both names their own ’s.')),
    rule:shared?'With shared ownership, only '+b+' needs ’s. What matters is sharing, not how many items there are.':
      'Each person owns a different '+noun+'. Put ’s on both names.'
  };
  return [first,second];
}

function scene(year,group,row,practice,rng) {
  let steps;
  if (year===3) steps=group===0?row.slice(1).map(contraction):[possession(row,group===2),possession(row,group!==2)];
  if (year===4) steps=speak(row,group,rng);
  if (year===5) steps=caption(row,group,rng);
  return {title:row[0],year,group,steps,practice};
}

export function dialogueRound(year,rng=Math.random) {
  if (!Number.isInteger(year) || !Object.hasOwn(cards,year)) throw new RangeError('Choose Year 3 to 5.');
  const pools = cards[year].map(group=>shuffle(group,rng));
  const practice = scene(year,0,pools[0][1],true,rng);
  const checks = pools.map(([row],i)=>scene(year,i,row,false,rng));
  return [practice,...shuffle(checks,rng)];
}

export function initialEdit(step) {
  return step.fields.map(()=>step.kind==='names'?false:null);
}

export function checkDialogue(step,picks) {
  const ready = Array.isArray(picks) && picks.length===step.fields.length &&
    step.fields.every((f,i)=>f.options.includes(picks[i])) && (step.kind!=='names' || picks.some(Boolean));
  if (!ready) return {ready:false,correct:false,note:'Finish each edit before checking.'};
  const miss = step.fields.findIndex((f,i)=>f.key!==picks[i]);
  return miss<0?{ready:true,correct:true,note:step.rule}:
    {ready:true,correct:false,miss,note:step.fields[miss].hint};
}

export function captionDraft(s,picks) {
  const [a,b,c] = picks;
  if (s.kind==='contract') return (a?s.first+s.word.replace(a,'’'):s.first+' '+s.word)+' '+s.tail;
  if (s.kind==='owner') return 'The '+(a?s.word.replace(a,a+'’'):s.word)+' '+s.tail;
  if (s.kind==='comma') {
    const draft = s.opening+' '+s.action+' '+s.amount+'.';
    return draft.split(' ').map(w=>w===a?w+',':w).join(' ');
  }
  if (s.kind==='names') {
    const owners = s.fields.map((f,i)=>f.label+(picks[i]?'’s':'')).join(' and ');
    return s.opening+', '+s.action+' '+owners+' '+s.item+'.';
  }
  if (s.kind==='direct') {
    if (s.speakerLast) return (a || 'my')+' '+s.rest+(b || '')+' '+(c || 'said')+' '+s.name+'.';
    const join = a===', ‘'?', ‘':a==='‘'?' ‘':a===','?', ':' ';
    return s.name+' '+s.verb+join+(b || s.first.toLowerCase())+' '+s.rest+(c || '');
  }
  const [x,y,z] = picks.map(p=>p || '___');
  if (s.group===0) return s.name+' said that '+x+' '+y+' '+s.thing+' '+z+'.';
  if (s.group===1) return s.name+' asked '+x+' '+y+' '+s.thing+' '+z+' ready.';
  return s.name+' said that '+x+' '+s.thing+' '+y+' '+s.state+' '+z+'.';
}
