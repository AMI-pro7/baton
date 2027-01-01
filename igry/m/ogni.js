// Все огни: ночной дом, девять окон. Тап переключает окно и его соседей. Зажги весь дом.
const X = (i) => 50 + ((i % 3) - 1) * 26, Y = (i) => 109 - Math.floor(i / 3) * 25.5, CROSS = (i) => [i, i % 3 > 0 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter((j) => j >= 0 && j < 9), K = [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5];
const turn = (s, i) => { for (const j of CROSS(i)) s.on[j] = 1 - s.on[j]; s.todo[i] = 1 - s.todo[i]; };
const deal = (s) => { s.k = K[Math.min(11, s.round)]; s.todo = [0, 0, 0, 0, 0, 0, 0, 0, 0]; if (s.round === 0) turn(s, 4); else for (let i = 0; i < s.k;) { const j = Math.floor(rand(9)); if (!s.todo[j] && !(i === 0 && s.was === j)) { turn(s, j); if (!i) s.was = j; i++; } } s.round++; s.moves = 0; s.end = 0; s.idle = 0; };
const lost = (s, m, r) => { if (m.r !== r) { m.r = r; m.k = (m.k ?? -1) + 1; } return s.id % 5 < 2 && m.k > 3 + (s.id % 7); };
game({
  id: 'ogni', lvl: 3, tag: 'think', touch: true, fam: 'switch', rest: 56,
  name: { ru: 'Все огни', en: 'Lights On' }, how: { ru: 'Тапай окна, чтобы зажёгся весь дом', en: 'Tap windows until the whole house is lit' },
  ink: ['#fff2c4', '#ffb640', '#4a5fc0', '#15183a'], sky: ['b70+dark50', 'b60+dark80'], music: 'night', goals: [9, 15, 22, 30, 39, 49, 60, 72],
  text: { ru: 'Тап по окну переключает его и окна рядом: сверху, снизу и по бокам. Зажги все девять окон. В начале хватает одного нажатия, надо только понять какого. Если думаешь долго, нужное окно тихонько подскажет себя.', en: 'Tapping a window switches it and the ones next to it: above, below and on both sides. Light up all nine windows. At first one tap is enough, you only need to work out which one. If you think for long, the right window gives you a quiet hint.' },
  start(s) { s.id = Math.floor(rand(9999)); s.round = 0; s.left = 1; s.was = 4; s.on = [1, 1, 1, 1, 1, 1, 1, 1, 1]; deal(s); s.l = s.on.map((v) => v * 0.98 + 0.01); s.press = -1; s.t = 0.001; },
  step(s, hand) {
    for (let i = 0; i < 9; i++) s.l[i] += (s.on[i] * 0.98 + 0.01 - s.l[i]) * 0.16; s.t *= 0.9; s.idle++; if (s.end) { if (--s.end === 0) { deal(s); fx('land', 50, 84); } return; }
    s.left -= (1 + s.score / 20) / 1750; if (s.left <= 0) { s.left = 0; s.dead = true; return; } if (!hand.tap) return; let i = -1; for (let j = 0; j < 9; j++) if (Math.abs(hand.x - X(j)) < 13 && Math.abs(hand.y - Y(j)) < 12.7) i = j; if (i < 0) return;
    turn(s, i); s.press = i; s.t = 1; s.moves++; s.idle = 0; fx('note', X(i), Y(i), s.on.reduce((a, v) => a + v, 0)); if (s.on.every((v) => v)) { const k = (s.k > 2 ? 2 : 1) + (s.moves <= s.k ? 1 : 0); s.score += k; s.left = Math.min(1, s.left + 0.3 + s.k * 0.06); s.end = 56; fx('coin', 50, 84, k); }
  },
  bot(s, m) { if (s.end) return null; let i = s.todo.indexOf(1); if (lost(s, m, s.round)) { i = (s.moves * 2 + 1) % 9; if (s.todo[i]) i = (i + 1) % 9; } return [X(i), Y(i)]; },
  win(p, x, y, l, i, t) {
    const z = 1 + t * 0.06, W = 18 * z, H = 19 * z; p.box(x, y - H / 2 - 1.2, W + 4, 2.6, 'b40+dark40', 1); p.box(x, y, W + 2, H + 2, 'b40+dark40', 2.4); p.box(x, y, W, H, 'b60+dark80', 1.6); if (l > 0.06) { p.box(x, y, W * (0.5 + 0.5 * l), H * (0.5 + 0.5 * l), l > 0.5 ? 'a' : 'a70+dark40', 1.6); if (l > 0.6) { p.dot(x, y + 3.4, 6 * l, 'a50'); const c = 'a80+dark60'; p.shape([x - 9, y + 9.4, x - 3.4, y + 9.4, x - 9, y - 1], 'a40'); p.shape([x + 9, y + 9.4, x + 3.4, y + 9.4, x + 9, y - 1], 'a40');
      if (i % 4 === 0) { p.dot(x + 2, y - 3.6, 3, c); p.box(x + 2, y - 7, 6, 5, c, 2); p.shape([x - 0.8, y - 2, x + 1.4, y - 1, x - 0.6, y + 1], c); p.shape([x + 4.8, y - 2, x + 2.6, y - 1, x + 4.6, y + 1], c); } else if (i % 4 === 1) { p.box(x - 1, y - 7.4, 5, 4, c, 1); for (const e of [-0.7, 0, 0.7]) p.line(x - 1, y - 5, x - 1 + e * 6, y + 0.6 - Math.abs(e) * 2, 1.5, c); } else if (i % 4 === 2) { p.dot(x, y - 2.4, 3, c); p.box(x, y - 7.6, 10, 5, c, 2.4); } } } p.box(x, y, 1.2, H, 'b40+dark40'); p.box(x, y + 2.6, W, 1.2, 'b40+dark40');
  },
  draw(s, p) {
    for (const [x, y, r] of [[10, 168, 0.8], [26, 184, 0.6], [34, 160, 0.5], [71, 188, 0.7], [94, 150, 0.6], [7, 140, 0.6], [60, 176, 0.5]]) p.dot(x, y, r, 'a30'); p.dot(85, 172, 9, 'a20'); p.dot(81.4, 174.6, 7.6, 'b60+dark80'); p.dot(10, 40, 26, 'b60+dark70'); p.dot(94, 36, 30, 'b60+dark70'); p.box(50, 6, 130, 62, 'b70+dark60');
    p.box(50, 149, 80, 4.6, 'b60+dark50', 2.3); p.box(10 + 40 * s.left, 149, 80 * s.left, 4.6, s.left < 0.25 ? 'a' : 'paper', 2.3);
    p.box(74, 134, 7, 15, 'a30+b50+dark40'); p.shape([2, 122, 98, 122, 84, 138, 16, 138], 'a40+b60+dark50'); p.box(50, 122, 98, 3, 'a40+b50+dark30', 1.5); p.box(50, 79, 86, 84, 'b60+dark30'); p.box(50, 38.4, 92, 4, 'b40+dark50', 1); const all = s.end > 0;
    for (let i = 0; i < 9; i++) this.win(p, X(i), Y(i), s.l[i], i, s.press === i ? s.t : 0); const hint = s.todo.indexOf(1); if (!all && hint >= 0 && (s.round < 3 ? s.idle > 50 : s.idle > 460)) p.ring(X(hint), Y(hint), 13.6 + sin(p.time * 3) * 0.8, 1.3, 'paper');
    for (const x of [6, 94]) { p.line(x, 34, x, 62, 1.4, 'b40+dark80'); p.dot(x, 64, 3, 'a70'); } const j = all ? Math.abs(sin((1 - s.end / 56) * 9.4)) * 8 : 0; p.box(50, 31.4, 16, 1.6, 'b50+dark80', 0.8); p.baton(50, 35 + j + 1, 3.8, all ? sin(p.time * 8) * 0.3 : 0);
  },
});
