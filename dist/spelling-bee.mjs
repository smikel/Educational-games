import { createQuestionHistory } from './practice-round.mjs';
import { extraBeeWords } from './spelling-bee-bank.mjs';

// Optional word game. Only short word-history signatures stay on this device;
// guesses are never saved or sent.
const words = [
  ['honey', 'The sweet food made by bees.'],
  ['cloud', 'A soft-looking shape made of water drops in the sky.'],
  ['rabbit', 'An animal with long ears that likes to hop.'],
  ['shell', 'The hard case a snail carries on its back.'],
  ['puddle', 'A small pool of rainwater on the ground.'],
  ['pencil', 'You write with it and can rub out what it leaves.'],
  ['picnic', 'A meal you pack to eat outside.'],
  ['dolphin', 'A sea mammal that clicks, leaps and has a curved fin.'],
  ['thunder', 'The loud rumble you hear after lightning.'],
  ['feather', 'One of the light parts that covers a bird.'],
  ['candle', 'A stick of wax with a wick you can light.'],
  ['giraffe', 'A spotted animal with a very long neck.'],
  ['whisper', 'To speak so softly only someone close can hear.'],
  ['puzzle', 'Something you work out by putting clues or pieces together.'],
  ['sparkle', 'To shine with little flashes of light.'],
  ['blanket', 'A warm cover you can pull over yourself in bed.'],
  ['treasure', 'Valuable things a pirate might hide in a chest.'],
  ['rainbow', 'An arch of colours sometimes seen after rain.']
];
const beeBank = [...words, ...extraBeeWords];

function shuffled(rows, rng) {
  const bag = [...rows];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

export function createBeeReplay({rng = Math.random, storage} = {}) {
  const history = createQuestionHistory('spelling-bee:words', {storage, key: ([word]) => word});
  return () => {
    const seen=history.seen();
    const bag=shuffled(beeBank.filter(row=>!seen.has(history.id(row))),rng);
    if(bag.length<5) {
      const byId=new Map(beeBank.map(row=>[history.id(row),row]));
      for(const id of seen) {
        if(byId.has(id))bag.push(byId.get(id));
        if(bag.length>=5)break;
      }
    }
    const words=bag.slice(0,5);
    history.record(words.map(history.id));
    return words;
  };
}

export function beeRound(rng = Math.random) {
  return shuffled(beeBank,rng).slice(0,5);
}

export function checkSpelling(guess, word) {
  return guess.trim().toLowerCase() === word;
}

export function mountSpellingBee(root) {
  const game = document.createElement('section');
  game.className = 'bee-game';
  game.setAttribute('aria-label', 'Spelling Bee');
  game.innerHTML = `
    <p class="bee-intro"><span aria-hidden="true">🐝</span> Five words, at your pace. Hear the word or read its clue, then try spelling it.</p>
    <p class="bee-step" data-step></p>
    <div class="bee-clue"><strong>Clue</strong><p id="bee-clue"></p></div>
    <div class="bee-tools"><button type="button" data-hear>Hear word</button><button type="button" data-hint>Show first letter</button></div>
    <p id="bee-hint" aria-live="polite"></p>
    <form><label for="bee-spelling">Your spelling</label>
      <div class="bee-entry"><input id="bee-spelling" aria-describedby="bee-clue bee-hint" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" maxlength="28" enterkeyhint="done"><button type="submit" data-check>Check</button></div>
    </form>
    <p class="bee-feedback" role="status"></p>
    <div class="bee-tools"><button type="button" data-reveal>Show word</button><button type="button" data-next hidden>Next word</button><button type="button" data-again hidden>Play again</button></div>
  `;
  root.append(game);
  const get = selector => game.querySelector(selector);
  const form = get('form'), input = get('input'), feedback = get('.bee-feedback');
  const hear = get('[data-hear]'), hint = get('[data-hint]');
  const reveal = get('[data-reveal]'), next = get('[data-next]'), again = get('[data-again]');
  const speech = typeof window.SpeechSynthesisUtterance === 'function' && window.speechSynthesis;
  const nextRound = createBeeReplay();
  let activeVoice, round = nextRound(), index = 0, finishedWord = false;
  function stopVoice() {
    if (activeVoice) {
      activeVoice = null;
      speech.cancel();
    }
  }
  function drawWord() {
    stopVoice();
    finishedWord = false;
    get('[data-step]').textContent = 'Word ' + (index + 1) + ' of ' + round.length;
    get('#bee-clue').textContent = round[index][1];
    get('#bee-hint').textContent = '';
    feedback.textContent = '';
    input.value = '';
    form.hidden = false;
    input.disabled = false;
    get('[data-check]').disabled = false;
    hear.hidden = !speech;
    hint.hidden = false;
    hint.disabled = false;
    reveal.hidden = false;
    next.hidden = true;
    again.hidden = true;
  }
  function finishWord(correct) {
    if (finishedWord) return;
    finishedWord = true;
    input.disabled = true;
    get('[data-check]').disabled = true;
    hint.disabled = true;
    reveal.hidden = true;
    const word = round[index][0];
    feedback.textContent = correct ? 'You got it! ' + word + '.' : 'The word is ' + word + '.';
    next.textContent = index + 1 === round.length ? 'Finish round' : 'Next word';
    next.hidden = false;
    next.focus();
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (finishedWord) return;
    if (checkSpelling(input.value, round[index][0])) finishWord(true);
    else {
      feedback.textContent = input.value.trim() ? 'Not quite. Try again, or choose Show word.' : 'Type your spelling first.';
      input.focus();
      input.select();
    }
  });
  hint.addEventListener('click', () => {
    const word = round[index][0];
    get('#bee-hint').textContent = 'Starts with ' + word[0].toUpperCase() + ' · ' + word.length + ' letters';
    input.focus();
  });
  hear.addEventListener('click', () => {
    if (!speech) return;
    stopVoice();
    const voice = new window.SpeechSynthesisUtterance(round[index][0]);
    voice.lang = 'en-AU';
    voice.rate = 0.85;
    activeVoice = voice;
    voice.onend = () => { if (activeVoice === voice) activeVoice = null; };
    const fallback = () => {
      if (activeVoice !== voice) return;
      activeVoice = null;
      feedback.textContent = 'Audio isn’t available. Try the clue instead.';
    };
    voice.onerror = fallback;
    try { speech.speak(voice); } catch { fallback(); }
  });
  reveal.addEventListener('click', () => finishWord(false));
  next.addEventListener('click', () => {
    if (++index < round.length) { drawWord(); input.focus(); return; }
    stopVoice();
    get('[data-step]').textContent = 'Round complete';
    get('.bee-clue').hidden = true;
    get('#bee-hint').textContent = '';
    [form, hear, hint, next].forEach(element => { element.hidden = true; });
    feedback.textContent = 'That’s five words! Play another round whenever you like.';
    again.hidden = false;
    again.focus();
  });
  again.addEventListener('click', () => {
    round = nextRound();
    index = 0;
    get('.bee-clue').hidden = false;
    drawWord();
    input.focus();
  });
  drawWord();
  return stopVoice;
}
