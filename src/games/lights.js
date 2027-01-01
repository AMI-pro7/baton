// Зелёная волна: ты не машина, ты светофор. Держишь — едут вверх и вниз, отпустил — едут поперёк.
import { rnd, between, clamp, mix } from '../math.js';
import { say, copy } from '../core.js';
import { hsl, al, col, lerp, ink } from '../gl.js';
const hard = (s) => clamp((s.c.d ?? 0) + s.sc / 110, 0, 1), A = 0.03, B = 0.075, LINE = 17, BOX = LINE * 2, OFF = 8.2, FROM = [-95, -95, -54, -54], W = 6.2;
const V = (s) => mix(0.82, 1.16, hard(s)) * (s.c.sp ?? 1), pat = (s, q) => mix(440, 270, hard(s)) * (q.k === 2 ? 0.42 : 1);
// где на дороге машина: [x0, y0, x1, y1] относительно середины
const rect = (l, q) => { const f = q.p - LINE, r = f - q.L, w = (q.k === 1 ? W + 0.8 : W) / 2; return l === 0 ? [OFF - w, r, OFF + w, f] : l === 1 ? [-OFF - w, -f, -OFF + w, -r] : l === 2 ? [r, -OFF - w, f, -OFF + w] : [-f, OFF - w, -r, OFF + w]; };
// что будет, если переключить прямо сейчас: 80 шагов вперёд
const safe = (s, h) => { const q = copy(s); for (let i = 0; i < 80; i++) { q.t++; GAME.step(q, h); if (q.dead) return q.bad2 == null; } return true; };
const green = (s, l) => (l < 2) === !!s.g;
const GAME = {
  id: 'lights', lv: hard, near: 46, hold: 420, far: 360,
  name: { ru: 'Зелёная волна', en: 'Green Wave' }, how: { ru: 'Ты светофор. Держи — едут вверх, отпусти — поперёк', en: 'You are the traffic light. Hold: up. Let go: across' },
  ink: { paper: '#f6f3ea', a: '#f2382c', b: '#12a36b', dark: '#20222b', low: [0, 0, 0.8], high: [0, 0, 0.8] },
  pal: ['#0a1230', '#1c2c5c', '#4b3a9c'], acc: '#4dff9a',
  init(s) { s.g = 0; s.n = 0; s.cb = 0; s.l = [[], [], [], []]; s.w = [20, 90, 50, 130]; },
  step(s, h) {
    const k = hard(s), vm = V(s); if (h !== s.g) { s.g = h; s.sw = s.t; for (let l = 0; l < 4; l++) for (const q of s.l[l]) q.go = !green(s, l) && q.p < 0 && -q.p < (q.v * q.v) / (2 * B) + q.v * 0.6 ? 1 : 0; say(s, 'turn', 50, 0, h ? 1 : -1); }
    for (let l = 0; l < 4; l++) { const L = s.l[l];
      if (--s.w[l] <= 0 && L.length < 7 && (!L.length || L[L.length - 1].p - L[L.length - 1].L > FROM[l] + 4)) { const a = rnd(s), kind = s.n > 8 && a < 0.13 ? 2 : s.n > 5 && a < 0.28 ? 1 : 0; s.n++; L.push({ n: s.n, p: FROM[l], v: vm, L: kind === 1 ? 19 : kind === 2 ? 12 : 10, k: kind, w: 0, z: 0, go: 0, c: Math.floor(rnd(s) * 8) }); s.w[l] = Math.round(between(s, mix(96, 50, k), mix(190, 112, k)) / (s.c.fl ?? 1)); }
      for (let i = 0; i < L.length; i++) { const q = L[i], a = L[i - 1]; let t = q.k === 2 ? vm * 1.18 : vm; if (a) { const d = Math.max(a.p - a.L - q.p - 2.4, 0); t = Math.min(t, Math.sqrt(2 * B * d) * 0.96 + a.v * 0.35); } const red = q.p < 0 && !q.go && !green(s, l); if (red) t = Math.min(t, Math.sqrt(2 * B * Math.max(-q.p - q.v * 0.5 - 0.5, 0)));
        q.v = Math.max(0, q.v + clamp(t - q.v, -B * 1.25, A)); if (red && q.p + q.v > -0.2) q.v = Math.max(0, -0.2 - q.p); q.p += q.v; if (q.v < 0.06 && q.p < 1) { q.w++; q.z = 1; if (q.w > pat(s, q)) { const r = rect(l, q); s.dead = 1; s.bad = q.n; say(s, 'dead', 50 + (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 1); return; } if (q.w % 90 === 60) say(s, 'honk', 50, 0, q.k); }
        if (!q.o && q.p - q.L > BOX - 8) { q.o = 1; const r = rect(l, q), x = 50 + (r[0] + r[2]) / 2, y = (r[1] + r[3]) / 2, wave = !q.z; s.cb = wave ? s.cb + 1 : 0; s.sc += 1; say(s, 'tick', x, y, s.sc); if (wave && s.cb > 1 && s.cb % 3 === 0) { s.sc += 1; say(s, 'good', x, y, s.cb); } if (q.k === 2 && wave) { s.sc += 2; say(s, 'gem', x, y, 2); } } }
      while (L.length && L[0].p - L[0].L > 110) L.shift(); }
    for (let a = 0; a < 2; a++) for (const q of s.l[a]) { if (q.p < 0 || q.p - q.L > BOX) continue; const r = rect(a, q); for (let b = 2; b < 4; b++) for (const e of s.l[b]) { if (e.p < 0 || e.p - e.L > BOX) continue; const z = rect(b, e); if (r[0] + 0.7 < z[2] && r[2] - 0.7 > z[0] && r[1] + 0.7 < z[3] && r[3] - 0.7 > z[1]) { s.dead = 1; s.bad = q.n; s.bad2 = e.n; say(s, 'crash', 50 + (Math.max(r[0], z[0]) + Math.min(r[2], z[2])) / 2, (Math.max(r[1], z[1]) + Math.min(r[3], z[3])) / 2); say(s, 'dead', 50 + (r[0] + z[0]) / 2, (r[1] + z[1]) / 2, 0); return; } } }
  },
  // Робот проигрывает оба решения вперёд и выбирает то, где меньше ждут
  bot(s, m, k = 1) {
    if (m.w > 0) { m.w--; return { h: m.h }; } const g = (m.q ??= { r: s.r ^ 1212 }); m.h ??= s.g; let clear = 0, mine = 0, other = 0, come = 999;
    for (let l = 0; l < 4; l++) for (let i = 0; i < s.l[l].length; i++) { const q = s.l[l][i]; if (q.p - q.L > BOX - 4) continue; const urgent = (q.w / pat(s, q)) ** 2 * 9 + (q.k === 2 ? 2.2 : 1) * clamp(1 + q.p / 46, 0, 1); if (green(s, l)) { const stop = (q.v * q.v) / (2 * B) + 1.2; if (q.p > -stop) clear = Math.max(clear, (BOX - 4 - (q.p - q.L)) / Math.max(q.v, 0.5)); else mine += urgent; } else { other += urgent; const t = q.v < 0.3 ? 24 + Math.max(-q.p, 0) * 2 : Math.max(-q.p, 0) / q.v + 6; come = Math.min(come, t); } }
    const risk = k < 1 && rnd(g) < (1 - k) * 0.06 ? 26 : 0; if (other > mine + 0.25 && (risk ? clear < come + risk : safe(s, s.g ? 0 : 1))) { m.h = s.g ? 0 : 1; m.w = k < 1 ? 16 : 12; return { h: m.h }; } m.w = 3; m.h = s.g; return { h: s.g };
  },
  hand(s) { s.cb = 0; for (const L of s.l) for (const q of L) q.w = Math.min(q.w, 140); },
  cam: (s, H) => -H * 0.5,
  look(s, g, v) {
    const H = g.H, lo = v.cy, hi = lo + H, R = 16.5, vg = s.g, G = ink(0, 1, 0), K = ink(1, 0, 0), road = ink(0, 0, 1);
    g.quad(-5, lo, 105, lo, 105, hi, -5, hi, ink(0, 0.22, 0.04));
    g.box(50, 0, R * 2, H + 20, 0, road); g.box(50, 0, 120, R * 2, 0, road); for (const e of [-1, 1]) { g.box(50 + e * (R + 0.6), 0, 1.4, H + 20, 0.4, ink(0, 0, 0.3)); g.box(50, e * (R + 0.6), 120, 1.4, 0.4, ink(0, 0, 0.3)); } g.box(50, 0, R * 2, R * 2, 0, ink(0, 0, 1));
    // вся полоса светится своим цветом
    const pul = 0.75 + Math.sin(v.t * 6) * 0.1; for (const e of [-1, 1]) { const a = vg ? G : K, b = vg ? K : G; for (const [c, on, vert] of [[a, vg, 1], [b, !vg, 0]]) { const len = vert ? H / 2 - LINE : 50 - LINE, mid = e * (LINE + len / 2); g.box(50 + (vert ? -e * OFF : mid), vert ? mid : e * OFF, vert ? 12 : len, vert ? len : 12, 2, on ? c : ink(0, 0, 1)); g.box(50 + (vert ? -e * OFF : e * LINE), vert ? e * LINE : e * OFF, vert ? 14 : 3, vert ? 3 : 14, 0.9, c); if (on) for (let j = 0; j < 7; j++) { const z = LINE + 4 + ((-v.t * 26 + j * 13) % 91 + 91) % 91, X = vert ? 50 - e * OFF : 50 + e * z, Y = vert ? e * z : e * OFF, a = z < 62 ? 1 : 0; for (const q of [-1, 1]) vert ? g.line(X + q * 2.6, Y + e * 2.2, X, Y, 0.9, al([1, 1, 1], a)) : g.line(X + e * 2.2, Y + q * 2.6, X, Y, 0.9, al([1, 1, 1], a)); } } }
    for (let t = LINE + 6; t < H / 2 + 8; t += 9) for (const e of [-1, 1]) { g.box(50, e * t, 0.7, 4.5, 0.3, [1, 1, 1, 0.5]); if (t < 60) g.box(50 + e * t, 0, 4.5, 0.7, 0.3, [1, 1, 1, 0.5]); }
    for (const e of [-1, 1]) for (let j = -3; j <= 3; j++) { g.box(50 + j * 4.3, e * (LINE + 3.6) * 1, 2.4, 3.6, 0.3, ink(0, 0, 0.62)); g.box(50 + e * (LINE + 3.6), j * 4.3, 3.6, 2.4, 0.3, ink(0, 0, 0.62)); }
    // машины
    const all = []; for (let l = 0; l < 4; l++) for (const q of s.l[l]) all.push([l, q]); for (const [l, q] of all) { const r = rect(l, q), x = 50 + (r[0] + r[2]) / 2, y = (r[1] + r[3]) / 2, a = [0, Math.PI, -Math.PI / 2, Math.PI / 2][l], fx = [0, 0, 1, -1][l], fy = [1, -1, 0, 0][l]; g.quad(x + fx * q.L * 0.45 - fy * 2.4, y + fy * q.L * 0.45 - fx * 2.4, x + fx * q.L * 0.45 + fy * 2.4, y + fy * q.L * 0.45 + fx * 2.4, x + fx * (q.L * 0.5 + 15) + fy * 6, y + fy * (q.L * 0.5 + 15) + fx * 6, x + fx * (q.L * 0.5 + 15) - fy * 6, y + fy * (q.L * 0.5 + 15) - fx * 6, [1, 1, 1, 0.4], [1, 1, 1, 0]); }
    for (const [l, q] of all) { const r = rect(l, q), x = 50 + (r[0] + r[2]) / 2, y = (r[1] + r[3]) / 2, a = [0, Math.PI, -Math.PI / 2, Math.PI / 2][l]; car(g, x, y, a, q, v.t, s.dead && (s.bad === q.n || s.bad2 === q.n)); const w = q.w / pat(s, q); if (w > 0.25 && !s.dead) { g.ring(x, y, 5.6, 1.3, [1, 1, 1, 0.35]); g.ring(x, y, 5.6, 1.5, lerp(col('#ffd24d'), K, clamp(w * 1.5 - 0.5, 0, 1)), 0.5 + w, 6, w); if (w > 0.6) { const b = 1 + Math.sin(v.t * 7) * 0.08; g.dot(x, y, 3.1 * b, K, 0.7, 6); g.box(x, y + 0.5, 0.8, 2.5, 0.4, [1, 1, 1, 1]); g.dot(x, y - 1.5, 0.5, [1, 1, 1, 1]); } } }
    // дома по углам, гирлянды
    for (const ex of [-1, 1]) for (const ey of [-1, 1]) for (let i = 0; i < 4; i++) { const y = ey * (R + 14 + i * 27), x = 50 + ex * (R + 18), c = (i * 3 + (ex > 0 ? 1 : 0) + (ey > 0 ? 5 : 0)) % 6, w = 31, h = 23; if (y > hi + 20 || y < lo - 20) continue; g.box(x + 1.2, y - 1.6, w, h, 3, ink(0, 0, 0.5)); g.box(x, y, w, h, 3, ink(0, 0.1, 0.34)); g.box(x, y + 2, w, h - 4, 3, ink(0, 0, 0)); g.box(x + ex * 6, y + 4, 6, 5, 1, ink(0, 0.1, 0.45)); for (let j = 0; j < 3; j++) { const u = (v.t * 0.25 + j / 3 + i * 0.2) % 1; g.dot(x + ex * 6 + u * 5, y + 7 + u * 9, 1.2 + u * 2.4, [1, 1, 1, 0.3 * (1 - u)]); } g.box(x - ex * 7, y + 2, 9, 7, 1.6, c % 3 ? ink(0, 0.35, 0.05) : ink(0.55, 0, 0)); }
    for (const ex of [-1, 1]) for (const ey of [-1, 1]) { const x = 50 + ex * (R + 5.5), y = ey * (R + 5); for (let i = 0; i < 3; i++) g.star(x, y + 1 + i * 2.2, 5.4 - i * 1.5, 6, i % 2 ? ink(0, 1, 0.3) : ink(0, 1, 0), i); g.star(x, y + 7.4, 1.5, 5, col('#ffe27a'), 1.57, 0.8, 5); }
    // регулировщик в середине
    g.dot(50, 0, 5.3, ink(0, 0, 1)); g.ring(50, 0, 6, 1, ink(0, 0, 0)); const want = vg ? 0 : Math.PI / 2; v.ra = (v.ra ?? want) + (want - (v.ra ?? want)) * 0.25; v.hero(g, 50, 0, 2.9, v.ra);
    for (let i = 0; i < 14; i++) { const u = (i * 0.137 + v.t * (0.06 + (i % 5) * 0.014)) % 1; g.dot((i * 37.3 + Math.sin(v.t * 0.7 + i) * 5) % 104, hi - u * (H + 6), 0.4 + (i % 3) * 0.22, [1, 1, 1, 0.75]); }
  },
};
export default GAME;
const CAR = ['#ff5a5f', '#ffb52e', '#36c5ff', '#7d6bff', '#ff7ac0', '#2fd08a', '#f4f7ff', '#ff8a3c'];
function car(g, x, y, a, q, t, bad) { const cs = Math.cos(a), sn = Math.sin(a), at = (f, r) => [x - sn * f + cs * r, y + cs * f + sn * r], b = (f, r, w, l, rad, c, c2, gl = 0) => { const p = at(f, r); g.box(p[0], p[1], w, l, rad, c, a, gl, 4, c2); }, w = q.k === 1 ? W + 0.8 : W, c = q.k === 2 ? ink(0, 0, 0) : q.k === 1 ? ink(0, 1, 0) : [ink(1, 0, 0), ink(0, 0, 0), ink(0.5, 0, 0), ink(0, 0.5, 0)][q.c % 4], d = bad ? a + 0.3 : a; void d;
  b(-0.3, 0.5, w + 0.8, q.L + 0.6, 2.2, ink(0, 0, 1)); b(0, 0, w, q.L, q.k === 1 ? 1.4 : 2.2, c, c); if (q.k === 1) { for (let i = -2; i <= 2; i++) b(i * 3.5, 0, w - 1.4, 2.5, 0.6, [0.9, 0.96, 1, 0.9], [0.6, 0.75, 0.95, 0.9]); b(q.L / 2 - 1.6, 0, w - 1.2, 1.5, 0.5, [0.06, 0.1, 0.22, 0.95]); } else { b(1.3, 0, w - 1.3, 2.2, 0.8, [0.06, 0.1, 0.22, 0.92]); b(-1.4, 0, w - 1.1, 3.4, 1, c); b(-3.7, 0, w - 1.6, 1.2, 0.5, [0.06, 0.1, 0.22, 0.85]); if (q.k === 2) { b(-1.4, 0, 1, 2.9, 0.2, col('#ff3048')); b(-1.4, 0, 2.9, 1, 0.2, col('#ff3048')); const f = Math.floor(t * 2.5) % 2; b(0.6, -1.5, 1.6, 1, 0.4, f ? col('#3d7bff') : col('#dfe8ff'), undefined, f ? 1.6 : 0.2); b(0.6, 1.5, 1.6, 1, 0.4, f ? col('#dfe8ff') : col('#ff3048'), undefined, f ? 0.2 : 1.6); } }
  for (const e of [-1, 1]) { b(q.L / 2 - 0.5, e * (w / 2 - 1.2), 1.4, 0.8, 0.3, [1, 1, 0.88, 1], undefined, 0.8); b(-q.L / 2 + 0.4, e * (w / 2 - 1.2), 1.4, 0.7, 0.3, [1, 0.2, 0.25, 1], undefined, q.v < 0.3 ? 1 : 0.4); } if (bad) for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1, p = at(q.L / 2 - 1, 0); g.dot(p[0] + Math.sin(i * 4) * 2, p[1] + u * 10, 1.5 + u * 2.6, [0.9, 0.92, 1, 0.5 * (1 - u)]); } }
