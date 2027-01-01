// Вышка: держи, батон крутит сальто. Отпусти, чтобы войти в воду ровно, как стрелка.
const PI = 3.141592653589793, hard = (s) => Math.min(1, s.score / 70), TOP = 128, SEA = 46, spin = (s) => mix(0.062, 0.125, hard(s)), time = (s) => Math.round(mix(158, 96, hard(s))), tol = (s) => mix(0.66, 0.34, hard(s)), off = (a) => a - Math.round(a / PI) * PI;
game({
  id: 'nyryalka', lvl: 2, tag: 'hold', hold: true, fam: 'flip',
  name: { ru: 'Вышка', en: 'High Dive' }, how: { ru: 'Держи: крутишься. В воду входи ровно', en: 'Hold to spin, enter the water straight' },
  ink: ['#f3fafd', '#ff6b4a', '#2a93c9', '#1f2f4d'], sky: ['b10', 'b30'], music: 'bright', goals: [4, 8, 14, 22, 32, 44, 58, 74],
  text: { ru: 'Батон прыгает с вышки сам. Держи палец, и он крутит сальто, отпусти, и он выпрямится. В воду надо войти ровно, головой или ногами: тогда каждые пол-оборота дают очко, а за чистый вход ещё одно. Плюхнулся плашмя, минус жизнь. Успеешь ли ещё пол-оборота?', en: 'The loaf jumps off the tower by itself. Hold to spin, let go to straighten out. Enter the water straight, head or feet first: every half turn is a point, and a clean entry adds one more. A belly flop costs a life. Is there time for one more half turn?' },
  start(s) { s.t = 0; s.miss = 0; s.st = 0; s.k = 0; s.a = 0; s.x = 27; s.y = TOP; s.w = 0; s.half = 0; s.sp = 0.01; s.big = 0; s.T = 158; s.sx = 60; s.tuck = 0.01; },
  step(s, hand) {
    s.t++; s.sp *= 0.95; s.k++; s.tuck += ((s.st === 1 && hand.down ? 1 : 0) - s.tuck) * 0.25;
    if (s.st === 0) { s.y = TOP + Math.max(0, sin(s.k * 0.21)) * (s.k > 29 ? 4 : 0); if (s.k >= 58) { s.st = 1; s.k = 0; s.T = time(s); s.a = 0; s.w = 0.014; s.half = 0; fx('jump', 27, TOP); } return; }
    if (s.st === 1) { const u = s.k / s.T; s.x = 27 + 35 * u; s.y = TOP + 74 * u - (TOP - SEA + 74) * u * u; s.w += ((hand.down ? spin(s) : 0.0105) - s.w) * (hand.down ? 0.3 : 0.5); s.a += s.w; const n = Math.round(s.a / PI); if (n > s.half && Math.abs(off(s.a)) < 0.12) { s.half = n; fx('note', s.x, s.y); }
      if (u < 1) return; const e = Math.abs(off(s.a)), g = Math.round(s.a / PI); s.sx = s.x; s.sp = 1; s.k = 0; if (e < tol(s) && g > 0) { const c = e < 0.2, v = g + (c ? 1 : 0); s.st = 2; s.big = 0; s.score += v; fx('coin', s.x, SEA + 8, v); if (c) fx('land', s.x, SEA + 16, g); } else { s.st = 3; s.big = 1; fx('hit', s.x, SEA); if (s.t > 660 && ++s.miss > 2) s.dead = true; } return; }
    s.y = SEA - Math.min(1, s.k / 10) * (s.st === 2 ? 34 : 4); if (s.k > (s.st === 2 ? 34 : 50)) { s.st = 0; s.k = 0; s.x = 27; s.y = TOP; s.a = 0; s.tuck = 0.01; }
  },
  bot(s, m) { if (s.st !== 1) return false; const left = s.T - s.k, w = spin(s), n = Math.max(1, Math.floor((s.a + w * (left - 7)) / PI)); if (s.k < 3) m.n = 0; m.n = Math.max(m.n ?? 0, n); if (m.n * PI - s.a > w * left) m.n = Math.max(1, n); return s.a < m.n * PI - 0.0105 * Math.max(0, left - (m.n * PI - s.a) / w) * 0.9 - w * 1.2; },
  draw(s, p) {
    p.dot(76, 150, 8, 'a30'); for (const [x, y, r] of [[52, 128, 6], [60, 131, 8], [69, 127, 6]]) p.dot(x, y, r, 'paper'); for (const [x, r] of [[40, 11], [56, 15], [74, 12], [92, 16], [108, 14]]) p.dot(x, 62, r, 'b40+a10'); p.box(70, 52, 90, 24, 'paper'); p.box(70, 54, 90, 3, 'b40');
    p.box(8, 92, 7, 104, 'dark70', 1); p.box(-5, 92, 4, 104, 'dark70', 1); for (let i = 0; i < 7; i++) p.box(1.6, 58 + i * 11, 12, 1.8, 'dark60'); p.box(6, 126.4, 44, 3.4, 'dark', 1); p.box(12, 129, 40, 2.2, 'a', 1); p.line(8, 130, 8, 142, 1.3, 'dark70'); p.line(-10, 142, 8, 142, 1.6, 'dark70'); p.box(6, 86, 34, 3, 'dark70', 1); p.box(8, 88.4, 32, 1.8, 'a50', 0.9);
    p.box(50, 10, 130, 70, 'b70'); p.box(50, 24, 130, 20, 'b80'); p.box(50, -4, 130, 44, 'b80+dark10'); for (const [x, y, w] of [[14, 36, 20], [84, 32, 26], [40, 20, 24]]) p.box(x, y, w, 1.8, 'b50', 0.9);
    const u = s.st === 1 ? s.k / s.T : 0, e = Math.abs(off(s.a)), good = s.st === 1 && e < tol(s) && s.a > 1.6, tx = 62, r = 8; p.box(tx, SEA - 1, 30, 4.4, 'b40', 2.2); p.box(tx, SEA - 1, 22, 2.6, 'paper', 1.3);
    if (s.st === 1) { const R = 18; p.ring(s.x, s.y + 13, R, 1.6, good ? 'a' : 'paper'); if (s.half > 0) { p.dot(s.x + 19, s.y + 30, 6.6, 'a'); p.num(s.x + 19, s.y + 30, 7.4, String(s.half), 'paper'); } }
    const a = -s.a, X = s.x, Y = s.y + (s.st === 1 ? 13 : s.st === 0 ? 15.4 : 4), Q = (i, j) => [X + cos(a) * i - sin(a) * j, Y + sin(a) * i + cos(a) * j], L = (q, z, w, k) => p.line(q[0], q[1], z[0], z[1], w, k); const body = () => { if (!s.dead) { const t = s.tuck; for (const d of [-1, 1]) { const A = Q(d * 3, -9), B = Q(mix(d * 3, 9, t), mix(-15.4, -9 + d, t)); L(A, B, 2.6, 'dark'); const C = Q(d * 6.4, 4), D = Q(s.st === 1 ? mix(d * 3, 8, t) : d * 11, s.st === 1 ? mix(18.6, -4 + d, t) : -1); L(C, D, 2.4, 'dark'); } } p.baton(X, Y, r, a); if (!s.dead) { const H = Q(0, 8.4); p.box(H[0], H[1], 14.6, 3.4, 'a', 1.2, a); } };
    if (s.st < 2 || s.st === 3) body(); if (s.st === 3 || s.dead) p.box(50, 40, 130, 5, 'b70');
    if (s.sp > 0.05) { const H = s.big ? 26 : 17, n = s.big ? 3 : 1, z = 1 - s.sp, w = Math.min(1, z * 1.5); for (let i = -n; i <= n; i++) { const e = s.big ? i : i * 0.8, r = (s.big ? 4.2 : 3) * (1 - w * 0.75); p.dot(s.sx + e * (4 + 13 * w), SEA + (H - Math.abs(i) * 4) * 4 * w * (1 - w) + 1, r, 'paper'); if (i) p.dot(s.sx + e * (3 + 8 * w), SEA + (H - 3) * 2.6 * w * (1 - w) + 1, r * 0.7, 'paper'); } p.box(s.sx, SEA - 1, 20 + z * 40, 2.4, 'paper', 1.2); }
    p.box(88, 168, 23, 8.4, 'paper', 4.2); for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
