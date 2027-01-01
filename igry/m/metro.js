// Двери: пассажиры заходят в вагон. Тапни, когда все внутри и в проёме никого.
const hard = (s) => Math.min(1, s.score / 48), FLOOR = 54, DOOR = 15, busy = (s, k = 0) => s.p.some((q) => q.st === 1) || s.w.some((q) => Math.abs(q.x - q.d * q.v * k - 50) < 9.5);
game({
  id: 'metro', lvl: 1, tag: 'tap', fam: 'doors',
  name: { ru: 'Двери', en: 'Doors' }, how: { ru: 'Тапни, когда все зашли в вагон', en: 'Tap when everyone is on board' },
  ink: ['#f7f4ec', '#f7b32b', '#7a62b3', '#2a2440'], sky: ['b10', 'b20'], music: 'kitchen', goals: [5, 12, 22, 34, 48, 66, 86, 110],
  text: { ru: 'Поезд метро стоит у платформы, и пассажиры один за другим идут к дверям. Над дверями видно, сколько человек ещё не зашло. Тапни, когда внутри все: каждый пассажир даёт очко, полный вагон ещё два. Закроешь двери перед носом, и премии не будет, прищемишь пассажира или прохожего или промедлишь, потеряешь попытку.', en: 'The metro train waits at the platform while passengers walk to the doors one by one. Lights above the doors show how many are still outside. Tap when all are in: every passenger is a point and a full load gives two more. Leave somebody behind and there is no bonus. Hit a passenger or a passer-by, or wait too long, and you lose one of three tries.' },
  start(s) { s.miss = 0; s.age = 0; s.n = 0; s.train = 0; s.lazy = 0; s.w = []; s.wt = 90; this.next(s); },
  next(s) { // пассажиры приходят друг за другом, иногда последний сильно опаздывает
    const h = hard(s); s.train++; const m = s.lazy ? 2 : Math.min(6, 2 + Math.floor(rand(mix(0.6, 2, h), mix(1.6, 5, h)))), v = mix(0.64, 1.4, h); let t = 20, end = 0; s.p = []; for (let i = 0; i < m; i++) { const d = rand() < 0.5 ? -1 : 1, late = i === m - 1 && s.train > 2 && rand() < 0.4; t += i ? mix(44, 25, h) * rand(0.8, 1.35) + (late ? 50 : 0) : 0; const k = late ? 1.5 : 1; end = Math.max(end, (58 + t * v) / (v * k)); s.p.push({ n: ++s.n, d, x: 50 + d * (58 + t * v), v: v * k, c: Math.floor(rand(4)), h: rand(0.9, 1.12), st: 0, in: 0.01, q: rand(-7, 7), run: late ? 1 : 0 }); }
    s.need = m; s.got = 0; s.all = Math.round(Math.max(20, end - 56) + 26 + (s.lazy ? 40 : mix(220, 28, h))); s.left = s.all; s.tx = -130; s.door = 0.01; s.st = 0; s.ok = 0; s.bump = 0;
  },
  // st: 0 подъезжает, 1 двери открыты, 2 закрываются, 3 уезжает
  step(s, hand) { s.age++; /* первые 11 секунд ошибки ничего не стоят */
    if (s.bump > 0) s.bump--; for (const q of s.w) q.x -= q.d * q.v; s.w = s.w.filter((q) => Math.abs(q.x - 50) < 70);
    if (s.score > 12 && --s.wt <= 0) { const h = hard(s), d = rand() < 0.5 ? -1 : 1; s.wt = Math.round(mix(330, 44, h) * rand(0.7, 1.3)); s.w.push({ n: ++s.n, d, x: 50 + d * 64, v: mix(0.6, 1.3, h), c: 2, h: rand(1, 1.15), st: 0, run: 0 }); }
    if (s.st === 0) { s.tx += (0 - s.tx) * 0.1; if (s.tx > -0.5) { s.tx = 0; s.st = 1; } } else if (s.st === 1) s.door = Math.min(1, s.door + 0.07); else if (s.st === 2) { s.door = Math.max(0, s.door - 0.11); if (s.door === 0) { s.st = 3; s.go = 0.01; } } else { s.go += 0.06; s.tx += Math.min(4, s.go); if (s.tx > 150) { this.next(s); return; } }
    for (const q of s.p) { if (q.st === 0) { const near = Math.abs(q.x - 50 - q.q * 0.4); if (s.st < 3 && !(s.st > 1 && near < 24) && !(s.door < 0.7 && near < 22)) q.x -= q.d * q.v; if (near < 1.5 && s.st === 1) q.st = 1; } else if (q.st === 1) { q.in = Math.min(1, q.in + 1 / mix(26, 20, hard(s))); if (q.in >= 1) { q.st = 2; s.got++; fx('note', 50, 106, s.got); } } else if (Math.abs(q.q) < 20) q.q += q.q < 0 ? -0.12 : 0.12; }
    if (hand.tap) s.lazy = 0; if (s.st !== 1) return; if (s.door === 1) s.left--;
    if (hand.tap && s.door > 0.6 && !s.bump) { if (busy(s)) { s.miss += s.age > 660 ? 1 : 0; s.bump = 30; fx('hit', 50, 80); if (s.miss > 2) s.dead = true; } else if (s.got) { const full = s.got === s.need; s.score += s.got + (full ? 2 : 0); s.ok = full ? 1 : 0; s.st = 2; fx(full ? 'coin' : 'land', 50, 96, s.got + (full ? 2 : 0)); } return; }
    if (s.left <= 0) { s.miss += s.age > 660 ? 1 : 0; s.lazy = 1; s.st = 2; fx('hit', 50, 96); if (s.miss > 2) s.dead = true; }
  },
  bot(s) { return s.st === 1 && s.door > 0.6 && !s.bump && s.got > 0 && (s.got === s.need || s.left < 16) && !busy(s) && !busy(s, 3); },
  man(p, x, y, k, q, t) { const c = ['a', 'paper', 'dark60', 'b60'][q.c], H = q.h * k, go = q.st === 0 ? 1 : 0, w = sin(t * (q.run ? 15 : 9) + q.n) * 2.2 * go * k; p.line(x - 1.6 * k, y + 9 * H, x - 1.6 * k + w, y + 1, 2.5 * k, 'dark'); p.line(x + 1.6 * k, y + 9 * H, x + 1.6 * k - w, y + 1, 2.5 * k, 'dark'); p.edge = 0.5; p.box(x, y + 15 * H, 9.4 * k, 14 * H, c, 4 * k, go ? q.d * 0.06 * (q.run ? 3 : 1) : 0); p.dot(x - q.d * go * 0.8, y + 26 * H, 3.8 * k, 'a20'); p.edge = 0; p.box(x - q.d * go * 0.8, y + 28.4 * H, 7 * k, 3 * k, 'dark', 1.5 * k); if (q.n % 2) p.box(x + q.d * 5 * k, y + 9.4 * H, 5 * k, 5.4 * k, c === 'a' ? 'b' : 'a60', 1.2 * k); },
  draw(s, p) {
    p.box(50, 92, 120, 90, 'b30'); for (let i = 0; i < 4; i++) p.box(14 + i * 26, 92, 1.4, 90, 'b40'); p.box(50, 143, 120, 8, 'dark60'); p.box(50, 138.4, 120, 1.6, 'a60'); const T = s.tx;
    p.box(50 + T, 90, 136, 72, 'dark', 9); p.box(50 + T, 90, 133, 69, 'b', 8); p.box(50 + T, 65, 133, 6, 'a', 0); p.box(50 + T, 121, 133, 3, 'b+dark30'); for (const e of [-1, 1]) { p.box(50 + T + e * 42, 94, 38, 30, 'dark', 5); p.box(50 + T + e * 42, 94, 35, 27, 'paper', 4); p.box(50 + T + e * 42, 86, 35, 8, 'b20', 2); p.box(50 + T + e * 42, 94, 1.6, 27, 'dark40'); }
    const D = DOOR, hx = 50 + T; p.box(hx, 85, D * 2 + 5, 60, 'dark', 3); p.box(hx, 85, D * 2, 56, 'paper', 1); p.box(hx, 60, D * 2, 6, 'b30'); p.box(hx, 110, D * 2 - 6, 1.6, 'b40', 0.8); for (const q of s.p) if (q.st === 2) { const k = Math.max(-9, Math.min(9, q.q * 1.1)); this.man(p, hx + k, 59, 0.86, q, 0); }
    const w = D * (1 - s.door * 0.84) * 1, ja = s.bump ? D * 0.5 * (s.bump / 30) : 0; for (const q of s.p) if (q.st === 1) this.man(p, hx + q.q * 0.4 * (1 - q.in) + q.q * q.in * 0.8, FLOOR + 5 * q.in, 1 - 0.14 * q.in, q, 0);
    for (const e of [-1, 1]) { const W = Math.min(D, w + ja), x = hx + e * (D - W / 2); p.box(x, 85, W, 56, 'b+dark20', 1); if (W > 7) { p.box(x, 94, W - 4.6, 26, 'b20', 2.4); } p.box(hx + e * (D - W + 0.6), 85, 1.3, 56, 'dark'); }
    p.box(hx, 119.6, 44, 9, 'dark', 4.5); for (let i = 0; i < s.need; i++) { const x = hx + (i - (s.need - 1) / 2) * 6.6; p.dot(x, 119.6, 2.5, i < s.got ? 'a' : 'dark60'); }
    p.box(50, 15, 120, 78, 'b20'); p.box(50, FLOOR - 1.4, 120, 3.4, 'dark40'); p.box(50, FLOOR - 7, 120, 3.4, 'a'); for (const [x, y, z] of [[22, 34, 40], [80, 24, 36], [40, 10, 44], [90, 2, 30]]) p.box(x, y, z, 2, 'b30', 1); for (const q of s.p) if (q.st === 0 && Math.abs(q.x - 50) < 66) { p.box(q.x, FLOOR - 3.4, 11, 2, 'dark50', 1); this.man(p, q.x, FLOOR - 3, 1, q, p.time); }
    for (const q of s.w) { p.box(q.x, FLOOR - 11.4, 12, 2, 'dark50', 1); this.man(p, q.x, FLOOR - 11, 1.1, q, p.time); }
    p.baton(10, 31, 4.6, sin(p.time * 2) * 0.12); p.box(50, 152, 84, 5, 'b30', 2.5); const L = 84 * Math.max(0, s.left / s.all); p.box(8 + L / 2, 152, L, 5, s.left < 80 ? 'a' : 'b', 2.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
