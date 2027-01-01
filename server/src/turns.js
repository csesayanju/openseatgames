// Whose move it is, and when each of them must have moved. Pure code (no Worker APIs), so tests run it in Node.
//
// Most games have one seat on move: `actor(state)`. A game where several seats pick in secret at the same time
// (picks shown together) also exports `actors(state)`: every seat that still has to move now. The Room then takes a
// move from any of them, runs a clock and a bot or stand-in for each one, and lets the engine hide picks in `view()`
// and resolve the round in `applyMove` when the last pick is in. See docs/MAP.md, "Picks at the same time".

/** Does this game let several seats move at once? */
export const together = g => typeof g.actors === 'function';

/** The seats that may move now, as a list without repeats (empty when nobody may). */
export function actorsOf(g, state) {
  const a = together(g) ? g.actors(state) : [g.actor(state)];
  return Array.isArray(a) ? [...new Set(a.filter(i => Number.isInteger(i) && i >= 0))] : [];
}

/** Each seat's clock after a move by `mover`: a seat that was already on move and still is keeps its start time;
 *  a seat new to the list, and the seat that just moved (a fresh round, or its next step), start at `now`. */
export function nextClocks(before, clocks, mover, after, now) {
  const out = {};
  for (const i of after) out[i] = i !== mover && before.includes(i) && clocks && clocks[i] != null ? clocks[i] : now;
  return out;
}

/** How long a bot waits before its move. `again`: the next step of the same turn. Playing alone against bots (`solo`),
 *  the moves after your own come quicker and quicker (`run`: how many there have been), so a long round doesn't drag:
 *  the first ones are easy to follow, and "What happened" shows the others again. */
export const botPause = (base, { again = false, solo = false, run = 0 } = {}) =>
  Math.round(base * (again ? 0.6 : 1) * (solo ? Math.max(0.35, 0.86 ** run) : 1));

/** When one seat on move must have moved, or null (no deadline). `at` is when its clock started.
 *  Bots after a short pause; a player who dropped out after `awayMs` (then at bot speed while a stand-in plays for
 *  them); everyone else only when the table has a move timer. */
export function seatDue(seat, { at, pause, timerMs, connected, awayMs }) {
  if (seat.bot) return at + pause;
  const timed = timerMs ? at + timerMs : Infinity;
  if (!connected) {
    if (seat.auto) return at + pause * 2;
    return Math.min(timed, Math.max(at, seat.goneAt || 0) + awayMs);
  }
  return timed === Infinity ? null : timed;
}
