// Guards around the game rules. The rules are shared code that runs here and in the browser; a mistake in one
// (a throw, or a bot whose move its own rules refuse) must not break a table, corrupt its state or loop forever.
// Every move is tried on a copy, and only a copy the rules accepted is kept.

import { withDice } from '../../web/games/chance.js';

const clip = e => String((e && (e.stack || e.message)) || e).slice(0, 400);

/** Try a move on a copy of the state. Returns { state } when the rules accept it, else { err } (and { crash } when
 *  the rules threw). `seed`: any chance the move uses is drawn from it, and `used` says whether it was (see record.js).
 *  Never throws, never changes `state`. */
export function tryMove(g, state, seat, move, seed) {
  try {
    const next = structuredClone(state);
    const { result: err, used } = seed === undefined ? { result: g.applyMove(next, seat, move) } : withDice(seed, () => g.applyMove(next, seat, move));
    return err ? { err: String(err) } : { state: next, used };
  } catch (e) { return { err: 'crash', crash: clip(e) }; }
}

/** A bot's turn (or a stand-in's): first `pick()`, then the bot's best move, then a pass. Returns the new state, or
 *  null when nothing worked, what was played (move, used), plus what went wrong on the way (for the logs). Never throws. */
export function botTurn(g, state, seat, pick, seed) {
  const problems = []; let done = null; // what was played: { move (null: a pass), used }
  const attempt = (how, choose) => {
    let move;
    try { move = choose(); } catch (e) { problems.push({ how, crash: clip(e) }); return null; }
    const r = tryMove(g, state, seat, move, seed);
    if (r.state) done = { move, used: r.used };
    if (!r.state) problems.push({ how, move, err: r.err, ...(r.crash ? { crash: r.crash } : {}) });
    return r.state || null;
  };
  let next = attempt('pick', pick);
  if (!next) next = attempt('best', () => g.botMove(state, seat));
  if (!next && typeof g.pass === 'function') {
    try { const c = structuredClone(state), { used } = seed === undefined ? { result: g.pass(c) } : withDice(seed, () => g.pass(c)); next = c; done = { move: null, used }; } catch (e) { problems.push({ how: 'pass', crash: clip(e) }); }
  }
  return { state: next, problems, ...done };
}

/** Run a rules function that only reads (actor, isOver, view, ranking, suggest); `fallback` when it throws. */
export function safely(fn, fallback, onError) {
  try { return fn(); } catch (e) { if (onError) onError(clip(e)); return fallback; }
}

/** Has a table stopped making progress? `sig` is a cheap fingerprint of the state after each automatic move. */
export const STALL_LIMIT = 6, MOVE_LIMIT = 4000;
export function stalled(history, sig) {
  history.push(sig); if (history.length > STALL_LIMIT) history.shift();
  return history.length === STALL_LIMIT && history.every(x => x === sig);
}
