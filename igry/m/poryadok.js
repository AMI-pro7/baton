// По порядку: числа разбросаны по полю, тапай от одного и дальше, пока хватает времени.
const X = (i) => 20 + (i % 3) * 30, Y = (i) => 128 - Math.floor(i / 3) * 30;
const deal = (s) => { const k = Math.min(9, 4 + Math.floor(s.round / 2)), a = [0, 1, 2, 3, 4, 5, 6, 7, 8]; for (let i = 8; i > 0; i--) { const j = Math.floor(rand(i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } s.at = a.slice(0, k); s.done = 0; s.round++; s.all = Math.max(250, 780 - s.round * 42); s.left = s.all; s.hit = -1; s.wob = 0; };
game({
  id: 'poryadok', lvl: 1, tag: 'think', touch: true, fam: 'number', rest: 22,
  name: { ru: 'По порядку', en: 'In Order' }, how: { ru: 'Тапай числа: один, два, три…', en: 'Tap the numbers: one, two, three…' },
  ink: ['#f6f2e6', '#ffb627', '#2f9e8f', '#22303a'], sky: ['b10', 'paper'], music: 'bright', goals: [9, 19, 30, 42, 56, 72, 90, 110],
  text: { ru: 'На поле несколько чисел вперемешку. Нажимай их по порядку, начиная с единицы. Следи за полоской сверху: когда она кончится, раунд закончится. Ошибка не страшна, но съедает немного времени.', en: 'A few numbers are scattered around. Tap them in order, starting with one. Watch the bar at the top: when it runs out, the round is over. A wrong tap is fine, it only costs you a bit of time.' },
  start(s) { s.round = 0; deal(s); },
  step(s, hand) {
    s.wob *= 0.86; if (--s.left <= 0) { s.dead = true; return; }
    if (!hand.tap) return; const i = s.at.findIndex((q) => Math.abs(hand.x - X(q)) < 14.5 && Math.abs(hand.y - Y(q)) < 14.5); if (i < 0) return;
    if (i === s.done) { s.done++; s.score++; fx('note', X(s.at[i]), Y(s.at[i]), s.done); if (s.done === s.at.length) { fx('coin', 50, 98, 1); deal(s); } } else if (i > s.done) { s.left -= 60; s.hit = i; s.wob = 1; fx('hit', X(s.at[i]), Y(s.at[i])); }
  },
  bot: (s) => [X(s.at[s.done]), Y(s.at[s.done])],
  draw(s, p) {
    p.box(50, 156, 84, 5, 'b20', 2.5); p.box(8 + 42 * (s.left / s.all), 156, 84 * (s.left / s.all), 5, s.left < 160 ? 'a' : 'b', 2.5);
    for (let i = 0; i < 9; i++) p.box(X(i), Y(i), 26, 26, 'b10', 6);
    s.at.forEach((q, i) => { const on = i < s.done, x = X(q) + (s.hit === i ? sin(p.time * 40) * 2 * s.wob : 0), y = Y(q); if (on) { p.box(x, y, 26, 26, 'b30', 6); p.num(x, y, 11, i + 1, 'paper'); return; } p.box(x, y - 1.6, 26, 26, 'dark20', 6); p.box(x, y, 26, 26, i % 2 ? 'a' : 'paper', 6); p.num(x, y, 13, i + 1, 'dark'); });
    p.baton(50, 33, 4.6, sin(p.time * 2) * 0.16);
  },
});
