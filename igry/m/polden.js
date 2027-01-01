// Полдень: часы с кукушкой. Стрелка бежит по кругу, тапни, когда она покажет на яркую метку: из домика выглянет батон.
const hard = (s) => Math.min(1, s.score / 50), TAU = 6.2831853, X = 50, Y = 84;
const aim = (s, far) => { s.t = s.a + far; s.w = mix(0.46, 0.2, hard(s)); s.v = mix(0.022, 0.056, hard(s)) * rand(0.9, 1.12); s.ok = 0; s.wait = 0; };
game({
  id: 'polden', lvl: 1, tag: 'tap', fam: 'hand',
  name: { ru: 'Полдень', en: 'Noon' }, how: { ru: 'Тапни, когда стрелка на метке', en: 'Tap when the hand is on the mark' },
  ink: ['#f8f0df', '#e4573d', '#3e7f74', '#2e2521'], sky: ['b10', 'paper'], music: 'walk', goals: [3, 7, 12, 18, 26, 36, 48, 62],
  text: { ru: 'Стрелка бежит по кругу, а на циферблате горит метка. Тапни, пока стрелка внутри, и из домика выглянет батон. Попал в самую середину метки: два очка. Тапнул рано или пропустил метку, теряешь одну жизнь из трёх.', en: 'The hand runs round the clock and a mark glows on the dial. Tap while the hand is inside it and the baton pops out of the little house. Hit the very middle for two points. Tap too early or let the mark go by and you lose one of three lives.' },
  start(s) { s.a = 0.4; s.miss = 0; s.pop = 0; s.row = 0; aim(s, 3.4); },
  step(s, hand) {
    s.pop = s.wait && s.ok ? Math.min(1, s.pop + 0.12) : s.pop * 0.9;
    if (s.wait) { if (--s.wait === 0) aim(s, rand(2.1, 4.9)); return; }
    s.a += s.v; const d = s.a - s.t, x = X + sin(s.t) * 25, y = Y + cos(s.t) * 25;
    if (hand.tap && Math.abs(d) < s.w) { const clean = Math.abs(d) < s.w * 0.36; s.score += clean ? 2 : 1; s.row++; fx(clean ? 'coin' : 'land', x, y, clean ? 2 : 1); s.ok = 1; s.wait = 34; }
    else if (hand.tap || d > s.w) { if (Math.abs(d) < s.w * 1.9 && hand.tap) fx('near', x, y); else fx('hit', x, y); if (++s.miss > 2) s.dead = true; else s.wait = 30; }
  },
  bot: (s) => !s.wait && s.a + s.v >= s.t,
  draw(s, p) {
    const sw = sin(p.time * 2.4) * 0.22, wood = 'a40+b40', deep = 'a60+b50+dark20';
    p.box(50, -4, 130, 34, 'b20'); p.box(50, 14, 130, 2, 'b30'); p.box(54, 78, 70, 78, 'dark10', 4);
    p.line(50, 46, 50 + sin(sw) * 30, 46 - cos(sw) * 24, 1.4, deep); p.dot(50 + sin(sw) * 32, 46 - cos(sw) * 26, 5, 'a'); p.dot(49 + sin(sw) * 32, 47.5 - cos(sw) * 26, 1.6, 'a40');
    for (const [x, l] of [[30, 20], [70, 13]]) { p.line(x, 48, x, 46 - l, 0.8, deep); p.box(x, 40 - l, 6, 13, deep, 3); p.box(x - 1, 41 - l, 1.4, 8, wood, 0.7); }
    p.shape([17, 118, 50, 145, 83, 118], wood); p.box(50, 84, 66, 76, wood, 3); p.box(50, 48.5, 72, 5, deep, 2.5); for (const x of [20, 80]) p.box(x, 84, 3, 66, 'a50+b50+dark10', 1.5);
    p.line(9, 113, 50, 145, 6.4, deep); p.line(91, 113, 50, 145, 6.4, deep); for (const k of [-1, 1]) for (const i of [0.28, 0.72]) p.dot(50 + k * 41 * i, 145 - 32 * i + 0.4, 1.7, 'b60');
    p.box(50, 127, 15, 15, deep, 7); p.box(50, 127, 12, 12.4, 'dark', 6); const o = s.pop; if (o > 0.15) { p.baton(50, 127 + o * 1.5, 3 + o * 2.2, sin(p.time * 9) * 0.25 * o); } else { p.box(50, 127, 11, 11.6, 'b', 5.5); p.dot(53, 127, 0.9, 'paper'); } p.box(50, 119.4, 19, 2.6, deep, 1.3);
    p.dot(X, Y - 1, 31.4, deep); p.dot(X, Y, 30, 'paper'); const c = s.wait ? (s.ok ? 'b' : 'dark30') : 'a', w = s.w, t = s.t;
    p.ring(X, Y, 29, 10, c === 'a' ? 'a40' : c, (w * 2) / TAU, w - t); p.ring(X, Y, 29, 10, c, (w * 0.8) / TAU, w * 0.4 - t);
    for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12, q = i % 3 ? 25.5 : 24; p.line(X + sin(a) * q, Y + cos(a) * q, X + sin(a) * 27, Y + cos(a) * 27, i % 3 ? 1 : 1.9, 'dark'); }
    const hx = sin(s.a), hy = cos(s.a); p.line(X - hx * 5, Y - hy * 5, X + hx * 18, Y + hy * 18, 2.6, 'dark'); p.shape([X + hx * 26, Y + hy * 26, X + hx * 16 + hy * 3.4, Y + hy * 16 - hx * 3.4, X + hx * 16 - hy * 3.4, Y + hy * 16 + hx * 3.4], 'dark'); p.dot(X, Y, 3.4, 'dark'); p.dot(X, Y, 1.4, 'a');
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
