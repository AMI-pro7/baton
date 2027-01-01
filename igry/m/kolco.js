// Кольцо: держи, чтобы бросок стал сильнее, отпусти, когда дуга ляжет в корзину.
const hard = (s) => Math.min(1, s.score / 40), T = 54, GR = 0.14, X0 = 21, Y0 = 62, vy = (s) => (s.hy - Y0) / T + (GR * T) / 2, at = (s, L, t) => [X0 + (L * t) / T, Y0 + vy(s) * t - (GR * t * t) / 2];
game({
  id: 'kolco', lvl: 2, tag: 'hold', hold: true, fam: 'power',
  name: { ru: 'Кольцо', en: 'Hoop Shot' }, how: { ru: 'Держи и отпусти: мяч летит по дуге', en: 'Hold and let go: the ball flies the arc' },
  ink: ['#fff0dc', '#ff7433', '#6b62c9', '#2b2347'], sky: ['a30', 'b20'], music: 'bright', goals: [5, 9, 14, 20, 27, 35, 44, 55],
  text: { ru: 'Держи палец, и дуга броска потянется дальше. Отпусти, когда её конец ляжет в кольцо. Чистый бросок без касания обода даёт два очка. После каждого мяча щит переезжает, а подсказка становится короче. Три промаха, и игра окончена.', en: 'Hold your finger and the arc of the throw stretches further. Let go when its end drops into the hoop. A clean shot that misses the rim gives two points. After each basket the hoop moves and the hint gets shorter. Three misses end the game.' },
  start(s) { s.hx = 66; s.hy = 104; s.gx = 66; s.gy = 104; s.miss = 0; s.n = 0; this.next(s); },
  next(s) { s.n++; s.L = 14; s.up = 1; s.on = 0; s.fly = 0; s.wait = 0; s.x = X0; s.y = Y0; s.u = 0; s.v = 0; s.in = 0; s.left = 480; s.net = 0.01; },
  miss(s) { s.miss++; fx('boom', s.x, s.y); if (s.miss > 2) s.dead = true; },
  step(s, hand) {
    s.hx += (s.gx - s.hx) * 0.1; s.hy += (s.gy - s.hy) * 0.1; s.net *= 0.93;
    if (s.fly) {
      s.fly++; if (s.fly <= T) { const q = at(s, s.L, s.fly); s.x = q[0]; s.y = q[1]; if (s.fly < T) return; const off = X0 + s.L - s.hx, room = mix(7, 5.4, hard(s)); s.u = s.L / T; s.v = vy(s) - GR * T;
        if (Math.abs(off) < room) { const clean = Math.abs(off) < 2.4; s.in = 1; s.net = 1; s.score += clean ? 2 : 1; fx(clean ? 'coin' : 'land', s.hx, s.hy, clean ? 2 : 1); if (!clean) fx('near', s.hx, s.hy); } else { if (Math.abs(off) < 12) fx('hit', s.x, s.y); this.miss(s); s.u *= off < 0 ? -0.5 : -0.7; s.v = off < 0 ? 0.9 : 0.4; } return; }
      if (s.in) { s.x += (s.hx - s.x) * 0.3; s.y += s.v * 0.5; } else { s.v -= GR; s.x += s.u; s.y += s.v; if (s.y < 46) { s.y = 46; s.v = Math.abs(s.v) * 0.5; } }
      if (s.fly === T + 24 && s.in) { const h = hard(s); s.gx = clamp(s.gx + rand(-1, 1) * mix(12, 34, h), mix(58, 48, h), mix(74, 82, h)); s.gy = rand(mix(102, 92, h), mix(108, 116, h)); } if (s.fly > T + 44) this.next(s); return;
    }
    if (hand.down) { s.on = 1; s.L += s.up * mix(0.52, 0.92, hard(s)); if (s.L > 72) s.up = -1; if (s.L < 14) s.up = 1; } else if (s.on) { s.fly = 1; fx('jump', s.x, s.y); } else if (--s.left <= 0) { this.miss(s); s.left = 480; }
  },
  bot(s) { return !s.fly && Math.abs(s.gx - s.hx) < 0.5 && (s.up < 0 ? X0 + s.L > s.hx : X0 + s.L < s.hx); },
  draw(s, p) {
    p.dot(24, 128, 15, 'a30'); for (const [x, w, h] of [[2, 22, 34], [24, 16, 22], [42, 20, 40], [64, 18, 26], [86, 30, 36]]) p.box(x, 56 + h / 2, w, h, 'b40', 1); p.box(50, 66, 130, 20, 'b50'); for (let i = 0; i < 8; i++) p.box(i * 15 - 2, 66, 1, 20, 'b30'); p.box(50, 75.5, 130, 1.4, 'b30'); p.box(50, 18, 130, 78, 'a40+b20'); p.box(50, 50, 130, 1.6, 'paper'); p.shape([60, 50, 108, 50, 116, 24, 52, 24], 'a50+b30');
    const x = s.hx, y = s.hy; p.box(x + 15, 44, 14, 3, 'dark30', 1.5); p.box(x + 15, (y + 44) / 2 + 6, 3.4, y - 32, 'dark80', 1); p.line(x + 15, y + 6, x + 9, y + 6, 2.6, 'dark80'); p.box(x + 9.6, y + 9, 3.4, 30, 'dark', 1); p.box(x + 9.3, y + 9, 1.8, 27, 'paper', 0.8);
    p.ring(x, y, 0.1, 0.1, 'a'); p.box(x, y + 0.9, 15.5, 2, 'a70+dark30', 1); if (s.fly >= T) this.ball(p, s);
    const b = 4.4 - s.net * 1.4, d = y - 12 - s.net * 2.6; for (let i = 0; i < 5; i++) { const u = (i - 2) / 2; p.line(x + u * 7, y, x + u * b, d, 0.9, 'paper'); } p.line(x - 6, y - 4, x + 6, y - 4, 0.8, 'paper'); p.line(x - 5, y - 8, x + 5, y - 8, 0.8, 'paper'); p.box(x, y - 0.4, 16.5, 2.2, 'a', 1.1);
    if (!s.fly) { const m = s.on ? Math.round(mix(10, 4, clamp(hard(s) * 1.6, 0, 1))) : 0; for (let i = 1; i < m; i++) { const q = at(s, s.L, i * 6 - 0.5); p.dot(q[0], q[1], 2.1 - i * 0.08, 'dark80'); } if (m > 7) { p.ring(X0 + s.L, y, 4.4, 1.5, 'dark'); } p.ring(X0, Y0, 7.6, 1.2, 'paper', s.left / 480); }
    const sq = s.on && !s.fly ? 1.6 : 0; p.box(18, 43.6, 15, 3, 'dark30', 1.5); p.baton(18, 51.6 - sq, 5.4, s.fly && s.fly < 30 ? -0.25 : 0.1); if (s.fly < T) this.ball(p, s);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
  ball(p, s) { const a = s.fly * 0.12, r = 4.5; p.dot(s.x, s.y, r + 0.7, 'dark'); p.dot(s.x, s.y, r, 'a'); p.line(s.x - sin(a + 1.57) * 4, s.y - sin(a) * 4, s.x + sin(a + 1.57) * 4, s.y + sin(a) * 4, 0.8, 'dark'); p.line(s.x + sin(a) * 4, s.y - sin(a + 1.57) * 4, s.x - sin(a) * 4, s.y + sin(a + 1.57) * 4, 0.8, 'dark'); },
});
