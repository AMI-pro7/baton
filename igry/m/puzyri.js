// Пузыри: держи, и мыльный пузырь растёт. Отпусти, пока он не задел соседей. Чем он больше, тем лучше.
const hard = (s) => Math.min(1, s.score / 60), X0 = 4, X1 = 96, Y0 = 48, Y1 = 146;
const room = (s, x, y) => { let r = Math.min(x - X0, X1 - x, y - Y0, Y1 - y); for (const q of s.b) if (!q.k) r = Math.min(r, dist(q.x - x, q.y - y) - q.r); return r; };
game({
  id: 'puzyri', lvl: 1, tag: 'hold', hold: true, fam: 'grow',
  name: { ru: 'Пузыри', en: 'Bubbles' }, how: { ru: 'Держи: растёт. Отпусти, пока не задел', en: 'Hold to grow, let go before it touches' },
  ink: ['#f4fbff', '#ff6fa3', '#4bb3e6', '#2d4064'], sky: ['b30', 'b10'], music: 'calm', goals: [6, 14, 25, 39, 56, 76, 98, 124],
  text: { ru: 'Держи палец, и мыльный пузырь растёт. Отпусти, пока он не коснулся соседей или края, и пузырь полетит с остальными. Большой, почти до самых соседей, стоит два очка, поменьше одно. Задел соседа, лопнут оба. Дальше пузырей больше, и растут они быстрее.', en: 'Hold your finger and a soap bubble grows. Let go before it touches its neighbours or the edge and it floats off with the rest. A big one that almost fills the gap gives two points, a smaller one gives one. Touch a neighbour and both pop. Later there are more bubbles and they grow faster.' },
  start(s) { s.miss = 0; s.n = 0; s.b = []; s.t = 0; s.pop = []; for (const [x, y, r] of [[22, 124, 11], [80, 74, 12]]) s.b.push({ n: ++s.n, x: x + rand(-3, 3), y: y + rand(-3, 3), r, a: rand(6), k: 0, t: 99 }); this.next(s); },
  next(s) { const cap = Math.round(mix(3, 7, hard(s))); for (let i = 0, c = s.b.filter((q) => !q.k).length; i < s.b.length && c > cap; i++) if (!s.b[i].k) { s.b[i].k = 1; c--; } let B = null, l = -1; for (let j = 0; j < 5 && l < 12; j++) { const o = j ? s.b.find((q) => !q.k) : null; if (o) o.k = 1; l = -1; for (let i = 0; i < 40; i++) { const x = rand(16, 84), y = rand(60, 132), r = Math.min(room(s, x, y), mix(23, 17, hard(s)) + rand(4)) - (s.x && dist(x - s.x, y - s.y) < 12 ? 9 : 0); if (r > l) { l = r; B = [x, y]; } } } s.x = B[0]; s.y = B[1]; s.r = 2.5; s.on = 0; s.w = 0; s.idle = 0; s.age = 0; s.v = mix(0.15, 0.31, hard(s)); },
  step(s, hand) {
    s.t++; for (const q of s.pop) q.t++; s.pop = s.pop.filter((q) => q.t < 24); for (const q of s.b) { q.t++; if (q.k) { q.y += 0.3 + q.t * 0.001 + 0.9; q.x += sin(s.t * 0.03 + q.a) * 0.2; } else { const m = mix(0.02, 0.07, hard(s)); q.x += sin(s.t * 0.017 + q.a) * m; q.y += cos(s.t * 0.013 + q.a) * m; } } s.b = s.b.filter((q) => q.y < 225); if (s.w > 0) { if (--s.w <= 0) this.next(s); return; } s.age++;
    const lose = () => { s.miss++; s.w = 64; s.pop.push({ n: ++s.n, x: s.x, y: s.y, r: s.r, t: 0 }); fx('hit', s.x, s.y); if (s.miss > 2) s.dead = true; };
    if (hand.down) { s.on = 1; s.idle = 0; s.r += s.v; const R = room(s, s.x, s.y); if (s.r >= R) { for (const q of s.b) if (!q.k && dist(q.x - s.x, q.y - s.y) - q.r <= s.r + 0.1) { s.pop.push({ n: ++s.n, x: q.x, y: q.y, r: q.r, t: 0 }); q.y = 999; } lose(); } return; }
    if (s.on) { const R = room(s, s.x, s.y); s.on = 0; if (s.r > 6.5) { const big = s.r > R * 0.72; s.score += big ? 2 : 1; fx(big ? 'coin' : 'eat', s.x, s.y, big ? 2 : 1); if (R - s.r < 1.2) fx('near', s.x, s.y); s.b.push({ n: ++s.n, x: s.x, y: s.y, r: s.r, a: rand(6), k: 0, t: 0 }); s.w = 26; s.r = 0.1; } return; }
    if (++s.idle > 330) lose();
  },
  bot(s) { const R = room(s, s.x, s.y); return s.w === 0 && s.age > 8 && s.r < R * 0.8 - s.v * 3; },
  bub(p, x, y, r, c, a) { p.dot(x, y, r, c === 'a' ? 'a20' : 'b20'); p.dot(x + r * 0.07, y - r * 0.07, r * 0.86, c === 'a' ? 'a10' : 'b10'); p.ring(x, y, r, Math.max(0.5, r * 0.08), c === 'a' ? 'a' : 'b70'); if (r > 4) { p.ring(x, y, r * 0.78, r * 0.11, 'paper', 0.17, 1.35); p.ring(x, y, r * 0.78, r * 0.09, 'paper', 0.05, 0.1); p.ring(x, y, r * 0.8, r * 0.1, c === 'a' ? 'b40' : 'a30', 0.16, -1.9); } },
  draw(s, p) {
    for (const [x, y, r] of [[10, 158, 9], [22, 161, 11], [34, 157, 8]]) p.dot(x, y, r, 'paper'); p.dot(14, 22, 42, 'b40'); p.dot(86, 14, 50, 'b40'); p.box(50, 4, 130, 50, 'b60'); p.box(50, 28.6, 130, 1.8, 'b80'); for (const x of [8, 30, 66, 92]) for (const e of [-1, 0, 1]) p.line(x + e * 1.2, 27, x + e * 3.4, 33 + (e ? 0 : 2), 1.2, 'b80');
    for (const q of s.b) { const k = q.t < 14 ? 1 + sin(q.t * 0.45) * 0.05 * (1 - q.t / 14) : 1; this.bub(p, q.x, q.y, q.r * k, 'b', q.a); }
    const live = s.w === 0, y = live ? s.y - s.r * 0.98 : s.y - 4; if (!s.dead) { const bx = mix(s.x, 50, 0.5); p.line(bx, 26, s.x, y - 5, 2.2, 'a+dark20'); p.ring(s.x, y - 1.6, 4, 1.4, 'a+dark20'); p.box(bx, 30, 15, 16, 'paper', 2.4); p.box(bx, 27.6, 15, 6, 'a70'); p.box(bx, 38, 17, 2.4, 'a70', 1.2); }
    if (live) { const R = room(s, s.x, s.y); if (s.score < 14) { for (let i = 0; i < 16; i++) p.ring(s.x, s.y, Math.max(s.r, R), 0.9, 'dark40', 0.03, i * 0.3927); } this.bub(p, s.x, s.y, s.r, 'a', 0); }
    for (const q of s.pop) for (let i = 0; i < 9; i++) { const a = i * 0.698, r = q.r + q.t * 0.35; p.dot(q.x + cos(a) * r, q.y + sin(a) * r, Math.max(0.1, 1.5 - q.t * 0.06), 'b80'); }
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
