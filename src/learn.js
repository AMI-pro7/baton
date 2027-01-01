// Робот без подсказок. Автор игры пишет только правила, а робот сам пробует продолжения вперёд на полторы секунды
// и выбирает то, где живёт дольше и набирает больше. Так он умеет играть в любую игру, где состояние — простые данные.
import { copy, step } from './core.js'; import { rnd } from './math.js';
export const EACH = 4, TRY = 16; let FAR = 100;
const line = (drag) => ({ h: new Uint8Array(FAR), x: drag ? new Int16Array(FAR) : null });
function fill(p, i, h, x, n) { for (; n > 0 && i < FAR; n--, i++) { p.h[i] = h; if (p.x) p.x[i] = x; } return i; }
// Касание в место: робот пробует подсказанные точки, а без подсказок — любые.
function poke(j, old, r, spots) { const p = line(1); if (old && (j === 0 || j % 3 === 0)) { p.h.set(old.h.subarray(EACH)); p.x.set(old.x.subarray(EACH)); if (!j) return p; } if (j === 1) return p; const one = (i, c) => { if (i > FAR - 4) return; p.x[i] = c; for (let q = 0; q < 3; q++) p.h[i + q] = 1; p.h[i + 3] = 0; }, any = () => (spots?.length ? spots[Math.floor(rnd(r) * spots.length)] : 1 + Math.floor(rnd(r) * 100) + 128 * (20 + Math.floor(rnd(r) * 150))); if (spots && j < 2 + spots.length) { one(0, spots[j - 2]); if (rnd(r) < 0.5) one(8, spots[j - 2]); return p; } let i = Math.floor(rnd(r) * 20), c = any(); for (let n = 1 + Math.floor(rnd(r) * 3); n > 0; n--) { one(i, c); i += 7 + Math.floor(rnd(r) * 16); if (rnd(r) < 0.6) c = any(); } return p; }
function variant(G, j, old, h0, r, spots) {
  if (G.point) return poke(j, old, r, spots); const p = line(G.drag), v = () => Math.round((rnd(r) * 2 - 1) * (rnd(r) < 0.5 ? 10 : 4)); let i = 0, h = h0;
  if (j === 0 && old) { p.h.set(old.h.subarray(EACH)); fill(p, FAR - EACH, old.h[FAR - 1], 0, EACH); if (p.x) p.x.set(old.x.subarray(EACH)); return p; }
  if (G.drag) { if (j === 1) { fill(p, 0, 1, 0, FAR); return p; } if (old && j % 2) { p.h.set(old.h.subarray(EACH)); p.x.set(old.x.subarray(EACH)); const a = Math.floor(rnd(r) * 50), n = 6 + Math.floor(rnd(r) * 26); fill(p, a, 1, v(), n); return p; } while (i < FAR) i = fill(p, i, 1, rnd(r) < 0.35 ? 0 : v(), 6 + Math.floor(rnd(r) * 34)); return p; }
  if (j === 1) { fill(p, 0, 0, 0, FAR); return p; } if (j === 2) { fill(p, 0, 1, 0, FAR); return p; } if (j === 3) { fill(p, fill(p, 0, 1, 0, EACH), 0, 0, FAR); return p; } if (j === 4) { fill(p, fill(p, 0, 0, 0, EACH), 1, 0, FAR); return p; }
  if (old && j % 3 === 0) { const d = Math.floor(rnd(r) * 9) - 4; for (i = 0; i < FAR; i++) p.h[i] = old.h[Math.max(0, Math.min(FAR - 1, i + EACH + d))]; return p; }
  if (rnd(r) < 0.5) { i = fill(p, 0, 0, 0, Math.floor(rnd(r) * 60)); i = fill(p, i, 1, 0, 2 + Math.floor(rnd(r) * 22)); while (i < FAR) { i = fill(p, i, 0, 0, 12 + Math.floor(rnd(r) * 50)); i = fill(p, i, 1, 0, 2 + Math.floor(rnd(r) * 22)); } return p; }
  while (i < FAR) { i = fill(p, i, h, 0, 3 + Math.floor(rnd(r) * 40)); h = 1 - h; } return p;
}
function weigh(G, s0, p) { const s = copy(s0); let i = 0, t = 0, h = s0.h, pain = 0; for (; i < FAR && !s.dead; i++) { if (p.h[i] !== h) { t++; h = p.h[i]; } if (p.x && !G.point) pain += Math.abs(p.x[i]) * 0.004; step(G, s, h, p.x ? p.x[i] : 0); } return (s.dead ? i * 2 - FAR * 4.2 : 0) + (s.sc - s0.sc) * 9 - t * 0.4 - pain + (G.worth?.(s) ?? 0); }
// Ход робота: m — его память, k — мастерство (1 — без ошибок).
export function mind(G) {
  return (s, m, k = 1) => {
    FAR = G.sight ?? 100; const r = (m.r ??= { r: (s.r ^ 0x5bd1e995) | 0 }); m.i ??= EACH;
    if (m.i >= EACH) { m.i = 0; if (m.nap > 0) m.nap -= EACH; else if (k < 1 && rnd(r) < (1 - k) * 0.09) m.nap = 12 + Math.floor(rnd(r) * 30); let best = null, bv = -1e9; const spots = G.point && G.spots ? G.spots(s) : null, all = G.point ? 14 + (spots?.length ?? 0) : TRY; for (let j = 0; j < all; j++) { if (j === 0 && !m.p) continue; const p = variant(G, j, m.p, s.h, r, spots), v = weigh(G, s, p); if (v > bv) { bv = v; best = p; } } m.p = best; m.v = bv; }
    const i = m.i++; if (m.nap > 0) return { h: s.h, dx: 0 }; return { h: m.p.h[i], dx: m.p.x ? m.p.x[i] : 0 };
  };
}
