// Роллы: рулет едет под ножом. Коснись, когда метка под лезвием, и на тарелку упадёт ролл.
const hard = (s) => Math.min(1, s.score / 60), X = 50, Y = 101, vel = (s) => mix(0.42, 0.92, hard(s)), tol = (s) => mix(15, 7, hard(s)) * vel(s), PL = [[30, 58], [50, 58], [70, 58], [30, 41], [50, 41], [70, 41]];
game({
  id: 'sushi', lvl: 1, tag: 'tap', fam: 'cut',
  name: { ru: 'Роллы', en: 'Sushi Roll' }, how: { ru: 'Режь, когда метка под ножом', en: 'Cut when the mark is under the knife' },
  ink: ['#f8f7ef', '#ff7a59', '#4a9d86', '#22332f'], sky: ['b20', 'b10'], music: 'kitchen', goals: [8, 18, 32, 50, 72, 98, 128, 162],
  text: { ru: 'Длинный рулет едет под ножом. Коснись экрана, когда белая метка окажется под лезвием: отрежется ровный ролл и ляжет на тарелку. Точный разрез стоит два очка, полная тарелка ещё три. Разрез мимо метки или пропущенная метка отнимает попытку.', en: 'A long roll slides under the knife. Tap when a white mark is right below the blade: a neat piece comes off and lands on the plate. A precise cut is worth two points and a full plate three more. Cutting beside the mark or letting one slip by costs a try.' },
  start(s) { s.miss = 0; s.n = 0; s.k = 0; s.cut = 0; s.safe = 0; s.off = 0; s.age = 0; s.fly = []; this.roll(s); },
  roll(s) { const h = hard(s), m = []; let x = 0; const c = Math.round(mix(3, 6, h)); for (let i = 0; i < c; i++) { x += i ? rand(mix(25, 15, h), mix(28, 26, h)) : 15; m.push({ n: ++s.n, x, k: 0 }); } s.l = s.age ? 112 : 88; s.m = m; s.len = x + 15; s.id = ++s.n; },
  step(s, hand) {
    s.age++; if (s.cut > 0) s.cut--; if (s.safe > 0) s.safe--; if (s.off) { s.off++; if (s.off > 36) { s.off = 0; s.k = 0; } } s.l -= vel(s); if (s.l + s.len < -14) this.roll(s);
    for (const f of s.fly) { f.t += 0.05; if (f.t >= 1) { f.d = 1; s.k++; if (s.k === 6) { s.score += 3; s.off = 1; fx('coin', 50, 62, 3); } } } s.fly = s.fly.filter((f) => !f.d);
    const T = tol(s), lose = (x) => { if (s.safe) return; s.miss++; s.safe = 125; fx('hit', x, Y); if (s.miss > 2) s.dead = true; };
    for (const q of s.m) if (!q.k && s.l + q.x < X - T) { q.k = 3; lose(s.l + q.x); } if (s.dead || !hand.tap || s.cut > 6) return; s.cut = 16;
    let b = null; for (const q of s.m) if (!q.k && (!b || Math.abs(s.l + q.x - X) < Math.abs(s.l + b.x - X))) b = q; const d = b ? Math.abs(s.l + b.x - X) : 99;
    if (d <= T) { const clean = d < T * 0.42; b.k = 1; s.score += clean ? 2 : 1; fx(clean ? 'coin' : 'land', X, Y + 4, clean ? 2 : 1); s.fly.push({ n: ++s.n, t: 0.01, to: (s.k + s.fly.length) % 6, c: 0, d: 0 }); }
    else if (s.l < X - 1 && s.l + s.len > X + 1) { if (b && d < T * 2.2) { b.k = 2; } lose(X); } else fx('hit', X, Y - 10);
  },
  bot(s) { const v = vel(s), T = tol(s); return s.cut < 6 && s.m.some((q) => !q.k && s.l + q.x < X + T * 0.35 && s.l + q.x > X - T * 0.9); },
  maki(p, x, y, r) { p.dot(x + 0.5, y - 1.2, r, 'dark20'); p.dot(x, y, r, 'dark'); p.dot(x, y, r * 0.84, 'paper'); p.box(x - r * 0.14, y + r * 0.1, r * 0.62, r * 0.5, 'a', r * 0.16, 0.2); p.box(x + r * 0.3, y - r * 0.16, r * 0.34, r * 0.5, 'b', r * 0.12, 0.2); },
  draw(s, p) {
    p.box(50, 150, 130, 110, 'b10'); p.box(50, 184, 130, 3, 'dark60'); for (let i = 0; i < 4; i++) { const x = 11 + i * 26, l = i === 0 || i === 3 ? 44 : 20; p.box(x, 183 - l / 2, 24.4, l, 'b60', 1.5); if (l > 30) { p.dot(x, 151, 6.6, 'paper'); p.dot(x, 151, 3, 'b60'); } } p.box(50, 50, 130, 145, 'a20'); p.box(50, 122.4, 130, 2.4, 'a40'); p.box(50, 10, 130, 66, 'a30');
    p.box(50, 85, 112, 6, 'dark20', 2); p.box(50, 88, 112, 6, 'a40+b30+dark10', 2); p.box(50, 91.4, 112, 2.6, 'a30+b20', 1.2);
    const cutAt = s.m.map((q) => q.k === 1 || q.k === 2); let x0 = 0; const N = s.m.length, sh = (i) => { let c = 0; for (let j = i; j < N; j++) if (cutAt[j]) c++; return -c * 3.2; };
    p.box(s.l + s.len / 2 + sh(0) / 2, 91.5, s.len - sh(0) + 2, 3, 'dark30', 1.5);
    for (let i = 0; i <= N; i++) { const x1 = i < N ? s.m[i].x : s.len, a = s.l + x0 + sh(i), b = s.l + x1 + sh(i), L = i > 0 && cutAt[i - 1], Q = i < N && cutAt[i], w = b - a; p.box((a + b) / 2, Y, w, 19, 'dark', i === 0 || L ? 3 : 0); if (i > 0 && !L) p.box(a + 2, Y, 5, 19, 'dark'); if (i < N && !Q) p.box(b - 2, Y, 5, 19, 'dark'); p.box((a + b) / 2, Y + 5.6, Math.max(1, w - 4), 2.2, 'dark70', 1.1); if (Q || i === N) { p.box(b - 0.4, Y, 4.6, 18, 'paper', 2.3); p.box(b - 0.2, Y, 2.4, 8, 'a', 1.2); } x0 = x1; }
    for (const [i, q] of s.m.entries()) { if (q.k) continue; const x = s.l + q.x + sh(i); p.box(x, Y, 2, 19, 'paper'); p.line(x, Y + 9, x, Y + 15, 1, 'dark60'); p.dot(x, Y + 16, 2.5, 'a'); }
    const d = s.cut > 9 ? (16 - s.cut) / 7 : s.cut / 9, y = 116 - clamp(d, 0, 1) * 23; if (d <= 0) p.line(X, y - 2, X, Y - 8, 0.9, 'a80'); p.shape([X - 3.2, y + 22, X + 3.2, y + 22, X + 3.2, y + 5, X, y - 1, X - 3.2, y + 5], 'dark50'); p.shape([X - 2.3, y + 22, X + 2.3, y + 22, X + 2.3, y + 5.4, X, y + 0.8, X - 2.3, y + 5.4], 'b10'); p.shape([X, y + 22, X + 2.3, y + 22, X + 2.3, y + 5.4, X, y + 0.8], 'b30'); p.box(X, y + 23, 8.4, 3, 'dark60', 1); p.box(X, y + 33, 7.4, 20, 'dark', 3); p.dot(X, y + 29, 1, 'b40'); p.dot(X, y + 37, 1, 'b40');
    const o = s.off ? s.off * s.off * 0.13 : 0; p.box(50 + o + 1, 47, 74, 40, 'dark20', 12); p.box(50 + o, 48.6, 74, 40, 'paper', 12); p.box(50 + o, 48.6, 67, 33, 'b20', 9); for (const [i, [x, y]] of PL.entries()) { if (i < s.k) this.maki(p, x + o, y - 0.6, 7.6); else p.ring(x + o, y - 0.6, 7, 0.9, 'b40'); }
    for (const f of s.fly) { const [x, yy] = PL[f.to], h = f.t * (1 - f.t) * 4; this.maki(p, mix(X - 7, x, f.t), mix(Y, yy - 0.6, f.t) + h * 9, 7.6 + h * 1.6); }
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
