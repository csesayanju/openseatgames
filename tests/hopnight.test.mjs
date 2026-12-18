// Hopnight rules: secret picks shown together, the sharing maths, first visits and lone bonuses, signs, the
// shortcut, seeding, hidden picks in view(), and bots of every level never refused (3 to 6 seats, full and quick).
import * as G from '../web/games/hopnight/engine.js';
import { levelMove } from '../web/games/levels.js';

let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.log('FAIL ' + what); } };
const seats = n => Array.from({ length: n }, () => ({ bot: true }));
/** A small seeded random source. */
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---- setup: the night, seeded
{
  const a = G.setup(seats(5), seeded(9)), b = G.setup(seats(5), seeded(9)), c = G.setup(seats(5), seeded(10));
  check(JSON.stringify(a.night) === JSON.stringify(b.night), 'the same seed deals the same night');
  check(JSON.stringify(a.night) !== JSON.stringify(c.night), 'another seed deals another night');
  check(a.rounds === G.ROUNDS && G.setup(seats(5), seeded(9), { quick: true }).rounds === G.QUICK_ROUNDS, 'full and quick lengths');
  check(a.night.every(h => h.open.length === G.OPEN && h.open.every(n => h.val[n] >= G.LOW && h.val[n] <= G.HIGH)), 'four open stalls worth 4 to 12');
  check(a.night.every((h, r) => !r || h.open.join() !== a.night[r - 1].open.join()), 'the open stalls change every hour');
  check(G.actors(a).join() === '0,1,2,3,4' && G.actor(a) === 0, 'everyone picks at once');
}

// ---- the sharing maths, first visits and the lone bonus
{
  const s = G.setup(seats(4), seeded(3));
  s.night[0] = { open: [0, 1, 2, 3], val: { 0: 11, 1: 7, 2: 5, 3: 4 } };
  s.players[2].stamps = [0]; // seat 2 has been to stall 0 before
  [[0, 0], [1, 0], [2, 0], [3, 1]].forEach(([seat, n]) => check(G.applyMove(s, seat, { k: 'pick', n }) === null, `pick by seat ${seat}`));
  // stall 0: 11 / 3 = 3 each; seats 0 and 1 first visit +2; seat 2 no bonus. Stall 1: 7 alone +3 +2 first = 12.
  check(s.players.map(p => p.points).join() === '5,5,3,12', `split ${s.players.map(p => p.points)}`);
  check(s.players[3].lone === 1 && s.players[3].stamps.join() === '1' && s.players[0].stamps.join() === '0', 'stamps and lone count');
  check(s.round === 1 && s.picks.every(p => p === null) && s.shown.picks.join() === '0,0,0,1', 'the hour is shown and the next starts');
  check(G.ranking(s)[0].seat === 3, 'ranking by points');
}

// ---- refusals
{
  const s = G.setup(seats(3), seeded(4)), shut = [...Array(G.STALLS).keys()].find(n => !s.night[0].open.includes(n)), open = s.night[0].open[0];
  check(G.applyMove(s, 0, { k: 'pick', n: shut }) !== null, 'a closed stall is refused');
  check(G.applyMove(s, 0, { k: 'pick', n: 'x' }) !== null && G.applyMove(s, 0, null) !== null && G.applyMove(s, 0, { k: 'dance' }) !== null, 'nonsense refused');
  check(G.applyMove(s, 0, { k: 'pick', n: open }) === null, 'a pick');
  check(G.applyMove(s, 0, { k: 'pick', n: open }) === "It isn't your turn.", 'a second pick is refused');
  check(G.applyMove(s, 0, { k: 'sign', n: open }) !== null, 'no sign after your pick');
  check(G.applyMove(s, 1, { k: 'sign', n: open }) === null && G.applyMove(s, 1, { k: 'sign', n: open }) !== null, 'one sign an hour');
  check(s.signs[1] === open && G.view(s, 2).signs[1] === open, 'signs are public at once');
}

// ---- hidden picks in view()
{
  const s = G.setup(seats(4), seeded(5)), [a, b] = s.night[0].open;
  G.applyMove(s, 0, { k: 'pick', n: a }); G.applyMove(s, 1, { k: 'shortcut' });
  const v2 = G.view(s, 2), v0 = G.view(s, 0), v1 = G.view(s, 1), w = G.view(s, null);
  check(v0.picks[0] === a && v2.picks[0] === true && w.picks[0] === true, 'others see only that a pick is in');
  check(v2.picks[1] === true && v2.players[1].shortcut === true && v1.picks[1] === G.WAIT, 'a shortcut stays secret before the reveal');
  check(!JSON.stringify(v2.picks).includes(String(a)) || v2.picks.every(p => p === null || p === true), 'no pick value leaks');
  G.applyMove(s, 2, { k: 'pick', n: b }); G.applyMove(s, 3, { k: 'pick', n: a });
  // now only the shortcut seat picks, seeing everyone else's picks
  check(s.second && G.actors(s).join() === '1', 'the shortcut seat picks after the others');
  const u = G.view(s, 1), x = G.view(s, 2);
  check(u.picks[0] === a && u.picks[2] === b && x.picks[3] === a && x.picks[1] === G.WAIT, 'first picks are shown to everyone in the shortcut step');
  check(G.applyMove(s, 0, { k: 'pick', n: b }) !== null && G.applyMove(s, 1, { k: 'shortcut' }) !== null, 'only the shortcut seat may move; one shortcut');
  check(G.applyMove(s, 1, { k: 'pick', n: b }) === null && s.round === 1 && s.history[0].late.join() === '1', 'the hour resolves after the shortcut pick');
  check(!s.players[1].shortcut, 'the shortcut is used up');
  // the bots read only the view: a bot deciding before others have picked gets the same move whatever they picked
  const t = G.setup(seats(3), seeded(6)), t2 = JSON.parse(JSON.stringify(t));
  G.applyMove(t, 0, { k: 'pick', n: t.night[0].open[0] }); G.applyMove(t2, 0, { k: 'pick', n: t2.night[0].open[3] });
  const m1 = JSON.stringify(G.levelMove(t, 1, 'hard', seeded(1))), m2 = JSON.stringify(G.levelMove(t2, 1, 'hard', seeded(1)));
  check(m1 === m2, 'a bot never reads another seat\'s hidden pick');
}

// ---- bots of every level play whole games, never refused, at every size
let games = 0;
for (const quick of [false, true]) for (let n = 2; n <= 6; n++) for (const level of ['easy', 'medium', 'hard']) for (let k = 0; k < 4; k++) {
  const s = G.setup(seats(n), seeded(100 * n + k), { quick });
  let moves = 0;
  while (!G.isOver(s) && moves++ < 500) {
    const a = G.actors(s); if (!a.length) break;
    const seat = a[Math.floor(Math.random() * a.length)]; // any seat on move, in any order
    const err = G.applyMove(s, seat, levelMove(G, s, seat, level));
    if (err) { check(false, `${level} bot refused at ${n} seats: ${err}`); break; }
    if (G.isOver(s) === false) check(G.suggest(s, G.actor(s)).length > 0 || s.second, 'suggestions for the seat on move');
  }
  check(G.isOver(s) && s.history.length === s.rounds, `${n} seats ${level}${quick ? ' quick' : ''} finished`);
  check(s.players.every(p => p.points >= s.rounds * G.LOW / n | 0), 'everyone scores something each hour');
  games++;
}

if (failed) { console.log(`${failed} Hopnight check(s) failed`); process.exit(1); }
console.log(`OK hopnight: ${games} bot games; sharing, bonuses, signs, shortcut, seeding and hidden picks checked`);
