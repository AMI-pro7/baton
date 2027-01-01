// В дорогу: вся лента лежит в телефоне и играет без связи. Сам движок ставит sw.js, здесь обложки, чужие игры и честная проверка, что всё на месте.
import { me, keep } from './store.js'; import { local } from './net.js';
const NAME = 'doroga'; export const able = () => !!(globalThis.isSecureContext && 'serviceWorker' in navigator && globalThis.caches);
const json = async (u) => { const r = await fetch(u); if (!r.ok) throw Error(u); return r.json(); };
// Что нужно, кроме самого движка. Список собран при сборке, принятые после неё игры добавляем сами.
async function list(root) { const [d, guests, more, clips] = await Promise.all([json(root + 'data/doroga.json'), json(root + 'igry/list.json').catch(() => []), json(root + 'data/more.json'), json(root + 'data/clips.json')]), s = new Set(d.files); for (const g of guests) { s.add(`igry/${g.id}.${g.web ? 'txt' : 'js'}`); s.add(`pic/${g.id}.jpg`); } return { files: [...s], games: new Set([...Object.keys(more), ...clips.map((c) => c.g), ...guests.map((g) => g.id)]).size, kb: d.kb }; }
const has = (u) => caches.match(u, { ignoreSearch: true }).then((r) => !!r), full = (root, f) => new URL(root + f, document.baseURI).href;
async function lack(root, l) { const ok = await Promise.all(l.files.map((f) => has(full(root, f)))); return l.files.filter((_, i) => !ok[i]); }
async function engine(root) { const r = (await navigator.serviceWorker.getRegistration(root)) ?? (await navigator.serviceWorker.register(root + 'sw.js')); void r; await Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(() => no(Error('slow')), 60000))]); for (const f of ['./', 'src/app.js', 'src/more2.js', 'data/more.json', 'rig.js']) if (!await has(full(root, f))) throw Error('engine'); }
// Сколько есть сейчас. Ничего не качает
export async function look(root) { const l = await list(root), n = await lack(root, l); return { games: l.games, kb: l.kb, all: l.files.length, left: n.length }; }
export async function take(root, tick = () => {}) {
  await engine(root); const l = await list(root), need = await lack(root, l), c = await caches.open(NAME); let done = l.files.length - need.length, bad = 0; tick(done / l.files.length);
  const one = async (f) => { for (let i = 0; i < 2; i++) try { const u = full(root, f), r = await fetch(u); if (!r.ok) throw Error(f); await c.put(u, r); return true; } catch { await new Promise((ok) => setTimeout(ok, 500)); } return false; };
  await Promise.all(Array.from({ length: 6 }, async () => { while (need.length) { if (await one(need.pop())) done++; else bad++; tick(done / l.files.length); } }));
  if (bad) throw Error('left'); try { await navigator.storage?.persist?.(); } catch { /* браузер решит сам */ } me.road = { ts: Date.now(), n: l.games }; keep(); return l;
}
export async function drop() { await caches.delete(NAME); me.road = null; keep(); }
// Вышли новые игры: у того, кто скачал ленту, они докачиваются сами
export function fresh(root) { if (local || !me.road || !able() || navigator.onLine === false || navigator.connection?.saveData) return; setTimeout(() => take(root).catch(() => {}), 12000); }
