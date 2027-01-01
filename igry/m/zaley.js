// Залей: лужица краски в углу листа. Тапай соседний цвет: она перекрашивается и поглощает соседей. Закрась весь лист.
const INK = ['a', 'b', 'a+b', 'paper'], SOFT = ['a50', 'b50', 'a60+b60', 'dark20'];
const pool = (g, n) => { const on = new Array(n * n).fill(0), q = [0]; on[0] = 1; while (q.length) { const i = q.pop(), x = i % n; for (const j of [x > 0 ? i - 1 : -1, x < n - 1 ? i + 1 : -1, i - n, i + n]) if (j >= 0 && j < n * n && !on[j] && g[j] === g[0]) { on[j] = 1; q.push(j); } } return on; };
const count = (a) => a.reduce((s, v) => s + v, 0), pour = (g, n, c) => { const on = pool(g, n); return g.map((v, i) => (on[i] ? c : v)); };
// лучший цвет на два хода вперёд
const best = (g, n) => { let to = -1, top = 0; for (let c = 0; c < 4; c++) { if (c === g[0]) continue; const h = pour(g, n, c), k = count(pool(h, n)); if (k === count(pool(g, n))) continue; let v = k * 1.01; for (let e = 0; e < 4; e++) if (e !== c) v = Math.max(v, count(pool(pour(h, n, e), n))); if (v > top) { top = v; to = c; } } return to; };
const at = (s, i) => { const w = 78 / s.n; return [11 + w * ((i % s.n) + 0.5), 138 - w * (Math.floor(i / s.n) + 0.5), w]; };
const deal = (s) => { const r = s.round++, k = r < 3 ? 3 : 4; s.n = r < 2 ? 3 : r < 5 ? 4 : 5; s.g = Array.from({ length: s.n * s.n }, () => Math.floor(rand(k))); if (s.g[1] === s.g[0]) s.g[1] = (s.g[0] + 1) % k; if (s.g[s.n] === s.g[0]) s.g[s.n] = (s.g[0] + 2) % k; s.v = s.g.map(() => 0.001); let g = s.g, m = 0; while (count(pool(g, s.n)) < s.n * s.n && m < 30) { g = pour(g, s.n, best(g, s.n)); m++; } s.all = s.drops = m + 1; s.end = 0; };
const lost = (s, m, r) => { if (m.r !== r) { m.r = r; m.k = (m.k ?? -1) + 1; } return s.id % 5 < 2 && m.k > 9 + (s.id % 12); };
game({
  id: 'zaley', lvl: 2, tag: 'think', touch: true, fam: 'fill', rest: 38,
  name: { ru: 'Залей', en: 'Flood It' }, how: { ru: 'Тапай соседний цвет, залей весь лист', en: 'Tap a nearby colour, fill the sheet' },
  ink: ['#fbf8f2', '#ffc93a', '#45b0e6', '#2c3054'], sky: ['b20', 'b10'], music: 'calm', goals: [12, 22, 36, 52, 68, 86, 106, 128],
  text: { ru: 'В углу листа сидит лужица краски. Тапни любой соседний цвет, и она перекрасится и проглотит всех соседей этого цвета. Так шаг за шагом закрась весь лист. Капли внизу считают ходы: сколько капель осталось, столько очков сверху.', en: 'There is a puddle of paint in the corner. Tap any colour next to it: the puddle turns that colour and swallows its neighbours. Step by step, fill the whole sheet. The drops below count your moves, and every drop you save is an extra point.' },
  start(s) { s.id = Math.floor(rand(9999)); s.round = 0; s.left = 1; s.bad = -1; s.wob = 0.001; deal(s); },
  step(s, hand) {
    s.wob *= 0.9; for (let i = 0; i < s.v.length; i++) s.v[i] = Math.max(0.001, s.v[i] - 0.05); if (s.end) { if (--s.end === 0) deal(s); return; }
    s.left -= (1 + s.score / 26) / 1500; if (s.left <= 0) { s.left = 0; s.dead = true; return; } if (!hand.tap) return;
    const w = 78 / s.n, x = Math.floor((hand.x - 11) / w), y = Math.floor((138 - hand.y) / w); if (x < 0 || y < 0 || x >= s.n || y >= s.n) return;
    const i = y * s.n + x, c = s.g[i], was = pool(s.g, s.n), g = pour(s.g, s.n, c), on = pool(g, s.n), k = count(on) - count(was), [X, Y] = at(s, i); if (was[i]) return;
    if (k < 1) { s.bad = i; s.wob = 1; s.left = Math.max(0.02, s.left - 0.08); fx('hit', X, Y); return; }
    s.g = g; if (s.drops > 0) s.drops--; for (let j = 0; j < on.length; j++) if (on[j]) s.v[j] = was[j] ? 0.5 : 1 + ((j % s.n) + Math.floor(j / s.n)) * 0.04; s.score++; s.left = Math.min(1, s.left + 0.07); fx('note', X, Y, Math.min(12, k));
    if (count(on) === on.length) { const q = Math.max(1, s.drops); s.score += q; s.left = Math.min(1, s.left + 0.35); s.end = 50; fx('coin', 50, 96, q); }
  },
  bot(s, m) { if (s.end) return null; const on = pool(s.g, s.n); let c = best(s.g, s.n); if (lost(s, m, s.score)) { const g = s.g, far = g.findIndex((v, i) => v !== g[0] && count(pool(pour(g, s.n, v), s.n)) === count(on)); if (far >= 0) return at(s, far); } let to = -1; s.g.forEach((v, i) => { const x = i % s.n, n = s.n; if (v === c && !on[i] && (to < 0) && [x > 0 ? i - 1 : -1, x < n - 1 ? i + 1 : -1, i - n, i + n].some((j) => on[j])) to = i; }); return to < 0 ? null : at(s, to); },
  mark(p, c, x, y, z) { const k = SOFT[c]; if (c === 0) { p.dot(x, y, 3 * z, k); } if (c === 1) { p.dot(x, y - 0.8 * z, 2.7 * z, k); p.shape([x - 2.4 * z, y + 0.3 * z, x + 2.4 * z, y + 0.3 * z, x, y + 4.4 * z], k); } if (c === 2) p.box(x, y, 7.4 * z, 3.8 * z, k, 1.9 * z, 0.78); if (c === 3) p.star(x, y, 3.8 * z, 5, k, 1.57); },
  draw(s, p) {
    p.box(50, 90, 200, 300, 'b20'); p.box(50, 20, 120, 76, 'a30+b20+dark10'); p.box(50, 57, 120, 3, 'a40+b20+dark20'); p.box(50, 148, 80, 4.6, 'paper', 2.3); p.box(10 + 40 * s.left, 148, 80 * s.left, 4.6, s.left < 0.25 ? 'a+dark10' : 'b', 2.3);
    p.box(51.5, 97, 86, 86, 'dark30', 4); p.box(50, 99, 86, 86, 'dark10', 4); p.box(50, 99, 84, 84, 'paper', 3);
    const on = pool(s.g, s.n), w = 78 / s.n, c0 = INK[s.g[0]]; s.g.forEach((c, i) => { if (on[i]) return; const [x, y] = at(s, i), sh = s.bad === i ? sin(p.time * 30) * 1.6 * s.wob : 0; p.box(x + sh, y - 0.7, w - 2.4, w - 2.4, 'dark20', 3); p.box(x + sh, y, w - 2.4, w - 2.4, c === 3 ? 'dark10' : INK[c], 3); this.mark(p, c, x + sh, y, w / 15); });
    s.g.forEach((c, i) => { if (on[i]) { const [x, y] = at(s, i); p.box(x, y, w + 1.4, w + 1.4, 'dark', 0.7); } }); s.g.forEach((c, i) => { if (on[i]) { const [x, y] = at(s, i), v = Math.min(1, s.v[i]); p.box(x, y, w - 0.6, w - 0.6, c0, 1.4); const X = i % s.n; if (X < s.n - 1 && on[i + 1]) p.box(x + w / 2, y, 4, w - 0.6, c0); if (i + s.n < s.g.length && on[i + s.n]) p.box(x, y - w / 2, w - 0.6, 4, c0); } });
    s.g.forEach((c, i) => { const X = i % s.n; if (on[i] && X < s.n - 1 && on[i + 1] && on[i + s.n] && on[i + s.n + 1]) { const [x, y] = at(s, i); p.box(x + w / 2, y - w / 2, 5, 5, c0); } if (on[i] && s.v[i] > 0.03) { const [x, y] = at(s, i), v = sin(Math.min(1, s.v[i]) * 3.14); p.dot(x, y, v * w * 0.3, SOFT[c]); } });
    const [hx, hy] = at(s, 0); p.baton(hx, hy, Math.min(4.6, w * 0.25), sin(p.time * 2) * 0.2);
    for (let i = 0; i < s.all; i++) { const x = 50 + (i - (s.all - 1) / 2) * Math.min(8, 78 / s.all), c = i < s.drops ? 'b' : 'a20+b10+dark20'; p.dot(x, 42, 2.5, c); p.shape([x - 2.2, 43.1, x + 2.2, 43.1, x, 47.4], c); }
  },
});
