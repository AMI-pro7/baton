// Ровно 5: держи палец ровно столько секунд, сколько написано. Сначала секунды видно, потом считай про себя.
const hard = (s) => Math.min(1, s.score / 20), TAU = 6.2831853, X = 50, Y = 98;
const next = (s) => { s.round++; s.goal = s.round < 3 ? 3 : s.round === 3 ? 5 : Math.floor(rand(2, 6.99)); s.h = 0; s.on = 0; s.wait = 0; s.ok = 0; s.idle = 0; s.tol = mix(28, 7, hard(s)); s.see = s.round < 4 ? 99 : mix(2.2, 0.7, hard(s)); };
game({
  id: 'pyatsekund', lvl: 1, tag: 'hold', hold: true, fam: 'seconds',
  name: { ru: 'Ровно 5', en: 'Exactly 5' }, how: { ru: 'Держи ровно столько секунд', en: 'Hold for exactly that many seconds' },
  ink: ['#f3f4ee', '#f2663b', '#3c6fa8', '#1f2a37'], sky: ['b20', 'b10'], music: 'calm', goals: [4, 7, 11, 16, 22, 28, 36, 44],
  text: { ru: 'На секундомере написано число. Нажми и держи ровно столько секунд, потом отпусти. Первые разы время видно, а дальше табло прячется, и считать придётся про себя. Ошибся меньше чем на десятую секунды: два очка.', en: 'The stopwatch shows a number. Press and hold for exactly that many seconds, then let go. At first you can see the time, later the display hides and you count in your head. Less than a tenth of a second off gives two points.' },
  start(s) { s.round = 0; s.miss = 0; s.score = 0; s.res = ''; next(s); },
  step(s, hand) {
    if (s.wait) { if (--s.wait === 0) next(s); return; }
    const bad = () => { s.ok = 0; if (++s.miss > 2) s.dead = true; else s.wait = 80; };
    if (!s.on) { if (hand.tap) { s.on = 1; s.h = 0; fx('jump', X, 46); } else if (++s.idle > 400) { s.res = ''; fx('hit', X, 46); bad(); } return; }
    s.h++; const G = s.goal * 60, off = Math.abs(s.h - G); if (s.h % 60 === 0 && s.h / 60 < s.see && s.h < G) fx('note', X, 130, s.h / 60);
    if (hand.down && s.h < G + 90) return;
    s.on = 0; const v = Math.round(s.h / 0.6); s.res = Math.floor(v / 100) + '.' + String(v % 100).padStart(2, '0');
    if (off <= s.tol) { const k = off <= 6 ? 2 : 1; s.score += k; s.ok = k; fx(k > 1 ? 'coin' : 'land', X, Y, k); s.wait = 72; } else { fx(off < s.tol * 1.6 ? 'near' : 'hit', X, Y); bad(); }
  },
  bot: (s) => !s.wait && (!s.on || s.h + 1 < s.goal * 60),
  draw(s, p) {
    const G = s.goal * 60, k = s.h / G, done = s.wait > 0, t = s.h / 60, vis = done || !s.on ? 1 : clamp(1 - (t - s.see) * 2.5, 0, 1), c = done ? (s.ok ? 'b' : 'dark40') : 'a', press = s.on ? 1 : 0;
    p.dot(12, 158, 20, 'b10'); p.dot(92, 128, 15, 'b10'); p.box(50, -2, 130, 44, 'b30'); p.box(50, 20, 130, 2.4, 'b40');
    p.box(50, Y + 41 - press * 1.6, 11, 9, 'dark', 2.4); p.box(50, Y + 45.6 - press * 1.6, 16, 5, 'a', 2.2); p.box(76, Y + 31, 7, 9, 'dark', 2, -0.72); p.box(24, Y + 31, 7, 9, 'dark', 2, 0.72);
    p.dot(X + 1, Y - 3, 39.5, 'b40'); p.dot(X, Y, 39, 'b'); p.dot(X, Y, 35.6, 'paper'); p.ring(X, Y, 33.6, 6, 'b10');
    const w = s.tol / G; p.ring(X, Y, 33.6, 6, 'a30', w * 2, w * TAU);
    if (vis > 0.02) { p.ring(X, Y, 33.6, 6, c === 'a' ? 'a' + Math.round(vis * 100) : c, clamp(k, 0.001, 0.999)); }
    for (let i = 0; i < s.goal; i++) { const a = (i / s.goal) * TAU; p.box(X + sin(a) * 30.6, Y + sin(a + TAU / 4) * 30.6, 1.4, 4.4, 'dark', 0.7, -a); }
    p.num(X, Y + 6, 23, s.goal, 'dark'); const show = done ? s.res : vis > 0.5 ? t.toFixed(1) : '?'; p.box(X, Y - 19, 27, 11, done ? (s.ok ? 'b' : 'dark60') : 'dark', 4); p.num(X, Y - 19, 6.4, show, 'paper');
    const pu = s.on || done ? 0 : sin(p.time * 3) * 0.5 + 0.5; p.dot(X, 37, 14 + pu * 1.6, 'b20'); p.ring(X, 37, 14, 1.6, 'dark60', clamp(1 - s.idle / 400, 0, 1)); p.dot(X, 35.6, 11, 'a+dark40'); p.dot(X, 38 - press * 2, 11, s.on ? 'a80' : 'a'); p.baton(X, 38 - press * 2, 4.6, 0.5 + t * 0.9);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
