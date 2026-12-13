import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeMatch, flipCard, mountMatch } from '../dist/match.mjs';

function seeded(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

test('Every deck has exactly six unique answer/calculation pairs and can be solved in six turns', () => {
  for (const mode of ['basic', 'mixed']) {
    for (let seed = -2; seed < 1000; seed++) {
      const rng = seed === -2 ? () => 0 : seed === -1 ? () => 0.999999 : seeded(seed);
      let state = makeMatch(mode, rng);
      assert.equal(state.deck.length, 12);
      const answers = new Set(state.deck.map(c => c.answer));
      assert.equal(answers.size, 6);
      assert.equal(state.deck.filter(c => c.face.includes('×')).length, mode === 'basic' ? 0 : 3);
      for (const n of answers) {
        const indices = state.deck.map((card, i) => card.answer === n ? i : -1).filter(i => i >= 0);
        assert.equal(indices.length, 2);
        const pair = indices.map(i => state.deck[i]);
        assert.equal(pair.filter(c => c.face === String(n)).length, 1);
        const expression = pair.find(c => c.face !== String(n));
        const [, left, op, right] = expression.face.match(/^(\d+)([+×−])(\d+)$/);
        const a = Number(left), b = Number(right);
        assert.equal(op === '+' ? a + b : op === '−' ? a - b : a * b, n);
        assert.ok(expression.face.length <= 4);
        state = flipCard(flipCard(state, indices[0]), indices[1]);
        assert.deepEqual(state.shown, []);
        assert.equal(state, flipCard(state, indices[0]));
      }
      assert.equal(state.matched.length, 12);
      assert.equal(state.turns, 6);
    }
  }
});

test('An invalid pick cannot advance play and a mismatch can be reused on next turn', () => {
  const start = makeMatch('basic', seeded(99));
  for (const i of [-1, 12, 1.5, null, '0']) assert.equal(flipCard(start, i), start);
  const first = flipCard(start, 0);
  assert.equal(flipCard(first, 0), first);
  const other = start.deck.findIndex(c => c.answer !== start.deck[0].answer);
  const wrong = flipCard(first, other);
  assert.deepEqual(wrong.shown, [0, other]);
  assert.equal(wrong.turns, 1);
  const again = flipCard(wrong, 0);
  assert.deepEqual(again.shown, [0]);
  assert.deepEqual(wrong.shown, [0, other]);
  assert.equal(again.turns, 1);
});

test('DOM reveals no hidden answers, completes once per round and cleans up', () => {
  const doc = {createElement: () => ({
    ownerDocument: doc, children: [], dataset: {}, handlers: {}, attrs: {},
    append(...children) {this.children.push(...children);},
    replaceChildren(...children) {this.children = children;},
    setAttribute(k,v) {this.attrs[k] = v;},
    addEventListener(k,handler) {this.handlers[k] = handler;},
    click() {this.handlers.click();}, focus() {}, remove() {this.removed = true;}
  })};
  const host = doc.createElement('div');
  const results = [];
  const cleanup = mountMatch(host, {onComplete: r => results.push(r), rng: () => 0});
  const [root] = host.children;
  const [status, ,grid, feedback, actions] = root.children;
  const cards = grid.children;
  assert.ok(actions.hidden);
  assert.ok(cards.every((c,i) => c.attrs['aria-label'] === 'Card ' + (i+1) + ', face down'));
  assert.equal(new Set(cards.map(c => c.children[0].textContent)).size, 1);
  for (const mode of ['basic', 'mixed']) {
    const {deck} = makeMatch(mode, () => 0);
    for (const n of new Set(deck.map(c => c.answer))) {
      const [a,b] = cards.filter((_,i) => deck[i].answer === n);
      a.click();
      assert.equal(a.dataset.state,'shown');
      b.click();
      assert.equal(a.dataset.state,'matched');
      assert.equal(b.dataset.state,'matched');
      b.click();
    }
    assert.equal(status.textContent, 'Pairs found: 6 of 6');
    assert.match(feedback.textContent, /all six/);
    assert.equal(actions.hidden, false);
    assert.equal(results.at(-1).mode, mode);
    actions.children[1].click();
    assert.ok(actions.hidden && cards.every(c => c.dataset.state === 'hidden'));
  }
  assert.equal(results.length, 2);
  cleanup();
  assert.equal(root.removed, true);
  cards[0].click();
  assert.equal(cards[0].dataset.state, 'hidden');
});
