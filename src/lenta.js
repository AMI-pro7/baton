// Лента: какую игру показать дальше. Игра не возвращается, пока не прошло две трети остальных.
import { GAMES } from './games/index.js'; import { me, keep } from './store.js'; import { clamp } from './math.js';
const HARD = { freeze: 1, giant: 1, knock: 1, tower: 1, bakery: 1, lights: 2, swift: 2, orbit: 2, wave: 2, drift: 2, beat: 2 }, list = (v) => (Array.isArray(v) ? v : []);
export const lvl = (G) => G?.lvl ?? HARD[G?.id] ?? 2;
// Новичку простые игры, дальше труднее: смотрим, сколько карточек пролистано и как часто получается
export const aim = () => 1 + clamp(me.run / 60, 0, 1) + clamp(me.sk, 0, 1);
export const gap = (n) => Math.floor(Math.min(n * 0.7, 150));
const T = () => (me.tg ??= {});
export function shown(g, tag) { me.feed = [...list(me.feed), g].slice(-240); me.run++; const t = (T()[tag] ??= [0, 0]); t[0]++; if (t[0] > 60) { t[0] /= 2; t[1] /= 2; } keep(); }
export function played(tag) { (T()[tag] ??= [1, 0])[1]++; }
export function went(good) { me.sk = clamp((me.sk ?? 0) + (good ? 0.03 : -0.03), 0, 1); }
const taste = (tag) => { const [v, p] = T()[tag] ?? [0, 0]; return (p + 1) / (v + 2.5) - 0.4; };
// Сколько карточек назад игра уже была. Не было — бесконечность.
export const ago = (g) => { const i = list(me.feed).lastIndexOf(g); return i < 0 ? Infinity : me.feed.length - i; };
// ids — игры, из которых выбираем; about(g) — { tag, fam, lvl, heat }
export function choose(ids, about, { free = false, rnd = Math.random } = {}) {
  const far = free ? Math.min(3, ids.length - 1) : gap(ids.length); let l = ids.filter((g) => ago(g) > far); if (!l.length) l = ids.slice().sort((a, b) => ago(b) - ago(a)).slice(0, Math.max(1, Math.ceil(ids.length / 4)));
  const last = list(me.feed).slice(-3).map(about), t = aim(); let best = l[0], top = -1e9;
  for (const g of l) { const a = about(g), d = a.lvl - t, v = rnd() * 0.9 + (me.st.seen?.[g] ? 0 : 0.35) + taste(a.tag) * 0.6 + (a.heat ?? 0) * 0.3 - (last.at(-1)?.tag === a.tag ? 0.7 : 0) - (last.some((x) => x.fam === a.fam) ? 0.6 : 0) - (d > 0 ? d * 0.9 : -d * 0.25); if (v > top) { top = v; best = g; } }
  return best;
}
// Темп: первые партии идут медленнее, и с каждой удачей скорость возвращается к обычной. Вызовы, мир и игра с начала всегда в полном темпе, чтобы результаты были честными.
export const pace = (g, kind) => (g === 'beat' || ['world', 'duel', 'endless'].includes(kind) ? 1 : me.pc[g] ?? (lvl(GAMES[g] ?? { id: g }) > 1 ? 0.78 : 0.88));
export function paced(g, good, sec) { const v = me.pc[g] ?? (lvl(GAMES[g] ?? { id: g }) > 1 ? 0.78 : 0.88); me.pc[g] = +clamp(v + (good || sec > 25 ? 0.07 : sec < 5 ? -0.04 : 0), 0.66, 1).toFixed(2); }
