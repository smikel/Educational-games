import { practiceRound } from './practice-round.mjs';
import {makeTrailRound} from './english-clause-trails.mjs';
import {showTrail,trailBook} from './english-clause-trails-view.mjs';

// Clause Quest. The order in the data is semantic: [event, reason] or [earlier, later].
// The puzzle accepts either clause first, including both before/after equivalents.
export const clauseBank = {
  why: [
    ['the game stopped', 'it began to hail'],
    ['the dog barked', 'a stranger knocked'],
    ['we turned on the torch', 'the cave was dark'],
    ['the library closed early', 'the power went out'],
    ['the picnic moved indoors', 'heavy rain flooded the park'],
    ['the baker made another loaf', 'the first loaf burnt'],
    ['the coach shortened training', 'the team was exhausted'],
    ['the ferry stayed at the wharf', 'the harbour was too rough'],
    ['the class whispered', 'a baby was sleeping nearby']
  ],
  when: [
    ['we put on our helmets', 'we rode our bikes'],
    ['the bell rang', 'the students went inside'],
    ['the tide went out', 'we explored the rock pools'],
    ['the artist drew a sketch', 'she painted the scene'],
    ['the coach blew the whistle', 'the race began'],
    ['the campers pitched the tent', 'they unpacked their bags'],
    ['the rain stopped', 'a rainbow appeared'],
    ['the sun set', 'the bats left the cave'],
    ['we washed the vegetables', 'we chopped them']
  ]
};

const joins = ['because', 'before', 'after'];
const capital = s => s[0].toUpperCase() + s.slice(1);
function mix(list, rng) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Year 5 focuses on which idea leads and which clause gives the condition or contrast.
export const clauseBank5 = {
  condition: [
    ['we will play outside', 'the rain stops'],
    ['the seeds will sprout', 'the soil stays damp'],
    ['the club will buy new nets', 'the fundraiser succeeds'],
    ['the lantern will glow', 'the battery has power'],
    ['the rescue boat will sail', 'the harbour is safe'],
    ['the class will visit the museum', 'the bus arrives on time'],
    ['the dog will fetch the toy', 'we throw it'],
    ['the race will go ahead', 'the track dries out']
  ],
  contrast: [
    ['the team kept playing', 'the rain was heavy'],
    ['the crowd stayed quiet', 'the finish was thrilling'],
    ['the sleepy puppy refused to nap', 'its eyes kept closing'],
    ['the kite stayed in the air', 'the breeze was weak'],
    ['the class solved the puzzle', 'several clues were missing'],
    ['the boat stayed dry inside', 'the waves were high'],
    ['the runner finished the race', 'one shoe came loose'],
    ['the concert went ahead', 'the lights had failed']
  ]
};

export function makeClauseRound5(rng = Math.random, bank = clauseBank5) {
  const [conditions, contrasts] = [bank.condition, bank.contrast].map(rows => mix(rows, rng).slice(0, 3));
  const tasks = conditions.flatMap((pair, i) => [pair, contrasts[i]]);
  return tasks.map(([a,b], i) => {
    const condition = i % 2 === 0;
    const link = condition ? 'if' : 'although';
    const relation = condition ? 'condition' : 'contrast';
    return {
      practice: i < 2, a, b, link, relation,
      prompt: 'Keep “' + a + '” as the main clause.',
      directions: i < 2 ? condition
        ? 'A main clause makes sense on its own. Use “if” to add a condition, as in “We will go if the rain stops.”'
        : 'Use “although” to add a surprising contrast: “We went although it was raining.”'
        : condition ? 'Add a condition to the main idea.' : 'Add a surprising contrast to the main idea.',
      parts: mix([a,b], rng), joins: mix(['if','although','because'], rng),
      hint: 'Put “' + link + '” directly before “' + b + '”. The main idea can come first or last.'
    };
  });
}

export function makeClauseRound(rng = Math.random, bank = clauseBank) {
  const [why, when] = [bank.why, bank.when].map(group => mix(group, rng).slice(0, 3));
  return [why[0], when[0], why[1], when[1], why[2], when[2]].map((pair, index) => {
    const reason = index % 2 === 0;
    const [a, b] = pair;
    return {
      practice: index < 2, reason, a, b,
      prompt: reason ? 'Explain why ' + a + '.' : 'First, ' + a + '. Then ' + b + '.',
      parts: mix(pair, rng), joins: mix(joins, rng),
      hint: reason ? 'Use “because” just before the reason: ' + b + '.'
        : 'Use “before” just before the later action, or “after” just before the earlier one.'
    };
  });
}

// Grammatical order and semantic order are separate. The leading dependent
// clause takes a comma; punctuation and capitalisation are supplied for the learner.
export function checkClause(q, pieces) {
  const join = pieces.find(word => q.joins.includes(word));
  const idx = pieces.indexOf(join);
  if (pieces.length !== 3 || !pieces.includes(q.a) || !pieces.includes(q.b) || !join || idx === 2) {
    return { correct: false, advice: 'Put the joining word first or in the middle, not at the end.' };
  }
  const dependent = pieces[idx + 1];
  const sentence = capital(pieces.map((word, i) => idx === 0 && i === 1 ? word + ',' : word).join(' ')) + '.';
  if (q.link) {
    if (join !== q.link) return { correct: false, sentence,
      advice: 'That word changes the meaning. We need a ' + q.relation + '.' };
    if (dependent !== q.b) return { correct: false, sentence,
      advice: 'The joining word belongs with the extra idea. Keep the main clause on its own.' };
    return { correct: true, sentence, advice: '“' + capital(join) + '” introduces the ' + q.relation + '.' };
  }
  if (q.reason !== (join === 'because')) return {
    correct: false, sentence, advice: q.reason ? 'That gives a time. This time, show why it happened.'
      : 'That gives a reason. Show which event came first instead.'
  };
  const correct = dependent === (join === 'after' ? q.a : q.b);
  if (!correct) return { correct, sentence,
    advice: q.reason ? 'You swapped the event and its reason. Look again at what caused it.'
      : 'That sentence reverses the events. Keep the first action first in time.' };
  return { correct, sentence, advice: q.reason ? '“Because” introduces the reason.'
    : '“' + capital(q.a) + '” happened first.' };
}

export function mountClause(host, { onRoundStart, onAttempt, onComplete, rng = Math.random, clausePack, year = 4 } = {}) {
  const doc = host.ownerDocument;
  function el(tag, cls, label = '') {
    const node = doc.createElement(tag);
    node.className = cls;
    node.textContent = label;
    return node;
  }
  function button(cls, label, click) {
    const node = el('button', cls, label);
    node.type = 'button';
    node.addEventListener('click',()=>{ if (host.contains(root) && root.contains(node) && !node.disabled) click(); });
    return node;
  }
  const root = el('section', 'english-game clause-game');
  root.setAttribute('aria-label', 'Clause Quest');
  let deck, step, firstTry, total, trails=false;

  function modes() {
    const box=el('div','trail-tabs');
    box.setAttribute('role','group');
    box.setAttribute('aria-label','Clause Quest activities');
    ['Join clauses','Paragraph trails'].forEach((label,i)=>{
      const tab=button('trail-tab',label,()=>{
        trails=Boolean(i);
        start();
      });
      tab.disabled=trails===Boolean(i);
      tab.setAttribute('aria-pressed',String(tab.disabled));
      box.append(tab);
    });
    return box;
  }
  function start() {
    deck = trails ? makeTrailRound(year,rng) :
      practiceRound(() => year >= 5 ? makeClauseRound5(rng, clausePack) : makeClauseRound(rng, clausePack));
    step = firstTry = 0;
    total = deck.filter(q => !q.practice).length;
    onRoundStart?.();
    show();
  }
  function finish() {
    const title = el('h2', '', trails ? 'Trails complete!' : 'Sentences joined!');
    const card = el('div', 'prompt-card round-end english-end');
    card.append(title, el('p', '', firstTry + ' of ' + total + ' checks solved without help.'));
    if (trails) card.append(trailBook(deck,el,button));
    root.replaceChildren(card, button('primary-btn', 'Play again', start));
    if (year===4) root.append(modes());
    onComplete?.({ game: 'clause', solved: total, total, firstTry, masteryEligible:true});
    title.tabIndex = -1;
    title.focus();
  }

  function show() {
    const q = deck[step];
    const paths=year===4 && step===0 ? modes() : null;
    const practice=trails?'Practice':'Practice · ' + (step + 1) + ' of 2';
    const status = el('div', 'play-status', q.practice ? practice :
      'Check ' + (trails ? step : step-1) + ' of ' + total);
    const current = () => host.contains(root) && deck[step] === q;
    function advance(controls) {
      const last = step === deck.length - 1;
      const label=last ? 'Finish' : deck[step+1].practice ? 'Next sentence' :
        q.practice ? 'Start the checks' : trails ? 'Next trail' : 'Next sentence';
      const next=button('primary-btn',label,()=>{
        if (!current()) return;
        step++;
        if (last) finish();
        else show();
      });
      controls.replaceChildren(next);
      next.focus();
    }
    if (trails) {
      showTrail(q,{el,button,root,status,modes:paths,onAttempt,complete:(assisted,actions)=>{
        if (!current()) return;
        if (!q.practice && !assisted) firstTry++;
        onAttempt?.(true);
        advance(actions);
      }});
      return;
    }
    const title = el('h3', 'english-question', q.prompt);
    const directions = el('p', 'english-coach', q.directions ?? (q.practice
      ? q.reason ? 'Join two actions with “because” to give a reason. Try “We ran because it rained.”'
        : 'Use “before” or “after” to show order. “We ran before it rained” means we ran first.'
      : q.reason ? 'Show a reason, not just a time.' : 'Show the order, not a reason.'));
    const build = el('p', 'english-card clause-build');
    build.setAttribute('role', 'status');
    const feedback = el('p', 'english-feedback');
    feedback.setAttribute('role', 'status');
    const tray = el('div', 'clause-pieces');
    tray.setAttribute('role', 'group');
    tray.setAttribute('aria-label', 'Tap two actions and one joining word in sentence order');
    const instruction = el('p', 'clause-instruction', 'Tap the pieces in order. Use one joining word.');
    const controls = el('div', 'game-actions clause-controls');
    const pieces = [];
    let solved = false, supported = false;
    const undo = button('outline-btn', 'Undo', () => {
      if (!current() || solved || !pieces.length) return;
      pieces.pop();
      refresh();
    });
    const clear = button('outline-btn', 'Clear', () => {
      if (!current() || solved) return;
      pieces.length = 0;
      refresh();
    });
    const hint = button('outline-btn', 'Hint', () => {
      if (!current() || solved) return;
      supported = true;
      feedback.className = 'english-feedback help';
      feedback.textContent = q.hint;
    });
    const check = button('primary-btn', 'Check', () => {
      if (!current() || solved || check.disabled) return;
      const result = checkClause(q, pieces);
      onAttempt?.(result.correct);
      if (!result.correct) {
        supported = true;
        feedback.className = 'english-feedback help';
        feedback.textContent = result.advice + ' Undo or clear to try again.';
        check.disabled = true;
        undo.focus();
        return;
      }
      solved = true;
      if (!q.practice && !supported) firstTry++;
      build.textContent = result.sentence;
      build.classList.add('solved');
      feedback.className = 'english-feedback solved';
      feedback.textContent = result.advice;
      tray.hidden = instruction.hidden = true;
      advance(controls);
    });
    const buttons = [...q.parts, ...q.joins].map(piece => {
      const join = q.joins.includes(piece);
      const pick = button(join ? 'clause-join' : 'clause-part', piece, () => {
        if (!current() || solved || pick.disabled) return;
        paths?.remove();
        pieces.push(piece);
        refresh();
        if (!check.disabled) check.focus({preventScroll:true});
      });
      return pick;
    });

    function refresh() {
      feedback.textContent = '';
      build.textContent = pieces.length === 3 ? checkClause(q, pieces).sentence :
        pieces.length ? capital(pieces.join(' ')) + ' …' : 'Your sentence goes here.';
      const joined = pieces.some(piece => q.joins.includes(piece));
      for (const btn of buttons) {
        const piece = btn.textContent;
        const used = pieces.includes(piece);
        btn.disabled = used || (joined ? q.joins.includes(piece) : pieces.length === 1 && !q.joins.includes(piece));
        btn.setAttribute('aria-pressed', String(used));
      }
      if (pieces.length === 1 && !joined) instruction.textContent = 'Now tap a joining word.';
      else if (pieces.length === 3) instruction.textContent = 'Read your sentence, then check it.';
      else if (joined) instruction.textContent = 'Choose the next action.';
      else instruction.textContent = 'Tap the pieces in order. Use one joining word.';
      undo.disabled = clear.disabled = pieces.length === 0;
      check.disabled = pieces.length !== 3;
    }
    tray.append(...buttons);
    controls.append(undo, clear, hint, check);
    root.replaceChildren(status, directions, title, build, instruction, tray, feedback, controls);
    if (paths) status.after(paths);
    refresh();
    if (step > 0) {
      status.tabIndex = -1;
      status.focus({preventScroll:true});
      if (status.getBoundingClientRect().top < 80) status.scrollIntoView({ block:'start' });
    }
  }
  host.replaceChildren(root);
  start();
  return () => root.remove();
}
