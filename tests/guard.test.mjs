// The game loop's guards (server/src/guard.js): a rules mistake can't break a table, corrupt its state or loop.
import { tryMove, botTurn, safely, stalled, STALL_LIMIT } from '../server/src/guard.js';
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', what); };

// a toy game: a counter that must go up by exactly 1; 'boom' throws halfway through changing the state
const toy = {
  applyMove(s, seat, m) { if (m === 'boom') { s.n = -999; throw new Error('rules bug'); } if (m !== s.n + 1) return 'Count up by one.'; s.n = m; return null; },
  botMove: s => s.n + 1, pass: s => { s.passes = (s.passes || 0) + 1; },
};
const s0 = { n: 1 };
check(tryMove(toy, s0, 0, 2).state.n === 2 && s0.n === 1, 'a good move gives a new state and leaves the old one alone');
check(tryMove(toy, s0, 0, 5).err === 'Count up by one.' && s0.n === 1, 'a refused move keeps the state');
const boom = tryMove(toy, s0, 0, 'boom');
check(boom.err === 'crash' && /rules bug/.test(boom.crash) && s0.n === 1, 'a move that throws halfway leaves the state untouched');

let t = botTurn(toy, s0, 0, () => 'boom');
check(t.state.n === 2 && t.problems.length === 1, "a bot's crashing pick falls back to its best move");
t = botTurn({ ...toy, botMove: () => 7 }, s0, 0, () => 9);
check(t.state.passes === 1 && t.state.n === 1 && t.problems.length === 2, 'when every move is refused, the bot passes');
t = botTurn({ ...toy, botMove: () => { throw new Error('bot bug'); }, pass: () => { throw new Error('pass bug'); } }, s0, 0, () => 9);
check(t.state === null && t.problems.length === 3, 'when nothing works, the turn reports failure instead of throwing');

check(safely(() => { throw new Error('x'); }, 'fallback') === 'fallback' && safely(() => 4, 0) === 4, 'read-only rules calls fall back when they throw');
const h = []; let stop = false;
for (let k = 0; k < STALL_LIMIT; k++) stop = stalled(h, 'same');
check(stop && !stalled([], 'a'), 'a table whose state stops changing is spotted');
const h2 = []; let s2 = false; for (let k = 0; k < 20; k++) s2 = s2 || stalled(h2, 'sig' + k);
check(!s2, 'a table that keeps changing is not');
process.exit(bad ? 1 : 0);
