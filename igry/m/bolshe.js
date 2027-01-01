// Где больше: две банки с конфетами, тапни ту, где их больше. Потом на банках числа и сложение.
const X = [27, 73], cand = (i) => [((i % 4) - 1.5) * 8.2 + (Math.floor(i / 4) % 2 ? 1.4 : -1.4), -23.6 + Math.floor(i / 4) * 8.1];
const next = (s) => { const r = s.round++; s.mode = r < 6 ? 0 : r < 10 ? 1 : Math.floor(rand(3)); let a, b; s.ta = s.tb = '';
  if (s.mode === 0) { const gap = r < 2 ? 5 : r < 6 ? 3 : 2; a = Math.floor(rand(2, r < 2 ? 5 : 15)); b = a + gap + Math.floor(rand(2)); }
  else if (s.mode === 1) { a = Math.floor(rand(11, 90)); b = a + Math.floor(rand(1, 9)); if (rand() < 0.4 && a % 10 > Math.floor(a / 10) && a > 11) b = (a % 10) * 10 + Math.floor(a / 10); s.ta = String(a); s.tb = String(b); }
  else { const sum = (v) => { const q = Math.floor(rand(1, Math.min(9, v - 1))); return q + '+' + (v - q); }; a = Math.floor(rand(4, 11)); b = a + 1 + Math.floor(rand(3)); s.ta = sum(a); s.tb = rand() < 0.5 ? String(b) : sum(b); }
  if (rand() < 0.5) { [a, b] = [b, a]; [s.ta, s.tb] = [s.tb, s.ta]; } s.a = a; s.b = b; s.go = 0.001; s.pick = -1; s.wait = 0; s.ok = 0; s.hop = 0.001; };
// робот иногда надолго путается: тогда зрителю хочется вмешаться и показать, как надо
const lost = (s, m, r) => { if (m.r !== r) { m.r = r; m.k = (m.k ?? -1) + 1; } return s.id % 5 < 2 && m.k > 11 + (s.id % 17); };
game({
  id: 'bolshe', lvl: 1, tag: 'think', touch: true, fam: 'compare', rest: 40,
  name: { ru: 'Где больше', en: 'Which Is More' }, how: { ru: 'Тапни банку, где больше', en: 'Tap the jar that has more' },
  ink: ['#fff6ef', '#ee4f78', '#7cc7a6', '#4a2b3a'], sky: ['b20', 'b10'], music: 'bright', goals: [14, 28, 46, 68, 94, 122, 152, 184],
  text: { ru: 'Перед тобой две банки. Тапни ту, в которой конфет больше. Дальше на банках появятся числа и простое сложение. Пять верных ответов подряд, и каждый следующий приносит два очка. Ошибка съедает время.', en: 'There are two jars in front of you. Tap the one with more candies in it. Later the jars carry numbers and simple sums. After five right answers in a row each one is worth two points. A mistake eats some of your time.' },
  start(s) { s.id = Math.floor(rand(9999)); s.round = 0; s.left = 1; s.run = 0; next(s); },
  step(s, hand) {
    s.go = Math.min(0.999, s.go + (1 - s.go) * 0.14); if (s.wait) { s.hop = Math.min(0.999, s.hop + 0.045); if (--s.wait === 0) next(s); return; }
    s.left -= (1 + s.score / 40) / 1200; if (s.left <= 0) { s.left = 0; s.dead = true; return; } if (!hand.tap || s.go < 0.6 || hand.y < 34 || hand.y > 142) return;
    s.pick = hand.x < 50 ? 0 : 1; s.ok = (s.pick ? s.b > s.a : s.a > s.b) ? 1 : 0; s.wait = s.ok ? 22 : 40;
    if (s.ok) { s.run++; const k = s.run > 5 ? 2 : 1; s.score += k; s.left = Math.min(1, s.left + 0.14); fx('coin', X[s.pick], 96, k); } else { s.run = 0; s.left = Math.max(0.02, s.left - 0.2); fx('hit', X[s.pick], 84); }
  },
  bot(s, m) { return s.wait || s.go < 0.9 ? null : [X[s.a > s.b !== lost(s, m, s.round) ? 0 : 1], 84]; },
  jar(p, x, y, v, t, i, glow) {
    p.box(x + 1.5, y - 31.5, 40, 5, 'dark30', 2.5); p.box(x, y, 40, 62, 'dark50', 9); p.box(x, y, 38, 60, glow ? 'a10' : 'paper', 8);
    if (t) { for (let k = 0; k < 12; k++) { const [q, w] = cand(k); p.dot(x + q, y + w, 4.1, k % 3 ? 'b70' : 'b40'); } p.box(x, y + 7, 36, 24, 'a', 4); p.box(x, y + 7, 33, 21, 'paper', 3); p.num(x, y + 7, t.length > 3 ? 10 : 12, t, 'dark'); }
    else for (let k = 0; k < v; k++) { const [q, w] = cand(k), c = (k * 7 + i) % 3; p.dot(x + q, y + w, 4.1, c ? 'a' : 'b'); p.dot(x + q - 1.2, y + w + 1.3, 1.1, c ? 'a30' : 'b30'); }
    p.box(x - 15.4, y + 4, 2.2, 40, 'b10', 1.1); p.box(x, y + 33.5, 36, 9, 'dark', 3); p.box(x, y + 33.5, 34, 7, 'b', 2.4); p.box(x, y + 35, 30, 1.8, 'b50', 0.9);
  },
  draw(s, p) {
    p.box(50, 185, 120, 36, 'b50'); for (let i = 0; i < 6; i++) { p.box(10 + i * 20 - 10, 164, 20.2, 14, i % 2 ? 'paper' : 'a', 0); p.dot(i * 20, 157, 10.05, i % 2 ? 'paper' : 'a'); }
    p.box(50, 140, 86, 8, 'paper', 4); p.box(50, 140, 80, 4.6, 'dark10', 2.3); p.box(10 + 40 * s.left, 140, 80 * s.left, 4.6, s.left < 0.25 ? 'a' : 'b80+dark20', 2.3);
    p.box(50, 45, 120, 6, 'a30+b40+dark20'); p.box(50, 10, 120, 66, 'a20+b30'); p.box(50, 40.4, 120, 2.4, 'dark40'); for (const x of [18, 50, 82]) { p.box(x, 14, 27, 34, 'a30+b40', 3); p.dot(x, 24, 2, 'dark50'); }
    for (const i of [0, 1]) { const v = i ? s.b : s.a, t = i ? s.tb : s.ta, me = s.pick === i, up = me && s.ok ? sin(s.hop * 3.14) * 9 : 0, sh = me && !s.ok ? sin(s.hop * 26) * 2 * (1 - s.hop) : 0, side = (1 - s.go) * (i ? 64 : -64); this.jar(p, X[i] + side + sh, 79 + up, v, t, i, me && s.ok); }
  },
});
