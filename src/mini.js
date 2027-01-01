// Маленькие свои игры: тот же простой язык, что у чужих (start, step, draw), но идут прямо на странице и несут своего робота.
import { adapt, spot } from './rules.js'; import { rnd, clamp } from './math.js';
const cut = (v) => clamp(Math.trunc(v), -44, 44);
// Робот автора говорит, что хочет сделать сейчас. Здесь это превращается в касания, а при k < 1 — в ошибки живого человека: запоздал, зазевался, промахнулся.
function robot(d) {
  const kind = d.touch ? (d.touch === 'move' ? 'move' : 'touch') : d.drag ? 'drag' : d.hold ? 'hold' : 'tap', rest = d.rest ?? 13;
  return (s, m, k = 1) => {
    const q = (m.q ??= { r: s.r ^ 0x1f3d5b79 }), e = 1 - k, u = (m.u ??= {}), late = () => (e > 0 ? Math.floor((rnd(q) + rnd(q)) * e * 11.5) : 0);
    if (m.z > 0) m.z--; else if (e > 0 && rnd(q) < e * 0.011) m.z = 12 + Math.floor(rnd(q) * 26); const nap = m.z > 0;
    if (kind === 'hold') { const v = nap ? m.v ?? 0 : d.bot(s.g, u) ? 1 : 0; if (v === (m.v ?? 0)) m.w = null; else { m.w ??= late(); if (m.w-- <= 0) { m.v = v; m.w = null; } } return { h: m.v ?? 0 }; }
    if (kind === 'drag') { let v = nap ? 0 : +d.bot(s.g, u) || 0; if (e > 0) { const w = (m.l ??= []); w.push(v); v = w.length > e * 17 ? w.shift() : 0; /* рука отстаёт от глаза */ m.p = (m.p ?? 0) + (rnd(q) - 0.5) * 0.5; m.p *= 0.93; } const w = clamp(v, -3, 3) * 4 * (1 - e * 0.5) + (m.p ?? 0) * e * 3 + (m.c ?? 0), x = cut(w); m.c = w - x; return { h: 1, dx: x }; }
    if (kind === 'move') { const v = nap ? null : d.bot(s.g, u); if (v) { const o = (m.o ??= [50, 60]), f = 4.5 * (1 - e * 0.6), a = v[0] - o[0], b = v[1] - o[1], l = Math.sqrt(a * a + b * b) || 1; o[0] += (a / l) * Math.min(l, f); o[1] += (b / l) * Math.min(l, f); return { h: 1, dx: spot(o[0], o[1] - (+s.g.cam || 0)) }; } return { h: 0 }; }
    if (m.h > 0) { m.h--; if (!m.h) m.n = kind === 'touch' ? rest + Math.floor((kind === 'touch' ? e : 0) * rnd(q) * 90) : 0; return { h: m.h > 0 ? 1 : 0 }; }
    if (m.w > 0) { if (--m.w > 0) return { h: 0 }; m.h = 3; return { h: 1, dx: m.to ?? 0 }; }
    if (m.n > 0) { m.n--; return { h: 0 }; } const v = nap ? null : d.bot(s.g, u); if (!v) return { h: 0 };
    m.to = kind === 'touch' ? spot(v[0] + (rnd(q) - 0.5) * e * 9, v[1] - (+s.g.cam || 0) + (rnd(q) - 0.5) * e * 9) : 0; const w = kind === 'touch' ? 0 : late(); if (w > 0) { m.w = w; return { h: 0 }; } m.h = 3; return { h: 1, dx: m.to };
  };
}
export const tagOf = (d) => d.tag ?? (d.touch ? 'think' : d.drag ? 'drag' : d.hold ? 'hold' : 'tap');
export function mini(d) { const G = adapt(d, d.id, 1); return { ...G, guest: 0, mini: 1, tag: tagOf(d), lvl: d.lvl ?? 1, fam: d.fam ?? d.id, goals: d.goals, text: d.text, near: Math.max(d.near ?? 0, 90), far: 520, hold: 260, each: 20, bot: robot(d) }; }
