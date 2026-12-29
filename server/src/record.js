// The record of a game, kept with its table so that it can be reviewed when it is over: the first position and every move
// after it, with the seed of any chance the move used. Playing it again gives every position (web/analyse.js does).
//   rec = { first, moves: [[seat, move or null for a pass, seed or 0, tenths of a second taken, 1 when a stand-in played]] }
export const RECORD_SIZE = 400e3; // characters; a game that gets longer than this has no review

export const newSeed = () => (crypto.getRandomValues(new Uint32Array(1))[0] || 1);
export const startRecord = state => ({ first: structuredClone(state), moves: [], size: JSON.stringify(state).length });
/** Add a move. Returns the record, or null once it is too long to keep. */
export function record(rec, seat, move, seed, ms, auto) {
  if (!rec) return null;
  const e = [seat, move === undefined ? null : move, seed || 0, Math.max(0, Math.min(36000, Math.round((ms || 0) / 100)))]; if (auto) e.push(1);
  rec.size += JSON.stringify(e).length; rec.moves.push(e);
  return rec.size > RECORD_SIZE ? null : rec;
}
/** A move was taken back: the record goes back to when it had n moves. */
export const unrecord = (rec, n) => { if (rec && Number.isInteger(n)) rec.moves.length = Math.min(rec.moves.length, n); return Number.isInteger(n) ? rec : null; };
