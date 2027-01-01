// Кёрлинг: держи — сила растёт, отпусти — камень скользит. Чем ближе к центру круга, тем больше очков.
const hard = (s) => Math.min(1, s.score / 70), Y0 = 46, rate = (s) => mix(0.0095, 0.027, hard(s)), at = (k) => Y0 + 18 + k * 92, wave = (t) => { const u = t % 2; return u < 1 ? u : 2 - u; };
game({
  id: 'kerling', lvl: 2, hold: true, fam: 'power',
  name: { ru: 'Кёрлинг', en: 'Curling' }, how: { ru: 'Держи и отпусти, когда метка в круге', en: 'Hold, let go when the mark hits the rings' },
  ink: ['#f3f9fc', '#ee4b43', '#4596cf', '#1c2c46'], sky: ['b50+dark60', 'b40+dark50'], music: 'night', goals: [5, 12, 20, 30, 42, 56, 72, 90],
  text: { ru: 'Держи палец, и метка поползёт по льду: она показывает, где остановится камень. Отпусти, когда метка в середине круга. Центр даёт три очка, красное кольцо два, синее одно. Передержал, и метка поедет назад. Три броска мимо круга, и партия закончена.', en: 'Hold your finger and a mark slides along the ice: it shows where the stone will stop. Let go when the mark is in the middle of the rings. The centre gives three points, the red ring two, the blue ring one. Hold too long and the mark comes back. Three throws outside the rings end the game.' },
  start(s) { s.n = 0; s.miss = 0; s.old = []; s.row = 0; this.next(s); },
  next(s) { s.n++; s.y = Y0 + 0.5; s.k = 0; s.on = 0; s.go = 0; s.to = 0; s.w = 0; s.c = -1; s.a = 0.01; const t = s.ty ?? 0; let q = 0; do { s.ty = s.n < 3 ? rand(104, 122) : rand(86, 138); } while (++q < 20 && Math.abs(s.ty - t) < 7); s.r = mix(19, 11, hard(s)); s.idle = 0; s.in = 0.01; },
  step(s, hand) {
    s.in += (1 - s.in) * 0.14; if (s.w > 0) { if (--s.w === 0) this.next(s); return; }
    if (s.go) { const d = s.to - s.y; s.y += Math.min(d * 0.046 + 0.03, 2.6); s.a += d * 0.0022; if (d < 0.25) { const o = Math.abs(s.y - s.ty) / s.r, c = o < 0.27 ? 3 : o < 0.62 ? 2 : o < 1.12 ? 1 : 0; s.c = c; s.w = c ? 44 : 52; if (c) { s.row = c > 2 ? s.row + 1 : 0; const e = c + (s.row > 1 ? 1 : 0); s.score += e; fx(c > 1 ? 'coin' : 'land', 50, s.y, e); } else { s.row = 0; s.miss++; fx('hit', 50, s.y); if (s.miss > 2) s.dead = true; } } return; }
    if (hand.down) { s.on = 1; s.k += rate(s); } else if (s.on) { s.on = 0; s.go = 1; s.to = at(wave(s.k)); fx('jump', 50, s.y); } else if (++s.idle > 330) { s.miss++; fx('hit', 50, s.y); s.idle = 0; if (s.miss > 2) s.dead = true; }
  },
  bot(s) { if (s.go || s.w || s.in < 0.9) return false; return !(s.on && at(wave(s.k + rate(s))) >= s.ty - 0.5); },
  stone(p, x, y, a, c, f = 1) { p.dot(x + 1.4, y - 2, 8.4 * f, 'b30+dark10'); p.dot(x, y, 8.4 * f, 'dark'); p.dot(x, y, 7.6 * f, 'dark45'); p.ring(x, y, 7.6 * f, 1.6, 'dark60'); p.dot(x, y, 5.2 * f, c); },
  draw(s, p) {
    p.box(50, 90, 82, 240, 'b40+dark45'); p.box(50, 90, 76, 240, 'a'); p.box(50, 90, 73, 240, 'dark'); p.box(50, 90, 70, 240, 'b25'); p.box(50, 90, 66, 240, 'paper'); p.box(50, 90, 0.9, 240, 'b25'); p.box(50, Y0 + 13, 66, 1.4, 'a60'); p.box(50, 146, 66, 1.4, 'b50'); for (const [x, y] of [[30, 70], [66, 128], [70, 62]]) p.box(x, y, 14, 1, 'b12', 0.5, 0.6);
    const r = s.r * s.in, y = s.ty; p.dot(50, y, r * 1.06, 'b'); p.dot(50, y, r * 0.84, 'paper'); p.dot(50, y, r * 0.6, 'a'); p.dot(50, y, r * 0.3, 'paper'); p.dot(50, y, r * 0.09, 'a'); if (s.on) { const t = at(wave(s.k)); p.line(50, s.y + 10, 50, Math.max(s.y + 10, t - 9), 3.4, 'a60'); p.ring(50, t, 8.8, 1.5, 'dark'); p.line(44, t, 56, t, 1.2, 'dark'); p.line(50, t - 6, 50, t + 6, 1.2, 'dark'); }
    if (s.go && !s.w) for (const e of [-1, 1]) p.line(50 + e * 5, s.y - 10, 50 + e * 5, Math.max(Y0, s.y - 10 - (s.to - s.y) * 0.5), 1.1, 'b30'); const q = s.on ? sin(p.time * 9) * 0.5 : 0; this.stone(p, 50 + q, s.y, 0, 'a'); p.box(50 + q, s.y - 1, 3, 9, 'dark', 1.5, s.a); p.baton(50 + q, s.y + 0.6, 3.1, s.a); if (s.go && !s.w && s.to - s.y > 9) for (const e of [-1, 1]) { const x = 50 + e * (5 + sin(p.time * 22 + e) * 2.4); p.line(x, s.y + 13, 50 + e * 17, s.y + 25, 1.3, 'dark70'); p.box(x, s.y + 12.6, 7, 2.8, e > 0 ? 'b' : 'a', 1.2); }
    if (s.w && s.c > 0) { const u = 1 - s.w / 44; p.ring(50, s.y, 10 + u * 10, 1.6 * (1 - u) + 0.2, 'a'); } for (let i = 0; i < 3; i++) p.dot(95, 172 - i * 7.4, 2.7, i < 3 - s.miss ? 'a' : 'b40+dark30');
  },
});
