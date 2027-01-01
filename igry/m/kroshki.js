// Крошки: веди батон пальцем по площади, собирай крошки и обходи голубей. Они идут на хлеб.
const hard = (s) => Math.min(1, s.score / 80), UP = 9;
game({
  id: 'kroshki', lvl: 1, tag: 'drag', touch: 'move', fam: 'collect',
  name: { ru: 'Крошки', en: 'Crumbs' }, how: { ru: 'Веди батон к крошкам, обходи голубей', en: 'Lead the loaf to crumbs, avoid pigeons' },
  ink: ['#f6f1e7', '#ee8a1d', '#5f8fb8', '#2b3040'], sky: ['a20', 'a16'], music: 'bright', goals: [18, 38, 60, 84, 108, 135, 162, 200],
  text: { ru: 'На площади рассыпаны крошки, веди к ним батон пальцем. Голуби тоже гуляют рядом и идут на запах хлеба, поэтому долго не стой. Бублик даёт три очка, но лежит недолго. Голубь клюнул три раза, и игра закончена.', en: 'There are crumbs all over the square, lead the loaf to them with your finger. Pigeons walk around too and follow the smell of bread, so do not stand still for long. A bagel gives three points but will not wait. Three pecks end the game.' },
  start(s) { s.x = 50.5; s.y = 70.5; s.n = 0; s.c = []; s.g = []; s.miss = 0; s.safe = 0; s.t = 0; s.still = 0; s.next = 170; s.ate = 0; for (const [x, y] of [[50, 96], [30, 116], [72, 84]]) s.c.push({ n: ++s.n, x, y, k: 0, t: 0 }); },
  drop(s) { let x = 0, y = 0, q = 0; do { x = rand(12, 88); y = rand(42, 140); } while (++q < 20 && (dist(x - s.x, y - s.y) < 24 || s.c.some((o) => dist(o.x - x, o.y - y) < 20))); const k = s.ate % 8 === 6 ? 1 : 0; s.c.push({ n: ++s.n, x, y, k, t: k ? 330 : 0 }); },
  step(s, hand) {
    s.t++; if (s.safe > 0) s.safe--; let go = 0; if (hand.down) { const x = clamp(hand.x, 7, 93) - s.x, y = clamp(hand.y + UP, 38, 146) - s.y, l = dist(x, y), v = Math.min(l * 0.2, 1.15); if (l > 0.5) { s.x += (x / l) * v; s.y += (y / l) * v; go = v; } } s.still = go > 0.25 ? 0 : s.still + 1;
    for (const q of s.c) { if (q.t > 0 && --q.t === 0) q.k = 0; if (dist(q.x - s.x, q.y - s.y) < 8.4) { const w = q.k ? 3 : 1; s.score += w; s.ate++; fx(w > 1 ? 'coin' : 'eat', q.x, q.y, w); q.got = 1; } }
    if (s.c.some((q) => q.got)) { s.c = s.c.filter((q) => !q.got); while (s.c.length < 3) this.drop(s); }
    if (--s.next <= 0) { s.next = mix(200, 90, hard(s)); if (s.g.filter((q) => !q.fly).length < 1 + Math.floor(mix(0, 5.2, hard(s)))) { const l = rand() < 0.5; s.g.push({ n: ++s.n, x: l ? -9.5 : 109.5, y: rand(46, 138), gx: l ? 20 : 80, gy: rand(50, 130), d: l ? 1 : -1, t: 90, fly: 0, s: rand(0.85, 1.15) }); } }
    const sp = mix(0.17, 0.4, hard(s)); for (const q of s.g) {
      if (q.fly) { q.x += q.d * 1.1; q.y += 1.9; continue; } if (--q.t <= 0) { q.t = Math.round(rand(70, 150)); const w = s.still > 50 ? 0 : mix(40, 22, hard(s)); q.gx = clamp(s.x + rand(-w, w), 8, 92); q.gy = clamp(s.y + rand(-w, w), 42, 142); }
      const x = q.gx - q.x, y = q.gy - q.y, l = dist(x, y); if (l > 1) { q.x += (x / l) * sp * q.s; q.y += (y / l) * sp * q.s; if (Math.abs(x) > 2) q.d = x > 0 ? 1 : -1; } for (const o of s.g) if (o !== q && !o.fly) { const a = q.x - o.x, b = q.y - o.y, r = dist(a, b); if (r < 17 && r > 0.1) { q.x += (a / r) * 0.16; q.y += (b / r) * 0.16; } }
      if (dist(q.x - s.x, q.y - s.y) < 8.6 && !s.safe) { s.miss++; s.safe = 80; q.fly = 1; fx('hit', s.x, s.y); if (s.miss > 2) s.dead = true; } }
    s.g = s.g.filter((q) => q.y < 210);
  },
  bot(s) {
    let c = null, b = 1e9; for (const q of s.c) { let l = dist(q.x - s.x, q.y - s.y) - q.k * 20; for (const g of s.g) if (!g.fly && dist(g.x - q.x, g.y - q.y) < 15) l += 60; if (l < b) { b = l; c = q; } } if (!c) return null;
    let bx = c.x, by = c.y; b = 1e9; for (let i = 0; i < 17; i++) { const r = i ? 9 : 0, x = clamp(s.x + cos(i * 0.3927) * r, 7, 93), y = clamp(s.y + sin(i * 0.3927) * r, 39, 145); let v = dist(c.x - x, c.y - y); for (const g of s.g) if (!g.fly) { const d = dist(g.x - x, g.y - y); if (d < 16) v += (16 - d) * 5; } if (v < b) { b = v; bx = x; by = y; } } return [bx, by - UP];
  },
  bird(p, q) {
    const d = q.d, x = q.x, y = q.y, w = sin(p.time * 9 + q.n); if (!q.fly) { p.box(x, y - 6.6, 11, 2.6, 'a20+dark18', 1.3); for (const e of [-1, 1]) p.line(x + e * 1.5, y - 3, x + e * 1.5 + w * e * 1.2, y - 6.4, 0.9, 'a'); }
    p.shape([x - d * 3, y + 1, x - d * 10, y + 1.6, x - d * 9.4, y - 1.6, x - d * 3, y - 3], 'dark60'); p.box(x, y, 12, 8, 'b', 4, d * 0.16); p.dot(x + d * 4.6, y + 4, 3.1, 'b'); p.box(x + d * 3.4, y + 1.6, 4.4, 2, 'b50+dark30', 1); p.shape([x + d * 7.2, y + 5, x + d * 10, y + 3.6, x + d * 7.2, y + 3], 'a'); p.dot(x + d * 5.4, y + 4.8, 0.8, 'paper');
    if (q.fly) { p.line(x, y + 1, x - d * 5, y + 6 + w * 4, 4, 'b60'); } else p.box(x - d * 1.2, y + 0.3, 7.4, 4.4, 'b60', 2.2, d * 0.16);
  },
  draw(s, p) {
    p.dot(50, 92, 74, 'a24+dark8'); p.dot(50, 92, 71, 'a14+b4'); p.dot(50, 92, 46, 'a24+dark6'); p.dot(50, 92, 44, 'a14+b4'); p.box(50, 2, 120, 44, 'b30'); p.box(50, 24.5, 120, 2, 'b50');
    for (const [x, y] of [[6, 162], [94, 20], [8, 16]]) { p.dot(x + 1, y - 2, 13.6, 'b60+dark20'); p.dot(x, y, 13, 'b60'); p.dot(x - 3, y + 3, 7, 'b40'); }
    p.box(91, 158, 26, 9, 'a20+dark18', 2); for (const e of [-2.6, 0.4, 3.4]) p.box(90, 159 + e, 26, 2.2, 'a60+dark20', 1); for (const q of s.c) {
      p.box(q.x + 0.5, q.y - 3.4, 8, 2, 'a20+dark18', 1); if (q.k) { p.ring(q.x, q.y, 9, 1, 'a', q.t / 330); p.ring(q.x, q.y, 5.4, 3.3, 'a'); for (const [u, v] of [[-2.6, 2.6], [1.2, 3.5], [3.6, 0.4]]) p.dot(q.x + u, q.y + v, 0.7, 'paper'); } else { p.box(q.x - 0.8, q.y, 7.4, 6, 'a', 2.2, 0.4); p.dot(q.x + 2.6, q.y - 0.8, 2.7, 'a'); p.box(q.x - 1.4, q.y + 1, 3.2, 1.7, 'paper', 0.8, 0.4); p.dot(q.x + 5.2, q.y + 3, 1.2, 'a'); } }
    const far = s.g.filter((q) => q.y >= s.y); for (const q of far) this.bird(p, q); const ow = s.safe > 50 ? sin(s.safe) * 1.2 : 0, h = s.still ? 0 : Math.abs(sin(p.time * 9)) * 1.4; p.box(s.x, s.y - 8.4, 11, 2.8, 'a20+dark18', 1.4); if (s.safe > 0) p.ring(s.x, s.y, 10, 1, 'a50'); p.baton(s.x + ow, s.y + h, 4.7, s.still ? 0 : sin(p.time * 9) * 0.14); for (const q of s.g) if (!far.includes(q)) this.bird(p, q);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 172, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
