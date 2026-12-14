// Bot levels. Hard plays the bot's best move every time. Medium sometimes takes one of the next few
// moves in the bot's own ranking; Easy often takes any move from it. Used by the game server and tests.
export const BOT_LEVELS = ['easy', 'medium', 'hard'];
const SLIP = { easy: 0.6, medium: 0.25, hard: 0 };

/** The move a bot of this level makes. Falls back to the best move when a game has no ranking. */
export function levelMove(g, s, seat, level = 'hard', rnd = Math.random) {
  const slip = SLIP[level] || 0;
  if (!slip || typeof g.rankMoves !== 'function' || rnd() >= slip) return g.botMove(s, seat, rnd);
  const r = g.rankMoves(s, seat, rnd);
  if (!r || r.length < 2) return g.botMove(s, seat, rnd);
  const span = level === 'easy' ? r.length : Math.min(3, r.length);
  return r[1 + Math.floor(rnd() * (span - 1))].m;
}
