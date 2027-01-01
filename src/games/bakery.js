// Пекарня: роняй выпечку в корзину, две одинаковые слипаются в ту, что больше. Выше черты нельзя.
import { rnd, clamp } from '../math.js';
import { say } from '../core.js';
import { hsl, al, col, lerp, ink } from '../gl.js';
export const R = [4.3, 5.8, 7.6, 9.6, 11.8, 14.2, 16.8, 19.6, 22.6, 26], L = 7, W = 93, TOP = 112, DROP = 126, WAIT = 30;
const KIND = [['#ffe9b8', '#f2c46d'], ['#ffb3c7', '#ff6f9c'], ['#b9f2c4', '#4fcf8a'], ['#ffd1a1', '#f58b3c'], ['#c9c2ff', '#7d6bff'], ['#a7ecff', '#27b7e8'], ['#ffe27a', '#ffad1f'], ['#ff9d9d', '#ef4463'], ['#e3b78c', '#9c5a2b'], ['#fff3d6', '#e0a448']];
const pick = (s) => Math.floor(rnd(s) * Math.min(5, 3 + s.nd / 12));
export default {
  id: 'bakery', drag: 1, lv: (s) => clamp(s.top / TOP, 0, 1), near: 180, hold: 1500, far: 1500, each: 60, calm: 1,
  name: { ru: 'Пекарня', en: 'Bakery' }, how: { ru: 'Веди и отпусти: одинаковые слипаются', en: 'Aim and release: equal buns merge' },
  keep: ['a'], // какая булка в руке: номер
  ink: { paper: '#fff6e3', a: '#e63946', b: '#f4a300', dark: '#3a1f14', low: [0, 0.42, 0], high: [0, 0.42, 0] },
  pal: ['#3a1d4f', '#f08a5d', '#ffd9a0'], acc: '#ffcf70',
  init(s) { s.o = []; s.nd = 0; s.x = 50; s.w = 0; s.hot = 0; s.cb = 0; s.ct = 0; s.top = 0; s.a = pick(s); s.b = pick(s); s.id = 0; for (let i = 0; i < (s.c.pre ?? 0); i++) { const k = Math.floor(rnd(s) * 5); s.o.push({ x: 12 + rnd(s) * 76, y: 12 + i * 7, vx: 0, vy: 0, k, a: 30, i: ++s.id, q: 0 }); } },
  step(s, h, d, dx, u) {
    const r = R[s.a]; s.x = clamp(s.x + dx / 4, L + r + 0.2, W - r - 0.2); if (s.w > 0) s.w--; if (s.ct > 0 && --s.ct === 0) s.cb = 0;
    if (u && !s.w) { s.o.push({ x: s.x, y: DROP, vx: 0, vy: -0.5, k: s.a, a: 0, i: ++s.id, q: 0 }); s.a = s.b; s.b = pick(s); s.nd++; s.w = WAIT; say(s, 'drop', s.x, DROP, s.a); }
    const o = s.o, n = o.length; for (const b of o) { b.a++; b.vy -= 0.062; b.vx *= 0.992; b.vy *= 0.996; b.x += b.vx; b.y += b.vy; }
    let dead = null;
    for (let it = 0; it < 5; it++) {
      for (let i = 0; i < n; i++) { const p = o[i]; if (p.k < 0) continue; const ri = R[p.k];
        for (let j = i + 1; j < n; j++) { const q = o[j]; if (q.k < 0) continue; const rr = ri + R[q.k], x = q.x - p.x, y = q.y - p.y; if (x > rr || x < -rr || y > rr || y < -rr) continue; const dd = x * x + y * y; if (dd >= rr * rr) continue;
          if (p.k === q.k && p.k < R.length - 1 && p.a > 4 && q.a > 4) { const a = p.a > q.a ? p : q, b = a === p ? q : p; a.x = (p.x + q.x) / 2; a.y = (p.y + q.y) / 2; a.vx = (p.vx + q.vx) / 2; a.vy = (p.vy + q.vy) / 2 + 0.25; a.k++; a.a = 3; b.k = -1; s.cb++; s.ct = 50; s.sc += (a.k * (a.k + 1)) / 2 + (s.cb > 2 ? s.cb - 2 : 0); say(s, 'merge', a.x, a.y, a.k); if (s.cb > 1) say(s, 'combo', a.x, a.y, s.cb); if (b === p) break; continue; }
          const l = Math.sqrt(dd) || 0.01, nx = x / l, ny = y / l, mp = ri * ri, mq = R[q.k] * R[q.k], t = mp + mq, c = (rr - l) * 0.55, a = mq / t, b = mp / t; p.x -= nx * c * a; p.y -= ny * c * a; q.x += nx * c * b; q.y += ny * c * b;
          const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (v < 0) { const im = v * 1.12; p.vx += nx * im * a; p.vy += ny * im * a; q.vx -= nx * im * b; q.vy -= ny * im * b; const tx = -ny, ty = nx, vt = ((q.vx - p.vx) * tx + (q.vy - p.vy) * ty) * 0.06; p.vx += tx * vt * a; p.vy += ty * vt * a; q.vx -= tx * vt * b; q.vy -= ty * vt * b; } }
        if (p.k < 0) continue; if (p.x < L + ri) { p.x = L + ri; if (p.vx < 0) p.vx *= -0.2; } if (p.x > W - ri) { p.x = W - ri; if (p.vx > 0) p.vx *= -0.2; } if (p.y < ri) { p.y = ri; if (p.vy < 0) { if (p.vy < -0.9 && it === 0) say(s, 'thud', p.x, 0, p.k); p.vy *= -0.12; } p.vx *= 0.97; } } }
    if (o.some((b) => b.k < 0)) s.o = o.filter((b) => b.k >= 0);
    let over = 0, top = 0; for (const b of s.o) { const y = b.y + R[b.k]; b.q += b.vx * 0.06; if (b.a > 40) { if (y > top) top = y; if (y > TOP) over = 1; } } s.top = top; s.hot = over ? s.hot + 1 : Math.max(0, s.hot - 3);
    if (s.hot > 110) { s.dead = 1; say(s, 'dead', 50, TOP); }
  },
  bot(s, m, k = 1) {
    if (s.w > 0) { m.to = null; return { h: 1, dx: 0 }; } const g = (m.q ??= { r: s.r ^ 9 });
    if (m.to == null) { const r = R[s.a]; let best = -1e9; for (let i = 0; i <= 22; i++) { const x = L + r + 0.5 + (W - L - 2 * r - 1) * (i / 22); let y = r, on = null; for (const b of s.o) { const e = Math.abs(b.x - x), rr = r + R[b.k]; if (e < rr) { const t = b.y + Math.sqrt(rr * rr - e * e); if (t > y) { y = t; on = b; } } } let v = -(y + r) * 0.9 + (on ? (on.k === s.a ? 70 : on.k === s.a + 1 ? 16 : on.k < s.a ? -22 : 4) : 6) + (rnd(g) - 0.5) * (1 - k) * 90 - Math.abs(x - s.x) * 0.02; if (v > best) { best = v; m.to = x; } } m.h = 10; }
    const e = m.to - s.x; if (Math.abs(e) > 0.3) return { h: 1, dx: Math.round(clamp(e * 0.2, -3, 3) * 4) || (e > 0 ? 1 : -1) }; if (m.h-- > 0) return { h: 1, dx: 0 }; return { h: 0, dx: 0 };
  },
  // Подхватил полную корзину — три верхние крошки сразу съедены, чтобы было куда ронять.
  hand(s) { const t = s.o.filter((b) => b.k < 4).sort((a, b) => b.y - a.y).slice(0, 3); for (const b of t) say(s, 'eat', b.x, b.y, b.k); s.o = s.o.filter((b) => !t.includes(b)); s.hot = 0; s.w = 8; s.h = 0; },
  cam: () => -52,
  bun(g, x, y, r, k, q = 0, a = 1, t = 0) {
    const [c, d] = KIND[k], A = col(c, a), B = col(d, a), sh = [0, 0, 0, 0.16 * a]; const at = (f, e) => { const z = f + q; return [x + Math.cos(z) * r * e, y + Math.sin(z) * r * e]; };
    g.dot(x, y, r + 0.9, ink(0, 0, 1, a)); g.dot(x, y, r, A, 0, 0, B); const D = al(lerp(B, [0.25, 0.08, 0.1], 0.35), a), W1 = [1, 1, 1, 0.75 * a];
    if (k === 0) { const p = at(0.6, 0.4), e = at(3.4, 0.35); g.dot(...p, r * 0.16, D); g.dot(...e, r * 0.13, D); }
    if (k === 1) { g.ring(x, y, r * 0.98, r * 0.62, al(col('#ff8fb4'), a)); g.dot(x, y, r * 0.34, al(col('#5b2346'), 0.55 * a)); for (let i = 0; i < 7; i++) { const p = at(i * 0.9, 0.67); g.box(...p, r * 0.2, r * 0.07, 1, i % 2 ? [1, 1, 1, a] : col('#ffe27a', a), i * 1.7 + q); } }
    if (k === 2) { for (let i = 0; i < 6; i++) { const p = at(i * 1.047, 0.56); g.dot(...p, r * 0.3, al(lerp(A, [1, 1, 1], 0.3), 0.55 * a)); } g.dot(x, y, r * 0.3, W1); }
    if (k === 3) { for (const e of [-0.42, 0, 0.42]) { const u = Math.cos(q + 0.6), w = Math.sin(q + 0.6); g.line(x - w * r * 0.55 + u * r * e, y + u * r * 0.55 + w * r * e, x + w * r * 0.55 + u * r * e, y - u * r * 0.55 + w * r * e, r * 0.13, al(D, 0.6 * a)); } }
    if (k === 4) { g.ring(x, y, r * 0.78, r * 0.12, W1); for (let i = 0; i < 5; i++) { const p = at(i * 1.257, 0.4); g.star(...p, r * 0.16, 5, col('#ffe27a', a), i + q); } }
    if (k === 5) { g.star(x, y, r * 0.8, 8, al(lerp(A, [1, 1, 1], 0.55), 0.8 * a), q); g.dot(x, y, r * 0.28, B); }
    if (k === 6) { for (const e of [-0.5, 0, 0.5]) for (const f of [0.78, -0.78]) { const u = Math.cos(q + f), w = Math.sin(q + f), l = Math.sqrt(1 - e * e) * 0.84; g.line(x - w * r * l + u * r * e, y + u * r * l + w * r * e, x + w * r * l + u * r * e, y - u * r * l + w * r * e, r * 0.075, al(D, 0.45 * a)); } g.ring(x, y, r, r * 0.13, al(D, 0.5 * a)); }
    if (k === 7) { g.dot(x, y, r * 0.74, W1, 0, 0, [1, 0.86, 0.88, 0.8 * a]); for (let i = 0; i < 6; i++) { const p = at(i * 1.047, 0.48); g.dot(...p, r * 0.15, col('#e5203f', a), 0, 0, col('#a80f2c', a)); } }
    if (k === 8) { for (const e of [-0.4, 0, 0.4]) { const u = Math.cos(q + 0.4), w = Math.sin(q + 0.4); g.line(x - w * r * 0.6 + u * r * e, y + u * r * 0.6 + w * r * e, x + w * r * 0.6 + u * r * e, y - u * r * 0.6 + w * r * e, r * 0.1, col('#ffe6bf', a)); } }
    if (k === 9) { g.star(x, y, r * 0.9, 12, col('#ffd24d', a), q + t * 0.3, 0.5, 8, col('#ff8a1f', a)); g.dot(x, y, r * 0.5, [1, 1, 1, 0.9 * a]); }
    if (k > 1 && k !== 8) { const E = r * 0.11, u = Math.cos(q), w = Math.sin(q); for (const e of [-0.24, 0.24]) g.dot(x + u * r * e - w * r * 0.02, y + w * r * e + u * r * 0.02, E, [0.16, 0.07, 0.14, a]); g.ring(x + w * r * 0.02, y - u * r * 0.02 - r * 0.0, r * 0.2, r * 0.055, [0.16, 0.07, 0.14, a], 0, 0, 0.5, q - Math.PI / 2); }
    g.dot(x - r * 0.34, y + r * 0.42, r * 0.2, [1, 1, 1, 0.3 * a]);
  },
  look(s, g, v) {
    const hot = clamp(s.hot / 110, 0, 1), near = clamp((s.top - TOP + 16) / 16, 0, 1); g.box(50, 60, 94, 132, 8.4, ink(0, 0, 1)); g.box(50, 60, 90, 128, 7, ink(0, 0, 0)); 
    for (let i = 0; i < 15; i++) g.box(10.5 + i * 5.64, TOP, 3, 0.6, 0.3, Math.max(hot, near) > 0.4 ? ink(1, 0, 0) : ink(0, 0, 0.3));
    for (const b of s.o) { const p = b.a < 14 ? 1 + Math.sin((b.a / 14) * Math.PI) * 0.16 : 1; this.bun(g, b.x + b.vx * v.f, b.y + b.vy * v.f, R[b.k] * p, b.k, b.q, 1, v.t); }
    if (!s.dead) { const r = R[s.a], rdy = 1 - s.w / WAIT; let y = r; for (const b of s.o) { const e = Math.abs(b.x - s.x), rr = r + R[b.k]; if (e < rr && b.a > 10) y = Math.max(y, b.y + Math.sqrt(rr * rr - e * e)); } for (let q = DROP - r - 2; q > y; q -= 4) g.dot(s.x, q, 0.6, ink(0, 0, 1)); this.bun(g, s.x, DROP + (1 - rdy) * 8, r * (0.4 + 0.6 * rdy), s.a, 0, rdy, v.t); g.box(88, DROP + 7, 15, 15, 5, ink(0, 0, 0)); this.bun(g, 88, DROP + 7, Math.min(R[s.b], 9) * 0.62, s.b, 0, 1, v.t); }
  },
};
