// Taking back a move. A move can be taken back only when it taught nobody anything new: no card turned over, no dice,
// no secret pick shown. That is worked out here for every game at once, so a new game gets undo without extra code:
//   - a move that used chance (Math.random) stays;
//   - so does a move that changed anything its player can't see (a deck, a bag, the seed, somebody's hand): something
//     hidden came out, or may have.
// An engine can add `export const undo = { never: ['peek'], ignore: ['bank'] }`: kinds of move (m.k) that always stay,
// because their answer tells you something (Emberdeep's lantern); and hidden parts of the state whose change tells
// nobody anything (Farholm's bank, which only takes back what you paid).
// The state before each such move is kept with the table (r.undo, oldest first) until somebody else moves.

/** How many moves in a row can be taken back, and how big the kept states may get together (characters of JSON). */
export const UNDO_MAX = 12, UNDO_SIZE = 200e3;

const SKIP = ['log']; // private log lines of other seats: whatever they are about is in the state itself

/** Everything in a state that a view of it leaves out or changes, as text. */
export function hiddenIn(state, view, path = '', out = [], skip = SKIP) {
  if (state === view) return out;
  const plain = x => x === null || typeof x !== 'object';
  if (plain(state) || plain(view) || Array.isArray(state) !== Array.isArray(view) || (Array.isArray(state) && state.length !== view.length)) {
    if (state !== undefined) out.push(`${path}=${JSON.stringify(state)}`);
    return out;
  }
  for (const k of Object.keys(state)) if (!skip.includes(k)) hiddenIn(state[k], view[k], `${path}.${k}`, out, skip);
  return out;
}

/** Run fn and say whether it asked for a random number. (Rules run in one go, so nothing else can slip in between.) */
export function watchChance(fn) {
  const real = Math.random; let used = false;
  Math.random = () => { used = true; return real(); };
  try { return { result: fn(), used }; } finally { Math.random = real; }
}

/** Whether this move (from `before` to `after`, no chance used) told its player nothing new. Never throws. */
export function quiet(g, before, after, seat, move) {
  try {
    const own = g.undo || {}, skip = [...SKIP, ...(own.ignore || [])];
    if (move && (own.never || []).includes(move.k)) return false;
    const secret = s => hiddenIn(s, g.view(s, seat), '', [], skip).join('\n');
    return !g.isOver(after) && secret(before) === secret(after);
  } catch { return false; }
}

/** Add a kept state; the oldest go when there are too many or they get too big. */
export function keep(list, entry) {
  const out = [...(list || []), entry];
  while (out.length > UNDO_MAX || (out.length && JSON.stringify(out).length > UNDO_SIZE)) out.shift();
  return out;
}
