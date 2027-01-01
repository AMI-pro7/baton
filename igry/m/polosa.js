// Три полосы: тапни левую или правую половину экрана, машина перестроится. Грузовики объезжай, батоны собирай.
const hard = (s) => Math.min(1, s.score / 130), X = [22, 50, 78], ME = 54;
game({
  id: 'polosa', lvl: 1, tag: 'tap', touch: true, fam: 'lane', rest: 8,
  name: { ru: 'Три полосы', en: 'Three Lanes' }, how: { ru: 'Тапай слева или справа: перестройся', en: 'Tap left or right to change lanes' },
  ink: ['#fbf4e6', '#f2603c', '#6fae7a', '#2c3038'], sky: ['b60', 'b60'], music: 'drive', goals: [7, 16, 28, 45, 66, 92, 120, 150],
  text: { ru: 'Дорога в три полосы, впереди медленные грузовики. Тапни левую половину экрана, и машина уйдёт влево, правую, и она уйдёт вправо. Три батона подряд дают премию, а если вывернуть у самого грузовика, будет ещё очко. Три столкновения, и поездка окончена.', en: 'A road with three lanes and slow trucks ahead. Tap the left half of the screen to move left, the right half to move right. Three loaves in a row give a bonus, and a last-moment dodge gives one more point. Three bumps end the trip.' },
  start(s) { s.lane = 1; s.x = 50; s.far = 0; s.v = 0.6; s.a = []; s.n = 0; s.miss = 0; s.age = 0; s.soft = 0; s.next = 40; s.rows = 0; },
  row(s) { // ряд: грузовики и рядом свободная полоса с батонами
    const r = s.rows++, h = hard(s), two = r > 4 && rand() < mix(0.25, 0.8, h), free = s.lane === 1 ? rand([0, 2]) : rand() < 0.75 ? 1 : 2 - s.lane, put = (k, l, y) => s.a.push({ n: ++s.n, k, l, y, x: X[l], r, c: Math.floor(rand(3)), hit: 0 });
    if (r > 0) { put(0, s.lane, 214); if (two) put(0, 3 - s.lane - free, 214 + rand(-8, 8)); } for (let i = 0; i < 3; i++) put(1, free, 200 + i * 14);
    s.next = mix(118, 82, h);
  },
  step(s, hand) { s.age++; /* первые 11 секунд ошибки ничего не стоят */
    s.v = mix(0.62, 1.75, hard(s)); s.far += s.v; if (s.soft > 0) s.soft--; if ((s.next -= s.v) <= 0) this.row(s);
    if (hand.tap) { const was = s.lane, to = clamp(was + (hand.x < 50 ? -1 : 1), 0, 2); if (to !== was) { s.lane = to; fx('jump', s.x, ME); if (s.a.some((q) => !q.k && !q.hit && q.l === was && q.y - ME > 24 && q.y - ME < 44)) { s.score++; fx('near', s.x, ME + 12); } } }
    s.x += (X[s.lane] - s.x) * 0.17;
    for (const q of s.a) {
      q.y += q.hit ? 1.6 : -s.v; const dx = Math.abs(q.x - s.x), dy = Math.abs(q.y - ME); if (q.hit) continue;
      if (q.k && dx < 12 && dy < 15) { q.hit = 2; s.score++; fx('eat', q.x, q.y); if (!s.a.some((z) => z.k && z.r === q.r && z.hit !== 2)) { s.score += 2; fx('coin', s.x, ME + 16, 2); } }
      if (!q.k && dx < 13 && dy < 27 && !s.soft) { q.hit = 1; s.soft = 70; s.miss += s.age > 660 ? 1 : 0; fx('hit', s.x, ME + 12); if (s.miss > 2) s.dead = true; }
    }
    s.a = s.a.filter((q) => q.y > -50 && q.y < 270 && (q.hit !== 2 || q.y > 250 || s.a.some((z) => z.k && z.r === q.r && !z.hit && z.y > 20)));
  },
  bot(s) {
    const wall = (l, lo, hi) => s.a.some((q) => !q.k && !q.hit && q.l === l && q.y > lo && q.y < hi); let best = s.lane, top = -1e9;
    for (let l = 0; l < 3; l++) { let v = -Math.abs(l - s.lane) * 1.5; const side = Math.sign(l - s.lane); for (const q of s.a) { if (q.l !== l || q.hit) continue; if (!q.k && q.y > 24 && q.y < 150) v -= 160 - q.y; if (q.k && q.y > 60 && q.y < 150) v += 3; } if (side && wall(s.lane + side, 22, 88)) v -= 400; if (v > top) { top = v; best = l; } }
    return best === s.lane ? null : [best < s.lane ? 24 : 76, 66];
  },
  car(p, x, y, a) { const c = 'a'; p.box(x + 1.4, y - 1.6, 15, 24, 'dark40', 4.6, a); p.box(x, y, 15, 24, c, 4.6, a); p.box(x, y + 4, 11.6, 5, 'dark', 1.8, a); p.box(x, y - 6.6, 11, 3.4, 'dark', 1.5, a); p.box(x, y - 1.6, 10.8, 5.6, 'paper', 1.6, a); for (const e of [-4.8, 4.8]) { p.box(x + e, y + 11, 3, 1.8, 'paper', 0.8, a); p.box(x + e, y - 11.2, 3, 1.8, 'dark70', 0.8, a); } },
  truck(p, q) { const { x, y } = q, c = ['b', 'dark60', 'paper'][q.c]; p.box(x + 1.6, y - 2, 18, 36, 'dark40', 3); p.box(x, y + 13, 15.4, 10, 'dark', 3); p.box(x, y + 14.6, 12.4, 3.4, 'b30', 1.2); p.box(x, y - 4, 18, 25, c, 2); p.box(x, y - 4, 14.6, 21.6, q.c === 2 ? 'dark10' : 'paper20+dark10', 1.4); p.box(x, y - 4, 13, 20, c, 1); for (const e of [-6, 6]) p.box(x + e, y - 16.2, 3.4, 1.5, 'a60', 0.6); },
  draw(s, p) {
    for (let i = -1; i < 7; i++) { const y = i * 44 - (s.far % 44); p.dot(1, y + 10, 8, 'b'); p.dot(-0.5, y + 12, 4.5, 'b60'); p.dot(99, y + 32, 8, 'b'); p.dot(98, y + 34, 4.5, 'b60'); }
    p.box(50, 90, 86, 400, 'dark20'); p.box(8.6, 90, 1.2, 400, 'paper'); p.box(91.4, 90, 1.2, 400, 'paper'); for (const x of [36, 64]) for (let i = -2; i < 9; i++) p.box(x, i * 28 - (s.far % 28), 1.5, 12, 'paper', 0.7);
    for (const q of s.a) if (q.k && !q.hit) { p.dot(q.x, q.y, 6.6, 'paper'); p.box(q.x, q.y, 5.6, 9.4, 'a50+b20', 2.8, -0.7); for (const e of [-2, 0, 2]) p.line(q.x + e * 0.7 - 0.9, q.y + e * 0.8 + 0.9, q.x + e * 0.7 + 0.9, q.y + e * 0.8 - 0.5, 0.7, 'paper'); }
    for (const q of s.a) if (!q.k) this.truck(p, q);
    this.car(p, s.x, ME, (s.x - X[s.lane]) * 0.016 + (s.soft ? sin(s.soft * 0.28) * 0.0035 * s.soft : 0)); p.baton(s.x, ME - 1.6, 2.4, 0);
    p.box(86, 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
