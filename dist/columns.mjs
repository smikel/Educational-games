import { createFreshRounds } from './practice-round.mjs';
import { counterStart, counterActions, moveCounters, placeValues, describeBox } from './column-counters.mjs';

// Index order matches the paper: hundreds, tens, ones.
const places = ['hundreds', 'tens', 'ones'];
const unit = ['hundred', 'ten', 'one'];
const digits = n => String(n).padStart(3, '0').split('').map(Number);
const empty = () => [null, null, null];

function field(slot, index, value, prompt, hint) {
  return {slot, index, value, prompt, hint, size: String(value).length};
}

export function buildColumnProblem(top, operator, bottom, {blankWhenNoCarry = false} = {}) {
  const op = operator === '-' ? '−' : operator;
  const adding = op === '+';
  const result = adding ? top + bottom : top - bottom;
  if (!['+', '−'].includes(op) || ![top, bottom, result].every(n => Number.isInteger(n) && n >= 0 && n <= 999)
      || top < 10) throw new RangeError('Use a two- or three-digit sum or difference below 1,000.');
  const first = Math.max(top, result) >= 100 ? 0 : 1;
  const upper = digits(top);
  const lower = digits(bottom);
  const notes = empty();
  const steps = [];
  for (let index = 2; index >= first; index--) {
    const before = notes.slice();
    const entries = [];
    const note = (column, n, text, hint) => {
      notes[column] = n;
      entries.push(field('note', column, n, text, hint));
    };
    const place = places[index];
    let example, answer, instruction;
    if (adding) {
      const carryIn = notes[index] ?? 0;
      const sum = upper[index] + lower[index] + carryIn;
      const work = upper[index] + ' + ' + lower[index] + (carryIn ? ' + 1 carried' : '');
      answer = sum % 10;
      const hasCarryBox = index > first && (!blankWhenNoCarry || sum >= 10);
      instruction = work + '. Write ' + (sum >= 10 ? 'the last digit' : 'the answer') +
        ' in the bottom ' + place + ' box.';
      // Like paper: write the current answer digit first, then carry.
      entries.push(field('answer', index, answer, instruction, sum >= 10
        ? work + ' = ' + sum + '. Write ' + answer + ' below. The ' + Math.floor(sum / 10) + ' goes in the next column.'
        : work + ' = ' + sum + '. Write ' + answer + ' below.'));
      if (hasCarryBox) {
        const next = places[index - 1];
        const carry = Math.floor(sum / 10);
        note(index - 1, carry, carry
          ? 'Carry 1. Write it in the small box above the ' + next + ' column.'
          : 'Nothing to carry. Put 0 in the small box above the ' + next + ' column.',
        work + ' = ' + sum + (carry ? '. Put the 1 above the ' + next + ' column.' : '. There is nothing to carry.'));
      }
      example = 'Add the digits in this column, including any small carried number above.';
    } else {
      const current = notes[index] ?? upper[index];
      if (current < lower[index]) {
        // An intervening zero gets ten units, then gives one to its right.
        let source = index - 1;
        while (source >= first && (notes[source] ?? upper[source]) === 0) source--;
        if (source < first) throw new RangeError('No place available to exchange.');
        const lender = notes[source] ?? upper[source];
        const throughZero = source < index - 1;
        const targetDigit = lower[index];
        const sourcePlace = places[source];
        note(source, lender - 1,
          (throughZero ? 'There are no tens to exchange. ' : 'You can’t take ' + targetDigit + ' from ' + current + '. ') +
          'Exchange 1 ' + unit[source] + '. Above the ' + lender + ', write how many ' + sourcePlace + ' are left.',
          lender + ' − 1 = ' + (lender - 1) + '. Write ' + (lender - 1) + ' above the crossed-out ' + lender + '.');
        for (let column = source + 1; column < index; column++) {
          note(column, 9, 'You made 10 ' + places[column] + '. Exchange 1 of them. Write how many are left above the 0.',
            '10 − 1 = 9. Write 9 above the 0.');
        }
        note(index, current + 10, 'You gained 10 ' + place + '. Write the new total above this column.',
          current + ' + 10 = ' + (current + 10) + '. Write both digits above the ' + current + '.');
        instruction = 'Use the new top number: ' + (current + 10) + ' − ' + targetDigit +
          '. Write the answer in the bottom ' + place + ' box.';
        example = (current + 10) + ' − ' + targetDigit + ' = ' + ((current + 10) - targetDigit) +
          '. Write the answer below.';
      } else {
        const traded = notes[index] === null ? '' : 'Use the new number above the crossed-out digit. ';
        instruction = traded + current + ' − ' + lower[index] + '. Write the answer in the bottom ' + place + ' box.';
        example = current + ' − ' + lower[index] + ' = ' + (current - lower[index]) + '. Write the answer below.';
      }
      answer = (notes[index] ?? upper[index]) - lower[index];
    }
    if (!adding) entries.push(field('answer', index, answer, instruction, example));
    steps.push({index, place, before, after: notes.slice(), entries, answer, example});
  }
  return {top, op, bottom, upper, lower, first, result, steps};
}

export function makeColumnRound(rng = Math.random, mode = 'year3') {
  const n = (a, b) => a + Math.floor(rng() * (b - a + 1));
  if (mode === 'year3') {
    const add = (a, b) => buildColumnProblem(a, '+', b, {blankWhenNoCarry: true});
    return [
      add(10 * n(2, 4) + n(2, 4), 10 * n(1, 3) + n(2, 5)),
      add(10 * n(2, 4) + n(5, 8), 10 * n(1, 3) + n(5, 8)),
      buildColumnProblem(10 * n(4, 7) + n(6, 9), '−', 10 * n(1, 2) + n(2, 5)),
      buildColumnProblem(10 * n(4, 7) + n(2, 4), '−', 10 * n(1, 2) + n(5, 8)),
      add(100 * n(1, 4) + 10 * n(1, 4) + n(1, 4), 100 * n(1, 3) + 10 * n(1, 4) + n(1, 5))
    ];
  }
  const hundreds = n(4, 9);
  const ones = n(1, 6);
  return [
    buildColumnProblem(10 * n(2, 5) + n(5, 9), '+', 10 * n(1, 3) + n(5, 9), {blankWhenNoCarry: true}),
    buildColumnProblem(10 * n(5, 8) + n(1, 4), '−', 10 * n(1, 3) + n(5, 9)),
    buildColumnProblem(100 * n(2, 5) + 10 * n(5, 9) + n(2, 9),
      '+', 100 * n(1, 3) + 10 * n(5, 9) + n(4, 9), {blankWhenNoCarry: true}),
    buildColumnProblem(100 * hundreds + ones, '−', 100 * n(1, hundreds - 2) + 10 * n(2, 9) + n(ones + 1, 9))
  ];
}

export function checkColumn(step, values) {
  const complete = values.length === step.entries.length && step.entries.every((f, i) =>
    /^\d+$/.test(String(values[i])) && String(values[i]).length === f.size);
  const wrong = [];
  if (complete) step.entries.forEach((f, i) => {
    if (String(values[i]) !== String(f.value)) wrong.push(i);
  });
  return {complete, correct: complete && wrong.length === 0, wrong};
}

// Each checked box has a single clear place on the paper; a column still earns one carrot.
const counterModeKey = 'little-thinkers-column-counters-v1';
export function mountColumns(host, {onComplete, onAttempt, onRoundStart, rng = Math.random} = {}) {
  const make = (tag, cls, label) => {
    const el = host.ownerDocument.createElement(tag);
    el.className = cls;
    if (label != null) el.textContent = label;
    return el;
  };
  function button(cls, label, handler) {
    const el = make('button', cls, label);
    el.type = 'button';
    el.addEventListener('click', handler);
    return el;
  }
  const root = make('section', 'math-game columns-game');
  root.setAttribute('aria-label', 'Column Maths');
  const status = make('div', 'play-status');
  const depot = make('strong', 'parcel-depot', 'Tiny Parcel Depot');
  const lesson = make('div', 'column-lesson');
  const task = make('strong', 'column-task');
  const guide = make('p', 'column-guide');
  guide.id = 'column-step-guide';
  guide.setAttribute('aria-live', 'polite');
  lesson.append(task, guide);
  const board = make('div', 'column-board');
  board.setAttribute('role', 'group');
  const feedback = make('p', 'column-feedback');
  feedback.setAttribute('role', 'status');
  const counterPane = make('section', 'column-counters');
  counterPane.setAttribute('aria-label', 'Place value counters');
  const bins = make('div', 'counter-bins');
  const explain = make('p', 'counter-message');
  explain.setAttribute('role', 'status');
  const controls = make('div', 'counter-controls');
  counterPane.append(bins, explain, controls);
  const helpLine = make('div', 'column-help-line');
  const toggle = button('outline-btn column-toggle', 'Show counters', () => {
    counterMode = !counterMode;
    try { localStorage.setItem(counterModeKey, counterMode ? 'yes' : 'no'); } catch {}
    paintCounters();
  });
  toggle.setAttribute('aria-controls','column-counter-panel');
  counterPane.id = 'column-counter-panel';
  helpLine.append(toggle);
  const pad = make('div', 'column-pad');
  pad.setAttribute('role', 'group');
  pad.setAttribute('aria-label', 'Number pad');
  const actions = make('div', 'game-actions');
  const hint = button('outline-btn', 'Hint', () => { feedback.textContent = step.entries[selected].hint || step.example; });
  const clear = button('outline-btn', 'Erase', erase);
  const check = button('primary-btn', 'Check box', submit);
  let mode = 'year3', counterMode = false;
  try { counterMode = localStorage.getItem(counterModeKey) === 'yes'; } catch {}
  let round, problem, step, problemIndex, stepIndex, total, firstTry;
  let activeBox, values, selected, tried, finished, validNotes;
  let counts, taken, counterAction, counterText;
  const resetCounters = () => {
    counts = counterStart(problem,step);
    taken = false;
    counterText = '';
    // Reset only the optional moves; never undo the checked paper working.
    step.entries.slice(0, selected).forEach(applyCheckedMove);
    counterAction = null;
  };

  function begin(nextMode = mode) {
    mode = nextMode;
    round = createFreshRounds('columns:' + mode, {key:q=>JSON.stringify([q.top,q.op,q.bottom])})(() => makeColumnRound(rng, mode));
    total = round.reduce((sum, q) => sum + q.steps.length, 0);
    firstTry = problemIndex = stepIndex = 0;
    onRoundStart?.();
    newStep();
  }

  function drawBoard() {
    board.replaceChildren();
    board.setAttribute('aria-label', problem.top + (problem.op === '+' ? ' plus ' : ' minus ') + problem.bottom);
    const subtracting = problem.op === '−';
    board.classList.toggle('column-subtraction', subtracting);
    // The source of an exchange can be two places away from the answer.
    const active = finished ? -1 : step.entries[selected].index;
    board.classList.toggle('column-short', problem.first === 1);
    const notes = finished ? step.after : validNotes;
    const answers = empty();
    problem.steps.slice(0, stepIndex + (finished ? 1 : 0)).forEach(s => { answers[s.index] = s.answer; });
    step.entries.slice(0,selected).filter(f => f.slot === 'answer').forEach(f => { answers[f.index] = f.value; });
    activeBox = null;
    const blank = () => make('span', 'column-empty', '');
    function box(slot, index, stored) {
      const cls = 'column-box column-' + slot;
      const name = places[index] + ' ' + (slot === 'note' ? (problem.op === '+' ? 'carry' : 'working') : 'answer');
      const current = !finished && step.entries[selected];
      if (current && current.slot === slot && current.index === index) {
        const el = button(cls + ' selected', '', () => { pad.children[0]?.focus?.({preventScroll:true}); });
        el.setAttribute('aria-describedby', guide.id);
        activeBox = el;
        return el;
      }
      if (stored !== null) {
        const past = make('span', cls + ' done', stored);
        past.setAttribute('role', 'img');
        past.setAttribute('aria-label', name + ' ' + stored);
        return past;
      }
      if (slot === 'note') return blank();
      const future = make('span', cls + ' waiting', '');
      future.setAttribute('aria-label', name + ' later');
      return future;
    }
    function row(cls, sign, cell) {
      const line = make('div', 'column-row ' + cls);
      line.append(make('span', 'column-sign', sign));
      for (let i = 0; i < 3; i++) line.append(i < problem.first ? blank() : cell(i));
      board.append(line);
    }
    row('column-head', '', i => make('span', i === active ? 'current' : '', places[i]));
    row('column-notes', '', i => box('note', i, notes[i]));
    row('column-top', '', i => {
      const el = make('span', 'column-digit' + (i === active ? ' current' : ''));
      const digit = make('span', 'column-numeral', problem.upper[i]);
      const editing = !finished && subtracting && step.entries[selected].slot === 'note' && step.entries[selected].index === i;
      if (subtracting && (notes[i] !== null || editing)) {
        el.classList.add('crossed');
        digit.setAttribute('role', 'img');
        digit.setAttribute('aria-label', problem.upper[i] + ', crossed out');
      }
      el.append(digit);
      return el;
    });
    const lowerFirst = problem.bottom >= 100 ? 0 : problem.bottom >= 10 ? 1 : 2;
    row('column-bottom', problem.op, i => make('span', 'column-digit' + (i === active ? ' current' : ''),
      i < lowerFirst ? '' : problem.lower[i]));
    row('column-answers', '', i => box('answer', i, answers[i]));
  }

  function moveParcels(id) {
    const moved = moveCounters(problem, step, counts, taken, id);
    if (!moved) return;
    counts = moved.counts;
    taken = moved.taken;
    counterAction = moved;
    counterText = moved.message;
  }
  function applyCheckedMove(field) {
    // A hand-packed tray may already be ahead. Don't exchange the same ten twice.
    const [action] = counterActions(problem, step, counts, taken);
    if (action?.index === field.index && (action.id === 'bundle' || action.id === 'split'))
      moveParcels(action.id);
  }
  function paintCounters(focusAction = false) {
    toggle.textContent = counterMode ? 'Hide counters' : 'Show counters';
    toggle.setAttribute('aria-expanded', String(counterMode));
    counterPane.hidden = !counterMode || finished;
    if (counterPane.hidden) return;
    bins.replaceChildren();
    for (let i = 0; i < 3; i++) {
      const bin = make('div','counter-bin');
      bin.setAttribute('data-place',places[i]);
      bin.setAttribute('data-count',String(counts[i]));
      if (i === step.entries[selected].index) bin.classList.add('counter-active');
      if (counterAction?.from === i) bin.classList.add('counter-from');
      if (counterAction?.to === i) bin.classList.add('counter-to');
      const tally = make('p', 'counter-tally', counts[i] + ' ' + (counts[i] === 1 ? unit[i] : places[i]));
      const parcels = make('div', 'parcel-stack');
      parcels.setAttribute('aria-hidden', 'true');
      // Two rows of five make a visible ten. Keep loose parcels separate.
      if (counts[i] === 0) parcels.append(make('span', 'counter-zero', '—'));
      for (let start = 0; start < counts[i]; start += 10) {
        const size = Math.min(counts[i] - start, 10);
        const tray = make('div', size === 10 ? 'parcel-tray packed' : 'parcel-tray');
        for (let j = 0; j < size; j++) tray.append(make('span', 'parcel', placeValues[i]));
        parcels.append(tray);
      }
      bin.append(tally, parcels);
      bins.append(bin);
    }
    explain.textContent = counterText || (problem.op === '+'
      ? 'The ' + step.place + ' tray includes both rows. Pack ten together when you can.'
      : 'Split a bundle if you need more ' + step.place + ', then take away ' + problem.lower[step.index] + '.');
    controls.replaceChildren();
    const allowed = counterActions(problem,step,counts,taken);
    let nextControl;
    allowed.forEach(action => {
      nextControl = button('outline-btn', action.label, () => {
        moveParcels(action.id);
        paintCounters(true);
      });
      controls.append(nextControl);
    });
    const checked = step.entries.slice(0, selected);
    if (counterAction && (taken || !checked.some(field => field.index === counterAction.from))) {
      controls.append(button('counter-reset','Reset counters', () => { resetCounters(); paintCounters(true); }));
    }
    if (focusAction) (nextControl ?? controls.children[0] ?? activeBox).focus();
  }
  function refresh() {
    const f = step.entries[selected];
    const value = values[selected];
    activeBox.textContent = value || (f.size === 2 ? '··' : '?');
    const title = f.slot === 'answer' ? 'answer' : (problem.op === '+' ? 'carry' : 'working');
    activeBox.setAttribute('aria-label', places[f.index] + ' ' + title + ': ' + (value || 'blank') +
      (f.size === 2 ? ', two digits' : ''));
    const place = places[f.index];
    task.textContent = place[0].toUpperCase() + place.slice(1) + ' · ' +
      (f.slot === 'answer' ? 'Answer below the line' : (problem.op === '+' ? 'Carry above the line' : 'Exchange and update the top'));
    guide.textContent = describeBox(problem, step, f);
    clear.disabled = !value;
    check.disabled = value.length !== f.size;
  }
  function enter(digit) {
    if (finished) return;
    const f = step.entries[selected];
    feedback.textContent = '';
    if (values[selected].length >= f.size) values[selected] = '';
    values[selected] += digit;
    refresh();
  }
  function erase() {
    if (finished) return;
    values[selected] = values[selected].slice(0, -1);
    feedback.textContent = '';
    refresh();
  }
  function newStep() {
    problem = round[problemIndex];
    step = problem.steps[stepIndex];
    selected = 0;
    finished = tried = false;
    validNotes = step.before.slice();
    values = step.entries.map(() => '');
    const ticket = make('span', '', 'Sum ' + (problemIndex + 1) + ' of ' + round.length);
    ticket.append(make('small', '', problem.op === '+' ? 'Add' : 'Subtract'));
    status.replaceChildren(depot, ticket);
    resetCounters();
    drawBoard();
    actions.replaceChildren(hint, clear, check);
    root.replaceChildren(status, board, lesson, helpLine, counterPane, pad, actions, feedback);
    feedback.textContent = '';
    refresh();
    paintCounters();
  }
  function focusBox() {
    activeBox.focus({preventScroll: true});
    activeBox.scrollIntoView?.({block:'nearest'});
  }
  function submit() {
    if (finished) return;
    const f = step.entries[selected];
    if (values[selected].length !== f.size) return;
    if (String(f.value) !== values[selected]) {
      tried = true;
      values[selected] = '';
      refresh();
      feedback.textContent = 'Try this box again. The boxes you already checked stay put.';
      onAttempt?.(false);
      focusBox();
      return;
    }
    if (f.slot === 'note') validNotes[f.index] = f.value;
    if (selected + 1 < step.entries.length) {
      applyCheckedMove(f);
      selected++;
      drawBoard();
      refresh();
      paintCounters();
      feedback.textContent = 'Right. Go to the highlighted box.';
      focusBox();
      return;
    }
    if (!tried) firstTry++;
    finished = true;
    onAttempt?.(true);
    if (stepIndex + 1 < problem.steps.length) {
      stepIndex++;
      newStep();
      feedback.textContent = 'Correct! Move one column left.';
      focusBox();
      return;
    }
    drawBoard();
    const last = problemIndex + 1 === round.length;
    status.replaceChildren(depot, make('span', '', last ? 'Round solved!' : 'Sum ' + (problemIndex + 1) + ' solved!'));
    task.textContent = last ? 'Nice work!' : 'That sum is finished';
    guide.textContent = problem.top + ' ' + problem.op + ' ' + problem.bottom + ' = ' + problem.result;
    feedback.textContent = last ? 'You solved all ' + round.length + ' sums!' : 'You checked every column.';
    const next = button('primary-btn', last ? 'Play again' : 'Next sum', () => {
      if (last) begin();
      else { problemIndex++; stepIndex = 0; newStep(); }
      focusBox();
    });
    actions.replaceChildren(next);
    if (last) actions.append(button('outline-btn', mode === 'year3' ? 'Try 3-digit exchanges' : 'Back to easier sums',
      () => {
        begin(mode === 'year3' ? 'extension' : 'year3');
        focusBox();
      }));
    root.replaceChildren(status, board, lesson, actions, feedback);
    next.focus({preventScroll: true});
    if (last) onComplete?.({game: 'columns', total, firstTry});
  }

  for (const digit of '1234567890') pad.append(button('column-key', digit, () => enter(digit)));
  root.addEventListener('keydown', event => {
    if (finished || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key === 'Enter' && event.target === activeBox) {
      if (!check.disabled) submit();
    } else if (/^\d$/.test(event.key)) enter(event.key);
    else if (event.key === 'Backspace' || event.key === 'Delete') erase();
    else return;
    event.preventDefault();
  });
  host.replaceChildren(root);
  begin();
  return () => root.remove();
}
