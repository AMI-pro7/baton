// Занос: машина летит по ленте дороги над облаками, каждое касание — поворот с заносом.
import { rnd, between, clamp, mix } from '../math.js';
import { say } from '../core.js';
import { hsl, al, col, ink } from '../gl.js';
const Q = 0.7071067811865476, hard = (s) => clamp((s.c.d ?? 0) + Math.max(0, s.n - 14) / 130, 0, 1), LEAD = 10.6;
function bend(s) {
  const k = hard(s), p = s.o[s.o.length - 1]; s.n++; const d = -p.d, room = d > 0 ? 88 - p.x : p.x - 12;
  let l = between(s, mix(42, 24, k), mix(64, 47, k)); l = clamp(l, 17, Math.max(room / Q, 17));
  const w = mix(21, 10, k) * (s.c.nar ?? 1); s.o.push({ x: p.x + d * Q * l, y: p.y + Q * l, d, w, n: s.n });
  if (rnd(s) < 0.55) { const u = between(s, 0.35, 0.7); s.g.push({ x: p.x + d * Q * l * u, y: p.y + Q * l * u, a: 1 }); }
}
// На каком расстоянии от середины дороги точка и какой это отрезок
function off(s, x, y) { let b = 1e9, j = 0; for (let i = 1; i < s.o.length; i++) { const a = s.o[i - 1], c = s.o[i]; if (a.y > y + 14) break; const dx = c.x - a.x, dy = c.y - a.y, u = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy), 0, 1), ex = x - a.x - dx * u, ey = y - a.y - dy * u, q = Math.sqrt(ex * ex + ey * ey) - c.w / 2; if (q < b) { b = q; j = i; } } return [b, j]; }
export default {
  id: 'drift', lv: hard, near: 50, hold: 360,
  name: { ru: 'Занос', en: 'Drift' }, how: { ru: 'Коснись на повороте', en: 'Tap at every turn' },
  ink: { paper: '#fff8e7', a: '#e4572e', b: '#f3a712', dark: '#29335c', low: [0, 0.34, 0], high: [0, 0.34, 0] },
  pal: ['#0b1030', '#3a1550', '#ff6a3d'], acc: '#ffb13d',
  init(s) { s.n = 0; s.g = []; s.o = [{ x: 30, y: -24, d: 1, w: 21, n: 0 }, { x: 62, y: 8, d: 1, w: 21, n: 0 }]; while (s.o.length < 12) bend(s); s.x = 40; s.y = -14; s.d = 1; s.hx = Q; s.hy = Q; s.vx = Q; s.vy = Q; s.cb = 0; s.k = 0; },
  step(s, h, d) {
    const sp = mix(0.56, 1.2, hard(s)) * (s.c.sp ?? 1); s.sp = sp;
    if (d) { s.d = -s.d; say(s, 'turn', s.x, s.y, s.d); }
    let ax = s.hx + (s.d * Q - s.hx) * 0.24, ay = s.hy + (Q * 1.0 - s.hy) * 0.24, l = Math.sqrt(ax * ax + ay * ay); s.hx = ax / l; s.hy = ay / l;
    ax = s.vx + (s.hx - s.vx) * 0.16; ay = s.vy + (s.hy - s.vy) * 0.16; l = Math.sqrt(ax * ax + ay * ay); s.vx = ax / l; s.vy = ay / l; s.x += s.vx * sp; s.y += s.vy * sp;
    const [o, j] = off(s, s.x, s.y), n = s.o[j].n;
    if (n > s.k) { s.sc += n - s.k; s.k = n; const c = s.o[j - 1], dx = s.x - c.x, dy = s.y - c.y; say(s, 'tick', s.x, s.y, s.sc); if (Math.abs(o + s.o[j].w / 2) < 1.5 && dx * dx + dy * dy < 400) { s.cb++; say(s, 'good', s.x, s.y, s.cb); if (s.cb > 1) s.sc++; } else s.cb = 0; }
    for (const q of s.g) if (q.a) { const a = s.x - q.x, e = s.y - q.y; if (a * a + e * e < 30) { q.a = 0; s.sc += 2; say(s, 'gem', q.x, q.y, 2); } }
    if (s.g.length && s.g[0].y < s.y - 90) s.g.shift(); while (s.o[2].y < s.y - 90) s.o.shift(); while (s.o[s.o.length - 1].y < s.y + 230) bend(s);
    if (o > 0.6) { s.dead = 1; say(s, 'dead', s.x, s.y, 1); }
  },
  bot(s, m, k = 1) {
    if (m.h) { m.h = 0; return { h: 0 }; }
    const q2 = (m.q ??= { r: s.r ^ 4242 }); let c = null; for (let i = 1; i < s.o.length - 1; i++) if (s.o[i].n >= s.k && s.o[i].d === s.d && s.o[i + 1].d !== s.d) { c = s.o[i]; break; }
    if (!c) return { h: 0 }; if (m.n !== c.n) { m.n = c.n; m.e = k < 1 && rnd(q2) < (1 - k) * 0.35 ? (rnd(q2) < 0.5 ? -9 : 10) : (rnd(q2) - 0.5) * 2.4; }
    const along = (c.x - s.x) * s.d * Q + (c.y - s.y) * Q; if (along < LEAD * s.sp - m.e) { m.h = 1; m.n = null; return { h: 1 }; } return { h: 0 };
  },
  hand(s) { s.cb = 0; },
  track: (s) => [s.x - s.hx * 2.2, s.y - s.hy * 2.2], cam: (s, H) => s.y - H * 0.38,
  look(s, g, v) {
    const T = 7, top = ink(0, 0, 1), edge = ink(0, 0, 0); let last = s.o.length - 1; while (last > 1 && s.o[last - 1].y > v.cy + g.H + 20) last--;
    for (let i = 0; i < 9; i++) { const y = Math.floor(v.cy * 0.5 / 50) * 50 + i * 36 + v.cy * 0.5, x = 50 + Math.sin(i * 9.7 + Math.floor(v.cy * 0.5 / 50) * 3.1) * 50; g.box(x, y, 46, 7, 3.5, ink(0, 0.6, 0)); }
    for (let i = last; i > 0; i--) { const a = s.o[i - 1], b = s.o[i], r = b.w / 2, old = b.y < s.y - 26 ? clamp((s.y - 26 - b.y) / 30, 0, 1) : 0, dy = -old * old * 46; g.line(a.x, a.y - T + dy, b.x, b.y - T + dy, b.w + 0.4, ink(0, 0, 1, 1 - old * 0.8)); g.line(a.x, a.y - T * 0.5 + dy, b.x, b.y - T * 0.5 + dy, b.w + 0.3, ink(1, 0, 0, 1 - old * 0.8)); }
    for (let i = last; i > 0; i--) { const a = s.o[i - 1], b = s.o[i], old = b.y < s.y - 26 ? clamp((s.y - 26 - b.y) / 30, 0, 1) : 0, dy = -old * old * 46; g.line(a.x, a.y + dy, b.x, b.y + dy, b.w, al(edge, 1 - old), 0.16 * (1 - old), 4); }
    for (let i = last; i > 0; i--) { const a = s.o[i - 1], b = s.o[i], old = b.y < s.y - 26 ? clamp((s.y - 26 - b.y) / 30, 0, 1) : 0, dy = -old * old * 46; g.line(a.x, a.y + dy, b.x, b.y + dy, b.w - 1.1, al(top, 1 - old)); }
    for (let i = last; i > 0; i--) { const a = s.o[i - 1], b = s.o[i]; if (b.y < s.y - 30) continue; const l = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / l, uy = (b.y - a.y) / l; for (let t = 5; t < l - 3; t += 6) g.line(a.x + ux * t, a.y + uy * t, a.x + ux * (t + 2.4), a.y + uy * (t + 2.4), 0.5, ink(0, 0, 0)); }
    for (const q of s.g) if (q.a) g.box(q.x, q.y + Math.sin(v.t * 4 + q.y) * 0.5, 3.8, 3.8, 0.9, col('#ffe27a'), Math.PI / 4, 0.6, 5, col('#ffb02e'));
    v.skid(g, s); const a = Math.atan2(-s.hx, s.hy), c = v.skin; const at = (f, r) => [s.x + s.hx * f + s.hy * r, s.y + s.hy * f - s.hx * r]; const [lx, ly] = at(9, 0);
    g.star(lx, ly, 8, 1, [1, 0.95, 0.7, 0.13], Math.atan2(s.hy, s.hx)); g.box(s.x, s.y - 1.1, 6.6, 11.6, 2.4, [0, 0, 0, 0.35], a); g.box(s.x, s.y, 6.3, 11.3, 2.4, c.a, a, 0.42, 7, c.b); const [wx, wy] = at(0.9, 0), [rx, ry] = at(-2.3, 0); g.box(wx, wy, 4.9, 2.5, 0.9, [0.05, 0.07, 0.16, 0.92], a); g.box(rx, ry, 4.6, 1.6, 0.6, [0.05, 0.07, 0.16, 0.85], a);
    for (const e of [-2, 2]) { const [x, y] = at(5.1, e), [p, q] = at(-5.3, e); g.dot(x, y, 0.55, [1, 1, 0.85, 1], 0.8, 2.5); g.dot(p, q, 0.5, [1, 0.25, 0.3, 1], 0.8, 2.5); }
  },
};
