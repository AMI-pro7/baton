// Вниз: этажи едут вверх, веди батон в проём, пока его не прижало к потолку.
const hard = (s) => Math.min(1, s.score / 110), TOP = 141, R = 6.6, add = (s) => { const h = hard(s), l = s.f[s.f.length - 1], far = mix(30, 72, h); let g = l.g; for (let i = 0; i < 4 && Math.abs(g - l.g) < 14; i++) g = clamp(l.g + rand(-far, far), 20, 80); s.f.push({ n: ++s.n, y: l.y - mix(43, 38, h), g, w: mix(36, 18, h), t: 0, ok: 0 }); };
game({
  id: 'spusk', lvl: 2, drag: true, fam: 'fall',
  name: { ru: 'Вниз', en: 'Going Down' }, how: { ru: 'Веди батон в проём этажа', en: 'Slide the loaf into the gap' },
  ink: ['#f9f0e4', '#ef6a45', '#5a80ab', '#2d3044'], sky: ['b20', 'b20'], music: 'chase', goals: [16, 34, 54, 78, 106, 138, 174, 215],
  text: { ru: 'Дом едет вверх, а батон проваливается вниз через проёмы в полу. Веди его пальцем к дыре и не засиживайся: этаж поднимет его к острому потолку. Пролетел насквозь, не коснувшись пола: два очка. Чем глубже, тем уже проёмы и быстрее дом.', en: 'The house slides up while the loaf drops through gaps in the floors. Guide it to the hole with your finger and do not linger: the floor will lift it to the spiky ceiling. Fly through without touching the floor for two points. Deeper down the gaps get narrower and the house faster.' },
  start(s) { s.n = 1; s.x = 50; s.y = 112; s.v = 0; s.lean = 0; s.deep = 0; s.f = [{ n: 1, y: 74, g: 62, w: 38, t: 0, ok: 0 }]; for (let i = 0; i < 4; i++) add(s); },
  step(s, hand) {
    const x0 = s.x; s.x = clamp(s.x + hand.dx, 8, 92); s.lean += (clamp((x0 - s.x) * 0.3, -0.5, 0.5) - s.lean) * 0.2; const sp = mix(0.22, 1.5, hard(s)), was = s.y; for (const q of s.f) q.y += sp; s.v = Math.max(s.v - 0.05, -mix(0.66, 1.6, hard(s))); s.y += s.v; let on = 0;
    for (const q of s.f) { const top = q.y + 2 + R; if (!q.ok && was >= top - sp - 2.6 && s.y <= top && Math.abs(s.x - q.g) > q.w / 2 - 3.4) { s.y = top; if (s.v < -0.6) fx('land', s.x, q.y + 3); s.v = 0; q.t = 1; on = 1; } if (!q.ok && s.y < q.y - 3) { q.ok = 1; const v = q.t ? 1 : 2; s.score += v; s.deep++; fx(v > 1 ? 'coin' : 'note', s.x, q.y, v); } }
    if (s.y < 62) { const d = (62 - s.y) * 0.5; s.y += d; for (const q of s.f) q.y += d; } while (s.f[0].y > 215) s.f.shift(); while (s.f[s.f.length - 1].y > -40) add(s);
    if (on && s.y > 116 && s.y - sp <= 116) fx('near', s.x, s.y); if (s.y + R > TOP) { s.dead = true; fx('boom', s.x, TOP); }
  },
  bot(s) { const q = s.f.find((f) => !f.ok && f.y < s.y); return q ? clamp(q.g - s.x, -2.6, 2.6) : 0; },
  draw(s, p) {
    for (const q of s.f) { // комната над этажом q
      const y = q.y, k = q.n % 4, h = 44; p.box(50, y + h / 2, 100, h, ['b20', 'a10', 'b10', 'a10+b10'][k], 0); p.box(50, y + 5, 100, 6, ['b30', 'a20', 'b20', 'a20+b10'][k]); const x = q.g < 50 ? 76 : 24, z = q.g < 50 ? 1 : -1;
      if (k === 0) { p.box(x, y + 25, 18, 16, 'paper', 1); p.box(x, y + 25, 15, 13, 'b40', 0.6); p.box(x, y + 25, 1.2, 13, 'paper'); } else if (k === 1) { p.line(x, y + 3, x, y + 22, 1.2, 'dark40'); p.shape([x - 7, y + 20, x + 7, y + 20, x + 4, y + 29, x - 4, y + 29], 'a40'); p.box(x, y + 3, 8, 1.8, 'dark40', 0.9); } else if (k === 2) { p.box(x, y + 7, 24, 8, 'b50', 3); p.box(x, y + 13, 22, 9, 'b40', 3); p.box(x - z * 12, y + 9, 5, 11, 'b50', 2.4); } else { p.box(x, y + 6, 8, 8, 'a50', 1.6); for (const [u, v] of [[-5, 18], [0, 22], [5, 18]]) { p.line(x, y + 10, x + u, y + v, 1.3, 'b60'); p.dot(x + u, y + v, 3.6, 'b60'); } }
    }
    for (const q of s.f) { const l = q.g - q.w / 2, r = q.g + q.w / 2; p.box(l / 2 - 4, q.y - 2.4, l + 8, 2, 'dark20'); p.box((108 + r) / 2, q.y - 2.4, 108 - r, 2, 'dark20'); p.box(l / 2 - 4, q.y, l + 8, 4, 'dark', 1); p.box((108 + r) / 2, q.y, 108 - r, 4, 'dark', 1); p.box(l / 2 - 4, q.y + 1.5, l + 7, 1.4, 'a60', 0.7); p.box((108 + r) / 2, q.y + 1.5, 107 - r, 1.4, 'a60', 0.7); }
    p.box(1, 90, 4, 260, 'b70+dark30'); p.box(99, 90, 4, 260, 'b70+dark30'); p.box(50, 178, 130, 58, 'b70+dark30'); p.box(50, 149.4, 130, 3, 'dark'); for (let i = 0; i < 12; i++) p.shape([2.6 + i * 7.98, 149, 9.6 + i * 7.98, 149, 6.1 + i * 7.98, 138.6], 'dark');
    const f = s.v < -0.5; if (f) for (const e of [-3, 3]) p.line(s.x + e, s.y + 11, s.x + e, s.y + 17, 1.2, 'paper'); p.baton(s.x, s.y + 0.6, 4.6, s.lean + (f ? sin(p.time * 7) * 0.08 : 0));
  },
});
