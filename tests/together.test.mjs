// Picks at the same time (server/src/turns.js, web/games/together.js, the test game tests/engines/highpick.js):
// whose move it is, per-seat clocks and deadlines, and picks hidden until all are in. tests/server.test.mjs plays the
// same game through the real Room.
import { together, actorsOf, nextClocks, seatDue } from '../server/src/turns.js';
import { stillToPick, hidePicks } from '../web/games/together.js';
import { GAMES } from '../server/src/games.js';
import * as H from './engines/highpick.js';
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', what); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// one seat at a time: every turn-by-turn game is unchanged (games that opt in with actors(), like Floodward, pick at once)
const SEQ = Object.entries(GAMES).filter(([, g]) => typeof g.actors !== 'function');
for (const [id, g] of SEQ) {
  const s = g.setup([{ bot: false }, { bot: true }]);
  if (together(g) || !same(actorsOf(g, s), [g.actor(s)])) check(false, `${id}: one seat on move, as actor() says`);
}
check(SEQ.length === 10, 'the 10 turn-by-turn games all move one seat at a time, as before');
for (const [id, g] of Object.entries(GAMES).filter(([, x]) => typeof x.actors === 'function')) {
  const n = Math.max(2, g.meta.minPlayers || 2), s = g.setup(Array.from({ length: n }, (_, i) => ({ bot: i > 0 })));
  // a game may also have both: turns first, then a secret pick together (Shoalhold); its own test checks the picks
  if (g.view(s, null).oneByOne) { check(together(g) && same(actorsOf(g, s), [g.actor(s)]), `${id}: turns first, one seat on move`); continue; }
  check(together(g) && same(actorsOf(g, s), [...Array(n).keys()]), `${id}: everyone on move at once`);
}
check(same(actorsOf({ actor: () => null }, {}), []), 'nobody on move: an empty list');
check(same(actorsOf({ actors: () => null }, {}), []) && same(actorsOf({ actors: () => [2, 0, 2, -1, 'x'] }, {}), [2, 0]), 'actors(): null is nobody; repeats and junk are dropped');

// clocks: seats still on move keep theirs; new seats and the mover start now
check(same(nextClocks([0, 1, 2], { 0: 5, 1: 6, 2: 7 }, 1, [0, 2], 100), { 0: 5, 2: 7 }), 'a pick leaves the others’ clocks running');
check(same(nextClocks([2], { 2: 7 }, 2, [0, 1, 2], 100), { 0: 100, 1: 100, 2: 100 }), 'a new round starts every clock again');
check(same(nextClocks([0, 1], null, 0, [0, 1], 100), { 0: 100, 1: 100 }), 'without clocks yet, everyone starts now');

// deadlines per seat
const o = { at: 1000, pause: 40, timerMs: 0, awayMs: 2000, connected: true };
check(seatDue({ bot: true }, o) === 1040, 'a bot moves after the pause');
check(seatDue({}, o) === null && seatDue({}, { ...o, timerMs: 500 }) === 1500, 'a player has no deadline, or the move timer');
check(seatDue({ goneAt: 1200 }, { ...o, connected: false }) === 3200 && seatDue({ goneAt: 1200 }, { ...o, connected: false, timerMs: 500 }) === 1500, 'a dropped player gets a stand-in after the away time (or the timer, if sooner)');
check(seatDue({ auto: true }, { ...o, connected: false }) === 1080, 'a stand-in already playing for someone moves at bot speed');

// the helpers and the test game
check(same(stillToPick([3, null, undefined, 1]), [1, 2]) && same(hidePicks([3, null, 2], 0), [3, null, true]) && same(hidePicks([3, null, 2], null), [true, null, true]), 'helpers: who is still to pick; picks hidden from others');
const s = H.setup([{}, {}, {}, {}]);
check(same(H.actors(s), [0, 1, 2, 3]), 'every seat picks at once');
check(H.applyMove(s, 2, { n: 4 }) === null && same(H.actors(s), [0, 1, 3]), 'a pick takes that seat off the list');
check(H.applyMove(s, 2, { n: 5 }) === "It isn't your turn.", 'a seat that has picked cannot pick again');
check(H.view(s, 0).picks[2] === true && H.view(s, 2).picks[2] === 4 && H.view(s, null).picks[2] === true, 'others see that seat 3 has picked, never what');
check(!JSON.stringify(H.view(s, 0)).includes('"n":4') && JSON.stringify(H.view(s, 0).picks) === '[null,null,true,null]', 'the pick is not in the view sent to others');
H.applyMove(s, 0, { n: 5 }); H.applyMove(s, 1, { n: 5 }); H.applyMove(s, 3, { n: 1 });
check(s.round === 1 && same(s.shown.picks, [5, 5, 4, 1]) && s.shown.winner === 2 && s.wins[2] === 1 && same(H.actors(s), [0, 1, 2, 3]), 'the last pick shows them all and scores the round (highest unique: 4)');
for (let r = 1; r < H.ROUNDS; r++) for (const i of [0, 1, 2, 3]) H.applyMove(s, i, { n: 1 });
check(H.isOver(s) && same(H.actors(s), []) && H.actor(s) === null, 'after the last round nobody is on move');
process.exit(bad ? 1 : 0);
