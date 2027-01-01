// Башня: этаж едет туда-сюда, коснулся — лёг. Лишнее отрезает. Точно пять раз подряд — этаж снова шире.
import { clamp, mix, dsin } from '../math.js';
import { say } from '../core.js';
import { hsl, al, col, lerp, ink } from '../gl.js';
const H = 7, FULL = 34, hard = (s) => clamp((s.c.d ?? 0) + s.sc / 70, 0, 1);
export const slide = (s) => dsin(s.p) * 46;
const next = (s) => { const b = s.o[s.o.length - 1]; s.ax = 1 - s.ax; s.p = (s.sc & 2 ? 1 : 0) * 3.141592653589793 - 1.5707963; s.w = b.w; s.d = b.d; s.v = mix(0.03, 0.058, hard(s)) * (s.c.sp ?? 1) * (1 + (s.sc % 7) * 0.02); };
export default {
  id: 'tower', lv: hard, near: 34, hold: 420,
  name: { ru: 'Башня', en: 'Tower' }, how: { ru: 'Коснись, когда этаж над башней', en: 'Tap when the floor is over the tower' },
  ink: { paper: '#fff7e6', a: '#f25c05', b: '#2a9d8f', dark: '#1f2a44', low: [0, 0.35, 0], high: [0, 0, 0] },
  pal: ['#2b1a5e', '#ff7a59', '#ffd27a'], acc: '#ffd24d',
  init(s) { const w = s.c.w ?? FULL; s.o = [{ x: 0, z: 0, w, d: w, n: 0 }]; s.ax = 0; s.cb = 0; s.cy = 0; s.p = 0; s.v = 0.03; s.w = w; s.d = w; next(s); },
  step(s, h, d) {
    s.p += s.v; s.cy += (s.sc * H - s.cy) * 0.09; const b = s.o[s.o.length - 1], q = slide(s), x = s.ax ? q + b.x : b.x, z = s.ax ? b.z : q + b.z;
    if (!d) return;
    const o = q, size = s.ax ? s.w : s.d, a = Math.abs(o), fit = 1.5; let n;
    if (a <= fit) { s.cb++; let w = s.w, e = s.d; if (s.cb % 5 === 0) { w = Math.min(FULL, w + 4); e = Math.min(FULL, e + 4); say(s, 'grow', b.x, s.sc * H, s.cb); } n = { x: b.x, z: b.z, w, d: e }; say(s, 'good', b.x, b.z, s.cb); }
    else if (a >= size) { s.dead = 1; s.fx = x; s.fz = z; say(s, 'cut', x, z, 0); say(s, 'dead', x, z); return; }
    else { s.cb = 0; const k = size - a, m = o / 2; n = s.ax ? { x: b.x + m, z: b.z, w: k, d: s.d } : { x: b.x, z: b.z + m, w: s.w, d: k }; say(s, 'cut', s.ax ? b.x + (o > 0 ? 1 : -1) * (size / 2 + a / 2) : b.x, s.ax ? b.z : b.z + (o > 0 ? 1 : -1) * (size / 2 + a / 2), a); }
    s.sc++; n.n = s.sc; s.o.push(n); if (s.o.length > 34) s.o.shift(); say(s, 'floor', n.x, n.z, s.sc); next(s);
  },
  bot(s, m, k = 1) {
    if (m.h) { m.h = 0; return { h: 0 }; } const g = (m.q ??= { r: s.r ^ 5 ^ s.sc }); if (m.n !== s.sc) { m.n = s.sc; g.r = (g.r + 0x6d2b79f5) | 0; let u = Math.imul(g.r ^ (g.r >>> 15), 1 | g.r); u = ((u ^ (u >>> 13)) >>> 0) / 4294967296; const lazy = k < 1 && u * 1e3 % 1 < (1 - k) * 0.5; m.e = (u - 0.5) * (lazy ? 34 : k < 1 ? 4.4 : 2.9); m.w = 14; }
    if (m.w-- > 0) return { h: 0 }; const a = slide(s), b = dsin(s.p + s.v) * 46, e = m.e; if ((a - e) * (b - e) <= 0) { m.h = 1; return { h: 1 }; } return { h: 0 };
  },
  hand(s) { const b = s.o[s.o.length - 1]; if (b.w < 9) b.w = 9; if (b.d < 9) b.d = 9; s.w = b.w; s.d = b.d; s.cb = 0; },
  cam: (s, h) => s.cy - h * 0.3 - 8,
  look(s, g, v) {
    const P = (x, y, z) => [50 + (x - z) * 0.86, y - (x + z) * 0.47], tint = (n) => 18 + n * 7.5;
    const cube = (x, z, w, d, y, n, a = 1, lift = 0, hot = 0) => {
      const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, h = tint(n), y1 = y + H, A = P(x0, y1, z0), B = P(x1, y1, z0), C = P(x1, y1, z1), D = P(x0, y1, z1), c = P(x1, y, z1), b = P(x1, y, z0), e = P(x0, y, z1);
      const t = lerp(hsl(h, 0.92, 0.66, a), [1, 1, 1, a], hot * 0.7); const A1 = ((n % 3) + 3) % 3, l = [ink(1, 0, 0, a), ink(0, 1, 0, a), ink(0.5, 0, 0, a)][A1], r = [ink(1, 0, 0.5, a), ink(0, 1, 0.5, a), ink(1, 0, 0, a)][A1]; g.quad(...D, ...C, ...c, ...e, l); g.quad(...C, ...B, ...b, ...c, r); g.quad(...A, ...B, ...C, ...D, hot > 0.5 ? ink(1, 0, 0, a) : ink(0, 0, 0, a)); void t;
      for (const [p, q] of [[D, C], [C, B]]) g.line(...p, ...q, 0.7, ink(0, 0, 1, a)); };
    const base = v.cy - 30, f = s.o[0]; if (f) { const y = f.n * H; if (y > base) cube(f.x, f.z, f.w, f.d, Math.min(y - H, base), f.n - 1); }
    if (s.o[0].n === 0) { const w = s.o[0].w; for (let i = 6; i > 0; i--) cube(0, 0, w, w, -i * H, -i); }
    for (const b of s.o) if (b.n * H > v.cy - 30) { const age = s.sc - b.n; cube(b.x, b.z, b.w, b.d, b.n * H, b.n, 1, 0, age === 0 ? Math.max(0, 1 - v.since * 3.5) : 0); }
    if (v.ripple?.length) for (const r of v.ripple) { const k = r.a, e = 1 + k * 0.5 + r.n * 0.02, w = r.w * e + k * 8, d = r.d * e + k * 8, y = (r.y + 1) * H, q = [P(r.x - w / 2, y, r.z - d / 2), P(r.x + w / 2, y, r.z - d / 2), P(r.x + w / 2, y, r.z + d / 2), P(r.x - w / 2, y, r.z + d / 2)]; for (let i = 0; i < 4; i++) g.line(...q[i], ...q[(i + 1) % 4], 0.9 * (1 - k) + 0.1, [1, 1, 1, 1 - k], 0.5 * (1 - k), 5); }
    if (!s.dead) { const b = s.o[s.o.length - 1], q = dsin(s.p + s.v * v.f) * 46, x = s.ax ? q + b.x : b.x, z = s.ax ? b.z : q + b.z; const sh = P(x, (s.sc + 1) * H, z); cube(x, z, s.w, s.d, (s.sc + 1) * H, s.sc + 1, 1, 0, 0.12); }
    for (const p of v.parts ?? []) cube(p.x, p.z, p.w, p.d, p.y, p.n, 1 - p.a);
  },
};
