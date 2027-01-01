// Тостер: хлеб румянится на глазах. Тапни, когда он золотистый, а не бледный и не чёрный.
const hard = (s) => Math.min(1, s.score / 46), GOLD = 1, TAU = 6.2831853;
const next = (s) => { const h = hard(s); s.round++; s.t = 0; s.T = mix(200, 60, h) * rand(0.85, 1.2); s.w = mix(0.2, 0.1, h); s.run = s.score > 12 ? rand(0, 0.9) : 0; s.blind = s.score > 18 && rand() < 0.4 ? 1 : 0; s.come = 1; s.wait = 0; s.ok = 0; s.fly = 0; s.kind = Math.floor(rand(3)); };
const go = (s) => (1 + s.run * (s.t - 0.5)) / s.T;
// цвет хлеба по готовности: бледный, золотой, чёрный
const tone = (t) => { const a = Math.round(clamp(8 + 62 * t, 8, 82)), d = Math.round(clamp((t - 1.06) * 150, 0, 82)); return 'a' + a + (d ? '+dark' + d : ''); };
game({
  id: 'toster', lvl: 1, tag: 'tap', fam: 'colour',
  name: { ru: 'Тостер', en: 'Toaster' }, how: { ru: 'Тапни, когда хлеб золотистый', en: 'Tap when the bread is golden' },
  ink: ['#fbf3e2', '#e58a2b', '#5b9aa0', '#33261e'], sky: ['b20', 'b10'], music: 'kitchen', goals: [3, 7, 12, 18, 26, 35, 46, 59],
  text: { ru: 'Хлеб в тостере темнеет. Тапни, когда он станет золотистым, как на картинке на стене. Стрелка на тостере подсказывает, но иногда она ломается, и смотреть надо только на хлеб. Бледный или подгоревший тост отнимает жизнь.', en: 'Bread slowly browns in the toaster. Tap when it turns golden, like the picture on the wall. The dial helps, but sometimes it breaks and you must watch the bread itself. A pale or burnt slice costs a life.' },
  start(s) { s.round = 0; s.miss = 0; s.score = 0; next(s); s.T = 190; },
  step(s, hand) {
    if (s.wait) { s.fly = Math.min(1, s.fly + 0.035); if (--s.wait === 0) next(s); return; } if (s.come > 0) { s.come = Math.max(0, s.come - 0.07); return; }
    s.t += go(s); const d = s.t - GOLD, lose = () => { fx('hit', 50, 108); s.wait = 50; if (++s.miss > 2) s.dead = true; };
    if (hand.tap && s.t > 0.12) { if (Math.abs(d) < s.w) { const k = Math.abs(d) < s.w * 0.36 ? 2 : 1; s.score += k; s.ok = k; fx(k > 1 ? 'coin' : 'land', 50, 112, k); s.wait = Math.round(mix(52, 36, hard(s))); } else { if (Math.abs(d) < s.w * 1.7) fx('near', 50, 112); lose(); } } else if (d > s.w + 0.22) lose();
  },
  bot: (s) => !s.wait && !s.come && s.t + go(s) >= GOLD,
  bread(p, x, y, k, c, kind, a = 0) { const C = cos(a), S = sin(a), B = (u, v, w, h, col, r) => p.box(x + (u * C - v * S) * k, y + (u * S + v * C) * k, w * k, h * k, col, r * k, a), crust = (c = c === 'sample' ? tone(1) : c) + '+dark18'; B(0, -3, 32, 30, crust, 4); B(0, 8, 37, 15, crust, 7.4); B(0, -3, 27.6, 26, c, 3); B(0, 8, 32.4, 10.6, c, 5.2); if (kind === 1) for (const [u, v] of [[-8, 4], [6, 7], [0, -4], [9, -8], [-7, -10]]) B(u, v, 3.2, 1.6, crust, 0.8); if (kind === 2) for (const u of [-7, 0, 7]) B(u, -1, 1.5, 14, crust, 0.7); },
  draw(s, p) {
    // стена, полка, образец
    p.box(50, 8, 130, 68, 'a30+dark10'); p.box(50, 41, 130, 3, 'a40+dark20'); p.box(17, 136.6, 26, 28, 'dark10', 3); p.box(16, 138, 26, 28, 'a', 3); p.box(16, 138, 21, 23, 'paper', 2); this.bread(p, 16, 137.6, 0.44, 'sample', 0);
    p.line(74, 198, 74, 152, 1, 'dark60'); p.shape([65, 142, 83, 142, 78, 154, 70, 154], 'b'); p.dot(74, 141, 3.4, 'a30');
    const t = s.t, c = tone(t), up = s.wait ? s.fly * (2.1 - s.fly) * 34 : 0, y = 100 + s.come * 62 + up, bad = s.wait && !s.ok; this.bread(p, 50, y, 1, c, s.kind, s.wait ? -sin(s.fly * 3) * 0.1 : 0);
    if (s.ok && s.fly > 0.3) { p.box(50, y + 1, 12, 9, 'a20', 2.4); p.box(50, y + 2, 9, 5, 'paper', 1.6); } if (t > 1.1 && !s.ok) for (const i of [-1, 0, 1]) { const q = ((p.time * 0.5 + i * 0.37) % 1 + 1) % 1; p.dot(50 + i * 9 + sin(p.time * 2 + i * 2) * 2, y + 16 + q * 16, 2 + q * 3.4, 'dark20'); }
    // тостер
    p.box(53, 41, 76, 5, 'a40+dark40', 2.5); p.box(50, 68, 74, 50, 'b+dark30', 13); p.box(50, 69.4, 74, 48, 'b', 13); p.box(50, 91.4, 46, 4, 'dark', 2); p.box(50, 88, 58, 2.4, 'b60', 1.2); for (const x of [-24, 24]) p.box(50 + x, 43, 10, 5, 'dark', 2);
    const ly = s.wait || s.come ? 80 : 60; p.box(89, 70, 2.4, 30, 'b+dark60', 1.2); p.box(91, ly, 8, 5, 'dark', 2); if (!s.wait && !s.come) for (const x of [-20, 20]) p.box(50 + x, 84, 7, 1.6, 'a60', 0.8);
    // шкала
    const X = 50, Y = 62, R = 15, A = (q) => -2.1 + (clamp(q, 0, 1.5) / 1.5) * 4.2, arc = (a, b, k) => p.ring(X, Y, R - 2, 5, k, (b - a) / TAU, -a); p.dot(X, Y, R + 1.6, 'b+dark40'); p.dot(X, Y, R, 'paper');
    if (s.blind) p.num(X, Y, 11, '?', 'dark40'); else { arc(A(0), A(1 - s.w), 'a20'); arc(A(1 - s.w), A(1 + s.w), 'a'); arc(A(1 + s.w), A(1.5), 'dark60'); const a = A(t); p.line(X, Y, X + sin(a) * 11, Y + cos(a) * 11, 2, 'dark'); p.dot(X, Y, 2.8, 'dark'); }
    p.baton(21, 62, 4.6, 0.5); p.dot(79, 62, 4, 'paper'); p.dot(79, 62, 2.4, bad ? 'dark' : s.ok ? 'b60' : 'a');
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
