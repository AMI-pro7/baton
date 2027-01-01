// Труба: головоломка на время. Палец здесь указывает место, для этого touch: true | Pipe: a puzzle against time. The finger points at a place, that is touch: true
const W = 18, X = (c) => 14 + c * W, Y = (r) => 12 + r * W;
// куда ведёт кусок трубы: 0 вверх, 1 вправо, 2 вниз, 3 влево | where a piece leads: 0 up, 1 right, 2 down, 3 left
const ends = (t) => (t.bend ? [t.r, (t.r + 1) % 4] : [t.r, (t.r + 2) % 4]);
const DX = [0, 1, 0, -1], DY = [1, 0, -1, 0];
const at = (s, c, r) => (s.rows[r - s.low] || [])[c];
// сколько кусков впереди уже соединены | how many pieces ahead are already connected
function linked(s) {
  let c = s.c, r = s.r, out = s.out, n = 0;
  while (n < 9) {
    c += DX[out]; r += DY[out]; const t = at(s, c, r), from = (out + 2) % 4; if (!t || t.full) break;
    const e = ends(t); if (!e.includes(from)) break; out = e[0] === from ? e[1] : e[0]; n++;
  }
  return { n, c, r };
}
game({
  name: { ru: 'Труба', en: 'Mind the Pipe' },
  how: { ru: 'Тапай по трубам, веди воду вверх', en: 'Tap the pipes, lead the water up' },
  ink: ['#f7f0dd', '#ffc21a', '#1b6fd8', '#14213d'],
  sky: ['b20', 'b20'],
  touch: true,
  music: 'night',
  sight: 130,

  start(s) { s.rows = []; s.low = 0; s.head = 2; s.c = 2; s.r = -1; s.out = 0; s.p = 0; s.from = 2; s.cam = 0; },

  step(s, hand) {
    while (s.rows.length < 13) {
      // дорога наверх есть всегда, остальное — путаница | there is always a way up, the rest is a tangle
      const row = [], to = s.rows.length < 2 ? s.head : Math.floor(rand(5)), a = Math.min(s.head, to), b = Math.max(s.head, to);
      for (let c = 0; c < 5; c++) row.push({ bend: a === b || c < a || c > b ? (c === a ? false : rand() < 0.5) : c === a || c === b, r: Math.floor(rand(4)), full: 0, turn: 0 });
      s.head = to; s.rows.push(row);
    }
    if (hand.tap) {
      const c = Math.round((hand.x - 14) / W), r = Math.round((hand.y - 12) / W), t = at(s, c, r);
      if (t && !t.full) { t.r = (t.r + 1) % 4; t.turn = 1; fx('note', X(c), Y(r), 1 + linked(s).n); } else if (t) fx('hit', X(c), Y(r));
    }
    for (const row of s.rows) for (const t of row) t.turn *= 0.8;
    s.p += 1 / mix(92, 46, Math.min(1, s.score / 90));
    if (s.p >= 1) {
      const c = s.c + DX[s.out], r = s.r + DY[s.out], t = at(s, c, r), from = (s.out + 2) % 4;
      if (!t || t.full || !ends(t).includes(from)) { s.dead = true; fx('boom', X(s.c) + DX[s.out] * 9, Y(s.r) + DY[s.out] * 9); return; }
      const e = ends(t); t.full = 1; t.from = from; s.c = c; s.r = r; s.from = from; s.out = e[0] === from ? e[1] : e[0]; s.p = 0; s.score++;
      if (s.score % 10 === 0) fx('coin', X(c), Y(r), 1);
    }
    s.cam += (Math.max(0, Y(s.r) - 66) - s.cam) * 0.04;
    while (Y(s.low) < s.cam - 40) { s.rows.shift(); s.low++; }
  },

  // подсказки роботу: куда смотреть и что хорошо | hints for the robot: where to tap and what is good
  spots(s) { const e = linked(s), o = []; for (let r = e.r - 1; r <= e.r + 1; r++) for (let c = 0; c < 5; c++) if (Math.abs(c - e.c) < 2 && at(s, c, r) && !at(s, c, r).full) o.push([X(c), Y(r)]); return o; },
  good(s) { const e = linked(s); return e.n * 6 + e.r * 1.5; },

  draw(s, p) {
    s.rows.forEach((row, i) => row.forEach((t, c) => {
      const x = X(c), y = Y(i + s.low), e = ends(t), k = t.turn * 1.2, R = W / 2 - 0.4;
      p.box(x, y, W - 1.6, W - 1.6, 'b10', 2);
      for (const d of e) p.line(x, y, x + DX[d] * R, y + DY[d] * R, 8.6 - k, t.full ? 'dark' : 'b50');
      for (const d of e) p.line(x, y, x + DX[d] * R, y + DY[d] * R, 5 - k, t.full ? 'b' : 'paper');
      if (!t.full) return;
      if (s.c === c && s.r === i + s.low) {
        // вода ещё течёт по этому куску | the water is still running through this piece
        const o = e[0] === t.from ? e[1] : e[0], q = Math.max(0, s.p * 2 - 1);
        p.line(x + DX[o] * R * q, y + DY[o] * R * q, x + DX[o] * R, y + DY[o] * R, 5, 'paper'); if (s.p < 0.5) p.line(x + DX[t.from] * R * (1 - s.p * 2), y + DY[t.from] * R * (1 - s.p * 2), x, y, 5, 'paper');
      }
    }));
    p.line(50, -30, 50, 3, 9, 'dark'); p.line(50, -30, 50, 2, 5.4, 'b');
    const a = s.p < 0.5 ? s.from : s.out, q = Math.abs(s.p * 2 - 1) * (W / 2), x = X(s.c) + DX[a] * q, y = Y(s.r) + DY[a] * q;
    p.ring(x, y, 7.4 + sin(p.time * 8) * 0.8, 1.2, 'a+b40'); p.baton(x, y, 3.6, p.time * 1.4);
  },
});
