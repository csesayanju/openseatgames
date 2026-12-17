// A test-only game for the "picks at the same time" contract (never shown on the site): every seat secretly picks a
// number from 1 to 5, the picks are shown together, and the highest number nobody else picked wins the round.
// Three rounds; most rounds won wins. The game server runs it only when started with TEST_GAMES=1 (tools/devserver.mjs).
import { stillToPick, hidePicks } from '../../web/games/together.js';

export const meta = { id: 'highpick', name: 'Highpick', minPlayers: 2, maxPlayers: 6, bots: true, skins: [], blurb: 'Test only.', time: '1 min', times: {} };
export const ROUNDS = 3, TOP = 5;

export function setup(seats) {
  return { round: 0, picks: seats.map(() => null), wins: seats.map(() => 0), shown: null, log: [], seq: 0 };
}
/** Every seat still to pick this round (empty once the game is over). */
export const actors = s => (isOver(s) ? [] : stillToPick(s.picks));
/** The first seat still to pick, for tools that step one seat at a time. */
export const actor = s => { const a = actors(s); return a.length ? a[0] : null; };
export const isOver = s => s.round >= ROUNDS;

export function applyMove(s, seat, m) {
  if (isOver(s)) return 'The game is over.';
  if (!actors(s).includes(seat)) return "It isn't your turn.";
  const n = m && m.n;
  if (!Number.isInteger(n) || n < 1 || n > TOP) return `Pick a number from 1 to ${TOP}.`;
  s.picks[seat] = n;
  if (stillToPick(s.picks).length) return null;
  // the last pick is in: show them all and score the round
  const count = n2 => s.picks.filter(x => x === n2).length;
  const best = Math.max(0, ...s.picks.filter(x => count(x) === 1));
  const winner = best ? s.picks.indexOf(best) : null;
  if (winner !== null) s.wins[winner]++;
  s.shown = { round: s.round, picks: s.picks.slice(), winner };
  s.log.unshift({ seq: ++s.seq, text: winner === null ? 'Nobody wins the round.' : `Seat ${winner + 1} wins the round with ${best}.` });
  s.picks = s.picks.map(() => null);
  s.round++;
  return null;
}
/** What one seat (null: a watcher) may see: its own pick, and only who else has picked. */
export const view = (s, you) => ({ ...s, picks: hidePicks(s.picks, you) });
export const botMove = (s, seat, rnd = Math.random) => ({ n: 1 + Math.floor(rnd() * TOP) });
export const rankMoves = () => Array.from({ length: TOP }, (_, i) => ({ m: { n: TOP - i }, v: TOP - i }));
export const ranking = s => s.wins.map((w, seat) => ({ seat, points: w })).sort((a, b) => b.points - a.points);
export const describe = (s, seat, m) => `Pick ${m.n}`;
