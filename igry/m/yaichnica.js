// Яичница: четыре сковороды. Коснись той, вокруг которой загорелось кольцо: яичница готова.
const hard = (s) => Math.min(1, s.score / 70), AT = [[27, 116], [73, 116], [27, 72], [73, 72]], R = 17.5;
game({
  id: 'yaichnica', lvl: 1, tag: 'think', touch: true, fam: 'cook', rest: 15,
  name: { ru: 'Яичница', en: 'Fried Eggs' }, how: { ru: 'Снимай ту, где загорелось кольцо', en: 'Tap the pan with the glowing ring' },
  ink: ['#fdf7ec', '#f9a61a', '#4f93ad', '#2f3040'], sky: ['b20', 'b10'], music: 'kitchen', goals: [6, 15, 28, 45, 66, 92, 122, 156],
  text: { ru: 'На плите четыре сковороды. Когда яичница готова, вокруг загорается жёлтое кольцо: коснись её, пока кольцо не погасло. Снял сразу, два очка, собрал полный ряд тостов, ещё два. Сырую не трогай, она остынет, а забытая подгорит и отнимет попытку.', en: 'Four pans are on the stove. When an egg is ready, a yellow ring lights up around it: tap it before the ring runs out. Be quick for two points and fill the whole row of toast for two more. Do not touch a raw egg, it cools down, and a forgotten one burns and costs a try.' },
  start(s) { s.miss = 0; s.n = 0; s.k = 0; s.off = 0; s.fly = []; s.wait = 20; s.last = -1; s.p = AT.map(() => ({ on: 0, t: 0, c: 300, w: 150, wob: 0.001, out: 0 })); },
  lay(s) { const free = s.p.map((q, i) => (q.on ? -1 : i)).filter((i) => i >= 0 && i !== s.last), i = free.length ? rand(free) : -1; if (i < 0) return; const h = hard(s), q = s.p[i]; s.last = i; q.on = 1; q.t = 0; q.c = Math.round(mix(230, 130, h) * rand(0.85, 1.2) * (s.score < 3 ? 0.5 : 1)); q.w = Math.round(mix(170, 72, h)); q.out = 0; fx('hit', AT[i][0], AT[i][1]); },
  step(s, hand) {
    const want = s.score < 3 ? 1 : s.score < 14 ? 2 : s.score < 40 ? 3 : 4, have = s.p.filter((q) => q.on).length; if (have < want && --s.wait <= 0) { this.lay(s); s.wait = Math.round(mix(50, 16, hard(s))); }
    for (const [i, q] of s.p.entries()) { q.wob *= 0.9; if (!q.on) continue; q.t++; if (q.out) { if (q.t > q.out + 60) q.on = 0; } else if (q.t > q.c + q.w) { q.out = q.t; s.miss++; fx('hit', AT[i][0], AT[i][1]); if (s.miss > 2) { s.dead = true; return; } } }
    for (const f of s.fly) { f.t += 0.045; if (f.t >= 1 && !f.d) { f.d = 1; s.k++; fx('land', f.to, 36); if (s.k === 4) { s.score += 2; s.off = 1; fx('coin', 50, 44, 2); } } } s.fly = s.fly.filter((f) => !f.d);
    if (s.off) { s.off++; if (s.off > 34) { s.off = 0; s.k = 0; } }
    if (!hand.tap) return; const i = AT.findIndex(([x, y]) => (hand.x - x) * (hand.x - x) + (hand.y - y) * (hand.y - y) < 21 * 21); if (i < 0) return; const q = s.p[i]; if (!q.on || q.out) return;
    if (q.t < q.c) { q.t = Math.max(0, q.t - 30); q.wob = 1; fx('hit', AT[i][0], AT[i][1]); return; }
    const clean = q.t < q.c + q.w * 0.42; s.score += clean ? 2 : 1; fx(clean ? 'coin' : 'eat', AT[i][0], AT[i][1], clean ? 2 : 1); q.on = 0; s.fly.push({ n: ++s.n, x: AT[i][0], y: AT[i][1], to: 17 + ((s.k + s.fly.length) % 4) * 22, t: 0.01, d: 0 });
  },
  bot(s) { let b = -1, l = -1e9; for (const [i, q] of s.p.entries()) if (q.on && !q.out && q.t > q.c + 5 && q.t - q.c - q.w > l) { l = q.t - q.c - q.w; b = i; } return b < 0 ? null : AT[b]; },
  egg(p, x, y, r, white, yolk, a) { for (let i = 0; i < 5; i++) p.dot(x + cos(a + i * 1.257) * r * 0.42, y + sin(a + i * 1.257) * r * 0.42, r * (0.56 + (i % 2) * 0.09), white); p.dot(x, y, r * 0.42, yolk); p.dot(x - r * 0.13, y + r * 0.15, r * 0.1, 'paper'); },
  draw(s, p) {
    p.box(50, 168, 130, 62, 'a10'); p.box(50, 138.6, 130, 2.6, 'b40'); p.box(50, 56, 130, 164, 'b40'); p.box(50, 94, 94, 96, 'dark20', 9); p.box(50, 95, 94, 96, 'paper', 9); for (let i = 0; i < 4; i++) { p.box(23 + i * 18, 144.5, 7, 7, 'dark60', 3.4); p.box(23 + i * 18, 146, 1.4, 3, 'paper', 0.7); }
    for (const [i, q] of s.p.entries()) { const [x, y] = AT[i], w = sin(q.t * 0.9) * q.wob * 1.6, X = x + w, side = i % 2 ? 1 : -1, ready = q.on && !q.out && q.t >= q.c, k = Math.min(1, q.t / q.c), A = i * 1.3;
      p.ring(x, y, R + 3, 1.6, 'dark10'); p.dot(X + 1, y - 1.4, R, 'dark20'); p.line(X + side * 12, y - 12, X + side * 19, y - 19, 5.4, 'dark'); p.line(X + side * 15, y - 15, X + side * 18.6, y - 18.6, 2, 'dark60'); p.dot(X, y, R, 'dark80'); p.dot(X, y, R - 2, 'dark60'); p.dot(X, y, R - 3.2, 'dark70');
      if (!q.on) continue;
      if (q.out) { this.egg(p, X, y, 12.6, 'dark+a20', 'dark80', A); const t = q.t - q.out; for (let j = 0; j < 3; j++) p.dot(X + sin(j * 2 + t * 0.06) * 4 + (j - 1) * 5, y + 4 + t * 0.34 + j * 5, 4.4 - t * 0.03, 'dark30'); continue; }
      if (ready) this.egg(p, X, y, 14.4, 'a50+dark10', 'a', A); this.egg(p, X, y, 7 + 6 * k, k < 0.35 ? 'b30' : k < 0.7 ? 'b20' : 'paper', k < 0.6 ? 'a60' : 'a', A);
      if (!ready) p.ring(x, y, R + 3, 1.6, 'b60', Math.max(0.01, k), 0); else { const l = 1 - (q.t - q.c) / q.w; p.ring(x, y, R + 4.2, 3.6, 'a30'); p.ring(x, y, R + 4.2, 3.6, 'a', l); } }
    const o = s.off ? -s.off * s.off * 0.14 : 0; p.box(50, 34, 98, 19, 'dark20', 6); p.box(50, 35.4, 98, 18, 'b80', 6); p.box(50, 36, 92, 13, 'b60', 4);
    for (let i = 0; i < 4; i++) { const x = 17 + i * 22 + o; p.box(x, 35.6, 17, 14, 'a60+dark30', 4); p.box(x, 36.2, 14.6, 11.6, 'a30', 3); if (i < s.k) this.egg(p, x, 36.4, 6.6, 'paper', 'a', i); }
    for (const f of s.fly) { const h = f.t * (1 - f.t) * 4; this.egg(p, mix(f.x, f.to, f.t), mix(f.y, 36.4, f.t) + h * 12, mix(13, 6.6, f.t) + h * 2, 'paper', 'a', f.n); }
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
