// Блин: весь смысл в одном точном касании | Pancake: it is all about one precise tap
game({
  name: { ru: 'Блин', en: 'Pancake' },
  how: { ru: 'Лови, когда блин лежит ровно', en: 'Tap when the pancake is flat' },
  ink: ['#fbf3df', '#ffb01f', '#e8402a', '#231611'],
  sky: ['a40', 'a40'],
  music: 'kitchen',

  start(s) { s.y = 62; s.v = 2.1; s.turn = 0; s.spin = 0.052; s.pan = 0; s.stack = 0; s.near = 0; },

  step(s, hand) {
    s.v -= 0.036; s.y += s.v; s.turn += s.spin; s.pan *= 0.86;
    // насколько блин отклонился от ровного | how far the pancake is from flat
    const tilt = Math.abs(sin(s.turn));
    if (hand.tap) {
      s.pan = 1;
      if (s.v < 0 && s.y < 76 && s.y > 52) {
        if (tilt > 0.62) { s.dead = true; return; }
        const clean = tilt < 0.25;
        s.near = clean ? s.near + 1 : 0;
        s.score += clean ? 2 : 1; s.stack++;
        fx(clean ? 'coin' : 'land', 50, 62, clean ? 2 : 1);
        s.y = 62; s.v = Math.max(1.5, 2.1 - s.stack * 0.012) + rand(-0.2, 0.2);
        // сколько полуоборотов успеет сделать до сковороды | how many half-turns it makes before the pan
        const half = 2 + Math.floor(rand() * Math.min(4, 1.5 + s.stack * 0.12));
        s.turn = 0; s.spin = (half * 3.1416 + rand(-0.5, 0.5)) / (s.v * 2 / 0.036) * (rand() < 0.5 ? -1 : 1);
      } else fx('hit', 50, 54);
    }
    if (s.y < 46) s.dead = true;
  },

  draw(s, p) {
    // плитка на стене | wall tiles
    for (let y = 0; y < 14; y++) for (let x = 0; x < 6; x++) p.box(x * 20 + (y % 2) * 10 - 5, y * 15 - 6, 18.6, 13.6, (x * 7 + y * 3) % 5 ? 'a20' : 'a30', 1);
    // стопка готовых | the finished stack
    p.edge = 0.7;
    for (let i = 0; i < Math.min(s.stack, 16); i++) p.box(84, 24 + i * 3.4, 23, 3.2, i % 2 ? 'a' : 'a+b30', 1.6);
    p.edge = 0;
    p.box(50, 8, 110, 26, 'dark');
    // сковорода | the pan
    const y = 52 + s.pan * 7;
    p.line(18, y - 1, -12, y - 12, 7, 'dark'); p.box(50, y, 58, 7, 'dark', 3.5); p.box(50, y + 3.6, 62, 2.6, 'dark', 1.3); p.box(44, y - 1, 30, 1.2, 'paper', 0.6);
    for (let i = 0; i < 5; i++) p.star(34 + i * 8, y - 11, 5 + sin(p.time * 9 + i) * 1.4, 3, 'a', 1.57);
    // блин и батон верхом | the pancake with a baton on top
    const a = s.turn, x = 50;
    p.edge = 0.9; p.box(x, s.y + 2, 40, 5, 'a', 2.5, a); p.edge = 0;
    p.box(x - sin(a) * 1.4, s.y + 2 + cos(a) * 1.4, 30, 1.3, 'b', 0.6, a);
    p.baton(x - sin(a) * 8, s.y + 2 + cos(a) * 8, 4, a + 1.57);
  },
});
