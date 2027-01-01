// Поднос: здесь палец водит, а не нажимает. Для этого drag: true | Tray: here the finger drags instead of tapping. That is drag: true
game({
  name: { ru: 'Поднос', en: 'Tray' },
  how: { ru: 'Веди пальцем и лови посуду', en: 'Drag to catch the dishes' },
  ink: ['#fff6e6', '#ff4f6d', '#16a3a3', '#1d1a2e'],
  sky: ['b', 'b50'],
  drag: true,
  music: 'dance',

  start(s) { s.x = 50; s.lean = 0; s.pile = []; s.fall = [{ x: 62, y: 190, k: 0, v: 1 }]; s.wait = 90; s.miss = 0; s.n = 1; },

  step(s, hand) {
    const was = s.x; s.x = clamp(s.x + hand.dx, 12, 88);
    // гора посуды отстаёт от подноса и качается | the pile lags behind the tray and sways
    s.lean += ((was - s.x) * 0.5 - s.lean) * 0.12;
    if (--s.wait <= 0) {
      const hard = Math.min(1, s.score / 50); s.wait = Math.round(mix(96, 54, hard) + rand(-8, 8));
      s.fall.push({ x: clamp(s.fall.length ? s.fall[s.fall.length - 1].x + rand(-44, 44) : rand(14, 86), 12, 88), y: 190, k: s.n++ % 4, v: mix(0.95, 1.5, hard) });
    }
    const top = 48 + s.pile.length * 6, tx = s.x + s.lean * s.pile.length * 0.9;
    for (const f of s.fall) {
      f.y -= f.v;
      if (f.y < top + 3 && f.y > top - 5 && Math.abs(f.x - tx) < 12) {
        f.got = true; const off = Math.abs(f.x - tx); s.score += off < 3.5 ? 2 : 1;
        fx(off < 3.5 ? 'coin' : 'land', f.x, top, off < 3.5 ? 2 : 1); s.pile.push({ k: f.k, o: (f.x - tx) * 0.5 });
        // набралась гора — уносим | a full pile is carried away
        if (s.pile.length > 7) { s.score += 5; s.pile = []; fx('boom', s.x, 70); }
      } else if (f.y < 30) { s.dead = true; fx('hit', f.x, 30); }
    }
    s.fall = s.fall.filter((f) => !f.got);
  },

  draw(s, p) {
    for (let i = 0; i < 6; i++) p.box(i * 20, 120, 9, 200, 'b');
    p.box(50, 6, 120, 44, 'dark'); for (let i = 0; i < 11; i++) p.box(i * 10, 26, 5, 5, 'paper');
    const dish = (x, y, k, a) => {
      p.edge = 0.8;
      if (k === 0) { p.box(x, y, 17, 4.6, 'paper', 2.3, a); p.edge = 0; p.box(x, y, 12, 1.2, 'a', 0.6, a); }
      else if (k === 1) { p.ring(x + 6, y, 3.4, 1.4, 'dark'); p.box(x, y, 11, 5, 'a', 2, a); }
      else if (k === 2) { p.box(x, y, 15, 5, 'a', 2.5, a); p.edge = 0; for (let i = -1; i < 2; i++) p.dot(x + i * 4, y, 0.9, 'paper'); }
      else { p.box(x, y, 14, 5, 'paper', 1, a); p.edge = 0; p.box(x, y, 3, 5, 'b', 0, a); }
      p.edge = 0;
    };
    for (const f of s.fall) { p.box(f.x, 27, 14, 1.6, 'a', 0.8); dish(f.x, f.y, f.k, sin(f.y * 0.06) * 0.25); }
    p.line(s.x, 40, s.x, 20, 8, 'dark'); p.baton(s.x, 30, 6.5, s.lean * 0.1);
    p.edge = 0.8; p.box(s.x, 43, 30, 3, 'a', 1.5); p.edge = 0;
    s.pile.forEach((d, i) => dish(s.x + s.lean * i * 0.9 + d.o, 48 + i * 6, d.k, -s.lean * 0.05));
  },
});
