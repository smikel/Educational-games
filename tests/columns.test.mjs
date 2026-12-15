import { practiceRound } from '../dist/practice-round.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {buildColumnProblem, makeColumnRound, checkColumn, mountColumns} from '../dist/columns.mjs';

test('regroup across zero, twice in a row and carry between columns', () => {
  const across = buildColumnProblem(407, '−', 168);
  assert.deepEqual(across.steps[0].entries.map(x => x.value), [3, 9, 17, 9]);
  assert.deepEqual(across.steps.map(x => x.answer), [9, 3, 2]);
  const twice = buildColumnProblem(524, '-', 187);
  assert.deepEqual(twice.steps.map(x => x.after), [[null, 1, 14], [4, 11, 14], [4, 11, 14]]);
  assert.equal(twice.result, 337);
  const addition = buildColumnProblem(378, '+', 246);
  assert.deepEqual(addition.steps.map(x => x.entries.map(y => y.value)), [[4,1],[2,1],[6]]);
  assert.throws(() => buildColumnProblem(999, '+', 1));
  assert.throws(() => buildColumnProblem(10, '-', 12));
});

test('every column conserves place value and incomplete entries are never marked', () => {
  let seed = 853;
  const rng = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32);
  for (let i = 0; i < 1002; i++) {
    const round = makeColumnRound(i === 0 ? () => 0 : i === 1 ? () => 0.999999 : rng, 'extension');
    assert.deepEqual(round.map(q => q.steps.length), [2,2,3,3]);
    assert.deepEqual(round.map(q => q.op), ['+', '−', '+', '−']);
    assert.equal(round[3].upper[1], 0);
    assert.equal(round[3].steps[0].entries.length, 4);
    for (const q of round) {
      const expected = q.op === '+' ? q.top + q.bottom : q.top - q.bottom;
      assert.equal(q.result, expected);
      assert.equal(q.steps.reduce((acc, s) => acc + s.answer * 10 ** (2-s.index), 0), expected);
      let previous = [null, null, null];
      for (const step of q.steps) {
        assert.deepEqual(step.before, previous);
        previous = step.after;
        assert.ok(step.answer >= 0 && step.answer <= 9);
        if (q.op === '−') {
          const value = q.upper.reduce((acc, n, i) => acc * 10 + (previous[i] ?? n), 0);
          assert.equal(value, q.top);
        } else {
          const sum = q.upper[step.index] + q.lower[step.index] + (step.before[step.index] ?? 0);
          assert.equal(step.answer, sum % 10);
          if (step.index > q.first) assert.equal(previous[step.index - 1] ?? 0, Math.floor(sum / 10));
        }
        const good = step.entries.map(f => String(f.value));
        assert.ok(checkColumn(step, good).correct);
        assert.ok(!checkColumn(step, good.slice(1)).complete);
        good.forEach((v, j) => {
          const trial = good.slice();
          trial[j] = v.slice(0,-1);
          assert.equal(checkColumn(step, trial).complete, false);
          trial[j] += (Number(v.slice(-1)) + 1) % 10;
          assert.deepEqual(checkColumn(step, trial), {complete:true, correct:false, wrong:[j]});
        });
      }
    }
  }
});

// In-memory DOM for event/attempt lifecycle only. It cannot test screen layout.
class FakeElement {
  constructor(tag) {
    this.tag = tag;
    this.attrs = {};
    this.children = [];
    this.className = '';
    this.events = {};
    this.ownerDocument = {createElement: tag => new FakeElement(tag)};
    this.classList = {
      toggle: (cls, on) => {
        const list = new Set(this.className.split(' '));
        if (on) list.add(cls); else list.delete(cls);
        this.className = [...list].join(' ');
      },
      add: cls => this.classList.toggle(cls, true)
    };
  }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(k, callback) { this.events[k] = callback; }
  click() { if (!this.disabled) this.events.click(); }
  append(...els) { for (const el of els) { el.parent = this; this.children.push(el); } }
  replaceChildren(...els) { this.children = []; this.append(...els); }
  remove() { this.parent.children.splice(this.parent.children.indexOf(this),1); }
  focus() {}
  find(match) { return [...(match(this) ? [this] : []), ...this.children.flatMap(c => c.find(match))]; }
}

test('digit pad, hints, corrections, retry, replay and cleanup give only earned attempts', () => {
  const host = new FakeElement('host');
  const attempts = [], completions = [];
  let starts = 0;
  const cleanup = mountColumns(host, {rng: () => 0, onRoundStart: () => starts++,
    onAttempt: value => attempts.push(value), onComplete: result => completions.push(result)});
  const btn = text => host.find(el => el.tag === 'button' && String(el.textContent) === text)[0];
  const tap = text => btn(text).click();
  const type = val => { for (const digit of String(val)) host.find(el => el.className === 'column-key' && el.textContent === digit)[0].click(); };
  for (let r = 0; r < 2; r++) {
    assert.equal(starts, r + 1);
    const round = practiceRound(() => makeColumnRound(() => 0));
    for (const [p, q] of round.entries()) {
      for (const [s, step] of q.steps.entries()) {
        let before = attempts.length;
        tap('Hint');
        assert.equal(btn('Check box').disabled, true);
        tap('Check box');
        type('8');
        tap('Erase');
        assert.equal(btn('Check box').disabled, true);
        assert.equal(attempts.length, before);
        for (const [j, f] of step.entries.entries()) {
          const current = host.find(el => el.tag === 'button' && el.className.split(' ').includes('selected'));
          assert.equal(current.length,1);
          const retry = !r && p === 3 && !s && f.slot === 'answer';
          if (retry) {
            type(0);
            tap('Check box');
            assert.equal(attempts.at(-1), false);
            assert.equal(btn('Check box').disabled, true);
            assert.equal(host.find(el => el.className.split(' ').includes('crossed')).length, 2);
            before++;
          }
          type(f.value);
          assert.equal(btn('Check box').disabled, false);
          tap('Check box');
          assert.equal(attempts.length, before + Number(j + 1 === step.entries.length));
        }
        assert.equal(attempts.at(-1), true);
      }
      if (p < round.length - 1) tap('Next sum');
    }
    assert.equal(completions.length, r + 1);
    assert.deepEqual(completions[r], {game:'columns', total:22, firstTry:r === 0 ? 21 : 22});
    if (!r) tap('Play again');
  }
  assert.equal(attempts.length, 45);
  cleanup();
  assert.equal(host.children.length, 0);
});


test('paper order: write the answer before carrying; finish the exchange before subtracting', () => {
  const addition = buildColumnProblem(27, '+', 18, {blankWhenNoCarry:true});
  assert.deepEqual(addition.steps.flatMap(s=>s.entries.map(f=>[f.slot,f.index,f.value])),
    [['answer',2,5],['note',1,1],['answer',1,4]]);
  assert.match(addition.steps[0].entries[1].prompt,/small box above the tens/);
  const subtraction = buildColumnProblem(52, '-', 17);
  assert.deepEqual(subtraction.steps.flatMap(s=>s.entries.map(f=>[f.slot,f.index,f.value])),
    [['note',1,4],['note',2,12],['answer',2,5],['answer',1,3]]);
  assert.match(subtraction.steps[0].entries[0].prompt,/Exchange 1 ten/);
  assert.match(subtraction.steps[0].entries[1].prompt,/Write the new total above this column/);
  assert.match(subtraction.steps[0].entries[2].prompt,/12 − 7/);
  assert.match(subtraction.steps[1].entries[0].prompt,/4 − 1/);
});


test('counters can be toggled without losing a half-entered box', () => {
  const host = new FakeElement('host');
  const cleanup = mountColumns(host, {rng: () => 0});
  const btn = text => host.find(el => el.tag === 'button' && el.textContent === text)[0];
  const panel = () => host.find(el => el.className === 'column-counters')[0];
  btn('Show counters').click();
  assert.equal(panel().hidden,false);
  btn('4').click();
  assert.equal(btn('Check box').disabled,false);
  btn('Hide counters').click();
  assert.equal(panel().hidden,true);
  assert.equal(btn('Check box').disabled,false);
  btn('Check box').click();
  assert.ok(host.find(el => el.attrs['aria-label'] === 'ones answer 4').length);
  cleanup();
});
