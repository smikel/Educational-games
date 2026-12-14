// Year 5 games. All prompts are generated from local, non-personal data.
import {stamp} from './year4-maths.mjs';

const one = (xs, rng) => xs[Math.floor(rng() * xs.length)];
function mix(items, rng) {
  const values = [...items];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}
const fraction = (n,d) => n + '/' + d;
const number = n => String(n).padStart(2,'0');
const benchmarks = [[1,4], [3,4], [1,5], [2,5], [3,5], [4,5], [1,10], [9,10]];
const percent = ([n,d]) => 100*n/d;
function codePair([n,d], rng) {
  const [p,r] = mix(benchmarks.filter(([a,b]) => a*d !== b*n),rng);
  const options = [[n,d],p,r];
  return {kind:'decode', pct:percent([n,d]), f:mix(options.map(([a,b]) => fraction(a,b)),rng),
    decimals:mix(options.map(x => String(percent(x)/100)),rng), answer:[fraction(n,d),String(n/d)]};
}
export function makeFractionRound5(rng = Math.random) {
  const target = one([[1,4],[3,4],[2,5],[3,5],[4,5]],rng);
  const [a,b,c,d] = one([[1,2,3,8],[1,4,3,8],[2,5,3,10],[1,2,3,4],[2,3,5,6]],rng);
  const [first,total] = one([[1,4],[2,6],[3,8],[2,10]],rng);
  const [start,parts] = one([[3,4],[5,6],[7,8],[7,10]],rng);
  return [
    {kind:'percent-hop', practice:true, pct:50, d:4, answer:2},
    {kind:'percent-hop', pct:percent(target), d:target[1] === 4 ? 4 : 10, answer:target[0]*(target[1]===4 ? 1 : 2)},
    codePair(one(benchmarks,rng),rng),
    {kind:'order', a,b,c,d, options:[fraction(a,b), fraction(c,d)], answer:a*d>b*c ? fraction(a,b) : fraction(c,d)},
    {kind:'combine', start:first, d:total, step:1, answer:first+2},
    {kind:'combine', start, d:parts, step:-1, answer:start-2}
  ];
}

export function renderFraction5(q,change,ui) {
  const {element,button,trail,optionsGroup} = ui;
  const board = element('div','y3-board y4-board y5-board');
  let prompt,tip,why,value;
  function checked() { return {ok:value === q.answer, message:tip}; }
  if (q.kind === 'decode') {
    prompt = 'Find both matches for ' + q.pct + '%.';
    tip = 'A percentage counts hundredths. Divide by 100 for the decimal. Which fraction covers that much?';
    why = q.answer[0] + ' = ' + q.answer[1] + ' = ' + q.pct + '%.';
    let chosenF,chosenD;
    const refresh = () => change(Boolean(chosenF && chosenD));
    board.append(element('span','y3-label','Fraction'),
      optionsGroup('Choose the fraction',q.f,String,v=>{chosenF=v;refresh();}),
      element('span','y3-label','Decimal'),
      optionsGroup('Choose the decimal',q.decimals,String,v=>{chosenD=v;refresh();}));
    return {board,prompt,tip,why,check:() => {
      const f = chosenF===q.answer[0], d = chosenD===q.answer[1];
      return {ok:f && d, message:f ? 'Fraction correct! Count hundredths for the decimal.' :
        d ? 'Decimal correct! Find a fraction covering the same amount.' : tip};
    }};
  }
  if (q.kind === 'order') {
    prompt = 'Which fraction is greater?';
    tip = 'Use the same size whole. Count ' + q.d/q.b + ' small spaces for every large one.';
    why = fraction(q.a,q.b) + ' = ' + fraction(q.a*(q.d/q.b),q.d) + '. ' + q.answer + ' goes further.';
    board.append(element('span','y3-label',q.options[0]),trail(q.b,q.a),
      element('span','y3-label',q.options[1]),trail(q.d,q.c),
      optionsGroup('Choose the greater fraction',q.options,String,v=>{value=v;change(true);}));
  } else {
    if (q.kind === 'percent-hop') {
      prompt = 'Hop to ' + q.pct + '% of the trail.';
      tip = 'One whole is 100%. Divide 100 by ' + q.d + ' to find the percent for each hop.';
      why = fraction(q.answer,q.d) + ' = ' + q.answer/q.d + ' = ' + q.pct + '%.';
    } else {
      const amount = fraction(1,q.d/2);
      prompt = 'Start at ' + fraction(q.start,q.d) + '. Move ' + amount + (q.step>0 ? ' further.' : ' back.');
      tip = 'Split each ' + amount + ' into two smaller spaces. ' + (q.step>0 ? 'Add' : 'Take away') + ' that many hops.';
      why = amount + ' = ' + fraction(2,q.d) + '. ' + fraction(q.start,q.d) +
        (q.step>0 ? ' + ' : ' − ') + fraction(2,q.d) + ' = ' + fraction(q.answer,q.d) + '.';
    }
    const scene = element('div','y5-line');
    scene.setAttribute('aria-live','polite');
    value = q.start ?? 0;
    function move(by) {
      value = Math.max(0,Math.min(q.d,value+by));
      back.disabled = value === 0;
      hop.disabled = value === q.d;
      scene.replaceChildren(trail(q.d,value),element('div','y5-measure','Bunny is at ' + fraction(value,q.d)));
      change(value !== (q.start ?? 0));
    }
    const row = element('div','y3-row');
    const back = button('← Back',()=>move(-1)),hop = button('Hop →',()=>move(1));
    row.append(back,hop);
    board.append(scene,row);
    if (q.practice) board.append(element('p','y3-coach','The whole trail is 100%. Four equal hops are 25% each. Hop twice for 50%, then Check.'));
    move(0);
  }
  return {board,prompt,tip,why,check:checked};
}

export const time24 = t => number(Math.floor(t/60)) + ':' + number(t%60);
export function makeClockRound5(rng = Math.random) {
  function convert(time, forward, practice = false) {
    const h = Math.floor(time/60);
    if (forward) {
      const options = [...new Set([h, (h+12)%24, (h+1)%24])].map(number);
      return {kind:'to24', time, practice, hours:mix(options,rng), answer:time24(time)};
    }
    const hours = [h,h+1,h-1].map(x => String((x+12)%12 || 12));
    return {kind:'to12', time, hours:mix(hours,rng), answer:stamp(time)};
  }
  const mins = () => one([5,10,15,25,35,40,50],rng);
  const event = one([13,15,17,19],rng)*60 + mins();
  const start = one([13,14,16,18],rng)*60 + one([40,45,50],rng);
  const length = one([25,30,35,40],rng);
  return [
    convert(15*60+20,true,true),
    convert(one([13,16,18,21,23],rng)*60+mins(),false),
    convert(mins(),true),
    convert(720+mins(),false),
    {kind:'ticket', time:event, options:mix([event, event-720, event+30].map(time24),rng),answer:time24(event)},
    {kind:'ride',start,length,time:start+length,answer:stamp(start+length)}
  ];
}

export function renderClock5(q,change,ui) {
  const {element,button,clockFace,optionsGroup} = ui;
  const board = element('div','y3-board y3-clock y5-board');
  const show24 = q.kind === 'to24';
  let prompt, tip, why, value, hour, period;
  const digits = ':' + number(q.time%60);
  const h = Math.floor(q.time / 60);
  const rule = h===0 ? 'The hour after midnight starts with 00 on the 24-hour clock.' :
    h===12 ? 'The hour starting at noon is 12 pm, not 12 am.' :
    h>12 ? 'After 12:59 pm, add 12 to the hour for 24-hour time. Subtract 12 to go back.' :
    'Keep the morning hour and show two digits.';
  const face = element('div','y3-dial');
  const card = element('div','y3-note');
  face.append(clockFace(q.time),card);
  if (q.kind === 'ride') {
    prompt = 'The tram leaves at ' + time24(q.start) + ' and takes ' + q.length + ' minutes. Set the arrival time.';
    tip = 'Convert the start to pm. Count on to the next hour, then add the remaining minutes. Reset if you go too far.';
    why = time24(q.start) + ' + ' + q.length + ' minutes = ' + time24(q.time) + ', or ' + q.answer + '.';
    let now = q.start;
    const display = element('strong','y4-time');
    display.setAttribute('aria-live','polite');
    card.append(element('span','y3-label','Your arrival'),display);
    const advance = n => {
      now = n ? now + n : q.start;
      value = stamp(now);
      display.textContent = value;
      face.firstChild.replaceWith(clockFace(now));
      add5.disabled = now >= q.start + 60;
      add15.disabled = now > q.start + 45;
      change(now !== q.start);
    };
    const row = element('div','y3-row');
    const add15 = button('+15 min',()=>advance(15)), add5 = button('+5 min',()=>advance(5));
    row.append(add15,add5,button('Reset',()=>advance(0)));
    board.append(face,row);
    advance(0);
  } else if (q.kind === 'ticket') {
    prompt = 'Pick the ferry ticket for ' + stamp(q.time) + '.';
    tip = 'Find the correct afternoon hour. Check the minutes match the ticket as well.';
    why = 'The ferry leaves at ' + time24(q.time) + ', which is ' + stamp(q.time) + '.';
    card.append(element('span','y3-label','Ferry leaves'),element('strong','y4-time',stamp(q.time)));
    board.append(face,element('p','y5-ticket','FERRY  •  Island Pier'),optionsGroup('Choose a ticket',q.options,String,v=>{
      value = v;
      change(true);
    }));
  } else {
    prompt = show24 ? 'Build the 24-hour time.' : 'Build the 12-hour time.';
    tip = rule + ' The minutes do not change.';
    why = stamp(q.time) + ' = ' + time24(q.time) + '. ' + rule;
    const local = element('strong','y4-time',show24 ? stamp(q.time) : time24(q.time));
    const output = element('strong','y5-input');
    output.setAttribute('aria-live','polite');
    card.append(element('span','y3-label','Clock shows'),local,element('span','y3-label','Your answer'),output);
    function refresh() {
      value = (hour ?? '–') + digits + (show24 ? '' : ' ' + (period ?? '…'));
      output.textContent = value;
      change(Boolean(hour && (show24 || period)));
    }
    board.append(face,element('span','y3-label','Hour'),
      optionsGroup('Choose the hour',q.hours,String,v=>{hour=v;refresh();}));
    if (!show24) board.append(optionsGroup('Choose am or pm',['am','pm'],String,v=>{period=v;refresh();}));
    if (q.practice) board.append(element('p','y3-coach','3:20 pm is after lunch. Add 12 to 3 to make 15. Tap 15 and keep the 20 minutes.'));
    refresh();
  }
  return {board,prompt,tip,why,check:() => ({ok:value===q.answer,message:
    q.kind==='to12' && hour===q.answer.split(':')[0] ? 'Hour right! ' + rule : tip})};
}

const days = ['Mon','Tue','Wed','Thu','Fri'];
const intervals = days.slice(1).map((d,i)=>days[i]+' → '+d);
const scale = (values,step) => values.map(n=>n*step);
export function makeSafariRound(rng = Math.random) {
  const animal = one(['wallabies','wombats','koalas','possums'],rng);
  const peak = mix([1,2,3,4,5],rng);
  const amounts = one([[1,2,5,4,3],[4,1,3,5,2],[2,4,1,5,3],[1,3,5,4,2]],rng);
  const line = one([[1,2,5,4,3],[2,5,3,4,2],[5,2,1,4,3],[4,1,2,3,5]],rng);
  const jumps = line.slice(1).map((n,i)=>n-line[i]);
  const change = Math.max(...jumps);
  const stride = one([2,5],rng);
  const other = mix([1,2,3,4,5],rng);
  const same = one([1,2,3],rng);
  const second = other.map((v,i) => i===same ? v : v%5+1);
  const [most, a, b, c] = mix([2,3,4,5,6],rng);
  return [
    {kind:'trace',practice:true,animal,values:[2,6,4,10,8],step:2,answer:6,options:mix([4,6,8],rng)},
    {kind:'peak',animal,values:scale(peak,stride),step:stride,options:days,answer:days[peak.indexOf(5)]},
    {kind:'gap',animal,values:scale(amounts,stride),step:stride,options:mix([stride,2*stride,3*stride,4*stride],rng),
      answer:(amounts[3]-amounts[1])*stride},
    {kind:'rise',animal,values:scale(line,stride),step:stride,options:intervals,answer:intervals[jumps.indexOf(change)]},
    {kind:'match',animal,values:scale(other,stride),second:scale(second,stride),step:stride,options:days,answer:days[same]},
    {kind:'mode',animal,values:mix([most,a,b,most,c,a,most],rng),answer:most}
  ];
}

// Distinguish the lines with symbols and dashes as well as colour.
// Each horizontal grid line is a whole labelled step, including zero.
function graph(q,element,button,select) {
  const frame = element('div','y5-chart');
  const read = series => days.map((day,i)=>day+' '+series[i]).join(', ');

  const x = i => 39 + i*63, y = n => 145 - (n/q.step)*25;
  const guides = Array.from({length:6},(_,i)=>`
    <line x1="32" x2="299" y1="${y(i*q.step)}" y2="${y(i*q.step)}" stroke="#b2cbbf"/>
    <text x="25" y="${y(i*q.step)+5}" text-anchor="end">${i*q.step}</text>`).join('');
  const labels = days.map((d,i)=>`
    <line x1="${x(i)}" x2="${x(i)}" y1="20" y2="145" stroke="#d2e2d9" stroke-dasharray="4 4"/>
    <text x="${x(i)}" y="167" text-anchor="middle">${d}</text>`).join('');
  const curve = (values,secondary) => {
    const ink = secondary ? '#ac492f' : '#1a6851';
    const stops = values.map((v,i)=>x(i)+','+y(v)).join(' ');
    const points = values.map((v,i)=>secondary ?
      `<rect x="${x(i)-4}" y="${y(v)-4}" width="8" height="8" fill="${ink}"/>` :
      `<circle cx="${x(i)}" cy="${y(v)}" r="${q.second?6.5:5}" fill="#ffda79" stroke="${ink}" stroke-width="2.4"/>`).join('');
    return `<polyline fill="none" points="${stops}" stroke="${ink}" stroke-linejoin="round" stroke-width="3" ${secondary?'stroke-dasharray="6 4"':''}/>${points}`;
  };
  frame.innerHTML = `<svg viewBox="0 0 316 176" role="img" font-size="15" font-weight="650" fill="#244a3e">
    ${guides}${labels}${q.practice?'<path d="M102 145V70H32" fill="none" stroke="#8052ad" stroke-width="3.5" stroke-dasharray="5 4"/>':''}
    ${curve(q.values,false)}${q.second ? curve(q.second,true) : ''}
  </svg>`;
  frame.firstChild.setAttribute('aria-label','Daily ' + q.animal + ' seen. ' +
    (q.second ? 'Bush: '+ read(q.values)+'. Creek: '+read(q.second) : read(q.values)));
  if (q.kind === 'peak') {
    const markers = days.map((day,i) => {
      const marker = button('',() => {
        markers.forEach(b => b.setAttribute('aria-pressed',String(b===marker)));
        select(day);
      },'y5-point');
      marker.setAttribute('aria-pressed','false');
      marker.setAttribute('aria-label',day + ', ' + q.values[i] + ' sightings');
      marker.style.left = x(i)*100/316 + '%';
      marker.style.top = y(q.values[i])*100/176 + '%';
      return marker;
    });
    frame.append(...markers);
  }
  return frame;
}

export function renderSafari5(q,change,{element,button,optionsGroup}) {
  const board = element('div','y3-board y5-safari');
  let prompt, tip, why, value;
  const title = element('div','y5-title','Daily sightings · ' + q.animal);
  board.append(title);
  if (q.kind==='mode') {
    prompt = 'Mark every card showing the most common count.';
    tip = 'Count how often each number appears. The mode is the most frequent number, not necessarily the largest.';
    why = q.answer + ' appeared on three days, more often than any other number. It’s the mode.';
    const tags = element('div','y5-tags');
    tags.setAttribute('role','group');
    tags.setAttribute('aria-label','Sightings over seven days');
    const chosen = new Set();
    q.values.forEach((n,i) => {
      const card = button(String(n),() => {
        if (chosen.has(i)) chosen.delete(i);
        else chosen.add(i);
        card.setAttribute('aria-pressed',String(chosen.has(i)));
        change(chosen.size>0);
      });
      card.setAttribute('aria-label','Day '+(i+1)+', '+n+' sightings');
      card.setAttribute('aria-pressed','false');
      tags.append(card);
    });
    board.append(tags,element('p','y3-coach','Each card shows one day. The most common count is called the mode. Tap again to unmark.'));
    return {board,prompt,tip,why,check:() => {
      const allMatch = [...chosen].every(i => q.values[i] === q.answer);
      return {ok:allMatch && chosen.size === q.values.filter(n=>n===q.answer).length,
        message:allMatch ? 'Those match! Mark every card with that same number.' : tip};
    }};
  } else {
    if (q.second) {
      const key = element('div','y5-legend');
      key.append(element('span','','● Bush'),element('span','','■ Creek'));
      board.append(key);
    }
    board.append(graph(q,element,button,day=>{value=day;change(true);}));
    if (q.kind === 'trace') {
      prompt = 'How many did we see on Tuesday?';
      tip = 'Go up from Tue to the dot, then left to the number. Each line counts two.';
      why = 'The dot above Tue sits on 6. Count from 0 in twos: 2, 4, 6.';
      board.append(element('p','y3-coach','Follow the purple guide from Tue up to the dot, then left to 6. Tap 6, then Check.'));
    } else if (q.kind === 'peak') {
      prompt = 'Tap the dot with the most sightings.';
      tip = 'Find the highest dot. Look straight down to read the day.';
      why = q.answer + ' had ' + Math.max(...q.values) + ' sightings. It’s the highest dot.';
      return {board,prompt,tip,why,check:()=>({ok:value===q.answer,message:tip})};
    } else if (q.kind === 'gap') {
      prompt = 'How many more on Thursday than Tuesday?';
      tip = 'Read the values above Thu and Tue. Subtract the smaller. Each grid step is ' + q.step + '.';
      why = 'Thursday had ' + q.values[3] + ' and Tuesday had ' + q.values[1] + '. The difference is ' + q.answer + '.';
    } else if (q.kind === 'rise') {
      prompt = 'When did sightings rise the most?';
      tip = 'Check each pair of neighbouring days. Look for the steepest climb, not the highest dot.';
      const k = q.options.indexOf(q.answer);
      why = q.answer + ': from ' + q.values[k] + ' to ' + q.values[k+1] + ', up by ' + (q.values[k+1] - q.values[k]) + '.';
    } else {
      prompt = 'Which day had the same count at both places?';
      tip = 'Find a square inside a circle on the same day. Crossings between days are not recorded counts.';
      why = 'Both places recorded ' + q.values[days.indexOf(q.answer)] + ' sightings on ' + q.answer + '.';
    }
  }
  const choices = optionsGroup('Choose your finding',q.options,String,n=>{value=n;change(true);});
  if (q.kind === 'rise') choices.classList.add('y5-pairs');
  if (q.options.length===5) choices.classList.add('y5-days');
  board.append(choices);
  return {board, prompt, tip, why, check:()=>({ok:value===q.answer, message:tip})};
}
