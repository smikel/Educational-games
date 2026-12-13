// Year 6. All positions are counts of equal intervals, never rounded pixels.
const pick=(values,rng)=>values[Math.floor(rng()*values.length)];
const name=([n,d])=>n+'/'+d;
const letters=['A','B','C'];
const relations=['Before B','Same tick','After B'];
const partsFor=(q,d)=>q.cards.map(([n,b])=>n*d/b);
const total=(q,values)=>values.reduce((sum,n,i)=>sum+(q.actions[i]==='Use'?-n:n),0);

function line(cards,parts,practice=false) {
  return {kind:'line',cards,parts,practice};
}
function recipe(food,cards,actions,choices) {
  return {kind:'recipe',food,cards,actions,choices};
}

export function makeFractionRound6(rng=Math.random) {
  return [
    line([[3,4],[1,2],[1,4]],8,true),
    line(pick([[[1,2],[1,4],[1,3]],[[1,3],[1,2],[1,4]],
      [[3,4],[2,3],[1,2]],[[2,3],[3,4],[1,2]]],rng),12),
    line(pick([[[3,6],[2,4],[2,3]],[[2,3],[4,6],[1,4]],
      [[2,4],[1,2],[1,3]],[[1,3],[2,6],[3,4]]],rng),12),
    pick([recipe('milk',[[1,3],[1,4]],['Start','Add'],[4,6,12]),
      recipe('oats',[[1,2],[1,6]],['Start','Add'],[4,6,8]),
      recipe('milk',[[1,4],[2,3]],['Start','Add'],[4,6,12])],rng),
    pick([recipe('juice',[[5,6],[1,2]],['Start','Use'],[4,6,8]),
      recipe('oats',[[7,8],[1,4]],['Start','Use'],[6,8,12])],rng),
    pick([recipe('flour',[[1,2],[1,4],[1,3]],['Start','Add','Use'],[6,8,12]),
      recipe('juice',[[1,3],[1,2],[1,6]],['Start','Add','Use'],[6,8,10]),
      recipe('flour',[[2,3],[1,4],[1,6]],['Start','Add','Use'],[6,8,12])],rng)
  ];
}

function commonParts(q) {
  return q.choices.find(d=>partsFor(q,d).every(Number.isInteger));
}

function reason(q) {
  const [a,b,c]=partsFor(q,q.parts);
  const sorted=[a,b,c].map((n,i)=>({n,f:name(q.cards[i])})).sort((m,n)=>m.n-n.n);
  const chain=sorted.map(({n,f},i)=>(i===0?'':n===sorted[i-1].n?' = ':' < ')+f).join('');
  return 'A, B and C sit at jumps '+a+', '+b+' and '+c+'. '+
    (a===b?'A and B share a tick. ':'A is '+Math.abs(a-b)+' '+(Math.abs(a-b)===1?'jump':'jumps')+
    (a<b?' before':' after')+' B. ')+chain+'.';
}

function recipeResult(q) {
  const d=commonParts(q);
  const counts=partsFor(q,d);
  const statement=counts.map((n,i)=>(!i?'':q.actions[i]==='Add'?' + ':' − ')+n+'/'+d).join('');
  return 'Use '+d+' equal parts per cup. '+statement+' = '+total(q,counts)+'/'+d+' cup.';
}

export function checkFractions6(q,{parts,values,relation,gap}) {
  const isLine=q.kind==='line';
  if (isLine ? parts!==q.parts : !q.choices.includes(parts)) return {ok:false,message:'Choose the number of equal parts.'};
  const wanted=partsFor(q,parts);
  const invalid=wanted.findIndex(n=>!Number.isInteger(n));
  if (invalid>=0) return {ok:false,message:name(q.cards[invalid])+' needs a fraction of a piece. Try a different number of parts per cup.'};
  if (!Array.isArray(values) || values.length!==wanted.length+(isLine?0:1)) return {ok:false,message:'Finish every card.'};
  const wrong=wanted.findIndex((n,i)=>values[i]!==n);
  if (wrong>=0) {
    const [n,d]=q.cards[wrong];
    return {ok:false,message:'Check '+name(q.cards[wrong])+'. Divide '+parts+' by '+d+
      (n===1?' to get one part.':', then take '+n+' of those groups.')};
  }
  if (isLine) {
    const [a,b]=wanted;
    if (relation!==relations[Math.sign(a-b)+1]) return {ok:false,message:'All three pins fit. Is A to the left of B, together with B or to the right?'};
    if (gap!==Math.abs(a-b)) return {ok:false,message:'Count the jumps between A and B, not the tick marks. At the same spot there are zero jumps.'};
  } else if (values.at(-1)!==total(q,wanted)) {
    return {ok:false,message:'Your cup amounts fit. Add what goes in and subtract what you use. Keep the same size pieces.'};
  }
  return {ok:true};
}

function showLine(scene,q,values) {
  const d=q.parts;
  const x=n=>18+288*n/d;
  const colour=['#9c3b32','#315e9c','#236448'];
  const points=values.map((n,i)=>n==null?null:{n,i,x:x(n),y:14+i*24}).filter(Boolean);
  const ticks=Array.from({length:d+1},(_,n)=>
    '<path d="M'+x(n)+' 80v10" stroke="#2c4f42" stroke-width="2"/>'+
    '<text x="'+x(n)+'" y="108">'+(n===0?'0':n===d?'1':n*2===d?'1/2':'')+'</text>').join('');
  const drops=points.map(p=>'<path d="M'+p.x+' 84V'+p.y+'" stroke="'+colour[p.i]+'" stroke-width="2"/>').join('');
  const pins=points.map(p=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="11" fill="'+colour[p.i]+'"/>'+
    '<text x="'+p.x+'" y="'+(p.y+5)+'" fill="white">'+letters[p.i]+'</text>').join('');
  scene.innerHTML='<svg viewBox="0 0 324 114" aria-hidden="true"><g text-anchor="middle" font-family="system-ui,sans-serif" font-weight="750" font-size="16" fill="#1e4838">'+
    '<path d="M18 84H306" stroke="#2c4f42" stroke-width="3"/>'+ticks+drops+pins+'</g></svg>';
  scene.setAttribute('aria-label','From zero to one in '+d+' equal jumps. '+
    points.map(p=>letters[p.i]+' at jump '+p.n).join('. '));
}

const recipePrompt=q=>q.actions.length===3?'Finish the recipe.':q.actions[1]==='Add'?'Mix two amounts.':'How much is left?';
function story(q) {
  if (q.kind==='line') return q.practice?
    'One whole is 8 jumps. A is 3/4: 8 ÷ 4 × 3 = 6 jumps. Tap 6, 4, 2. A is 2 jumps after B.':
    'One whole is '+q.parts+' equal jumps. Place each fraction by counting from zero.';
  return q.cards.map((f,i)=>(!i?'Start with ':q.actions[i]==='Add'?'Add ':'Use ')+name(f)+' cup'+
    (!i?' of '+q.food:q.actions[i]==='Add'?' more':'')+'.').join(' ')+' How much now?';
}
function hint(q) {
  if (q.kind==='line') return 'Divide '+q.parts+' by the bottom number. Multiply by the top number. Equal fractions share a tick.';
  return 'Find a number that every bottom number divides into exactly. Rename each amount using those equal parts.';
}

export function renderFraction6(q,update,{element,button,optionsGroup}) {
  const isLine=q.kind==='line';
  const board=element('div','y3-board fl-board');
  const scene=element('div','fl-scene');
  scene.setAttribute('role','img');
  const title=text=>element('div','fl-label',text);
  const label=i=>isLine?letters[i]+' · '+name(q.cards[i]):
    i===q.cards.length?'Now':q.actions[i]+' '+name(q.cards[i]);
  const slots=element('div','fl-slots '+(isLine?'fl-line':'fl-recipe'));
  const keypad=element('div','fl-pad');
  keypad.setAttribute('role','group');
  keypad.setAttribute('aria-label',isLine?'Jumps from zero':'Equal parts of a cup');
  const status=element('div','fl-label');
  status.setAttribute('role','status');
  const panel=element('div','fl-panel');
  const reasonBox=element('div','fl-proof');
  const question=title('Where is A compared with B?');
  question.tabIndex=-1;
  let parts,active=0,relation,gap;
  const values=Array(q.cards.length+(isLine?0:1)).fill(null);
  const cards=values.map((_,i)=>{
    const tile=button('',()=>{active=i;refresh();});
    tile.setAttribute('aria-label',label(i));
    const strip=element('span','fl-strip');
    strip.setAttribute('aria-hidden','true');
    const count=element('strong','');
    tile.append(element('span','',label(i)));
    if (!isLine) tile.append(strip);
    tile.append(count);
    return {tile,strip,count};
  });
  slots.append(...cards.map(c=>c.tile));
  const clear=button('Clear',()=>start(parts));
  const instruction=element('div','fl-instruction');
  instruction.append(status,clear);
  board.append(element('div','fl-story',story(q)));
  if (isLine) board.append(scene);
  else board.append(title('Split one cup into equal parts. Change the split if a pour won’t fit.'),
    optionsGroup('Parts in one cup',q.choices,String,d=>{if (d!==parts) start(d);}));
  panel.append(slots,instruction,keypad,reasonBox);
  panel.hidden=!isLine;
  board.append(panel);

  function start(d) {
    parts=d;
    active=0;
    values.fill(null);
    keypad.style.setProperty('--keys',parts===6?3:parts===10?5:4);
    keypad.replaceChildren(...Array.from({length:d},(_,i)=>button(String(i+1),()=>{
      values[active]=i+1;
      const next=values.indexOf(null);
      if (next>=0 || isLine) active=next;
      refresh();
      if (isLine && next<0) {
        question.focus({preventScroll:true});
        if (scene.getBoundingClientRect().top<76) scene.scrollIntoView({block:'start'});
      }
    })));
    cards.forEach(({strip})=>{
      if (!isLine) strip.replaceChildren(...Array.from({length:d},()=>element('i','')));
    });
    if (isLine) {
      relation=gap=undefined;
      reasonBox.replaceChildren(question,
        optionsGroup('Position of A',relations,String,v=>{relation=v;refresh();}),
        title('How many jumps apart?'),
        optionsGroup('Gap in jumps',[0,1,2,3],String,v=>{gap=v;refresh();}));
    }
    panel.hidden=false;
    refresh();
  }
  function refresh() {
    const complete=values.every(n=>n!==null);
    cards.forEach(({tile,strip,count},i)=>{
      const current=values[i];
      count.textContent=(current??'?')+'/'+parts;
      tile.setAttribute('aria-pressed',String(active===i));
      tile.setAttribute('aria-description',current===null?'Not set':current+' of '+parts);
      if (!isLine) Array.from(strip.children).forEach((piece,j)=>piece.classList.toggle('fl-filled',j<current));
    });
    if (isLine) {
      showLine(scene,q,values);
      // Keep the line in view for the comparison, including on short phones.
      keypad.hidden=active<0;
      reasonBox.hidden=active>=0;
    }
    if (active<0 || (!isLine && complete)) status.textContent='Tap a card to edit.';
    else if (isLine) status.textContent='Enter jumps for '+letters[active]+'.';
    else if (active===0 && q.actions.length===2 && q.actions[1]==='Add') {
      status.textContent='For '+name(q.cards[0])+' cup, divide '+parts+' by '+q.cards[0][1]+'.';
    } else status.textContent=label(active)+': how many parts?';
    clear.disabled=values.every(n=>n===null);
    update(complete && (!isLine || active<0 && relation!==undefined && gap!==undefined));
  }
  if (isLine) start(q.parts);
  return {
    board,prompt:isLine?'Plot three fractions.':recipePrompt(q),
    tip:hint(q),why:isLine?reason(q):recipeResult(q),
    check:()=>checkFractions6(q,{parts,values,relation,gap})
  };
}
