// Кран: ящик качается на тросе. Тапни, чтобы он упал точно в кузов.
const hard = (s) => Math.min(1, s.score / 42), PX = 50, PY = 141, L = 47, BED = 60;
game({
  id: 'kran', lvl: 2, tag: 'tap', fam: 'drop',
  name: { ru: 'Кран', en: 'Crane' }, how: { ru: 'Тапни, чтобы ящик упал в кузов', en: 'Tap to drop the crate into the truck' },
  ink: ['#fee9da', '#f2603f', '#7060a6', '#2a2444'], sky: ['a30', 'b40'], music: 'dance', goals: [6, 11, 18, 27, 38, 50, 64, 80],
  text: { ru: 'Вечер на стройке: кран раскачивает ящик над грузовиком. Тапни, и ящик упадёт прямо вниз. Поймай миг, когда он над кузовом: ровно посередине платят два очка. Три ящика, и грузовик уезжает, а следующий встаёт в другом месте. Размах растёт, кузов сужается. Три промаха, и смена окончена.', en: 'Evening at the building site: a crane swings a crate above a truck. Tap and the crate falls straight down. Catch the moment when it is over the bed: dead centre pays two points. Three crates and the truck leaves, the next one stops somewhere else. Swings get wider, beds get shorter. Three misses end the shift.' },
  start(s) { s.miss = 0; s.age = 0; s.lazy = 0; s.n = 0; s.ph = 0; s.sw = 0.3; s.w = 0.024; s.box = 0; s.wait = 0; s.back = 1; s.junk = []; this.truck(s); },
  truck(s) { const h = hard(s); s.n++; s.to = s.n === 1 ? 50 : rand(37, 63); s.bw = mix(36, 21, h); s.tx = -40; s.in = 0; s.got = []; s.wait = 0; },
  at: (s) => { const a = s.sw * sin(s.ph); return [PX + L * sin(a), PY - L * cos(a), a]; },
  step(s, hand) { s.age++; /* первые 11 секунд ошибки ничего не стоят */
    const h = hard(s); s.w += (mix(0.025, 0.05, h) - s.w) * 0.02; s.sw += (mix(0.36, 0.72, h) - s.sw) * 0.01; s.ph += s.w; if (s.back < 1) s.back = Math.min(1, s.back + 0.05);
    if (!s.in) { s.tx += (s.to - s.tx) * 0.07; if (s.to - s.tx < 0.3) s.in = 1; } else if (s.in === 2) { s.out += 0.05; s.tx += Math.min(3, s.out); if (s.tx > 150) this.truck(s); } else if (++s.wait > [500, 230, 150][s.lazy]) { s.miss += s.age > 660 ? 1 : 0; s.lazy = Math.min(2, s.lazy + 1); fx('hit', s.tx, BED + 8); s.in = 2; s.out = 0; if (s.miss > 2) s.dead = true; }
    for (const j of s.junk) { j.t--; j.vy -= 0.06; j.x += j.vx; j.y += j.vy; j.r += j.vx * 0.08; if (j.y < 52) { j.y = 52; j.vy = 0; j.vx *= 0.85; } } s.junk = s.junk.filter((j) => j.t > 0);
    if (hand.tap && !s.box && s.back === 1 && s.in === 1) { s.lazy = 0; const [x, y, a] = this.at(s); s.box = 1; s.bx = x; s.by = y - 9; s.bv = 0; s.ba = a; fx('jump', x, y); }
    if (s.box) { s.bv += 0.11; s.by -= s.bv; s.ba *= 0.9; const d = s.bx - s.tx, ok = Math.abs(d) < s.bw / 2 - 1.5, over = s.got.filter((g) => Math.abs(g - d) < 8.4).length, floor = ok && s.in === 1 ? BED + 6 + over * 0.01 : 52; if (s.by <= floor) { s.box = 0; s.back = 0; if (ok && s.in === 1) { const neat = Math.abs(d) < 3.2; s.got.push(Math.max(-s.bw / 2 + 5.5, Math.min(s.bw / 2 - 5.5, d))); s.wait = 0; s.score += neat ? 2 : 1; fx(neat ? 'coin' : 'land', s.bx, BED + 12, neat ? 2 : 1); if (s.got.length > 2) { s.in = 2; s.out = 0; fx('note', s.tx, BED + 20, 5); } } else { s.miss += s.age > 660 ? 1 : 0; fx('hit', s.bx, 54); for (const e of [-1, 1]) s.junk.push({ n: ++s.n + 1000, x: s.bx + e * 3, y: 54, vx: e * 0.6, vy: 1, r: 0, t: 70 }); if (s.miss > 2) s.dead = true; } } }
  },
  bot(s) { if (s.box || s.back < 1 || s.in !== 1) return false; const x = PX + L * sin(s.sw * sin(s.ph)), v = Math.abs(L * s.sw * cos(s.ph) * s.w); return Math.abs(x - s.tx) < 0.8 + v * 0.5 || s.wait > 200 && Math.abs(x - s.tx) < s.bw / 2 - 4; },
  crate(p, x, y, a) { p.box(x, y, 11.4, 11.4, 'dark', 1.6, a); p.box(x, y, 9.8, 9.8, 'a', 1, a); const c = cos(a), n = sin(a); p.box(x - n * 3.2, y + c * 3.2, 9.8, 1.2, 'a+dark30', 0, a); p.box(x + n * 3.2, y - c * 3.2, 9.8, 1.2, 'a+dark30', 0, a); p.box(x, y, 4.6, 2.6, 'paper', 1.3, a); },
  draw(s, p) {
    p.dot(24, 110, 12, 'paper'); for (const [x, w, h] of [[8, 26, 64], [34, 20, 42], [62, 24, 54], [88, 30, 78]]) { p.box(x, 46 + h / 2, w, h, 'b50+a20', 1.5); for (let i = -1; i < 2; i++) for (let j = 0; j < 4; j++) if (h - 10 - j * 13 > 14 && (i * 3 + j * 5 + x) % 4) p.box(x + i * w * 0.27, 46 + h - 9 - j * 13, 3.6, 5.6, 'paper20+a20', 0.8); }
    for (let i = 0; i < 3; i++) p.box(88, 122 + i * 7, 2, 7, 'b70+a20'); p.box(50, 12, 120, 70, 'b60+dark50'); p.box(50, 46.6, 120, 2.6, 'dark60+b30'); for (const x of [14, 50, 86]) p.box(x, 34, 16, 1.8, 'b50+dark20', 0.9);
    p.box(50, 145, 120, 6, 'dark80'); p.box(50, 145, 120, 1.4, 'b60+dark30'); p.box(50, 143, 20, 9, 'dark', 2); p.box(50, 141, 9, 5, 'a', 1.4);
    const x = s.tx, w = s.bw, y = BED; p.box(x + 4, 48.6, w + 30, 3, 'dark80', 1.5); for (const g of s.got) this.crate(p, x + g, y + 6.4, 0); if (s.box) this.crate(p, s.bx, s.by, s.ba);
    p.box(x + 3, y - 3.4, w + 26, 4, 'dark', 1); p.box(x, y - 0.6, w + 3, 3, 'paper', 1); p.box(x, y + 2, w + 3, 4, 'paper', 1); p.box(x, y + 1, w - 2, 1.4, 'dark20'); p.box(x - w / 2 - 1, y + 4, 2, 9, 'paper', 0.8); p.box(x + w / 2 + 1, y + 4, 2, 9, 'paper', 0.8); const k = x + w / 2 + 9.6; p.box(k, y + 5.4, 14, 19, 'b', 4); p.box(k + 2, y + 9, 8.6, 7, 'paper', 1.8); p.baton(k + 1.6, y + 8.6, 2.5, 0); p.box(k + 6.4, y - 1.4, 2.2, 3.4, 'a40', 1); for (const e of [x - w / 2 + 4, x - w / 2 + 14, k]) { p.dot(e, 53.6, 5, 'dark'); p.dot(e, 53.6, 2, 'b30'); }
    const [hx, hy, a] = this.at(s), c = cos(a), n = sin(a); p.line(PX, PY - 3, hx, hy, 1.1, 'dark'); if (!s.box && s.in === 1) p.box(hx, 47, 10, 1.6, 'a60+dark20', 0.8); p.box(hx, hy, 6, 4, 'dark', 1.6, a); if (!s.box) { const q = s.back, X = hx + n * 9, Y = hy - c * 9; if (q > 0.5) { p.line(hx, hy, X - c * 4.4, Y - n * 4.4 + 5, 0.9, 'dark'); p.line(hx, hy, X + c * 4.4, Y + n * 4.4 + 5, 0.9, 'dark'); this.crate(p, X, Y, a); } }
    for (const j of s.junk) { p.box(j.x, j.y, 7, 2, 'a', 0.6, j.r); p.box(j.x + 1, j.y + 2, 5, 1.6, 'a60', 0.6, -j.r); }
    p.box(86, 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
