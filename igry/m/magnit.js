// Магнит: кран ездит сам. Держи палец — магнит тянет железки, отпусти над кузовом — они падают.
const hard = (s) => Math.min(1, s.score / 75), MY = 98, FL = 45, BED = 60, wide = (s) => mix(30, 21, hard(s)), V = (s) => mix(0.5, 1.05, hard(s));
game({
  id: 'magnit', lvl: 2, hold: true, fam: 'carry',
  name: { ru: 'Магнит', en: 'Magnet' }, how: { ru: 'Держи магнит, отпусти над кузовом', en: 'Hold to grab, let go over the truck' },
  ink: ['#f7efe6', '#ff8a2b', '#5a6fa8', '#262b45'], sky: ['a30+b10', 'b40'], music: 'march', goals: [5, 11, 19, 28, 38, 49, 61, 74],
  text: { ru: 'Кран ездит туда и обратно сам. Держи палец, и магнит поднимет железки, над которыми едет. Отпусти над кузовом грузовика, и они упадут туда. За один проход можно взять до трёх штук, тогда будет ещё два очка. Полоска показывает заряд магнита, железо в кузове его пополняет.', en: 'The crane moves back and forth by itself. Hold your finger and the magnet lifts the metal it passes over. Let go above the truck and everything drops in. You can carry up to three at once, and that gives two extra points. The bar is the charge of the magnet, only metal in the truck fills it up.' },
  start(s) { s.x = 64.5; s.d = -1; s.n = 0; s.q = []; s.e = 1000; s.on = 0; s.tx = 72.5; s.jolt = 0.01; s.got = 0; for (let i = 0; i < 4; i++) this.add(s, 7 + i * 12); },
  add(s, at) { let x = at ?? 0, q = 0; if (at === undefined) do { x = rand(6, 46); } while (++q < 30 && s.q.some((o) => !o.h && Math.abs((o.up ? o.to : o.x) - x) < 10)); const k = ++s.n; s.q.push({ n: k, x: at === undefined ? -10.5 : x + 0.5, to: x + 0.5, y: FL, v: 0, h: 0, k: k % 9 === 0 ? 3 : k % 3, up: at === undefined ? 1 : 0 }); },
  step(s, hand) {
    s.e -= mix(0.68, 2.3, hard(s)); if (s.e <= 0) { s.dead = true; return; } s.x += s.d * V(s); if (s.x < 8 && s.d < 0) s.d = 1; if (s.x > 92 && s.d > 0) s.d = -1; s.on = hand.down ? 1 : 0; s.jolt *= 0.88; const held = s.q.filter((q) => q.h); let fall = 0, lost = 0;
    for (const q of s.q) {
      if (q.up) { q.x += 0.7; if (q.x > q.to) q.up = 0; } if (q.h) { if (!s.on) { q.h = 0; q.v = 0; q.f = 1; } else { q.x += (s.x + (q.h === 1 ? 0 : q.h === 2 ? -6.5 : 6.5) - q.x) * 0.3; q.y += (MY - 11.5 - (q.h > 1 ? 1.5 : 0) - q.y) * 0.14; } continue; }
      if (q.f) { q.v += 0.1; q.y -= q.v; if (q.y < BED && q.y > BED - 9 && Math.abs(q.x - s.tx) < wide(s) / 2) { fall++; q.got = 1; const g = q.k === 3 ? 3 : 1; s.score += g; s.e = Math.min(1000, s.e + 190 + g * 20); fx('land', q.x, BED); if (g > 1) fx('coin', q.x, BED + 8, g); } else if (q.y <= FL) { q.y = FL; q.f = 0; q.v = 0; fx('hit', q.x, FL); if (q.x > 50) { q.got = 1; lost++; } } continue; }
      if (s.on && held.length < 3 && Math.abs(q.x - s.x) < 6.5) { q.h = [1, 2, 3].find((k) => !held.some((o) => o.h === k)); held.push(q); s.jolt = 1; fx('note', s.x, MY, held.length + 2); } }
    if (fall > 2) { s.score += 2; fx('coin', s.tx, BED + 14, 2); } if (fall) s.got = 30; if (s.got > 0 && --s.got === 0) s.tx = clamp(s.tx + rand(-4, 4), 69, 76); s.q = s.q.filter((q) => !q.got); while (s.q.filter((q) => !q.h && !q.f).length < 4) this.add(s);
  },
  bot(s) { const held = s.q.some((q) => q.h); if (held) return Math.abs(s.x - s.tx) > 3.2; return s.q.some((q) => !q.h && !q.f && Math.abs(q.x - s.x - s.d * 4) < 6); },
  iron(p, q) { const { x, y } = q; if (q.k === 0) { p.star(x, y, 6.6, 8, 'dark70'); p.dot(x, y, 4.2, 'dark50'); p.dot(x, y, 2, 'paper'); } else if (q.k === 1) { p.box(x, y, 9, 11, 'b', 1.6); p.box(x, y + 1, 9, 3.4, 'paper'); p.box(x, y + 5.2, 8, 1.4, 'dark60', 0.7); p.box(x, y - 5.2, 8, 1.4, 'dark60', 0.7); } else if (q.k === 2) { p.box(x, y, 11.4, 4, 'dark60', 1.4, 0.3); p.ring(x - 5, y - 1.6, 3.6, 1.8, 'dark60'); p.ring(x + 5, y + 1.6, 3.6, 1.8, 'dark60'); } else { p.star(x, y, 7.4, 5, 'a'); p.star(x, y, 4, 5, 'a40'); } },
  draw(s, p) {
    p.dot(26, 120, 15, 'a50'); for (const [x, w, h] of [[10, 26, 40], [34, 20, 58], [56, 24, 34], [84, 30, 48]]) { p.box(x, 38 + h / 2, w, h, 'b45+a10'); } p.box(34, 104, 5, 22, 'b45+a10'); p.box(50, 8, 140, 64, 'b60+dark30'); p.box(50, 39.4, 140, 2, 'b40+dark20'); p.box(30, 34, 58, 8, 'b60+dark50', 3);
    p.box(50, 139, 130, 5, 'dark'); p.box(50, 139, 130, 1.4, 'a'); if (s.on) p.shape([s.x - 9, MY - 5, s.x + 9, MY - 5, s.x + 7, FL - 5, s.x - 7, FL - 5], 'a25+b12'); const w = wide(s), t = s.tx, j = s.got > 20 ? -0.8 : 0; for (const q of s.q) if (!q.h) this.iron(p, q);
    for (const e of [-w / 2 + 5, w / 2 - 4, w / 2 + 11]) { p.dot(t + e, 41, 5, 'dark'); p.dot(t + e, 41, 2, 'dark40'); } p.box(t + 7, 46, w + 19, 3, 'dark', 1); p.box(t + w / 2 + 11, 56, 15, 20, 'a', 3); p.box(t + w / 2 + 12.5, 60, 9, 7, 'paper', 1.6); p.box(t, 52.4 + j, w + 4, 12, 'a', 2); p.box(t, 51 + j, w - 4, 2, 'a+dark20', 1); for (const e of [-1, 1]) p.box(t + e * (w / 2 + 1.4), 55 + j, 3, 17, 'a+dark20', 1.2); if (s.got) for (const e of [-6, 0, 6]) p.dot(t + e, 59, 4, 'dark60');
    const x = s.x, y = MY + s.jolt * -1.4; for (const e of [-1, 1]) p.line(x + e * 2, 134, x + e * 5, y + 8, 1, 'dark'); p.box(x, 139, 17, 8, 'dark', 2.4); p.baton(x, 146.4, 3.2, 1.57); for (const e of [-5, 5]) p.dot(x + e, 142, 1.5, 'a50');
    p.box(x, y + 6, 15, 5, 'dark', 2); p.box(x, y, 21, 9, s.on ? 'a' : 'dark60', 3); p.box(x, y - 5.4, 22, 3, 'paper', 1); for (const q of s.q) if (q.h) this.iron(p, q);
    p.box(50, 156, 66, 5.4, 'dark', 2.7); p.box(18.4 + 31.6 * (s.e / 1000), 156, 63.2 * (s.e / 1000), 3.6, s.e < 280 ? 'paper' : 'a', 1.8);
  },
});
