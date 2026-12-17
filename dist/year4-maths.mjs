// Year 4 challenges: number lines beyond one, elapsed time and map navigation.
// Data builders are DOM-free. Context comes only from the selected level and RNG.
const sample = (array, rng) => array[Math.floor(rng() * array.length)];
function mix(items, rng) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor((i + 1) * rng());
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
const fr = (n,d) => n + '/' + d;
const mixed = (n,d) => '1 ' + fr(n,d);
const fractionLabel = (n,d) => n%d ? (n>=d ? Math.floor(n/d)+' ' : '')+fr(n%d,d) : String(n/d);
const fractionSizes = [2,3,4,5,6,8,10,12];
const smallFractions = fractionSizes.flatMap(d=>Array.from({length:d-1},(_,i)=>[i+1,d]));
// A reversed drawing is not a new pair. Deterministically alternate which
// side the larger value appears on while keeping mathematically equal pairs.
const properPairs = smallFractions.flatMap(([a,b],i)=>smallFractions.slice(i+1)
  .map(([c,d])=>(a+c+b+d)%2?[c,d,a,b]:[a,b,c,d]));
const mixedPairs = properPairs.map(([a,b,c,d])=>[a+b,b,c+d,d]);
const sumParts = fractionSizes.flatMap(d=>Array.from({length:d-1},(_,i)=>i+1).flatMap(a=>
  Array.from({length:d-a-1},(_,i)=>i+a+1).map(b=>[a,b,d])));


export function makeFractionRound4(rng = Math.random) {
  const [goal, parts] = sample([[2,3],[3,4],[2,5],[3,5],[4,5]], rng);
  const [a,b] = sample([[1,3],[1,4],[3,4],[1,5],[2,5],[4,5]], rng);
  const fifths = sample([1,2,3,4], rng);
  const d = sample([3,4,5],rng);
  const n = sample([1,d-1],rng);
  const k = sample([1,3],rng);
  const comparison = pool => {
    const [a,b,c,d] = sample(pool,rng);
    const answer = a*d===c*b?'Equal':a*d>c*b?'Left':'Right';
    return {kind:'compare-fractions',a,b,c,d,answer,options:['Left','Equal','Right']};
  };
  const [s,t,denominator] = sample(sumParts,rng);
  const hundredths = 1 + Math.floor(rng()*99);
  const decimalFromHundredths = n => (n/100).toFixed(2);

  return [
    {kind:'line-up', practice:true, goal:1, parts:2, d:4, answer:2},
    {kind:'line-up', goal, parts, d:parts * 2, answer:goal * 2},
    {kind:'equivalent', n:a, d:b, answer:fr(a*2,b*2),
      options:mix([fr(a,b*2), fr(a*2,b*2), fr(a*2+1,b*2)],rng)},
    {kind:'decimal', n:fifths, d:5, answer:'0.' + fifths*2,
      options:mix(['0.' + fifths, '0.' + fifths*2, '0.' + (fifths*2+1)],rng)},
    {kind:'mixed-read', n, d, answer:mixed(n,d),
      options:mix([mixed(n,d), mixed(d-n,d), fr(n,d)],rng)},
    {kind:'mixed-hop', n:k, d:4, answer:4 + k},
    comparison(properPairs),
    comparison(mixedPairs),
    {kind:'sum-fractions', a:s,b:t,d:denominator,answer:fractionLabel(s+t,denominator),
      options:mix([s+t,s+t-1,s+t+1].map(n=>fractionLabel(n,denominator)),rng)},
    {kind:'decimal-hundredths', n:hundredths,d:100,answer:decimalFromHundredths(hundredths),
      options:mix([hundredths,hundredths-1,hundredths+1].map(decimalFromHundredths),rng)}
  ];
}

// All times are minutes since midnight. Prompts stay within one day.
export const stamp = t => (Math.floor(t / 60) % 12 || 12) + ':' + String(t % 60).padStart(2,'0') +
  (t >= 720 ? ' pm' : ' am');
export const duration = mins => {
  const h = Math.floor(mins/60), m = mins % 60;
  return (h ? h + ' h' : '') + (h && m ? ' ' : '') + (m ? m + ' min' : '');
};
export function makeClockRound4(rng = Math.random) {
  const passage = (start, end, activity, practice = false) => {
    const length = end - start;
    return {kind:'elapsed', start, end, activity, practice, answer:duration(length),
      options:mix([length, length + 10, length - 10].map(duration), rng)};
  };
  // The scenarios vary by clock readings and time intervals, not by swapping
  // labels or answer choices. Retain the original introductory difficulty.
  const minute = (anchor, min, max) => sample([anchor, ...Array.from({length:max-min+1},(_,i)=>min+i).filter(n=>n!==anchor)],rng);
  const start = sample([9,8,10,13,14,15,16],rng) * 60 + minute(35,30,50);
  const total = minute(75,61,299);
  const arrive = 720 - minute(10,5,40);
  const stay = minute(Math.max(25,721-arrive),721-arrive,55);
  const finish = sample([10,9,11,13,14,15,16,17],rng)*60 + minute(5,1,20);
  const trip = minute(25,21,59);
  return [
    passage(8*60 + 50, 9*60 + 15, 'Bunny’s swim', true),
    passage(start, start + minute(30,30,58), 'the art club'),
    {kind:'convert', length:total, answer:duration(total),
      options:mix([total, total-10, total+60].map(duration),rng)},
    {kind:'advance', start:arrive, end:arrive+stay, length:stay, answer:stamp(arrive+stay)},
    {kind:'reverse', start:finish-trip, end:finish, length:trip, answer:stamp(finish-trip),
      options:mix([finish-trip, finish+trip, finish-trip+15].map(stamp),rng)},
    passage(660 + minute(5,5,55), 720 + minute(30,5,55), 'the picnic')
  ];
}

const columns = 'ABCD';
const cell = (c,r) => columns[c] + (r+1);
const point = s => [columns.indexOf(s[0]), Number(s[1])-1];
const allCells = Array.from({length:16}, (_, i) => cell(i%4,3-Math.floor(i/4)));
const direction = (delta, axis) => axis === 0 ? delta > 0 ? 'east' : 'west' : delta > 0 ? 'north' : 'south';
export function distance(start, end) {
  const [x,y] = point(start), [u,v] = point(end);
  return Math.abs(x-u) + Math.abs(y-v);
}
export function makeMapRound(rng = Math.random) {
  const names = mix(allCells,rng);
  function move(missing) {
    const start = sample(allCells,rng);
    const [x,y] = point(start);
    const dx = (x < 2 ? 1 : -1) * (missing ? 1 : 2);
    const dy = y < 2 ? 1 : -1;
    const horizontal = Math.abs(dx) + ' ' + direction(dx,0);
    const vertical = '1 ' + direction(dy,1);
    const [first,second] = mix([horizontal,vertical],rng);
    const end = cell(x+dx,y+dy);
    return missing ? {kind:'missing', start, end, first, answer:second.slice(2),
      options:mix(['north','east','south','west'],rng)}
      : {kind:'follow', start, first, second, answer:end};
  }
  // Rotate/reflect a known-solvable board, preserving two corner-to-corner paths.
  const flipX = rng() < 0.5, flipY = rng() < 0.5;
  const tile = (x,y) => cell(flipX ? 3-x : x, flipY ? 3-y : y);
  return [
    {kind:'dig', practice:true, answer:'B2'},
    {kind:'read-map', tree:names[0], tent:names[1], answer:names[0],
      options:mix(names.slice(0,4),rng)},
    {kind:'dig', answer:sample(allCells.filter(s => s !== 'B2'),rng)},
    move(false), move(true),
    {kind:'path', start:tile(0,0), end:tile(3,3), ponds:[tile(1,1),tile(2,2)], length:6}
  ];
}

export function renderFraction4(q, change, ui) {
  const {element, button, trail, optionsGroup} = ui;
  const board = element('div','y3-board y4-board');
  let prompt, tip, why, value = null;
  const lane = (label,d,n,extent=1) => {
    const box = element('div','y4-line');
    box.append(element('span','y3-label',label),trail(d*extent,n,label + '. ',extent));
    return box;
  };
  if (q.kind === 'line-up' || q.kind === 'mixed-hop') {
    const pair = q.kind === 'line-up';
    if (pair) {
      const goal = fr(q.goal,q.parts);
      prompt = 'Match the top bunny’s distance.';
      board.append(lane('Target: ' + goal,q.parts,q.goal));
      tip = 'Each top space is split into two below it. Count two small hops for each large hop.';
      why = goal + ' and ' + fr(q.answer,q.d) + ' land at the same point.';
    } else {
      prompt = 'Hop to ' + mixed(q.n,q.d) + ' on the trail.';
      tip = 'Count ' + q.d + ' hops for one whole. Now hop the extra quarters.';
      why = q.d + ' quarters make 1. ' + q.n + ' more gives ' + mixed(q.n,q.d) + '.';
    }
    const scene = element('div','y4-moving');
    scene.setAttribute('aria-live', 'polite');
    const row = element('div','y3-row');
    const max = pair ? q.d : 2*q.d;
    value = 0;
    function hopBy(n) {
      value = Math.max(0,Math.min(max,value+n));
      scene.replaceChildren(lane('Your hops: ' + fr(value,q.d), q.d, value, pair ? 1 : 2));
      back.disabled = value === 0;
      hop.disabled = value === max;
      change(value > 0);
    }
    const back = button('← Back', () => hopBy(-1)), hop = button('Hop →', () => hopBy(1));
    row.append(back, hop);
    board.append(scene, row);
    if (q.practice) board.append(element('p','y3-coach','One half is two quarters. Tap Hop twice to line up the bunnies, then Check.'));
    hopBy(0);
  } else {
    if (q.kind === 'compare-fractions') {
      const left = fractionLabel(q.a,q.b), right = fractionLabel(q.c,q.d);
      const extent = q.a>=q.b ? 2 : 1;
      prompt = 'Which distance is greater, or are they equal?';
      const comparison = element('div','y4-lessons');
      comparison.append(
        lane('Left: '+left,q.b,q.a,extent),
        lane('Right: '+right,q.d,q.c,extent));
      board.append(comparison);
      tip = 'Compare where each trail ends. A larger bottom number makes each step smaller.';
      why = left + (q.answer==='Equal'?' and '+right+' reach the same spot.':
        q.answer==='Left'?' reaches farther than '+right+'.': ' finishes before '+right+'.');
    } else if (q.kind === 'sum-fractions') {
      const left=fr(q.a,q.d), right=fr(q.b,q.d);
      prompt = 'What is '+left+' + '+right+'?';
      board.append(lane('First distance: '+left,q.d,q.a),lane('Second distance: '+right,q.d,q.b));
      tip = 'The steps are the same size. Add the top numbers. '+q.d+' steps make one whole.';
      why = 'Together the trails cover '+fr(q.a+q.b,q.d)+', or '+q.answer+'.';
    } else if (q.kind === 'decimal-hundredths') {
      prompt = 'Write '+fr(q.n,100)+' as a decimal.';
      board.append(element('p','y3-coach','One whole is 100 hundredths.'));
      tip = 'The first place after the decimal point counts tenths. The second counts hundredths.';
      why = q.n+' hundredths is '+q.answer+'.';
    } else if (q.kind === 'equivalent') {
      prompt = 'Which fraction equals ' + fr(q.n,q.d) + '?';
      board.append(lane('Bunny’s trail',q.d,q.n));
      tip = 'Split every space in two. Double the number of spaces travelled and the total number of spaces.';
      why = fr(q.n,q.d) + ' = ' + q.answer + '. Each space became two smaller ones.';
    } else if (q.kind === 'decimal') {
      prompt = 'Write ' + fr(q.n,5) + ' as a decimal.';
      board.append(lane('The same distance in tenths',10,q.n*2));
      tip = 'Each fifth is two tenths. Count the shaded tenths and put that digit after the decimal point.';
      why = fr(q.n,5) + ' = ' + fr(q.n*2,10) + ' = ' + q.answer + '.';
    } else {
      prompt = 'Where is Bunny past 1?';
      board.append(lane('Two whole trails',q.d,q.d+q.n,2));
      tip = 'Start at 1, not 0. Count extra spaces after 1. Count the spaces in one whole for the bottom number.';
      why = 'One whole and ' + fr(q.n,q.d) + ' more make ' + q.answer + '.';
    }
    board.append(optionsGroup('Choose a number',q.options,String,v => {value=v;change(true);}));
  }
  return {board, prompt, tip, why, check:() => ({ok:value === q.answer, message:tip})};
}

export function renderClock4(q, change, ui) {
  const {element, button, clockFace, optionsGroup} = ui;
  const board = element('div','y3-board y3-clock y4-board');
  const pair = element('div','y4-clocks');
  const panel = (label,t) => {
    const col = element('div','y4-panel');
    col.append(element('span','y3-label',label),clockFace(t),element('strong','y4-time',stamp(t)));
    return col;
  };
  let prompt, tip, why, value;
  if (q.kind === 'elapsed') {
    prompt = 'How long was ' + q.activity + '?';
    pair.append(panel('Start',q.start),panel('Finish',q.end));
    board.append(pair);
    const nextHour = q.start - q.start%60 + 60;
    const steps = (nextHour-q.start) + ' min to ' + stamp(nextHour) + ', then ' + (q.end-nextHour) + ' min more.';
    tip = 'Count to the next hour, then add the minutes after it. One hour is 60 minutes.';
    why = steps + ' That’s ' + q.answer + '.';
    if (q.practice) board.append(element('p','y3-coach',steps + ' 10 + 15 = 25 minutes. Choose 25 min.'));
  } else if (q.kind === 'convert') {
    prompt = 'How long is ' + q.length + ' minutes?';
    const strip = element('div','y4-minutes');
    for (let n = q.length; n > 0; n -= 60) {
      strip.append(element('span','',Math.min(n,60) + ' min'));
    }
    board.append(strip);
    tip = 'Every group of 60 minutes makes an hour. Keep any leftover minutes.';
    why = q.length + ' minutes = ' + q.answer + '.';
  } else if (q.kind === 'advance') {
    prompt = 'Lunch lasts ' + q.length + ' minutes. Set the finish time.';
    let now = q.start;
    pair.setAttribute('aria-live','polite');
    const update = step => {
      now = step ? now + step : q.start;
      value = stamp(now);
      pair.replaceChildren(panel('Lunch starts',q.start), panel('Your finish',now));
      add1.disabled = now >= q.start + 60;
      add5.disabled = now > q.start + 55;
      add15.disabled = now > q.start + 45;
      change(now !== q.start);
    };
    const row = element('div','y3-row');
    const add15 = button('+15 min',() => update(15)), add5 = button('+5 min',() => update(5));
    const add1 = button('+1 min',() => update(1));
    row.append(add15,add5,add1,button('Reset',() => update(0)));
    board.append(pair,row);
    update(0);
    tip = 'Count on from the start. At noon the clock changes from am to pm. Reset if you go too far.';
    why = stamp(q.start) + ' plus ' + q.length + ' minutes lands at ' + stamp(q.end) + '.';
  } else {
    prompt = 'A bus trip took ' + q.length + ' minutes. When did it start?';
    board.append(panel('Bus arrives',q.end));
    tip = 'Count backwards from the arrival time, first to the hour, then back the remaining minutes.';
    why = stamp(q.end) + ' minus ' + q.length + ' minutes is ' + q.answer + '.';
  }
  if (q.options) {
    const opts = optionsGroup('Choose a time',q.options,String,v => {value=v;change(true);});
    opts.classList.add('y4-time-choices');
    board.append(opts);
  }
  return {board, prompt, tip, why, check:() => ({ok:value === q.answer, message:tip})};
}

// Simple original vector landmarks do not rely on the device's emoji fonts.
const pictures = {
  tree:'<path d="M15 18v10h3V18" fill="#ad7140"/><path d="M16 3 7 15h4L4 23h24l-7-8h4Z" fill="#70b47b"/>',
  camp:'<path d="M3 26 16 5l13 21Z" fill="#faca6b"/><path d="M11 26 16 15l5 11Z" fill="#b9694a"/>',
  treasure:'<path d="M4 14q0-8 7-8h10q7 0 7 8v12H4Z" fill="#f3b54f"/><path d="M4 15h24M10 6v20m12-20v20"/><rect x="13" y="13" width="6" height="6" rx="1" fill="#fff7c9"/>',
  pond:'<path d="M3 11q4 4 8 0t9 0q4 4 9 0M3 17q4 4 8 0t9 0q4 4 9 0M3 23q4 4 8 0t9 0q4 4 9 0" stroke="#277b9e" fill="none" stroke-width="2.4"/>',
  flag:'<path d="M9 28V4h17l-5 6 5 6H9" fill="#f68867"/>',
  pin:'<path d="M16 29Q-3 4 16 4T16 29Z" fill="#ea8165"/><circle cx="16" cy="13" r="3.3" fill="#fff6c7"/>'
};
function drawCell(el, key, symbol, extra = '') {
  el.textContent = '';
  if (symbol) {
    el.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true" stroke="#395643" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">' + pictures[symbol] + '</svg>';
  }
  el.setAttribute('aria-label',key + (symbol ? ', ' + symbol : '') + extra);
}
export function renderMap4(q, change, ui) {
  const {element, button, optionsGroup} = ui;
  const board = element('div','y3-board y4-map');
  const compass = element('div','y4-compass','↑ North     → East     ↓ South     ← West');
  const grid = element('div','y4-grid');
  grid.setAttribute('role','group');
  grid.setAttribute('aria-label','Treasure map. A to D from left to right. 1 to 4 from bottom to top.');
  board.append(compass,grid);
  let value, prompt, tip, why;
  const path = [q.start];
  const pathTask = q.kind === 'path';
  const selectable = !q.options;
  const cells = new Map();
  const caption = element('p','y3-coach');
  caption.setAttribute('role','status');
  grid.append(element('span',''));
  for (const c of columns) grid.append(element('span',q.practice && c === 'B' ? 'y4-highlight' : '',c));
  function landmark(id) {
    if (q.tree === id) return 'tree';
    if (q.tent === id || q.start === id) return 'camp';
    if (q.ponds?.includes(id)) return 'pond';
    if (q.end === id) return pathTask ? 'treasure' : 'flag';
    return '';
  }
  function showPath() {
    for (const [id,el] of cells) {
      const step = path.indexOf(id);
      const symbol = landmark(id);
      el.classList.toggle('y4-walked',step >= 0);
      el.classList.toggle('y4-here',path.at(-1) === id);
      drawCell(el,id,symbol,step >= 0 ? ', step ' + step : '');
      if (step > 0 && !symbol) el.textContent = step;
    }
    caption.textContent = (path.length-1) + ' of ' + q.length + ' moves. Now at ' + path.at(-1) + '.';
    value = path.at(-1);
    change(path.length > 1);
  }
  function choose(id) {
    if (pathTask) {
      if (distance(id,path.at(-1)) !== 1 || path.includes(id) || q.ponds.includes(id) || path.length > q.length) {
        caption.textContent = 'Tap the next dry square, not a diagonal. Undo a step if you’re stuck.';
        return;
      }
      path.push(id);
      showPath();
    } else {
      value = id;
      for (const [key,el] of cells) {
        el.setAttribute('aria-pressed',String(key === value));
        drawCell(el,key,key === value ? 'pin' : landmark(key));
      }
      caption.textContent = 'Your marker: ' + id + '.';
      change(true);
    }
  }
  for (let r=3; r>=0; r--) {
    grid.append(element('span',q.practice && r === 1 ? 'y4-highlight' : '',r+1));
    for (let x=0; x<4; x++) {
      const id = cell(x,r);
      const symbol = landmark(id);
      const el = selectable ? button('',() => choose(id),'y4-cell') : element('span','y4-cell');
      if (!selectable) el.setAttribute('role','img');
      else if (!pathTask) el.setAttribute('aria-pressed','false');
      if (symbol === 'pond') el.classList.add('y4-water');
      drawCell(el,id,symbol);
      grid.append(el);
      cells.set(id,el);
    }
  }
  if (q.kind === 'dig') {
    prompt = 'Mark the treasure at ' + q.answer + '.';
    tip = 'Find the letter across the top, then the number on the left. Look where they meet.';
    why = 'Column ' + q.answer[0] + ' and row ' + q.answer[1] + ' meet at ' + q.answer + '.';
    caption.textContent = q.practice ? 'Follow B down and 2 across. Tap where they meet, then Check.' : 'Tap a square to put your marker there.';
  } else if (q.kind === 'read-map') {
    prompt = 'Where is the tree?';
    tip = 'Trace up to find the letter. Trace left to find the number.';
    why = 'The tree is in column ' + q.tree[0] + ', row ' + q.tree[1] + ': ' + q.tree + '.';
  } else if (q.kind === 'follow') {
    prompt = 'From camp at ' + q.start + ', move ' + q.first + ', then ' + q.second + '.';
    tip = 'Start at the tent. Count squares you enter, not the starting square. North is up.';
    caption.textContent = 'Tap your finishing square.';
    why = q.start + ' → ' + q.first + ' → ' + q.second + ' ends at ' + q.answer + '.';
  } else if (q.kind === 'missing') {
    prompt = 'From camp, go ' + q.first + '. Which way is the flag now?';
    tip = 'After the first move, use the compass. One more step takes you to the flag.';
    why = 'From ' + q.start + ', go ' + q.first + ', then 1 ' + q.answer + ' to reach ' + q.end + '.';
  } else {
    prompt = 'Walk from camp to the chest in 6 moves. Avoid ponds!';
    tip = 'Tap a square next to the tent, then the next one. Follow the edge of the island. No diagonals.';
    why = 'You reached ' + q.end + ' by walking six steps across dry land!';
    const controls = element('div','y3-row');
    controls.append(button('Undo',() => {if (path.length > 1) path.pop(); showPath();}),
      button('Reset',() => {path.splice(1); showPath();}));
    board.append(element('p','y3-coach','Tap one square at a time. No diagonals.'),controls);
    showPath();
  }
  if (q.options) {
    const opts = optionsGroup('Choose your answer',q.options,String,v => {value=v;change(true);});
    if (q.kind === 'missing') opts.classList.add('y4-directions');
    board.append(opts);
  } else board.append(caption);
  return {board, prompt, tip, why, check:() => {
    const ok = pathTask ? value === q.end && path.length === q.length + 1 : value === q.answer;
    if (ok && q.kind === 'dig') drawCell(cells.get(value),value,'treasure');
    return {ok, message:tip};
  }};
}
