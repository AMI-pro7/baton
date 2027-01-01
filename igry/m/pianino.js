// Пианино: плитки падают по четырём дорожкам, нажимай нижнюю, и звучит мелодия.
const hard = (s) => Math.min(1, s.score / 90), TUNE = [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 3, 3, 2, 1, 0, 1, 2, 2, 2, 2, 1, 1, 2, 1, 0], X = (c) => 12.5 + c * 25;
game({
  id: 'pianino', lvl: 2, tag: 'tap', touch: true, fam: 'tiles', rest: 9,
  name: { ru: 'Пианино', en: 'Piano' }, how: { ru: 'Нажимай яркую плитку, пока не упала', en: 'Tap the bright tile before it lands' },
  ink: ['#f7f1e6', '#ff6f5e', '#4a5a96', '#1c2036'], sky: ['b60', 'b90'], music: 'calm', goals: [6, 14, 24, 37, 54, 75, 100, 130],
  text: { ru: 'Плитки падают по четырём дорожкам. Нажимай их по порядку, начиная с нижней: каждая плитка это нота, и вместе получается старая песенка. Десять верных подряд дают три очка сверху. Не та дорожка или упавшая плитка отнимают жизнь.', en: 'Tiles fall down four lanes. Tap them in order, lowest first: every tile is a note and together they play an old tune. Ten right in a row give three extra points. A wrong lane or a tile that lands costs a life.' },
  start(s) { s.n = 0; s.miss = 0; s.k = []; s.gap = 0; s.sh = 1; s.row = 0; s.bx = 50; s.to = 50; s.hop = 0; s.key = -1; s.lit = 0; s.sorry = 0; },
  step(s, hand) {
    const h = hard(s), v = mix(0.56, 1.75, h); s.lit *= 0.9; s.hop *= 0.88; s.bx += (s.to - s.bx) * 0.25; if (s.sorry > 0) { s.sorry--; return; }
    s.gap -= v; if (s.gap <= 0) { const t = TUNE[s.n % 26]; if (s.n % 13 === 0 && s.n) s.sh = Math.floor(rand(4)); s.k.push({ n: ++s.n, c: (t + s.sh) % 4, t, y: 178.5, got: 0 }); s.gap = mix(54, 42, h); }
    for (const q of s.k) q.y -= v; const q = s.k.find((z) => !z.got);
    const lose = (c) => { s.row = 0; fx('hit', X(c), 56); if (++s.miss > 2) s.dead = true; else { s.sorry = 26; for (const z of s.k) if (!z.got && z.y < 92) z.got = 2; } };
    if (q && q.y < 50) { q.got = 2; lose(q.c); return; }
    if (hand.tap && q && q.y < 158) { const c = clamp(Math.floor(hand.x / 25), 0, 3); s.key = c; s.lit = 1; s.to = X(c); s.hop = 1; if (c === q.c) { q.got = 1; s.score++; s.row++; fx('note', X(c), 50, q.t + 3); if (s.row % 10 === 0) { s.score += 3; fx('coin', X(c), 76, 3); } } else lose(c); }
    s.k = s.k.filter((z) => z.y > 20);
  },
  bot(s) { const q = s.k.find((z) => !z.got); return q && !s.sorry && q.y < 142 ? [X(q.c), q.y] : null; },
  draw(s, p) {
    for (let i = 0; i < 4; i++) p.box(X(i), 100, 24, 260, i % 2 ? 'b70' : 'b80'); if (s.lit > 0.05 && s.key >= 0) p.box(X(s.key), 100, 24, 260, 'b' + Math.round(75 - s.lit * 20));
    const first = s.k.find((z) => !z.got);
    for (const q of s.k) { const x = X(q.c), me = q === first; if (q.got === 1) { p.box(x, q.y, 21, 27, 'b60', 4); continue; } p.box(x, q.y - 1.6, 21, 27, 'b+dark40', 4); p.box(x, q.y, 21, 27, q.got ? 'dark60' : me ? 'a' : 'paper', 4); p.box(x, q.y + 9, 15, 2.2, me ? 'a50' : 'dark10', 1.1); p.dot(x - 1.6, q.y - 4, 2.7, me ? 'paper' : 'b60'); p.line(x + 0.6, q.y - 4, x + 0.6, q.y + 3.6, 0.9, me ? 'paper' : 'b60'); p.line(x + 0.6, q.y + 3.6, x + 3.4, q.y + 1.8, 0.9, me ? 'paper' : 'b60'); }
    p.box(50, 184, 130, 46, 'b+dark60'); p.box(50, 160, 130, 2.4, 'a');
    p.box(50, 39, 130, 7, 'dark'); p.box(50, 41.6, 130, 1.6, 'a'); p.box(50, 8, 130, 56, 'dark');
    for (let i = 0; i < 4; i++) { const on = s.key === i ? s.lit : 0; p.box(X(i), 9 - on * 1.6, 24.2, 54, 'dark20', 2.4); p.box(X(i), 10.6 - on * 1.6, 24.2, 51, on > 0.06 ? 'a' + Math.round(on * 60) : 'paper', 2.4); } for (const x of [25, 50, 75]) { p.box(x, 23, 12, 26, 'dark', 2); p.box(x, 24, 8.6, 20, 'dark80', 1.6); }
    p.baton(s.bx, 47 + s.hop * 6, 4.4, 1.5708 + s.hop * 0.3);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'b60+dark20');
  },
});
