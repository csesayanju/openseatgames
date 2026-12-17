// The weekly challenge and the daily game: one game a week (and another each day), the same deal for everyone (a
// seeded shuffle), played against one Hard bot. A replay of the same deal with the same moves is the same game: games that shuffle or draw during play
// keep their seeded random state in the game state (s.rng), so all 10 games can take a turn.
// The first five keep their places (week 154, Dec 2026, is Loomhall either way); new games only ever append.
export const WEEKLY_GAMES = ['tidemark', 'glasshouse', 'nightfeast', 'ironvale', 'loomhall',
  'emberdeep', 'kitefall', 'steamreach', 'footlight', 'fogbound'];
const WEEK = 7 * 86400e3, MONDAY0 = Date.UTC(2024, 0, 1); // weeks start on Monday 00:00 UTC

/** This week's number, id, game and when it ends. */
export function weekOf(now = Date.now()) {
  const n = Math.floor((now - MONDAY0) / WEEK);
  return { n, id: `w${n}`, game: WEEKLY_GAMES[n % WEEKLY_GAMES.length], ends: MONDAY0 + (n + 1) * WEEK };
}

const DAY = 86400e3, IST = 5.5 * 3600e3; // the daily game changes at 00:00 India time (18:30 UTC): most players are there
const AWAY = [0, 5, 4, 6, 3, 7, 2, 8]; // when the day's game is a weekly game, try the one five days on (never yesterday's or tomorrow's)
/** Today's game (a board of its own, 'd' + the date in India): the games in turn, never the weekly game of that day
 *  (the day can span two weeks, as weeks start at 00:00 UTC on Monday). */
export function dayOf(now = Date.now()) {
  const n = Math.floor((now + IST) / DAY), start = n * DAY - IST, ends = start + DAY, L = WEEKLY_GAMES.length;
  const skip = [weekOf(start).game, weekOf(ends - 1).game];
  const game = AWAY.map(k => WEEKLY_GAMES[(n + k) % L]).find(g => !skip.includes(g));
  return { n, id: 'd' + new Date(n * DAY).toISOString().slice(0, 10), game, ends };
}
/** A board's id: a week ('w154') or a day in India ('d2026-12-17'). */
export const PERIOD_RE = /^(w\d{1,6}|d\d{4}-\d\d-\d\d)$/;
const dayId = n => 'd' + new Date(n * DAY).toISOString().slice(0, 10);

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

/** A player's weekly score: the game's own weeklyScore(state, seat) when it has one (a game that only scores a win
 *  or a loss, like Fogbound, needs one to tell players apart), otherwise the points in its ranking. null if no row. */
export function weeklyScore(g, state, seat) {
  if (typeof g.weeklyScore === 'function') return Math.round(Number(g.weeklyScore(state, seat)) || 0);
  const row = (g.ranking(state) || []).find(x => x.seat === seat);
  return row ? Math.round(Number(row.points) || 0) : null;
}

const MAX_ENTRIES = 3000;
/** Keep a player's best score for a week or a day (in the Lobby's storage, under 'wk:' + its id) and say where it ranks. */
export async function saveScore(storage, { week, tag, name, score }) {
  const key = 'wk:' + week, all = (await storage.get(key)) || {}, first = !Object.keys(all).length;
  const prev = all[tag];
  if (!prev || score > prev.score) all[tag] = { ...prev, name, score, ts: Date.now() }; // reports and hidden stay
  else if (prev) prev.name = name;
  const list = Object.entries(all);
  if (list.length > MAX_ENTRIES) { list.sort((a, b) => b[1].score - a[1].score); for (const [k] of list.slice(MAX_ENTRIES)) delete all[k]; }
  await storage.put(key, all);
  if (week[0] === 'w') { const n = Number(week.slice(1)); if (n > 3) await storage.delete('wk:w' + (n - 3)); } // old weeks go
  else if (first) { // a day's first score: only today's and yesterday's daily boards are kept
    const n = Math.round(Date.parse(week.slice(1) + 'T00:00:00Z') / DAY), keep = [week, dayId(n - 1)].map(x => 'wk:' + x);
    const old = [...(await storage.list({ prefix: 'wk:d' })).keys()].filter(k => !keep.includes(k));
    if (old.length) await storage.delete(old);
  }
  const best = all[tag].score;
  return { score, best, rank: 1 + Object.values(all).filter(x => x.score > best).length, total: Object.keys(all).length };
}
/** The top of a week's board: best score first, earlier first on a tie. Hidden names show as "Player". Each row has
 *  a short id (the start of the player's one-way tag) so it can be reported. */
export async function topScores(storage, week, n = 10) {
  const all = (await storage.get('wk:' + week)) || {};
  return { total: Object.keys(all).length, top: Object.entries(all).sort(([, a], [, b]) => b.score - a.score || a.ts - b.ts).slice(0, n)
    .map(([tag, x]) => ({ id: tag.slice(0, 10), name: x.hidden ? 'Player' : x.name, score: x.score })) };
}
const REPORTS_TO_HIDE = 3;
/** Someone reported a name: count each reporter once; enough reports hide the name until the admin looks. */
export async function reportScore(storage, { week, id, by }) {
  const key = 'wk:' + week, all = (await storage.get(key)) || {};
  const tag = Object.keys(all).find(t => t.startsWith(id)); if (!tag) return { ok: false };
  const e = all[tag]; e.reports = [...new Set([...(e.reports || []), by])].slice(0, 50);
  if (e.reports.length >= REPORTS_TO_HIDE && e.hidden === undefined) e.hidden = true; // an admin's unhide (false) sticks
  await storage.put(key, all);
  return { ok: true };
}
/** Everything on a week's board for the admin page, reported names first. */
export async function boardFor(storage, week) {
  const all = (await storage.get('wk:' + week)) || {};
  return { rows: Object.entries(all).map(([tag, x]) => ({ id: tag.slice(0, 10), name: x.name, score: x.score, reports: (x.reports || []).length, hidden: !!x.hidden }))
    .sort((a, b) => b.reports - a.reports || b.score - a.score).slice(0, 200) };
}
/** The admin hides or shows a name on the board. */
export async function hideScore(storage, { week, id, hide }) {
  const key = 'wk:' + week, all = (await storage.get(key)) || {};
  const tag = Object.keys(all).find(t => t.startsWith(String(id || ''))); if (!tag || !id) return { ok: false };
  all[tag].hidden = !!hide; await storage.put(key, all);
  return { ok: true };
}
