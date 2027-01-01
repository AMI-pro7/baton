// Дыши: держи палец, пока круг растёт, отпускай, пока сжимается. Спокойная игра в ритме дыхания.
const hard = (s) => Math.min(1, s.score / 34), X = 50, Y = 92, LO = 15, HI = 40, PI = 3.14159265;
const wave = (k) => LO + (HI - LO) * (0.5 - cos(k * PI) / 2);
const turn = (s) => { s.in = 1 - s.in; s.T = Math.round(mix(190, 78, hard(s)) * (s.cnt > 4 ? rand(0.78, 1.25) : 1)); s.t = 0; s.good = 0; s.cnt++; };
game({
  id: 'dyshi', lvl: 1, tag: 'hold', hold: true, fam: 'breath',
  name: { ru: 'Дыши', en: 'Breathe' }, how: { ru: 'Круг растёт: держи. Сжался: отпусти', en: 'Hold as it grows, let go as it shrinks' },
  ink: ['#f7f1fa', '#f2946c', '#8079b8', '#2e2947'], sky: ['a10', 'b30'], music: 'calm', goals: [3, 6, 10, 15, 21, 28, 36, 46],
  text: { ru: 'Кувшинка дышит: круг растёт, потом сжимается. Держи палец, пока он растёт, и отпускай, пока становится меньше. Попадаешь в ритм, и лепестки раскрываются. Заодно дыши вместе с ней: вдох и выдох. Сбился три раза, и отдых окончен.', en: 'The water lily breathes: the circle grows, then shrinks. Hold while it grows and let go while it gets smaller. Stay in rhythm and the petals open. Breathe along with it, in and out. Lose the rhythm three times and the rest is over.' },
  start(s) { s.miss = 0; s.in = 0; s.cnt = 0; s.r = LO; s.glow = 0; s.skip = 0; s.fine = 0; turn(s); s.warm = 50; },
  step(s, hand) {
    if (s.warm > 0) { s.warm--; if (!hand.down) return; s.warm = 0; }
    s.t++; const right = hand.down === (s.in === 1), g = s.in ? wave(s.t / s.T) : wave(1 - s.t / s.T); if (right) s.good++; s.r += right ? clamp(g - s.r, -0.9, 0.9) : clamp((hand.down ? HI + 4 : LO - 3) - s.r, -0.25, 0.25); s.glow += ((right ? 1 : 0) - s.glow) * 0.06;
    if (s.t < s.T) return; const k = s.good / s.T, ok = k > mix(0.55, 0.84, hard(s)), y = Y + (s.in ? HI : LO);
    if (s.in) { s.skip = ok ? 0 : 1; if (!ok) { fx('hit', X, Y); if (++s.miss > 2) s.dead = true; } else { s.fine = k > 0.9 ? 1 : 0; s.score++; fx('note', X, 90, 5); } }
    else if (!s.skip) { if (!ok) { fx('hit', X, Y); if (++s.miss > 2) s.dead = true; } else { const two = k > 0.9 && s.fine; s.score += two ? 2 : 1; fx(two ? 'coin' : 'land', X, y + 8, two ? 2 : 1); } }
    if (!s.dead) turn(s);
  },
  bot: (s) => s.t >= s.T - 1 ? !s.in : !!s.in,
  draw(s, p) {
    // пруд, листья, луна
    p.dot(24, 152, 9, 'paper'); p.box(50, 30, 130, 100, 'b40'); p.box(50, 80, 130, 1.6, 'b50'); p.dot(X, Y, 48, 'b30'); p.dot(X, Y, 42, 'b20'); for (const [x, y, w] of [[16, 36, 20], [84, 30, 24], [30, 20, 16], [70, 12, 18]]) p.box(x, y, w, 1.6, 'b20', 0.8); for (const [x, y, r] of [[8, 52, 11], [93, 48, 12], [88, 22, 8]]) { p.dot(x, y - 1.2, r, 'b70'); p.dot(x, y, r, 'b60'); p.line(x, y, x + r * 0.8, y + r * 0.5, 1.2, 'b40'); }
    const g = s.in ? wave(s.t / s.T) : wave(1 - s.t / s.T), r = s.r, q = Math.round(20 + s.glow * 50);
    p.ring(X, Y, HI + 2.4, 1.6, 'b60'); p.ring(X, Y, LO + 1.6, 1.6, 'b60');
    for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) { const a = (i + j * 0.5) * PI / 4, l = r * (j ? 0.86 : 1.06), c = l * 0.56; p.box(X + cos(a) * c, Y + sin(a) * c, l * 0.84, l * 0.4, j ? 'paper' : 'a' + Math.round(q * 0.6), l * 0.2, a); }
    p.dot(X, Y, r * 0.42 + 3, 'a' + q); p.baton(X, Y, 4.6 + (r - LO) * 0.1, 0.5 + sin(p.time * 0.8) * 0.1);
    p.ring(X, Y, g + 1.4, 2.8, 'a'); const up = s.in === 1, e = g + 7; for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, c = cos(a), n = sin(a), t = up ? 5 : -5, m = up ? e : e + 3; p.shape([X + c * (m + t) , Y + n * (m + t), X + c * m - n * 3, Y + n * m + c * 3, X + c * m + n * 3, Y + n * m - c * 3], 'a'); }
    // палец: держать или отпустить
    p.box(50, 33 - 2, 26, 12, 'b+dark20', 6); p.box(50, 33 + (up ? -1.4 : 1), 26, 12, up ? 'a' : 'paper', 6); p.box(50, 33 + (up ? -1.4 : 1), 12, 2.4, up ? 'paper' : 'b40', 1.2);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'b60');
  },
});
