// Пенальти: прицел ходит вдоль ворот, тапни, когда он далеко от вратаря.
const hard = (s) => Math.min(1, s.score / 40), FLY = 26, reach = (s) => mix(0.16, 0.62, hard(s)), safe = (s) => Math.abs(s.m - 50) < 35 && Math.abs(s.m - s.kx) > reach(s) * FLY + 14;
game({
  id: 'penalti', lvl: 1, tag: 'tap', fam: 'aim',
  name: { ru: 'Пенальти', en: 'Penalty' }, how: { ru: 'Тапни, когда прицел вдали от вратаря', en: 'Tap when the aim is far from the keeper' },
  ink: ['#f3f6e8', '#ff5b35', '#2f9d62', '#1f2c38'], sky: ['b20', 'b10'], music: 'march', goals: [5, 9, 14, 20, 27, 35, 44, 54],
  text: { ru: 'Прицел сам ходит вдоль ворот, а вратарь следит за тобой. Тапни, когда прицел далеко от вратаря, и мяч полетит точно туда. Попал в звезду: два очка. Потом прицел начнёт уходить за штанги, а вратарь прыгать дальше. Три неудачных удара, и матч окончен.', en: 'The aim slides along the goal while the keeper watches you. Tap when it is far from the keeper and the ball flies exactly there. Hit the star for two points. The keeper dives further after every goal, and three failed shots end the match.' },
  start(s) { s.a = 0.4; s.b = 3; s.kx = 50; s.m = 50; s.n = 0; s.miss = 0; s.lean = 0; this.next(s); },
  next(s) { s.n++; s.fly = 0; s.wait = 0; s.x = 50; s.y = 43; s.r = 6.4; s.ty = rand(110, 130); s.star = rand() < 0.5 ? rand(17, 30) : rand(70, 83); s.all = Math.round(mix(420, 230, hard(s))); s.left = s.all; s.res = 0; s.tx = 50; s.kick = 0; },
  step(s, hand) {
    s.lean *= 0.92; if (s.wait) { if (s.res === 1) { s.y = Math.max(99, s.y - 1.3); } else if (s.res === 2) { s.x += s.tx > s.kx ? 0.9 : -0.9; s.y -= 1.2; } if (--s.wait === 0) this.next(s); return; }
    if (!s.fly) {
      const h = hard(s); s.a += mix(0.021, 0.056, h); s.b += mix(0.014, 0.034, h); s.m = 50 + mix(33, 47, h) * sin(s.a); s.kx += (50 + mix(7, 14, h) * sin(s.b) + (s.m - 50) * 0.3 * h - s.kx) * 0.06;
      if (hand.tap) { s.fly = 1; s.tx = s.m; fx('hit', 50, 43); } else if (--s.left <= 0) { s.miss++; s.res = 3; fx('boom', 50, 43); if (s.miss > 2) s.dead = true; else s.wait = 40; } return;
    }
    s.fly++; const k = s.fly / FLY, d = clamp(s.tx - s.kx, -reach(s), reach(s)); s.kx += d; s.lean = clamp(s.lean + (s.tx > s.kx ? -0.07 : 0.07), -0.9, 0.9); s.x = mix(50, s.tx, k); s.y = mix(43, s.ty, k) + 10 * k * (1 - k) * 4 * 0.5; s.r = mix(6.4, 3.7, k);
    if (s.fly < FLY) return; const gap = Math.abs(s.tx - s.kx), out = Math.abs(s.tx - 50) > 38.5;
    if (out || gap < 12.5) { s.miss++; s.res = out ? 4 : 2; fx('boom', s.x, s.y); if (s.miss > 2) { s.dead = true; return; } } else { const st = Math.abs(s.tx - s.star) < 6.5; s.score += st ? 2 : 1; s.res = 1; fx(st ? 'coin' : 'land', s.x, s.y, st ? 2 : 1); if (gap < 16) fx('near', s.x, s.y); } s.wait = 46;
  },
  bot(s) { return !s.fly && !s.wait && safe(s) && (Math.abs(s.m - s.star) < 4 || s.left < s.all * 0.45); },
  ball(p, x, y, r, a) { p.dot(x, y, r + 0.8, 'dark'); p.dot(x, y, r, 'paper'); p.star(x, y, r * 0.42, 5, 'dark', a); for (let i = 0; i < 5; i++) p.dot(x + sin(a + i * 1.2566) * r * 0.78, y + sin(a + i * 1.2566 + 1.5708) * r * 0.78, r * 0.17, 'dark'); },
  draw(s, p) {
    p.box(50, 158, 130, 44, 'b20'); p.box(50, 150, 130, 20, 'b30'); for (let i = 0; i < 9; i++) p.dot(4 + i * 11.5, 161, 3.4, i % 3 ? 'paper' : 'a30'); p.box(50, 145, 130, 9, 'dark60'); p.box(50, 62, 130, 160, 'b70'); p.box(50, 116, 130, 52, 'b60'); p.box(50, 22, 130, 26, 'b60');
    p.shape([10, 92, 90, 92, 104, 58, -4, 58], 'b50'); p.line(-6, 58, 106, 58, 1.2, 'paper'); p.line(8, 94, 92, 94, 1.2, 'paper'); p.shape([12, 94, 88, 94, 84, 139, 16, 139], 'b30'); for (let i = 1; i < 8; i++) p.line(12 + i * 9.5, 95, 16 + i * 8.5, 139, 0.5, 'b10'); for (let i = 1; i < 5; i++) p.line(13, 94 + i * 9, 87, 94 + i * 9, 0.5, 'b10');
    p.box(50, 140.5, 84, 3, 'paper', 1.5); p.box(9.5, 117, 3, 48, 'paper', 1.5); p.box(90.5, 117, 3, 48, 'paper', 1.5);
    if (s.res === 1) this.ball(p, s.x, s.y, s.r, s.fly * 0.3); if (!s.fly || s.res === 0) { p.dot(s.star, s.ty, 6, 'paper'); p.star(s.star, s.ty, 5.2, 5, 'a', 1.57); }
    const L = s.lean, c = (u, v) => [s.kx - sin(L) * (v - 17) + sin(L + 1.5708) * u, 113 + sin(L + 1.5708) * (v - 17) + sin(L) * u], ln = (a, b, e, f, w, k) => { const q = c(a, b), z = c(e, f); p.line(q[0], q[1], z[0], z[1], w, k); }, h = c(0, 31), up = s.fly ? 34 : 17;
    p.box(s.kx, 94.5, 18, 2.6, 'dark20', 1.3); ln(-3, 2, -2, 13, 3.6, 'dark'); ln(3, 2, 2, 13, 3.6, 'dark'); ln(-5, 22, -9.5, up, 3.2, 'dark60'); ln(5, 22, 9.5, up, 3.2, 'dark60'); ln(0, 15, 0, 22, 11, 'dark60'); const hr = c(0, 32.6); p.dot(hr[0], hr[1], 5.4, 'dark'); p.dot(h[0], h[1], 4.9, 'a20'); const t = c(0, 18), e0 = c(-1.8, 30.6), e1 = c(1.8, 30.6); p.num(t[0], t[1], 6, 1, 'paper'); p.dot(e0[0], e0[1], 0.8, 'dark'); p.dot(e1[0], e1[1], 0.8, 'dark'); for (const e of [-10, 10]) { const q = c(e, up + 1); p.dot(q[0], q[1], 2.9, 'paper'); }
    if (!s.fly && !s.wait) { p.ring(s.m, s.ty, 8, 1.7, 'a'); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.line(s.m + u * 6, s.ty + v * 6, s.m + u * 10, s.ty + v * 10, 1.7, 'a'); p.ring(50, 43, 11, 1.4, 'paper', s.left / s.all); }
    p.box(s.x, s.fly ? 42 - s.fly * 0.2 : 37, s.r * 2, 2.4, 'b', 1.2); const kk = Math.min(1, s.fly / 5); p.baton(33 + kk * 7, 46 + kk * 2, 6, s.fly ? -0.35 : 0.12); if (s.res !== 1) this.ball(p, s.x, s.y, s.r, s.fly * 0.3);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 172, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
