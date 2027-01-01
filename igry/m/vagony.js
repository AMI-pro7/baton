// Вагоны: стрелка скорости ходит по дуге. Коснись в цветной зоне, и вагон мягко сцепится с поездом.
const hard = (s) => Math.min(1, s.score / 48), RAIL = 50, CX = 50, CY = 102, R = 33, A = (v) => 3.1416 * (1 - v);
game({
  id: 'vagony', lvl: 2, tag: 'tap', fam: 'couple',
  name: { ru: 'Вагоны', en: 'Couplings' }, how: { ru: 'Коснись, когда скорость в цветной зоне', en: 'Tap when the speed is in the colour zone' },
  ink: ['#f7f4ea', '#e9662c', '#5f8f8a', '#2c3238'], sky: ['b20', 'a10'], music: 'walk', goals: [5, 11, 19, 29, 41, 56, 74, 95],
  text: { ru: 'Вагон надо подкатить к поезду не слишком слабо и не слишком сильно. Стрелка бегает по шкале скорости: коснись, когда она в цветной зоне, и вагон пойдёт ровно так. Светлая середина даёт лишнее очко. Собрал пять вагонов, поезд уезжает с гудком и премией. Зона двигается и становится уже.', en: 'Roll the wagon to the train, not too gently and not too hard. The needle runs along the speed scale: tap while it is in the coloured zone and the wagon goes at that speed. The pale middle gives an extra point. Five wagons and the train leaves with a whistle and a bonus. The zone moves and gets narrower.' },
  start(s) { s.n = 0; s.miss = 0; s.ph = 0; s.lazy = 0; s.tr = [{ n: ++s.n, k: 4 }]; s.pan = 0; s.out = 0; s.age = 0; this.next(s); },
  next(s) { const h = hard(s); s.st = 0; s.t = 0; s.w = mix(0.17, 0.085, h); s.mid = s.n < 2 ? 0.5 : rand(0.2 + s.w / 2, 0.86 - s.w / 2); s.k = Math.floor(rand(4)); s.id = ++s.n; s.x = 0; s.v = 0; s.was = 0; s.wait = s.id < 3 ? 740 : [560, 240, 160][Math.min(2, s.lazy)]; },
  needle: (s, k = 0) => 0.5 + 0.5 * sin(s.ph + k * mix(0.028, 0.06, hard(s)) - 1.5708),
  // st: 0 ждём, 1 катится, 2 сцепился, 3 удар или не докатился, 4 поезд уезжает
  step(s, hand) {
    const h = hard(s), pay = ++s.age > 720 ? 1 : 0; if (s.pan > 0) s.pan = Math.max(0, s.pan - 1); s.t++;
    if (s.st === 0) { s.ph += mix(0.028, 0.06, h); if (hand.tap && s.t > 10) { s.was = this.needle(s); s.lazy = 0; const d = Math.abs(s.was - s.mid); s.ok = d < s.w ? (d < s.w * 0.36 ? 2 : 1) : 0; s.st = 1; s.t = 0; s.v = mix(0.35, 1.9, s.was); fx('jump', 78, RAIL + 8); } else if (--s.wait <= 0) { s.lazy++; s.miss++; fx('hit', 50, CY + 14); s.wait = [560, 240, 160][Math.min(2, s.lazy)]; if (s.miss > 2) s.dead = true; } return; }
    if (s.st === 1) { const low = !s.ok && s.was < s.mid; if (low) { s.v *= 0.965; if (s.v < 0.05) { s.v = 0; s.st = 3; s.t = 0; s.miss += pay; fx('hit', 66, RAIL + 10); if (s.miss > 2) s.dead = true; } } s.x = Math.min(28, s.x + s.v); if (low && s.x > 22) s.v *= 0.7; if (s.x >= 28) { s.t = 0; if (s.ok) { s.st = 2; s.score += s.ok; fx(s.ok > 1 ? 'coin' : 'land', 46, RAIL + 12, s.ok); } else { s.st = 3; s.v = -0.7; s.miss += pay; fx('hit', 46, RAIL + 12); if (s.miss > 2) s.dead = true; } } return; }
    if (s.st === 2) { if (s.t === 16) { s.tr.unshift({ n: s.id, k: s.k }); s.pan = 40; s.st = 5; s.t = 0; } return; }
    if (s.st === 5) { if (s.t > 38) { if (s.tr.length > 5) { s.st = 4; s.t = 0; s.score += 3; fx('coin', 40, RAIL + 30, 3); } else this.next(s); } return; }
    if (s.st === 4) { s.out += Math.min(3, s.t * 0.06); if (s.out > 130) { s.tr = [{ n: ++s.n, k: 4 }]; s.out = 0; s.pan = 40; this.next(s); } return; }
    s.x = Math.max(0, s.x + s.v); s.v *= 0.95; if (s.t > 44) this.next(s);
  },
  bot(s) { if (s.st || s.t < 12) return false; return Math.abs(this.needle(s, 1) - s.mid) < s.w * 0.3; },
  car(p, x, k, t) { const y = RAIL; p.box(x, y + 4, 32, 3.4, 'dark', 1); for (const e of [-17.6, 17.6]) p.box(x + e, y + 4, 4, 1.8, 'dark70', 0.8);
    if (k === 0) { p.box(x, y + 13, 31, 15, 'b', 1.6); p.box(x, y + 20.6, 33, 2.4, 'b+dark30', 1); for (let i = -2; i < 3; i++) p.box(x + i * 6, y + 12.6, 1.2, 12, 'b+dark30'); p.box(x, y + 13, 9, 12, 'b+dark20', 1); }
    if (k === 1) { p.box(x, y + 13.4, 32, 14, 'paper', 7); p.box(x, y + 13.4, 32, 3, 'a60'); p.box(x, y + 21.6, 7, 3, 'dark50', 1); for (const e of [-9, 9]) p.box(x + e, y + 13.4, 1.4, 14, 'dark20'); }
    if (k === 2) { for (const [e, r] of [[-9, 5], [-2, 6.4], [6, 5.6], [11, 4]]) p.dot(x + e, y + 15, r, 'dark60'); p.shape([x - 16, y + 16, x + 16, y + 16, x + 14, y + 5.6, x - 14, y + 5.6], 'a60+dark30'); p.box(x, y + 15.6, 33, 2, 'a60+dark50', 1); }
    if (k === 3) { p.box(x, y + 7, 32, 3, 'dark50'); for (const [e, c] of [[-10, 'a40'], [0, 'b60'], [10, 'paper']]) { p.box(x + e, y + 14, 9, 11, c, 1.4); p.box(x + e, y + 14, 1.4, 11, 'dark30'); } }
    if (k === 4) { p.box(x + 4, y + 12, 24, 11, 'a', 4); p.box(x - 9, y + 16, 13, 20, 'a', 2.4); p.box(x - 9, y + 26.6, 16, 2.6, 'dark', 1.2); p.box(x - 9, y + 19, 8.6, 8, 'b20', 1.6); p.baton(x - 9, y + 18, 2.6, 0); p.box(x + 10, y + 20.4, 4.4, 7, 'dark', 1); p.box(x + 10, y + 24, 6.4, 2, 'dark', 1); p.box(x + 3, y + 18.6, 5, 3.4, 'paper', 1.6); p.box(x + 4, y + 9, 23, 1.6, 'paper'); p.dot(x + 16, y + 13, 1.8, 'paper'); }
    for (const e of [-10, 10]) { p.dot(x + e, y + 1.4, 4, 'dark'); p.dot(x + e, y + 1.4, 1.7, 'paper'); p.line(x + e, y + 1.4, x + e + cos(t) * 3, y + 1.4 + sin(t) * 3, 0.8, 'paper'); } },
  draw(s, p) {
    p.dot(12, 62, 22, 'b30'); p.dot(46, 58, 26, 'b20'); p.dot(88, 60, 26, 'b30'); for (const [x, h] of [[6, 30], [93, 34]]) { p.box(x, 56 + h / 2, 20, h, 'paper', 1.6); p.shape([x - 12, 56 + h, x + 12, 56 + h, x, 64 + h], 'a50+dark20'); p.box(x, 62, 9, 12, 'b50', 1); } p.box(50, 50, 120, 9, 'b60+dark10'); p.box(50, 12, 120, 70, 'dark10+b20'); for (let i = 0; i < 12; i++) p.box(1 + i * 9, RAIL - 5, 4.6, 3.4, 'dark50+a20', 0.8); p.box(50, RAIL - 2.8, 130, 1.8, 'dark80'); for (const [x, y, r] of [[12, 24, 5], [30, 12, 7], [58, 26, 4], [76, 14, 6], [92, 28, 5]]) { p.dot(x, y, r, 'b40'); p.dot(x - 1, y + 1, r * 0.55, 'b20+paper20'); }
    for (const e of [-26, 26]) p.box(CX + e, 72, 3, 44, 'dark40'); p.ring(CX, CY, (R + 7) / 2, R + 7, 'paper', 0.5, 1.5708); p.box(CX, CY - 7, 80, 16, 'paper', 6); const w = s.w, m = s.mid; p.ring(CX, CY, R, 8, 'dark10', 0.5, 1.5708); p.ring(CX, CY, R, 8, 'a', w, 1.5708 - (m - w) * 3.1416); p.ring(CX, CY, R, 8, 'a40+paper20', w * 0.36, 1.5708 - (m - w * 0.36) * 3.1416); for (let i = 0; i < 11; i++) { const a = A(i / 10), k = i % 5 ? 2.4 : 4; p.line(CX + cos(a) * (R - 6), CY + sin(a) * (R - 6), CX + cos(a) * (R - 6 - k), CY + sin(a) * (R - 6 - k), 1, 'dark50'); }
    const v = s.st === 0 ? this.needle(s) : s.was, a = A(v), c = cos(a), q = sin(a); p.shape([CX - q * 2.4, CY + c * 2.4, CX + q * 2.4, CY - c * 2.4, CX + c * (R + 1), CY + q * (R + 1)], 'dark'); p.dot(CX, CY, 5, 'dark'); p.dot(CX, CY, 2, 'paper');
    for (let i = 0; i < 5; i++) { const on = i < s.tr.length - 1; p.box(CX - 16 + i * 8, CY - 10, 6.4, 4.4, on ? 'b' : 'dark10', 1); } if (s.st === 0 && s.wait < 250) { p.ring(CX, CY, 8.4, 2, 'a', s.wait / 250); }
    const pan = s.pan / 40, e = pan * pan * (3 - 2 * pan) * 35; s.tr.forEach((q, i) => { const x = 27 - i * 35.4 + e - s.out; if (x > -40 && x < 140) this.car(p, x, q.k, -(s.out - e) * 0.25); }); if (s.st < 2 || s.st === 2 || s.st === 3) { const x = 90.6 - s.x; this.car(p, x, s.k, s.x * 0.25); if (s.st === 0) { p.box(68, RAIL + 4, 7, 1.4, 'a50', 0.7); p.shape([65, RAIL + 7, 65, RAIL + 1, 61, RAIL + 4], 'a50'); } if (s.st === 2) p.ring(44.8, RAIL + 4, 3 + s.t * 0.4, 1.2, 'a'); }
    p.box(86, 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
