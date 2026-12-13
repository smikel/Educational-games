// One calculation and one answer per pair. No hidden values in the DOM.
const pairCount = 6;
const critters = ['🐨', '🐸', '🦊', '🐳', '🐼', '🐯'];
function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function makeMatch(mode = 'basic', rng = Math.random) {
  if (mode !== 'basic' && mode !== 'mixed') throw new RangeError('Unknown matching mode');
  const pairs = [];
  const add = (a, op, b, answer) => pairs.push({ a, op, b, answer });
  if (mode === 'mixed') {
    // Pick three different products, even with constant random input.
    const facts = [[2, 4], [2, 6], [2, 7], [4, 4], [4, 5], [4, 6], [5, 5], [5, 6], [4, 8], [5, 7], [5, 8], [10, 5]];
    for (const [a, b] of shuffle(facts, rng).slice(0, 3)) add(a, '×', b, a * b);
  }
  const pool = shuffle(Array.from({length: 17}, (_, i) => i + 7), rng)
    .filter(n => !pairs.some(p => p.answer === n));
  for (let i = 0; pairs.length < pairCount; i++) {
    const answer = pool[i];
    if (i % 2 === 0) {
      const b = 3 + Math.floor(rng() * (Math.min(9, answer - 3) - 2));
      add(answer - b, '+', b, answer);
    } else {
      const b = 4 + Math.floor(rng() * 6);
      add(answer + b, '−', b, answer);
    }
  }
  const deck = shuffle(pairs.flatMap(({ a, op, b, answer }) => [
    { answer, face: a + op + b, spoken: a + ' ' + ({ '+': 'plus', '−': 'minus', '×': 'times' })[op] + ' ' + b },
    { answer, face: String(answer), spoken: String(answer) }
  ]), rng);
  return { mode, deck, matched: [], shown: [], turns: 0 };
}

export function flipCard(state, i) {
  const { deck, shown, matched } = state;
  if (!Number.isInteger(i) || i < 0 || i >= deck.length || matched.includes(i)) return state;
  // A mismatch stays up until the child starts a new turn. Either card can be reused.
  if (shown.length !== 1) return { ...state, shown: [i] };
  if (shown[0] === i) return state;
  const pair = [shown[0], i];
  const match = deck[pair[0]].answer === deck[i].answer;
  return {
    ...state, turns: state.turns + 1,
    shown: match ? [] : pair,
    matched: match ? [...matched, ...pair] : matched
  };
}

export function mountMatch(host, { onComplete, onAttempt, onRoundStart, mode = 'basic', rng = Math.random } = {}) {
  const el = (tag, cls, text) => {
    const node = host.ownerDocument.createElement(tag);
    node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const root = el('section', 'match-game');
  root.setAttribute('aria-label', 'Maths Match');
  const status = el('div', 'play-status');
  const intro = el('p', 'game-intro', 'Turn over two cards. Match each calculation to its answer.');
  const grid = el('div', 'match-grid');
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', 'Maths cards');
  const feedback = el('p', 'match-feedback');
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-atomic', 'true');
  const actions = el('div', 'game-actions');
  const replay = el('button', 'primary-btn', 'Play again');
  const switchMode = el('button', 'outline-btn');
  replay.type = switchMode.type = 'button';
  actions.append(replay, switchMode);
  let state;
  let active = true;
  let back;
  const buttons = Array.from({ length: pairCount * 2 }, (_, i) => {
    const card = el('button', 'match-card');
    card.type = 'button';
    card.addEventListener('click', () => turn(i));
    return card;
  });
  grid.append(...buttons);
  root.append(status, intro, grid, feedback, actions);

  function render() {
    const won = state.matched.length === state.deck.length;
    status.textContent = 'Pairs found: ' + state.matched.length / 2 + ' of ' + pairCount;
    actions.hidden = !won;
    intro.hidden = won;
    buttons.forEach((card, i) => {
      const matched = state.matched.includes(i);
      const shown = state.shown.includes(i);
      const kind = matched ? 'matched' : shown ? 'shown' : 'hidden';
      if (card.dataset.state === kind) return;
      card.dataset.state = kind;
      card.setAttribute('aria-disabled', String(matched));
      card.tabIndex = matched ? -1 : 0;
      const prefix = 'Card ' + (i + 1) + ', ';
      if (kind === 'hidden') {
        card.replaceChildren(el('span', 'match-icon', back));
        card.setAttribute('aria-label', prefix + 'face down');
      } else {
        const { face, spoken } = state.deck[i];
        card.replaceChildren(el('span', 'match-face', face));
        if (matched) card.append(el('small', 'match-mark', '✓'));
        card.setAttribute('aria-label', prefix + spoken + (matched ? ', matched' : ', face up'));
      }
    });
  }

  function reset(nextMode, focus) {
    if (!active) return;
    state = makeMatch(nextMode, rng);
    onRoundStart?.();
    back = critters[Math.floor(rng() * critters.length)];
    switchMode.textContent = nextMode === 'mixed' ? 'Try plus and minus' : 'Mix in times tables';
    render();
    feedback.textContent = 'Pick your first card.';
    if (focus) buttons[0].focus();
  }

  function turn(i) {
    if (!active) return;
    const next = flipCard(state, i);
    if (next === state) return;
    if (next.turns > state.turns) onAttempt?.(next.matched.length > state.matched.length);
    state = next;
    render();
    const { face, spoken } = state.deck[i];
    if (state.matched.length === state.deck.length) {
      feedback.textContent = 'You found all six pairs in ' + state.turns + ' turns!';
      replay.focus({ preventScroll: true });
      onComplete?.({ game: 'match', mode: state.mode, pairs: pairCount, turns: state.turns });
    } else if (state.shown.length === 1) {
      feedback.textContent = spoken === face ? 'Find a calculation that makes ' + face + '.' : 'What is ' + face + '? Find the answer.';
    } else if (state.shown.length === 2) {
      feedback.textContent = 'Not a pair. Tap any unmatched card to start again.';
    } else {
      const pair = state.matched.slice(-2).map(j => state.deck[j]);
      const sum = pair.find(card => card.face !== card.spoken);
      feedback.textContent = 'Yes! ' + sum.face + ' = ' + sum.answer + '. Find another pair.';
    }
  }

  replay.addEventListener('click', () => reset(state.mode, true));
  switchMode.addEventListener('click', () => reset(state.mode === 'mixed' ? 'basic' : 'mixed', true));
  host.replaceChildren(root);
  reset(mode, false);
  return () => { active = false; root.remove(); };
}
