// Капель: крыша течёт, капли летят в вёдра. Коснись в тот миг, когда капля падает в воду, и прозвучит нота.
const hard = (s) => Math.min(1, s.score / 70), PX = [20, 50, 80], W = 62, TOP = [121, 137, 126], FALL = 50, tol = (s) => mix(16, 8, hard(s)), TONE = [0, 2, 4, 5, 7, 9, 11];
game({
  id: 'kapli', lvl: 1, tag: 'tap', fam: 'beat',
  name: { ru: 'Капель', en: 'Drip Drop' }, how: { ru: 'Касайся, когда капля падает в воду', en: 'Tap as each drop hits the water' },
  ink: ['#fbf3e6', '#2c94dc', '#dd9a54', '#3c2f45'], sky: ['b30', 'b20'], music: 'calm', goals: [8, 18, 31, 47, 66, 88, 113, 141],
  text: { ru: 'Дождь стучит по крыше, и на чердаке стоят три ведра. Следи за каплей и коснись экрана ровно тогда, когда она упадёт в воду: прозвучит нота. Попал точно, два очка, наполнил ведро, ещё два. Капля без касания или касание не вовремя отнимает попытку.', en: 'Rain drums on the roof and three buckets stand in the attic. Watch the drop and tap just as it hits the water to play a note. Spot on gives two points, a full bucket two more. Missing a drop or tapping at the wrong time costs a try.' },
  start(s) { s.miss = 0; s.n = 0; s.q = []; s.wait = 40; s.at = 1; s.up = [0, 0, 0]; s.f = [0, 0, 0]; s.safe = 0; s.k = 0; s.rip = [0, 0, 0]; s.bad = [0, 0, 0]; },
  step(s, hand) {
    const h = hard(s), T = tol(s); if (s.safe > 0) s.safe--; for (let i = 0; i < 3; i++) { if (s.rip[i]) { s.rip[i]++; if (s.rip[i] > 36) s.rip[i] = 0; } if (s.bad[i] > 0) s.bad[i]--; if (s.f[i]) { s.f[i]++; if (s.f[i] > 40) { s.f[i] = 0; s.up[i] = 0; } } }
    if (--s.wait <= 0) { s.q.push({ n: ++s.n, i: s.at, t: 0, g: Math.round(mix(64, 36, h)), k: 0 }); const d = Math.round(mix(104, 46, h)); s.wait = s.score > 12 && rand() < 0.3 ? Math.round(d * 0.66) : d; let j = Math.floor(rand(3)); if (j === s.at) j = (j + 1) % 3; s.at = j; }
    const lose = (q) => { if (s.safe) return; s.miss++; s.safe = 110; s.bad[q.i] = 70; fx('hit', PX[q.i], W); if (s.miss > 2) s.dead = true; };
    for (const q of s.q) { q.t++; if (!q.k && q.t - q.g - FALL > T) { q.k = 2; lose(q); } } s.q = s.q.filter((q) => q.t < q.g + FALL + 22 && !(q.k === 1 && q.t >= q.g + FALL)); if (s.dead || !hand.tap) return;
    let b = null, l = 1e9; for (const q of s.q) { const d = Math.abs(q.t - q.g - FALL); if (!q.k && q.t > q.g + 6 && d < l) { l = d; b = q; } } if (!b) { fx('land', 50, 40); return; }
    if (l > T) { b.k = 2; lose(b); return; } const clean = l < T * 0.4; b.k = 1; s.score += clean ? 2 : 1; s.rip[b.i] = 1; fx('note', PX[b.i], 90, TONE[(b.i * 2 + Math.floor(s.k / 6)) % 7]); fx(clean ? 'coin' : 'eat', PX[b.i], W + 2, clean ? 2 : 1); s.k++; if (++s.up[b.i] >= 6) { s.score += 2; s.f[b.i] = 1; fx('coin', PX[b.i], W + 14, 2); }
  },
  bot(s) { const T = tol(s); return s.q.some((q) => !q.k && q.t - q.g - FALL >= -2 && q.t - q.g - FALL < T * 0.7); },
  drop(p, x, y, r) { p.dot(x, y, r, 'a'); p.shape([x - r * 0.86, y + r * 0.5, x + r * 0.86, y + r * 0.5, x, y + r * 2.1], 'a'); p.dot(x - r * 0.34, y - r * 0.1, r * 0.24, 'a20'); },
  draw(s, p) {
    p.box(50, 90, 130, 230, 'b30'); for (let i = 0; i < 5; i++) p.box(50, 50 + i * 20, 130, 0.8, 'b40'); p.box(50, 12, 130, 74, 'b60+dark10'); p.box(50, 48.4, 130, 2, 'b70+dark20'); p.box(50, 26, 130, 1, 'b70+dark20');
    p.dot(50, 104, 15.6, 'b70+dark30'); p.dot(50, 104, 13, 'a50+dark30'); for (const [x, y] of [[43, 108], [50, 112], [57, 106], [46, 98], [54, 97]]) { const d = ((p.time * 9 + x * 3) % 8) * 0.5; p.line(x + 1, y + 2 - d, x, y - 2 - d, 0.9, 'a20'); } p.box(50, 104, 1.8, 27, 'b70+dark30'); p.box(50, 104, 27, 1.8, 'b70+dark30');
    p.shape([-20, 200, 120, 200, 120, 110, 50, 146, -20, 110], 'b60+dark40'); p.shape([-20, 200, 120, 200, 120, 117, 50, 153, -20, 117], 'b50+dark60'); for (const x of [20, 80]) p.line(x, x < 50 ? 131 : 131, x, 200, 5, 'b60+dark40'); for (let i = 0; i < 3; i++) p.box(PX[i], TOP[i] + 3.6, 11, 3, 'dark80', 1.5);
    for (let i = 0; i < 3; i++) { const x = PX[i], tip = s.f[i] ? sin(clamp(s.f[i] / 40, 0, 1) * 3.14) * 5 : 0, y = 50 + tip, lv = 3 + s.up[i] * 2.1; p.box(x, 48.6, 25, 2.6, 'dark30', 1.3); p.ring(x, y + 17, 13, 1, 'dark60', 0.5, 1.571); p.shape([x - 9, y, x + 9, y, x + 12.4, y + 19, x - 12.4, y + 19], 'dark20+b10'); p.shape([x - 9 - lv * 0.14, y + 0.4, x + 9 + lv * 0.14, y + 0.4, x + 9 + lv * 0.18, y + lv, x - 9 - lv * 0.18, y + lv], 'a60'); p.box(x, y + 5, 20, 1.4, 'dark40'); p.box(x, y + 19, 26.4, 2.8, 'dark50', 1.4); p.box(x - 6.6, y + 11, 1.6, 9, 'paper', 0.8);
      if (s.rip[i]) { const t = s.rip[i] / 36; p.ring(x, W + 7.6, 7 + t * 9, 1.6 * (1 - t) + 0.1, 'a', 0.5, 1.571); } else p.box(x, 69, 15, 1.6, 'a30', 0.8); if (s.bad[i]) { const t = s.bad[i] / 70; p.box(x + 9, 46.4, 24 * t + 2, 3, 'a50', 1.5); } }
    for (const q of s.q) { const x = PX[q.i], t = q.t - q.g, y0 = TOP[q.i] - 1, r = 2.9 * clamp(q.t / q.g, 0.1, 1); if (q.k === 2 && t > FALL) continue; if (t <= 0) this.drop(p, x, y0 - r * 0.8, r); else { const u = t / FALL; this.drop(p, x, mix(y0 - 2.4, 70, u * (0.25 + 0.75 * u)), 3.1); } }
    { const b = sin(p.time * 1.4) * 0.3; p.box(33, 31.4, 34, 3, 'b70+dark30', 1.5); p.box(33, 36 + b / 2, 23, 8 + b, 'dark70', 4); p.dot(24, 39, 4.4, 'dark70'); p.shape([20.4, 40.6, 24, 42.6, 20.8, 46], 'dark70'); p.shape([24.2, 42.6, 27.8, 40.6, 27.4, 46], 'dark70'); p.line(44, 33.6, 51, 33.6, 2.2, 'dark70'); p.line(21.6, 38.6, 23.4, 38.4, 0.6, 'paper'); p.line(25, 38.4, 26.6, 38.6, 0.6, 'paper'); }
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'b50+dark20');
  },
});
