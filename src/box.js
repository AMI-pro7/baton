// Коробка для чужой игры: отдельный поток без сети и без страницы. Внутри — та же сцена и тот же робот, что у своих игр.
import { Pen } from './gl.js'; import { Scene, ROBOT } from './scene.js'; import { GAMES } from './games/index.js'; import { start, step, copy, clip, quant, replay, unpack, pack } from './core.js'; import { mind } from './learn.js'; import { adapt, seal, plain, Oops } from './rules.js'; import { sound, wire } from './audio.js';
const g = globalThis, later = g.setTimeout.bind(g), raf = g.requestAnimationFrame?.bind(g) ?? ((f) => later(() => f(performance.now()), 16)), clock = performance.now.bind(performance), load = g.importScripts.bind(g), mk = g.URL.createObjectURL.bind(g.URL), B = g.Blob; let port, post = () => {};
// Лишнее убираем до чужого кода: сети тут и так нет, но пусть и соблазна не будет.
for (const k of ['fetch', 'XMLHttpRequest', 'WebSocket', 'WebSocketStream', 'WebTransport', 'EventSource', 'BroadcastChannel', 'indexedDB', 'caches', 'Worker', 'SharedWorker', 'importScripts', 'postMessage', 'requestAnimationFrame', 'setTimeout', 'setInterval', 'queueMicrotask', 'RTCPeerConnection']) { try { Object.defineProperty(g, k, { value: undefined, configurable: false, writable: false }); } catch { try { g[k] = undefined; } catch { /* нет так нет */ } } }
let userUrl = ''; const where = (e) => { if (e?.name === 'SyntaxError') return 0; const m = new RegExp(userUrl.replace(/[^\w]/g, '.') + ':(\\d+)').exec(e?.stack ?? ''); return m && userUrl ? +m[1] : 0; };
let cv, pen, S, G, run = false, dead = false, last = '', sz = [2, 2], lastT = 0, mine = null, show = null;
const fail = (e) => { if (dead) return; dead = true; run = false; post({ t: 'bad', k: e instanceof Oops ? e.k : 'code', a: e instanceof Oops ? e.a : String(e?.message ?? e).slice(0, 200), line: where(e) }); };
const safe = (f) => (...a) => { if (dead) return; try { return f(...a); } catch (e) { fail(e); } };
wire((o) => post({ t: 'snd', ...o }));
const nap = () => new Promise((r) => later(r, 0));
// Робот учится: играет сначала плохо, потом лучше. Из падений собираются заходы для ленты.
async function learn(want = 1, seed0 = 1, ms = 9000) {
  const t0 = clock(), clips = [], tries = []; let best = { sc: 0, t: 0 }, alive = 0, drawn = 0;
  for (let i = 0; i < 14 && !dead && clock() - t0 < ms; i++) {
    const k = [0.3, 0.55, 0.8, 0.9, 0.86, 0.94, 0.9, 0.97][i % 8] ?? 0.9, s = start(G, (seed0 + i) * 7919), base = copy(s), m = {}, log = []; let h = 0, slice = clock(); s.e = [];
    while (!s.dead && s.t < 60 * 60) { const a = G.bot(s, m, k); if (a.h !== h || a.dx) log.push([s.t + 1, a.h ? 1 : 0, a.dx ?? 0, 0]); h = a.h; step(G, s, a.h, a.dx ?? 0); s.e.length = 0; const n = clock(); if (n - slice > 12) { if (n - drawn > 15 && pen) { drawn = n; show(s); } await nap(); if (dead) return; slice = clock(); } }
    plain(s.g); tries.push([s.sc, s.t, s.dead ? 1 : 0]); if (s.sc > best.sc || s.sc === best.sc && s.t > best.t) best = { sc: s.sc, t: s.t }; if (!s.dead) alive++; post({ t: 'try', n: i + 1, sc: s.sc, sec: Math.round(s.t / 60), dead: !!s.dead }); await nap();
    if (s.dead && s.t > 200 && s.sc > 2) { const c = clip(G, base, log); await nap(); if (c?.ok && c.R > 60 && !clips.some((x) => x.sc === c.sc)) { c.s = quant(c.s); const r = replay(G, c.s, unpack(c.i)); if (r.n === c.D && r.s.sc === c.sc) { delete c.ok; delete c.at; clips.push(c); } } }
    if (clips.length >= want && i >= 4) break; if (i > 6 && alive === i + 1) break;
  }
  clips.sort((a, b) => Math.abs(a.sc - 14) - Math.abs(b.sc - 14)); return { clips, best, alive, tries };
}
// Восемь уровней: цель растёт, а начало подбирается так, чтобы робот дошёл. Непроходимых нет.
async function levels(best) { const top = Math.max(8, Math.min(best, 160)), out = []; for (const [i, q] of [0.06, 0.12, 0.19, 0.27, 0.37, 0.48, 0.6, 0.72].entries()) { const goal = Math.max((out[i - 1]?.[1] ?? 2) + 1, Math.round(top * q)); let ok = 0; for (let z = 1; z < 9 && !ok; z++) { const seed = (z * 10 + i + 1) * 104729, s = start(G, seed), m = {}; while (!s.dead && s.sc < goal && s.t < 60 * 90) { const a = G.bot(s, m, 1); step(G, s, a.h, a.dx ?? 0); if (s.t % 120 === 0) { await nap(); if (dead) return null; } } if (s.sc >= goal) ok = seed; } if (!ok) break; out.push([ok, goal]); } return out; }
// Присланный заход проверяем: он обязан доиграться до своего конца.
const fits = (c) => { try { if (!c || typeof c.i !== 'string' || c.i.length > 20000 || !(c.R >= 0 && c.D > c.R && c.D < 20000) || !c.s?.g) return false; plain(c.s); c.g = G.id; const s = c.s, r = replay(G, { ...s, c: {} }, unpack(c.i)); return r.s.dead && Math.abs(r.n - c.D) < 3; } catch { return false; } };
function look() { const s = S, k = `${s.mode}|${s.danger}|${s.s.sc}|${s.s.dead}`; if (k !== last) { last = k; post({ t: 'now', mode: s.mode, dn: s.danger, sc: s.s.sc }); } }
const frame = safe((t) => { raf(frame); const dt = Math.min(0.1, (t - lastT) / 1000 || 0.016); lastT = t; if (!run || !S?.c || pen.lost) return; pen.size(...sz); S.update(dt); S.draw(pen); look(); });
let level = null; function stage(c, skin, ghost) { S = new Scene({ fell: look, hold: look, loop: look, rewind: look, pop: (w, x, y, k, me, n) => { const [a, b] = S.px(x, y); post({ t: 'pop', w, x: a, y: b, k, me, n }); }, end: (n) => { look(); mine = S.mine(); post({ t: 'end', n, sc: S.s.sc, pack: mine.pack }); } }); if (c) S.load(c, ghost ?? ROBOT); else S.open(G, start(G, level?.seed ?? 7919), level?.goal); last = ''; run = true; look(); }
const ON = {
  async open(m) {
    sz = m.sz; if (cv) { pen = new Pen(cv, { keep: m.keep }); raf(frame); }
    seal(g); let def = null; g.game = (d) => { def = d; }; if (typeof m.code !== 'string' || m.code.length > 40000) throw new Oops('big', 'code'); userUrl = mk(new B(['"use strict";' + m.code], { type: 'text/javascript' })); try { load(userUrl); } catch (e) { if (e?.name !== 'SyntaxError') throw e; e.message = e.message.replace(/^.*WorkerGlobalScope': /, ''); post({ t: 'typo', a: e.message }); dead = true; return; } delete g.game;
    G = adapt(def, 'own'); G.bot = mind(G); GAMES.own = G; post({ t: 'meta', name: G.name, how: G.how, ink: { paper: G.ink.paper, a: G.ink.a, b: G.ink.b, dark: G.ink.dark }, drag: G.drag, point: G.point, rub: G.rub, music: G.music });
    const first = start(G, 7919); first.e = []; for (let i = 0; i < 30 && !first.dead; i++) step(G, first, 0, 0);
    if (pen) { const sc = new Scene({}); show = safe((s) => { pen.size(...sz); sc.c ??= { g: 'own', s, i: '', R: 0, D: 1 }; sc.G = G; sc.skin = ROBOT; sc.pts = []; sc.s = s; sc.mode = 'learn'; sc.draw(pen); }); show(start(G, 7919)); }
    level = m.level ?? null; let c = level ? [] : (m.clips ?? []).filter(fits), got = null; if (!level && (!c.length || m.study)) { got = await learn(m.want ?? 1, m.seed ?? 1, m.ms); if (dead) return; c = got.clips; }
    const lv = m.study && got?.clips.length ? await levels(got.best.sc) : undefined; if (dead) return;
    if (pen) stage(c[(m.pick ?? 0) % Math.max(1, c.length)] ?? null, m.skin, m.ghost); post({ t: 'ready', clip: c[(m.pick ?? 0) % Math.max(1, c.length)] ?? null, clips: m.study ? c : undefined, levels: lv, got: got && { best: got.best, alive: got.alive, tries: got.tries } });
  },
  size(m) { sz = m.sz; }, run(m) { run = !!m.on; },
  take(m) { if (!S) return; S.pace = m.pace; const q = m.from; if (q === 'self') { const k = mine?.clip(); if (k) { const r = replay(G, k.s, unpack(k.i), k.R), from = S.from, at = k.at + k.R, log = mine.log.filter((e) => e[0] <= at), base = mine.base; S.take(m.skin, r.s); S.pre = { base, log, n: at }; S.from = from; } else S.take(m.skin); } else if (q === 'again') { const p = S.pre; S.take(m.skin, S.base); S.pre = p; } else S.take(m.skin); look(); },
  fresh(m) { level = m.level ?? level; stage(null, m.skin); S.pace = m.pace; S.take(m.skin, S.at); look(); }, halt() { if (S?.mode === 'play') { S.mode = 'end'; S.v.since = 0; S.on.end(S.s.sc - S.from); } },
  async shot() { if (!S || !cv) return; const g = S.fx.gray; S.fx.gray = 0; S.draw(pen); S.fx.gray = g; const b = await createImageBitmap(cv); port.postMessage({ t: 'shot', b }, [b]); },
  press(m) { S?.press(m.x, m.y); }, point(m) { S?.point(m.x, m.y); }, release() { S?.release(); }, move(m) { S?.move(m.d); }, stop() { if (S?.mode === 'play') S.s.dead = 1; },
  clip() { const k = mine?.clip(); if (k) { k.s = quant(k.s); delete k.ok; delete k.at; } post({ t: 'clip', clip: k ?? null }); },
  burst(m) { S?.burst(50, S.cam + S.H * 0.55, 40, '#ffd24d', 2.2); void m; }, ping() { post({ t: 'pong' }); },
};
g.addEventListener('unhandledrejection', (e) => fail(e.reason)); g.onmessage = (e) => { g.onmessage = null; port = e.data.port; cv = e.data.cv; const send = port.postMessage.bind(port); let n = 0, w = clock(); post = (m) => { const t = clock(); if (t - w > 1000) { w = t; n = 0; } if (++n < 400) send(m); }; port.onmessage = (v) => { const m = v.data; if (!dead && Object.hasOwn(ON, m?.t)) { try { const r = ON[m.t](m); r?.catch?.(fail); } catch (x) { fail(x); } } }; post({ t: 'hi' }); };
void pack;
