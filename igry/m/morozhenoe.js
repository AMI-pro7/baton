// Мороженое: веди рожок и лови шарики, они встают башней. Башня гнётся, если дёргать.
const hard = (s) => Math.min(1, s.score / 80), BY = 54, HH = 10.5, INK = ['a', 'b70', 'dark60+a70', 'paper'];
const topX = (s, i = s.w.length) => { let x = s.x; for (let j = 0; j < i && j < s.w.length; j++) x += s.w[j].d; return x + s.lean * i; }, topY = (s) => BY + s.w.length * HH;
game({
  id: 'morozhenoe', lvl: 1, tag: 'drag', drag: true, fam: 'catch',
  name: { ru: 'Мороженое', en: 'Ice Cream' }, how: { ru: 'Веди рожок, лови шарики в башню', en: 'Move the cone, stack the scoops' },
  ink: ['#edf8fb', '#ff6f8f', '#f4b544', '#4b3243'], sky: ['a10', 'paper'], music: 'bright', goals: [8, 20, 36, 56, 80, 108, 140, 176],
  text: { ru: 'Из киоска падают шарики мороженого. Веди рожок пальцем и лови их в башню. Шарик точно по центру стоит два очка, готовый рожок с вишенкой ещё три. Высокая башня гнётся, если дёргать, поэтому встань под шариком заранее. Три упавших шарика, и конец.', en: 'Scoops of ice cream drop from the kiosk. Move the cone with your finger and stack them into a tower. A scoop right in the centre is worth two points, a finished cone with a cherry three more. A tall tower bends when you jerk it, so get under the scoop early. Three dropped scoops end the game.' },
  start(s) { s.x = 50.5; s.w = []; s.lean = 0.001; s.miss = 0; s.n = 0; s.q = []; s.wait = 30; s.up = 0; s.size = 3; s.sp = []; s.from = 50; this.shelf(s); },
  shelf(s) { s.from = clamp(s.from + rand([-1, 1]) * rand(mix(12, 30, hard(s)), mix(26, 62, hard(s))), 16, 84); if (s.from === 16 || s.from === 84) s.from = rand(34, 66); s.c = Math.floor(rand(4)); },
  step(s, hand) {
    const was = s.x; s.x = clamp(s.x + hand.dx, 9, 91); s.lean += (clamp((was - s.x) * 0.9, -2.4, 2.4) - s.lean) * 0.12; for (const f of s.sp) f.t--; s.sp = s.sp.filter((f) => f.t > 0);
    if (s.up) { s.up++; if (s.up > 40) { s.up = 0; s.w = []; s.lean = 0.001; s.size = Math.min(5, 3 + Math.floor(s.score / 30)); } }
    const gap = Math.round(mix(165, 62, hard(s))); if (!s.up && --s.wait <= 0) { s.q.push({ n: ++s.n, x: s.from, y: 139, c: s.c, v: mix(0.55, 1.3, hard(s)), ok: 1 }); fx('jump', s.from, 139); this.shelf(s); s.wait = gap; }
    for (const q of s.q) { const t = topY(s), x = topX(s), y0 = q.y; q.y -= q.v; if (!s.up && q.ok && y0 > t && q.y <= t) { const d = q.x - x; if (Math.abs(d) < mix(12, 8.6, hard(s))) { q.ok = 2; const clean = Math.abs(d) < 4.4; s.w.push({ n: q.n, d: clamp(d, -6, 6) * 0.8 - s.lean, c: q.c }); s.score += clean ? 2 : 1; fx(clean ? 'coin' : 'eat', q.x, t, clean ? 2 : 1); if (s.w.length >= s.size) { s.up = 1; s.score += 3; fx('coin', x, t + 14, 3); } } else q.ok = 0; }
      if (q.ok !== 2 && q.y < 33) { q.ok = 2; s.sp.push({ n: q.n, x: q.x, c: q.c, t: 120 }); if (!s.up) { s.miss++; fx('hit', q.x, 32); if (s.miss > 2) s.dead = true; } } }
    s.q = s.q.filter((q) => q.ok !== 2);
  },
  bot(s) { let b = null; for (const q of s.q) if (q.ok === 1 && q.y > topY(s) && (!b || q.y < b.y)) b = q; const x = b ? b.x : s.from; return clamp((x - topX(s)) * 0.13, -2.2, 2.2); },
  ball(p, x, y, c, r = 7.6) { const k = INK[c]; if (c === 3) p.edge = 0.5; p.dot(x, y, r, k); p.box(x, y - r * 0.55, r * 2.16, r * 0.62, k, r * 0.3); p.edge = 0; if (c === 3) { p.dot(x, y, r - 0.2, k); } p.dot(x - r * 0.32, y + r * 0.34, r * 0.2, c === 3 ? 'b20' : 'paper'); },
  draw(s, p) {
    p.dot(84, 118, 9, 'b30'); p.dot(20, 70, 40, 'a10'); p.dot(84, 62, 46, 'a10'); p.box(50, 45, 130, 32, 'b20'); p.box(50, 60.4, 130, 1.4, 'b40'); p.box(50, 1, 130, 62, 'b40'); p.box(50, 31.4, 130, 2, 'b50+dark10');
    p.box(50, 176, 112, 50, 'a20'); p.box(50, 152, 112, 6, 'dark60'); for (let i = 0; i < 7; i++) { const c = i % 2 ? 'paper' : 'a80'; p.box(6.5 + i * 14.5, 146, 14.6, 12, c); p.dot(6.5 + i * 14.5, 140, 7.3, c); } p.box(50, 152, 112, 3, 'dark70');
    { const x = s.from; p.box(x, 145, 15, 9, 'dark80', 4); p.box(x, 149.5, 4, 7, 'dark80', 1.5); if (s.wait < 60 && !s.up) this.ball(p, x, 138.6, s.c, 7.6 * clamp((60 - s.wait) / 30, 0.05, 1)); }
    for (const f of s.sp) { const k = clamp(f.t / 30, 0.05, 1); p.box(f.x, 32.6, 20 * k, 3.4, INK[f.c] === 'paper' ? 'dark10' : INK[f.c], 1.7); p.box(f.x + 2, 34, 11 * k, 3.4, INK[f.c] === 'paper' ? 'dark10' : INK[f.c], 1.7); }
    const U = s.up ? s.up * s.up * 0.09 : 0, x = s.x, y = BY + U; if (!s.up) p.box(x, 30.4, 19, 2.4, 'dark20', 1.2);
    p.shape([x - 8, y - 6, x + 8, y - 6, x + 0.9, y - 23, x - 0.9, y - 23], 'b+dark20'); p.line(x - 4.4, y - 7, x + 1.6, y - 20, 0.9, 'b+dark40'); p.line(x + 4.4, y - 7, x - 1.6, y - 20, 0.9, 'b+dark40'); p.box(x, y - 5.6, 18.4, 4.2, 'b+dark10', 1.8);
    for (let i = 0; i < s.w.length; i++) this.ball(p, topX(s, i + 1), y + i * HH + 1.4, s.w[i].c);
    if (s.up) { const X = topX(s), Y = y + s.w.length * HH; p.line(X, Y + 1, X + 2.4, Y + 6, 0.8, 'dark'); p.dot(X, Y, 3, 'a+dark20'); p.dot(X - 0.9, Y + 1, 0.8, 'paper'); }
    else { const X = topX(s), Y = topY(s) - 4; p.ring(X, Y + 2.6, 9.4, 1, 'dark30', 0.5, 1.571); }
    for (const q of s.q) this.ball(p, q.x, q.y, q.c);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
