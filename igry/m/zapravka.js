// Заправка: держи — бензин течёт и бегут литры. Отпусти ровно на числе, которое просит машина.
const hard = (s) => Math.min(1, s.score / 48);
game({
  id: 'zapravka', lvl: 1, tag: 'hold', hold: true, fam: 'fuel',
  name: { ru: 'Заправка', en: 'Fill It Up' }, how: { ru: 'Держи и отпусти на нужном числе', en: 'Hold and let go at the right number' },
  ink: ['#fbf5ea', '#f0553f', '#63a3b8', '#2b3244'], sky: ['b30', 'a10'], music: 'bright', goals: [5, 10, 17, 26, 37, 50, 65, 82],
  text: { ru: 'Машина просит столько литров, сколько написано над ней. Держи палец, и числа на колонке побегут. Отпусти ровно на нужном, получишь три очка, на один литр мимо тоже хорошо. Недолил, подержи ещё, а если перелил, бензин льётся на землю и попытка пропадает. Чем дальше, тем быстрее насос и нетерпеливее очередь.', en: 'Each car wants as many litres as the sign above it says. Hold your finger and the pump counts up. Let go exactly on the number for three points, one litre off is fine too. Too little? Hold again. Too much spills on the ground and costs a try. The pump gets faster and the queue less patient.' },
  start(s) { s.n = 0; s.miss = 0; s.lazy = 0; s.age = 0; this.next(s); s.x = -6; },
  next(s) { const h = hard(s); s.n++; s.need = s.n === 1 ? 12 : Math.round(rand(mix(10, 14, h), mix(18, 36, h))); s.r = mix(0.105, 0.28, h) * (s.n < 4 ? 1 : rand(0.85, 1.25)); s.v = 0; s.st = 0; s.x = -46; s.t = 0; s.kind = s.n === 1 ? 0 : Math.floor(rand(3)); s.c = s.n % 3; s.cut = 0; s.wait = s.all = s.n === 1 ? 730 : Math.round([mix(560, 205, h), 240, 140][Math.min(2, s.lazy)]); s.say = 0; s.spill = 0; },
  // st: 0 подъезжает, 1 заправка, 2 готово, 3 перелив или не дождалась
  step(s, hand) {
    const h = hard(s); s.age++; if (s.st === 0) { s.x += Math.max(0.35, (40 - s.x) * 0.1); if (s.x > 39.6) { s.x = 40; s.st = 1; } return; }
    if (s.st > 1) { s.t++; if (s.t > (s.st === 3 ? 30 : 16)) s.x += Math.min(2.8, (s.t - 20) * 0.2); if (s.x > 132) this.next(s); return; }
    if (hand.down) { s.lazy = 0; s.v += s.r; s.on = 1; } else { if (s.on) { const d = Math.floor(s.v) - s.need; if (d >= -1) { const n = d === 0 && !s.cut ? 3 : d === 0 ? 2 : 1; s.score += n; s.say = n; s.st = 2; s.t = 0; fx(n > 2 ? 'coin' : 'note', 58, 88, n); } else if (d > -s.need + 1) { s.cut = 1; s.wait -= 40; fx('near', 74, 92); } } s.on = 0; s.wait--; }
    const over = Math.floor(s.v) - s.need > (h > 0.5 ? 1 : 2); if (s.st === 1 && (over || s.wait <= 0)) { if (!over) s.lazy++; s.spill = over ? 1 : 0; s.st = 3; s.t = 0; s.on = 0; if (s.age > 720) s.miss++; fx('hit', over ? 62 : s.x, 52); if (s.miss > 2) s.dead = true; }
  },
  bot(s) { return s.st === 1 && Math.floor(s.v) < s.need; },
  car(p, s, x) { const y = 52, c = ['b', 'paper', 'b+dark40'][s.c], k = s.kind; p.box(x, y - 5.4, 62, 3.4, 'dark60', 1.7); p.edge = c === 'paper' ? 0.7 : 0;
    if (k === 0) { p.box(x - 1, y + 17, 34, 17, c, 7); p.box(x, y + 6, 58, 17, c, 6); p.edge = 0; p.box(x - 9.6, y + 17, 13, 10, 'b20', 3); p.box(x + 6.4, y + 17, 14, 10, 'b20', 3); p.baton(x + 7, y + 15.4, 3, 0.05); }
    if (k === 1) { p.box(x - 5, y + 14, 46, 30, c, 5); p.box(x + 8, y + 7, 40, 17, c, 5); p.edge = 0; p.box(x + 11.6, y + 20, 14, 12, 'b20', 3); p.box(x - 13, y + 20, 26, 11, 'dark20', 2); p.baton(x + 12, y + 18, 3, 0.05); }
    if (k === 2) { p.box(x + 4, y + 17, 20, 16, c, 5); p.box(x, y + 6, 60, 15, c, 4); p.edge = 0; p.box(x + 5.6, y + 17.4, 13, 9, 'b20', 2.6); p.box(x - 17, y + 15, 23, 5, 'dark60+a40', 1); for (const e of [-23, -16, -10]) p.dot(x + e, y + 19, 4, 'b60+a20'); p.baton(x + 6, y + 15.4, 3, 0.05); }
    p.edge = 0; p.box(x, y + 1.4, 56, 2.4, c === 'paper' ? 'a60' : 'paper', 1.2); p.box(x + 28.6, y + 7, 2.6, 4.4, 'a30+paper40', 1.2); p.box(x - 28.6, y + 7, 2.2, 4.4, 'a', 1); p.box(x + 20, y + 9, 5, 5, 'dark50', 1.2); for (const e of [-17, 17]) { p.dot(x + e, y - 1, 7.4, 'dark'); p.dot(x + e, y - 1, 3.2, 'paper'); } },
  draw(s, p) {
    for (const [x, y, r] of [[14, 62, 18], [42, 58, 24], [84, 62, 22]]) p.dot(x, y, r, 'b40'); p.box(50, 20, 120, 80, 'dark30'); p.box(50, 59, 120, 2, 'dark10'); p.box(50, 32, 120, 3, 'dark20'); for (let i = 0; i < 5; i++) p.box(6 + i * 24, 18, 14, 2, 'paper60', 1); for (const x of [8, 92]) { p.box(x, 92, 4, 70, 'dark50'); p.box(x, 60, 8, 5, 'dark60', 1.4); } p.box(50, 130, 104, 11, 'a', 3); p.box(50, 125.4, 104, 2.6, 'paper'); p.box(50, 137, 96, 3, 'a+dark20', 1.5); for (const x of [26, 50, 74]) p.box(x, 123, 12, 2, 'paper', 1);
    const P = 78, big = Math.floor(s.v), good = s.st === 1 ? Math.abs(big - s.need) < 2 : s.st === 2; p.box(P, 51, 30, 5, 'dark50', 1.6); p.box(P, 85, 26, 66, 'paper', 4); p.box(P, 85, 26, 2, 'a'); p.box(P, 67, 20, 28, 'dark10', 2); p.shape([P - 3.6, 64, P + 3.6, 64, P, 73], 'b'); p.dot(P, 64, 3.8, 'b'); p.box(P, 103, 22, 21, 'dark', 2.4); p.num(P, 103, 13, String(big), s.st === 3 ? 'a' : good ? 'a50+paper30' : 'paper');
    this.car(p, s, s.x); const on = s.st === 1 && s.on, hx = s.st === 1 ? s.x + 20 : P - 13, hy = s.st === 1 ? 61 : 82; if (s.st === 1) { p.line(P - 13, 92, P - 17, 76, 2, 'dark'); p.line(P - 17, 76, hx + 5, hy + 2, 2, 'dark'); } p.box(hx + 2, hy, 9, 3.4, 'dark', 1.4); p.box(hx + 5, hy - 1.6, 3, 7, 'a', 1.2); if (on) for (let i = 0; i < 3; i++) { const k = (((p.time * 2.4 + i / 3) % 1) + 1) % 1; p.dot(mix(P - 15, hx + 5, k), mix(82, hy + 3, k), 1.5, 'b40+paper20'); }
    if (s.spill) { const k = Math.min(1, s.t / 14); p.box(62, 44, 32 * k, 6 * k, 'b60+a20', 3); p.box(66, 42, 18 * k, 4 * k, 'b30+a10', 2); }
    if (s.st < 2) { const x = s.x - 6, y = 100; p.shape([x - 1, y - 9, x + 7, y - 9, x + 6, y - 16], 'paper'); p.box(x, y, 28, 20, 'paper', 6); p.num(x, y + 0.4, 13, String(s.need), 'a'); if (s.st === 1) p.box(x, y - 7.6, 22 * (s.wait / s.all), 1.8, s.wait < 120 ? 'a' : 'b', 0.9); const k = Math.min(1, s.v / s.need); p.box(8, 92, 7, 46, 'paper', 3.5); p.box(8, 71 + 21 * k, 4.6, 42 * k + 0.1, good ? 'a' : 'b', 2.3); p.box(8, 113, 9, 1.8, 'a', 0.9); }
    if (s.st === 2) { const k = Math.min(1, s.t / 10), x = s.x - 6; for (let i = 0; i < s.say; i++) p.star(x + (i - (s.say - 1) / 2) * 12, 98 + sin(p.time * 4 + i) * 1, 5.4 * k, 5, 'a', 0.3); }
    p.box(86, 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
