// Простой язык для чужих игр: один файл, три функции — start, step, draw. Здесь он превращается во внутренний вид.
import { rnd, dsin, dcos, clamp, mix, PI, TAU } from './math.js'; import { say } from './core.js'; import { ink } from './gl.js';
// место пальца одним числом: так оно ложится в запись касаний
export const spot = (x, y) => 1 + clamp(Math.round(x), 0, 100) + 128 * clamp(Math.round(y) + 20, 0, 255);
export const SIDE = 100, TALL = 180, MUSIC = ['calm', 'walk', 'drive', 'night', 'dance', 'bright', 'run', 'space', 'march', 'chase', 'kitchen'];
const SONGS = { calm: 'freeze', walk: 'giant', drive: 'lights', night: 'knock', dance: 'swift', run: 'wave', space: 'orbit', march: 'tower', bright: 'bakery', chase: 'drift', kitchen: 'bakery' };
let now = null, hero = [50, 60]; const hex = /^#[0-9a-f]{6}$/i, INK = ['#f4f1e4', '#ff5a1f', '#1f6fe0', '#141414'];
export class Oops extends Error { constructor(k, a = '') { super(k); this.k = k; this.a = String(a).slice(0, 120); } }
// Счёт у всех телефонов должен сойтись до последнего знака: случайность берётся из состояния игры, а синус и прочее — свои.
const atan = (x) => { if (x < 0) return -atan(-x); if (x > 1) return PI / 2 - atan(1 / x); if (x > 0.4142135623730951) return PI / 4 + atan((x - 1) / (x + 1)); const y = x * x; let s = 0; for (let i = 23; i > 0; i -= 2) s = 1 / i - y * s; return x * s; };
const atan2 = (y, x) => (x > 0 ? atan(y / x) : x < 0 ? (y < 0 ? atan(y / x) - PI : atan(y / x) + PI) : y > 0 ? PI / 2 : y < 0 ? -PI / 2 : 0);
const exp = (x) => { const n = Math.round(x / 0.6931471805599453), r = x - n * 0.6931471805599453; let s = 1; for (let i = 14; i > 0; i--) s = 1 + (r * s) / i; for (let i = Math.abs(n); i > 0; i--) s = n > 0 ? s * 2 : s / 2; return Math.abs(n) > 1100 ? (n > 0 ? Infinity : 0) : s; };
const log = (x) => { if (!(x > 0)) return x === 0 ? -Infinity : NaN; let n = 0; while (x > 1.5 && n < 1100) { x /= 2; n++; } while (x < 0.75 && n > -1100) { x *= 2; n--; } const z = (x - 1) / (x + 1), y = z * z; let s = 0; for (let i = 31; i > 0; i -= 2) s = 1 / i + y * s; return 2 * z * s + n * 0.6931471805599453; };
const pow = (x, y) => { if (Number.isInteger(y) && Math.abs(y) < 65) { let s = 1; for (let i = Math.abs(y); i > 0; i--) s *= x; return y < 0 ? 1 / s : s; } return x < 0 ? NaN : x === 0 ? (y > 0 ? 0 : Infinity) : y === 0.5 ? Math.sqrt(x) : exp(y * log(x)); };
export const rand = (a, b) => { const r = now ? rnd(now) : 0.5; return Array.isArray(a) ? a[Math.floor(r * a.length)] : a === undefined ? r : b === undefined ? r * a : a + (b - a) * r; };
const KINDS = { jump: 'jump', land: 'land', coin: 'gem', near: 'near', hit: 'knock', eat: 'eat', note: 'note', boom: 'crash' };
export const TOOLS = { rand, sin: dsin, cos: dcos, clamp, mix, atan2, dist: (x, y) => Math.sqrt(x * x + y * y), fx: (k, x = hero[0], y = hero[1], n = 1) => { if (now?.e && Object.hasOwn(KINDS, k)) say(now, KINDS[k], +x || 0, +y || 0, clamp(Math.round(+n || 1), 1, 99)); } };
// Ставится один раз внутри коробки, до чужого кода.
export function seal(g) { const M = g.Math; Object.assign(M, { random: () => rand(), sin: dsin, cos: dcos, tan: (x) => dsin(x) / dcos(x), atan, atan2, exp, log, pow, hypot: (...a) => Math.sqrt(a.reduce((s, v) => s + v * v, 0)) }); Object.assign(g, TOOLS); }
// Состояние — только простые данные: робот копирует его сотни раз в секунду.
export function plain(v, path = 's', n = { n: 0 }) {
  if (++n.n > 5000) throw new Oops('big', path); if (typeof v === 'number') { if (!Number.isFinite(v)) throw new Oops('nan', path); return; } if (v == null || typeof v === 'boolean' || typeof v === 'string' && v.length < 200) return;
  if (Array.isArray(v)) { v.forEach((x, i) => plain(x, `${path}[${i}]`, n)); return; } if (typeof v === 'object' && (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null)) { for (const k in v) plain(v[k], `${path}.${k}`, n); return; } throw new Oops('type', path);
}
const inks = new Map(), BASE = { a: [1, 0, 0], b: [0, 1, 0], dark: [0, 0, 1], paper: [0, 0, 0] };
export function paint(c = 'dark') { let v = inks.get(c); if (v) return v; const o = [0, 0, 0]; for (const p of String(c).split('+')) { const m = /^(a|b|dark|paper)(\d{1,3})?$/.exec(p.trim()); if (!m) throw new Oops('ink', c); const k = m[2] ? Math.min(100, +m[2]) / 100 : 1; for (let i = 0; i < 3; i++) o[i] = Math.min(1, o[i] + BASE[m[1]][i] * k); } inks.set(c, (v = ink(...o))); return v; }
const D = ink(0, 0, 1), F = (v, d = 0) => (Number.isFinite(+v) ? clamp(+v, -9999, 9999) : d);
const arc = (x, y, r, R, a, b, n = 7) => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [x + Math.cos(t) * r, y + Math.sin(t) * R]; }).flat(), Q = PI / 2;
const DIGIT = { 0: [arc(0.5, 0.5, 0.5, 0.5, 0, TAU, 14)], 1: [[0.12, 0.78, 0.58, 1, 0.58, 0]], 2: [[...arc(0.5, 0.7, 0.48, 0.3, PI * 0.95, -0.35, 8), 0.02, 0, 1, 0]], 3: [arc(0.46, 0.76, 0.46, 0.24, PI * 0.9, -Q, 8), arc(0.46, 0.27, 0.52, 0.27, Q, -PI * 0.9, 9)], 4: [[0.72, 0, 0.72, 1, 0, 0.3, 1, 0.3]], 5: [[0.92, 1, 0.14, 1, 0.08, 0.55, ...arc(0.46, 0.32, 0.5, 0.32, Q * 1.2, -PI * 0.85, 9)]], 6: [arc(0.5, 0.31, 0.48, 0.31, 0, TAU, 12), [0.03, 0.36, 0.2, 0.74, 0.62, 1]], 7: [[0, 1, 1, 1, 0.36, 0]], 8: [arc(0.5, 0.76, 0.42, 0.24, 0, TAU, 12), arc(0.5, 0.27, 0.5, 0.27, 0, TAU, 12)], 9: [arc(0.5, 0.69, 0.48, 0.31, 0, TAU, 12), [0.97, 0.64, 0.8, 0.26, 0.38, 0]], '+': [[0.5, 0.2, 0.5, 0.8], [0, 0.5, 1, 0.5]], '-': [[0.05, 0.5, 0.95, 0.5]], '=': [[0, 0.36, 1, 0.36], [0, 0.66, 1, 0.66]], '?': [[...arc(0.5, 0.74, 0.46, 0.26, PI * 0.95, -Q * 0.9, 8), 0.5, 0.28], [0.5, 0.02, 0.5, 0.03]], x: [[0.08, 0.24, 0.92, 0.76], [0.08, 0.76, 0.92, 0.24]], ':': [[0.5, 0.26, 0.5, 0.27], [0.5, 0.72, 0.5, 0.73]], '>': [[0.1, 0.16, 0.9, 0.5, 0.1, 0.84]], '<': [[0.9, 0.16, 0.1, 0.5, 0.9, 0.84]], '.': [[0.5, 0.02, 0.5, 0.03]] };
class Brush {
  edge = 0;
  box(x, y, w, h, c, round = 0, a = 0) { const e = this.edge, g = this.g; w = Math.abs(F(w)); h = Math.abs(F(h)); if (e) g.box(F(x), F(y), w + e * 2, h + e * 2, F(round) + e, D, F(a)); g.box(F(x), F(y), w, h, F(round), paint(c), F(a)); }
  dot(x, y, r, c) { const e = this.edge; r = Math.abs(F(r)); if (e) this.g.dot(F(x), F(y), r + e, D); this.g.dot(F(x), F(y), r, paint(c)); }
  ring(x, y, r, w, c, part = 1, a = 0) { this.g.ring(F(x), F(y), Math.abs(F(r)), Math.abs(F(w)), paint(c), 0, 0, clamp(F(part, 1), 0, 1), F(a)); }
  line(x0, y0, x1, y1, w, c) { const e = this.edge; w = Math.abs(F(w)); if (e) this.g.line(F(x0), F(y0), F(x1), F(y1), w + e * 2, D); this.g.line(F(x0), F(y0), F(x1), F(y1), w, paint(c)); }
  star(x, y, r, n, c, a = 0) { const e = this.edge; r = Math.abs(F(r)); n = clamp(Math.round(F(n, 5)), 3, 24); if (e) this.g.star(F(x), F(y), r + e * 1.3, n, D, F(a)); this.g.star(F(x), F(y), r, n, paint(c), F(a)); }
  shape(p, c) { if (!Array.isArray(p) || p.length < 6 || p.length > 128) throw new Oops('shape'); const k = paint(c), q = p.map((v) => F(v)), n = q.length >> 1; for (let i = 1; i < n - 1; i += 2) { const j = Math.min(i + 2, n - 1); this.g.quad(q[0], q[1], q[i * 2], q[i * 2 + 1], q[i * 2 + 2], q[i * 2 + 3], q[j * 2], q[j * 2 + 1], k); } }
  // Число на поле: цифры из гладких штрихов. h — высота, середина в (x, y) | a number drawn with smooth strokes
  num(x, y, h, v, c = 'dark') { v = String(v ?? '').slice(0, 12); h = Math.abs(F(h)); const w = h * 0.58, s = h * 0.24, t = h * 0.17; let X = F(x) - (v.length * w + (v.length - 1) * s) / 2, Y = F(y) - h / 2; const C = paint(c); for (const q of v) { for (const l of DIGIT[q] ?? []) for (let i = 2; i < l.length; i += 2) this.g.line(X + l[i - 2] * w, Y + l[i - 1] * h, X + l[i] * w, Y + l[i + 1] * h, t, C); X += w + s; } }
  baton(x, y, r = 4, a = 0) { hero = [F(x), F(y)]; this.v.hero(this.g, hero[0], hero[1], clamp(F(r, 4), 1, 30), F(a)); }
}
const two = (v, n, d) => { const f = (x) => String(x ?? '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n); const o = v && typeof v === 'object' ? { ru: f(v.ru ?? v.en), en: f(v.en ?? v.ru) } : { ru: f(v), en: f(v) }; return { ru: o.ru || d, en: o.en || d }; };
// Низкий экран (телефон с панелями браузера, окно на компьютере): свои маленькие игры чуть отодвигаются, чтобы счёт, жизни и кнопка паузы не закрывали поле. Чужие идут как есть.
const far1 = (H) => clamp(H / 196, 0.77, 1);
export function adapt(d, id = 'own', own = 0) {
  const zoom = own ? far1 : () => 1;
  if (!d || typeof d !== 'object') throw new Oops('nogame'); for (const k of ['start', 'step', 'draw']) if (typeof d[k] !== 'function') throw new Oops('nofn', k);
  const c = Array.isArray(d.ink) ? d.ink : [], [paper, a, b, dark] = INK.map((x, i) => (hex.test(c[i]) ? c[i].toLowerCase() : x)), sky = Array.isArray(d.sky) ? d.sky.map((x) => paint(x)) : [paint('paper'), paint('paper')], brush = new Brush(), hand = { down: false, tap: false, up: false, dx: 0, x: 50, y: 90 };
  return {
    id, guest: 1, drag: d.drag ? 1 : 0, point: d.touch ? 1 : 0, rub: d.touch === 'move' ? 1 : 0, sight: d.touch ? clamp(F(d.sight, 130), 60, 260) : clamp(F(d.sight, 100), 60, 260), spots: typeof d.spots === 'function' ? (s) => { now = s; const o = d.spots(s.g); now = null; return Array.isArray(o) ? o.slice(0, 24).map((q) => spot(F(q[0], 50), F(q[1], 90) - F(s.g.cam))) : []; } : null, worth: typeof d.good === 'function' ? (s) => { now = s; const v = F(d.good(s.g)); now = null; return v; } : null, near: clamp(F(d.near, 45), 30, 120), far: 420, hold: 300, lv: (s) => clamp(s.t / 3600, 0, 1), name: two(d.name, 22, 'Baton'), how: two(d.how, 60, '…'), music: MUSIC.includes(d.music) ? SONGS[d.music] : 'orbit',
    ink: { paper, a, b, dark, low: sky[0], high: sky[1] ?? sky[0] },
    init(s) { now = s; s.pt = 0; s.g = { score: 0, dead: false, cam: 0 }; d.start(s.g); plain(s.g); now = null; },
    step(s, h, tap, dx, up) { now = s; hand.down = !!h; hand.tap = !!tap; hand.up = !!up; if (d.touch) { if (dx) s.pt = dx; hand.dx = 0; if (s.pt) { hand.x = (s.pt - 1) % 128; hand.y = Math.floor((s.pt - 1) / 128) - 20 + F(s.g.cam); } } else hand.dx = dx / 4; d.step(s.g, hand); now = null; if (s.e && s.t % 20 === 1) plain(s.g); const n = +s.g.score; s.sc = n > 0 ? Math.min(1e6, Math.floor(n)) : 0; if (s.g.dead) { s.dead = 1; say(s, 'dead'); } },
    at: (e) => (e.k === 'dead' ? [clamp(hero[0], 4, 96), hero[1]] : [e.x, e.y]), zoom, cam: (s, H) => { const z = zoom(H), V = H / z; return F(s.g.cam) - (V - TALL) / 2 + V * (1 - z) * 0.45; },
    look(s, g, v) { brush.g = g; brush.v = v; brush.edge = 0; brush.time = v.t; const V = g.H / zoom(g.H); brush.top = F(s.g.cam) + (TALL + V) / 2; brush.bottom = F(s.g.cam) - (V - TALL) / 2; d.draw(s.g, brush); },
  };
}
