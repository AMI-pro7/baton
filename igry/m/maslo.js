// Намажь: веди ножом по тосту, масло должно дойти до самых краёв. На стол заезжать не надо.
const hard = (s) => Math.min(1, s.score / 170), CX = 50, CY = 92;
// форма: 0 тост, 1 бублик с дыркой, 2 половинка наискосок; e — запас от края
const inside = (k, x, y, e) => (k === 0 ? Math.abs(x) < (y > 6 ? 36 : 32) - e && y > -30 + e && y < 30 - e : k === 1 ? dist(x, y) < 35 - e && dist(x, y) > 11 + e : y > -27 + e && Math.abs(x) * 0.87 + y * 0.5 < 19 - e);
const spread = (k) => { const c = [], row = (y, w) => { const m = Math.round((w * 2) / 7.2); for (let i = 0; i <= m; i++) c.push([m ? -w + (i * 2 * w) / m : 0, y]); }; if (k === 0) for (let i = 0; i < 9; i++) row(-25.6 + i * 6.4, i > 4 ? 30 : 26); else if (k === 2) for (let i = 0; i < 8; i++) row(-22.6 + i * 6.7, Math.max(0, (19 - (-22.6 + i * 6.7) * 0.5) / 0.87 - 6)); else for (const [r, n] of [[16.4, 15], [23, 21], [29.6, 27]]) for (let i = 0; i < n; i++) c.push([cos((i * 6.28319) / n) * r, sin((i * 6.28319) / n) * r]); return c; };
game({
  id: 'maslo', lvl: 1, tag: 'think', touch: 'move', fam: 'spread',
  name: { ru: 'Намажь', en: 'Butter Up' }, how: { ru: 'Намажь тост до краёв, стол не пачкай', en: 'Butter it to the edge, not the table' },
  ink: ['#f2f8f9', '#ffc02e', '#5fb0cc', '#5b382c'], sky: ['b30', 'b20'], music: 'kitchen', goals: [30, 66, 112, 168, 234, 310, 396, 492],
  text: { ru: 'Веди пальцем по тосту, и за ножом ляжет масло. Намажь всё до самых краёв, пока не кончилась полоска, и получишь пять очков, а без единого пятна на столе семь. Заедешь на стол или в дырку бублика, потеряешь время. Три недомазанных тоста, и завтрак окончен.', en: 'Slide your finger over the toast and the knife leaves butter behind. Cover it right to the edge before the bar runs out for five points, or seven with no stain on the table. Slip onto the table or into the hole of a bagel and you lose time. Three unfinished toasts end breakfast.' },
  start(s) { s.miss = 0; s.n = 0; s.hx = 50; s.hy = 60; s.on = 0; this.next(s); },
  next(s) { const h = hard(s), k = s.n < 2 ? 0 : Math.floor(rand(3)); s.n++; s.k = k; s.c = spread(k).map(([x, y]) => ({ x, y, v: 0, r: rand(5.2, 5.8) })); s.all = Math.round(mix(720, 128, h)); s.left = s.all; s.done = 0; s.got = 0; s.in = 30; s.out = 0; s.st = []; s.safe = 0; s.lazy = 0; },
  step(s, hand) {
    for (const q of s.c) if (q.v > 0 && q.v < 1) q.v = Math.min(1, q.v + 0.12); s.on = hand.down ? 1 : 0; const ox = s.hx, oy = s.hy; if (hand.down) { s.hx = hand.x; s.hy = hand.y; } if (s.safe > 0) s.safe--; if (s.in > 0) { s.in--; return; }
    if (s.out) { s.out++; if (s.out > 56) this.next(s); return; } s.lazy = hand.down ? 0 : s.lazy + 1; s.left -= s.lazy > 150 ? 3 : 1; if (s.left <= 0) { s.left = 0; s.miss++; s.out = 1; fx('hit', CX, CY); if (s.miss > 2) s.dead = true; return; } if (!hand.down) return;
    for (const f of hand.tap ? [1] : [0.5, 1]) { const x = mix(ox, s.hx, f) - CX, y = mix(oy, s.hy, f) - CY; for (const q of s.c) if (!q.v && dist(q.x - x, q.y - y) < 5.9) { q.v = 0.2; s.done++; if (s.done % 7 === 0) { s.score++; fx('eat', s.hx, s.hy); } } }
    const x = s.hx - CX, y = s.hy - CY; if (!s.safe && !inside(s.k, x, y, -4.6) && dist(x, y) < 52) { s.safe = 50; s.st.push({ n: ++s.n, x: s.hx, y: s.hy }); s.left = Math.max(1, s.left - s.all * 0.12); fx('hit', s.hx, s.hy); }
    if (s.done >= s.c.length) { const k = s.st.length ? 5 : 7; s.score += k; s.out = 1; fx('coin', CX, CY + 20, k); }
  },
  bot(s, m) {
    if (s.in > 12 || s.out) return null; const x = s.hx - CX, y = s.hy - CY; let b = null, l = 1e9; for (const [i, q] of s.c.entries()) if (!q.v) { const d = dist(q.x - x, q.y - y) + dist(q.x, q.y) * -0.12 - (m.i === i ? 5 : 0); if (d < l) { l = d; b = q; m.i = i; } } if (!b) return null;
    if (s.k === 1) { const a = atan2(y, x); let d = atan2(b.y, b.x) - a; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; if (Math.abs(d) > 0.7) { const t = a + Math.sign(d) * 0.5; return [CX + cos(t) * 23, CY + sin(t) * 23]; } } return [CX + b.x, CY + b.y];
  },
  toast(p, k, x, y, c, e) { if (k === 0) { p.box(x, y - 3, 62 + e, 56 + e, c, 9); p.box(x, y + 17, 70 + e, 27 + e, c, 12); } else if (k === 1) p.dot(x, y, 35 + e / 2, c); else { const q = [-38, -24, -35, -28, 35, -28, 38, -24, 3, 34, -3, 34].map((v) => v * (1 + e * 0.022)); p.shape(q.map((v, i) => v + (i % 2 ? y : x)), c); } },
  draw(s, p) {
    p.box(50, 90, 130, 230, 'b30'); p.box(50, 158, 130, 50, 'b20'); p.box(50, 133, 130, 2, 'b50'); const o = s.out > 20 ? (s.out - 20) * (s.out - 20) * 0.12 : s.in > 0 ? -s.in * s.in * 0.15 : 0, X = CX + o;
    p.dot(X + 1, CY - 2.4, 47, 'b50'); p.dot(X, CY, 47, 'paper'); p.dot(X, CY, 42, 'dark10'); p.dot(X, CY, 41, 'paper'); for (const q of s.st) { p.dot(q.x + o, q.y, 4.6, 'a'); p.dot(q.x + o + 3.6, q.y - 2, 2.6, 'a'); p.dot(q.x + o - 1, q.y + 1.4, 1.2, 'a40'); }
    this.toast(p, s.k, X + 1, CY - 2.2, 'dark20', 2); this.toast(p, s.k, X, CY, 'a60+dark60', 1); this.toast(p, s.k, X, CY, 'a40+dark30', -5); if (s.k === 1) { p.dot(X, CY, 13.4, 'a60+dark60'); p.dot(X, CY, 10.6, 'dark10'); p.dot(X, CY - 0.8, 10.2, 'paper'); }
    for (const [i, q] of s.c.entries()) if (!q.v && (i * 7) % 15 === 3) p.dot(X + q.x, CY + q.y, 1, 'a40+dark50'); for (const q of s.c) if (q.v) p.dot(X + q.x + 0.3, CY + q.y - 0.9, q.r * q.v, 'a70+dark20'); for (const q of s.c) if (q.v) p.dot(X + q.x, CY + q.y, q.r * q.v, 'a80'); for (const [i, q] of s.c.entries()) if (q.v && i % 11 === 4) p.box(X + q.x, CY + q.y, 6, 1.6, 'a40', 0.8, 0.5);
    p.box(20, 43, 27, 15, 'dark20', 3); p.box(20, 44.6, 27, 14, 'paper', 3); p.box(20, 47, 20, 10, 'a', 2); p.box(20, 50.4, 20, 3.4, 'a60', 1.6);
    { const x = s.hx, y = s.hy, a = 0.72, c = cos(a), q = sin(a), at = (u, v) => [x + u * c - v * q, y + u * q + v * c], po = (w) => { const r = []; for (let i = 0; i < w.length; i += 2) r.push(...at(w[i], w[i + 1])); return r; }; p.shape(po([-4, -3.4, 19, -4.4, 19, 2, -1, 2.6, -5, 0]).map((v, i) => v + (i % 2 ? -1.6 : 0.8)), 'dark30'); p.shape(po([-4, -3.4, 19, -4.4, 19, 2, -1, 2.6, -5, 0]), 'dark30'); p.shape(po([-3.2, -2.6, 18.4, -3.6, 18.4, 1.3, -1, 1.8, -4, 0]), 'paper'); const [u, v] = at(31, -1); p.box(u, v, 25, 6.4, 'b+dark40', 3, a); if (s.on) { const [g, h] = at(1, -1); p.box(g, h, 7, 3.4, 'a', 1.6, a); } }
    p.box(50, 150, 72, 5.4, 'paper', 2.7); const L = 69 * clamp(s.left / s.all, 0.01, 1); p.box(15.5 + L / 2, 150, L, 3.4, s.left < s.all * 0.25 ? 'dark60+a60' : 'a', 1.7); for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
