// Зонтик: кот гуляет под дождём, веди зонт так, чтобы капли не попали на кота.
const hard = (s) => Math.min(1, s.score / 46), half = (s) => mix(19, 12, hard(s)), TOP = 80;
game({
  id: 'zont', lvl: 1, drag: true, fam: 'cover',
  name: { ru: 'Зонтик', en: 'Umbrella' }, how: { ru: 'Веди зонт над котом', en: 'Keep the umbrella over the cat' },
  ink: ['#eef2f4', '#f5ad2b', '#4b7ea6', '#262f42'], sky: ['b30', 'b60'], music: 'calm', goals: [7, 14, 22, 32, 44, 58, 75, 95],
  text: { ru: 'Кот вышел погулять, а с туч капает. Веди зонт пальцем и держи его над котом: каждая пойманная капля это очко, а капля в самую макушку зонта два. Кот любит внезапно развернуться, а дождь понемногу усиливается. Три раза намок, и прогулка окончена.', en: 'The cat is out for a walk and the clouds are dripping. Slide the umbrella with your finger and keep it over the cat: every drop you stop is a point, and a drop on the very tip gives two. The cat likes to turn around suddenly and the rain grows. Get him wet three times and the walk is over.' },
  start(s) { s.x = 50; s.c = 50.01; s.v = 0; s.go = 62; s.face = 1; s.sit = 60; s.step = 0; s.n = 0; s.miss = 0; s.t = 70; s.d = []; s.sh = 0; s.sq = 0.01; },
  step(s, hand) {
    const h = hard(s); s.x = clamp(s.x + hand.dx, 8, 92); s.sh *= 0.95; s.sq *= 0.85;
    if (s.sit > 0) { s.sit--; s.v *= 0.85; } else { const d = s.go - s.c; if (Math.abs(d) < 2) { s.go = clamp(s.c + rand([-1, 1]) * rand(18, mix(36, 66, h)), 14, 86); s.sit = Math.round(rand(10, mix(70, 30, h))); } else { s.face = d > 0 ? 1 : -1; s.v += (s.face * mix(0.26, 0.78, h) - s.v) * 0.1; } }
    s.c += s.v; s.step += Math.abs(s.v) * 0.32;
    if (--s.t <= 0) { s.t = Math.round(mix(74, 25, h) * rand(0.8, 1.2)); s.d.push({ n: ++s.n, x: clamp(s.c + s.v * 34 + rand(-9, 9), 7, 93), y: 141, v: 0.01, g: 34, hit: 0 }); }
    for (const q of s.d) {
      if (q.g > 0) { q.g--; continue; } q.v = Math.min(q.v + 0.05, mix(1.15, 1.9, h)); q.y -= q.v; const off = Math.abs(q.x - s.x);
      if (!q.hit && q.y < TOP + 14 && q.y > TOP - 2 && off < half(s) && q.y < TOP + 14 * Math.sqrt(1 - (off / half(s)) * (off / half(s))) + 2) { q.hit = 1; const tip = off < 4; s.score += tip ? 2 : 1; s.sq = 1; fx(tip ? 'coin' : 'note', q.x, q.y, tip ? 2 : 1); if (Math.abs(q.x - s.c) < 8 && off > half(s) - 2.5) fx('near', q.x, q.y); }
      if (!q.hit && q.y < 64 && Math.abs(q.x - s.c) < 8.5) { q.hit = 1; s.miss++; s.sh = 1; s.sit = 30; fx('boom', q.x, 62); if (s.miss > 2) s.dead = true; } if (q.y < 41) { if (!q.hit) fx('land', q.x, 41); q.hit = 1; }
    }
    s.d = s.d.filter((q) => !q.hit);
  },
  bot(s) { let w = null; for (const q of s.d) if (Math.abs(q.x - s.c) < 20 && q.y > TOP && q.v > 0.5 && (!w || q.y < w.y)) w = q; const to = w && w.y < 112 ? mix(s.c, w.x, 0.5) : s.c + s.v * 6; return clamp((to - s.x) * 0.4, -2.2, 2.2); },
  draw(s, p) {
    for (const [x, w, h] of [[6, 30, 66], [36, 26, 50], [64, 28, 72], [94, 30, 56]]) { p.box(x, 46 + h / 2, w, h, 'b50', 1.5); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) p.box(x - 5.5 + i * 11, 46 + h - 13 - j * 19, 6.4, 9, (i + j + (x % 5 ? 1 : 0)) % 3 ? 'b70' : 'a50', 1); }
    p.box(50, 14, 130, 66, 'b40+dark30'); p.box(50, 46.4, 130, 2.4, 'b20+dark20'); p.box(24, 30, 30, 5, 'b40', 2.5); p.box(78, 24, 24, 4, 'b40', 2);
    for (const q of s.d) { const k = q.g > 0 ? 1 - q.g / 34 : 1, r = 3.1 * k; p.shape([q.x - r * 0.86, q.y + r * 0.5, q.x + r * 0.86, q.y + r * 0.5, q.x, q.y + r * 2.5], 'paper'); p.dot(q.x, q.y, r, 'paper'); }
    for (const [x, y, r] of [[4, 158, 18], [26, 152, 15], [48, 158, 17], [70, 152, 15], [94, 158, 18], [14, 174, 24], [50, 178, 26], [86, 174, 24]]) p.dot(x, y + 3, r + 1, 'b40+dark30'); for (const [x, y, r] of [[4, 162, 17], [26, 157, 14], [48, 163, 16], [70, 157, 14], [94, 162, 17], [14, 180, 24], [50, 184, 26], [86, 180, 24]]) p.dot(x, y, r, 'b60+dark40');
    const c = s.c + sin(p.time * 46) * s.sh * 0.9, f = s.face, walk = Math.min(1, Math.abs(s.v) * 4), bob = Math.abs(sin(s.step)) * walk, y = 50.6 + bob, k = 'dark'; p.box(c, 41, 20, 2.6, 'dark60', 1.3);
    for (const [o, a] of [[-6.4, 0], [-4, 3.14], [4, 0], [6.4, 3.14]]) { const u = sin(s.step + a) * 2.2 * walk; p.line(c + o, y - 2, c + o + u, 42.4, 2.5, k); } p.line(c - f * 7.6, y + 2, c - f * 12, y + 7, 2.3, k); p.line(c - f * 12, y + 7, c - f * 11 + sin(p.time * 2) * 1.2, y + 14, 2.3, k); p.box(c, y + 0.4, 18, 9, k, 4.5);
    const hx = c + f * 8, hy = y + 8; p.shape([hx - 5, hy + 2, hx - 1, hy + 4.6, hx - 4.6, hy + 9], k); p.shape([hx + 5, hy + 2, hx + 1, hy + 4.6, hx + 4.6, hy + 9], k); p.dot(hx, hy, 5.7, k); p.dot(hx - 1.4 + f * 0.8, hy + 0.9, 1.5, s.sh > 0.3 ? 'dark60' : 'a'); p.dot(hx + 2.6 + f * 0.8 - 0.4, hy + 0.9, 1.5, s.sh > 0.3 ? 'dark60' : 'a'); p.dot(hx - 1.2 + f * 0.9, hy + 0.9, 0.7, 'dark'); p.dot(hx + 2.4 + f * 0.9 - 0.4, hy + 0.9, 0.7, 'dark'); p.box(hx + f * 1.4, hy - 2, 1.6, 1, 'a50', 0.5);
    const w = half(s), b = TOP - s.sq * 1.2, H = 14 - s.sq * 1.2, arc = (r, c0) => { const q = []; for (let i = 0; i <= 14; i++) { const a = (3.14159 * i) / 14; q.push(s.x + cos(a) * r, b + sin(a) * H); } p.shape(q, c0); }; p.line(s.x, b, s.x, b - 11, 1.5, 'paper'); p.ring(s.x + 2, b - 11, 2.7, 1.5, 'paper', 0.5, -1.5708); p.line(s.x, b + H, s.x, b + H + 3, 1.5, 'paper'); arc(w, 'a'); arc(w * 0.62, 'a60'); arc(w * 0.24, 'a'); for (const u of [-1, -0.62, -0.24, 0.24, 0.62, 1]) p.dot(s.x + u * w, b, 1, 'paper');
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark60');
  },
});
