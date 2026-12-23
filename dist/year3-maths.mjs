import { createFreshRounds } from './practice-round.mjs';
import { createClockTripRounds, renderClockTrip } from './clock-trip-challenge.mjs';
import {makeFractionRound6,renderFraction6} from './fraction-line.mjs';
import {makeDurationRound, renderDuration} from './clock-duration.mjs';
import {makeMarketRound, makeClockRound6, makeMapRound6, renderMarket6, renderClock6, renderMap6} from './year6-maths.mjs';
import {makeFractionRound5, makeClockRound5, makeSafariRound, renderFraction5, renderClock5, renderSafari5} from './year5-maths.mjs';
import {makeFractionRound4, makeClockRound4, makeMapRound, renderFraction4, renderClock4, renderMap4} from './year4-maths.mjs';

// A guided example and five independent challenges. Nothing is saved by this
// module: the existing shell owns Bunny, completed rounds and wardrobe rewards.
const pick = (items, rng) => items[Math.floor(rng() * items.length)];
function shuffled(items, rng) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
const fraction = (n, d) => n + '/' + d;
const part = {2:'half', 3:'third', 4:'quarter', 5:'fifth', 10:'tenth'};
function fractionName(n, d) {
  return n + ' ' + (n === 1 ? part[d] : d === 2 ? 'halves' : part[d] + 's');
}

export function makeFractionRound(rng = Math.random) {
  const d = pick([3, 4, 5], rng);
  const [a, b] = shuffled(pick([[2, 3], [2, 4], [3, 4], [3, 5], [4, 5]], rng), rng);
  const read = pick([1, 3], rng);
  const covered = pick([1, 2, 3, 4], rng);
  const tenths = pick([2, 3, 4, 6, 7, 8], rng);
  // Each type uses a different representation: move, read, compare, complete.
  return [
    {kind:'hop', practice:true, d:2, answer:1},
    {kind:'hop', d, answer:pick(Array.from({length:d - 2}, (_, i) => i + 2), rng)},
    {kind:'read', d:4, position:read, answer:fraction(read, 4),
      options:shuffled([fraction(read, 4), fraction(4 - read, 4), fraction(read, 5)], rng)},
    {kind:'compare', a, b, answer:a < b ? 'A' : 'B', options:['A', 'B']},
    {kind:'complete', d:5, position:covered, answer:fraction(5 - covered, 5),
      options:shuffled([1, 2, 3, 4].map(n => fraction(n, 5)), rng)},
    {kind:'read', d:10, position:tenths, answer:fraction(tenths, 10),
      options:shuffled([tenths, 10 - tenths, tenths - 1, tenths + 1].map(n => fraction(n, 10)), rng)}
  ];
}

const two = n => String(n).padStart(2, '0');
const clockHour = h => ((h % 12 + 12) % 12 || 12);
export function timeLabel(time) {
  return clockHour(Math.floor(time / 60)) + ':' + two(time % 60);
}
export function hands(time) {
  return {hour:(time % 720) / 2, minute:(time % 60) * 6};
}
function clearTime(minutes, rng) {
  const m = pick(minutes, rng);
  const hours = Array.from({length:12}, (_, i) => i + 1).filter(h => {
    const pos = hands(h * 60 + m);
    const gap = Math.abs(pos.hour - pos.minute);
    return gap >= 34 && gap <= 326; // Keep both hands visible to young readers.
  });
  return pick(hours, rng) % 12 * 60 + m;
}
function readClock(minutes, rng, practice = false) {
  const time = clearTime(minutes, rng);
  const h = Math.floor(time / 60), m = time % 60;
  const near = m % 5 ? [m - 1, m + 1, m - (m % 5), 60 - m] : [m + 5, m - 5, 60 - m, m / 5];
  const minuteChoices = [...new Set([m, ...near, 0, 30, 45])].filter(x => x >= 0 && x < 60).slice(0, 4);
  return {kind:'read-clock', practice, time, answer:timeLabel(time),
    hours:shuffled([h - 1, h, h + 1].map(clockHour), rng),
    minutes:shuffled(minuteChoices, rng)};
}
export function makeClockRound(rng = Math.random) {
  // The set-the-clock tasks have short paths even without the +5 key.
  const quarter = clearTime([15, 45], rng);
  const exact = clearTime([12, 13, 17, 22, 23, 32, 37, 42, 47, 52], rng);
  return [
    readClock([30], rng, true),
    readClock([45], rng),
    {kind:'set-clock', time:quarter, start:quarter - 10, answer:timeLabel(quarter)},
    readClock([10, 20, 25, 35, 40, 50], rng),
    readClock([7, 13, 17, 22, 28, 33, 38, 42, 48, 53, 57], rng),
    {kind:'set-clock', time:exact, start:exact - exact % 5 - 5, answer:timeLabel(exact)}
  ];
}

function element(tag, css, text) {
  const el = document.createElement(tag);
  el.className = css;
  if (text != null) el.textContent = text;
  return el;
}
function button(text, run, css = '') {
  const el = element('button', css, text);
  el.type = 'button';
  el.addEventListener('click', run);
  return el;
}
function optionsGroup(label, entries, formatter, choose) {
  const row = element('div', 'y3-row');
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', label);
  const buttons = entries.map(value => {
    const btn = button(formatter(value), () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(btn === b)));
      choose(value);
    });
    btn.setAttribute('aria-pressed', 'false');
    return btn;
  });
  row.append(...buttons);
  return row;
}

// Artwork is repo-native. The drawing deliberately shows equally spaced ticks
// and the travelled *length* from 0, rather than a set of differently sized objects.
function trail(d, position, name = '', extent = 1) {
  const scene = element('div', 'y3-trail');
  scene.setAttribute('role', 'img');
  scene.setAttribute('aria-label', name + 'Trail from 0 to ' + extent + ' in ' + d +
    ' equal spaces. Bunny has hopped ' + position + (position === 1 ? ' space.' : ' spaces.'));
  const x = 22 + 276 * position / d;
  const ticks = Array.from({length:d + 1}, (_, i) =>
    '<path d="M' + (22 + 276 * i / d) + ' 52v16" stroke="#234e42" stroke-width="2.5"/>').join('');
  scene.innerHTML = `<svg viewBox="0 0 320 88" aria-hidden="true">
    <path d="M0 52Q42 25 94 45T204 41T320 50V88H0Z" fill="#d6eccb"/>
    <path d="M0 60Q75 34 146 52T320 52V88H0Z" fill="#c4e5bb"/>
    <g stroke="#f7fffe" stroke-width="6" stroke-linecap="round"><path d="M83 15h31m-21-5h10M214 19h25m-19-5h11"/></g>
    <rect x="22" y="55" width="276" height="10" fill="#fffceb"/>
    <rect x="22" y="55" width="${x - 22}" height="10" fill="#47ae97"/>
    <path d="M22 60H298" stroke="#234e42" stroke-width="2"/>${ticks}
    <g font-size="15" font-weight="800" fill="#163f34" text-anchor="middle"><text x="22" y="83">0</text>${extent === 2 ? '<text x="160" y="83">1</text>' : ''}<text x="298" y="83">${extent}</text></g>
    <g transform="translate(${x} 0)" stroke="#694739" stroke-width="1.7">
      <path d="M-9 28C-19 12-10 3-5 14L-1 24H2C1 3 14 7 11 18L9 27C20 36 13 47 0 47S-19 37-9 28Z" fill="#fffdf3"/>
      <path d="M-9 17l3 7m13-8-2 7" stroke="#ed9fa3" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M-5 34h.1M5 34h.1" stroke-width="3" stroke-linecap="round"/>
      <path d="M-2 37q2 4 4 0" fill="none"/><path d="M-5 47h10l-5 7Z" fill="#ed9a43"/>
    </g>
  </svg>`;
  return scene;
}
export function fractionBoard(q, change) {
  const board = element('div', 'y3-board');
  let value = null, prompt, tip, why;
  if (q.kind === 'hop') {
    value = 0;
    const target = fraction(q.answer, q.d);
    prompt = q.practice ? 'Help Bunny hop halfway.' : 'Hop to ' + target + ' of the trail.';
    tip = 'The bottom number counts equal spaces in the whole trail. The top number tells you how many to hop.';
    why = fractionName(q.answer, q.d) + ' = ' + target + ' of the trail.';
    const scene = element('div', '');
    const counter = element('span', 'y3-counter');
    counter.setAttribute('aria-live', 'polite');
    const row = element('div', 'y3-row y3-hops');
    const move = n => {
      value = Math.max(0, Math.min(q.d, value + n));
      scene.replaceChildren(trail(q.d, value));
      counter.textContent = value + (value === 1 ? ' hop' : ' hops');
      back.disabled = value === 0;
      hop.disabled = value === q.d;
      change(value > 0);
    };
    const back = button('← Back', () => move(-1));
    const hop = button('Hop →', () => move(1));
    row.append(back, counter, hop);
    board.append(scene, row);
    if (q.practice) board.append(element('p', 'y3-coach', 'Two equal hops make 1 whole. Tap Hop once for 1/2, then Check.'));
    move(0);
  } else if (q.kind === 'compare') {
    prompt = 'Which hop went further?';
    tip = 'Both trails are the same length. Look for the bunny further from zero.';
    why = 'The ' + part[Math.min(q.a, q.b)] + ' is longer. Fewer equal parts make each part bigger.';
    for (const [label, d] of [['A', q.a], ['B', q.b]]) {
      const lane = element('div', 'y3-lane');
      lane.append(element('span', 'y3-tag', label + ' · 1/' + d), trail(d, 1, label + '. '));
      board.append(lane);
    }
  } else {
    const left = q.d - q.position;
    if (q.kind === 'complete') {
      prompt = 'Bunny has hopped ' + fraction(q.position, q.d) + '. What fraction is left?';
      tip = 'Count spaces from Bunny to 1. The whole still has ' + q.d + ' equal spaces.';
      why = fraction(q.position, q.d) + ' + ' + q.answer + ' = ' + q.d + '/' + q.d + ' = 1 whole.';
    } else {
      prompt = 'What fraction of the trail has Bunny hopped?';
      tip = 'Count spaces, not marks. Count from 0 to Bunny for the top number and from 0 to 1 for the bottom.';
      why = q.position + ' of ' + q.d + ' equal spaces = ' + q.answer + '. ' + left + (left === 1 ? ' space remains.' : ' spaces remain.');
    }
    board.append(trail(q.d, q.position));
  }
  if (q.options) {
    board.append(optionsGroup('Choose a fraction or trail', q.options,
      v => q.kind === 'compare' ? 'Trail ' + v : v, v => { value = v; change(true); }));
  }
  return {board, prompt, tip, why, check:() => {
    if (q.kind !== 'hop' || q.answer === value) return {ok:q.answer === value, message:tip};
    return {ok:false, message:value > q.answer ? 'Too far. Hop back towards zero.' : 'Not far enough. Hop closer to 1.'};
  }};
}

// Continuous hour hand: at 4:45 it is 3/4 of the way from 4 to 5, not on 4.
export function clockFace(time) {
  const face = element('div', 'y3-face');
  const {hour, minute} = hands(time);
  const h = clockHour(Math.floor(time / 60)), m = time % 60;
  const after = m % 5, mark = clockHour(Math.floor(m / 5));
  const longHand = after === 0 ? 'on ' + mark :
    after + (after === 1 ? ' tick past ' : ' ticks past ') + mark;
  face.setAttribute('role', 'img');
  face.setAttribute('aria-label', 'Short hand ' + (m === 0 ? 'on ' + h : 'between ' + h + ' and ' + clockHour(h + 1)) +
    '. Long hand ' + longHand + '.');
  const ticks = Array.from({length:60}, (_, i) =>
    `<path transform="rotate(${6 * i} 100 100)" d="M100 9v${i % 5 ? 4 : 8}" stroke-width="${i % 5 ? 1.5 : 3}"/>`).join('');
  const numbers = Array.from({length:12}, (_, i) => {
    const a = i * Math.PI / 6;
    return `<text x="${100 + 71 * Math.sin(a)}" y="${106 - 71 * Math.cos(a)}">${i || 12}</text>`;
  }).join('');
  face.innerHTML = `<svg viewBox="0 -17 200 219" aria-hidden="true">
    <path d="M68 14v-6q0-5 5-5h54q5 0 5 5v6" fill="#a75d44" stroke="#253844" stroke-width="2.4"/>
    <path d="M87 4V-7q0-5 5-5h16q5 0 5 5V4" fill="#e8be74" stroke="#253844" stroke-width="2.4"/>
    <circle cx="100" cy="100" r="97" fill="#273d4b" stroke="#263743" stroke-width="3"/>
    <circle cx="100" cy="100" r="94" fill="#fffdf6" stroke="#d2a368" stroke-width="4"/>
    <g stroke="#3a505b" stroke-linecap="round">${ticks}</g>
    <g stroke-linecap="round">
      <path class="clock-hour-hand" d="M100 100V55" transform="rotate(${hour} 100 100)" stroke="#253844" stroke-width="9"/>
      <path d="M100 102V15" transform="rotate(${minute} 100 100)" stroke="#fffdf6" stroke-width="7"/>
      <path class="clock-minute-hand" d="M100 102V15" transform="rotate(${minute} 100 100)" stroke="#aa3e28" stroke-width="4.2"/>
    </g>
    <g fill="#243546" stroke="#fffdf6" stroke-width="3" stroke-linejoin="round" paint-order="stroke" text-anchor="middle" font-size="18" font-weight="800">${numbers}</g>
    <circle cx="100" cy="100" r="5" fill="#f4c752" stroke="#254b40" stroke-width="2"/>
  </svg>`;
  return face;
}
export function clockBoard(q, change) {
  const board = element('div', 'y3-board y3-clock');
  const visual = element('div', 'y3-dial');
  const note = element('div', 'y3-note');
  const display = element('strong', 'y3-digital');
  const h = Math.floor(q.time / 60), m = q.time % 60;
  const tip = 'Start at 12. Each big step is 5 minutes. Count the little ticks after that.';
  const why = 'It’s ' + q.answer + '. ' + Math.floor(m / 5) + ' × 5' +
    (m % 5 ? ' + ' + m % 5 : '') + ' = ' + m + ' minutes past ' + clockHour(h) + '.';
  let prompt, check;
  visual.append(clockFace(q.time), note);
  board.append(visual);
  if (q.kind === 'read-clock') {
    prompt = q.practice ? 'Build a digital time.' : 'What time is it?';
    note.append(element('span', 'y3-label', 'Your time'), display);
    display.setAttribute('aria-live', 'polite');
    if (q.practice) note.append(element('p', 'y3-coach', 'The short hand is past ' + clockHour(h) +
      '. The long hand points to 6: six fives make 30 minutes.'));
    else note.append(element('p', 'y3-coach', 'Short hand: hours. Long hand: minutes.'));
    let hour = null, minute = null;
    function refresh() {
      display.textContent = (hour ?? '–') + ':' + (minute === null ? '––' : two(minute));
      change(hour !== null && minute !== null);
    }
    const hourRow = optionsGroup('Choose the hour', q.hours, String, v => {hour = v; refresh();});
    const minuteRow = optionsGroup('Choose the minutes', q.minutes, two, v => {minute = v; refresh();});
    board.append(element('span', 'y3-label', 'Hour'), hourRow, element('span', 'y3-label', 'Minutes'), minuteRow);
    refresh();
    check = () => {
      const goodHour = hour === clockHour(h);
      const goodMinute = minute === m;
      return {ok:goodHour && goodMinute, message:goodHour ? 'Hour right! ' + tip :
        (goodMinute ? 'Minutes right! ' : '') + 'Use the number the short hand just passed, not the next one.'};
    };
  } else {
    prompt = 'Set the station clock.';
    let shown = q.start;
    visual.setAttribute('aria-live', 'polite');
    display.textContent = q.answer;
    note.append(element('span', 'y3-label', 'Target time'), display,
      element('p', 'y3-coach', 'Move the hands forwards to match.'));
    const row = element('div', 'y3-row');
    const step = n => {
      shown = n ? (shown + n) % 720 : q.start;
      visual.firstChild.replaceWith(clockFace(shown));
      change(shown !== q.start);
    };
    row.append(button('+5 min', () => step(5)), button('+1 min', () => step(1)), button('Reset', () => step(0)));
    board.append(row);
    check = () => ({ok:shown === q.time, message:shown > q.time || shown < q.start ?
      'You passed the target. Reset and try a smaller jump.' : 'Keep going! Each small tick is 1 minute.'});
  }
  return {board, prompt, tip:q.kind === 'set-clock' ? 'Count the big steps to your target first. Each +5 moves one big step. Then use +1 for extra ticks.' : tip, why, check};
}

const journeyNames = {
  mix:['Mix it up','Mix complete!'],
  maths:['Missing Number','All pans balanced!'],
  'map-maker':['Map Maker','Designs complete!'],
  'number-machines':['Number Machines','Machines ready!'],
  'plan-lab':['Plan Lab','Fair plans ready!'],
  'angle-lab':['Angle Lab','Turns complete!'],
  'place-lab':['Place Value Lab','Cards complete!'],
  'solid-lab':['Solid Lab','Models complete!'],
  'area-lab':['Area Lab','Garden complete!'],
  'data-lab':['Data Lab','Report complete!'],
  measures:['Measure Lab','Lab complete!'],
  berries:['Berry Baskets','Harvest complete!'],
  chance:['Chance Lab','Experiment complete!'],
  fractions:['Fraction Trail','Trail complete!'],
  clock:['Clock Quest','Clock quest complete!'],
  map:['Treasure Map','Treasure found!'],
  safari:['Data Safari','Survey complete!'],
  market:['Garden Market','Market orders filled!']
};
export function mountJourney(host, game, generate, draw, options = {}) {
  const {onComplete, onRoundStart, onAttempt, renderRoundReview, rng = Math.random} = options;
  const root = element('section', 'y3-maths');
  root.setAttribute('aria-label', journeyNames[game][0]);
  let round, index, firstTry, total, review;
  function start(focus) {
    round = options.roundSource ? options.roundSource() : game === 'mix' ? generate(rng) : createFreshRounds(game + ':' + (options.year ?? 3) + ':' + (options.historyMode ?? 'default'))(() => generate(rng));
    total = round.filter(q => !q.practice).length;
    index = firstTry = 0;
    review = renderRoundReview ? [] : null;
    onRoundStart?.();
    show(focus);
  }
  function finish() {
    const end = element('div', 'prompt-card round-end');
    const heading = element('h2', '', journeyNames[game][1]);
    heading.tabIndex = -1;
    end.append(heading, element('p', '', 'All ' + total + ' challenges solved! ' + firstTry + ' without hints or retries.'));
    const nextStep = renderRoundReview?.(review, {element});
    if (nextStep) end.append(nextStep);
    root.replaceChildren(end, button('Play again', () => start(true), 'primary-btn'));
    onComplete?.({game, total, solved:total, firstTry});
    heading.focus();
  }
  function show(focus) {
    const q = round[index];
    let solved = false, hinted = false, retried = false;
    const challenge = round.slice(0, index + 1).filter(item => !item.practice).length;
    const status = element('div', 'play-status', q.practice ? 'Learn together' : 'Challenge ' + challenge + ' of ' + total);
    const dots = element('span', 'math-progress');
    dots.setAttribute('aria-hidden', 'true');
    for (let i = 1; i <= total; i++) dots.append(element('i', i === challenge && !q.practice ? 'active' : i < challenge ? 'done' : ''));
    status.append(dots);
    const feedback = element('p', 'y3-feedback');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    const actions = element('div', 'y3-row');
    function explain(message) {
      feedback.textContent = message;
      // Keep the explanation visible together with Check/Next on short phones.
      if (feedback.getBoundingClientRect().bottom > window.innerHeight) {
        feedback.scrollIntoView({block:'nearest'});
      }
    }
    const hint = button('Hint', () => {
      hinted = true;
      explain(puzzle.tip);
    }, 'outline-btn');
    const check = button('Check', () => {
      if (solved || check.disabled) return;
      const outcome = puzzle.check();
      solved = outcome.ok;
      onAttempt?.(solved);
      if (!solved) {
        retried = true;
        explain(outcome.message);
        check.disabled = true;
        return;
      }
      if (!q.practice) {
        if (!hinted && !retried) firstTry++;
        review?.push({task:q, hinted, retried});
      }
      puzzle.board.querySelectorAll('button').forEach(btn => { btn.disabled = true; });
      dots.querySelector('.active')?.classList.replace('active', 'done');
      feedback.classList.add('y3-success');
      const last = index + 1 === round.length;
      const next = button(last ? 'Finish' : q.practice ? 'Start challenges' : 'Next', () => {
        next.disabled = true;
        if (last) finish();
        else { index++; show(true); }
      }, 'primary-btn');
      actions.replaceChildren(next);
      explain('Yes! ' + puzzle.why);
      next.focus({preventScroll:true});
    }, 'primary-btn');
    check.disabled = true;
    const puzzle = draw(q, ready => {
      check.disabled = !ready;
      feedback.textContent = '';
    }, {element, button, optionsGroup, trail, clockFace});
    const heading = element('p', 'y3-question', puzzle.prompt);
    heading.setAttribute('role', 'heading');
    heading.setAttribute('aria-level', '2');
    heading.tabIndex = -1;
    actions.append(hint, check);
    const topic = q.activity ? [element('p', 'mix-topic', [q.topic, q.activity].filter(Boolean).join(' · '))] : [];
    root.replaceChildren(status, ...topic, heading, puzzle.board, actions, feedback);
    if (focus) heading.focus();
  }
  host.replaceChildren(root);
  start(false);
  return () => root.remove();
}

export function mountFractions(host, options) {
  if (options?.year === 6) return mountJourney(host, 'fractions', makeFractionRound6, renderFraction6, options);
  if (options?.year === 5) return mountJourney(host, 'fractions', makeFractionRound5, renderFraction5, options);
  if (options?.year === 4) return mountJourney(host, 'fractions', makeFractionRound4, renderFraction4, options);
  return mountJourney(host, 'fractions', makeFractionRound, fractionBoard, options);
}
export function mountClock(host, options) {
  const hands = ['Clock hands',makeClockRound,clockBoard];
  const compareTrips = options?.year === 4 && options?.difficulty === 'challenge';
  const elapsed = compareTrips
    ? ['Compare trips', null, renderClockTrip]
    : ['Elapsed time', makeClockRound4, renderClock4];
  const choices = options?.year === 6 ? [['Timetables',makeClockRound6,renderClock6],hands]
    : options?.year === 5 ? [['12- and 24-hour time',makeClockRound5,renderClock5],hands]
    : options?.year === 4 ? [elapsed,hands]
    : [hands,['How long?',makeDurationRound,renderDuration]];

  // Keep each board in memory; changing activities doesn't restart the puzzle.
  const bar = element('div','cd-modes');
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label','Choose a Clock Quest activity');
  const panes = [];
  let active;
  const tabs = choices.map(([name],i)=>button(name,()=>select(i)));
  bar.append(...tabs);
  const stage=element('div','cd-stage clock-station');
  host.replaceChildren(bar,stage);
  function select(i) {
    if (active===i) return;
    active=i;
    tabs.forEach((tab,j)=>tab.setAttribute('aria-pressed',String(j===i)));
    if (!panes[i]) {
      const pane=element('div','cd-activity');
      const roundSource = compareTrips && i === 0 ? createClockTripRounds({rng:options.rng}) : undefined;
      const dispose=mountJourney(pane,'clock',choices[i][1],choices[i][2],{...options,historyMode:i,roundSource});
      panes[i]={pane,dispose};
    } else options?.onRoundStart?.();
    stage.replaceChildren(panes[i].pane);
  }
  select(0);
  return ()=>{
    for (const {pane,dispose} of panes) {dispose(); pane.remove();}
    bar.remove();
    stage.remove();
  };
}
export function mountMap(host, options) {
  if (options?.year === 6) return mountJourney(host, 'map', makeMapRound6, renderMap6, options);
  return mountJourney(host, 'map', makeMapRound, renderMap4, options);
}
export function mountSafari(host, options) {
  return mountJourney(host, 'safari', makeSafariRound, renderSafari5, options);
}
export function mountMarket(host, options) {
  return mountJourney(host, 'market', makeMarketRound, renderMarket6, options);
}
