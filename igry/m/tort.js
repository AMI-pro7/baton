// Торт: торт крутится под ножом, режь между ягодами, чтобы всем досталось поровну.
const hard = (s) => Math.min(1, s.score / 52), TAU = 6.2831853, X = 50, Y = 84, R = 33;
const next = (s) => { s.round++; s.k = s.round < 2 ? 3 : s.round < 3 ? 4 : s.round < 5 ? 5 : s.round < 7 ? 6 : s.round < 9 ? 7 : 8; s.cut = []; for (let i = 0; i < s.k; i++) s.cut.push(0); s.a = rand(0, 1); s.v = (s.round % 2 ? 1 : -1) * mix(0.014, 0.036, hard(s)); s.out = 0; s.come = 1; s.left = Math.round((TAU * 2.6) / Math.abs(s.v)); };
// где сейчас нож относительно торта: номер промежутка и отклонение от его середины
const at = (s, a) => { const w = TAU / s.k, u = (TAU / 4 - a) / w, i = Math.floor(u); return [((i % s.k) + s.k) % s.k, (u - i - 0.5) * w]; };
game({
  id: 'tort', lvl: 2, tag: 'tap', fam: 'slice',
  name: { ru: 'Торт', en: 'Cake' }, how: { ru: 'Режь между ягодами, всем поровну', en: 'Cut between the berries, fair slices' },
  ink: ['#fdf1e6', '#e5476b', '#7a5aa8', '#3b2433'], sky: ['a20', 'b10'], music: 'bright', goals: [5, 12, 20, 31, 45, 62, 82, 106],
  text: { ru: 'Торт медленно крутится, нож висит сверху. Тапни, когда под ножом середина между двумя ягодами. Ровно посередине: два очка. Разрежешь весь торт, кусочки разъедутся, и привезут новый, где ягод больше. Попал по ягоде, минус жизнь.', en: 'The cake turns slowly under a knife. Tap when the knife is halfway between two berries. Dead centre gives two points. Cut every gap and the slices fly apart, then a new cake with more berries arrives. Hit a berry and you lose a life.' },
  start(s) { s.round = 0; s.miss = 0; s.chop = 0; s.bad = 0; next(s); },
  step(s, hand) {
    s.chop *= 0.84; s.bad *= 0.94; if (s.come > 0) s.come = Math.max(0, s.come - 0.05); if (s.out > 0) { s.out += 0.022; if (s.out >= 1) next(s); return; }
    s.a += s.v; if (--s.left <= 0) { s.left = Math.round(TAU / Math.abs(s.v)); s.bad = 1; fx('hit', X, Y); if (++s.miss > 2) s.dead = true; }
    if (!hand.tap || s.come > 0.3 || s.chop > 0.3) return; const [i, d] = at(s, s.a), w = TAU / s.k; s.chop = 1;
    if (s.cut[i]) { fx('jump', X, Y + 20); return; }
    if (Math.abs(d) * 27 > w * 13.5 - 4.6) { s.bad = 1; fx('hit', X, Y + 24); if (++s.miss > 2) s.dead = true; return; }
    const k = Math.abs(d) < w * 0.13 ? 2 : 1; s.cut[i] = d === 0 ? 0.0001 : d; s.score += k; fx(k > 1 ? 'coin' : 'land', X, Y + 24, k); if (s.cut.every((c) => c)) { s.out = 0.02; fx('eat', X, Y); }
  },
  bot(s) { if (s.come > 0.3 || s.out || s.chop > 0.3) return false; const [i, d] = at(s, s.a + s.v); return !s.cut[i] && Math.abs(d) < Math.abs(s.v) * 0.6; },
  draw(s, p) {
    for (const [x, y, r] of [[8, 150, 15], [94, 132, 12], [88, 160, 9]]) p.dot(x, y, r, 'a10'); p.box(50, 0, 130, 74, 'b20'); p.box(50, 37, 130, 2.4, 'b30');
    p.box(50, 34, 20, 24, 'b50', 4); p.box(50, 22, 44, 6, 'b60', 3); p.dot(X, Y - 3.4, 43, 'b40'); p.dot(X, Y, 43, 'b20'); p.dot(X, Y, 39, 'b10');
    const e = s.out > 0 ? s.out * s.out * 74 : 0, sc = 1 - s.come, w = TAU / s.k; if (sc < 0.03) return;
    for (const top of [0, 1]) for (let i = 0; i < s.k; i++) { // сначала бока, потом верх; кусок между промежутками i-1 и i, ягода на угле i*w
      const q = s.a + i * w, dx = cos(q) * e, dy = sin(q) * e, c = (k) => s.out > 0 ? s.cut[(k + s.k) % s.k] : 0, r1 = (i + 0.5) * w + c(i), r0 = (i - 0.5) * w + c(i - 1), part = (r1 - r0) / TAU, A = s.a + r1 - TAU / 4, cx = X + dx, cy = Y + dy, r = R * sc;
      if (!top) { p.ring(cx, cy - 3.4, r, r, 'a50+b30', part, A); continue; } p.ring(cx, cy, r, r, i % 2 ? 'a30' : 'a20', part, A); p.ring(cx, cy, r, 4 * sc, 'paper', part, A); p.ring(cx, cy, r - 12 * sc, 1.6, 'paper', part, A);
      const bx = cx + cos(q) * 22 * sc, by = cy + sin(q) * 22 * sc; p.dot(bx, by, 5.4 * sc, 'paper'); p.dot(bx, by, 4 * sc, 'a'); p.dot(bx - 1.2, by + 1.3, 1.1 * sc, 'a30');
    }
    if (!s.out) { for (let i = 0; i < s.k; i++) if (s.cut[i]) { const q = s.a + (i + 0.5) * w + s.cut[i]; p.line(X + cos(q) * 4, Y + sin(q) * 4, X + cos(q) * 32, Y + sin(q) * 32, 2, 'a50+dark50'); } p.dot(X, Y, 7 * sc, 'paper'); p.baton(X, Y, 4.6 * sc, s.a); }
    const y = 124 - s.chop * 26, hot = s.bad > 0.3; if (s.chop < 0.2 && !s.out) p.shape([X - 2.2, 121, X + 2.2, 121, X, 117.6], 'dark40'); p.shape([X - 4.2, y + 22, X + 3, y + 22, X + 3, y + 1, X + 0.4, y - 3, X - 4.2, y + 5], hot ? 'a60+dark30' : 'dark30'); p.shape([X + 1, y + 22, X + 3, y + 22, X + 3, y + 1, X + 1, y - 1], 'dark10'); p.box(X - 0.6, y + 24, 10, 4, 'dark60', 1.4); p.box(X - 0.6, y + 33, 7, 17, 'b', 3); p.dot(X - 0.6, y + 29, 1.1, 'paper'); p.dot(X - 0.6, y + 37, 1.1, 'paper');
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
