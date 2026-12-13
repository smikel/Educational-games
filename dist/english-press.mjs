// Comma Press. The example sentences are the answer keys. In simple lists,
// either convention before the final “and” is accepted. Every other comma
// marks an item, a clause boundary or a change from speech to narration.
const list = 'Separate items in a list: red, blue and green. A comma before the final “and” is optional here.';
const opener = 'Use a comma after an opening clause: When it rained, we ran inside.';
const quote = 'Separate speech from the speaker: ‘I can help,’ said Kim. Or: Kim said, ‘I can help.’';
const both = 'Look for two jobs: mark the end of the opening clause and separate the items in the list.';

// [headline, proofread line, guiding question]. The last four groups supply
// one independent item per skill and share no headlines with practice.
export const pressPools = [
  [
    ['Bunny packs', 'Bunny packed carrots, pears and plums.', 'Which three foods went into the bag?'],
    ['At the beach', 'The class found shells, pebbles and driftwood.', 'Which three things did the class find?']
  ],
  [
    ['The big race', 'When the bell rang, the runners took off.', 'Where does the part about the bell end?'],
    ['On the trail', 'After the sun came out, we followed the track.', 'When did the walk begin? Keep that time clue together.']
  ],
  [
    ['The visitor', '‘I saw a koala,’ said Jin.', 'Which word did Jin say last?'],
    ['The rescue', '‘The duck is safe,’ said Ada.', 'Find the end of Ada’s spoken words.']
  ],
  [
    ['Market day', 'The stall sold honey, jam, bread and eggs.', 'Which four things could a shopper buy?'],
    ['After school', 'New clubs include chess, dance, drama and art.', 'Find the four activities.'],
    ['Sports shed', 'The team unpacked balls, bats, cones and chalk.', 'The team unpacked four kinds of gear.'],
    ['A fresh start', 'We planted peas, beans, carrots and corn.', 'Find the four kinds of vegetables.']
  ],
  [
    ['Late start', 'Because the courts were wet, the match started late.', 'Which words explain the delay?'],
    ['Lights out', 'When the lights went out, the crowd fell silent.', 'Where does the time clue end?'],
    ['Tall tales', 'Although the story sounded strange, it was true.', 'What sounded strange? Finish that part first.'],
    ['Rain plan', 'If the rain keeps falling, the show will move indoors.', 'Which words set the condition for moving indoors?']
  ],
  [
    ['Track record', '‘We broke the record,’ said our captain.', 'What was the captain’s final spoken word?'],
    ['The last clue', '‘I found the key,’ whispered Lou.', 'Which words did Lou whisper?'],
    ['Star watch', 'Ari said, ‘The comet is here.’', 'Where do the actual words begin? Put the comma just before them.'],
    ['Wildlife watch', 'The ranger said, ‘The chick has hatched.’', 'Separate the speaker’s introduction from the words you hear.']
  ],
  [
    ['Night walk', 'Before the walk began, we checked hats, torches and maps.', 'Where does the opening time clue end? Then find the three items.'],
    ['Art room', 'When the paint dried, we added spots, stripes and stars.', 'Find the time clue and the three patterns.'],
    ['Picnic time', 'Once the games ended, we shared wraps, fruit and cake.', 'Find the opening clause and the three foods.'],
    ['Beach patrol', 'As the tide fell, we saw crabs, shells and seaweed.', 'Find the change in the tide and the three discoveries.']
  ]
];

const rules = [list, opener, quote, list, opener, quote, both];
export function makePressRound(rng = Math.random) {
  return pressPools.map((pool, stage) => {
    const [headline, line, clue] = pool[Math.floor(rng() * pool.length)];
    const original = line.split(' ');
    const words = original.map(word => word.replace(',', ''));
    const required = original.map(word => word.includes(','));
    const optional = words.includes('and') ? words.indexOf('and') - 1 : -1;
    // Some later drafts come from a careless typesetter: players need to
    // take out an extra comma, not just supply missing ones.
    const draft = words.map((_, i) => stage >= 3 && stage % 2 === 1 && i === 0);
    return { headline, words, required, optional, draft, clue, rule: rules[stage], practice: stage < 3 };
  });
}

function ink(word, marked) {
  if (!marked) return word;
  return word.endsWith('’') ? word.slice(0, -1) + ',’' : word + ',';
}

export function pressPreview(q, marks) {
  return q.words.map((word, i) => ink(word, marks[i])).join(' ');
}

export function checkPress(q, marks) {
  if (!Array.isArray(marks) || marks.length !== q.words.length ||
      q.words.some((_, i) => typeof marks[i] !== 'boolean')) return { correct: false, advice: 'Reset this draft and try again.' };
  const extra = marks.findIndex((value, i) => value && !q.required[i] && i !== q.optional);
  if (extra !== -1) return { correct: false, advice: 'Take out the comma after “' + q.words[extra] + '”. ' + q.clue };
  const missing = q.required.findIndex((required, i) => required && !marks[i]);
  if (missing !== -1) return { correct: false, advice: 'Add a comma after “' + q.words[missing].replace(/’$/, '') + '”. ' + q.clue };
  return { correct: true, advice: q.rule };
}

export function mountPress(host, { onRoundStart, onAttempt, onComplete, rng = Math.random } = {}) {
  const doc = host.ownerDocument;
  function el(tag, cls, text = '') {
    const node = doc.createElement(tag);
    node.className = cls;
    node.textContent = text;
    return node;
  }
  function button(cls, text, click) {
    const node = el('button', cls, text);
    node.type = 'button';
    node.addEventListener('click', click);
    return node;
  }
  const root = el('section', 'english-game press-game');
  root.setAttribute('aria-label', 'Comma Press');
  let round, index, firstTry, articles;
  function start() {
    round = makePressRound(rng);
    index = firstTry = 0;
    articles = [];
    onRoundStart?.();
    show();
  }
  function finish() {
    const total = articles.length;
    const card = el('div', 'english-end');
    const title = el('h2', '', 'Hot off the press!');
    const paper = el('article', 'press-page');
    paper.append(el('h3', '', 'The Burrow Times'), el('span', 'press-seal', '★ Edited by you'));
    for (const [heading, text] of articles) {
      paper.append(el('h4', '', heading), el('p', '', text));
    }
    card.append(title, el('p', '', firstTry + ' of ' + total + ' checks solved without help.'), paper);
    root.replaceChildren(card, button('primary-btn', 'Play again', start));
    onComplete?.({ game: 'press', firstTry, total, solved: total });
    title.tabIndex = -1;
    title.focus();
  }

  function show() {
    const q = round[index], last = index === round.length - 1;
    const active = () => host.contains(root) && round[index] === q;
    let solved = false, assisted = false, marks = [...q.draft];
    const status = el('div', 'play-status', q.practice ? 'Practice · ' + (index + 1) + ' of 3'
      : 'Check ' + (index - 2) + ' of 4');
    const dots = el('span', 'math-progress');
    dots.setAttribute('aria-hidden', 'true');
    round.forEach((_, i) => dots.append(el('i', i < index ? 'done' : i === index ? 'active' : '')));
    status.append(dots);
    const guide = el('p', 'press-guide', 'Tap a word to add or remove a comma after it.');
    const preview = el('div', 'english-card press-proof');
    const heading = el('h3', 'english-question', q.headline);
    const proof = el('p', 'press-copy');
    proof.setAttribute('aria-live', 'polite');
    proof.setAttribute('aria-atomic', 'true');
    preview.append(heading, proof);
    const editor = el('div', 'press-editor');
    editor.setAttribute('role', 'group');
    editor.setAttribute('aria-label', 'Edit commas');
    const feedback = el('p', 'english-feedback');
    feedback.setAttribute('role', 'status');
    const actions = el('div', 'game-actions');
    const tokens = q.words.map((word, i) => {
      // The final full stop is not editable.
      if (i === q.words.length - 1) return el('span', 'press-stop', word);
      const token = button('press-word', word, () => {
        if (!active() || solved) return;
        marks[i] = !marks[i];
        paint();
      });
      token.setAttribute('aria-label', 'Comma after ' + word);
      return token;
    });
    editor.append(...tokens);
    const reset = button('outline-btn', 'Reset', () => {
      if (!active() || solved) return;
      marks = [...q.draft];
      paint();
    });
    const hint = button('outline-btn', 'Hint', () => {
      if (!active() || solved) return;
      assisted = true;
      feedback.className = 'english-feedback help';
      feedback.textContent = q.clue + ' ' + q.rule;
    });
    const check = button('primary-btn', 'Check', () => {
      if (!active() || solved || check.disabled) return;
      const result = checkPress(q, marks);
      onAttempt?.(result.correct);
      feedback.textContent = result.advice;
      feedback.className = 'english-feedback ' + (result.correct ? 'solved' : 'help');
      if (!result.correct) {
        assisted = true;
        check.disabled = true;
        return;
      }
      solved = true;
      dots.children[index].className = 'done';
      if (!q.practice) {
        if (!assisted) firstTry++;
        articles.push([q.headline, proof.textContent]);
      }
      guide.textContent = q.practice ? 'Practice edit approved!' : 'In the paper! ' + articles.length + ' of 4 stories ready.';
      preview.classList.add('approved');
      root.querySelector('.english-coach')?.remove();
      editor.remove();
      const next = button('primary-btn', last ? 'Print my paper' : index === 2 ? 'Start the checks' : 'Next story', () => {
        if (!active() || !solved) return;
        if (++index === round.length) finish();
        else show();
      });
      actions.replaceChildren(next);
      next.focus();
    });
    function paint() {
      tokens.slice(0, -1).forEach((node, i) => {
        node.textContent = ink(q.words[i], marks[i]);
        node.setAttribute('aria-pressed', String(marks[i]));
      });
      proof.textContent = pressPreview(q, marks);
      feedback.textContent = '';
      check.disabled = reset.disabled = marks.every((m, i) => m === q.draft[i]);
    }
    actions.append(reset, hint, check);
    root.replaceChildren(status);
    if (q.practice) root.append(el('p', 'english-coach', q.rule));
    root.append(preview, guide, editor, feedback, actions);
    paint();
    status.tabIndex = -1;
    status.focus({ preventScroll: true });
    if (status.getBoundingClientRect().top < 80) status.scrollIntoView({block: 'start'});
  }
  host.replaceChildren(root);
  start();
  return () => root.remove();
}
