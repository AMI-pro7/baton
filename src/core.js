// Ядро: одна игра = состояние + записанные касания. Из записи заход повторяется точь-в-точь где угодно.
import { rnd } from './math.js';
export const HZ = 60, KEY = 240; // раз в KEY шагов состояние округляется: такой снимок можно передать ссылкой
const Q = 10000;
export function quant(v, top = 1) {
  if (typeof v === 'number') return Number.isInteger(v) ? v : Math.round(v * Q) / Q;
  if (Array.isArray(v)) return v.map((x) => quant(x, 0));
  if (v && typeof v === 'object') { const o = {}; for (const k in v) if (k !== 'e' || !top) o[k] = quant(v[k], 0); return o; }
  return v;
}
export function copy(v, top = 1) { if (Array.isArray(v)) { const o = new Array(v.length); for (let i = 0; i < v.length; i++) { const x = v[i]; o[i] = x !== null && typeof x === 'object' ? copy(x, 0) : x; } return o; } if (v && typeof v === 'object') { const o = {}; for (const k in v) { if (top && k === 'e') continue; const x = v[k]; o[k] = x !== null && typeof x === 'object' ? copy(x, 0) : x; } return o; } return v; }
export function start(G, seed, c = {}) {
  const s = { t: 0, r: seed | 0, dead: 0, sc: 0, h: 0, c };
  for (let i = 0; i < 3; i++) rnd(s);
  G.init(s);
  return quant(s);
}
// h: палец прижат; dx: сдвиг пальца в четвертях единицы поля. s.e собирает события для звука и искр, на ход игры не влияет.
export function step(G, s, h, dx = 0) {
  if (s.dead) return;
  s.t++;
  const d = h && !s.h ? 1 : 0, u = !h && s.h ? 1 : 0;
  s.h = h ? 1 : 0;
  G.step(s, s.h, d, dx, u);
  if (s.t % KEY === 0) { const q = quant(s), e = s.e; for (const k in s) delete s[k]; Object.assign(s, q); if (e) s.e = e; }
}
export const say = (s, k, x = 0, y = 0, n = 0) => { if (s.e) s.e.push({ k, x, y, n }); };

// ---- запись касаний: [шагов прошло, прижат, сдвиг, подхват]
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export function pack(log) {
  const b = []; const num = (v) => { while (v > 127) { b.push((v & 127) | 128); v = Math.floor(v / 128); } b.push(v); };
  let t = 0;
  for (const [at, h, dx, hand] of log) { num((at - t) * 8 + (h ? 1 : 0) + (dx ? 2 : 0) + (hand ? 4 : 0)); if (dx) num(dx < 0 ? -dx * 2 - 1 : dx * 2); t = at; }
  let o = '';
  for (let i = 0; i < b.length; i += 3) { const n = (b[i] << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0), k = b.length - i; o += A[n >> 18] + A[(n >> 12) & 63] + (k > 1 ? A[(n >> 6) & 63] : '') + (k > 2 ? A[n & 63] : ''); }
  return o;
}
export function unpack(str) {
  const b = []; let n = 0, k = 0;
  for (const ch of str) { const v = A.indexOf(ch); if (v < 0) throw Error('bad log'); n = (n << 6) | v; k += 6; if (k >= 8) { k -= 8; b.push((n >> k) & 255); n &= (1 << k) - 1; } }
  const log = []; let i = 0, t = 0;
  const num = () => { let v = 0, m = 1, c; do { if (i >= b.length) throw Error('bad log'); c = b[i++]; v += (c & 127) * m; m *= 128; } while (c > 127 && m < 1e9); return v; };
  while (i < b.length) { const v = num(); t += Math.floor(v / 8); let dx = 0; if (v & 2) { const z = num(); dx = z & 1 ? -(z + 1) / 2 : z / 2; } log.push([t, v & 1, dx, v & 4 ? 1 : 0]); }
  return log;
}
// Проигрыватель записи: один шаг за вызов. at отсчитывается от снимка.
export class Tape {
  constructor(G, s, log) { this.G = G; this.s = s; this.log = log; this.i = 0; this.h = s.h; this.n = 0; }
  get done() { return this.s.dead || this.i >= this.log.length; }
  tick() {
    let dx = 0; this.n++;
    while (this.i < this.log.length && this.log[this.i][0] <= this.n) { const [, h, x, hand] = this.log[this.i++]; if (hand) this.G.hand?.(this.s); this.h = h; dx += x; }
    step(this.G, this.s, this.h, dx);
  }
}
export function replay(G, snap, log, upto = Infinity) {
  const s = copy(snap), t = new Tape(G, s, log);
  const end = Math.min(upto, log.length ? log[log.length - 1][0] + 60 * 20 : 60 * 20);
  while (t.n < end && !s.dead) t.tick();
  return { s, n: t.n };
}
// Можно ли ещё спасти: хороший робот с человеческой задержкой должен продержаться отсюда n шагов.
export function savable(G, s0, n = 300) {
  const s = copy(s0), m = {}; G.hand?.(s);
  for (let i = 0; i < n && !s.dead; i++) { const a = G.bot(s, m, 1); step(G, s, a.h, a.dx ?? 0); }
  return !s.dead;
}
// Запись -> клип: где упал, с какого места ещё можно спасти, и снимок незадолго до этого.
export function clip(G, snap, log, { lead = 480, near = G.near ?? 70, far = G.far ?? 420, each = G.each ?? 15 } = {}) {
  const keys = [[0, copy(snap)]], s = copy(snap), t = new Tape(G, s, log), all = new Map(), max = (log.at(-1)?.[0] ?? 0) + 1200;
  while (!s.dead && t.n < max) { t.tick(); if (t.n % each === 0) { all.set(t.n, copy(s)); all.delete(t.n - far - each * 2); } if (s.t % KEY === 0 && !s.dead) { keys.push([t.n, copy(s)]); } }
  if (!s.dead) return null;
  const D = t.n; let R = -1, ok = 1;
  for (let n = Math.floor((D - near) / each) * each; n >= D - far && n > 0; n -= each) { const q = all.get(n); if (q && savable(G, q, G.hold ?? 300)) { R = n; break; } }
  if (R < 0) { ok = 0; const c = [...all.keys()].filter((n) => n <= D - near); R = c.length ? c[0] : 0; }
  let from = keys[0]; for (const k of keys) if (k[0] <= R - lead * 0.5 && D - k[0] >= Math.min(lead, D)) from = k;
  const cut = log.filter((e) => e[0] > from[0]).map(([a, ...z]) => [a - from[0], ...z]);
  return { at: from[0], g: G.id, s: from[1], i: pack(cut), R: R - from[0], D: D - from[0], sc: s.sc, lv: Math.round(G.lv(all.get(R) ?? s) * 100) / 100, ok };
}
// Заход маленькой игры хранится от самого начала: номер начала q и касания. Снимок состояния не нужен, его всегда можно получить заново.
export const snap = (G, c) => (c.s ? copy(c.s) : start(G, c.q));
export function cutSeed(G, q, log) { const c = clip(G, start(G, q), log, { lead: 1e9 }); if (!c) return null; if (!c.ok) c.R = Math.max(0, c.D - 150); delete c.s; c.q = q; c.at = 0; return c; }
