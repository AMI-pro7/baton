// Кот на рыбалке: лови рыбу, сапоги не трогай
game({
  name: { ru: 'Кот на рыбалке', en: 'Fishing Cat' },
  how: { ru: 'Тапай, когда рыба у лапы. Сапог не трогай', en: 'Tap when a fish is at the paw. Skip the boots' },
  ink: ['#fdf0d5', '#ff7a1a', '#1a7f8e', '#14213d'],
  sky: ['b50', 'paper'],
  music: 'walk',

  start(s) { s.paw = 0; s.cool = 0; s.fly = [{ d: 1, t: 0, v: 0.011, boot: false }]; s.wait = 90; s.n = 1; s.combo = 0; s.ate = 0; },

  step(s, hand) {
    s.paw = Math.max(0, s.paw - 1); s.cool = Math.max(0, s.cool - 1); s.ate = Math.max(0, s.ate - 1);
    const hard = Math.min(1, s.score / 40);
    if (--s.wait <= 0) {
      s.fly.push({ d: rand() < 0.5 ? 1 : -1, t: 0, v: mix(0.011, 0.018, hard) + rand(-0.001, 0.002), boot: s.n > 2 && rand() < 0.3 });
      s.n++; s.wait = Math.round(mix(95, 44, hard) + rand(-8, 12));
    }
    if (hand.tap && !s.cool) {
      s.paw = 12; s.cool = 16;
      // в лапе то, что ближе всего к вершине дуги
      let best = null; for (const f of s.fly) if (!f.got && Math.abs(f.t - 0.5) < 0.13 && (!best || Math.abs(f.t - 0.5) < Math.abs(best.t - 0.5))) best = f;
      if (best && best.boot) { s.dead = true; fx('hit', 50, 96); return; }
      if (best) { best.got = true; const neat = Math.abs(best.t - 0.5) < 0.045; s.combo = neat ? s.combo + 1 : 0; s.score += neat ? 2 : 1; s.ate = 20; fx('eat', 50, 98, Math.min(8, 1 + s.combo)); } else { s.combo = 0; fx('near', 50, 96); }
    }
    for (const f of s.fly) { f.t += f.v; if (f.t > 0.72 && !f.got && !f.boot) { s.dead = true; fx('hit', 50 + (f.t - 0.5) * 110 * f.d, 60); } }
    s.fly = s.fly.filter((f) => f.t < 1 && !f.got);
  },

  draw(s, p) {
    p.dot(80, 150, 10, 'a');
    for (let i = 0; i < 3; i++) p.box(20 + i * 32, 132 + (i % 2) * 14, 20, 5, 'paper', 2.5);
    // мостки и кот
    p.edge = 1; p.box(50, 139, 46, 5, 'dark', 1); p.box(32, 158, 4, 40, 'dark'); p.box(68, 158, 4, 40, 'dark');
    const k = s.paw / 12, y = 124 - Math.sin(k * 3.14) * 24;
    p.line(58, 128, 74, 120 + sin(p.time * 3) * 4, 4, 'a');
    p.box(50, 124, 26, 20, 'a', 9); p.shape([39, 131, 41, 142, 48, 134], 'a'); p.shape([61, 131, 59, 142, 52, 134], 'a');
    p.dot(44, 126, 3.2, 'paper'); p.dot(56, 126, 3.2, 'paper'); p.edge = 0; p.dot(44, 125, 1.6, 'dark'); p.dot(56, 125, 1.6, 'dark');
    p.box(50, 119, s.ate ? 9 : 5, s.ate ? 4 : 1.4, 'dark', 1);
    p.edge = 1; p.line(50, 116, 50, y - 8, 6, 'a'); p.dot(50, y - 10, 5, 'paper');
    // цель и то, что летит
    p.edge = 0; p.ring(50, 92, 11, 1.2, 'dark50'); p.edge = 1;
    for (const f of s.fly) {
      const x = 50 + (f.t - 0.5) * 110 * f.d, h = 20 + 72 * (1 - (f.t * 2 - 1) ** 2), a = (0.5 - f.t) * 2.2 * f.d;
      if (f.boot) { p.box(x, h + 2, 7, 15, 'dark', 1.5, a); p.box(x + 3 * f.d, h - 5, 12, 6, 'dark', 2, a); p.edge = 0; p.box(x, h + 8, 7, 2, 'paper', 0, a); p.edge = 1; }
      else { p.shape([x - 6 * f.d, h, x - 14 * f.d, h + 6, x - 14 * f.d, h - 6], 'b'); p.box(x, h, 17, 9.5, 'b', 4.6, a); p.edge = 0; p.dot(x + 4.5 * f.d, h + 1.2, 1.5, 'paper'); p.edge = 1; }
    }
    // вода
    p.edge = 0; p.box(50, 10, 120, 44, 'b'); for (let j = 0; j < 3; j++) for (let i = -1; i < 7; i++) p.box(i * 19 + sin(p.time + j) * 5 + j * 8, 27 - j * 9, 9, 1.6, 'paper', 0.8);
    p.edge = 1; p.baton(18, 34 + sin(p.time * 2) * 1.5, 1, 0.3);
  },
});
