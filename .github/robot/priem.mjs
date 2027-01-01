// Достаёт игру из ссылки в заявке и отдаёт её роботу на проверку. Работает без прав: сама игра выполняется только в закрытой коробке браузера.
// node priem.mjs <рабочая папка> <куда>   BODY — текст заявки, NUM — её номер
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto'; import { spawnSync } from 'node:child_process';
const [, , work, out] = process.argv, body = String(process.env.BODY ?? ''), num = Number(process.env.NUM) || 0; fs.mkdirSync(out, { recursive: true });
const say = (ok, why, more = {}) => { fs.writeFileSync(path.join(out, 'itog.json'), JSON.stringify({ ok, why, ...more })); console.log(ok ? 'ГОДИТСЯ' : 'НЕ ГОДИТСЯ', why); process.exit(0); };
const z = /\/x\/#([\w-]{20,})/.exec(body)?.[1]; if (!z) say(false, 'link');
let d; try { d = JSON.parse(zlib.inflateRawSync(Buffer.from(z, 'base64url'), { maxOutputLength: 2e6 }).toString('utf8')); } catch { say(false, 'link'); }
const code = d?.code; if (typeof code !== 'string' || code.length < 40) say(false, 'link'); const html = /<(!doctype|html|canvas|script|body|svg)[\s>]/i.test(code.slice(0, 4000)); if (code.length > (html ? 400000 : 40000)) say(false, 'big');
const clean = (v) => String(v ?? '').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24), by = clean(d.by) || clean(/###[^\n]*Author name\s*\n+([^\n]+)/.exec(body)?.[1]); if (!by || /^(батон|baton)$/i.test(by)) say(false, 'by');
const sha = crypto.createHash('sha256').update(code).update(by).digest('hex').slice(0, 16), site = path.join(work, 'site'), rd = (f) => JSON.parse(fs.readFileSync(path.join(site, f), 'utf8')), who = rd('igry/avtory.json');
for (const id of Object.keys(who)) for (const e of ['js', 'html']) { const f = path.join(site, `igry/${id}.${e}`); if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') === code) say(false, 'same'); }
const id = `g${num}`; fs.writeFileSync(path.join(site, `igry/${id}.${html ? 'html' : 'js'}`), code); who[id] = { by }; fs.writeFileSync(path.join(site, 'igry/avtory.json'), JSON.stringify(who));
const r = spawnSync('node', ['tools/gosti.mjs', id], { cwd: work, encoding: 'utf8', timeout: 240000, env: { PATH: process.env.PATH, HOME: process.env.HOME, CI: '1', PLAYWRIGHT_BROWSERS_PATH: process.env.PLAYWRIGHT_BROWSERS_PATH ?? '' } }); console.log(r.stdout, r.stderr);
const card = rd('igry/list.json').find((x) => x.id === id); if (!card) { const e = /НЕ ГОДИТСЯ \S+ (.*)/.exec(r.stdout)?.[1] ?? ''; say(false, 'robot', { err: e.slice(0, 300), sha }); }
for (const k of ['name', 'how']) for (const l of ['ru', 'en']) card[k][l] = String(card[k]?.[l] ?? '').replace(/[<>&"`\\\n]/g, '').slice(0, k === 'name' ? 60 : 120); fs.writeFileSync(path.join(out, 'kod.txt'), code); fs.writeFileSync(path.join(out, 'card.json'), JSON.stringify(card)); fs.copyFileSync(path.join(site, `pic/${id}.jpg`), path.join(out, 'pic.jpg')); say(true, 'ok', { id, sha, html, by });
