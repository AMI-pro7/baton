// Груша: боксёрские груши качаются слева и справа. Касайся той стороны, откуда летит груша.
const hard = (s) => Math.min(1, s.score / 90), L = 112, PY = 202, HIT = 0.143, px = (d) => 50 + d * 34, at = (q) => [px(q.d) - q.d * sin(q.a) * L, PY - cos(q.a) * L];
game({
  id: 'grusha', lvl: 1, tag: 'tap', touch: true, fam: 'punch', rest: 9,
  name: { ru: 'Груша', en: 'Punching Bag' }, how: { ru: 'Груша летит слева? Бей слева', en: 'Bag from the left? Punch left' },
  ink: ['#f8f1ea', '#ea4a3d', '#6f73ba', '#2a2638'], sky: ['b20', 'b10'], music: 'march', goals: [6, 13, 22, 33, 46, 62, 80, 102],
  text: { ru: 'По бокам висят две груши. Одна отходит назад и краснеет, значит, сейчас прилетит: касайся этой стороны экрана, и батон отобьёт её перчаткой. Чем ближе подпустишь грушу, тем точнее удар, точный даёт два очка. Три пропущенных удара, и тренировка окончена.', en: 'Two bags hang on the sides. When one pulls back and turns red it is about to swing in: touch that side and the loaf punches it away. The closer you let it come, the cleaner the punch, and a clean one gives two points. Take three knocks and the training is over.' },
  start(s) { s.t = 0; s.n = 0; s.miss = 0; s.row = 0; s.q = [-1, 1].map((d) => ({ n: d + 2, d, a: 0.01, st: 0, k: 0, F: 80, W: 40 })); s.next = 40; s.p = 0; s.pd = 1; s.reach = 0.01; s.bump = 0.01; s.bd = 1; s.last = 1; },
  step(s, hand) {
    const h = hard(s); s.t++; s.bump *= 0.93; s.reach += ((s.p > 4 ? 1 : 0) - s.reach) * 0.4; if (s.p) s.p--; if (hand.tap && s.p < 5) { s.p = 20; s.pd = hand.x < 50 ? -1 : 1; fx('jump', 50 + s.pd * 20, 92); }
    if (--s.next <= 0) { const d = rand() < 0.38 ? s.last : -s.last, q = s.q.find((z) => z.d === d && !z.st) ?? s.q.find((z) => !z.st); if (q) { s.last = q.d; q.st = 1; q.k = 0; q.W = Math.round(mix(44, 20, h)); q.F = Math.round(mix(84, 34, h) * rand(0.92, 1.12)); } s.next = Math.round(mix(138, 46, h) * rand(0.85, 1.15)); }
    for (const q of s.q) {
      if (q.st === 0) q.a += (0.01 + sin(s.t * 0.03 + q.d) * 0.012 - q.a) * 0.1; else if (q.st === 1) { q.a += (-0.105 - q.a) * 0.1; if (++q.k >= q.W) { q.st = 2; q.k = 0; q.z = q.a; } }
      else if (q.st === 2) { const u = ++q.k / q.F; q.a = mix(q.z, HIT, u * u * (1.6 - 0.6 * u)); const gap = (HIT - q.a) * L; if (s.p > 3 && s.pd === q.d && gap < 17) { const c = gap < 9; q.st = 3; q.k = 0; s.row = c ? s.row + 1 : 0; s.score += c ? 2 : 1; const [x, y] = at(q); fx(c ? 'coin' : 'note', x, y, c ? 2 : 1); if (s.row > 2) fx('land', x, y - 8, s.row); s.p = 8; } else if (u >= 1) { q.st = 3; q.k = 0; s.bump = 1; s.bd = -q.d; s.row = 0; fx('hit', 50 + q.d * 10, 88); if (s.t > 540 && ++s.miss > 2) s.dead = true; } }
      else { q.a += (-0.24 - q.a) * 0.16; if (++q.k > 22) q.st = 0; }
    }
  },
  bot(s) { const q = s.q.filter((z) => z.st === 2).sort((a, b) => b.a - a.a)[0]; return q && !s.p && (HIT - q.a) * L < 7.5 ? [50 + q.d * 26, 84] : null; },
  draw(s, p) {
    for (const x of [20, 50, 80]) { p.box(x, 128, 25, 48, 'paper', 12.5); p.box(x, 128, 21, 44, 'b30', 10.5); p.box(x, 130, 1.3, 44, 'paper'); p.box(x, 124, 21, 1.3, 'paper'); } p.box(50, 71, 130, 46, 'b20'); p.box(50, 94, 130, 2.2, 'b40'); p.box(50, 12, 130, 74, 'a20+b20'); p.box(50, 48.4, 130, 1.8, 'b50'); p.box(50, 40, 66, 9, 'a30+b20', 4.5); p.box(50, 197, 130, 8, 'dark60');
    const X = 50 + s.bd * s.bump * 7, lean = -s.bd * s.bump * 0.5, r = s.reach; p.box(50, 42.4, 26, 3, 'dark30', 1.5); if (!s.dead) for (const e of [-1, 1]) { p.line(50 + e * 4, 58, 50 + e * 7, 46, 4, 'dark'); p.line(50 + e * 6, 45, 50 + e * 10.4, 45, 3.8, 'a'); } p.baton(X, 72, 10.6, lean); if (!s.dead) p.box(X - sin(lean) * 9, 72 + 8, 20.6, 3.6, 'a', 1.4, lean);
    if (!s.dead) for (const e of [-1, 1]) { const k = s.pd === e ? r : 0, gx = X + e * mix(13, 23, k), gy = mix(80, 91, k); p.line(X + e * 8, 74, gx, gy, 3.4, 'dark'); p.dot(gx, gy, 6.4, 'dark'); p.dot(gx, gy, 5.5, 'a'); p.dot(gx - e * 1.6, gy + 1.8, 1.5, 'a40'); p.box(gx - e * 4.4, gy - 3, 4, 5.4, 'paper', 1.2, e * 0.8); }
    for (const q of s.q) { const [x, y] = at(q), a = q.d * q.a, hot = q.st === 1 || q.st === 2, c = (u, v) => [x + cos(a) * u - sin(-a) * v, y + cos(a) * v + sin(-a) * u], n = c(0, 19); p.line(px(q.d), PY, n[0], n[1], 1.3, 'dark'); const m = (v, w, H, k, o) => { const z = c(0, v); p.box(z[0], z[1], w, H, k, o, -a); }; m(0, 20, 38, 'dark', 8); m(0, 18.2, 36.2, hot ? 'a' : 'b70', 7.2); m(9, 18.2, 3, 'paper', 0.4); m(-9, 18.2, 3, hot ? 'a60+dark20' : 'b+dark20', 0.4); const g = c(-5.4, 0); p.box(g[0], g[1], 2, 12, hot ? 'a40' : 'b30', 1, -a); }
    p.box(88, 172, 23, 8.4, 'paper', 4.2); for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 172, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
