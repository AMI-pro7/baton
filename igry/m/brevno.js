// Пополам: пила ездит над бревном, морковкой, батоном. Тапни над серединой, чтобы половинки вышли равными.
const hard = (s) => Math.min(1, s.score / 52), TOP = 124, LOW = 78, sq = (v) => v * v;
// половина высоты предмета в доле u от левого края: бревно, багет, морковка, огурец, арбуз
const PROF = [(u) => 10.5, (u) => 9 * Math.sqrt(Math.max(0.02, 1 - sq(sq(2 * u - 1)) * sq(2 * u - 1))), (u) => 1.6 + 10 * Math.sqrt(Math.min(1, u * 1.02)) * Math.sqrt(Math.max(0.1, 1 - Math.max(0, u - 0.9) * 8)), (u) => 8 * Math.sqrt(Math.max(0.03, 1 - sq(sq(2 * u - 1)))), (u) => 19 * Math.sqrt(Math.max(0.01, 1 - sq(2 * u - 1)))];
const OUT = ['a50+dark60', 'a60+dark10', 'a', 'b+dark20', 'b80+dark10'], IN = ['a20', 'paper', 'a40', 'b20', 'a+b0'], LEN = [70, 66, 62, 58, 46];
const next = (s) => { s.round++; s.kind = s.round < 2 ? 0 : s.round < 3 ? 1 : Math.floor(rand(5)); s.len = LEN[s.kind] * rand(0.86, 1.04); s.cx = s.round < 2 ? 50 : rand(42, 58); s.slide = 1; s.cut = 0; s.wait = 0; s.ok = 0; s.turn = 0; s.part = 0; s.v = mix(0.62, 1.65, hard(s)); };
game({
  id: 'brevno', lvl: 1, tag: 'tap', fam: 'half',
  name: { ru: 'Пополам', en: 'In Half' }, how: { ru: 'Тапни, чтобы распилить пополам', en: 'Tap to saw it exactly in half' },
  ink: ['#faf2e0', '#ea6f33', '#5c9468', '#35281e'], sky: ['a10', 'b10'], music: 'kitchen', goals: [7, 13, 20, 28, 37, 47, 59, 72],
  text: { ru: 'Пила ездит туда и обратно, а под ней лежит бревно, багет или морковка. Тапни, когда пила над серединой. Над половинками появятся проценты: ровно 50 на 50 даёт три очка. Слишком неровно, и теряешь одну жизнь из трёх.', en: 'The saw rides back and forth above a log, a loaf or a carrot. Tap when it is over the middle. The halves show their percentages: exactly 50 to 50 gives three points. Cut too unevenly and you lose one of three lives.' },
  start(s) { s.round = 0; s.miss = 0; s.x = 12.5; s.dir = 1; s.y = TOP; s.l = 50; next(s); },
  step(s, hand) {
    if (s.slide > 0) s.slide = Math.max(0, s.slide - 0.045);
    if (s.cut === 1) { s.y -= 5; if (s.y <= LOW) { s.cut = 2; this.judge(s); } return; }
    if (s.cut === 2) { s.part = Math.min(1, s.part + 0.05); s.y += (TOP - s.y) * 0.1; if (--s.wait <= 0) next(s); return; }
    s.y = TOP; s.x += s.v * s.dir; if (s.x > 90 && s.dir > 0 || s.x < 10 && s.dir < 0) { s.dir = -s.dir; if (++s.turn > 3) { fx('hit', s.x, TOP); if (++s.miss > 2) s.dead = true; s.turn = 0; } }
    if (hand.tap && s.slide < 0.1) { s.cut = 1; fx('jump', s.x, TOP); }
  },
  judge(s) {
    const u = (s.x - s.cx) / s.len + 0.5, off = Math.abs(u - 0.5), tol = mix(0.15, 0.06, hard(s)); s.l = clamp(Math.round(u * 100), 0, 100); s.wait = 54;
    if (off < tol) { const k = s.l === 50 ? 3 : off < 0.036 ? 2 : 1; s.ok = 1; s.score += k; fx(k > 1 ? 'coin' : 'land', s.x, 108, k); } else { fx(off < tol * 1.5 ? 'near' : 'hit', s.x, 108); if (++s.miss > 2) s.dead = true; }
  },
  bot(s) { return !s.cut && s.slide < 0.1 && Math.abs(s.x + s.v * s.dir - s.cx) <= s.v * 0.55; },
  piece(p, s, u0, u1, dx, a) {
    const k = s.kind, L = s.len, x0 = s.cx - L / 2 + s.slide * 110, mx = x0 + ((u0 + u1) / 2) * L, my = 62.5 + PROF[k](0.5), c = cos(a), n = sin(a), T = (x, y) => [mx + dx + (x - mx) * c - (y - my) * n, my + (x - mx) * n + (y - my) * c], f = PROF[k], top = [], bot = [];
    for (let i = 0; i <= 20; i++) { const u = u0 + (u1 - u0) * (0.5 - cos(i * 0.15708) / 2), h = f(u), x = x0 + u * L; top.push(...T(x, my + h)); bot.unshift(...T(x, my - h)); }
    p.shape([...T(x0 + u0 * L, my), ...top, ...bot], OUT[k]); const bar = (u, y, w, h, col, r = 0) => { if (u > u0 + 0.01 && u < u1 - 0.01) { const q = T(x0 + u * L, my + y); p.box(q[0], q[1], w, h, col, Math.min(w, h) / 2, a + r); } };
    if (k === 0) { for (const [u, y, w] of [[0.16, 5, 11], [0.36, -4, 14], [0.64, 4, 13], [0.84, -5, 10], [0.2, -6, 7], [0.78, 1, 8]]) bar(u, y, w, 1.3, 'a50+dark80'); }
    if (k === 1) for (const u of [0.14, 0.32, 0.5, 0.68, 0.86]) bar(u, 1.6, 3, 10, 'a30', -0.7);
    if (k === 2) { for (const [u, y] of [[0.24, 3], [0.42, -3], [0.6, 5], [0.78, -2]]) bar(u, y, 1, 6, 'a+dark20'); if (u1 > 0.99) for (const r of [-0.5, 0, 0.5]) { const q = T(x0 + L, my), e = T(x0 + L + 11 * cos(r), my + 11 * sin(r)); p.line(q[0], q[1], e[0], e[1], 3.4, 'b'); } }
    if (k === 3) for (const u of [0.2, 0.36, 0.52, 0.68, 0.84]) bar(u, 2, 5.4, 1.3, 'b50');
    if (k === 4) for (const u of [0.2, 0.35, 0.5, 0.65, 0.8]) bar(u, 0, 2.6, f(u) * 1.7, 'b+dark50');
    for (const u of [u0, u1]) if (u > 0.005 && u < 0.995) { const q = T(x0 + u * L, my), h = f(u) * 2; p.box(q[0], q[1], 4.4, h, k === 4 ? 'b30' : IN[k], 2.2, a); p.box(q[0], q[1], 2.4, h * 0.8, k === 4 ? 'a+dark0' : k ? 'paper' : 'a40', 1.2, a); } else if (k === 0) { const q = T(x0 + u * L, my); p.box(q[0], q[1], 7, 21, 'a30', 3.5, a); p.box(q[0], q[1], 4, 13, 'a50', 2, a); p.box(q[0], q[1], 1.6, 5, 'a80', 0.8, a); }
  },
  draw(s, p) {
    p.box(50, 138, 130, 4.4, 'dark60'); p.box(50, 140.4, 130, 1.4, 'dark40'); for (const [x, h, c] of [[10, 16, 'b30'], [22, 12, 'a20'], [84, 18, 'b30']]) p.box(x, 62 + h / 2, 9, h, c, 2);
    p.box(50, 14, 130, 96, 'a30+b10'); p.box(50, 60, 130, 5, 'a40+b20+dark10'); for (const y of [44, 27, 10]) p.box(50, y, 130, 1, 'a40+b20');
    if (s.cut < 2) { this.piece(p, s, 0, 1, 0, 0); if (s.round < 4) { const x = s.cx + s.slide * 110, h = PROF[s.kind](0.5); p.shape([x - 3.6, 71 + h * 2, x + 3.6, 71 + h * 2, x, 65 + h * 2], 'b'); p.box(x, 62.5 + h, 1.3, h * 2, 'paper', 0.6); } }
    else { const u = clamp((s.x - s.cx) / s.len + 0.5, 0, 1), e = s.part, d = e * 7; if (u > 0.01) this.piece(p, s, 0, u, -d, e * 0.07); if (u < 0.99) this.piece(p, s, u, 1, d, -e * 0.07); const c = s.ok ? 'b+dark10' : 'dark60', xl = clamp(s.x - 25, 12, 66), xr = clamp(s.x + 25, 34, 88); for (const [x, v] of [[xl, s.l], [xr, 100 - s.l]]) { p.box(x, 108, 20, 12, c, 5); p.num(x, 108, 6.6, v, 'paper'); } }
    if (s.cut < 1) for (let i = 0; i < 4; i++) p.box(s.x, 112 - i * 6.4, 0.9, 3.4, 'dark40', 0.4);
    p.box(s.x, (138 + s.y) / 2, 4, 138 - s.y, 'dark80'); p.box(s.x, 138, 17, 8, 'a', 3); p.star(s.x, s.y, 12, 16, 'dark60', -p.time * 2.4); p.dot(s.x, s.y, 9, 'dark30'); p.dot(s.x, s.y, 3, 'a');
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
