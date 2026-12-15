import { practiceRound } from './practice-round.mjs';
import { patches6 } from './english-stitch-year6.mjs';
import { writingDesk } from './english-make-page.mjs';

// Each sentence deliberately depends on its immediate predecessor. The first
// sentence names a new topic, not a fact the reader must already know.
export const patches = [
  [
    ['The lost key', ['Sam found a small key under a bench.', 'The key opened an old wooden box.', 'Inside the box was a silver shell.'],
      ['Who found something? Begin there.', 'What can the key open?', 'We need a box before we can look inside it.'],
      '“The key” points back to Sam’s find. Then “the box” points back to what the key opened.'],
    ['A quick repair', ['An old bike had a flat tyre.', 'The tyre had a tiny hole.', 'A patch over that hole fixed the problem.'],
      ['Start with the bike.', 'Find out what was wrong with the tyre.', 'Now use the clue “that hole”.'],
      'The bike introduces the tyre. The tyre has a hole. “That hole” links to the repair.']
  ],
  [
    ['A bush surprise', ['Asha noticed a set of tracks in the mud.', 'Those tracks led to a hollow log.', 'From inside the log came a tiny sneeze.', 'That sneeze made Asha jump.'],
      ['Who noticed something?', 'What did the tracks lead to?', 'What happened in the log?', 'What did the sneeze cause?'],
      'Tracks lead to the log, the log hides the sneeze and the sneeze explains Asha’s jump.'],
    ['The clue on the beach', ['A wave washed a bottle onto the sand.', 'Inside it was a faded note.', 'The note showed a map of the island.', 'On that map, a cross marked the lighthouse.'],
      ['Find the object that landed on the sand.', 'What was inside it?', 'What did the note show?', 'Look for “that map”.'],
      '“It” means the bottle. The note leads to a map, then the map reveals a cross.'],
    ['The concert', ['Leo heard an odd tapping outside.', 'The tapping came from a loose gate.', 'Beside the gate he saw a little bird.', 'That bird was copying the sound perfectly.'],
      ['Introduce the sound first.', 'Where did it come from?', 'What was beside the gate?', 'What did the bird do?'],
      'Each sentence picks up the last clue: tapping, gate, bird.'],
    ['The missing sock', ['Mia spotted her missing sock on a branch.', 'The branch hung over a garden shed.', 'A ladder rested against that shed.', 'Mia used the ladder to reach the sock.'],
      ['Start with Mia’s discovery.', 'What did the branch hang over?', 'Which object was against that shed?', 'Now Mia can use the ladder.'],
      'The branch leads to the shed and then the ladder. Only then can Mia reach her sock.']
  ],
  [
    ['A shady corner', ['Our class planted a young tree.', 'Its leaves cast a patch of shade.', 'That shady spot became a favourite place to read.', 'Soon the readers asked for a bench there.'],
      ['What did the class plant?', 'Which leaves are these?', 'How did people use the shade?', 'Who asked for a bench?'],
      'Tree, shade and readers appear in order. “There” refers back to the reading spot.'],
    ['A cleaner creek', ['Our group counted pieces of litter in a creek.', 'The count showed a rise in plastic bags.', 'In response, we started a bag collection at school.', 'That collection filled three large boxes.'],
      ['Start with what the group measured.', 'What did the count show?', 'Find the response to that finding.', 'Which collection filled the boxes?'],
      'The count comes before the finding. “In response” ties the new project to that finding.'],
    ['The new route', ['The old path flooded whenever it rained.', 'To solve that problem, the council built a raised walkway.', 'The new walkway has handrails on both sides.', 'Reflective strips on those rails help walkers at night.'],
      ['Name the problem before solving it.', 'Look for the action taken in response.', 'What feature does the walkway have?', 'Which rails hold the strips?'],
      'The problem leads to the walkway, then the rails and their strips.'],
    ['A class survey', ['The class voted on a name for its newspaper.', 'The winning name was The Gum Leaf.', 'That name inspired a drawing of a leaf.', 'The drawing is now printed on every front page.'],
      ['Find the action that starts the report.', 'Which name won?', 'What did the winning name inspire?', 'What did the class do with the drawing?'],
      '“The winning name” depends on the vote. The drawing and its new use follow.']
  ],
  [
    ['A paper boat', ['Fold a square sheet of paper in half.', 'Open it again to reveal a central crease.', 'Fold two corners towards that crease.', 'Press those corners flat.'],
      ['What has to be folded first?', 'How do you reveal a crease?', 'What moves towards the crease?', 'What are “those corners”?'],
      'Folding makes the crease. The crease guides the corners before you press them flat.'],
    ['A seed experiment', ['Fill a pot with soil.', 'Make a small hole in the soil.', 'Drop a bean into that hole.', 'Cover the bean and water it lightly.'],
      ['What do you need in your pot?', 'Where will the bean go?', 'What goes into the hole?', 'What do you cover?'],
      'Each step creates something the next step needs: soil, then a hole, then a bean in it.'],
    ['Making a badge', ['Draw a circle on some card.', 'Cut along the circle to make a disc.', 'Write your name on that disc.', 'Under your name, draw a tiny star.'],
      ['First you need a shape.', 'How do you make a disc?', 'What goes on the disc first?', 'What goes under the name?'],
      '“The circle”, “that disc” and “your name” each depend on a step before them.'],
    ['A fruit snack', ['Peel a banana.', 'Slice the peeled fruit into rounds.', 'Arrange the rounds in a ring on a plate.', 'Put a strawberry in the middle of the ring.'],
      ['Start with the whole fruit.', 'What creates the rounds?', 'How do you form a ring?', 'Find the final location for the strawberry.'],
      'The peeled fruit becomes rounds. The rounds make a ring with a space for the strawberry.']
  ]
];

function shuffled(lines, rng) {
  const result = [...lines];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  if (result.every((line, i) => line === lines[i])) result.push(result.shift());
  return result;
}

export function makeStitchRound(rng = Math.random, pools = patches) {
  return pools.map((group, i) => {
    const [topic, lines, clues, explanation, spare] = group[Math.floor(rng() * group.length)];
    const choices = shuffled(spare ? [...lines, spare] : lines, rng);
    if (spare && lines.every((line, i) => line === choices[i])) choices.push(choices.shift());
    return { topic, lines, clues, explanation, practice: i === 0, choices, spare };
  });
}

export function checkStitch(q, attempt) {
  let fixed = 0;
  while (fixed < q.lines.length && q.lines[fixed] === attempt[fixed]) fixed++;
  return { correct: fixed === q.lines.length && attempt.length === fixed, fixed, clue: q.clues[fixed] };
}

export function mountStitch(host, { onRoundStart, onAttempt, onComplete, rng = Math.random, year = 5, stitchPack } = {}) {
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
    node.addEventListener('click', () => {
      if (host.contains(root) && root.contains(node) && !node.disabled) click();
    });
    return node;
  }
  const root = el('section', 'english-game stitch-game');
  root.setAttribute('aria-label', 'Paragraph Patch');
  // One sewn patch per completed paragraph. Progress is round-local, just like
  // the sentence drafts; the shared shell persists only the normal prizes.
  function blanket(sewn, big = false) {
    const quilt = el('span', 'stitch-quilt' + (big ? ' finished' : ''));
    quilt.setAttribute('role', 'img');
    quilt.setAttribute('aria-label', 'Bunny’s picnic blanket: ' + sewn + ' of ' + round.length + ' patches sewn');
    const designs = ['✿', '♥', '★', '☀'];
    round.forEach((_, i) => {
      const tile = el('span', i < sewn ? 'sewn' : '', i < sewn ? designs[i % designs.length] : '·');
      tile.setAttribute('aria-hidden', 'true');
      quilt.append(tile);
    });
    return quilt;
  }
  let round, index, firstTry;
  const write = year === 6 ? writingDesk({root, el, button, modes, rng, onAttempt, onComplete, onRoundStart}) : null;
  function modes(writing = false) {
    const bar = el('div', 'maker-choices');
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Paragraph Patch activities');
    for (const [name, selected, action] of [['Order strips', !writing, start], ['Make a page', writing, write]]) {
      const tab = button('maker-chip', name, action);
      tab.setAttribute('aria-pressed', String(selected));
      tab.disabled = selected;
      bar.append(tab);
    }
    return bar;
  }
  function start() {
    round = practiceRound(() => makeStitchRound(rng, stitchPack ?? (year === 6 ? patches6 : patches)));
    index = firstTry = 0;
    onRoundStart?.();
    show();
  }
  function finish() {
    const title = el('h2', '', 'Paragraphs patched!');
    const summary = el('div', 'prompt-card round-end english-end');
    const total = round.length - 1;
    summary.append(title, blanket(round.length, true), el('p', '', 'Bunny’s picnic blanket is ready!'), el('p', '', firstTry + ' of ' + total + ' checks solved without help.'));
    root.replaceChildren(summary, button('primary-btn', 'Play again', start));
    if (write) root.append(modes());
    onComplete?.({game:'stitch', firstTry, total, solved:total});
    title.tabIndex = -1;
    title.focus();
  }

  function show() {
    const q = round[index], arranged = [];
    const paths = write && index === 0 ? modes() : null;
    let fixed = 0, supported = false, solved = false;
    const active = () => host.contains(root) && round[index] === q;
    const status = el('div', 'play-status', q.practice ? 'Practice' : 'Check ' + index + ' of ' + (round.length - 1));
    status.append(blanket(index));
    const coach = el('p', 'english-coach', q.spare
      ? 'Link ideas to sew Bunny’s blanket. A repeated word can be a clue or a trick. Leave out the sentence that changes the subject.'
      : 'Sew a patch for Bunny’s blanket. Start with the topic. A phrase like “that bag” points back to a bag you have read about.');
    const title = el('h3', 'english-question', q.topic);
    const prompt = el('p', 'stitch-instruction');
    prompt.setAttribute('role', 'status');
    const strips = el('div', 'stitch-strips');
    strips.setAttribute('role', 'group');
    strips.setAttribute('aria-label', 'Choose the next sentence');
    const feedback = el('p', 'english-feedback');
    feedback.setAttribute('role', 'status');
    const controls = el('div', 'game-actions stitch-controls');
    const undo = button('outline-btn', 'Undo', () => {
      if (!active() || solved || arranged.length <= fixed) return;
      arranged.pop();
      refresh();
    });
    const reset = button('outline-btn', 'Clear', () => {
      if (!active() || solved) return;
      arranged.length = fixed;
      refresh();
    });
    const hint = button('outline-btn', 'Hint', () => {
      if (!active() || solved) return;
      supported = true;
      const info = checkStitch(q, arranged);
      feedback.className = 'english-feedback help';
      feedback.textContent = info.correct ? 'That order reads well. Tap Check.' :
        'Sentence ' + (info.fixed + 1) + ': ' + info.clue;
    });
    const check = button('primary-btn', 'Check', () => {
      if (!active() || solved || arranged.length !== q.lines.length) return;
      const result = checkStitch(q, arranged);
      onAttempt?.(result.correct);
      if (!result.correct) {
        supported = true;
        fixed = result.fixed;
        arranged.length = fixed;
        refresh();
        feedback.className = 'english-feedback help';
        feedback.textContent = (fixed ? 'The right start is stitched in. ' : 'Try a different start. ') + result.clue;
        return;
      }
      solved = true;
      status.lastElementChild.replaceWith(blanket(index + 1));
      if (!q.practice && !supported) firstTry++;
      fixed = arranged.length;
      refresh();
      feedback.className = 'english-feedback solved';
      feedback.textContent = q.explanation;
      const last = index === round.length - 1;
      const next = button('primary-btn', last ? 'Finish' : q.practice ? 'Start the checks' : 'Next paragraph', () => {
        if (!active() || !solved) return;
        if (++index === round.length) finish();
        else show();
      });
      controls.replaceChildren(next);
      next.focus();
    });
    function refresh() {
      feedback.textContent = '';
      const full = arranged.length === q.lines.length;
      prompt.textContent = solved ? 'Patch ' + (index + 1) + ' sewn!' : full ? (q.spare ? 'One left out. Undo to edit, or tap Check.' : 'Read your paragraph, then tap Check.')
        : 'Tap sentence ' + (arranged.length + 1) + ' of ' + q.lines.length + '.';
      const placed = arranged.map((line, position) => {
        const row = el('p', 'stitch-line' + (position < fixed ? ' confirmed' : ''));
        row.append(el('b', '', String(position + 1)), el('span', '', line));
        return row;
      });
      const available = q.choices.filter(line => !arranged.includes(line)).map(line => {
        const item = button('stitch-option', line, () => {
          if (!active() || solved || full || !strips.contains(item)) return;
          paths?.remove();
          arranged.push(line);
          refresh();
        });
        if (full) item.disabled = true;
        return item;
      });
      strips.replaceChildren(...placed);
      if (full && q.spare) strips.append(el('small', 'stitch-unused', 'Left out'));
      strips.append(...available);
      undo.disabled = reset.disabled = arranged.length <= fixed;
      check.disabled = !full;
      if (arranged.length && !solved) (full ? check : available[0]).focus({preventScroll:true});
    }
    controls.append(undo, reset, hint, check);
    root.replaceChildren(status);
    if (paths) root.append(paths);
    if (q.practice) root.append(coach);
    root.append(title);
    if (q.spare && !q.practice) root.append(el('p', 'english-coach', 'Leave out one sentence that breaks the chain of ideas.'));
    root.append(prompt, strips, feedback, controls);
    refresh();
    if (index) {
      status.tabIndex = -1;
      status.focus({preventScroll:true});
      if (status.getBoundingClientRect().top < 80) status.scrollIntoView({block:'start'});
    }
  }
  host.replaceChildren(root);
  start();
  return () => root.remove();
}
