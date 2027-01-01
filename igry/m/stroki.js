// Строки: кран держит ящик, тапни колонку, куда его поставить. Полный ряд уезжает.
const C = 5, R = 6, W = 16.4, X = (c) => 50 + (c - 2) * W, Y = (r) => 46 + r * 13.4, hard = (s) => Math.min(1, s.score / 180), wait = (s) => Math.floor(mix(330, 42, hard(s)));
const at = (c, w) => clamp(c - (w > 2 ? 1 : 0), 0, C - w), rest = (s, c, w) => { let r = 0; for (const q of s.g) if (q.c < c + w && q.c + q.w > c) r = Math.max(r, q.r + 1); return r; };
const give = (s) => { s.w = s.first > 0 ? [2, 1, 2, 3][4 - s.first--] ?? 1 : (rand() < mix(0.75, 0.3, hard(s)) ? kind(s) : rand([1, 2, 2, 3])); s.k = Math.floor(rand(3)); s.t = s.all = wait(s); s.x = 50.001; };
// куда выгоднее: считаем, какой станет палуба, меньше высоты и дыр, больше полных рядов
const best = (s) => { let to = 0, top = -1e9; for (let c = 0; c <= C - s.w; c++) { const r = rest(s, c, s.w), sum = new Array(R + 2).fill(0), h = []; for (const q of s.g) sum[q.r] += q.w; sum[r] += s.w; for (let i = 0; i < C; i++) h.push(i >= c && i < c + s.w ? r + 1 : rest(s, i, 1)); const cells = sum.reduce((a, v) => a + v, 0), all = h.reduce((a, v) => a + v, 0); let bump = 0; for (let i = 1; i < C; i++) bump += Math.abs(h[i] - h[i - 1]); const v = -(all - cells) * 6 - all - bump * 0.8 - r * 2 + sum.filter((n) => n === C).length * 12; if (v > top) { top = v; to = c; } } return to; };
// кран добрый: чаще подаёт ящик, который ложится в нижнюю щель
const kind = (s) => { const h = [0, 1, 2, 3, 4].map((i) => rest(s, i, 1)), low = Math.min(...h); let w = 0; for (let i = h.indexOf(low); i < C && h[i] === low; i++) w++; return Math.min(3, w); };
const lost = (s, m, r) => { if (m.r !== r) { m.r = r; m.k = (m.k ?? -1) + 1; } return s.id % 5 < 2 && m.k > 9 + (s.id % 17); };
game({
  id: 'stroki', lvl: 2, tag: 'think', touch: true, fam: 'stack', rest: 30,
  name: { ru: 'Строки', en: 'Full Rows' }, how: { ru: 'Тапни колонку, собери полный ряд', en: 'Tap a column, fill the whole row' },
  ink: ['#eff5f7', '#f2703d', '#3f7cb8', '#1f2f3f'], sky: ['b20', 'a10'], music: 'march', goals: [28, 55, 90, 130, 175, 230, 295, 370],
  text: { ru: 'Кран держит ящик, а внизу палуба баржи. Тапни колонку, и ящик встанет туда. Когда ряд заполнен от края до края, он уезжает, и места снова больше. За ряд пять очков. Долго думать нельзя: кран отпустит ящик сам.', en: 'The crane holds a crate above the deck of a barge. Tap a column and the crate goes there. When a row is full from side to side it sails away and there is room again. A full row is worth five points. Do not think for too long: the crane lets go by itself.' },
  start(s) { s.id = Math.floor(rand(9999)); s.n = 0; s.first = 4; s.g = []; s.off = []; s.hold = 0; s.go = 0.001; give(s); s.t = s.all = 480; },
  drop(s, c) { const w = s.w, r = rest(s, c, w); s.g.push({ n: ++s.n, c, r, w, k: s.k, x: X(c) + ((w - 1) * W) / 2 + 0.001, y: 118.001, v: 0.5 }); s.hold = 22; if (r >= R) s.over = 1; },
  step(s, hand) {
    for (const q of s.g) { const y = Y(q.r); if (q.y > y) { q.v += 0.22; q.y -= q.v; if (q.y <= y) { q.y = y; q.v = 0.5; fx('land', q.x, y - 5); } } } for (const q of s.off) q.x += (q.v += 0.16); s.off = s.off.filter((q) => q.x < 170);
    if (s.hold > 0) { if (--s.hold > 0) return; if (s.over) { s.dead = true; return; } const full = []; for (let r = 0; r < R; r++) { let n = 0; for (const q of s.g) if (q.r === r) n += q.w; if (n === C) full.push(r); }
      if (full.length) { for (const q of s.g) if (full.includes(q.r)) s.off.push({ n: q.n, x: q.x, y: q.y, w: q.w, k: q.k, v: 0.2 }); s.g = s.g.filter((q) => !full.includes(q.r)); for (const q of s.g) q.r -= full.filter((r) => r < q.r).length; const k = 5 * full.length; s.score += k; fx('coin', 50, Y(full[0]), k); } give(s); return; }
    let c = -1; if (hand.tap && hand.y > 30 && hand.y < 146) c = at(clamp(Math.round((hand.x - 50) / W) + 2, 0, C - 1), s.w); if (c < 0 && --s.t <= 0) c = at(2, s.w); if (c >= 0) { if (hand.tap) s.score++; fx('jump', X(c), 116); this.drop(s, c); }
  },
  bot(s, m) { if (s.hold || s.all - s.t < 14) return null; let c = best(s); if (lost(s, m, s.n)) { let top = -1; for (let i = 0; i <= C - s.w; i++) if (rest(s, i, s.w) > top) { top = rest(s, i, s.w); c = i; } } return [X(c + (s.w > 2 ? 1 : 0)), 90]; },
  crate(p, x, y, w, k) { const L = w * W - 1.4, c = ['a', 'b', 'dark40'][k], l = ['a60', 'b60', 'dark20'][k]; p.box(x, y - 0.5, L, 13, c === 'dark40' ? 'dark60' : c + '+dark30', 2); p.box(x, y + 0.4, L, 12, c, 2); p.box(x, y + 0.4, L - 3, 9, l, 1.2); p.box(x, y + 0.4, L - 4.4, 7.6, c, 1); for (let i = 0; i < w * 2; i++) p.box(x + (i - w + 0.5) * 7.2, y + 0.4, 1.6, 7.6, l, 0.6); },
  draw(s, p) {
    p.dot(80, 170, 13, 'a30'); p.box(50, 20, 130, 46, 'b50'); p.box(50, 42, 130, 2, 'b30'); for (const [x, h] of [[8, 30], [20, 18], [88, 24], [97, 36]]) p.box(x, 42 + h / 2, 11, h, 'b20+dark10', 1);
    p.box(50, 83, C * W + 1, 88, 'b10', 2); for (let i = 1; i < C; i++) p.box(X(i) - W / 2, 83, 0.7, 86, 'b20'); const u = clamp(s.t / s.all, 0, 1); p.box(50, 148, 96, 6, 'dark60', 2); p.box(50, 148, 92, 2.4, 'dark40', 1); p.box(50, 141, 16, 9, 'dark', 2.5); p.box(50 - 6.4 * (1 - u), 141, 12.8 * u, 5, u < 0.3 ? 'a' : 'paper', 1.4);
    if (!s.hold) { const x = s.x, L = s.w * W; p.line(50, 137, x - L * 0.3, 127.6, 0.9, 'dark'); p.line(50, 137, x + L * 0.3, 127.6, 0.9, 'dark'); this.crate(p, x, 120.6, s.w, s.k); }
    p.shape([2, 39, 98, 39, 90, 18, 10, 18], 'a+dark40'); p.box(50, 37.6, 98, 4, 'paper', 1.6); p.box(50, 24, 83, 2, 'paper', 1); for (const x of [26, 50, 74]) p.dot(x, 30.4, 2.4, 'b20'); p.box(50, -6, 130, 49, 'b60'); for (let i = 0; i < 5; i++) p.box(((i * 28 + p.time * 3) % 140) - 20, 11 - (i % 2) * 7, 15, 1.4, 'b40', 0.7);
    for (const q of s.g) this.crate(p, q.x, q.y, q.w, q.k); for (const q of s.off) this.crate(p, q.x, q.y, q.w, q.k);
  },
});
