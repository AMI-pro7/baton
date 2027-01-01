// Качай: тапай, чтобы надуть лодку, пока не пришёл прилив. Насос греется: у красной черты дай ему остыть.
const hard = (s) => Math.min(1, s.score / 22);
const next = (s) => { const h = hard(s); s.n++; s.air = 0; s.need = Math.round(mix(12, 25, h)); s.T = Math.round(mix(700, 256, h)); s.t = 0; s.cool = 1; s.out = 0; s.sad = 0; };
game({
  id: 'nasos', lvl: 1, tag: 'tap', fam: 'pump',
  name: { ru: 'Качай', en: 'Pump It' }, how: { ru: 'Тапай и качай, но не перегрей насос', en: 'Tap to pump, but keep it cool' },
  ink: ['#fff4dd', '#f4643f', '#3f9fb5', '#24343c'], sky: ['b10', 'b30'], music: 'run', goals: [6, 10, 15, 21, 28, 36, 45, 55],
  text: { ru: 'Каждый тап это качок насоса: лодка растёт. Насос греется, столбик рядом краснеет, поэтому иногда отпускай палец и дай ему остыть. Надул до прилива: лодка уплывает, и это очко. Ни разу не дошёл до черты: два.', en: 'Every tap is one stroke of the pump and the boat grows. The pump heats up and the bar next to it fills, so pause now and then to let it cool. Inflate the boat before the tide comes for one point, or two if you never cross the line.' },
  start(s) { s.n = 0; s.miss = 0; s.score = 0; s.heat = 0; s.push = 0; s.stuck = 0; s.sea = 0; next(s); },
  step(s, hand) {
    s.push *= 0.84; s.heat = Math.max(0, s.heat - (s.stuck ? 0.016 : 0.0095));
    if (s.out) { s.out += 0.017; s.sea += (0.35 - s.sea) * 0.03; if (s.out >= 1) next(s); return; } if (s.sad) { s.sad++; s.air *= 0.93; if (s.sad > 20) s.sea += (0 - s.sea) * 0.06; if (s.sad > 70) next(s); return; }
    s.t++; s.sea += (s.t / s.T - s.sea) * 0.06; const lose = () => { fx('hit', 44, 66); if (++s.miss > 2) s.dead = true; };
    if (s.stuck > 0) { s.stuck--; } else if (hand.tap) { s.push = 1; s.heat += 0.105; s.air = Math.min(1, s.air + 1 / s.need); fx('jump', 86, 66); if (s.heat > 0.72) s.cool = 0; if (s.heat >= 1) { s.heat = 1; s.stuck = 62; s.air = Math.max(0, s.air - 0.3); fx('hit', 86, 80); lose(); if (s.dead) return; } if (s.air > 0.999) { const k = s.cool ? 2 : 1; s.score += k; s.out = 0.01; fx(k > 1 ? 'coin' : 'land', 44, 86, k); return; } }
    if (s.t >= s.T) { s.sad = 1; lose(); }
  },
  bot: (s) => !s.out && !s.sad && !s.stuck && s.heat < 0.6,
  draw(s, p) {
    // море вдали, песок, зонтик
    p.dot(76, 142, 10, 'a30'); for (const [x, y, w] of [[18, 146, 26], [27, 150, 16]]) p.box(x, y, w, 6, 'paper', 3); p.box(50, 96, 130, 24, 'b60'); p.box(50, 107, 130, 1.4, 'b40'); for (const [x, y] of [[20, 101], [60, 99], [88, 102]]) p.box(x, y, 12, 1.2, 'b40', 0.6); p.box(50, 30, 130, 116, 'a10+b0'); p.box(50, 86, 130, 4, 'paper', 2); p.box(50, 30, 130, 106, 'a20'); p.line(10, 84, 15, 126, 1.6, 'dark60'); p.shape([-8, 118, 38, 126, 33, 133, 20, 138, 8, 137, -3, 129], 'a'); p.shape([8, 121, 21, 123, 20, 138, 13, 138], 'paper');
    const a = s.air, go = s.out * s.out, x = 42 + go * 90, lift = s.out ? 6 + sin(s.out * 9) * 1.5 : 0, base = 58 + lift, H = 4 + a * 11, W = 50 + a * 14, sea = 14 + s.sea * 50 + sin(p.time * 1.4) * 0.8;
    // шланг и насос
    if (!s.out) { p.line(86, 58, 76, 54, 2.2, 'dark80'); p.line(76, 54, x + W / 2 - 4, base + H * 0.3, 2.2, 'dark80'); } const down = s.push * 9, hot = s.heat; p.box(86, 54, 22, 4, 'dark', 2); p.box(86, 89 - down, 2.4, 22, 'dark60', 1); p.box(86, 68, 11, 26, s.stuck ? 'a+dark20' : 'b+dark20', 3); p.box(83.4, 68, 1.8, 20, 'b50', 0.9); p.box(86, 100 - down, 17, 4.4, 'a', 2.2);
    for (const i of [0, 1, 2]) if (s.stuck) { const q = (p.time * 0.6 + i * 0.33) % 1; p.dot(86 + sin(i * 2 + p.time) * 4, 84 + q * 22, 2 + q * 3.5, 'dark20'); }
    p.box(69, 92, 7, 32, 'paper', 3.5); p.box(69, 92, 4.4, 29, 'dark10', 2.2); const hh = 29 * clamp(hot, 0.06, 1); p.box(69, 77.5 + hh / 2, 4.4, hh, hot > 0.72 ? 'a' : 'a50', 2.2); p.box(69, 77.5 + 29 * 0.72, 9, 1.4, 'dark', 0.7);
    // лодка: два надувных борта, нос вздёрнут, на корме флажок
    p.box(x + 1, base - 1.6, W + 2, 3, 'dark20', 1.5); const h1 = H * 0.6, h2 = H * 0.5, y2 = base + h1 + h2 * 0.36, fx0 = x - W / 2 + 9; if (a > 0.3) { const m = (a - 0.3) * 30; p.line(fx0, y2, fx0, y2 + m, 1.3, 'dark60'); p.shape([fx0 + 0.6, y2 + m, fx0 + 0.6, y2 + m * 0.58, fx0 + m * 0.56, y2 + m * 0.79], 'b'); }
    if (a > 0.25) p.baton(x + 4, y2 + h2 * 0.5 + 4.6, 5.2, 1.57 + sin(p.time * 2) * 0.05); else p.baton(18, 74, 5.2, 1.57 + sin(p.time * 2) * 0.05);
    p.line(x + W / 2 - 12, y2, x + W / 2 + 1, y2 + H * 0.5 * a, h2, 'paper'); p.box(x - 1, y2, W - 6, h2, 'paper', h2 / 2); p.line(x + W / 2 - 12, base + h1 / 2, x + W / 2 + 1.6, base + h1 / 2 + H * 0.56 * a, h1, 'a'); p.box(x, base + h1 / 2, W, h1, 'a', h1 / 2); p.box(x - 6, base + h1 * 0.72, W * 0.6, Math.max(0.5, h1 * 0.14), 'a50', 0.5); for (const e of [-0.34, -0.12, 0.1, 0.32]) p.box(x + W * e, y2 - h2 * 0.1, 1.5, h2 * 0.7, 'b60', 0.7);
    // прилив
    for (let i = -1; i < 6; i++) p.dot(i * 22 + 4 + sin(p.time * 0.8) * 4, sea - 9, 13.5, 'paper'); p.box(50, sea - 24, 130, 42, 'b60'); for (let i = -1; i < 6; i++) p.dot(i * 22 + 4 + sin(p.time * 0.8) * 4, sea - 12, 13.5, 'b60'); p.box(50, sea - 80, 130, 120, 'b70', 6);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
