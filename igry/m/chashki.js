// Где булка: булку накрыли чашкой и мешают чашки. Не теряй её из виду и тапни нужную.
const X = (i) => 20 + i * 30, hard = (s) => Math.min(1, s.round / 18), pace = (s) => Math.floor(mix(44, 15, hard(s)));
const turn = (s) => { s.round++; s.mode = 0; s.t = 64; s.swaps = Math.min(8, 1 + Math.floor(s.round / 2.2)); s.a = -1; s.b = -1; s.was = -1; };
// хороший глаз тоже иногда теряет чашку, когда мешают быстро
const slip = (s, m) => { if (m.r !== s.round) { m.r = s.round; m.k = (m.k ?? -1) + 1; } const h = (s.id * 7 + s.round * 37) % 100; return m.k > 2 && h < (s.round - (s.id % 3 ? 5 : 2)) * (s.id % 3 ? 1.6 : 9); };
game({
  id: 'chashki', lvl: 1, tag: 'think', touch: true, fam: 'watch', rest: 20,
  name: { ru: 'Где булка', en: 'Find the Bun' }, how: { ru: 'Следи за чашкой, под которой булка', en: 'Keep an eye on the cup with the bun' },
  ink: ['#fff4e0', '#e04a3f', '#f3b53f', '#33212f'], sky: ['b30', 'b20'], music: 'kitchen', goals: [3, 6, 10, 14, 18, 23, 28, 34],
  text: { ru: 'Булку накрывают чашкой, потом чашки меняются местами. Не отводи глаз от нужной и тапни её, когда всё остановится. С каждым разом чашки ходят быстрее. После трёх верных ответов подряд дают по два очка. Три промаха, и игра закончена.', en: 'The bun goes under a cup, then the cups swap places. Keep your eyes on the right one and tap it when everything stops. Each time the cups move faster. After three right answers in a row you get two points each. Three misses end the game.' },
  start(s) { s.id = Math.floor(rand(9999)); s.round = 0; s.miss = 0; s.run = 0; s.c = [0, 1, 2].map((i) => ({ n: i + 1, at: i, x: X(i) + 0.001, y: 0.001, up: 0.001 })); s.bun = Math.floor(rand(3)); s.pick = -1; turn(s); s.t = 80; },
  step(s, hand) {
    const lift = (i, v) => { const q = s.c[i]; q.up += (v - q.up) * 0.16; }; s.c.forEach((q, i) => lift(i, s.mode === 0 && s.t > 22 && i === s.bun || s.mode === 3 && (i === s.pick || s.t < 34 && i === s.bun) ? 1 : 0.001));
    if (s.mode === 0) { if (--s.t === 22) fx('land', s.c[s.bun].x, 62); if (s.t <= 0) s.mode = 1; return; }
    if (s.mode === 1) { if (s.a < 0) { if (s.swaps < 1) { s.mode = 2; s.t = 360; for (const q of s.c) { q.x = X(q.at) + 0.001; q.y = 0.001; } fx('note', 50, 90, 5); return; } s.swaps--; let a = Math.floor(rand(3)), b = (a + 1 + Math.floor(rand(2))) % 3; if (a + b === s.was) b = 3 - a - b; if (b === a) b = (a + 1) % 3; if (s.round < 3 && a !== s.bun && b !== s.bun) a = s.bun; s.was = a + b; s.a = a; s.b = b; s.all = s.t = pace(s); fx('jump', 50, 76); }
      const k = 1 - (s.t - 1) / s.all, e = k * k * (3 - 2 * k), A = s.c[s.a], B = s.c[s.b]; A.x = mix(X(A.at), X(B.at), e); B.x = mix(X(B.at), X(A.at), e); A.y = -sin(k * 3.1416) * 9; B.y = sin(k * 3.1416) * 9; if (--s.t <= 0) { const t = A.at; A.at = B.at; B.at = t; A.y = B.y = 0.001; s.a = -1; s.t = 0; } return; }
    if (s.mode === 2) { let i = -1; if (hand.tap && hand.y > 40 && hand.y < 130) i = s.c.findIndex((q) => Math.abs(hand.x - X(q.at)) < 15); if (--s.t <= 0 && i < 0) { s.miss++; s.run = 0; s.pick = s.bun; s.mode = 3; s.t = 60; s.ok = 0; fx('hit', 50, 80); return; } if (i < 0) return; s.pick = i; s.mode = 3; s.t = 60; s.ok = i === s.bun ? 1 : 0; if (s.ok) { s.run++; const k = s.run > 3 ? 2 : 1; s.score += k; fx('coin', s.c[i].x, 92, k); } else { s.run = 0; s.miss++; fx('hit', s.c[i].x, 70); } return; }
    if (--s.t <= 0) { if (s.miss > 2) { s.dead = true; return; } turn(s); s.pick = -1; }
  },
  bot(s, m) { if (s.mode !== 2) return null; const q = s.c[slip(s, m) ? (s.bun + 1) % 3 : s.bun]; return [X(q.at), 76]; },
  cup(p, x, y, z) { const w = 12.4 * z, h = 30 * z; p.shape([x - w, y, x + w, y, x + w * 0.72, y + h, x - w * 0.72, y + h], 'a'); p.shape([x + w * 0.45, y, x + w, y, x + w * 0.72, y + h, x + w * 0.3, y + h], 'a+dark20'); p.shape([x - w * 0.93, y + h * 0.3, x + w * 0.93, y + h * 0.3, x + w * 0.84, y + h * 0.56, x - w * 0.84, y + h * 0.56], 'paper'); p.box(x, y + 1, w * 2.16, 4 * z, 'a+dark20', 2 * z); p.box(x, y + h, w * 1.5, 3.4 * z, 'a+dark20', 1.7 * z); p.box(x - w * 0.56, y + h * 0.76, 1.6 * z, h * 0.28, 'a50', 0.8, -0.08); },
  draw(s, p) {
    p.box(50, 129, 130, 140, 'b30+a10'); for (const x of [-4, 104]) for (let i = 0; i < 2; i++) p.box(x + (x < 50 ? i * 6 : -i * 6), 130, 8, 140, i % 2 ? 'b' : 'b+dark20', 4); for (let i = 0; i < 7; i++) { const c = i % 2 ? 'paper' : 'b'; p.box(i * 16.7, 190, 16.8, 50, c); p.dot(i * 16.7, 166, 8.4, c); } p.dot(50, 96, 42, 'b10+a10');
    p.box(50, 20, 130, 84, 'a40+b60+dark20'); p.box(50, 61, 130, 5, 'a30+b60'); p.box(50, 54, 104, 20, 'a30+b60', 10); p.box(50, 34, 130, 3, 'a40+b60+dark40'); for (const q of [0, 1, 2]) p.box(s.c[q].x, 58 - s.c[q].y * 0.5, 27, 6, 'a40+b60+dark30', 3);
    const order = [0, 1, 2].sort((a, b) => s.c[b].y - s.c[a].y); for (const i of order) { const q = s.c[i], y = 60 - q.y * 0.55, z = 1 - q.y * 0.008, hop = s.mode === 3 && s.ok && i === s.bun ? Math.abs(sin((60 - s.t) * 0.16)) * 7 * clamp(s.t / 40, 0, 1) : 0; if (i === s.bun && q.up > 0.05) p.baton(q.x, y + 4.4 + hop, 4.4, 1.57); this.cup(p, q.x, y + q.up * 24, z); }
    if (s.mode === 2) for (let i = 0; i < 3; i++) { const y = 102 + sin(p.time * 4) * 1.4; p.shape([X(i) - 4, y + 5, X(i) + 4, y + 5, X(i), y], 'dark60'); } p.box(50, 143, 34, 11, 'paper', 5.5); for (let i = 0; i < 3; i++) p.dot(40 + i * 10, 143, 3, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
