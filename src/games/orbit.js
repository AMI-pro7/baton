// Орбита: кружишь вокруг звезды; коснулся — сорвался по прямой, дальше ловит следующая.
import { rnd, between, clamp, mix, dsin, dcos } from '../math.js';
import { say } from '../core.js';
import { hsl, al, col, ink } from '../gl.js';
const hard = (s) => clamp((s.c.d ?? 0) + Math.max(0, s.n - 9) / 95, 0, 1), FLY = 1.75, GO = 1.28;
function node(s) {
  const k = hard(s), p = s.o[s.o.length - 1], R = mix(17, 8.4, k) * between(s, 0.9, 1.15); s.n++;
  const y = p.y + between(s, mix(34, 42, k), mix(42, 54, k)); let x = p.x + (rnd(s) < 0.5 ? -1 : 1) * between(s, 8, 36); if (x < 21 || x > 79) x = p.x - (x - p.x); x = clamp(x, 21, 79);
  s.o.push({ x, y, R, n: s.n, mv: s.n > 9 && rnd(s) < mix(0.1, 0.45, k) * (s.c.mv ?? 1) ? between(s, 6, 13) : 0, x0: x, ph: between(s, 0, 6) });
}
const limit = (s) => Math.round(mix(560, 210, hard(s)));
export default {
  id: 'orbit', lv: hard, near: 50, hold: 420,
  name: { ru: 'Орбита', en: 'Orbit' }, how: { ru: 'Коснись, чтобы прыгнуть к звезде', en: 'Tap to jump to the next star' },
  ink: { paper: '#f5f0da', a: '#ffb000', b: '#e5383b', dark: '#101010', low: [0, 0, 1], high: [0, 0, 1] },
  pal: ['#08051c', '#2a0e58', '#d8417a'], acc: '#ff7ac0',
  init(s) { s.n = 0; s.o = [{ x: 50, y: 20, R: 13, n: 0, mv: 0, x0: 50, ph: 0 }]; while (s.o.length < 7) node(s); s.i = 0; s.ux = 0; s.uy = -1; s.g = 1; s.a = 0; s.f = 0; s.x = 50; s.y = 7; s.vx = 0; s.vy = 0; s.cb = 0; s.b = 0; s.cy = 20; },
  step(s, h, d) {
    for (const q of s.o) if (q.mv) q.x = q.x0 + dsin(s.t * 0.022 + q.ph) * q.mv;
    const q = s.o[s.i];
    if (!s.f) {
      const w = (GO * (s.c.sp ?? 1) * mix(0.66, 1.3, hard(s)) / q.R) * s.g, c = dcos(w), n = dsin(w), x = s.ux * c - s.uy * n, y = s.ux * n + s.uy * c, l = Math.sqrt(x * x + y * y);
      s.ux = x / l; s.uy = y / l; s.a++; const nx = q.x + s.ux * q.R, ny = q.y + s.uy * q.R; s.x = nx; s.y = ny;
      if (d) { const sp = FLY * (s.c.sp ?? 1) * mix(0.84, 1.2, hard(s)); s.vx = -s.uy * s.g * sp; s.vy = s.ux * s.g * sp; s.f = 1; s.ak = s.a; s.a = 0; say(s, 'jump', s.x, s.y); }
      else if (s.a > limit(s)) { s.dead = 1; say(s, 'dead', s.x, s.y); }
    } else {
      s.f++; s.x += s.vx; s.y += s.vy;
      for (let j = s.i + 1; j < s.o.length; j++) { const e = s.o[j], a = s.x - e.x, b = s.y - e.y, l = Math.sqrt(a * a + b * b); if (l < e.R + 0.9) {
        const jump = j - s.i, clean = s.ak < mix(95, 62, hard(s)) * (e.R / 9 + 0.35); s.ux = a / l; s.uy = b / l; s.g = s.ux * s.vy - s.uy * s.vx > 0 ? 1 : -1; s.f = 0; s.i = j; s.cb = clean ? s.cb + 1 : 0; s.sc += jump + (jump - 1) * 2 + (s.cb > 1 ? 1 : 0); say(s, 'land', e.x, e.y, s.cb); if (jump > 1) say(s, 'skip', e.x, e.y, jump); break; } }
      if (s.f && (s.x < -5 || s.x > 105 || s.f > 95 || s.y < s.cy - 75)) { s.dead = 1; say(s, 'dead', clamp(s.x, 3, 97), s.y); }
    }
    s.cy += (s.o[s.i].y - s.cy) * 0.07;
    while (s.i > 2) { s.o.shift(); s.i--; } while (s.o.length < 8) node(s);
  },
  bot(s, m, k = 1) {
    if (s.f) { m.d = null; return { h: 0 }; } if (m.h) { m.h = 0; return { h: 0 }; }
    if (m.d != null) { if (m.d-- <= 0) { m.d = null; m.h = 1; return { h: 1 }; } return { h: 0 }; }
    const q = s.o[s.i], e = s.o[s.i + 1], L = 7, w = GO * (s.c.sp ?? 1) * mix(0.66, 1.3, hard(s)) / q.R * s.g * L, c = Math.cos(w), n = Math.sin(w), ux = s.ux * c - s.uy * n, uy = s.ux * n + s.uy * c, px = q.x + ux * q.R, py = q.y + uy * q.R, vx = -uy * s.g, vy = ux * s.g, ex = e.x - px, ey = e.y - py, t = ex * vx + ey * vy;
    const fl = FLY * (s.c.sp ?? 1) * mix(0.84, 1.2, hard(s)), mq = q.mv ? (Math.sin((s.t + L) * 0.022 + q.ph) - Math.sin(s.t * 0.022 + q.ph)) * q.mv : 0, mx = (e.mv ? (Math.sin((s.t + L + t / fl) * 0.022 + e.ph) - Math.sin(s.t * 0.022 + e.ph)) * e.mv : 0) - mq, off = Math.abs((ex + mx) * vy - ey * vx);
    if (t > 0 && off < e.R * 0.5 && s.a > 8) { const q2 = (m.q ??= { r: s.r ^ 991 }); m.d = L - 2; if (k < 1 && rnd(q2) < (1 - k) * 0.55) m.d += 7 + Math.floor(rnd(q2) * 9); }
    return { h: 0 };
  },
  hand(s) { s.a = Math.min(s.a, 60); s.cb = 0; },
  track: (s) => [s.x, s.y], cam: (s, H) => s.cy - H * 0.36, stars: 0.9,
  look(s, g, v) {
    for (let j = s.o.length - 1; j >= 0; j--) { const q = s.o[j], hue = 200 + q.n * 23, on = j === s.i && !s.f, c = hsl(hue, 0.95, 0.66), past = j < s.i;
      if (q.y - v.cy > g.H + 30) continue; const a = past ? 0.25 : 1, x = q.x;
      g.ring(x, q.y, q.R + 0.9, 0.8, past ? ink(0, 0, 0.72) : ink(0, 0, 0));
      if (on) { const p = 1 - s.a / limit(s); g.ring(x, q.y, q.R + 3.4, 1.6, p < 0.35 ? ink(0, 1, 0) : ink(1, 0, 0), 0, 0, Math.max(p, 0)); }
      const z = q.R * 0.44 * (on ? 1 + Math.sin(v.t * 8) * 0.04 : 1); g.dot(x, q.y, z, past ? ink(0, 0, 0.72) : q.n % 2 ? ink(1, 0, 0) : ink(0, 1, 0), 0, 0, past ? ink(0, 0, 0.72) : q.n % 2 ? ink(1, 1, 0) : ink(0, 1, 0.3));
      if (q.mv && !past) g.box(q.x0, q.y, q.mv * 2, 0.3, 0.15, al(c, 0.3)); }
    if (!s.f) { const n = 9; for (let i = 1; i < n; i++) { const t = i * 4.2 + (v.t * 12 % 4.2); g.dot(s.x - s.uy * s.g * t, s.y + s.ux * s.g * t, 0.6, ink(0, 0, 0)); } }
    v.trail(g, 2.2); v.hero(g, s.x, s.y, 3.1);
  },
};
