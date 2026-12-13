import { mountMath } from './math.mjs';
import { mountSpelling } from './spelling.mjs';
import { mountMatch } from './match.mjs';
import { mountPattern } from './pattern.mjs';

const home = document.getElementById('home');
const play = document.getElementById('play');
const game = document.getElementById('game');
const gameTitle = document.getElementById('game-title');
const rounds = document.getElementById('rounds');
const storageKey = 'little-thinkers-progress-v1';
const games = { maths: mountMath, spelling: mountSpelling, match: (host, options) => mountMatch(host, { ...options, mode: 'mixed' }), pattern: mountPattern };
const titles = { maths:'Missing Number', spelling:'Word Detective', match:'Maths Match', pattern:'Pattern Pop' };
let unmount = null;
let previousRoute = '';
let count = 0;
try {
  const n = Number(localStorage.getItem(storageKey));
  if (Number.isSafeInteger(n) && n >= 0 && n < 100000) count = n;
} catch {}
function showProgress() {
  rounds.hidden = count === 0;
  rounds.textContent = count === 1 ? '★  1 puzzle round played' : '★  ' + count + ' puzzle rounds played';
}
function completed() {
  count += 1;
  showProgress();
  try { localStorage.setItem(storageKey, String(count)); } catch {}
}
function showRoute(moveFocus) {
  let route = location.hash.slice(1);
  if (!Object.hasOwn(games, route)) route = 'home';
  if (route === previousRoute) return;
  if (typeof unmount === 'function') unmount();
  unmount = null;
  game.replaceChildren();
  const isHome = route === 'home';
  home.hidden = !isHome;
  play.hidden = isHome;
  document.documentElement.dataset.game = route;
  if (!isHome) gameTitle.textContent = titles[route];
  if (!isHome) unmount = games[route](game, { onComplete: completed });
  previousRoute = route;
  showProgress();
  document.title = (isHome ? '' : titles[route] + ' · ') + 'Little Thinkers';
  if (moveFocus) {
    window.scrollTo(0, 0);
    const title = isHome ? document.getElementById('welcome-heading') : gameTitle;
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
}
window.addEventListener('hashchange', () => showRoute(true));
showRoute(false);
