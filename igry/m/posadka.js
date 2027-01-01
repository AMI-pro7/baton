// Посадка: держи — нос вверх, отпусти — самолёт снижается. Садись на полосу островов мягко.
const hard = (s) => Math.min(1, s.score / 90), ME = 30, LAND = 56, SEA = 50;
game({
  id: 'posadka', lvl: 2, tag: 'hold', hold: true, fam: 'fly',
  name: { ru: 'Посадка', en: 'Soft Landing' }, how: { ru: 'Держи: нос вверх. Сядь мягко на полосу', en: 'Hold to lift the nose, land softly' },
  ink: ['#fff5e6', '#f0694a', '#6fa8cb', '#2b3a50'], sky: ['a20', 'b40'], music: 'calm', goals: [7, 15, 25, 37, 52, 70, 88, 105],
  text: { ru: 'Самолёт летает между островами. Держи палец, и нос поднимается, отпусти, и машина снижается. Батоны в небе подсказывают путь к полосе. Касайся земли плавно: мягкая посадка даёт три очка, обычная одно, а жёсткая, мимо полосы или в воду отнимает попытку. Полосы постепенно становятся короче.', en: 'The plane hops between islands. Hold to raise the nose, let go to descend. Loaves in the sky show the way to the strip. Touch down gently: a soft landing pays three points, a normal one pays one, while a hard one, or missing the strip, costs a try. Strips slowly get shorter.' },
  start(s) { s.x = 0; s.y = 120; s.u = 0; s.roll = 0; s.miss = 0; s.a = []; s.n = 0; s.b = []; s.age = 0; s.end = 20; this.leg(s, 1); this.leg(s, 0); },
  leg(s, one) { const h = hard(s), gap = one ? 205 : mix(176, 210, h), len = mix(104, 58, h), x0 = s.end + gap, top = one ? 112 : rand(92, 108); s.b.push({ n: ++s.n, x: x0, w: len, ok: 0 }); for (let i = 0; i < 3; i++) { const k = 0.38 + i * 0.22; s.a.push({ n: ++s.n, x: s.end + gap * k, y: mix(top, LAND + 16, i / 2.3), got: 0 }); } s.end = x0 + len; },
  step(s, hand) {
    const h = hard(s), v = mix(0.82, 1.35, h); s.x += v; const free = ++s.age < 720; /* первые 12 секунд ошибки ничего не стоят: самолёт мягко отскакивает */ const q = s.b.find((z) => s.x < z.x + z.w + 12) ?? s.b[0], on = s.x > q.x - 2 && s.x < q.x + q.w;
    if (s.roll) { s.y += (LAND - s.y) * 0.4; s.u = 0; if (s.x > q.x + q.w - 12) { s.roll = 0; s.u = 0.85; s.y = LAND + 0.5; fx('jump', ME, s.y); } }
    else {
      s.u = clamp(s.u + (hand.down ? 0.021 : -0.0155 * clamp(0.24 + s.x / 620, 0, 1)), -0.72, 0.7); s.y += s.u; if (s.y > 138) { s.y = 138; s.u = Math.min(s.u, 0); } const floor = on ? LAND : SEA + 3;
      if (s.y <= floor) { s.y = floor; if (on && !q.ok && (s.u > -0.5 || free)) { const neat = s.u > -0.27; q.ok = 1; s.roll = 1; s.score += neat ? 3 : 1; fx(neat ? 'coin' : 'land', ME, LAND, neat ? 3 : 1); } else { if (free) fx('land', ME, s.y); else if (!on || !q.ok) { s.miss++; fx('hit', ME, s.y); if (s.miss > 2) s.dead = true; } s.u = 0.95; } }
      if (!q.ok && s.x > q.x + q.w) { q.ok = 2; if (!free) { s.miss++; fx('hit', ME, s.y); if (s.miss > 2) s.dead = true; } }
    }
    for (const z of s.a) if (!z.got && Math.abs(z.x - s.x) < 13 && Math.abs(z.y - s.y - 3) < 11) { z.got = 1; s.score++; fx('eat', ME + 6, z.y); } s.a = s.a.filter((z) => !z.got && z.x > s.x - 50);
    if (s.b[0].x + s.b[0].w < s.x - 70) { s.b = s.b.slice(1); this.leg(s, 0); }
  },
  bot(s) { if (s.roll) return false; const q = s.b.find((z) => !z.ok); if (!q) return false; const v = mix(0.82, 1.35, hard(s)), d = q.x + q.w * 0.16 - s.x, z = s.a.find((c) => c.x > s.x + 4 && c.x < q.x), ty = z ? z.y - 3 : LAND + 3, td = z ? z.x - s.x : Math.max(d, 1), low = s.y - LAND; const want = z || d > 30 ? clamp(((ty - s.y) / Math.max(td, 8)) * v, -0.62, 0.5) : low > 16 ? -0.5 : low > 6 ? -0.3 : -0.18; return s.u < want; },
  draw(s, p) {
    const X = (x) => x - s.x + ME, mod = (v, m) => ((v % m) + m) % m; p.dot(70, 128, 11, 'paper'); for (let i = -1; i < 3; i++) { const k = i + Math.floor((s.x * 0.25) / 62), x = i * 62 - mod(s.x * 0.25, 62) + 20, y = 108 + mod(k * 17, 34); p.box(x, y, 26, 7, 'paper', 3.5); p.dot(x - 3, y + 4, 6, 'paper'); p.dot(x + 5, y + 3, 4.6, 'paper'); }
    for (let i = -1; i < 4; i++) { const k = i + Math.floor((s.x * 0.45) / 50), x = i * 50 - mod(s.x * 0.45, 50); p.dot(x, 44, 14 + mod(k * 7, 11), 'b50+a10'); } p.box(50, 14, 120, 76, 'b80'); p.box(50, 50.6, 120, 2.6, 'b50'); for (let i = -1; i < 4; i++) { const x = i * 40 - mod(s.x, 40); p.box(x, 40, 15, 1.8, 'b60', 0.9); p.box(x + 22, 27, 20, 2, 'b60', 1); p.box(x + 4, 12, 24, 2.2, 'b60', 1.1); }
    for (const q of s.b) { const x = X(q.x), w = q.w, m = x + w / 2; if (x > 125 || x + w < -40) continue; p.box(m, 44, w + 22, 14, 'a30+b20', 7); p.box(m, 48, w + 16, 9, 'a10', 4); p.box(m, 52, w, 4.4, 'dark70', 1.4); p.box(x + 3, 52.9, 2, 2.4, 'a', 0.5); p.box(x + w - 3, 52.9, 2, 2.4, 'a', 0.5); for (let i = 1; i * 12 < w - 6; i++) p.box(x + i * 12, 53.2, 6, 1.1, 'paper', 0.5); p.box(x + w - 14, 62, 5, 17, 'paper'); p.box(x + w - 14, 72, 11, 6, 'b+dark30', 1.4); p.box(x + w - 14, 76, 12, 2, 'a', 0.8); p.line(x + 12, 54, x + 14, 66, 1.6, 'dark50+a20'); for (const e of [-1, 1]) { p.line(x + 14, 66, x + 14 + e * 7, 64, 2.2, 'b+a40'); p.line(x + 14, 66, x + 14 + e * 5, 69.6, 2.2, 'b+a40'); } }
    for (const z of s.a) { const x = X(z.x), y = z.y + sin(p.time * 2 + z.n) * 0.8; p.dot(x, y, 5.8, 'paper'); p.ring(x, y, 5.8, 1, 'a50'); p.box(x, y, 4.6, 8, 'a70+b10', 2.3, -0.7); for (const e of [-1.3, 0.3, 1.9]) p.line(x + e * 0.7 - 1, y + e * 0.8 + 0.5, x + e * 0.7 + 0.5, y + e * 0.8 - 0.8, 0.6, 'paper'); }
    const over = s.b.some((q) => s.x > q.x - 2 && s.x < q.x + q.w), g = over ? 54.4 : 50, far = clamp((s.y - g) / 80, 0, 1); p.box(ME, g, 24 - far * 14, 1.6, over ? 'dark' : 'b+dark30', 0.8);
    const r = s.u * 0.42 + (s.roll ? 0.04 : 0), c = sin(r + 1.5708), k = sin(r), B = (x, y, w, h, q, o = 0, a = 0) => p.box(ME + x * c - y * k, s.y + 4.6 + x * k + y * c, w, h, q, o, r + a), D = (x, y, q, e) => p.dot(ME + x * c - y * k, s.y + 4.6 + x * k + y * c, q, e);
    B(-12, 6, 6, 10, 'a', 1.6, 0.35); B(-3, 2.6, 5, 3, 'a60'); B(0, 0, 29, 9, 'dark20', 4.5); B(0, 0.5, 28.4, 8.6, 'paper', 4.3); B(-1, -1.8, 25, 2, 'a', 1); B(7.4, 2.4, 8, 3.8, 'dark', 1.8); D(-2, 2.4, 1.3, 'b'); D(-6, 2.4, 1.3, 'b'); D(2, 2.4, 1.3, 'b'); B(-13.4, 1.4, 8, 2, 'a', 1); B(-1, -2.6, 13, 3, 'dark60', 1.5); D(-4, -5, 1.9, 'dark'); D(6, -5, 1.9, 'dark'); B(14.8, 0.3, 1.2, 11 * Math.abs(sin(p.time * 14)) + 3, 'dark40', 0.6); { const x = 7.4, y = 2.6; p.baton(ME + x * c - y * k, s.y + 4.6 + x * k + y * c, 2, r); }
    p.box(86, 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
