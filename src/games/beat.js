// Мелодия: шар скачет по плиткам в такт, палец ведёт его влево-вправо. Каждая плитка — нота.
import { rnd, between, clamp, mix, dsin } from '../math.js';
import { say } from '../core.js';
import { hsl, al, col, lerp } from '../gl.js';
const hard = (s) => clamp((s.c.d ?? 0) + s.n / 120, 0, 1);
function tile(s) {
  const k = hard(s), p = s.o[s.o.length - 1]; s.n++; const calm = s.n % 16 < 4; let x = p.x0 + (rnd(s) < 0.5 ? -1 : 1) * between(s, calm ? 4 : 10, calm ? 12 : mix(24, 36, k)); if (x < 16 || x > 84) x = p.x0 - (x - p.x0); x = clamp(x, 16, 84);
  s.note += Math.floor(between(s, -2, 3)); if (s.note < 0) s.note = 2; if (s.note > 9) s.note = 6;
  s.o.push({ k: s.n, x, x0: x, w: mix(25, 15.5, k), m: s.n > 24 && rnd(s) < mix(0.08, 0.4, k) * (s.c.mv ?? 1) ? between(s, 7, 13) : 0, ph: between(s, 0, 6), i: s.note, g: rnd(s) < 0.22 ? 1 : 0 });
}
export const period = (s) => s.P;
export default {
  id: 'beat', drag: 1, lv: (s) => clamp((s.c.d ?? 0) + s.k / 120, 0, 1), near: 42, hold: 380,
  name: { ru: 'Мелодия', en: 'Melody' }, how: { ru: 'Веди пальцем влево и вправо', en: 'Drag left and right' },
  ink: { paper: '#f7f5ec', a: '#ff3b6b', b: '#ffd000', dark: '#161616', low: [0, 1, 0], high: [0, 1, 0] },
  pal: ['#12042e', '#5b0f6e', '#ff4f9a'], acc: '#ff5fd2',
  init(s) { s.n = 0; s.note = 4; s.o = [{ k: 0, x: 50, x0: 50, w: 30, m: 0, ph: 0, i: 4, g: 0 }]; while (s.o.length < 14) tile(s); s.k = 0; s.p = 0; s.x = 50; s.P = 34; s.cb = 0; s.vx = 0; },
  step(s, h, d, dx) {
    const x = clamp(s.x + dx / 4, 3, 97); s.vx = x - s.x; s.x = x; for (const q of s.o) if (q.m) q.x = q.x0 + dsin(s.t * 0.03 + q.ph) * q.m;
    if (++s.p < s.P) return; s.p = 0; s.k++; const q = s.o.find((q) => q.k === s.k), e = Math.abs(s.x - q.x);
    if (e > q.w / 2 + 1.6) { s.dead = 1; say(s, 'dead', s.x, 0); return; }
    const good = e < q.w * 0.17; s.cb = good ? s.cb + 1 : 0; s.sc += 1 + (good && s.cb > 2 ? 1 : 0) + q.g * 2; q.hit = s.t; say(s, 'note', s.x, s.k, q.i); if (good) say(s, 'good', s.x, 0, s.cb); if (q.g) { say(s, 'gem', s.x, 0, 2); q.g = 0; }
    s.P = Math.round(mix(33, 21, hard({ c: s.c, n: s.k })) / (s.c.sp ?? 1)); while (s.o[0].k < s.k - 2) s.o.shift(); while (s.o.length < 15) tile(s);
  },
  bot(s, m, k = 1) {
    const q = s.o.find((q) => q.k === s.k + 1), g = (m.q ??= { r: s.r ^ 321 }); if (m.k !== q.k) { m.k = q.k; m.e = (rnd(g) - 0.5) * q.w * 0.3; if (k < 1 && rnd(g) < (1 - k) * 0.14) m.e = (rnd(g) < 0.5 ? -1 : 1) * q.w * 0.95; m.w = k < 1 ? 5 : 6; }
    if (m.w-- > 0) return { h: 1, dx: 0 }; const left = s.P - s.p, x = q.x0 + (q.m ? Math.sin((s.t + left) * 0.03 + q.ph) * q.m : 0) + m.e, v = clamp((x - s.x) * 0.24, -3.2, 3.2); return { h: 1, dx: Math.round(v * 4) };
  },
  hand(s) { s.cb = 0; },
  cam: () => 0, grid: 1,
  look(s, g, v) {
    const H = g.H, hz = H * 0.7, by = H * 0.3, u = (s.p + v.f) / s.P, z = s.k + u, hue = 290 + s.k * 1.6, pr = (x, d) => { const q = 1 / (1 + Math.max(d, -0.62) * 0.34); return [50 + (x - 50) * q, hz - (hz - by) * q, q]; };
    const pulse = Math.max(0, 1 - u * 2.2), sun = hsl(330 + Math.sin(s.k * 0.05) * 40, 1, 0.62);
    g.dot(50, hz + 9, 27 + pulse * 1.6, hsl(45, 1, 0.66), 0.32 + pulse * 0.2, 20, sun); for (let i = 0; i < 6; i++) { const y = hz + 1.5 + i * 3.9, w = 2 * Math.sqrt(Math.max(0, 29 * 29 - (y - hz - 9) ** 2)); g.box(50, y, w, 1.9 - i * 0.27, 0.1, hsl(hue + 6, 0.85, 0.2)); }
    g.quad(-20, hz, 120, hz, 120, -10, -20, -10, hsl(hue, 0.75, 0.2), hsl(hue + 20, 0.8, 0.06)); const gl = hsl(hue + 40, 1, 0.66);
    for (let i = -7; i <= 7; i++) { const a = pr(50 + i * 17, 30), b = pr(50 + i * 17, -0.6); g.line(a[0], a[1], b[0], b[1], 0.28, al(gl, 0.24)); } for (let i = 0; i < 16; i++) { const d = i - (z % 1), a = pr(50, d); if (d > -0.6) g.line(-10, a[1], 110, a[1], 0.15 + a[2] * 0.25, al(gl, 0.28 * Math.min(1, a[2] * 1.4))); }
    for (let i = s.o.length - 1; i >= 0; i--) { const q = s.o[i], d = q.k - z; if (d < -1.4 || d > 13) continue; const dz = 0.36, f = pr(q.x - q.w / 2, d + dz), F = pr(q.x + q.w / 2, d + dz), n = pr(q.x - q.w / 2, d - dz), N = pr(q.x + q.w / 2, d - dz), hit = q.hit ? clamp(1 - (s.t - q.hit) / 26, 0, 1) : 0, dn = q.hit ? (1 - hit) * 9 * n[2] : 0, a = clamp((13 - d) / 5, 0, 1) * (q.hit ? 0.35 + hit * 0.65 : 1), c = lerp(hsl(hue + 30 + q.i * 13, 1, 0.6), [1, 1, 1], hit * 0.8), t = 2.6 * n[2];
      g.quad(n[0], n[1] - dn, N[0], N[1] - dn, N[0], N[1] - t - dn, n[0], n[1] - t - dn, al(lerp(c, [0, 0, 0], 0.5), a), al(lerp(c, [0, 0, 0], 0.72), a)); g.quad(f[0], f[1] - dn, F[0], F[1] - dn, N[0], N[1] - dn, n[0], n[1] - dn, al(lerp(c, [0.1, 0, 0.2], 0.35), a), al(c, a));
      g.line(n[0], n[1] - dn, N[0], N[1] - dn, 0.9 * n[2], al([1, 1, 1], 0.85 * a), 0.45 * a, 5 * n[2]); const m = pr(q.x, d); g.box(m[0], m[1] - dn, q.w * 0.3 * m[2], 1 * m[2], 0.5, al([1, 1, 1], 0.5 * a)); if (q.g) { const y = m[1] + 7 * m[2]; g.box(m[0], y, 4.4 * m[2], 4.4 * m[2], 0.8 * m[2], col('#ffe27a', a), Math.PI / 4, 0.6 * a, 5 * m[2], col('#ffb02e', a)); } }
    if (!s.dead || v.since < 0.05) { const h = s.dead ? 0 : 4 * u * (1 - u) * mix(20, 26, hard(s)), b = pr(s.x, 0), sq = 1 + pulse * 0.16 * (u < 0.3 ? 1 : 0); g.box(b[0], b[1] + 0.4, 7 * (1 - h / 60), 2 * (1 - h / 60), 1, [0, 0, 0, 0.4 * (1 - h / 40)]); v.ghost(g, b[0], b[1] + 3.6 + h); v.hero(g, b[0], b[1] + 3.6 + h, 3.6 * sq); } else { const b = pr(s.x, 0), y = b[1] - v.since * v.since * 90; v.hero(g, b[0], y, 3.6); }
  },
};
