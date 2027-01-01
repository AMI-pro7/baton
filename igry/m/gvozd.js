// Гвоздь: держи, молоток поднимается. Отпусти у цветной полосы, и гвоздь войдёт по самую шляпку.
const hard = (s) => Math.min(1, s.score / 44), DOSK = 62;
const need = (h) => 13 + h * 0.95;
const next = (s) => { const q = hard(s); s.round++; s.h = s.round < 2 ? 22 : rand(11, 32); s.tol = mix(7, 2.6, q); s.v = mix(0.5, 1.5, q) * rand(0.9, 1.15); s.up = 0; s.dir = 1; s.fall = 0; s.wait = 0; s.ok = 0; s.hits = 0; s.slide = 90; s.time = 420; s.dent = 0; };
game({
  id: 'gvozd', lvl: 1, tag: 'hold', hold: true, fam: 'power',
  name: { ru: 'Гвоздь', en: 'Nail' }, how: { ru: 'Держи до полосы и отпусти', en: 'Hold up to the band, then let go' },
  ink: ['#f5f1e4', '#f08a24', '#5d7f9e', '#2b2b30'], sky: ['b20', 'b10'], music: 'march', goals: [6, 11, 17, 24, 32, 42, 53, 66],
  text: { ru: 'Держи палец, и молоток поднимается. Отпусти, когда он дойдёт до цветной полосы: гвоздь войдёт ровно по шляпку. Ударил слабо, можно добить, но уже за одно очко. Ударил слишком сильно, доска треснет, и это минус жизнь.', en: 'Hold your finger and the hammer rises. Let go when it reaches the coloured band and the nail goes in flush. Too weak? Hit again, but for a single point. Too hard and the board cracks, which costs a life.' },
  start(s) { s.round = 0; s.miss = 0; s.jump = 0; s.shake = 0; next(s); },
  step(s, hand) {
    s.jump *= 0.9; if (s.slide > 0) { s.slide = Math.max(0, s.slide - 4.6); return; }
    if (s.wait) { if (s.wait < 24) s.up = Math.min(20, s.up + 1); if (--s.wait === 0) next(s); return; }
    if (s.fall) { const v = 6 + s.fall * 1.5; s.fall++; s.now = Math.max(0, s.now - v); if (s.now === 0) this.bang(s); return; }
    const lose = () => { s.wait = 54; if (++s.miss > 2) s.dead = true; }; if (--s.time <= 0) { fx('hit', 50, DOSK + s.h); lose(); return; }
    if (hand.down) { s.up += s.v * s.dir; if (s.up > 66) s.dir = -1; if (s.up < 1 && s.dir < 0) s.dir = 1; } else if (s.up > 3) { s.fall = 1; s.now = s.up; } else s.up = 0;
  },
  bang(s) {
    const d = s.up - need(s.h); s.fall = 0; s.hits++; s.jump = 1; const lose = () => { s.wait = 60; if (++s.miss > 2) s.dead = true; };
    if (Math.abs(d) < s.tol) { const k = s.hits < 2 && Math.abs(d) < s.tol * 0.4 ? 2 : 1; s.score += k; s.ok = k; s.h = 0; fx(k > 1 ? 'coin' : 'land', 50, DOSK + 4, k); s.wait = 44; } else if (d > 0) { s.h = 0; s.dent = 1; fx(d < s.tol * 1.6 ? 'near' : 'hit', 50, DOSK); lose(); } else { s.h = Math.max(6, s.h * (1 - clamp(s.up / need(s.h), 0, 0.8))); fx('hit', 50, DOSK + s.h); }
    s.up = 0; s.dir = 1;
  },
  bot(s) { return !s.slide && !s.wait && !s.fall && s.up + s.v < need(s.h); },
  draw(s, p) {
    // сарай: стена, полка с инструментом
    for (const x of [10, 90]) p.box(x, 110, 1.2, 200, 'b20'); p.box(11, 162, 30, 2.6, 'b50', 1.3); p.box(7, 168.5, 8, 10, 'b60', 2); p.box(18, 167.5, 9, 8, 'a30', 2); p.box(18, 172, 6, 2, 'dark30', 1);
    const x = 50 + s.slide, top = DOSK + s.h, N = top + need(s.h), play = !s.wait && !s.slide, lift = s.fall ? s.now : s.up, y = top + lift;
    if (play) { const M = N + 14; p.box(50, M, 84, s.tol * 2, Math.abs(y - N) < s.tol && !s.fall ? 'a60' : 'a30', 3); p.box(50, M, 84, 1.2, 'a', 0.6); p.shape([8, M + 4, 8, M - 4, 15, M], 'a'); }
    // доска и козлы
    p.box(50, 2, 130, 54, 'b40'); p.box(50, 29, 130, 2, 'b50'); for (const u of [18, 82]) { p.line(u, 46, u - 7, 14, 5, 'a50+dark60'); p.line(u, 46, u + 7, 14, 5, 'a50+dark50'); } p.box(x, 41.4, 104, 4, 'a50+dark60', 1); p.box(x, 52.6, 104, 19, 'a60+dark10', 2); p.box(x, 60.4, 104, 2.6, 'a40', 1.3); for (const [u, v, w] of [[-34, 52, 22], [-20, 47, 14], [26, 54, 24], [36, 48, 12]]) p.box(x + u, v, w, 1.1, 'a60+dark30', 0.5);
    // гвоздь
    if (s.h > 0.4) { p.box(x, DOSK - 1 + s.h / 2, 3, s.h + 1, 'dark60', 0.6); p.box(x - 0.7, DOSK - 1 + s.h / 2, 0.8, s.h, 'dark30'); } p.box(x, DOSK + s.h + 0.6, 9, 2.2, 'dark80', 1); if (s.dent) { const k = 'a50+dark70'; p.shape([x - 9, 62.2, x + 9, 62.2, x + 5, 56.6, x - 5, 56.6], k); for (const e of [-1, 1]) { p.line(x + e * 4, 57, x + e * 12, 51.4, 1.5, k); p.line(x + e * 12, 51.4, x + e * 22, 53.6, 1.1, k); p.line(x + e * 12, 51.4, x + e * 15, 46, 0.9, k); } } if (s.ok) for (const k of [-1, 1]) p.line(x + k * 8, 66, x + k * 13, 70, 1.6, 'a');
    // молоток: рукоять уходит вправо вверх
    const a = clamp(lift / 66, 0, 1) * 0.42, C = cos(a), S = sin(a), by = (s.wait ? DOSK + s.up + (s.ok || s.dent ? 1.6 : s.h) : y + 2), P = (u, v) => [50 + u * C - v * S, by + u * S + v * C], L = (u0, v0, u1, v1, w, c) => { const q = P(u0, v0), e = P(u1, v1); p.line(q[0], q[1], e[0], e[1], w, c); }, B = (u, v, w, h, c, r) => { const q = P(u, v); p.box(q[0], q[1], w, h, c, r, a); };
    L(4, 12, 58, 12, 5, 'a+dark20'); L(30, 12, 58, 12, 6.4, 'b'); L(34, 13.4, 54, 13.4, 1.2, 'b60'); B(0, 12, 13, 15, 'dark80', 2.4); B(0, 3, 16, 6, 'dark', 2); B(0, 12, 13, 3, 'a', 0.6); B(0, 21, 9, 5, 'dark', 2);
    p.baton(16, DOSK + 4.4 + s.jump * 9, 4.4, 1.57 + s.jump * 0.5); p.box(50, 20, 44, 3.4, 'b60', 1.7); const q = clamp(s.time / 420, 0, 1); p.box(28 + 22 * q, 20, 44 * q, 3.4, q < 0.3 ? 'a' : 'paper', 1.7);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
