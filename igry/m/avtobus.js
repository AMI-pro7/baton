// Автобус: держи — едешь, отпусти — тормозишь. Встань дверью у остановки, и люди сядут сами.
const hard = (s) => Math.min(1, s.score / 64), DOOR = 42, FULL = 900, BR = 0.03;
game({
  id: 'avtobus', lvl: 1, tag: 'hold', hold: true, fam: 'busstop',
  name: { ru: 'Автобус', en: 'Bus Stop' }, how: { ru: 'Держи: едешь. Отпусти у людей', en: 'Hold to drive, let go by the people' },
  ink: ['#fdf6ec', '#e5484d', '#86b6dd', '#2c3350'], sky: ['b20', 'a10'], music: 'bright', goals: [7, 14, 24, 36, 52, 70, 90, 112],
  text: { ru: 'Держи палец, и автобус едет, отпусти, и он мягко тормозит. Встань так, чтобы дверь попала на цветную площадку остановки, и пассажиры сядут сами. Каждый человек приносит очко, а остановка точно посередине даёт ещё два. Пустые остановки проезжай не задерживаясь. Проехал мимо людей три раза, и рейс окончен.', en: 'Hold your finger to drive, let go to brake gently. Stop with the door on the coloured bay and the passengers get in by themselves. Every person brings a point, and a perfect stop in the middle gives two more. Drive past empty stops without waiting. Leave people behind three times and the route is over.' },
  start(s) { s.x = 0; s.v = 0; s.a = []; s.n = 0; s.miss = 0; s.left = FULL; s.last = 0; s.in = 0; s.open = 0; s.ph = 0; s.age = 0; for (let i = 0; i < 3; i++) this.add(s); },
  add(s) { const h = hard(s), i = s.n++; s.last += i ? rand(120, 165) : 92; const c = i < 4 ? 2 : rand() < mix(0.12, 0.3, h) ? 0 : 1 + Math.floor(rand(4)); s.a.push({ n: i, x: s.last, c, all: c, w: mix(16, 6.5, h), st: c ? 0 : 2, k: Math.floor(rand(4)) }); },
  step(s, hand) {
    const h = hard(s), top = mix(0.72, 1.3, h), free = ++s.age < 720; if (--s.left <= 0) { s.dead = true; fx('hit', DOOR, 70); return; }
    const q = s.a.find((z) => z.st < 2), busy = q && q.st === 1; s.open += ((busy ? 1 : 0) - s.open) * 0.2; s.ph += s.v;
    if (busy) { s.v = 0; if (--s.t <= 0) { s.t = 13; if (q.c > 0) { q.c--; s.in++; s.score++; fx('eat', DOOR, 66); } else { q.st = 2; s.left = Math.min(FULL, s.left + Math.round(mix(430, 250, h))); fx('jump', DOOR, 72); } } }
    else if (hand.down) s.v = Math.min(top, s.v + 0.022); else s.v = Math.max(0, s.v - BR);
    s.x += s.v; if (q && !busy) { const d = s.x - q.x; if (s.v === 0 && Math.abs(d) < q.w) { q.st = 1; s.t = 12; if (Math.abs(d) < q.w * 0.34) { s.score += 2; fx('coin', DOOR, 92, 2); } else fx('land', DOOR, 60); } else if (d > q.w) { q.st = 3; fx('hit', DOOR - 10, 70); if (!free) s.miss++; if (s.miss > 2) s.dead = true; } }
    if (s.a[0].x < s.x - 70) { s.a = s.a.slice(1); this.add(s); }
  },
  bot(s) { const q = s.a.find((z) => z.st < 2); if (!q) return true; if (q.st === 1) return false; return q.x - s.x - (s.v * s.v) / (2 * BR) - s.v > 0.5; },
  man(p, x, y, k, t) { const c = ['b+dark30', 'a50', 'dark70', 'b+a40'][k % 4], h = [14, 11, 15, 12][k % 4], o = sin(t) * 0.5; p.box(x, y + 0.6, 7, 1.6, 'dark30', 0.8); for (const e of [-1.3, 1.3]) p.box(x + e, y + 2.4, 1.9, 5, 'dark', 0.9); p.box(x, y + 3.6 + h * 0.3, 6.4, h * 0.56, c, 2.8); p.dot(x, y + h * 0.66 + 5.6 + o * 0.5, 2.9, 'a20+dark5'); p.box(x - 0.4, y + h * 0.66 + 7.6 + o * 0.5, 5.4, 2, k % 2 ? 'dark80' : 'dark60+a40', 1); if (k % 4 === 1) p.box(x + 4, y + 6, 3.6, 4, 'b+dark40', 1); },
  draw(s, p) {
    const w = s.x, mod = (v, m) => ((v % m) + m) % m;
    for (let i = -1; i < 5; i++) { const k = i + Math.floor((w * 0.2) / 34), x = i * 34 - mod(w * 0.2, 34), h = 34 + mod(k * 31, 32); p.box(x, 74 + h / 2, 30, h, 'b40', 2); for (let j = 0; j < 3; j++) for (const e of [-8, 0, 8]) p.box(x + e, 74 + h - 9 - j * 12, 4, 6, 'paper60', 0.8); }
    for (let i = -1; i < 4; i++) { const k = i + Math.floor((w * 0.5) / 46), x = i * 46 - mod(w * 0.5, 46) + 12, e = mod(k, 3); p.box(x, 82, 30, 28, ['paper', 'a20', 'b20+a10'][e], 2); p.shape([x - 17, 95, x + 17, 95, x + 11, 105, x - 11, 105], e === 1 ? 'b+dark20' : 'a60+dark20'); for (const q of [-8, 4]) { p.box(x + q, 84, 7, 9, 'b60', 1); p.box(x + q, 79, 8.4, 1.6, 'dark30', 0.6); } p.dot(x + 23, 82, 8, 'b60+a20'); p.dot(x + 26, 88, 6, 'b40+a20'); p.box(x + 24, 73, 2, 10, 'dark50'); }
    p.box(50, 66, 120, 9, 'dark10'); p.box(50, 61, 120, 2, 'dark30'); p.box(50, 46, 120, 28, 'dark50'); p.box(50, 31, 120, 2, 'dark30'); p.box(50, 5, 120, 50, 'dark10'); for (let i = -1; i < 5; i++) { const x = i * 32 - mod(w, 32); p.box(x, 38, 13, 1.5, 'paper', 0.7); p.box(x + 8, 14, 1.2, 32, 'dark20'); }
    for (const q of s.a) { const x = q.x - w + DOOR; if (x > 150 || x < -50) continue; const on = q.st < 2; if (on) { p.box(x, 48, q.w * 2, 24, 'a30+dark10', 2); p.box(x, 48, q.w * 0.68, 24, 'a', 1.6); }
      p.box(x + 9, 82, 2, 30, 'dark70'); p.box(x + 31, 82, 2, 30, 'dark70'); p.box(x + 20, 82, 22, 17, 'b30'); p.box(x + 20, 98, 29, 4, on ? 'a' : 'dark60', 2); p.box(x + 20, 72, 16, 2.4, 'dark60+a40', 1); p.box(x + 38, 84, 1.8, 38, 'dark'); p.dot(x + 38, 105, 6, 'paper'); p.ring(x + 38, 105, 6, 1.6, on ? 'a' : 'dark60'); p.box(x + 38, 105, 5.4, 4, on ? 'a' : 'dark60', 1); p.box(x + 38, 105.8, 3.6, 1.2, 'paper');
      for (let i = 0; i < q.c; i++) this.man(p, x + (q.st === 1 ? 2 : 6) + i * 8, 63, q.k + i, q.st === 3 ? 0 : p.time * 3 + i * 2); }
    this.bus(p, DOOR, 46, s);
    p.box(50, 150, 84, 5, 'b40', 2.5); const L = 84 * (s.left / FULL); p.box(8 + L / 2, 150, L, 5, s.left < 220 ? 'a' : 'b+dark40', 2.5); p.box(86, 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
  bus(p, d, y, s) { const x = d - 15, j = sin(s.ph * 0.5) * 0.25; p.box(x, y - 2.6, 54, 3.4, 'dark70', 1.7); p.box(x, y + 14 + j, 53, 29, 'a', 5.5); p.box(x, y + 27.4 + j, 46, 3, 'paper', 1.5); p.box(x, y + 6 + j, 53, 3, 'a+dark20'); for (let i = 0; i < 3; i++) { const X = x - 20 + i * 12.4; p.box(X, y + 18 + j, 10.6, 11, 'b30', 2); if (i < s.in && s.in) { p.dot(X - 1, y + 17 + j, 2.8, 'a20+dark5'); p.box(X - 1, y + 13.6 + j, 6, 3, ['b+dark30', 'dark70', 'b+a40'][i], 1.4); } }
    p.box(d, y + 13.4 + j, 10.4, 23, 'dark60', 1.6); for (const e of [-1, 1]) p.box(d + e * (2.5 + s.open * 3.6), y + 13.4 + j, 4.6 - s.open * 2.6, 21.6, 'b30', 1); p.box(x + 23, y + 18 + j, 6.4, 12, 'b20', 2); p.baton(x + 23, y + 16 + j, 2.6, 0); p.box(x + 26, y + 4 + j, 2.4, 4, 'paper', 1); p.box(x - 26, y + 4 + j, 1.8, 4.4, s.v < 0.05 ? 'a40+paper40' : 'a+dark40', 0.8); for (const e of [-15, 24]) { const X = x + e - 2; p.dot(X, y, 5.6, 'dark'); if (e > 0) p.shape([d - 3.4, y - 7.6, d + 3.4, y - 7.6, d, y - 2.6], 'paper'); p.dot(X, y, 2.6, 'paper'); p.box(X, y, 1, 4.4, 'dark50', 0.4, -s.ph * 0.2); } },
});
