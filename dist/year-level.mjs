export const availableYears = Object.freeze([3,4,5,6]);
export const yearStorageKey = 'little-thinkers-year-v1';

// Select the newest real level up to the catalogue year. Never silently fall
// back to a younger default just because a given game has no new level.
const levels = Object.freeze({
  geography:[3,4,5,6],
  maths:[3,4], match:[3], pattern:[3,4,5,6], columns:[3],
  fractions:[3,4,5,6], clock:[3,4,5,6], map:[4,6], market:[6], safari:[5],
  workshop:[3,4,5,6], sleuth:[3,4,5,6], clause:[4,5], stitch:[5,6], press:[6], chance:[3,4,5,6], studio:[3,4,5,6], berries:[3,4,5,6], measures:[3,4,5,6], 'data-lab':[3,4,5,6], 'area-lab':[3,4,5,6], 'solid-lab':[3,4,5,6], 'place-lab':[3,4,5,6], 'angle-lab':[3,4,5,6], 'number-machines':[3,4,5,6], 'map-maker':[3,4,5,6], 'plan-lab':[3,4,5,6], 'info-quest':[3,4,5,6], 'story-sounds':[3,4,5,6], 'word-builders':[3], 'paragraph-garden':[3], 'dialogue-studio':[3,4,5,6], 'text-trails':[3,4,5,6], 'spelling-studio':[3,4,5,6], post:[3,4,5,6], sentences:[3,4,5,6], 'word-garden':[3,4,5,6],
});
const allYears = new Set(['spelling','spelling-bee','sudoku','2048','mix','garden','skills']);

export function chooseYear(linkedYear, savedYear) {
  const value = linkedYear ?? savedYear;
  return availableYears.find(year => String(year) === String(value)) ?? availableYears[0];
}

export function gameYear(route, year) {
  if (!availableYears.includes(year)) return null;
  if (allYears.has(route)) return year;
  if (!Object.hasOwn(levels, route)) return null;
  return levels[route].filter(level => level <= year).at(-1) ?? null;
}

export function availableAt(route, year) {
  return gameYear(route,year) !== null;
}
