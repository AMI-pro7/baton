// Пятнашки: восемь дощечек и одно пустое место. Тапни дощечку рядом с пустым местом, она сдвинется.
const W = 27.4, X = (i) => 50 + ((i % 3) - 1) * W, Y = (i) => 93 - (Math.floor(i / 3) - 1) * W, near = (i) => [i % 3 > 0 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter((j) => j >= 0 && j < 9);
const MIX = [1, 2, 2, 3, 3, 4, 4, 5, 6, 6, 7, 8, 9, 10];
// мешаем с конца: от собранной коробки назад, поэтому решение есть всегда, и оно лежит в s.way
const deal = (s) => { const k = MIX[Math.min(13, s.round)]; s.round++; const at = [1, 2, 3, 4, 5, 6, 7, 8, 0]; let h = 8, was = -1; s.way = []; for (let i = 0; i < k; i++) { const go = near(h).filter((j) => j !== was), j = rand(go); at[h] = at[j]; at[j] = 0; s.way.push(h); was = h; h = j; } s.hole = h; s.k = k; s.moves = 0; s.end = 0; for (let i = 0; i < 9; i++) if (at[i]) s.c[at[i] - 1].at = i; };
const lost = (s, m, r) => { if (m.r !== r) { m.r = r; m.k = (m.k ?? -1) + 1; } return s.id % 5 < 2 && m.k > 2 + (s.id % 6); };
game({
  id: 'pyatnashki', lvl: 3, tag: 'think', touch: true, fam: 'slide', rest: 36,
  name: { ru: 'Пятнашки', en: 'Eight Puzzle' }, how: { ru: 'Сдвигай дощечки, собери 1–8 по порядку', en: 'Slide the tiles into order, 1 to 8' },
  ink: ['#fdf4e3', '#e6a052', '#4a86a8', '#3c2a20'], sky: ['b40', 'b30'], music: 'walk', goals: [9, 15, 22, 31, 43, 57, 73, 90],
  text: { ru: 'Дощечка рядом с пустым местом сдвигается на него, если её тапнуть. Поставь числа по порядку, пустое место должно остаться внизу справа. Дощечка на своём месте становится синей. Сначала не хватает одного хода, потом двух, дальше больше.', en: 'A tile next to the empty spot slides into it when you tap it. Put the numbers in order and leave the empty spot at the bottom right. A tile in its place turns blue. At first only one move is missing, then two, then more.' },
  start(s) { s.id = Math.floor(rand(9999)); s.round = 0; s.left = 1; s.bad = -1; s.wob = 0.001; s.c = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ n, at: n - 1, x: X(n - 1) + 0.001, y: Y(n - 1) + 0.001 })); deal(s); },
  step(s, hand) {
    s.wob *= 0.9; for (const q of s.c) { q.x += (X(q.at) - q.x) * 0.3; q.y += (Y(q.at) - q.y) * 0.3; } if (s.end) { if (--s.end === 0) { deal(s); fx('jump', 50, 90); } return; }
    s.left -= (1 + s.score / 30) / 1700; if (s.left <= 0) { s.left = 0; s.dead = true; return; } if (!hand.tap) return;
    const i = s.c.findIndex((q) => Math.abs(hand.x - X(q.at)) < W / 2 && Math.abs(hand.y - Y(q.at)) < W / 2); if (i < 0) return; const q = s.c[i], h = s.hole; if (!near(h).includes(q.at)) { s.bad = i; s.wob = 1; fx('hit', X(q.at), Y(q.at)); return; }
    if (s.way.at(-1) === q.at) s.way.pop(); else s.way.push(h); s.hole = q.at; q.at = h; s.moves++; fx(q.at === i ? 'note' : 'land', X(h), Y(h), i + 1);
    if (s.c.every((e, j) => e.at === j)) { const k = Math.ceil(s.k / 2) + (s.moves <= s.k ? 1 : 0); s.way = []; s.score += k; s.left = Math.min(1, s.left + 0.3 + s.k * 0.05); s.end = 46; fx('coin', 50, 93, k); }
  },
  bot(s, m) { if (s.end) return null; let to = s.way.at(-1); if (lost(s, m, s.round)) to = near(s.hole).find((j) => j !== to && j !== m.was) ?? to; m.was = s.hole; return [X(to), Y(to)]; },
  draw(s, p) {
    p.dot(50, 90, 74, 'b20'); p.dot(50, 90, 68, 'b30'); p.dot(50, 90, 62, 'b20'); p.box(50, 148, 84, 7.4, 'b50+dark10', 3.7); p.box(50, 148, 80, 4.6, 'b20', 2.3); p.box(10 + 40 * s.left, 148, 80 * s.left, 4.6, s.left < 0.25 ? 'a' : 'paper', 2.3);
    p.box(51.4, 89.6, 95, 95, 'b30+dark40', 7); p.box(50, 92, 95, 95, 'a+dark30', 7); p.box(50, 93, 92, 92, 'a', 6); p.box(50, 93, 84.6, 84.6, 'a60+dark50', 4);
    const done = s.end > 0; for (let i = 0; i < 8; i++) if (s.hole !== i) continue; else p.num(X(i), Y(i), 10, i + 1, 'a60+dark60');
    s.c.forEach((q, i) => { const on = q.at === i, up = done ? sin((1 - s.end / 46) * 3.14) * 1.6 : 0, x = q.x + (s.bad === i ? sin(p.time * 30) * 1.4 * s.wob : 0), y = q.y + up; p.box(x, y - 1.6, 25.4, 25.4, on ? 'b+dark50' : 'a50+dark30', 5); p.box(x, y, 25.4, 25.4, on ? 'b' : 'paper', 5); p.box(x, y + 10.4, 20, 1.6, on ? 'b60' : 'a20', 0.8); p.num(x, y - 0.6, 13, i + 1, on ? 'paper' : 'dark'); });
    p.box(24, 33, 10, 10, 'a', 2, 0.3); p.box(24, 33, 6, 6, 'a50', 1, 0.3); p.shape([72, 29, 84, 29, 78, 39], 'a+dark10'); p.baton(50, 33, 4.4, 1.57 + sin(p.time * 1.6) * 0.12);
  },
});
