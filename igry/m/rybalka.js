// Рыбалка: рыба сначала трогает поплавок, потом утягивает. Тапни, когда утянула.
const hard = (s) => Math.min(1, s.score / 32), X = 62, SEA = 92, HOOK = 64;
game({
  id: 'rybalka', lvl: 1, tag: 'tap', fam: 'react',
  name: { ru: 'Рыбалка', en: 'Fishing' }, how: { ru: 'Поплавок утонул? Тапай!', en: 'The float goes under? Tap!' },
  ink: ['#fdf1dd', '#ef6239', '#2f8c9c', '#1d3342'], sky: ['a20', 'paper'], music: 'calm', goals: [4, 8, 13, 20, 28, 37, 47, 60],
  text: { ru: 'Рыба сначала только трогает крючок: поплавок чуть качается, тапать рано. Потом она отплывёт назад и бросится на наживку. Поплавок ушёл под воду: подсекай. Быстрая подсечка даёт два очка. Поспешил или зазевался, и рыба уплыла. Три упущенные рыбы, и пора домой.', en: 'At first a fish only nibbles: the float bobs a little, so do not tap yet. Then it backs away and darts at the bait. As soon as the float goes under, strike. A quick strike is worth two points. Too early or too late and the fish is gone. Lose three fish and it is time to go home.' },
  start(s) { s.pre = 0; s.n = 0; s.miss = 0; s.t = 0; s.got = []; s.pull = 0; this.next(s); },
  next(s) { const h = hard(s), d = s.n ? rand([-1, 1]) : 1, big = s.n > 2 && rand() < 0.3 ? 1 : 0; s.n++; s.f = { n: s.n, x: d > 0 ? -16 : 116, y: rand(38, 72), d, big }; s.ph = 0; s.k = 0; s.nib = 1 + Math.floor(rand(mix(1.4, 3.4, h))); s.dip = 0.01; s.win = Math.round(mix(64, big ? 9 : 11, h)); s.back = Math.round(mix(34, 20, h)); s.sp = mix(0.66, 1.7, h) * rand(0.9, 1.15); s.gap = 30; },
  lose(s, ph) { s.miss++; s.ph = ph; s.k = 0; fx('boom', X, SEA); if (s.miss > 2) s.dead = true; },
  step(s, hand) {
    const f = s.f; s.t++; s.k++; s.pull *= 0.9; for (const q of s.got) { q.t++; q.x = mix(X, 9, q.t / 40); q.y = mix(SEA, 104, q.t / 40) + sin((q.t / 40) * 3.1416) * 34; } s.got = s.got.filter((q) => q.t < 40);
    if (s.ph === 0) { const gx = X - f.d * 11, dx = gx - f.x; f.x += clamp(dx, -s.sp, s.sp); f.y += (HOOK - f.y) * 0.02; if (hand.tap && Math.abs(dx) < 16) { this.lose(s, 4); return; } if (Math.abs(dx) < 0.5) { s.ph = 1; s.k = 0; s.gap = Math.round(rand(26, 44)); } }
    else if (s.ph === 1) { f.y += (HOOK - f.y) * 0.1; const b = s.k < 14 ? sin((s.k / 14) * 3.1416) : 0; s.dip = b * mix(1.8, 3.2, hard(s)) + 0.01; f.x = X - f.d * (11 - b * 3.4); if (s.k === 2) fx('near', X, SEA); if (hand.tap) { this.lose(s, 4); return; } if (s.k >= s.gap) { s.k = 0; s.gap = Math.round(rand(20, mix(46, 28, hard(s)))); if (--s.nib <= 0) s.ph = 6; } }
    else if (s.ph === 6) { s.dip *= 0.8; const b = s.back, m = s.k < b ? 11 + 13 * sin((s.k / b) * 1.5708) : mix(24, 7.4, (s.k - b) / 11); f.x = X - f.d * m; if (hand.tap && s.k < b + 7) { this.lose(s, 4); return; } if (s.k >= b + 11 || hand.tap) { s.ph = 2; s.k = 0; s.pre = hand.tap ? 1 : 0; fx('hit', X, SEA); } }
    else if (s.ph === 2) { s.dip += (11 - s.dip) * 0.3; f.x = X - f.d * 7.4; f.y = HOOK - s.dip; if (hand.tap || s.pre) { s.pre = 0; const q = s.k < 19, v = (q ? 2 : 1) + f.big; s.score += v; fx('coin', X, SEA + 6, v); s.got.push({ n: f.n, x: X, y: SEA, t: 0, big: f.big }); s.pull = 1; s.ph = 3; s.k = 0; } else if (s.k > s.win) this.lose(s, 5); }
    else { s.dip *= 0.86; if (s.ph > 3) { f.x -= f.d * (s.ph === 4 ? 1.9 : 1.3); f.y -= 0.3; } if (s.k > (s.ph === 3 ? 26 : 50)) this.next(s); }
  },
  bot(s) { return s.ph === 2; },
  fish(p, x, y, d, big, c) { const k = big ? 1.45 : 1; p.shape([x - d * 6 * k, y, x - d * 11.5 * k, y + 4.4 * k, x - d * 11.5 * k, y - 4.4 * k], c); p.shape([x - d * 3 * k, y + 3 * k, x + d * 2 * k, y + 3 * k, x - d * 3 * k, y + 7 * k], c); p.box(x, y, 15 * k, 8.6 * k, c, 4.3 * k); p.ring(x + d * 0.6 * k, y, 3.6 * k, 0.9 * k, 'paper', 0.36, d > 0 ? -0.44 : 2.7); p.line(x - d * 3.4 * k, y - 0.6 * k, x - d * 0.6 * k, y - 0.6 * k, 0.8 * k, 'paper'); p.dot(x + d * 4.2 * k, y + 1.2 * k, 1.5 * k, 'paper'); p.dot(x + d * 4.5 * k, y + 1.2 * k, 0.8 * k, 'dark'); },
  draw(s, p) {
    p.dot(74, 128, 13, 'a40'); p.dot(14, 78, 40, 'b20'); p.dot(56, 70, 38, 'b30'); p.dot(98, 72, 42, 'b20'); p.box(50, SEA - 60, 130, 120, 'b50'); p.box(50, SEA - 84, 130, 120, 'b60'); p.box(50, SEA - 106, 130, 110, 'b80'); p.box(50, SEA - 0.5, 130, 1.4, 'paper');
    for (const [x, h] of [[88, 22], [94, 32], [82, 14], [8, 18], [14, 27]]) { const w = sin(p.time * 0.9 + x) * 2; p.line(x, 20, x + w * 0.4, 22 + h * 0.6, 2.8, 'b70+dark30'); p.line(x + w * 0.4, 22 + h * 0.6, x + w, 22 + h, 2.4, 'b70+dark30'); } p.box(50, -4, 130, 52, 'b70+dark40'); p.dot(30, 20, 9, 'b70+dark40'); p.dot(68, 19, 7, 'b70+dark40');
    for (const x of [4, 26]) p.box(x, 78, 4, 44, 'a20+dark60', 1); p.box(12, 97, 42, 5, 'a30+dark40', 1.4); p.box(12, 98.6, 42, 1.8, 'a30+dark20', 0.9);
    const y = SEA - s.dip, tip = [47, 132 + s.pull * 5 - s.dip * 0.3], f = s.f; p.line(25, 108, tip[0], tip[1], 1.7, 'dark'); p.line(tip[0], tip[1], X, y + 5, 0.5, 'dark70'); p.line(X, y - 3, X, HOOK + 3 - s.dip, 0.5, 'paper'); if (s.ph < 3 || s.ph === 6) { p.ring(X - 1.4, HOOK + 1.4 - s.dip, 2.4, 0.9, 'paper', 0.6, -1.2); p.dot(X - 2.6, HOOK - 0.4 - s.dip, 1.7, 'a60'); }
    if (s.ph !== 3) this.fish(p, f.x, f.y, s.ph === 4 || s.ph === 5 ? -f.d : f.d, f.big, f.big ? 'a' : 'a60');
    if (s.ph === 1 || s.ph === 2) { const r = s.ph === 2 ? 5 + Math.min(10, s.k * 0.5) : 5 + (s.k < 20 ? s.k * 0.2 : 0); p.box(X, SEA - 0.4, r * 2, 2.2, 'paper', 1.1); } p.box(X, y + 1, 4, 7, 'paper', 2); p.box(X, y + 3.2, 4, 4, 'a', 2); p.line(X, y + 5, X, y + 9, 0.9, 'dark');
    if (s.ph === 2 && hard(s) < 0.6) { const z = SEA + 21 + sin(s.k * 0.25) * 1; p.dot(X, z + 2, 9.4, 'paper'); p.box(X, z + 4, 3, 8, 'a', 1.5); p.dot(X, z - 3.4, 1.8, 'a'); }
    p.baton(19, 108 + s.pull * 2, 5.6, -0.12 + s.pull * 0.4); p.shape([4, 100, 14, 100, 15.4, 110, 2.6, 110], 'b70'); p.box(9, 110, 13.6, 2, 'dark70', 1);
    for (const q of s.got) this.fish(p, q.x, q.y, -1, q.big, q.big ? 'a' : 'a60');
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
