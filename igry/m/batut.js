// Батут: батон летит вперёд скачками. Держи над батутом, и он ныряет прямо вниз.
const hard = (s) => Math.min(1, s.score / 60), TOP = 55, SX = 32, G = (s) => mix(0.05, 0.085, hard(s)), VX = (s) => mix(0.5, 0.72, hard(s));
const add = (s) => { const l = s.b[s.b.length - 1], h = hard(s), easy = s.n < 3; s.b.push({ n: ++s.n, x: l.x + (easy ? 48 : rand(mix(34, 30, h), mix(40, 47, h))), w: easy ? 34 : mix(21, 14, h), sag: 0.01, got: 0 }); };
game({
  id: 'batut', lvl: 2, tag: 'hold', hold: true, fam: 'dive',
  name: { ru: 'Батут', en: 'Trampoline' }, how: { ru: 'Держи над батутом, чтобы нырнуть', en: 'Hold above a trampoline to dive' },
  ink: ['#fff3e6', '#ff5f6a', '#7a71d1', '#2c2745'], sky: ['a20', 'b20'], music: 'run', goals: [7, 14, 22, 32, 44, 58, 75, 95],
  text: { ru: 'Батон сам прыгает вперёд по батутам. Оказался над следующим: держи палец, и он нырнёт прямо вниз, а от нырка подскочит выше. Чем ближе к середине, тем лучше, точно в центр два очка. Батуты становятся уже. Три падения на траву, и конец.', en: 'The loaf bounces forward from trampoline to trampoline. When it is above the next one, hold your finger and it dives straight down, then springs higher. Land close to the middle: dead centre gives two points. The trampolines get narrower. Three falls on the grass end the run.' },
  start(s) { s.n = 1; s.x = 20; s.y = TOP + 9; s.v = 2.5; s.u = 0.5; s.miss = 0; s.lock = 0; s.dive = 0; s.hurt = 0; s.r = 0; s.b = [{ n: 1, x: 18, w: 34, sag: 1, got: 1 }]; for (let i = 0; i < 4; i++) add(s); },
  step(s, hand) {
    if (!hand.down) s.lock = 0; const hold = hand.down && !s.lock; if (hold && !s.dive) { s.dive = 1; fx('jump', SX, s.y); } for (const b of s.b) b.sag *= 0.88; if (s.hurt) s.hurt--;
    if (hold) { s.v = Math.max(s.v - 0.34, -3.4); s.u *= 0.86; } else { s.v -= G(s); s.u += (VX(s) - s.u) * 0.1; } s.y += s.v; s.x += s.u; s.r += ((hold ? 0 : s.v * -0.14 - 0.1) - s.r) * 0.12;
    if (s.v < 0 && s.y < TOP + 9) { const b = s.b.find((q) => Math.abs(q.x - s.x) < q.w / 2 + 2.5); const up = Math.sqrt(2 * G(s) * (s.dive ? 84 : 72));
      if (b && s.y > TOP + 2) { const off = Math.abs(b.x - s.x), c = off < Math.max(2.8, b.w * 0.15); if (!b.got) { s.score += c ? 2 : 1; fx(c ? 'coin' : 'land', SX, TOP + 4, c ? 2 : 1); if (off > b.w / 2 - 1) fx('near', SX, TOP); } else fx('land', SX, TOP); b.got = 1; b.sag = 1; s.y = TOP + 9; s.v = up; s.dive = 0; s.lock = 1; }
      else if (s.y < 51) { s.miss++; s.hurt = 50; fx('boom', SX, 46); if (s.miss > 2) { s.dead = true; return; } s.y = 51; s.v = up; s.dive = 0; s.lock = 1; } }
    while (s.b[0].x < s.x - 70) s.b.shift(); while (s.b[s.b.length - 1].x < s.x + 110) add(s);
  },
  bot(s) { if (s.lock) return false; const b = s.b.find((q) => !q.got && q.x > s.x - 5); if (!b) return false; return s.dive ? true : b.x - s.x < 3.6 && s.y > TOP + 20 && s.v < 1.5; },
  draw(s, p) {
    const o = (k, w, i) => { const v = i * w - s.x * k; return v - Math.floor(v / (w * 4)) * w * 4 - w; }; p.dot(70, 122, 16, 'a30'); for (let i = 0; i < 4; i++) { const x = o(0.06, 46, i); p.dot(x, 138, 7, 'paper'); p.dot(x + 9, 140, 9, 'paper'); p.dot(x + 19, 138, 6.4, 'paper'); } for (let i = 0; i < 4; i++) p.dot(o(0.12, 60, i), 40, 42, 'b20'); for (let i = 0; i < 4; i++) p.dot(o(0.25, 50, i), 34, 32, 'b40'); p.box(50, 12, 130, 66, 'b70'); p.box(50, 44, 130, 2, 'b'); for (let i = 0; i < 4; i++) { const x = o(1, 40, i); p.box(x, 34, 12, 2.4, 'b60+dark10', 1.2); p.box(x + 18, 26, 8, 2.4, 'b60+dark10', 1.2); }
    const next = s.b.find((q) => !q.got && q.x > s.x - 6);
    for (const b of s.b) { const x = b.x - s.x + SX, w = b.w / 2; if (x < -30 || x > 130) continue; p.box(x, 43.4, b.w + 4, 2.6, 'dark40', 1.3); for (const e of [-1, 1]) { p.line(x + e * w, TOP, x + e * (w + 2), 44, 2, 'dark'); p.line(x + e * w * 0.5, TOP - 1, x + e * (w * 0.5 + 1), 45, 1.4, 'dark70'); } const k = b.got ? 'b50' : b === next ? 'a' : 'a60', d = TOP - b.sag * 5; p.line(x - w, TOP, x - w * 0.3, d, 2.6, k); p.line(x + w, TOP, x + w * 0.3, d, 2.6, k); p.line(x - w * 0.3, d, x + w * 0.3, d, 2.6, b.got ? k : 'paper'); p.dot(x - w, TOP, 1.9, 'dark'); p.dot(x + w, TOP, 1.9, 'dark'); }
    const on = s.b.some((q) => Math.abs(q.x - s.x) < q.w / 2), fy = on ? TOP + 1 : 45; for (let y = fy + 6; y < s.y - 12; y += 8) p.dot(SX, y, 1, 'dark40'); p.box(SX, fy, 11, 2, 'dark50', 1);
    if (s.dive) for (const e of [-5, 0, 5]) p.line(SX + e, s.y + 14, SX + e, s.y + 24 - Math.abs(e), 1.3, 'paper'); p.baton(SX, s.y, 6, s.hurt ? s.r + sin(s.hurt * 0.25) * 0.5 : s.r);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
