import { practiceRound } from './practice-round.mjs';
function mixed(items, rng) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Five terms show four jumps, so even the alternating rule repeats twice.
export function makePatternRound(rng = Math.random, mode = 'year3') {
  const pick = (min, max) => min + Math.floor(rng() * (max - min + 1));
  const pair = mixed(rng() < 0.5 ? [2, 4] : [3, 5], rng);
  const difference = pick(2, 3);
  const rules = mode === 'year3' ? [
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
  return rules.map(({kind, start, jumps}) => {
    const sequence = [start];
    for (let i = 0; i < 5; i++) {
      sequence.push(kind === 'double' ? sequence[i] * 2 : sequence[i] + jumps[i % jumps.length]);
    }
    const answer = sequence.pop();
    const last = sequence[4];
    // Include a plausible slip, like repeating the previous jump instead of alternating.
    const slip = kind === 'alternate' ? last + jumps[1]
      : kind === 'growing' ? last + jumps[3]
      : kind === 'double' ? last + last / 2 : last + 2 * jumps[0];
    const distractors = [slip, ...mixed([1, -1, 2, -2, 3, -3, 5, -5], rng).map(x => answer + x)];
    const others = [...new Set(distractors)].filter(x => x > 0 && x !== answer && !sequence.includes(x)).slice(0, 3);
    const choices = mixed([answer, ...others], rng);
    const finalJump = answer - last;
    const action = kind === 'double' ? '× 2' : finalJump < 0 ? '− ' + (-finalJump) : '+ ' + finalJump;
    return {kind, jumps, sequence, answer, choices, fact: last + ' ' + action + ' = ' + answer};
  });
}

export function patternHint(q) {
  const {jumps, kind, sequence} = q;
  if (kind === 'growing') return 'Look at the jumps: +' + jumps.slice(0, 4).join(', +') + '. How much bigger is each jump?';
  if (kind === 'double') return 'Each number is twice the last. Try adding the last number to itself.';
  if (kind === 'alternate') return 'Look at the jumps: +' + jumps.join(', +') + ', +' + jumps.join(', +') + '. Which jump comes next?';
  const move = jumps[0] > 0 ? 'up' : 'down';
  return 'Look at the jumps. From ' + sequence[0] + ' to ' + sequence[1] + ' is ' + move + ' ' + Math.abs(jumps[0]) + '. Keep going!';
}

export function mountPattern(host, { onComplete, onAttempt, onRoundStart, rng = Math.random } = {}) {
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

  function progress(count) {
    const status = make('div', 'play-status');
    const dots = make('span', 'math-progress');
    dots.setAttribute('aria-hidden', 'true');
    round.forEach((_, i) => dots.append(make('i', i < count ? 'done' : i === index ? 'active' : '')));
    status.append(make('span', '', `Pattern ${index + 1} of ${round.length}`), dots);
    return status;
  }

  function start(focus) {
    round = practiceRound(() => makePatternRound(rng));
    onRoundStart?.();
    index = firstTry = 0;
    show(focus);
  }

  function finish() {
    const card = make('div', 'prompt-card round-end');
    const title = make('h2', '', 'Pattern pro!');
    title.tabIndex = -1;
    card.append(title, make('p', '', 'You cracked all ' + round.length + ' number patterns!'));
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
    const describe = last => track.setAttribute('aria-label',
      [...q.sequence, last].join(', '));
    describe('what comes next?');
    for (const number of q.sequence) track.append(make('span', 'pattern-tile', number));
    const gap = make('span', 'pattern-tile missing', '?');
    track.append(gap);
    card.append(track);
    const choices = make('div', 'number-choices');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', 'Choose the next number');
    const feedback = make('p', 'math-feedback');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    const actions = make('div', 'game-actions');
    const hint = () => {
      feedback.className = 'math-feedback hint';
      feedback.textContent = patternHint(q);
    };
    actions.append(button('outline-btn', 'Hint', hint));
    let solved = false, tried = false;
    const buttons = q.choices.map(item => {
      const el = button('number-choice pattern-choice', item, () => {
        if (solved || el.disabled) return;
        onAttempt?.(item === q.answer);
        if (item !== q.answer) {
          tried = true;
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
        feedback.textContent = 'Yes! ' + q.fact + '.';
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
    root.replaceChildren(status, make('p', 'game-intro', 'Which number comes next?'), card, choices, feedback, actions);
    if (focus) track.focus();
  }

  host.replaceChildren(root);
  start(false);
  return () => root.remove();
}


