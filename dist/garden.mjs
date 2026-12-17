import { gardenScene, gardenIcon } from "./garden-art.mjs";

// The garden extends existing rewards; it never spends or modifies them.
export const gardenRewards = Object.freeze([
  { id:'flowers', label:'Flower pot', emoji:'🌷', unit:'stars', goal:1 },
  { id:'veggies', label:'Carrot patch', emoji:'🥕', unit:'carrots', goal:8 },
  { id:'pond', label:'Duck pond', emoji:'🦆', unit:'stars', goal:3 },
  { id:'wings', label:'Butterflies', emoji:'🦋', unit:'games', goal:3 },
  { id:'lantern', label:'Star lantern', emoji:'🏮', unit:'stars', goal:6 },
  { id:'tree', label:'Blossom tree', emoji:'🌸', unit:'stars', goal:10 },
  { id:'mushrooms', label:'Mushroom trio', unit:'stars', goal:2 },
  { id:'ladybug', label:'Ladybird', unit:'stars', goal:5 },
  { id:'windmill', label:'Pinwheel', unit:'stars', goal:8 },
  { id:'birdhouse', label:'Birdhouse', unit:'stars', goal:15 },
  { id:'picnic', label:'Doughnut picnic', unit:'stars', goal:25 },
  { id:'observatory', label:'Tiny observatory', unit:'stars', goal:50 },
  { id:'rainbow', label:'Rainbow arch', unit:'stars', goal:75 },
  { id:'dragon', label:'Starlight dragon', unit:'stars', goal:100 },
].map(Object.freeze));
export const gardenKey = 'little-thinkers-garden-v1';
export const gardenGamesKey = 'little-thinkers-garden-games-v1';

export function readGardenGames(raw, routes) {
  try {
    const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(value) ? [...new Set(routes.filter(route =>
      route !== 'garden' && route !== 'skills' && value.includes(route)))] : [];
  } catch { return []; }
}

export function earnedGarden(totals) {
  return gardenRewards.filter(item => Number.isSafeInteger(totals?.[item.unit]) && totals[item.unit] >= item.goal);
}
export function nextGardenStar(totals) {
  return gardenRewards.filter(item => item.unit === 'stars' && item.goal > totals.stars)
    .reduce((next, item) => !next || item.goal < next.goal ? item : next, null);
}
export function gardenStarHint(totals) {
  const next = nextGardenStar(totals);
  if (!next) return '';
  const remaining = next.goal - totals.stars;
  return remaining + ' more ' + (remaining === 1 ? 'star' : 'stars') + ' for ' + next.label + '.';
}
export function newGarden(before, after) {
  const old = new Set(earnedGarden(before).map(item => item.id));
  return earnedGarden(after).filter(item => !old.has(item.id));
}
export function readGarden(raw) {
  try {
    const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!Array.isArray(value)) return [];
    return gardenRewards.filter(item => value.includes(item.id)).map(item => item.id);
  } catch { return []; }
}
export function surpriseRoute(routes, last, random = Math.random) {
  const eligible = routes.filter(r => r !== 'garden' && r !== 'skills');
  const alternatives = eligible.filter(r => r !== last);
  const choices = alternatives.length ? alternatives : eligible;
  return choices[Math.floor(random() * choices.length)] ?? choices[0] ?? null;
}

function goalText(item, totals) {
  const have = Math.min(item.goal, totals?.[item.unit] ?? 0);
  const unit = item.unit === 'games' ? 'different games' : item.goal === 1 ? 'star' : item.unit;
  return have + '/' + item.goal + ' ' + unit;
}
export function mountGarden(host, { gardenTotals, gardenHidden, onGardenChange }) {
  const earned = earnedGarden(gardenTotals);
  let hidden = readGarden(gardenHidden);
  const stamps = gardenRewards.map(item =>
    '<span data-earned="' + earned.includes(item) + '"></span>').join('');
  host.innerHTML = '<section class="garden">' +
    '<p class="garden-intro">Play learning games to earn decorations. Choose one you’ve earned to put it in the garden or back on the shelf.</p>' +
    '<div class="garden-art">' + gardenScene + '</div>' +
    '<div class="garden-collection"><div class="garden-collection-header">' +
    '<h2>Decorations</h2><div class="garden-stamps" aria-hidden="true">' + stamps + '</div></div>' +
    '<p class="garden-progress" role="status"></p><p class="garden-next"></p>' +
    '<div class="garden-list" aria-label="Garden collection"></div></div></section>';
  const list = host.querySelector('.garden-list');
  const buttons = new Map();
  for (const item of gardenRewards) {
    const ready = earned.includes(item);
    const el = document.createElement(ready ? 'button' : 'div');
    if (ready) { el.type = 'button'; buttons.set(item.id, el); }
    el.className = 'garden-item' + (ready ? '' : ' garden-locked');
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    icon.className = 'garden-icon';
    icon.dataset.reward = item.id;
    icon.innerHTML = gardenIcon(item.id);
    const label = document.createElement('span');
    label.className = 'garden-label';
    const name = document.createElement('strong');
    name.textContent = item.label;
    const state = document.createElement('small');
    state.textContent = ready ? '' : goalText(item, gardenTotals);
    label.append(name, state);
    el.append(icon, label);
    list.append(el);
  }
  const paint = () => {
    for (const item of gardenRewards) {
      const placed = earned.includes(item) && !hidden.includes(item.id);
      host.querySelector('[data-plot="' + item.id + '"]').style.display = placed ? '' : 'none';
      const button = buttons.get(item.id);
      if (button) {
        button.setAttribute('aria-pressed', String(placed));
        button.querySelector('small').textContent = placed ? 'In the garden' : 'On the shelf';
      }
    }
  };
  for (const [id, button] of buttons) {
    button.onclick = () => {
      hidden = hidden.includes(id) ? hidden.filter(item => item !== id) : [...hidden, id];
      onGardenChange(hidden);
      paint();
    };
  }
  paint();
  const next = host.querySelector('.garden-next');
  next.textContent = gardenStarHint(gardenTotals);
  next.hidden = !next.textContent;
  host.querySelector('.garden-progress').textContent = earned.length + ' of ' + gardenRewards.length + ' decorations earned';
  return () => { for (const button of buttons.values()) button.onclick = null; };
}
