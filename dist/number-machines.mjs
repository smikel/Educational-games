import { mountJourney } from './year3-maths.mjs';

// One visible machine runs four trials. The fifth test is always held back.
// Each program is two editable blocks. Never parse or evaluate player input.
const menu = (name, values) => ({name, values});
const pass = ok => ok ? 'Pass' : 'Stop';
const isEven = n => n % 2 === 0;
const change = (label, apply) => ({label, apply});
const plus = n => change('+' + n, v => v + n);
const times = n => change('×' + n, v => v * n);
const quarter = n => change('+' + n + '/4', v => v + n / 4);
const multiple = n => change('Multiple of ' + n, v => v % n === 0);
const factor = n => change('Factor of ' + n, v => n % v === 0);

function digitGate(prompt, inputs, masks, accept, reasons, tip, why) {
  return {
    kind:'gate', prompt, inputs, reasons, tip, why,
    wiring:'Other endings take the opposite exit.',
    slots:[menu('Which last digits?', masks), menu('If the digit matches', [accept, pass(accept !== 'Pass')])],
    step(input, digits, match) {
      const yes = digits.includes(String(input % 10));
      return {via:yes ? 'Match' : 'Other', out:pass(yes === (match === 'Pass'))};
    }
  };
}

function loop(start, question, test, yes, no, reasons, tip, why, tiles = false) {
  return {
    kind:'loop', start, prompt:question, reasons, tip, why, tiles,
    wiring:'Start at ' + formatNumber(start, tiles) + '. Test each new answer again.',
    slots:[menu('If yes', yes.map(op => op.label)), menu('If no', no.map(op => op.label))],
    step(input, a, b) {
      const takeYes = test(input);
      const move = (takeYes ? yes : no).find(op => op.label === (takeYes ? a : b));
      return {via:takeYes ? 'Yes' : 'No', out:move.apply(input)};
    }
  };
}

function sieve(prompt, inputs, first, tests, mode, reasons, tip, why) {
  const joins = ['Both', 'At least one', 'A but not B'];
  return {
    kind:'sieve', prompt, inputs, reasons, tip, why,
    wiring:'Test A: ' + first.label + '. Try both tests on each number.',
    slots:[menu('Test B', tests.map(t => t.label)), menu('Pass if…', [mode, ...joins.filter(j => j !== mode)])],
    step(input, label, join) {
      const a = first.apply(input), b = tests.find(t => t.label === label).apply(input);
      const ok = join === 'Both' ? a && b : join === 'At least one' ? a || b : a && !b;
      return {via:a ? (b ? 'Both' : 'A') : (b ? 'B' : 'Neither'), out:pass(ok)};
    }
  };
}

function brackets(inputs, key, subtract) {
  const first = subtract ? 'Subtract □' : 'Add □';
  const other = subtract ? 'Divide by 2' : 'Multiply by 3';
  const inside = (n,k) => subtract ? n-k : n+k;
  const outside = n => subtract ? n/2 : n*3;
  const expression = n => '(' + n + (subtract ? ' − □) ÷ 2' : ' + □) × 3');
  const result = outside(inside(inputs[0],key));
  return {
    kind:'brackets', inputs, subtract, first,
    prompt:'Find the missing key.',
    wiring:expression(inputs[0]) + ' = ' + result + '. Every row uses the same key.',
    slots:[menu('First step', [first,other]), menu('Key: □', [key,key+1,key-1])],
    reasons:subtract ? ['Double, then add the key', 'Add the key, then double'] :
      ['Divide by 3, then take off the key', 'Take off the key, then divide by 3'],
    reasonPrompt:'How do you get back to the input?',
    tip:'Work backwards from ' + result + '. First undo the operation outside the brackets.',
    why:subtract ? 'Double ' + result + ' to get ' + result*2 + '. Add ' + key + ' to recover ' + inputs[0] + '.' :
      'Divide ' + result + ' by 3 to get ' + result/3 + '. Take off ' + key + ' to recover ' + inputs[0] + '.',
    step(input, order, k) {
      const innerFirst = order === first;
      const midway = innerFirst ? inside(input,k) : outside(input);
      return {via:'via ' + midway, midway, out:innerFirst ? outside(midway) : inside(midway,k)};
    }
  };
}

function year3(rng) {
  const n = 10 * (1 + Math.floor(rng()*4));
  const s = rng() < 0.5 ? 2 : 3;
  const m = n + 10;
  return [
    digitGate('Pass only multiples of 5.', [5,7,10,13,20], ['0 or 5','0','5'], 'Pass',
      ['The endings alternate: 5, 0', 'Only 5 can end a multiple of 5'],
      'Count by fives: 5, 10, 15, 20. Listen for the last digit.',
      'Counting by fives lands on a 5 or a 0 each time.'),
    digitGate('Pass numbers that make pairs with none left.', [n+4,n+5,n+10,n+13,rng()<0.5?n+18:n+17],
      ['0 2 4 6 8','0 or 5','0'], 'Pass', ['Ten makes five pairs', 'Ten leaves one spare'],
      'Pair up the ones. A group of ten is already five pairs.',
      'All the tens pair up. The last digit tells us if a single is left.'),
    loop(s, 'Is this number below ' + 4*s + '?', v => v < 4*s, [plus(s),plus(1)], [times(2),plus(s)],
      ['First equal jumps, then doubles', 'The jump never changes'],
      'Compare the first two jumps. “Below” does not include ' + 4*s + '.',
      'Keep adding ' + s + ' until ' + 4*s + '. From there each answer doubles.'),
    digitGate('Stop full tens. Pass the rest.', [n,n+1,n+5,n+10,rng()<0.5?n+20:n+15], ['0','0 or 5','5'], 'Stop',
      ['All full tens end in 0', 'Full tens may end in 5'],
      'What is left in the ones place after making full groups of ten?',
      'Full tens have zero ones left. A number ending in 5 still has five loose ones.'),
    loop(s, 'Is this number below ' + 4*s + '?', v => v < 4*s, [times(2),plus(1)], [plus(2),times(2)],
      ['The last jumps are +2', 'The last jumps are doubles'],
      'Compare a jump before ' + 4*s + ' with one after it.',
      'Double twice to reach ' + 4*s + '. After that the jumps stay at two.'),
    digitGate('Stop numbers you can count to by fives.', [m,m+2,m+5,m+8,rng()<0.5?m+11:m+15],
      ['0 or 5','5','0 2 4 6 8'], 'Stop', ['Every full ten also makes fives', 'No full ten makes fives'],
      'Try counting by fives from zero. Which endings take the Stop exit?',
      'Every ten holds two fives, so numbers ending in either 0 or 5 stop.')
  ];
}

function year4(rng) {
  const n = (1 + Math.floor(rng()*7))*10;
  const a = rng() < 0.5 ? 3 : 5;
  const b = a === 3 ? 5 : 3;
  const s = rng() < 0.5 ? 2 : 4;
  return [
    loop(3, 'Is this number odd?', v => !isEven(v), [plus(1),times(3)], [plus(2),plus(1)],
      ['Only the start is odd', 'Every answer is odd'],
      'An odd number has one spare. Add 1 to make a new pair.',
      'Adding one turns an odd number even. After that, adding a pair keeps it even.'),
    digitGate('Pass odd numbers using the last digit.', [n+2,n+5,n+8,n+11,rng()<0.5?n+17:n+18],
      ['0 2 4 6 8','0 or 5','0'], 'Stop', ['An odd number leaves one unpaired', 'An odd number splits into pairs'],
      'You can test for even endings and send matches to Stop.',
      'Every ten splits into pairs. With an odd ones digit, one counter always remains.'),
    loop(a, 'Is this number odd?', v => !isEven(v), [plus(a),plus(2)], [plus(b),times(2)],
      ['Odd jumps swap odd and even', 'Odd jumps always give odd answers'],
      'Put two single counters together. What happens to the pair?',
      'Two odd amounts have two spare ones, making one pair. An even plus an odd leaves one spare.'),
    loop(s, 'Is this number even?', isEven, [plus(3),plus(2)], [times(2),plus(2)],
      ['Doubling always makes pairs', 'Doubling an odd gives an odd'],
      'Use the first odd answer as a new input. Which block would turn it even?',
      'Add three to an even number to get an odd number. Doubling that makes an even number again.'),
    loop(a, 'Is this number below ' + 3*a + '?', v => v < 3*a, [times(3),plus(3)], [plus(4),times(2)],
      ['Three lots of an odd stay odd', 'Three lots of an odd are even'],
      'Take three odd groups. Pair up their three spare counters.',
      'Three single counters make a pair and one spare. Adding four more never changes that odd ending.'),
    loop(s, 'Is this number below ' + (s+3*a) + '?', v => v<s+3*a, [plus(a),times(2)], [times(3),plus(3)],
      ['Odd + odd is even, odd × odd is odd', 'Odd + odd and odd × odd are both odd'],
      'Track the spare ones as you add. What happens when you switch to three equal groups?',
      'Each odd jump swaps even and odd. Three groups of an odd number leave one spare, so the last answers stay odd.')
  ];
}

function year5(rng) {
  const k = rng()<0.5 ? 3 : 4;
  const large = 12*k;
  return [
    sieve('Pass multiples shared by 2 and 3.', [2,3,6,8,12], multiple(2), [multiple(3),multiple(4)], 'Both',
      ['Every sixth number passes', 'Every third number passes'],
      'Six makes whole groups of two and of three. Three alone cannot do both.',
      'Both tests must pass. The first positive match is 6, then 12, 18 and so on.'),
    sieve('Pass multiples shared by 3 and 4.', [6,8,12,18,rng()<0.5?24:27], multiple(3),
      [multiple(4),multiple(2),factor(4)], 'Both', ['12 is the first positive match', '6 is the first positive match'],
      'Six fits groups of three. Does it also fit whole groups of four?',
      'Of 3, 6, 9 and 12, only 12 is in the fours. The next match is 24.'),
    sieve('Pass factors shared by 24 and 36.', [4,6,8,9,rng()<0.5?12:18], factor(24),
      [factor(36),multiple(36),factor(16)], 'Both',
      ['12 divides both numbers exactly', '12 must be bigger than both'],
      'A factor fits into a number without a leftover. Try rows of 8 in both numbers.',
      'Twelve fits twice into 24 and three times into 36. Eight fits into 24 but not into 36.'),
    sieve('Pass multiples of 4 or 6, including both.', [3,4,6,12,rng()<0.5?16:2], multiple(4),
      [multiple(6),factor(6),multiple(8)], 'At least one',
      ['12 passes both tests', '12 must fail because it fits both'],
      'Test 6 and 12 separately. Let a number through even if it passes just one test.',
      'Six passes B alone. Twelve passes A and B. Both numbers belong in the result.'),
    sieve('Pass multiples of 5 except full tens.', [5,10,12,15,rng()<0.5?20:25], multiple(5),
      [multiple(10),multiple(3),factor(10)], 'A but not B',
      ['Passing numbers end in 5', 'Passing numbers end in 0'],
      'Look at which of the fives must be removed. A full ten is also a multiple of five.',
      'The fives end in 0 or 5. Removing the full tens leaves exactly those ending in 5.'),
    sieve('Pass factors of ' + large + ' that are multiples of ' + k + '.', [2,k,5,12,rng()<0.5?5*k:2*k], factor(large),
      [multiple(k),factor(k),multiple(5)], 'Both',
      ['A factor fits into the target', 'A factor must be larger than the target'],
      'Check both directions. The input must fit into ' + large + ', and ' + k + ' must fit into the input.',
      'Twelve fits into ' + large + ' exactly. It is also a whole number of ' + k + 's. One test alone is not enough.')
  ];
}

function year6(rng) {
  const t = rng()<0.5 ? 0.25 : 0.5;
  const n = rng()<0.5 ? 2 : 4;
  const k = 2 + Math.floor(rng()*3);
  return [
    loop(0.5, 'Is this number below 1?', v => v<1, [plus(0.25),times(2)], [plus(0.5),plus(0.25)],
      ['The step doubles at 1', 'The value doubles each time'],
      'Compare 0.5 with 0.75. At exactly 1, use the No block.',
      'The step grows from 0.25 to 0.5. The step doubles, not the number.'),
    loop(t, 'Is the strip shorter than one whole?', v => v<1,
      [quarter(1),quarter(2)], [quarter(2),quarter(1)],
      ['Four tiles make one whole', 'Two tiles make one whole'],
      'Each tile is one quarter. Notice when the next group of four begins.',
      'Build to four quarters one tile at a time. Then add two tiles, or half a whole, each turn.', true),
    loop(t, 'Is this number below ' + (t+2.5) + '?', v => v < t+2.5,
      [plus(1.25),plus(1.5)], [times(2),plus(2)],
      ['Once doubling, the jumps grow', 'All jumps are equal'],
      'Look at the differences first. Then compare each output with twice the previous one.',
      'After two jumps of 1.25 the machine doubles its input. Now the jumps grow too.'),
    loop(n, 'Is this number below ' + 4*n + '?', v => v < 4*n,
      [times(2),plus(2)], [plus(2),times(2)],
      ['Doubling depends on the input', 'The +2 jump grows with the input'],
      'A double and a jump of two agree at 2. Do they agree at 4?',
      'A doubling step adds another copy of the input. Adding two always makes a jump of two.'),
    brackets([4,5,6,7,8], k, false),
    brackets([18,20,22,24,26], 2*k, true)
  ];
}

function formatNumber(value, tiles) {
  return tiles ? value*4 + '/4' : String(value);
}

function shuffle(list, rng) {
  const options = [...list];
  for (let i=options.length-1; i>0; i--) {
    const j = Math.floor(rng() * (i+1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}

// Feedback loops feed back the *player's* previous output, not the target.
// Gates and equations instead receive a fresh number for each row.
export function runMachine(q, blocks) {
  if (!Array.isArray(blocks) || blocks.length !== q.slots.length ||
      q.slots.some((s,i) => !s.values.includes(blocks[i]))) return null;
  const result = [];
  for (let i=0; i<4; i++) {
    const input = q.inputs ? q.inputs[i] : i ? result[i-1].out : q.start;
    result.push({input, ...q.step(input, ...blocks)});
  }
  return result;
}

function prepare(spec, rng, practice) {
  const key = spec.slots.map(s => s.values[0]);
  const goal = runMachine(spec, key);
  const last = spec.inputs ? spec.inputs[4] : goal[3].out;
  const prediction = spec.step(last, ...key).out;
  const alternatives = new Set();
  for (const a of spec.slots[0].values) for (const b of spec.slots[1].values) {
    alternatives.add(spec.step(last,a,b).out);
  }
  alternatives.delete(prediction);
  return {
    ...spec, practice, goal, last, prediction, reason:spec.reasons[0],
    slots:spec.slots.map(s => menu(s.name, shuffle(s.values, rng))),
    choices:shuffle([prediction,...shuffle(alternatives,rng).slice(0,2)],rng),
    reasons:shuffle(spec.reasons, rng),
    coach:practice ? 'Try ' + key.join(' → ') + '. Run it. Match each goal, then predict one more.' : null
  };
}

export function makeMachineRound(year=3, rng=Math.random) {
  const build = year === 6 ? year6 : year === 5 ? year5 : year === 4 ? year4 : year3;
  return build(rng).map((spec,i) => prepare(spec, rng, i===0));
}

export function checkMachine(q, blocks, prediction, reason) {
  const trace = runMachine(q,blocks);
  if (!trace) return {ok:false,message:'Choose a block in both rows first.'};
  const bad = trace.findIndex((r,i) => r.out !== q.goal[i].out);
  if (bad >= 0) {
    const r = trace[bad];
    return {ok:false,message:'Row ' + (bad+1) + ': ' + formatNumber(r.input,q.tiles) + ' gave ' +
      formatNumber(r.out,q.tiles) + '. Change a block and run again. ' + q.tip};
  }
  if (prediction !== q.prediction) return {ok:false,message:'The four trials match. Send ' +
    formatNumber(q.last,q.tiles) + ' through your machine once more.'};
  if (reason !== q.reason) return {ok:false,message:'Your prediction works! Check the explanation against every row.'};
  return {ok:true};
}

// Trace only the visible trial being inspected. A branch shows the block
// that actually ran; a bracket program keeps its true intermediate value.
export function inspectTrial(q, blocks, trace, index) {
  const row = trace?.[index], goal = q.goal?.[index];
  if (!row || !goal || !blocks) return null;
  const [a,b] = blocks;
  const fmt = value => formatNumber(value,q.tiles);
  let path, operation;
  if (q.kind === 'loop') {
    path = row.via + ' branch';
    operation = row.via === 'Yes' ? a : b;
  } else if (q.kind === 'gate') {
    path = row.via === 'Match' ? 'Digit matches' : 'Other digit';
    operation = 'Match ' + a;
  } else if (q.kind === 'sieve') {
    path = {A:'Only test A',B:'Only test B',Both:'Both tests',Neither:'Neither test'}[row.via];
    operation = 'Pass if: ' + b;
  } else {
    const inside = (q.subtract ? '−' : '+') + b;
    const outside = q.subtract ? '÷2' : '×3';
    const steps = a === q.first ? [inside,outside] : [outside,inside];
    path = steps[0] + ' → ' + fmt(row.midway) + ' → ' + steps[1];
    operation = 'Two steps';
  }
  return {input:fmt(row.input), path, operation, output:fmt(row.out),
    goal:fmt(goal.out), matches:row.out === goal.out};
}

const robotAsset = new URL('./pocket-robot.svg', import.meta.url).href;

export function machineBoard(q, update, {element, button, optionsGroup}) {
  const board = element('div','y3-board nm-board');
  const blocks = [null,null];
  const label = text => element('div','nm-label',text);
  const fmt = n => formatNumber(n,q.tiles);
  const controls = element('div','nm-controls');
  const report = element('div','nm-report');
  const finish = element('div','nm-finish');
  const run = button('Run machine', trial, 'nm-run');
  run.disabled = true;
  let prediction, reason;
  const banner = element('div','nm-banner');
  const robot = element('img','nm-robot');
  robot.src = robotAsset;
  robot.alt = '';
  robot.width = robot.height = 56;
  const title = element('div','nm-title');
  title.append(element('span','nm-stamp','ASSEMBLY LINE'),
    element('strong','','Pocket Robot'),
    element('span','nm-instructions','Fit two blocks, then follow the trials.'));
  banner.append(robot,title);
  board.append(banner,element('div','nm-wires',q.wiring));
  if (q.practice) board.append(element('div','nm-coach',q.coach));
  for (const [i,slot] of q.slots.entries()) {
    const row = element('div','nm-slot');
    const caption = label(slot.name);
    const chip = element('span','nm-module',String(i+1));
    chip.setAttribute('aria-hidden','true');
    caption.prepend(chip);
    row.append(caption, optionsGroup(slot.name, slot.values, String, value => {
      if (blocks[i] === value) return;
      blocks[i] = value;
      prediction = reason = undefined;
      run.disabled = blocks.includes(null);
      finish.replaceChildren();
      drawTable(null);
      update(false);
    }));
    controls.append(row);
  }
  board.append(controls,run,report,finish);
  drawTable(null);

  function drawTable(trace) {
    const table = element('table','nm-table');
    table.setAttribute('aria-label','Four machine trials');
    const head = table.createTHead().insertRow();
    for (const title of ['Goal','Input → Out','Path']) {
      const cell = element('th','',title);
      cell.scope = 'col';
      head.append(cell);
    }
    const body = table.createTBody();
    for (const [i,goal] of q.goal.entries()) {
      const actual = trace?.[i];
      const row = body.insertRow();
      const target = row.insertCell();
      target.textContent = fmt(goal.out);
      if (q.tiles) {
        const strip = element('span','nm-strip');
        strip.setAttribute('aria-hidden','true');
        for (let t=0; t<goal.out*4; t++) strip.append(element('i',''));
        target.append(strip);
      }
      const input = actual ? actual.input : goal.input;
      row.insertCell().textContent = fmt(input) + ' → ' + (actual ? fmt(actual.out) : '?');
      row.insertCell().textContent = actual ? actual.via : '–';
    }
    report.replaceChildren();
    if (trace) {
      const panel = element('div','nm-inspect');
      panel.setAttribute('aria-label','Inspect the trial route');
      const route = element('div','nm-route');
      route.setAttribute('aria-live','polite');
      const focusRow = (index) => {
        const row = inspectTrial(q,blocks,trace,index);
        for (const [i,b] of [...body.rows].entries()) b.classList.toggle('nm-inspected',i === index);
        const stage = (kind,text,detail='') => {
          const item = element('div','nm-stage');
          item.append(element('span','nm-stage-label',kind),element('strong','',text));
          if (detail) item.append(element('span','nm-stage-detail',detail));
          return item;
        };
        const line = element('div','nm-belt');
        line.append(stage('IN',row.input),stage('RULE',row.path,row.operation),stage('OUT',row.output));
        const result = element('p','nm-route-result',
          row.matches ? '✓ Matches the goal: ' + row.goal : '× Goal was ' + row.goal + '. Try a different block.');
        result.dataset.match = String(row.matches);
        route.replaceChildren(line,result);
      };
      const firstMismatch = trace.findIndex((row,i) => row.out !== q.goal[i].out);
      const initial = Math.max(firstMismatch,0);
      const tabs = optionsGroup('Inspect trial', [0,1,2,3], i=>'Trial '+(i+1), focusRow);
      tabs.classList.add('nm-trials');
      tabs.children[initial].setAttribute('aria-pressed','true');
      panel.append(tabs,route);
      focusRow(initial);
      report.append(table,panel);
    } else {
      report.append(table);
    }
  }

  function trial(event) {
    const trace = runMachine(q,blocks);
    if (!trace) return;
    drawTable(trace);
    const question = (q.kind === 'loop' ? 'Next step from ' : 'New input: ') + fmt(q.last) + ' → ?';
    const explain = q.reasonPrompt ?? 'Which explanation fits?';
    const refresh = () => update(prediction !== undefined && reason !== undefined);
    finish.replaceChildren(
      label(question), optionsGroup(question,q.choices,fmt,value => {prediction=value; refresh();}),
      label(explain), optionsGroup(explain,q.reasons,String,value => {reason=value; refresh();})
    );
    run.disabled = true;
    update(false);
    if (event?.detail === 0) report.querySelector('.nm-trials button[aria-pressed=true]')?.focus({preventScroll:true});
  }

  return {board,prompt:q.prompt,tip:q.tip,why:q.why,check:() => checkMachine(q,blocks,prediction,reason)};
}

export function mountNumberMachines(host, options={}) {
  return mountJourney(host,'number-machines',rng => makeMachineRound(options.year,rng),machineBoard,options);
}
