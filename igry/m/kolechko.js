// Кольцо в кольцо: держи, и карамель растёт кругом. Отпусти точно на линии, следующее кольцо ляжет внутрь.
const hard = (s) => Math.min(1, s.score / 60), CX = 50, CY = 101, INK = ['a', 'paper', 'b', 'a60', 'b50', 'a'], vel = (s) => mix(0.34, 0.6, hard(s)), tol = (s) => mix(13, 6.8, hard(s)) * vel(s);
game({
  id: 'kolechko', lvl: 1, tag: 'hold', hold: true, fam: 'nest',
  name: { ru: 'Кольцо в кольцо', en: 'Ring in Ring' }, how: { ru: 'Держи и отпусти ровно на линии', en: 'Hold, let go right on the line' },
  ink: ['#fff5f4', '#ee4f7b', '#45b8ac', '#44304f'], sky: ['a10', 'paper'], music: 'bright', goals: [7, 15, 26, 40, 57, 77, 100, 126],
  text: { ru: 'Держи палец, и карамельный круг растёт из середины. Отпусти, когда край дошёл до линии: кольцо застынет, а внутри начнётся следующее. Ровно по линии два очка, готовый леденец ещё два. Отпустил рано, круг просто сожмётся, перерос линию, карамель треснет.', en: 'Hold your finger and a candy circle grows from the middle. Let go when its edge reaches the line: the ring sets and the next one starts inside. Right on the line gives two points, a finished lollipop two more. Too early and the circle just shrinks back, too late and the candy cracks.' },
  start(s) { s.miss = 0; s.n = 0; this.next(s); },
  next(s) { const c = Math.min(5, 3 + Math.floor(rand(s.score / 30, 1 + s.score / 30))), R = rand(40, 44); s.g = []; for (let i = 0; i < c; i++) s.g.push(R * (1 - (i / c) * 0.94) - (i ? rand(-1.6, 1.6) : 0)); s.d = []; s.c0 = Math.floor(rand(3)) * 2; s.n++; s.in = 30; s.out = 0; this.one(s); s.r = 0.1; },
  one(s) { s.r = 0.1; s.on = 0; s.back = 0; s.crack = 0; s.idle = 0; },
  step(s, hand) {
    if (s.out) { s.out++; if (s.out > 62) this.next(s); return; } if (s.in > 0) { s.in--; return; } if (s.crack) { s.crack++; if (s.crack > 56) this.one(s); return; } if (s.back) { s.r = Math.max(0.1, s.r * 0.86); if (s.r < 0.6) this.one(s); return; }
    const g = s.g[s.d.length], T = tol(s), lose = () => { s.miss++; s.crack = 1; fx('hit', CX, CY + s.r); if (s.miss > 2) s.dead = true; };
    if (hand.down) { s.on = 1; s.idle = 0; s.r += vel(s) * (1 + 0.4 * hard(s) * sin(s.r * 0.22)); if (s.r > g + T) lose(); return; } if (!s.on) { if (++s.idle > 320) lose(); return; }
    s.on = 0; if (s.r < g - T) { if (s.r > g - T - 2.4) fx('near', CX, CY + s.r); s.back = 1; return; } const clean = Math.abs(s.r - g) < T * 0.4; s.d.push(s.r); s.score += clean ? 2 : 1; fx(clean ? 'coin' : 'land', CX, CY + s.r, clean ? 2 : 1); this.one(s); if (s.d.length >= s.g.length) { s.score += 2; s.out = 1; fx('coin', CX, CY, 2); }
  },
  bot(s) { return !s.out && !s.in && !s.crack && !s.back && s.r < s.g[s.d.length] - tol(s) * 0.32; },
  draw(s, p) {
    p.box(50, 120, 130, 180, 'a10'); for (const y of [134, 90]) { p.box(50, y, 130, 2.6, 'a30+b20'); } for (const [x, y, w, c, d] of [[9, 91.4, 15, 'b60', 'b80'], [91, 91.4, 15, 'a40', 'a60'], [8, 135.4, 13, 'a40', 'a60'], [92, 135.4, 13, 'b60', 'b80']]) { p.box(x, y + 11, w, 21, 'paper', 3); p.box(x, y + 7.4, w - 2, 13, c, 2); p.dot(x - 3, y + 14, 2.8, d); p.dot(x + 3, y + 13.6, 2.8, c); p.dot(x, y + 15, 2.8, d); p.box(x, y + 22.6, w * 0.8, 3.4, 'a30+b20', 1.2); }
    p.box(50, 10, 130, 72, 'b30'); p.box(50, 46, 130, 3.4, 'b50'); for (let i = 0; i < 7; i++) { p.dot(5 + i * 15, 44, 7.6, i % 2 ? 'paper' : 'a60'); } p.box(50, 47.4, 130, 7, 'paper'); p.box(50, 44.2, 130, 1, 'b40');
    const o = s.out > 26 ? (s.out - 26) * (s.out - 26) * 0.14 : s.in > 0 ? s.in * s.in * 0.14 : 0, X = CX + o, R = s.g[0], col = (i) => INK[(i + s.c0) % 6], sh = s.crack && s.crack < 20 ? sin(s.crack * 0.9) * (1 - s.crack / 20) * 1.4 : 0;
    p.box(X, 34, 4.6, 130, 'dark20', 2.3); p.box(X - 0.7, 34, 4.4, 130, 'paper', 2.2); p.box(X, 52.6, 11, 4, 'a+dark10', 1.6); p.shape([X - 1, 52.6, X - 12, 58, X - 12, 47], 'a80'); p.shape([X + 1, 52.6, X + 12, 58, X + 12, 47], 'a80'); p.dot(X + 1.2, CY - 2, R + 3.4, 'dark20'); p.dot(X, CY, R + 3, 'dark10'); p.dot(X, CY, R + 2.2, 'paper'); p.dot(X, CY, R + 1, 'b10');
    for (const [i, r] of s.d.entries()) { const c = col(i); p.dot(X, CY, r, c === 'paper' ? 'dark20' : c + '+dark20'); p.dot(X, CY, r - 0.8, c); }
    if (!s.out) { const i = s.d.length, g = s.g[i], T = tol(s), c = col(i); if (s.r > 0.2) { p.dot(X + sh, CY, s.r, c === 'paper' ? 'dark20' : c + '+dark20'); p.dot(X + sh, CY, Math.max(0.1, s.r - 0.8), c); if (s.crack) for (let j = 0; j < 5; j++) { const a = j * 1.257 + 0.4, r = s.r; p.line(X + cos(a) * r * 0.3, CY + sin(a) * r * 0.3, X + cos(a + 0.16) * r * 0.66, CY + sin(a + 0.16) * r * 0.66, 1.4, 'dark60'); p.line(X + cos(a + 0.16) * r * 0.66, CY + sin(a + 0.16) * r * 0.66, X + cos(a) * r, CY + sin(a) * r, 1.4, 'dark60'); } } const inn = s.r > g - T && !s.crack; p.ring(X, CY, g + T, T * 2, inn ? 'paper' : 'dark10'); p.ring(X, CY, g + 0.9, 1.8, inn ? 'dark' : 'dark60'); if (s.r > g - T) p.ring(X, CY, s.r, 1.4, c === 'paper' ? 'dark40' : c); if (s.r < 1 && !s.in) p.dot(X, CY, 2.2 + sin(p.time * 4) * 0.4, c === 'paper' ? 'dark40' : c); }
    else { const t = clamp(s.out / 16, 0, 1); for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.5, r = R + 5 + t * 5; p.line(X + cos(a) * r, CY + sin(a) * r, X + cos(a) * (r + 4), CY + sin(a) * (r + 4), 1.6, 'a'); } } p.ring(X, CY, R - 3, 2, 'paper', 0.12, 1.1);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
