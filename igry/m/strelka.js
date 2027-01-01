// Стрелка: тап переводит рельсы. Каждый поезд отправь в депо его цвета.
const hard = (s) => Math.min(1, s.score / 36), at = (d, e) => { if (d < 88) return [50, d - 22]; const u = Math.min(1, (d - 88) / 56); return [50 + e * 27 * u * u * (3 - 2 * u), 66 + u * 48 + Math.max(0, d - 144)]; };
game({
  id: 'strelka', lvl: 1, tag: 'tap', fam: 'sort',
  name: { ru: 'Стрелка', en: 'Rail Switch' }, how: { ru: 'Тапни и отправь поезд в депо его цвета', en: 'Tap to send each train to its colour' },
  ink: ['#f7f2e6', '#f29a2e', '#4779c4', '#2a2c3d'], sky: ['b10', 'paper'], music: 'walk', goals: [3, 7, 13, 21, 32, 48, 70, 96],
  text: { ru: 'Снизу идут поезда двух цветов: жёлтые с кругом и синие с квадратом. Тапни, и стрелка переведёт рельсы налево или направо. Перевести надо до того, как паровоз дойдёт до развилки. Пять верных подряд дают премию, три ошибки заканчивают смену.', en: 'Trains of two colours come from below: yellow ones with a circle and blue ones with a square. Tap to switch the rails left or right before the engine reaches the fork. Five correct in a row give a bonus, three mistakes end the shift.' },
  start(s) { s.side = -1; s.turn = -1; s.a = []; s.n = 0; s.miss = 0; s.age = 0; s.next = 30; s.run = 0; s.glow = 0; s.gs = 1; s.same = 0; },
  step(s, hand) { s.age++; /* первые 11 секунд ошибки ничего не стоят */
    const h = hard(s), v = mix(0.6, 2.5, h); if (hand.tap) { s.side = -s.side; fx('land', 50, 88); } s.turn += (s.side - s.turn) * 0.22; if (s.glow > 0) s.glow--;
    if (--s.next <= 0) { const last = s.a.at(-1)?.c ?? s.side, flip = s.same > 1 || rand() < 0.62; const c = flip ? -last : last; s.same = flip ? 0 : s.same + 1; s.a.push({ n: ++s.n, d: -2, c, e: 0, in: 0 }); s.next = Math.round(mix(205, 25, h)); }
    for (const q of s.a) { q.d += v; if (!q.e && q.d >= 88) q.e = s.side; if (!q.in && q.d > 158) { q.in = 1; s.gs = q.e; if (q.e === q.c) { s.run++; const five = s.run % 5 === 0; s.score += five ? 3 : 1; s.glow = 26; fx(five ? 'coin' : 'note', 50 + q.e * 27, 124, five ? 3 : 1); } else { s.run = 0; s.miss += s.age > 660 ? 1 : 0; fx('hit', 50 + q.e * 27, 124); if (s.miss > 2) s.dead = true; } } }
    s.a = s.a.filter((q) => q.d < 225);
  },
  bot(s) { const q = s.a.find((z) => !z.e); return !!q && q.c !== s.side && q.d > 8; },
  rails(p, e, c, w) { let [x, y] = at(86, e); for (let i = 1; i <= 12; i++) { const [X, Y] = at(86 + i * 5.2, e), a = atan2(Y - y, X - x), ox = -sin(a) * 4, oy = sin(a + 1.5708) * 4; if (w) p.box((x + X) / 2, (y + Y) / 2, 2.4, 13, c, 0.6, a); else { p.line(x + ox, y + oy, X + ox, Y + oy, 1.5, c); p.line(x - ox, y - oy, X - ox, Y - oy, 1.5, c); } x = X; y = Y; } },
  piece(p, q, i) { const d = q.d - i * 17.5, [x, y] = at(d, q.e), [X, Y] = at(d + 2, q.e), a = atan2(Y - y, X - x) - 1.5708, c = q.c < 0 ? 'a' : 'b'; if (y > 142 || y < -40) return; p.box(x + 1.4, y - 1.6, 12, 16, 'dark30', 3, a); p.box(x, y, 12, 16, c, i ? 2.4 : 5, a); p.box(x, y, 8.4, 11, 'paper', i ? 1.6 : 3, a); if (q.c < 0) p.dot(x, y, 3, c); else p.box(x, y, 5.2, 5.2, c, 0.8, a); if (!i) { const k = 8, hx = x - sin(a) * k, hy = y + sin(a + 1.5708) * k; p.dot(hx, hy, 1.8, 'dark'); } },
  depot(p, x, c, hot) { const g = hot ? 1.5 : 0; p.box(x + 1.6, 136, 31, 32, 'dark20', 3); p.box(x, 138, 31 + g, 32 + g, c, 4); p.box(x, 125.6, 17, 8, 'dark', 3); p.box(x, 121.8, 31 + g, 2, 'dark60'); p.box(x, 125, 15, 6.6, 'dark', 2); p.box(x, 125.2, 17, 7, 'dark', 2); p.dot(x, 141.6, 8.6, 'paper'); if (c === 'a') p.dot(x, 141.6, 4.9, c); else p.box(x, 141.6, 8.4, 8.4, c, 1.2); },
  draw(s, p) {
    p.box(22, 90, 56, 400, 'a10'); p.box(78, 90, 56, 400, 'b10'); for (const [x, y, r, c] of [[12, 84, 9, 'a30'], [22, 70, 6, 'a30'], [88, 82, 9, 'b30'], [78, 66, 6, 'b30'], [16, 24, 10, 'a30'], [30, 12, 6, 'a30'], [85, 26, 10, 'b30'], [72, 10, 6, 'b30']]) { p.box(x, y - r, 1.6, r, 'dark40'); p.dot(x, y, r, c); p.dot(x - r * 0.25, y + r * 0.25, r * 0.5, 'paper50+' + c.slice(0, 1) + '10'); }
    for (let i = 0; i < 12; i++) p.box(50, i * 7.4 - 20, 13, 2.4, 'dark20', 0.6); this.rails(p, -s.side, 'dark10', 1); this.rails(p, s.side, 'dark20', 1); for (const x of [46, 54]) p.box(x, 20, 1.5, 90, 'dark'); this.rails(p, -s.side, 'dark20', 0); this.rails(p, s.side, 'dark', 0);
    for (const q of s.a) for (let i = 2; i >= 0; i--) this.piece(p, q, i);
    this.depot(p, 23, 'a', s.glow > 0 && s.gs < 0); this.depot(p, 77, 'b', s.glow > 0 && s.gs > 0);
    const t = s.turn, c = s.side < 0 ? 'a' : 'b'; p.dot(50, 107.4, 9.4, 'dark20'); p.dot(50, 109, 9.4, 'paper'); p.ring(50, 109, 9.4, 1.6, c); p.line(50 - t * 4.6, 109, 50 + t * 4.6, 109, 2.2, c); p.line(50 + t * 4.8, 109, 50 + t * 1, 112.8, 2.2, c); p.line(50 + t * 4.8, 109, 50 + t * 1, 105.2, 2.2, c);
    p.baton(50, 128, 4, sin(p.time * 2) * 0.12 + t * 0.2); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'dark' : 'dark20');
  },
});
