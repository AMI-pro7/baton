// Чья тень: на экране тень, внизу предметы. Тапни тот, чья она.
// предмет рисуется в своих координатах ±10: o.b — коробка, o.d — круг, o.r — кольцо, o.l — линия, o.s — фигура
const pen = (p, x, y, z, a, dark) => { const C = cos(a), S = sin(a), X = (u, v) => x + (u * C - v * S) * z, Y = (u, v) => y + (u * S + v * C) * z, k = (c) => dark || c; return { b: (u, v, w, h, c, r = 0, t = 0) => p.box(X(u, v), Y(u, v), w * z, h * z, k(c), r * z, a + t), d: (u, v, r, c) => p.dot(X(u, v), Y(u, v), r * z, k(c)), r: (u, v, r, w, c) => p.ring(X(u, v), Y(u, v), r * z, w * z, k(c)), l: (u, v, U, V, w, c) => p.line(X(u, v), Y(u, v), X(U, V), Y(U, V), w * z, k(c)), s: (q, c) => { const o = []; for (let i = 0; i < q.length; i += 2) o.push(X(q[i], q[i + 1]), Y(q[i], q[i + 1])); p.shape(o, k(c)); } }; };
const THING = [
  (o) => { o.r(6.4, -0.6, 4, 2, 'a'); o.b(-1.4, -1, 13, 12, 'a', 3.4); o.b(-1.4, 4, 13, 2.4, 'a50', 1.2); },
  (o) => { o.b(4.6, 6, 2.6, 6, 'dark60'); o.b(0, -4, 13, 10, 'paper'); o.b(0, -4, 12, 9, 'b30'); o.s([-9.4, 0.6, 9.4, 0.6, 0, 9], 'a'); o.b(0, -5.6, 4, 6.6, 'dark60', 0.8); },
  (o) => { o.s([-3, 0, -10, 5.6, -8.4, 0, -10, -5.6], 'b'); o.b(1.4, 0, 15, 9.6, 'b', 4.8); o.s([-1, 4, 5, 4, 0, 8], 'b'); o.d(5.4, 1.2, 1.6, 'paper'); o.d(5.8, 1.2, 0.8, 'dark'); },
  (o) => { o.b(0, -6.4, 3, 7, 'a50+dark50', 0.6); o.s([-8, -4, 8, -4, 0, 4.4], 'b+dark20'); o.s([-6.6, 0, 6.6, 0, 0, 7.4], 'b'); o.s([-4.6, 4, 4.6, 4, 0, 10], 'b80'); },
  (o) => { o.l(0, 0, 0, -7.4, 1.4, 'dark'); o.r(1.7, -7.4, 1.7, 1.3, 'dark'); o.s([-9.6, 0, -8.6, 4, -5.6, 7.2, 0, 8.6, 5.6, 7.2, 8.6, 4, 9.6, 0], 'a'); o.s([-3.4, 0, -2.6, 5, 0, 8.6, 2.6, 5, 3.4, 0], 'a50'); o.l(0, 8, 0, 9.8, 1.2, 'dark'); },
  (o) => { o.r(0, 5.4, 4.2, 2.4, 'a+dark20'); o.b(0, -3.6, 2.6, 11, 'a+dark20', 0.8); o.b(2.6, -7.4, 4, 2, 'a+dark20', 0.6); o.b(2.2, -3.8, 3.2, 2, 'a+dark20', 0.6); },
  (o) => { o.b(0, -4.4, 5.4, 9, 'dark20', 2); o.s([-9, 0, -8, 4, -5, 7.4, 0, 8.8, 5, 7.4, 8, 4, 9, 0], 'a'); o.b(0, 0, 18, 2.4, 'a', 1.2); o.d(-3.6, 4, 1.7, 'paper'); o.d(3, 5, 1.5, 'paper'); },
  (o) => { o.r(6.2, 0, 3.6, 1.8, 'b'); o.s([-5, -3, -10.4, 4.4, -8.4, 5, -4, 1], 'b'); o.b(0, -1.6, 13, 10, 'b', 5); o.b(0, 3.8, 8, 2, 'b+dark30', 1); o.d(0, 5.8, 1.6, 'b+dark30'); },
  (o) => { o.r(5.6, -5, 3.4, 1.8, 'a50+dark50'); o.b(0, -4, 10.6, 10, 'a50+dark50', 4.6); o.d(-1, 3.4, 4.9, 'a50+dark50'); o.s([-5.8, 3.4, -5.2, 9.6, -1.6, 7], 'a50+dark50'); o.s([3.8, 3.4, 3.2, 9.6, -0.4, 7], 'a50+dark50'); o.d(-2.8, 3.8, 0.9, 'a'); o.d(0.8, 3.8, 0.9, 'a'); },
  (o) => { o.s([-9.6, -2.6, 9.6, -2.6, 6, -8, -6, -8], 'a'); o.b(0, 3, 1.2, 13, 'dark'); o.s([1.2, -1, 8, -1, 1.2, 9], 'b60'); o.s([-1.2, -1, -6.4, -1, -1.2, 6], 'b30'); },
  (o) => { o.s([-5, 0.6, 5, 0.6, 0, -10], 'a40+dark30'); o.d(-3, 2.6, 3.6, 'a60'); o.d(3, 2.6, 3.6, 'b40'); o.d(0, 6, 3.8, 'paper'); o.d(0, 6, 3.4, 'a20'); },
  (o) => { o.d(0, 2.6, 6.6, 'a30'); o.s([-5, -1, 5, -1, 3, -5.4, -3, -5.4], 'a30'); o.b(0, -6.4, 6, 4, 'dark60', 1); o.b(0, -8.8, 3.4, 1.8, 'dark60', 0.8); o.l(-2, 1, 0, 3, 0.9, 'a+dark20'); o.l(0, 3, 2, 1, 0.9, 'a+dark20'); },
];
const LIKE = [[7, 11], [9, 3], [9, 7], [10, 4], [6, 3], [11, 10], [4, 3], [0, 2], [1, 7], [1, 2], [11, 3], [10, 6]];
const next = (s) => { const r = s.round++; s.k = (s.k + 1 + Math.floor(rand(11))) % 12; const o = [s.k], n = r < 6 ? 3 : 4; if (r > 2) for (const q of LIKE[s.k]) if (o.length < n - 1 || r > 8) o.push(q); while (o.length < n) { const q = Math.floor(rand(12)); if (!o.includes(q)) o.push(q); } o.length = n; for (let i = n - 1; i > 0; i--) { const j = Math.floor(rand(i + 1)); [o[i], o[j]] = [o[j], o[i]]; } s.o = o; s.a = r < 5 ? 0 : r < 10 ? rand([0, 0.5, -0.5]) : rand([0, 0.8, -0.8, 1.57, 3.14, -1.57]); s.in = 0.001; s.end = 0; s.age = 0; s.bad = -1; };
const X = (s, i) => 50 + (i - (s.o.length - 1) / 2) * (s.o.length > 3 ? 24 : 31), lost = (s, m, r) => { if (m.r !== r) { m.r = r; m.k = (m.k ?? -1) + 1; } return s.id % 5 < 2 && m.k > 8 + (s.id % 13); };
game({
  id: 'ten', lvl: 1, tag: 'think', touch: true, fam: 'spot', rest: 46,
  name: { ru: 'Чья тень', en: 'Whose Shadow' }, how: { ru: 'Тапни предмет, который даёт эту тень', en: 'Tap the thing that casts this shadow' },
  ink: ['#fff3da', '#ec7148', '#4396a3', '#2b2333'], sky: ['a30+dark40', 'a20+dark60'], music: 'night', goals: [9, 18, 30, 46, 64, 84, 106, 130],
  text: { ru: 'Фонарь показывает на стене тень. Найди внизу предмет, которому она принадлежит, и тапни его. Сначала всё просто, потом предметы становятся похожи, а тень поворачивается. За быстрый ответ два очка, ошибка отнимает время.', en: 'The lantern throws a shadow on the wall. Find the thing below that it belongs to and tap it. At first it is easy, then the things start to look alike and the shadow turns. A quick answer is worth two points, a mistake costs time.' },
  start(s) { s.id = Math.floor(rand(9999)); s.round = 0; s.k = Math.floor(rand(12)); s.left = 1; s.wob = 0.001; next(s); },
  step(s, hand) {
    s.in = Math.min(0.999, s.in + (1 - s.in) * 0.12); s.wob *= 0.9; s.age++; if (s.end) { if (--s.end === 0) next(s); return; } s.left -= (1 + s.score / 22) / 1300; if (s.left <= 0) { s.left = 0; s.dead = true; return; } if (!hand.tap || s.age < 12 || hand.y > 73 || hand.y < 24) return;
    const i = s.o.findIndex((_, j) => Math.abs(hand.x - X(s, j)) < (s.o.length > 3 ? 12 : 15)); if (i < 0) return; if (s.o[i] === s.k) { const q = s.age < 130 ? 2 : 1; s.score += q; s.left = Math.min(1, s.left + 0.17); s.end = 34; fx('coin', X(s, i), 57, q); } else { s.bad = i; s.wob = 1; s.left = Math.max(0.02, s.left - 0.14); fx('hit', X(s, i), 57); }
  },
  bot(s, m) { if (s.end || s.age < 40) return null; const i = s.o.indexOf(s.k); return [X(s, lost(s, m, s.round) ? (i + 1 + (s.bad < 0 ? 0 : 1)) % s.o.length : i), 56]; },
  draw(s, p) {
    p.box(50, 148, 84, 7.4, 'a20+dark50', 3.7); p.box(50, 148, 80, 4.6, 'a20+dark30', 2.3); p.box(10 + 40 * s.left, 148, 80 * s.left, 4.6, s.left < 0.25 ? 'a' : 'paper', 2.3);
    p.dot(50, 109, 34, 'a20+dark20'); p.dot(50, 109, 31, 'a10'); p.dot(50, 109, 27.4, 'paper'); const e = s.end ? sin((1 - s.end / 34) * 3.14) : 0; THING[s.k](pen(p, 50, 109, 2.1 * (0.3 + 0.7 * s.in) * (1 + e * 0.1), s.a, 'a20+dark70'));
    p.box(50, 0, 130, 84, 'a40+dark50'); p.box(50, 42, 130, 5, 'a40+dark20'); p.box(50, 39, 130, 2, 'a40+dark60'); const n = s.o.length, z = n > 3 ? 0.96 : 1.16; s.o.forEach((k, i) => { const x = X(s, i) + (s.bad === i ? sin(p.time * 30) * 1.8 * s.wob : 0), up = s.end && k === s.k ? e * 7 : 0, y = 57 - (1 - s.in) * 20; p.box(x, 45.4, 21 * z, 3.4, 'a40+dark50', 1.7); p.box(x, y, 21 * z, 24 * z, 'a10+dark10', 5); p.box(x, y, 19.4 * z, 22.4 * z, s.end && k === s.k ? 'paper' : 'a10', 4.4); THING[k](pen(p, x, y + up, 0.86 * z, 0)); });
  },
});
