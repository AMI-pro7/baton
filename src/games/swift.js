// Стриж: держишь — трос цепляется и несёт по дуге, отпустил — летишь. По дороге ловишь тех, кто падает.
import { rnd, between, clamp, mix, dsin, dcos } from '../math.js';
import { say } from '../core.js';
import { hsl, al, col, lerp, ink } from '../gl.js';
const hard = (s) => clamp((s.c.d ?? 0) + s.k / 60, 0, 1), G = 0.03, REACH = 56;
function hook(s) { const k = hard(s), p = s.o[s.o.length - 1]; s.n++; let x = p.x + (p.x > 50 ? -1 : 1) * between(s, 18, 46); x = clamp(x, 18, 82); s.o.push({ n: s.n, x, y: p.y + between(s, mix(25, 32, k), mix(33, 42, k)) }); if (s.n > 2 && rnd(s) < 0.62) s.g.push({ n: s.n, x: clamp(x + (rnd(s) < 0.5 ? -1 : 1) * between(s, 14, 26), 14, 86), y: p.y + between(s, 50, 78), a: 1 }); }
const pick = (s) => { let b = null, e = 1e9; for (const q of s.o) { const dx = q.x - s.x, dy = q.y - s.y; if (dy < 3) continue; const l = Math.sqrt(dx * dx + dy * dy); if (l > REACH) continue; const z = l - dy * 0.55 - (q.n > s.k ? 6 : 0); if (z < e) { e = z; b = q; } } return b; };
// одна точка физики для игры и для робота
function fly(s, h) {
  const S = mix(1.22, 1.52, hard(s)) * (s.c.sp ?? 1);
  if (h && !s.q && !s.no) { const q = pick(s); if (q) { const dx = s.x - q.x, dy = s.y - q.y, l = Math.sqrt(dx * dx + dy * dy); s.q = { n: q.n, x: q.x, y: q.y }; s.ux = dx / l; s.uy = dy / l; s.R = l; s.d = s.ux * s.vy - s.uy * s.vx >= 0 ? 1 : -1; s.w = 0; } }
  if (!h) { if (s.q) { s.q = null; s.vx *= 1.1; s.vy *= 1.1; } s.no = 0; }
  if (s.q) { s.R = Math.max(13, s.R - 0.16); const a = (S / s.R) * s.d, c = dcos(a), n = dsin(a), x = s.ux * c - s.uy * n, y = s.ux * n + s.uy * c, l = Math.sqrt(x * x + y * y); s.ux = x / l; s.uy = y / l; s.w += S / s.R; s.vx = -s.uy * s.d * S; s.vy = s.ux * s.d * S; s.x = s.q.x + s.ux * s.R; s.y = s.q.y + s.uy * s.R; if (s.w > 7.6) { s.q = null; s.no = 1; } else if (s.x < 7 || s.x > 93) { s.x = clamp(s.x, 7, 93); s.d = -s.d; const dx = s.x - s.q.x, dy = s.y - s.q.y, r = Math.sqrt(dx * dx + dy * dy); s.ux = dx / r; s.uy = dy / r; s.R = Math.max(r, 13); } }
  else { s.vy -= G; s.vx *= 0.996; s.x += s.vx; s.y += s.vy; if (s.x < 7) { s.x = 7; s.vx = Math.abs(s.vx) * 0.8; } if (s.x > 93) { s.x = 93; s.vx = -Math.abs(s.vx) * 0.8; } }
}
export default {
  id: 'swift', lv: hard, near: 50, hold: 420, far: 360,
  name: { ru: 'Стриж', en: 'Swift' }, how: { ru: 'Держи — трос. Отпусти — полёт', en: 'Hold for the rope. Let go to fly' },
  ink: { paper: '#fff3e0', a: '#ff4f3d', b: '#3c79d8', dark: '#22264a', low: [0.45, 0, 0], high: [0, 0, 0] },
  pal: ['#ffb394', '#3f5fcb', '#ff8fb4'], acc: '#ff5a5f',
  init(s) { s.n = 0; s.k = 0; s.g = []; s.o = [{ n: 0, x: 50, y: 34 }]; while (s.o.length < 8) hook(s); s.x = 30; s.y = 6; s.vx = 0.7; s.vy = 1; s.q = null; s.no = 0; s.ux = 0; s.uy = -1; s.R = 20; s.d = 1; s.w = 0; s.f = -70; s.cy = 20; s.cb = 0; s.sv = 0; },
  step(s, h, d, dx, u) {
    const had = s.q; fly(s, h); if (s.q && !had) { const n = s.q.n; say(s, 'hook', s.q.x, s.q.y, n - s.k); if (n > s.k) { const j = n - s.k; s.sc += j; s.k = n; if (j > 1) { s.sc += j - 1; say(s, 'skip', s.x, s.y, j); } } } if (had && !s.q && u) say(s, 'jump', s.x, s.y);
    for (const q of s.g) { if (!q.a) continue; q.y -= 0.13; const a = q.x - s.x, e = q.y - s.y; if (a * a + e * e < 80) { q.a = 0; s.sv++; s.cb++; s.sc += 2; say(s, 'catch', q.x, q.y, s.cb); } } while (s.g.length && s.g[0].y < s.f - 10) s.g.shift();
    s.cy += (Math.max(s.y, s.cy - 30) - s.cy) * 0.07; s.f = Math.max(s.f + mix(0.16, 0.36, hard(s)), s.cy - 92); while (s.o[1].y < s.f - 40) s.o.shift(); while (s.o[s.o.length - 1].y < s.cy + 190) hook(s);
    if (s.y < s.f) { s.dead = 1; say(s, 'dead', s.x, s.f + 3); }
  },
  // Робот перебирает, сколько подождать и сколько держать, и берёт лучший полёт
  bot(s, m, k = 1) {
    const g = (m.q ??= { r: s.r ^ 31 }); if (m.a > 0) { m.a--; return { h: 0 }; } if (m.b > 0 && (s.q || m.fresh)) { m.b--; m.fresh = 0; return { h: 1 }; } if (m.b === 0) { m.b = -1; return { h: 0 }; }
    let best = -1e9, A = 0, B = 20; for (const a of [0, 5, 10, 16, 24, 32]) for (let b = 10; b <= 70; b += 6) { const q = { x: s.x, y: s.y, vx: s.vx, vy: s.vy, q: null, no: 0, k: s.k, c: s.c, o: s.o, ux: 0, uy: 0, R: 0, d: 1, w: 0 }; let low = 0, got = 0; const f = s.f, df = mix(0.16, 0.36, hard(s)); for (let i = 0; i < a + b + 14; i++) { fly(q, i >= a && i < a + b ? 1 : 0); if (i === a && !q.q) low = 1; if (q.y < f + df * i + 7) low = 1; if (!got) for (const e of s.g) if (e.a && (e.x - q.x) ** 2 + (e.y - 0.13 * i - q.y) ** 2 < 50) got = 1; if (low) break; } if (low) continue; const z = q.y + Math.min(q.vy, 1.3) * 20 - Math.abs(q.x + q.vx * 10 - 50) * 0.22 - (a + b) * 0.28 + got * 14; if (z > best) { best = z; A = a; B = b; } }
    if (k < 1 && rnd(g) < (1 - k) * 0.9) { A += Math.floor(rnd(g) * 34); B += Math.floor((rnd(g) - 0.3) * 74); } m.a = A; m.b = Math.max(B - 1, 4); m.fresh = 1; if (m.a > 0) { m.a--; return { h: 0 }; } m.b--; m.fresh = 0; return { h: 1 };
  },
  hand(s) { s.cb = 0; s.f = Math.min(s.f, s.y - 44); },
  track: (s) => [s.x, s.y], cam: (s, H) => s.cy - H * 0.44,
  look(s, g, v) {
    const H = g.H, cy = v.cy, top = cy + H, t = v.t, hs = (i, j = 0) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return q - Math.floor(q); };
    for (let L = 0; L < 2; L++) { const k = L ? 0.55 : 0.3, off = cy * (1 - k), st = L ? 64 : 84; for (let i = Math.floor((cy - off) / st) - 2; i * st + off < top + 60; i++) { const y = i * st + off, x = 50 + (hs(i, L + 2) - 0.5) * 70, w = 12 + hs(i, L + 4) * 14, c = L ? ink(0, 0.55, 0) : ink(0, 0.25, 0); g.box(x, y - 24, w, 86, 5, c); g.box(x, y + 19, w + 5, 4, 2, ink(0, 0, 0)); for (let j = -1; j <= 1; j++) { const h = 7 + hs(i, j + 9) * 8; g.box(x + j * w * 0.34, y + 20 + h / 2, w * 0.28, h, 0.8, c); g.star(x + j * w * 0.34, y + 21 + h, w * 0.2, 3, L ? ink(0.9, 0, 0) : ink(0.4, 0, 0), 1.57); } } }
    for (let i = 0; i < 9; i++) { const y = ((i * 47 - cy * 0.25) % (H + 60) + H + 60) % (H + 60) + cy - 30, x = ((i * 39 + t * (1.5 + i % 3)) % 150) - 25; for (let j = 0; j < 3; j++) g.dot(x + j * 7, y + (j % 2) * 2, 5 + (j % 2) * 2.4, [1, 1, 1, 0.95]); }
    // скалы по краям
    for (const e of [0, 1]) for (let y = Math.floor(cy / 22) * 22 - 22; y < top + 22; y += 22) { const i = y / 22, w = 8 + hs(i, e) * 7, x = e ? 100 - w / 2 + 3 : w / 2 - 3; g.box(x, y, w + 6, 25, 3, ink(0, 0, 1)); g.box(x, y + 11, w + 5, 3.4, 1.6, [1, 1, 1, 0.92]); if (hs(i, e + 5) > 0.55) { const hx = e ? 100 - w - 1 : w + 1; g.box(hx + (e ? 3 : -3), y + 1, 8, 9, 0.8, ink(0, 0, 0)); g.box(hx + (e ? 3 : -3), y + 6.4, 10, 3, 1.2, ink(1, 0, 0)); g.box(hx + (e ? 2 : -2), y, 2.2, 2.8, 0.5, ink(1, 0, 0)); } }
    // крюки-фонари
    const aim = !s.q && !s.dead ? pick(s) : null; for (const q of s.o) { if (q.y < cy - 10 || q.y > top + 10) continue; const on = s.q?.n === q.n, a = aim?.n === q.n, old = q.n <= s.k; g.box(q.x, q.y + 9, 16.6, 9.6, 4.8, ink(0, 0, 1)); g.box(q.x, q.y + 9, 15, 8, 4, old ? ink(0, 0, 0.3) : q.n % 2 ? ink(1, 0, 0) : ink(0, 1, 0)); g.box(q.x, q.y + 10.6, 11, 1.6, 0.8, [1, 1, 1, 0.5]); g.line(q.x - 3, q.y + 5.4, q.x, q.y, 0.4, col('#5b4630')); g.line(q.x + 3, q.y + 5.4, q.x, q.y, 0.4, col('#5b4630')); if (a) g.ring(q.x, q.y, 5.2 + Math.sin(t * 7) * 0.5, 1.1, ink(0, 0, 1)); g.dot(q.x, q.y, 3.1, ink(0, 0, 1)); g.dot(q.x, q.y, 2.3, on ? col('#ffffff') : col('#ffe08a'), on ? 1 : 0.5, 8, col('#ff9a3d')); }
    if (s.q) { g.line(s.x, s.y, s.q.x, s.q.y, 1.5, ink(0, 0, 1)); g.line(s.x, s.y, s.q.x, s.q.y, 0.75, col('#ffffff'), 0.5, 4, col('#ff5a5f')); } else if (aim) { const dx = aim.x - s.x, dy = aim.y - s.y, l = Math.hypot(dx, dy); for (let i = 1; i < 9; i++) g.dot(s.x + dx * i / 9, s.y + dy * i / 9, 0.6, ink(0, 0, 1)); void l; }
    // падающие с лоскутом ткани
    for (const q of s.g) if (q.a && q.y < top + 12) { const w = Math.sin(t * 3 + q.n) * 0.22, c = ink(1, 0, 0), x = q.x + Math.sin(t * 1.6 + q.n) * 1.2; g.dot(q.x, q.y + 1, 7.4, ink(0, 0, 0)); g.ring(q.x, q.y + 1, 8, 0.8, ink(1, 0, 0)); g.box(x, q.y + 6.6, 10, 4.6, 2.3, c, w, 0.12, 4, ink(1, 0, 0)); for (const e of [-1, 1]) g.line(x + e * 4.2, q.y + 5.4 + e * w * 4, x, q.y + 1, 0.3, ink(0, 0, 1)); g.box(x, q.y - 1.6, 3.6, 4.6, 1.6, ink(0, 1, 0)); g.dot(x, q.y + 1.5, 2, ink(0, 0, 1)); g.dot(x, q.y + 1.5, 1.4, ink(0, 0, 0)); for (const e of [-1, 1]) g.line(x + e * 1.5, q.y - 0.6, x + e * 3.2, q.y + 2 + Math.sin(t * 12 + e) * 0.8, 1, ink(0, 1, 0)); }
    v.trail(g, 2); // спасённые держатся за красный шарф
    const p = v.pts ?? [], n = Math.min(s.sv, 6); for (let i = 1; i <= n; i++) { const j = p.length - 2 - i * 12; if (j < 0) break; const x = p[j], y = p[j + 1]; g.box(x, y - 1.4, 3, 3.8, 1.4, hsl(i * 71 + 200, 0.6, 0.5)); g.dot(x, y + 1.2, 1.6, col('#ffe0c2')); }
    v.hero(g, s.x, s.y, 3.5); for (let i = 0; i < 5; i++) { const q = i / 5; g.box(s.x - s.vx * (3 + i * 2.6), s.y - s.vy * (3 + i * 2.6) + Math.sin(t * 14 - i) * 1.1 * q, 2.6 - q * 1.2, 2.6 - q * 1.2, 0.8, col('#ff3b4a'), i + t * 3); }
    const f = s.f; g.quad(-5, f - 110, 105, f - 110, 105, f - 3, -5, f - 3, [1, 1, 1, 1], [0.96, 0.99, 1, 0.9]); for (let j = 0; j < 13; j++) g.dot(j * 8.6 - 2, f - 4 + Math.sin(t * 1.1 + j * 1.7) * 2.6, 8.4, [1, 1, 1, 0.75], 0, 0, [0.86, 0.94, 1, 0.9]); void al; void lerp;
  },
};
