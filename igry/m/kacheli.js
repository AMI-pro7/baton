// Качели: тапай в крайней точке, батон взлетает выше и достаёт яблоко. Тапнул не вовремя, качели тормозят.
const hard = (s) => Math.min(1, s.score / 70), PI = 3.14159265, X = 50, Y = 146, L = 62, TOP = 0.72;
// сколько шагов осталось до ближайшей крайней точки (минус — уже прошла)
const off = (s) => { const u = s.ph / PI - 0.5; return ((Math.round(u) - u) * PI) / s.w; };
game({
  id: 'kacheli', lvl: 2, tag: 'tap', fam: 'swing',
  name: { ru: 'Качели', en: 'Swing' }, how: { ru: 'Тапай в самой крайней точке', en: 'Tap at the very far point' },
  ink: ['#f9f4df', '#ef5b45', '#57a06a', '#2c3326'], sky: ['b10', 'b20'], music: 'walk', goals: [8, 16, 26, 38, 53, 72, 95, 122],
  text: { ru: 'Батон качается. Тапни, когда качели замрут в крайней точке, в яркой зоне: они взлетят выше. Качнулся высоко, достал яблоко, и это три очка. Тапнул в середине или пропустил, качели теряют ход, а если остановятся, игра кончится.', en: 'The baton is on a swing. Tap when it pauses at the far point, in the bright zone, and it flies higher. Swing high enough to grab an apple for three points. Tap in the middle or skip a push and it slows down. When it stops, the game is over.' },
  start(s) { s.ph = 0; s.A = 0.4; s.w = 0.036; s.push = 0; s.did = 0; s.half = 0; s.side = 1; s.got = 0; s.bad = 0; s.to = 0.4; s.n = 0; },
  step(s, hand) {
    const h = hard(s); s.w = mix(0.036, 0.066, h); s.win = mix(14, 7.5, h); s.ph += s.w; s.A += (s.to - s.A) * 0.07; s.push *= 0.9; s.bad *= 0.93; if (s.got > 0) s.got = Math.max(0, s.got - 0.03);
    const d = off(s), q = Math.round(s.ph / PI - 0.5), side = Math.abs(q) % 2 ? -1 : 1, x = X + side * sin(s.A) * L, y = Y - cos(s.A) * L;
    if (q !== s.half) { if (!s.did) s.to -= mix(0.04, 0.1, h); s.half = q; s.did = 0; }
    if (hand.tap && !s.did) { s.did = 1; if (Math.abs(d) < s.win) { const k = Math.abs(d) < s.win * 0.35 ? 2 : 1; s.push = 1; s.score += k; s.to += k > 1 ? 0.07 : 0.05; fx(k > 1 ? 'coin' : 'land', x, y, k); if (s.to > TOP) { s.to = 0.4; s.got = 1; s.side = side; s.n++; s.score += 3; fx('eat', X + side * 41, 108); fx('coin', X + side * 36, 118, 3); } } else { s.bad = 1; s.to -= mix(0.07, 0.12, h); fx('hit', X + sin(s.A * sin(s.ph)) * L, Y - cos(s.A * sin(s.ph)) * L); } }
    if (s.to < 0.1) { s.to = 0.1; s.dead = true; }
  },
  bot: (s) => !s.did && off(s) < 1.2 && off(s) > -0.6 * (s.win ?? 14),
  draw(s, p) {
    // сад: дерево, холмы, трава
    p.dot(14, 44, 40, 'b30'); p.dot(84, 36, 50, 'b30'); p.box(50, 18, 130, 88, 'b50'); p.box(50, 61, 130, 2.4, 'b70'); p.box(50, 59, 30, 4, 'a30+b40', 2);
    p.box(50, 148, 112, 6, 'a50+b50+dark30', 3); p.box(50, 150, 112, 1.6, 'a40+b40', 0.8); for (const [x, y, r] of [[2, 158, 16], [22, 166, 15], [44, 172, 14], [66, 168, 15], [90, 160, 17], [34, 184, 20], [72, 186, 20], [104, 178, 18], [-4, 180, 18]]) p.dot(x, y, r, 'b'); for (const [x, y, r] of [[8, 166, 7], [30, 178, 9], [64, 178, 9], [92, 168, 8]]) p.dot(x, y, r, 'b80');
    const th = s.A * sin(s.ph), A = s.A, on = Math.abs(off(s)) < (s.win ?? 14) && !s.did;
    for (const k of [-1, 1]) { const me = on && (th > 0) === (k > 0), x = X + k * sin(A) * (L - 6), y = Y - cos(A) * (L - 6); p.dot(x, y, 12.5, me ? 'a50' : 'a20'); p.ring(x, y, 12.5, me ? 2 : 1.2, me ? 'a' : 'a50'); }
    for (const k of [-1, 1]) { if (s.got > 0.3 && s.side === k) continue; const x = X + k * 41; p.line(x, 148, x, 116, 0.9, 'dark60'); p.dot(x, 110, 5, 'a'); p.dot(x - 1.6, 112, 1.3, 'a40'); p.line(x, 114.4, x + 2.4, 117.6, 1.6, 'b+dark20'); }
    const sx = X + sin(th) * L, sy = Y - cos(th) * L, c = cos(th), n = sin(th); for (const e of [-6.4, 6.4]) p.line(X + e, Y, sx + e * c, sy + e * n, 1.3, 'dark80'); p.box(sx - n * 1.6, sy - 1.4 * c, 18, 3, s.bad > 0.3 ? 'dark' : 'a+dark30', 1.5, th); const j = 6 + s.push * 3; p.baton(sx - n * j, sy + c * j, 5.6, th);
    // ход качелей
    const u = clamp((s.to - 0.1) / (TOP - 0.1), 0, 1); p.box(50, 42, 50, 4, 'b30', 2); p.box(25 + 25 * u, 42, 50 * u, 4, u < 0.25 ? 'dark60' : 'a', 2); p.dot(77, 42, 3.4, 'a');
  },
});
