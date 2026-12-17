import { availableYears, gameYear } from './year-level.mjs';

export const replayProgressKey = 'little-thinkers-replay-progress-v1';
export const repeatStarLimit = 2;
export const masteryTarget = 3;
// Geography's four separately titled games share a router entry, not rules.
export const replayIdentity = (route, year) => route === 'geography' ? route + ':' + year : route;
const bounded = (value, max) => Number.isInteger(value) && value > 0 ? Math.min(value, max) : 0;

// No names, answers, session times, or full play history are stored.
export function readReplayProgress(value, learningGames) {
  let saved;
  try { saved = typeof value === 'string' ? JSON.parse(value) : value; } catch {}
  const ids = learningGames.flatMap(game => game === 'geography' ? availableYears.map(level => replayIdentity(game, level)) : [game]);
  const last = ids.includes(saved?.last) ? saved.last : '';
  const mastery = {};
  for (const game of learningGames) {
    for (const level of availableYears) {
      const key = game + ':' + level;
      const count = bounded(saved?.mastery?.[key], masteryTarget);
      if (count && gameYear(game, level) === level) mastery[key] = count;
    }
  }
  return {last, repeat: last ? bounded(saved?.repeat, repeatStarLimit + 1) : 0, mastery};
}

export function nextPracticeYear(route, year) {
  return availableYears.find(level => level > year && gameYear(route, level) === level) ?? null;
}

export function replayRound({progress, route, year, usesVariety, result}) {
  if (!usesVariety) return {progress, getsStar:true, encourageVariety:false, nextLevel:null};
  const id = replayIdentity(route, year);
  const repeat = progress.last === id ? Math.min(progress.repeat + 1, repeatStarLimit + 1) : 1;
  const key = route + ':' + year;
  const previous = progress.mastery[key] ?? 0;
  const mastery = {...progress.mastery};
  // Round engines opt in after confirming firstTry excludes retries, hints
  // and reveals. Other games retain their existing reward logic.
  if (result?.masteryEligible === true &&
      Number.isSafeInteger(result.total) && result.total > 0 &&
      Number.isSafeInteger(result.firstTry) && result.firstTry >= 0 && result.firstTry <= result.total &&
      previous < masteryTarget) {
    if (result.firstTry === result.total) mastery[key] = previous + 1;
    else delete mastery[key];
  }
  return {
    progress: {last:id, repeat, mastery},
    getsStar: repeat <= repeatStarLimit,
    encourageVariety: repeat >= repeatStarLimit,
    nextLevel: mastery[key] >= masteryTarget ? nextPracticeYear(route, year) : null,
    justMastered: previous < masteryTarget && mastery[key] === masteryTarget,
  };
}
