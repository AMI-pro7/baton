// Надуй шар: держи, пока шар не дойдёт до светлой полосы, и отпусти, пока не лопнул.
const hard = (s) => Math.min(1, s.score / 50), CY = 100, INK = ['a', 'b70', 'a50+b30'];
game({
  id: 'shar', lvl: 1, tag: 'hold', hold: true, fam: 'fill',
  name: { ru: 'Надуй шар', en: 'Blow It Up' }, how: { ru: 'Держи и отпусти на светлой полосе', en: 'Hold, let go inside the pale band' },
  ink: ['#f2f8fb', '#ef4f79', '#3b9ad6', '#28324c'], sky: ['b20', 'b10'], music: 'bright', goals: [7, 13, 20, 29, 40, 53, 68, 85],
  text: { ru: 'Держи палец, и насос надувает шар. Отпусти, когда край шара войдёт в светлую полосу. Остановишься раньше, шар сдуется и улетит, перестараешься, он лопнет. Точно посередине полосы два очка. Три испорченных шара, и праздник окончен.', en: 'Hold your finger and the pump fills the balloon. Let go when its edge is inside the pale band. Stop too early and it fizzes away, go too far and it pops. Right in the middle of the band gives two points. Three spoiled balloons end the party.' },
  start(s) { s.n = 0; s.miss = 0; s.t = 0; s.up = []; this.next(s); },
  next(s) { const h = hard(s); s.n++; s.r = 7; s.a = rand(mix(19, 13, h), mix(22, 25, h)); s.z = s.a + mix(9.5, 4, h); s.on = 0; s.ph = 0; s.w = 0; s.x = 50; s.y = CY; s.v = mix(0.2, 0.44, h) * rand(0.9, 1.1); s.pump = 0; s.c = s.n % 3; s.age = 0; s.r += 0.01; },
  bad(s) { s.miss++; fx('boom', 50, CY); if (s.miss > 2) s.dead = true; s.w = 46; },
  step(s, hand) {
    s.t++; for (const q of s.up) { q.y += q.v; q.x += sin(s.t * 0.03 + q.n) * 0.08; } s.up = s.up.filter((q) => q.y < 220);
    if (s.ph > 1) { if (s.ph === 4) { s.r = Math.max(2, s.r * 0.95); s.x += sin(s.w * 0.5) * 2.6; s.y += 1.7; } if (--s.w <= 0) this.next(s); return; }
    if (hand.down) { if (!s.on) { s.on = 1; fx('hit', 50, 44); } s.pump += 0.3; s.age++; s.r += s.v * (1 + 0.55 * hard(s) * sin(s.age * 0.16)); if (s.r > s.z) { s.ph = 3; this.bad(s); } return; }
    if (s.on && s.age > 8) { if (s.r >= s.a) { const clean = Math.abs(s.r - (s.a + s.z) / 2) < (s.z - s.a) * 0.24; s.score += clean ? 2 : 1; fx(clean ? 'coin' : 'eat', 50, CY, clean ? 2 : 1); if (s.z - s.r < 1) fx('near', 50, CY + s.r); s.up.push({ n: s.n, x: 50, y: CY, r: s.r, c: s.c, v: 1.6 }); s.ph = 2; s.w = 34; } else { s.ph = 4; this.bad(s); } return; }
    s.on = 0; s.age = 0; s.r -= 0.014; if (s.r < 2.4) { s.ph = 4; this.bad(s); }
  },
  bot(s) { return s.ph < 2 && s.r < (s.a + s.z) / 2 - s.v; },
  ball(p, x, y, r, c) { const k = INK[c]; p.line(x, y - r - 1, x, y - r - 3, 1.2, k); p.shape([x - r * 0.14, y - r * 1.13, x + r * 0.14, y - r * 1.13, x, y - r * 0.9], k); p.dot(x, y, r, k); p.dot(x - r * 0.34, y + r * 0.36, r * 0.24, 'paper'); p.dot(x - r * 0.52, y + r * 0.02, r * 0.1, 'paper'); },
  draw(s, p) {
    for (const [x, y, r] of [[10, 146, 8], [19, 149, 10], [29, 145, 7], [76, 142, 6], [84, 145, 8.4], [93, 142, 6.4]]) p.dot(x, y, r, 'paper'); p.dot(18, 30, 44, 'b30'); p.dot(88, 22, 46, 'b40'); p.box(50, 8, 130, 60, 'b50'); p.box(50, 37.4, 130, 1.8, 'b70');
    for (const q of s.up) { p.line(q.x, q.y - q.r - 2, q.x + sin(s.t * 0.05 + q.n) * 2, q.y - q.r - 22, 0.7, 'dark50'); this.ball(p, q.x, q.y, q.r, q.c); }
    const wait = s.ph > 1, pu = (sin(s.pump) + 1) * 3.4; p.box(50, 36.6, 34, 3.4, 'dark30', 1.7); p.box(50, 46, 12, 18, 'dark80', 2.4); p.box(50, 47, 7.6, 11, 'b', 1.6); p.line(69, 40, 69, 53 + pu, 1.8, 'dark60'); p.box(69, 43, 7.6, 13, 'dark80', 2); p.box(69, 54 + pu, 15, 3, 'dark', 1.5); p.line(56, 41, 66, 41, 1.8, 'dark80');
    p.baton(69, 62.6 + pu, 4.9, 0.02);
    if (!wait) { p.line(50, 55, 50, CY - s.r - 3, 1.9, 'dark60'); p.ring(50, CY, s.z + 0.01, s.z - s.a, 'paper'); p.ring(50, CY, s.z + 1.1, 1.3, 'dark50'); this.ball(p, 50, CY, s.r, s.c); p.ring(50, CY, s.a + 0.4, 0.7, 'dark30'); }
    else if (s.ph === 3) { for (let i = 0; i < 7; i++) { const d = s.z * 0.5 + (46 - s.w) * 0.5, a = i * 0.9; p.box(50 + sin(a) * d, CY + sin(a + 1.57) * d - (46 - s.w) * 0.2, 6, 3.4, INK[s.c], 1.6, a); } } else if (s.ph === 4) this.ball(p, s.x, s.y, s.r, s.c);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
