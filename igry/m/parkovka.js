// Парковка: машина катится вдоль тротуара, тапни, чтобы она встала ровно между двумя другими.
const hard = (s) => Math.min(1, s.score / 40);
game({
  id: 'parkovka', lvl: 1, tag: 'tap', fam: 'stop',
  name: { ru: 'Парковка', en: 'Parking' }, how: { ru: 'Тапни, чтобы встать в пустое место', en: 'Tap to stop in the free spot' },
  ink: ['#f4efe4', '#ff7a2f', '#3f7fd1', '#23262e'], sky: ['b10', 'b10'], music: 'walk', goals: [3, 6, 9, 13, 18, 24, 31, 40],
  text: { ru: 'Машина едет сама, твоё дело вовремя нажать на тормоз. Тормозит она не сразу, поэтому тапай чуть раньше, чем поравняешься с пустым местом. Встал ровно по центру: получаешь два очка вместо одного. Три промаха, и игра закончена.', en: 'The car drives by itself, you only press the brake. It takes a moment to stop, so tap a little before the free spot. Stop right in the middle and you get two points instead of one. Three misses end the game.' },
  start(s) { s.n = 0; s.miss = 0; this.next(s); },
  next(s) { s.n++; s.y = -20; s.v = mix(0.55, 1.35, hard(s)); s.stop = 0; s.gap = mix(43, 26, hard(s)); s.spot = rand(74, 118); s.wait = 0; s.ok = 0; },
  step(s, hand) {
    if (s.wait) { if (--s.wait === 0) this.next(s); else if (s.ok) s.x = clamp((s.x ?? 36) + 1.2, 36, 60); return; }
    s.x = 36; if (hand.tap && !s.stop && s.y > 8) { s.stop = 1; fx('hit', s.x, s.y); }
    if (s.stop) s.v *= 0.9; s.y += s.v;
    if (s.stop && s.v < 0.05) { const off = Math.abs(s.y - s.spot), room = (s.gap - 21) / 2; if (off < room) { const clean = off < room * 0.34; s.score += clean ? 2 : 1; fx(clean ? 'coin' : 'land', 60, s.y, clean ? 2 : 1); s.ok = 1; s.wait = 46; } else { s.miss++; fx('boom', s.x, s.y); if (s.miss > 2) s.dead = true; else s.wait = 40; } }
    if (s.y > 172) { s.miss++; fx('hit', s.x, 150); if (s.miss > 2) s.dead = true; else s.wait = 20; }
  },
  // тормозной путь: v/(1-0.9) минус остаток
  bot(s) { return !s.wait && !s.stop && s.y > 8 && s.y + s.v * 9 >= s.spot; },
  car(p, x, y, c, lit) { p.box(x + 1.2, y - 1.4, 13, 21, 'dark20', 4); p.box(x, y, 13, 21, c, 4); p.box(x, y + 3.4, 10, 4.4, 'dark', 1.6); p.box(x, y - 5.6, 9.6, 3, 'dark', 1.4); p.box(x, y - 1.2, 9.4, 4.6, c === 'paper' ? 'dark10' : 'paper30', 1.4); for (const e of [-4, 4]) { p.box(x + e, y + 9.6, 2.6, 1.6, 'paper', 0.7); p.box(x + e, y - 9.7, 2.6, 1.6, lit ? 'a' : 'dark60', 0.7); } },
  draw(s, p) {
    p.box(36, 90, 36, 400, 'dark20'); for (let i = -2; i < 13; i++) p.box(20, i * 20, 1.4, 9, 'paper', 0.7); p.box(75, 90, 42, 400, 'paper'); p.box(54.6, 90, 1.6, 400, 'dark30'); p.box(88, 90, 30, 400, 'b20'); for (let i = -1; i < 7; i++) { p.dot(88, i * 34 + 8, 8, 'b50'); p.dot(86, i * 34 + 10, 4.6, 'b30'); }
    const g = s.gap / 2, y = s.spot; p.box(60, y, 15, s.gap - 1, 'a20', 3); p.box(60, y, 12, s.gap - 4, 'paper', 2);
    for (let i = 0; i < 7; i++) { this.car(p, 60, y + g + 11.5 + i * 24, i % 2 ? 'paper' : 'b'); this.car(p, 60, y - g - 11.5 - i * 24, i % 2 ? 'b60' : 'dark40'); }
    this.car(p, s.x ?? 36, s.y, 'a', s.stop); p.baton(s.x ?? 36, s.y - 1, 2.6, 0);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
