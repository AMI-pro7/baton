// Пробка: стоянка забита. Тапай машины, у которых путь по стрелке свободен, пока стоянка не опустеет.
const hard = (s) => Math.min(1, s.round / 14), C = 17, W = 5, H = 6, DX = [0, 1, 0, -1], DY = [1, 0, -1, 0], X = (c) => 16 + c * C, Y = (r) => 50 + r * C;
const cells = (q) => Array.from({ length: q.l }, (_, i) => [q.c - DX[q.d] * i, q.r - DY[q.d] * i]), mid = (q) => [X(q.c - (DX[q.d] * (q.l - 1)) / 2), Y(q.r - (DY[q.d] * (q.l - 1)) / 2)];
const grid = (a) => { const g = {}; for (const q of a) if (!q.go) for (const [c, r] of cells(q)) g[c + ',' + r] = q.n; return g; };
const free = (g, q) => { let n = 0; for (let c = q.c + DX[q.d], r = q.r + DY[q.d]; c >= 0 && c < W && r >= 0 && r < H; c += DX[q.d], r += DY[q.d]) { if (g[c + ',' + r]) return -1 - n; n++; } return 1; };
game({
  id: 'probka', lvl: 2, tag: 'think', touch: true, fam: 'puzzle', rest: 24,
  name: { ru: 'Пробка', en: 'Parking Jam' }, how: { ru: 'Тапай машины, которым есть куда ехать', en: 'Tap the cars that can drive out' },
  ink: ['#f8f2e4', '#ffbe2e', '#5a6fd8', '#2b2d3d'], sky: ['b10', 'b10'], music: 'kitchen', goals: [18, 36, 56, 80, 108, 140, 175, 210],
  text: { ru: 'На стоянке тесно, и каждая машина едет только туда, куда смотрит её стрелка. Тапни ту, у которой путь свободен, и она уедет, освободив место остальным. Если дорогу загородили, машина стукнется и потратит время. Каждая уехавшая добавляет секунды, пустая стоянка приносит премию.', en: 'The parking lot is packed and each car drives only where its arrow points. Tap one with a clear way and it leaves, making room for the others. If the way is blocked, the car bumps and wastes time. Every car that leaves adds seconds, and an empty lot pays a bonus.' },
  start(s) { s.round = 0; s.n = 0; s.left = 1100; s.a = []; this.fill(s); },
  fill(s) { // ставим по одной так, чтобы выезд был свободен: убирать можно в обратном порядке, значит, решение есть всегда
    const want = Math.round(mix(3, 12, hard(s))); let put = 0, g = grid(s.a); for (let t = 0; t < 260 && put < want; t++) { const q = { n: s.n + 1, c: Math.floor(rand(W)), r: Math.floor(rand(H)), d: Math.floor(rand(4)), l: rand() < mix(0, 0.3, hard(s)) ? 3 : 2, k: Math.floor(rand(3)), go: 0, m: 0.01, v: 0.01, b: 0.01, w: 1 }; if (cells(q).some(([c, r]) => c < 0 || r < 0 || c >= W || r >= H || g[c + ',' + r]) || free(g, q) < 0 || put > 1 && t < 150 && !s.a.some((z) => !z.go && free({ ...g, ...grid([q]) }, z) < 0 && free(g, z) > 0)) continue; s.n++; put++; s.a.push(q); g = grid(s.a); } s.round++; s.fresh = 30;
  },
  step(s, hand) {
    if (--s.left <= 0) { s.dead = true; return; } if (s.fresh > 0) s.fresh--; for (const q of s.a) { if (q.go) { q.v = Math.min(3.4, q.v + 0.12); q.m += q.v; } q.b *= 0.84; } s.a = s.a.filter((q) => q.m < 190);
    if (!s.a.some((q) => !q.go)) { if (s.a.every((q) => q.m > 60)) this.fill(s); return; } if (!hand.tap) return;
    let hit = null, best = 10.5; for (const q of s.a) if (!q.go) for (const [c, r] of cells(q)) { const d = Math.max(Math.abs(hand.x - X(c)), Math.abs(hand.y - Y(r))); if (d < best) { best = d; hit = q; } } if (!hit) return; const way = free(grid(s.a), hit), [x, y] = mid(hit);
    if (way > 0) { hit.go = 1; s.score++; s.left = Math.min(1100, s.left + Math.round(mix(75, 20, hard(s)))); fx('eat', x, y); if (!s.a.some((q) => !q.go)) { s.score += 2; fx('coin', 50, 96, 2); } } else { hit.b = 1; s.left -= 45; fx('hit', X(hit.c) + DX[hit.d] * 8, Y(hit.r) + DY[hit.d] * 8); }
  },
  bot(s) { if (s.fresh > 12) return null; const g = grid(s.a), q = s.a.find((z) => !z.go && free(g, z) > 0); return q ? mid(q) : null; },
  car(p, q) {
    const [x0, y0] = mid(q), e = q.m + q.b * 3.4, x = x0 + DX[q.d] * e, y = y0 + DY[q.d] * e, L = q.l * C - 4, u = q.d % 2 ? 1 : 0, c = ['a', 'b', 'paper'][q.k], box = (f, g, w, h, k, o) => p.box(x + DX[q.d] * f + DY[q.d] * g, y + DY[q.d] * f - DX[q.d] * g, u ? h : w, u ? w : h, k, o);
    p.box(x + 1.2, y - 1.6, u ? L : 13, u ? 13 : L, 'dark50', 4); box(0, 0, 13, L, c, 4); box(L / 2 - 7.4, 0, 10.4, 4.2, 'dark', 1.5); box(-L / 2 + 4, 0, 10, 2.8, 'dark', 1.2); for (const g of [-4, 4]) { box(L / 2 - 0.8, g, 2.6, 1.6, c === 'paper' ? 'a' : 'paper', 0.6); box(-L / 2 + 0.7, g, 2.6, 1.4, 'dark50', 0.5); }
    const f = -1.6, k = c === 'paper' ? 'dark' : c === 'b' ? 'paper' : 'dark', P = (a, b) => [x + DX[q.d] * a + DY[q.d] * b, y + DY[q.d] * a - DX[q.d] * b], [ax, ay] = P(f - 5, 0), [bx, by] = P(f + 4.6, 0); p.line(ax, ay, bx, by, 1.9, k); for (const g of [-3.4, 3.4]) { const [cx, cy] = P(f + 1.2, g); p.line(bx, by, cx, cy, 1.9, k); }
  },
  draw(s, p) {
    for (const [x, y, r] of [[8, 172, 9], [24, 182, 8], [92, 184, 9], [10, 20, 9], [26, 10, 8], [90, 18, 10], [74, 6, 8], [6, -6, 9], [94, -8, 9]]) { p.dot(x + 1, y - 1.6, r, 'b30+dark10'); p.dot(x, y, r, 'b60+a50'); p.dot(x - r * 0.25, y + r * 0.25, r * 0.5, 'b40+a40'); } const cy = Y((H - 1) / 2), cx = 50;
    p.box(cx, cy, 120, H * C + 15, 'b20+dark10'); p.box(cx, cy, W * C + 3, 400, 'b20+dark10'); for (const e of [-1, 1]) for (const y of [-1, 1]) p.box(cx + e * (W * C / 2 + 1), cy + y * 110, 1.2, 103, 'paper'); for (let c = 1; c < W; c++) for (const y of [0, 16, 172, 188]) p.box(X(c) - C / 2, y, 1.2, 8, 'paper', 0.6); p.box(cx, cy, W * C + 3, H * C + 3, 'paper', 4); p.box(cx, cy, W * C, H * C, 'b10+dark10', 3); for (let c = 0; c < W; c++) for (let r = 0; r < H; r++) p.box(X(c), Y(r), C - 2.4, C - 2.4, 'paper', 3);
    for (const q of s.a) if (!q.go) this.car(p, q); for (const q of s.a) if (q.go) this.car(p, q);
    p.box(50, 156, 84, 5, 'paper', 2.5); const L = 84 * (s.left / 1100); p.box(8 + L / 2, 156, L, 5, s.left < 220 ? 'a' : 'b', 2.5); p.baton(50, 24, 4.4, sin(p.time * 2) * 0.14);
  },
});
