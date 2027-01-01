// Мост поднят: тап поднимает и опускает мост. Машинам нужен опущенный, кораблям поднятый.
const hard = (s) => Math.min(1, s.score / 36), W = (y) => 5 + 0.341 * (128 - y), K = (y) => W(y) / 20; // ширина реки и рост корабля: дальше — меньше
game({
  id: 'most', lvl: 1, tag: 'tap', fam: 'gate',
  name: { ru: 'Мост поднят', en: 'Drawbridge' }, how: { ru: 'Тапни: мост вверх кораблю, вниз машине', en: 'Tap: bridge up for boats, down for cars' },
  ink: ['#f6f5ee', '#f2a02a', '#3d8fc2', '#20323f'], sky: ['a10', 'b20'], music: 'calm', goals: [3, 7, 12, 18, 26, 35, 46, 60],
  text: { ru: 'По реке плывут корабли, по дороге едут машины, а мост один. Тапни, чтобы его поднять или опустить: кораблю нужен проход, машине ровная дорога. Переключил в последний миг, получи лишнее очко. Кто трижды упёрся в мост, тот заканчивает смену.', en: 'Boats come down the river, cars come along the road, and there is only one bridge. Tap to raise or lower it: boats need the gap, cars need the deck. Switch at the last moment for an extra point. Three blocked travellers end your shift.' },
  start(s) { s.now = 0; s.want = 0; s.up = 0; s.a = []; s.n = 0; s.miss = 0; s.age = 0; s.jam = 0; s.free = 170; s.same = 0; s.last = 0; s.set = -99; this.plan(s); },
  plan(s) { // расписание: следующий подъезжает, когда предыдущий уже прошёл
    const h = hard(s); while (s.free < s.now + 460) {
      const k = s.n === 0 ? 1 : s.same > 1 || rand() < 0.66 ? 1 - s.last : s.last; s.same = k === s.last ? s.same + 1 : 0; const v = k ? mix(0.34, 0.78, h) : mix(0.55, 1.15, h); let go = 0; if (k) for (let y = 126; y > 95; y -= v * K(y)) go++; else go = Math.ceil(43 / v);
      const arr = Math.round(s.free + (k === s.last && s.n ? mix(70, 30, h) : mix(112, 38, h))); s.a.push({ n: ++s.n, k, v, arr, at: arr - go, x: k ? 50 : -16, y: k ? 126 : 93, in: 0, out: 0, c: Math.floor(rand(3)) }); s.free = arr + Math.round(k ? 26 / v : 62 / v); s.last = k;
    }
  },
  step(s, hand) { s.age++; /* первые 11 секунд ошибки ничего не стоят */
    if (hand.tap && !s.jam) { s.want = 1 - s.want; fx('land', 50, 84); } const busy = (k) => s.a.some((q) => q.k === k && q.in && !q.out);
    const was = s.up; if (s.want && !busy(0)) s.up = Math.min(1, s.up + 1 / 26); if (!s.want && !busy(1)) s.up = Math.max(0, s.up - 1 / 26); if (was !== s.up && (s.up === 0 || s.up === 1)) s.set = s.now;
    const fits = (k) => (k ? s.up > 0.9 : s.up < 0.1); if (!s.jam) { s.now++; this.plan(s); }
    for (const q of s.a) {
      if (q.at > s.now || s.jam && !q.in && q.n !== s.jam) continue;
      const near = q.k ? q.y <= 95 : q.x + 11 >= 27; if (near && !q.in) { if (!fits(q.k)) { if (!s.jam) { s.jam = q.n; s.want = q.k; s.miss += s.age > 660 ? 1 : 0; fx('hit', q.k ? 50 : 27, 92); if (s.miss > 2) s.dead = true; } continue; } q.in = 1; if (s.jam === q.n) s.jam = 0; else { const neat = s.now - s.set < 24; s.score += neat ? 2 : 1; fx(neat ? 'coin' : q.k ? 'note' : 'land', 50, 100, neat ? 2 : 1); } }
      if (q.k) { q.y -= q.v * K(q.y); if (q.y < 70) q.out = 1; } else { q.x += q.v; if (q.x - 11 > 72) q.out = 1; }
    }
    s.a = s.a.filter((q) => q.x < 116 && q.y > -60);
  },
  bot(s) { let w = null; for (const q of s.a) if (!q.in && q.at <= s.now && (!w || q.arr < w.arr)) w = q; return !!w && w.k !== s.want && !s.jam; },
  boat(p, q, me) {
    const k = K(q.y), x = q.x, y = q.y, c = ['dark', 'a', 'b+dark40'][q.c]; p.box(x, y - 0.6 * k, 22 * k, 3.4 * k, 'b30', 1.7 * k); p.line(x, y + 14 * k, x, y + 41 * k, 1.2 * k, 'dark'); p.shape([x + 1.2 * k, y + 39 * k, x + 1.2 * k, y + 17 * k, x + 11.5 * k, y + 17 * k], 'paper'); p.shape([x - 1.2 * k, y + 35 * k, x - 1.2 * k, y + 17 * k, x - 8.5 * k, y + 17 * k], 'a30');
    p.shape([x - 9.6 * k, y + 8 * k, x + 9.6 * k, y + 8 * k, x + 6.4 * k, y, x - 6.4 * k, y], c); p.box(x, y + 7.6 * k, 19.4 * k, 1.8 * k, 'paper', 0.8 * k); p.box(x, y + 12 * k, 10 * k, 8 * k, 'paper', 1.6 * k); p.box(x, y + 12.6 * k, 7.4 * k, 4 * k, 'dark', 1 * k); if (me) p.baton(x, y + 12.4 * k, 2.3 * k, 0);
  },
  car(p, x, y, c) { p.box(x + 1, y - 6, 22, 2, 'dark70', 1); p.box(x - 1, y + 4, 13.6, 8, c, 3.4); p.box(x, y - 1, 22, 7, c, 2.8); p.box(x - 4.2, y + 4, 5, 4.4, 'paper', 1.2); p.box(x + 2, y + 4, 5, 4.4, 'paper', 1.2); p.box(x + 10, y, 1.8, 2.6, 'paper', 0.8); for (const e of [-6.4, 6.4]) { p.dot(x + e, y - 4, 3, 'dark'); p.dot(x + e, y - 4, 1.2, 'paper'); } },
  draw(s, p) {
    const list = s.a.filter((q) => q.k && q.at <= s.now), me = list.find((q) => q.y > 40)?.n; p.dot(76, 146, 8, 'paper'); for (const [x, r] of [[2, 20], [28, 15], [70, 14], [97, 22]]) p.dot(x, 124, r, 'a30+b30');
    p.box(50, 54, 120, 148, 'a40+b20'); p.shape([44, 128, 56, 128, 112, -22, -12, -22], 'a50+dark20'); p.shape([45, 128, 55, 128, 106, -22, -6, -22], 'b60'); for (const [x, y] of [[9, 108], [20, 117], [90, 110], [80, 118], [8, 52], [93, 46]]) { const k = y > 100 ? 0.8 : 1.5; p.box(x, y - 4 * k, 1.6 * k, 5 * k, 'dark60'); p.dot(x, y + 2 * k, 5 * k, 'b60+a90'); p.dot(x - 1.4 * k, y + 3.4 * k, 2.6 * k, 'b40+a80'); }
    for (const e of [-1, 1]) { const x = 50 + e * 26; p.box(x, 92, 9, 52, 'paper'); p.box(x + 2.8, 92, 3.4, 52, 'dark10'); p.shape([x - 6.5, 117, x + 6.5, 117, x, 127], 'a+dark20'); p.box(x, 109, 3.4, 5, 'dark60', 1.7); p.box(50 + e * 20.6, 74, 4, 16, 'dark30'); }
    for (const q of list) if (q.y >= 84) this.boat(p, q, q.n === me);
    const t = s.up * 1.16; for (const e of [-1, 1]) { const x = 50 + e * 36; p.box(x + e * 6, 84, 44, 5, 'dark60'); p.box(x + e * 6, 80, 44, 4, 'dark30'); const hx = 50 + e * 20.5, cx = hx - e * cos(t) * 10.2, cy = 84 + sin(t) * 10.2; p.box(cx, cy, 20.6, 5, 'a', 1, -e * t); p.box(cx - e * sin(t) * 1.9, cy - cos(t) * 1.9, 20.6, 1.4, 'a+dark40', 0.5, -e * t); p.dot(hx, 83.6, 3, 'dark'); p.dot(hx, 83.6, 1.2, 'paper'); }
    for (const q of s.a) if (!q.k && q.at <= s.now) this.car(p, q.x, 93.4, ['b', 'dark60', 'b+dark30'][q.c]);
    for (const q of list) if (q.y < 84) this.boat(p, q, q.n === me);
    p.box(86, 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
