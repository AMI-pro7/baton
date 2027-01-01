// Замок: стрелка бежит по кругу, тапни на метке, и она повернёт обратно. Собрал все метки, замок открылся.
const hard = (s) => Math.min(1, s.score / 80), TAU = 6.2831853, X = 50, Y = 78;
const mark = (s) => { s.t = s.a + s.dir * rand(0.95, mix(2.6, 4.4, hard(s))); s.w = mix(0.38, 0.2, hard(s)); s.v = mix(0.023, 0.058, hard(s)); };
game({
  id: 'zamok', lvl: 2, tag: 'tap', fam: 'lock',
  name: { ru: 'Замок', en: 'Padlock' }, how: { ru: 'Тапай на метке, стрелка повернёт', en: 'Tap on the mark, the pointer turns' },
  ink: ['#eef3ef', '#ff7352', '#2f8f83', '#1d2f33'], sky: ['b20', 'b10'], music: 'drive', goals: [8, 16, 26, 38, 53, 71, 93, 120],
  text: { ru: 'Стрелка бежит по кругу замка. Тапни, когда она на яркой метке: стрелка развернётся, а метка перепрыгнет. Число в середине показывает, сколько меток осталось. Открыл замок, получи три очка и следующий, чуть быстрее.', en: 'The pointer runs round the lock. Tap when it is on the bright mark: the pointer turns back and the mark jumps. The number in the middle shows how many are left. Open the lock for three extra points and the next, slightly faster one.' },
  start(s) { s.a = 0; s.dir = 1; s.miss = 0; s.lock = 0; s.left = 4; s.open = 0; s.wait = 0; s.bump = 0; s.bad = 0; s.in = 0; mark(s); s.t = 2.4; },
  step(s, hand) {
    s.bump *= 0.88; s.bad *= 0.92; if (s.in > 0) s.in = Math.max(0, s.in - 0.05);
    if (s.wait) { if (s.open) { if (s.wait > 40) s.lift = Math.min(1, (s.lift ?? 0) + 0.12); } if (--s.wait === 0) { if (s.open) { s.open = 0; s.lift = 0; s.lock++; s.left = Math.min(9, 4 + s.lock); s.in = 1; } mark(s); } return; }
    s.a += s.v * s.dir; const d = (s.a - s.t) * s.dir, x = X + sin(s.t) * 27, y = Y + cos(s.t) * 27;
    if (hand.tap && Math.abs(d) < s.w) { const k = Math.abs(d) < s.w * 0.34 ? 2 : 1; s.score += k; s.left--; s.bump = 1; fx('note', x, 90, 9 - s.left); if (k > 1) fx('coin', x, y, 2); s.dir = -s.dir; if (s.left === 0) { s.score += 3; s.open = 1; s.wait = 62; fx('coin', X, 132, 3); } else mark(s); }
    else if (hand.tap || d > s.w) { fx(hand.tap && Math.abs(d) < s.w * 1.8 ? 'near' : 'hit', x, y); s.bad = 1; if (++s.miss > 2) s.dead = true; else s.wait = 26; }
  },
  bot: (s) => !s.wait && (s.a + s.v * s.dir - s.t) * s.dir >= 0,
  draw(s, p) {
    // дверь
    p.box(50, 90, 84, 230, 'b30', 4); p.box(50, 90, 74, 230, 'b20', 4); for (const y of [172, 10]) p.box(50, y, 60, 40, 'b30', 4); p.box(50, 124, 74, 14, 'b+dark30', 3); p.box(50, 127, 74, 2, 'b60', 1); for (const x of [18, 82]) p.dot(x, 124, 2.6, 'b+dark60');
    const k = s.in, oy = Y - k * k * 90, up = (s.lift ?? 0) * 11;
    p.ring(50, oy + 43 + up, 20, 7, 'dark60', 0.5, 1.5708); for (const e of [-1, 1]) p.box(50 + e * 16.5, oy + 36 + up / 2 - (e > 0 && up ? -up / 2 : 0), 7, 16 + (e < 0 ? up : 0), 'dark60'); p.box(50 - 18, oy + 38 + up / 2, 1.6, 12 + up, 'dark30', 0.8);
    p.box(51.5, oy - 3.5, 76, 76, 'b+dark60', 22); p.box(50, oy, 76, 76, 'b', 22); p.box(50, oy + 34, 50, 2, 'b60', 1); p.dot(50, oy, 33, 'b+dark60'); p.ring(50, oy, 32, 10, s.bad > 0.3 ? 'dark80' : 'b+dark30'); p.dot(50, oy, 21 + s.bump * 1.4, 'b'); p.dot(50, oy, 18 + s.bump * 1.4, 'paper');
    if (!s.open) { const t = s.t, w = s.w; p.ring(50, oy, 32, 10, 'a40', (w * 2) / TAU, w - t); const mx = 50 + sin(t) * 27, my = oy + cos(t) * 27; p.dot(mx, my, 5, 'a'); p.dot(mx - 1.3, my + 1.4, 1.4, 'a40'); }
    const hx = sin(s.a), hy = cos(s.a); p.line(50 + hx * 22.6, oy + hy * 22.6, 50 + hx * 31.4, oy + hy * 31.4, 4.4, 'paper'); p.dot(50 + hx * 19, oy + hy * 19, 2.4, 'paper');
    if (s.open) p.baton(50, oy, 7 + sin(p.time * 8) * 0.5, p.time * 2); else p.num(50, oy, 17, s.left, 'dark');
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
