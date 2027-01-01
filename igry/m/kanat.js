// Канат: батон идёт по канату над улицей. Касайся слева или справа, чтобы его не завалило.
const hard = (s) => Math.min(1, s.score / 60), FY = 62, VY = 122, STEP = 66, at = (X, Y, D) => { const z = Math.max(0.4, 1 + D / 62); return [50 + X / z, VY - (VY - FY - Y) / z, 1 / z]; };
game({
  id: 'kanat', lvl: 3, tag: 'tap', touch: true, fam: 'balance', rest: 8,
  name: { ru: 'Канат', en: 'Tightrope' }, how: { ru: 'Клонит вправо? Касайся слева', en: 'Leaning right? Touch the left side' },
  ink: ['#fff0e0', '#f4623f', '#5d76b8', '#2a2a48'], sky: ['a30', 'b20'], music: 'night', goals: [7, 14, 22, 32, 43, 56, 70, 86],
  text: { ru: 'Батон идёт по канату высоко над улицей, и его всё время клонит вбок. Касание слева толкает влево, касание справа вправо. Лучше много мелких касаний, чем одно запоздалое. Прошёл флажок почти прямо: два очка. Белые полосы предупреждают о ветре. Можно сорваться дважды, третий раз последний.', en: 'The loaf walks a rope high above the street and keeps tipping to one side. A touch on the left pushes left, a touch on the right pushes right. Many small touches beat one late one. Pass a flag standing almost upright for two points. White streaks warn you of wind. You may fall twice, the third time is the last.' },
  start(s) { s.th = 0.03; s.w = 0; s.d = 0.01; s.miss = 0; s.n = 0; s.fall = 0; s.wind = 0; s.gt = 420; s.push = 0.01; s.side = 1; s.leg = 0; s.calm = 60; },
  step(s, hand) {
    const h = hard(s); s.push *= 0.9; if (s.fall) { s.fall++; if (s.fall < 40) s.th += (s.th > 0 ? 1 : -1) * 0.03; if (s.fall === 40) { s.fall = 0; s.th = rand([-1, 1]) * 0.05; s.w = 0; s.wind = 0; s.gt = 260; s.calm = 40; } return; }
    if (hand.tap) { s.side = hand.x < 50 ? -1 : 1; s.w += s.side * 0.0165; s.push = 1; fx('hit', 50 + s.side * 30, 84); } else if (hand.down) s.w += (hand.x < 50 ? -1 : 1) * 0.0005;
    if (--s.gt <= 0) { if (s.wind) { s.wind = 0; s.gt = Math.round(rand(150, mix(380, 190, h))); } else { s.wind = rand([-1, 1]); s.gt = 110; } } if (s.wind && s.gt < 60) s.w += s.wind * mix(0.0003, 0.0007, h);
    const k = mix(0.00042, 0.0012, h) * (s.calm > 0 ? 0.4 : 1); if (s.calm) s.calm--; s.w = s.w * 0.985 + k * sin(s.th); s.th += s.w;
    const was = Math.floor(s.d / STEP); s.d += mix(0.66, 0.9, h); s.leg += 0.13; if (Math.floor(s.d / STEP) > was) { const c = Math.abs(s.th) < 0.14; s.score += c ? 2 : 1; fx(c ? 'coin' : 'note', 50, FY + 22, c ? 2 : 1); }
    if (Math.abs(s.th) > 0.66 && Math.abs(s.th - s.w) <= 0.66 && s.w * s.th > 0) fx('near', 50, FY + 10);
    if (Math.abs(s.th) > 1) { s.miss++; fx('boom', 50 + (s.th > 0 ? 12 : -12), FY + 6); if (s.miss > 2) s.dead = true; else s.fall = 1; }
  },
  bot(s) { if (s.fall) return null; const v = s.th + s.w * 24 + (s.wind && s.gt < 60 ? s.wind * 0.06 : 0); return Math.abs(v) > 0.1 ? [v > 0 ? 24 : 76, 80] : null; },
  draw(s, p) {
    p.dot(64, 142, 11, 'a50'); for (const [x, w, h] of [[6, 16, 30], [20, 12, 40], [33, 12, 24], [66, 12, 22], [79, 14, 34], [94, 16, 42]]) p.box(x, VY - 4 + h / 2, w, h, 'b40'); p.box(50, 50, 130, 140, 'b20'); p.shape([50, VY, 50, VY, -40, -20, 140, -20], 'b10');
    const q0 = Math.floor((s.d * 0.9 - 40) / 70); for (let i = 6; i >= 0; i--) { const k = q0 + i, D0 = k * 70 - s.d * 0.9 + 3, D1 = D0 + 64; for (const e of [-1, 1]) { const c = (((k * 2 + (e > 0 ? 1 : 0)) * 7) % 5 + 5) % 5, Y = [-34, -48, -28, -56, -40][c], a = at(e * 30, Y, D0), b = at(e * 30, Y, D1), f = at(e * 170, Y, D1), g = at(e * 170, Y, D0), A = at(e * 30, -230, D0), B = at(e * 30, -230, D1); p.shape([...a, ...b, ...B, ...A].filter((_, j) => j % 3 < 2), 'b50'); p.shape([...a, ...b, ...f, ...g].filter((_, j) => j % 3 < 2), ['b30', 'a20+b20', 'b40', 'a30+b10', 'b30+a10'][c]); const o = at(e * 46, Y, (D0 + D1) / 2); if (D0 > -24) { p.box(o[0], o[1] + 7 * o[2], 9 * o[2], 14 * o[2], 'a40+b20', 0.6); p.box(o[0], o[1] + 14 * o[2], 11 * o[2], 3 * o[2], 'b70', 0.4); } } }
    const T = at(0, 0, 420); p.box(50, T[1] + 3, 9, 22, 'b80', 1); p.box(50, T[1] + 14, 12, 2, 'b80+dark30', 1); p.line(50, T[1] + 14, 50, T[1] + 24, 0.7, 'dark'); p.shape([50, T[1] + 24, 50, T[1] + 19, 56, T[1] + 21.5], 'a');
    p.shape([48, -20, 52, -20, 50.4, T[1] + 3, 49.6, T[1] + 3], 'paper'); for (let i = 5; i >= -1; i--) { const D = (Math.floor(s.d / STEP) + i) * STEP - s.d, a = at(0, 0, D), k = a[2]; if (a[1] < -16) continue; for (const e of [-1, 1]) p.shape([50 + e * 1, a[1], 50 + e * 12 * k, a[1], 50 + e * 6.5 * k, a[1] - 11 * k], 'a'); p.line(50 - 12 * k, a[1], 50 + 12 * k, a[1], 1.1 * k, 'dark'); }
    if (s.wind) for (let i = 0; i < 4; i++) { const u = (110 - s.gt) * 1.5 - i * 13, x = s.wind > 0 ? u - 14 : 114 - u; p.line(x, 76 + i * 15, x - s.wind * (20 - i * 3), 76 + i * 15, 1.6, 'paper'); }
    const t = s.th, dy = s.fall ? -s.fall * s.fall * 0.045 : 0, r = (d, u) => [50 + sin(t) * d + cos(t) * u, FY + dy + cos(t) * d - sin(t) * u], ln = (a, b, w, c) => { const A = r(...a), B = r(...b); p.line(A[0], A[1], B[0], B[1], w, c); }; const g = sin(s.leg) * 1.2; ln([0, -1.2], [7, -2.6], 2.2, 'dark'); ln([Math.abs(g), 1.2], [7, 2.6], 2.2, 'dark');
    const c = r(15.4, 0); ln([13, -33], [14.6, 0], 1.9, 'a60+dark50'); ln([13, 33], [14.6, 0], 1.9, 'a60+dark50'); for (const e of [-1, 1]) { const q = r(12.6, e * 34); p.dot(q[0], q[1], 3.6 + (s.side === e ? s.push * 1.4 : 0), 'dark'); p.dot(q[0], q[1], 2.7 + (s.side === e ? s.push * 1.4 : 0), 'a'); } p.baton(c[0], c[1], 6.2, -t); for (const e of [-1, 1]) { const q = r(14, e * 9); p.dot(q[0], q[1], 2, 'dark'); }
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
