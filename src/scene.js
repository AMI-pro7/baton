// Сцена: показывает чужой заход, даёт его подхватить, пишет ваши касания, рисует искры и тряску.
import { GAMES } from './games/index.js';
import { copy, step, start, Tape, unpack, pack, clip as cut, cutSeed, KEY } from './core.js';
import { col, al, hsl, lerp, ink } from './gl.js';
import { clamp, mix } from './math.js'; import { FORMS, ROB } from './forms.js';
import { sound } from './audio.js'; import { spot, TALL } from './rules.js';
export const ROBOT = { id: 'robot', form: ROB, a: '#eaf3ff', b: '#8aa9d6', t: ['#9cc3ff', '#5b7fc4'] };
const DT = 1 / 60, still = matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// Картинка между двумя шагами игры: замедление выходит плавным. На сам ход не влияет.
// Кадр между двумя шагами. Всё, что меняется скачком (счёт, номер, новый предмет), держим прежним до самого шага: иначе картинка прыгает вперёд и замирает.
const KEEP = new Set(['P', 'L', 'note', 'bi', 'fe', 'gt', 'nr', 'sv', 'ct', 'nd', 'bad']); // номера и длины: между шагами дробными не бывают
function blend(a, b, k, top = null) {
  if (typeof b === 'number') return typeof a !== 'number' ? b : a === b || Math.abs(b - a) >= 9 ? a : a + (b - a) * k;
  if (Array.isArray(b)) { if (!Array.isArray(a)) return b; if (a.length === b.length) return a.map((x, i) => blend(x, b[i], k)); return a.map((x) => { const y = x?.n !== undefined && b.find((z) => z?.n === x.n && z.k === x.k); return y ? blend(x, y, k) : x; }); }
  if (b && typeof b === 'object') { if (!a || typeof a !== 'object') return b; if (!top && (a.n !== b.n || a.k !== b.k && b.w !== undefined && !b.v)) return a; const o = {}; for (const q in b) o[q] = !(q in a) || q === 'e' ? b[q] : INT.has(q) || KEEP.has(q) || top?.includes(q) ? a[q] : q === 'p' && top && typeof b.P === 'number' && b.p < a.p ? a.p + k : blend(a[q], b[q], k); return o; }
  return a;
}
// Мини-игры и чужие: имён полей не знаем. Целые числа держим (это счёт и номера), дробные ведём плавно, предметы узнаём по n.
function soft(a, b, k) {
  if (typeof b === 'number') return typeof a !== 'number' ? b : a === b || Number.isInteger(a) && Number.isInteger(b) || Math.abs(b - a) >= 9 ? a : a + (b - a) * k;
  if (Array.isArray(b)) { if (!Array.isArray(a)) return b; if (!a.length || typeof a[0] !== 'object' || a[0] === null) return a.length === b.length ? a.map((x, i) => soft(x, b[i], k)) : a; return a.map((x, i) => { const y = x?.n === undefined ? (a.length === b.length ? b[i] : null) : b[i]?.n === x.n ? b[i] : b.find((z) => z?.n === x.n); return y ? soft(x, y, k) : x; }); }
  if (b && typeof b === 'object') { if (!a || typeof a !== 'object') return b; const o = {}; for (const q in b) o[q] = q in a ? soft(a[q], b[q], k) : b[q]; return o; }
  return a;
}
const INT = new Set(['k', 'n', 'r', 'h', 'sc', 'dead', 'm', 'b', 'w', 'c', 'i', 'g', 'z', 'j', 'l', 'id', 'who', 'ph', 'hit', 'ax', 'd', 'cb']);
export class Scene {
  constructor(hooks = {}) { this.on = hooks; this.parts = []; this.v = { t: 0, f: 0, since: 9, skin: null, ripple: [], parts: [], trail: (g, w) => this.trail(g, w), hero: (g, x, y, r, a) => this.hero(g, x, y, r, a), ghost: (g, x, y) => this.ghostly(g, x, y), skid: (g, s) => this.skid(g, s) }; this.fx = { vig: 0.55, t: 0 }; }
  set skin(k) { this.sk = k; this.v.skin = { ...k, a: col(k.a), b: col(k.b) }; }
  // ---- чужой заход
  load(c, who = ROBOT, { lead = 330 } = {}) {
    this.G = GAMES[c.g]; if (!c.s) c = { ...c, s: start(this.G, c.q) }; this.c = c; this.log = unpack(c.i); this.whoSkin = who; this.lead = lead; this.reset(); return this;
  }
  // Уровень, вызов или заход без конца: пока ты не коснулся, его играет робот.
  open(G, state, goal = 0) { this.c = { g: G.id, s: state, i: '', R: 0, D: 1, sc: 0 }; this.G = G; this.log = []; this.lead = 0; this.whoSkin = ROBOT; this.reset(); this.at = copy(state); this.goal = goal; this.mode = 'demo'; this.wait = 0; this.bm = {}; this.reset = () => { this.s = copy(this.at); this.s.e = []; this.bm = {}; this.pts = []; this.prev = null; this.mode = 'demo'; this.wait = 0; this.fx.gray = 0; }; return this; }
  reset() { const c = this.c; this.mode = 'auto'; this.prev = null; this.skin = this.whoSkin; this.tape = new Tape(this.G, copy(c.s), this.log); this.s = this.tape.s; this.hist = []; this.at = null; this.acc = 0; this.pts = []; this.parts.length = 0; this.v.parts = []; this.v.ripple = []; this.v.since = 9; this.fx.gray = this.fx.rew = this.fx.fa = this.fx.split = 0; this.shake = 0; this.wait = 0; const go = Math.max(0, c.R - this.lead); while (this.tape.n < go && !this.s.dead) { this.tape.tick(); this.mark(); } this.s.e = []; this.cam = null; }
  mark() { const t = this.tape; if (t.n === this.c.R) this.at = copy(this.s); if (t.n % 4 === 0) { this.hist.push(copy(this.s)); if (this.hist.length > 130) this.hist.shift(); } const p = this.G.track?.(this.s); if (p) { this.pts.push(p[0], p[1]); if (this.pts.length > 110) this.pts.splice(0, 2); } }
  get danger() { return this.mode === 'auto' && this.tape.n >= this.c.R; }
  get live() { return this.mode === 'play'; }
  // ---- подхват
  take(skin, from = null) {
    const late = !from && (this.mode !== 'auto' || this.tape.n > this.c.R); const s = copy(from ?? (late ? this.at ?? this.c.s : this.s)); if (late && !from) this.fx.rew = 0.8;
    if (this.G.mini) { const at = late ? this.c.R : this.tape?.n ?? 0; if (!from) this.head = { q: this.c.q, log: this.log.filter((e) => e[0] <= at), n: at }; else if (from === this.card?.state || !this.head) this.head = { q: this.card?.L?.seed ?? this.card?.seed ?? this.c.q ?? 0, log: [], n: 0 }; } if (!from) this.src = this.c.k != null || this.card?.id ? { n: late ? this.c.R : this.tape.n } : null; this.pre = null; this.base = copy(s); this.mode = 'play'; this.s = s; s.e = []; this.n = 0; this.out = []; this.h = 0; this.dx = 0; this.q = []; this.pt = this.was = 0; this.first = true; this.ramp = this.G.calm ? 1 : 0; this.from = s.sc; this.acc = 0; this.skin = skin; this.fx.gray = 0; this.over = 0; this.v.since = 9; this.v.parts = []; this.wow = 0;
    const p = this.G.track?.(s); if (p && late) { this.pts = []; } this.fx.flash = col(skin.a); this.fx.fa = still ? 0.15 : 0.42; this.burst(...(this.heroAt ?? [50, 60]), 26, skin.a, 1.5); this.ring = { x: this.heroAt?.[0] ?? 50, y: this.heroAt?.[1] ?? 60, a: 0 }; this.fx.zoom = 0.07; sound.take();
  }
  press(x, y) { if (this.mode === 'play') { this.q.push(1); this.point(x, y); } } point(x, y) { if (this.G.point && x != null) { const z = this.G.zoom?.(this.H) ?? 1, V = this.H / z; this.pt = spot(50 + ((x - 0.5) * 100) / z, (1 - y) * V - (V - TALL) / 2); } } release() { if (this.mode === 'play') this.q.push(0); } move(dx) { if (this.mode === 'play') this.dx += (dx * 4) / (this.G.mini ? this.G.zoom(this.H ?? 196) : 1); }
  tick() {
    const s = this.s; let dx = 0, hand = 0; this.n++; const was = this.h; if (this.q.length) { const v = this.q.shift(); this.h = v; while (this.q.length > 3) this.q.shift(); }
    if (this.G.drag) { dx = clamp(Math.trunc(this.dx), -60, 60); this.dx -= dx; }
    if (this.G.point && this.h && this.pt && this.pt !== this.was) dx = this.was = this.pt;
    if (this.first) { this.first = false; hand = 1; this.G.hand?.(s); }
    if (hand || was !== this.h || dx) this.out.push([this.n, this.h, dx, hand]);
    step(this.G, s, this.h, dx); const p = this.G.track?.(s); if (p) { this.pts.push(p[0], p[1]); if (this.pts.length > 110) this.pts.splice(0, 2); }
  }
  // Ваш заход как клип: его можно отправить другу или на сервер.
  mine() { let log = this.out.slice(), base = this.base; if (log.at(-1)?.[0] !== this.n) log.push([this.n, this.h, 0, 0]); if (this.pre) { const o = this.pre; log = [...o.log, ...log.map(([t, ...z]) => [t + o.n, ...z])]; base = o.base; } const hd = this.head; return { base, log, src: this.src, pack: pack(log), clip: () => (this.G.mini && hd ? cutSeed(this.G, hd.q, [...hd.log, ...log.map(([t, ...z]) => [t + hd.n, ...z])]) : cut(this.G, base, log)) }; }
  update(dt) {
    dt = Math.min(dt, 0.05); const v = this.v, f = this.fx, k = (r) => Math.exp(-dt * r); v.t += dt; f.t = v.t; v.since += dt; f.split = (f.split ?? 0) * k(5); f.fa *= k(6.5); f.zoom = (f.zoom ?? 0) * k(5); this.shake = (this.shake ?? 0) * k(6); if (this.mode !== 'rew') f.rew *= k(7); /* толчок, а не дрожь: плавно и не больше двух точек экрана */ f.sx = still ? 0 : Math.sin(v.t * 30) * this.shake * 0.0032; f.sy = still ? 0 : Math.cos(v.t * 26) * this.shake * 0.0022; if (this.ring) { this.ring.a += dt * 1.7; if (this.ring.a > 1) this.ring = null; }
    let sp = 1;
    if (this.mode === 'auto') { const n = this.tape.n, { R, D } = this.c; if (n >= R) { sp = this.G.calm ? 0.7 : mix(0.8, 0.3, clamp((n - R) / Math.max(D - R - 6, 1), 0, 1)); } this.run(dt * sp, () => { this.prev = copy(this.s); this.tape.tick(); this.mark(); return this.tape.done && this.s.dead; }); if (this.s.dead) { this.mode = 'fell'; this.wait = 0; f.split = 1.4; this.shake = 1; this.on.fell?.(); } }
    else if (this.mode === 'demo') { if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) this.reset(); } else this.run(dt, () => { const s = this.s; this.prev = copy(s); const a = this.G.bot(s, this.bm, 0.98); step(this.G, s, a.h, a.dx ?? 0); const p = this.G.track?.(s); if (p) { this.pts.push(p[0], p[1]); if (this.pts.length > 110) this.pts.splice(0, 2); } if (s.dead || this.goal && s.sc >= this.goal) { this.wait = 0.9; if (s.dead) f.split = 1; return true; } return false; }); }
    else if (this.mode === 'fell') { this.wait += dt; f.gray = Math.min(0.55, f.gray + dt * 1.6); if (this.wait > 0.75) { this.mode = 'rew'; this.ri = this.hist.length - 1; sound.rewind(); f.rew = 1; this.on.rewind?.(); } }
    else if (this.mode === 'rew') { f.gray *= k(4); this.ri -= dt * 62; const i = Math.max(0, Math.floor(this.ri)), h = this.hist[i]; if (h) { this.s = h; const p = this.G.track?.(h); if (p) { while (this.pts.length > 4 && this.pts[this.pts.length - 1] > p[1]) this.pts.splice(-2); } } if (i <= 0 || (this.at && h && h.t <= this.at.t)) { this.mode = 'hold'; this.wait = 0; if (this.at) this.s = copy(this.at); this.on.hold?.(); } }
    else if (this.mode === 'hold') { this.wait += dt; if (this.wait > 6) { this.reset(); this.on.loop?.(); } }
    else if (this.mode === 'play') { this.ramp = Math.min(1, this.ramp + dt / 0.95); sp = mix(0.16, 1, this.ramp * this.ramp) * (this.pace ?? 1); this.run(dt * sp, () => { this.prev = copy(this.s); this.tick(); return this.s.dead; }); if (this.s.dead) { this.mode = 'end'; v.since = 0; f.split = 2.2; this.shake = 1.6; f.fa = 0.3; f.flash = [1, 1, 1]; this.wait = 0; this.on.end?.(this.s.sc - this.from); } }
    else if (this.mode === 'left') { /* ушёл листать: игра замерла */ }
    else if (this.mode === 'end') { this.wait += dt; f.gray = Math.min(0.7, f.gray + dt * 1.1); }
    for (const p of this.parts) { p.l -= dt * p.d; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= k(2.2); p.vy = p.vy * k(2.2) - (p.g ?? 0) * dt; } this.parts = this.parts.filter((p) => p.l > 0); for (const r of v.ripple) r.a += dt * 1.9; v.ripple = v.ripple.filter((r) => r.a < 1); for (const p of v.parts) { p.vy -= 160 * dt; p.y += p.vy * dt; p.a += dt * 0.9; p.x += p.vx * dt; p.z += p.vz * dt; } v.parts = v.parts.filter((p) => p.a < 1);
  }
  run(t, one) { this.acc += t; let g = 0; while (this.acc >= DT && g++ < 6) { this.acc -= DT; const end = one(); this.events(); if (end) { this.acc = 0; break; } } if (g > 5) this.acc = 0; this.v.f = this.s.dead ? 0 : clamp(this.acc / DT, 0, 1); }
  events() {
    const s = this.s; if (!s.e) s.e = []; const me = this.mode === 'play';
    for (const e of s.e) { let x = e.x, y = e.y; if (this.G.at) [x, y] = this.G.at(e, s); else if (this.G.id === 'tower') { x = 50 + (e.x - e.y) * 0.86; y = s.sc * 7 - (e.x + e.y) * 0.47; } else if (this.G.id === 'beat') { const H = this.H ?? 190; x = 50 + (e.x - 50); y = H * 0.3 + 3; }
      sound.event(this.G.id, e, me);
      if (e.k === 'dead') { this.burst(x, y, 60, this.sk.a, 2.4); this.burst(x, y, 30, '#ffffff', 1.5); }
      else if (e.k === 'gem') { this.burst(x, y, 14, '#ffd24d', 1); this.on.pop?.('+' + e.n, x, y, 'gem', me); }
      else if (e.k === 'near') { this.burst(x, y, 6, '#ffffff', 0.8); this.on.pop?.('near', x, y, 'near', me, e.n); }
      else if (e.k === 'land') { this.burst(x, y, 12, '#ffffff', 1); this.shake = Math.max(this.shake, 0.25); if (e.n > 1) this.on.pop?.('clean', x, y, 'good', me, e.n); }
      else if (e.k === 'skip') this.on.pop?.('skip', x, y, 'gem', me, e.n);
      else if (e.k === 'good') { if (this.G.id === 'tower') { const b = s.o.at(-1); this.v.ripple.push({ x: b.x, z: b.z, w: b.w, d: b.d, y: b.n - 1, n: e.n, a: 0 }); this.fx.zoom = Math.max(this.fx.zoom, 0.012); } else this.burst(x, y, 8, '#ffffff', 0.9); if (e.n > 1 || this.G.id === 'tower') this.on.pop?.('good', x, y, 'good', me, e.n); }
      else if (e.k === 'join') { this.burst(x, y, 9, '#ffd98a', 0.8); this.on.pop?.('join', x, y, 'good', me, e.n); }
      else if (e.k === 'save') { this.burst(x, y, 46, '#ffd24d', 2); this.fx.zoom = 0.035; this.fx.flash = [1, 0.85, 0.4]; this.fx.fa = Math.max(this.fx.fa, 0.16); this.on.pop?.('saved', x, y, 'gem', me, e.n); }
      else if (e.k === 'eyes') { this.shake = Math.max(this.shake, 0.5); this.fx.split = Math.max(this.fx.split, 0.5); }
      else if (e.k === 'count') this.fx.zoom = Math.max(this.fx.zoom, 0.006 * e.n);
      else if (e.k === 'stomp') { this.shake = Math.max(this.shake, 0.55); this.burst(x - 6, y - 6, 9, '#ffe6c2', 1.1); this.burst(x + 6, y - 6, 9, '#ffe6c2', 1.1); }
      else if (e.k === 'crash') { this.burst(x, y, 40, '#ffd24d', 2); this.fx.flash = [1, 1, 1]; this.fx.fa = 0.5; }
      else if (e.k === 'call') this.burst(x, y, 7, '#7be7ff', 0.8);
      else if (e.k === 'knock') { this.burst(x, y, 14, '#ffcf7a', 1.2); this.shake = Math.max(this.shake, 0.22); this.fx.zoom = Math.max(this.fx.zoom, 0.01); }
      else if (e.k === 'open') { this.burst(x, y, 40, '#bff3ff', 2); this.fx.zoom = 0.03; this.on.pop?.('open', x, y + 16, 'gem', me, e.n); }
      else if (e.k === 'crack') { this.shake = Math.max(this.shake, 0.9); this.fx.split = 1; this.on.pop?.('crack', x, y, 'near', me); }
      else if (e.k === 'hook') this.burst(x, y, 7, '#ffe08a', 0.7);
      else if (e.k === 'catch') { this.burst(x, y, 24, '#ff5a5f', 1.4); this.fx.zoom = Math.max(this.fx.zoom, 0.02); this.on.pop?.('catch', x, y, 'gem', me, e.n); }
      else if (e.k === 'grow') this.on.pop?.('grow', x, y, 'gem', me);
      else if (e.k === 'floor') { this.v.since = 0; this.shake = Math.max(this.shake, 0.18); }
      else if (e.k === 'cut') { const b = s.o.at(-1), ax = s.ax; if (b && e.n) { const on = s.dead ? s.ax : 1 - s.ax; this.v.parts.push({ x: e.x, z: e.y, w: on ? Math.max(e.n, 1) : b.w, d: on ? b.d : Math.max(e.n, 1), y: s.sc * 7, n: s.sc, a: 0, vy: 0, vx: 0, vz: 0 }); } else if (b) this.v.parts.push({ x: e.x, z: e.y, w: s.w, d: s.d, y: (s.sc + 1) * 7, n: s.sc + 1, a: 0, vy: 0, vx: 0, vz: 0 }); }
      else if (e.k === 'note') this.burst(x, y, 9, '#ffffff', 1.1);
      else if (e.k === 'merge') { this.burst(x, y, 10 + e.n * 3, ['#f2c46d', '#ff6f9c', '#4fcf8a', '#f58b3c', '#7d6bff', '#27b7e8', '#ffad1f', '#ef4463', '#c98a4a', '#ffd24d'][e.n] ?? '#fff', 0.8 + e.n * 0.16); this.shake = Math.max(this.shake, e.n * 0.09); if (e.n > 4) this.fx.zoom = 0.02; this.on.pop?.('+' + (e.n * (e.n + 1)) / 2, x, y, 'gem', me); }
      else if (e.k === 'combo' && e.n > 1) this.on.pop?.('combo', x, y + 9, 'good', me, e.n);
      else if (e.k === 'eat') { this.burst(x, y, 12, '#ffe9b8', 1); }
      else if (e.k === 'turn' && this.G.id === 'drift') this.burst(s.x - s.hx * 4, s.y - s.hy * 4, 5, '#ffffff', 0.5);
    } s.e.length = 0;
  }
  burst(x, y, n, c, p = 1) { if (this.parts.length > 340) return; const C = col(c); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (0.3 + Math.random()) * 34 * p; this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, d: 1.1 + Math.random() * 1.6, r: 0.4 + Math.random() * 0.85, c: C, g: 30 }); } }
  trail(g, w) { const p = this.pts, n = p.length / 2; if (n < 3) return; const A = col(this.sk.t[0]), B = col(this.sk.t[1]), rb = this.sk.rainbow; for (let i = 1; i < n; i++) { const k = i / n, c = rb ? hsl(i * 9 + this.v.t * 160, 1, 0.64) : lerp(B, A, k); g.line(p[i * 2 - 2], p[i * 2 - 1], p[i * 2], p[i * 2 + 1], w * k * k, al(c, k * 0.9), 0.3 * k * k, 4); } }
  ghostly(g, x, y) { this.gh ??= []; this.gh.push(x, y); if (this.gh.length > 24) this.gh.splice(0, 2); const A = col(this.sk.t[0]); for (let i = 0; i < this.gh.length / 2; i++) g.dot(this.gh[i * 2], this.gh[i * 2 + 1], 3 * (i / 12), al(A, 0.25 * (i / 12)), 0.1, 4); }
  skid(g, s) { const p = this.pts; for (let i = 2; i < p.length / 2; i++) { const dx = p[i * 2] - p[i * 2 - 2], dy = p[i * 2 + 1] - p[i * 2 - 1], l = Math.hypot(dx, dy) || 1, k = i / (p.length / 2); for (const e of [-1.5, 1.5]) { const ox = (-dy / l) * e, oy = (dx / l) * e; g.line(p[i * 2 - 2] + ox, p[i * 2 - 1] + oy, p[i * 2] + ox, p[i * 2 + 1] + oy, 0.7, al(col(this.sk.t[0]), 0.5 * k), 0.12 * k, 2.5); } } }
  // Герой — сам батон: тёплый ваш или серебристый робота.
  hero(g, x, y, r, a) {
    if (this.s.dead && !['beat', 'giant', 'lights', 'freeze'].includes(this.G.id)) return; this.heroAt = [x, y]; if (a == null) { if (this.G.id === 'beat') a = this.v.t * -5; else { const p = this.pts, n = p.length; a = n > 7 ? Math.atan2(p[n - 1] - p[n - 7], p[n - 2] - p[n - 8]) - Math.PI / 2 : 0; } }
    const k = this.sk, cs = Math.cos(a), sn = Math.sin(a), F = k.form ?? FORMS[k.id] ?? FORMS[0]; const one = ([t, x0, y0, ...z], g0, c) => { const X = x + (x0 * cs - y0 * sn) * r, Y = y + (x0 * sn + y0 * cs) * r, m = (i) => c ?? ink(i[0], i[1], i[2]); if (t === 'b') g.box(X, Y, (z[0] + g0 * 2) * r, (z[1] + g0 * 2) * r, (z[2] + g0) * r, m(z[4]), a + z[3]); else if (t === 'd') g.dot(X, Y, (z[0] + g0) * r, m(z[1])); else g.star(X, Y, z[0] * r * 1.1, z[1], m(z[2]), a + 1.57); };
    const dark = F[0][0] === 'b' && F[0][7][2] > 0.9 || F[0][0] === 'd' && F[0][4][2] > 0.9; if (dark) one(F[0], 0.4, ink(0, 0, 1)); one(F[0], 0.24, dark ? ink(0, 0, 0) : ink(0, 0, 1)); for (const f of F) one(f, 0);
  }
  draw(g, off = 0, clear = true) {
    const G = this.G, v = this.v, move = (this.mode === 'auto' || this.mode === 'play' || this.mode === 'demo') && this.prev && !this.s.dead && this.prev.t === this.s.t - 1, s = !move ? this.s : G.mini || G.guest ? { ...this.s, g: soft(this.prev.g, this.s.g, v.f) } : blend(this.prev, this.s, v.f, G.keep ?? []); if (move) v.f = 0; v.pts = this.pts; this.H = (g.h / g.w) * 100; v.cy = this.cam = G.cam(s, this.H); g.inks(G.ink); g.begin(v.cy, 0, G.zoom?.(this.H) ?? 1); const I = G.ink; g.sky(I.low, I.high, I.lo, I.hi); G.look(s, g, v);
    for (const p of this.parts) g.dot(p.x, p.y, p.r * p.l, al(p.c, p.l), 0.4 * p.l, 1.6); if (this.ring) { const z = this.ring; g.ring(this.heroAt?.[0] ?? z.x, this.heroAt?.[1] ?? z.y, 4 + z.a * 70, 2.4 * (1 - z.a), al(col(this.sk.a), 1 - z.a), 0.5 * (1 - z.a), 6); }
    g.fx = this.fx; g.show(off, clear);
  }
  px(x, y) { const H = this.H ?? 190, z = this.G.zoom?.(H) ?? 1; return [50 + (x - 50) * z, 100 - (((y - (this.cam ?? 0)) * z) / H) * 100 - 45 * (1 - z)]; }
}
