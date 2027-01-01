// Повтори: четыре лягушки поют по очереди. Повтори их песню, каждый раз она на одну ноту длиннее.
const AT = [[27, 113], [73, 113], [27, 59], [73, 59]], INK = ['a', 'b+dark20', 'paper', 'a40'], beat = (s) => Math.floor(mix(40, 24, Math.min(1, s.song.length / 10)));
const play = (s, wait) => { s.mode = 0; s.i = 0; s.t = wait; s.k = 0; };
// робот иногда надолго путается: тогда зрителю хочется вмешаться и показать, как надо
const lost = (s, m, r) => { if (m.r !== r) { m.r = r; m.k = (m.k ?? -1) + 1; } return s.id % 5 < 2 && m.k > 3 + (s.id % 4); };
game({
  id: 'povtori', lvl: 1, tag: 'think', touch: true, fam: 'memory', rest: 20,
  name: { ru: 'Повтори', en: 'Frog Song' }, how: { ru: 'Послушай и повтори за лягушками', en: 'Listen, then repeat after the frogs' },
  ink: ['#f6f4d8', '#f4a63a', '#3f9f78', '#173b37'], sky: ['b40', 'b20'], music: 'calm', goals: [6, 10, 15, 21, 28, 36, 45, 55],
  text: { ru: 'Лягушки поют по одной, а ты запоминаешь, кто за кем. Потом тапай их в том же порядке. После каждого верного повтора в песне прибавляется ещё одна нота. Ошибся: лягушки споют ещё раз, но времени станет меньше.', en: 'The frogs sing one by one and you remember who follows whom. Then tap them in the same order. After every right repeat the song grows by one note. If you slip, the frogs sing it once more, but you lose some time.' },
  start(s) { s.id = Math.floor(rand(9999)); s.left = 1; s.v = [0.001, 0.001, 0.001, 0.001]; s.song = [Math.floor(rand(4))]; s.wob = 0.001; s.bad = 0; s.top = 0; play(s, 50); },
  step(s, hand) {
    for (let i = 0; i < 4; i++) s.v[i] = Math.max(0.001, s.v[i] * 0.93); s.wob *= 0.92; const sing = (i) => { s.v[i] = 1.001; fx('note', AT[i][0], AT[i][1] + 10, [1, 3, 5, 8][i]); };
    if (s.mode === 0) { if (--s.t > 0) return; if (s.i < s.song.length) { sing(s.song[s.i++]); s.t = beat(s); } else s.mode = 1; return; }
    s.left -= (1 + s.song.length / 5) / 780; if (s.left <= 0) { s.left = 0; s.dead = true; return; } if (!hand.tap || hand.y < 30 || hand.y > 142) return;
    const i = (hand.x < 50 ? 0 : 1) + (hand.y > 86 ? 0 : 2); if (i === s.song[s.k]) { sing(i); if (++s.k > s.top) { s.top = s.k; s.score++; } s.left = Math.min(1, s.left + 0.07); if (s.k === s.song.length) { fx('coin', 50, 86, 1); s.left = Math.min(1, s.left + 0.35); let q = Math.floor(rand(4)); if (q === s.song[s.k - 1] && rand() < 0.7) q = (q + 1) % 4; s.song.push(q); s.top = 0; play(s, 54); } }
    else { s.bad = i; s.wob = 1; s.left = Math.max(0, s.left - 0.25); fx('hit', AT[i][0], AT[i][1]); if (s.left <= 0) { s.dead = true; return; } play(s, 60); }
  },
  bot(s, m) { return s.mode === 1 ? AT[lost(s, m, s.song.length) && s.k > 1 ? (s.song[s.k] + 1) % 4 : s.song[s.k]] : null; },
  frog(p, x, y, c, v, t) {
    const b = 1 + v * 0.1, w = clamp(v, 0, 1); p.box(x, y - 9, 25, 9, 'b60+dark50', 4.5); for (const e of [-1, 1]) { p.box(x + e * 10.4, y - 7.4, 8, 6, 'dark', 3, e * 0.4); p.box(x + e * 10.4, y - 7.2, 6.6, 4.8, c, 2.4, e * 0.4); }
    p.edge = 0.7; p.dot(x - 6, y + 6.4 * b, 4.2, c); p.dot(x + 6, y + 6.4 * b, 4.2, c); p.box(x, y - 1.6, 22, 15 * b, c, 7); p.edge = 0; p.box(x, y + 1, 16, 7, c, 3); for (const e of [-6, 6]) { p.dot(x + e, y + 6.8 * b, 2.7, c === 'paper' ? 'b20' : 'paper'); p.dot(x + e, y + 6.8 * b, 1.4, 'dark'); }
    if (w > 0.12) { p.dot(x, y - 6.4, 3 + w * 4.4, 'dark'); p.dot(x, y - 6.4, 2.4 + w * 4.4, c === 'paper' ? 'a30' : 'paper'); p.box(x, y + 1, 7 + w * 3, 2 + w * 4, 'dark', 3); } else p.box(x, y + 0.4, 9, 1.2, 'dark', 0.6);
  },
  draw(s, p) {
    p.dot(20, 170, 50, 'b10'); p.dot(86, 20, 62, 'b50'); p.dot(6, 30, 40, 'b50'); for (const [x, h] of [[4, 60], [10, 44], [95, 54], [90, 38]]) { p.line(x, -10, x, h - 22, 1.2, 'b80+dark30'); p.box(x, h - 20, 3.4, 12, 'a50+b60+dark30', 1.7); }
    p.box(50, 148, 80, 4.6, 'paper', 2.3); p.box(10 + 40 * s.left, 148, 80 * s.left, 4.6, s.left < 0.25 ? 'a' : 'b+dark20', 2.3);
    for (let i = 0; i < 4; i++) { const [x, y] = AT[i], v = s.v[i]; if (v > 0.03) p.ring(x, y - 7, 20 + (1 - v) * 9, 1 + v, 'paper', 1); p.dot(x, y - 8, 20, 'b60+dark20'); p.dot(x, y - 7, 20, 'b70+a20'); for (const e of [0.5, 1.57, 2.6, 3.7, 5.7]) p.line(x, y - 7, x + cos(e) * 17, y - 7 + sin(e) * 17, 1, 'b80+a20'); this.frog(p, x + (s.bad === i ? sin(p.time * 30) * 2 * s.wob : 0), y - 1, INK[i], v); }
    p.dot(50, 85, 8.6, 'b60+dark20'); p.dot(50, 86, 8.4, s.mode ? 'a' : 'b70+a20'); p.baton(50, 87, 3.6, s.mode ? sin(p.time * 3) * 0.3 : 0);
  },
});
