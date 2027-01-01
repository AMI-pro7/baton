// Перекрёсток: такси ждёт у главной дороги. Тапни, когда в потоке виден просвет.
const hard = (s) => Math.min(1, s.score / 55), ME = 50, GO = 1.5, LANE = [[78, 1], [100, -1]];
game({
  id: 'perekrestok', lvl: 1, tag: 'tap', fam: 'cross',
  name: { ru: 'Перекрёсток', en: 'Crossroads' }, how: { ru: 'Тапни, когда в потоке есть просвет', en: 'Tap when there is a gap in traffic' },
  ink: ['#f1f3f2', '#ffb31a', '#6f8fb0', '#262b36'], sky: ['b20', 'b20'], music: 'drive', goals: [6, 12, 19, 27, 36, 46, 58, 75],
  text: { ru: 'Твоё такси стоит у главной дороги, а по ней едут машины. Дождись просвета и тапни: такси рванёт прямо и проскочит на ту сторону. Сначала поток в одну сторону и редкий, потом машины идут навстречу друг другу. Проехал впритирку, получи два очка. Три столкновения, и смена окончена.', en: 'Your taxi waits at the main road while cars drive by. Wait for a gap and tap: the taxi shoots straight across. At first traffic is light and goes one way, later cars come from both sides. A close shave pays two points. Three bumps end the shift.' },
  start(s) { s.a = []; s.n = 0; s.miss = 0; s.age = 0; s.y = 22; s.go = 0; s.hit = 0; s.wait = 0; s.lazy = 0; s.near = 99; s.sp = [0.55, 0.55]; s.gap = [60, 90]; s.id = 1; s.a.push({ n: ++s.n, l: 0, x: 40, c: 1, w: 17 }); },
  next(s) { const h = hard(s); s.y -= 24; s.go = 0; s.hit = 0; s.wait = 0; s.near = 99; s.id++; s.sp = [mix(0.55, 1.25, h), mix(0.5, 1.4, h)]; },
  step(s, hand) { s.age++; /* первые 11 секунд ошибки ничего не стоят */
    const h = hard(s); for (let l = 0; l < 2; l++) { s.gap[l] -= s.sp[l]; if (s.gap[l] <= 0) { const w = rand() < 0.25 ? 26 : 17; if (l === 0 || s.score > 5) s.a.push({ n: ++s.n, l, x: LANE[l][1] > 0 ? -20 : 120, c: Math.floor(rand(4)), w }); s.gap[l] = w + (rand() < 0.45 ? mix(70, 54, h) : mix(34, 15, h)) + rand(0, 18); } }
    for (const q of s.a) q.x += LANE[q.l][1] * s.sp[q.l]; s.a = s.a.filter((q) => q.x > -40 && q.x < 140);
    if (s.hit) { if (--s.hit === 0) { s.y = ME; this.next(s); } return; }
    if (!s.go) { if (s.y < ME) s.y = Math.min(ME, s.y + 0.9); else s.wait++; if (hand.tap && s.y > ME - 8) { s.go = 1; s.lazy = 0; fx('jump', 50, s.y); } else if (s.wait > 520 / (1 + s.lazy)) { s.miss += s.age > 660 ? 1 : 0; s.lazy++; s.wait = 0; fx('hit', 50, ME); if (s.miss > 2) s.dead = true; } return; }
    s.y += GO; for (const q of s.a) { const dy = Math.abs(s.y - LANE[q.l][0]), dx = Math.abs(q.x - 50) - q.w / 2 - 5.5; if (dy < 13) { if (dx < 0) { s.miss += s.age > 660 ? 1 : 0; s.hit = 56; fx('hit', 50, s.y); if (s.miss > 2) s.dead = true; return; } s.near = Math.min(s.near, dx); } }
    if (s.y > 128) { const neat = s.near < 7; s.score += neat ? 2 : 1; fx(neat ? 'coin' : 'note', 50, 128, neat ? 2 : 1); s.y = ME; this.next(s); }
  },
  bot(s) { if (s.go || s.hit || s.y < ME - 7) return false; for (let k = 1; k < 52; k++) { const y = s.y + k * GO; for (const q of s.a) if (Math.abs(y - LANE[q.l][0]) < 14 && Math.abs(q.x + LANE[q.l][1] * s.sp[q.l] * k - 50) < q.w / 2 + 8.5) return false; } return true; },
  car(p, q) { const { w, x } = q, y = LANE[q.l][0], d = LANE[q.l][1], c = ['paper', 'b', 'dark70', 'b+dark40'][q.c]; p.box(x + 1, y - 1.8, w, 12, 'dark60', 3.6); p.box(x, y, w, 12, c, 3.6); if (w > 20) { p.box(x + d * 9, y, 4, 9.4, 'dark', 1.4); p.box(x - d * 3, y, 17, 9, q.c ? 'paper20' : 'dark10', 1.6); } else { p.box(x + d * 2.6, y, 4.2, 9.2, 'dark', 1.5); p.box(x - d * 5.4, y, 2.6, 8.6, 'dark', 1.2); p.box(x - d * 1.6, y, 4, 8.6, q.c ? 'paper40' : 'dark10', 1.3); } for (const e of [-3.8, 3.8]) p.box(x + d * (w / 2 - 0.8), y + e, 1.5, 2.3, q.c ? 'paper' : 'a50', 0.6); },
  taxi(p, y, a) { const x = 50; p.box(x + 1.2, y - 1.8, 12, 18, 'dark60', 3.8, a); p.box(x, y, 12, 18, 'a', 3.8, a); p.box(x, y + 3, 9.4, 4.2, 'dark', 1.5, a); p.box(x, y - 5.6, 8.8, 2.8, 'dark', 1.3, a); p.box(x, y - 1.3, 9, 4.6, 'paper', 1.3, a); for (const e of [-3.8, 3.8]) p.box(x + e, y + 8.2, 2.4, 1.6, 'paper', 0.6, a); },
  draw(s, p) {
    for (const [x, y, w, h, c] of [[10, 146, 30, 30, 'paper'], [92, 148, 32, 34, 'b40'], [6, 32, 26, 38, 'b40'], [94, 30, 28, 34, 'paper'], [12, 196, 34, 44, 'b40'], [90, 200, 30, 44, 'paper']]) { p.box(x + 2, y - 2.6, w, h, 'b40+dark20', 3); p.box(x, y, w, h, c, 3); p.box(x, y, w - 6, h - 6, c === 'paper' ? 'dark10' : 'b50', 2); p.box(x + 4, y + 3, 6, 6, 'dark30', 1); }
    for (const [x, y, r] of [[30, 138, 6], [72, 140, 7], [28, 50, 6], [73, 52, 6], [27, 22, 7], [74, 14, 6], [30, 160, 5], [71, 165, 5]]) { p.dot(x + 1, y - 1.4, r, 'b40+dark20'); p.dot(x, y, r, 'b70+a30'); p.dot(x - r * 0.25, y + r * 0.25, r * 0.5, 'b50+a20'); }
    p.box(50, 89, 120, 54, 'paper'); p.box(50, 25, 32, 100, 'paper'); p.box(50, 160, 32, 100, 'paper'); p.box(50, 89, 120, 46, 'dark40'); p.box(50, 20, 25, 100, 'dark40'); p.box(50, 164, 25, 110, 'dark40');
    for (let i = 0; i < 9; i++) if (i < 3 || i > 5) p.box(6 + i * 11, 89, 6, 1.4, 'paper', 0.7); for (let i = 0; i < 5; i++) p.box(40.4 + i * 4.8, 119, 2.8, 8, 'paper', 0.4); p.box(50, 62.4, 23, 2, 'paper'); for (const y of [140, 156, 172, 188]) p.box(50, y, 1.4, 8, 'paper60', 0.7);
    for (let i = 2; i > 0; i--) this.taxi(p, Math.min(s.y, ME) - i * 24, 0); for (const q of s.a) this.car(p, q); this.taxi(p, s.y, s.hit ? 0.5 + sin(s.hit * 0.1) * 0.25 : 0); p.baton(50, s.y - 1.2, 2.3, 0);
    if (s.wait > 200 / (1 + s.lazy)) { p.dot(66, ME, 6.6, 'paper'); p.ring(66, ME, 6.6, 2.2, 'a', (s.wait * (1 + s.lazy)) / 520); p.box(66, ME + 1, 1.5, 4.6, 'dark', 0.7); p.dot(66, ME - 3, 0.9, 'dark'); }
    p.box(86, 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
