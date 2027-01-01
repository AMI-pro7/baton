// По полкам: предметы едут по ленте один за другим. Тапай ту сторону, где такие уже стоят.
// пары: что налево, что направо. Потом с каждой стороны по два вида
const SETS = [[[0], [1]], [[2], [3]], [[4], [5]], [[6], [7]], [[0, 4], [1, 5]], [[2, 6], [3, 7]], [[1, 2], [0, 3]], [[5, 6], [4, 7]]], X = [20, 80];
const item = (s) => { const d = rand() < 0.5 ? 0 : 1; return { n: ++s.n, d, k: rand(SETS[s.set][d]), y: 0.001 }; }, fresh = (s) => { s.q = [item(s), item(s), item(s), item(s)]; s.q.forEach((e, i) => { e.y = i + 1.5; }); s.todo = s.round < 4 ? 9 : 13; };
const lost = (s, m, r) => { if (m.r !== r) { m.r = r; m.k = (m.k ?? -1) + 1; } return s.id % 5 < 2 && m.k > 12 + (s.id % 23); };
game({
  id: 'sortirovka', lvl: 1, tag: 'think', touch: true, fam: 'sort', rest: 26,
  name: { ru: 'По полкам', en: 'Tidy Shelves' }, how: { ru: 'Тапай полку, где стоят такие же', en: 'Tap the shelf where it belongs' },
  ink: ['#fcf6ea', '#ea5340', '#97bb3a', '#4b3426'], sky: ['a10', 'b20'], music: 'kitchen', goals: [18, 40, 66, 96, 130, 168, 210, 256],
  text: { ru: 'На стол по одному приходят припасы. Посмотри, что стоит на левой полке и что на правой, и тапай нужную сторону. Потом полки меняются, и запоминать надо заново. Десять верных подряд, и каждый предмет даёт два очка.', en: 'Supplies arrive on the table one by one. See what stands on the left shelf and what stands on the right, and tap the side where it belongs. Then the shelves change and you start afresh. After ten right in a row every item is worth two points.' },
  start(s) { s.id = Math.floor(rand(9999)); s.n = 0; s.round = 0; s.set = 0; s.left = 1; s.run = 0; s.off = []; s.sw = 0.999; s.lock = 0; s.wob = 0.001; s.hit = [0.001, 0.001]; fresh(s); },
  step(s, hand) {
    s.wob *= 0.88; if (s.lock > 0) s.lock--; s.hit = s.hit.map((v) => Math.max(0.001, v * 0.88)); s.q.forEach((e, i) => { e.y += (i - e.y) * 0.24; }); for (const e of s.off) e.t += 0.07; s.off = s.off.filter((e) => e.t < 1);
    if (s.sw < 0.99) { const was = s.sw; s.sw = Math.min(0.999, s.sw + 0.028); if (was < 0.5 && s.sw >= 0.5) { s.round++; s.set = s.round < 8 ? s.round : Math.floor(rand(8)); fresh(s); } return; } s.left -= (1 + s.score / 72) / 1200; if (s.left <= 0) { s.left = 0; s.dead = true; return; }
    if (!hand.tap || hand.y < 26 || hand.y > 144 || s.q[0].y > 0.5 || s.lock) return; const d = hand.x < 50 ? 0 : 1, e = s.q[0]; if (d !== e.d) { s.run = 0; s.wob = 1; s.lock = 26; s.left = Math.max(0.02, s.left - 0.12); fx('hit', 50, 62); return; }
    s.q.shift(); s.q.push(item(s)); s.q[3].y = 4; s.off.push({ n: ++s.n, k: e.k, d, t: 0.01 }); s.run++; const k = s.run > 10 ? 2 : 1; s.score += k; s.left = Math.min(1, s.left + 0.058); s.hit[d] = 1; fx(k > 1 ? 'coin' : 'eat', X[d], 96, k); if (--s.todo < 1) { s.sw = 0.001; s.left = Math.min(1, s.left + 0.2); }
  },
  bot(s, m) { if (s.sw < 0.99 || s.q[0].y > 0.4 || s.lock) return null; const d = s.q[0].d; return [X[lost(s, m, s.q[0].n) ? 1 - d : d], 92]; },
  thing(p, k, x, y, z) {
    if (k === 0) { p.line(x, y + 4 * z, x + 1.4 * z, y + 8 * z, 1.3 * z, 'dark'); p.dot(x - 2.2 * z, y, 5.2 * z, 'a'); p.dot(x + 2.2 * z, y, 5.2 * z, 'a'); p.box(x, y - 2 * z, 7 * z, 6.6 * z, 'a', 3 * z); p.box(x + 3.6 * z, y + 6.6 * z, 4.6 * z, 2.3 * z, 'b', 1.1 * z, 0.5); p.dot(x - 3 * z, y + 1.6 * z, 1.3 * z, 'a30'); }
    if (k === 1) { p.line(x, y + 5 * z, x - 1 * z, y + 9 * z, 1.3 * z, 'dark'); p.dot(x, y + 3.2 * z, 3.7 * z, 'b'); p.dot(x, y - 2 * z, 5.7 * z, 'b'); p.shape([x - 3.6 * z, y + 3.8 * z, x + 3.6 * z, y + 3.8 * z, x + 5.4 * z, y - 0.6 * z, x - 5.4 * z, y - 0.6 * z], 'b'); p.dot(x - 2.2 * z, y - 1.2 * z, 1.3 * z, 'b30'); }
    if (k === 2) { p.box(x, y - 2 * z, 7.6 * z, 13 * z, 'b+dark30', 2.2 * z); p.box(x, y + 5 * z, 3 * z, 5 * z, 'b+dark30', 0.6); p.box(x, y + 7.8 * z, 3.8 * z, 2 * z, 'a', 0.6); p.box(x, y - 2.6 * z, 7.6 * z, 5.4 * z, 'paper'); p.dot(x, y - 2.6 * z, 1.6 * z, 'b'); }
    if (k === 3) { p.box(x, y - 1.4 * z, 11.6 * z, 12 * z, 'a60', 2.6 * z); p.box(x, y + 5.4 * z, 11 * z, 3.2 * z, 'dark60', 1 * z); p.box(x, y - 1.6 * z, 11.6 * z, 5.6 * z, 'paper'); p.dot(x, y - 1.6 * z, 1.9 * z, 'a'); }
    if (k === 4) { p.ring(x + 5.6 * z, y - 1 * z, 3.4 * z, 1.7 * z, 'a70'); p.box(x - 1.2 * z, y - 1.4 * z, 11.4 * z, 10.4 * z, 'a70', 2.8 * z); p.box(x - 1.2 * z, y + 3 * z, 11.4 * z, 2 * z, 'a30', 1 * z); }
    if (k === 5) { p.box(x, y - 5.4 * z, 8 * z, 2.2 * z, 'dark30', 1); p.dot(x, y, 6.9 * z, 'dark20'); p.dot(x, y, 5.9 * z, 'paper'); p.ring(x, y, 4.2 * z, 0.9 * z, 'b70'); }
    if (k === 6) { p.shape([x - 2.8 * z, y + 4 * z, x + 2.8 * z, y + 4 * z, x + 0.5 * z, y - 8.6 * z, x - 0.5 * z, y - 8.6 * z], 'a60+b20'); p.box(x, y + 3.6 * z, 6 * z, 3.6 * z, 'a60+b20', 1.8 * z); for (const e of [-0.5, 0, 0.5]) p.line(x, y + 4.6 * z, x + e * 7 * z, y + (8.6 - Math.abs(e) * 2) * z, 1.5 * z, 'b'); p.box(x - 1 * z, y + 1 * z, 2.4 * z, 0.9 * z, 'a70+b40'); p.box(x + 0.6 * z, y - 2 * z, 2 * z, 0.9 * z, 'a70+b40'); }
    if (k === 7) { p.box(x, y - 3 * z, 4.4 * z, 8 * z, 'dark20', 1.8 * z); p.shape([-7, 0.6, -6.2, 4, -3.8, 6.8, 0, 7.8, 3.8, 6.8, 6.2, 4, 7, 0.6].map((v, i) => (i % 2 ? y : x) + v * z), 'a40+b40+dark10'); p.box(x, y + 0.6 * z, 14 * z, 2.2 * z, 'a40+b40+dark10', 1.1 * z); p.dot(x - 2.4 * z, y + 3.8 * z, 1.2 * z, 'a20+b20'); }
  },
  draw(s, p) {
    p.box(50, 148, 84, 7.4, 'paper', 3.7); p.box(50, 148, 80, 4.6, 'dark10', 2.3); p.box(10 + 40 * s.left, 148, 80 * s.left, 4.6, s.left < 0.25 ? 'a' : 'b', 2.3); const swap = Math.abs(s.sw - 0.5) < 0.5 ? sin(clamp(s.sw, 0, 1) * 3.1416) * 60 : 0;
    p.box(50, 0, 130, 84, 'a30+b40'); p.box(50, 42, 130, 4, 'a30+b40+dark20'); p.box(50, 90, 25, 100, 'dark20', 4); p.box(50, 90, 21, 100, 'dark10', 3);
    for (const d of [0, 1]) { const x = X[d] + (d ? swap : -swap), on = s.hit[d], f = SETS[s.set][d]; p.box(x, 91, 35, 84, 'a40+b50+dark20', 3); p.box(x, 91, 31, 80, on > 0.3 ? 'paper' : 'a10', 2); for (let r = 0; r < 3; r++) { const y = 51.4 + r * 26.4; for (const e of [-7.4, 7.4]) this.thing(p, f[(r + (e > 0 ? 1 : 0)) % f.length], x + e, y + 9.4 + (r === 1 ? on * 2.4 : 0), 0.74); p.box(x, y, 33, 3.4, 'a40+b50+dark20', 1); } }
    for (let i = s.q.length - 1; i >= 0; i--) { const e = s.q[i], y = 58 + e.y * 25; if (y > 134) continue; const z = i ? 0.78 : 1.12; if (!i) { p.box(50, 57, 27, 29, 'dark30', 7); p.box(50, 58, 26, 28, 'paper', 6.4); } this.thing(p, e.k, 50 + (i ? 0 : sin(p.time * 34) * 2.4 * s.wob), y, z); }
    for (const e of s.off) { const t = e.t; this.thing(p, e.k, mix(50, X[e.d], t), mix(58, 90, t) + sin(t * 3.14) * 12, 1.12 - t * 0.38); } for (const d of [-1, 1]) p.shape([50 + d * 9.6, 50, 50 + d * 9.6, 46.6, 50 + d * 12.4, 48.3], 'dark40');
  },
});
