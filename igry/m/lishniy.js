// Лишний: стайка одинаковых рыб, одна не такая. Найди её и тапни.
const GRID = [[2, 2], [2, 2], [2, 3], [3, 3], [3, 3], [3, 4]];
// чем рыба отличается: 0 цвет и вид, 1 смотрит в другую сторону, 2 маленькая, 3 без полосок, 4 круглая, 5 спит
const next = (s) => { s.grid = GRID[Math.min(5, s.round)]; const k = s.grid[0] * s.grid[1]; s.why = s.round < 2 ? s.round : s.round < 6 ? [2, 0, 4, 3][s.round - 2] : Math.floor(rand(6)); s.odd = Math.floor(rand(k)); s.dir = rand() < 0.5 ? 1 : -1; s.c = rand(['a', 'b', 'b+dark50']); s.line = rand() < 0.5 || s.why === 3 ? 1 : 0; s.round++; s.go = 0.001; s.out = 0.001; s.won = 0; s.wob = 0.001; s.bad = -1; s.age = 0; };
const place = (s, i) => { const [c, r] = s.grid, w = c === 2 ? 42 : 30, h = r === 2 ? 42 : r === 3 ? 32 : 25; return [50 + ((i % c) - (c - 1) / 2) * w + ((Math.floor(i / c) * 7) % 5) - 2, 90 - (Math.floor(i / c) - (r - 1) / 2) * h + ((i * 5) % 7) * 0.7 - 2, w, h]; };
const oval = (p, x, y, rx, ry, c) => { const o = []; for (let i = 0; i < 24; i++) o.push(x + cos(i * 0.2618) * rx, y + sin(i * 0.2618) * ry); p.shape(o, c); };
// робот иногда надолго путается: тогда зрителю хочется вмешаться и показать, как надо
const lost = (s, m, r) => { if (m.r !== r) { m.r = r; m.k = (m.k ?? -1) + 1; } return s.id % 5 < 2 && m.k > 8 + (s.id % 13); };
game({
  id: 'lishniy', lvl: 1, tag: 'think', touch: true, fam: 'spot', rest: 46,
  name: { ru: 'Лишний', en: 'Odd Fish' }, how: { ru: 'Тапни рыбку, которая не как все', en: 'Tap the fish that is not like the rest' },
  ink: ['#f2faf6', '#ff8552', '#2f9fc4', '#173a4d'], sky: ['b30', 'b10'], music: 'bright', goals: [12, 22, 36, 52, 70, 90, 112, 136],
  text: { ru: 'Приплывает стайка рыб, и одна в ней не такая: другого цвета, меньше, без полосок или плывёт в другую сторону. Тапни её. За быстрый ответ два очка, каждая находка возвращает время, а стайка понемногу растёт.', en: 'A school of fish swims in and one of them is different: another colour, smaller, without stripes or facing the other way. Tap it. A quick answer is worth two points, every find gives time back, and the school keeps growing.' },
  start(s) { s.id = Math.floor(rand(9999)); s.round = 0; s.left = 1; next(s); },
  step(s, hand) {
    s.go = Math.min(0.999, s.go + (1 - s.go) * 0.09); s.wob *= 0.9; s.age++; if (s.won) { s.out = Math.min(1.5, s.out + 0.036); if (--s.won === 0) next(s); return; }
    s.left -= (1 + s.score / 26) / 1260; if (s.left <= 0) { s.left = 0; s.dead = true; return; }
    if (!hand.tap || s.age < 14) return; const k = s.grid[0] * s.grid[1]; for (let i = 0; i < k; i++) { const [x, y, w, h] = place(s, i); if (Math.abs(hand.x - x) > w / 2 || Math.abs(hand.y - y) > h / 2) continue;
      if (i === s.odd) { const q = s.age < 130 ? 2 : 1; s.score += q; s.left = Math.min(1, s.left + 0.17); s.won = 30; fx('coin', x, y, q); } else { s.left = Math.max(0.01, s.left - 0.12); s.bad = i; s.wob = 1; fx('hit', x, y); } return; }
  },
  bot(s, m) { if (s.won || s.age < 40) return null; const [x, y] = place(s, lost(s, m, s.round) ? (s.odd + 1 + (s.bad < 0 ? 0 : 1)) % (s.grid[0] * s.grid[1]) : s.odd); return [x, y]; },
  fish(p, x, y, z, d, c, o) { const w = o.fat ? 9 : 11, h = o.fat ? 9.4 : 6.8, X = (v) => x + v * z * d, Y = (v) => y + v * z, l = c === 'b+dark50' ? 'b40+dark30' : c + '30';
    p.shape([X(-w + 3), Y(0), X(-w - 6), Y(6.6), X(-w - 4), Y(0), X(-w - 6), Y(-6.6)], c); p.shape([X(-4), Y(h - 2), X(3), Y(h - 1), X(-3), Y(h + 3.4)], c); oval(p, x, y, w * z, h * z, c);
    if (o.line) for (const e of [-4.4, 0.4]) p.box(X(e), y, 2 * z, h * 1.36 * z, l, 1 * z); p.shape([X(-1), Y(-1.4), X(-6), Y(-4.6), X(-5), Y(0.4)], l);
    if (o.nap) { p.line(X(4.4), Y(1.6), X(7.4), Y(1.6), 1 * z, 'dark'); } else { p.dot(X(5.8), Y(1.9), 2.5 * z, 'paper'); p.dot(X(6.3), Y(1.9), 1.3 * z, 'dark'); } p.line(X(w - 3.6), Y(-2.6), X(w - 1.2), Y(-2), 0.9 * z, 'dark'); },
  draw(s, p) {
    p.dot(18, 176, 46, 'b10'); p.dot(84, 30, 54, 'b40'); p.dot(20, 8, 44, 'b40'); p.box(50, -2, 130, 40, 'a30', 8); p.dot(20, 12, 15, 'a30'); p.dot(78, 8, 20, 'a30');
    for (const [x, h, e] of [[7, 30, 0], [13, 20, 1], [91, 34, 2], [85, 22, 3]]) for (let i = 0; i < 4; i++) { const w = (j) => sin(p.time * 1.1 + e + j * 0.9) * j * 0.7; p.line(x + w(i), 14 + (i * h) / 4, x + w(i + 1), 14 + ((i + 1) * h) / 4, 3.4 - i * 0.5, 'b80+dark20'); } p.dot(66, 19, 4, 'b30+dark20'); p.dot(72, 18, 3, 'b20+dark10');
    for (let i = 0; i < 4; i++) { const t = (p.time * 7 + i * 52) % 210; p.ring(i * 29 + 7 + sin(p.time + i) * 2, t - 14, 1.5 + (i % 2), 0.6, 'b50'); }
    p.box(50, 148, 80, 4.6, 'b20', 2.3); p.box(10 + 40 * s.left, 148, 80 * s.left, 4.6, s.left < 0.25 ? 'a' : 'b80+dark20', 2.3);
    const [c, r] = s.grid, k = c * r, z = c === 2 ? (r === 2 ? 1.2 : 1.05) : 0.84; for (let i = 0; i < k; i++) { const odd = i === s.odd, w = odd ? s.why : -1, d = w === 1 ? -s.dir : s.dir, [x, y] = place(s, i), swim = 2.4 * d + (1 - s.go) * -120 * s.dir + (s.out > 0.01 && !odd ? s.out * s.out * 110 * d : 0), hop = odd && s.out > 0.01 ? sin(Math.min(1, s.out) * 3.14) : 0; const zz = z * (w === 2 ? 0.62 : 1) * (1 + hop * 0.4);
      this.fish(p, x + swim + (s.bad === i ? sin(p.time * 30) * 2 * s.wob : 0), y + sin(p.time * 1.6 + i * 1.3) * 1.1 + hop * 4, zz, d, w === 0 ? (s.c === 'a' ? 'b' : 'a') : s.c, { fat: w === 4 || w === 0, line: w === 3 ? 0 : s.line, nap: w === 5 }); }
  },
});
