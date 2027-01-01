// Прыг: батон бежит по пустыне, тапни, чтобы перепрыгнуть кактус.
const hard = (s) => Math.min(1, s.score / 70), X = 27, LAND = 60, GR = 0.14, UP = 2.9;
game({
  id: 'kaktus', lvl: 1, tag: 'tap', fam: 'runner',
  name: { ru: 'Прыг', en: 'Hop' }, how: { ru: 'Тапни, чтобы перепрыгнуть кактус', en: 'Tap to hop over the cactus' },
  ink: ['#fff1da', '#ee6c36', '#3f9c79', '#3b2b38'], sky: ['a20', 'paper'], music: 'run', goals: [5, 10, 16, 24, 33, 44, 57, 72],
  text: { ru: 'Батон бежит по пустыне сам, твоё дело прыгать. Тапни, когда кактус уже близко, но ещё не у носа. Пролетел над ним в самой верхней точке: два очка. Сначала кактусы стоят далеко друг от друга, потом чаще и парами. Споткнулся трижды, и забег окончен.', en: 'The loaf runs across the desert by itself and you do the jumping. Tap when a cactus is close but not yet at its nose. Sail over at the very top of the jump for two points. At first the cacti are far apart, later they come faster and in pairs. Trip three times and the run is over.' },
  start(s) { s.n = 0; s.x = 0.01; s.h = 0; s.v = 0; s.buf = 0; s.miss = 0; s.hurt = 0; s.sp = 0.66; s.sq = 0.01; s.leg = 0; s.next = 128; s.c = []; },
  step(s, hand) {
    const h = hard(s), to = mix(0.66, 1.42, h) * (s.hurt > 20 ? 0.45 : 1); s.sp += (to - s.sp) * 0.06; s.x += s.sp; s.leg += s.sp * 0.26; s.sq *= 0.84; if (s.hurt) s.hurt--; if (hand.tap) s.buf = 7; else if (s.buf) s.buf--;
    if (s.buf && s.h <= 0) { s.v = UP; s.h = 0.01; s.buf = 0; fx('jump', X, LAND); } if (s.h > 0) { s.h += s.v; s.v -= GR; if (s.h <= 0) { s.h = 0; s.v = 0; s.sq = 1; } }
    if (s.x + 110 > s.next) { const k = s.score > 9 && rand() < mix(0.25, 0.6, h) ? 2 : 1; s.c.push({ n: ++s.n, x: s.next, k, t: rand(0.68, mix(0.8, 1, h)), got: 0, f: 0 }); s.next += s.sp * rand(mix(125, 72, h), mix(180, 130, h)) + k * 6; }
    for (const c of s.c) { const d = c.x - s.x - X, w = 2.4 + (c.k - 1) * 3.6; if (c.f) { c.f++; continue; } if (!c.got && d <= 0) { c.got = 1; if (s.h > 3) { const top = Math.abs(s.v) < 0.95; s.score += top ? 2 : 1; fx(top ? 'coin' : 'note', X, LAND + s.h + 8, top ? 2 : 1); } } if (!s.hurt && Math.abs(d) < w + 2 && s.h < 12 * c.t - 1) { c.f = 1; c.got = 1; s.miss++; s.hurt = 70; fx('boom', X + 4, LAND + 6); if (s.miss > 2) s.dead = true; } else if (d < -w - 2 && c.got === 1) { c.got = 2; if (s.h > 0 && s.h < 13) fx('near', X, LAND + s.h); } }
    s.c = s.c.filter((c) => c.x > s.x - 30 && c.f < 50);
  },
  bot(s) { if (s.h > 0) return false; const c = s.c.find((q) => !q.got && !q.f); return !!c && (c.x - s.x - X) / s.sp < 21.5; },
  cactus(p, x, y, k, a) { const c = sin(a + 1.5708), z = sin(a), at = (u, v) => [x + (u * c - v * z) * k, y + (v * c + u * z) * k], l = (q, w, e, r, t, i) => { const m = at(q, w), n = at(e, r); p.line(m[0], m[1], n[0], n[1], t * k, i); }; l(-5, 6, -5, 10, 3, 'b'); l(-5, 5.6, 0, 5.6, 2.8, 'b'); l(5, 8, 5, 12.4, 2.8, 'b'); l(5, 7.8, 0, 7.8, 2.6, 'b'); l(0, 1.6, 0, 16, 5.4, 'b'); l(-1, 4, -1, 15, 1, 'b50'); const f = at(0, 19); p.star(f[0], f[1], 2.6 * k, 5, 'a', a); },
  draw(s, p) {
    const o = (k, w, i, m = 4) => { const v = i * w - s.x * k; return v - Math.floor(v / (w * m)) * w * m - w; }; p.dot(70, 132, 18, 'a40'); p.dot(70, 132, 13, 'a20'); for (let i = 0; i < 4; i++) { const x = o(0.08, 52, i); p.shape([x - 20, 60, x + 20, 60, x + 13, 98, x - 13, 98], 'a30+b10'); p.shape([x + 4, 60, x + 20, 60, x + 13, 98, x + 6, 98], 'a40+b10'); p.shape([x + 18, 60, x + 38, 60, x + 33, 83, x + 21, 83], 'a30+b10'); } for (let i = 0; i < 4; i++) p.dot(o(0.22, 48, i), 26, 43, 'a30'); p.box(50, 18, 130, 81, 'a40'); p.box(50, 58, 130, 1.8, 'a60+dark10');
    for (let i = 0; i < 5; i++) { const x = o(1, 30, i, 5); p.box(x, 51 - (i % 3) * 9, 7 + (i % 2) * 4, 1.8, 'a60', 0.9); }
    for (const c of s.c) { const x = c.x - s.x; p.box(x, 58, 12 + c.k * 4, 2, 'dark20', 1); for (let i = 0; i < c.k; i++) this.cactus(p, x + (c.k > 1 ? i * 7.6 - 3.8 : 0) + c.f * 0.6, LAND - 2 + (c.f ? c.f * 1.3 - c.f * c.f * 0.05 : 0), c.t * (i ? 0.84 : 1), c.f * -0.1); }
    const y = LAND + s.h, g = s.h <= 0, a = s.hurt > 24 ? (70 - s.hurt) * 0.137 : g ? sin(s.leg) * 0.1 - 0.12 : s.v * 0.07 - 0.1, b = g ? Math.abs(sin(s.leg)) * 1.4 : 0; p.box(X, 58, 13 - s.h * 0.15, 2.2, 'dark30', 1.1);
    for (const e of [0, 3.1416]) { const u = g ? sin(s.leg + e) * 4 : e ? -3.4 : 3.4, v = g ? Math.max(0, sin(s.leg + e + 1.57)) * 2 : 1; p.line(X, y + 4 + b, X + u, y - 1 + v, 1.8, 'dark'); p.line(X + u, y - 1 + v, X + u + 1.6, y - 1 + v, 1.8, 'dark'); } p.baton(X, y + 11 + b - s.sq * 1.6, 5.8, a);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
