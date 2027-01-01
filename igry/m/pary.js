// Пары: карточки лежат рубашкой вверх, найди две одинаковые. В начале их видно пару секунд.
const GRID = [[2, 2], [2, 3], [3, 4], [3, 4], [4, 4]];
const size = (s) => { const [c, r] = s.grid; return [Math.min(34, 92 / c - 4), Math.min(36, 98 / r - 3.6)]; };
const place = (s, i) => { const [c, r] = s.grid, [w, h] = size(s); return [50 + ((i % c) - (c - 1) / 2) * (w + 4), 91 - (Math.floor(i / c) - (r - 1) / 2) * (h + 3.6)]; };
const deal = (s) => {
  s.grid = GRID[Math.min(s.round, 4)]; s.round++; const k = s.grid[0] * s.grid[1], pics = [0, 1, 2, 3, 4, 5, 6, 7]; for (let i = 7; i > 0; i--) { const j = Math.floor(rand(i + 1)); [pics[i], pics[j]] = [pics[j], pics[i]]; }
  const all = []; for (let i = 0; i < k; i++) all.push(pics[i >> 1]); for (let i = k - 1; i > 0; i--) { const j = Math.floor(rand(i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  s.c = all.map((q) => ({ n: ++s.n, k: q, f: 0.01, up: 1, got: 0, g: 0.01 })); s.peek = 90 + k * 8; s.open = []; s.wait = 0; s.end = 0; s.err = 0;
};
// робот иногда надолго путается: тогда зрителю хочется вмешаться и показать, как надо
const lost = (s, m, r) => { if (m.r !== r) { m.r = r; m.k = (m.k ?? -1) + 1; } return s.id % 5 < 2 && m.k > 7 + (s.id % 11); };
game({
  id: 'pary', lvl: 1, tag: 'think', touch: true, fam: 'memory', rest: 32,
  name: { ru: 'Пары', en: 'Pairs' }, how: { ru: 'Открой две одинаковые карточки', en: 'Open two cards that match' },
  ink: ['#fbf3e4', '#f2664b', '#3b8f8a', '#2b2430'], sky: ['b30', 'b20'], music: 'calm', goals: [6, 14, 24, 36, 50, 66, 84, 104],
  text: { ru: 'Сначала все карточки открыты: посмотри, где что лежит. Потом они перевернутся, и надо найти одинаковые. Нашёл пару с первой попытки: два очка. Каждая пара возвращает немного времени, а карточек с каждым разом больше.', en: 'At first every card is open, so take a look at what lies where. Then they turn over and you have to find the matching ones. Find a pair at the first try and you get two points. Every pair gives some time back, and each round brings more cards.' },
  start(s) { s.id = Math.floor(rand(9999)); s.round = 0; s.n = 0; s.left = 1; deal(s); },
  step(s, hand) {
    for (const q of s.c) { q.f = clamp(q.f + clamp(q.up - q.f, -0.1, 0.1), 0.01, 0.99); q.g = clamp(q.g + (q.got ? 0.06 : -0.06), 0.01, 0.99); }
    if (s.peek > 0) { if (--s.peek === 0) { for (const q of s.c) q.up = 0; fx('jump', 50, 90); } return; }
    if (s.end > 0) { if (--s.end === 0) deal(s); return; }
    s.left -= (1 + s.score / 20) / 1500; if (s.left <= 0) { s.left = 0; s.dead = true; return; }
    const shut = () => { for (const i of s.open) s.c[i].up = 0; s.open = []; s.wait = 0; };
    if (s.wait > 0 && --s.wait === 0) shut();
    if (!hand.tap) return; const [w, h] = size(s), i = s.c.findIndex((q, j) => { const [x, y] = place(s, j); return Math.abs(hand.x - x) < w / 2 + 2 && Math.abs(hand.y - y) < h / 2 + 1.8; });
    if (i < 0 || s.c[i].got || s.open.includes(i) && !s.wait) return; if (s.wait) shut();
    const [x, y] = place(s, i); s.c[i].up = 1; s.open.push(i); fx('land', x, y); if (s.open.length < 2) return;
    const [a, b] = s.open.map((j) => s.c[j]); if (a.k === b.k) { const k = s.err ? 1 : 2; a.got = b.got = 1; s.open = []; s.score += k; s.err = 0; s.left = Math.min(1, s.left + 0.28); fx('coin', x, y, k); if (s.c.every((q) => q.got)) s.end = 40; } else { s.wait = 40; s.err = 1; s.left = Math.max(0.02, s.left - 0.05); fx('hit', x, y); }
  },
  bot(s, m) { if (s.peek || s.end || s.wait) return null; const one = s.open[0], oops = lost(s, m, s.score), bad = oops && one !== undefined ? s.c.findIndex((q, j) => !q.got && j !== one && q.k !== s.c[one].k) : -1; if (bad >= 0) return place(s, bad); const i = s.c.findIndex((q, j) => !q.got && j !== one && (one === undefined || q.k === s.c[one].k)); return i < 0 ? null : place(s, i); },
  // восемь картинок, z — размер
  pic(p, k, x, y, z) {
    if (k === 0) { p.line(x, y + 4 * z, x + 1.6 * z, y + 9 * z, 1.5 * z, 'dark'); p.dot(x - 2.6 * z, y, 5.6 * z, 'a'); p.dot(x + 2.6 * z, y, 5.6 * z, 'a'); p.box(x, y - 2.6 * z, 8 * z, 6 * z, 'a', 3 * z); p.box(x + 4 * z, y + 7.6 * z, 5 * z, 2.6 * z, 'b', 1.3 * z, 0.5); }
    if (k === 1) { p.star(x, y, 9.6 * z, 5, 'a70', 1.57); p.star(x, y, 4.6 * z, 5, 'a40', 1.57); }
    if (k === 2) { p.dot(x, y, 8.4 * z, 'b'); p.dot(x + 4 * z, y + 2.4 * z, 7 * z, 'paper'); p.star(x + 4.6 * z, y + 2 * z, 2.8 * z, 5, 'b', 1.57); }
    if (k === 3) { p.box(x, y - 3 * z, 12 * z, 10 * z, 'a30', 1); p.shape([x - 9 * z, y + 1.6 * z, x + 9 * z, y + 1.6 * z, x, y + 9 * z], 'a'); p.box(x, y - 4.6 * z, 4 * z, 7 * z, 'dark', 1); }
    if (k === 4) { p.shape([x + 4 * z, y, x + 10 * z, y + 5.4 * z, x + 10 * z, y - 5.4 * z], 'b70'); p.box(x - 1.6 * z, y, 15 * z, 10 * z, 'b', 5 * z); p.dot(x - 5.4 * z, y + 1.4 * z, 1.5 * z, 'paper'); p.box(x, y, 1.6 * z, 6.6 * z, 'b40', 0.8 * z); }
    if (k === 5) { p.dot(x - 3.7 * z, y + 2.4 * z, 4.7 * z, 'a'); p.dot(x + 3.7 * z, y + 2.4 * z, 4.7 * z, 'a'); p.box(x, y - 0.3 * z, 8.8 * z, 8.8 * z, 'a', 1, 0.785); }
    if (k === 6) { p.box(x, y - 4 * z, 5.4 * z, 9 * z, 'dark20', 2 * z); p.shape([-8.6, -0.6, -7.6, 3.6, -4.8, 7, 0, 8.4, 4.8, 7, 7.6, 3.6, 8.6, -0.6].map((v, i) => (i % 2 ? y : x) + v * z), 'b'); p.box(x, y - 0.6 * z, 17.2 * z, 2.4 * z, 'b', 1.2 * z); p.dot(x - 3.4 * z, y + 4 * z, 1.6 * z, 'paper'); p.dot(x + 3 * z, y + 2.6 * z, 1.9 * z, 'paper'); }
    if (k === 7) { p.ring(x + 6 * z, y - 0.4 * z, 3.6 * z, 1.7 * z, 'dark'); p.box(x - 1 * z, y - 1.4 * z, 12 * z, 10 * z, 'dark', 3 * z); p.box(x - 1 * z, y + 2.6 * z, 9 * z, 2 * z, 'a50', 1 * z); for (const e of [-3, 1]) p.line(x + e * z, y + 5.6 * z, x + (e + 1) * z, y + 9 * z, 1.1 * z, 'dark30'); }
  },
  draw(s, p) {
    p.dot(50, 90, 86, 'b10'); p.dot(50, 90, 82, 'a10');
    p.box(50, 148, 80, 4.6, 'dark10', 2.3); p.box(10 + 40 * s.left, 148, 80 * s.left, 4.6, s.left < 0.25 ? 'a' : 'b', 2.3);
    const [w, h] = size(s), z = Math.min(w, h) / 27;
    s.c.forEach((q, i) => { const [x, y] = place(s, i), u = Math.abs(q.f * 2 - 1), W = w * Math.max(0.06, u), up = q.got ? sin(q.g * 3.14) * 3 : 0; if (q.got && q.g > 0.98) { p.box(x, y, w, h, 'a20', 4); this.pic(p, q.k, x, y, z * 0.72); return; }
      p.box(x + 0.6, y - 1.8, W, h, 'dark20', 4); p.box(x, y + up, W, h, q.f > 0.5 ? 'paper' : 'b', 4); if (q.f > 0.5) { if (u > 0.5) this.pic(p, q.k, x, y + up, z * u); } else { p.box(x, y, W * 0.8, h * 0.82, 'b80', 3); p.box(x, y, 7 * z * u, 13 * z, 'b30', 3.5 * z * u, -0.5 * u); } });
  },
});
