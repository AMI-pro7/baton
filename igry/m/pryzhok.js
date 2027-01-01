// Прыжок: причальные тумбы стоят в воде. Держи, чтобы набрать силу: дольше держишь, дальше прыжок.
const hard = (s) => Math.min(1, s.score / 70), W0 = 26, speed = (s) => mix(0.74, 1.3, hard(s)), air = (D) => 26 + D * 0.34, high = (D) => 16 + D * 0.3;
const add = (s) => { const q = s.o.at(-1), h = hard(s); s.o.push({ n: ++s.n, x: q.x + (s.n < 4 ? 36 : rand(mix(32, 30, h), mix(46, 64, h))), h: s.n < 4 ? 66 : rand(mix(62, 54, h), mix(72, 84, h)), w: mix(25, 13, h) * rand(0.94, 1.08), d: 0 }); };
game({
  id: 'pryzhok', lvl: 1, tag: 'hold', hold: true, fam: 'leap',
  name: { ru: 'Прыжок', en: 'Leap' }, how: { ru: 'Держи дольше: прыгнешь дальше', en: 'Hold longer to jump farther' },
  ink: ['#fff0e6', '#ff7a52', '#7a66b4', '#2d2347'], sky: ['a40', 'b30'], music: 'walk', goals: [7, 14, 23, 34, 47, 62, 80, 100],
  text: { ru: 'Батон прыгает по причальным тумбам. Держи палец: дуга показывает, куда он долетит. Отпусти, когда её конец дойдёт до следующей тумбы. Попал в самую середину: два очка. Дуга со временем становится короче, а тумба под ногами тонет, так что долго не думай.', en: 'The loaf hops across mooring posts in the harbour. Hold, and an arc shows how far it will fly. Let go when the end of the arc reaches the next post. Landing right in the middle gives two points. The arc gets shorter with time and the post sinks under your feet, so do not think for too long.' },
  start(s) { s.n = 1; s.o = [{ n: 1, x: 22, h: 66, w: 27, d: 0 }]; s.i = 0; add(s); add(s); add(s); s.x = 22; s.y = 66; s.c = 0; s.pow = 0; s.st = 0; s.k = 0; s.miss = 0; s.sq = 0.01; s.row = 0; s.t = 0; s.turn = 0; },
  step(s, hand) {
    const h = hard(s), q = s.o[s.i]; s.t++; s.c += (q.x - 24 - s.c) * 0.09; s.sq += ((s.st === 0 ? s.pow / 120 : 0) - s.sq) * 0.3; for (const o of s.o) if (o !== q || s.st) o.d = Math.max(0, o.d - 0.02);
    if (s.st === 0) {
      q.d += mix(s.t < 600 ? 0.0018 : 0.0024, 0.0062, h); s.y = q.h - q.d * q.d * (q.h - 42); s.x = s.x + (clamp(s.x, q.x - q.w * 0.42, q.x + q.w * 0.42) - s.x) * 0.2; if (q.d >= 1) { s.st = 2; s.k = 0; s.pow = 0; return; }
      if (hand.down) s.pow = Math.min(78, s.pow + speed(s)); else if (s.pow > 7) { s.st = 1; s.k = 0; s.x0 = s.x; s.y0 = s.y; s.D = s.pow; fx('jump', s.x, s.y); } else s.pow = 0; return;
    }
    if (s.st === 1) {
      s.k++; const u = s.k / air(s.D), to = s.o[s.i + 1], back = s.o[s.i]; s.x = s.x0 + s.D * u; const was = s.y; s.y = s.y0 + high(s.D) * 4 * u * (1 - u); s.turn = Math.min(1, u) * 6.2832; if (s.y > was) return;
      for (const o of [to, back]) if (Math.abs(s.x - o.x) < o.w / 2 + 2.5 && s.y <= o.h && was >= o.h - 2.5) { s.y = o.h; s.st = 0; s.pow = 0; s.turn = 0; o.d = 0; s.sq = 0.5; if (o === back) { fx('land', s.x, s.y); return; } const e = Math.abs(s.x - o.x), c = e < 3.6; s.i++; s.row = c ? s.row + 1 : 0; s.score += c ? 2 : 1; fx(c ? 'coin' : 'note', s.x, s.y + 6, c ? 2 : 1); if (s.row > 1) fx('land', s.x, s.y, s.row); if (e > o.w / 2 - 1) fx('near', s.x, s.y + 12); add(s); if (s.i > 2) { s.o.shift(); s.i--; } return; }
      if (s.y < 40) { s.st = 2; s.k = 0; s.pow = 0; } return;
    }
    if (++s.k === 1) { fx('hit', s.x - s.c, 44); s.row = 0; if (s.t > 600 && ++s.miss > 2) { s.dead = true; return; } } s.y = 34; if (s.k > 34) { s.st = 0; s.x = q.x; q.d = 0; s.y = q.h; s.turn = 0; s.sq = 0.5; }
  },
  bot(s) { if (s.st) return false; const q = s.o[s.i + 1], v = speed(s); let D = q.x - s.x; const dy = q.h - s.y, H = high(D), u = 0.5 + Math.sqrt(Math.max(0, 0.25 - dy / (4 * H))); D /= u; return s.pow < D - v * 0.4; },
  draw(s, p) {
    const c = s.c; p.dot(70, 118, 17, 'paper'); const o = (k, w, i) => { const v = i * w - c * k; return v - Math.floor(v / (w * 4)) * w * 4 - w; };
    for (let i = 0; i < 4; i++) { const x = o(0.12, 52, i); p.box(x, 88, 30, 26, 'b40', 2); p.shape([x - 17, 100, x + 17, 100, x, 112], 'b50'); p.box(x + 25, 82, 20, 16, 'b50', 2); p.box(x - 5, 92, 5, 7, 'a50', 1); p.box(x + 6, 92, 5, 7, 'a50', 1); } p.box(50, 66, 130, 22, 'b50'); p.box(50, 20, 130, 84, 'b60'); for (let i = 0; i < 4; i++) { const x = o(0.5, 40, i); p.box(x, 56 - (i % 2) * 5, 18, 1.8, 'b40', 0.9); }
    for (const q of s.o) { const x = q.x - c, y = q.h - q.d * q.d * (q.h - 42), w = q.w; p.box(x, y / 2 - 6, w - 5, y, 'a30+dark60', 2); p.box(x - w * 0.22, y / 2 - 8, 2.4, y - 6, 'a30+dark40', 1); p.box(x, y - 16, w - 3, 5, 'paper', 2); p.box(x, y - 3.6, w, 7.6, 'dark', 3); p.box(x, y - 2.6, w - 2, 5, 'a40+dark40', 2.4); p.box(x, y - 0.7, 7.2, 1.6, 'a', 0.8); }
    p.box(50, 12, 130, 62, 'b80'); p.box(50, 43, 130, 1.8, 'b30'); for (const q of s.o) p.box(q.x - c, 42, q.w + 3, 2.4, 'paper', 1.2);
    if (s.st === 0 && s.pow > 3) { const D = s.pow, H = high(D), part = mix(1, 0.5, clamp((s.score - 6) / 16, 0, 1)); for (let i = 1; i < 9; i++) { const u = (i / 8) * part; p.dot(s.x - c + D * u, s.y + 8 + H * 4 * u * (1 - u), i === 8 ? 3 : 1.7, i === 8 ? 'dark' : 'paper'); if (i === 8) p.dot(s.x - c + D * u, s.y + 8 + H * 4 * u * (1 - u), 2, 'a'); } }
    const r = 7.4, x = s.x - c; if (s.st < 2) { const y = s.y + r * 1.55 * (1 - s.sq * 0.5) + 2.6; if (!s.dead) for (const e of [-1, 1]) { p.line(x + e * 3, y - r, x + e * (4 + s.sq * 4), s.y + 1.4, 2.6, 'dark'); } p.baton(x, y, r, -s.turn); if (s.sq > 0.1 && s.pow) { p.line(x - 6, y + 2, x - 13, y - 3, 2, 'dark'); p.line(x + 6, y + 2, x - 1 + 12 - s.sq * 10, y - 6, 2, 'dark'); } } else { for (const [a, b] of [[-7, 6], [0, 10], [7, 6]]) p.dot(x + a * (1 + s.k * 0.03), 44 + b * clamp(1.4 - s.k * 0.05, 0, 1), 2.4 * clamp(1.5 - s.k * 0.04, 0.01, 1), 'paper'); }
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
