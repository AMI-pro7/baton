// Счёт должен совпадать на любом телефоне и на сервере, поэтому синус свой: Math.sin в разных браузерах отличается в последних знаках.
export const TAU = 6.283185307179586, PI = 3.141592653589793;
export function dsin(x) {
  x -= TAU * Math.floor(x / TAU);
  let g = 1;
  if (x > PI) { x -= PI; g = -1; }
  if (x > PI / 2) x = PI - x;
  const y = x * x;
  return g * x * (1 + y * (-1 / 6 + y * (1 / 120 + y * (-1 / 5040 + y * (1 / 362880 - y / 39916800)))));
}
export const dcos = (x) => dsin(x + PI / 2);
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, k) => a + (b - a) * k;
export const smooth = (u) => u * u * (3 - 2 * u);
// Случайность хранится в самом состоянии игры: одно начало всегда даёт одну и ту же дорогу.
export function rnd(s) {
  let t = (s.r = (s.r + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const between = (s, a, b) => a + (b - a) * rnd(s);
