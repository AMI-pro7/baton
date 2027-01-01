// Обгон: ночная дорога. Держи — выезжаешь на встречную и обгоняешь, отпусти — возвращаешься.
const hard = (s) => Math.min(1, s.score / 36), ME = 54, L = 34, R = 66;
game({
  id: 'obgon', lvl: 2, tag: 'hold', hold: true, fam: 'overtake',
  name: { ru: 'Обгон', en: 'Overtake' }, how: { ru: 'Держи: обгон. Отпусти: обратно', en: 'Hold to overtake, let go to return' },
  ink: ['#fff3cf', '#ff7350', '#5468b8', '#121831'], sky: ['dark60+b60', 'dark80+b50'], music: 'night', goals: [2, 5, 9, 15, 22, 31, 42, 56],
  text: { ru: 'Ночь, узкая дорога, впереди медленные грузовики. Держи палец, и машина выйдет на встречную полосу, отпусти, и вернётся в свою. Фары встречных видно издалека, успей вернуться до них. Проскочил перед самым носом, получи лишнее очко. Три удара, и поездка окончена.', en: 'Night, a narrow road and slow trucks ahead. Hold to move into the oncoming lane, let go to return to yours. You can see oncoming headlights from far away, so be back in time. Slip in right before them for an extra point. Three bumps end the trip.' },
  start(s) { s.x = R; s.far = 0; s.now = 0; s.free = 190; s.a = []; s.n = 0; s.miss = 0; s.age = 0; s.soft = 0; s.back = -99; s.last = 1; s.same = 0; this.plan(s); },
  plan(s) { // каждому своё время: пока обгоняешь одного, встречных рядом нет
    const h = hard(s); while (s.free < s.now + 300) { const k = s.n === 0 ? 0 : s.same > 0 || rand() < 0.68 ? 1 - s.last : s.last; s.same = k === s.last ? s.same + 1 : 0; const v = k ? mix(1.1, 2.9, h) : mix(0.6, 1.5, h), half = Math.round(23 / v), t = Math.round(s.free + half + (k === s.last ? 14 : mix(56, 15, h))); s.a.push({ n: ++s.n, k, v, t, y: 400, x: k ? L : R, c: Math.floor(rand(3)), hit: 0, out: 0 }); s.free = t + half; s.last = k; }
  },
  step(s, hand) { s.age++; /* первые 11 секунд ошибки ничего не стоят */
    s.now++; this.plan(s); s.far += mix(1.3, 2.9, hard(s)); if (s.soft > 0) s.soft--; const to = hand.down ? L : R; if (hand.tap) fx('jump', s.x, ME); if (hand.up) s.back = s.now; s.x += Math.max(-2.4, Math.min(2.4, (to - s.x) * 0.16));
    for (const q of s.a) {
      if (q.hit) { q.y -= q.k ? 3 : 2; q.x += q.k ? -0.5 : 0.5; continue; } q.y = ME + (q.t - s.now) * q.v;
      if (!s.soft && Math.abs(q.x - s.x) < 12 && Math.abs(q.y - ME) < 21) { q.hit = 1; s.soft = 70; s.miss += s.age > 660 ? 1 : 0; fx('hit', (q.x + s.x) / 2, ME + 8); if (s.miss > 2) s.dead = true; continue; }
      if (!q.out && q.y < ME - 20) { q.out = 1; if (!q.k) { s.score++; fx('land', R, ME - 12); } else if (s.now - s.back < 46 && s.now > 60) { s.score++; fx('coin', s.x, ME + 14, 1); } }
    }
    s.a = s.a.filter((q) => q.y > -60);
  },
  bot(s) { const q = s.a.find((z) => !z.hit && z.t > s.now - 21 / z.v - 1); return !!q && !q.k && (q.t - s.now) * q.v < 48 && q.y < 180; },
  auto(p, x, y, c, d, a) { p.box(x, y, 15, 24, c, 4.6, a); p.box(x, y + 4 * d, 11.6, 5, 'dark', 1.8, a); p.box(x, y - 6.6 * d, 11, 3.2, 'dark', 1.5, a); p.box(x, y - 1.4 * d, 10.6, 5.6, c === 'a' ? 'paper' : 'b30', 1.6, a); for (const e of [-4.8, 4.8]) { p.box(x + e, y + 11.2 * d, 3.2, 1.9, 'paper', 0.8, a); p.box(x + e, y - 11.3 * d, 3.2, 1.7, 'a60+dark10', 0.8, a); } },
  draw(s, p) {
    p.box(50, 90, 74, 400, 'dark60+b30'); for (let i = -1; i < 6; i++) { const y = i * 52 - (s.far % 52); for (const [x, e, r] of [[2, 12, 11], [8, 30, 7], [98, 34, 11], [92, 54, 7]]) { p.dot(x, y + e, r, 'dark70+b70'); p.dot(x - 2, y + e + 2, r * 0.55, 'dark50+b60'); } p.box(15.5, y + 6, 2, 5, 'paper', 0.8); p.box(84.5, y + 6, 2, 5, 'paper', 0.8); p.box(50, y + 4, 1.6, 15, 'paper60+dark20', 0.8); p.box(50, y + 30, 1.6, 15, 'paper60+dark20', 0.8); }
    const a = (s.x - (s.x > 50 ? R : L)) * 0.012 + (s.soft ? sin(s.soft * 0.28) * 0.0035 * s.soft : 0); p.shape([s.x - 6, ME + 12, s.x + 6, ME + 12, s.x + 17, ME + 62, s.x - 17, ME + 62], 'dark40+b20'); p.shape([s.x - 5, ME + 12, s.x + 5, ME + 12, s.x + 11, ME + 42, s.x - 11, ME + 42], 'dark20+b10');
    for (const q of s.a) if (q.k && q.y < 300) { p.shape([q.x - 5, q.y - 12, q.x + 5, q.y - 12, q.x + 15, q.y - 62, q.x - 15, q.y - 62], 'dark30+a10'); p.shape([q.x - 5, q.y - 12, q.x + 5, q.y - 12, q.x + 10, q.y - 40, q.x - 10, q.y - 40], 'dark10+a10'); }
    for (const q of s.a) if (q.y < 260) { if (q.k) this.auto(p, q.x, q.y, ['b60', 'dark30+b20', 'b30+dark10'][q.c], -1, 0); else { p.box(q.x, q.y + 13, 15.4, 9, 'b80', 3); p.box(q.x, q.y + 15, 12, 3, 'dark', 1.2); p.box(q.x, q.y - 3.4, 18, 24, ['b50', 'dark20+b20', 'b40+dark20'][q.c], 2); p.box(q.x, q.y - 3.4, 14.4, 20.4, ['b40', 'dark10+b20', 'b30+dark20'][q.c], 1.4); for (const e of [-6, 6]) p.box(q.x + e, q.y - 15.2, 3.8, 2, 'a', 0.8); } }
    this.auto(p, s.x, ME, 'a', 1, a); p.baton(s.x, ME - 1.4, 2.4, 0);
    p.box(86, 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
