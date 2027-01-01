// Маяк: луч обходит море по кругу. Тапни, когда он на кораблике, и кораблик найдёт дорогу домой.
const hard = (s) => Math.min(1, s.score / 46), TAU = 6.2831853, X = 50, Y = 96;
const near = (d) => d - TAU * Math.round(d / TAU);
const ship = (s, far) => { const a = s.a + far; s.n++; s.q = { n: s.n, a, r: 37 + 9 * Math.abs(sin(a)), ok: 0, f: 0 }; s.w = mix(0.36, 0.17, hard(s)); s.v = mix(0.021, 0.05, hard(s)) * rand(0.92, 1.1); };
game({
  id: 'mayak', lvl: 1, tag: 'tap', fam: 'beam',
  name: { ru: 'Маяк', en: 'Lighthouse' }, how: { ru: 'Тапни, когда луч на кораблике', en: 'Tap when the beam is on the ship' },
  ink: ['#fff6dc', '#ffc247', '#2f6796', '#0f1d33'], sky: ['b+dark40', 'b+dark60'], music: 'night', goals: [3, 7, 12, 18, 26, 36, 48, 62],
  text: { ru: 'Ночь, луч маяка бежит по кругу, а к скалам плывёт кораблик. Тапни, когда луч светит прямо на него: кораблик включит огни и уйдёт в безопасное море. Точно серединой луча: два очка. Три ошибки, и вахта окончена.', en: 'It is night, the beam sweeps round and a little ship drifts towards the rocks. Tap when the light is right on it: the ship turns on its lamps and sails to safety. The middle of the beam gives two points. Three mistakes end the watch.' },
  start(s) { s.a = 0.6; s.n = 0; s.miss = 0; s.lit = 0; s.bad = 0; s.wait = 0; s.pass = 0; ship(s, -3.6); },
  step(s, hand) {
    const q = s.q; s.lit *= 0.95; s.bad *= 0.94; s.a -= s.v;
    if (s.wait) { if (q.ok) { q.f += 0.03; q.r += 0.5; } else { q.r -= 0.25; q.f += 0.03; } if (--s.wait === 0) ship(s, -rand(2.2, 4.6)); return; }
    q.r = Math.max(35, q.r - 0.02); const d = near(s.a - q.a), x = X + cos(q.a) * q.r, y = Y + sin(q.a) * q.r;
    const lose = () => { s.bad = 1; s.wait = 32; if (++s.miss > 2) s.dead = true; }, gone = s.a < q.a - s.w - 0.02;
    if (hand.tap && Math.abs(d) < s.w) { const k = Math.abs(d) < s.w * 0.36 ? 2 : 1; s.score += k; q.ok = k; s.lit = 1; fx(k > 1 ? 'coin' : 'land', x, y, k); s.wait = 34; } else if (hand.tap) { fx(Math.abs(d) < s.w * 1.8 ? 'near' : 'hit', x, y); lose(); } else if (gone) { fx('hit', x, y); lose(); }
  },
  bot: (s) => !s.wait && s.a - s.v <= s.q.a,
  draw(s, p) {
    for (const [x, y] of [[36, 186], [64, 190], [92, 184], [6, 190]]) p.dot(x, y, 0.8, 'paper');
    for (const [r, c] of [[62, 'b+dark40'], [47, 'b+dark30'], [32, 'b+dark20']]) p.dot(X, Y, r, c); for (const [x, y, w] of [[14, 62, 10], [84, 58, 12], [22, 138, 9], [80, 142, 10], [12, 100, 7], [90, 104, 8], [34, 44, 9], [66, 40, 8]]) p.box(x, y, w, 1.4, 'b80', 0.7);
    const A = s.a, w = s.w, B = (k, c) => { const o = [X, Y]; for (let i = -4; i < 5; i++) { const a = A + (w * k * i) / 4; o.push(X + cos(a) * 62, Y + sin(a) * 62); } p.shape(o, c); }, g = s.lit > 0.05; B(1, g ? 'a60+b10' : 'a40+b40'); B(0.4, g ? 'a40' : 'a40+b10');
    p.dot(14, 174, 7, 'paper'); p.dot(17, 176, 6, 'b+dark60');
    // островок и башня
    p.dot(X, Y - 15, 15, 'b+dark60'); p.dot(X - 9, Y - 19, 9, 'b+dark60'); p.dot(X + 10, Y - 19, 8, 'b+dark60'); p.dot(X + 1, Y - 13, 11, 'b50+dark50');
    p.shape([X - 7.4, Y - 16, X + 7.4, Y - 16, X + 4.8, Y - 1, X - 4.8, Y - 1], 'paper'); p.shape([X - 6.7, Y - 12, X + 6.7, Y - 12, X + 5.9, Y - 7.4, X - 5.9, Y - 7.4], 'a'); p.box(X, Y - 0.6, 13, 2, 'dark', 1); p.dot(X, Y + 3, 5.4, 'dark'); p.dot(X, Y + 3, 4, 'paper'); p.dot(X, Y + 3, 2.2, 'a'); p.shape([X - 6, Y + 6, X + 6, Y + 6, X, Y + 11.6], 'a+dark20'); p.box(X, Y - 14, 3, 4, 'dark', 1.4);
    const q = s.q, x = X + cos(q.a) * q.r, y = Y + sin(q.a) * q.r + sin(p.time * 2) * 0.7, on = s.wait && q.ok, lost = s.wait && !q.ok, hull = lost ? 'b+dark70' : 'a', k = lost ? q.f * 5 : 0;
    if (on) p.dot(x, y + 2, 10 + q.f * 3, 'a30'); p.box(x, y - 4.4, 18, 1.6, 'b60', 0.8); p.shape([x - 9, y + 0.6 - k, x + 9, y + 0.6 - k, x + 5.6, y - 4.6 - k, x - 5.6, y - 4.6 - k], hull); p.box(x, y + 1 - k, 18.6, 1.4, lost ? 'dark60' : 'paper', 0.7); p.box(x + 1, y + 5.6 - k, 1.4, 11, lost ? 'dark60' : 'paper', 0.6); p.shape([x + 2.4, y + 2.6 - k, x + 2.4, y + 11 - k, x + 8, y + 2.6 - k], lost ? 'dark60' : 'paper'); p.shape([x - 0.4, y + 2.6 - k, x - 0.4, y + 9 - k, x - 5.6, y + 2.6 - k], lost ? 'dark60' : 'a50'); if (on) for (const e of [-5, 0, 5]) p.dot(x + e, y - 1.8, 1.1, 'paper');
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'b60+dark20');
  },
});
