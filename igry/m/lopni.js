// Шары: наверху висит табличка с шаром. Лопай только такие, остальные пусть летят.
const hard = (s) => Math.min(1, s.score / 75), LANE = [13, 32, 50, 68, 87], R = 9;
game({
  id: 'lopni', lvl: 1, tag: 'think', touch: true, fam: 'pick', rest: 12,
  name: { ru: 'Шары', en: 'Pop These' }, how: { ru: 'Лопай только такие, как на табличке', en: 'Pop only the kind shown on the sign' },
  ink: ['#f5fbff', '#ff5d52', '#3d93e3', '#2c3257'], sky: ['b20', 'b10'], music: 'dance', goals: [9, 21, 37, 57, 81, 109, 142, 180],
  text: { ru: 'В небо поднимаются разные шары, а на табличке показан нужный. Касайся только таких, остальные пропускай. Лопнул низко, пока шар не поднялся, два очка, выше одно. Нужный шар улетел или лопнул чужой, минус попытка. Табличка время от времени меняется, поглядывай на неё.', en: 'All sorts of balloons float up, and the sign shows the one you need. Tap only that kind and let the others go. Pop it while it is still low for two points, higher up for one. Letting a right one escape or popping a wrong one costs a try. The sign changes now and then, so keep an eye on it.' },
  start(s) { s.miss = 0; s.n = 0; s.q = []; s.p = []; s.k = Math.floor(rand(2)); s.left = 7; s.wait = 8; s.l = [-1, -1]; s.flip = 0; s.row = 0; s.t = 0; },
  step(s, hand) {
    const h = hard(s); s.t++; if (s.flip > 0) s.flip--; for (const e of s.p) e.t++; s.p = s.p.filter((e) => e.t < 22); const lose = (x, y) => { s.miss++; fx('hit', x, y); if (s.miss > 2) s.dead = true; };
    if (--s.wait <= 0) { const many = s.score < 10 ? 2 : s.score < 30 ? 3 : s.score < 60 ? 4 : 5, want = s.row >= 2 || rand() < mix(0.48, 0.64, h); let k = s.k; if (!want) { k = Math.floor(rand(many)); if (k === s.k) k = (k + 1) % many; } s.row = k === s.k ? 0 : s.row + 1; let i = Math.floor(rand(5)); while (s.l.includes(i)) i = (i + 1) % 5; s.l = [s.l[1], i]; s.q.push({ n: ++s.n, k, x: LANE[i] + rand(-2, 2), y: s.n < 4 ? 34 : 12, v: mix(0.3, 0.92, h) * rand(0.92, 1.1), f: 0, a: rand(6) }); s.wait = Math.round(mix(66, 23, h) * rand(0.85, 1.15)); }
    for (const q of s.q) { q.y += q.v; if (q.y > 136 && !q.f) { q.f = 1; if (q.k === s.k) { lose(q.x, 132); if (s.dead) return; } } } s.q = s.q.filter((q) => q.y < 225);
    if (!hand.tap) return; let b = null, l = R + 3.6; for (const q of s.q) { const d = dist(q.x - hand.x, q.y - hand.y); if (d < l && q.y < 142) { l = d; b = q; } } if (!b) return; s.p.push({ n: ++s.n, x: b.x, y: b.y, k: b.k, t: 0 }); s.q = s.q.filter((q) => q !== b);
    if (b.k !== s.k) { if (b.f) return; lose(b.x, b.y); return; } const low = b.y < 88; s.score += low ? 2 : 1; fx(low ? 'coin' : 'eat', b.x, b.y, low ? 2 : 1); if (--s.left <= 0) { const many = s.score < 10 ? 2 : s.score < 30 ? 3 : s.score < 60 ? 4 : 5; s.k = (s.k + 1 + Math.floor(rand(many - 1))) % many; s.left = 5 + Math.floor(rand(4)); s.flip = 30; s.row = 0; for (const q of s.q) if (q.y > 52) q.f = 1; fx('jump', 50, 138); }
  },
  bot(s) { let b = null; for (const q of s.q) if (q.k === s.k && q.y > 40 && q.y < 134 && (!b || (!q.f && (b.f || q.y > b.y)))) b = q; return b && s.flip < 14 ? [b.x, b.y + 2] : null; },
  one(p, k, x, y, r, a = 0) {
    const tail = (c) => { p.shape([x - r * 0.2, y - r * 1.26, x + r * 0.2, y - r * 1.26, x, y - r * 0.9], c); p.line(x, y - r * 1.26, x + sin(a) * r * 0.24, y - r * 1.9, 0.6, 'dark40'); p.line(x + sin(a) * r * 0.24, y - r * 1.9, x - sin(a) * r * 0.2, y - r * 2.5, 0.6, 'dark40'); };
    if (k === 0) { tail('a'); p.dot(x, y, r, 'a'); p.dot(x - r * 0.34, y + r * 0.38, r * 0.2, 'a20'); }
    if (k === 1) { tail('b'); p.dot(x, y, r, 'b'); p.dot(x - r * 0.34, y + r * 0.38, r * 0.2, 'b20'); }
    if (k === 2) { tail('a+b80'); for (const e of [-1, 1]) p.shape([x + e * r * 0.94, y + r * 1.24, x + e * r * 0.2, y + r * 0.86, x + e * r * 0.92, y + r * 0.2], 'dark80'); p.dot(x, y, r, 'dark80'); for (const e of [-1, 1]) { p.dot(x + e * r * 0.38, y + r * 0.16, r * 0.19, 'paper'); p.dot(x + e * r * 0.38, y + r * 0.14, r * 0.09, 'dark'); } p.shape([x - r * 0.14, y - r * 0.16, x + r * 0.14, y - r * 0.16, x, y - r * 0.34], 'a'); }
    if (k === 3) { tail('b'); p.dot(x, y, r, 'b'); p.dot(x, y, r * 0.95, 'paper'); p.box(x, y + r * 0.02, r * 1.86, r * 0.5, 'b'); p.box(x, y + r * 0.66, r * 1.16, r * 0.24, 'b', r * 0.1); p.box(x, y - r * 0.64, r * 1.2, r * 0.24, 'b', r * 0.1); p.dot(x - r * 0.4, y + r * 0.34, r * 0.13, 'b20'); }
    if (k === 4) { tail('a60'); p.dot(x - r * 0.47, y + r * 0.3, r * 0.6, 'a60'); p.dot(x + r * 0.47, y + r * 0.3, r * 0.6, 'a60'); p.shape([x - r * 1.02, y + r * 0.1, x - r * 0.5, y + r * 0.5, x + r * 0.5, y + r * 0.5, x + r * 1.02, y + r * 0.1, x, y - r * 1], 'a60'); p.dot(x - r * 0.56, y + r * 0.44, r * 0.17, 'paper'); }
  },
  draw(s, p) {
    for (const [x, y, r] of [[8, 118, 7], [17, 121, 9], [27, 117.6, 6.4], [74, 98, 6], [83, 101, 8.4], [93, 98, 6.6]]) p.dot(x, y, r, 'paper'); p.dot(20, 10, 40, 'b30'); p.dot(84, 6, 46, 'b30'); for (const [x, w, h, c] of [[8, 17, 24, 'b40'], [27, 15, 15, 'a20+b20'], [45, 18, 27, 'b40'], [66, 17, 18, 'a20+b20'], [88, 20, 25, 'b40']]) { p.box(x, 8 + h / 2, w, h + 20, c, 1); p.shape([x - w / 2 - 1.4, 18 + h, x + w / 2 + 1.4, 18 + h, x + w / 2 - 3, 24 + h, x - w / 2 + 3, 24 + h], 'a50'); for (const e of [-1, 1]) p.box(x + e * w * 0.22, 11 + h, 3.2, 4.4, 'paper', 0.6); } p.box(50, -6, 130, 42, 'b50');
    for (const q of s.q) { const x = q.x + sin(s.t * 0.03 + q.a) * 1.4; const r = R * clamp(1 - (q.y - 138) / 30, 0, 1); if (r > 0.3) this.one(p, q.k, x, q.y, r, s.t * 0.04 + q.a); }
    for (const e of s.p) { const c = ['a', 'b', 'dark80', 'b60', 'a60'][e.k]; for (let i = 0; i < 7; i++) { const a = i * 0.898 + 0.3, r = R * 0.6 + e.t * 0.75; p.box(e.x + cos(a) * r, e.y + sin(a) * r - e.t * e.t * 0.02, Math.max(0.3, 5 - e.t * 0.2), Math.max(0.3, 2.6 - e.t * 0.1), c, 1, a); } }
    const f = s.flip ? Math.abs(s.flip - 15) / 15 : 1; p.line(38, 152, 38, 200, 1, 'dark40'); p.line(62, 152, 62, 200, 1, 'dark40'); p.box(51, 138.6, 34 * f + 1, 31, 'dark20', 4); p.box(50, 140, 34 * f + 1, 31, 'paper', 4); p.ring(50, 140, 0.1, 0.1, 'paper'); p.box(50, 154, 36, 3, 'a60+b40', 1.4); p.box(50, 126, 36, 3, 'a60+b40', 1.4); if (f > 0.3) this.one(p, s.k, 50, 142.6, 7.4 * f, 0.5);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
