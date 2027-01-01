// QR-код для ссылки: байтовый режим, уровень M, версии 1–10. Возвращает матрицу из 0 и 1.
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5], TOTAL = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
const ALIGN = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const EXP = new Uint8Array(512), LOG = new Uint8Array(256); { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x = x << 1 ^ (x & 128 ? 0x11d : 0); } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; }
const mul = (a, b) => a && b ? EXP[LOG[a] + LOG[b]] : 0;
function parity(data, n) {
  let g = [1]; for (let i = 0; i < n; i++) { const h = [...g, 0]; g.forEach((c, j) => { h[j + 1] ^= mul(c, EXP[i]); }); g = h; }
  const r = [...data, ...Array(n).fill(0)]; for (let i = 0; i < data.length; i++) { const k = r[i]; if (k) g.forEach((c, j) => { r[i + j] ^= mul(c, k); }); } return r.slice(data.length);
}
export function qr(text) {
  const B = new TextEncoder().encode(text); let v = 1; while (v <= 10 && B.length > TOTAL[v] - ECC[v] * BLOCKS[v] - (v < 10 ? 2 : 3)) v++; if (v > 10) throw new Error('слишком длинная ссылка');
  const cap = TOTAL[v] - ECC[v] * BLOCKS[v], bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); }; put(4, 4); put(B.length, v < 10 ? 8 : 16); B.forEach((b) => put(b, 8)); put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const D = []; for (let i = 0; i < bits.length; i += 8) D.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let i = 0; D.length < cap; i++) D.push(i % 2 ? 17 : 236);
  const nb = BLOCKS[v], short = Math.floor(cap / nb), long = cap % nb, L = []; let at = 0; for (let i = 0; i < nb; i++) { const n = short + (i >= nb - long ? 1 : 0); L.push(D.slice(at, at + n)); at += n; }
  const E = L.map((b) => parity(b, ECC[v])), out = []; for (let i = 0; i <= short; i++) for (const b of L) if (i < b.length) out.push(b[i]); for (let i = 0; i < ECC[v]; i++) for (const e of E) out.push(e[i]);
  const N = v * 4 + 17, M = Array.from({ length: N }, () => Array(N).fill(null)), box = (r, c) => { for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) if (M[r + i]?.[c + j] !== undefined) M[r + i][c + j] = +(i >= 0 && i < 7 && j >= 0 && j < 7 && (i === 0 || i === 6 || j === 0 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5))); }; box(0, 0); box(0, N - 7); box(N - 7, 0);
  for (const r of ALIGN[v]) for (const c of ALIGN[v]) if (M[r][c] === null) for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) M[r + i][c + j] = +(Math.max(Math.abs(i), Math.abs(j)) !== 1);
  for (let i = 8; i < N - 8; i++) { if (M[6][i] === null) M[6][i] = +(i % 2 === 0); if (M[i][6] === null) M[i][6] = +(i % 2 === 0); }
  const form = (mask, W, dry) => { let d = mask, x = d << 10; for (let i = 14; i >= 10; i--) if (x >> i & 1) x ^= 0x537 << i - 10; x = (d << 10 | x) ^ 0x5412; const b = (i) => dry ? 0 : x >> i & 1; for (let i = 0; i < 6; i++) W[i][8] = b(i); W[7][8] = b(6); W[8][8] = b(7); W[8][7] = b(8); for (let i = 9; i < 15; i++) W[8][14 - i] = b(i); for (let i = 0; i < 8; i++) W[8][N - 1 - i] = b(i); for (let i = 8; i < 15; i++) W[N - 15 + i][8] = b(i); W[N - 8][8] = 1; }; form(0, M, true);
  if (v > 6) { let x = v << 12; for (let i = 17; i >= 12; i--) if (x >> i & 1) x ^= 0x1f25 << i - 12; x |= v << 12; for (let i = 0; i < 18; i++) { const a = Math.floor(i / 3), c = N - 11 + i % 3; M[a][c] = M[c][a] = x >> i & 1; } }
  const free = M.map((r) => r.map((c) => c === null)), str = out.flatMap((b) => Array.from({ length: 8 }, (_, i) => b >> 7 - i & 1)); let k = 0; for (let c = N - 1, up = true; c > 0; c -= 2, up = !up) { if (c === 6) c--; for (let i = 0; i < N; i++) { const r = up ? N - 1 - i : i; for (const d of [c, c - 1]) if (M[r][d] === null) M[r][d] = str[k++] ?? 0; } }
  const F = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2, (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2]; let best = null;
  F.forEach((f, m) => { const W = M.map((r, i) => r.map((x, j) => free[i][j] && !f(i, j) ? x ^ 1 : x)); form(m, W, false); const s = cost(W, N); if (!best || s < best.s) best = { s, W }; }); return best.W;
}
function cost(W, N) {
  let s = 0, dark = 0; const line = (g) => { let run = 1; for (let i = 1; i <= N; i++) { if (i < N && g(i) === g(i - 1)) run++; else { if (run > 4) s += run - 2; run = 1; } } for (let i = 0; i + 10 < N; i++) { const t = Array.from({ length: 11 }, (_, k) => g(i + k)).join(''); if (t === '10111010000' || t === '00001011101') s += 40; } };
  for (let i = 0; i < N; i++) { line((k) => W[i][k]); line((k) => W[k][i]); for (let j = 0; j < N; j++) { dark += W[i][j]; if (i && j && W[i][j] === W[i - 1][j] && W[i][j] === W[i][j - 1] && W[i][j] === W[i - 1][j - 1]) s += 3; } } return s + 10 * Math.floor(Math.abs(dark * 20 / N / N - 10));
}
