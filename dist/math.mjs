import { createFreshRounds } from './practice-round.mjs';
import {makeBalanceRound,renderBalance} from './equation-balance.mjs';
import {mountJourney} from './year3-maths.mjs';

// Hide one operand. For two-step puzzles, apply the outer operation last.
const pick = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

function shuffle(items, rng) {
  for (let end = items.length - 1; end > 0; end--) {
    const i = pick(rng, 0, end);
    [items[i], items[end]] = [items[end], items[i]];
  }
  return items;
}

export function evaluate(left, op, right) {
  switch (op) {
    case '+': return left + right;
    case '−': return left - right;
    case '×': return left * right;
    case '÷': return left / right;
    default: throw new RangeError('Unknown operation');
  }
}

function puzzle(left, op, right, missing, rng, outer = null) {
  const inner = evaluate(left, op, right);
  const total = outer ? evaluate(inner, outer.op, outer.value) : inner;
  const answer = missing === 'left' ? left : right;
  // Keep all offered substitutions whole and positive, including wrong divisions.
  const step = op === '÷' ? right : outer?.op === '÷' ? outer.value : 1;
  const small = op === '×' || step > 1;
  const offsets = small ? [-1, 1, -2, 2, -3, 3, -4, 4] : [-1, 1, -2, 2, -5, 5, -10, 10];
  const possible = value => {
    if (value < 1 || value > (op === '×' ? 10 : 99)) return false;
    if (op === '+' && !outer && value >= total) return false;
    const trial = missing === 'left' ? evaluate(value, op, right) : evaluate(left, op, value);
    const result = outer ? evaluate(trial, outer.op, outer.value) : trial;
    return trial > 0 && Number.isInteger(trial) && result > 0 && Number.isInteger(result);
  };
  const others = shuffle(offsets, rng).map(delta => answer + step * delta).filter(possible).slice(0, 3);
  for (let n = 1; others.length < 3 && n < 100; n++) {
    if (n !== answer && !others.includes(n) && possible(n)) others.push(n);
  }
  return { left, op, right, outer, total, missing, answer, choices: shuffle([answer, ...others], rng) };
}

export function makeRound(mode = 'year3', rng = Math.random) {
  const n = (lo, hi) => pick(rng, lo, hi);
  if (mode === 'year3') {
    // Build the round from making tens to a single regroup, with no brackets.
    const teen = n(11, 19);
    const target = 10 * n(3, 6);
    const noCarryLeft = 10 * n(2, 4) + n(2, 4);
    const noCarryRight = 10 * n(1, 2) + n(2, 5);
    const difference = 10 * n(1, 2) + n(1, 3);
    const gap = n(5, 9);
    const take = 10 * n(1, 3) + n(1, 4);
    return [
      puzzle(teen, '+', 20 - teen, 'right', rng),
      puzzle(noCarryLeft, '+', noCarryRight, 'right', rng),
      puzzle(difference + take, '−', take, 'left', rng),
      puzzle(target - gap, '+', gap, 'right', rng),
      puzzle(10 * n(5, 8) + n(1, 4), '−', 10 * n(1, 2) + n(5, 8), 'right', rng)
    ];
  }
  if (mode === 'challenge') {
    // Carry in the first sum; borrow in the second. Practice both inverse operations.
    const place = () => n(0, 1) ? 'left' : 'right';
    const a = puzzle(10 * n(2, 4) + n(5, 9), '+', 10 * n(1, 4) + n(5, 9), place(), rng);
    const b = puzzle(10 * n(6, 9) + n(1, 4), '−', 10 * n(1, 4) + n(5, 9), place(), rng);
    const divisor = n(6, 9);
    const c = puzzle(divisor * n(6, 9), '÷', divisor, 'left', rng);
    const d = puzzle(n(6, 9), '×', n(5, 9), place(), rng, {op: n(0, 1) ? '+' : '−', value: n(11, 17)});
    const offset = n(12, 25);
    const shares = n(3, 5);
    const e = n(0, 1)
      ? puzzle(offset + n(13, 22), '−', offset, 'left', rng, {op: '×', value: n(3, 4)})
      : puzzle(shares * n(14, 19) - offset, '+', offset, 'left', rng, {op: '÷', value: shares});
    return [a, b, c, d, e];
  }
  if (mode === 'times') {
    // Spread the answers across five different factors, even for a fixed seed.
    const factors = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10], rng);
    return [2, 5, 10, 2, 4].map((table, i) => i % 2
      ? puzzle(factors[i], '×', table, 'left', rng)
      : puzzle(table, '×', factors[i], 'right', rng));
  }
  if (mode !== 'basic') throw new RangeError('Unknown maths mode');
  const add = n(2, 8);
  const take = n(3, 9);
  const start = n(12, 19);
  const higher = n(6, 9);
  const jump = n(11, 19);
  return [
    puzzle(n(5, 9), '+', add, 'right', rng),
    puzzle(take + n(6, 11), '−', take, 'right', rng),
    puzzle(start, '+', n(4, 9), 'left', rng),
    puzzle(n(21, 29), '−', higher, 'left', rng),
    puzzle(n(32, 68), '+', jump, 'right', rng)
  ];
}

export function hintFor({left, op, right, total, missing, outer}) {
  const known = missing === 'left' ? right : left;
  if (outer) {
    const undo = {'+':'−', '−':'+', '×':'÷', '÷':'×'}[outer.op];
    const then = {'×':'divide by', '−':'add', '+':'subtract'}[op];
    return `Undo the outside step: ${total} ${undo} ${outer.value}. Then ${then} ${known}.`;
  }
  if (op === '÷') return `Use multiplication to undo division. What is ${total} × ${right}?`;
  if (op === '+' && known >= 10 && total >= 40) return `Undo the addition: ${total} − ${known}. Take away tens first, then ones.`;
  if (op === '−' && missing === 'right' && left > 50) return `What did you take away? Find ${left} − ${total}. Try counting up from ${total}.`;
  if (op === '×') return `Count in ${known}s to ${total}. How many jumps did you make?`;
  if (op === '−' && missing === 'left') return `Put the ${right} back. What is ${total} + ${right}?`;
  const from = op === '+' ? known : total;
  const to = op === '+' ? total : left;
  const ten = Math.floor(from / 10) * 10 + 10;
  if (to - from > 10 && from < ten && ten < to) {
    return `Count on from ${from} to ${ten}, then to ${to}. Add the two jumps.`;
  }
  return `Count on from ${from} to ${to}. How many more do you need?`;
}

export function checkAnswer(q, value) {
  const left = q.missing === 'left' ? value : q.left;
  const right = q.missing === 'right' ? value : q.right;
  const inner = evaluate(left, q.op, right);
  const actual = q.outer ? evaluate(inner, q.outer.op, q.outer.value) : inner;
  const correct = actual === q.total;
  const expression = `${left} ${q.op} ${right}`;
  const fact = q.outer ? `(${expression}) ${q.outer.op} ${q.outer.value} = ${actual}` : `${expression} = ${actual}`;
  return {correct, fact, message: correct ? 'That balances!' : `${fact}. ${hintFor(q)}`};
}

// Keep the bracketed operation in one piece when a small display needs two lines.
export function equationGroups(q) {
  const inner = [q.left, q.op, q.right];
  return q.outer
    ? [['(', ...inner, ')'], [q.outer.op, q.outer.value, '=', q.total]]
    : [[...inner, '=', q.total]];
}

export function mountMath(host, options = {}) {
  if (options.year === 4 && options.mode === undefined) {
    return mountJourney(host, 'maths', makeBalanceRound, renderBalance, options);
  }
  let {onComplete, onAttempt, onRoundStart, mode = 'year3', rng = Math.random} = options;
  const doc = host.ownerDocument;
  const make = (tag, cls, text) => {
    const el = doc.createElement(tag);
    el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const button = (cls, text, action) => {
    const el = make('button', cls, text);
    el.type = 'button';
    el.addEventListener('click', action);
    return el;
  };
  const root = make('section', 'math-game');
  root.setAttribute('aria-label', 'Missing number');
  let round, index, firstTry;

  function progress(solved) {
    const status = make('div', 'play-status');
    const dots = make('span', 'math-progress');
    dots.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < round.length; i++) {
      dots.append(make('i', i < solved ? 'done' : i === index ? 'active' : ''));
    }
    status.append(make('span', '', `Question ${index + 1} of ${round.length}`), dots);
    return status;
  }

  function start(nextMode, focus) {
    mode = nextMode;
    round = createFreshRounds('missing-number:' + (options.year ?? 3) + ':' + mode)(() => makeRound(mode, rng));
    index = firstTry = 0;
    onRoundStart?.();
    showQuestion(focus);
  }

  function finish(fact) {
    const end = make('div', 'prompt-card round-end');
    const title = make('h2', '', round.length + ' solved!');
    title.tabIndex = -1;
    end.append(title, make('p', '', `${fact}. You found every missing number!`));
    const actions = make('div', 'game-actions');
    actions.append(
      button('primary-btn', 'Play again', () => start(mode, true)),
      button('outline-btn', mode === 'times' ? 'Back to Year 3 maths' : 'Try times tables',
        () => start(mode === 'times' ? 'year3' : 'times', true))
    );
    root.replaceChildren(progress(round.length), end, actions);
    title.focus();
    onComplete?.({game: 'math', mode, solved: round.length, firstTry, total: round.length, masteryEligible:mode === 'year3'});
  }

  function showQuestion(focus) {
    const q = round[index];
    const status = progress(index);
    const prompt = make('p', 'game-intro', 'Which number is missing?');
    const card = make('div', 'prompt-card');
    const equation = make('div', 'equation');
    const groups = equationGroups(q);
    const terms = groups.flat();
    const gap = (q.missing === 'left' ? 0 : 2) + (q.outer ? 1 : 0);
    const words = {'+': 'plus', '×': 'times', '−': 'minus', '÷': 'divided by',
      '=': 'equals', '(': 'open bracket', ')': 'close bracket'};
    const describe = filled => equation.setAttribute('aria-label', terms.map((word, i) =>
      !filled && i === gap ? 'what number' : words[word] || word).join(' '));
    equation.setAttribute('role', 'math');
    equation.tabIndex = -1;
    const symbols = terms.map((term, i) => make('span', i === gap ? 'missing' : '', i === gap ? '?' : term));
    if (q.outer) {
      equation.classList.add('multi-step');
      const head = make('span', 'eq-group');
      const tail = make('span', 'eq-group');
      head.append(...symbols.slice(0, groups[0].length));
      tail.append(...symbols.slice(groups[0].length));
      equation.append(head, tail);
    } else {
      equation.append(...symbols);
    }
    describe(false);
    card.append(equation);
    const choices = make('div', 'number-choices');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', 'Choose the missing number');
    const feedback = make('p', 'math-feedback');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    const actions = make('div', 'game-actions');
    let tried = false;
    let solved = false;
    const buttons = q.choices.map(value => button('number-choice', value, event => {
      const chosen = event.currentTarget;
      if (solved || chosen.disabled) return;
      const check = checkAnswer(q, value);
      onAttempt?.(check.correct);
      if (!check.correct) {
        tried = true;
        chosen.classList.add('retry');
        chosen.disabled = true;
        chosen.setAttribute('aria-label', `${value}, try again`);
        feedback.className = 'math-feedback hint';
        feedback.textContent = check.message;
        buttons.find(el => !el.disabled)?.focus({preventScroll: true});
        return;
      }
      solved = true;
      if (!tried) firstTry++;
      if (index + 1 === round.length) {
        finish(check.fact);
        return;
      }
      for (const el of buttons) el.disabled = true;
      chosen.classList.add('correct');
      symbols[gap].textContent = q.answer;
      symbols[gap].classList.add('filled');
      describe(true);
      status.replaceWith(progress(index + 1));
      feedback.className = 'math-feedback success';
      feedback.textContent = check.message;
      const next = button('primary-btn', 'Next puzzle', () => {
        index++;
        showQuestion(true);
      });
      actions.replaceChildren(next);
      next.focus();
    }));
    choices.append(...buttons);
    actions.append(button('outline-btn', 'Hint', () => {
      tried = true;
      feedback.className = 'math-feedback hint';
      feedback.textContent = hintFor(q);
    }));
    if (index === 0) {
      if (mode !== 'times') actions.append(button('outline-btn math-mode',
        mode === 'basic' ? 'Year 3' : 'Warm up',
        () => start(mode === 'basic' ? 'year3' : 'basic', true)));
      actions.append(button('outline-btn math-mode', mode === 'times' ? 'Year 3' : 'Times tables',
        () => start(mode === 'times' ? 'year3' : 'times', true)));
    }
    root.replaceChildren(status, prompt, card, choices, feedback, actions);
    if (focus) equation.focus();
  }

  host.replaceChildren(root);
  start(mode, false);
  return () => root.remove();
}
