// Боулинг: стрелка качается, тапни, чтобы пустить шар. На каждую расстановку три шара.
const hard = (s) => Math.min(1, s.score / 150), Y0 = 47, SP = 1.75, LAY = [[0, 0], [-5.4, 9], [5.4, 9], [-10.8, 18], [0, 18], [10.8, 18], [-16.2, 27], [-5.4, 27], [5.4, 27], [16.2, 27]];
game({
  id: 'bouling', lvl: 2, tag: 'tap', fam: 'angle',
  name: { ru: 'Боулинг', en: 'Bowling' }, how: { ru: 'Тапни, когда стрелка смотрит на кегли', en: 'Tap when the arrow points at the pins' },
  ink: ['#fcf0dc', '#ea4b3b', '#3b6fa8', '#2b2536'], sky: ['b40', 'b70'], music: 'dance', goals: [12, 28, 50, 80, 120, 165, 215, 270],
  text: { ru: 'Стрелка качается, и шар покатится туда, куда она смотрит в миг касания. Сбей все кегли, у тебя три шара на расстановку. Всё одним шаром: страйк и три очка сверху. Потом кеглей больше, стрелка быстрее, а шаров только два. Кегли остались, а шары кончились, и игра окончена.', en: 'The arrow swings and the ball rolls wherever it points when you tap. Knock down every pin, with three balls per rack. All in one go is a strike with three extra points. Later there are more pins, a faster arrow and only two balls. Run out of balls with pins standing and the game is over.' },
  start(s) { s.n = 0; s.a = 0.6; s.rack = 0; this.rack(s); },
  rack(s) { s.rack++; const k = s.rack < 3 ? 3 : s.rack < 6 ? 6 : 10, h = hard(s), ox = s.rack === 1 ? 0 : rand(-1, 1) * mix(6, 14, h) * (k === 10 ? 0.9 : 1); s.p = LAY.slice(0, k).map(([x, y]) => ({ n: ++s.n, x: 50 + ox + x, y: 108 + y, u: 0, v: 0, t: 0, a: 0 })); s.max = s.rack > 9 ? 2 : 3; s.balls = s.max; this.aim(s); },
  aim(s) { s.ph = 0; s.x = 50; s.y = Y0; s.left = 480; s.k = 0; s.hits = 0; s.th = 0.36 * sin(s.a); },
  step(s, hand) {
    for (const q of s.p) if (q.t) { q.t++; q.x += q.u; q.y += q.v; q.u *= 0.95; q.v *= 0.94; q.a += q.u > 0 ? -0.12 : 0.12; }
    if (s.ph === 0) { s.a += mix(0.026, 0.06, hard(s)); s.th = 0.36 * sin(s.a); if (hand.tap) { s.ph = 1; s.balls--; fx('jump', 50, Y0); } else if (--s.left <= 0) { s.balls--; fx('boom', 50, Y0); if (s.balls <= 0) s.dead = true; else this.aim(s); } return; }
    s.k++;
    if (s.ph === 1) {
      s.x += sin(s.th) * SP; s.y += cos(s.th) * SP; const knock = (q, u, v) => { q.t = 1; q.u = u; q.v = v; s.hits++; s.score++; fx('hit', q.x, q.y + 4); };
      for (const q of s.p) { if (q.t) continue; const dx = q.x - s.x, dy = q.y - s.y, d = dist(dx, dy); if (d < 8.6) { knock(q, (dx / d) * 1.5, (dy / d) * 1.1 + 0.6); continue; } for (const w of s.p) if (w.t > 1 && w.t < 30 && dist(q.x - w.x, q.y - w.y) < 7) { const ex = q.x - w.x, ey = q.y - w.y, e = dist(ex, ey) || 1; knock(q, (ex / e) * 1.1, (ey / e) * 0.8 + 0.3); break; } }
      if (s.y > 160 || Math.abs(s.x - 50) > 48) { s.ph = 2; s.k = 0; }
    } else if (s.k > 30) {
      const up = s.p.filter((q) => !q.t); if (!up.length) { if (s.balls === s.max - 1) { s.score += 3; fx('coin', 50, 118, 3); } else fx('note', 50, 118); this.rack(s); } else { if (s.balls <= 0) { s.dead = true; return; } if (!s.hits) fx('boom', 50, 60); else if (up.length === 1) fx('near', up[0].x, up[0].y); s.p = up; this.aim(s); }
    }
  },
  bot(s) { if (s.ph) return false; let best = 0, k = 0; for (const f of s.p) for (const e of [0, 3, -3, 6, -6]) { const z = (f.x + e - 50) / (f.y - Y0), n = s.p.filter((q) => Math.abs(50 + z * (q.y - Y0) - q.x) < 8).length - Math.abs(e) * 0.01; if (n > best) { best = n; k = z; } } return Math.abs(sin(s.th) / cos(s.th) - k) < mix(0.014, 0.022, hard(s)); },
  pin(p, q) { const k = q.t ? Math.max(0, 1 - q.t / 34) : 1; if (k <= 0) return; const z = sin(q.a), c = cos(q.a), b = (v, w, h, i, r) => p.box(q.x - z * v, q.y + c * v, w, h, i, r, q.a); if (!q.t) p.box(q.x, q.y - 0.6, 8.4, 2.4, 'dark30', 1.2); b(4.4, 7.8, 10, 'dark', 3.9); b(10.6, 4.4, 8, 'dark', 2); b(14, 5.8, 5.8, 'dark', 2.9); b(4.4, 6.4, 8.6, 'paper', 3.2); b(10.4, 3, 7, 'paper', 1.4); b(14, 4.4, 4.4, 'paper', 2.2); b(10.3, 3.2, 1.7, 'a', 0.3); },
  draw(s, p) {
    p.box(50, 160, 130, 46, 'b60+dark50'); p.box(50, 146, 110, 9, 'a', 2); for (let i = 0; i < 5; i++) p.star(18 + i * 16, 146, 3, 5, 'paper', 1.57); p.shape([-10, -20, 110, -20, 92, 141, 8, 141], 'b60+dark40'); p.shape([0, -20, 100, -20, 85, 141, 15, 141], 'dark70'); p.shape([6, -20, 94, -20, 80, 141, 20, 141], 'a20+b10'); for (let i = 1; i < 6; i++) p.line(6 + i * 14.66, -20, 20 + i * 10, 141, 0.5, 'a30+dark10'); p.shape([16, 100, 84, 100, 80, 141, 20, 141], 'a10'); p.line(11.6, 60, 88.4, 60, 0.9, 'dark40'); for (let i = -2; i < 3; i++) p.shape([50 + i * 12 - 2, 68 - Math.abs(i) * 2, 50 + i * 12 + 2, 68 - Math.abs(i) * 2, 50 + i * 12, 73 - Math.abs(i) * 2], 'a50');
    if (s.ph === 0) { const u = sin(s.th), v = cos(s.th), at = (d, e) => [50 + u * d + v * e, Y0 + v * d - u * e]; const q0 = at(10, 0), q1 = at(34, 0), h0 = at(32, -5.4), h1 = at(32, 5.4), h2 = at(43, 0); p.line(q0[0], q0[1], q1[0], q1[1], 3.6, 'a'); p.shape([...h0, ...h1, ...h2], 'a'); }
    const ball = () => { const r = mix(7, 4.8, clamp((s.y - Y0) / 90, 0, 1)), a = s.k * 0.3; p.box(s.x + 1, s.y - r + 0.4, r * 2, 2.6, 'dark30', 1.3); p.dot(s.x, s.y, r + 0.7, 'dark'); p.dot(s.x, s.y, r, 'b'); p.dot(s.x - r * 0.36, s.y + r * 0.4, r * 0.2, 'paper'); for (const e of [0, 0.7, 1.4]) p.dot(s.x + sin(a + e) * r * 0.5, s.y + cos(a + e) * r * 0.5, r * 0.14, 'dark'); };
    const list = s.p.slice().sort((a, b) => b.y - a.y); let done = s.ph === 2; for (const q of list) { if (!done && q.y < s.y) { ball(); done = true; } this.pin(p, q); } if (!done) ball();
    for (let i = 3 - s.max; i < 3; i++) { const on = i - 3 + s.max < s.balls; p.dot(81 + i * 7, 168, 3, 'dark'); p.dot(81 + i * 7, 168, 2.3, on ? 'b40' : 'dark80'); }
  },
});
