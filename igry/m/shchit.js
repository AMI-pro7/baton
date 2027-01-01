// Щит: поворачивай щит вокруг планеты и отбивай метеоры.
const hard = (s) => Math.min(1, s.score / 65), CX = 50, CY = 66, R = 16, S = 28, half = (s) => mix(0.64, 0.35, hard(s)), TURN = 0.05;
game({
  id: 'shchit', lvl: 2, drag: true, fam: 'guard',
  name: { ru: 'Щит', en: 'Shield' }, how: { ru: 'Веди щит навстречу метеорам', en: 'Slide the shield to meet the meteors' },
  ink: ['#f3efff', '#ffb02e', '#5661c9', '#1b1a3a'], sky: ['b70+dark50', 'b30+dark80'], music: 'space', goals: [6, 13, 21, 31, 43, 57, 74, 95],
  text: { ru: 'На маленькую планету летят метеоры. Веди пальцем вправо или влево, и щит поедет по дуге над планетой. Хвост показывает, откуда летит камень. Принял его серединой щита: два очка. Со временем камней больше, а щит короче. Планета выдержит три удара.', en: 'Meteors are heading for a tiny planet. Slide your finger left or right and the shield travels along its arc above the planet. The tail shows where each rock comes from. Catch it with the middle of the shield for two points. Later there are more rocks and a shorter shield. The planet can take three hits.' },
  start(s) { s.a = 1.5708; s.n = 0; s.miss = 0; s.m = []; s.t = 30; s.hit = 0.01; s.sh = 0.01; s.last = 1.9; s.hole = []; },
  step(s, hand) {
    const h = hard(s); s.a = clamp(s.a - hand.dx * TURN, -0.3, 3.44); s.hit *= 0.86; s.sh *= 0.9;
    if (--s.t <= 0) { const far = mix(0.9, 2.7, h); const e = mix(0.95, 0.3, h); s.last = clamp(s.last + rand(-far, far), e, 3.1416 - e); s.m.push({ n: ++s.n, g: s.last, d: 118, v: mix(0.56, 1.3, h) * rand(0.92, 1.1), r: rand(4, 5.6), off: 0, x: 0, y: 0, u: 0, w: 0 }); s.t = Math.round(mix(112, 40, h) * rand(0.85, 1.15)); }
    for (const q of s.m) {
      if (q.off) { q.off++; q.x += q.u; q.y += q.w; continue; } q.d -= q.v; const a = Math.abs(q.g - s.a);
      if (q.d < S + q.r && q.d > S - 5 && a < half(s) + 0.1) { q.off = 1; const c = a < half(s) * 0.34; s.score += c ? 2 : 1; s.hit = 1; q.x = CX + cos(q.g) * q.d; q.y = CY + sin(q.g) * q.d; const b = q.g + (q.g - s.a) * 1.6; q.u = cos(b) * 2; q.w = sin(b) * 2; fx(c ? 'coin' : 'land', q.x, q.y, c ? 2 : 1); if (a > half(s)) fx('near', q.x, q.y); }
      else if (q.d < R + q.r * 0.6) { q.off = 99; s.miss++; s.sh = 1; s.hole.push(q.g); fx('boom', CX + cos(q.g) * R, CY + sin(q.g) * R); if (s.miss > 2) s.dead = true; }
    }
    s.m = s.m.filter((q) => q.off < 40);
  },
  bot(s) { let w = null; for (const q of s.m) if (!q.off && (!w || (q.d - S) / q.v < (w.d - S) / w.v)) w = q; return w ? clamp((s.a - w.g) / TURN, -2, 2) : 0; },
  draw(s, p) {
    for (const [x, y, r] of [[8, 150, 0.9], [20, 118, 0.7], [30, 176, 1], [14, 86, 0.8], [88, 130, 0.9], [76, 152, 0.7], [94, 92, 0.8], [62, 186, 0.9], [90, 188, 0.7], [6, 40, 0.8], [93, 36, 0.9], [22, 20, 0.7], [72, 8, 0.8], [44, 142, 0.7]]) p.dot(x, y, r, 'b20'); p.dot(18, 138, 8, 'b40'); p.dot(21.4, 140, 7.4, 'b50+dark50');
    const x = CX + sin(p.time * 50) * s.sh * 0.8, y = CY; p.dot(x, y, R + 7, 'b60+dark30'); p.dot(x, y, R + 3, 'b50+dark10'); p.dot(x, y, R, 'b50'); p.dot(x - 6, y + 5, 6.6, 'b20'); p.dot(x - 1, y + 8, 4.4, 'b20'); p.dot(x + 7, y - 5, 5.6, 'b20'); p.dot(x + 3, y - 8.6, 3.6, 'b20'); p.dot(x - 9, y - 7, 2.8, 'b20'); for (const g of s.hole) { p.dot(x + cos(g) * 12.6, y + sin(g) * 12.6, 3.8, 'dark70'); p.dot(x + cos(g) * 12, y + sin(g) * 12, 2.4, 'dark'); }
    p.baton(x, y + R + 4, 2.9, 0);
    for (const q of s.m) { const X = q.off ? q.x : CX + cos(q.g) * q.d, Y = q.off ? q.y : CY + sin(q.g) * q.d, r = q.r * (q.off ? Math.max(0, 1 - q.off / 40) : 1), c = cos(q.g), z = sin(q.g); if (!q.off) { p.shape([X - z * r, Y + c * r, X + z * r, Y - c * r, X + c * r * 5.4, Y + z * r * 5.4], 'a40+dark30'); p.shape([X - z * r * 0.6, Y + c * r * 0.6, X + z * r * 0.6, Y - c * r * 0.6, X + c * r * 3.4, Y + z * r * 3.4], 'a70'); } p.dot(X, Y, r, 'paper'); p.dot(X - r * 0.3, Y + r * 0.25, r * 0.28, 'dark30'); p.dot(X + r * 0.35, Y - r * 0.3, r * 0.2, 'dark30'); }
    for (const q of s.m) { const X = CX + cos(q.g) * q.d, Y = CY + sin(q.g) * q.d; if (!q.off && (X < -4 || X > 104)) { const d = X < 0 ? 1 : -1, u = X < 0 ? 3 : 97, v = CY + (sin(q.g) / cos(q.g)) * (u - CX); const c = -cos(q.g), z = -sin(q.g); p.shape([u + d + c * 9, v + z * 9, u + d - z * 2.8, v + c * 2.8, u + d + z * 2.8, v - c * 2.8], 'a'); } }
    const w = half(s), k = S + 2 - s.hit * 1.6, part = w / 3.14159, at = s.a + w - 1.5708; p.ring(CX, CY, S, 0.8, 'b40+dark20', 0.62, 2.0 - 0.06); p.ring(CX, CY, k, 4.4, 'a', part, at); p.ring(CX, CY, k - 0.9, 1.6, 'paper', part * 0.34, s.a + w * 0.34 - 1.5708); for (const e of [-1, 1]) p.dot(CX + cos(s.a + e * w) * (k - 2.2), CY + sin(s.a + e * w) * (k - 2.2), 2.2, 'a');
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'b60');
  },
});
