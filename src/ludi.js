// Люди: лайки, готовые фразы, лучшие результаты, страница игрока и вход. Своих слов никто не пишет, поэтому проверять нечего.
import { T, lang, nick, num } from './text.js'; import { me, keep, merge, packed, wire, SKINS } from './store.js'; import * as net from './net.js'; import { loaf } from './icons.js';
export const S = { l: {}, t: {}, n: {} }; const clean = (o) => (o && typeof o === 'object' ? o : {}), int = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
export async function counts() { if (net.local) return; try { const r = await net.soc(); S.l = clean(r.l); S.t = clean(r.t); S.n = clean(r.n); } catch { /* без чисел */ } }
export const heat = (g) => Math.min(1, Math.log10(1 + int(S.n[g]) + int(S.l[g]) * 4) / 3);
// 1 234 → 1,2 тыс.
export const short = (n) => (n < 1000 ? String(n) : n < 1e6 ? (n / 1000).toFixed(n < 1e4 ? 1 : 0).replace('.0', '').replace('.', lang === 'ru' ? ',' : '.') + T.k : (n / 1e6).toFixed(1).replace('.0', '') + T.mln);
export const since = (ts) => { const m = Math.max(0, Math.floor((Date.now() - ts) / 60000)); return m < 1 ? T.now : m < 60 ? T.min(m) : m < 1440 ? T.hour(Math.floor(m / 60)) : T.day(Math.floor(m / 1440)); };
const face = (x) => `<i class="fc">${loaf(SKINS[x.skin] ? x.skin : 0)}</i>`, uid = (u) => (/^[0-9a-f]{12}$/.test(u ?? '') ? u : '');
// ---- таблица лучших
export const table = (r) => { const l = Array.isArray(r?.list) ? r.list.slice(0, 10) : [], mine = l.some((x) => x.u === r.you); return l.length ? l.map((x, i) => `<button class="tp ${x.u === r.you ? 'you' : ''}" data-u="${uid(x.u)}"><em>${i + 1}</em>${face(x)}<b>${nick(x.who)}${x.u === r.you ? ` (${T.you})` : ''}</b><span>${num(x.sc)}</span></button>`).join('') + (r.me && !mine ? `<div class="tp you"><em>${num(r.me.at)}</em>${face(me)}<b>${nick(me.who)} (${T.you})</b><span>${num(r.me.best)}</span></div>` : '') : `<p class="note">${T.topNo}</p>`; };
export const place = (r) => (!r?.at ? '' : r.of < 2 ? T.topFirst : r.at === 1 ? T.topOne(num(r.of)) : T.topAt(num(r.at), num(r.of)) + (r.up ? ' ' + T.topUp(nick(r.up.who), num(r.up.sc)) : ''));
// ---- фразы
export const talk = (l) => (l.length ? l.map((x) => `<button class="sy" data-u="${uid(x.u)}">${face(x)}<span><b>${nick(x.who)}</b><small>${since(x.ts)}${x.sc ? ` · ${T.bestIs(num(x.sc))}` : ''}</small><p>${T.words[x.w] ?? ''}</p></span></button>`).join('') : `<p class="note">${T.talkNo}</p>`);
export const words = () => T.words.map((w, i) => `<button data-w="${i}">${w}</button>`).join('');
// ---- страница игрока
export function player(x, { name, cover, has }) {
  const top = (x.top ?? []).filter((t) => has(t.g)), runs = (x.runs ?? []).filter((r) => has(r.clip?.g));
  return `<div class="page"><button class="lk" data-t="back">← ${T.back}</button><div class="who"><div class="ba">${loaf(SKINS[x.skin] ? x.skin : 0)}</div><div><b>${nick(x.who)}</b><p>${T.carriedSum(num(x.sum))}</p></div></div>
  <div class="st3"><div><b>${short(int(x.likes))}</b><span>${T.likesN(int(x.likes))}</span></div><div><b>${short(int(x.fans))}</b><span>${T.fansN(int(x.fans))}</span></div><div><b>${short(int(x.subs))}</b><span>${T.subsN}</span></div></div>
  ${x.you ? '' : `<button class="b ${x.on ? '' : 'p'}" style="width:100%" data-fw="${uid(x.u)}" data-on="${x.on ? 0 : 1}">${x.on ? T.unfollow : T.follow}</button>`}
  ${runs.length ? `<h3>${T.runsH}</h3>${runs.map((r) => `<div class="rw"><button class="th" data-b="${r.id}" ${cover(r.clip.g)} aria-label="${name(r.clip.g)}"></button><div><b>${name(r.clip.g)}</b><p>${T.dropH(num(r.clip.sc))}</p><button class="b p" data-b="${r.id}">${T.carry}</button></div></div>`).join('')}` : ''}
  ${top.length ? `<h3>${T.topsH}</h3><div class="card">${top.map((t) => `<button class="set" data-g="${t.g}">${name(t.g)}<em>${num(t.best)}${t.of > 1 ? ` · ${T.topShort(t.at, t.of)}` : ''}</em></button>`).join('')}</div>` : ''}${top.length || runs.length ? '' : `<p class="note" style="margin-top:18px">${T.playerNo}</p>`}</div>`;
}
// ---- вход: ключ доступа в телефоне. Ни почты, ни пароля
const un = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)), b64 = (u) => btoa(Array.from(new Uint8Array(u), (c) => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const able = () => !net.local && !!(globalThis.isSecureContext && globalThis.PublicKeyCredential && navigator.credentials?.create);
export async function join() {
  const { c } = await net.key('key/ask'), n = nick(me.who), k = await navigator.credentials.create({ publicKey: { challenge: un(c), rp: { name: T.name, id: location.hostname }, user: { id: crypto.getRandomValues(new Uint8Array(16)), name: n, displayName: n }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { residentKey: 'required', userVerification: 'preferred' }, attestation: 'none', timeout: 120000 } });
  await net.key('key/add', { id: b64(k.rawId), pub: b64(k.response.getPublicKey()), cdj: b64(k.response.clientDataJSON), d: packed() }); me.acc = 1; keep();
}
function adopt(v) { me.id = v.p; merge(v.d); me.acc = 1; keep(); return true; }
export async function enter() { const { c } = await net.key('key/ask'), k = await navigator.credentials.get({ publicKey: { challenge: un(c), rpId: location.hostname, userVerification: 'preferred', timeout: 120000 } }), r = k.response; return adopt(await net.key('key/in', { id: b64(k.rawId), ad: b64(r.authenticatorData), cdj: b64(r.clientDataJSON), sig: b64(r.signature) })); }
export const code = async () => { const r = await net.key('code', { d: packed() }); me.acc = 1; keep(); return r.c; };
export const use = async (c) => adopt(await net.key('code/use', { c }));
// Прогресс того, кто вошёл, сам уходит на сервер: не чаще раза в двадцать секунд
let wait = null; const save = () => { wait = null; if (me.acc) net.key('save', { d: packed() }).catch(() => {}); };
export async function sync() { wire.saved = () => { if (me.acc && !net.local) wait ??= setTimeout(save, 20000); }; addEventListener('pagehide', () => { if (wait) { clearTimeout(wait); save(); } }); if (me.acc && !net.local) try { merge((await net.key('load')).d); keep(); } catch { /* в другой раз */ } }
export const box = () => `<div class="card" id="acc"><b>${me.acc ? T.accOn : T.accH}</b><p class="note">${me.acc ? T.accOnT : T.accT}</p><div class="ab">${me.acc ? '' : able() ? `<button class="b p" data-ac="join">${T.accJoin}</button><button class="b" data-ac="enter">${T.accIn}</button>` : ''}<button class="b" data-ac="code">${T.accCode}</button>${me.acc ? '' : `<button class="b" data-ac="use">${T.accUse}</button>`}</div></div>`;
