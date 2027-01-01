// Багет-мост: держи, и багет растёт. Отпусти — ляжет мостом | Baguette bridge: hold and it grows, let go and it falls across
game({
  name: { ru: 'Багет-мост', en: 'Baguette Bridge' },
  how: { ru: 'Держи — багет растёт. Отпусти — мост', en: 'Hold to grow the baguette. Let go to cross' },
  ink: ['#f3ecdd', '#ff8a1f', '#3a7bd5', '#1a1f3a'],
  sky: ['b', 'paper'],
  music: 'walk',

  start(s) {
    s.x = 22; s.len = 0; s.ang = 0; s.mode = 'wait'; s.goal = 0; s.clean = 0; s.slow = 0;
    s.roofs = [{ x: 14, w: 22 }];
  },

  step(s, hand) {
    while (s.roofs.length < 5) {
      const r = s.roofs[s.roofs.length - 1], hard = Math.min(1, s.score / 60);
      const w = rand(mix(20, 10, hard), mix(28, 17, hard));
      s.roofs.push({ x: r.x + r.w / 2 + rand(14, 46) + w / 2, w });
    }
    const a = s.roofs[0], b = s.roofs[1], edge = a.x + a.w / 2;
    if (s.mode === 'wait') {
      // ждать вечно нельзя: крыша проседает | you cannot wait forever: the roof sinks
      if (++s.slow > 420) { s.dead = true; return; }
      if (hand.tap) { s.mode = 'grow'; s.len = 2; }
    } else if (s.mode === 'grow') {
      s.len += 0.95; if (s.len > 92) hand.up = true;
      if (hand.up || !hand.down) { s.mode = 'fall'; fx('jump', edge, 70); }
    } else if (s.mode === 'fall') {
      s.ang += 0.02 + s.ang * 0.16;
      if (s.ang >= 1.5708) {
        s.ang = 1.5708; const end = edge + s.len, miss = Math.abs(end - b.x);
        s.ok = end > b.x - b.w / 2 && end < b.x + b.w / 2; s.mode = 'go'; s.goal = s.ok ? b.x + b.w / 2 - 5 : end;
        if (s.ok && miss < 2.6) { s.clean++; s.score += 1 + s.clean; fx('coin', b.x, 74, 1 + s.clean); } else { s.clean = 0; fx('land', end, 70); }
      }
    } else if (s.mode === 'go') {
      s.x += 1.5;
      if (s.x >= s.goal) { if (s.ok) { s.score++; s.mode = 'slide'; } else { s.mode = 'drop'; s.y = 0; } }
    } else if (s.mode === 'drop') {
      s.y += 2.4; s.ang += 0.05; if (s.y > 62) s.dead = true;
    } else {
      const d = Math.min(2.4, b.x - 14); for (const r of s.roofs) r.x -= d; s.x -= d;
      if (b.x <= 14.01) { s.roofs.shift(); s.len = 0; s.ang = 0; s.slow = 0; s.mode = 'wait'; }
    }
  },

  draw(s, p) {
    p.dot(76, 132, 15, 'a');
    for (let i = 0; i < 8; i++) p.box(i * 15, 42 + (i * 37) % 23, 13, 90, 'b50');
    const sink = s.mode === 'wait' ? s.slow * 0.012 : 0;
    s.roofs.forEach((r, i) => {
      const y = 66 - (i ? 0 : sink);
      p.box(r.x, y / 2 - 20, r.w, y + 40, 'dark', 1); p.box(r.x, y - 1, r.w + 3, 4.5, 'a', 1);
      for (let k = 0; k < 4; k++) for (let j = -1; j < 2; j += 2) p.box(r.x + j * r.w * 0.22, y - 12 - k * 12, r.w * 0.2, 5, (i + k + j) % 3 ? 'paper' : 'a', 0.5);
      if (i) p.box(r.x, y + 1.6, 5, 1.6, 'paper', 0.4);
    });
    if (s.len) {
      const e = s.roofs[0].x + s.roofs[0].w / 2, c = s.mode === 'slide' ? 1.5708 : s.ang, L = s.len / 2;
      p.edge = 0.8; p.box(e + sin(c) * L, 68 + cos(c) * L, 4.4, s.len, 'a', 2.2, -c); p.edge = 0;
      for (let i = 4; i < s.len - 2; i += 6) p.line(e + sin(c) * i - cos(c) * 1.4, 68 + cos(c) * i + sin(c) * 1.4, e + sin(c) * (i + 2) + cos(c) * 1.4, 68 + cos(c) * (i + 2) - sin(c) * 1.4, 0.8, 'paper');
    }
    p.baton(s.x, 75.5 - sink + (s.mode === 'go' || s.mode === 'slide' ? Math.abs(sin(p.time * 14)) * 1.6 : 0) - (s.mode === 'drop' ? s.y : 0), 4.6, s.mode === 'drop' ? s.y * 0.06 : 0);
  },
});
