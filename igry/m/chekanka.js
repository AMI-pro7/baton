// Чеканка: мяч перелетает через голову с ноги на ногу. Коснись, когда он опускается к ноге.
const hard = (s) => Math.min(1, s.score / 95), FOOT = 60, SIDE = 19, spot = (s) => { const u = s.k / s.T; return [mix(s.x0, 50 + SIDE * s.to, u), mix(s.y0, FOOT, u) + 4 * s.H * u * (1 - u)]; };
const fly = (s, x, y, soft) => { const h = soft ? 0 : hard(s), q = rand(1 - 0.12 * h, 1 + 0.16 * h); s.x0 = x; s.y0 = y; s.H = mix(58, 46, h) * q * q; s.T = mix(134, 64, h) * q; s.to = -s.to; s.k = 0; };
game({
  id: 'chekanka', lvl: 1, tag: 'tap', fam: 'kick',
  name: { ru: 'Чеканка', en: 'Keepy Uppy' }, how: { ru: 'Коснись, когда мяч у ноги', en: 'Tap when the ball is at the foot' },
  ink: ['#fff6e2', '#ff5d48', '#33a6b8', '#2b3048'], sky: ['b10', 'b30'], music: 'dance', goals: [6, 12, 20, 30, 42, 56, 72, 92],
  text: { ru: 'Батон чеканит мяч на пляже: тот перелетает через голову с одной ноги на другую. Коснись, когда мяч опустился к ноге. Поспешил немного, не беда, нога подождёт. Удар точно в срок даёт два очка. Мяч летает всё быстрее, три раза упал на песок, и конец.', en: 'The loaf juggles a ball on the beach, sending it over its head from foot to foot. Tap when the ball comes down to the foot. A little early is fine, the foot will wait. A perfectly timed kick gives two points. The ball gets faster, and three drops on the sand end the game.' },
  start(s) { s.t = 0; s.to = -1; s.miss = 0; s.kick = 0; s.leg = 1; s.up = 0.01; s.late = 0; s.row = 0; s.roll = 0.01; s.wait = 0; s.hop = 0.01; fly(s, 50 - SIDE, 82, 1); },
  step(s, hand) {
    s.t++; s.hop *= 0.88; s.up += ((s.kick > 4 ? 1 : 0) - s.up) * 0.34; s.roll += 0.07 * s.to; if (s.wait) { if (--s.wait === 0) fly(s, 50 + SIDE * s.to, 84, s.score < 8); return; }
    s.k++; if (s.kick) s.kick--; if (hand.tap && !s.kick) { s.kick = 20; s.leg = s.to; s.late = s.T - s.k; fx('jump', 50 + SIDE * s.to, FOOT - 6); }
    const [x, y] = spot(s); if (s.kick > 3 && s.k > s.T * 0.6 && y < FOOT + 15) { const c = Math.abs(s.late) < 7.5; s.row = c ? s.row + 1 : 0; s.score += c ? 2 : 1; s.hop = 1; fx(c ? 'coin' : 'note', x, y + 4, c ? 2 : 1); if (s.row > 2) fx('land', x, y - 2, s.row); s.kick = 9; fly(s, x, y); return; }
    if (y < 47) { fx('hit', x, 46); s.row = 0; s.wait = 46; s.x0 = x; if (s.t > 540 && ++s.miss > 2) s.dead = true; }
  },
  bot: (s) => !s.wait && !s.kick && s.T - s.k < 1.5,
  ball(p, x, y, a) { p.dot(x, y, 6.2, 'dark'); p.dot(x, y, 5.4, 'paper'); p.star(x, y, 2.4, 5, 'a', a); for (let i = 0; i < 5; i++) p.dot(x + sin(a + i * 1.2566 + 2.2) * 4.2, y - sin(a + i * 1.2566 + 0.63) * 4.2, 0.95, 'dark'); },
  draw(s, p) {
    p.dot(20, 158, 10, 'a30'); for (const [x, y, r] of [[70, 150, 7], [79, 153, 9], [89, 149, 7]]) p.dot(x, y, r, 'paper'); p.box(50, 88, 130, 50, 'b50'); p.box(50, 75, 130, 30, 'b60'); p.shape([74, 113, 84, 113, 81.6, 109, 76, 109], 'dark60'); p.shape([79, 114.5, 79, 125, 86, 114.5], 'paper'); p.box(50, 20, 130, 84, 'a20'); p.box(50, 62, 130, 2.6, 'paper'); p.box(50, 38, 62, 8, 'a30', 4);
    p.line(8, 54, 12, 92, 2, 'dark60'); for (let i = 0; i < 5; i++) { const v = (i) => [12 - 20 + i * 8, 90 - (i - 2.5) * (i - 2.5) * 0.5]; p.shape([12, 105, ...v(i + 1), ...v(i)], i % 2 ? 'paper' : 'a'); } p.dot(12, 105, 1.4, 'dark60');
    const Y = 44 + s.hop * 2.4, [bx, by] = s.wait ? [s.x0, 49] : spot(s); p.box(50, 42.6, 26, 3, 'dark20', 1.5); p.box(bx, 41.6, 10, 2.2, 'dark20', 1.1);
    if (!s.dead) for (const e of [-1, 1]) { const on = s.leg === e ? s.up : 0, kx = 50 + e * mix(5.4, 11, on), ky = Y + mix(7.6, 13, on), fx0 = 50 + e * mix(6, 18, on), fy = Y + mix(1.2, 11, on); p.line(50 + e * 4.6, Y + 15, kx, ky, 3.6, 'dark'); p.line(kx, ky, fx0, fy, 3.4, 'dark'); p.line(fx0 - e * 0.6, fy, fx0 + e * 3.6, fy + on * 2, 3.8, 'a'); p.line(50 + e * 7, Y + 31, 50 + e * 14, Y + 27 + on * 5, 2.6, 'dark'); p.dot(50 + e * 14.6, Y + 27 + on * 5, 2.1, 'dark'); }
    p.baton(50, Y + 27.6, 10, sin(s.up * 1.5) * s.leg * 0.12); this.ball(p, bx, by, s.roll);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
