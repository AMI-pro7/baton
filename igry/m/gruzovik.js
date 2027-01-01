// Не рассыпь: держи газ на подъёме, отпускай перед вершиной, иначе батоны выпрыгнут из кузова.
const hard = (s) => Math.min(1, s.score / 220), STEP = 170, ME = 34;
const G = (s, x) => { const A = mix(8, 20, clamp(x / 5600, 0, 1)) * clamp((x - 60) / 90, 0, 1); return 74 + A * sin(x * 0.036 + s.p) + A * 0.46 * sin(x * 0.081 + s.q); }, bend = (s, x) => (2 * G(s, x) - G(s, x + 6) - G(s, x - 6)) / 36;
game({
  id: 'gruzovik', lvl: 2, tag: 'hold', hold: true, fam: 'hills',
  name: { ru: 'Не рассыпь', en: 'Do Not Spill' }, how: { ru: 'Держи газ, но на вершинах отпускай', en: 'Hold the gas, ease off on hilltops' },
  ink: ['#fdf0d8', '#d4502e', '#e2ab4c', '#3b2a2a'], sky: ['a10', 'b10'], music: 'march', goals: [14, 35, 60, 90, 120, 155, 190, 225],
  text: { ru: 'Грузовик везёт пять батонов через холмы в булочную. Держи палец, чтобы ехать, и отпускай перед вершиной: если перелететь её на скорости, батоны подпрыгнут и выпадут. Каждая булочная даёт очки за всё, что доехало, докладывает два батона и добавляет время. Полный кузов приносит премию.', en: 'The truck carries five loaves over the hills to the bakery. Hold to drive and ease off before a hilltop: fly over it too fast and the loaves jump out. Every bakery pays for what arrived, loads two more loaves and adds time. A full load earns a bonus.' },
  start(s) { s.p = rand(6.28); s.q = rand(6.28); s.x = 0; s.v = 0; s.load = 5; s.h = 0; s.u = 0; s.shop = 1; s.left = 900; s.a = []; s.n = 0; s.cool = 0; },
  step(s, hand) {
    if (--s.left <= 0) { s.dead = true; return; } const slope = (G(s, s.x + 8) - G(s, s.x - 8)) / 16; s.v = clamp(s.v + (hand.down ? 0.02 : 0) - slope * 0.022 - s.v * 0.0125, 0, 2.2); if (!hand.down && s.v < 0.03) s.v = 0; s.x += s.v;
    s.u += s.v * s.v * bend(s, s.x) - 0.042; s.h += s.u; if (s.h <= 0) { if (s.u < -0.35) fx('land', ME - 6, G(s, s.x) + 14); s.h = 0; s.u = 0; } if (s.cool > 0) s.cool--;
    if (s.h > 6 && !s.cool) { s.load--; s.cool = 15; s.u = Math.min(s.u, 0); s.a.push({ n: ++s.n, x: s.x - 12, y: G(s, s.x) + 22, vx: s.v * 0.4, vy: 0.9, r: 0, t: 0 }); fx('hit', ME - 10, G(s, s.x) + 20); if (s.load < 1) s.dead = true; }
    for (const q of s.a) { q.t++; q.vy -= 0.05; q.x += q.vx; q.y += q.vy; q.r += 0.1; const g = G(s, q.x) + 2.4; if (q.y < g) { q.y = g; q.vy = Math.abs(q.vy) * 0.4; q.vx *= 0.6; } } s.a = s.a.filter((q) => q.t < 160);
    if (s.x >= s.shop * STEP) { s.shop++; const full = s.load === 5; s.score += s.load + (full ? 2 : 0); fx('coin', ME, G(s, s.x) + 26, s.load + (full ? 2 : 0)); s.load = Math.min(5, s.load + 2); s.left = Math.min(900, s.left + Math.round(mix(270, 92, hard(s)))); }
  },
  bot(s) { for (let d = 0; d <= 44; d += 4) { const b = bend(s, s.x + d); if (b > 0.004 && s.v * s.v - d * 0.016 * s.v > 0.056 / b) return false; } return true; },
  draw(s, p) {
    const X = (x) => x - s.x + ME, mod = (v, m) => ((v % m) + m) % m; p.dot(78, 138, 9, 'b30'); for (let i = -1; i < 4; i++) { const k = i + Math.floor((s.x * 0.12) / 46), x = i * 46 - mod(s.x * 0.12, 46) + 14; p.dot(x, 72 + mod(k * 13, 17), 32, 'a10+b20'); } for (let i = -1; i < 5; i++) { const k = i + Math.floor((s.x * 0.35) / 34), x = i * 34 - mod(s.x * 0.35, 34); p.dot(x, 52 + mod(k * 11, 13), 26, 'b40+a10'); }
    for (let k = s.shop - 1; k <= s.shop + 1; k++) { const x = X(k * STEP) + 16, y = G(s, k * STEP + 16); if (k < 1 || x > 130 || x < -30) continue; p.box(x, y + 11, 30, 32, 'paper', 2); p.box(x + 11, y + 11, 8, 32, 'dark10', 2); p.box(x, y + 29, 34, 5, 'dark70', 1.5); for (let i = 0; i < 6; i++) p.box(x - 13.75 + i * 5.5, y + 19, 5.5, 7, i % 2 ? 'paper' : 'a', 1.4); p.box(x - 6, y + 8, 12, 11, 'b60', 1.4); p.box(x + 7.5, y + 5, 8, 16, 'a60+dark20', 1.2); p.box(x, y + 37, 17, 9, 'a', 4.5); p.box(x, y + 37, 11, 4.4, 'paper', 2.2); }
    for (let i = -1; i < 4; i++) { const k = i + Math.floor(s.x / 44), x = k * 44 + 20; if (mod(x - 16, STEP) < 24 || mod(x - 16, STEP) > STEP - 24) continue; const X0 = X(x), y = G(s, x); p.box(X0, y + 6, 2, 14, 'dark60'); p.dot(X0, y + 17, 7.5, mod(k, 2) ? 'a60+b30' : 'b'); p.dot(X0 - 2, y + 19, 3.6, mod(k, 2) ? 'a40+b20' : 'b60'); }
    for (let x = -6; x < 106; x += 4) { const a = G(s, x + s.x - ME), b = G(s, x + 4 + s.x - ME); p.shape([x, a, x + 4.1, b, x + 4.1, -24, x, -24], 'dark60'); } for (let x = -6; x < 106; x += 4) { const a = G(s, x + s.x - ME) - 4, b = G(s, x + 4 + s.x - ME) - 4; p.shape([x, a, x + 4.1, b, x + 4.1, -24, x, -24], 'b70+a30'); } for (let x = -6; x < 106; x += 4) { const a = G(s, x + s.x - ME) - 15, b = G(s, x + 4 + s.x - ME) - 15; p.shape([x, a, x + 4.1, b, x + 4.1, -24, x, -24], 'b60+a10'); }
    const loaf = (x, y, r) => { p.box(x, y, 8.4, 5.2, 'dark', 2.6, r); p.box(x, y, 7, 3.8, 'b', 1.9, r); p.box(x, y + 0.5, 4, 1, 'paper', 0.5, r); }; for (const q of s.a) loaf(X(q.x), q.y, q.r);
    const ya = G(s, s.x - 9), yb = G(s, s.x + 9), r = atan2(yb - ya, 18), c = cos(r), n = sin(r), mx = ME, my = (ya + yb) / 2 + 4.4, at = (x, y) => [mx + x * c - y * n, my + x * n + y * c], box = (x, y, w, h, q, o = 0) => { const [u, v] = at(x, y); p.box(u, v, w, h, q, o, r); };
    for (let i = 0; i < s.load; i++) { const [u, v] = at(i < 3 ? -13.4 + i * 7.6 : -9.6 + (i - 3) * 7.6, (i < 3 ? 8.4 : 12.8) + s.h * (i < 3 ? 0.8 : 1.15)); loaf(u, v, r + s.h * 0.03 * (i % 2 ? 1 : -1)); }
    box(-5.5, 2.4, 25, 3, 'dark'); box(-5.5, 5.6, 25, 5.4, 'a', 1); box(-5.5, 5.4, 22, 1.2, 'a+dark30'); box(12, 7.4, 11.6, 13, 'a', 3.4); box(13.4, 9.6, 7, 6, 'paper', 1.6); box(18.2, 3.4, 2, 3, 'paper', 1); { const [u, v] = at(13, 9.4); p.baton(u, v, 2.3, r); } for (const e of [-10, 10.5]) { const [u, v] = at(e, 0); p.dot(u, v, 4.6, 'dark'); p.dot(u, v, 1.9, 'paper'); }
    p.box(50, 150, 84, 5, 'b30', 2.5); const L = 84 * (s.left / 900); p.box(8 + L / 2, 150, L, 5, s.left < 220 ? 'a' : 'dark70', 2.5);
  },
});
