import { practiceRound } from './practice-round.mjs';
import * as year3 from './english-year3.mjs';
import * as year4 from './english-year4.mjs';
import * as year5 from './english-year5.mjs';
import * as year6 from './english-year6.mjs';
export { mountPress } from './english-press.mjs';
export { mountStitch } from './english-stitch.mjs';
export { mountClause } from './english-clause.mjs';

// Future years can register independent material without changing the Year 3 pool.
const books = { 3: year3, 4: year4, 5: year5, 6: year6 };
const pick = (rows, rng) => rows[Math.floor(rng() * rows.length)];

function shuffled(rows, rng) {
  const values = [...rows];
  for (let index = values.length - 1; index > 0; index--) {
    const other = Math.floor(rng() * (index + 1));
    [values[other], values[index]] = [values[index], values[other]];
  }
  return values;
}

const meanings = { re: 'again', un: 'not or undo', pre: 'before', mis: 'wrongly' };
function prefixWord(row, rng) {
  const [prefix, base, text] = row;
  const word = prefix + base;
  return {
    kind: 'prefix', base, text, word,
    question: 'Which beginning fits the sentence?',
    answer: prefix + '-', choices: shuffled(Object.keys(meanings).map(part => part + '-'), rng),
    hint: 'Look for a beginning that means “' + meanings[prefix] + '”.',
    explain: prefix + '- means “' + meanings[prefix] + '”. Keep the spelling of ' + base + '.'
  };
}

function suffixWord(row, rng) {
  const [base, text, ...misses] = row;
  const last = base.at(-1);
  const dropsE = last === 'e';
  const word = (dropsE ? base.slice(0, -1) : base + last) + 'ing';
  const rule = dropsE ? 'Drop the silent e' : 'Double the final ' + last;
  return {
    kind: 'suffix', base, text, word,
    question: 'How do you spell the new word?',
    answer: word, choices: shuffled([word, ...misses], rng),
    hint: dropsE ? 'Look at the silent e at the end. Does it stay before -ing?'
      : 'Say ' + base + '. Hear the short vowel? Think about the last letter.',
    explain: rule + ' before adding -ing.'
  };
}

function wordCheck([text, answer, distractors, hint, explain, base, ending], rng) {
  return {
    kind: base ? 'ending' : 'sound', base, ending, text, word: answer,
    question: base ? 'Which spelling fits the two parts?' : 'Which word fits the meaning?',
    answer, choices: shuffled([answer, ...distractors], rng), hint, explain
  };
}

export function makeWorkshopRound(rng = Math.random, book = year3) {
  if (typeof book === 'number') book = books[book] ?? year3;
  if (book.roots) {
    const [greek, latin, ...checks] = book.roots;
    return [greek, latin, ...shuffled(checks, rng)].map((group, i) => {
      const [text, answer, wrong, hint, explain] = pick(group, rng);
      return { text, answer, choices: shuffled([answer, ...wrong], rng), hint, explain,
        practice: i < 2, word: answer, kind: 'root', question: 'Which word fits and is spelt correctly?' };
    });
  }
  if (book.wordPools) {
    const [family, plural, ...checks] = book.wordPools;
    return [family, plural, ...shuffled(checks, rng)].map((group, i) => {
      const [text, answer, wrong, hint, explain, base] = pick(group, rng);
      const many = i === 1 || book.wordPools.indexOf(group) >= 4;
      return { text, answer, choices: shuffled([answer, ...wrong], rng), hint, explain, base,
        practice: i < 2, word: answer, kind: many ? 'plural' : 'family',
        question: many ? 'Which spelling means more than one?' : 'Which form fits the sentence?' };
    });
  }
  if (book.words) {
    const { warmSound, warmEnding, sound, meaning, change, family } = book.words;
    const plan = [warmSound, warmEnding, ...shuffled([sound, meaning, change, family], rng)];
    return plan.map((pool, i) => ({ ...wordCheck(pick(pool, rng), rng), practice: i < 2 }));
  }
  const { prefix, suffix } = book.workshop;
  const warm = [
    prefixWord(pick(prefix.warm, rng), rng),
    suffixWord(pick(suffix.warm, rng), rng)
  ];
  const checks = [
    prefixWord(pick(prefix.familiar, rng), rng), prefixWord(pick(prefix.stretch, rng), rng),
    suffixWord(pick(suffix.double, rng), rng), suffixWord(pick(suffix.drop, rng), rng)
  ];
  return [...warm.map(item => ({ ...item, practice: true })), ...shuffled(checks, rng)];
}

export function makeSleuthRound(rng = Math.random, book = year3) {
  if (typeof book === 'number') book = books[book] ?? year3;
  const pools = book.storyPools ?? ['warm', 'feelings', 'cause', 'meaning'].map(key => book.cases[key]);
  return pools.flatMap((rows, index) => {
    const [lines, question, answer, alt1, alt2, clue, nudge, explain] = pick(rows, rng);
    const shared = { lines, practice: !index, caseNumber: index + 1, inference: answer };
    return [
      { ...shared, kind: 'infer', question, answer, choices: shuffled([answer, alt1, alt2], rng),
        hint: nudge, explain: 'Now find the line that best supports your answer.' },
      { ...shared, kind: 'evidence', question: book.roots ? 'Tap the line that best supports your reading.' : 'Tap the strongest clue in the story.',
        answer: lines[clue], choices: lines, hint: nudge, explain }
    ];
  });
}

// Hints and retries are unlimited. Only unassisted checks count towards the
// first-try score; practice still earns carrots but never costs the child a prize.
export function englishRound(steps) {
  let index = 0, assisted = false, solved = false, firstTry = 0;
  const total = steps.filter(q => !q.practice).length;
  const missed = new Set();
  return {
    get current() { return steps[index]; },
    get index() { return index; },
    get solved() { return solved; },
    get score() { return { firstTry, total }; },
    help() { if (!solved) assisted = true; },
    tryAnswer(value) {
      const item = steps[index];
      if (!item || solved || !item.choices.includes(value) || missed.has(value)) return;
      if (item.answer !== value) {
        assisted = true;
        missed.add(value);
        return false;
      }
      solved = true;
      if (!item.practice && !assisted) firstTry++;
      return true;
    },
    advance() {
      if (index >= steps.length || !solved) return false;
      index++;
      assisted = solved = false;
      missed.clear();
      return true;
    }
  };
}

function mount(host, options, route, build) {
  const { onRoundStart, onAttempt, onComplete, rng = Math.random, year = 3, englishPack } = options;
  const isWord = route === 'workshop';
  const book = englishPack ?? books[year] ?? year3;
  const doc = host.ownerDocument;
  function el(tag, css, text) {
    const node = doc.createElement(tag);
    node.className = css;
    if (text != null) node.textContent = text;
    return node;
  }
  function button(css, text, action) {
    const node = el('button', css, text);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }
  function focus(node) {
    node.tabIndex = -1;
    node.focus({ preventScroll: true });
    if (node.getBoundingClientRect().top < 80) node.scrollIntoView({ block: 'start' });
  }

  const root = el('section', 'english-game ' + route + '-game');
  root.setAttribute('aria-label', isWord ? 'Word Workshop' : 'Story Sleuth');
  let round, steps;

  function start(moveFocus) {
    steps = isWord ? practiceRound(() => build(rng, book)) : build(rng, book);
    round = englishRound(steps);
    onRoundStart?.();
    show(moveFocus);
  }

  function finish() {
    const { firstTry, total } = round.score;
    const title = el('h2', '', isWord ? 'Words built!' : 'Cases closed!');
    const card = el('div', 'prompt-card round-end english-end');
    card.append(title, el('p', '', firstTry + ' of ' + total + ' checks solved without help.'),
      el('p', '', firstTry === total ? 'Every check right first time!' : 'You kept trying and solved them all.'));
    root.replaceChildren(card, button('primary-btn', 'Play again', () => start(true)));
    onComplete?.({ game: route, solved: total, firstTry, total });
    focus(title);
  }

  function show(moveFocus) {
    const currentRound = round;
    const q = round.current;
    const isClue = q.kind === 'evidence';
    const isPrefix = q.kind === 'prefix';
    const step = round.index;
    const checks = steps.slice(0, step).filter(item => !item.practice).length;
    const subtitle = q.practice ? 'Practice · ' + (step + 1) + ' of 2'
      : 'Check ' + (checks + 1) + ' of ' + round.score.total;
    const status = el('div', 'play-status', subtitle);
    const dots = el('span', 'math-progress');
    dots.setAttribute('aria-hidden', 'true');
    steps.forEach((_, i) => dots.append(el('i', i < step ? 'done' : i === step ? 'active' : '')));
    status.append(dots);
    const instructions = el('p', 'english-coach');
    if (q.practice) {
      if (q.kind === 'root') instructions.textContent = step === 0
        ? 'A root carries meaning. Greek phon means sound in telephone. Keep familiar letters when you spell a new word.'
        : 'Try a Latin root. A spectator watches, so spect means look. Which word part matches what is happening?';
      else if (book.roots) instructions.textContent = isClue
        ? 'Find the writer’s own words that show that point of view.'
        : 'Two people can see the same event differently. Compare the words they use, not just the facts.';
      else if (q.kind === 'family') instructions.textContent = 'A word can change jobs. For example, decide is an action, but a decision names the result.';
      else if (q.kind === 'plural') instructions.textContent = 'Not every plural just adds s. A tooth becomes teeth, but one sheep and two sheep look the same.';
      else if (q.kind === 'sound') instructions.textContent = 'Homophones sound alike. Read the whole sentence to decide which meaning and spelling you need.';
      else if (q.kind === 'ending') instructions.textContent = 'Check the join. In happy + ly, y becomes i. In slow + ly, keep the whole base word.';
      else if (isPrefix) instructions.textContent = 'A prefix goes first. re- = again, un- = not or undo, pre- = before, mis- = wrongly.';
      else if (isWord) instructions.textContent = 'Add -ing at the end. Drop a silent e (dance → dancing). After one short vowel and one final consonant, often double it (rub → rubbing).';
      else if (book.wordPools) instructions.textContent = isClue ? 'Choose the evidence, not a repeated claim.' : 'Compare the claim with the observations. Which details support it, and what are the limits?';
      else instructions.textContent = isClue ? 'Choose the sentence that helped you work it out.' : book.storyPools ? 'Read the whole text. Ask what it is trying to tell you. Look past details that describe only one small part.' : 'Read all three lines. Use what you know to work out what the story doesn’t say.';
    }
    const card = el('div', 'english-card');
    const question = el('h3', 'english-question', q.question);
    const choices = el('div', 'english-choices ' + q.kind);
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', q.question);
    const feedback = el('p', 'english-feedback');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    const actions = el('div', 'game-actions');
    const blank = el('strong', 'english-gap', '___');
    const equation = el('div', 'english-builder');
    if (isWord) {
      const [before, after] = q.text.split('___');
      const sentence = el('p', 'english-context');
      sentence.append(before, blank, after);
      card.append(sentence);
      if (q.kind === 'family' || q.kind === 'plural') {
        card.append(el('p', 'english-base', 'Start with: ' + q.base));
      } else if (q.base) {
        equation.append(el('span', isPrefix ? 'part' : 'base', isPrefix ? '?' : q.base), ' + ',
          el('span', isPrefix ? 'base' : 'part', isPrefix ? q.base : (q.ending ?? 'ing')));
        card.append(equation);
      }
    } else if (isClue) {
      card.append(el('p', 'english-choice-recap', 'You chose: ' + q.inference));
    } else {
      for (const line of q.lines) card.append(el('p', 'english-line', line));
    }
    function help(label) {
      feedback.className = 'english-feedback help';
      feedback.textContent = label + q.hint;
    }
    function fresh() {
      return host.contains(root) && round === currentRound && round.index === step;
    }
    const optionsList = q.choices.map(value => {
      const choice = button('english-option', value, () => {
        if (!fresh()) return;
        const correct = round.tryAnswer(value);
        if (correct == null) return;
        onAttempt?.(correct);
        if (!correct) {
          choice.disabled = true;
          choice.classList.add('missed');
          help('Try again. ');
          optionsList.find(node => !node.disabled)?.focus({preventScroll:true});
          return;
        }
        dots.children[step].className = 'done';
        choice.classList.add('right');
        for (const other of optionsList) other.disabled = true;
        if (isWord) {
          blank.textContent = q.word;
          blank.classList.add('solved');
          if (isPrefix) equation.firstChild.textContent = value.slice(0, -1);
        }
        feedback.className = 'english-feedback solved';
        feedback.textContent = q.explain;
        const last = step === steps.length - 1;
        const nextLabel = last ? 'Finish' : q.kind === 'infer' ? 'Find the clue'
          : q.practice && step === 1 ? 'Start the checks' : isWord ? 'Next word' : 'Next case';
        const next = button('primary-btn', nextLabel, () => {
          if (!fresh() || !round.advance()) return;
          if (last) finish();
          else show(true);
        });
        actions.replaceChildren(next);
        next.focus();
      });
      return choice;
    });
    choices.append(...optionsList);
    actions.append(button('outline-btn', 'Hint', () => {
      if (!fresh() || round.solved) return;
      round.help();
      help('');
    }));
    if (!q.practice) actions.append(el('small', 'english-reminder', 'Hints are for practice. Try first for a perfect round.'));
    root.replaceChildren(status);
    if (q.practice) root.append(instructions);
    root.append(card, question, choices, feedback, actions);
    if (moveFocus) focus(status);
  }

  host.replaceChildren(root);
  start(false);
  return () => root.remove();
}

export const mountWorkshop = (host, options = {}) => mount(host, options, 'workshop', makeWorkshopRound);
export const mountSleuth = (host, options = {}) => mount(host, options, 'sleuth', makeSleuthRound);
