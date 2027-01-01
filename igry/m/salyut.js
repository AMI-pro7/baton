// Салют: ракета взлетает и замирает в верхней точке. Тапни в этот миг, и в небе раскроется цветок.
const hard = (s) => Math.min(1, s.score / 56), TAU = 6.2831853, Y0 = 40;
const high = (q) => { const u = 1 - q.t / q.T; return Y0 + q.h * (1 - u * u); };
game({
  id: 'salyut', lvl: 1, tag: 'tap', fam: 'apex',
  name: { ru: 'Салют', en: 'Fireworks' }, how: { ru: 'Тапни, когда ракета на самом верху', en: 'Tap when the rocket is at its top' },
  ink: ['#fff3e2', '#ff9a62', '#5468ad', '#151937'], sky: ['b+dark30', 'b+dark60'], music: 'night', goals: [4, 8, 13, 19, 27, 37, 49, 63],
  text: { ru: 'С реки взлетает ракета, всё медленнее и медленнее. Тапни, когда она замрёт на самом верху, и в небе раскроется большой цветок. Точно вовремя: два очка. Сначала верхнюю точку показывает колечко, потом ищи её сам.', en: 'A rocket rises from the river, slower and slower. Tap when it pauses at the very top and a big flower opens in the sky. Perfect timing gives two points. At first a ring shows the top, later you have to find it yourself.' },
  start(s) { s.n = 0; s.miss = 0; s.q = []; s.f = []; s.next = 10; s.x = 50; s.bx = 50; },
  step(s, hand) {
    const h = hard(s), w = mix(20, 8.5, h); s.w = w; s.bx += clamp((s.x - s.bx) * 0.06, -0.9, 0.9);
    if (--s.next <= 0) { s.n++; let x = rand(22, 78); if (Math.abs(x - s.x) < 14) x = x > 50 ? x - 26 : x + 26; s.x = x; s.q.push({ n: s.n, x: s.bx, t: 0, T: Math.round(mix(112, 58, h) * rand(0.86, 1.14)), h: rand(58, 100), out: 0 }); s.next = Math.round(mix(176, 66, h) * rand(0.9, 1.15)); }
    for (const q of s.q) { q.t++; if (!q.out && q.t > q.T + w) { q.out = 1; fx('hit', q.x, high(q)); if (++s.miss > 2) s.dead = true; } }
    if (hand.tap) { const a = s.q.filter((q) => !q.out); let b = null; for (const q of a) if (!b || Math.abs(q.t - q.T) < Math.abs(b.t - b.T)) b = q; if (b) { const d = Math.abs(b.t - b.T), y = high(b); if (d <= w) { const k = d < w * 0.36 ? 2 : 1; s.score += k; b.out = 2; s.f.push({ n: b.n, x: b.x, y, l: 0.001, k, c: b.n % 3 }); fx(k > 1 ? 'coin' : 'land', b.x, y, k); } else if (b.t > 14) { b.out = 1; fx(d < w * 1.7 ? 'near' : 'hit', b.x, y); if (++s.miss > 2) s.dead = true; } } }
    for (const f of s.f) f.l += 0.0058; s.f = s.f.filter((f) => f.l < 1); s.q = s.q.filter((q) => q.out !== 2 && high(q) > 30);
  },
  bot: (s) => s.q.some((q) => !q.out && q.t + 1 >= q.T && q.t < q.T + (s.w ?? 20) * 0.8),
  draw(s, p) {
    for (const [x, y] of [[10, 180], [30, 150], [72, 188], [90, 148], [58, 166], [16, 120]]) p.dot(x, y, 0.7, 'b40'); p.dot(86, 184, 6, 'paper'); p.dot(83.6, 185.6, 5.4, 'b+dark60');
    // цветы в небе: раскрываются и тают, уменьшаясь
    for (const f of s.f) { const o = 1 - f.l, R = (f.k > 1 ? 30 : 21) * (1 - o * o * o), z = clamp(o * 2, 0, 1), C = [['a', 'paper'], ['paper', 'a'], ['a50', 'paper']][f.c]; for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12 + f.n, d = R, y = f.y + sin(a) * d - f.l * f.l * 7; const e = 1 - 0.5 * z; if (z > 0.2) p.line(f.x + cos(a) * d * e, f.y + sin(a) * d * e - f.l * f.l * 7, f.x + cos(a) * d, y, 1.5 * z, C[0]); p.dot(f.x + cos(a) * d, y, 2.5 * z, C[0]); } for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6 + f.n + 0.3; p.dot(f.x + cos(a) * R * 0.45, f.y + sin(a) * R * 0.45 - f.l * 3, 2.1 * z, C[1]); } }
    // город и река
    for (const [x, w, h] of [[4, 18, 26], [21, 13, 38], [35, 16, 22], [66, 15, 30], [81, 14, 42], [96, 18, 28]]) { p.box(x, 44 + h / 2, w, h, 'b+dark70'); for (let i = 0; i < 2; i++) p.box(x - 3 + i * 6, 44 + h - 7 - i * 6, 2.4, 3, 'a50', 0.5); } p.box(50, 12, 130, 66, 'b+dark50'); p.box(50, 44.6, 130, 1.4, 'b70'); for (const [x, y, w] of [[14, 36, 16], [80, 32, 20], [30, 20, 14], [66, 14, 18]]) p.box(x, y, w, 1.3, 'b80', 0.6);
    for (const q of s.q) { const y = high(q), top = Y0 + q.h; if (s.n < 7 && !q.out) { p.ring(q.x, top, 8, 1.3, Math.abs(q.t - q.T) < s.w ? 'a' : 'b60'); } if (q.out) { p.dot(q.x, y, 2.2, 'dark60'); p.dot(q.x + 0.6, y + 5, 1.8, 'b70'); p.dot(q.x - 0.6, y + 9.6, 1.3, 'b80'); continue; } const v = clamp(1 - q.t / q.T, 0, 1); for (let i = 1; i < 6; i++) if (y - 4 - i * (1.2 + v * 4) > 43) p.dot(q.x + sin(q.t * 0.3 + i) * 0.5, y - 4 - i * (1.2 + v * 4), 1.8 - i * 0.26, i < 3 ? 'a60' : 'b50'); p.box(q.x, y, 4.6, 9, 'paper', 1.6); p.shape([q.x - 2.9, y + 4, q.x + 2.9, y + 4, q.x, y + 9], 'a'); p.box(q.x, y - 1, 4.6, 1.8, 'a'); for (const k of [-1, 1]) p.shape([q.x + k * 2.2, y - 1.4, q.x + k * 2.2, y - 4.6, q.x + k * 4.6, y - 5.4], 'a'); }
    const bx = s.bx, by = 37 + sin(p.time * 1.6) * 0.5; p.shape([bx - 13, by + 2, bx + 13, by + 2, bx + 9, by - 4.6, bx - 9, by - 4.6], 'a+dark30'); p.box(bx, by + 2, 27, 1.6, 'a50', 0.8); p.baton(bx - 7, by + 6.6, 3.8, 1.57); p.box(bx + 5, by + 4.6, 3, 6, 'dark', 1);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'b80');
  },
});
