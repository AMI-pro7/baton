// Пинг: веди ракетку и не дай мячу упасть на стол.
const hard = (s) => Math.min(1, s.score / 70), Y = 50, half = (s) => mix(15, 9, hard(s)), grav = (s) => mix(0.05, 0.1, hard(s));
// где мяч опустится на высоту ракетки и через сколько шагов
const fall = (q) => { const t = (q.v + Math.sqrt(Math.max(0, q.v * q.v + 2 * q.g * (q.y - Y - 4)))) / q.g; let x = q.x + q.u * t; if (x < 6) x = 12 - x; if (x > 94) x = 188 - x; return [clamp(x, 6, 94), t]; };
game({
  id: 'ping', lvl: 1, drag: true, fam: 'juggle',
  name: { ru: 'Пинг', en: 'Ping' }, how: { ru: 'Веди ракетку, держи мяч в воздухе', en: 'Slide the bat, keep the ball in the air' },
  ink: ['#f4f6ee', '#e4473d', '#2b7cab', '#1e2b39'], sky: ['b20', 'b10'], music: 'dance', goals: [7, 14, 22, 32, 44, 58, 74, 92],
  text: { ru: 'Мяч прыгает на ракетке, а ты ведёшь её пальцем влево и вправо. Светлое пятно подсказывает, куда он опустится. Попал серединой ракетки или задел мячом звезду: два очка. Потом прилетит второй мяч. Три упавших мяча, и партия окончена.', en: 'The ball bounces on the bat and you slide it left and right with your finger. A soft spot shows where it will come down. Hit it with the middle of the bat or touch a star for two points. Later a second ball joins in. Drop three and the match is over.' },
  start(s) { s.x = 50; s.n = 1; s.miss = 0; s.sq = 0.01; s.t = 0; s.b = [{ n: 1, x: 50, y: 128, u: 0.12, v: 0.6, g: 0.03 }]; s.star = { n: 1, x: 62, y: 112, on: 0 }; s.wait = 200; },
  step(s, hand) {
    s.t++; s.x = clamp(s.x + hand.dx, 12, 88); s.sq *= 0.84;
    if (!s.star.on && --s.wait <= 0) { s.star = { n: ++s.n, x: rand(16, 84), y: rand(92, 124), on: 1 }; }
    if (s.b.length < (s.score > 34 ? 2 : 1)) s.b.push({ n: ++s.n, x: rand(36, 64), y: 150, u: rand(-0.15, 0.15), v: 0.4, g: 0.03 });
    for (const q of s.b) {
      q.v -= q.g; q.y += q.v; q.x += q.u; if (q.x < 6 && q.u < 0 || q.x > 94 && q.u > 0) { q.u = -q.u; fx('hit', q.x, q.y); }
      if (s.star.on && Math.abs(q.x - s.star.x) < 9 && Math.abs(q.y - s.star.y) < 9) { s.star.on = 0; s.wait = 260; s.score += 2; fx('coin', s.star.x, s.star.y, 2); }
      const off = q.x - s.x; if (q.v < 0 && q.y < Y + 4 && q.y > Y - 5 && Math.abs(off) < half(s) + 3) { const mid = Math.abs(off) < half(s) * 0.34; s.score += mid ? 2 : 1; fx(mid ? 'coin' : 'land', q.x, Y + 4, mid ? 2 : 1); if (Math.abs(off) > half(s)) fx('near', q.x, Y); q.y = Y + 4; q.g = grav(s); q.v = Math.sqrt(2 * q.g * rand(70, 86)); const m = mix(0.3, 0.85, hard(s)); q.u = clamp(off * 0.03 + rand(-m, m), -m, m); if (q.x < 24) q.u = Math.abs(q.u); if (q.x > 76) q.u = -Math.abs(q.u); s.sq = 1; }
      if (q.y < 33) { q.gone = 1; s.miss++; fx('boom', q.x, 34); if (s.miss > 2) s.dead = true; }
    }
    s.b = s.b.filter((q) => !q.gone);
  },
  bot(s) { let w = null; for (const q of s.b) { const f = fall(q); if (!w || f[1] < w[1]) w = f; } return w ? clamp(w[0] - s.x, -2.6, 2.6) : 0; },
  draw(s, p) {
    for (const x of [18, 50, 82]) { p.box(x, 126, 25, 42, 'b10', 12.5); p.box(x, 113, 25, 20, 'b10', 1); p.box(x, 126, 20, 37, 'b40', 10); p.box(x, 114, 20, 16, 'b40', 0.6); p.box(x, 124, 1.4, 38, 'b10'); p.box(x, 122, 20, 1.4, 'b10'); } p.box(50, 62, 130, 68, 'b30'); p.box(50, 96, 130, 2, 'b50');
    p.box(50, -4, 130, 40, 'dark20'); p.box(20, 4, 4, 48, 'dark60'); p.box(80, 4, 4, 48, 'dark60'); p.shape([2, 40, 98, 40, 112, 24, -12, 24], 'b'); p.line(4, 39.4, 96, 39.4, 1, 'paper'); p.line(50, 40, 50, 24, 1, 'paper'); p.box(50, 23, 126, 4, 'b70+dark30', 1);
    for (const q of s.b) { const f = fall(q); p.box(f[0], 33, 15, 4.4, 'b60', 2.2); p.box(f[0], 33, 9, 2.6, 'b30', 1.3); }
    if (s.star.on) { const k = 1 + 0.06 * sin(p.time * 2.4); p.dot(s.star.x, s.star.y, 7.4 * k, 'paper'); p.star(s.star.x, s.star.y, 6.2 * k, 5, 'a', 1.57); }
    const w = half(s), d = s.sq * 1.4; p.line(s.x + w - 1, Y - 2 - d, s.x + w + 9, Y - 6 - d, 4, 'a30+dark60'); p.box(s.x, Y - 1.4 - d, w * 2 + 1.6, 6, 'dark', 3); p.box(s.x, Y - d, w * 2, 3.6, 'a', 1.8); p.box(s.x, Y - d + 0.1, w * 0.68, 3.6, 'a40', 1.2);
    for (const q of s.b) { p.dot(q.x, q.y, 5.6, 'dark'); p.dot(q.x, q.y, 4.7, 'paper'); }
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
