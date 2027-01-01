import freeze from './freeze.js'; import giant from './giant.js'; import lights from './lights.js'; import knock from './knock.js'; import swift from './swift.js';
import wave from './wave.js'; import orbit from './orbit.js'; import tower from './tower.js'; import beat from './beat.js'; import drift from './drift.js'; import bakery from './bakery.js';
// Сначала свои игры из сценариев, потом знакомые
export const LIST = [freeze, giant, lights, knock, swift, orbit, wave, drift, beat, tower, bakery], GAMES = Object.fromEntries(LIST.map((g) => [g.id, g])), OWN = ['freeze', 'giant', 'lights', 'knock', 'swift'];
// Маленькие игры прибавляются сюда же: первые сразу, остальные следом
export const MINI = []; export const add = (l) => { for (const G of l) if (!Object.hasOwn(GAMES, G.id)) { GAMES[G.id] = G; MINI.push(G); } };
