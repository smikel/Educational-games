import { createQuestionHistory, practiceRound, practiceRoundSize } from './practice-round.mjs';
import { replayStoryPools } from './english-sleuth-bank.mjs';
import { sleuthChallengePools } from './english-sleuth-challenge.mjs';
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

// Mixed Practice uses one draw from each pool. In the standalone game,
// extend the deck by whole cases, never by unpaired individual questions.
export function makeSleuthRound(rng = Math.random, book = year3, scoredCases) {
  if (typeof book === 'number') book = books[book] ?? year3;
  const [warm, ...pools] = book.storyPools ?? ['warm', 'feelings', 'cause', 'meaning'].map(key => book.cases[key]);
  const count = scoredCases ?? pools.length;
  if (!Number.isSafeInteger(count) || count < 1) throw new RangeError('Choose a whole number of cases.');
  const plan = [...pools];
  while (pools.length && plan.length < count) plan.push(...shuffled(pools, rng));
  const used = new Set();
  const cases = [warm, ...plan.slice(0, count)].map(rows => {
    const fresh = rows.filter(row => !used.has(row));
    const row = pick(fresh.length ? fresh : rows, rng);
    used.add(row);
    return row;
  });
  return sleuthChecks(cases, book, rng);
}

const sleuthPairLabel = ([a, b]) => 'Lines ' + (a + 1) + ' and ' + (b + 1);

function sleuthChecks(cases, book, rng) {
  return cases.flatMap(([lines, question, answer, alt1, alt2, clue, nudge, explain], index) => {
    const shared = { lines, practice: !index, caseNumber: index + 1, inference: answer };
    const pair = Array.isArray(clue) ? clue : null;
    let evidence;
    if (pair) {
      // Accept all six pairs internally. The player picks the actual lines,
      // not from a shortened list of suggested combinations.
      const indices = lines.map((_, i) => i);
      const choices = indices.flatMap(a => indices.slice(a + 1).map(b => sleuthPairLabel([a, b])));
      evidence = { cluePair: pair, question: 'Which two lines work together to support your answer?',
        answer: sleuthPairLabel(pair), choices };
    } else {
      evidence = { question: book.roots ? 'Tap the line that best supports your reading.' : 'Tap the strongest clue in the story.',
        answer: lines[clue], choices: lines };
    }
    return [
      { ...shared, kind: 'infer', question, answer, choices: shuffled([answer, alt1, alt2], rng),
        hint: nudge, explain: pair ? 'Now find two lines that work together to support your answer.' : 'Now find the line that best supports your answer.' },
      { ...shared, kind: 'evidence', ...evidence, hint: nudge, explain }
    ];
  });
}

function allSleuthPools(book, year) {
  const [warm, ...original] = book.storyPools ?? ['warm', 'feelings', 'cause', 'meaning'].map(key => book.cases[key]);
  const fresh = replayStoryPools(year);
  // Keep every authored source case, including the original warmups.
  return fresh.map((rows, index) => [...rows, ...original.slice(index).filter((_,i)=>i % 3 === 0).flat(), ...(index === 0 ? warm : [])]);
}

export function makeSleuthReplayCandidates(rng = Math.random, year = 3) {
  const book = books[year] ?? year3;
  year = books[year] ? year : 3;
  const cases = allSleuthPools(book, year).map(rows => pick(rows, rng));
  return sleuthChecks([cases[0], ...cases], book, rng);
}

export function sleuthCaseText([lines, question]) {
  // Reordering choices or story lines is never a new case.
  return JSON.stringify([[...lines].sort(), question]);
}

function createSleuthChallengeReplay(rng, storage) {
  const history = createQuestionHistory('sleuth:cases:4:challenge', {storage, key:sleuthCaseText});
  const casesPerPool = (practiceRoundSize / 2 + 1) / sleuthChallengePools.length;
  return () => {
    const seen = history.seen();
    const recency = new Map([...seen].map((id, i) => [id, i]));
    const chosen = sleuthChallengePools.flatMap(pool => shuffled(pool, rng)
      .map(row => ({row, id:history.id(row)}))
      .sort((a, b) => (recency.get(a.id) ?? -1) - (recency.get(b.id) ?? -1))
      .slice(0, casesPerPool));
    history.record(chosen.map(({id}) => id));
    return sleuthChecks(shuffled(chosen.map(({row}) => row), rng), year4, rng);
  };
}

export function createSleuthReplay(year=3, {rng=Math.random, storage, difficulty='default'}={}) {
  if (year === 4 && difficulty === 'challenge') return createSleuthChallengeReplay(rng, storage);
  const book = books[year] ?? year3;
  year = books[year] ? year : 3;
  const pools = allSleuthPools(book, year);
  const history = createQuestionHistory('sleuth:cases:'+year, {storage, key:sleuthCaseText});
  return () => {
    const seen=history.seen();
    if(!seen.size) {
      const authored=makeSleuthRound(rng,book,practiceRoundSize/2);
      history.record(authored.filter(q=>q.kind==='infer').map(q=>history.id([q.lines,q.question])));
      return authored;
    }
    const slots=pools.map(rows => shuffled(rows, rng));
    const chosen=[], used=new Set();
    // Draw two per skill group: one warm-up and five scored cases. Count the
    // warm-up too, so it cannot reappear as a graded case on the next visit.
    for (const group of shuffled(slots,rng)) {
      const fresh = group.filter(row => !seen.has(history.id(row)));
      if(fresh.length<2) {
        const recency=new Map([...seen].map((id,index)=>[id,index]));
        fresh.push(...group.filter(row=>seen.has(history.id(row)))
          .sort((a,b)=>recency.get(history.id(a))-recency.get(history.id(b))));
      }
      const first=fresh[0];
      const index=fresh.findIndex(row=>row[1]!==first[1]&&row[2]!==first[2]);
      if(index>1) fresh.splice(1,0,...fresh.splice(index,1));
      for(const row of fresh) {
        const id=history.id(row);
        if(used.has(id)) continue;
        chosen.push(row);
        used.add(id);
        if(chosen.length%2===0)break;
      }
    }
    history.record([...used]);
    return sleuthChecks(shuffled(chosen,rng),book,rng);
  };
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
  const { onRoundStart, onAttempt, onComplete, rng = Math.random, year = 3, englishPack, difficulty } = options;
  const isWord = route === 'workshop';
  const usesTwoClues = !isWord && !englishPack && year === 4 && difficulty === 'challenge';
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
  const replay = !isWord && !englishPack ? createSleuthReplay(year,{rng,difficulty}) : null;

  function start(moveFocus) {
    steps = isWord ? practiceRound(() => build(rng, book)) : replay ? replay() : build(rng, book, practiceRoundSize / 2);
    round = englishRound(steps);
    onRoundStart?.();
    show(moveFocus);
  }

  function pin(label, text) {
    const note = el('p', 'sleuth-pin');
    note.append(el('strong', '', label), ' ', text);
    return note;
  }

  function caseNotes(answer, clue) {
    const notes = el('div', 'sleuth-notes');
    notes.append(pin('Answer', answer.answer));
    if (clue?.cluePair) {
      for (const index of clue.cluePair) notes.append(pin('Clue · line ' + (index + 1), clue.lines[index]));
    } else if (clue) notes.append(pin('Clue · line ' + (answer.lines.indexOf(clue.answer) + 1), clue.answer));
    return notes;
  }

  function finish() {
    const { firstTry, total } = round.score;
    const title = el('h2', '', isWord ? 'Words built!' : 'Cases closed!');
    const card = el('div', 'prompt-card round-end english-end');
    card.append(title, el('p', '', firstTry + ' of ' + total + ' checks solved without help.'),
      el('p', '', firstTry === total ? 'Every check right first time!' : 'You kept trying and solved them all.'));
    root.replaceChildren(card, button('primary-btn', 'Play again', () => start(true)));
    if (!isWord) {
      const files = el('div', 'sleuth-files');
      files.append(el('h3', '', 'Review your cases'));
      for (let i = 2; i < steps.length; i += 2) {
        const answer = steps[i], clue = steps[i + 1];
        const file = el('details', 'english-card');
        file.append(el('summary', '', answer.question), caseNotes(answer, clue), el('p', '', clue.explain));
        files.append(file);
      }
      root.append(files);
    }
    onComplete?.({ game: route, solved: total, firstTry, total });
    focus(title);
  }

  function show(moveFocus) {
    const currentRound = round;
    const q = round.current;
    const isClue = q.kind === 'evidence';
    const isPrefix = q.kind === 'prefix';
    const isPair = !!q.cluePair;
    const step = round.index;
    const checks = steps.slice(0, step).filter(item => !item.practice).length;
    const subtitle = q.practice ? 'Practice · ' + (step + 1) + ' of 2'
      : 'Check ' + (checks + 1) + ' of ' + round.score.total;
    const status = el('div', 'play-status', subtitle);
    const dots = el('span', 'math-progress');
    const task = el('span', '', isPair ? 'Find the clues' : isClue ? 'Find the clue' : 'Find the answer');
    if (isWord) {
      dots.setAttribute('aria-hidden', 'true');
      steps.forEach((_, i) => dots.append(el('i', i < step ? 'done' : i === step ? 'active' : '')));
      status.append(dots);
    } else {
      const label = el('div', 'sleuth-tab');
      const number = q.practice ? 'Practice' : 'Case ' + (q.caseNumber - 1) + ' of ' + round.score.total / 2;
      label.append(el('strong', '', number), task);
      status.replaceChildren(label, el('span', 'sleuth-count', q.practice ? (step + 1) + ' of 2' : subtitle));
    }
    const instructions = el('p', 'english-coach');
    if (q.practice) {
      if (q.kind === 'root') instructions.textContent = step === 0
        ? 'A root carries meaning. Greek phon means sound in telephone. Keep familiar letters when you spell a new word.'
        : 'Try a Latin root. A spectator watches, so spect means look. Which word part matches what is happening?';
      else if (book.roots) instructions.textContent = 'Compare the speakers’ words. How does each see the event?';
      else if (q.kind === 'family') instructions.textContent = 'A word can change jobs. For example, decide is an action, but a decision names the result.';
      else if (q.kind === 'plural') instructions.textContent = 'Not every plural just adds s. A tooth becomes teeth, but one sheep and two sheep look the same.';
      else if (q.kind === 'sound') instructions.textContent = 'Homophones sound alike. Read the whole sentence to decide which meaning and spelling you need.';
      else if (q.kind === 'ending') instructions.textContent = 'Check the join. In happy + ly, y becomes i. In slow + ly, keep the whole base word.';
      else if (isPrefix) instructions.textContent = 'A prefix goes first. re- = again, un- = not or undo, pre- = before, mis- = wrongly.';
      else if (isWord) instructions.textContent = 'Add -ing at the end. Drop a silent e (dance → dancing). After one short vowel and one final consonant, often double it (rub → rubbing).';
      else if (usesTwoClues) instructions.textContent = 'Two clues go together. Find the answer first, then match the two lines that support it.';
      else if (book.wordPools) instructions.textContent = 'Compare the claim with what was observed. What can you tell for sure?';
      else instructions.textContent = book.storyPools ? 'Read for the main idea, not just one detail.' : 'Use all three lines to spot what the story doesn’t say.';
    }
    const card = el('div', 'english-card');
    const question = el('h3', 'english-question', q.question);
    if (isClue && !isPair) question.textContent = book.roots ? 'Which line shows that point of view?'
      : book.wordPools ? 'Which line gives the best evidence?' : 'Which line best supports your answer?';
    const choices = el('div', 'english-choices ' + q.kind);
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', question.textContent);
    const feedback = el('p', 'english-feedback');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    const actions = el('div', 'game-actions');
    const blank = el('strong', 'english-gap', '___');
    const equation = el('div', 'english-builder');
    const answer = isClue ? steps[step - 1] : q;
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
    } else {
      // Keep the original question with its answer while looking for the
      // supporting line. The line numbers match the untouched story order.
      if (isClue) {
        const notes = caseNotes(answer);
        notes.id = 'sleuth-answer';
        choices.setAttribute('aria-describedby', notes.id);
        card.append(el('h3', 'sleuth-prompt', answer.question), notes);
      } else {
        card.append(question);
      }
      if (!isClue) q.lines.forEach((line, i) => {
        const row = el('p', 'english-line', line);
        row.dataset.line = i + 1;
        card.append(row);
      });
    }
    function help(label) {
      feedback.className = 'english-feedback help';
      feedback.textContent = label + q.hint;
    }
    function fresh() {
      return host.contains(root) && round === currentRound && round.index === step;
    }
    function submit(value, choice) {
      if (!fresh()) return;
      const correct = round.tryAnswer(value);
      if (correct == null) return;
      onAttempt?.(correct);
      if (!correct) {
        if (isPair) {
          failedPairs.add(value);
          selected.clear();
          updatePair();
        } else {
          choice.disabled = true;
          choice.classList.add('missed');
        }
        help('Try again. ');
        optionsList.find(node => !node.disabled)?.focus({preventScroll:isWord});
        return;
      }
      choice?.classList.add('right');
      for (const other of optionsList) other.disabled = true;
      if (isWord) {
        dots.children[step].className = 'done';
        blank.textContent = q.word;
        blank.classList.add('solved');
        if (isPrefix) equation.firstChild.textContent = value.slice(0, -1);
      } else {
        choices.hidden = true;
        instructions.hidden = true;
        if (isPair) selectionStatus.remove();
        task.textContent = isClue ? 'Case closed' : 'Answer pinned';
        if (isClue) {
          question.hidden = true;
          card.querySelector('.sleuth-notes').replaceWith(caseNotes(answer, q));
        } else card.append(caseNotes(q));
      }
      feedback.className = 'english-feedback solved';
      feedback.textContent = q.explain;
      const last = step === steps.length - 1;
      const nextLabel = last ? 'Finish' : q.kind === 'infer' ? (usesTwoClues ? 'Find the clues' : 'Find the clue')
        : q.practice && step === 1 ? 'Start the checks' : isWord ? 'Next word' : 'Next case';
      const next = button('primary-btn', nextLabel, () => {
        if (!fresh() || !round.advance()) return;
        if (last) finish();
        else show(true);
      });
      actions.replaceChildren(next);
      if (!isWord) {
        choices.removeAttribute('aria-describedby');
        feedback.id = 'sleuth-feedback';
        next.setAttribute('aria-describedby', feedback.id);
      }
      next.focus();
    }

    const selected = new Set(), failedPairs = new Set();
    const selectionStatus = isPair ? el('p', 'sleuth-selection', 'Pick two lines, then check.') : null;
    selectionStatus?.setAttribute('role', 'status');
    const checkPair = isPair ? button('primary-btn', 'Check clues', () => {
      if (selected.size === 2) submit(currentPair());
    }) : null;
    const currentPair = () => sleuthPairLabel([...selected].sort((a, b) => a - b));
    function updatePair() {
      optionsList.forEach((node, index) => node.setAttribute('aria-pressed', String(selected.has(index))));
      const repeated = selected.size === 2 && failedPairs.has(currentPair());
      checkPair.disabled = selected.size !== 2 || repeated;
      selectionStatus.textContent = repeated ? 'Try a different pair.'
        : selected.size + ' of 2 lines selected.' + (selected.size === 2 ? ' Check clues when ready.' : '');
    }

    const optionsList = (isPair ? q.lines : q.choices).map((value, i) => {
      const choice = button('english-option', value, () => {
        if (!isPair) return submit(value, choice);
        if (!fresh() || round.solved) return;
        if (selected.has(i)) selected.delete(i);
        else if (selected.size === 2) {
          selectionStatus.textContent = 'You have two lines selected. Deselect one to change your pair.';
          return;
        } else selected.add(i);
        updatePair();
      });
      if (isClue) {
        choice.dataset.line = i + 1;
        choice.setAttribute('aria-label', isPair ? 'Line ' + (i + 1) + ': ' + value : value);
        if (isPair) choice.setAttribute('aria-pressed', 'false');
        else choice.setAttribute('aria-description', 'Line ' + (i + 1));
      }
      return choice;
    });
    if (isPair) {
      checkPair.disabled = true;
      actions.append(checkPair);
    }
    choices.append(...optionsList);
    actions.append(button('outline-btn', 'Hint', () => {
      if (!fresh() || round.solved) return;
      round.help();
      help('');
    }));
    if (!q.practice) actions.append(el('small', 'english-reminder', isWord
      ? 'Hints are for practice. Try first for a perfect round.' : 'A hint counts as help for this check.'));
    root.replaceChildren(status);
    if (q.practice && !isClue) root.append(instructions);
    root.append(card);
    if (isWord || isClue) root.append(question);
    if (isWord) root.append(choices, feedback, actions);
    else {
      root.append(feedback, choices);
      if (isPair) root.append(selectionStatus);
      root.append(actions);
    }
    if (moveFocus) focus(status);
  }

  host.replaceChildren(root);
  start(false);
  return () => root.remove();
}

export const mountWorkshop = (host, options = {}) => mount(host, options, 'workshop', makeWorkshopRound);
export const mountSleuth = (host, options = {}) => mount(host, options, 'sleuth', makeSleuthRound);
