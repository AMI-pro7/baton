// Волна: держишь — летишь вправо, отпустил — влево. Ущелье петляет и сужается.
import { rnd, between, clamp, mix, smooth } from '../math.js';
import { say } from '../core.js';
import { hsl, al, lerp, col, ink } from '../gl.js';
const GAP = 42, r = 2.1;
const hard = (s) => clamp((s.c.d ?? 0) + s.n / 110, 0, 1);
function node(s) {
  const k = hard(s), p = s.o[s.o.length - 1]; s.n++;
  const far = mix(13, 25, k), side = rnd(s) < 0.5 ? -1 : 1; let c = p.c + side * between(s, far * 0.45, far); if (c < 24 || c > 76) c = p.c - (c - p.c); c = clamp(c, 24, 76);
  let w = mix(46, 29, k) * between(s, 0.92, 1.08), b = 0;
  if (s.n > 8 && !p.b && rnd(s) < mix(0.14, 0.34, k) * (s.c.blk ?? 1)) { b = between(s, 4.5, 6.5); w = Math.max(w + 15, 47); c = clamp(c, 30, 70); }
  s.o.push({ y: p.y + GAP, c, w, b });
  const g = rnd(s); if (!b && g < 0.5) s.g.push({ y: p.y + GAP, x: c + between(s, -0.25, 0.25) * w, a: 1 });
}
// Центр и ширина ущелья на высоте y
export function way(s, y) {
  let i = 0; while (i < s.o.length - 2 && s.o[i + 1].y <= y) i++;
  const a = s.o[i], b = s.o[i + 1] ?? a, u = smooth(clamp((y - a.y) / GAP, 0, 1));
  return [mix(a.c, b.c, u), mix(a.w, b.w, u)];
}
export default {
  id: 'wave', lv: hard, near: 55, hold: 330,
  name: { ru: 'Волна', en: 'Wave' }, how: { ru: 'Держи, чтобы лететь вправо', en: 'Hold to fly right' },
  ink: { paper: '#f4f6ef', a: '#ff5d2e', b: '#0fa3b1', dark: '#0c2d48', low: [0, 0.88, 0], high: [0, 0.3, 0] },
  pal: ['#070b2a', '#1b1470', '#0c6f9c'], acc: '#4df3ff',
  init(s) { s.x = 50; s.v = 0; s.y = 0; s.n = 0; s.b = 0; s.nr = 0; s.cb = 0; s.o = [{ y: -GAP, c: 50, w: 56, b: 0 }, { y: 0, c: 50, w: 52, b: 0 }, { y: GAP, c: 50, w: 48, b: 0 }]; s.g = []; while (s.o.length < 9) node(s); },
  step(s, h) {
    const k = hard(s), sp = mix(0.82, 1.2, k) * (s.c.sp ?? 1), V = sp * 0.98;
    s.v += ((h ? V : -V) - s.v) * 0.17; s.x += s.v; s.y += sp; s.sp = sp;
    while (s.o[2].y < s.y - 80) s.o.shift(); while (s.o[s.o.length - 1].y < s.y + 260) node(s);
    const [c, w] = way(s, s.y), d = w / 2 - Math.abs(s.x - c) - r; let hit = d < 0;
    for (const q of s.o) if (q.b) { const a = s.x - q.c, e = s.y - q.y, l = a * a + e * e, R = q.b + r; if (l < R * R) hit = true; else if (l < (R + 3) * (R + 3)) s.nr = 2; }
    if (d < 2.6 && !hit) s.nr = 2; else if (s.nr && --s.nr === 0) { s.cb++; s.b += 1; say(s, 'near', s.x, s.y, s.cb); }
    for (const q of s.g) if (q.a) { const a = s.x - q.x, e = s.y - q.y; if (a * a + e * e < 46) { q.a = 0; s.b += 3; say(s, 'gem', q.x, q.y, 3); } }
    if (s.g.length && s.g[0].y < s.y - 80) s.g.shift();
    const sc = Math.floor(s.y / GAP) + s.b; if (sc > s.sc) { s.sc = sc; if (Math.floor(s.y / GAP) !== Math.floor((s.y - sp) / GAP)) say(s, 'tick', s.x, s.y, sc); }
    if (hit) { s.dead = 1; say(s, 'dead', s.x, s.y); }
  },
  bot(s, m, k = 1) {
    m.w = (m.w ?? 0) - 1; if (m.z > 0) m.z--; if (k < 1 && !m.z && rnd(m.q ??= { r: s.r ^ 77 }) < (1 - k) * 0.02) m.z = 26;
    if (m.w > 0 || m.z > 0) return { h: m.h ?? 0 }; m.w = 3;
    const y = s.y + s.sp * 15 || s.y, [c, w] = way(s, y); let to = c;
    const q = s.o.find((q) => q.b && q.y > s.y - q.b - 3 && q.y < s.y + 62); if (q) { const [cc, ww] = way(s, q.y), sd = s.x + s.v * 6 > q.c ? 1 : -1, e = (q.b + ww / 2) / 2; to = cc + sd * e; if (q.y - s.y > 40) to = mix(c, to, 0.6); }
    const e = to - s.x - s.v * 7; m.h = e > (m.h ? -1.2 : 1.2) ? 1 : 0; return { h: m.h };
  },
  hand(s) { s.cb = 0; },
  track: (s) => [s.x, s.y], cam: (s, H) => s.y - H * 0.4,
  look(s, g, v) {
    const cy = v.cy, H = g.H, hue = 190 + s.y * 0.05, e1 = ink(0, 0, 0), e2 = ink(1, 0, 0);
    for (let i = 0; i < 7; i++) { const y = Math.floor(cy / 60) * 60 + i * 40 + 11; g.line(50 + Math.sin(y * 7.1) * 46, y - 9, 50 + Math.sin(y * 7.1) * 46, y + 9, 0.35, hsl(hue, 0.9, 0.8, 0.16)); }
    const y0 = cy - 6, n = 46, st = (H + 12) / n; let L, R;
    const c1 = ink(0, 0, 1), c2 = ink(0, 0, 1);
    for (let i = 0; i <= n; i++) { const y = y0 + i * st, [c, w] = way(s, y), l = c - w / 2, r2 = c + w / 2; if (L != null) { g.quad(-60, y - st, L, y - st, l, y, -60, y, c1); g.quad(160, y - st, R, y - st, r2, y, 160, y, c1); g.quad(L - 7, y - st, L, y - st, l, y, l - 7, y, c2); g.quad(R + 7, y - st, R, y - st, r2, y, r2 + 7, y, c2); } L = l; R = r2; }
    L = null; for (let i = 0; i <= n; i++) { const y = y0 + i * st, [c, w] = way(s, y), l = c - w / 2, r2 = c + w / 2; if (L != null) { const q = i % 2 ? e1 : e2; g.line(L, y - st, l, y, 1, q, 0.34, 4.5); g.line(R, y - st, r2, y, 1, q, 0.34, 4.5); } L = l; R = r2; }
    for (const q of s.o) if (q.b) { const a = v.t * 1.4 + q.y; g.star(q.c, q.y, q.b * 1.12, 5, ink(1, 0, 0), a); g.star(q.c, q.y, q.b * 0.55, 5, ink(0, 0, 1), a); }
    for (const q of s.g) if (q.a) { const z = 1 + Math.sin(v.t * 5 + q.y) * 0.12; g.box(q.x, q.y, 4.2 * z, 4.2 * z, 0.9, col('#ffe27a'), Math.PI / 4 + Math.sin(v.t * 2) * 0.2, 0.6, 5, col('#ffb02e')); }
    v.trail(g, 2.6); v.hero(g, s.x + s.v * v.f, s.y + s.sp * v.f, r * 1.5);
  },
};
