// Трактор: веди его пальцем вдоль золотой полосы, собирай колосья и не наезжай на камни.
const hard = (s) => Math.min(1, s.score / 300), ME = 62, ROW = 17;
game({
  id: 'traktor', lvl: 1, drag: true, tag: 'drag', fam: 'follow',
  name: { ru: 'Трактор', en: 'Tractor' }, how: { ru: 'Веди трактор по колосьям мимо камней', en: 'Steer along the wheat, avoid stones' },
  ink: ['#fbf4dc', '#eda621', '#5d9c62', '#33291f'], sky: ['a40+dark10', 'a40+dark10'], music: 'bright', goals: [18, 40, 70, 115, 170, 235, 310, 400],
  text: { ru: 'Трактор едет сам, а ты ведёшь его пальцем влево и вправо. Держись золотой полосы: каждый ряд колосьев даёт очко, а десять рядов подряд без пропуска дают ещё три. Камни лежат там, где полоса поворачивает, так что не зевай. Три камня, и трактор едет в гараж.', en: 'The tractor drives itself and you steer it left and right with your finger. Stay on the golden strip: every row of wheat is a point, and ten rows without a miss give three more. Stones lie where the strip turns, so stay sharp. Three stones and the tractor goes to the garage.' },
  start(s) { s.x = 50; s.v = 0.5; s.far = 0; s.a = []; s.k = []; s.n = 0; s.miss = 0; s.age = 0; s.run = 0; s.soft = 0; s.cx = 50; s.to = 50; s.next = 0; s.i = 0; s.calm = 3; s.tilt = 0; s.y0 = 96; for (let i = 0; i < 8; i++) this.row(s, 96 + i * ROW); s.next = ROW; },
  row(s, y) { // полоса петляет; камень ложится там, куда едет зазевавшийся
    const h = hard(s); s.i++; const flat = Math.abs(s.to - s.cx) < 1; if (flat) s.calm--; if (flat && s.calm < 1 && rand() < mix(0.6, 0.85, h)) { const was = s.cx, d = mix(20, 34, h) * rand(0.8, 1.15) * (rand() < 0.5 ? -1 : 1); s.to = clamp(s.cx + d, 18, 82); if (Math.abs(s.to - s.cx) < 15) s.to = clamp(s.cx - d, 18, 82); s.calm = 4; if (s.i > 9) s.k.push({ n: ++s.n, x: was + (s.to < was ? 3 : -3), y: y + ROW * (Math.abs(s.to - was) / mix(7, 13, h)) + 8, r: rand(6, 7.6), hit: 0 }); }
    s.cx += clamp(s.to - s.cx, -mix(7, 13, h), mix(7, 13, h)); s.a.push({ n: ++s.n, x: s.cx, y, got: 0 }); if (s.i > 8 && flat && s.calm > 0 && rand() < mix(0.32, 0.55, h)) { const lazy = Math.abs(s.x - s.cx), x = lazy > 23 && lazy < 48 ? s.x : s.cx + (s.cx > 50 ? -1 : 1) * rand(mix(33, 25, h), 44); if (x > 8 && x < 92) s.k.push({ n: ++s.n, x, y, r: rand(5, 7), hit: 0 }); }
  },
  step(s, hand) { s.age++; /* первые 11 секунд ошибки ничего не стоят */
    s.v = mix(0.5, 2.3, hard(s)); s.far += s.v; if (s.soft > 0) s.soft--; const dx = clamp(hand.dx, -3, 3); s.x = clamp(s.x + dx, 11, 89); s.tilt += (clamp(-dx * 0.14, -0.3, 0.3) - s.tilt) * 0.12; if ((s.next -= s.v) <= 0) { this.row(s, 214 + s.next); s.next += ROW; }
    for (const q of s.a) { q.y -= s.v; if (!q.got && q.y < ME + 14) { if (q.y > ME - 2 && Math.abs(q.x - s.x) < 15) { q.got = 1; s.score++; s.run++; if (s.run % 10 === 0) { s.score += 3; fx('coin', s.x, ME + 18, 3); } else fx(s.run % 2 ? 'eat' : 'land', q.x, q.y); } else if (q.y <= ME - 2) { q.got = 2; s.run = 0; } } }
    for (const q of s.k) { q.y -= s.v; if (q.hit) { q.x += q.hit * 1.4; continue; } if (!s.soft && Math.abs(q.x - s.x) < 7 + q.r && Math.abs(q.y - ME) < 11 + q.r * 0.7) { q.hit = q.x < s.x ? -1 : 1; s.soft = 70; s.miss += s.age > 660 ? 1 : 0; fx('hit', (q.x + s.x) / 2, q.y); if (s.miss > 2) s.dead = true; } }
    s.a = s.a.filter((q) => q.y > -30); s.k = s.k.filter((q) => q.y > -30);
  },
  bot(s) { const q = s.a.find((z) => z.y > ME + 12) ?? s.a.at(-1); let to = q.x; for (const k of s.k) if (!k.hit && k.y > ME - 14 && k.y < ME + 44 && Math.abs(k.x - to) < k.r + 11) to = k.x + (to < k.x ? -1 : 1) * (k.r + 12); return clamp((to - s.x) * 0.16, -2.2, 2.2); },
  draw(s, p) {
    const f = (m) => s.far % m; for (const x of [-1, 101]) { p.box(x, 90, 15, 400, 'b60'); for (let i = -1; i < 6; i++) { const y = i * 48 - f(48) + (x < 0 ? 0 : 24); p.dot(x, y, 9, 'b'); p.dot(x - 2, y + 2.4, 5, 'b60+paper'); } }
    for (let i = 0; i < 6; i++) p.box(15.6 + i * 13.8, 90, 1.6, 400, 'a40+dark20', 0.8);
    for (const q of s.a) { const { x, y } = q; if (q.got === 1) { p.box(x, y, 24, 15, 'a30+dark40', 3); for (const e of [-7.5, 0, 7.5]) p.box(x + e, y, 2, ROW + 0.6, 'a30+dark55', 1); continue; } p.box(x + 1, y - 1.6, 24, 14.6, 'a50+dark30', 4); p.box(x, y, 24, 14.6, 'a', 4); for (const e of [-7.5, 0, 7.5]) { p.box(x + e, y - 0.6, 1.3, 9, 'a+dark20', 0.6); p.box(x + e - 1.9, y + 2.4, 2.4, 5, 'a50', 1.2, 0.35); p.box(x + e + 1.9, y + 2.4, 2.4, 5, 'a50', 1.2, -0.35); } }
    for (const q of s.k) { p.dot(q.x + 1.2, q.y - 1.8, q.r, 'a40+dark40'); p.dot(q.x, q.y, q.r, 'dark50'); p.dot(q.x + q.r * 0.5, q.y - q.r * 0.3, q.r * 0.66, 'dark50'); p.dot(q.x - q.r * 0.24, q.y + q.r * 0.3, q.r * 0.55, 'dark30'); }
    const x = s.x, y = ME, a = s.tilt + (s.soft ? sin(s.soft * 0.3) * 0.003 * s.soft : 0), c = sin(a + 1.5708), n = sin(a), B = (u, v, w, h, q, o = 0) => p.box(x + u * c - v * n, y + u * n + v * c, w, h, q, o, a); p.box(x + 1.6, y - 2.4, 22, 27, 'a40+dark40', 4, a);
    for (const e of [-8.6, 8.6]) { B(e, -5, 6, 14, 'dark', 2); for (const k of [-4.6, -1.5, 1.6, 4.7]) B(e, -5 + k, 6, 0.9, 'dark60'); B(e * 0.82, 9, 4, 8, 'dark', 1.6); } B(0, 5, 10.6, 16, 'b', 3); B(0, 6.5, 6.4, 10, 'b+dark20', 1.6); B(0, 12.2, 9, 2.2, 'paper', 1); B(0, -4.6, 13, 13, 'b', 3); B(0, -4.6, 10.4, 10.4, 'paper', 2.4); B(3.4, 3.2, 2, 3.4, 'dark', 1); B(0, 16.4, 27, 4.2, 'dark', 1.6); B(0, 17, 25, 2, 'paper40+dark30', 1); p.baton(x + 4.6 * n, y - 4.6 * c, 3.1, a);
    p.box(86, 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'b' : 'dark20');
  },
});
