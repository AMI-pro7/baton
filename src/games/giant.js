// Исполин: великан идёт за твоей лампой. Под ногами пряничный город, и наступать можно только между домами.
import { rnd, between, clamp, mix } from '../math.js';
import { say } from '../core.js';
import { hsl, al, col, lerp } from '../gl.js';
const ROW = 25, S = 11.5, FOOT = 14, side = (k) => (k % 2 ? 1 : -1), hard = (s) => clamp((s.c.d ?? 0) + s.k / 90, 0, 1), tol = (q) => (q.w - FOOT) / 2 + 1.4;
function row(s) {
  const k = clamp((s.c.d ?? 0) + s.n / 90, 0, 1); s.n++; const e = side(s.n), w = mix(27, 19.5, k) * (s.c.nar ?? 1); let x = s.lx + (rnd(s) < 0.5 ? -1 : 1) * between(s, 5, mix(22, 34, k)); if (x < 18 || x > 82) x = s.lx - (x - s.lx); x = clamp(x, 18, 82); s.lx = x;
  s.o.push({ k: s.n, x: x + e * S, w, v: Math.floor(rnd(s) * 1e6), g: s.n > 3 && rnd(s) < 0.28 ? 1 : 0 });
}
// дома вокруг просвета: вид выводится из числа строки, в запись захода не попадает
const memo = new Map();
function homes(q) { let h = memo.get(q.v); if (h) return h; h = []; const s = { r: q.v }; for (const d of [-1, 1]) { let p = d * (q.w / 2 + 0.6); while (q.x + p > -8 && q.x + p < 108) { const z = between(s, 8.5, 14); h.push([q.x + p + d * z / 2, z, Math.floor(rnd(s) * 6), between(s, 8, 13)]); p += d * (z + between(s, 0.6, 2.2)); } } if (memo.size > 400) memo.clear(); memo.set(q.v, h); return h; }
const ROOF = ['#ff6f91', '#7fd1ff', '#ffd166', '#9be28a', '#c79bff', '#ff9f5a'];
export default {
  id: 'giant', drag: 1, lv: hard, near: 40, hold: 380,
  name: { ru: 'Исполин', en: 'Giant' }, how: { ru: 'Веди лампу: великан ступит рядом', en: 'Move the lamp: the giant steps there' },
  pal: ['#2a1a4e', '#3a2364', '#ff8f6b'], acc: '#ffd166',
  init(s) { s.n = 0; s.lx = 50; s.o = []; while (s.o.length < 12) row(s); s.k = 0; s.p = 0; s.P = 46; s.x = 50; s.cb = 0; s.cy = 0; s.f = [[50 - S, -ROW * 0], [50 + S, -ROW * 0.6]]; },
  step(s, h, d, dx) {
    s.x = clamp(s.x + dx / 4, 8, 92); s.cy += (s.k * ROW + (s.p / s.P) * ROW - s.cy) * 0.1; if (++s.p < s.P) return; s.p = 0; s.k++;
    const q = s.o.find((q) => q.k === s.k), e = side(s.k), fx = s.x + e * S, y = s.k * ROW, a = Math.abs(fx - q.x), T = tol(q); s.f[e > 0 ? 1 : 0] = [fx, y];
    if (a > T) { s.dead = 1; s.bad = fx < q.x ? -1 : 1; say(s, 'stomp', fx, y, 1); say(s, 'dead', fx, y); return; }
    const good = a < T * 0.36; s.cb = good ? s.cb + 1 : 0; s.sc += 1 + (good && s.cb > 1 ? 1 : 0); q.hit = s.t; say(s, 'stomp', fx, y, 0); if (good) say(s, 'good', fx, y, s.cb); if (q.g && a < T * 0.7) { q.g = 0; s.sc += 2; say(s, 'gem', q.x, y, 2); }
    s.P = Math.round(mix(44, 27, hard(s)) / (s.c.sp ?? 1)); while (s.o[0].k < s.k - 4) s.o.shift(); while (s.o.length < 15) row(s);
  },
  bot(s, m, k = 1) {
    const q = s.o.find((q) => q.k === s.k + 1), g = (m.q ??= { r: s.r ^ 555 }), e = side(q.k); if (m.k !== q.k) { m.k = q.k; m.e = (rnd(g) - 0.5) * tol(q) * 0.5; if (k < 1 && rnd(g) < (1 - k) * 0.2) m.e = (rnd(g) < 0.5 ? -1 : 1) * (tol(q) + 2 + rnd(g) * 3); m.w = k < 1 ? 7 : 6; }
    if (m.w-- > 0) return { h: 1, dx: 0 }; return { h: 1, dx: Math.round(clamp((q.x - e * S + m.e - s.x) * 0.2, -2.8, 2.8) * 4) };
  },
  hand(s) { s.cb = 0; },
  cam: (s, H) => s.cy - H * 0.3,
  look(s, g, v) {
    const H = g.H, cy = v.cy, top = cy + H, u = s.dead ? 0 : s.p / s.P, nk = s.k + 1, e = side(nk), tx = s.x + e * S, ty = nk * ROW;
    for (let i = Math.floor(cy / ROW) - 1; i * ROW < top + 10; i++) { const y = i * ROW; g.quad(-5, y - 11, 105, y - 11, 105, y + 14, -5, y + 14, hsl(262, 0.34, i % 2 ? 0.34 : 0.32), hsl(268, 0.36, i % 2 ? 0.3 : 0.285)); g.box(50, y - 9.5, 120, 2.2, 1, [1, 1, 1, 0.09]); for (let j = 0; j < 9; j++) g.box(j * 12.5 + (i % 2) * 6, y - 9.5, 4, 0.5, 0.2, [1, 0.9, 0.7, 0.22]); }
    // куда встанет нога
    const q0 = s.o.find((q) => q.k === nk), miss = q0 && Math.abs(tx - q0.x) > tol(q0), W = 1 - u * 0.25;
    for (let i = s.o.length - 1; i >= 0; i--) { const q = s.o[i], y = q.k * ROW; if (y > top + 16 || y < cy - 30) continue;
      if (q.k === nk && !s.dead) { const c = miss ? col('#ff3d5a') : col('#9dffb0'); g.box(q.x, y, q.w, 17, 4, [1, 1, 1, 0.07]); g.box(tx, y, FOOT * (1.25 - u * 0.25), 19 * (1.2 - u * 0.2), 6, [0.05, 0, 0.12, 0.25 + u * 0.4]); g.box(tx, y, FOOT + 3 * W, 19 + 3 * W, 7, al(c, 0.95), 0, 0.5, 7, c, 0.9); }
      if (q.g) { const z = Math.sin(v.t * 4 + q.k) * 0.5; g.box(q.x, y + z, 4.4, 4.4, 0.9, col('#ffe27a'), Math.PI / 4, 0.7, 6, col('#ffb02e')); }
      const since = q.hit ? (s.t - q.hit) / 60 : 9, hop = since < 0.4 ? Math.sin(since / 0.4 * 3.14) * 3 : 0;
      for (const [x, w, c, h] of homes(q)) { const fx = s.f[q.k % 2 ? 1 : 0], crush = s.dead && q.k === s.k && Math.abs(x - fx[0]) < w / 2 + FOOT / 2 - 1; house(g, x, y - 7 + hop * (0.6 + (c % 3) * 0.3), w, crush ? h * 0.25 : h, c, crush, (q.k * 7 + c) % 3); } }
    // ноги великана: смотрим его глазами сверху вниз
    for (const j of [0, 1]) { const mine = (e > 0 ? 1 : 0) === j && !s.dead, [ax, ay] = s.f[j], z = mine ? Math.sin(clamp(u * 1.02, 0, 1) * 3.1416) : 0, m = mine ? u * u * (3 - 2 * u) : 0, x = mix(ax, tx, m), y = mix(ay, ty, m) + z * 9, k = 1 + z * 0.3, dir = j ? 1 : -1, bx = 50 + (s.x - 50) * 0.35 + dir * 19, by = cy - 26; if (mine && u > 0.02) g.box(mix(ax, tx, m), mix(ay, ty, m), FOOT + 2, 18, 6, [0, 0, 0, 0.3 * (1 - z * 0.5)]); else g.box(x + 1, y - 2, FOOT + 4, 20, 7, [0, 0, 0, 0.35]);
      const n = 6; for (let i = n; i >= 1; i--) { const q = i / n, px = mix(x, bx, q * 0.94), py = mix(y - 7, by, q), w = mix(12, 27, q) * k; g.box(px + 0.8, py - 1, w, (y - by) / n + 7, 4.5, col('#39405f')); g.box(px, py, w, (y - by) / n + 5, 4.5, hsl(226, 0.17, 0.5 - q * 0.12 + (i % 2) * 0.03), 0, 0, 0, hsl(230, 0.2, 0.34 - q * 0.08)); if (i % 2) g.box(px - w * 0.22 * dir, py + 1, w * 0.34, 3, 1.5, [0.38, 0.66, 0.42, 0.55]); }
      g.box(x, y - 1, FOOT * k, 17 * k, 5.5 * k, hsl(226, 0.18, 0.62), 0, 0.06, 5, hsl(230, 0.2, 0.42)); for (let i = 0; i < 4; i++) g.box(x + (i - 1.5) * 3.35 * k, y + 8.3 * k - Math.abs(i - 1.5 + dir * 0.4) * 0.7, 3.1 * k, 4.6 * k, 1.5 * k, hsl(226, 0.18, 0.68), 0, 0, 0, hsl(230, 0.2, 0.48)); g.box(x, y - 4 * k, FOOT * 0.72 * k, 1 * k, 0.4, [0.1, 0.1, 0.25, 0.3]); }
    // лампа
    const ly = ty + 15 + Math.sin(v.t * 5) * 0.8; for (const r of [26, 16, 9]) g.dot(s.x, ly, r, [1, 0.82, 0.42, 0.06]); for (let i = 0; i < 5; i++) { const z = (v.t * 0.8 + i / 5) % 1; g.dot(s.x + Math.sin(i * 7 + v.t * 2) * 4, ly + z * 11, 0.7 * (1 - z), [1, 0.85, 0.45, 1 - z], 0.5, 3); } v.hero(g, s.x, ly, 3.7, Math.sin(v.t * 5) * 0.12); void lerp;
  },
};
function house(g, x, y, w, h, c, crush, k) { const r = col(ROOF[c]); g.box(x + 1, y - 0.6, w + 1, 3, 1.5, [0, 0, 0, 0.3]); g.box(x, y + h / 2, w, h, 1.2, col('#d98a4b'), 0, 0, 0, col('#9a5429')); if (crush) { for (let i = 0; i < 6; i++) g.box(x + Math.sin(i * 5) * w * 0.6, y + 2 + Math.cos(i * 7) * 3, 3, 2, 0.6, i % 2 ? r : col('#c67a3e'), i); return; }
  g.box(x, y + h + 2.2, w + 2.2, 6.4, 2.6, r, 0, 0.05, 3, lerp(r, [0.2, 0, 0.3], 0.35)); for (let i = 0; i < Math.floor(w / 2.6); i++) g.dot(x - w / 2 + 1.1 + i * 2.6, y + h - 0.4, 1.3, [1, 1, 1, 0.96]); g.box(x, y + h + 4.6, w * 0.8, 1, 0.5, [1, 1, 1, 0.5]); for (const e of w > 10.5 ? [-0.26, 0.26] : [0]) { const on = (c + k + (e > 0 ? 1 : 0)) % 4; g.box(x + e * w, y + h * 0.56, 2.7, 3.2, 0.7, on ? col('#fff0b0') : col('#7a3f22'), 0, on ? 0.3 : 0, 4, on ? col('#ffc14d') : undefined); } g.box(x, y + 1.5, 2.1, 3.2, 1, col('#6b351b')); }
