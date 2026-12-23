import { createFreshRounds } from './practice-round.mjs';
export const patternDescriptions = {
  3: 'Count forwards and backwards in 2s, 5s and 10s.',
  4: 'Spot doubles and jumps that grow or take turns.',
  5: 'Find common multiples and halve numbers.',
  6: 'Follow growing patterns with decimal jumps.'
};

function mixed(items, rng) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Five terms show four jumps, so even the alternating rule repeats twice.
function patternRules(rng, mode) {
  const pick = (min, max) => min + Math.floor(rng() * (max - min + 1));
  if (mode === 'year5') {
    const up = pick(7, 9), down = pick(6, 9), step = pick(3, 5);
    // Each pair is coprime: their product is the least common multiple.
    const factors = [[3,4],[3,5],[4,5],[5,6]][pick(0,3)];
    const common = factors[0] * factors[1];
    return [
      {kind:'up', start:up * pick(1, 5), jumps:[up]},
      {kind:'down', start:down * pick(8, 13), jumps:[-down]},
      {kind:'growing', start:step * pick(1, 4), jumps:[1,2,3,4,5].map(n => n * step)},
      {kind:'halve', start:32 * pick(3, 6), jumps:[]},
      {kind:'common', start:common * pick(1, 3), jumps:[common], factors}
    ];
  }
  const pair = mixed(rng() < 0.5 ? [2, 4] : [3, 5], rng);
  const difference = pick(2, 3);
  return mode === 'year3' ? [
    {kind: 'up', start: 2 * pick(1, 5), jumps: [2]},
    {kind: 'up', start: 5 * pick(1, 5), jumps: [5]},
    {kind: 'up', start: 10 * pick(1, 5), jumps: [10]},
    {kind: 'down', start: 5 * pick(8, 13), jumps: [-5]},
    {kind: 'down', start: 10 * pick(8, 12), jumps: [-10]}
  ] : [
    {kind: 'up', start: pick(2, 12), jumps: [pick(2, 3)]},
    {kind: 'down', start: pick(35, 58), jumps: [rng() < 0.5 ? -2 : -5]},
    {kind: 'growing', start: pick(3, 15), jumps: [1, 2, 3, 4, 5].map(i => i * difference)},
    {kind: 'double', start: pick(1, 2), jumps: []},
    {kind: 'alternate', start: pick(4, 20), jumps: pair}
  ];
}

// Apply familiar rules to new numbers, not just reordered answer buttons.
function extendedRules(rng,mode) {
  const pick = (min,max)=>min+Math.floor(rng()*(max-min+1));
  if (mode==='year3') {
    return [
      {kind:'up',start:pick(0,300),jumps:[2]},
      {kind:'up',start:pick(0,300),jumps:[5]},
      {kind:'up',start:pick(0,300),jumps:[10]},
      {kind:'down',start:pick(27,340),jumps:[-5]},
      {kind:'down',start:pick(53,350),jumps:[-10]}
    ];
  }
  if (mode==='year5') {
    const step=pick(2,10);
    const factors=[[2,3],[3,4],[3,5],[4,5],[5,6],[4,7],[3,7],[5,8]][pick(0,7)];
    const common=factors[0]*factors[1];
    return [
      {kind:'up',start:pick(2,150),jumps:[pick(4,12)]},
      {kind:'down',start:pick(70,220),jumps:[-pick(4,12)]},
      {kind:'growing',start:pick(2,160),jumps:[1,2,3,4,5].map(n=>n*step)},
      {kind:'halve',start:32*pick(2,32),jumps:[]},
      {kind:'common',start:common*pick(1,18),jumps:[common],factors}
    ];
  }
  const slope=pick(1,6), first=pick(2,8), step=pick(2,9);
  const second=step===first?first+1:step;
  return [
    {kind:'up',start:pick(2,220),jumps:[pick(2,11)]},
    {kind:'down',start:pick(58,260),jumps:[-pick(2,11)]},
    {kind:'growing',start:pick(2,160),jumps:[1,2,3,4,5].map(i=>i*slope)},
    {kind:'double',start:pick(1,12),jumps:[]},
    {kind:'alternate',start:pick(2,150),jumps:[first,second]}
  ];
}

// Keep the whole calculation in integer tenths for Year 6. Convert once for
// display and checking, including the distractors and the hint.
export function makePatternRound(rng = Math.random, mode = 'year3', previous = [], {extended=false} = {}) {
  const units = mode === 'year6' ? 10 : 1;
  const value = n => n / units;
  return (extended?extendedRules:patternRules)(rng, mode).map(({kind, start, jumps, factors}, i) => {
    // Each slot practises a distinct rule. Shift a repeated start by one
    // group so the second pass stays different even with a fixed random seed.
    if (previous[i]?.sequence[0] === value(start)) {
      start += kind === 'halve' ? 32 : Math.abs(jumps[0] ?? 1);
    }
    const sequence = [start];
    for (let i = 0; i < 5; i++) {
      sequence.push(kind === 'double' ? sequence[i] * 2 :
        kind === 'halve' ? sequence[i] / 2 : sequence[i] + jumps[i % jumps.length]);
    }
    const answer = sequence.pop();
    const last = sequence[4];
    // Include a plausible slip, like repeating the previous jump instead of alternating.
    const slip = kind === 'alternate' ? last + jumps[1]
      : kind === 'growing' ? last + jumps[3]
      : kind === 'double' ? last + last / 2
      : kind === 'halve' ? answer + 1 : last + 2 * jumps[0];
    const distractors = [slip, ...mixed([1, -1, 2, -2, 3, -3, 5, -5], rng).map(x => answer + x)];
    const others = [...new Set(distractors)].filter(x => x > 0 && x !== answer && !sequence.includes(x)).slice(0, 3);
    const choices = mixed([answer, ...others], rng);
    const finalJump = answer - last;
    const action = kind === 'double' ? '× 2' : kind === 'halve' ? '÷ 2' :
      finalJump < 0 ? '− ' + value(-finalJump) : '+ ' + value(finalJump);
    const prompt = factors ? 'Which multiple of both ' + factors.join(' and ') + ' comes next?' :
      'Which number comes next?';
    return {kind, prompt, jumps:jumps.map(value), sequence:sequence.map(value),
      answer:value(answer), choices:choices.map(value), fact:value(last) + ' ' + action + ' = ' + value(answer)};
  });
}

export function makePatternPractice(year, rng = Math.random, options={}) {
  const mode = 'year' + year;
  const first = makePatternRound(rng, mode, [], options);
  return [...first, ...makePatternRound(rng, mode, first, options)];
}

// Challenge uses the same year's rules, but asks for a hidden first or
// interior term. The last term is visible, so this is not a harder number
// range masquerading as a different exercise.
export function makePatternChallenge(year, rng = Math.random) {
  const units = year === 6 ? 10 : 1;
  return makePatternPractice(year, rng, {extended:true}).map((q, index) => {
    const sequence = [...q.sequence, q.answer];
    // The two passes over each rule include a backward problem and an
    // interior problem. An interior gap always has a neighbour either side.
    const gapIndex = index < 5 ? 0 : 1 + Math.floor(rng() * 4);
    const answer = sequence[gapIndex];
    sequence[gapIndex] = null;
    const inUnits = Math.round(answer * units);
    const visible = new Set(sequence.filter(n => n !== null).map(n => Math.round(n * units)));
    const steps = mixed([1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8,-8,9,-9], rng);
    const alternatives = steps.map(step => inUnits + step)
      .filter(n => n >= 0 && !visible.has(n)).slice(0, 3);
    const choices = mixed([inUnits, ...alternatives], rng).map(n => n / units);
    const prompt = q.kind === 'common'
      ? q.prompt.replace('comes next?', 'fills the gap?')
      : 'Which number fills the gap?';
    return {...q, sequence, gapIndex, answer, choices, prompt};
  });
}

export function patternHint(q) {
  const {jumps, kind, sequence} = q;
  if (q.gapIndex != null) {
    if (kind === 'halve') return 'Each number halves. Work forwards by halving or backwards by doubling.';
    if (kind === 'double') return 'Each number doubles. Work forwards by doubling or backwards by halving.';
    if (kind === 'alternate') return 'Two jumps take turns. Find the jumps between numbers that are next to each other, then use the missing jump at the gap.';
    if (kind === 'growing') return 'Number the jumps from left to right: jump 1, jump 2 and so on. Each jump is that many copies of the same step. Use a visible jump to find the step.';
    const jump = Math.abs(jumps[0]);
    return 'The pattern goes ' + (jumps[0] > 0 ? 'up' : 'down') + ' by ' + jump +
      '. To work backwards from the next tile, ' + (jumps[0] > 0 ? 'subtract ' : 'add ') + jump + '.';
  }
  if (kind === 'halve') return 'Each number is half the last. Check your answer by doubling it.';
  if (kind === 'common') return 'Find the gap between the first two numbers. That gap is a multiple of both numbers in the question.';
  if (kind === 'growing') return 'Look at the jumps: +' + jumps.slice(0, 4).join(', +') + '. How much bigger is each jump?';
  if (kind === 'double') return 'Each number is twice the last. Try adding the last number to itself.';
  if (kind === 'alternate') return 'Look at the jumps: +' + jumps.join(', +') + ', +' + jumps.join(', +') + '. Which jump comes next?';
  const move = jumps[0] > 0 ? 'up' : 'down';
  return 'Look at the jumps. From ' + sequence[0] + ' to ' + sequence[1] + ' is ' + move + ' ' + Math.abs(jumps[0]) + '. Keep going!';
}

export function mountPattern(host, { year = 3, onComplete, onAttempt, onRoundStart, rng = Math.random, difficulty = 'default' } = {}) {
  function make(tag, cls, text) {
    const el = host.ownerDocument.createElement(tag);
    el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function button(cls, text, onClick) {
    const el = make('button', cls, text);
    el.type = 'button';
    el.addEventListener('click', onClick);
    return el;
  }
  const root = make('section', 'math-game pattern-game');
  root.setAttribute('aria-label', 'Pattern Pop');
  let round, index, firstTry;
  const challenge = difficulty === 'challenge';

  function progress(count) {
    const status = make('div', 'play-status');
    const dots = make('span', 'math-progress');
    dots.setAttribute('aria-hidden', 'true');
    round.forEach((_, i) => dots.append(make('i', i < count ? 'done' : i === index ? 'active' : '')));
    status.append(make('span', '', `Pattern ${index + 1} of ${round.length}`), dots);
    return status;
  }

  function start(focus) {
    let batch=0;
    round = createFreshRounds('pattern:' + year + (challenge ? ':challenge' : ''), {
      key:q=>JSON.stringify([q.prompt,q.sequence])
    })(() => challenge ? makePatternChallenge(year, rng) : makePatternPractice(year, rng, {extended:batch++ > 0}));
    onRoundStart?.();
    index = firstTry = 0;
    show(focus);
  }

  function finish() {
    const card = make('div', 'prompt-card round-end');
    const title = make('h2', '', 'Pattern pro!');
    title.tabIndex = -1;
    card.append(title, make('p', '', 'You cracked all ' + round.length + ' number patterns! ' + firstTry + ' without hints or retries.'));
    const actions = make('div', 'game-actions');
    actions.append(button('primary-btn', 'Play again', () => start(true)));
    root.replaceChildren(progress(round.length), card, actions);
    title.focus();
    onComplete?.({game: 'pattern', solved: round.length, total: round.length, firstTry});
  }

  function show(focus) {
    const q = round[index];
    const status = progress(index);
    const card = make('div', 'prompt-card');
    const track = make('div', 'pattern-track');
    track.style.setProperty('--period', '3');
    track.tabIndex = -1;
    track.setAttribute('role', 'img');
    const terms = challenge ? q.sequence : [...q.sequence, null];
    const describe = hidden => track.setAttribute('aria-label',
      terms.map(n => n === null ? hidden : n).join(', '));
    describe(challenge ? 'missing number' : 'what comes next?');
    const gap = make('span', 'pattern-tile missing', '?');
    for (const number of terms) track.append(number === null ? gap : make('span', 'pattern-tile', number));
    card.append(track);
    const choices = make('div', 'number-choices');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', challenge ? 'Choose the missing number' : 'Choose the next number');
    const feedback = make('p', 'math-feedback');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    const actions = make('div', 'game-actions');
    let solved = false, tried = false;
    const hint = () => {
      tried = true;
      feedback.className = 'math-feedback hint';
      feedback.textContent = patternHint(q);
    };
    actions.append(button('outline-btn', 'Hint', hint));
    const buttons = q.choices.map(item => {
      const el = button('number-choice pattern-choice', item, () => {
        if (solved || el.disabled) return;
        onAttempt?.(item === q.answer);
        if (item !== q.answer) {
          el.classList.add('retry');
          el.disabled = true;
          hint();
          feedback.textContent = 'Try again. ' + feedback.textContent;
          buttons.find(other => !other.disabled)?.focus({preventScroll: true});
          return;
        }
        solved = true;
        if (!tried) firstTry++;
        gap.textContent = item;
        gap.classList.add('filled');
        describe(item);
        el.classList.add('correct');
        buttons.forEach(other => { other.disabled = true; });
        status.replaceWith(progress(index + 1));
        feedback.className = 'math-feedback success';
        feedback.textContent = challenge ? 'Yes! ' + item + ' fits the pattern.' : 'Yes! ' + q.fact + '.';
        const last = index + 1 === round.length;
        const next = button('primary-btn', last ? 'Finish' : 'Next puzzle', () => {
          if (last) return finish();
          index++;
          show(true);
        });
        actions.replaceChildren(next);
        next.focus();
      });
      el.setAttribute('aria-label', String(item));
      return el;
    });
    choices.append(...buttons);
    root.replaceChildren(status, make('p', 'game-intro', q.prompt), card, choices, feedback, actions);
    if (focus) track.focus();
  }

  host.replaceChildren(root);
  start(false);
  return () => root.remove();
}


