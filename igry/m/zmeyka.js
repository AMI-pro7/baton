// Змейка: тапни с той стороны от головы, куда ей повернуть. Яблоки растят хвост, забор и хвост отнимают жизнь.
const W = 8, H = 10, C = 11, X = (c) => 11.5 + (c % W) * C, Y = (c) => 44 + Math.floor(c / W) * C, DX = [1, -1, 0, 0], DY = [0, 0, 1, -1];
const hard = (s) => Math.min(1, s.score / 50);
const go = (c, d) => { const x = (c % W) + DX[d], y = Math.floor(c / W) + DY[d]; return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
const free = (s, c) => c >= 0 && s.b.indexOf(c) < 0;
const run = (s, c, d) => { let n = 0; while (free(s, (c = go(c, d)))) n++; return n; };
const head = (s) => { const f = s.p - s.m; return [mix(X(s.b[1]), X(s.b[0]), f), mix(Y(s.b[1]), Y(s.b[0]), f)]; };
game({
  id: 'zmeyka', lvl: 2, tag: 'tap', touch: true, fam: 'snake', rest: 9,
  name: { ru: 'Змейка', en: 'Snake' }, how: { ru: 'Тапни сбоку от головы, куда повернуть', en: 'Tap beside the head to turn that way' },
  ink: ['#f5f3e2', '#f2553d', '#4b9e5f', '#24352c'], sky: ['b30', 'b20'], music: 'walk', goals: [3, 8, 14, 20, 27, 35, 43, 52],
  text: { ru: 'Змейка ползёт сама и любит яблоки. Тапни выше, ниже, левее или правее её головы, и она повернёт туда. Каждое пятое яблоко золотое: успей за ним, пока не кончилось кольцо, и получишь три очка. Забор и собственный хвост отнимают жизнь, всего их три.', en: 'The snake crawls by itself and loves apples. Tap above, below, left or right of its head and it turns that way. Every fifth apple is golden: reach it before the ring runs out and you get three points. The fence and its own tail cost a life, and you have three.' },
  start(s) { s.b = [19, 11, 3, 3]; s.w = 2; s.d = 2; s.p = 0; s.m = 0; s.gr = 0; s.grow = 0; s.miss = 0; s.ate = 0; s.gold = 0; s.ap = 51; s.ow = 0; },
  put(s) { let c = 0, q = 0; do { c = Math.floor(rand(W * H)); q++; } while (q < 60 && (!free(s, c) || Math.abs((c % W) - (s.b[0] % W)) + Math.abs(Math.floor(c / W) - Math.floor(s.b[0] / W)) < 3)); s.ap = c; s.gold = s.ate % 5 === 4 ? 420 : 0; },
  step(s, hand) {
    if (s.gold > 0) s.gold--; if (s.ow > 0) s.ow--;
    if (hand.tap) { const [x, y] = head(s), d = s.w < 2 ? (hand.y > y ? 2 : 3) : hand.x > x ? 0 : 1; if (d !== s.d) fx('jump', x, y); s.d = d; }
    s.p += 1 / mix(21, 10.5, hard(s)); if (s.p < s.m + 1) return; s.m++;
    const c = s.b[0]; if (c === s.ap) { const g = s.gold > 0 ? 3 : 1; s.score += g; s.ate++; fx(g > 1 ? 'coin' : 'eat', X(c), Y(c), g); if (s.b.length < 24) s.grow++; this.put(s); }
    let to = go(c, s.d); s.b.pop(); // хвост уходит сам, в его клетку можно
    if (!free(s, to)) { s.miss++; s.ow = 40; fx('hit', X(c), Y(c)); let k = -1, l = 0; for (let d = 0; d < 4; d++) { const r = run(s, c, d); if (r > l) { l = r; k = d; } } if (s.miss > 2 || k < 0) { s.b.push(s.b[s.b.length - 1]); s.dead = true; return; } s.d = k; to = go(c, k); }
    const last = s.b[s.b.length - 1]; s.b.unshift(to); s.gr = 0; if (s.grow > 0) { s.grow--; s.b.push(last); s.gr = 1; } s.w = s.d;
  },
  bot(s, m) {
    if (m.k !== s.m || m.a !== s.ap) { m.k = s.m; m.a = s.ap; const c = s.b[0], from = new Array(W * H).fill(-1), q = [c]; from[c] = c; let hit = -1; for (let i = 0; i < q.length && hit < 0; i++) for (let d = 0; d < 4; d++) { const t = go(q[i], d); if (t < 0 || from[t] >= 0) continue; const k = s.b.indexOf(t), far = i ? 3 : 1; if (k >= 0 && k < s.b.length - far) continue; from[t] = q[i]; if (t === s.ap) { hit = t; break; } q.push(t); }
      let best = -1; if (hit >= 0) { while (from[hit] !== c) hit = from[hit]; for (let d = 0; d < 4; d++) if (go(c, d) === hit) best = d; } else { let l = 0; for (let d = 0; d < 4; d++) { const r = run(s, c, d); if (r > l) { l = r; best = d; } } } m.d = best; }
    if (m.d < 0 || m.d === s.d) return null; const [x, y] = head(s), d = m.d; if (d >> 1 === s.w >> 1) return null; return [x + DX[d] * 22, y + DY[d] * 22];
  },
  draw(s, p) {
    for (const [x, y, r] of [[8, 14, 14], [30, 6, 16], [60, 12, 15], [88, 8, 17], [4, 182, 17], [100, 190, 16]]) p.dot(x, y, r, 'b50');
    p.box(50, 92.5, 99, 121, 'a30+b50', 5); p.box(50, 92.5, 96.6, 118.6, 'a20+b20', 4); p.box(50, 93.5, 93, 115, 'b40', 3.4); p.box(50, 92.5, 93, 113, 'b15', 3);
    for (const [x, y] of [[20, 62], [76, 80], [34, 118], [82, 130], [58, 48]]) for (const k of [-1, 0, 1]) p.line(x + k * 1.6, y, x + k * 2.8, y + 3.6 - Math.abs(k), 0.8, 'b40');
    const ax = X(s.ap), ay = Y(s.ap), g = s.gold > 0; p.dot(ax, ay - 3.6, 4, 'b40'); if (g) p.ring(ax, ay, 8, 1.4, 'a', s.gold / 420); p.dot(ax - 1.5, ay, 3.7, g ? 'a50' : 'a'); p.dot(ax + 1.5, ay, 3.7, g ? 'a50' : 'a'); p.line(ax, ay + 2.6, ax + 1, ay + 5.6, 1, 'dark'); p.box(ax + 3, ay + 5, 3.8, 2, 'b', 1, 0.5); p.dot(ax - 2.2, ay + 1.3, 0.9, 'paper');
    const [hx, hy] = head(s), f = s.p - s.m, n = s.b.length, t = [hx, hy]; for (let i = 1; i < n - 1; i++) t.push(X(s.b[i]), Y(s.b[i])); const a = s.b[n - 1], b = s.b[n - 2]; if (!s.gr) t.push(mix(X(a), X(b), f), mix(Y(a), Y(b), f));
    for (const [w, c, o] of [[9, 'b40+dark20', -1.4], [9, 'dark', 0], [7.2, 'b', 0], [2.2, 'b50', 0]]) for (let i = t.length - 2; i >= 2; i -= 2) { const k = 1; p.line(t[i - 2], t[i - 1] + o, t[i], t[i + 1] + o, w * k, c); }
    const v = atan2(Y(s.b[0]) - Y(s.b[1]), X(s.b[0]) - X(s.b[1])), dx = DX[s.w], dy = DY[s.w], l = 1 + sin(p.time * 5) * 0.6; p.line(hx + dx * 6, hy + dy * 6, hx + dx * (8 + l), hy + dy * (8 + l), 1, 'a'); p.dot(hx, hy, 6.6, 'dark'); p.dot(hx, hy, 5.7, s.ow > 0 ? 'b60' : 'b');
    for (const e of [-1, 1]) { const x = hx + dx * 3.2 - dy * e * 3.6, y = hy + dy * 3.2 + dx * e * 3.6; p.dot(x, y, 2.1, 'paper'); p.dot(x + dx * 0.6, y + dy * 0.6, 1.1, 'dark'); } p.baton(hx - dx * 2, hy - dy * 2, 2, v - 1.57);
    if (s.d !== s.w) { const x = X(s.b[0]) + DX[s.d] * 9, y = Y(s.b[0]) + DY[s.d] * 9, q = DX[s.d] * 2.6, r = DY[s.d] * 2.6; p.shape([x + q, y + r, x - r - q * 0.3, y + q - r * 0.3, x + r - q * 0.3, y - q - r * 0.3], 'paper'); }
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 166, 2.6, i < 3 - s.miss ? 'a' : 'b50');
  },
});
