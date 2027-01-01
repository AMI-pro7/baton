// Вратарь: хоккеист замахивается, видно куда полетит шайба. Веди вратаря туда.
const hard = (s) => Math.min(1, s.score / 60), GY = 52, half = (s) => mix(13, 8.5, hard(s)), PY = 120;
game({
  id: 'vratar', lvl: 1, drag: true, fam: 'block',
  name: { ru: 'Вратарь', en: 'Goalie' }, how: { ru: 'Веди вратаря навстречу шайбе', en: 'Slide the goalie to meet the puck' },
  ink: ['#f3f8fc', '#e5433c', '#3d80c4', '#1f2c40'], sky: ['b30', 'b60'], music: 'march', goals: [6, 12, 20, 29, 40, 53, 68, 86],
  text: { ru: 'Хоккеист подъезжает, замахивается и бросает. Красная дорожка на льду показывает, куда полетит шайба: веди вратаря туда пальцем. Поймал шайбу серединой: два очка. Потом броски сильнее, дорожка короче, а игроков становится двое. Три пропущенных шайбы, и матч окончен.', en: 'A player skates up, winds up and shoots. The red path on the ice shows where the puck will go, so slide the goalie there with your finger. Stop it with your middle for two points. Later the shots are harder, the path is shorter and a second player joins in. Let in three pucks and the match is over.' },
  start(s) { s.x = 50; s.n = 0; s.miss = 0; s.t = 20; s.k = []; s.jolt = 0.01; s.net = 0.01; s.lean = 0; s.last = 50; },
  step(s, hand) {
    const h = hard(s), x0 = s.x; s.x = clamp(s.x + hand.dx, 20, 80); s.lean += (clamp((x0 - s.x) * 0.14, -0.3, 0.3) - s.lean) * 0.2; s.jolt *= 0.86; s.net *= 0.9;
    if (--s.t <= 0) { const d = rand([-1, 1]), far = mix(20, 50, h), tx = clamp(s.last + rand(-far, far), 20, 80); s.last = tx; let x = rand(18, 82); const o = s.k.find((q) => q.st < 2); if (o && Math.abs(o.x - x) < 26) x = o.x > 50 ? o.x - 40 : o.x + 40; s.k.push({ n: ++s.n, x, sx: d > 0 ? -18 : 118, tx, st: 0, t: 0, W: Math.round(mix(84, 40, h)), F: Math.round(mix(64, 25, h)), px: x, py: PY, u: 0, v: 0, d: rand([-1, 1]) }); s.t = Math.round(mix(165, 54, h) * rand(0.9, 1.15)); }
    for (const q of s.k) {
      q.t++; if (q.st === 0) { q.sx += (q.x - q.sx) * 0.12; if (q.t >= q.W) { q.st = 1; q.t = 0; fx('hit', q.x, PY); } }
      else if (q.st === 1) { const k = q.t / q.F; q.px = mix(q.x, q.tx, k); q.py = mix(PY, GY + 2, k); if (k < 1) continue; const off = Math.abs(q.tx - s.x); q.t = 0;
        if (off < half(s) + 2) { const c = off < half(s) * 0.36; s.score += c ? 2 : 1; s.jolt = 1; q.st = 2; q.u = (q.tx - s.x) * 0.1 + (q.tx > s.x ? 0.7 : -0.7); q.v = 1.5; fx(c ? 'coin' : 'land', q.tx, GY + 6, c ? 2 : 1); if (off > half(s)) fx('near', q.tx, GY); } else { q.st = 3; q.u = (q.tx - q.x) / q.F; q.v = -(PY - GY) / q.F; s.net = 1; s.miss++; fx('boom', q.tx, 42); if (s.miss > 2) s.dead = true; } }
      else if (q.st === 2) { q.px += q.u; q.py += q.v; q.v *= 0.97; } else { q.py = Math.max(38, q.py + q.v); }
      if (q.st > 1) q.sx += q.d * Math.min(2, q.t * 0.07);
    }
    s.k = s.k.filter((q) => q.st < 2 || q.t < 60);
  },
  bot(s) { let w = null, b = 1e9; for (const q of s.k) { const t = q.st === 0 ? q.W - q.t + q.F : q.st === 1 ? q.F - q.t : 1e9; if (t < b) { b = t; w = q; } } return w ? clamp(w.tx - s.x, -2.2, 2.2) : 0; },
  man(p, q) {
    const x = q.sx, y = PY + 1, w = q.st === 0 ? clamp((q.t - 14) / (q.W - 18), 0, 1) : 0, hit = q.st === 1 ? Math.min(1, q.t / 5) : q.st > 1 ? 1 : 0, e = q.d; p.box(x, y - 1, 17, 2.6, 'b20', 1.3); p.line(x - 3.4, y, x - 2.4, y + 9, 3.6, 'dark'); p.line(x + 3.4, y, x + 2.4, y + 9, 3.6, 'dark'); p.box(x - 3.8, y - 0.8, 6, 1.4, 'dark60', 0.7); p.box(x + 3.8, y - 0.8, 6, 1.4, 'dark60', 0.7); p.box(x, y + 15, 13, 14, 'b', 4.6); p.box(x, y + 12.6, 13, 2.4, 'paper'); p.dot(x, y + 25, 5, 'a20'); p.box(x, y + 27.6, 10.6, 5.6, 'dark', 2.6); p.dot(x - 1.8, y + 23.8, 0.7, 'dark'); p.dot(x + 1.8, y + 23.8, 0.7, 'dark');
    const a = mix(0.1, 1.9, w) * (1 - hit) - 0.5 * hit, hx = x + e * 4, hy = y + 12, bx = hx + e * sin(a) * 15, by = hy - sin(a + 1.5708) * 12.6; p.line(hx - e * sin(a) * 5, hy + sin(a + 1.5708) * 5, bx, by, 1.5, 'a50+dark40'); p.line(bx, by, bx - e * 5 * sin(a + 1.5708), by - e * 5 * sin(a) * e, 2, 'dark'); p.line(x + e * 5, y + 18, hx, hy, 3, 'b70'); p.dot(hx, hy, 1.9, 'dark');
  },
  draw(s, p) {
    p.box(50, 166, 130, 30, 'b50'); for (let i = 0; i < 8; i++) { p.dot(6 + i * 12.6, 160, 4, ['b20', 'a30', 'paper'][i % 3]); p.box(6 + i * 12.6, 152, 9, 9, ['b80', 'b30', 'a50'][i % 3], 3); } p.box(50, 148, 130, 9, 'paper'); p.box(50, 144.6, 130, 2, 'a'); p.box(50, 62, 130, 164, 'b10'); p.box(50, 136, 130, 15, 'paper'); p.box(50, 96, 130, 3, 'b40'); for (const x of [22, 78]) { p.ring(x, 78, 11, 1, 'a40'); p.dot(x, 78, 1.6, 'a40'); } p.dot(50, 42, 30, 'b20'); p.ring(50, 42, 30, 1, 'a50'); p.box(50, 18, 130, 48, 'b10'); p.line(-10, 42, 110, 42, 1.1, 'a50');
    p.shape([14, 42, 86, 42, 80, 24 - s.net * 3, 20, 24 - s.net * 3], 'paper'); for (let i = 1; i < 8; i++) p.line(14 + i * 9, 41, 20 + i * 7.5, 24 - s.net * 3, 0.5, 'b40'); for (let i = 1; i < 3; i++) p.line(14 + i * 2, 42 - i * 6, 86 - i * 2, 42 - i * 6, 0.5, 'b40'); p.line(14, 42, 20, 24 - s.net * 3, 2.2, 'a'); p.line(86, 42, 80, 24 - s.net * 3, 2.2, 'a'); p.line(20, 24 - s.net * 3, 80, 24 - s.net * 3, 2.2, 'a'); p.dot(14, 42, 2.2, 'a'); p.dot(86, 42, 2.2, 'a');
    for (const q of s.k) if (q.st === 0 && q.t > 16) { const k = mix(1, 0.45, hard(s)) * Math.min(1, (q.t - 16) / 16), ex = mix(q.x, q.tx, k), ey = mix(PY, GY, k); p.shape([q.x - 1.6, PY, q.x + 1.6, PY, ex + 3.6, ey, ex - 3.6, ey], 'a30'); if (k > 0.9) p.ring(q.tx, GY, 6, 1.4, 'a60'); }
    for (const q of s.k) this.man(p, q); for (const q of s.k) if (q.st < 2 || q.t < 50) { const k = mix(1.25, 0.9, clamp((q.py - GY) / 70, 0, 1)); if (q.st === 0 && q.t < 10) continue; p.box(q.px, q.py - 1.2, 8 * k, 4.4 * k, 'dark60', 2.2); p.box(q.px, q.py, 8 * k, 4 * k, 'dark', 2); }
    const x = s.x, y = GY - 4 - s.jolt * 1.6, w = half(s); p.box(x, y - 3, w * 2 + 3, 3, 'dark20', 1.5); for (const e of [-1, 1]) { p.box(x + e * w * 0.52, y + 3.4, w * 0.72 + 1.2, 13.2, 'dark', 2.6, -e * 0.16); p.box(x + e * w * 0.52, y + 3.4, w * 0.72 - 0.4, 11.6, 'paper', 2, -e * 0.16); p.box(x + e * w * 0.52, y + 3.4, w * 0.72 - 0.4, 2, 'a'); } p.baton(x, y + 15, 6, s.lean); p.box(x - sin(s.lean) * 7, y + 21.4, 10.4, 6, 'a', 3, s.lean); p.box(x - sin(s.lean) * 6, y + 18.6, 11, 1.6, 'dark', 0.8, s.lean);
    p.dot(x - w - 0.6, y + 13, 4.6, 'dark'); p.dot(x - w - 0.6, y + 13, 3.7, 'a'); p.line(x + w - 0.6, y + 15, x + w + 2, y - 1, 2, 'a50+dark40'); p.line(x + w + 2, y - 1, x + w - 5, y - 2.4, 2.6, 'dark'); p.box(x + w - 0.4, y + 13, 6.6, 7.6, 'dark', 1.6); p.box(x + w - 0.4, y + 13, 5, 6, 'a', 1.2);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 174, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
