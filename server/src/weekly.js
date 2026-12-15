// The weekly challenge: one game a week, the same deal for everyone (a seeded shuffle), played against one
// Hard bot. Only games whose whole play follows from the deal and the moves are in the rotation, so a
// replay of the same deal with the same moves is the same game.
export const WEEKLY_GAMES = ['tidemark', 'glasshouse', 'nightfeast', 'ironvale', 'loomhall'];
const WEEK = 7 * 86400e3, MONDAY0 = Date.UTC(2024, 0, 1); // weeks start on Monday 00:00 UTC

/** This week's number, id, game and when it ends. */
export function weekOf(now = Date.now()) {
  const n = Math.floor((now - MONDAY0) / WEEK);
  return { n, id: `w${n}`, game: WEEKLY_GAMES[n % WEEKLY_GAMES.length], ends: MONDAY0 + (n + 1) * WEEK };
}

/** A repeatable random number source from a text seed (the same seed gives the same shuffle). */
export function seeded(text) {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** A short one-way tag for a player id, so the leaderboard can keep each player's best without storing the id. */
export async function who(pid) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('osg-weekly:' + pid));
  return Array.from(new Uint8Array(d).slice(0, 8), b => b.toString(16).padStart(2, '0')).join('');
}

const MAX_ENTRIES = 3000;
/** Keep a player's best score for a week (in the Lobby's storage) and say where it ranks. */
export async function saveScore(storage, { week, tag, name, score }) {
  const key = 'wk:' + week, all = (await storage.get(key)) || {};
  const prev = all[tag];
  if (!prev || score > prev.score) all[tag] = { name, score, ts: Date.now() };
  else if (prev) prev.name = name;
  const list = Object.entries(all);
  if (list.length > MAX_ENTRIES) { list.sort((a, b) => b[1].score - a[1].score); for (const [k] of list.slice(MAX_ENTRIES)) delete all[k]; }
  await storage.put(key, all);
  const n = Number(week.slice(1)); if (n > 3) await storage.delete('wk:w' + (n - 3)); // old weeks go
  const best = all[tag].score;
  return { score, best, rank: 1 + Object.values(all).filter(x => x.score > best).length, total: Object.keys(all).length };
}
/** The top of a week's board: best score first, earlier first on a tie. */
export async function topScores(storage, week, n = 10) {
  const all = (await storage.get('wk:' + week)) || {};
  return { total: Object.keys(all).length, top: Object.values(all).sort((a, b) => b.score - a.score || a.ts - b.ts).slice(0, n).map(x => ({ name: x.name, score: x.score })) };
}
