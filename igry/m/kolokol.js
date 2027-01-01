// Колокол: держи верёвку, пока она идёт вниз, и отпусти в самом низу. Передержишь — утянет вверх.
const PI = 3.14159, hard = (s) => Math.min(1, s.score / 46), sp = (s) => PI / mix(80, 45, hard(s)), tol = (s) => mix(19, 9, hard(s)) * sp(s), PX = 42, PY = 139, RX = 74, hy = (s) => 82 + cos(s.f) * (11 + s.A * 10);
game({
  id: 'kolokol', lvl: 2, tag: 'hold', hold: true, fam: 'pull',
  name: { ru: 'Колокол', en: 'Bell Ringer' }, how: { ru: 'Держи, пока вниз, отпусти в самом низу', en: 'Hold on the way down, let go at the end' },
  ink: ['#fff3e3', '#f2a226', '#5f8fd0', '#2f2b4d'], sky: ['a20', 'b20'], music: 'calm', goals: [6, 14, 24, 36, 50, 66, 84, 104],
  text: { ru: 'Верёвка колокола ходит вверх и вниз. Держи палец, пока она идёт вниз, и отпусти, когда ручка войдёт в светлую полосу в самом низу: колокол ударит. Точно в полосе два очка. Не отпустишь вовремя, и верёвка утянет наверх, не потянешь совсем, колокол замолчит.', en: 'The bell rope goes up and down. Hold while it travels down and let go when the handle enters the pale band at the very bottom: the bell rings. Right in the band gives two points. Hold on too long and the rope drags you up, do not pull at all and the bell falls silent.' },
  start(s) { s.miss = 0; s.f = 0.6; s.A = 0.55; s.ok = 0; s.held = 0; s.free = 1; s.rise = 0; s.k = 0; s.ring = 0; s.c = 0; s.was = 0; s.by = 37.5; },
  step(s, hand) {
    const T = tol(s); s.f += sp(s); if (s.ring > 0) s.ring--; if (s.rise > 0) s.rise--; s.c += (cos(s.f - 0.5) * s.A - s.c) * 0.4; const on = hand.down && !s.rise; if (on) s.held++; s.by += ((on || s.rise > 16 ? hy(s) - 17 : 37.5) - s.by) * 0.3;
    const pull = () => { const d = Math.abs(s.f - PI), clean = d < T * 0.42; s.ok = 1; s.score += clean ? 2 : 1; s.A = Math.min(1, s.A + 0.12); s.ring = 44; s.k++; fx('note', 50, 90, [4, 2, 0, 2, 4, 4, 4, 2][s.k % 8]); fx(clean ? 'coin' : 'eat', RX, hy(s), clean ? 2 : 1); };
    if (!on && s.was && !s.ok && s.held > 8 && Math.abs(s.f - PI) <= T) pull(); s.was = on ? 1 : 0; if (!on) s.held = 0;
    if (s.f > PI + T && !s.ok) { s.ok = 2; if (on) { s.rise = 46; s.held = 0; s.was = 0; } if (s.free) s.free--; else { s.miss++; s.A = Math.max(0.35, s.A - 0.25); s.free = 1; fx('hit', RX, hy(s)); if (s.miss > 2) s.dead = true; } }
    if (s.f > PI * 2) { s.f -= PI * 2; s.ok = 0; }
  },
  bot(s) { const v = sp(s); return s.f > 0.5 && !s.ok && s.f < PI - v * 2.5; },
  draw(s, p) {
    const th = cos(s.f) * (0.16 + s.A * 0.42), c = cos(th), q = sin(th), at = (x, y) => [PX + x * c - y * q, PY + x * q + y * c], po = (w, k) => { const o = []; for (let i = 0; i < w.length; i += 2) o.push(...at(w[i], w[i + 1])); p.shape(o, k); };
    p.dot(24, 74, 15, 'a30'); p.dot(6, 30, 40, 'b30'); p.dot(60, 18, 52, 'b30'); p.box(50, 10, 130, 62, 'b40'); for (const [x, h, w] of [[12, 15, 11], [26, 21, 10], [40, 14, 12], [60, 18, 11], [86, 15, 12]]) { p.box(x, 34 + h / 2, w, h, 'b60'); p.shape([x - w / 2 - 1.6, 34 + h, x + w / 2 + 1.6, 34 + h, x, 42 + h], 'a50+b30'); p.box(x, 38 + h / 2, 2.6, 4, 'a30', 0.8); }
    for (const e of [0, 1]) { const x = e ? 98 : 2; p.box(x, 80, 15, 240, 'a20+dark20'); p.box(x + (e ? -7 : 7), 80, 1.4, 240, 'a20+dark40'); for (let i = 0; i < 6; i++) p.box(x, 18 + i * 24, 15, 1.2, 'a20+dark30'); } p.box(50, 172, 130, 56, 'a20+dark20'); p.box(50, 145, 130, 2, 'a20+dark40'); p.box(50, 2, 130, 48, 'a20+dark30'); p.box(50, 27, 130, 6, 'a20+dark20', 1); p.box(50, 141, 86, 7, 'a50+dark50', 1.5);
    p.ring(PX, PY, 32, 2.6, 'a40+dark50', 0.5, -1.571); p.ring(PX, PY, 32, 2.6, 'a40+dark50', 0.5, 1.571); for (let i = 0; i < 6; i++) { const a = th + i * 1.0472; p.line(PX, PY, PX + cos(a) * 30, PY + sin(a) * 30, 1.5, 'a40+dark50'); }
    if (s.ring) for (const e of [-1, 1]) for (let i = 0; i < 2; i++) p.ring(PX, PY - 30, 25 + i * 6 + (44 - s.ring) * 0.16, 1.5, s.ring > 14 ? 'a70' : 'a40', 0.13, 0.41 - e * 1.9);
    { const k = s.c * 0.5 - th * 0.2, x = at(0, -24), a = [x[0] + sin(k) * 21, x[1] - cos(k) * 19]; p.line(x[0], x[1], a[0], a[1], 2.2, 'dark'); p.dot(a[0], a[1], 4.2, 'dark'); }
    po([-7, -7, 7, -7, 10.5, -11, 12.4, -24, -12.4, -24, -10.5, -11], 'a'); po([-12.4, -23.6, 12.4, -23.6, 15, -34, 20, -40, -20, -40, -15, -34], 'a'); po([-20.6, -39.4, 20.6, -39.4, 20.6, -42.6, -20.6, -42.6], 'a+dark20'); po([-12.8, -25, 12.8, -25, 13.1, -27.6, -13.1, -27.6], 'a+dark20'); po([-7.6, -12, -4.6, -12, -6.6, -35, -11, -35], 'a50'); po([-3, 2, 3, 2, 4, -7.4, -4, -7.4], 'dark80'); p.dot(PX, PY, 3.4, 'dark');
    const y = hy(s), lo = 82 - (11 + s.A * 10), b = Math.max(3, (1 - cos(tol(s))) * (11 + s.A * 10) + 2.4), held = s.held > 0 && !s.rise; p.box(RX, lo + 0.4, 21, b * 2, 'a50', 3); p.box(RX, lo + 0.4, 21, 1.4, 'paper', 0.7); p.line(RX, PY, RX, y - 2, 1.7, 'a30+dark60'); p.dot(RX, y - 11, 2.2, 'a30+dark60'); p.line(RX, y, RX, y - 10, 1.7, 'a30+dark60');
    p.box(RX, y, 7.4, 12.4, s.ok === 1 ? 'a' : s.ok === 2 ? 'dark60' : held ? 'a' : 'b+dark20', 3.4); p.box(RX, y + 2.6, 7.4, 1.6, 'paper'); p.box(RX, y - 2.6, 7.4, 1.6, 'paper');
    p.baton(RX, s.by, 5.2, 0);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark40');
  },
});
