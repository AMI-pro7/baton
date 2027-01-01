// Снежки: снеговики едут мимо на санках, тапни чуть раньше, чтобы снежок попал.
const hard = (s) => Math.min(1, s.score / 55), ROW = [104, 133], V = 2.7, Y0 = 50, half = (r) => (r ? 8 : 10);
game({
  id: 'snezhki', lvl: 1, tag: 'tap', fam: 'lead',
  name: { ru: 'Снежки', en: 'Snowballs' }, how: { ru: 'Тапни: снежок летит прямо вверх', en: 'Tap to throw a snowball straight up' },
  ink: ['#f5f9fd', '#ff6a45', '#5f93d2', '#243a63'], sky: ['b20', 'b50'], music: 'bright', goals: [5, 10, 16, 23, 32, 43, 56, 72],
  text: { ru: 'Снеговики катятся на санках, а снежок летит прямо вверх. Ему нужно время, поэтому бросай чуть раньше, чем снеговик окажется над тобой. Точно в середину: два очка. Потом появится второй ряд, подальше. Три снеговика уехали целыми, и игра окончена.', en: 'Snowmen ride past on sleds and your snowball flies straight up. It needs a moment, so throw a little before the snowman is above you. Dead centre gives two points. Later a second row appears further away. Let three snowmen get away and the game is over.' },
  start(s) { s.n = 0; s.miss = 0; s.t = 20; s.m = []; s.b = []; s.cd = 0; s.arm = 0.01; s.row = 0; },
  step(s, hand) {
    const h = hard(s); if (s.cd) s.cd--; s.arm *= 0.88;
    if (--s.t <= 0) { const r = s.score > 9 && rand() < 0.5 ? 1 : 0, d = r ? -1 : 1; s.t = Math.round(mix(150, 58, h) * rand(0.85, 1.15)); s.m.push({ n: ++s.n, x: d > 0 ? -14 : 114, r, v: d * mix(0.5, 1.15, h) * rand(0.9, 1.15), hit: 0, a: 0, u: 0 }); }
    if (hand.tap && !s.cd) { s.cd = 24; s.arm = 1; s.b.push({ n: ++s.n, y: Y0 }); fx('jump', 50, Y0); }
    for (const q of s.m) { if (q.hit) { q.hit++; q.u += 0.14; q.a += q.v > 0 ? -0.07 : 0.07; q.x += q.v * 0.6; continue; } q.x += q.v; if (q.v > 0 ? q.x > 112 : q.x < -12) { q.hit = 99; s.miss++; fx('boom', q.v > 0 ? 96 : 4, ROW[q.r] + 6); if (s.miss > 2) s.dead = true; } }
    for (const q of s.b) { const was = q.y; q.y += V; for (const r of [0, 1]) { const y = ROW[r] + 4; if (q.gone || was >= y || q.y < y) continue; for (const m of s.m) { const off = Math.abs(m.x - 50); if (m.r !== r || m.hit) continue; if (off < half(r) + 1.5) { m.hit = 1; m.u = -1.6; q.gone = 1; const c = off < 3.2; s.score += c ? 2 : 1; fx(c ? 'coin' : 'land', m.x, y + 4, c ? 2 : 1); break; } if (off < half(r) + 6) fx('near', 50, y); } } if (q.y > 156) q.gone = 1; }
    s.b = s.b.filter((q) => !q.gone); s.m = s.m.filter((q) => q.hit < 44);
  },
  bot(s) { if (s.cd) return false; for (const q of s.m) { if (q.hit) continue; const t = (ROW[q.r] + 4 - Y0) / V, x = q.x + q.v * (t + 1); if (Math.abs(x - 50) < Math.abs(q.v) * 0.8 && !s.b.some((b) => (ROW[q.r] + 4 - b.y) / V > 0 && Math.abs(q.x + q.v * ((ROW[q.r] + 4 - b.y) / V) - 50) < 7)) return true; } return false; },
  man(p, q) {
    const k = q.r ? 0.82 : 1, y = ROW[q.r], d = q.v > 0 ? 1 : -1, x = q.x, fly = q.hit ? q.hit : 0; p.box(x, y - 6 * k, 24 * k, 2, 'b40', 1); p.line(x - 9 * k, y - 4.6 * k, x + 10 * k, y - 4.6 * k, 1.5 * k, 'dark'); p.line(x + d * 10 * k, y - 4.6 * k, x + d * 12.4 * k, y - 1.6 * k, 1.5 * k, 'dark'); p.box(x, y - 2 * k, 20 * k, 2.2 * k, 'a50+dark30', 1);
    const Y = y - fly * q.u * 0.5, c = sin(q.a + 1.5708), z = sin(q.a), at = (v, u = 0) => [x - z * v * k + c * u * k, Y + c * v * k + z * u * k], dot = (v, r, i, u = 0) => { const w = at(v, u); p.dot(w[0], w[1], r * k, i); };
    dot(5.4, 7.8, 'b20'); dot(5.8, 7, 'paper'); dot(15.6, 6, 'b20'); dot(16, 5.2, 'paper'); const s0 = at(11, -4), s1 = at(11, 4), s2 = at(5, d * -5.6); p.line(s0[0], s0[1], s1[0], s1[1], 2.6 * k, 'a'); p.line(s0[0], s0[1], s2[0], s2[1], 2.2 * k, 'a'); dot(17, 0.8, 'dark', d * 0.2); dot(17, 0.8, 'dark', d * 3); const n0 = at(15.2, d * 2), n1 = at(14.8, d * 7); p.line(n0[0], n0[1], n1[0], n1[1], 1.5 * k, 'a');
    const H = at(22.4 + (fly ? fly * 0.35 : 0)); p.box(H[0], H[1], 7.6 * k, 6 * k, 'dark', 1, q.a); const B = at(20 + (fly ? fly * 0.35 : 0)); p.box(B[0], B[1], 11.4 * k, 1.8 * k, 'dark', 0.9, q.a);
  },
  tree(p, x, y, k) { p.box(x, y + 2 * k, 2.4 * k, 6 * k, 'dark70'); for (let i = 0; i < 3; i++) { const w = (9 - i * 2) * k, b = y + (4 + i * 5.4) * k; p.shape([x - w, b, x + w, b, x, b + 9 * k], 'b80+dark20'); p.shape([x - w * 0.5, b + 4.6 * k, x + w * 0.5, b + 4.6 * k, x, b + 9 * k], 'paper'); } },
  draw(s, p) {
    p.dot(20, 166, 8, 'paper'); p.dot(20, 138, 40, 'b30'); p.dot(84, 132, 44, 'b30'); for (const [x, k] of [[6, 1.1], [18, 0.9], [70, 0.8]]) this.tree(p, x, 146, k); p.box(50, 66, 130, 166, 'b20'); p.box(50, 127.6, 130, 3.6, 'b40', 1.8); for (const [x, k] of [[10, 1.1], [90, 1]]) this.tree(p, x, 110, k); p.box(50, 44, 130, 134, 'b10'); p.box(50, 98, 130, 3.8, 'b30', 1.9); for (const [x, k] of [[8, 1.5], [93, 1.3]]) this.tree(p, x, 62, k);
    for (let i = 0; i < 4; i++) p.dot(50, 66 + i * 7.4, 1.1, 'b40'); for (const r of [1, 0]) for (const q of s.m) if (q.r === r) this.man(p, q);
    for (const q of s.b) { const r = mix(4.4, 2.8, (q.y - Y0) / 90); p.dot(50, q.y, r + 1, 'b'); p.dot(50, q.y, r, 'paper'); }
    p.baton(50, 47 + s.arm * 3, 6.4, s.arm * 0.3); if (!s.cd) { p.dot(60, 53, 4.6, 'b'); p.dot(60, 53, 3.6, 'paper'); } for (const [x, y, r] of [[50, -8, 50], [20, -6, 40], [80, -6, 40]]) p.dot(x, y + 1, r, 'b30'); for (const [x, y, r] of [[50, -9.6, 50], [20, -7.6, 40], [80, -7.6, 40]]) p.dot(x, y, r, 'paper');
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
