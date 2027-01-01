// Бургер: лопатка носит начинку туда-сюда. Коснись, когда она над булкой, и слой ляжет ровно.
const hard = (s) => Math.min(1, s.score / 65), BASE = 53, UP = 130, H = [10, 8, 4, 5.4, 6, 14], tol = (s) => mix(15, 9.5, hard(s));
game({
  id: 'burger', lvl: 1, tag: 'tap', fam: 'stack',
  name: { ru: 'Бургер', en: 'Burger' }, how: { ru: 'Коснись, когда слой над булкой', en: 'Tap when the layer is over the bun' },
  ink: ['#fff5e2', '#e9503b', '#7cb342', '#4a2a20'], sky: ['a20', 'a10'], music: 'kitchen', goals: [14, 34, 60, 92, 130, 175, 225, 280],
  text: { ru: 'Лопатка носит над тарелкой котлету, сыр, салат и помидор. Коснись экрана, когда слой точно над булкой, и он упадёт вниз. Ровный слой стоит два очка, готовый бургер ещё три. Слой, упавший мимо, отнимает попытку. Дальше бургеры выше, а лопатка быстрее.', en: 'The spatula carries a patty, cheese, lettuce and tomato over the plate. Tap when the layer is right above the bun and it drops. A neat layer gives two points, a finished burger three more. A layer that lands off the burger costs a try. Burgers get taller and the spatula faster.' },
  start(s) { s.miss = 0; s.n = 0; s.a = -1.1; s.fall = 0; s.out = 0; s.bad = 0; this.plate(s); },
  plate(s) { const k = Math.min(6, 2 + Math.floor(s.score / 16)); s.st = [{ n: ++s.n, k: 0, x: 50 }]; s.todo = []; let last = -1; for (let i = 0; i < k; i++) { let t = i ? rand([1, 2, 3, 4]) : 1; if (t === last) t = (t % 4) + 1; s.todo.push(t); last = t; } s.todo.push(5); s.in = 24; this.take(s); },
  take(s) { s.k = s.todo[0]; s.y = UP; s.fall = 0; s.vy = 0; s.bad = 0; s.idle = 0; },
  top(s) { let y = BASE; for (const q of s.st) y += H[q.k]; return y; },
  step(s, hand) {
    if (s.in > 0) s.in--; if (s.out) { s.out++; if (s.out > 58) { s.out = 0; this.plate(s); } return; }
    if (!s.fall) { s.a += mix(0.026, 0.052, hard(s)); s.x = 50 + sin(s.a) * 31; if ((hand.tap || ++s.idle > 480) && s.in <= 0) { if (s.idle > 480) s.x = s.x < 50 ? 12 : 88; s.fall = 1; fx('jump', s.x, UP); } return; }
    s.vy += 0.2; s.y -= s.vy; const t = s.st[s.st.length - 1], y = this.top(s), d = s.x - t.x;
    if (!s.bad && s.y - H[s.k] / 2 <= y) { const T = tol(s); if (Math.abs(d) <= T) { const clean = Math.abs(d) < T * 0.36; s.st.push({ n: ++s.n, k: s.k, x: clean ? mix(t.x, 50, 0.3) : clamp(t.x + d * 0.5, 40, 60) }); s.score += clean ? 2 : 1; fx(clean ? 'coin' : 'land', s.x, y + 4, clean ? 2 : 1); s.todo.shift(); if (!s.todo.length) { s.score += 3; s.out = 1; s.y = 300; fx('coin', 50, y + 20, 3); } else this.take(s); return; } s.bad = 1; s.vy = 0.6; }
    if (s.bad) { s.x += d > 0 ? 0.7 : -0.7; if (s.y < BASE) { s.miss++; fx('hit', clamp(s.x, 6, 94), BASE); if (s.miss > 2) { s.dead = true; return; } this.take(s); } }
  },
  bot(s) { if (s.fall || s.out || s.in > 0) return false; const t = s.st[s.st.length - 1].x, T = tol(s), v = sin(s.a + 0.05) > sin(s.a) ? 1 : -1, d = (s.x - t) * v; return d > -T * 0.42 && d < T * 0.5; },
  layer(p, k, x, y) {
    if (k === 0) { p.box(x, y, 42, H[0], 'a45+b36', 4.6); p.box(x, y + 2.6, 42, 4.8, 'a45+b36', 1.6); p.box(x, y + 4, 40, 2, 'a20+b10', 1); }
    if (k === 1) { p.box(x, y, 44, 8, 'dark', 3.8); p.box(x - 2, y + 2, 32, 1.6, 'dark70+a30', 0.8); }
    if (k === 2) { p.box(x, y + 0.4, 44, 3.4, 'b30+a20', 1); p.shape([x - 16, y, x - 4, y, x - 10, y - 5.4], 'b30+a20'); p.shape([x + 5, y, x + 17, y, x + 11, y - 4.8], 'b30+a20'); }
    if (k === 3) { for (let i = 0; i < 7; i++) p.dot(x - 20 + i * 6.7, y + (i % 2 ? 0.5 : -0.4), 3.4, 'b'); p.box(x, y + 1, 41, 3.4, 'b', 1.7); p.box(x - 3, y + 1.6, 30, 0.9, 'b50', 0.4); }
    if (k === 4) for (const e of [-11, 11]) { p.box(x + e, y, 21, 5.6, 'a', 2.4); p.box(x + e, y + 0.5, 15, 1.4, 'a40', 0.7); }
    if (k === 5) { const q = []; for (let i = 0; i <= 14; i++) q.push(x + sin(-1.571 + i * 0.2244) * 21.4, y - 6.6 + sin(i * 0.2244) * 14); p.shape(q, 'a45+b36'); p.box(x, y - 5.4, 42.8, 3.4, 'a45+b36', 1.7); for (const [a, b] of [[-11, 1], [-4, 4], [4, 1.6], [11, 1.4], [0, -0.6]]) p.box(x + a, y + b, 2.4, 1.5, 'paper', 0.7, a * 0.06); }
  },
  draw(s, p) {
    p.box(50, 120, 130, 180, 'a10'); p.box(50, 158, 130, 26, 'a20'); for (const x of [16]) { p.line(x, 200, x, 158, 1, 'dark60'); p.dot(x, 153, 8, 'a80'); p.box(x, 149.4, 18, 7, 'a80', 2); p.box(x, 145, 18, 2, 'dark60', 1); } p.box(50, 76, 130, 24, 'b20'); p.box(50, 88.6, 130, 2, 'b40');
    p.box(50, 8, 130, 76, 'a60'); p.box(50, 18, 130, 9, 'a30'); p.box(50, 43.6, 130, 6.4, 'dark80'); p.box(50, 46, 130, 1.6, 'dark60');
    p.box(13, 57, 8, 20, 'a', 3); p.shape([11, 66, 15, 66, 13.6, 73, 12.4, 73], 'a'); p.box(13, 56, 8, 6, 'paper', 1); p.box(88, 54, 9, 14, 'b80', 2); p.box(88, 62.4, 10, 3.4, 'dark80', 1.4);
    const o = s.out > 22 ? (s.out - 22) * (s.out - 22) * 0.12 : s.in > 0 ? -s.in * s.in * 0.22 : 0; p.box(50 + o, 47.6, 60, 2.6, 'dark30', 1.3); p.box(50 + o, 50.8, 58, 4, 'paper', 2); p.box(50 + o, 49.6, 42, 3, 'dark10', 1.5); p.box(50 + o, 51.8, 58, 1.6, 'paper', 0.8);
    const sq = s.out && s.out < 14 ? sin(s.out * 0.224) * 2 : 0; let y = BASE; if (!s.out && !s.fall && !s.in) { const t = s.st[s.st.length - 1], Y = this.top(s); p.box(t.x, Y + 1, 2 * tol(s) * 0.36 + 3, 1.8, 'dark20', 0.9); }
    for (const q of s.st) { this.layer(p, q.k, q.x + o, y + H[q.k] / 2 - sq * ((y - BASE) / 40)); y += H[q.k]; }
    if (s.out) return this.life(s, p); 
    if (!s.fall) { p.line(s.x + 20, UP - H[s.k] / 2 - 1, s.x + 40, UP + 12, 2.6, 'dark60'); p.line(s.x + 36, UP + 9.4, s.x + 54, UP + 21, 5, 'dark'); p.box(s.x, UP - H[s.k] / 2 - 1.4, 46, 2, 'dark60', 1); p.line(s.x, UP - 14, s.x, this.top(s) + 3, 0.8, 'dark10'); }
    this.layer(p, s.k, s.x, s.y); this.life(s, p);
  },
  life(s, p) { for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20'); },
});
