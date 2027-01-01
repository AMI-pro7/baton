// Барабан: круги сходятся к барабану, тапай в тот миг, когда круг ложится на край.
const hard = (s) => Math.min(1, s.score / 130), X = 50, Y = 92, R = 23, TUNE = [0, 2, 3, 2, 4, 3, 2, 1];
game({
  id: 'baraban', lvl: 1, tag: 'tap', fam: 'beat',
  name: { ru: 'Барабан', en: 'Drum' }, how: { ru: 'Тапай, когда круг дошёл до барабана', en: 'Tap when the ring meets the drum' },
  ink: ['#fdefdc', '#ff8b3d', '#5f45ad', '#21173b'], sky: ['b90+dark10', 'b80'], music: 'dance', goals: [8, 18, 30, 46, 64, 86, 112, 142],
  text: { ru: 'К барабану один за другим сходятся круги. Ударь точно тогда, когда круг ляжет на край. Семь точных ударов подряд дают пять очков сверху и возвращают потерянную жизнь. Дальше ритм ускоряется, и появляются двойные удары.', en: 'Rings close in on the drum one after another. Hit it exactly when a ring lands on the rim. Seven precise hits in a row give five extra points and bring back a lost life. Later the rhythm gets faster and double beats appear.' },
  start(s) { s.n = 0; s.miss = 0; s.q = []; s.t = 20; s.hit = 0; s.side = 0; s.row = 0; s.bad = 0; s.half = 0; },
  step(s, hand) {
    const h = hard(s), w = mix(15, 7.5, h); s.hit *= 0.86; s.bad *= 0.93;
    if (--s.t <= 0) { const b = Math.round(mix(66, 33, h)); s.n++; s.q.push({ n: s.n, t: Math.round(mix(125, 84, h)), got: 0, f: 0 }); if (s.half) { s.half = 0; s.t = Math.round(b * 0.5) + b; } else if (s.n > 14 && s.n % 4 === 3 && rand() < mix(0.35, 0.8, h)) { s.half = 1; s.t = Math.round(b * 0.5); } else s.t = s.n < 4 ? 112 : b; }
    const lose = () => { s.row = 0; s.bad = 1; fx('hit', X, Y - 12); if (++s.miss > 2) s.dead = true; };
    for (const q of s.q) { q.t--; if (q.got) q.f += 0.09; else if (q.t < -w) { q.got = 2; lose(); } }
    if (hand.tap && !s.dead) {
      s.hit = 1; s.side = 1 - s.side; const q = s.q.find((z) => !z.got);
      if (q && Math.abs(q.t) <= w) { q.got = 1; s.score++; if (Math.abs(q.t) <= 5) s.row++; else s.row = Math.max(0, s.row - 2); fx('note', X, 90, TUNE[q.n % 8] + (s.row > 3 ? 4 : 2)); if (s.row >= 7) { s.row = 0; s.score += 5; s.miss = Math.max(0, s.miss - 1); fx('coin', X, Y + 34, 5); } }
      else if (q && q.t < w * 2.2) { q.got = 2; fx('near', X, Y + 30); lose(); }
    }
    s.q = s.q.filter((q) => q.f < 1);
  },
  bot(s) { const q = s.q.find((z) => !z.got); return !!q && q.t <= 1; },
  draw(s, p) {
    p.dot(X, Y, 74, 'b70'); p.dot(X, Y, 50, 'b60'); p.box(50, -12, 130, 20, 'b+dark40');
    for (const q of s.q) { if (q.got === 1) { p.ring(X, Y, R + q.f * 15, 3.4 * (1 - q.f), 'a50'); continue; } if (q.got) { p.ring(X, Y, R - 2 - q.f * 8, 2.6 * (1 - q.f), 'dark60'); continue; } const r = R + Math.max(0, q.t) * 0.41, k = clamp(1 - q.t / 100, 0.15, 1); p.ring(X, Y, r + 1.8, 2.2 + k * 1.6, 'a' + Math.round(30 + k * 70)); }
    p.dot(X + 1.5, Y - 3.5, R + 2, 'b+dark50'); p.dot(X, Y, R + 1, 'a+dark30'); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.39; p.box(X + cos(a) * (R - 0.6), Y + sin(a) * (R - 0.6), 4.4, 3, 'paper', 1, a); }
    p.dot(X, Y, R - 2.4, s.bad > 0.3 ? 'dark20' : 'paper'); p.dot(X, Y, R - 6, s.hit > 0.05 ? 'a' + Math.round(10 + s.hit * 50) : 'a10');
    for (let i = 0; i < 7; i++) { const a = 1.5708 - (i - 3) * 0.24; p.dot(X + cos(a) * 15, Y + sin(a) * 15, 1.5, i < s.row ? 'a' : 'dark20'); }
    p.baton(X, Y - 1, 5 + s.hit * 1.6, 0.4 + s.side * 0.7 - 0.35);
    for (const k of [-1, 1]) { const on = (k > 0) === (s.side > 0) ? s.hit : 0, tx = X + k * mix(22, 10, on), ty = Y - mix(26, 9, on), bx = X + k * 46, by = 30; p.line(bx + 1, by - 2, tx + 1, ty - 2, 3, 'b+dark40'); p.line(bx, by, tx, ty, 3, 'a20+b10'); p.dot(tx, ty, 3.3, 'paper'); p.dot(bx, by, 6.4, 'b90+dark30'); p.dot(bx - k * 1.5, by + 2, 4.6, 'a40'); }
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'b+dark30');
  },
});
