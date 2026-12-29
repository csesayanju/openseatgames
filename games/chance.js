// Repeatable random numbers from a 32-bit seed. The server plays a move that needs chance with one of these and keeps the
// seed, so a finished game can be replayed exactly (see web/analyse.js).
export function dice(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Run fn with Math.random drawn from this seed. (Rules run in one go, so nothing else can slip in between.) */
export function withDice(seed, fn) {
  const real = Math.random, d = dice(seed); let used = false;
  Math.random = () => { used = true; return d(); };
  try { return { result: fn(), used }; } finally { Math.random = real; }
}
