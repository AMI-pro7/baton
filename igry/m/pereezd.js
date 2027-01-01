// Переезд: тап открывает и закрывает шлагбаум. Пропусти машины, пока не идёт поезд.
const hard = (s) => Math.min(1, s.score / 50), R = 88, TX = 64, LINE = 45;
game({
  id: 'pereezd', lvl: 2, tag: 'tap', fam: 'gate',
  name: { ru: 'Переезд', en: 'Rail Crossing' }, how: { ru: 'Тапни: открой шлагбаум, закрой к поезду', en: 'Tap to open the gate, close for trains' },
  ink: ['#f8f0dd', '#dd4f3f', '#86a862', '#32302d'], sky: ['b50', 'b50'], music: 'march', goals: [7, 14, 24, 38, 58, 84, 115, 150],
  text: { ru: 'Машины ждут у переезда, а ты открываешь и закрываешь шлагбаум. Поезд видно издалека, позже он идёт и снизу, и заранее загорается красный сигнал. Закрой вовремя: кто уже въехал на рельсы, тот поедет до конца. Проскочила машина перед самым поездом, получи лишнее очко. Но и долго ждать водители не любят.', en: 'Cars wait at the crossing while you open and close the gate. You can see the train from far away, later also from below, and a red signal lights up early. Close in time: a car already on the rails keeps going. A car that slips through just before the train gives an extra point. Drivers do not like to wait too long either.' },
  start(s) { s.on = 0; s.arm = 0; s.a = []; s.n = 0; s.miss = 0; s.age = 0; s.wait = 0; s.tr = null; s.gap = 330; s.warn = 0; s.new = 30; s.calm = 560; s.lazy = 0; for (let i = 0; i < 2; i++) s.a.push({ n: ++s.n, x: 37 - i * 20, c: i, f: 0, w: 0 }); },
  step(s, hand) { s.age++; /* первые 11 секунд ошибки ничего не стоят */
    const h = hard(s), v = mix(0.85, 1.45, h); s.calm = Math.round(mix(560, 330, h) / (1 + s.lazy)); if (hand.tap) { s.lazy = 0; s.on = 1 - s.on; fx('land', 50, R + 14); } s.arm += (s.on - s.arm) * 0.16;
    if (s.tr) { s.tr.y -= s.tr.v; if (s.tr.y + s.tr.l < -20) { s.tr = null; s.gap = Math.round(mix(230, 45, h) * rand(0.8, 1.3)); } } else if (--s.gap <= 0) { const w = Math.floor(rand(1, mix(3, 5, h))); s.tr = { n: ++s.n, y: 205, l: 32 + w * 28, w, v: mix(0.72, 3, h) * rand(0.9, 1.1), up: s.score > 22 && rand() < 0.5 ? 1 : 0 }; }
    s.warn = s.tr && s.tr.y + s.tr.l > 74 || !s.tr && s.gap < 50 ? 1 : 0; const here = s.tr && s.tr.y < 99 && s.tr.y + s.tr.l > 77;
    if (--s.new <= 0) { const last = s.a.length ? Math.min(...s.a.map((q) => q.x)) : 99; if (last > 2) s.a.push({ n: ++s.n, x: -16, c: Math.floor(rand(3)), f: 0, w: 0 }); s.new = Math.round(mix(74, 21, h)); }
    let front = 999, idle = 1; for (const q of s.a) {
      if (q.f) { q.x += 3.2; q.w += 0.16; continue; } const lim = Math.min(front - 19.5, !s.on && q.x + 7.5 <= LINE + 0.01 ? LINE - 7.5 : 999), was = q.x; q.x = Math.min(q.x + v, Math.max(q.x, lim)); if (was + 7.5 <= LINE + 0.01 && q.x + 7.5 > LINE + 0.01) s.wait = 0; if (q.x === was && q.x + 7.5 > LINE - 1 && q.x + 7.5 <= LINE + 0.01) { s.wait++; idle = 0; } front = q.x;
      if (here && q.x > 50 && q.x < 78) { q.f = 1; s.miss += s.age > 660 ? 1 : 0; s.on = 0; fx('hit', TX, R); if (s.miss > 2) s.dead = true; continue; }
      if (was < 79 && q.x >= 79) { const close = s.tr && s.tr.y > 99 && s.tr.y - 99 < s.tr.v * 34; s.score += close ? 2 : 1; fx(close ? 'coin' : 'land', 82, R, close ? 2 : 1); }
    }
    if (idle) s.wait = 0; if (s.wait > s.calm) { s.wait = 0; s.lazy++; s.miss += s.age > 660 ? 1 : 0; fx('hit', 37, R); if (s.miss > 2) s.dead = true; } s.a = s.a.filter((q) => q.x < 125);
  },
  bot(s) { const v = mix(0.85, 1.45, hard(s)), q = s.a.find((z) => !z.f && z.x + 7.5 <= LINE + 0.01), need = (80 - (q ? q.x : 20)) / v + 2, eta = s.tr ? (s.tr.y + s.tr.l < 76 ? 999 : Math.max(0, (s.tr.y - 99) / s.tr.v)) : 999, open = eta > need ? 1 : 0; return open !== s.on; },
  car(p, x, y, c, a) { const u = ['paper', 'dark70', 'b+dark30'][c]; p.box(x + 1, y - 1.6, 16, 11, 'dark60', 3.4, a); p.box(x, y, 16, 11, u, 3.4, a); p.box(x + 2.6, y, 3.8, 8.4, 'dark', 1.4, a); p.box(x - 5, y, 2.6, 8, 'dark', 1.2, a); p.box(x - 1.4, y, 4, 8, c ? 'paper40' : 'dark10', 1.2, a); if (!a) for (const e of [-3.4, 3.4]) { p.box(x + 7.4, y + e, 1.4, 2.2, 'paper', 0.6); p.box(x - 7.6, y + e, 1.2, 2, 'a', 0.5); } },
  gate(p, x, y, k) { const L = mix(25, 5, k); p.box(x + 1.4, y - L / 2 - 1.4, 3, L, 'dark40', 1.4); p.box(x, y - L / 2, 3.2, L, 'paper', 1.4); for (let i = 0; i < 3; i++) p.box(x, y - L * (0.24 + i * 0.3), 3.2, L * 0.15, 'a', 0.3); p.box(x, y + 1, 7, 6, 'dark', 2); p.dot(x, y + 1, 1.6, 'paper'); },
  draw(s, p) {
    for (const [x, y, r] of [[14, 130, 11], [30, 142, 8], [8, 148, 9], [92, 126, 9], [20, 46, 10], [7, 34, 8], [93, 48, 11], [88, 30, 8], [34, 22, 9], [90, 150, 7]]) { p.dot(x + 1.4, y - 1.8, r, 'b70+dark20'); p.dot(x, y, r, 'b'); p.dot(x - r * 0.24, y + r * 0.26, r * 0.55, 'b70'); }
    p.box(TX, 90, 21, 400, 'paper+dark20'); for (let i = -3; i < 23; i++) p.box(TX, i * 9.4, 16, 3, 'dark40+a20', 0.6); p.box(50, R, 120, 22, 'dark40'); p.box(50, R + 11.4, 120, 1.2, 'paper'); p.box(50, R - 11.4, 120, 1.2, 'paper'); p.box(LINE + 0.8, R, 1.8, 20, 'paper'); for (const x of [8, 24, 88]) p.box(x, R, 7, 1.2, 'paper60', 0.6); for (const e of [-4.6, 4.6]) p.box(TX + e, 90, 1.5, 400, 'dark80');
    for (const q of s.a) this.car(p, q.x, R, q.c, q.w); const q = s.a.find((z) => !z.f); if (q) p.baton(q.x - 1.4, R, 2.5, 1.57);
    if (s.wait > 130 && q) { p.dot(q.x, R + 20, 6.4, 'paper'); p.ring(q.x, R + 20, 6.4, 2.2, 'a', s.wait / s.calm); p.box(q.x, R + 21, 1.5, 4.6, 'dark', 0.7); p.dot(q.x, R + 17, 0.9, 'dark'); }
    if (s.tr) { const t = s.tr, U = (y) => (t.up ? 2 * R - y : y), e1 = t.up ? -1 : 1; for (let i = t.w; i > 0; i--) { const y = U(t.y + 32 + (i - 1) * 28 + 13); p.box(TX + 1.6, y - 1.6, 14, 26, 'dark60', 2); p.box(TX, y - e1 * 14, 4, 4, 'dark'); p.box(TX, y, 14, 26, 'dark70', 2); p.box(TX, y, 10.6, 22.6, i % 2 ? 'a60+dark20' : 'paper+dark20', 1.4); p.box(TX, y, 1.6, 22, 'dark40'); } const y = U(t.y + 15); p.box(TX + 1.6, y - 1.6, 14.4, 30, 'dark60', 5); p.box(TX, y, 14.4, 30, 'a', 5); p.box(TX, y - 8 * e1, 10.6, 4.4, 'dark', 1.6); p.box(TX, y + 4 * e1, 9, 13, 'a+dark30', 2); p.box(TX, y + 4 * e1, 2.4, 13, 'paper'); for (const e of [-4.4, 4.4]) p.dot(TX + e, U(t.y + 1.6), 1.3, 'paper'); }
    this.gate(p, 51, R + 14, s.arm); this.gate(p, 77, R + 14, s.arm); p.box(40, R + 24, 8, 15, 'dark', 3); p.dot(40, R + 27.4, 2.9, s.warn ? 'a' : 'dark70'); p.dot(40, R + 20.6, 2.9, s.warn ? 'dark70' : 'b');
    p.box(86, 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
