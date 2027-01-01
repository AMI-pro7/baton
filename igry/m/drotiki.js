// Дротики: первая нить ходит поперёк, вторая вдоль. Два касания, и дротик летит на их перекрестье.
const hard = (s) => Math.min(1, s.score / 44), CX = 50, CY = 100, R = 35;
game({
  id: 'drotiki', lvl: 2, tag: 'tap', fam: 'cross',
  name: { ru: 'Дротики', en: 'Darts' }, how: { ru: 'Два касания: поперёк и вдоль', en: 'Two taps: across, then up and down' },
  ink: ['#fbf1de', '#f0512f', '#2f7f72', '#2a2228'], sky: ['b50+dark30', 'b40+dark50'], music: 'night', goals: [4, 8, 14, 21, 30, 40, 52, 66],
  text: { ru: 'Светлая нить ходит по мишени туда и обратно: коснись, и она замрёт. Затем пойдёт вторая, поперёк первой. После второго касания дротик летит на перекрестье. Попал в красный круг: очко, в самую его середину: два. Круг переезжает и понемногу уменьшается. Три дротика мимо красного, и партия окончена.', en: 'A pale thread glides across the board: tap to freeze it. Then a second one moves the other way. After your second tap the dart flies to where they cross. The red circle gives one point, its very middle two. The circle moves about and slowly shrinks. Three darts outside the red end the game.' },
  start(s) { s.t = 0; s.n = 0; s.miss = 0; s.old = []; s.shake = 0.01; this.next(s, 1); },
  next(s, first) { const h = hard(s), a = rand(6.283), r = first ? 0 : rand(8, mix(16, 25, h)); s.sx = CX + cos(a) * r; s.sy = CY + sin(a) * r; s.sr = mix(13.5, 6.5, h); s.ph = 0; s.f = rand([0, 3.1416]); s.x = CX; s.y = CY; s.left = 420; s.fly = 0; s.wait = 0; if (s.old.length > 2) s.old.shift(); },
  step(s, hand) {
    const h = hard(s), A = mix(30, 41, h); s.t++; s.shake *= 0.86; if (s.wait) { if (--s.wait === 0) this.next(s); return; }
    if (s.fly) { if (++s.fly < 13) return; const e = dist(s.x - s.sx, s.y - s.sy); s.fly = 0; s.wait = 34; s.shake = 1; if (e > s.sr + 1.4) { fx(e < s.sr + 6 ? 'near' : 'hit', s.x, s.y); if (e < s.sr + 6) fx('hit', s.x, s.y); s.wait = 48; s.old.push({ n: ++s.n, x: s.x, y: s.y, off: 1 }); if (s.t > 600 && ++s.miss > 2) s.dead = true; return; } const v = e < s.sr * 0.5 ? 2 : 1; s.score += v; s.old.push({ n: ++s.n, x: s.x, y: s.y, off: 0 }); fx(v > 1 ? 'coin' : 'note', s.x, s.y, v); return; }
    s.f += mix(0.024, 0.064, h); if (s.ph === 0) s.x = CX + A * sin(s.f); else s.y = CY + A * sin(s.f);
    if (hand.tap) { if (s.ph === 0) { s.ph = 1; s.f = s.sy > CY ? 3.1416 : 0; s.left = 420; fx('jump', s.x, CY + 40); } else { s.fly = 1; fx('jump', s.x, s.y); } } else if (--s.left <= 0) { fx('hit', CX, CY); s.wait = 30; if (++s.miss > 2) s.dead = true; }
  },
  bot(s) { if (s.wait || s.fly) return false; const v = mix(30, 41, hard(s)) * mix(0.024, 0.064, hard(s)); return s.ph === 0 ? Math.abs(s.x - s.sx) < v * 0.7 : Math.abs(s.y - s.sy) < v * 0.7; },
  dart(p, x, y, k, off) { const X = x + 9 * k, Y = y - 12 * k; p.line(x + 1.6, y - 2.4, X + 1.6, Y - 2.4, 1.6 * k, 'dark30'); p.line(x, y, X, Y, 1.1 * k, 'dark'); p.line(x + 3 * k, y - 4 * k, x + 7 * k, y - 9.4 * k, 2.8 * k, off ? 'dark60' : 'a40+dark60'); const c = off ? 'dark50' : 'a'; p.shape([X - 2.4 * k, Y + 3.2 * k, X - 3.6 * k, Y - 1.6 * k, X + 1.4 * k, Y - 6.6 * k, X + 1.4 * k, Y - 1.4 * k], c); p.shape([X - 2.4 * k, Y + 3.2 * k, X + 2.8 * k, Y + 2.6 * k, X + 5.4 * k, Y - 3.4 * k, X + 1.4 * k, Y - 1.4 * k], c === 'a' ? 'a70' : c); },
  draw(s, p) {
    p.dot(50, 150, 74, 'b40+dark30'); p.dot(50, 142, 58, 'b40+dark20'); p.box(50, 12, 130, 74, 'a30+dark60'); p.box(50, 49, 130, 3, 'a40+dark40'); for (const x of [18, 50, 82]) p.box(x, 16, 26, 50, 'a30+dark50', 2); p.line(50, 200, 50, 172, 1.2, 'dark'); p.shape([41, 164, 59, 164, 54, 174, 46, 174], 'a70'); p.box(50, 163.4, 19, 1.8, 'paper', 0.9);
    const o = s.shake * sin(s.wait * 1.1) * 0.7, x = CX + o; p.dot(x + 1.4, CY - 2.6, R + 6, 'dark60'); p.dot(x, CY, R + 5, 'dark'); p.ring(x, CY, R + 3.4, 1, 'paper'); p.dot(x, CY, R, 'b60'); p.dot(x, CY, R - 7, 'paper'); p.dot(x, CY, R - 15, 'b40'); p.dot(x, CY, R - 22, 'paper'); p.dot(x, CY, 5, 'b70'); for (let i = 0; i < 6; i++) { const a = i * 1.0472 + 0.5236; p.line(x + cos(a) * 5, CY + sin(a) * 5, x + cos(a) * R, CY + sin(a) * R, 0.6, 'dark60'); }
    p.dot(s.sx + o, s.sy, s.sr + 1.2, 'paper'); p.dot(s.sx + o, s.sy, s.sr, 'a'); p.dot(s.sx + o, s.sy, s.sr * 0.72, 'paper'); p.dot(s.sx + o, s.sy, s.sr * 0.5, 'a');
    for (const q of s.old) this.dart(p, q.x + o, q.y, q.n === s.n && s.wait ? 1 : 0.8, q.off);
    if (!s.wait) { const on = s.ph === 0; p.line(s.x, 58, s.x, 142, on ? 1.5 : 0.9, on ? 'paper' : 'a'); for (const y of [57, 143]) p.dot(s.x, y, on ? 3 : 2.2, on ? 'paper' : 'a'); if (!on) { p.line(8, s.y, 92, s.y, 1.5, 'paper'); for (const u of [7, 93]) p.dot(u, s.y, 3, 'paper'); } }
    if (s.fly) { const k = s.fly / 13; this.dart(p, mix(54, s.x, k), mix(34, s.y, k), mix(2, 1, k), 0); }
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark70');
  },
});
