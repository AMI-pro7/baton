// Скакалка: двое крутят верёвку, тапни, чтобы перепрыгнуть её.
const PI = 3.141592653589793, TAU = PI * 2, GR = 0.14, UP = 2.6, LAND = 46; // в воздухе 37 шагов, высота 24
const hard = (s) => Math.min(1, s.score / 90), turn = (f) => Math.floor((f - PI) / TAU);
game({
  id: 'skakalka', lvl: 1, tag: 'tap', fam: 'rhythm',
  name: { ru: 'Скакалка', en: 'Jump Rope' }, how: { ru: 'Тапни, когда верёвка летит под ноги', en: 'Tap as the rope swings to your feet' },
  ink: ['#fdf2e3', '#ef6a3c', '#57a9a4', '#33304a'], sky: ['b20', 'paper'], music: 'dance', goals: [6, 12, 20, 30, 42, 57, 75, 96],
  text: { ru: 'Двое друзей крутят скакалку, а батон прыгает в середине. Тапни, когда верёвка пошла вниз: надо быть в воздухе, пока она скользит по земле. Поймал самый верх прыжка: два очка. Верёвка понемногу ускоряется, три запинки, и конец.', en: 'Two friends turn the rope and the loaf jumps in the middle. Tap as the rope comes down: be in the air while it sweeps the ground. Be at the very top of your jump for two points. The rope speeds up bit by bit, and three trips end the game.' },
  start(s) { s.f = 3.4; s.w = 0.036; s.h = 0; s.v = 0; s.buf = 0; s.miss = 0; s.stop = 0; s.sq = 0.01; s.row = 0; },
  step(s, hand) {
    s.sq *= 0.86; if (hand.tap) s.buf = 7; else if (s.buf) s.buf--;
    if (s.buf && s.h <= 0 && !s.stop) { s.v = UP; s.h = 0.01; s.buf = 0; fx('jump', 50, LAND); }
    if (s.h > 0) { s.h += s.v; s.v -= GR; if (s.h <= 0) { s.h = 0; s.v = 0; s.sq = 1; } }
    if (s.stop) { if (--s.stop === 0) { s.f += 0.26; s.w = 0.04; } return; }
    const k = turn(s.f); s.f += s.w; if (Math.floor(s.f / TAU) > Math.floor((s.f - s.w) / TAU)) s.w = TAU / (mix(142, 66, hard(s)) * rand(1 - 0.14 * hard(s), 1 + 0.1 * hard(s)));
    if (turn(s.f) === k) return;
    if (s.h > 4) { const top = Math.abs(s.v) < 1; s.row = top ? s.row + 1 : 0; s.score += top ? 2 : 1; fx(top ? 'coin' : 'note', 50, LAND + s.h + 8, top ? 2 : 1); }
    else { s.miss++; s.row = 0; s.f = s.f - s.w; fx('boom', 50, LAND + 2); if (s.miss > 2) s.dead = true; else s.stop = 52; }
  },
  bot(s) { const left = (PI + TAU * (turn(s.f) + 1) - s.f) / s.w; return !s.stop && s.h <= 0 && left < 19 && left > 3; },
  kid(p, x, d, shirt, tail, hy) {
    p.box(x, 44.4, 17, 3, 'dark20', 1.5); p.line(x - 2.8, 46, x - 2.2, 60, 3.4, 'dark80'); p.line(x + 2.8, 46, x + 2.2, 60, 3.4, 'dark80'); p.box(x - 2.2, 45.4, 5, 2.6, 'dark', 1.3); p.box(x + 3.2, 45.4, 5, 2.6, 'dark', 1.3);
    if (tail) { p.line(x - d * 5, 86, x - d * 9.4, 76, 3.6, 'dark80'); } p.box(x, 66, 11.6, 19, shirt, 4.6); p.dot(x - d * 0.8, 84.6, 7.2, 'dark80'); p.dot(x + d * 0.6, 82.6, 6.2, 'a20'); p.dot(x + d * 3, 83.4, 0.9, 'dark'); p.ring(x + d * 2.4, 81, 1.9, 0.8, 'dark60', 0.5, -1.57);
    p.line(x + d * 3.4, 71.6, x + d * 10, hy, 3.2, 'a20'); p.line(x + d * 3, 72, x + d * 5.6, 71.6, 4.6, shirt);
  },
  rope(p, f, c, hy, w) { const A = c > 0 ? c * 46 : c * (hy - LAND - 0.6); let x = 22, y = hy; for (let i = 1; i <= 16; i++) { const u = i / 16, X = 22 + 56 * u, Y = hy + A * sin(PI * u); p.line(x, y, X, Y, w, f); x = X; y = Y; } },
  draw(s, p) {
    const c = cos(s.f), front = sin(s.f) > 0, hy = 70 + 3 * c, y = LAND + s.h, q = s.sq * 0.9;
    p.dot(22, 158, 11, 'a30'); for (const [x, w, h, k] of [[8, 26, 62, 'b20'], [38, 30, 48, 'b30'], [68, 24, 66, 'b20'], [94, 28, 52, 'b30']]) { p.box(x, 64 + h / 2, w, h, k, 1.5); p.box(x - w * 0.22, 64 + h * 0.72, 5, 7, 'paper', 1); p.box(x + w * 0.22, 64 + h * 0.72, 5, 7, 'paper', 1); }
    for (const [x, r] of [[4, 13], [26, 10], [52, 12], [76, 10], [97, 13]]) p.dot(x, 64, r, 'b50'); p.box(50, 20, 120, 80, 'b40'); p.box(50, 42, 66, 11, 'b20', 5.5);
    this.kid(p, 12, 1, 'b', 1, hy); this.kid(p, 88, -1, 'a60', 0, hy);
    if (!front) this.rope(p, 'a70', c, hy, 1.7); p.box(50, LAND - 1, 13 - s.h * 0.2, 2.8, 'dark20', 1.4); p.baton(50, y + 9.6 - q * 1.4, 6.2, 0); if (front) this.rope(p, 'a', c, hy, 2.3);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
