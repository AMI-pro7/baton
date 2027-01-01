// Эвакуатор: крюк ездит по балке. Тапни, и он опустится: зацепи машину, что встала под знаком.
const hard = (s) => Math.min(1, s.score / 42), TOP = 122, ROOF = 72;
game({
  id: 'evakuator', lvl: 1, tag: 'tap', fam: 'drop',
  name: { ru: 'Эвакуатор', en: 'Tow Crane' }, how: { ru: 'Тапни, когда крюк над машиной', en: 'Tap when the hook is over the car' },
  ink: ['#f2f5ec', '#f5b21c', '#4c9aa8', '#25333c'], sky: ['b10', 'paper'], music: 'walk', goals: [4, 8, 13, 19, 26, 35, 46, 58],
  text: { ru: 'Кто-то оставил машину под знаком, а твой кран ездит над улицей. Тапни, когда крюк окажется над крышей: он опустится и унесёт машину. Попал ровно в середину, получи два очка. Потом кран ускоряется, а машины начинают потихоньку катиться. Три промаха, и смена окончена.', en: 'Somebody left a car under the no-parking sign and your crane moves above the street. Tap when the hook is over the roof: it drops and carries the car away. Right in the middle pays two points. Later the crane speeds up and cars start to roll. Three misses end the shift.' },
  start(s) { s.miss = 0; s.age = 0; s.lazy = 0; s.n = 0; s.x = 8; s.d = 1; s.v = 0.5; s.hook = TOP; s.st = 0; s.off = 0; s.dust = 0; this.next(s); },
  next(s) { const h = hard(s); s.n++; s.to = s.n === 1 ? 58 : rand(28, 72); s.cx = -24; s.in = 0; s.cv = s.score > 9 ? rand([-1, 1]) * mix(0.06, 0.34, h) : 0; s.tol = mix(12, 7, h); s.c = Math.floor(rand(3)); s.wait = 0; s.lift = 0; s.v = mix(0.5, 1.5, h) * rand(0.9, 1.12); },
  // st: 0 ездит, 1 вниз, 2 вверх пусто, 3 вверх с машиной, 4 увозит
  step(s, hand) { s.age++; /* первые 11 секунд ошибки ничего не стоят */
    if (!s.in) { s.cx += (s.to - s.cx) * 0.07; if (s.to - s.cx < 0.3) s.in = 1; } else if (s.st < 3 && s.in === 1) { s.cx += s.cv; if (s.cx < 22 || s.cx > 78) s.cv = -s.cv; if (++s.wait > [560, 260, 170][s.lazy]) { s.in = 2; s.lazy = Math.min(2, s.lazy + 1); s.miss += s.age > 660 ? 1 : 0; fx('hit', s.cx, 62); if (s.miss > 2) s.dead = true; } } else if (s.in === 2) { s.cx += 1.8; if (s.cx > 130) this.next(s); }
    if (s.st === 0) { s.x += s.d * s.v; if (s.x > 90) s.d = -1; if (s.x < 10) s.d = 1; if (hand.tap && s.in === 1) { s.st = 1; s.lazy = 0; fx('jump', s.x, TOP); } }
    else if (s.st === 1) { s.hook -= 2.5; const off = s.x - s.cx, over = Math.abs(off) < s.tol; if (over && s.in === 1 && s.hook <= ROOF) { s.hook = ROOF; s.off = off; const neat = Math.abs(off) < s.tol * 0.36; s.score += neat ? 2 : 1; fx(neat ? 'coin' : 'land', s.cx, ROOF + 6, neat ? 2 : 1); s.st = 3; } else if (s.hook < (Math.abs(off) < 18 ? 66 : 57)) { s.st = 2; s.miss += s.age > 660 ? 1 : 0; fx('hit', s.x, s.hook); if (s.miss > 2) s.dead = true; } }
    else if (s.st === 2) { s.hook += 1.8; if (s.hook >= TOP) { s.hook = TOP; s.st = 0; } }
    else if (s.st === 3) { s.hook += 1.5; s.lift = s.hook - ROOF; if (s.hook >= 108) s.st = 4; }
    else { s.x += 2.4; s.cx += 2.4; if (s.x > 128) { s.st = 0; s.hook = TOP; s.x = -6; s.d = 1; this.next(s); } }
  },
  bot(s) { if (s.st || s.in !== 1) return false; const t = (TOP - ROOF) / 2.5 + 1, off = s.x - s.cx - s.cv * t; return Math.abs(off) < 1 + s.v * 0.6; },
  car(p, x, y, c, r) { if (y < 64) p.box(x, 55.4, 31, 3, 'dark40', 1.5); p.box(x - 1, y + 6.4, 19, 11, c, 5, r); p.box(x, y - 0.4, 31, 10, c, 4, r); p.box(x - 5.6, y + 6.6, 7, 6, 'paper', 1.6, r); p.box(x + 3.2, y + 6.6, 7.4, 6, 'paper', 1.6, r); p.box(x + 14, y + 0.8, 2.4, 3.6, 'paper', 1, r); p.box(x - 14.2, y + 0.8, 1.8, 3.6, 'a', 0.8, r); p.box(x, y - 2.2, 26, 1.2, 'dark30', 0, r); for (const e of [-9, 9]) { p.dot(x + e, y - 4.6, 4.4, 'dark'); p.dot(x + e, y - 4.6, 1.8, 'paper'); } },
  draw(s, p) {
    for (const [x, w, h, c] of [[10, 34, 78, 'b20'], [46, 30, 60, 'b30'], [82, 38, 88, 'b20']]) { p.box(x, 64 + h / 2, w, h, c, 2); p.box(x, 64 + h, w + 3, 3, 'b40', 1); for (let i = -1; i < 2; i++) for (let j = 0; j < 4; j++) if (h - 12 - j * 15 > 24) p.box(x + i * w * 0.29, 64 + h - 11 - j * 15, 5.4, 8, 'paper', 1); p.box(x, 72, w - 8, 15, 'b60', 1.4); p.box(x, 80.4, w - 4, 4, c === 'b30' ? 'a60' : 'dark30', 1.4); }
    p.box(50, 62, 120, 5, 'dark10+b10'); p.box(50, 59, 120, 2, 'dark40'); p.box(50, 40, 120, 36, 'dark30'); for (let i = 0; i < 4; i++) p.box(10 + i * 27, 36, 13, 1.6, 'paper', 0.8); p.box(50, 21, 120, 2, 'dark40'); p.box(50, -2, 120, 44, 'b20');
    for (const x of [15, 85]) { p.dot(x, 10, 6, 'b50'); p.dot(x + 6, 7, 4.6, 'b60'); } p.box(50, 75, 1.8, 30, 'dark60'); p.dot(50, 93, 7.4, 'paper'); p.ring(50, 93, 7.4, 2, 'b+dark20'); p.line(45.4, 97.6, 54.6, 88.4, 2, 'b+dark20');
    const y = 60 + s.lift, tilt = s.st > 2 ? -s.off * 0.022 + sin(p.time * 3) * 0.02 : 0; this.car(p, s.cx, y, ['b', 'dark60', 'b60+dark30'][s.c], tilt);
    p.box(50, 139, 120, 5, 'dark70'); p.box(50, 139, 120, 1.4, 'dark40'); p.line(s.x, 136, s.x, s.hook + 5, 1.2, 'dark'); p.box(s.x + 1, 134.6, 24, 11, 'dark20', 3); p.box(s.x, 136, 24, 11, 'a', 3); p.box(s.x + 6, 136.4, 8, 6.4, 'paper', 1.4); p.baton(s.x + 6, 136.4, 2.3, 0.1); for (const e of [-8, 8]) p.dot(s.x + e, 142.4, 2.6, 'dark'); p.box(s.x - 5.4, 136, 7, 1.6, 'dark'); p.box(s.x - 5.4, 133.4, 7, 1.6, 'dark');
    p.box(s.x, s.hook + 5.4, 13, 4.6, 'dark', 2); p.box(s.x, s.hook + 2.4, 17, 3.6, 'a', 1.6); if (s.st === 0) p.box(s.x, (s.hook + 64) / 2 - 6, 1, 42, 'a40', 0.5);
    p.box(86, 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
