// Затмение: луна наплывает на солнце. Тапни, когда диски совпали, и вокруг засияет корона.
const hard = (s) => Math.min(1, s.score / 48), X = 50, Y = 98, R = 22;
const next = (s) => { const h = hard(s); s.n++; s.g = s.n === 1 ? 3.14 : rand(0, 6.28); if (sin(s.g) < -0.3) s.g = -s.g; s.d = -(s.n === 1 ? 58 : 84); s.v = mix(0.5, 1.5, h) * rand(0.9, 1.12); s.sway = s.score > 20 ? rand(0, 0.45) : 0; s.tol = mix(8.5, 4.2, h); s.wait = 0; s.ok = 0; };
game({
  id: 'zatmenie', lvl: 1, tag: 'tap', fam: 'match',
  name: { ru: 'Затмение', en: 'Eclipse' }, how: { ru: 'Тапни, когда луна закроет солнце', en: 'Tap when the moon covers the sun' },
  ink: ['#fff8e6', '#ffb13d', '#3f7cc4', '#1a1f3d'], sky: ['b20', 'b40'], music: 'space', goals: [3, 7, 12, 18, 26, 36, 48, 62],
  text: { ru: 'Луна медленно плывёт по небу прямо к солнцу. Тапни в тот миг, когда она закроет его целиком: вокруг засияет корона. Чем точнее совпали диски, тем она пышнее, и за точность два очка. Луна приходит с разных сторон и всё быстрее.', en: 'The moon drifts across the sky straight towards the sun. Tap at the moment it covers the sun completely and a corona lights up around it. The closer the match, the bigger the glow, with two points for precision. The moon comes from all sides, faster each time.' },
  start(s) { s.n = 0; s.miss = 0; s.score = 0; s.dim = 0; s.glow = 0; next(s); },
  step(s, hand) {
    const over = clamp(1 - Math.abs(s.d) / (R * 2), 0, 1); s.dim += ((s.wait && s.ok ? 1 : over * 0.55) - s.dim) * 0.045; s.glow += ((s.wait > 14 && s.ok ? 1 : 0) - s.glow) * 0.12;
    if (s.wait) { if (s.wait < 15 || !s.ok) s.d += 2.6; if (--s.wait === 0) next(s); return; }
    s.d += s.v * (1 + s.sway * sin(s.d * 0.09)); const d = Math.abs(s.d), lose = () => { if (++s.miss > 2) s.dead = true; s.wait = 44; };
    if (hand.tap && d < s.tol) { const k = d < s.tol * 0.36 ? 2 : 1; s.score += k; s.ok = k; fx(k > 1 ? 'coin' : 'land', X, Y + 26, k); s.wait = Math.round(mix(70, 46, hard(s))); } else if (hand.tap && s.d > -70) { fx(d < s.tol * 1.8 ? 'near' : 'hit', X + cos(s.g) * s.d, Y + sin(s.g) * s.d); lose(); } else if (s.d > s.tol + 2) { fx('hit', X + cos(s.g) * s.d, Y + sin(s.g) * s.d); lose(); }
  },
  bot: (s) => !s.wait && s.d + s.v >= 0,
  draw(s, p) {
    const k = clamp(s.dim, 0, 1), b = Math.round(44 + k * 50), dk = Math.round(k * 46), sky = (e) => 'b' + clamp(b + e, 0, 100) + (dk ? '+dark' + dk : '');
    p.box(50, 90, 130, 240, sky(0)); p.dot(X, Y, 66, sky(-9)); p.dot(X, Y, 48, sky(-18)); if (k > 0.45) for (const [x, y] of [[14, 176], [30, 156], [72, 184], [90, 140], [8, 126], [94, 84], [10, 76]]) p.dot(x, y, clamp((k - 0.45) * 2.4, 0, 1), 'paper');
    const g = s.glow, big = s.ok > 1 ? 1 : 0.55; if (g > 0.03) { p.star(X, Y, R + 15 * g * big + 2, 12, 'a50', p.time * 0.12); p.star(X, Y, R + 11 * g * big + 2, 9, 'a30', -p.time * 0.1); p.dot(X, Y, R + 3.4 * g, 'paper'); } else p.dot(X, Y, R + 4, 'a30');
    p.dot(X, Y, R, 'a'); p.dot(X - 6, Y + 7, 6, 'a70'); const mx = X + cos(s.g) * s.d, my = Y + sin(s.g) * s.d; p.dot(mx, my, R, 'b+dark66'); for (const [x, y, r] of [[-8, 6, 5], [7, -5, 6.4], [6, 11, 3], [-6, -11, 3.4]]) p.dot(mx + x, my + y, r, 'b+dark50');
    if (!s.wait && s.n < 5) { p.ring(X, Y, R + 1.4, 1.4, Math.abs(s.d) < s.tol ? 'paper' : 'a60'); }
    // холмы и наблюдатель
    p.dot(14, 0, 54, 'b+dark' + Math.round(34 + k * 28)); p.dot(92, -8, 58, 'b+dark' + Math.round(42 + k * 24)); p.box(50, 6, 130, 52, 'b+dark' + Math.round(56 + k * 18)); p.dot(40, 4, 40, 'b+dark' + Math.round(56 + k * 18));
    p.line(60, 42, 55, 30, 1.3, 'dark'); p.line(60, 42, 66, 29, 1.3, 'dark'); p.line(54, 38, 68, 49, 4.4, 'paper'); p.line(65, 46.6, 69, 49.8, 6, 'a'); p.baton(45, 47.4, 4.8, 0.3);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'b+dark40');
  },
});
