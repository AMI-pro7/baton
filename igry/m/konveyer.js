// Конвейер: коробки едут по ленте, тапни, и батон упадёт в коробку. В закрытую бросать нельзя.
const hard = (s) => Math.min(1, s.score / 54), BELT = 52, TOP = 122;
game({
  id: 'konveyer', lvl: 1, tag: 'tap', fam: 'drop',
  name: { ru: 'Конвейер', en: 'Conveyor' }, how: { ru: 'Тапни, чтобы батон упал в коробку', en: 'Tap to drop the loaf into the box' },
  ink: ['#fdf3df', '#f2784b', '#6c8f5e', '#36302a'], sky: ['b10', 'a10'], music: 'kitchen', goals: [4, 9, 15, 22, 31, 42, 55, 70],
  text: { ru: 'По ленте едут пустые коробки, над лентой ждёт батон. Тапни чуть раньше, чем коробка окажется под ним: батон долетит как раз вовремя. Ровно в середину: два очка. Закрытые коробки пропускай. Промах или пустая коробка уносят жизнь.', en: 'Empty boxes ride along the belt and a loaf waits above it. Tap a moment before the box is underneath and the loaf lands just in time. Right in the middle gives two points. Let closed boxes pass. A miss or an unfilled box costs a life.' },
  start(s) { s.n = 0; s.miss = 0; s.q = []; s.b = []; s.gap = 0; s.belt = 0; s.load = 1; s.last = 0; },
  step(s, hand) {
    const h = hard(s), v = mix(0.46, 1.3, h); s.v = v; s.belt += v; s.load = Math.min(1, s.load + 0.07); s.gap -= v;
    if (s.gap <= 0) { s.n++; const shut = s.n > 4 && !s.last && rand() < mix(0.15, 0.4, h) ? 1 : 0; s.last = shut; const w = shut ? 24 : mix(31, 21, h) * rand(0.94, 1.1); s.q.push({ n: s.n, x: s.n === 1 ? 104 : 122, w, shut, got: 0, dx: 0, hop: 0 }); s.gap = mix(66, 46, h) * rand(0.9, 1.25); }
    const lose = () => { if (++s.miss > 2) s.dead = true; };
    for (const q of s.q) { q.x -= v; q.hop *= 0.86; if (!q.shut && !q.got && q.x < 50 - q.w / 2 - 4) { q.got = 3; fx('hit', q.x, BELT + 12); lose(); } }
    if (hand.tap && s.load >= 1) { s.load = 0; s.b.push({ n: 1000 + s.n * 7 + s.b.length, x: 50, y: TOP, v: 2.2, lost: 0 }); fx('jump', 50, TOP); }
    for (const b of s.b) { if (b.lost) { b.x -= v; b.lost++; continue; } b.v += 0.2; b.y -= b.v; if (b.y < BELT + 13) { const q = s.q.find((z) => Math.abs(z.x - b.x) < z.w / 2 + 1), d = q ? Math.abs(q.x - b.x) : 99; if (q && !q.shut && !q.got && d < q.w / 2 - 2.5) { const k = d < q.w * 0.15 ? 2 : 1; q.got = k; q.dx = b.x - q.x; q.hop = 1; s.score += k; fx(k > 1 ? 'coin' : 'land', b.x, BELT + 16, k); b.lost = 999; } else { b.y = q ? BELT + 24 : BELT + 4; b.lost = 1; if (q) q.hop = -0.6; fx(q && !q.shut ? 'near' : 'hit', b.x, b.y); lose(); } } }
    s.b = s.b.filter((b) => b.lost < 900 && b.x > -12); s.q = s.q.filter((q) => q.x > -24);
  },
  bot(s) { if (s.load < 1) return false; const t = 16; return s.q.some((q) => !q.shut && !q.got && q.x - s.v * t <= 50 && q.x - s.v * t > 54 - q.w / 2); },
  draw(s, p) {
    // цех: окно, труба с батонами
    for (const x of [14, 86]) { p.box(x, 112, 22, 40, 'b30', 11); p.box(x, 112, 17.6, 35.6, 'paper', 8.8); p.box(x, 112, 1.6, 36, 'b30'); p.box(x, 108, 18, 1.6, 'b30'); } p.box(50, 82, 130, 2, 'b20'); p.box(50, 8, 130, 60, 'b40'); p.box(50, 37, 130, 2, 'b50');
    p.box(50, 176, 24, 60, 'b60', 2); p.box(46, 176, 3, 60, 'b40'); p.box(50, 143, 30, 8, 'b+dark20', 3); p.shape([37, 139, 63, 139, 58.5, 128, 41.5, 128], 'b'); p.box(50, 127.6, 20, 3, 'b+dark30', 1.5); const o = s.load; if (o > 0.2) p.baton(50, 127 - 6 * o, 5.4, 1.57); p.box(50, 131, 17, 5.6, 'b');
    if (s.score < 12) for (let i = 0; i < 4; i++) p.box(50, 112 - i * 9, 1.2, 4.6, 'dark20', 0.6);
    // лента
    p.box(50, 44, 130, 13, 'dark', 6.5); p.box(50, 51, 130, 2.6, 'dark60', 1.3); for (let i = 0; i < 7; i++) { const x = i * 18 - 4, a = s.belt * 0.17; p.dot(x, 43.6, 4.4, 'dark40'); p.line(x - sin(a) * 3, 43.6 - sin(a + 1.57) * 3, x + sin(a) * 3, 43.6 + sin(a + 1.57) * 3, 1.2, 'dark'); } for (const x of [16, 84]) p.box(x, 27, 7, 22, 'dark60', 2);
    for (const b of s.b) if (!b.lost) p.baton(b.x, b.y, 5.4, 1.57 + (TOP - b.y) * 0.004); else { p.box(b.x, b.y + 1, 15.6, 8.6, 'dark', 4.3, 0.2); p.box(b.x, b.y + 1, 13, 6, 'dark20', 3, 0.2); }
    for (const q of s.q) { const x = q.x, y = BELT + 1 - q.hop * 1.6, w = q.w, H = 18, c = q.shut ? 'b60' : q.got === 3 ? 'dark40' : 'a';
      if (q.shut) { p.box(x, y + H / 2, w, H, 'b70', 2); p.box(x, y + H + 1, w + 3, 4, 'b+dark10', 2); p.box(x, y + H / 2, 4, H, 'paper'); p.dot(x - 3, y + H + 4.6, 2.8, 'paper'); p.dot(x + 3, y + H + 4.6, 2.8, 'paper'); continue; }
      p.box(x, y + H - 1, w - 2, 5, 'a+dark50', 1); if (q.got === 1 || q.got === 2) { const bx = x + clamp(q.dx, -w / 2 + 9, w / 2 - 9); p.box(bx, y + H, 15, 8.8, 'dark', 4.4); p.box(bx, y + H, 12.6, 6.4, 'paper', 3.2); for (const e of [-3.4, 0, 3.4]) p.box(bx + e, y + H + 0.6, 1.5, 5, 'dark', 0.7, -0.5); }
      p.box(x, y + H / 2 - 1, w, H - 2, c, 2); p.box(x, y + 4, w, 2, c === 'a' ? 'a+dark20' : 'dark60'); for (const k of [-1, 1]) p.shape([x + k * w / 2, y + H - 1, x + k * (w / 2 + 5), y + H + 3, x + k * (w / 2 + 4), y + H + 5, x + k * (w / 2 - 1), y + H + 1], c === 'a' ? 'a60' : 'dark30'); p.box(x, y + 11, 7, 5, 'paper', 1); if (q.got === 2) p.star(x, y + 11, 2.4, 5, 'a', 1.57); }
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
