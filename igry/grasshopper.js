// Кузнечик: самый короткий пример. Меняй числа и смотри, что будет | Grasshopper: the shortest example. Change numbers and watch
game({
  name: { ru: 'Кузнечик', en: 'Grasshopper' },
  how: { ru: 'Коснись — прыжок. Ещё раз — второй', en: 'Tap to jump. Tap again in the air' },
  ink: ['#f7f0d8', '#ff6a2b', '#2f9e6b', '#15301f'],
  sky: ['paper', 'b30'],
  music: 'run',

  // начало: сложи всё, что нужно помнить, в s | the start: put everything you need to remember into s
  start(s) {
    s.y = 50; s.v = 0; s.jumps = 0; s.speed = 0.75;
    s.land = [{ x: -10, w: 90, h: 50 }];
  },

  // шаг: 60 раз в секунду | a step: 60 times a second
  step(s, hand) {
    while (s.land.length < 5) {
      const last = s.land[s.land.length - 1];
      s.land.push({ x: last.x + last.w + rand(18, 34), w: rand(24, 60), h: clamp(last.h + rand(-16, 16), 36, 88), fly: rand() < 0.5 });
    }
    s.speed = Math.min(1.35, s.speed + 0.00018);
    for (const l of s.land) l.x -= s.speed;
    if (s.land[0].x + s.land[0].w < -20) { s.land.shift(); s.score++; }

    if (hand.tap && s.jumps < 2) { s.v = 2.1; s.jumps++; fx('jump', 30, s.y); }
    s.v -= 0.085; s.y += s.v;

    const under = s.land.find((l) => l.x < 32 && l.x + l.w > 28);
    if (under && s.v < 0 && s.y < under.h && s.y > under.h - 7) {
      if (s.jumps) fx('land', 30, under.h);
      s.y = under.h; s.v = 0; s.jumps = 0;
      if (under.fly && Math.abs(under.x + under.w / 2 - 30) < 5) { under.fly = false; s.score += 2; fx('coin', 30, under.h + 8, 2); }
    }
    if (s.y < -10) s.dead = true;
  },

  // рисунок: только краски a, b, dark, paper | the picture: only the inks a, b, dark, paper
  draw(s, p) {
    for (let i = 0; i < 9; i++) p.dot(i * 14 - 4, 118 + sin(i * 2) * 9, 13, 'b50');
    p.box(50, 50, 120, 130, 'b50');
    for (const l of s.land) {
      const x = l.x + l.w / 2;
      p.box(x, l.h / 2 - 30, l.w, l.h + 60, 'dark', 3);
      p.box(x, l.h - 2, l.w, 5, 'b', 2);
      for (let i = 4; i < l.w; i += 7) p.line(l.x + i, l.h, l.x + i + 2, l.h + 5, 1.2, 'b');
      if (l.fly) { p.edge = 0.8; p.star(x, l.h + 10, 4.5, 5, 'a', p.time * 2); p.edge = 0; }
    }
    p.baton(30, s.y + 7, 5, s.jumps ? s.v * 0.5 : sin(p.time * 16) * 0.12);
  },
});
