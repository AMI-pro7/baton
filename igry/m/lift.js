// Лифт: держи — кабина едет вверх, отпусти — встаёт. Останови её вровень с этажом, где ждут.
const hard = (s) => Math.min(1, s.score / 60), H = 36;
game({
  id: 'lift', lvl: 1, tag: 'hold', hold: true, fam: 'stop',
  name: { ru: 'Лифт', en: 'Elevator' }, how: { ru: 'Держи: вверх. Отпусти вровень с этажом', en: 'Hold to rise, let go level with the floor' },
  ink: ['#fdf4ef', '#ea5f7f', '#8c9cd6', '#33304f'], sky: ['b20', 'a10'], music: 'bright', goals: [6, 12, 19, 28, 38, 50, 64, 80],
  text: { ru: 'Башня без конца, и на каждом этаже кто-то ждёт лифт. Держи палец, и кабина поднимается, отпусти, и она мягко встаёт. Надо остановиться вровень с освещённым этажом: попал точно, получи два очка. Не доехал, просто подтолкни ещё. Проехал мимо или заставил долго ждать, потерял попытку, их всего три.', en: 'An endless tower with somebody waiting on the way up. Hold and the cabin rises, let go and it stops softly. Stop level with the lit floor: a perfect stop pays two points. Too low? Just nudge it up. Overshoot or keep them waiting too long and you lose a try, and there are only three.' },
  start(s) { s.y = 0; s.v = 0; s.to = 2; s.miss = 0; s.age = 0; s.st = 0; s.wait = 0; s.door = 0; s.neat = 0; s.cam = -40; s.rod = 0; s.n = 1; s.calm = 560; },
  step(s, hand) { s.age++; /* первые 11 секунд ошибки ничего не стоят */
    const h = hard(s), goal = s.to * H; s.cam += (s.y - 52 - s.cam) * 0.09;
    if (s.st > 0) { s.door = Math.min(1, s.door + 0.08); s.y += (goal - s.y) * 0.2; if (--s.st === 0) { s.n++; s.to += rand() < 0.5 ? 1 : 2; s.wait = 0; s.rod = 0; s.calm = Math.round(mix(560, 300, h)); } return; } s.door = Math.max(0, s.door - 0.12);
    if (s.st < 0) { s.y += (Math.min(s.y, goal - 14) - s.y) * 0.1; if (++s.st === 0) { s.wait = 0; s.rod = 0; } return; }
    const top = mix(0.72, 2, h); if (hand.down) { s.v = Math.min(top, s.v + 0.035); s.rod = 1; } else { s.v *= 0.86; if (s.v < 0.03) s.v = 0; } s.y += s.v; s.wait++;
    const off = s.y - goal, tol = mix(9, 4, h); if (s.v === 0 && s.rod && Math.abs(off) <= tol) { s.neat = Math.abs(off) < tol * 0.32 ? 1 : 0; s.score += s.neat ? 2 : 1; fx(s.neat ? 'coin' : 'land', 58, s.y + 16, s.neat ? 2 : 1); s.st = 44; } else if (off > tol + 0.5 && (s.v === 0 || off > 15) || s.wait > s.calm) { s.miss += s.age > 660 ? 1 : 0; fx('hit', 34, s.y + 14); s.v = 0; s.st = -40; if (s.miss > 2) s.dead = true; }
  },
  bot(s) { return s.st === 0 && s.y + s.v * 6.9 < s.to * H - 2; },
  draw(s, p) {
    const f0 = Math.max(-2, Math.floor((p.bottom - 10) / H)), f1 = Math.ceil(p.top / H) + 1;    p.box(52, (p.top + p.bottom) / 2, 86, p.top - p.bottom + 20, 'b50', 0); p.box(33, (p.top + p.bottom) / 2, 30, p.top - p.bottom + 20, 'dark60+b20'); for (const x of [21, 45]) p.box(x, (p.top + p.bottom) / 2, 1.4, p.top - p.bottom + 20, 'dark30+b20');
    for (let f = f0; f <= f1; f++) { const y = f * H, on = f === s.to, k = ((f * 7) % 5 + 5) % 5; if (f < 0) { if (f === -1) { p.box(50, y - 40, 120, 148, 'b50+dark50'); p.box(50, y + 33.4, 120, 2.4, 'dark70+b20'); } continue; } p.box(71, y + 17, 42, 31, on ? 'paper' : 'b20', 1.5); if (k % 2) { p.box(83, y + 20, 11, 13, on ? 'b20' : 'b40', 1.2); p.box(83, y + 20, 1, 13, on ? 'paper' : 'b20'); } else { p.box(83, y + 23, 13, 8, on ? 'a30' : 'b30', 1); } if (k < 2) { p.box(86, y + 4, 5, 5, 'dark40', 1); p.dot(86, y + 9, 4, on ? 'b70' : 'b50'); p.dot(83.6, y + 11, 2.4, on ? 'b70' : 'b50'); } else if (k < 4) { p.box(85, y + 6, 12, 3, on ? 'a60' : 'b50', 1); p.box(85, y + 9, 12, 5, on ? 'a40' : 'b40', 1.6); } p.box(71, y - 0.2, 46, 4, on ? 'a' : 'dark50+b20', 1); p.num(55, y + 27, 5.4, f, on ? 'a' : 'b60'); }
    const walk = s.st > 0 ? 1 - s.st / 44 : 0, px = s.st > 0 ? Math.max(33, 68 - walk * 52) : 68, y = s.y; if (!(s.st > 0 && px < 46)) p.baton(px, s.to * H + 8.6 + (s.st > 0 ? Math.abs(sin(walk * 20)) * 1.4 : 0), 5, s.st > 0 ? 0.12 : sin(p.time * 2) * 0.07);
    p.box(33, y + 90, 1.4, 120, 'dark'); p.box(33, y + 16, 25, 33, 'dark', 3); p.box(33, y + 16, 21, 28, 'a30', 2); p.box(33, y + 27.4, 10, 2, 'paper', 1); if (s.st > 0 && px < 46) p.baton(px, y + 8.6, 5, 0); const d = (1 - s.door) * 10.4; for (const e of [-1, 1]) { const w = Math.max(1.4, d); p.box(33 + e * (10.5 - w / 2), y + 15, w, 26, 'a', 1); if (w > 6) p.box(33 + e * (10.5 - w / 2), y + 19, 3.6, 10, 'paper', 1.4); } p.box(33, y - 0.2, 25, 3.6, 'dark', 1.2);
    if (s.wait > 160 && s.st === 0) { const q = s.to * H + 25; p.dot(68, q, 5.6, 'a20'); p.ring(68, q, 5.6, 2, 'a', s.wait / s.calm); }
    const c = s.cam; p.box(86, c + 168, 23, 9, 'paper', 4.5); for (let i = 0; i < 3; i++) p.dot(79 + i * 7, c + 168, 2.5, i < 3 - s.miss ? 'a' : 'dark20');
  },
});
