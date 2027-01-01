// Пицца: большая пицца медленно крутится. Коснись, когда под щипцами пустое место, и туда ляжет помидор.
const TAU = 6.28319, hard = (s) => Math.min(1, s.score / 60), CX = 50, CY = 36, R = 57, N = 8, IN = 39, turn = (s) => mix(0.0125, 0.031, hard(s)), tol = (s) => mix(0.28, 0.17, hard(s));
const off = (s, i) => { let d = (s.a + i * (TAU / N)) % TAU; if (d > TAU / 2) d -= TAU; if (d < -TAU / 2) d += TAU; return d; };
game({
  id: 'picca', lvl: 1, tag: 'tap', fam: 'place',
  name: { ru: 'Пицца', en: 'Pizza' }, how: { ru: 'Коснись, когда снизу пустое место', en: 'Tap when an empty spot is below' },
  ink: ['#fff6e3', '#e4472f', '#f6b73c', '#4a352e'], sky: ['b20', 'b10'], music: 'dance', goals: [8, 20, 36, 56, 80, 108, 140, 176],
  text: { ru: 'Пицца крутится под щипцами, на ней светлые пустые места. Коснись экрана, когда такое место окажется под помидором, и он ляжет на сыр. Точно в середину, два очка, заполненная пицца ещё три и едет в печь. Помидор поверх другой начинки или мимо отнимает попытку.', en: 'The pizza turns under the tongs and some spots are still empty. Tap when an empty spot is right below the tomato and it lands on the cheese. Dead centre gives two points, a full pizza three more and off it goes to the oven. Dropping it on other toppings or in between costs a try.' },
  start(s) { s.miss = 0; s.n = 0; s.a = 0.5; s.dir = 1; this.next(s); },
  next(s) { const h = hard(s), full = s.n ? Math.floor(rand(1, 2 + h * 3.4)) : 1; s.q = Array.from({ length: N }, () => ({ k: 0, t: 0 })); for (let i = 0; i < full; i++) s.q[Math.floor(rand(N))] = { k: 1 + Math.floor(rand(2)), t: 99 }; s.dir = s.n % 3 === 2 ? -1 : 1; s.n++; s.in = 34; s.out = 0; s.all = Math.round(mix(1150, 430, h)); s.left = s.all; s.cool = 0; s.drop = 0; s.dx = 0; },
  step(s, hand) {
    if (s.in > 0) s.in--; if (s.cool > 0) s.cool--; if (s.drop > 0) s.drop--; for (const q of s.q) if (q.k && q.t < 99) q.t++; s.a += turn(s) * s.dir;
    if (s.out) { s.out++; if (s.out > 62) this.next(s); return; } const lose = () => { s.miss++; fx('hit', CX, CY + IN); if (s.miss > 2) s.dead = true; };
    if (--s.left <= 0) { s.out = 20; lose(); return; } if (!hand.tap || s.cool || s.in > 6) return; s.cool = 17;
    const b = s.q.findIndex((q, i) => Math.abs(off(s, i)) < TAU / N / 2), d = Math.abs(off(s, b)), T = tol(s); if (b < 0) return;
    if (s.q[b].k || d > T) { s.drop = 34; s.dx = s.dir; lose(); return; }
    const clean = d < T * 0.4; s.q[b] = { k: 3, t: 1 }; s.score += clean ? 2 : 1; fx(clean ? 'coin' : 'land', CX, CY + IN, clean ? 2 : 1); if (s.q.every((q) => q.k)) { s.score += 3; s.out = 1; fx('coin', CX, CY + IN + 18, 3); }
  },
  bot(s) { if (s.out || s.cool || s.in > 6) return false; const T = tol(s); return s.q.some((q, i) => { const d = off(s, i) * s.dir; return !q.k && d > -T * 0.82 && d < T * 0.3; }); },
  top(p, k, x, y, a, z = 1) {
    if (k === 1) { p.dot(x, y, 7.4 * z, 'dark80'); p.dot(x, y, 3.2 * z, 'b60'); p.dot(x - 3.4 * z, y + 3.6 * z, 1 * z, 'dark40'); }
    if (k === 2) { const c = cos(a), q = sin(a), at = (u, v) => [x + (u * c - v * q) * z, y + (u * q + v * c) * z]; const [u, v] = at(0, -4), [m, n] = at(0, 2.4); p.box(u, v, 5 * z, 9 * z, 'paper', 1.6 * z, a); p.box(m, n, 15 * z, 8 * z, 'b20+dark20', 4 * z, a); p.box(m, n, 11.6 * z, 5 * z, 'paper', 2.5 * z, a); }
    if (k === 3) { p.dot(x, y, 8 * z, 'a'); p.dot(x, y, 6.4 * z, 'a70'); for (let i = 0; i < 3; i++) p.dot(x + sin(a + i * 2.094) * 3.3 * z, y + cos(a + i * 2.094) * 3.3 * z, 2.1 * z, 'b60'); p.dot(x - 4.8 * z, y + 5 * z, 0.9 * z, 'a30'); }
  },
  draw(s, p) {
    p.box(50, 140, 130, 130, 'b20'); p.box(50, 118, 80, 56, 'a40+dark20', 4); p.dot(50, 136, 40, 'a40+dark20'); p.ring(50, 136, 39, 3.4, 'a20', 0.5, 1.571); p.ring(50, 136, 39, 3.4, 'a', 0.5 * clamp(s.left / s.all, 0.01, 1), 1.571); p.dot(50, 134, 33, 'dark80'); p.box(50, 112, 66, 44, 'dark80'); p.box(50, 103, 66, 16, 'a50+dark60'); for (const [x, h] of [[24, 13], [31, 9], [76, 12], [69, 8]]) { const w = sin(p.time * 2 + x) * 1; p.shape([x - 4.6, 97, x + 4.6, 97, x + 3.6, 102, x + w, 100 + h, x - 3.6, 102], 'a80+b40'); p.shape([x - 2.6, 97, x + 2.6, 97, x + w * 0.6, 97 + h * 0.66], 'b'); } p.box(50, 38, 130, 118, 'b50+dark20'); p.box(50, 96.4, 130, 3, 'b40+dark10');
    const o = s.out > 30 ? (s.out - 30) * (s.out - 30) * 0.14 : s.in > 0 ? -s.in * s.in * 0.13 : 0, X = CX + o; p.dot(X + 1, CY - 2, R + 4, 'dark30'); p.dot(X, CY, R + 3.4, 'paper'); p.dot(X, CY, R + 2, 'dark10'); p.dot(X, CY, R, 'b80+a30+dark10'); p.dot(X, CY + 0.6, R - 2.4, 'b80+a20'); p.dot(X, CY, R - 6, 'a'); p.dot(X, CY, R - 8.6, 'b50'); for (let i = 0; i < N; i++) { const a = -s.a - (i + 0.5) * (TAU / N); p.dot(X + sin(-a) * 23, CY + cos(a) * 23, 6.4, 'b70'); p.dot(X + sin(-a) * 48, CY + cos(a) * 48, 3.6, 'b50'); }
    for (const [i, q] of s.q.entries()) { const a = s.a + i * (TAU / N), x = X + sin(a) * IN, y = CY + cos(a) * IN; if (!q.k) { const on = Math.abs(off(s, i)) < tol(s) && !s.out; p.dot(x, y, 9, on ? 'a40' : 'b+dark10'); p.dot(x, y, 7.6, 'paper'); } else if (q.k < 3) this.top(p, q.k, x, y, -a); }
    for (const [i, q] of s.q.entries()) { if (q.k !== 3) continue; const a = s.a + i * (TAU / N), t = Math.min(1, q.t / 9), x = mix(CX, X + sin(a) * IN, t), y = mix(118, CY + cos(a) * IN, t); this.top(p, 3, x, y, -a, 1 + (1 - t) * 0.16); }
    if (!s.out) { const u = s.cool > 8 ? 1 : 0; p.line(50, 118, 50, CY + IN + 9, 0.8, u ? 'dark80' : 'paper'); if (s.drop) { const t = 1 - s.drop / 34; this.top(p, 3, 50 + s.dx * t * 9, mix(CY + IN + 4, CY + IN - 3, t), t * 1.4, 1 - t * 0.35); } else if (!u) this.top(p, 3, 50, 118, 0, 1.1); for (const e of [-1, 1]) { p.line(50 + e * (u ? 10 : 8), 120, 50 + e * 5, 143, 2.2, 'paper'); p.line(50 + e * 5, 143, 50, 150, 2.2, 'paper'); } p.dot(50, 148.4, 3, 'dark40'); }
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
