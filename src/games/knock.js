// Стук: подо льдом кто-то стучит. Ответь тем же ритмом, и лёд станет прозрачнее.
import { rnd, between, clamp, mix } from '../math.js';
import { say } from '../core.js';
import { hsl, al, col, lerp, ink } from '../gl.js';
const hard = (s) => clamp((s.c.d ?? 0) + s.n / 26, 0, 1), WIN = (s) => mix(10, 7.5, hard(s));
const SHAPE = [[2, 2, 2], [1, 1, 2], [2, 1, 1], [1, 1, 1, 2], [2, 2, 1, 1], [1, 2, 1, 2], [1, 1, 2, 1, 1], [2, 1, 1, 2, 1], [1, 1, 1, 1, 2], [1, 2, 2, 1, 1, 1], [1, 1, 2, 1, 1, 2], [2, 1, 1, 1, 1, 2, 1], [1, 1, 2, 1, 2, 1, 1]];
function ask(s) { const k = hard(s), u = Math.round(mix(17, 11.5, k) / (s.c.sp ?? 1)), hi = clamp(1 + Math.floor(mix(1, SHAPE.length, k)), 2, SHAPE.length), lo = Math.floor(hi * 0.45); let j = s.n ? lo + Math.floor(rnd(s) * (hi - lo)) : 0; if (j === s.j) j = lo + (j - lo + 1) % Math.max(hi - lo, 1); s.j = j; let t = u; const o = [t]; for (const d of SHAPE[j].slice(0, -1)) { t += d * u; o.push(t); } s.o = o; s.z = o.map(() => 0); s.L = t + u * 2; s.u = u; s.ph = 0; s.p = 0; s.bad = 0; s.n++; }
export default {
  id: 'knock', lv: hard, near: 34, hold: 560, far: 420, calm: 0,
  name: { ru: 'Стук', en: 'Knock' }, how: { ru: 'Послушай стук и повтори его', en: 'Hear the knock and repeat it' },
  ink: { paper: '#eef4f0', a: '#f0a202', b: '#1f8a9c', dark: '#13343b', low: [0, 0.86, 0], high: [0, 0.2, 0] },
  pal: ['#06121f', '#0c3a55', '#2fb6c9'], acc: '#7be7ff',
  init(s) { s.n = 0; s.j = -1; s.l = 1; s.cb = 0; s.f = 0; ask(s); s.p = -24; },
  step(s, h, d) {
    s.p++; const W = WIN(s);
    if (s.ph === 0) { for (let i = 0; i < s.o.length; i++) if (s.o[i] === s.p) say(s, 'call', ...at(s, s.p), i); if (s.p >= s.L) { s.ph = 1; s.p = 0; say(s, 'your', 50, 0); } return; }
    if (d) { let b = -1, e = 1e9; for (let i = 0; i < s.o.length; i++) if (!s.z[i]) { const q = Math.abs(s.o[i] - s.p); if (q < e) { e = q; b = i; } } if (b >= 0 && e <= W) { s.z[b] = 1; const good = e <= 3.5; s.cb = good ? s.cb + 1 : 0; s.sc += 1 + (good && s.cb > 3 ? 1 : 0); say(s, 'knock', ...at(s, s.o[b]), b); if (good && s.cb > 1) say(s, 'good', ...at(s, s.o[b]), s.cb); } else fail(s, s.p); if (s.dead) return; }
    for (let i = 0; i < s.o.length; i++) if (!s.z[i] && s.p > s.o[i] + W) { s.z[i] = 2; fail(s, s.o[i]); if (s.dead) return; }
    if (s.p >= s.L) { if (!s.bad) { s.l = 1; s.sc += 2; s.f++; say(s, 'open', 50, 0, 2); } ask(s); }
  },
  bot(s, m, k = 1) {
    if (m.h) { m.h = 0; return { h: 0 }; } if (s.ph === 0) { m.i = null; return { h: 0 }; } const g = (m.q ??= { r: s.r ^ 99 }), i = s.z.indexOf(0); if (i < 0) return { h: 0 };
    if (m.i !== i + s.n * 20) { m.i = i + s.n * 20; m.e = k < 1 ? (rnd(g) < (1 - k) * 0.34 ? (rnd(g) < 0.5 ? -1 : 1) * (WIN(s) + 2) : Math.round((rnd(g) - 0.5) * 7)) : 0; } if (s.p + 1 >= s.o[i] + m.e) { m.h = 1; return { h: 1 }; } return { h: 0 };
  },
  // подхватили посреди ответа: стук прозвучит ещё раз
  hand(s) { s.l = 1; s.cb = 0; if (s.ph === 1) { s.ph = 0; s.p = -10; s.z = s.o.map(() => 0); s.bad = 0; } },
  cam: (s, H) => -H * 0.53,
  look(s, g, v) {
    const H = g.H, lo = v.cy, hi = lo + H, R = 40, t = v.t, clr = clamp((s.f + 1) / 9, 0.12, 1), hs = (i, j = 0) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return q - Math.floor(q); };
    // лёд вокруг
    g.quad(-5, lo, 105, lo, 105, hi, -5, hi, ink(0, 0.86, 0), ink(0, 0.2, 0)); for (let i = 0; i < 46; i++) { const x = hs(i, 1) * 104, y = lo + hs(i, 2) * H, w = 6 + hs(i, 3) * 20, a = 0.05 + hs(i, 4) * 0.11; g.box(x, y, w, w * 0.34, 1, [1, 1, 1, a], hs(i, 5) * 3); } for (let i = 0; i < 12; i++) { const a = hs(i, 7) * 6.28, r0 = R + 3, x = 50 + Math.cos(a) * r0, y = Math.sin(a) * r0; g.line(x, y, 50 + Math.cos(a + 0.1) * (r0 + 14 + hs(i, 8) * 30), Math.sin(a + 0.1) * (r0 + 14 + hs(i, 8) * 30), 0.35, [1, 1, 1, 0.3]); }
    // соседние окна: загораются, когда стук принят
    for (let i = 0; i < 10; i++) { const up = i < 5 ? 1 : -1, j = i % 5, x = [16, 84, 50, 27, 73][j], y = up * (R + [24, 24, 31, 50, 50][j]), r = [7, 7, 9.5, 8, 8][j], on = s.f > i, q = on ? 0.86 + Math.sin(t * 2 + i) * 0.14 : 0; g.dot(x, y, r + 2, col('#8a6234'), 0, 0, col('#5c3d1c')); g.dot(x, y, r, on ? col('#ffd58a') : col('#0d3a57'), 0.6 * q, 14, on ? col('#e8893a') : col('#072338')); if (on) { g.box(x, y - r * 0.35, r * 0.72, r * 0.8, r * 0.3, hsl(i * 67 + 200, 0.4, 0.28)); g.dot(x, y + r * 0.24, r * 0.3, col('#ffdcb8')); g.box(x, y - r * 0.02, r * 0.66, r * 0.17, 0.5, hsl(i * 67 + 10, 0.8, 0.58)); } else for (let k = 0; k < 3; k++) g.star(x + (k - 1) * r * 0.5, y + Math.sin(i * 3 + k * 2) * r * 0.4, r * 0.34, 6, [1, 1, 1, 0.22], k); g.box(x, y + r * 0.5, r * 0.9, r * 0.14, 0.4, [1, 1, 1, 0.4], 0.3); g.line(x + (x > 50 ? -1 : x < 50 ? 1 : 0) * r, y - up * r, 50 + (x - 50) * 0.55, up * (R + 9), 1.1, col('#7a5427', 0.8)); }
    // город подо льдом
    g.dot(50, 0, R, col('#0b2c49'), 0, 0, col('#051322')); const ins = (x, y, r = 1) => (x - 50) ** 2 + y * y < (R - r - 1) ** 2;
    for (let i = 0; i < 9; i++) { const x = 20 + i * 7.5, h = 12 + hs(i, 11) * 24, y = -30 + h / 2 + Math.abs(i - 4) * 2.6; if (!ins(x - 3, y + h / 2, 1) || !ins(x + 3, y + h / 2, 1)) continue; g.box(x, y, 7, h, 1, hsl(205, 0.45, 0.2), 0, 0, 0, hsl(214, 0.5, 0.1)); g.box(x, y + h / 2, 8, 2, 1, hsl(195, 0.4, 0.34)); for (let a = 0; a < 2; a++) for (let b = 0; b < Math.floor(h / 6); b++) { const n = i * 14 + a * 7 + b, wx = x - 1.7 + a * 3.4, wy = y + h / 2 - 4 - b * 5.4; if (!ins(wx, wy, 2)) continue; const on = hs(n, 12) < clr; g.box(wx, wy, 2, 2.9, 0.4, on ? col('#ffd98a') : hsl(208, 0.4, 0.14), 0, on ? 0.16 : 0, 3, on ? col('#ff9f45') : undefined); } }
    for (let i = 0; i < 8; i++) { const x = 24 + i * 7.4, y = 18 - Math.abs(i - 3.5) * 1.2 + Math.sin(t + i) * 0.6; if (ins(x, y, 2)) { g.line(x, y + 1, x + 7.4, 18 - Math.abs(i - 2.5) * 1.2 + Math.sin(t + i + 1) * 0.6 + 1, 0.3, [0.6, 0.8, 0.9, 0.4]); g.dot(x, y - 0.6, 1.1, hs(i, 13) < clr + 0.2 ? col('#ffe3a0') : hsl(208, 0.3, 0.3), hs(i, 13) < clr + 0.2 ? 0.7 : 0, 5); } }
    // тот, кто стучит: человек в красном шарфе с фонарём
    const call = s.ph === 0, near = call ? Math.min(...s.o.map((o) => (s.p >= o ? s.p - o : 99))) : 99, hit = clamp(1 - near / 9, 0, 1), px = 50, py = -7 + hit * 2; g.dot(px, py, 20, [1, 0.8, 0.4, 0.05 + 0.09 * hit]); g.box(px, py - 5, 11, 15, 4.5, hsl(215, 0.35, 0.34), 0, 0, 0, hsl(222, 0.4, 0.2)); g.dot(px, py + 6.3, 4.5, col('#ffdcb8'), 0, 0, col('#e7a878')); g.box(px, py + 9, 9, 3.6, 1.8, hsl(28, 0.5, 0.3)); g.box(px, py + 2.1, 9.6, 2.8, 1.4, col('#ff3b4a'), 0, 0.3, 4, col('#b3142a')); g.box(px + 4.4, py - 1.5 + Math.sin(t * 3) * 0.5, 2.6, 7, 1.2, col('#ff3b4a'), 0.2, 0, 0, col('#b3142a')); for (const e of [-1, 1]) { g.dot(px + e * 1.6, py + 6.6, 0.55, col('#2a1a18')); } g.box(px, py + 4.6, 2, 0.5, 0.25, col('#8a4a3a')); g.line(px - 5, py - 2, px - 8 + hit * 3, py + 9 + hit * 5, 2.8, hsl(215, 0.35, 0.36)); g.dot(px - 8 + hit * 3, py + 10.5 + hit * 5, 2.2, col('#ffdcb8')); g.dot(px + 9, py - 5, 2, col('#fff0b8'), 0.9, 10, col('#ffb33d'));
    // иней: тает с каждым верным ответом
    const fr = 1 - clr; g.dot(50, 0, R, [0.8, 0.94, 1, 0.5 * fr + 0.04]); for (let i = 0; i < 60; i++) { const a = hs(i, 21) * 6.28, r = R * (0.45 + 0.52 * Math.sqrt(hs(i, 22))), w = (3 + hs(i, 23) * 8) * (0.4 + fr), x = 50 + Math.cos(a) * r, y = Math.sin(a) * r; if (ins(x, y, w * 0.55) && hs(i, 24) < fr + 0.25) g.star(x, y, w * 0.6, 6, [1, 1, 1, 0.16 + 0.22 * fr], hs(i, 25) * 3); }
    // бронзовое кольцо и ритм на нём
    g.ring(50, 0, R + 6.5, 7.5, col('#7a5427')); g.ring(50, 0, R + 6, 6.2, col('#c08a43'), 0.08, 6); g.ring(50, 0, R + 4.4, 2.8, col('#3c2812')); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; g.dot(50 + Math.cos(a) * (R + 5.7), Math.sin(a) * (R + 5.7), 0.45, col('#f0c987')); }
    const A = (p) => (p / s.L) * 6.2832, P = (p, r) => [50 + Math.sin(A(p)) * r, Math.cos(A(p)) * r], rr = R + 3, vis = s.ph === 1 ? clamp(1.25 - (s.n - 3) * 0.16 - (s.c.hid ?? 0), 0.07, 1) : 1, p = Math.max(s.p, 0);
    const c0 = call ? col('#7be7ff') : col(v.skin ? '#ffb13d' : '#ffb13d'); g.ring(50, 0, rr + 1.1, 2.2, al(c0, 0.9), 0.7, 6, p / s.L); s.o.forEach((o, i) => { const [x, y] = P(o, rr), on = call ? s.p >= o : s.z[i] === 1, mis = s.z[i] === 2; if (call && !on) return; const w = call ? clamp(1 - (s.p - o) / 16, 0, 1) : 0, a = on || mis ? 1 : vis; if (s.ph === 1 && !on && !mis) { g.ring(x, y, 4.3, 1, [1, 1, 1, 0.95 * a], 0.4 * a, 5); g.dot(x, y, 1.3, [1, 1, 1, a]); } else g.dot(x, y, 3 + w * 3, mis ? col('#ff4d5e') : on ? c0 : [1, 1, 1, 1], 0.9, 8 + w * 10); if (w > 0) g.ring(50, 0, R * (1 - w * 0.7), 0.8 * w, [0.6, 0.95, 1, w * 0.7], 0.3, 6); });
    const [hx, hy] = P(p, rr), run = s.ph === 1; if (run) { for (let i = 1; i < 10; i++) { const [x, y] = P(p - i * 0.9, rr); if (p - i * 0.9 > 0) g.dot(x, y, 2.6 * (1 - i / 10), al(col(v.skin ? '#ffcf7a' : '#fff'), 0.5 * (1 - i / 10)), 0.2, 4); } v.hero(g, hx, hy, 3.3, -A(p) - Math.PI / 2); } else { g.dot(hx, hy, 2.3, [0.9, 1, 1, 1], 1, 10, col('#7be7ff')); v.hero(g, 50, R + 3, 3.3, -Math.PI / 2); }
    if (!s.l || s.dead) { const n = s.dead ? 9 : 4; for (let i = 0; i < n; i++) { let a = i / n * 6.28 + 0.4, x = 50, y = 0; for (let j = 0; j < 5; j++) { const q = a + (hs(i, j + 31) - 0.5) * 1.3, x2 = x + Math.cos(q) * 7, y2 = y + Math.sin(q) * 7; if (!ins(x2, y2)) break; g.line(x, y, x2, y2, 0.7, [1, 1, 1, 0.85], 0.2, 2); x = x2; y = y2; } } }
    for (let i = 0; i < 26; i++) { const u = (i * 0.137 + t * (0.03 + (i % 5) * 0.01)) % 1; g.dot((i * 37.3 + Math.sin(t * 0.6 + i) * 6) % 104, hi - u * (H + 6), 0.4 + (i % 3) * 0.2, [1, 1, 1, 0.6]); } void lerp; void between;
  },
};
const at = (s, p) => { const a = (p / s.L) * 6.2832; return [50 + Math.sin(a) * 43, Math.cos(a) * 43]; };
function fail(s, p) { s.bad = 1; s.cb = 0; if (s.l > 0) { s.l = 0; say(s, 'crack', ...at(s, p)); } else { s.dead = 1; say(s, 'dead', ...at(s, p)); } }
