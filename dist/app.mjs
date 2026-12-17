import { hasChallenge, automaticChallengeRoutes } from './within-year-challenges.mjs';
import { mountWithinYear } from './within-year-view.mjs';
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
import { readReplayProgress, replayRound, replayProgressKey, repeatStarLimit, replayIdentity, masteryTarget } from './replay-progression.mjs';
import { loadBuddy, answerBuddy, finishBuddy, dressBuddy, buddyExpression, outfitNames } from './buddy.mjs';

const home = document.getElementById('home');
const play = document.getElementById('play');
const game = document.getElementById('game');
const gameTitle = document.getElementById('game-title');
const levelNote = document.getElementById('game-level-note');
const replayNote = document.getElementById('replay-note');
const rounds = document.getElementById('rounds');
const storageKey = 'little-thinkers-progress-v1';
const games = { mix: mountMix, maths: mountMath, spelling: mountSpelling, match: mountMatch, pattern: mountPattern, columns: mountColumns, fractions: mountFractions, clock: mountClock, workshop: mountWorkshop, sleuth: mountSleuth, map: mountMap, clause: mountClause, safari: mountSafari, stitch: mountStitch, market: mountMarket, press: mountPress, chance: mountChance, studio: mountStudio, berries: mountBerries, measures: mountMeasures, 'data-lab': mountDataLab, 'area-lab': mountAreaLab, 'solid-lab': mountSolidLab, 'place-lab': mountPlaceLab, 'angle-lab': mountAngleLab, 'number-machines': mountNumberMachines, 'map-maker': mountMapMaker, 'plan-lab': mountPlanLab, 'info-quest': mountInfoQuest, 'story-sounds': mountStorySounds, 'word-builders': mountWordBuilders, 'paragraph-garden': mountParagraphGarden, 'dialogue-studio': mountDialogueStudio, 'text-trails': mountTextTrails, 'spelling-studio': mountSpellingStudio, post: mountPost, sentences: mountSentences, 'word-garden': mountWordGarden, 'spelling-bee': mountSpellingBee, sudoku: mountSudoku, '2048': mount2048, garden: mountGarden, skills: mountSkills, geography: mountGeography };
// These are saved, replayable board games, not year-level practice or garden credit.
const funPuzzles = new Set(['sudoku','2048','spelling-bee']);
const learningGames = Object.keys(games).filter(route => !funPuzzles.has(route) && !['garden','skills','mix'].includes(route));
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
  challenge = null;
  paintYear();
  previousRoute = '';
  showRoute(false);
});
paintYear();
let unmount = null;
let previousRoute = '';
let challenge = null;
let activeMount = 0;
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
const buddyPrizeHeading = document.getElementById('buddy-prize-heading');
const buddyPrizeIcon = document.getElementById('buddy-prize-icon');
const buddyPrizeDetail = document.getElementById('buddy-prize-detail');
const closet = document.getElementById('buddy-closet');
const outfitSelect = document.getElementById('bunny-outfit');
const gardenHomeStatus = document.getElementById('garden-home-status');
const gardenResultLink = document.getElementById('buddy-garden-link');
let gardenHidden = [];
let gardenGames = [];
let lastPlayed = '';
let bunny = loadBuddy(null);
let replayProgress = readReplayProgress(null, learningGames);
try {
  bunny = loadBuddy(localStorage.getItem(buddyKey));
  gardenHidden = readGarden(localStorage.getItem(gardenKey));
  gardenGames = readGardenGames(localStorage.getItem(gardenGamesKey), Object.keys(games));
  replayProgress = readReplayProgress(localStorage.getItem(replayProgressKey), learningGames);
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
function routeName(route, level) {
  return route === 'geography' ? geographyLevels[level].title : titles[route];
}
function chooseAnother(route) {
  // Use the normal catalogue year, even when trying a one-off harder round.
  const options = learningGames.filter(name => name !== route && gameYear(name, year) === year);
  return options.find(name => !gardenGames.includes(name)) ?? options[0];
}
function changeChallenge(route, enabled) {
  challenge = enabled ? {route} : null;
  showRoute(true, true);
}
function paintReplayNote(route, lessonYear, duringRound) {
  replayNote.replaceChildren();
  if (challenge?.route === route) {
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'outline-btn';
    back.textContent = 'Back to usual practice';
    back.addEventListener('click', () => changeChallenge(route, null));
    replayNote.append(back);
  }
  else if (duringRound && hasChallenge(route,lessonYear) && (!automaticChallengeRoutes.has(route) || replayProgress.mastery[route+':'+lessonYear] >= masteryTarget)) {
    const tryIt = document.createElement('button');
    tryIt.type = 'button';
    tryIt.className = 'outline-btn';
    tryIt.textContent = 'Try a harder challenge';
    tryIt.addEventListener('click', () => changeChallenge(route, true));
    replayNote.append(tryIt);
  }
  if (duringRound && learningGames.includes(route) && replayProgress.last === replayIdentity(route, lessonYear) && replayProgress.repeat >= repeatStarLimit) {
    const note = document.createElement('p');
    note.textContent = 'Keep practising for carrots, or finish a different game for your next star.';
    replayNote.append(note);
  }
  replayNote.hidden = replayNote.childElementCount === 0;
}
function setUpRound(route, lessonYear) {
  game.querySelector('.round-next-steps')?.remove();
  paintReplayNote(route, lessonYear, true);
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
function completed(route, lessonYear, result) {
  paintReplayNote(route, lessonYear, false);
  const variety = replayRound({
    progress:replayProgress, route, year:lessonYear,
    usesVariety:learningGames.includes(route), result,
  });
  if (variety.progress !== replayProgress) {
    replayProgress = variety.progress;
    try { localStorage.setItem(replayProgressKey, JSON.stringify(replayProgress)); } catch {}
  }
  game.querySelector('.round-next-steps')?.remove();
  {
    const nextSteps = document.createElement('div');
    nextSteps.className = 'round-next-steps';
    if (variety.encourageVariety) {
      const next = chooseAnother(route);
      if (next) {
        const suggestion = document.createElement('a');
        suggestion.className = 'outline-btn replay-next';
        suggestion.href = '#' + next;
        suggestion.textContent = 'Try a different game: ' + routeName(next, year);
        suggestion.addEventListener('click', event => {
          if (event.button === 0 && !event.ctrlKey && !event.altKey && !event.metaKey && !event.shiftKey)
            returnToCard = home.querySelector('a[href="#' + next + '"]');
        });
        nextSteps.append(suggestion);
      }
    }
    if (!challenge && hasChallenge(route,lessonYear) && (variety.nextChallenge || !automaticChallengeRoutes.has(route))) {
      const harder = document.createElement('button');
      harder.type = 'button';
      harder.className = 'outline-btn';
      harder.textContent = 'Try a harder challenge';
      harder.addEventListener('click', () => changeChallenge(route, true));
      nextSteps.append(harder);
    }
    const catalogue = document.createElement('a');
    catalogue.className = 'outline-btn round-catalogue-link';
    catalogue.href = '#home';
    catalogue.textContent = 'Choose another game';
    nextSteps.append(catalogue);
    const replay = [...game.querySelectorAll('button')].find(button => button.textContent === 'Play again');
    if (replay) (replay.closest('.game-actions') ?? replay).after(nextSteps);
    else game.append(nextSteps);
  }
  const reward = finishBuddy(bunny, route, result, {awardStar:variety.getsStar});
  bunny = reward.state;
  if (learningGames.includes(route) && !gardenGames.includes(route)) {
    gardenGames.push(route);
    try { localStorage.setItem(gardenGamesKey, JSON.stringify(gardenGames)); } catch {}
  }
  const discoveries = newGarden(gardenAtRoundStart, gardenTotals());
  gardenResultLink.textContent = discoveries.length ?
    'See what grew: ' + discoveries.map(item => item.label).join(' and ') : 'Visit Bunny’s Garden';
  gardenResultLink.classList.toggle('garden-discovery', discoveries.length > 0);
  paintBunny();
  saveBunny();
  buddyPrizeHeading.textContent = variety.getsStar ? 'Golden star earned!' : 'Practice round complete!';
  buddyPrizeIcon.textContent = variety.getsStar ? '✦ ⭐ ✦' : '🥕';
  const details = [];
  if (reward.unlocked) details.push('Perfect round! Unlocked: ' + outfitNames[reward.unlocked] + '.');
  else if (variety.getsStar) details.push('One more star for Bunny.');
  if (variety.encourageVariety) details.push('Finish a different game for your next star. You can still earn carrots here.');
  if (variety.justMastered && variety.nextChallenge && !challenge) details.push('Three rounds right first time! Try a harder challenge at this level.');
  const nextDecoration = gardenStarHint(gardenTotals());
  if (nextDecoration && !variety.encourageVariety) details.push(nextDecoration);
  buddyPrizeDetail.textContent = details.join(' ');
  buddyPrize.hidden = false;
  count += 1;
  showProgress();
  try { localStorage.setItem(storageKey, String(count)); } catch {}
}
function showRoute(moveFocus, force = false) {
  let route = location.hash.slice(1);
  if (!Object.hasOwn(games, route) || !availableAt(route, year)) route = 'home';
  if (route === previousRoute && !force) return;
  if (challenge && challenge.route !== route) challenge = null;
  const mount = ++activeMount;
  if (typeof unmount === 'function') unmount();
  unmount = null;
  game.replaceChildren();
  const isHome = route === 'home';
  const isFun = funPuzzles.has(route);
  home.hidden = !isHome;
  if (isHome) paintGardenHome();
  play.hidden = isHome;
  buddy.hidden = isFun || route === 'skills';
  const lessonYear = gameYear(route, year);
  yearBadge.textContent = isFun ? 'JUST FOR FUN' : 'YEAR ' + year;
  document.documentElement.dataset.game = route;
  document.documentElement.dataset.challengeMode = challenge ? 'within-year' : '';
  levelNote.hidden = isHome || isFun || (!challenge && lessonYear === year);
  const routeTitle = routeName(route, lessonYear);
  paintReplayNote(route, lessonYear, true);
  if (!isHome) {
    gameTitle.textContent = routeTitle;
    levelNote.textContent = challenge ? 'Year ' + lessonYear + (lessonYear !== year ? ' review' : '') + ' · Harder companion challenge' : 'Year ' + lessonYear + ' practice';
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
    lastPlayed = route;
    const completions = new WeakSet();
    const onRoundStart = () => {
      if (mount === activeMount) setUpRound(route, lessonYear);
    };
    unmount = (challenge ? mountWithinYear : games[route])(game, {
      route,
      onRoundStart,
      onAttempt: correct => { if (mount === activeMount) attempt(correct); },
      onComplete: result => {
        if (mount !== activeMount) return;
        if (result && typeof result === 'object') {
          if (completions.has(result)) return;
          completions.add(result);
        }
        if (!challenge) completed(route, lessonYear, result);
      },
      year:lessonYear,
    });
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
