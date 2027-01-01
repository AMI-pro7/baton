// Прогресс живёт в телефоне. Сервер знает только случайный номер.
const K = 'baton.1'; const day = (t = Date.now()) => new Date(t - new Date(t).getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const fresh = () => ({ id: Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join(''), who: Math.floor(Math.random() * 25600), skin: 0, own: [0], crumbs: 0, like: [], follow: [], recent: [], best: {}, lv: {}, fit: {}, st: { saves: 0, sum: 0, streak: 0, sent: 0, one: 0, world: 0, combo: 0, levels: 0, games: 0 }, day: '', last: '', t: null, sent: [], snd: 1, buzz: 1, seen: 0, wday: '', feed: [], run: 0, pc: {}, sw: 0, sk: 0, tg: {}, acc: 0, asked: 0, road: null, got: { likes: 0, fans: 0 } });
let d; try { d = { ...fresh(), ...JSON.parse(localStorage.getItem(K) ?? '{}') }; } catch { d = fresh(); }
export const me = d; let timer; export const wire = { saved: null }; export const keep = () => { wire.saved?.(); clearTimeout(timer); timer = setTimeout(() => { try { localStorage.setItem(K, JSON.stringify(me)); } catch { /* частный режим */ } }, 60); };
export const wipe = () => { localStorage.removeItem(K); location.replace(location.pathname); };
export const SKINS = [
  { a: '#ffe0a1', b: '#e08a2e', t: ['#ffbe55', '#ff6a3d'] }, { a: '#fff0cf', b: '#c98a45', t: ['#ffe3a8', '#b8743a'], need: ['saves', 5] }, { a: '#b5714a', b: '#4a2415', t: ['#ffb07a', '#7a3b22'], need: ['sum', 150] }, { a: '#ffc2dc', b: '#ff5fa0', t: ['#ff9dc6', '#d9468a'], need: ['games', 6] },
  { a: '#c9ffe4', b: '#26c48a', t: ['#7dffc8', '#159c75'], need: ['sent', 1] }, { a: '#ffd24d', b: '#ff2a2a', t: ['#ffb02e', '#ff1f4b'], need: ['one', 50] }, { a: '#b7a6ff', b: '#3a1fd6', t: ['#a58bff', '#2f6bff'], need: ['combo', 8] }, { a: '#5dffec', b: '#00b3ff', t: ['#3df7ff', '#ff3df2'], need: ['world', 1] },
  { a: '#ffffff', b: '#ff8ad8', t: ['#ff5f5f', '#5f8bff'], rainbow: 1, need: ['streak', 3] }, { a: '#f4fdff', b: '#8fd8ff', t: ['#d6f6ff', '#6fb8ff'], need: ['levels', 12] }, { a: '#fff6c2', b: '#ffb300', t: ['#fff0a0', '#ffae00'], need: ['sum', 2000] }, { a: '#ffffff', b: '#c9d2e6', t: ['#ffffff', '#7f8db0'], need: ['streak', 7] },
].map((s, id) => ({ id, ...s }));
export const skin = () => SKINS[me.skin] ?? SKINS[0];
const POOL = [['saves', 3], ['saves', 6], ['sum', 60], ['sum', 120], ['combo', 3], ['combo', 5], ['one', 20], ['one', 35], ['sent', 1], ['world', 1], ['levels', 1], ['levels', 2]];
export function today() {
  const n = day(); if (me.day !== n) { const y = day(Date.now() - 864e5); me.st.streak = me.day === y ? me.st.streak + 1 : 1; me.last = me.day; me.day = n; let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0; const p = POOL.slice(), t = [], kinds = new Set(); while (t.length < 3) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const [k, c] = p.splice((h >>> 8) % p.length, 1)[0]; if (kinds.has(k)) continue; kinds.add(k); t.push({ k, n: c, v: 0, ok: 0 }); } me.t = t; keep(); } return me.t;
}
// Засчитать событие: сумма или лучшее за раз. Возвращает, что открылось.
export function note(k, v = 1) {
  const max = k === 'one' || k === 'combo', out = []; me.st[k] = max ? Math.max(me.st[k], v) : me.st[k] + v; for (const t of today()) if (t.k === k && !t.ok) { t.v = max ? Math.max(t.v, v) : t.v + v; if (t.v >= t.n) { t.ok = 1; t.v = t.n; me.crumbs += 40; out.push({ task: t }); } } for (const s of SKINS) if (s.need && !me.own.includes(s.id) && me.st[s.need[0]] >= s.need[1]) { me.own.push(s.id); out.push({ skin: s }); } keep(); return out;
}
export const RANKS = [0, 100, 400, 1200, 3500, 9000]; export const rank = () => { let i = 0; while (i < 5 && me.crumbs >= RANKS[i + 1]) i++; return i; };
// Слить прогресс с другого телефона: лучшее из двух, ничего не теряется.
export function merge(o) { if (!o || typeof o !== 'object') return; const big = (a = {}, b = {}) => { const r = { ...a }; for (const k in b) if (Number.isFinite(b[k])) r[k] = Math.max(Number.isFinite(r[k]) ? r[k] : 0, b[k]); return r; }, uni = (a, b, n) => [...new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])])].slice(0, n); for (const k of ['best', 'lv', 'fit', 'pc']) me[k] = big(me[k], o[k]); const seen = big(me.st.seen, o.st?.seen); me.st = { ...me.st, ...big(me.st, o.st), seen }; for (const [k, n] of [['own', 40], ['like', 200], ['follow', 200], ['recent', 24], ['sent', 40]]) me[k] = uni(me[k], o[k], n); for (const k of ['crumbs', 'run', 'sw', 'sk']) me[k] = Math.max(me[k] || 0, +o[k] || 0); if (Number.isInteger(o.who)) me.who = o.who; if (me.own.includes(o.skin)) me.skin = o.skin; }
export const packed = () => { const { id, feed, road, ...o } = me; void id; void feed; void road; /* скачанное лежит в этом телефоне */ return o; };
