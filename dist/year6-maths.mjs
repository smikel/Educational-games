// Year 6: reason about purchases, plan around a timetable and navigate a signed plane.
import {time24} from './year5-maths.mjs';

const pick = (xs,rng) => xs[Math.floor(rng()*xs.length)];
function shuffle(items,rng) {
  const values = [...items];
  for (let i=values.length-1;i>0;i--) {
    const j = Math.floor(rng()*(i+1));
    [values[i],values[j]] = [values[j],values[i]];
  }
  return values;
}
function live(element, initial) {
  const readout = element('div','y6-readout',initial);
  readout.setAttribute('aria-live','polite');
  return readout;
}

// Integer cents throughout. The till accepts 50c as its smallest coin.
export function money(cents) {
  return '$' + (cents/100).toFixed(cents % 100 ? 2 : 0);
}
const sale = item => item.price * (100-item.off)/100;
const label = item => item.name + ' · ' + money(item.price) + '\n' + item.off + '% off';

export function makeMarketRound(rng = Math.random) {
  function till(price,practice=false) {
    const offer = {name:practice?'Daisies':'Roses',price,off:25};
    return {kind:'till',practice,offer,answer:sale(offer)};
  }
  const rounded = pick([2000,3000,4000,5000],rng);
  const estimate = {name:'Bird bath',price:rounded+pick([-50,150,-150],rng),off:10};
  const [a,b,c,d] = pick([[30,20,28,25],[40,25,35,20],[30,10,40,25],[32,25,30,10],[24,25,25,20]],rng);
  const stalls = [{name:'Creek',price:a*100,off:b},{name:'Hill',price:c*100,off:d}];
  const diff = Math.abs(sale(stalls[0])-sale(stalls[1]));
  const packs = shuffle([
    {name:'Corn',price:500,off:20}, {name:'Beans',price:800,off:25},
    {name:'Peas',price:1000,off:20}, {name:'Melons',price:1600,off:25}
  ],rng);
  const budget = pick([1250,1300,1500,1700,1850,1900],rng);
  // The four prices give six distinct totals. Choose the closest affordable pair.
  const pairs = packs.flatMap((left,i) => packs.slice(i+1).map(right => [left,right]));
  const cost = ([left,right]) => sale(left)+sale(right);
  const best = pairs.filter(pair=>cost(pair)<=budget).sort((u,v)=>cost(v)-cost(u))[0];
  const pot = pick([{price:800,off:25},{price:1000,off:20},{price:1200,off:25}],rng);
  const fee = pick([200,300,400],rng);
  const qty = pick([2,3,4,5],rng);
  const change = pick([100,150,250,350],rng);
  return [
    till(2000,true),
    till(pick([1800,2200,2600,3400],rng)),
    {kind:'estimate',offer:estimate,rounded,options:shuffle([rounded/10,rounded,rounded*9/10],rng),answer:rounded*9/10},
    {kind:'compare',stalls,options:shuffle([diff,diff+100,diff+200],rng),
      answer:stalls[sale(stalls[0])<sale(stalls[1]) ? 0 : 1].name,diff},
    {kind:'basket',packs,budget,answer:best.map(pack=>pack.name),total:cost(best)},
    {kind:'order',offer:{...pot,name:'Each pot'},fee,budget:qty*sale(pot)+fee+change,
      options:shuffle([change,change+fee,change+sale(pot)],rng),answer:qty,change}
  ];
}

export function renderMarket6(q,change,{element,button,optionsGroup}) {
  const board = element('div','y3-board y6-market');
  const priceTag = item => {
    const tag = element('div','y6-tag');
    tag.append(element('strong','',item.name),element('span','',money(item.price)),element('b','',item.off+'% off'));
    return tag;
  };
  const choices = (text,set) => {
    board.append(element('span','y3-label',text),optionsGroup(text,q.options,money,set));
  };
  let prompt,tip,why,check;
  if (q.offer) board.append(priceTag(q.offer));
  if (q.kind === 'till') {
    prompt = 'Pay the exact sale price.';
    tip = '25% is one quarter. Divide the price by four to find the saving, then take that off the price.';
    why = 'A quarter of ' + money(q.offer.price) + ' is ' + money(q.offer.price-q.answer) + '. Pay ' + money(q.answer) + '.';
    const coins = [];
    let paid = 0;
    const readout = live(element,'Paid: $0');
    const row = element('div','y3-row y6-cash');
    const edits = element('div','y3-row');
    function update() {
      paid = coins.reduce((a,b)=>a+b,0);
      readout.textContent = 'Paid: ' + money(paid);
      undo.disabled = clear.disabled = !coins.length;
      change(paid>0);
    }
    const undo = button('Undo',()=>{ coins.pop();update(); });
    const clear = button('Clear',()=>{ coins.length=0;update(); });
    for (const n of [1000,500,100,50]) {
      row.append(button(n===50?'50c':money(n),()=>{coins.push(n);update();}));
    }
    edits.append(undo,clear);
    board.append(readout,row,edits);
    if (q.practice) board.append(element('p','y3-coach','Save a quarter of $20: that’s $5. Pay $15 by tapping $10 then $5. Check your payment.'));
    update();
    check = () => ({ok:paid===q.answer,message:
      paid===q.offer.price-q.answer ? 'That’s the saving! Take it off the original price to find the payment.' :
      paid>q.answer ? 'Too much. Undo a payment and check the saving.' : 'Not quite enough. ' + tip});
  } else if (q.kind === 'estimate') {
    prompt = 'Estimate the sale price. Round the ticket to the nearest $10 first.';
    tip = 'Work out which ten dollars is closest. Find a tenth of that, then subtract it.';
    why = 'Round to ' + money(q.rounded) + '. Subtract ' + money(q.rounded/10) + ' to estimate ' + money(q.answer) + '.';
    let estimate;
    choices('About how much?',v=>{estimate=v;change(true);});
    check = () => ({ok:estimate===q.answer,message:estimate===q.rounded ? 'Good rounding. Remember the discount.' : tip});
  } else if (q.kind === 'compare') {
    prompt = 'Which stall sells the cheaper watering can?';
    tip = 'Calculate each sale price, then subtract the lower price from the higher one. A bigger discount need not mean a cheaper can.';
    why = q.stalls.map(s=>s.name+' costs '+money(sale(s))).join(', ') + '. ' + q.answer + ' saves ' + money(q.diff) + '.';
    let stall,diff;
    const ready = () => change(Boolean(stall && diff));
    const stalls = optionsGroup('Pick a stall',q.stalls,label,s=>{stall=s.name;ready();});
    stalls.classList.add('y6-offers');
    board.append(stalls);
    choices('How much cheaper?',v=>{diff=v;ready();});
    check = () => ({ok:stall===q.answer && diff===q.diff,
      message:stall===q.answer ? 'Right stall! Compare the two sale prices, not the two discounts.' : tip});
  } else if (q.kind === 'basket') {
    prompt = 'Choose two seed packs. Get as close to ' + money(q.budget) + ' as possible without going over.';
    tip = 'Work out each sale price. Try pairs starting with the dearest pack. Tap again to remove a pack.';
    why = q.answer.join(' and ') + ' cost ' + money(q.total) + ', leaving ' + money(q.budget-q.total) + '.';
    const cart = new Set();
    const shelf = element('div','y3-row y6-offers');
    const readout = live(element,'Basket: 0 of 2');
    for (const pack of q.packs) {
      const card = button(label(pack),() => {
        if (cart.has(pack)) cart.delete(pack);
        else if (cart.size<2) cart.add(pack);
        else { readout.textContent = 'Tap a selected pack to remove it first.'; return; }
        card.setAttribute('aria-pressed',String(cart.has(pack)));
        readout.textContent = 'Basket: ' + cart.size + ' of 2' + (cart.size===2?' · Tap to remove':'');
        change(cart.size===2);
      });
      card.setAttribute('aria-pressed','false');
      shelf.append(card);
    }
    board.append(shelf,readout);
    check = () => {
      const cost = [...cart].reduce((sum,p)=>sum+sale(p),0);
      return {ok:cost===q.total,message:cost>q.budget ? 'Over budget. Try swapping one pack for a cheaper one.' :
        'That pair fits, but another pair gets closer. Trade one pack and try again.'};
    };
  } else {
    prompt = 'Spend up to ' + money(q.budget) + '. Buy as many pots as possible. Allow ' + money(q.fee) + ' for delivery.';
    tip = 'Set aside the delivery fee once. Work out the sale price per pot and fit as many as possible into what remains.';
    why = q.answer + ' × ' + money(sale(q.offer)) + ' plus ' + money(q.fee) + ' delivery leaves ' + money(q.change) + '.';
    let qty = 0, left;
    const count = live(element,'0 pots');
    const row = element('div','y3-row');
    function refresh() {
      count.textContent = qty + (qty===1 ? ' pot' : ' pots');
      less.disabled = qty===0;
      more.disabled = qty===8;
      change(Boolean(qty && left));
    }
    const less = button('−1',()=>{qty--;refresh();});
    const more = button('+1',()=>{qty++;refresh();});
    row.append(less,count,more);
    board.append(row);
    choices('Money left?',v=>{left=v;refresh();});
    refresh();
    check = () => ({ok:qty===q.answer && left===q.change,message:qty===q.answer ?
      'Right number of pots. Subtract both the pots and the delivery fee from the budget.' : tip});
  }
  return {board,prompt,tip,why,check};
}

// Fictional services on a single day. Times are minutes after midnight.
export function makeClockRound6(rng = Math.random) {
  const timetable = (start,durations) => durations.map((duration,i) => ({
    id:'ABCD'[i], depart:start+20*i, arrive:start+20*i+duration
  }));
  const first = () => pick([495,655,710,810,955],rng);
  const latest = timetable(first(),[30,25,35,30]);
  const last = pick([1,2],rng);
  const fast = timetable(first(),shuffle([20,25,30,35],rng));
  const journey = timetable(first(),shuffle([20,30,35,40],rng));
  const ride = pick(journey,rng);
  const walk = pick([5,10,15],rng);
  const ferries = timetable(first(),[20,20,25,30]);
  const ferry = pick([1,2,3],rng);
  const transfer = pick([10,15,20],rng);
  const arrival = ferries[ferry-1].depart - 5;
  const trips = timetable(first(),shuffle([25,30,35,40],rng));
  const start = pick([0,1,2],rng);
  return [
    {kind:'first',practice:true,rows:timetable(540,[25,25,25]),ready:550,answer:['B']},
    {kind:'latest',rows:latest,deadline:latest[last].arrive+pick([0,5],rng),answer:[latest[last].id]},
    {kind:'fastest',rows:fast,answer:[fast.find(r=>r.arrive-r.depart===20).id]},
    {kind:'walk',rows:journey,ride:ride.id,walk,answer:ride.arrive+walk},
    {kind:'change',rows:ferries,arrival,transfer,answer:[ferries[ferry].id]},
    {kind:'window',rows:trips,ready:trips[start].depart-pick([0,5],rng),
      deadline:trips[start+1].arrive,answer:trips.slice(start,start+2).map(r=>r.id)}
  ];
}

export function renderClock6(q,change,{element,button}) {
  const board = element('div','y3-board y6-clock');
  const category = q.kind==='change' ? 'Ferry' : 'Bus';
  const header = element('div','y6-service');
  header.append(...[category,'Leaves','Arrives'].map(s=>element('strong','',s)));
  const table = element('div','y6-schedule');
  table.setAttribute('role','group');
  table.setAttribute('aria-label',category+' timetable');
  table.append(header);
  const selected = new Set(), buttons = [];
  const choose = id => {
    if (q.kind!=='window') selected.clear();
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(selected.has(q.rows[i].id))));
    change(selected.size>0);
  };
  for (const {id,depart,arrive} of q.rows) {
    const row = q.kind==='walk' ? element('div','y6-service') : button('',()=>choose(id),'y6-service');
    if (q.kind!=='walk') {
      buttons.push(row);
      row.setAttribute('aria-label',category+' '+id+', leaves '+time24(depart)+', arrives '+time24(arrive));
      row.setAttribute('aria-pressed','false');
    } else if (id===q.ride) row.classList.add('y6-chosen');
    row.append(element('strong','',id),element('span','',time24(depart)),element('span','',time24(arrive)));
    table.append(row);
  }
  board.append(table);
  let prompt,tip,why;
  if (q.kind==='walk') {
    const bus = q.rows.find(r=>r.id===q.ride);
    prompt = 'Take bus ' + q.ride + ', then walk ' + q.walk + ' minutes. Set your finish time.';
    tip = 'Start at the departure, add the travel time to reach the bus stop, then add the walk.';
    why = 'Bus ' + q.ride + ' arrives at ' + time24(bus.arrive) + '. Another ' + q.walk + ' minutes takes you to ' + time24(q.answer) + '.';
    let now = bus.depart;
    const display = live(element,'Finish: '+time24(now));
    function move(n) {
      now = n ? now+n : bus.depart;
      display.textContent = 'Finish: '+time24(now);
      jump.disabled = now>bus.depart+45;
      step.disabled = now>=bus.depart+60;
      change(now!==bus.depart);
    }
    const controls = element('div','y3-row');
    const jump = button('+15 min',()=>move(15)), step = button('+5 min',()=>move(5));
    controls.append(jump,step,button('Reset',()=>move(0)));
    board.append(display,controls);
    return {board,prompt,tip,why,check:()=>({ok:now===q.answer,message:
      now===bus.arrive ? 'Off the bus! Add the walk now.' : now>q.answer ? 'You went too far. Reset and count on again.' : tip})};
  }
  const row = q.rows.find(r=>r.id===q.answer[0]);
  if (q.kind==='first') {
    prompt = 'Ready at 09:10. Tap the first bus you can catch.';
    tip = 'Read down the Leaves column. You must be ready before or at the time shown.';
    why = 'A has left. B leaves at 09:20, the first departure after 09:10.';
    board.append(element('p','y3-coach','Look down Leaves. A leaves too early. Tap row B for 09:20, then Check.'));
  } else if (q.kind==='latest') {
    prompt = 'Arrive by ' + time24(q.deadline) + '. Choose the latest bus you can take.';
    tip = 'Cross out trips that arrive too late. Pick the last departure left. Arriving exactly on time is fine.';
    why = row.id + ' leaves at ' + time24(row.depart) + ' and arrives at ' + time24(row.arrive) + '. The next bus arrives too late.';
  } else if (q.kind==='fastest') {
    prompt = 'Which bus spends the fewest minutes on the road?';
    tip = 'For each row, count the minutes from leaving to arriving. The earliest arrival need not be the shortest ride.';
    why = row.id + ' takes only ' + (row.arrive-row.depart) + ' minutes, from ' + time24(row.depart) + ' to ' + time24(row.arrive) + '.';
  } else if (q.kind==='change') {
    prompt = 'Train arrives at ' + time24(q.arrival) + '. Walk ' + q.transfer + ' minutes to the pier. Which ferry can you catch first?';
    tip = 'Add the walk to the train arrival. Find the first ferry leaving at or after that time.';
    why = 'You reach the pier at ' + time24(q.arrival+q.transfer) + '. Ferry ' + row.id + ' leaves at ' + time24(row.depart) + '.';
  } else {
    prompt = 'Mark every bus leaving at or after ' + time24(q.ready) + ' and arriving by ' + time24(q.deadline) + '.';
    tip = 'Test both columns in each row. A time exactly on a limit counts. Tap a row again to unmark it.';
    why = 'Only ' + q.answer.join(' and ') + ' meet both time limits.';
  }
  return {board,prompt,tip,why,check:()=>({
    ok:selected.size===q.answer.length && q.answer.every(id=>selected.has(id)),
    message:[...selected].every(id=>q.answer.includes(id)) ? 'That trip fits. Find any other trips that fit too.' : tip
  })};
}

// Points, not grid squares. The crossing of the two bold axes is (0, 0).
const axis = [-2,-1,0,1,2];
const coord = ([x,y]) => '('+x+', '+y+')';
const vector = (a,b) => [b[0]-a[0],b[1]-a[1]];
const horizontal = x => Math.abs(x)+(x<0?' left':' right');
const vertical = y => Math.abs(y)+(y<0?' down':' up');
const route = ([x,y]) => horizontal(x)+', then '+vertical(y);

export function makeMapRound6(rng = Math.random) {
  const unit = () => pick([1,2],rng);
  const sign = () => pick([-1,1],rng);
  const gate = [sign()*unit(),sign()*unit()];
  const landing = pick([[0,-gate[1]],[-gate[0],0]],rng);
  const camp = [-unit(),-unit()];
  const flag = [unit(),unit()];
  const a = [sign()*unit(),sign()*unit()];
  const b = [-a[0],-a[1]];
  return [
    {kind:'plot',practice:true,answer:[2,1]},
    {kind:'plot',answer:[-unit(),unit()]},
    {kind:'read',answer:[unit(),-unit()]},
    {kind:'move',start:gate,delta:vector(gate,landing),answer:landing},
    {kind:'describe',start:a,end:b,answer:vector(a,b)},
    {kind:'reverse',end:flag,delta:vector(camp,flag),answer:camp}
  ];
}

export function renderMap6(q,change,{element,button,optionsGroup}) {
  const board = element('div','y3-board y6-map');
  const mark = q.kind!=='read' && q.kind!=='describe';
  const grid = element('div','y6-plane' + (mark?'':' y6-static'));
  const start = q.kind==='read' ? q.answer : q.start;
  const pointName = (p,x,y) => p && p[0]===x && p[1]===y;
  const readout = live(element,'Tap a point');
  const points = [];
  let xValue,yValue, prompt,tip,why;
  grid.setAttribute('role',mark?'group':'img');
  grid.setAttribute('aria-label',mark ? 'Choose a point, x across and y up' :
    'On a coordinate plane, A is at '+coord(start)+(q.end?' and B is at '+coord(q.end):''));
  board.append(element('div','y6-axes','x → across   ·   y ↑ up'),grid);
  function choose(x,y,el) {
    [xValue,yValue] = [x,y];
    points.forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
    readout.textContent = 'Marked ' + coord([x,y]);
    change(true);
  }
  for (const y of [...axis].reverse()) {
    grid.append(element('span','y6-axis',y));
    for (const x of axis) {
      const text = pointName(start,x,y) ? 'A' : pointName(q.end,x,y) ? 'B' : '';
      const cell = mark ? button('',()=>choose(x,y,cell)) : element('span','');
      cell.className = 'y6-node' + (x===0?' y6-v':'') + (y===0?' y6-h':'');
      cell.append(element('span',text?'y6-pin':'',text));
      if (mark) {
        cell.setAttribute('aria-label',coord([x,y]) + (text?', point '+text:''));
        cell.setAttribute('aria-pressed','false');
        points.push(cell);
      }
      grid.append(cell);
    }
  }
  grid.append(element('span','',''),...axis.map(n=>element('span','y6-axis',n)));
  if (mark) board.append(readout);
  else {
    const move = q.kind==='describe';
    const coords = move ? [-4,-2,2,4] : axis;
    const ready = () => change(xValue!=null && yValue!=null);
    board.append(element('span','y3-label',move?'Across':'First: x'),
      optionsGroup('Across',coords,move?horizontal:String,x=>{xValue=x;ready();}),
      element('span','y3-label',move?'Up or down':'Second: y'),
      optionsGroup('Vertical',coords,move?vertical:String,y=>{yValue=y;ready();}));
  }
  if (q.kind==='plot') {
    prompt = 'Mark ' + coord(q.answer) + ' on the treasure map.';
    tip = 'Start at the centre. Negative x goes left; positive x goes right. Positive y goes up.';
    why = 'From zero, go ' + route(q.answer) + ' to reach ' + coord(q.answer) + '.';
    if (q.practice) board.append(element('p','y3-coach','Start at the middle dot (0, 0). Go two right for x, then one up for y. Tap that dot and Check.'));
  } else if (q.kind==='read') {
    prompt = 'Build the coordinates of A.';
    tip = 'Read x below the point, then y on the left. Below the middle, y is negative.';
    why = 'A is ' + route(q.answer) + ' from the centre: ' + coord(q.answer) + '.';
  } else if (q.kind==='move') {
    prompt = 'From A, go ' + route(q.delta) + '. Mark the landing point.';
    tip = 'Count spaces between dots, not the starting dot. A point on an axis has a zero coordinate.';
    why = 'From ' + coord(q.start) + ', moving ' + route(q.delta) + ' lands on ' + coord(q.answer) + '.';
  } else if (q.kind==='describe') {
    prompt = 'How do you get from A to B?';
    tip = 'Count the horizontal spaces from A to B first. Then count the vertical spaces. Watch the directions.';
    why = 'From ' + coord(q.start) + ', go ' + route(q.answer) + ' to reach ' + coord(q.end) + '.';
  } else {
    prompt = 'Bunny went ' + route(q.delta) + ' to B. Mark where Bunny started.';
    tip = 'Work backwards from B. Undo the vertical move, then the horizontal one.';
    why = 'Start at ' + coord(q.answer) + ' and go ' + route(q.delta) + ' to reach B at ' + coord(q.end) + '.';
  }
  return {board,prompt,tip,why,check:()=>{
    const x = xValue===q.answer[0], y = yValue===q.answer[1];
    return {ok:x && y,message:x?'Across is right! Check the up or down move.':y?'The vertical part is right! Check across.':tip};
  }};
}
