// Тропа: камни в реке загораются по очереди. Запомни дорогу и перейди по ней на тот берег.
const X = (q) => 20 + (q % 3) * 30, Y = (s, q) => 46 + (88 / (s.rows + 1)) * (Math.floor(q / 3) + 1);
const road = (s) => { const want = Math.min(8, 2 + Math.floor(s.round * 0.7)); s.rows = s.round < 3 ? 3 : 4; let c = Math.floor(rand(3)); s.way = [c]; for (let r = 0; r < s.rows; r++) { const more = want - s.way.length - (s.rows - 1 - r), d = c === 0 ? 1 : c === 2 ? -1 : rand() < 0.5 ? 1 : -1; if (more > 0 && rand() < 0.75) { c += d; s.way.push(r * 3 + c); if (more > 1 && c + d >= 0 && c + d < 3) { c += d; s.way.push(r * 3 + c); } } if (r < s.rows - 1) s.way.push((r + 1) * 3 + c); } s.v = new Array(s.rows * 3).fill(0.001); s.sunk = new Array(s.rows * 3).fill(0); s.up = new Array(s.rows * 3).fill(0.001); s.round++; s.mode = 0; s.t = 34; s.i = 0; s.k = 0; };
const lost = (s, m, r) => { if (m.r !== r) { m.r = r; m.k = (m.k ?? -1) + 1; } return s.id % 5 < 2 && m.k > 1 + (s.id % 5); };
game({
  id: 'tropa', lvl: 2, tag: 'think', touch: true, fam: 'memory', rest: 24,
  name: { ru: 'Тропа', en: 'Stepping Stones' }, how: { ru: 'Запомни камни и перейди реку по ним', en: 'Remember the stones and cross the river' },
  ink: ['#f6f3da', '#ffb02e', '#35aeb0', '#24463f'], sky: ['b30', 'b30'], music: 'walk', goals: [6, 12, 20, 30, 42, 56, 72, 90],
  text: { ru: 'Камни в реке загораются один за другим: это безопасная дорога. Запомни её и тапай камни в том же порядке, от ближнего берега к дальнему. Неверный камень тонет и отнимает время, но попробовать можно снова.', en: 'The stones in the river light up one after another: that is the safe way. Remember it and tap the stones in the same order, from the near bank to the far one. A wrong stone sinks and costs time, but you can try again.' },
  start(s) { s.id = Math.floor(rand(9999)); s.round = 0; s.left = 1; s.go = 0.001; road(s); s.x = 50.001; s.y = 40.001; s.fx = 50; s.fy = 40; s.tx = 50; s.ty = 40; s.h = 1.001; },
  hop(s, x, y) { s.fx = s.x; s.fy = s.y; s.tx = x; s.ty = y; s.h = 0.001; },
  step(s, hand) {
    if (s.h < 1) { s.h = Math.min(1.001, s.h + 0.075); const k = Math.min(1, s.h); s.x = mix(s.fx, s.tx, k); s.y = mix(s.fy, s.ty, k); } for (let i = 0; i < s.v.length; i++) { s.up[i] = Math.min(0.999, s.up[i] + 0.05); s.sunk[i] = s.sunk[i] > 0 ? Math.min(0.999, s.sunk[i] + 0.06) : 0; }
    if (s.mode === 0) { if (--s.t > 0) return; if (s.i < s.way.length) { const q = s.way[s.i++]; s.v[q] = 1.001; fx('note', X(q), Y(s, q), s.i * 2); s.t = s.i === s.way.length ? 56 : Math.floor(mix(34, 22, Math.min(1, s.round / 12))); } else { s.mode = 1; fx('jump', s.x, s.y); } return; }
    for (let i = 0; i < s.v.length; i++) { const past = s.way.slice(0, s.k).includes(i); s.v[i] += ((past ? 1 : 0.001) - s.v[i]) * 0.12; }
    if (s.mode === 2) { if (s.h < 1) return; s.go = Math.min(1, s.go + 0.03); if (s.go >= 1) { s.go = 0.001; s.y = 40.001; s.x = 50.001; s.h = 1.001; s.fy = s.ty = 40; s.tx = s.fx = 50; road(s); } return; }
    s.left -= (1 + s.round / 5) / 900; if (s.left <= 0) { s.left = 0; s.dead = true; return; } if (!hand.tap) return; const gap = 44 / (s.rows + 1), i = s.v.findIndex((_, q) => Math.abs(hand.x - X(q)) < 15 && Math.abs(hand.y - Y(s, q)) < gap); if (i < 0 || s.way.slice(0, s.k).includes(i) || s.sunk[i]) return;
    if (i === s.way[s.k]) { s.k++; s.score++; this.hop(s, X(i), Y(s, i) + 3); s.sunk = s.sunk.map(() => 0); s.left = Math.min(1, s.left + 0.07); fx('land', X(i), Y(s, i)); if (s.k === s.way.length) { s.mode = 2; s.score++; s.left = Math.min(1, s.left + 0.3); this.hop(s, 50, 128); fx('coin', 50, 134, 1); } } else { s.sunk[i] = 0.01; s.left = Math.max(0.02, s.left - 0.16); fx('hit', X(i), Y(s, i)); }
  },
  bot(s, m) { if (s.mode !== 1) return null; let q = s.way[s.k]; if (lost(s, m, s.round)) { const e = s.v.findIndex((_, i) => !s.sunk[i] && !s.way.slice(0, s.k + 1).includes(i) && Math.floor(i / 3) === Math.floor(q / 3)); if (e >= 0) q = e; } return [X(q), Y(s, q)]; },
  bank(p, y, up) { p.box(50, y + (up ? 40 : -40), 130, 80, 'a30+b30'); p.box(50, y + (up ? 1 : -1), 130, 3.4, 'a50+b20+dark10', 1.7); for (const [x, e, r] of [[6, 32, 9], [93, 36, 11], [21, 42, 6], [78, 48, 7]]) { const Y = y + (up ? e : -e); p.dot(x + 1, Y - 1.4, r, 'a30+b40+dark30'); p.dot(x, Y, r, 'a40+b60'); p.dot(x - r * 0.3, Y + r * 0.3, r * 0.45, 'a30+b40'); } },
  draw(s, p) {
    const d = -88 * s.go * s.go * (3 - 2 * s.go); p.box(50, 90, 130, 300, 'b50'); for (let i = 0; i < 5; i++) { const x = ((p.time * 4 + i * 31) % 130) - 15; p.box(x, 57 + i * 16 + d * 0.5, 16, 1.3, 'b30', 0.65); }
    for (let i = 0; i < s.v.length; i++) { const x = X(i), y = Y(s, i) + d, w = s.sunk[i], z = s.up[i] * (1 - w * 0.55), v = clamp(s.v[i], 0, 1); if (z < 0.05) continue; const h = Math.min(14, 66 / (s.rows + 1)); p.box(x, y - 1.2, 26.4 * s.up[i], (h + 3) * s.up[i], 'b40', 8); if (w < 0.9) { p.box(x, y - 1.8, 23 * z, h * z, 'b60+dark50', 7); p.box(x, y, 23 * z, h * z, v > 0.6 ? 'a' : v > 0.35 ? 'a60+dark10' : v > 0.15 ? 'a30+dark10' : 'dark20', 7); p.box(x - 3, y + h * 0.24, 10 * z, 1.8, v > 0.35 ? 'a40' : 'dark10', 0.9); } }
    this.bank(p, 134 + d, 1); this.bank(p, 46 + d, 0); if (s.go > 0.01) this.bank(p, 222 + d, 1); p.box(50, 148, 84, 7.4, 'paper', 3.7); p.box(50, 148, 80, 4.6, 'dark10', 2.3); p.box(10 + 40 * s.left, 148, 80 * s.left, 4.6, s.left < 0.25 ? 'a' : 'b', 2.3);
    const j = sin(Math.min(1, s.h) * 3.14) * 9; p.box(s.x, s.y - 3 + d, 7, 2, s.h < 1 ? 'b50+dark20' : 'dark30', 1); p.baton(s.x, s.y + 2 + j + d, 4.4, s.h < 1 ? sin(s.h * 6.28) * 0.5 : sin(p.time * 2) * 0.1);
  },
});
