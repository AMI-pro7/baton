// Светофор: держи — едешь, отпусти — тормозишь. На красный встань перед чертой и пропусти утят.
const hard = (s) => Math.min(1, s.score / 60), ME = 24, NOSE = 15;
game({
  id: 'svetofor', lvl: 1, tag: 'hold', hold: true, fam: 'brake',
  name: { ru: 'Светофор', en: 'Traffic Light' }, how: { ru: 'Держи: едешь. Отпусти на красный', en: 'Hold to drive, let go on red' },
  ink: ['#fff3d6', '#ee5230', '#2fa37c', '#27313d'], sky: ['b10', 'a10'], music: 'walk', goals: [3, 6, 10, 15, 21, 29, 38, 50],
  text: { ru: 'Держи палец, и машина едет, отпусти, и она плавно тормозит. Загорелся жёлтый, готовься: на красный через дорогу идут утята, и стоять надо перед чертой. Встал у самой черты, получи лишнее очко. Полоска сверху показывает время, каждый перекрёсток его добавляет.', en: 'Hold your finger to drive, let go to brake gently. Yellow means get ready: on red a family of ducks crosses the road and you must wait behind the line. Stop right at the line for an extra point. The bar at the top is your time, every crossing adds some.' },
  start(s) { s.x = 0; s.v = 0; s.a = []; s.n = 0; s.miss = 0; s.age = 0; s.stun = 0; s.left = 900; s.last = 40; this.add(s); this.add(s); },
  add(s) { const h = hard(s), i = s.n++; s.last += i ? rand(112, 150) : 116; const c = i ? rand([0, 2]) : 0; s.a.push({ n: i, x: s.last, c, t: i ? Math.round(rand(120, 260)) : 84, y: Math.round(mix(84, 40, h)), ok: 0, neat: 0, d: 0 }); },
  step(s, hand) { s.age++; /* первые 11 секунд ошибки ничего не стоят */
    const top = mix(0.78, 1.5, hard(s)); if (--s.left <= 0) { s.dead = true; return; }
    if (s.stun > 0) { s.stun--; s.v = 0; } else if (hand.down) s.v = Math.min(top, s.v + 0.022); else { s.v *= 0.925; if (s.v < 0.02) s.v = 0; }
    const was = s.x + NOSE; s.x += s.v; const now = s.x + NOSE;
    for (const q of s.a) {
      if (--q.t <= 0) { q.c = (q.c + 1) % 3; q.t = q.c === 0 ? Math.round(rand(150, 240)) : q.c === 1 ? q.y : Math.round(mix(120, 150, hard(s))); q.d = 0; } if (q.c === 2) q.d += 0.5;
      if (q.ok) continue; if (q.c === 2 && !q.neat && s.v === 0 && !s.stun && q.x - now < 10) { q.neat = 1; s.score++; fx('coin', ME + 8, 84, 1); }
      if (was < q.x && now >= q.x) { if (q.c === 2) { s.miss += s.age > 660 ? 1 : 0; s.stun = 44; s.x = q.x - NOSE - 0.5; s.v = 0; fx('hit', ME + NOSE, 64); if (s.miss > 2) s.dead = true; q.c = 0; q.t = 150; } else { q.ok = 1; s.score++; s.left = Math.min(900, s.left + mix(330, 230, hard(s))); fx('land', ME, 66); } }
    }
    if (s.a[0].x < s.x - 60) { s.a = s.a.slice(1); this.add(s); }
  },
  bot(s) { const q = s.a.find((z) => !z.ok), gap = q.x - s.x - NOSE, top = mix(0.78, 1.5, hard(s)), eta = gap / Math.max(0.5, (s.v + top) / 2); const will = q.c === 2 ? eta > q.t + 3 : q.c === 1 ? eta < q.t - 6 || eta > q.t + 135 : eta < q.t + q.y - 6 || gap > 40; return will || gap - s.v * 12.4 > 6.5; },
  duck(p, x, y, k, t) { const h = sin(t * 9) * 0.5 * k; p.box(x, y - 2.6 * k, 7 * k, 1.6 * k, 'dark40', 0.8); p.box(x - k, y + h, 7.4 * k, 5 * k, 'paper', 2.5 * k); p.box(x - 4 * k, y + 1.6 * k + h, 3 * k, 1.8 * k, 'paper', 0.8, 0.5); p.dot(x + 2 * k, y + 4 * k + h, 2.3 * k, 'paper'); p.box(x + 4.6 * k, y + 3.7 * k + h, 2.6 * k, 1.3 * k, 'a', 0.5); p.dot(x + 2.5 * k, y + 4.6 * k + h, 0.5 * k, 'dark'); },
  draw(s, p) {
    const w = s.x, mod = (v, m) => ((v % m) + m) % m;
    for (let i = -1; i < 5; i++) { const k = i + Math.floor((w * 0.2) / 38), x = i * 38 - mod(w * 0.2, 38) + 10, h = 52 + mod(k * 29, 47); p.box(x, 80 + h / 2, 32, h, 'b20', 2); for (let j = 0; j < 3; j++) for (let e = -1; e < 2; e++) p.box(x + e * 9, 80 + h - 9 - j * 13, 4.6, 6.4, 'paper', 1); }
    for (let i = -1; i < 4; i++) { const x = i * 52 - mod(w * 0.55, 52) + 20; p.box(x, 88, 2.4, 20, 'dark60'); p.dot(x, 103, 10, 'b60'); p.dot(x + 6, 97, 7, 'b60'); p.dot(x - 2, 106, 5, 'b40'); }
    p.box(50, 78, 120, 7, 'dark10'); p.box(50, 74.4, 120, 1.6, 'dark40'); p.box(50, 57, 120, 34, 'dark30'); p.box(50, 39.4, 120, 1.6, 'dark40'); p.box(50, 9, 120, 60, 'b40'); for (let i = -1; i < 5; i++) { const x = i * 34 - mod(w, 34); p.box(x, 45, 14, 1.5, 'paper', 0.7); p.dot(x + 16, 16, 5, 'b60'); p.dot(x + 22, 13, 4, 'b60'); }
    for (const q of s.a) { const x = q.x - w + ME; if (x > 140 || x < -40) continue; p.box(x + 1.4, 57, 2, 33, 'paper'); for (let j = 0; j < 5; j++) p.box(x + 14, 44 + j * 6.6, 13, 3.4, 'paper', 0.6); if (q.c === 2) for (let j = 0; j < 4; j++) { const y = 84 - q.d + j * 8.5 + (j ? 3 : 0); if (y < 82 && y > 37) { p.edge = 0.6; this.duck(p, x + 14, y, j ? 0.75 : 1.1, p.time + j); p.edge = 0; } } }
    for (const q of s.a) { const x = q.x - w + ME; if (x > 140 || x < -40) continue; p.box(x + 27, 92, 2.6, 34, 'dark'); p.box(x + 27, 77, 8, 3, 'dark', 1); p.box(x + 27, 118, 15, 40, 'dark', 5); for (let j = 0; j < 3; j++) { const on = (2 - j) === q.c; if (on) p.dot(x + 27, 106 + (q.c === 0 ? 0 : q.c === 1 ? 12 : 24), 6, ['b', 'a40', 'a'][q.c]); else p.dot(x + 27, 130 - j * 12, 4.6, 'dark70'); } }
    this.car(p, ME, 60, s);
    p.box(50, 150, 84, 5, 'b20', 2.5); const L = 84 * (s.left / 900); p.box(8 + L / 2, 150, L, 5, s.left < 200 ? 'a' : 'b', 2.5); p.box(86, 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
  car(p, x, y, s) { p.box(x, y - 7.4, 32, 3, 'dark50', 1.5); p.box(x - 1, y + 6, 20, 11, 'a', 5); p.box(x, y - 0.6, 31, 10, 'a', 4); p.box(x - 5.6, y + 6.2, 7, 6, 'paper', 1.6); p.box(x + 3.4, y + 6.2, 8, 6, 'paper', 1.6); p.baton(x + 3.6, y + 6, 2.3, 0.1); p.box(x + 14.2, y + 0.6, 2.4, 3.6, 'paper', 1); p.box(x - 14.6, y + 0.6, 1.8, 3.6, s.v < 0.3 ? 'dark' : 'a60', 0.8); p.box(x, y - 2.4, 27, 1.2, 'a+dark20'); for (const e of [-9, 9]) { p.dot(x + e, y - 5, 4.4, 'dark'); p.dot(x + e, y - 5, 1.8, 'paper'); } },
});
