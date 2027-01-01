// Десятка: в коробке конфеты с числами. Тапни две, которые вместе дают десять.
const at = (q) => [24 + (q % 3) * 26, 109 - Math.floor(q / 3) * 21], ORDER = [4, 7, 3, 5, 6, 8, 1, 10, 0, 2, 9, 11];
const deal = (s) => { const k = Math.min(12, 4 + Math.floor(s.round / 1.5) * 2), v = []; for (let i = 0; i < k; i += 2) { const a = s.round < 1 ? [5, 9][i >> 1] : Math.floor(rand(1, 10)); v.push(a, 10 - a); } for (let i = k - 1; i > 0; i--) { const j = Math.floor(rand(i + 1)); [v[i], v[j]] = [v[j], v[i]]; } s.c = v.map((a, i) => ({ n: ++s.n, v: a, q: ORDER[i], got: 0, z: 0.01, up: 0.01 })); s.round++; s.sel = -1; s.end = 0; };
// робот иногда надолго путается: тогда зрителю хочется вмешаться и показать, как надо
const lost = (s, m, r) => { if (m.r !== r) { m.r = r; m.k = (m.k ?? -1) + 1; } return s.id % 5 < 2 && m.k > 6 + (s.id % 11); };
game({
  id: 'desyatka', lvl: 2, tag: 'think', touch: true, fam: 'number', rest: 36,
  name: { ru: 'Десятка', en: 'Make Ten' }, how: { ru: 'Тапни две конфеты, чтобы вышло 10', en: 'Tap two sweets that add up to 10' },
  ink: ['#faf0df', '#eda62f', '#9a5340', '#37201c'], sky: ['a20', 'a10'], music: 'kitchen', goals: [7, 13, 20, 28, 37, 47, 58, 70],
  text: { ru: 'На каждой конфете число. Выбери одну, потом вторую, чтобы вместе получилось десять: шесть и четыре, семь и три. Собранные конфеты уходят из коробки и возвращают время. Опустела коробка: приносят новую, побольше.', en: 'Every sweet has a number on it. Pick one, then another, so that together they make ten: six and four, seven and three. Sweets you match leave the box and give time back. When the box is empty, a fuller one arrives.' },
  start(s) { s.id = Math.floor(rand(9999)); s.round = 0; s.n = 0; s.left = 1; s.eq = [0, 0]; s.show = 0; s.wob = 0.001; deal(s); },
  step(s, hand) {
    s.wob *= 0.9; if (s.show > 0) s.show--; s.c.forEach((q, i) => { q.z = clamp(q.z + (q.got ? -0.07 : 0.07), 0.01, 0.99); q.up = clamp(q.up + (i === s.sel || q.got ? 0.14 : -0.14), 0.01, 0.99); });
    if (s.end) { if (--s.end === 0) deal(s); return; } s.left -= (1 + s.score / 16) / 1500; if (s.left <= 0) { s.left = 0; s.dead = true; return; }
    if (!hand.tap) return; const i = s.c.findIndex((q) => { const [x, y] = at(q.q); return !q.got && Math.abs(hand.x - x) < 13 && Math.abs(hand.y - y) < 10.5; }); if (i < 0) return; const q = s.c[i], [x, y] = at(q.q);
    if (s.sel < 0) { s.sel = i; fx('land', x, y); return; } if (i === s.sel) { s.sel = -1; return; } const o = s.c[s.sel]; s.eq = [o.v, q.v]; s.show = 50;
    if (o.v + q.v === 10) { o.got = q.got = 1; s.sel = -1; s.score++; s.left = Math.min(1, s.left + 0.24); fx('coin', x, y, 1); const [X, Y] = at(o.q); fx('eat', X, Y); if (s.c.every((e) => e.got)) { s.end = 34; s.score++; fx('coin', 50, 76, 1); } } else { s.sel = -1; s.wob = 1; s.left = Math.max(0.02, s.left - 0.1); fx('hit', x, y); }
  },
  bot(s, m) { if (s.end) return null; const o = s.c[s.sel], oops = lost(s, m, s.score), ok = (e, i) => !e.got && i !== s.sel, q = (o && oops && s.c.find((e, i) => ok(e, i) && e.v + o.v !== 10)) || s.c.find((e, i) => ok(e, i) && (!o || e.v + o.v === 10)); return q && q.z > 0.7 ? at(q.q) : null; },
  draw(s, p) {
    p.dot(50, 78, 74, 'a10'); p.dot(50, 78, 66, 'paper'); p.box(50, 148, 80, 4.6, 'dark10', 2.3); p.box(10 + 40 * s.left, 148, 80 * s.left, 4.6, s.left < 0.25 ? 'a' : 'b', 2.3);
    const o = s.c[s.sel], show = !o && s.show > 0, t = o ? o.v + '+?=10' : show ? s.eq[0] + '+' + s.eq[1] + '=' + (s.eq[0] + s.eq[1]) : '?+?=10', good = show && s.eq[0] + s.eq[1] === 10; p.num(50 + sin(p.time * 34) * s.wob * 1.6, 133, 11, t, good ? 'b' : show ? 'dark40' : 'dark');
    p.box(51, 74.5, 86, 92, 'dark20', 7); p.box(50, 77.5, 86, 92, 'b', 7); p.box(50, 77.5, 80, 86, 'b30', 5); for (let i = 0; i < 12; i++) { const [x, y] = at(i); p.box(x, y, 24, 19, 'b50', 7); }
    for (const q of s.c) { const [x, y] = at(q.q), z = q.z * (1 + q.up * 0.12), u = q.up * 2.4, d = q.n % 2; if (q.z < 0.03) continue; p.box(x, y - 0.4, 22 * q.z, 17.4 * q.z, 'paper', 6); if (q.up > 0.2 && !q.got) p.box(x, y + u, 23.6 * z, 19 * z, 'paper', 7); p.box(x, y + u, 20 * z, 15.4 * z, d ? 'b+dark40' : 'a', d ? 7.6 : 4); p.box(x, y + u + 5.2 * z, 13 * z, 1.6 * z, d ? 'b70' : 'a40', 0.8); p.num(x, y + u - 0.8, 9.4 * z, q.v, d ? 'paper' : 'dark'); }
  },
});
