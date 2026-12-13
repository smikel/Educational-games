// Paragraph trails, Year 4 only. Braces mark one member of the named
// topic chain per sentence, brackets an alternative from the same text.
// Angle marks identify a time link and a condition (in either order).
// None of these markers are rendered as HTML.
const paragraphs=[
  [
    ['The pea patch','parts of a plant',
      ['Our [class] planted pea {seeds}.',
       '<If> the {roots} took hold, our [teacher] would move the pots.',
       '<A week later>, the [children] noticed green {shoots}.'],
      'Move forward from the shoots. Stay with the plant’s growth.',
      'Later that month, the first flowers opened.',
      'Before planting, we counted the seeds.',
      'Later that month, our class sang a song.'],
    ['The school band','musical instruments',
      ['We set the {drums} beside the [curtain].',
       '<Next>, Zara put a {flute} by the [steps].',
       'The {violin} would go near the [door] <if> there was room.'],
      'Continue setting up the band. Add another instrument after these.',
      'After that, we brought in a trumpet.',
      'Earlier that day, we cleaned a trumpet.',
      'After that, we painted the steps.'],
    ['A busy harbour','types of boats',
      ['A {canoe} came in at [noon].',
       '<If> the [weather] held, a {dinghy} would follow.',
       '<Soon afterwards>, a {ferry} reached the [jetty].'],
      'Move forward from the ferry’s arrival. Keep the trail of boats going.',
      'Later, a yacht sailed into the harbour.',
      'Before the ferry arrived, we saw a yacht.',
      'Later, we ate sandwiches at the jetty.']
  ],
  [
    ['The mural','painting supplies',
      ['We laid out the {brushes} near the [sink].',
       '<Then> we mixed the {paint} beside the [window].',
       '<If> it is sunny, we will take the {canvas} into the [garden].'],
      'The sun comes out. Which line follows our plan and stays with painting?',
      'We carry the canvas outside to start the mural.',
      'We leave the canvas indoors for the whole day.',
      'We go outside for a game of tag.'],
    ['The book stall','kinds of books',
      ['Our [class] collected {novels} for the stall.',
       'We will sell {comics} too <if> the [shop] donates some.',
       '<After lunch>, a [helper] will price the {atlases}.'],
      'The shop donates comics. What will we do with them?',
      'We put the comics on sale beside the novels.',
      'We keep all the comics off the stall.',
      'The helper puts up a sign for lunch.'],
    ['Making soup','vegetables',
      ['We scrubbed the {carrots} in a [bowl].',
       '<Afterwards>, we tipped {peas} into a [pot].',
       '<If> we find any {onions}, we will add them with the [stock].'],
      'We find onions. Which line follows our soup plan?',
      'We stir the onions into the soup with the stock.',
      'We put every onion back without using any.',
      'We wash the bowl and dry the bench.']
  ],
  [
    ['Cricket day','cricket equipment',
      ['My [brother] packed a {bat}.',
       '<Later>, we set up the {stumps} on the [oval].',
       '<Unless> rain starts, the [coach] will bring a {ball}.'],
      'It stays dry. Which line follows the plan for our match?',
      'The coach brings a ball for us to use.',
      'The coach leaves the ball at home.',
      'My brother buys a drink.'],
    ['Star club','things in the sky',
      ['We marked the {moon} on a [chart].',
       'We will look for a {planet} <unless> the [telescope] breaks.',
       '<At sunset>, we will also sketch the first {star} in a [notebook].'],
      'The telescope works. Which line follows the planet plan?',
      'We use the telescope to search for Venus.',
      'We skip our planet search altogether.',
      'We put a cover on the notebook.'],
    ['An animal visit','young animals',
      ['The [vet] showed us a {kitten}.',
       '<A little later>, we saw a {puppy} in a [basket].',
       '<Unless> the {lamb} is asleep, our [group] will feed it.'],
      'The lamb is awake. Which sentence follows the feeding plan?',
      'Our group gives the lamb its milk.',
      'Our group leaves without feeding the lamb.',
      'The vet puts the basket away.']
  ]
];

function shuffle(values,rng) {
  const result=[...values];
  for (let i=result.length-1;i>0;i--) {
    const j=Math.floor(rng()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}

function parts(line) {
  return line.split(/(\{[^}]+\}|\[[^\]]+\]|<[^>]+>)/).filter(Boolean).map(token=>{
    const kind=({'{':'topic','[':'other','<':'link'})[token[0]];
    return kind?{kind,text:token.slice(1,-1)}:{kind:'text',text:token};
  });
}

export function makeTrailRound(year,rng=Math.random) {
  if (year!==4) throw new RangeError('Paragraph trails are for Year 4.');
  const groups=paragraphs.map(group=>shuffle(group,rng));
  function page(index,practice=false) {
    const [title,topic,source,prompt,answer,opposite,unrelated]=groups[index][practice?1:0];
    const lines=source.map(parts);
    const signals=lines.flat().filter(p=>p.kind==='link').map(p=>p.text);
    const condition=signals.find(word=>/^(if|unless)$/i.test(word));
    const time=signals.find(word=>word!==condition);
    const key=lines.map(row=>row.find(p=>p.kind==='topic').text);
    const pairs=lines.map(row=>row.filter(p=>p.kind==='topic'||p.kind==='other').map(p=>p.text));
    const link=index===0?time:condition;
    const rule=index===0?'moves the action forward in time.':index===1?
      'sets a condition: the plan applies when it happens.':'means “if not”. The plan applies when the exception does not happen.';
    return {year,practice,title,topic,lines,signals,key,pairs,link,rule,
      kind:['time','if','unless'][index],prompt,answer,opposite,choices:shuffle([answer,opposite,unrelated],rng)};
  }
  return [page(0,true),...shuffle([page(0),page(1),page(2)],rng)];
}

// Return the first point to repair; never mark an incomplete selection
// wrong. An off-topic ending and an on-topic contradiction need different clues.
export function checkTrail(q,words,link,ending) {
  const incomplete=step=>({complete:false,correct:false,step});
  if (!Array.isArray(words)||words.length!==3||!q.pairs.every((pair,i)=>pair.includes(words[i]))) {
    return incomplete('words');
  }
  const miss=q.key.findIndex((word,i)=>word!==words[i]);
  if (miss>=0) return {complete:true,correct:false,step:'words',miss,
    clue:'In sentence '+(miss+1)+', “'+q.key[miss]+'” fits the topic: '+q.topic+'.'};
  if (!q.signals.includes(link)) return incomplete('link');
  if (link!==q.link) return {complete:true,correct:false,step:'link',clue:'“'+q.link+'” '+q.rule};
  if (!q.choices.includes(ending)) return incomplete('ending');
  if (ending!==q.answer) return {complete:true,correct:false,step:'ending',
    clue:ending===q.opposite?(q.kind==='time'?'That goes back in time. Move forward.':'That goes against the plan. “'+q.link+'” '+q.rule):
      'That changes the subject. Look for a line about '+q.topic+'.'};
  return {complete:true,correct:true,step:'done'};
}
