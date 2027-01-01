// Метроном: касайся, когда стрелка ровно посередине. Шторка понемногу закрывает середину, считай про себя.
const PI = 3.14159, hard = (s) => Math.min(1, s.score / 60), beat = (s) => mix(78, 46, hard(s)), tol = (s) => mix(15, 7.5, hard(s)), OX = 50, OY = 58, L = 63;
game({
  id: 'metronom', lvl: 2, tag: 'tap', fam: 'beat',
  name: { ru: 'Метроном', en: 'Metronome' }, how: { ru: 'Касайся, когда стрелка посередине', en: 'Tap when the arm is in the middle' },
  ink: ['#f8f3ea', '#f0653e', '#6a79b8', '#2c2a47'], sky: ['b20', 'b10'], music: 'dance', goals: [7, 16, 28, 43, 61, 82, 106, 132],
  text: { ru: 'Стрелка метронома качается туда и обратно. Касайся экрана каждый раз, когда она проходит ровно посередине. Точно в такт два очка, восемь подряд ещё два. Потом шторка понемногу закрывает середину, и такт приходится чувствовать. Пропуск или касание мимо отнимает попытку.', en: 'The arm of the metronome swings back and forth. Tap every time it passes the exact middle. Right on the beat gives two points, eight in a row two more. Then a shutter slowly covers the middle and you have to feel the beat. Missing one or tapping off the beat costs a try.' },
  start(s) { s.miss = 0; s.f = -PI / 2; s.ok = 0; s.free = 1; s.row = 0; s.w = 0.001; s.hit = 0; s.good = 0; s.k = 0; },
  step(s, hand) {
    const v = PI / beat(s), T = tol(s); s.f += v; if (s.hit > 0) s.hit--; s.w += (mix(0, 0.3, clamp((s.score - 9) / 40, 0, 1)) + 0.001 - s.w) * 0.02; const d = s.f / v, lose = (x) => { s.row = 0; s.ok = 2; if (s.free > 0 && x) { s.free--; return; } s.miss++; s.free = 2; s.hit = 20; s.good = 0; fx('hit', OX, OY + L); if (s.miss > 2) s.dead = true; };
    if (d > T && !s.ok) lose(1); if (s.f > PI / 2) { s.f -= PI; s.ok = 0; s.k++; } if (s.dead || !hand.tap || s.ok === 1) return;
    if (Math.abs(d) <= T && !s.ok) { const clean = Math.abs(d) < T * 0.4; s.ok = 1; s.free = 0; s.hit = 20; s.good = clean ? 2 : 1; s.score += clean ? 2 : 1; s.row++; fx('note', 50, 90, [0, 4, 7, 4][s.k % 4]); fx(clean ? 'coin' : 'eat', OX, OY + L + 8, clean ? 2 : 1); if (s.row % 8 === 0) { s.score += 2; fx('coin', OX, OY + L - 14, 2); } } else if (!s.ok && !s.free) lose(0);
  },
  bot(s) { const d = (s.f * beat(s)) / PI; return !s.ok && d > -2.5 && d < tol(s) * 0.6; },
  draw(s, p) {
    const a = sin(s.f) * 0.5 * (s.k % 2 ? -1 : 1), tip = (r, t = a) => [OX + sin(t) * r, OY + cos(t) * r];
    p.box(50, 110, 130, 190, 'b10'); p.dot(50, 104, 66, 'b20'); for (const [x, y] of [[9, 136], [87, 139]]) { p.dot(x, y, 3.6, 'b50'); p.line(x + 3, y, x + 3, y + 15, 1.4, 'b50'); p.line(x + 3, y + 15, x + 8.4, y + 11, 2, 'b50'); }
    p.box(50, 47.4, 130, 7, 'dark80'); p.box(50, 50, 130, 1.6, 'dark60'); p.box(50, 12, 130, 66, 'paper'); for (let i = -4; i < 5; i++) p.box(50 + i * 14.4, 12, 1, 66, 'dark30'); for (const i of [-3, -2, 0, 1, 2, 4, -4]) { p.box(57.2 + (i - 1) * 14.4, 32, 8.2, 26, 'dark', 1.4); p.box(56.2 + (i - 1) * 14.4, 33.4, 1.6, 20, 'dark70', 0.8); } p.box(50, 44, 130, 2, 'dark20');
    p.shape([14, 50, 88, 50, 69, 146, 33, 146], 'dark20'); p.shape([13, 51, 87, 51, 67.6, 147, 32.4, 147], 'a40+b40+dark20'); p.shape([17, 54, 83, 54, 65, 144, 35, 144], 'a30+b20+dark10'); p.box(50, 52.6, 79, 5, 'a50+b50+dark30', 1.6); p.box(50, 147.6, 38, 4, 'a50+b50+dark30', 1.6);
    const arc = (r0, r1, w, c) => { const n = 8; for (let i = 0; i < n; i++) { const t0 = -w + (i * 2 * w) / n, t1 = -w + ((i + 1) * 2 * w) / n + 0.004, A = tip(r0, t0), B = tip(r1, t0), C = tip(r1, t1), D = tip(r0, t1); p.shape([...A, ...B, ...C, ...D], c); } };
    arc(18, L + 15.4, 0.63, 'a50+b50+dark30'); arc(20, L + 13.4, 0.6, 'paper'); for (const t of [-0.5, -0.25, 0.25, 0.5]) p.line(...tip(L + 5, t), ...tip(L + 11, t), 1.1, 'dark30'); arc(L + 4, L + 13, 0.5 * sin(tol(s) * (PI / beat(s))), s.hit && s.good ? 'a' : 'a40');
    const [hx, yy] = tip(L), [mx, my] = tip(L - 22); p.line(OX + 0.8, OY - 1.4, hx + 0.8, yy - 1.4, 2, 'dark10'); p.line(OX, OY, hx, yy, 2, 'dark'); p.dot(mx, my, 6, 'a'); p.dot(mx, my, 3, 'a50'); p.dot(hx, yy, 2, 'dark');
    if (s.w > 0.02) { arc(20, L + 3, s.w, 'b70'); for (const e of [-1, 1]) p.line(...tip(20, e * s.w), ...tip(L + 3, e * s.w), 1.2, 'b+dark20'); p.line(...tip(24, 0), ...tip(L - 2, 0), 1, 'b40'); }
    p.dot(OX, OY + 1, 8.4, 'a50+b50+dark30'); p.dot(OX, OY + 1, 5.4, 'dark60'); p.shape([46.6, 153.6, 53.4, 153.6, 50, 148], s.hit ? (s.good ? 'a' : 'dark') : 'a60'); if (s.hit && s.good) p.ring(OX, OY + L + 8.4, 8 + (20 - s.hit) * 0.5, 1.3, 'a', 0.32, 1);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
