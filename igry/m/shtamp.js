// Штамп: листы едут по столу. Чистые проштампуй, перечёркнутые пропусти.
const hard = (s) => Math.min(1, s.score / 62), Y = 78;
game({
  id: 'shtamp', lvl: 1, tag: 'tap', fam: 'sort',
  name: { ru: 'Штамп', en: 'Stamp' }, how: { ru: 'Штампуй листы, зачёркнутые пропускай', en: 'Stamp the sheets, skip crossed ones' },
  ink: ['#fbf6ea', '#e2513f', '#5f7fb0', '#2a2d3c'], sky: ['b20', 'b10'], music: 'march', goals: [6, 11, 17, 25, 34, 46, 60, 76],
  text: { ru: 'Листы один за другим проезжают под штампом. Тапни, когда лист с кружком под ним, и поставь печать. Попал ровно в кружок: два очка. Лист с большим крестом не трогай. Испорченный или забытый лист стоит одной жизни из трёх.', en: 'Sheets slide under the stamp one after another. Tap when a sheet with a circle is below and leave your mark. Right inside the circle gives two points. Do not touch sheets with a big cross. A spoiled or forgotten sheet costs one of three lives.' },
  start(s) { s.n = 0; s.miss = 0; s.q = []; s.gap = 0; s.down = 0; s.go = 0; s.bad = 0; s.run = 0; },
  step(s, hand) {
    const h = hard(s), v = mix(0.5, 1.5, h); s.v = v; s.gap -= v; s.bad *= 0.93; const lose = () => { s.bad = 1; if (++s.miss > 2) s.dead = true; };
    if (s.gap <= 0) { s.n++; const no = s.n > 3 && s.run < 2 && rand() < mix(0.3, 0.48, h) ? 1 : 0; s.run = no ? s.run + 1 : 0; s.q.push({ n: s.n, x: s.n === 1 ? 104 : 126, no, got: 0, dx: 0, look: Math.floor(rand(3)) }); s.gap = mix(62, 47, h) * rand(0.95, 1.2); }
    for (const q of s.q) { q.x -= v; if (!q.no && !q.got && q.x < 50 - 21) { q.got = 3; fx('hit', q.x, Y); lose(); } }
    if (s.go) { s.go++; s.down = s.go < 6 ? Math.min(1, s.down + 0.25) : Math.max(0, s.down - 0.12); if (s.go === 5) { const q = s.q.find((z) => Math.abs(z.x - 50) < 19); if (!q) fx('land', 50, Y); else if (q.no) { if (!q.got) { q.got = 4; q.dx = 50 - q.x; fx('hit', 50, Y); lose(); } } else if (!q.got) { const d = Math.abs(q.x - 50), k = d < 5 ? 2 : 1; q.got = k; q.dx = 50 - q.x; s.score += k; fx(k > 1 ? 'coin' : 'land', 50, Y + 6, k); } } if (s.go > 8 && s.down === 0) s.go = 0; }
    else if (hand.tap) s.go = 1;
    s.q = s.q.filter((q) => q.x > -24);
  },
  bot: (s) => !s.go && s.q.some((q) => !q.no && !q.got && q.x - s.v * 4 <= 50 + s.v * 0.5 && q.x > 40),
  draw(s, p) {
    // кабинет: полка с папками, стол
    p.box(50, 136, 130, 2.6, 'b40'); for (const [x, w, h, c] of [[6, 8, 22, 'b50'], [15, 7, 18, 'a30'], [23, 7, 24, 'b60'], [80, 8, 20, 'a40'], [89, 7, 25, 'b50'], [97, 7, 18, 'b70']]) { p.box(x, 137 + h / 2, w, h, c, 1); p.box(x, 137 + h * 0.7, w - 3, 3, 'paper', 0.6); }
    p.box(50, 22, 130, 156, 'b+dark20'); p.box(50, 100, 130, 2.4, 'b70'); p.box(50, Y, 130, 52, 'b70'); p.box(50, Y + 26, 130, 1.4, 'b50'); p.box(50, Y - 26, 130, 1.4, 'b50'); p.box(50, Y, 41, 52, s.bad > 0.3 ? 'dark40' : 'b50', 3);
    for (const q of s.q) { const x = q.x, no = q.no; p.box(x + 1.2, Y - 1.6, 34, 43, 'b+dark40', 2); p.box(x, Y, 34, 43, no ? 'dark20' : 'paper', 2); p.box(x - 4, Y + 16, 18, 2.4, no ? 'dark30' : 'b60', 1.2); for (let i = 0; i < 2; i++) p.box(x - (i + q.look) % 2 * 2, Y - 13 - i * 4, 24 - ((i + q.look) % 2) * 4, 1.6, no ? 'dark30' : 'dark20', 0.8);
      if (no) { for (const a of [0.785, -0.785]) p.box(x, Y + 1, 31, 4.4, 'dark', 2.2, a); } else if (!q.got || q.got === 3) { p.ring(x, Y + 2, 9.4, 1.3, q.got ? 'dark30' : 'a50'); p.dot(x, Y + 2, 7.4, q.got ? 'dark10' : 'a10'); }
      if (q.got && q.got !== 3) { const u = x + q.dx; p.ring(u, Y + 2, 9.4, 2, 'a'); p.star(u, Y + 2, 6, 5, 'a', 1.57); } }
    // штамп
    const d = s.down, y = mix(112, Y + 2, d * d * (3 - 2 * d)); if (!s.go) p.shape([45.6, 108, 54.4, 108, 50, 102.4], 'a'); p.box(50, y + 2, 23, 5, 'a', 2); p.box(50, y + 6.4, 20, 5, 'dark', 2); p.shape([44, y + 8, 56, y + 8, 53, y + 18, 47, y + 18], 'a40+dark50'); p.dot(50, y + 23, 7.4, 'a40+dark50'); p.dot(47.6, y + 25, 2.2, 'a40+dark20');
    p.baton(14, 38, 5, 1.57 + sin(p.time * 2) * 0.06); p.box(84, 36, 20, 10, 'dark', 3); p.box(84, 38, 16, 7, 'a', 2);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
