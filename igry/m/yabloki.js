// Яблоки: веди корзину и лови яблоки. Три упавших — конец.
const hard = (s) => Math.min(1, s.score / 55);
game({
  id: 'yabloki', lvl: 1, drag: true, fam: 'catch',
  name: { ru: 'Яблоки', en: 'Apples' }, how: { ru: 'Веди корзину, лови яблоки', en: 'Slide the basket, catch the apples' },
  ink: ['#f5f1e3', '#e8503a', '#4f9d5d', '#2b2a26'], sky: ['b10', 'b20'], music: 'calm', goals: [5, 10, 16, 23, 31, 40, 50, 62],
  text: { ru: 'С яблони падают яблоки, а ты двигаешь корзину пальцем влево и вправо. Сначала яблоки падают по одному и медленно, потом чаще. Три яблока мимо корзины, и игра заканчивается.', en: 'Apples fall from the tree and you slide the basket left and right with your finger. At first they come one at a time and slowly, then faster. Drop three apples and the game is over.' },
  start(s) { s.x = 50; s.n = 0; s.lost = 0; s.t = 30; s.a = []; s.last = 50; },
  step(s, hand) {
    s.x = clamp(s.x + hand.dx, 12, 88);
    if (--s.t <= 0) { const far = mix(30, 76, hard(s)); s.last = clamp(s.last + rand(-far, far), 12, 88); s.a.push({ n: ++s.n, x: s.last, y: 142, v: 0, hang: 34 }); s.t = mix(96, 30, hard(s)); }
    for (const q of s.a) { if (q.hang > 0) { q.hang--; continue; } q.v = Math.min(q.v + 0.018, mix(0.9, 2.3, hard(s))); q.y -= q.v; if (!q.got && q.y < 46 && q.y > 38 && Math.abs(q.x - s.x) < 13) { q.got = 1; s.score++; fx('land', q.x, 46); } if (q.y < 20 && !q.got) { q.got = 2; s.lost++; fx('hit', q.x, 20); if (s.lost > 2) s.dead = true; } }
    s.a = s.a.filter((q) => q.got !== 1 && q.y > 16);
  },
  bot(s) { const q = s.a[0]; return q ? clamp(q.x - s.x, -2.4, 2.4) : 0; },
  draw(s, p) {
    p.box(50, 0, 120, 36, 'b50'); p.box(50, 17, 120, 3, 'b70'); p.box(50, 90, 9, 150, 'a40+b40'); for (const [x, y, r] of [[20, 150, 20], [50, 160, 24], [80, 150, 20], [34, 142, 15], [66, 142, 15], [6, 158, 16], [94, 158, 16]]) p.dot(x, y, r, 'b'); for (const [x, y, r] of [[24, 158, 10], [56, 168, 11], [84, 158, 9]]) p.dot(x, y, r, 'b70');
    for (const q of s.a) { const g = q.hang > 0 ? 1 - q.hang / 34 : 1; p.line(q.x, q.y + 4.6 * g, q.x + 1.6 * g, q.y + 7.4 * g, 1, 'dark'); p.dot(q.x, q.y, 5.4 * g, 'a'); p.dot(q.x - 1.8 * g, q.y + 1.8 * g, 1.3 * g, 'paper'); }
    p.box(s.x, 37, 27, 14, 'dark', 4); p.box(s.x, 37, 25, 12, 'a30+b20', 3); for (let i = -2; i < 3; i++) p.box(s.x + i * 5, 36, 1.2, 10, 'dark30'); p.box(s.x, 44, 29, 3.4, 'dark', 1.7); p.baton(s.x, 49, 3.4, 1.57);
    for (let i = 0; i < 3; i++) p.dot(40 + i * 10, 9, 2.8, i < s.lost ? 'dark' : 'paper');
  },
});
