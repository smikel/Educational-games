import {bookRound,mountBook,shuffle} from './english-year3-book.mjs';

// The opening sentences establish two topics. The detail cards are
// independently readable in either order. A star marks the verb to edit.
const reports = [
  [
    ['Our class garden',
      ['Flowers','Our flowers need care.','We weed around the daisies.','Mia * the roses need water.'],
      ['Tools','We keep our tools tidy.','Spades hang on hooks.','We put gloves in a basket.'],
      'thinks','says','believes','knows'],
    ['At the pet show',
      ['Dogs','The dogs perform tricks.','One dog jumps through a hoop.','A puppy rolls over.'],
      ['Cats','The cats are resting.','A kitten naps on a mat.','Kit * the cats need quiet.'],
      'believes','whispers','thinks','knows'],
    ['Fair day',
      ['Games','There are games to try.','Players throw rings at pegs.','Jay * the beanbag game is easy.'],
      ['Food','There are snacks to buy.','Fruit cups cost two dollars.','Bread rolls fill a basket.'],
      'knows','says','believes','thinks']
  ],
  [
    ['Creek walk',
      ['Wildlife','We see animals by the creek.','A lizard rests on a log.','Two frogs jump into the water.'],
      ['Our gear','We bring gear for the walk.','The team packs binoculars.','Ali * a yellow backpack.'],
      'carries','has','lifts','opens'],
    ['Art club',
      ['Supplies','Our art supplies fill a shelf.','We store pots of paint here.','Sam * a box of crayons.'],
      ['Our pictures','Our pictures cover the wall.','One drawing shows a beach.','A painting shows a bright moon.'],
      'lifts','has','carries','opens'],
    ['Music night',
      ['Concert room','The hall is ready for visitors.','Rows of chairs face the stage.','Blue curtains frame the stage.'],
      ['Instruments','The band uses many instruments.','A trumpet shines in the light.','Tess * a red drum.'],
      'plays','has','lifts','taps']
  ],
  [
    ['At the beach',
      ['Water play','We play in the water.','One child floats on a board.','Lou * the little waves.'],
      ['Sand play','We play on the sand.','We build a sandcastle.','We dig a deep moat.'],
      'loves','remembers','splashes','films'],
    ['Camp diary',
      ['Arriving','We arrive before lunch.','The bus stops by the gate.','We unload our bags.'],
      ['Evening','Our evening is full of fun.','We sing around a fire.','Kai * the camp songs.'],
      'enjoys','remembers','sings','whispers'],
    ['School fair',
      ['Rides','The rides are popular.','The big wheel turns slowly.','Bea * the little train ride.'],
      ['Prizes','We can win prizes.','A kite is the top prize.','Everyone gets a small badge.'],
      'loves','imagines','films','draws']
  ]
];

const jobs = [
  ['Doing','an action'],['Feeling','an emotion'],['Thinking','an idea in the mind'],
  ['Saying','words spoken aloud'],['Relating','what something is or has']
];

function scene([title,a,b,old,change,x,y],group,rng) {
  const beds=[a,b].map(([heading,start])=>({heading,start}));
  const cards=shuffle([a,b].flatMap((row,bed)=>row.slice(2).map(text=>({
    bed,text:text.replace('*',old),template:text.includes('*')?text:null
  }))),rng);
  const [job,next]=[[2,3],[0,4],[1,2]][group];
  return {title,beds,cards,old,change,job:jobs[job][0],next:jobs[next][0],
    purpose:['speaking aloud','having something','a thought or memory'][group],
    options:shuffle([change,x,y],rng),jobs};
}

export function paragraphRound(year,rng=Math.random) {
  return bookRound(year,reports,scene,rng);
}

export function checkBeds(q,assignments) {
  if (!Array.isArray(assignments) || assignments.length!==q.cards.length ||
      !q.cards.every((_,i)=>[0,1].includes(assignments[i]))) return {ready:false,correct:false};
  const miss=q.cards.findIndex((card,i)=>assignments[i]!==card.bed);
  return miss<0?{ready:true,correct:true}:{ready:true,correct:false,miss};
}

export function checkVerb(q,job,word) {
  if (!q.jobs.some(j=>j[0]===job) || !q.options.includes(word)) return {ready:false,correct:false};
  if (job!==q.job) return {ready:true,correct:false,miss:'job'};
  return word===q.change?{ready:true,correct:true}:{ready:true,correct:false,miss:'word'};
}

function review(q,{el}) {
  const story=el('article','pg-story');
  q.beds.forEach(({heading,start},i)=>{
    const p=el('p','',start);
    for (const card of q.cards.filter(c=>c.bed===i)) {
      if (!card.template) p.append(' '+card.text);
      else {
        const [before,after]=card.template.split('*');
        p.append(' '+before,el('mark','',q.change),after);
      }
    }
    story.append(el('h4','',heading),p);
  });
  story.append(el('p','pg-change',q.old+' ('+q.job+') → '+q.change+' ('+q.next+').'));
  return story;
}

function play(q,{el,button,present,feedback,help,done}) {
  function editVerb() {
    const template=q.cards.find(c=>c.template).template;
    const [left,right]=template.split('*');
    const original=el('p','pg-leaf');
    original.append(left,el('mark','',q.old),right);
    const jobList=el('div','pg-jobs');
    const words=el('div','pg-words');
    const preview=el('p','pg-preview');
    preview.setAttribute('aria-live','polite');
    let job=null,word=null;
    for (const [name,tip] of q.jobs) {
      const b=button('pg-option',name,()=>{ job=job===name?null:name; paint(); });
      b.append(el('small','',tip));
      jobList.append(b);
    }
    for (const w of q.options) words.append(button('pg-option',w,()=>{
      word=word===w?null:w;
      paint();
    }));
    const actions=el('div','game-actions');
    const jobHint='“'+q.old+'” shows '+q.jobs.find(j=>j[0]===q.job)[1]+'.';
    const wordHint='Try “'+q.change+'” to show '+q.purpose+'.';
    const hint=button('outline-btn','Hint',()=>help(job!==q.job?jobHint:wordHint));
    const check=button('primary-btn','Check verbs',()=>{
      const result=checkVerb(q,job,word);
      if (result.correct) { done(); return; }
      check.disabled=true;
      help(result.miss==='job'?jobHint:wordHint,true);
    });
    function paint() {
      feedback.textContent='';
      [...jobList.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(q.jobs[i][0]===job)));
      [...words.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(q.options[i]===word)));
      preview.textContent=template.replace('*',word || '___');
      check.disabled=!checkVerb(q,job,word).ready;
    }
    actions.append(hint,check);
    paint();
    present('verb',el('h3','english-question','What does “'+q.old+'” show?'),original,jobList,
      el('h3','english-question','Swap the verb to show '+q.purpose+'.'),preview,words,feedback,actions);
  }

  let beds=q.cards.map(()=>null),active=0;
  const history=[];
  const leaf=el('div','pg-leaf');
  leaf.setAttribute('aria-live','polite');
  const garden=el('div','pg-garden');
  const detailLists=[];
  const plantButtons=[];
  function change(i,bed) {
    history.push({beds,active});
    beds=[...beds];
    beds[i]=bed;
    active=bed===null?i:beds.indexOf(null);
    paint();
  }
  for (const [i,bed] of q.beds.entries()) {
    const plot=el('section','pg-bed');
    const plant=button('pg-plant',bed.heading,()=>change(active,i));
    plant.append(el('small','',bed.start));
    plantButtons.push(plant);
    const list=el('div','pg-details');
    detailLists.push(list);
    plot.append(plant,list);
    garden.append(plot);
  }
  const actions=el('div','game-actions');
  const undo=button('outline-btn','Undo',()=>{
    if (!history.length) return;
    ({beds,active}=history.pop());
    paint();
  });
  function clue(i) {
    const c=q.cards[i];
    return '“'+c.text+'” belongs under '+q.beds[c.bed].heading+'.';
  }
  const hint=button('outline-btn','Hint',()=>{
    const i=active>=0?active:q.cards.findIndex((c,j)=>c.bed!==beds[j]);
    help(i<0?'Each paragraph stays on one topic. Tap Check.':clue(i));
  });
  const check=button('primary-btn','Check',()=>{
    const result=checkBeds(q,beds);
    if (result.correct) { editVerb(); return; }
    // Lift only the first misplaced card so a child keeps other work.
    change(result.miss,null);
    help('Try the lifted card again. '+clue(result.miss),true);
  });
  function paint() {
    feedback.textContent='';
    const count=beds.filter(b=>b!==null).length;
    leaf.replaceChildren(el('small','',q.title+' · '+count+'/4 planted'),
      el('strong','',active>=0?q.cards[active].text:'Check your paragraphs.'));
    detailLists.forEach((list,j)=>{
      list.replaceChildren();
      plantButtons[j].disabled=active===-1;
      beds.forEach((bed,i)=>{
        if (bed!==j) return;
        const b=button('pg-lift',q.cards[i].text,()=>change(i,null));
        b.setAttribute('aria-label','Lift: '+q.cards[i].text);
        list.append(b);
      });
    });
    undo.disabled=!history.length;
    check.disabled=!checkBeds(q,beds).ready;
  }
  actions.append(undo,hint,check);
  paint();
  const guide=q.practice?'A paragraph groups details about one topic. Tap a heading for each card. Tap a planted line to lift it.':
    'Tap a heading to plant the card. Tap a planted line to move it.';
  present('plant',el('p','english-coach',guide),leaf,garden,feedback,actions);
}

export function mountParagraphGarden(host,options={}) {
  return mountBook(host,options,{game:'paragraph-garden',title:'Paragraph Garden',draw:paragraphRound,play,review});
}
