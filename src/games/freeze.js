// Замри: ведёшь людей мимо исполина. Раз, два, три — и он открывает глаза. Хвост за тобой останавливается позже тебя.
import { rnd, between, clamp, mix } from '../math.js';
import { say } from '../core.js';
import { hsl, al, col, lerp, ink } from '../gl.js';
const hard = (s) => clamp((s.c.d ?? 0) + s.k / 70, 0, 1), D = 3, GAP = 7.6, MAX = 9;
const path = (y) => 50 + Math.sin(y * 0.021) * 9;
function next(s) { const p = s.o[s.o.length - 1]; s.n++; s.gt--; if (s.gt <= 0) { s.gt = Math.round(between(s, 3, mix(6, MAX + 0.4, hard(s)))) + 1; s.o.push({ n: s.n, y: p.y + 34, g: 1, x: 0 }); } else s.o.push({ n: s.n, y: p.y + between(s, 22, 36), g: 0, x: rnd(s) < 0.5 ? -1 : 1 }); }
const sleep = (s) => { const k = hard(s); s.m = 0; s.b = 0; s.q = Math.round(between(s, mix(64, 34, k), mix(120, 96, k))); };
export const tail = (s) => { let b = s.w, n = 0; for (let i = s.p.length; i > 0; i--) if (b >> (i * D) || b & ((1 << (i * D)) - 1)) { n = i; break; } return n * D; };
export default {
  id: 'freeze', lv: hard, near: 40, hold: 420, far: 300,
  name: { ru: 'Замри', en: 'Freeze' }, how: { ru: 'Держи — идёшь. Отпусти — замри', en: 'Hold to walk. Let go to freeze' },
  ink: { paper: '#f4f1e4', a: '#ff6a2b', b: '#4f8fd6', dark: '#16234a', low: [0, 0, 1], high: [0, 0.55, 0.9] },
  pal: ['#070b1f', '#152a52', '#6a4bd0'], acc: '#ffcf6b',
  init(s) { s.k = 0; s.n = 0; s.gt = 4; s.y = 0; s.p = []; s.w = 0; s.f = -96; s.cb = 0; s.id = 0; s.o = [{ n: 0, y: 6, g: 0, x: 1 }]; while (s.o.length < 9) next(s); s.bi = 28; sleep(s); s.q = 90; },
  step(s, h) {
    const k = hard(s), v = mix(0.5, 0.7, k) * (s.c.sp ?? 1); s.w = ((s.w << 1) | h) & 0xfffffff; if (h) s.y += v; let moving = h ? 0 : -1; for (let i = 0; i < s.p.length; i++) if ((s.w >> ((i + 1) * D)) & 1) { s.p[i].y += v; moving = i + 1; }
    // люди у дверей встают в хвост, ворота забирают всех
    for (const q of s.o) { if (q.d) continue; if (q.g) { if (s.y > q.y) { q.d = 1; s.k++; const n = s.p.length; if (n) { s.sc += n; for (const e of s.p) say(s, 'good1', 0, e.y); say(s, 'save', 0, q.y, n); } s.p = []; } } else if (s.y - (s.p.length + 1) * GAP >= q.y && s.p.length < MAX) { q.d = 1; s.k++; s.sc++; s.p.push({ n: q.n, y: q.y, x: q.x, a: s.t }); say(s, 'join', q.x, q.y, s.p.length); } }
    while (s.o[1].y < s.y - 130) s.o.shift(); while (s.o.length < 10) next(s);
    // счёт исполина
    if (--s.q <= 0) { if (s.m === 0) { s.m = 1; s.b = 1; s.bi = Math.round(between(s, mix(25, 15, k), mix(31, 22, k)) / (s.c.sp ?? 1)); s.q = s.bi; s.fe = s.n > 16 && rnd(s) < 0.2 * k ? 1 : 0; say(s, 'count', 50, s.y, 1); }
      else if (s.m === 1) { if (s.b === 2 && s.fe) { sleep(s); say(s, 'yawn', 50, s.y); } else if (s.b < 3) { s.b++; s.q = s.bi; say(s, 'count', 50, s.y, s.b); } else { s.m = 2; s.b = 0; s.q = Math.round(between(s, 46, mix(80, 96, k))); s.op = s.t; const idle = s.w ? 0 : s.t - (s.lm ?? 0); say(s, 'eyes', 50, s.y); if (idle && idle < 11 + D * 2) { s.cb++; s.sc += 1; say(s, 'near', 50, s.y, s.cb); } else s.cb = 0; } }
      else { sleep(s); say(s, 'close', 50, s.y); } }
    if (moving >= 0) s.lm = s.t;
    if (s.m === 2 && s.t - s.op > 3 && moving >= 0 && moving <= s.p.length) { s.dead = 1; s.who = moving; say(s, 'dead', moving ? s.p[moving - 1].x * 2 : 0, moving ? s.p[moving - 1].y : s.y, 0); return; }
    const last = s.p.length ? s.p[s.p.length - 1].y : s.y; s.f = Math.max(s.f + v * mix(0.36, 0.43, k), last - 78); if (s.f > last - 2) { s.dead = 1; s.who = s.p.length; say(s, 'dead', 0, last, 1); }
  },
  bot(s, m, k = 1) {
    if (s.m === 2) return { h: 0 }; if (s.m === 0) { m.c = 0; return { h: 1 }; }
    if (!m.c) { m.c = 1; const g = (m.q ??= { r: s.r ^ 777 }); m.e = k < 1 ? (rnd(g) < (1 - k) * 0.42 ? -8 - rnd(g) * 18 : 2 + rnd(g) * 12) : 7; }
    return { h: s.q + (3 - s.b) * s.bi > s.p.length * D + m.e ? 1 : 0 };
  },
  hand(s) { s.cb = 0; s.f = Math.min(s.f, (s.p.length ? s.p[s.p.length - 1].y : s.y) - 40); },
  cam: (s, H) => s.y - H * 0.42, at: (e, s) => [e.k === 'eyes' || e.k === 'count' ? 50 : path(e.y) + (e.x || 0) * 6, e.y],
  look(s, g, v) {
    const H = g.H, cy = v.cy, top = cy + H, open = s.m === 2 ? clamp((v.t - (v.ot ?? 0)) * 7, 0, 1) : 0; if (s.m !== 2) v.ot = v.t;
    const hs = (i, j) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return q - Math.floor(q); };
    // улица и дома
    for (let y = Math.floor(cy / 12) * 12 - 12; y < top + 12; y += 12) { const a = path(y), b = path(y + 12); g.quad(a - 19, y, a + 19, y, b + 19, y + 12, b - 19, y + 12, ink(0, 1, 0)); }
    for (let y = Math.floor(cy / 7) * 7; y < top; y += 7) { const x = path(y), i = Math.round(y / 7); for (let j = -2; j <= 2; j++) g.box(x + j * 7.4 + (i % 2) * 3.4, y, 6.4, 4.6, 1.6, hs(i, j) > 0.62 ? ink(0, 1, 0.3) : [0, 0, 0, 0]); }
    for (let i = Math.ceil(top / 30) + 1; i >= Math.floor(cy / 30) - 2; i--) for (const e of [-1, 1]) { const y = i * 30 + (e > 0 ? 13 : 0), x = path(y) + e * 34, w = 27, hgt = 25, c = hsl(222 + hs(i, e) * 46, 0.42, 0.21); g.box(x, y, w, hgt, 2, c, 0, 0, 0, hsl(232, 0.5, 0.11)); g.box(x, y + hgt * 0.5, w + 3, 7, 3, col('#dbe8ff'), 0, 0.05, 3, col('#9fb6e6')); g.box(x + 6, y + hgt * 0.5 + 6, 4, 8, 1, hsl(232, 0.4, 0.2)); g.box(x + 6, y + hgt * 0.5 + 10, 5, 2, 1, col('#dbe8ff'));
      for (const wx of [-7, 0, 7]) for (const wy of [-5, 5]) { const on = hs(i * 3 + wx, e * 5 + wy) > 0.45; g.box(x + wx, y + wy - 2, 3.8, 5, 0.8, on ? col('#ffd27a') : hsl(228, 0.5, 0.13), 0, on ? 0.34 : 0, 5, on ? col('#ff9f45') : undefined); } }
    for (let y = Math.floor(cy / 46) * 46; y < top; y += 46) for (const e of [-1, 1]) { const x = path(y) + e * 19.5; g.dot(x, y + 9, 1.7, col('#ffe3a0'), 0.55, 10, col('#ffad4a')); g.box(x, y + 3.5, 0.9, 10, 0.4, hsl(228, 0.3, 0.3)); g.dot(x, y + 2, 13, [1, 0.75, 0.35, 0.05]); }
    // ворота и люди у дверей
    for (const q of s.o) { const x = path(q.y); if (q.y > top + 20) continue; if (q.g) { const a = q.d ? 0.35 : 1; g.box(x, q.y, 38, 5, 1, al(col('#ffcf6b'), 0.18 * a), 0, 0.3 * a, 12); for (const e of [-1, 1]) { g.box(x + e * 20, q.y + 6, 6, 24, 1.6, col('#8a6a3c'), 0, 0, 0, col('#4f3a22')); g.dot(x + e * 20, q.y + 20, 2.6, col('#ffe7ae'), 0.8 * a, 10, col('#ffb33d')); } g.box(x, q.y + 19, 42, 4, 2, col('#a88247'), 0, 0.2 * a, 6, col('#6b4e28')); for (let j = -3; j <= 3; j++) g.dot(x + j * 5, q.y + 15.5 - Math.abs(j) * -0.3, 0.8, hsl(j * 50 + 40, 1, 0.7), 0.5 * a, 3); } else if (!q.d) man(g, x + q.x * 13.5, q.y, q.n, 0, v.t, 1); }
    // хвост и герой
    const red = s.dead && v.since > 0.05; for (let i = s.p.length - 1; i >= 0; i--) { const q = s.p[i], mv = (s.w >> ((i + 1) * D)) & 1, u = clamp((s.t - q.a) / 22, 0, 1), x = path(q.y) + q.x * 13.5 * (1 - u) + Math.sin(q.n * 2.3) * 1.6; man(g, x, q.y, q.n, mv && !s.dead, v.t, 1, s.dead && s.who === i + 1); }
    const hx = path(s.y); if (s.h && !s.dead) for (let i = 1; i < 4; i++) g.dot(hx + Math.sin(i * 9 + s.y) * 1.5, s.y - 3 - i * 2, 0.7, [1, 1, 1, 0.2 / i]); g.dot(hx, s.y, 17, [1, 0.8, 0.42, 0.07]); v.hero(g, hx, s.y + (s.h ? Math.abs(Math.sin(v.t * 13)) * 1.3 : 0), 3.5, s.h ? Math.sin(v.t * 13) * 0.16 : 0);
    // холод снизу
    const f = s.f; g.quad(-5, f - 90, 105, f - 90, 105, f - 4, -5, f - 4, [0.75, 0.9, 1, 0.9], [0.75, 0.9, 1, 0.5]); for (let j = 0; j < 12; j++) { const x = j * 9.4 - 2, y = f - 4 + Math.sin(v.t * 1.3 + j * 1.9) * 2.4; g.dot(x, y, 8.5, [0.8, 0.92, 1, 0.3], 0.06, 6); }
    // исполин
    const gy = top - H * 0.3, br = Math.sin(v.t * 1.5) * 0.7, st = ink(0, 0, 0.3), dk = ink(0, 0, 0.62), shake = s.m === 1 ? Math.sin(v.t * 60) * 0.25 * s.b : 0, x0 = 50 + shake;
    if (open) for (const e of [-1, 1]) { const ex = x0 + e * 13; g.quad(ex - 3, gy - 2, ex + 3, gy - 2, 50 + e * 13 + 44, cy - 10, 50 + e * 13 - 44, cy - 10, [1, 0.42, 0.25, 0.42 * open], [1, 0.3, 0.2, 0.05 * open]); }
    g.box(x0, gy + H * 0.2 + br, 110, H * 0.28, 18, ink(0, 0, 1)); g.box(x0, gy + 6.4 + br, 60.5, 52.5, 16, ink(0, 0, 1)); g.box(x0, gy + 7 + br, 58, 50, 15, st, 0, 0.1, 10, dk); g.box(x0, gy + 27 + br, 46, 9, 4, col('#dbe8ff'), 0, 0, 0, col('#9fb6e6')); g.box(x0, gy + 8 + br, 52, 7, 3, ink(0, 0, 0.62)); g.box(x0, gy - 5 + br, 9, 16, 3, ink(0, 0, 0), 0, 0, 0, ink(0, 0, 0.62)); g.box(x0, gy - 15 + br, 24, 2.2, 1, col('#1b2440'));
    for (const [a, b, c] of [[-22, 14, 9], [20, -7, 7], [-15, -12, 6]]) g.box(x0 + a, gy + b + br, c, c * 0.5, 1.5, ink(0, 0.7, 0.3));
    for (const e of [-1, 1]) { const ex = x0 + e * 13, ey = gy + 1.5 + br; g.box(ex, ey, 13, 8, 3.5, col('#141b33')); if (open) { g.dot(ex, ey, 3.4 * open + 0.4, [1, 0.95, 0.7, 1], 1.1, 14, col('#ff5a36')); g.dot(ex, ey, 1.2, col('#3b0d08')); } else { const t = s.m === 1 ? s.b * 0.5 : 0; g.box(ex, ey - 2.6 + t, 10, 0.9 + t, 0.5, s.m === 1 ? col('#ff8a4a') : col('#56658c'), 0, s.m === 1 ? 0.3 * s.b : 0, 5); } }
    for (let i = 0; i < 3; i++) { const on = s.m === 2 || s.b > i; g.dot(x0 + (i - 1) * 11, gy + 16.5 + br, on ? 2.9 : 2.1, on ? (s.m === 2 ? col('#ff5a36') : col('#ffd24d')) : col('#232d4d'), on ? 0.9 : 0, 8); }
    if (s.m === 0 && !s.dead) for (let i = 0; i < 3; i++) { const u = (v.t * 0.4 + i / 3) % 1; g.box(x0 + 24 + u * 9 + Math.sin(u * 9) * 2, gy + 20 + u * 14, 2.4 + u * 2, 0.7, 0.3, [1, 1, 1, 0.6 * (1 - u)], -0.6); }
    for (let i = 0; i < 30; i++) { const u = (i * 0.137 + v.t * (0.05 + (i % 5) * 0.012)) % 1, x = (i * 37.3 + Math.sin(v.t + i) * 4) % 104; g.dot(x, top - u * (H + 6), 0.35 + (i % 3) * 0.2, [1, 1, 1, 0.5]); } void red; void lerp;
  },
};
function man(g, x, y, n, mv, t, a = 1, bad = 0) { const b = mv ? Math.abs(Math.sin(t * 13 + n)) * 1.2 : 0, c = bad ? ink(1, 0, 0) : [ink(1, 0, 0), ink(0, 0, 0), ink(0.5, 0, 0)][n % 3], d = c, r = mv ? Math.sin(t * 13 + n) * 0.12 : 0; g.box(x, y + b, 5.8, 6.8, 2.4, ink(0, 0, 1), r); g.dot(x, y + 3.9 + b, 2.8, ink(0, 0, 1)); g.box(x, y + b, 4.4, 5.4, 2, al(c, a), r, bad ? 0.9 : 0.08, 6, d); g.dot(x, y + 3.9 + b, 2, col('#ffe0c2'), 0, 0, col('#f0b98f')); g.box(x, y + 5.3 + b, 3.8, 1.5, 0.7, c); g.box(x, y + 2.2 + b, 3.9, 1.1, 0.5, [1, 1, 1, 0.75]); g.dot(x + 2.8, y + 0.2 + b, 0.95, col('#fff0b8'), 0.7, 5, col('#ffb33d')); }
