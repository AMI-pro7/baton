// Дятел: лезет по стволу и стучит. Касайся слева или справа: туда, где нет ветки.
const H = 17, Y = 57, hard = (s) => Math.min(1, s.score / 130), grow = (s) => { const last = s.g.length ? s.g[s.g.length - 1].b : 1, b = s.g.length > 3 && !last && rand() < mix(0.6, 1, hard(s)) ? rand([-1, 1]) : 0; s.g.push({ n: ++s.n, b, w: !b && s.n > 5 && rand() < 0.16 ? rand([-1, 1]) : 0 }); };
game({
  id: 'dyatel', lvl: 2, tag: 'tap', touch: true, fam: 'sides', rest: 14,
  name: { ru: 'Дятел', en: 'Woodpecker' }, how: { ru: 'Касайся стороны, где нет ветки', en: 'Touch the side without a branch' },
  ink: ['#f4f5e4', '#e3492c', '#5a9a5c', '#33291f'], sky: ['b10', 'b30'], music: 'run', goals: [22, 42, 64, 88, 115, 145, 178, 215],
  text: { ru: 'Дятел лезет вверх и стучит по стволу. Каждое касание слева или справа это один шаг на той стороне. Смотри выше: если там ветка, переходи на другую. Жучок на коре даёт два очка. Полоска времени тает, стук её пополняет. Три ветки лбом, и конец.', en: 'The woodpecker climbs and pecks the trunk. Each touch on the left or right is one step up on that side. Look ahead: if a branch is coming, switch sides. A beetle on the bark gives two points. The time bar melts and every peck refills it. Bump into three branches and it is over.' },
  start(s) { s.n = 0; s.g = []; for (let i = 0; i < 10; i++) grow(s); s.d = -1; s.dy = 0.01; s.pk = 0.01; s.left = 540; s.miss = 0; s.stun = 0; s.fly = { n: 0, x: 0, y: -60, d: 1, t: 0 }; s.holes = [0, 0]; },
  step(s, hand) {
    s.dy *= 0.62; s.pk *= 0.8; if (s.stun) s.stun--; s.fly.t++; s.fly.y -= s.fly.t * 0.09; s.fly.x += s.fly.d * 0.7; s.left -= mix(0.9, 1.5, hard(s)); if (s.left <= 0) { s.left = 0; s.dead = true; return; }
    if (!hand.tap || s.stun) return; s.d = hand.x < 50 ? -1 : 1; const bump = () => { s.miss++; s.stun = 26; s.fly = { n: ++s.n, x: 50 + s.d * 22, y: Y + 4, d: s.d, t: 0 }; s.g[0].b = 0; fx('boom', 50 + s.d * 20, Y + 8); if (s.miss > 2) s.dead = true; };
    if (s.g[0].b === s.d) { bump(); return; } s.g.shift(); grow(s); s.dy = H; s.pk = 1; const q = s.g[0]; if (q.b === s.d) { bump(); return; }
    const v = q.w === s.d ? 2 : 1; s.score += v; s.left = Math.min(600, s.left + mix(54, 23, hard(s))); if (v > 1) fx('coin', 50 + s.d * 12, Y, 2); else fx('hit', 50 + s.d * 11, Y + 3); if (q.b) fx('near', 50 - s.d * 14, Y); q.w = 0; q.h = s.d;
  },
  bot(s) { if (s.stun) return null; const a = s.g[0].b, b = s.g[1].b; let d = a ? -a : b ? -b : s.g[1].w || s.d; if (a && b && a !== b) d = -b; return [50 + d * 27, 62]; },
  draw(s, p) {
    for (const [x, w] of [[8, 9], [26, 7], [78, 8], [95, 10]]) p.box(x, 90, w, 240, 'b30'); for (const [x, y, r] of [[2, 176, 26], [34, 186, 24], [70, 184, 24], [100, 174, 26]]) p.dot(x, y, r, 'b40'); p.dot(16, 30, 14, 'b50'); p.dot(88, 31, 15, 'b50');
    const T = 'a40+b20+dark30', T2 = 'a40+b20+dark40'; p.box(50, 120, 26, 170, T); p.box(58.5, 120, 9, 170, T2); p.shape([33, 32, 67, 32, 63, 46, 37, 46], T); p.shape([54, 32, 67, 32, 63, 46, 54, 46], T2); p.box(50, 6, 130, 56, 'b50'); p.box(50, 34, 42, 3, 'b70', 1.5);
    s.g.forEach((q, i) => { const y = Y + i * H + s.dy; p.box(44, y - H / 2, 8, 1.3, T2, 0.6); if (q.b) { const d = q.b, x = 50 + d * 12; p.line(x, y - 1, x + d * 20, y + 4, 5, T); for (const [u, v, r] of [[14, 8, 6.4], [22, 9, 8], [29, 4, 6.4], [21, 0, 6]]) p.dot(x + d * u, y + v, r, 'b'); p.dot(x + d * 21, y + 10, 4, 'b70'); } if (q.w) { const x = 50 + q.w * 8; p.dot(x, y + 1, 4.2, 'paper'); p.dot(x, y + 0.6, 2.8, 'a'); p.dot(x, y + 3, 1.5, 'dark'); p.line(x, y - 1.8, x, y + 2, 0.5, 'dark'); } if (q.h) { p.dot(50 + q.h * 8, y + 3, 2.3, 'dark'); } });
    const f = s.fly; if (f.y > -30) { p.line(f.x - 8, f.y - 2, f.x + 8, f.y + 2, 4, T); p.dot(f.x + f.d * 7, f.y + 3, 6, 'b'); p.dot(f.x + f.d * 12, f.y, 5, 'b'); }
    const d = s.d, x = 50 + d * 20.5, y = Y - 1, k = s.pk * 3.4, hx = x - d * (1.6 + k), hy = y + 11; p.shape([x + d * 2, y - 5, x + d * 7, y - 3, x - d * 1, y - 17, x - d * 4.6, y - 16], 'dark'); p.line(x - d * 2, y - 3, x - d * 8, y - 5, 1.4, 'dark70'); p.line(x - d * 2, y + 1, x - d * 8, y, 1.4, 'dark70');
    p.box(x + d * 1, y + 1, 11.4, 19, 'dark', 5.6, -d * 0.16); p.box(x - d * 1.8, y + 1, 5.6, 14, 'paper', 2.8, -d * 0.16); p.box(x + d * 3.4, y, 6, 13, 'dark80', 3, -d * 0.2); p.line(x + d * 2.4, y + 2, x + d * 5.4, y + 0.6, 1, 'paper'); p.line(x + d * 2, y - 1.6, x + d * 5, y - 3, 1, 'paper');
    p.shape([hx + d * 1, hy + 5, hx + d * 10.4, hy + 5.6, hx + d * 4, hy - 1], 'a'); p.dot(hx, hy, 5.8, 'a'); p.dot(hx - d * 1.4, hy - 1.8, 3.6, 'paper'); p.shape([hx - d * 4, hy + 2, hx - d * 4, hy - 1.8, hx - d * 12, hy - 0.4], 'dark80'); p.dot(hx - d * 1.6, hy + 1, 1.5, 'paper'); p.dot(hx - d * 1.9, hy + 1, 0.95, 'dark');
    if (s.stun) for (let i = 0; i < 3; i++) p.star(hx + sin(p.time * 5 + i * 2.1) * 8, hy + 9 + sin(p.time * 5 + i * 2.1 + 1.57) * 1.6, 2, 5, 'a60', 1.57);
    p.box(50, 151, 60, 5, 'paper', 2.5); p.box(21 + 29 * (s.left / 600), 151, 58 * (s.left / 600), 3.4, s.left < 150 ? 'a' : 'b', 1.7);
    p.box(88, 168, 22, 8.4, 'paper', 4.2); for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
