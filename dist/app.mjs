import { mountGeography } from './geography.mjs';
import { geographyLevels } from './geography-data.mjs';
import { mountWordBuilders } from './english-word-builders.mjs';
import { mountParagraphGarden } from './english-paragraph-garden.mjs';
import { mountMapMaker } from './map-maker.mjs';
import { mountNumberMachines } from './number-machines.mjs';
import { mount2048 } from './2048.mjs';
import { mountSpellingBee } from './spelling-bee.mjs';
import { mountSudoku } from './sudoku.mjs';
import { mountMix } from './mixed-practice.mjs';
import { mountMath } from './math.mjs';
import { mountSpelling } from './spelling.mjs';
import { mountMatch } from './match.mjs';
import { mountPattern, patternDescriptions } from './pattern.mjs';
import { mountColumns } from './columns.mjs';
import { mountChance } from './chance.mjs';
import { mountPlanLab } from './plan-lab.mjs';
import { mountDialogueStudio } from './english-dialogue-studio.mjs';
import { mountAngleLab } from './angle-lab.mjs';
import { mountStorySounds } from './english-story-sounds.mjs';
import { mountPlaceLab } from './place-lab.mjs';
import { mountInfoQuest } from './english-info-quest.mjs';
import { mountSolidLab } from './solid-lab.mjs';
import { mountSpellingStudio } from './english-spelling-studio.mjs';
import { mountAreaLab } from './area-lab.mjs';
import { mountTextTrails } from './english-text-trails.mjs';
import { mountDataLab } from './data-lab.mjs';
import { mountWordGarden } from './english-word-garden.mjs';
import { mountMeasures } from './measures.mjs';
import { mountBerries } from './berries.mjs';
import { mountStudio } from './english-studio.mjs';
import { mountSentences } from './english-sentences.mjs';
import { mountPost } from './english-post.mjs';
import { gameTitles as titles } from './game-titles.mjs';
import { mountSkills } from './skills-map.mjs';
import { mathsCoverage } from './maths-coverage.mjs';
import { englishCoverage } from './english-coverage.mjs';
import { mountFractions, mountClock, mountMap, mountSafari, mountMarket } from './year3-maths.mjs';
import { mountWorkshop, mountSleuth, mountClause, mountStitch, mountPress } from './english.mjs';
import { availableYears, availableAt, gameYear, chooseYear, yearStorageKey } from './year-level.mjs';
import { mountGarden, readGarden, readGardenGames, earnedGarden, newGarden, gardenStarHint, gardenRewards, gardenKey, gardenGamesKey, surpriseRoute } from './garden.mjs';
import { loadBuddy, answerBuddy, finishBuddy, dressBuddy, buddyExpression, outfitNames } from './buddy.mjs';

const home = document.getElementById('home');
const play = document.getElementById('play');
const game = document.getElementById('game');
const gameTitle = document.getElementById('game-title');
const levelNote = document.getElementById('game-level-note');
const difficultyPicker = document.getElementById('difficulty-picker');
const difficultySelect = document.getElementById('game-difficulty');
const difficultyStart = document.getElementById('start-difficulty');
const difficultyNote = document.getElementById('difficulty-note');
// Offer a second level only when that game has distinct, tested content
// for the actual year played, including games opened as earlier-year review.
const challengeDescription = (route, lessonYear) => {
  if (route === 'pattern' && availableYears.includes(lessonYear)) return 'Fill gaps at the start or in the middle.';
  if (route === 'sleuth' && lessonYear === 4) return 'Put two clues together to prove your answer.';
  if (route === 'clock' && lessonYear === 4) return 'Compare two trips across noon. Clock hands stays the same.';
  return '';
};
let activeDifficulty = 'default';
const rounds = document.getElementById('rounds');
const storageKey = 'little-thinkers-progress-v1';
const games = { mix: mountMix, maths: mountMath, spelling: mountSpelling, match: mountMatch, pattern: mountPattern, columns: mountColumns, fractions: mountFractions, clock: mountClock, workshop: mountWorkshop, sleuth: mountSleuth, map: mountMap, clause: mountClause, safari: mountSafari, stitch: mountStitch, market: mountMarket, press: mountPress, chance: mountChance, studio: mountStudio, berries: mountBerries, measures: mountMeasures, 'data-lab': mountDataLab, 'area-lab': mountAreaLab, 'solid-lab': mountSolidLab, 'place-lab': mountPlaceLab, 'angle-lab': mountAngleLab, 'number-machines': mountNumberMachines, 'map-maker': mountMapMaker, 'plan-lab': mountPlanLab, 'info-quest': mountInfoQuest, 'story-sounds': mountStorySounds, 'word-builders': mountWordBuilders, 'paragraph-garden': mountParagraphGarden, 'dialogue-studio': mountDialogueStudio, 'text-trails': mountTextTrails, 'spelling-studio': mountSpellingStudio, post: mountPost, sentences: mountSentences, 'word-garden': mountWordGarden, 'spelling-bee': mountSpellingBee, sudoku: mountSudoku, '2048': mount2048, garden: mountGarden, skills: mountSkills, geography: mountGeography };
// These are saved, replayable board games, not year-level practice or garden credit.
const funPuzzles = new Set(['sudoku','2048','spelling-bee']);
const yearSelect = document.getElementById('year-level');
const yearBadge = document.getElementById('year-badge');
let savedYear;
try { savedYear = localStorage.getItem(yearStorageKey); } catch {}
let year = chooseYear(new URLSearchParams(location.search).get('year'), savedYear);
for (const item of availableYears) {
  const option = document.createElement('option');
  option.value = String(item);
  option.textContent = 'Year ' + item;
  yearSelect.append(option);
}
const catalogueSections = [...home.querySelectorAll('[data-subject]')];
const filterButtons = [...home.querySelectorAll('[data-filter]')];
const catalogueQuery = document.getElementById('catalogue-query');
const catalogueClear = document.getElementById('catalogue-clear');
const catalogueStatus = document.getElementById('catalogue-status');
const subjectKey = 'little-thinkers-catalogue-subject-v1';
const searchText = text => text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
let subject = 'all';
try {
  const saved = localStorage.getItem(subjectKey);
  if (filterButtons.some(button => button.dataset.filter === saved)) subject = saved;
} catch {}
function paintCatalogue() {
  const terms = searchText(catalogueQuery.value).split(' ').filter(Boolean);
  let matches = 0;
  let funMatches = 0;
  for (const section of catalogueSections) {
    let sectionMatches = 0;
    for (const link of section.querySelectorAll('a')) {
      const level = gameYear(link.hash.slice(1), year);
      const title = link.querySelector('strong');
      const label = searchText(title.textContent + ' ' + link.querySelector('small').textContent + ' ' + (link.dataset.search || ''));
      const visible = level !== null && (subject === 'all' || subject === section.dataset.subject) &&
        terms.every(term => label.includes(term));
      link.hidden = !visible;
      if (visible) sectionMatches += 1;
      let badge = link.querySelector('.catalogue-revision');
      if (level !== null && level < year) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'catalogue-revision';
          title.after(badge);
        }
        badge.textContent = 'Year ' + level + ' review';
      } else badge?.remove();
    }
    section.hidden = sectionMatches === 0;
    if (section.dataset.subject === 'puzzles') funMatches += sectionMatches;
    else matches += sectionMatches;
  }
  for (const button of filterButtons) button.setAttribute('aria-pressed', String(button.dataset.filter === subject));
  catalogueClear.hidden = catalogueQuery.value === '';
  const results = [];
  if (matches) results.push(matches + (matches === 1 ? ' learning game' : ' learning games') + ' for Year ' + year);
  if (funMatches) results.push(funMatches + (funMatches === 1 ? ' just-for-fun puzzle' : ' just-for-fun puzzles'));
  catalogueStatus.textContent = results.length === 0
    ? 'No matches. Try another word or choose All.'
    : subject !== 'all' || terms.length ? results.join(' · ') : '';
}
for (const button of filterButtons) button.addEventListener('click', () => {
  subject = button.dataset.filter;
  try { localStorage.setItem(subjectKey, subject); } catch {}
  paintCatalogue();
});
catalogueQuery.addEventListener('input', paintCatalogue);
catalogueClear.addEventListener('click', () => {
  catalogueQuery.value = '';
  catalogueQuery.focus();
  paintCatalogue();
});
function paintYear() {
  yearSelect.value = String(year);
  home.querySelector('a[href="#pattern"] small').textContent = patternDescriptions[year];
  const geographyTile = home.querySelector('a[href="#geography"]');
  geographyTile.querySelector('strong').textContent = geographyLevels[year].title;
  geographyTile.querySelector('small').textContent = geographyLevels[year].description;
  yearBadge.textContent = 'YEAR ' + year;
  paintCatalogue();
}
function setYear() {
  year = chooseYear(yearSelect.value);
  try { localStorage.setItem(yearStorageKey, String(year)); } catch {}
  const url = new URL(location.href);
  url.searchParams.set('year', String(year));
  history.replaceState(history.state, '', url);
  paintYear();
}
yearSelect.addEventListener('change', setYear);
window.addEventListener('popstate', () => {
  const nextYear = chooseYear(new URLSearchParams(location.search).get('year'), year);
  if (nextYear === year) return;
  year = nextYear;
  paintYear();
  previousRoute = '';
  showRoute(false);
});
paintYear();
let unmount = null;
let previousRoute = '';
// The launcher stays mounted while a game runs. Remember the clicked card
// for this visit only, including when a round is replayed before returning.
let returnToCard = null;
home.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
      event.metaKey || event.shiftKey || event.altKey) return;
  const card = event.target.closest('.game-catalogue a[href^="#"]');
  if (card && !card.closest('[hidden]')) returnToCard = card;
});
let count = 0;
const buddyKey = 'little-thinkers-bunny-v1';
const buddy = document.getElementById('buddy');
const buddyMood = document.getElementById('buddy-mood');
const buddyCarrots = document.getElementById('buddy-carrots');
const buddyStars = document.getElementById('buddy-stars');
const buddyPop = document.getElementById('buddy-pop');
const buddyPrize = document.getElementById('buddy-prize');
const buddyPrizeDetail = document.getElementById('buddy-prize-detail');
const closet = document.getElementById('buddy-closet');
const outfitSelect = document.getElementById('bunny-outfit');
const gardenHomeStatus = document.getElementById('garden-home-status');
const gardenResultLink = document.getElementById('buddy-garden-link');
let gardenHidden = [];
let gardenGames = [];
let lastPlayed = '';
let bunny = loadBuddy(null);
try {
  bunny = loadBuddy(localStorage.getItem(buddyKey));
  gardenHidden = readGarden(localStorage.getItem(gardenKey));
  gardenGames = readGardenGames(localStorage.getItem(gardenGamesKey), Object.keys(games));
} catch {}
const gardenTotals = () => ({ stars:bunny.stars, carrots:bunny.carrots, games:gardenGames.length });
let gardenAtRoundStart = gardenTotals();
function paintGardenHome() {
  const unlocked = earnedGarden(gardenTotals()).length;
  gardenHomeStatus.textContent = unlocked ? unlocked + ' of ' + gardenRewards.length + ' decorations earned' : 'Finish a learning round to plant your first flowers.';
}
function saveGarden(hidden) {
  gardenHidden = readGarden(hidden);
  try { localStorage.setItem(gardenKey, JSON.stringify(gardenHidden)); } catch {}
}
document.getElementById('surprise-game').addEventListener('click', () => {
  const next = surpriseRoute(Object.keys(games).filter(route => route !== 'mix' && route !== 'geography' && !funPuzzles.has(route) && availableAt(route, year)), lastPlayed);
  if (next) location.hash = next;
});
function paintBunny() {
  const expression = buddyExpression(bunny.mood);
  buddy.dataset.mood = expression;
  buddy.dataset.outfit = bunny.outfit;
  buddy.querySelector('svg').setAttribute('aria-label', expression + ' bunny');
  buddyMood.textContent = expression === 'disappointed' || expression === 'sad' ? 'Hoping for the next one' : expression === 'thrilled' ? 'Over the moon!' : expression === 'happy' ? 'Feeling happy' : expression === 'pleased' ? 'Perking up' : 'Ready to play';
  buddyCarrots.textContent = bunny.carrots;
  buddyCarrots.setAttribute('aria-label', bunny.carrots + ' carrots');
  buddyStars.textContent = bunny.stars;
  buddyStars.setAttribute('aria-label', bunny.stars + ' golden stars');
  closet.hidden = bunny.closet.length === 0;
  if (outfitSelect.options.length !== bunny.closet.length + 1) {
    outfitSelect.replaceChildren();
    for (const id of ['',...bunny.closet]) {
      const option = document.createElement('option');
      option.value = id;
      option.textContent = outfitNames[id] || 'No accessory';
      outfitSelect.append(option);
    }
  }
  outfitSelect.value = bunny.outfit;
}
function saveBunny() {
  try { localStorage.setItem(buddyKey, JSON.stringify(bunny)); } catch {}
}
outfitSelect.addEventListener('change', () => {
  bunny = dressBuddy(bunny, outfitSelect.value);
  paintBunny();
  saveBunny();
});
function setUpRound() {
  game.querySelector('.round-catalogue-link')?.remove();
  bunny = {...bunny, mood:0};
  buddyPrize.hidden = true;
  gardenAtRoundStart = gardenTotals();
  paintBunny();
}
function attempt(correct) {
  bunny = answerBuddy(bunny, correct);
  paintBunny();
  if (correct) {
    buddyPop.classList.remove('popping');
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void buddyPop.offsetWidth;
      buddyPop.classList.add('popping');
    }
    saveBunny();
  }
}

try {
  const n = Number(localStorage.getItem(storageKey));
  if (Number.isSafeInteger(n) && n >= 0 && n < 100000) count = n;
} catch {}
function showProgress() {
  rounds.hidden = count === 0;
  rounds.textContent = count === 1 ? '★  1 puzzle round played' : '★  ' + count + ' puzzle rounds played';
}
function completed(result) {
  if (!game.querySelector('.round-catalogue-link')) {
    const catalogue = document.createElement('a');
    catalogue.className = 'outline-btn round-catalogue-link';
    catalogue.href = '#home';
    catalogue.textContent = 'Choose another game';
    game.append(catalogue);
  }
  const reward = finishBuddy(bunny, previousRoute, result);
  bunny = reward.state;
  if (Object.hasOwn(games, previousRoute) && !['garden','skills','mix'].includes(previousRoute) && !gardenGames.includes(previousRoute)) {
    gardenGames.push(previousRoute);
    try { localStorage.setItem(gardenGamesKey, JSON.stringify(gardenGames)); } catch {}
  }
  const discoveries = newGarden(gardenAtRoundStart, gardenTotals());
  gardenResultLink.textContent = discoveries.length ?
    'See what grew: ' + discoveries.map(item => item.label).join(' and ') : 'Visit Bunny’s Garden';
  gardenResultLink.classList.toggle('garden-discovery', discoveries.length > 0);
  paintBunny();
  saveBunny();
  const prizeText = reward.unlocked ? 'Perfect round! Unlocked: ' + outfitNames[reward.unlocked] + '.' : 'One more star for Bunny.';
  const nextDecoration = gardenStarHint(gardenTotals());
  buddyPrizeDetail.textContent = nextDecoration ? prizeText + ' ' + nextDecoration : prizeText;
  buddyPrize.hidden = false;
  count += 1;
  showProgress();
  try { localStorage.setItem(storageKey, String(count)); } catch {}
}
function mountLearningGame(route, lessonYear) {
  lastPlayed = route;
  unmount = games[route](game, {
    onComplete: completed, onAttempt: attempt, onRoundStart: setUpRound, year: lessonYear,
    difficulty: activeDifficulty
  });
}
function paintDifficulty(route, lessonYear) {
  const description = challengeDescription(route, lessonYear);
  difficultyPicker.hidden = !description;
  if (!description) return;
  const pending = difficultySelect.value !== activeDifficulty;
  difficultyStart.hidden = !pending;
  const playing = 'Year ' + lessonYear + ' · ' + (activeDifficulty === 'challenge' ? 'Challenge' : 'Standard');
  difficultyNote.textContent = pending
    ? playing + ' now. Start a fresh round to switch.' + (difficultySelect.value === 'challenge' ? ' ' + description : '')
    : playing + '. ' + (activeDifficulty === 'challenge' ? description : 'Want a harder round? Try Challenge.');
}
difficultySelect.addEventListener('change', () => paintDifficulty(previousRoute, gameYear(previousRoute, year)));
difficultyPicker.addEventListener('submit', event => {
  event.preventDefault();
  const route = previousRoute;
  const lessonYear = gameYear(route, year);
  const next = difficultySelect.value;
  if (!challengeDescription(route, lessonYear) || !['default', 'challenge'].includes(next) || next === activeDifficulty) return;
  unmount?.();
  game.replaceChildren();
  activeDifficulty = next;
  mountLearningGame(route, lessonYear);
  paintDifficulty(route, lessonYear);
  difficultySelect.focus();
});
function showRoute(moveFocus) {
  let route = location.hash.slice(1);
  if (!Object.hasOwn(games, route) || !availableAt(route, year)) route = 'home';
  if (route === previousRoute) return;
  if (typeof unmount === 'function') unmount();
  unmount = null;
  game.replaceChildren();
  const isHome = route === 'home';
  const isFun = funPuzzles.has(route);
  home.hidden = !isHome;
  if (isHome) paintGardenHome();
  play.hidden = isHome;
  buddy.hidden = isFun || route === 'skills';
  yearBadge.textContent = isFun ? 'JUST FOR FUN' : 'YEAR ' + year;
  document.documentElement.dataset.game = route;
  const lessonYear = gameYear(route, year);
  activeDifficulty = difficultySelect.value = 'default';
  paintDifficulty(route, lessonYear);
  levelNote.hidden = isHome || isFun || lessonYear === year;
  const routeTitle = route === 'geography' ? geographyLevels[year].title : titles[route];
  if (!isHome) {
    gameTitle.textContent = routeTitle;
    levelNote.textContent = 'Year ' + lessonYear + ' practice';
  }
  if (route === 'garden') {
    paintBunny();
    buddyPrize.hidden = true;
    unmount = mountGarden(game, { gardenTotals: gardenTotals(), gardenHidden, onGardenChange: saveGarden });
  } else if (route === 'skills') {
    buddyPrize.hidden = true;
    closet.hidden = true;
    unmount = mountSkills(game, {year, catalogue:{Maths:mathsCoverage,English:englishCoverage},gameTitles:titles,gameYear});
  } else if (isFun) {
    unmount = games[route](game);
  } else if (!isHome) {
    mountLearningGame(route, lessonYear);
  }
  previousRoute = route;
  showProgress();
  document.title = (isHome ? '' : routeTitle + ' · ') + 'Little Thinkers';
  if (moveFocus) {
    const card = isHome ? returnToCard : null;
    if (isHome) returnToCard = null;
    if (card?.isConnected && !card.closest('[hidden]')) {
      card.focus({ preventScroll: true });
      card.scrollIntoView({ block: 'center', inline: 'nearest' });
    } else {
      window.scrollTo(0, 0);
      const title = isHome ? document.getElementById('welcome-heading') : gameTitle;
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  }
}
window.addEventListener('hashchange', () => showRoute(true));
showRoute(false);
