// Ракета: держи — горит двигатель, отпусти — ракета падает. Сядь на площадку мягко.
const hard = (s) => Math.min(1, s.score / 32), DECK = 56, FULL = 420;
game({
  id: 'raketa', lvl: 3, tag: 'hold', hold: true, fam: 'land',
  name: { ru: 'Ракета', en: 'Rocket' }, how: { ru: 'Держи двигатель, сядь мягко', en: 'Hold the engine, land softly' },
  ink: ['#f6eeff', '#ff8a5e', '#6a5cc0', '#15112c'], sky: ['dark50+b60', 'dark80+b60'], music: 'space', goals: [5, 9, 14, 20, 27, 35, 44, 54],
  text: { ru: 'Ракета падает на площадку, а двигатель работает, пока держишь палец. Притормози перед самой землёй: лампы на площадке гаснут, когда скорость безопасна. Мягкая посадка даёт два очка, самая нежная три. Потом площадка начинает ездить, и надо зависнуть и дождаться её, но топлива немного. Три аварии, и полёт окончен.', en: 'The rocket falls towards the pad and the engine burns while you hold. Slow down just before touching: the pad lamps turn pale when your speed is safe. A soft landing pays two points, the gentlest three. Later the pad starts to slide, so hover and wait for it, but fuel is short. Three crashes end the flight.' },
  start(s) { s.miss = 0; s.n = 0; s.ph = 0; s.amp = 0; s.w = 0; s.look = 0; s.free = 2; this.next(s); },
  next(s) { const h = hard(s); s.n++; s.y = s.n === 1 ? 168 : 180; s.u = s.n === 1 ? 0 : s.n === 2 ? -0.5 : -0.8; s.st = 0; s.t = 0; s.fuel = FULL; s.th = 0; s.goal = s.score > 5 ? mix(10, 23, h) * rand(0.8, 1) : 0; s.w = mix(0.015, 0.027, h); s.pw = mix(s.n < 3 ? 40 : 34, 23, h); s.g = mix(0.0095, 0.017, h) * (s.n === 1 ? 0.42 : s.n === 2 ? 0.7 : 1); s.tilt = 0.01; s.dx = 0; },
  pad: (s, k = 0) => 50 + s.amp * sin(s.ph + s.w * k),
  // st: 0 летит, 1 стоит и взлетает, 2 авария
  step(s, hand) {
    s.ph += s.w; s.amp += (s.goal - s.amp) * 0.02; s.t++; if (s.st === 1) { s.dx += (0 - s.dx) * 0.05; if (s.t < 28) { s.y = DECK; s.th = 0; s.dx = this.pad(s) - 50; } else { s.th = 1; s.u += 0.1; s.y += s.u; if (s.y > 215) { s.look++; this.next(s); } } return; }
    if (s.st === 2) { s.tilt += (1.35 - s.tilt) * 0.1; s.th = 0; if (s.t > 50) this.next(s); return; }
    s.th = hand.down && s.fuel > 0 ? 1 : 0; if (s.th) s.fuel--; s.u = clamp(s.u - s.g + (s.th ? s.g * 2.3 + 0.006 : 0), -1.5, 1.1); s.y += s.u; if (s.y > 176 && s.u > 0) { s.y = 176; s.u = 0; }
    const off = Math.abs(this.pad(s) - 50), on = off < s.pw / 2, safe = mix(0.68, 0.5, hard(s)); if (s.y <= DECK && (on || s.y <= 46)) { const v = -s.u; s.u = 0; s.t = 0; if (on && v < safe) { const n = v < 0.27 ? 3 : 2; s.score += n; s.st = 1; s.y = DECK; fx('coin', 50, DECK + 16, n); } else if (s.n === 1 && s.free) { s.free--; s.y = DECK; s.u = 0.76; fx('land', 50, DECK); /* первые жёсткие касания бесплатны: ракета подпрыгивает */ } else { s.st = 2; s.y = on ? DECK : 46; s.miss++; fx('hit', 50, s.y + 6); if (s.miss > 2) s.dead = true; } }
  },
  bot(s) { if (s.st) return false; const fall = (a) => -clamp(0.18 + a * 0.015, 0.22, 1), alt = s.y - DECK; let t = 0, y = alt, u = s.u; while (y > 0 && t < 240) { u += u < fall(y) ? s.g * 1.3 + 0.006 : -s.g; y += u; t++; } const good = Math.abs(this.pad(s, t) - 50) < s.pw / 2 - 2.5, want = good || s.fuel < 60 ? fall(alt) : clamp((24 - alt) * 0.03, -0.8, 0.4); return s.u < want; },
  draw(s, p) {
    for (let i = 0; i < 22; i++) { const x = (i * 37 + s.look * 23) % 100, y = 66 + ((i * 53) % 134); p.dot(x, y, 0.45 + (i % 3) * 0.3, i % 4 ? 'dark20+b30' : 'paper'); }
    const c = ['b50+a30', 'a40+b30', 'b40+dark10', 'a50+b50'][s.look % 4]; p.box(80, 130, 42, 2.6, 'b30+dark20', 1.3, 0.35); p.dot(80, 130, 12, c); p.dot(76.6, 133.4, 6.4, s.look % 2 ? 'a30+b20' : 'b30+a20'); p.dot(16, 104, 5, 'b40+dark30'); p.dot(14.8, 105, 3, 'b30+dark20');
    p.dot(50, -161, 207, 'b60+dark30'); p.dot(50, -166, 207, 'b60+dark50'); for (const [x, y, r] of [[14, 30, 7], [82, 27, 9], [34, 14, 6], [62, 8, 10], [90, 2, 6], [18, -4, 9]]) { p.dot(x, y, r, 'b60+dark62'); p.dot(x + 0.8, y - 1, r * 0.8, 'b60+dark40'); }
    const x = this.pad(s), w = s.pw, fast = s.st === 0 && -s.u > mix(0.68, 0.5, hard(s)); if (s.amp > 1) p.box(50, 45.4, s.amp * 2 + w, 1.6, 'dark70+b30', 0.8); for (const e of [-1, 1]) p.line(x + e * w * 0.3, 54, x + e * w * 0.42, 46, 1.8, 'dark60+b20'); p.box(x, 54, w + 4, 3.4, 'paper', 1.7); p.box(x, 54.4, w * 0.4, 1.4, 'a', 0.7); for (const e of [-1, 1]) { p.dot(x + e * (w / 2 + 0.6), 57.4, 2, fast ? 'a' : 'b20'); }
    const X = 50 + s.dx, y = s.y + 11, r = s.st === 2 ? s.tilt : 0, k = sin(r), q = sin(r + 1.5708), B = (a, b, w, h, c, o = 0, t = 0) => p.box(X + a * q - b * k, y + a * k + b * q, w, h, c, o, r + t), D = (a, b, w, c) => p.dot(X + a * q - b * k, y + a * k + b * q, w, c);
    if (s.th) { const f = 1 + sin(p.time * 24) * 0.12; p.shape([X - 4, y - 9, X + 4, y - 9, X + 1.4, y - 12 - 11 * f, X - 1.4, y - 12 - 11 * f], 'a'); p.shape([X - 2.2, y - 9, X + 2.2, y - 9, X, y - 11 - 6 * f], 'paper'); }
    for (const e of [-1, 1]) { B(e * 6.6, -5.4, 4.6, 9, 'a', 1.6, e * 0.35); B(e * 8, -9.6, 4, 1.8, 'dark20+b20', 0.9); } B(0, -8.4, 8, 3, 'dark40+b20', 1); B(0, 0.4, 13, 18, 'paper', 6); B(0, 9, 8.6, 8, 'a', 4); B(0, 6.4, 11.6, 3, 'paper'); B(3.6, -0.6, 3, 12, 'dark10', 1.5); D(0, 1.4, 4.4, 'dark30+b40'); D(0, 1.4, 3.5, 'b20'); p.baton(X + -1.4 * k, y + 1.4 * q, 2, r); if (s.st === 1 && s.t < 28) { const z = Math.min(1, s.t / 14); p.box(x + w * 0.36, 56 + 5 * z, 0.9, 10 * z, 'paper'); p.box(x + w * 0.36 - 3, 56 + 8 * z, 6 * z, 4 * z, 'a', 0.6); }
    p.box(7, 100, 5, 60, 'dark30+b40', 2.5); const L = 60 * (s.fuel / FULL); p.box(7, 70 + L / 2, 5, L, s.fuel < 110 ? 'a' : 'paper', 2.5); p.shape([4.6, 63, 9.4, 63, 7, 67.4], 'a'); p.dot(7, 62.6, 2.4, 'a');
    p.box(86, 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
