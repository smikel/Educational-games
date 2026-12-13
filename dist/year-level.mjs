// Only levels with shippable games belong here.
export const availableYears = Object.freeze([3, 4, 5]);
export const minimumYear = Object.freeze({ map: 4, clause: 4, safari: 5, stitch: 5 });
export const yearStorageKey = 'little-thinkers-year-v1';

export function chooseYear(linkedYear, savedYear) {
  const value = linkedYear ?? savedYear;
  return availableYears.find(year => String(year) === String(value)) ?? availableYears[0];
}

export function availableAt(route, year) {
  return availableYears.includes(year) && year >= (minimumYear[route] ?? availableYears[0]);
}
