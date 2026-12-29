// Small helpers for the "Watch a round" scripts (games/<id>/demo.js, played by web/demo.js).
/** The other people at the demo's table, seat by seat. */
export const NAMES = { '': ['Asha', 'Bilal', 'Chitra'], desi: ['Asha', 'Bilal', 'Chitra'], bangla: ['আশা', 'বিলাল', 'চিত্রা'] };
/** A steady stream of chance, so a demo is the same every time. */
export const seeded = (n = 7) => () => (n = (n * 16807) % 2147483647) / 2147483647;
/** A number of things in Bangla: 1টা, 2টো, 3টে, 5টা. */
export const ta = n => n + (n === 2 ? 'টো' : n === 3 || n === 4 ? 'টে' : 'টা');
/** What the others do in a step: [seat, move] one after another (a move may be a function of the state). */
export const others = (...moves) => async (s, k) => {
  for (const [seat, m, ms = 750] of moves) { await k.wait(ms); if (k.dead()) return; k.move(seat, typeof m === 'function' ? m(s) : m); }
  await k.wait(900);
};
