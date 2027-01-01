// Нитка: держи — нитка тянется вверх, отпусти — опускается. Проведи её через ушки иголок.
const hard = (s) => Math.min(1, s.score / 55), HX = 32, pace = (s) => mix(0.52, 0.86, hard(s));
game({
  id: 'nitka', lvl: 2, tag: 'hold', hold: true, fam: 'thread',
  name: { ru: 'Нитка', en: 'Thread It' }, how: { ru: 'Держи вверх, отпусти вниз, попади в ушко', en: 'Hold up, let go down, aim for the eye' },
  ink: ['#fdf5ee', '#e8456b', '#5aa6a8', '#3a2f42'], sky: ['b20', 'b20'], music: 'walk', goals: [5, 12, 21, 32, 45, 61, 80, 102],
  text: { ru: 'Нитка ползёт вперёд. Держи палец, и она поднимается, отпусти, и опускается. Проведи её через ушки всех иголок. Прошёл точно посередине, два очка, просто сквозь ушко, одно. Задел иголку, на нитке узелок. После третьего узелка нитка рвётся.', en: 'The thread creeps forward. Hold your finger and it rises, let go and it sinks. Lead it through the eye of every needle. Right through the middle gives two points, anywhere inside gives one. Touch the needle and the thread gets a knot. The third knot breaks it.' },
  start(s) { s.miss = 0; s.n = 0; s.y = 90.5; s.v = 0.001; s.d = 0; s.q = []; s.tr = []; s.kn = []; for (let i = 0; i < 20; i++) s.tr.push({ n: ++s.n, x: HX - 60 + i * 3, y: 90.5 + sin(i * 0.5) * 3 }); s.nx = 118; s.ey = 92; this.add(s); this.add(s); s.say = 0; },
  add(s) { const h = hard(s), far = mix(20, 34, h); let y = s.ey + rand(-far, far); if (y < 66 || y > 124) y = s.ey + (s.ey > 94 ? -1 : 1) * rand(6, far); s.ey = clamp(y, 64, 126); s.q.push({ n: ++s.n, x: s.nx, y: s.ey, g: mix(19, 9.4, h), k: 0 }); s.nx += mix(66, 50, h) * rand(0.94, 1.1); },
  step(s, hand) {
    s.v = clamp(s.v + (hand.down ? 0.05 : -0.045), -0.95, 0.95); s.y += s.v; if (s.y < 42) { s.y = 42; s.v = Math.max(0, s.v) + 0.001; } if (s.y > 148) { s.y = 148; s.v = Math.min(0, s.v) - 0.001; } const was = s.d; s.d += pace(s); if (s.tr.length < 2 || s.d + HX - s.tr[s.tr.length - 1].x > 2.6) s.tr.push({ n: ++s.n, x: s.d + HX, y: s.y }); while (s.tr[0].x < s.d - 12) s.tr.shift();
    for (const q of s.q) if (!q.k && q.x - s.d <= HX) { const d = Math.abs(s.y - q.y), clean = d < q.g * 0.4; if (d < q.g) { q.k = clean ? 2 : 1; s.score += q.k; fx(clean ? 'coin' : 'eat', HX, s.y, q.k); if (!clean && q.g - d < 2) fx('near', HX, s.y); } else { q.k = 3; if (s.score || ++s.say > 2) s.miss++; s.kn.push({ n: ++s.n, x: q.x, y: s.y }); fx('hit', HX, s.y); if (s.miss > 2) s.dead = true; } }
    while (s.q[0].x - s.d < -14) { s.q.shift(); } while (s.nx - s.d < 150) this.add(s); s.kn = s.kn.filter((q) => q.x > s.d - 10);
  },
  bot(s) { const q = s.q.find((o) => !o.k); return s.y + s.v * Math.abs(s.v) * 10 + s.v * 3 < (q ? q.y : 92); },
  draw(s, p) {
    p.box(50, 92, 130, 150, 'b20'); const o = s.d * 0.3; for (let i = 0; i < 4; i++) { const x = ((((i * 46 - o) % 184) + 184) % 184) - 30, c = ['a30', 'b50', 'a50+b20', 'paper'][i]; p.box(x, 154, 15, 13, c, 2); for (let j = 0; j < 2; j++) p.box(x, 151.6 + j * 4, 15, 0.8, 'b30'); p.box(x, 161, 19, 3, 'a30+b40', 1.2); p.box(x, 147.4, 19, 3.4, 'a30+b40', 1.2); } p.box(50, 143.8, 130, 4, 'a30+b40', 1); p.box(50, 141.4, 130, 1.2, 'b40');
    p.box(50, 8, 130, 60, 'a30'); p.box(50, 37, 130, 2.4, 'a50'); for (let i = 0; i < 9; i++) { const x = ((((i * 15 - s.d) % 135) + 135) % 135) - 16; p.box(x, 32, 7.6, 1.5, 'paper', 0.7); } for (const [i, c] of ['b60', 'a80', 'b60'].entries()) { const x = ((((i * 52 + 20 - s.d) % 156) + 156) % 156) - 26; p.dot(x, 17.4, 7.4, 'a40'); p.dot(x, 18.4, 7.4, c); p.ring(x, 18.4, 6, 0.9, 'paper'); for (const [a, b] of [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]]) p.dot(x + a, 18.4 + b, 0.9, 'dark60'); }
    const hole = (q, x) => { const c = q.k === 3 ? 'dark60' : q.k ? 'b+dark20' : 'dark60'; p.shape([x - 3.4, q.y - q.g, x + 3.4, q.y - q.g, x + 1.3, 30, x + 0.2, 26, x - 1.3, 30], c); p.box(x, q.y, 11.6, q.g * 2 + 10, c, 5.8); p.box(x, q.y, 6, q.g * 2 + 2, 'b20', 3); p.box(x - 4.4, q.y, 1, q.g * 2, 'b30', 0.5); if (!q.k) p.box(x, q.y, 2, q.g * 0.8, 'a50', 1); };
    for (const q of s.q) hole(q, q.x - s.d); let px = s.tr[0].x - s.d, py = s.tr[0].y; for (const t of s.tr) { p.line(px, py, t.x - s.d, t.y, 2.3, 'a'); px = t.x - s.d; py = t.y; } p.line(px, py, HX, s.y, 2.3, 'a'); for (const q of s.kn) { const x = q.x - s.d; p.dot(x - 1.6, q.y + 1, 2.6, 'a'); p.dot(x + 1.8, q.y - 0.6, 2.8, 'a'); p.ring(x, q.y + 2.4, 3.6, 1.2, 'a+dark20'); }
    for (const q of s.q) { const x = q.x - s.d; if (x < HX + 3 && q.k && q.k < 3) p.box(x + 4.3, q.y, 2.8, q.g * 2 - 4, 'b+dark20', 1.2); }
    if (!s.dead) { p.line(HX, s.y, HX + 6, s.y + s.v * 4, 1.9, 'a'); p.dot(HX + 6, s.y + s.v * 4, 1.2, 'a+dark20'); p.dot(HX, s.y, 2.6, 'a'); p.dot(HX - 0.6, s.y + 0.7, 0.8, 'a30'); }
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
