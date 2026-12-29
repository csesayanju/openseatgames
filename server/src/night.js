// Game night: one table (one link) for a whole evening. The table keeps the games still to come (`plan`), every game
// finished (`done`: who came where) and so a running score. Kept in the room as r.night; pure code, no platform calls.
export const PRIZES = [5, 3, 2, 1]; // evening points for 1st, 2nd, 3rd, 4th; everyone after that gets 1
export const PLAN_MAX = 8, DONE_MAX = 20;
export const TEAM = [3, 1]; // everybody together against the game: won, lost

/** The games to come, from what a client sent: known games, at most PLAN_MAX. */
export const cleanPlan = (list, games) => (Array.isArray(list) ? list.filter(id => typeof id === 'string' && Object.hasOwn(games, id)).slice(0, PLAN_MAX) : []);

/** Evening points of a finished game, from the engine's ranking (its order has the tie-breaks in): [{ seat, place, prize }]. */
export function prizes(rk) {
  if (rk.length && rk.every(x => x.team)) return rk.map(x => ({ seat: x.seat, place: x.won ? 1 : 2, prize: TEAM[x.won ? 0 : 1] }));
  const marked = rk.some(x => x.won !== undefined), sides = rk.some(x => x.role); // shared wins; sides that won or lost (no order among them)
  return rk.map((x, i) => {
    const place = marked && x.won ? 1 : sides ? 2 : i + 1;
    return { seat: x.seat, place, prize: place === 1 ? PRIZES[0] : sides ? 1 : PRIZES[i] || 1 };
  });
}
/** Write a finished game into the evening. */
export function addGame(night, game, rk, seats) {
  const rows = prizes(rk).filter(x => seats[x.seat]).map(x => ({ pid: seats[x.seat].pid, name: seats[x.seat].name, bot: !!seats[x.seat].bot, place: x.place, prize: x.prize }));
  night.done = [...night.done, { game, rows }].slice(-DONE_MAX);
}
/** What the table sees: no player ids, only names and today's seats. `got`: the points per finished game (null: not there). */
export function nightView(r) {
  if (!r.night) return null;
  const people = new Map();
  r.night.done.forEach((d, g) => d.rows.forEach(x => {
    const p = people.get(x.pid) || { name: x.name, bot: x.bot, total: 0, wins: 0, got: r.night.done.map(() => null) };
    p.name = x.name; p.total += x.prize; p.wins += x.place === 1 ? 1 : 0; p.got[g] = x.prize; people.set(x.pid, p);
  }));
  const rows = [...people].map(([pid, p]) => { const seat = r.seats.findIndex(s => s.pid === pid); return { ...p, name: seat >= 0 ? r.seats[seat].name : p.name, seat }; })
    .sort((a, b) => b.total - a.total || b.wins - a.wins);
  rows.forEach((x, i) => { const up = rows[i - 1]; x.place = up && up.total === x.total && up.wins === x.wins ? up.place : i + 1; });
  return { plan: r.night.plan, done: r.night.done.map(d => d.game), rows };
}
