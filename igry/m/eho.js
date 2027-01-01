// Эхо: гора выстукивает короткий ритм, повтори его тапами, пока батон бежит по нижней дорожке.
const hard = (s) => Math.min(1, s.score / 90), UP = 101, LOW = 65, X = (u) => 14 + u * 9;
const SETS = [[[0, 4], [0, 2, 4], [0, 4, 6]], [[0, 2, 4, 6], [0, 2, 6], [0, 3, 6], [2, 4, 6]], [[0, 2, 3, 4], [0, 3, 4, 6], [0, 1, 4], [0, 4, 5, 6]], [[0, 1, 2, 4, 6], [0, 2, 3, 5, 6], [0, 1, 3, 4, 6], [0, 3, 5, 6, 7]]];
const NOTE = [2, 4, 3, 5, 6, 4, 7, 5];
const next = (s) => { s.round++; const q = Math.min(3, Math.floor((s.round - 1) / 3)); s.p = rand(SETS[q]).slice(); s.hit = s.p.map(() => 0); s.bad = []; s.u = -1.6; s.ph = 0; s.v = 1 / mix(25, 15, hard(s)); s.win = mix(12, 8, hard(s)) * s.v; s.err = 0; s.hop = 0; s.i = 0; };
game({
  id: 'eho', lvl: 3, tag: 'tap', fam: 'echo',
  name: { ru: 'Эхо', en: 'Echo' }, how: { ru: 'Послушай ритм и повтори тапами', en: 'Hear the rhythm, tap it back' },
  ink: ['#f7f0e8', '#f26d5b', '#4f74bd', '#232a48'], sky: ['a20', 'b20'], music: 'calm', goals: [3, 9, 17, 28, 42, 58, 76, 98],
  text: { ru: 'Сначала гора выстукивает ритм на верхней дорожке. Потом батон бежит по нижней, и ты тапаешь в тех же местах. Первые разы места подсказаны кружками, дальше только память и слух. Весь ритм без ошибок даёт два очка сверху.', en: 'First the mountain taps out a rhythm on the upper line. Then the baton runs along the lower one and you tap in the same places. At first circles show you where, later only memory and hearing help. A flawless rhythm gives two extra points.' },
  start(s) { s.round = 0; s.miss = 0; s.score = 0; s.say = 0; next(s); },
  step(s, hand) {
    s.u += s.v; s.hop *= 0.9; s.say *= 0.93;
    if (s.ph === 0) { if (s.i < s.p.length && s.u >= s.p[s.i]) { fx('note', X(s.p[s.i]), UP, NOTE[s.p[s.i]]); s.i++; s.say = 1; } if (s.u > 8.2) { s.ph = 1; s.u = -1.6; } return; }
    if (s.ph === 2) { if (s.u > 1.6) next(s); return; }
    const miss = () => { s.err++; if (s.err === 1) { s.miss++; fx('hit', clamp(X(s.u), 10, 90), LOW); if (s.miss > 2) s.dead = true; } };
    if (hand.tap && s.u > -1) { s.hop = 1; let b = -1; s.p.forEach((t, i) => { if (!s.hit[i] && (b < 0 || Math.abs(t - s.u) < Math.abs(s.p[b] - s.u))) b = i; }); if (b >= 0 && Math.abs(s.p[b] - s.u) <= s.win) { s.hit[b] = 1; s.score++; fx('note', X(s.p[b]), LOW - 2, NOTE[s.p[b]]); } else if (s.bad.length < 6) { s.bad.push(s.u); miss(); } }
    s.p.forEach((t, i) => { if (!s.hit[i] && s.u > t + s.win) { s.hit[i] = 2; miss(); } });
    if (s.u > 8.2 || s.hit.every((h) => h) && s.u > s.p[s.p.length - 1] + 0.9) { if (!s.err) { s.score += 2; fx('coin', 50, 83, 2); } s.ph = 2; s.u = 0; }
  },
  bot(s) { if (s.ph !== 1) return false; const i = s.hit.findIndex((h) => !h); return i >= 0 && s.u + s.v >= s.p[i]; },
  draw(s, p) {
    // горы, эхо из верхушки
    p.dot(56, 138, 8, 'a40'); p.shape([30, 20, 82, 136, 134, 20], 'b30'); p.shape([75.3, 121, 82, 136, 88.7, 121, 85, 118, 79, 118], 'paper'); const k = s.ph ? 0 : s.say; for (const i of [0, 1]) if (k > 0.3) p.ring(27, 124, 20 + (1 - k) * 14 + i * 7, 1.4 * k, 'a50', 0.25, 0.1); p.shape([-34, 20, 26, 150, 86, 20], 'b50'); p.shape([20, 137, 26, 150, 32, 137, 29, 134.6, 23, 134.6], 'paper'); for (const e of [-4, 4]) p.dot(26 + e, 127, 1.5, 'dark'); p.box(26, 120.4, 5, 1.6 + k * 6, 'dark', 2.5); p.box(50, 6, 130, 66, 'b60'); p.dot(20, 22, 26, 'b60'); p.dot(76, 18, 32, 'b60'); for (const [x, y] of [[7, 38], [93, 41], [84, 36], [17, 35]]) { p.shape([x - 5, y, x + 5, y, x, y + 15], 'b+dark30'); p.box(x, y - 1.5, 1.6, 4, 'dark80'); }
    const call = s.ph === 0, ans = s.ph === 1, hint = s.round < 5, show = s.ph === 0 || s.round < 9 || s.ph === 2;
    for (const [y, on] of [[UP, call], [LOW, ans]]) { p.box(50, y - 1.4, 88, 21, 'dark20', 10); p.box(50, y, 88, 21, on ? 'paper' : 'b20', 10); p.box(50, y, 72, 1.6, on ? 'dark30' : 'b40', 0.8); for (const u of [0, 2, 4, 6]) p.box(X(u), y, 1.4, 5, on ? 'dark30' : 'b40', 0.7); }
    s.p.forEach((t, i) => { const past = s.ph > 0 || s.i > i, k = call && s.i === i + 1 ? s.say : 0; if (past && show) p.dot(X(t), UP, 5 + k * 2.6, call ? 'a' : 'a60'); if (s.hit[i] === 1) p.dot(X(t), LOW, 5.4, 'a'); else if (s.hit[i] === 2) { p.dot(X(t), LOW, 5, 'dark30'); } else if (hint && s.ph > 0) { p.dot(X(t), LOW, 5.4, 'a30'); p.ring(X(t), LOW, 5.4, 1.2, 'a'); } });
    for (const u of s.bad) for (const a of [0.785, -0.785]) p.box(X(u), LOW, 8, 1.8, 'dark', 0.9, a);
    const u = clamp(s.u, -0.9, 8.4); if (call) { p.box(X(u), UP, 1.8, 17, 'dark', 0.9); p.baton(X(-0.3), LOW + 14.5, 4.4, 1.57 + sin(p.time * 3) * 0.06); } else if (ans) { p.box(X(u), LOW, 1.8, 17, 'dark', 0.9); p.baton(X(u), LOW + 15 + s.hop * 4, 4.4, 1.57 - s.hop * 0.5); } else p.baton(X(8), LOW + 14.5 + (s.err ? 0 : Math.abs(sin(p.time * 7)) * 4), 4.4, 1.57);
    for (let i = 0; i < 3; i++) p.dot(81 + i * 7, 168, 2.6, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
