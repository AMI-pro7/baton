// Утята: утка плывёт по кругу. Держи палец, и круг пойдёт в другую сторону. Утята встают в цепочку.
const hard = (s) => Math.min(1, s.score / 45), V = (s) => mix(0.52, 0.86, hard(s)), TURN = 0.033, L = 9, R = 91, B = 38, T = 146;
const swim = (o, v, hold) => { o.a += hold ? -TURN : TURN; o.x += cos(o.a) * v; o.y += sin(o.a) * v; if (o.x < L && cos(o.a) < 0 || o.x > R && cos(o.a) > 0) o.a = 3.141592653589793 - o.a; if (o.y < B && sin(o.a) < 0 || o.y > T && sin(o.a) > 0) o.a = -o.a; };
const near = (q, x, y) => { const c = cos(q.a), d = sin(q.a), t = clamp((x - q.x) * c + (y - q.y) * d, -9, 9); return dist(x - q.x - c * t, y - q.y - d * t); };
game({
  id: 'utyata', lvl: 2, hold: true, fam: 'circle',
  name: { ru: 'Утята', en: 'Ducklings' }, how: { ru: 'Держи, чтобы повернуть в другую сторону', en: 'Hold to turn the other way' },
  ink: ['#f7f5e8', '#ffb91f', '#3c9fb4', '#23404a'], sky: ['a30+b40', 'a20+b30'], music: 'calm', goals: [6, 13, 22, 33, 45, 58, 72, 88],
  text: { ru: 'Утка плывёт и всё время заворачивает влево. Пока держишь палец, она заворачивает вправо. Чередуй, чтобы плыть прямо, и собирай утят: они встают за мамой цепочкой. С реки плывут брёвна. Три удара, и прогулка закончена.', en: 'The duck keeps turning left as she swims. While you hold your finger, she turns right. Switch between the two to swim straight and pick up the ducklings: they line up behind their mum. Logs float in from the river. Three bumps and the walk is over.' },
  start(s) { s.x = 50.5; s.y = 80.5; s.a = 0.1; s.n = 0; s.line = []; s.w = []; s.g = []; s.miss = 0; s.safe = 0; s.t = 260; s.last = 0; for (const [x, y] of [[66, 98], [30, 112], [54, 60]]) s.w.push({ n: ++s.n, x, y }); },
  step(s, hand) {
    swim(s, V(s), hand.down); if (s.safe > 0) s.safe--; s.last++;
    for (const q of s.w) if (dist(q.x - s.x, q.y - s.y) < 10) { q.got = 1; const quick = s.last < 75 && s.score > 0 ? 2 : 1; s.last = 0; s.score += quick; fx('coin', q.x, q.y, quick); if (s.line.length < 9) { const e = s.line[s.line.length - 1]; s.line.push({ n: q.n, x: q.x, y: q.y, a: (e ?? s).a }); } }
    if (s.w.some((q) => q.got)) { s.w = s.w.filter((q) => !q.got); let x = 0, y = 0, k = 0; do { x = rand(18, 82); y = rand(48, 136); } while (++k < 20 && (dist(x - s.x, y - s.y) < 26 || s.w.some((q) => dist(q.x - x, q.y - y) < 20))); s.w.push({ n: ++s.n, x, y }); }
    let o = s; for (const q of s.line) { const x = o.x - q.x, y = o.y - q.y, l = dist(x, y), gap = o === s ? 10 : 7.4; if (l > gap) { const m = Math.min(l - gap, 1.4); q.x += (x / l) * m; q.y += (y / l) * m; } q.a = atan2(y, x); o = q; }
    if (--s.t <= 0) { s.t = mix(330, 175, hard(s)); s.g.push({ n: ++s.n, x: clamp(s.x + rand(-16, 16), 16, 84), y: 176.5, a: rand(-0.4, 0.4), v: mix(0.26, 0.42, hard(s)) }); }
    for (const q of s.g) { q.y -= q.v; q.a += 0.0016; if (!s.safe && near(q, s.x, s.y) < 7) { s.miss++; s.safe = 90; fx('hit', s.x, s.y); if (s.line.length) s.line.pop(); if (s.miss > 2) s.dead = true; } } s.g = s.g.filter((q) => q.y > 8);
  },
  bot(s, m) {
    m.i = (m.i ?? 0) + 1; if (m.i % 6 !== 1) return m.h ?? false; let best = 1e9; const v = V(s), o = { x: 0, y: 0, a: 0 }, log = s.g.map((q) => ({ x: q.x, y: q.y, c: cos(q.a), d: sin(q.a) }));
    for (const h of [0, 1]) for (const k of [5, 20, 42]) for (const w of s.w) { o.x = s.x; o.y = s.y; o.a = s.a; let c = 200; for (let i = 0; i < 80; i++) { if (i >= best) { c = 200; break; } const side = cos(o.a) * (w.y - o.y) - sin(o.a) * (w.x - o.x); swim(o, v, i < k ? h : side < 0); let hit = 0; if (i % 3 === 0 && i > s.safe) for (let j = 0; j < log.length; j++) { const q = log[j], x = o.x - q.x, y = o.y - q.y + s.g[j].v * i, t = clamp(x * q.c + y * q.d, -9, 9); if (dist(x - q.c * t, y - q.d * t) < 10) hit = 1; } if (hit) { c = 400 - i; break; } if (dist(w.x - o.x, w.y - o.y) < 9) { c = i; break; } } if (c < best) { best = c; m.h = !!h; } } return m.h;
  },
  duck(p, x, y, a, k, c) { const C = cos(a), S = sin(a), b = (u, v, r, q) => p.dot(x + (C * u - S * v) * k, y + (S * u + C * v) * k, r * k, q); b(-7, 0, 3, 'b20'); p.box(x + 0.6, y - 1.6, 9.6 * k, 13.6 * k, 'b70', 4.8 * k, a - 1.57); p.shape([x + (C * -4 - S * 3) * k, y + (S * -4 + C * 3) * k, x + (C * -9.4) * k, y + S * -9.4 * k, x + (C * -4 + S * 3) * k, y + (S * -4 - C * 3) * k], c); p.box(x, y, 9 * k, 12.6 * k, c, 4.5 * k, a - 1.57); p.box(x + C * 8.6 * k, y + S * 8.6 * k, 3 * k, 4.4 * k, c === 'paper' ? 'a' : 'a60+dark40', 1.2 * k, a - 1.57); b(5.4, 0, 3.5, c); for (const e of [-1, 1]) b(6.6, e * 2, 0.75, 'dark'); },
  draw(s, p) {
    p.box(50, 92, 104, 132, 'a25+b60', 26); p.box(50, 90, 84, 260, 'a25+b60'); p.box(50, 90, 79, 260, 'b70'); p.box(50, 91, 99, 127, 'b70', 24); p.box(50, 90, 77, 260, 'b40'); p.box(50, 90, 99, 125, 'b40', 24); p.box(50, 92, 80, 104, 'b30', 30);
    for (const [x, y, r] of [[13, 46, 6], [21, 41, 4.4], [88, 140, 6], [80, 146, 4]]) { p.dot(x, y, r, 'a35+b60'); p.shape([x, y, x + r * 1.05, y + r * 0.5, x + r * 1.05, y - r * 0.1], 'b40'); } p.star(13, 46, 3, 7, 'paper'); p.dot(13, 46, 1, 'a');
    for (const [x, y] of [[3, 120], [7, 128], [97, 54], [93, 44], [96, 62]]) { p.line(x, y - 9, x, y + 7, 1, 'a30+b80'); p.box(x, y + 7, 2.6, 7, 'a60+dark50', 1.3); }
    for (const q of s.w) { const u = sin(p.time * 2 + q.n) * 0.5; p.ring(q.x, q.y, 8.6, 0.9, 'paper'); this.duck(p, q.x, q.y + u, 1.9 + sin(p.time + q.n) * 0.4, 0.62, 'a'); }
    for (let i = s.line.length - 1; i >= 0; i--) { const q = s.line[i]; this.duck(p, q.x, q.y, q.a, 0.56, 'a'); } const k = sin(p.time * 6) * 1.2; for (const e of [-1, 1]) p.line(s.x - cos(s.a + e * 0.5) * 9, s.y - sin(s.a + e * 0.5) * 9, s.x - cos(s.a + e * 0.5) * (15 + k), s.y - sin(s.a + e * 0.5) * (15 + k), 1, 'b10');
    this.duck(p, s.x, s.y, s.a, 1, 'paper'); if (s.safe > 0) p.ring(s.x, s.y, 12, 1.1, 'a'); p.baton(s.x - cos(s.a) * 1.6, s.y - sin(s.a) * 1.6, 2.3, s.a - 1.57);
    for (const q of s.g) { const c = cos(q.a) * 9, d = sin(q.a) * 9; p.line(q.x - c, q.y - d - 2, q.x + c, q.y + d - 2, 8.6, 'b70'); p.line(q.x - c, q.y - d, q.x + c, q.y + d, 8, 'a60+dark50'); p.line(q.x - c * 0.8, q.y - d * 0.8 + 1.6, q.x + c * 0.5, q.y + d * 0.5 + 1.6, 1.2, 'a50+dark20'); p.dot(q.x + c, q.y + d, 3.4, 'a40'); p.ring(q.x + c, q.y + d, 2, 0.7, 'a60+dark30'); }
    for (let i = 0; i < 3; i++) p.dot(71 + i * 6.6, 168, 2.6, i < 3 - s.miss ? 'a' : 'b60');
  },
});
