// The garden extends existing rewards; it never spends or modifies them.
export const gardenRewards = Object.freeze([
  { id:'flowers', label:'Flower pot', emoji:'🌷', unit:'stars', goal:1 },
  { id:'veggies', label:'Carrot patch', emoji:'🥕', unit:'carrots', goal:8 },
  { id:'pond', label:'Duck pond', emoji:'🦆', unit:'stars', goal:3 },
  { id:'wings', label:'Butterflies', emoji:'🦋', unit:'games', goal:3 },
  { id:'lantern', label:'Star lantern', emoji:'🏮', unit:'stars', goal:6 },
  { id:'tree', label:'Blossom tree', emoji:'🌸', unit:'stars', goal:10 },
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

const landscape = `
<svg class="garden-scene" viewBox="0 0 520 265" aria-hidden="true">
  <rect width="520" height="265" fill="#e4f7f2"/>
  <circle cx="386" cy="43" r="22" fill="#ffda85"/>
  <path d="M0 133C78 94 158 86 224 123S410 154 520 97V265H0Z" fill="#bddbc1"/>
  <path d="M0 160C93 140 161 159 267 152S428 129 520 164V265H0Z" fill="#a5d7a8"/>
  <path d="M213 265c7-33 24-53 37-65s15-24 14-37l18-1c10 21 3 41-5 57-9 19-9 32-9 46Z" fill="#f6e5a8"/>
  <path d="M58 38c3-10 19-13 25-2 6-4 13-1 14 5H53c0-2 2-3 5-3Zm171 13c4-11 18-10 23-2 8-4 13 1 14 4h-43c1-1 4-2 6-2Z" fill="#fbfffc"/>
  <g stroke="#45815d" stroke-width="2" stroke-linecap="round"><path d="m24 204 4 5 5-8m101 40 3 6 5-6m317-15 4 5 5-9m27-25 4 5 4-8m-246-24 4 5 5-7m72 73 4 5 6-9"/></g>
  <g data-plot="tree"><path d="m85 129 5 61h9l4-68" fill="#a66b4a" stroke="#79513b" stroke-width="2"/><g fill="#f2afbd" stroke="#9f6177" stroke-width="2"><circle cx="66" cy="129" r="19"/><circle cx="89" cy="108" r="32"/><circle cx="112" cy="121" r="27"/><circle cx="96" cy="138" r="22"/></g><g fill="#fdf0d9"><circle cx="80" cy="109" r="3"/><circle cx="99" cy="99" r="4"/><circle cx="108" cy="128" r="4"/><circle cx="69" cy="133" r="3"/></g></g>
  <g data-plot="flowers" transform="translate(148 218)" stroke-linecap="round"><path d="m-13-2 26-1-5 21h-16Z" fill="#cb86a9" stroke="#784a68" stroke-width="2"/><path d="M0-2v-27m-4 17-7-7m15 8 8-9" stroke="#427956" stroke-width="3"/><g fill="#efa3bf"><circle cy="-28" r="7"/><circle cx="-10" cy="-22" r="5"/><circle cx="11" cy="-22" r="5"/></g><circle cy="-28" r="3" fill="#ffe1a0"/></g>
  <g data-plot="veggies" transform="translate(364 220)"><ellipse rx="45" ry="15" fill="#be8b5d" stroke="#815a3e" stroke-width="2"/><g fill="#f29258" stroke="#a9563d" stroke-width="1.5"><path d="M-29-7q8-8 14 0l-4 13Z"/><path d="M-4-10q8-8 14 0l-5 14Z"/><path d="M20-6q9-8 15 0l-7 13Z"/></g><path d="m-22-8-4-8m4 8 3-9m23 6-4-9m4 9 4-9m20 13-3-9m3 9 5-8" stroke="#4b865c" stroke-width="2"/></g>
  <g data-plot="pond" transform="translate(426 179)"><ellipse rx="52" ry="21" fill="#85cfd5" stroke="#487a82" stroke-width="2"/><path d="M-39 2q10 5 19 1m20 6q11 2 18-2m15-4 7-3" fill="none" stroke="#d9fcf4" stroke-width="2"/><path d="M-12-9c6 4 13 3 15 0-2-12 16-14 16-2l5 4-6 3c-4 12-26 12-30-5Z" fill="#ffe386" stroke="#965f39" stroke-width="1.5"/><circle cx="14" cy="-11" r="1.5" fill="#654435"/></g>
  <g data-plot="wings" fill="#b194db" stroke="#70538d" stroke-width="1.5"><path d="M156 114c-18-18-24 8-7 8-5 9 9 9 10-1 5 7 15 3 10-5 16-11-3-20-13-2Z"/><path d="M119 82c-12-13-18 4-6 6-3 5 6 8 8-1 4 6 11 2 7-3 11-8-3-13-9-2Z" fill="#fff0ab"/></g>
  <g data-plot="lantern" transform="translate(312 185)"><path d="M-1 40V-33h17" stroke="#7b5e41" stroke-width="4" fill="none"/><path d="m17-34 3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill="#ffd67b" stroke="#8e6639" stroke-width="1.5"/></g>
  <g transform="translate(256 212)" fill="#fff8ea" stroke="#835846" stroke-width="2"><ellipse cx="-7" cy="-22" rx="5" ry="13" transform="rotate(-15 -7 -22)"/><ellipse cx="7" cy="-22" rx="5" ry="13" transform="rotate(15 7 -22)"/><ellipse cy="9" rx="15" ry="10"/><ellipse cy="-7" rx="15" ry="12"/><circle cx="-5" cy="-8" r="1.5" fill="#835846"/><circle cx="5" cy="-8" r="1.5" fill="#835846"/><path d="M-3-3Q0 1 3-3" fill="none" stroke-linecap="round"/></g>
</svg>`;
function goalText(item, totals) {
  const have = Math.min(item.goal, totals?.[item.unit] ?? 0);
  const unit = item.unit === 'games' ? 'different games' : item.goal === 1 ? 'star' : item.unit;
  return have + '/' + item.goal + ' ' + unit;
}
export function mountGarden(host, { gardenTotals, gardenHidden, onGardenChange }) {
  const earned = earnedGarden(gardenTotals);
  let hidden = readGarden(gardenHidden);
  host.innerHTML = '<section class="garden"><p class="garden-intro">Correct answers in learning games earn carrots, and finished rounds earn stars. Try three different learning games to bring butterflies. Tap something you’ve earned to show or hide it.</p><div class="garden-art">' + landscape + '</div><p class="garden-progress" role="status"></p><div class="garden-list" aria-label="Garden collection"></div></section>';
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
    icon.textContent = item.emoji;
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
  host.querySelector('.garden-progress').textContent = earned.length + ' of ' + gardenRewards.length + ' decorations earned';
  return () => { for (const button of buttons.values()) button.onclick = null; };
}
