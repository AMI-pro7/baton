// Кофе: слева молоко, справа кофе. Держи нужную половину экрана и отпусти, когда слой дошёл до метки.
const hard = (s) => Math.min(1, s.score / 46), B = 58, flow = (s) => mix(0.19, 0.31, hard(s)), tol = (s) => mix(3.6, 2.2, hard(s)), SIDE = [22, 78];
game({
  id: 'kofe', lvl: 2, tag: 'hold', touch: 'move', fam: 'pour',
  name: { ru: 'Кофе', en: 'Latte' }, how: { ru: 'Держи слева молоко, справа кофе', en: 'Hold left for milk, right for coffee' },
  ink: ['#fbf4ea', '#2fa8a0', '#8b5337', '#33252c'], sky: ['a20', 'a10'], music: 'kitchen', goals: [7, 16, 27, 41, 58, 78, 100, 126],
  text: { ru: 'Слева молоко, справа кофе. Держи палец на той половине экрана, куда показывает стрелка, и отпусти, когда слой дойдёт до цветной метки на стакане. Ровный слой стоит два очка, полный стакан ещё два. Перелил или не успел, заказ пропал.', en: 'Milk is on the left, coffee on the right. Keep your finger on the half of the screen the arrow points at and let go when the layer reaches the coloured mark on the glass. A neat layer gives two points, a full glass two more. Pour too much or run out of time and the order is lost.' },
  start(s) { s.miss = 0; s.n = 0; this.next(s); },
  next(s) { const h = hard(s), c = s.n ? Math.min(5, 2 + Math.floor(rand(s.score / 16, 1 + s.score / 12))) : 2, H = mix(36, 52, h) + rand(-3, 3); let k = Math.floor(rand(2)), y = 0; s.g = []; for (let i = 0; i < c; i++) { y += (H / c) * rand(0.8, 1.2); s.g.push({ k, to: Math.min(y, 55) }); k = 1 - k; } s.n++; s.i = 0; s.h = 0; s.t0 = 0; s.t1 = 0; s.bad = 0; s.wrong = 0; s.out = 0; s.in = 26; s.all = Math.round((H / flow(s) + c * 23 + 34) * mix(2.8, 0.9, h)); s.left = s.all; s.L = []; s.pour = 0; s.lazy = 0; },
  fail(s, x, y) { s.bad = 1; s.out = 1; s.miss++; fx('hit', x, y); if (s.miss > 2) s.dead = true; },
  step(s, hand) {
    if (s.in > 0) s.in--; const on = hand.down && !s.out && s.in < 8 ? (hand.x < 50 ? 0 : 1) : -1; s.t0 = clamp(s.t0 + (on === 0 ? 0.09 : -0.14), 0, 1); s.t1 = clamp(s.t1 + (on === 1 ? 0.09 : -0.14), 0, 1); s.pour = 0;
    if (s.out) { s.out++; if (s.out > 62) this.next(s); return; } s.lazy = hand.down ? 0 : s.lazy + 1; s.left -= s.lazy > 150 ? 3 : 1; if (s.left <= 0) { this.fail(s, 50, B + 20); return; }
    const q = s.g[s.i], T = tol(s), k = s.t0 > 0.72 ? 0 : s.t1 > 0.72 ? 1 : -1;
    if (k >= 0) { s.pour = k + 1; if (k !== q.k) { s.wrong++; if (s.wrong > 20) this.fail(s, 50, B + s.h); return; } s.h += flow(s); if (s.h > q.to + T) { this.fail(s, 50, B + s.h); } return; }
    if (s.h >= q.to - T) { const clean = Math.abs(s.h - q.to) < T * 0.4; s.score += clean ? 2 : 1; s.L.push({ k: q.k, h: s.h }); fx(clean ? 'coin' : 'land', 50, B + s.h, clean ? 2 : 1); s.i++; s.wrong = 0; if (s.i >= s.g.length) { s.score += 2; s.out = 1; fx('coin', 50, B + s.h + 12, 2); } }
  },
  bot(s) { if (s.out || s.in > 7) return null; const q = s.g[s.i], e = ((s.n * 7 + s.i * 3) % 5 - 2) * 0.28 * tol(s); return s.h < q.to + e - flow(s) * 2.6 ? [SIDE[q.k], 96] : null; },
  pot(p, side, t, c) {
    const a = side * 0.95 * t, X = 50 + side * (29 - 6 * t), Y = 134 + t * 1, d = -side, at = (x, y) => [X + d * x * cos(a) - y * sin(a), Y + d * x * sin(a) + y * cos(a)], poly = (q) => { const o = []; for (let i = 0; i < q.length; i += 2) o.push(...at(q[i], q[i + 1])); return o; };
    const [hx, hy] = at(-12, 0); p.ring(hx, hy, 7, 2.4, c ? 'dark80' : 'dark30'); if (!c) { p.shape(poly([-10.8, 13, 9, 13, 16.4, 13, 9.8, 2, 11.6, -12.6, -11.6, -12.6]), 'dark40'); p.shape(poly([-9.8, 12, 9, 12, 14.4, 12, 8.8, 2, 10.6, -11.6, -10.6, -11.6]), 'paper'); p.shape(poly([-9.6, 3, 8.6, 3, 9.2, -3, -10, -3]), 'a50'); }
    else { p.shape(poly([-9, 11, 9, 11, 15.6, 12, 9.8, 2, 11.6, -12, -11.6, -12]), 'b+dark20'); p.shape(poly([-9, 11, 9, 11, 7, 15.4, -7, 15.4]), 'dark80'); const [u, v] = at(0, 17); p.dot(u, v, 2, 'dark'); p.shape(poly([-6.4, 7, -3.6, 7, -4.6, -8, -7.6, -8]), 'b60'); }
    return at(c ? 15.2 : 14, 12);
  },
  draw(s, p) {
    p.box(50, 130, 130, 150, 'a20'); p.box(20, 153, 40, 2.6, 'b60'); for (const [x, c] of [[14, 'a50'], [26, 'paper']]) { if (x < 70) { p.box(x, 159.4, 8.4, 8.6, c, 2.4); p.ring(x + 5, 159.6, 2.8, 1, c); } } p.box(50, 64, 130, 20, 'a40'); p.box(50, 73.6, 130, 2, 'a60'); p.box(50, 10, 130, 92, 'b40'); p.box(50, 55, 130, 2.4, 'b60');
    const q = s.g[Math.min(s.i, s.g.length - 1)], T = tol(s), o = s.out > 26 ? (s.out - 26) * (s.out - 26) * 0.14 : s.in > 0 ? -s.in * s.in * 0.16 : 0, X = 50 + o, col = (k) => (k ? 'b' : 'paper');
    p.box(X + 1, 52.2, 52, 4, 'dark20', 2); p.box(X, 53.8, 50, 4, 'paper', 2); p.box(X, 52.6, 32, 2, 'dark10', 1); p.baton(X + 21.5, 57.4, 2.5, 1.57);
    p.box(X, B + 29, 36, 62, 'a10', 4); p.box(X, B + 28.6, 32.6, 58.6, 'a20', 3);
    let y = 0; for (const l of [...s.L, ...(s.i < s.g.length && s.h > y + 0.05 ? [{ k: q.k, h: s.h }] : [])]) { const h = l.h - y; if (h > 0.02) { p.box(X, B + y + h / 2, 32.6, h + 0.3, col(l.k), y ? 0 : Math.min(3, h / 2)); p.box(X, B + y + h - 0.5, 32.6, Math.min(1, h), l.k ? 'b70' : 'dark10'); } y = l.h; }
    if (s.bad) p.box(X, B + s.h + 1.5, 36, 5, s.pour === 2 || q.k ? 'b' : 'paper', 2.5);
    if (!s.out) for (let i = s.i; i < s.g.length; i++) { const g = s.g[i], on = i === s.i, yy = B + g.to, e = g.k ? 1 : -1; if (on) p.box(X, yy, 36, T * 2, 'a50', 0.8); p.box(X, yy, 38, on ? 1.2 : 0.8, on ? 'a' : 'a50', 0.4); p.dot(X + e * 23, yy, on ? 4.2 : 2.8, on ? 'a' : 'a50'); p.dot(X + e * 23, yy, on ? 2.8 : 1.8, col(g.k)); }
    p.line(X - 17.6, B - 1, X - 17.6, B + 61, 1.3, 'paper'); p.line(X + 17.6, B - 1, X + 17.6, B + 61, 1.3, 'paper'); p.box(X, B - 1.2, 36.4, 2.4, 'paper', 1.2); p.box(X - 12.6, B + 36, 1.8, 30, s.h > 30 && s.L[0] ? 'paper' : 'a10', 0.9);
    if (s.out && !s.bad) { p.dot(X - 7, B + s.h + 2, 6, 'paper'); p.dot(X + 7, B + s.h + 2, 6, 'paper'); p.dot(X, B + s.h + 4.4, 7.4, 'paper'); p.line(X + 7, B + s.h, X + 11, B + 70, 2.2, 'a'); }
    const lip = [this.pot(p, -1, s.t0, 0), this.pot(p, 1, s.t1, 1)]; if (s.pour) { const [lx, ly] = lip[s.pour - 1], to = B + s.h; p.line(lx, ly, lx + (s.pour === 1 ? 1 : -1), to, 2.6, s.pour === 1 ? 'dark20' : 'b'); if (s.pour === 1) p.line(lx, ly, lx + 1, to, 2, 'paper'); }
    if (!s.out && !s.in && !s.pour) { const x = q.k ? 88 : 12, yy = 106 + sin(p.time * 4) * 1.4; p.shape([x - 5.4, yy - 3, x + 5.4, yy - 3, x, yy + 4.4], 'a'); p.box(x, yy - 6, 3.8, 7, 'a', 1); }
    p.box(50, 41, 70, 4.6, 'paper', 2.3); const L = 67 * clamp(s.left / s.all, 0.01, 1); p.box(16.5 + L / 2, 41, L, 2.8, s.left < s.all * 0.25 ? 'b' : 'a', 1.4); for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
