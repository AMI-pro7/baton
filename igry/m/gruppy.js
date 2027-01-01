// Пачки: ящик фруктов. Тапай соседей одного вида: они улетают, сверху падают новые.
const C = 5, R = 6, W = 16.4, X = (c) => 50 + (c - 2) * W, Y = (y) => 48 + y * W;
const near = (i) => [i % C > 0 ? i - 1 : -1, i % C < C - 1 ? i + 1 : -1, i - C, i + C].filter((j) => j >= 0 && j < C * R);
const pack = (g, i) => { const on = [i]; for (let k = 0; k < on.length; k++) for (const j of near(on[k])) if (!on.includes(j) && g[j].k === g[i].k) on.push(j); return on; };
const best = (g) => { let b = []; for (let i = 0; i < g.length; i++) if (!b.includes(i)) { const q = pack(g, i); if (q.length > b.length) b = q; } return b; };
const fruit = (s, y) => ({ n: ++s.n, k: rand() < mix(0.16, 0.02, Math.min(1, s.score / 90)) ? s.last : (s.last = Math.floor(rand(s.n < C * R ? 3.4 : 4))), y, v: 0.001 });
// тройка на поле есть всегда: если не вышла, перебираем вид только у новых, ещё падающих фруктов
const fix = (s) => { for (let q = 0; q < 24 && best(s.g).length < 3; q++) for (let i = 0; i < C * R; i++) if (s.g[i].y > Math.floor(i / C)) s.g[i].k = Math.floor(rand(4)); if (best(s.g).length < 3) for (const i of [C * R - 1, C * R - 2, C * R - 3]) s.g[i].k = s.g[C * R - 3].k; };
const lost = (s, m, r) => { if (m.r !== r) { m.r = r; m.k = (m.k ?? -1) + 1; } return s.id % 5 < 2 && m.k > 8 + (s.id % 17); };
game({
  id: 'gruppy', lvl: 1, tag: 'think', touch: true, fam: 'match', rest: 34,
  name: { ru: 'Пачки', en: 'Fruit Bunch' }, how: { ru: 'Тапай три и больше одинаковых рядом', en: 'Tap three or more of a kind that touch' },
  ink: ['#fff8e6', '#f0503f', '#86b93c', '#43305c'], sky: ['a10', 'b20'], music: 'dance', goals: [80, 140, 220, 310, 410, 520, 640, 760],
  text: { ru: 'В ящике лежат фрукты. Найди три или больше одинаковых рядом и тапни: вся пачка улетит, а сверху упадут новые. За тройку одно очко, за четвёрку три, за пятёрку шесть, дальше ещё больше. Маленькие кучки не трогай, за них время убавится.', en: 'The crate is full of fruit. Find three or more of a kind side by side and tap: the whole bunch flies off and new fruit drops in. Three give one point, four give three, five give six, and so on. Leave smaller bunches alone, they cost you time.' },
  start(s) { s.id = Math.floor(rand(9999)); s.n = 0; s.last = 0; s.left = 1; s.bad = -1; s.wob = 0.001; s.off = []; s.g = Array.from({ length: C * R }, (_, i) => fruit(s, Math.floor(i / C))); for (const i of [11, 12, 13, 17]) s.g[i].k = 0; fix(s); s.still = 0; s.lock = 0; },
  step(s, hand) {
    s.wob *= 0.9; let move = 0; s.g.forEach((q, i) => { const r = Math.floor(i / C); if (q.y > r) { q.v += 0.016; q.y = Math.max(r, q.y - q.v); move = 1; if (q.y === r) q.v = 0.001; } }); s.still = move ? 0 : s.still + 1;
    for (const q of s.off) { q.t += 0.05; q.x += q.a; q.y += 1.9 - q.t * 1.2; } s.off = s.off.filter((q) => q.t < 1); s.left -= (1 + s.score / 90) / 1600; if (s.left <= 0) { s.left = 0; s.dead = true; return; }
    if (s.lock > 0) s.lock--; if (!hand.tap || s.still < 1 || s.lock) return; const c = Math.round((hand.x - 50) / W) + 2, r = Math.round((hand.y - 48) / W); if (c < 0 || r < 0 || c >= C || r >= R) return; const i = r * C + c, on = pack(s.g, i); if (s.g[i].y > r + 0.6) return;
    if (on.length < 3) { s.bad = i; s.wob = 1; s.left = Math.max(0.01, s.left - 0.15); s.lock = 40; fx('hit', X(c), Y(r)); return; }
    for (const j of on) s.off.push({ n: ++s.n, k: s.g[j].k, x: X(j % C), y: Y(Math.floor(j / C)), a: ((j % C) - 2) * 0.24 + 0.01, t: 0.01 });
    for (let x = 0; x < C; x++) { const col = []; for (let y = 0; y < R; y++) if (!on.includes(y * C + x)) col.push(s.g[y * C + x]); let top = Math.max(R, ...col.map((q) => q.y + 1)); while (col.length < R) col.push(fruit(s, (top += 1.02) - 0.6)); for (let y = 0; y < R; y++) s.g[y * C + x] = col[y]; }
    const e = Math.min(8, on.length), k = ((e - 1) * (e - 2)) / 2; s.score += k; s.left = Math.min(1, s.left + 0.06 * (e - 1)); fix(s); fx('coin', X(c), Y(r), k); s.still = 0;
  },
  bot(s, m) { if (s.still < 4 || s.lock) return null; let i = best(s.g)[0]; if (lost(s, m, s.score)) { const one = s.g.findIndex((q, j) => pack(s.g, j).length < 3); if (one >= 0) i = one; } return [X(i % C), Y(Math.floor(i / C))]; },
  fruit(p, k, x, y, z) {
    if (k === 0) { p.line(x, y + 3 * z, x + 1.2 * z, y + 6.8 * z, 1.1 * z, 'dark'); p.dot(x - 1.9 * z, y - 0.4 * z, 4.3 * z, 'a'); p.dot(x + 1.9 * z, y - 0.4 * z, 4.3 * z, 'a'); p.box(x, y - 2 * z, 6 * z, 5.4 * z, 'a', 2.6 * z); p.box(x + 3 * z, y + 5.4 * z, 4 * z, 2 * z, 'b', 1 * z, 0.5); p.dot(x - 2.6 * z, y + 1.2 * z, 1.1 * z, 'a30'); }
    if (k === 1) { p.line(x, y + 4 * z, x - 0.8 * z, y + 7.2 * z, 1.1 * z, 'dark'); p.dot(x, y + 2.6 * z, 3.2 * z, 'b'); p.dot(x, y - 1.8 * z, 4.8 * z, 'b'); p.shape([x - 3.1 * z, y + 3 * z, x + 3.1 * z, y + 3 * z, x + 4.5 * z, y - 0.6 * z, x - 4.5 * z, y - 0.6 * z], 'b'); p.dot(x - 1.9 * z, y - 1 * z, 1.1 * z, 'b30'); }
    if (k === 2) { for (const [a, b] of [[0, -3.8], [-2.5, -0.6], [2.5, -0.6], [-4.4, 2.6], [0, 2.6], [4.4, 2.6]]) { p.dot(x + a * z, y + b * z, 2.7 * z, 'dark80'); p.dot(x + (a - 0.8) * z, y + (b + 0.8) * z, 0.7 * z, 'dark30'); } p.box(x + 1 * z, y + 6 * z, 5 * z, 2.2 * z, 'b', 1.1 * z, 0.3); }
    if (k === 3) { p.dot(x, y - 0.6 * z, 5.4 * z, 'a40+b20'); p.line(x + 1 * z, y + 3.4 * z, x + 1.6 * z, y - 3 * z, 0.9 * z, 'a60+b40'); p.box(x - 2.6 * z, y + 5 * z, 5.4 * z, 2.4 * z, 'b+dark20', 1.2 * z, -0.4); p.box(x + 2.6 * z, y + 5.2 * z, 4.6 * z, 2.2 * z, 'b', 1.1 * z, 0.5); p.dot(x - 2 * z, y + 0.8 * z, 1.1 * z, 'paper'); }
  },
  draw(s, p) {
    p.dot(80, 176, 12, 'paper'); p.box(50, 60, 130, 90, 'b20'); p.dot(14, 96, 62, 'b20'); p.dot(92, 82, 66, 'b30'); p.box(50, 4, 130, 50, 'b50'); p.box(50, 29, 130, 3, 'b60+dark10'); p.box(50, 148, 84, 7.4, 'paper', 3.7); p.box(50, 148, 80, 4.6, 'dark10', 2.3); p.box(10 + 40 * s.left, 148, 80 * s.left, 4.6, s.left < 0.25 ? 'a' : 'b', 2.3);
    p.box(50, 88, 92, 104, 'a30+b40+dark20', 4); p.box(50, 88.6, 86, 99, 'paper', 3); const INK = ['a30', 'b30', 'dark30', 'a20+b10'], big = s.g.map(() => 0); s.g.forEach((q, i) => { if (!big[i]) { const on = pack(s.g, i); if (on.length > 2) for (const j of on) big[j] = 1; } });
    s.g.forEach((q, i) => { const r = Math.floor(i / C), c = i % C; if (q.y > r + 0.05 || !big[i]) return; const k = INK[q.k], x = X(c), y = Y(r); p.box(x, y, 14.4, 14.4, k, 5); if (c < C - 1 && s.g[i + 1].k === q.k && s.g[i + 1].y <= r + 0.05) p.box(x + W / 2, y, 8, 11, k); if (r < R - 1 && s.g[i + C].k === q.k && s.g[i + C].y <= r + 1.05) p.box(x, y + W / 2, 11, 8, k); if (c < C - 1 && r < R - 1 && [i + 1, i + C, i + C + 1].every((j) => s.g[j].k === q.k && s.g[j].y <= Math.floor(j / C) + 0.05)) p.box(x + W / 2, y + W / 2, 7, 7, k); });
    s.g.forEach((q, i) => { if (Y(q.y) < 133.4) this.fruit(p, q.k, X(i % C) + (s.bad === i ? sin(p.time * 30) * 1.6 * s.wob : 0), Y(q.y), 1); });
    p.box(50, 38, 92, 5, 'a30+b40+dark20', 2); for (const x of [7, 93]) { p.box(x, 88, 5, 106, 'a40+b50+dark20', 2); } for (const q of s.off) this.fruit(p, q.k, q.x, q.y, 1.15 * (1 - q.t * 0.8));
  },
});
