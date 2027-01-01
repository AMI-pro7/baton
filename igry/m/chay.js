// Чай: держи палец, чтобы чайник лил, и отпусти, когда чай дойдёт до черты.
const hard = (s) => Math.min(1, s.score / 40), FLOOR = 42;
// посуда: ширина внизу, ширина вверху, высота
const CUPS = [[30, 36, 34], [20, 24, 46], [18, 40, 32], [34, 28, 38], [14, 18, 54], [26, 44, 26]];
const wide = (s, y) => { const c = CUPS[s.cup]; return mix(c[0], c[1], clamp(y / c[2], 0, 1)); };
const next = (s) => { s.round++; let k = s.round < 2 ? 0 : s.round < 3 ? 1 : Math.floor(rand(6)); if (k === s.cup) k = (k + 1) % 6; s.cup = k; const h = CUPS[k][2]; s.mark = h * (s.round < 3 ? 0.72 : rand(0.45, 0.84)); s.y = 0; s.flow = 0; s.wait = 0; s.ok = 0; s.slide = 70; s.time = 460; s.used = 0; s.tol = mix(4.6, 2, hard(s)); s.rate = mix(7.2, 15, hard(s)) * rand(0.9, 1.15); };
game({
  id: 'chay', lvl: 1, tag: 'hold', hold: true, fam: 'pour',
  name: { ru: 'Чай', en: 'Tea' }, how: { ru: 'Держи, чтобы налить ровно до черты', en: 'Hold to pour right up to the line' },
  ink: ['#f7f0e0', '#d9762b', '#3f8f86', '#33241c'], sky: ['b10', 'a10'], music: 'kitchen', goals: [4, 8, 13, 19, 26, 34, 43, 53],
  text: { ru: 'Держи палец, и чайник льёт чай. Отпусти чуть раньше черты: последние капли ещё долетят. Не долил, можно добавить, но два очка дают только за один точный раз. Узкий стакан наполняется быстро, широкая чашка медленно.', en: 'Hold your finger down and the teapot pours. Let go a little before the line, the last drops are still on their way. Poured too little? Top it up, but only one precise pour gives two points. A narrow glass fills fast, a wide cup slowly.' },
  start(s) { s.round = 0; s.miss = 0; s.cup = -1; s.tilt = 0; s.bad = 0; next(s); },
  step(s, hand) {
    if (s.slide > 0 && !s.wait) s.slide = Math.max(0, s.slide - 3.5); const pour = hand.down && !s.wait && s.slide === 0; s.tilt += ((pour ? 1 : 0) - s.tilt) * 0.2;
    if (pour && hand.tap) { s.used++; fx('jump', 62, 120); } s.flow = clamp(s.flow + (pour ? 0.14 : -0.14), 0, 1); s.y += (s.flow * s.rate) / wide(s, s.y); const top = CUPS[s.cup][2];
    if (s.wait) { if (s.y > top) s.y = top; if (s.wait < 20) s.slide -= 4.5; if (--s.wait === 0) next(s); return; }
    const d = s.y - s.mark, lose = () => { fx(d > 0 && d < s.tol * 1.6 ? 'near' : 'hit', 50, FLOOR + s.y); s.wait = 66; if (++s.miss > 2) s.dead = true; };
    if (d > s.tol) { lose(); return; } if (--s.time <= 0) { lose(); return; }
    if (!hand.down && s.flow === 0 && s.y > 0 && Math.abs(d) <= s.tol) { const k = s.used < 2 && Math.abs(d) < s.tol * 0.45 ? 2 : 1; s.score += k; s.ok = k; fx(k > 1 ? 'coin' : 'land', 50, FLOOR + s.y, k); s.wait = 56; }
  },
  bot(s) { if (s.wait || s.slide > 0) return false; let f = s.flow, y = s.y + ((f + 0.14) * s.rate) / wide(s, s.y); while (f > 0) { f -= 0.14; y += (Math.max(0, f) * s.rate) / wide(s, y); } return y < s.mark; },
  draw(s, p) {
    p.box(18, 132, 30, 44, 'b20', 3); p.box(18, 132, 25, 39, 'paper', 2); p.box(18, 132, 1.6, 40, 'b20'); p.box(18, 134, 26, 1.6, 'b20'); p.dot(25, 142, 5, 'a20');
    p.box(50, 8, 130, 64, 'a30+b20'); p.box(50, 39.5, 130, 3.4, 'a40+b30'); p.box(50, 20, 130, 1, 'a40+b20');
    const [b, t, h] = CUPS[s.cup], x = 50 + s.slide, w = wide(s, s.y), glass = s.cup === 1 || s.cup === 4, over = s.y - s.mark > s.tol, B = FLOOR + 2;
    p.box(x + 2, FLOOR - 1, t + 14, 3.4, 'a50+b40', 1.7); p.box(x, FLOOR + 0.6, t + 12, 2.6, 'paper', 1.3);
    if (!glass) { p.ring(x + (b + t) / 4 + 3, B + h * 0.55, h * 0.27, 3.2, 'b'); } p.shape([x - b / 2 - 2, B - 1, x + b / 2 + 2, B - 1, x + t / 2 + 2, B + h + 2, x - t / 2 - 2, B + h + 2], glass ? 'b40' : 'b'); p.shape([x - b / 2, B + 1, x + b / 2, B + 1, x + t / 2, B + h + 2, x - t / 2, B + h + 2], 'paper');
    const f = s.flow; if (f > 0.02) { p.box(50, (118 + B + s.y) / 2, 1.2 + f * 2.2, 118 - B - s.y, 'a', 0.6); }
    if (s.y > 0.5) { const y = Math.min(s.y, h); p.shape([x - b / 2, B + 1, x + b / 2, B + 1, x + w / 2, B + y, x - w / 2, B + y], over ? 'a+dark30' : 'a'); p.box(x, B + y - 0.8, w, 1.8, 'a50', 0.5); if (f > 0.1) p.box(50, B + y, 6 + f * 4, 2, 'paper', 1); }
    const m = B + s.mark, W = wide(s, s.mark), c = s.wait ? (s.ok ? 'b' : 'dark') : 'dark'; p.box(x, m, W, s.tol * 2, s.y > s.mark - s.tol ? 'a40' : 'a20'); if (s.y > s.mark - s.tol) { const y = Math.min(s.y, h), q = Math.min(y, s.mark + s.tol), lo = s.mark - s.tol; if (q > lo) p.box(x, B + (q + lo) / 2, W - 0.4, q - lo, over ? 'a+dark30' : 'a'); } for (const k of [-1, 1]) p.box(x + k * (W / 2 - 3), m, 6, 1.3, c, 0.6); p.shape([x - W / 2 - 4, m, x - W / 2 - 10, m + 3.6, x - W / 2 - 10, m - 3.6], s.ok ? 'b' : 'a');
    if (s.ok && s.wait) for (const i of [-1, 0, 1]) { const q = (66 - s.wait) * 0.3; p.line(x + i * 7, B + h + 5 + q, x + i * 7 + sin(p.time * 2 + i) * 1.4, B + h + 11 + q, 1.6, 'dark10'); }
    // чайник
    const a = s.tilt * 0.42, C = 1 - a * a / 2, n = a - (a * a * a) / 6, P = (u, v) => [72 + u * C - v * n, 128 + u * n + v * C], D = (u, v, r, k) => { const q = P(u, v); p.dot(q[0], q[1], r, k); }, L = (u0, v0, u1, v1, r, k) => { const q = P(u0, v0), e = P(u1, v1); p.line(q[0], q[1], e[0], e[1], r, k); };
    const hq = P(17, 1); p.ring(hq[0], hq[1], 10, 3.4, 'b+dark40'); L(-10, -7, -18, 1, 6.4, 'b'); L(-18, 1, -22.6, 4.4, 4.4, 'b'); D(0, -1, 15.4, 'b'); D(0, -1, 15.4, 'b'); D(-4, 4, 5, 'b70'); L(-9, 12, 9, 12, 3, 'b+dark40'); D(0, 16.4, 2.8, 'a'); L(-8, -15.6, 8, -15.6, 3, 'b+dark40'); const bq = P(1, -2); p.baton(bq[0], bq[1], 4.4, a + 1.1);
    p.box(50, 27, 56, 4, 'a40+b30', 2); const q = clamp(s.time / 460, 0, 1); p.box(22 + 28 * q, 27, 56 * q, 4, q < 0.3 ? 'a' : 'b', 2);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
