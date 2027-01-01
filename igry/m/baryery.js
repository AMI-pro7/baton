// Барьеры: чем дольше держишь, тем длиннее прыжок. Приземлись на мат за барьером.
const hard = (s) => Math.min(1, s.score / 60), X = 24, L = 56, UP = 1.75, GR = 0.1, MAX = 25, GAP = 7.5, TALL = 10;
const air = (h) => h + (UP + Math.sqrt(UP * UP + 2 * GR * UP * h)) / GR; // шагов в воздухе, если держать h
const add = (s) => { const h = hard(s), v = mix(0.74, 1.24, h), c = s.n < 2 ? 1 : 1 + Math.floor(rand(1 + (mix(13, 33, h) * v) / GAP)); const x = s.end + v * rand(mix(95, 58, h), mix(130, 92, h)), e = x + (c - 1) * GAP; s.b.push({ n: ++s.n, x, c, e, m: e + 7, w: mix(26, 15, h) * (v / 0.9), got: 0, f: 0 }); s.end = e + 7 + mix(26, 15, h); };
game({
  id: 'baryery', lvl: 2, tag: 'hold', hold: true, fam: 'longjump',
  name: { ru: 'Барьеры', en: 'Hurdles' }, how: { ru: 'Держи дольше: прыжок длиннее', en: 'Hold longer to jump further' },
  ink: ['#f8f2e6', '#e8573a', '#4d87c7', '#27304a'], sky: ['b10', 'b40'], music: 'run', goals: [7, 14, 22, 32, 44, 58, 74, 92],
  text: { ru: 'Батон бежит сам, а ты решаешь, какой будет прыжок. Коротко коснулся: прыжок короткий, подержал: длинный. Перед одним барьером хватит касания, перед тремя держи дольше. Сел точно на светлый мат за барьером: два очка вместо одного. Три сбитых барьера, и забег окончен.', en: 'The loaf runs by itself and you choose the jump. A quick touch gives a short hop, a longer hold gives a long leap. One hurdle needs just a touch, three in a row need a longer hold. Land on the pale mat behind them for two points instead of one. Knock down three and the race is over.' },
  start(s) { s.n = 0; s.x = 0.01; s.h = 0; s.v = 0; s.up = 0; s.lock = 0; s.sp = 0.74; s.miss = 0; s.hurt = 0; s.sq = 0.01; s.leg = 0; s.b = []; s.end = 60; for (let i = 0; i < 3; i++) add(s); },
  step(s, hand) {
    const to = mix(0.74, 1.24, hard(s)) * (s.hurt > 24 ? 0.5 : 1); s.sp += (to - s.sp) * 0.05; s.x += s.sp; s.leg += s.sp * 0.3; s.sq *= 0.84; if (s.hurt) s.hurt--; if (!hand.down) s.lock = 0; const me = s.x + X;
    if (hand.down && !s.lock && s.h <= 0) { s.lock = 1; s.h = 0.01; s.v = UP; s.up = MAX; fx('jump', X, L); }
    if (s.h > 0) { if (s.up > 0 && hand.down) s.up--; else { s.up = 0; s.v -= GR; } s.h += s.v; if (s.h <= 0) { s.h = 0; s.v = 0; s.sq = 1; const q = s.b.find((b) => b.got === 1); if (q) { q.got = 2; const c = me > q.m - 2 && me < q.m + q.w + 2; s.score += c ? 2 : 1; fx(c ? 'coin' : 'note', X, L + 4, c ? 2 : 1); } else fx('land', X, L); } }
    for (const b of s.b) { if (b.f) b.f++; if (b.got) continue; if (!s.hurt && me > b.x - 3 && me < b.e + 3 && s.h < TALL) { b.got = 3; b.f = 1; s.miss++; s.hurt = 76; fx('boom', X + 3, L + 8); if (s.miss > 2) s.dead = true; } else if (me > b.e + 3) { b.got = 1; if (s.h < TALL + 3) fx('near', X, L + s.h); } }
    while (s.b.length && s.b[0].m + s.b[0].w < s.x - 20) s.b.shift(); while (s.end < s.x + 150) add(s);
  },
  bot(s, m) { const me = s.x + X, b = s.b.find((q) => !q.got); if (s.h > 0) return m.h > 0 && MAX - s.up < m.h; if (!b || s.lock || s.hurt > 30) return false; if (b.x - me > s.sp * 17 + 3) return false; const need = (b.m + b.w / 2 - me) / s.sp; m.h = 2; while (m.h < MAX && air(m.h) < need) m.h++; return true; },
  draw(s, p) {
    const o = (k, w, i, m = 4) => { const v = i * w - s.x * k; return v - Math.floor(v / (w * m)) * w * m - w; }; for (let i = 0; i < 4; i++) { const x = o(0.05, 50, i); p.dot(x, 146, 6, 'paper'); p.dot(x + 8, 148, 8, 'paper'); p.dot(x + 17, 146, 6, 'paper'); } p.box(50, 96, 130, 44, 'b30'); p.box(50, 102, 130, 9, 'b20'); p.box(50, 90, 130, 9, 'b20'); p.box(50, 117.6, 130, 2.4, 'b60'); for (let i = 0; i < 5; i++) { const x = o(0.18, 30, i, 5); p.line(x, 117, x, 134, 1, 'dark60'); p.shape([x, 134, x, 126, x + 10, 130], i % 2 ? 'a' : 'b'); } for (let i = 0; i < 5; i++) { const x = o(0.3, 30, i, 5); p.dot(x, 72, 9, 'b60'); p.dot(x + 12, 70, 7, 'b60'); }
    p.box(50, 69, 130, 8, 'b70'); p.box(50, 14, 130, 104, 'a60'); p.box(50, 64.6, 130, 1.8, 'paper'); p.box(50, 41, 130, 1.2, 'a30'); p.box(50, 20, 130, 1.4, 'a30'); p.box(50, -2, 130, 1.4, 'a30');
    for (const b of s.b) { const m = b.m - s.x, hot = b.got === 2; p.shape([m, L - 1.6, m + b.w, L - 1.6, m + b.w - 2.4, L - 7, m - 2.4, L - 7], hot ? 'b40' : 'paper'); p.shape([m + b.w * 0.34, L - 1.6, m + b.w * 0.66, L - 1.6, m + b.w * 0.66 - 2.4, L - 7, m + b.w * 0.34 - 2.4, L - 7], hot ? 'b60' : 'b20');
      for (let i = 0; i < b.c; i++) { const x = b.x + i * GAP - s.x, a = b.f ? Math.min(1.45, b.f * 0.07) : 0, c = sin(a + 1.5708), z = sin(a), at = (u, v) => [x + u * c + v * z, L - 4 + v * c - u * z], l = (q, w, k) => { const A = at(q[0], q[1]), B = at(q[2], q[3]); p.line(A[0], A[1], B[0], B[1], w, k); }; p.box(x + 1, L - 5, 8, 2, 'dark20', 1); l([-3, 0, 2.6, 0], 1.8, 'dark'); l([0, 0, 0, 13], 1.8, 'dark'); l([-1.6, 12.4, 1.8, 12.4], 4.4, 'dark'); l([-1.4, 12.4, 1.6, 12.4], 3, b.got === 3 ? 'dark40' : 'paper'); l([0.1, 12.4, 0.3, 12.4], 3, 'b'); } }
    const g = s.h <= 0, y = L - 2 + s.h, a = s.hurt > 28 ? (76 - s.hurt) * 0.131 : g ? sin(s.leg) * 0.08 - 0.16 : clamp(s.v * 0.12 - 0.2, -0.6, 0.3), b = g ? Math.abs(sin(s.leg)) * 1.4 : 0; p.box(X, L - 4, 13 - s.h * 0.1, 2.2, 'dark30', 1.1);
    for (const e of [0, 3.1416]) { const u = g ? sin(s.leg + e) * 4.6 : e ? -5 : 5.4, v = g ? Math.max(0, sin(s.leg + e + 1.57)) * 2.4 : e ? 2 : 4; p.line(X, y + 4 + b, X + u, y - 1 + v, 2, 'dark'); p.line(X + u, y - 1 + v, X + u + 1.8, y - 1 + v, 2, 'dark'); } p.baton(X, y + 11.4 + b - s.sq * 1.6, 6, a);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
