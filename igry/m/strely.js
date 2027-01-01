// Мишень: круг медленно вращается, тапни, чтобы стрела вошла между другими.
const TAU = 6.283185307179586, CY = 114, R = 20, TIP = 71, V = 3.2, N = (CY - R - TIP) / V, hard = (s) => Math.min(1, s.score / 70), gap = (s) => mix(0.24, 0.19, hard(s)), near = (a) => Math.abs(a - TAU * Math.round(a / TAU));
game({
  id: 'strely', lvl: 2, tag: 'tap', fam: 'stick',
  name: { ru: 'Мишень', en: 'Spinning Target' }, how: { ru: 'Тапни: стрела в свободное место', en: 'Tap to stick an arrow in a free spot' },
  ink: ['#f8f1dc', '#e2482e', '#4f9a68', '#2e2a35'], sky: ['b20', 'paper'], music: 'march', goals: [8, 16, 25, 36, 49, 64, 82, 102],
  text: { ru: 'Круг вращается, а стрелы летят снизу вверх. Тапни, когда под кругом свободное место: в чужую стрелу попадать нельзя. Красная полоса на краю даёт два очка. Воткнул все стрелы, прикатится новый круг, побыстрее. Три отскочивших стрелы, и стрельба окончена.', en: 'The disc spins and your arrows fly straight up. Tap when there is a free spot at the bottom: never hit another arrow. The red strip on the rim gives two points. Place every arrow and a new, faster disc rolls in. Three bounced arrows end the round.' },
  start(s) { s.n = 0; s.round = 0; s.miss = 0; s.a = 0.3; s.v = 0.016; this.disc(s); s.x = 50; },
  disc(s) { const r = s.round++; s.left = Math.min(8, 4 + Math.floor(r * 0.7)); const old = Math.min(4, Math.floor((r + 1) / 2)), g0 = rand(TAU); s.on = []; for (let i = 0; i < old; i++) s.on.push({ n: ++s.n, g: g0 + (i * TAU) / old + rand(-0.3, 0.3), own: 0 }); s.gold = g0 + TAU / (old || 1) / 2; s.fly = 0; s.y = TIP; s.fall = 0; s.time = 420; s.out = 0; s.x = -50; s.t = 0; s.dir = r % 2 ? -1 : 1; s.turn = Math.round(rand(150, 260)); s.hit = 0.01; },
  step(s, hand) {
    const h = hard(s); s.t++; s.hit *= 0.85; if (s.round > 3 && --s.turn <= 0) { s.dir = -s.dir; s.turn = Math.round(rand(110, 240)); } s.v += (s.dir * mix(0.017, 0.043, h) - s.v) * 0.05; s.a += s.v;
    if (s.out) { s.x += s.out++ * 0.3; if (s.x > 150) this.disc(s); return; } if (s.x < 50) { s.x = Math.min(50, s.x + Math.max(0.6, (50 - s.x) * 0.12)); return; }
    if (s.fall) { s.fall++; s.y -= s.fall * 0.14; if (s.fall > 26) { s.fall = 0; s.y = TIP; s.time = 420; } return; }
    if (!s.fly) { if (hand.tap) { s.fly = 1; fx('jump', 50, TIP); } else if (--s.time <= 0) { s.miss++; s.fall = 1; fx('boom', 50, TIP); if (s.miss > 2) s.dead = true; } return; }
    s.y += V; if (s.y < CY - R) return; const g = -TAU / 4 - s.a; let min = 9; for (const q of s.on) min = Math.min(min, near(q.g - g)); s.fly = 0;
    if (min < gap(s)) { s.miss++; s.fall = 1; fx('boom', 50, CY - R - 8); if (s.miss > 2) s.dead = true; return; }
    const gold = near(s.gold - g) < 0.34; s.score += gold ? 2 : 1; fx(gold ? 'coin' : 'land', 50, CY - R, gold ? 2 : 1); if (gold) s.gold = -99; if (min < gap(s) + 0.1) fx('near', 50, CY - R); s.on.push({ n: ++s.n, g, own: 1 }); s.y = TIP; s.hit = 1; s.time = Math.round(mix(420, 260, h)); if (--s.left <= 0) { s.out = 1; fx('note', 50, CY); }
  },
  bot(s) { if (s.fly || s.fall || s.out || s.x < 50) return false; const g = -TAU / 4 - s.a - s.v * (N + 1); let min = 9; for (const q of s.on) min = Math.min(min, near(q.g - g)); if (min < gap(s) + 0.12) return false; return s.gold < -90 || s.time < 200 || near(s.gold - g) < 0.2; },
  arrow(p, x, y, a, own) { const c = cos(a), z = sin(a), at = (d, e) => [x + c * d - z * e, y + z * d + c * e], l = (d, e, f, g, w, k) => { const q = at(d, e), u = at(f, g); p.line(q[0], q[1], u[0], u[1], w, k); }; l(0, 0, 17, 0, 1.5, 'dark'); for (const e of [1, -1]) p.shape([...at(10.5, 0), ...at(13.5, e * 2.8), ...at(19.5, e * 2.8), ...at(16.5, 0)], own ? 'a' : 'dark60'); p.shape([...at(-3.4, 0), ...at(1, 1.7), ...at(1, -1.7)], 'dark'); },
  draw(s, p) {
    p.dot(13, 160, 9, 'a30'); p.dot(10, 40, 44, 'b30'); p.dot(64, 30, 48, 'b40'); p.dot(104, 44, 36, 'b30'); for (const [x, r] of [[8, 9], [17, 7], [92, 8]]) { p.box(x, 66, 2, 12, 'dark60'); p.dot(x, 76, r, 'b70'); p.dot(x - 2, 78, r * 0.5, 'b50'); } p.box(50, 14, 130, 92, 'b60'); p.box(50, 59, 130, 2.4, 'b80');
    const x = s.x, y = CY + s.hit * 1.4; p.line(x, y, x - 24, 52, 3.2, 'a30+dark50'); p.line(x, y, x + 24, 52, 3.2, 'a30+dark50'); p.line(x - 15, 76, x + 15, 76, 2.4, 'a30+dark50'); p.ring(50, CY, 42, 1.6, 'b20'); p.ring(50, CY, 42, 1.6, s.time < 130 ? 'a' : 'b60', s.out || s.x < 50 ? 1 : clamp(s.time / 420, 0, 1));
    for (const q of s.on) { const g = q.g + s.a; this.arrow(p, x + cos(g) * (R - 1), y + sin(g) * (R - 1), g, q.own); }
    p.dot(x, y - 1.6, R + 1, 'dark30'); p.dot(x, y, R + 0.8, 'dark'); p.dot(x, y, R, 'paper'); if (s.gold > -90) p.ring(x, y, R, 4.4, 'a', 0.108, s.gold + s.a + 0.34 - TAU / 4); p.dot(x, y, 14, 'b'); p.dot(x, y, 9.6, 'paper'); p.dot(x, y, 5, 'a'); for (let i = 0; i < 4; i++) p.dot(x + cos(s.a + i * 1.5708) * 11.8, y + sin(s.a + i * 1.5708) * 11.8, 1, 'paper');
    const pull = s.fly ? 0 : 1, by = 62; p.ring(50, by - 8, 14, 2.4, 'a30+dark50', 0.34, 1.0681); p.line(38.4, by - 2, 50, by - 2 - pull * 9, 0.7, 'paper'); p.line(61.6, by - 2, 50, by - 2 - pull * 9, 0.7, 'paper'); if (!s.out && s.x >= 50) this.arrow(p, 50 + (s.fall ? s.fall * 0.5 : 0), s.y, -TAU / 4 + (s.fall ? s.fall * 0.09 : 0), 1); p.baton(50, 42.6, 5.4, 0);
    for (let i = 0; i < s.left - 1; i++) { const u = 8 + i * 4.6; p.line(u, 41, u, 51, 1.2, 'dark'); p.shape([u - 1.8, 45, u + 1.8, 45, u + 1.8, 40.6, u - 1.8, 40.6], 'a'); }
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
