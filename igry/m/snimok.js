// Снимок: птица летит мимо, в видоискателе её видно секунду. Тапни, когда она в рамке.
const hard = (s) => Math.min(1, s.score / 46), X = 50, Y = 98;
const bird = (s) => { const h = hard(s); s.n++; const d = rand() < 0.5 ? 1 : -1; s.b = { n: s.n, x: X - d * 76, y: Y, d, v: mix(0.58, 1.55, h) * rand(0.9, 1.12), up: rand(-1, 1) * mix(6, 30, h), wave: s.score > 14 ? rand(0, 9) : 0, got: 0 }; s.fw = mix(25, 15, h); s.wait = 0; s.late = 0; };
game({
  id: 'snimok', lvl: 1, tag: 'tap', fam: 'frame',
  name: { ru: 'Снимок', en: 'Snapshot' }, how: { ru: 'Тапни, когда птица в рамке', en: 'Tap when the bird is in the frame' },
  ink: ['#f6f4ea', '#f0603c', '#4a8fb0', '#22323c'], sky: ['b20', 'b10'], music: 'calm', goals: [4, 8, 13, 19, 27, 37, 49, 63],
  text: { ru: 'Над озером пролетают птицы, рамка видоискателя стоит на месте. Тапни, пока птица внутри рамки, и карточка ляжет в альбом. Птица ровно посередине: два очка. Пустой кадр или упущенная птица тратят плёнку, а её три кадра.', en: 'Birds fly over the lake while the viewfinder stays still. Tap while a bird is inside the frame and the photo drops into the album. A bird right in the middle gives two points. An empty shot or a missed bird wastes film, and you have three.' },
  start(s) { s.n = 0; s.miss = 0; s.shot = 0; s.px = 0; s.py = 0; s.pd = 1; s.ok = 0; s.card = 0; bird(s); },
  where(b) { const t = (b.x - X) / 50; return Y + t * b.up + sin(b.x * 0.11) * b.wave * Math.min(1, Math.abs(t) * 2); },
  step(s, hand) {
    if (s.shot > 0) s.shot = Math.max(0, s.shot - 0.022); const b = s.b; b.x += b.v * b.d; b.y = this.where(b);
    if (s.wait) { if (--s.wait === 0) bird(s); return; }
    const dx = b.x - X, dy = b.y - Y, lose = () => { if (++s.miss > 2) s.dead = true; };
    if (hand.tap && !b.got) { s.shot = 1; s.card = 1; s.px = clamp(dx, -40, 40); s.py = clamp(dy, -40, 40); s.pd = b.d; if (Math.abs(dx) < s.fw - 5 && Math.abs(dy) < s.fw) { const k = Math.abs(dx) < s.fw * 0.24 ? 2 : 1; s.score += k; s.ok = k; b.got = 1; fx(k > 1 ? 'coin' : 'land', X, Y, k); s.wait = Math.round(mix(64, 34, hard(s))); } else { s.ok = 0; fx(Math.abs(dx) < s.fw + 7 ? 'near' : 'hit', X, Y); lose(); s.wait = 74; b.got = 2; } }
    else if (dx * b.d > s.fw + 8 && !b.got) { b.got = 2; s.late = 1; fx('hit', b.x, b.y); lose(); s.wait = 40; }
  },
  bot: (s) => !s.wait && !s.b.got && (s.b.x + s.b.v * s.b.d - X) * s.b.d >= 0,
  fly(p, x, y, d, k, t, c) { const f = sin(t * 9) * 5 * k, q = (u) => x + u * d * k; p.shape([q(-6), y + 0.6 * k, q(-14), y + 4 * k, q(-13), y - 2.6 * k], 'b+dark30'); p.shape([q(1), y + 1.5 * k, q(-7), y + 1.5 * k, q(-7), y + 5 * k + f * 1.3], 'b+dark30'); p.box(x, y, 16 * k, 8.4 * k, c, 4.2 * k, 0.12 * d); p.dot(q(7), y + 2.4 * k, 4.2 * k, c); p.shape([q(10), y + 3.8 * k, q(10), y + 0.8 * k, q(15), y + 1.8 * k], 'a'); p.dot(q(8), y + 3.4 * k, 0.9 * k, 'dark'); p.shape([q(3.4), y + 1.4 * k, q(-5), y + 1.4 * k, q(-6), y + 6 * k + f * 1.5], 'b'); p.box(q(-0.6), y - 2.4 * k, 9 * k, 2.6 * k, 'a40', 1.3 * k, 0.12 * d); },
  view(p, x, y, k) { p.dot(x - 30 * k, y - 40 * k, 34 * k, 'b30'); p.dot(x + 34 * k, y - 46 * k, 46 * k, 'b40'); },
  draw(s, p) {
    p.dot(76, 142, 11, 'a30'); for (const [x, y, w] of [[18, 150, 26], [26, 154, 16], [86, 120, 22], [10, 116, 18]]) p.box(x, y, w, 6, 'paper', 3); this.view(p, X, Y, 1); p.box(50, 20, 130, 76, 'b50'); p.box(50, 57, 130, 1.6, 'b30'); for (const [x, y, w] of [[20, 50, 24], [70, 46, 30], [40, 38, 20], [88, 34, 18]]) p.box(x, y, w, 1.4, 'b40', 0.7);
    for (const [x, h] of [[3, 30], [8, 40], [13, 26], [90, 34], [95, 44], [99, 28]]) { p.line(x, 20, x + 1.4, 20 + h, 1.4, 'b+dark50'); p.box(x + 1.5, 20 + h, 3, 8, 'a40+dark50', 1.5); }
    const b = s.b, w = s.fw; this.fly(p, b.x, b.y, b.d, 1, p.time, 'paper'); const c = s.wait ? (s.ok && !s.late ? 'b+dark30' : 'dark60') : 'a'; for (const i of [-1, 1]) for (const j of [-1, 1]) { p.box(X + i * (w - 4), Y + j * w, 10.4, 2.4, c, 1.2); p.box(X + i * w, Y + j * (w - 4), 2.4, 10.4, c, 1.2); } p.box(X, Y, 5, 1, c, 0.5); p.box(X, Y, 1, 5, c, 0.5);
    // карточка: падает из рамки в альбом
    p.box(50, 4, 130, 50, 'b+dark60'); p.box(50, 29, 130, 2, 'dark60'); const k = 0.44; if (s.card) { const g = Math.min(1, (1 - s.shot) * 2.6), e = g * g * (3 - 2 * g), y = mix(70, 30, e), a = mix(0, -0.09, e); p.box(51.4, y - 1.6, 32, 36, 'dark60', 2, a); p.box(50, y, 32, 36, 'paper', 2, a); p.box(50, y + 2.6, 26, 26, 'b30', 1, a); p.box(50, y - 6, 26, 8, 'b50', 1, a); if (s.ok) this.fly(p, 50 + s.px * k * 0.8, y + 4 + s.py * k * 0.6, s.pd, k, 0.1, 'paper'); else p.num(50, y + 3, 9, '?', 'dark40'); if (s.ok > 1) p.star(61, y + 14, 4.4, 5, 'a', 0.3); }
    for (let i = 0; i < 3; i++) p.box(81 + i * 7, 168, 5, 6, i < 3 - s.miss ? 'a' : 'dark20', 1.4);
  },
});
