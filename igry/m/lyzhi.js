// Лыжи: веди лыжника между флажками. Ровно посередине — два очка, мимо ворот — минус жизнь.
const hard = (s) => Math.min(1, s.score / 110), Y0 = 116;
game({
  id: 'lyzhi', lvl: 1, drag: true, fam: 'gates',
  name: { ru: 'Лыжи', en: 'Skiing' }, how: { ru: 'Веди лыжника между флажками', en: 'Steer the skier between the flags' },
  ink: ['#f7fafd', '#ff4f38', '#4a86b8', '#1d3149'], sky: ['b10', 'paper'], music: 'run', goals: [9, 20, 34, 52, 74, 100, 130, 165],
  text: { ru: 'Лыжник сам едет с горы, а ты ведёшь его пальцем влево и вправо. Проезжай между двумя флажками: ближе к середине дают два очка. Флажки видно заранее, поэтому готовь поворот сразу. Три пропущенных ворот, и спуск закончен.', en: 'The skier slides down by himself and you steer left and right with your finger. Go between the two flags: close to the middle you get two points. You can see the flags early, so start the turn right away. Miss three gates and the run is over.' },
  start(s) { s.x = 50.5; s.tx = 50.5; s.l = 0.01; s.n = 0; s.miss = 0; s.g = []; s.e = []; s.tr = []; s.last = 50; s.to = 1; s.d = 0; s.ad = 0; this.gate(s, 44, 50); for (let i = 0; i < 5; i++) this.tree(s, 10 + i * 36); },
  gate(s, y, x) { s.g.push({ n: ++s.n, x, y, w: mix(40, 24, hard(s)), k: s.n % 2, ok: 0 }); s.last = x; },
  tree(s, y) { const l = rand() < 0.5; for (const e of [l, !l]) if (e === l || rand() < 0.5) s.e.push({ n: ++s.n, x: e ? rand(-3, 3) : rand(97, 103), y: y + rand(-8, 8), r: rand(0.7, 1) }); },
  step(s, hand) {
    const v = mix(0.62, 1.5, hard(s)); s.tx = clamp(s.tx + hand.dx, 8, 92); s.x += (s.tx - s.x) * 0.16; s.l += (clamp((s.tx - s.x) * 0.07, -0.7, 0.7) - s.l) * 0.2; s.d += v; for (const q of s.g) q.y += v; for (const q of s.e) q.y += v; for (const q of s.tr) q.y += v;
    if (s.d > s.ad + 3) { s.ad += 3; s.tr.push({ n: ++s.n, x: s.x, y: Y0 + 1 }); if (s.tr.length > 24) s.tr.shift(); }
    const end = s.g[s.g.length - 1]; if (end.y > 44) { s.to = rand() < 0.78 ? -s.to : s.to; let x = s.last + s.to * rand(24, mix(34, 46, hard(s))); if (x < 29 || x > 71) { x = clamp(x, 29, 71); if (Math.abs(x - s.last) < 16) { s.to = -s.to; x = s.last + s.to * 24; } } this.gate(s, end.y - mix(64, 58, hard(s)), x); }
    if (!s.e.length || s.e[s.e.length - 1].y > 12) this.tree(s, -26);
    for (const q of s.g) if (!q.ok && q.y >= Y0) { const o = Math.abs(s.x - q.x); if (o < q.w / 2 - 1) { const c = o < q.w * 0.16 ? 2 : 1; s.score += c; q.ok = c; fx(c > 1 ? 'coin' : 'note', q.x, Y0, c); } else { q.ok = 3; s.miss++; fx('hit', s.x, Y0); if (s.miss > 2) s.dead = true; } }
    s.g = s.g.filter((q) => q.y < 204); s.e = s.e.filter((q) => q.y < 220);
  },
  bot(s) { const q = s.g.find((g) => !g.ok); return q ? clamp((q.x - s.tx) * 0.11, -2.4, 2.4) : 0; },
  fir(p, x, y, r) { p.box(x + 3 * r, y - 1, 15 * r, 4 * r, 'b20', 2); p.box(x, y, 2.6 * r, 6 * r, 'dark70'); for (const [h, w] of [[3, 9], [9, 7.2], [15, 5.2]]) { p.shape([x - w * r, y + h * r, x + w * r, y + h * r, x, y + (h + 9) * r], 'b+dark30'); p.shape([x - w * 0.42 * r, y + (h + 5.2) * r, x + w * 0.42 * r, y + (h + 5.2) * r, x, y + (h + 9) * r], 'paper'); } },
  draw(s, p) {
    p.box(50, 90, 76, 240, 'paper'); p.box(13, 90, 2, 240, 'b10'); p.box(87, 90, 2, 240, 'b10'); for (const [u, x, w] of [[0, 30, 40], [90, 66, 46], [170, 40, 30]]) { const y = ((s.d * 1 + u) % 250) - 30; p.box(x, y, w, 2.4, 'b10', 1.2, 0.08); }
    for (const e of [-1.9, 1.9]) { let x = s.x, y = Y0 + 2; for (let i = s.tr.length - 1; i >= 0; i--) { const q = s.tr[i]; p.line(x + e, y, q.x + e, q.y, 1.1, 'b20'); x = q.x; y = q.y; } }
    for (const q of s.g) { const w = q.w / 2, c = q.ok === 3 ? 'dark40' : q.ok ? 'a40' : 'a', o = q.ok && q.ok < 3; if (!q.ok) { p.box(q.x, q.y, q.w - 5, 1.6, 'a10', 0.8); p.box(q.x, q.y, q.w * 0.32, 1.6, 'a40', 0.8); }
      for (const e of [-1, 1]) { const x = q.x + e * w; p.box(x + 1.6, q.y - 0.6, 6, 2, 'b20', 1); p.line(x, q.y, x, q.y + 16, 1.5, 'dark'); p.shape([x, q.y + 16.6, x, q.y + 8, x - e * 10, q.y + 12.3 + (o ? 2 : 0)], c); } }
    const x = s.x, a = -s.l; p.box(x + 1.4, Y0 - 3, 9, 15, 'b20', 4, a); for (const e of [-2.1, 2.1]) p.line(x + e - sin(a) * -9, Y0 - 9, x + e - sin(a) * 7, Y0 + 7, 1.7, 'dark'); for (const e of [-1, 1]) { p.line(x + e * 3.4, Y0 + 1, x + e * 7.4, Y0 + 7, 0.9, 'dark60'); p.dot(x + e * 3.6, Y0 + 1, 1.4, 'a'); } p.baton(x, Y0, 3.4, a); p.box(x, Y0 - 3.4, 6.8, 1.8, 'a', 0.9, a);
    for (const q of s.e) this.fir(p, q.x, q.y, q.r); for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 170, 2.6, i < 3 - s.miss ? 'a' : 'b20');
  },
});
