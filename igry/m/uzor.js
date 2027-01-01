// Что дальше: вагоны везут узор, в последнем пусто. Выбери, что туда положить.
// вид груза: k форма (0 шар, 1 куб, 2 звезда, 3 шатёр, 4 стрелка, 5 кости), c цвет (0–2), v поворот или число
const INK = ['a', 'b', 'dark60'], CX = [22, 50, 78], WX = (i) => 9.5 + i * 16.2;
const same = (a, b) => a.k === b.k && a.c === b.c && a.v === b.v, BEAT = ['AB', 'AAB', 'ABC', 'AABB', 'ABB', 'ABCB'];
const next = (s) => { const r = s.round++, kind = r < 7 ? 0 : Math.floor(rand(3)); let all = [], bad = []; const c = Math.floor(rand(3));
  if (kind === 1) { const t = rand([1, 3, 2]), v = Math.floor(rand(4)), c2 = rand() < 0.5 ? c : (c + 1) % 3; for (let i = 0; i < 6; i++) all.push({ k: 4, c: i % 2 ? c2 : c, v: (v + i * t) % 4 }); for (let v2 = 0; v2 < 4; v2++) bad.push({ k: 4, c: c2, v: v2 }); }
  else if (kind === 2) { const up = rand() < 0.5, f = rand() < 0.5; for (let i = 0; i < 6; i++) { const q = f ? i + 1 : (i % 3) + 1; all.push({ k: 5, c, v: up ? q : (f ? 7 : 4) - q }); } for (const e of [1, 2, 3, 4, 5, 6]) bad.push({ k: 5, c, v: e }); }
  else { const b = BEAT[r < 2 ? 0 : r < 7 ? r - 1 : Math.floor(rand(6))] ?? 'AB', a = Math.floor(rand(4)), set = [0, 1, 2].map((i) => ({ k: (a + i) % 4, c: (c + i) % 3, v: 0 })); for (let i = 0; i < 6; i++) all.push(set[b.charCodeAt(i % b.length) - 65]); bad = [...set, { k: set[0].k, c: set[1].c, v: 0 }, { k: set[1].k, c: set[0].c, v: 0 }, { k: (a + 3) % 4, c: set[2].c, v: 0 }]; }
  const ans = all[5]; for (let i = bad.length - 1; i > 0; i--) { const j = Math.floor(rand(i + 1)); [bad[i], bad[j]] = [bad[j], bad[i]]; } const near = (q) => (all.slice(0, 5).some((e) => same(e, q)) ? 0 : 1); bad = bad.filter((q) => !same(q, ans)).sort((p, q) => near(p) - near(q)); s.o = [ans, bad[0], bad[1]].map((q) => ({ ...q })); for (let i = 2; i > 0; i--) { const j = Math.floor(rand(i + 1)); [s.o[i], s.o[j]] = [s.o[j], s.o[i]]; } s.ok = s.o.findIndex((q) => same(q, ans)); s.w = all.slice(0, 5).map((q) => ({ ...q })); s.x = -112.001; s.f = 0.001; s.pick = -1; s.end = 0; s.age = 0; };
const lost = (s, m, r) => { if (m.r !== r) { m.r = r; m.k = (m.k ?? -1) + 1; } return s.id % 5 < 2 && m.k > 6 + (s.id % 11); };
game({
  id: 'uzor', lvl: 2, tag: 'think', touch: true, fam: 'pattern', rest: 46,
  name: { ru: 'Что дальше', en: 'What Is Next' }, how: { ru: 'Продолжи узор: что в пустой вагон?', en: 'Continue the pattern: what goes last?' },
  ink: ['#fdf2de', '#ea7440', '#4ba39b', '#33324a'], sky: ['a20', 'b10'], music: 'march', goals: [8, 16, 26, 38, 50, 64, 80, 98],
  text: { ru: 'Поезд везёт узор, а последний вагон пустой. Посмотри, как чередуются грузы, и выбери внизу тот, что должен быть следующим. Сначала узоры простые, потом появятся стрелки, которые поворачиваются, и кости со счётом. Быстрый ответ даёт два очка.', en: 'The train carries a pattern and the last car is empty. Look at how the loads alternate and choose below the one that should come next. First the patterns are simple, then come turning arrows and dice that count. A quick answer is worth two points.' },
  start(s) { s.id = Math.floor(rand(9999)); s.round = 0; s.left = 1; s.wob = 0.001; s.bad = -1; next(s); },
  step(s, hand) {
    s.wob *= 0.9; s.age++; if (s.end) { s.end--; if (s.pick >= 0) s.f = Math.min(0.999, s.f + 0.07); if (s.end < 34) s.x += (34 - s.end) * 0.22; if (s.end === 0) next(s); return; } s.x += (0.001 - s.x) * 0.14;
    s.left -= (1 + s.score / 13) / 1500; if (s.left <= 0) { s.left = 0; s.dead = true; return; } if (!hand.tap || s.age < 16 || hand.y > 76 || hand.y < 26) return; const i = CX.findIndex((x) => Math.abs(hand.x - x) < 14); if (i < 0) return;
    if (i === s.ok) { const k = s.age < 240 ? 2 : 1; s.score += k; s.left = Math.min(1, s.left + 0.24); s.pick = i; s.end = 54; fx('coin', WX(5), 104, k); } else { s.bad = i; s.wob = 1; s.left = Math.max(0.02, s.left - 0.16); fx('hit', CX[i], 54); }
  },
  bot(s, m) { if (s.end || s.age < 50) return null; return [CX[lost(s, m, s.round) ? (s.ok + 1 + (s.bad < 0 ? 0 : 1)) % 3 : s.ok], 54]; },
  load(p, q, x, y, z) {
    const c = INK[q.c], l = q.c === 2 ? 'dark30' : c + '40'; if (q.k === 0) { p.dot(x, y, 6.2 * z, c); p.dot(x - 2 * z, y + 2 * z, 1.6 * z, l); } if (q.k === 1) { p.box(x, y, 11 * z, 11 * z, c, 2 * z); p.box(x, y, 5.6 * z, 5.6 * z, l, 1 * z); } if (q.k === 2) { p.star(x, y - 0.4 * z, 7.4 * z, 5, c, 1.57); p.dot(x, y - 0.4 * z, 1.8 * z, l); } if (q.k === 3) { p.shape([x - 7 * z, y - 5.4 * z, x + 7 * z, y - 5.4 * z, x, y + 6.8 * z], c); p.shape([x - 2.4 * z, y - 5.4 * z, x + 2.4 * z, y - 5.4 * z, x, y + 0.6 * z], l); }
    if (q.k === 4) { const a = q.v * 1.5708, C = cos(a), S = sin(a), P = (u, v) => [x + (u * C - v * S) * z, y + (u * S + v * C) * z]; p.line(...P(-5, 0), ...P(1.5, 0), 3.2 * z, c); p.shape([...P(0.6, 5.4), ...P(6.8, 0), ...P(0.6, -5.4)], c); }
    if (q.k === 5) { p.box(x, y, 12.4 * z, 12.4 * z, c, 2.6 * z); const e = 3.4 * z, at = { 1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, 1], [0, 0], [1, -1]], 4: [[-1, 1], [1, 1], [-1, -1], [1, -1]], 5: [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]], 6: [[-1, 1], [-1, 0], [-1, -1], [1, 1], [1, 0], [1, -1]] }[q.v] ?? []; for (const [u, v] of at) p.dot(x + u * e, y + v * e, 1.35 * z, 'paper'); }
  },
  draw(s, p) {
    p.dot(78, 168, 14, 'a30'); p.shape([-20, 86, 54, 86, 16, 128], 'a20+b20'); p.shape([30, 86, 124, 86, 82, 136], 'a30+b10'); p.shape([68.8, 120, 94.2, 120, 82, 136], 'paper'); p.box(50, 34, 130, 110, 'a30'); p.box(50, 88, 130, 3, 'a40+b20'); for (const [x, h] of [[6, 16], [94, 12]]) { p.line(x, 88, x, 88 + h, 3, 'b70'); p.line(x, 88 + h * 0.4, x + 4, 88 + h * 0.4, 2.2, 'b70'); p.line(x + 4, 88 + h * 0.4, x + 4, 88 + h * 0.75, 2.2, 'b70'); }
    p.box(50, 148, 80, 4.6, 'paper', 2.3); p.box(10 + 40 * s.left, 148, 80 * s.left, 4.6, s.left < 0.25 ? 'a' : 'b', 2.3); for (let i = 0; i < 12; i++) p.box(i * 9.6 - 3, 82, 4, 5, 'a40+dark50', 1); p.box(50, 84.6, 130, 2, 'dark60');
    for (let i = 0; i < 6; i++) { const x = WX(i) + s.x, y = 104; if (i < 5) p.box(x + 8.1, 93, 4, 1.8, 'dark'); for (const e of [-4, 4]) { p.dot(x + e, 88.4, 2.9, 'dark'); p.dot(x + e, 88.4, 1.1, 'dark20'); } p.box(x, 93.4, 14.6, 5, 'dark', 1.4); p.box(x, y, 14.6, 17, i === 5 ? 'a' : 'dark20', 2.6); p.box(x, y, 12.8, 15.2, 'paper', 2); if (i < 5) this.load(p, s.w[i], x, y, 0.84); else if (s.pick < 0) p.num(x, y, 9, '?', 'a'); }
    const X = WX(5) + s.x + 15.4; p.box(X + 3, 99, 18, 14, 'dark', 3); p.box(X - 1, 108, 9, 12, 'dark', 2); p.box(X - 1, 109, 5.6, 6, 'a50', 1); p.box(X + 8, 109, 4, 8, 'dark', 1); CX.forEach((x, i) => { const sh = s.bad === i ? sin(p.time * 30) * 1.8 * s.wob : 0; p.box(x + sh, 52.4, 25, 27, 'a30+dark30', 6); p.box(x + sh, 54, 25, 27, 'paper', 6); if (i !== s.pick) this.load(p, s.o[i], x + sh, 54, 1.42); });
    if (s.pick >= 0) { const e = s.f * s.f * (3 - 2 * s.f), x = CX[s.pick] + (WX(5) + s.x - CX[s.pick]) * e; this.load(p, s.o[s.pick], x, 54 + 50 * e + sin(s.f * 3.14) * 12, 1.42 - 0.58 * e); }
  },
});
