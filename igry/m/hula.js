// Обруч: звёздочка бежит по обручу. Касайся, когда она проходит спереди, и обруч поднимется.
const TAU = 6.283185307179586, hard = (s) => Math.min(1, s.score / 90), FRONT = -TAU / 4, lap = (f) => Math.round((f - FRONT) / TAU);
game({
  id: 'hula', lvl: 1, tag: 'tap', fam: 'spin',
  name: { ru: 'Обруч', en: 'Hula Hoop' }, how: { ru: 'Коснись, когда звёздочка спереди', en: 'Tap when the star is in front' },
  ink: ['#fdf5fb', '#ff5f8c', '#55b6a4', '#3b2c50'], sky: ['a20', 'b20'], music: 'dance', goals: [8, 16, 26, 38, 52, 68, 87, 110],
  text: { ru: 'Батон крутит обруч, а по обручу бежит звёздочка. Касайся каждый раз, когда она проходит спереди, через светлое кольцо: обруч подпрыгнет к поясу. Точно в кольце два очка. Пропустил или ошибся, и обруч сползает ниже. Упал на пол, и танец окончен.', en: 'The loaf spins a hoop and a little star runs around it. Tap every time the star passes the front, through the pale ring, and the hoop jumps back to the waist. Right inside the ring gives two points. Miss a beat and the hoop slips lower. When it reaches the floor the dance is over.' },
  start(s) { s.f = 1.2; s.h = 1; s.y = 72; s.lap = -9; s.row = 0; s.sway = 0.01; s.ok = 0.01; s.bad = 0.01; s.t = 0; },
  step(s, hand) {
    const h = hard(s), P = mix(112, 48, h); s.t++; s.f += TAU / P; s.ok *= 0.92; s.bad *= 0.9; s.h -= mix(s.t < 600 ? 0.0019 : 0.0027, 0.0058, h); 
    if (hand.tap) { const k = lap(s.f), off = Math.abs(s.f - FRONT - k * TAU) / TAU; if (k !== s.lap) { if (off < mix(0.24, 0.19, h)) { const c = off < 0.085; s.lap = k; s.row = c ? s.row + 1 : 0; s.h = Math.min(1, s.h + (c ? 0.36 : 0.27)); s.score += c ? 2 : 1; s.ok = 1; fx(c ? 'coin' : 'note', 50, s.y - 10, c ? 2 : 1); if (s.row > 3) fx('land', 50, s.y + 30, s.row); } else { s.h -= s.t < 600 ? 0.02 : 0.07; s.bad = 1; s.row = 0; fx('jump', 50, s.y); } } }
    s.y += (48 + 25 * s.h - s.y) * 0.16; if (s.h <= 0) { s.h = 0; fx('hit', 50, 46); s.dead = true; }
  },
  bot(s) { const k = lap(s.f); return k !== s.lap && Math.abs(s.f - FRONT - k * TAU) < 0.09; },
  draw(s, p) {
    p.dot(50, 62, 66, 'paper'); for (const [x, r] of [[4, 16], [20, 12], [80, 12], [97, 16]]) p.dot(x, 58, r, 'b40'); p.box(50, 14, 130, 74, 'b50'); p.dot(50, 14, 62, 'b30'); p.box(50, 40, 74, 11, 'b20', 5.5); p.line(-4, 160, 24, 146, 0.8, 'dark60'); p.line(24, 146, 76, 146, 0.8, 'dark60'); p.line(76, 146, 104, 160, 0.8, 'dark60'); [[8, 154], [24, 146], [41, 146], [59, 146], [76, 146], [92, 154]].forEach(([x, y], i) => { p.box(x, y - 2, 2, 3, 'dark60', 0.6); p.dot(x, y - 6, 3.6, i % 2 ? 'a60' : 'b70'); });
    const sw = sin(s.f) * 3.2, x = 50 + cos(s.f) * 1.8, rx = 27, ry = 8.4, y = s.y, seg = (a, b, w) => { let u = a, X = 50 + cos(u) * rx, Y = y + sin(u) * ry; for (let i = 1; i <= 20; i++) { const v = a + ((b - a) * i) / 20, E = 50 + cos(v) * rx, F = y + sin(v) * ry; p.line(X, Y, E, F, w + 1.4, 'dark'); X = E; Y = F; } u = a; X = 50 + cos(u) * rx; Y = y + sin(u) * ry; for (let i = 1; i <= 20; i++) { const v = a + ((b - a) * i) / 20, E = 50 + cos(v) * rx, F = y + sin(v) * ry; p.line(X, Y, E, F, w, s.h < 0.3 ? 'a60' : 'a'); X = E; Y = F; } };
    const bx = 50 + cos(s.f) * rx, by = y + sin(s.f) * ry, back = sin(s.f) > 0, star = (k) => { p.dot(bx, by, 5.4 * k, 'dark'); p.dot(bx, by, 4.6 * k, 'paper'); p.star(bx, by, 4 * k, 5, 'a', s.f * -1 + 1.57); };
    p.box(50, 42.4, 30 - s.h * 2, 3, 'dark20', 1.5); seg(0, 3.1416, 2.2); if (back) star(0.8);
    if (!s.dead) for (const e of [-1, 1]) { p.line(x + e * 4, 58, 50 + e * 6.4, 46, 4, 'dark'); p.line(50 + e * 6, 45, 50 + e * 10.6, 45, 3.8, 'b'); p.line(x - sw * 0.1 + e * 8, 90, 50 + e * (17 + s.ok * 2), 104 + s.ok * 4, 2.8, 'dark'); p.dot(50 + e * (17 + s.ok * 2), 105 + s.ok * 4, 2.4, 'dark'); } p.baton(x, 76, 12, sw * 0.03 + s.bad * sin(s.t * 0.5) * 0.08);
    seg(3.1416, TAU, 3); p.ring(50, y - ry, 8.6 + s.ok * 2, 1.7, 'paper'); p.ring(50, y - ry, 9.8 + s.ok * 2, 1.1, 'dark60'); if (!back) star(1.1);
  },
});
