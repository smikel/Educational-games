// Index order matches the paper: hundreds, tens, ones.
const places = ['hundreds', 'tens', 'ones'];
const unit = ['hundred', 'ten', 'one'];
const digits = n => String(n).padStart(3, '0').split('').map(Number);
const empty = () => [null, null, null];

function field(slot, index, value, prompt) {
  return {slot, index, value, prompt, size: String(value).length};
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
    const note = (column, n, text) => {
      notes[column] = n;
      entries.push(field('note', column, n, text));
    };
    const place = places[index];
    let example, answer, instruction;
    if (adding) {
      const carryIn = notes[index] ?? 0;
      const sum = upper[index] + lower[index] + carryIn;
      const work = upper[index] + ' + ' + lower[index] + (carryIn ? ' + 1 carried' : '');
      answer = sum % 10;
      if (index > first && (!blankWhenNoCarry || sum >= 10)) {
        note(index - 1, Math.floor(sum / 10),
          work + '. ' + (blankWhenNoCarry ? 'Make a new ten: put 1 in the carry box.' :
            'If you reach 10, carry 1 to the ' + places[index - 1] + '. Otherwise write 0.'));
        instruction = work + '. Write just the last digit in the ' + place + ' answer box.';
      } else {
        instruction = work + '. Write the ' + place + ' digit below.';
      }
      example = blankWhenNoCarry && sum < 10
        ? 'Example: 4 + 3 = 7. Write 7 below. The carry box stays blank.'
        : 'Example: 8 + 6 = 14. Write 4 below and carry 1 to the next column. Add that 1 there.';
    } else {
      const current = notes[index] ?? upper[index];
      if (current < lower[index]) {
        // An intervening zero gets ten units, then gives one to its right.
        let source = index - 1;
        while (source >= first && (notes[source] ?? upper[source]) === 0) source--;
        if (source < first) throw new RangeError('No place available to exchange.');
        const lender = notes[source] ?? upper[source];
        const throughZero = source < index - 1;
        note(source, lender - 1,
          (throughZero ? 'No tens to borrow! ' : current + ' is less than ' + lower[index] + '. ') +
          'Trade 1 ' + unit[source] + ' for 10 ' + places[source + 1] + '. How many ' + places[source] + ' are left?');
        for (let column = source + 1; column < index; column++) {
          note(column, 9, 'Now trade 1 of those 10 ' + places[column] + ' for 10 ' +
            places[column + 1] + '. How many ' + places[column] + ' remain?');
        }
        note(index, current + 10, 'Add 10 to the ' + current + ' ' + place + '. Write both digits above the old number.');
        instruction = 'Use your new ' + place + ' at the top. Take away ' + lower[index] + ' and write the answer below.';
        example = throughZero
          ? 'Example: 304 becomes 2 hundreds and 10 tens with 4 ones. Trade a ten again: 2 hundreds, 9 tens, 14 ones.'
          : 'Example: 32 has 3 tens and 2 ones. Trade 1 ten for 10 ones. Now you have 2 tens and 12 ones.';
      } else {
        instruction = 'Use ' + current + ' − ' + lower[index] + '. Write the ' + place + ' digit below.';
        example = 'Count up from ' + lower[index] + ' to ' + current + '. How far did you go?';
      }
      answer = (notes[index] ?? upper[index]) - lower[index];
    }
    entries.push(field('answer', index, answer, instruction));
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
      buildColumnProblem(10 * n(4, 7) + n(2, 4), '−', 10 * n(1, 2) + n(5, 8)),
      add(100 * n(1, 4) + 10 * n(1, 4) + n(1, 4), 100 * n(1, 3) + 10 * n(1, 4) + n(1, 5))
    ];
  }
  const hundreds = n(4, 9);
  const ones = n(1, 6);
  return [
    buildColumnProblem(10 * n(2, 5) + n(5, 9), '+', 10 * n(1, 3) + n(5, 9)),
    buildColumnProblem(10 * n(5, 8) + n(1, 4), '−', 10 * n(1, 3) + n(5, 9)),
    buildColumnProblem(100 * n(2, 5) + 10 * n(5, 9) + n(2, 9),
      '+', 100 * n(1, 3) + 10 * n(5, 9) + n(4, 9)),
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

// A whole column is one attempt, no matter how many working boxes it needs.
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
  const guide = make('p', 'column-guide');
  guide.setAttribute('aria-live', 'polite');
  const board = make('div', 'column-board');
  board.setAttribute('role', 'group');
  const feedback = make('p', 'column-feedback');
  feedback.setAttribute('role', 'status');
  const pad = make('div', 'column-pad');
  pad.setAttribute('role', 'group');
  pad.setAttribute('aria-label', 'Number pad');
  const actions = make('div', 'game-actions');
  const hint = button('outline-btn', 'Hint', () => { feedback.textContent = step.example; });
  const clear = button('outline-btn', 'Erase', erase);
  const check = button('primary-btn', 'Check', submit);
  let round, problem, step, problemIndex, stepIndex, total, firstTry;
  let inputs, values, selected, tried, finished;

  function begin() {
    round = makeColumnRound(rng);
    total = round.reduce((sum, q) => sum + q.steps.length, 0);
    firstTry = problemIndex = stepIndex = 0;
    onRoundStart?.();
    newStep();
  }
  function drawBoard() {
    board.replaceChildren();
    board.setAttribute('aria-label', problem.top + (problem.op === '+' ? ' plus ' : ' minus ') + problem.bottom);
    const active = finished ? -1 : step.index;
    const notes = finished ? step.after : step.before;
    const answers = empty();
    problem.steps.slice(0, stepIndex + (finished ? 1 : 0)).forEach(s => { answers[s.index] = s.answer; });
    inputs = [];
    const blank = () => make('span', 'column-empty', '');
    function box(slot, index, stored) {
      const cls = 'column-box column-' + slot;
      const tag = places[index] + ' ' + slot;
      const pos = finished ? -1 : step.entries.findIndex(f => f.slot === slot && f.index === index);
      if (pos >= 0) {
        const el = button(cls, '', () => { selected = pos; refresh(); });
        inputs[pos] = el;
        return el;
      }
      if (stored === null) {
        if (slot === 'note') return blank();
        const future = make('span', cls + ' waiting', '');
        future.setAttribute('aria-label', tag + ' later');
        return future;
      }
      const past = make('span', cls + ' done', stored);
      past.setAttribute('aria-label', tag + ' ' + stored);
      return past;
    }
    function row(cls, sign, cell) {
      const line = make('div', 'column-row ' + cls);
      line.append(make('span', 'column-sign', sign));
      for (let i = 0; i < 3; i++) line.append(i < problem.first ? blank() : cell(i));
      board.append(line);
    }
    row('column-head', '', i => {
      const label = make('span', i === active ? 'current' : '', 'HTO'[i]);
      label.setAttribute('aria-label', places[i]);
      return label;
    });
    row('column-notes', '', i => box('note', i, notes[i]));
    row('column-top', '', i => {
      const el = make('span', 'column-digit' + (i === active ? ' current' : ''), problem.upper[i]);
      if (problem.op === '−' && notes[i] !== null) el.classList.add('crossed');
      return el;
    });
    row('column-bottom', problem.op, i => make('span', 'column-digit' + (i === active ? ' current' : ''), problem.lower[i]));
    row('column-answers', '', i => box('answer', i, answers[i]));
  }

  function full(i) { return values[i].length === step.entries[i].size; }
  function refresh() {
    inputs.forEach((el, i) => {
      const f = step.entries[i];
      el.classList.toggle('selected', i === selected);
      el.classList.toggle('filled', full(i));
      el.setAttribute('aria-pressed', String(i === selected));
      el.textContent = values[i] || (f.size === 2 ? '··' : '·');
      el.setAttribute('aria-label', places[f.index] + ' ' + f.slot + ': ' + (values[i] || 'blank'));
      if (problem.op === '−' && f.slot === 'note') {
        const digit = board.children[2].children[f.index + 1];
        digit.classList.toggle('crossed', full(i) || step.before[f.index] !== null);
      }
    });
    const complete = step.entries.every((_, i) => full(i));
    guide.textContent = complete ? 'Check your ' + step.place + ' column when you’re ready.' : step.entries[selected].prompt;
    clear.disabled = values.every(value => !value);
    check.disabled = !complete;
  }
  function enter(digit) {
    if (finished) return;
    feedback.textContent = '';
    if (full(selected)) values[selected] = '';
    values[selected] += digit;
    if (full(selected)) {
      const next = step.entries.findIndex((_, i) => !full(i));
      if (next >= 0) selected = next;
    }
    refresh();
  }
  function erase() {
    if (finished) return;
    if (!values[selected]) {
      const prior = values.slice(0, selected).lastIndexOf('') === -1 && selected > 0 ? selected - 1 : values.findIndex(Boolean);
      selected = Math.max(0, prior);
    }
    values[selected] = values[selected].slice(0, -1);
    feedback.textContent = '';
    refresh();
  }
  function newStep() {
    problem = round[problemIndex];
    step = problem.steps[stepIndex];
    selected = 0;
    finished = tried = false;
    values = step.entries.map(() => '');
    status.replaceChildren(make('span', '', 'Sum ' + (problemIndex + 1) + ' of ' + round.length),
      make('span', '', step.place[0].toUpperCase() + step.place.slice(1)));
    drawBoard();
    actions.replaceChildren(hint, clear, check);
    root.replaceChildren(status, guide, board, pad, actions, feedback);
    feedback.textContent = '';
    refresh();
  }
  function submit() {
    if (finished) return;
    const result = checkColumn(step, values);
    if (!result.complete) return;
    if (!result.correct) {
      tried = true;
      result.wrong.forEach(i => { values[i] = ''; });
      selected = result.wrong[0];
      refresh();
      feedback.textContent = 'Try the empty boxes again. Your correct work is still there.';
      inputs[selected].focus({preventScroll: true});
      onAttempt?.(false);
      return;
    }
    if (!tried) firstTry++;
    finished = true;
    onAttempt?.(true);
    if (stepIndex + 1 < problem.steps.length) {
      stepIndex++;
      newStep();
      feedback.textContent = 'Correct! Move one column left.';
      inputs[selected].focus({preventScroll: true});
      return;
    }
    drawBoard();
    const last = problemIndex + 1 === round.length;
    status.replaceChildren(make('span', '', last ? 'All four solved!' : 'Sum ' + (problemIndex + 1) + ' solved!'));
    guide.textContent = problem.top + ' ' + problem.op + ' ' + problem.bottom + ' = ' + problem.result;
    feedback.textContent = last ? 'You worked through all ' + total + ' columns!' : 'You checked every column.';
    const next = button('primary-btn', last ? 'Play again' : 'Next sum', () => {
      if (last) begin();
      else { problemIndex++; stepIndex = 0; newStep(); }
      inputs[selected].focus({preventScroll: true});
    });
    actions.replaceChildren(next);
    root.replaceChildren(status, guide, board, actions, feedback);
    next.focus({preventScroll: true});
    if (last) onComplete?.({game: 'columns', total, firstTry});
  }

  for (const digit of '1234567890') pad.append(button('column-key', digit, () => enter(digit)));
  root.addEventListener('keydown', event => {
    if (finished || event.ctrlKey || event.altKey || event.metaKey) return;
    if (/^\d$/.test(event.key)) enter(event.key);
    else if (event.key === 'Backspace' || event.key === 'Delete') erase();
    else return;
    event.preventDefault();
  });
  host.replaceChildren(root);
  begin();
  return () => root.remove();
}
