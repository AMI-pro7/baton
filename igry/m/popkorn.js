// Попкорн: зёрна на горячей сковороде по очереди вспухают. Коснись вспухшего, и оно раскроется облачком.
const hard = (s) => Math.min(1, s.score / 110), CX = 50, CY = 97, AT = []; for (const [c, y] of [[3, 24], [4, 8], [3, -8], [2, -24]]) for (let i = 0; i < c; i++) AT.push([CX + (i - (c - 1) / 2) * 20, CY + y]);
game({
  id: 'popkorn', lvl: 1, tag: 'think', touch: true, fam: 'pop', rest: 11,
  name: { ru: 'Попкорн', en: 'Popcorn' }, how: { ru: 'Касайся зёрен, когда они вспухли', en: 'Tap the kernels when they swell' },
  ink: ['#fff7e6', '#e6473c', '#f7b52d', '#3d2d3f'], sky: ['b20', 'a10'], music: 'bright', goals: [14, 34, 62, 98, 142, 196, 258, 330],
  text: { ru: 'На сковороде греются зёрна кукурузы. Коснись зерна, когда оно вспухло и покраснело, и оно раскроется белым облачком. Поймал сразу, два очка. Вся сковорода раскрылась, попкорн сыплется в ведро, и это ещё три очка. Забытое зерно сгорит и отнимет попытку.', en: 'Corn kernels are heating in the pan. Tap a kernel when it swells and turns red and it bursts into a white puff. Catch it early for two points. When the whole pan has popped, the popcorn pours into the bucket for three more. A forgotten kernel burns and costs a try.' },
  start(s) { s.miss = 0; s.n = 0; s.last = -1; this.pan(s); s.wait = 50; },
  pan(s) { s.q = AT.map((_, i) => ({ k: 0, t: 0, a: i * 2.4 + 0.01, w: 100 })); s.pour = 0; s.wait = 26; },
  step(s, hand) {
    const h = hard(s); if (s.pour) { s.pour++; if (s.pour > 56) this.pan(s); return; }
    if (--s.wait <= 0) { const free = s.q.map((q, i) => (q.k ? -1 : i)).filter((i) => i >= 0), hot = s.q.filter((q) => q.k === 1).length, cap = s.score < 8 ? 1 : s.score < 40 ? 2 : s.score < 100 ? 3 : 4; if (free.length && hot < cap) { const i = rand(free), q = s.q[i]; q.k = 1; q.t = 0; q.w = Math.round(mix(165, 74, h) * rand(0.9, 1.15)); s.wait = Math.round(mix(44, 15, h)); } }
    for (const [i, q] of s.q.entries()) { if (!q.k) continue; q.t++; if (q.k === 1 && q.t > q.w) { q.k = 3; q.t = 1; s.miss++; fx('hit', AT[i][0], AT[i][1]); if (s.miss > 2) { s.dead = true; return; } } if (q.k === 3 && q.t > 70) { q.k = 0; q.t = 0; } }
    if (hand.tap) { let b = -1, l = 12 * 12; for (const [i, q] of s.q.entries()) { const d = (hand.x - AT[i][0]) * (hand.x - AT[i][0]) + (hand.y - AT[i][1]) * (hand.y - AT[i][1]); if (d < l) { l = d; b = i; } } if (b >= 0) { const q = s.q[b]; if (q.k === 1 && q.t > 8) { const clean = q.t < 14 + q.w * 0.4; q.k = 2; q.t = 1; s.score += clean ? 2 : 1; fx(clean ? 'coin' : 'eat', AT[b][0], AT[b][1], clean ? 2 : 1); } else if (!q.k) fx('land', AT[b][0], AT[b][1]); } }
    if (s.q.every((q) => q.k === 2 && q.t > 12)) { s.pour = 1; s.score += 3; fx('coin', CX, CY + 10, 3); }
  },
  bot(s) { if (s.pour) return null; let b = -1, l = 1e9; for (const [i, q] of s.q.entries()) if (q.k === 1 && q.t > 14 && q.w - q.t < l) { l = q.w - q.t; b = i; } return b < 0 ? null : AT[b]; },
  puff(p, x, y, r, a) { for (let i = 0; i < 4; i++) p.dot(x + cos(a + i * 1.571) * r * 0.5, y + sin(a + i * 1.571) * r * 0.5 - 0.8, r * 0.62, 'b40+dark10'); for (let i = 0; i < 4; i++) p.dot(x + cos(a + i * 1.571) * r * 0.5, y + sin(a + i * 1.571) * r * 0.5, r * 0.6, 'paper'); p.dot(x, y, r * 0.5, 'paper'); p.dot(x + cos(a) * r * 0.2, y + sin(a) * r * 0.2, r * 0.2, 'b60'); },
  draw(s, p) {
    p.box(50, 90, 130, 230, 'b20'); p.box(50, 158, 130, 50, 'a10'); p.box(50, 146, 130, 1.8, 'b40'); p.dot(50, CY, 54, 'b30'); p.line(84, 130, 104, 150, 9, 'dark'); p.line(88, 134, 104, 150, 3.4, 'dark60'); p.dot(CX + 1.4, CY - 3, 46, 'dark30'); p.dot(CX, CY, 46, 'dark'); p.dot(CX, CY, 43, 'dark70'); p.dot(CX, CY - 1, 41, 'dark80');
    for (const [i, q] of s.q.entries()) { const [x, y] = AT[i]; if (s.pour || q.k === 2) continue; if (q.k === 3) { p.dot(x, y, 6, 'dark'); const t = q.t; for (let j = 0; j < 3; j++) p.dot(x + sin(j * 2.1 + t * 0.05) * 3 + (j - 1) * 3, y + 5 + t * 0.28 + j * 4, 3.6 - t * 0.03, 'dark40'); continue; }
      const k = q.k ? clamp(q.t / 14, 0.01, 1) : 0, f = q.k ? clamp(q.t / q.w, 0, 1) : 0, r = 4.4 + k * 2.6 + f * 1.6; if (k) { p.ring(x, y, 11.4, 1.8, 'b', Math.max(0.01, 1 - f), 0); p.dot(x, y, r + 1.2, 'b40'); } const c = k ? 'a' : 'b'; p.dot(x, y - r * 0.12, r, c); p.shape([x - r * 0.86, y + r * 0.34, x + r * 0.86, y + r * 0.34, x + r * 0.12, y + r * 1.32, x - r * 0.12, y + r * 1.32], c); p.box(x, y + r * 0.84, r * 0.5, r * 0.5, 'paper', r * 0.2); p.dot(x - r * 0.36, y - r * 0.06, r * 0.2, k ? 'a30' : 'b30'); }
    for (const [i, q] of s.q.entries()) { if (q.k !== 2 || s.pour) continue; const t = Math.min(1, q.t / 12), h = t * (1 - t) * 4; this.puff(p, AT[i][0], AT[i][1] + h * 6, 6 + t * 3.6 + h * 2, q.a + t); }
    p.shape([34, 46, 66, 46, 62, 14, 38, 14], 'paper'); for (const [a, b] of [[34, 38], [43.2, 44.9], [52.4, 51.8], [61.2, 58.4]]) p.shape([a, 46, a + 4.8, 46, b + 3.6, 14, b, 14], 'a'); const pile = (k) => { for (const [x, y] of [[40, 47], [50, 48], [60, 47], [45, 52], [55, 52]]) this.puff(p, x, y, 6.4 * k, x); };
    if (s.pour) { const t = s.pour; for (let i = 0; i < AT.length; i++) { const u = clamp((t - i * 1.2) / 26, 0, 1), e = u * u; if (u < 1) this.puff(p, mix(AT[i][0], 42 + (i % 5) * 4, u), mix(AT[i][1], 46, e), 9.6 - u * 3, i * 2.4 + u * 2); } if (t > 24) pile(clamp((t - 24) / 14, 0.01, 1)); } p.box(50, 45.4, 34, 2.4, 'paper', 1.2);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
