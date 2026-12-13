import {bookRound,mountBook,shuffle} from './english-year3-book.mjs';

// Two clear one-syllable parts avoid imposing an arbitrary school dictionary
// division on variable pronunciations. The new compound keeps one part.
// Last fields: covered sentence, common word and in-context homophone pair.
const lists=[
  [
    ['Wet weather','rain coat','ai','the vowel in day','oa','in',
      'rain bow','snow','flake','A colourful ___ curved over the hill.',
      'I _ _ the rainbow.','could','see','sea'],
    ['Break time','play ground','ay','the vowel in day','ou','gr',
      'play time','sand','pit','The bell rang for ___.',
      'We _ _ balls for playtime.','have','two','too','to'],
    ['Shell hunt','sea shore','ea','the vowel in me','sh','or',
      'sea shell','rock','pool','I held a pink ___ to my ear.',
      'The seashell _ _ the rock.','was','by','buy']
  ],
  [
    ['Bright smile','tooth brush','th','the first sound in thin','sh','oo',
      'tooth paste','hair','cut','Squeeze some ___ onto the brush.',
      'I _ _ where the toothpaste is.','should','know','no'],
    ['Fish tank','star fish','sh','the first sound in shop','ar','st',
      'gold fish','star','light','An orange ___ swam around the tank.',
      'The goldfish _ _ pets.','are','their','there'],
    ['Picnic bell','lunch box','ch','the first sound in chip','un','bo',
      'lunch time','book','shop','We opened the picnic basket at ___.',
      'Our class _ _ hour for lunch.','has','one','won']
  ],
  [
    ['Bedtime','night fall','igh','the vowel in kite','ll','fa',
      'night light','sun','set','The little ___ beside my bed glowed.',
      'I _ _ a story by my nightlight.','will','write','right'],
    ['Owl watch','moon beam','oo','the vowel in blue','ea','on',
      'moon light','bird','song','Pale ___ lit the path after dark.',
      'We _ _ an owl in the moonlight.','can','hear','here'],
    ['Reading nook','book shelf','oo','the vowel in good','sh','el',
      'book case','cup','cake','We put the stories in a wooden ___.',
      'I _ _ books in the bookcase.','found','four','for']
  ]
];

function makePage([title,base,letters,sound,a,b,next,c,d,context,line,common,word,...other],group,rng) {
  const parts=base.split(' '),source=parts.join(''),cut=parts[0].length;
  const pieces=next.split(' ');
  return {
    title,parts,source,cut,letters,sound,pieces,context,common,word,
    breaks:shuffle([cut-1,cut,cut+1],rng),sounds:shuffle([letters,a,b],rng),
    tiles:shuffle([...pieces,c,d],rng),homophones:shuffle([word,...other],rng),
    phrase:line.split('_')
  };
}

export function wordBuildersRound(year,rng=Math.random) {
  return bookRound(year,lists,makePage,rng);
}

export function checkSplit(q,cut,letters) {
  if (!q.breaks.includes(cut) || !q.sounds.includes(letters)) return {ready:false,correct:false};
  if (cut!==q.cut) return {ready:true,correct:false,miss:'cut'};
  return letters===q.letters?{ready:true,correct:true}:{ready:true,correct:false,miss:'sound'};
}

export function checkBlend(q,tiles) {
  if (!Array.isArray(tiles) || tiles.length!==2 || tiles[0]===tiles[1] ||
      !q.pieces.every((_,i)=>q.tiles.includes(tiles[i]))) return {ready:false,correct:false};
  const miss=q.pieces.findIndex((text,i)=>tiles[i]!==text);
  return miss<0?{ready:true,correct:true}:{ready:true,correct:false,miss};
}

export function checkWriting(q,answers) {
  const keys=[q.common,q.word];
  if (!Array.isArray(answers) || answers.length!==2 ||
      !keys.every((_,i)=>typeof answers[i]==='string' && /^[a-z]{1,8}$/i.test(answers[i]))) {
    return {ready:false,correct:false};
  }
  const miss=keys.findIndex((word,i)=>answers[i].toLowerCase()!==word);
  return miss<0?{ready:true,correct:true}:{ready:true,correct:false,miss};
}

function sentence(q,el,second=q.word) {
  const p=el('p','wb-line');
  p.append(q.phrase[0],el('mark','',q.common),q.phrase[1],el('mark','',second),q.phrase[2]);
  return p;
}
function review(q,{el}) {
  const page=el('article','wb-page');
  page.append(el('h3','english-question',q.title),
    el('p','wb-model',q.parts.join(' + ')+' → '+q.source),
    el('p','','In '+q.source+', '+q.letters+' spells '+q.sound+'.'),
    el('p','wb-model',q.pieces.join(' + ')+' → '+q.pieces.join('')),
    el('p','',q.context.replace('___',q.pieces.join(''))),sentence(q,el));
  return page;
}

function play(q,{el,button,present,feedback,help,done}) {
  const heading=text=>el('h3','english-question',text);
  function group(values,name,choose) {
    const box=el('div','wb-options '+name);
    values.forEach((text,i)=>box.append(button('wb-tile',text,()=>choose(i))));
    return box;
  }
  function select(box,i) {
    [...box.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
    feedback.textContent='';
  }
  function split() {
    let cut=null,letters=null;
    const opts=q.breaks.map(i=>q.source.slice(0,i)+' | '+q.source.slice(i));
    const cuts=group(opts,'wb-cuts',i=>{
      cut=q.breaks[i];
      select(cuts,i);
      ready();
    });
    const sounds=group(q.sounds,'wb-sounds',i=>{
      letters=q.sounds[i];
      select(sounds,i);
      ready();
    });
    const cutTip='Keep the first syllable together: '+q.parts[0]+'.';
    const soundTip='Find “'+q.letters+'” for '+q.sound+'.';
    const check=button('primary-btn','Check',()=>{
      const result=checkSplit(q,cut,letters);
      if (result.correct) { blend(); return; }
      check.disabled=true;
      help(result.miss==='cut'?cutTip:soundTip,true);
    });
    function ready() { check.disabled=!checkSplit(q,cut,letters).ready; }
    const actions=el('div','game-actions');
    actions.append(button('outline-btn','Hint',()=>help(cut!==q.cut?cutTip:soundTip)),check);
    ready();
    const nodes=[heading('Split '+q.source+' into two syllables.')];
    if (q.practice) nodes.push(el('p','english-coach','A syllable is a beat in a word. Try sun | set. Each half here has one beat.'));
    present('split',...nodes,cuts,heading('Which letters spell '+q.sound+'?'),sounds,feedback,actions);
  }

  function blend() {
    const tiles=[];
    const live=el('p','wb-model');
    live.setAttribute('aria-live','polite');
    const choices=group(q.tiles,'wb-tray',i=>{
      if (tiles.length<2) { tiles.push(q.tiles[i]); paint(); }
    });
    const undo=button('outline-btn','Undo',()=>{ tiles.pop(); paint(); });
    const hint=button('outline-btn','Hint',()=>help('The word starts with '+q.pieces[0]+' and ends with '+q.pieces[1]+'.'));
    const check=button('primary-btn','Check',()=>{
      const result=checkBlend(q,tiles);
      if (result.correct) { meaning(); return; }
      tiles.splice(result.miss);
      paint();
      help('Try “'+q.pieces[result.miss]+'” for syllable '+(result.miss+1)+'.',true);
    });
    function paint() {
      feedback.textContent='';
      live.textContent=q.context.replace('___',tiles.join('')+(tiles.length<2?'___':''));
      [...choices.children].forEach((b,i)=>b.disabled=tiles.length===2 || tiles.includes(q.tiles[i]));
      undo.disabled=tiles.length===0;
      check.disabled=tiles.length!==2;
    }
    paint();
    const actions=el('div','game-actions');
    actions.append(undo,hint,check);
    present('blend',el('p','wb-result',q.parts.join(' + ')+' → '+q.source+'. Here '+q.letters+' spells '+q.sound+'.'),
      heading('Tap two syllables in order to build a new word.'),live,choices,feedback,actions);
  }

  function meaning() {
    const text=sentence(q,el,'___');
    const words=group(q.homophones,'wb-pairs',i=>{
      if (q.homophones[i]===q.word) { remember(); return; }
      words.children[i].disabled=true;
      help('These words sound alike. Use “'+q.word+'” for this meaning.',true);
    });
    present('meaning',el('p','wb-result',q.context.replace('___',q.pieces.join(''))),
      heading('Same sound, different spelling. Which word fits?'),text,words,feedback,
      button('outline-btn','Hint',()=>help('Read the whole line. Choose “'+q.word+'” here.')));
  }

  function remember() {
    present('remember',heading('Look at the two marked words.'),sentence(q,el),
      el('p','english-coach','Remember both spellings. Cover them when you’re ready.'),
      button('primary-btn','Cover both words',write));
  }

  function write() {
    let active=0;
    const answers=['',''];
    const form=el('div','wb-write');
    const line=el('div','wb-write-line');
    const slots=[0,1].map(i=>button('wb-slot','',()=>{ active=i; paint(); }));
    line.append(q.phrase[0],slots[0],q.phrase[1],slots[1],q.phrase[2]);
    const keys=el('div','wb-keys');
    function letter(key) {
      if (answers[active].length>=8) return;
      answers[active]+=key;
      paint();
    }
    for (const key of 'abcdefghijklmnopqrstuvwxyz') keys.append(button('wb-key',key,()=>letter(key)));
    function erase() { answers[active]=answers[active].slice(0,-1); paint(); }
    const remove=button('wb-erase','Erase',erase);
    const clear=button('wb-erase','Clear word',()=>{ answers[active]=''; paint(); });
    keys.append(remove,clear);
    const look=button('outline-btn','Look again',()=>help(q.common+' · '+q.word));
    const check=button('primary-btn','Check spelling',()=>{
      const result=checkWriting(q,answers);
      if (result.correct) { done(); return; }
      active=result.miss;
      paint();
      check.disabled=true;
      help('Check word '+(active+1)+'. It starts with “'+[q.common,q.word][active][0]+'”.',true);
    });
    function paint() {
      feedback.textContent='';
      slots.forEach((b,i)=>{
        b.textContent=answers[i] || '___';
        b.setAttribute('aria-label','Word '+(i+1)+': '+(answers[i] || 'blank'));
        b.setAttribute('aria-pressed',String(active===i));
      });
      remove.disabled=clear.disabled=!answers[active];
      check.disabled=!checkWriting(q,answers).ready;
    }
    const actions=el('div','game-actions');
    actions.append(look,check);
    form.addEventListener('keydown',event=>{
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (/^[a-z]$/i.test(event.key)) letter(event.key.toLowerCase());
      else if (event.key==='Backspace') erase();
      else if (event.key==='ArrowRight' || event.key==='ArrowLeft') {
        active=event.key==='ArrowRight'?1:0;
        slots[active].focus();
        paint();
      } else return;
      event.preventDefault();
    });
    form.append(line,keys,feedback,actions);
    paint();
    present('write',heading('Tap a gap, then spell the word.'),form);
    slots[0].focus({preventScroll:true});
  }
  split();
}

export function mountWordBuilders(host,options={}) {
  return mountBook(host,options,{game:'word-builders',title:'Word Builders',draw:wordBuildersRound,play,review});
}
