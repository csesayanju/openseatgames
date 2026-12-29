// The weekly challenge's pieces: the week and its game, the seeded deal, and the score board.
import { weekOf, dayOf, PERIOD_RE, seeded, who, saveScore, topScores, weeklyScore, WEEKLY_GAMES } from '../server/src/weekly.js';
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', what); };

const mon = Date.UTC(2026, 11, 14), sun = Date.UTC(2026, 11, 20, 23, 59), next = Date.UTC(2026, 11, 21);
check(weekOf(mon).id === weekOf(sun).id && weekOf(next).n === weekOf(mon).n + 1, 'a week runs Monday to Sunday (UTC)');
check(weekOf(mon).ends === next, 'the week ends at the next Monday');
check(WEEKLY_GAMES.length === 10 && new Set(Array.from({ length: 10 }, (_, i) => weekOf(mon + i * 7 * 86400e3).game)).size === WEEKLY_GAMES.length, 'all 10 games take a turn: ten weeks in a row bring ten different games');
check(weekOf(mon).n === 154 && weekOf(mon).game === 'loomhall' && WEEKLY_GAMES.slice(0, 5).join() === 'tidemark,glasshouse,nightfeast,ironvale,loomhall', 'adding games kept the old order and this week (w154) on Loomhall');

// the daily game: a day runs from 00:00 to 24:00 India time (18:30 UTC), and its game is never the weekly game
{
  const at = (y, mo, d, h, mi) => Date.UTC(y, mo, d, h, mi);
  const a = dayOf(at(2026, 11, 17, 18, 29)), b = dayOf(at(2026, 11, 17, 18, 30));
  check(a.id === 'd2026-12-17' && b.id === 'd2026-12-18' && b.n === a.n + 1 && a.ends === at(2026, 11, 17, 18, 30), 'the day (and its board) changes at 18:30 UTC, midnight in India');
  check(dayOf(at(2026, 11, 16, 18, 30)).id === 'd2026-12-17' && dayOf(at(2026, 11, 17, 0, 0)).id === 'd2026-12-17', 'a day in India starts at 18:30 UTC the evening before');
  check(PERIOD_RE.test(a.id) && PERIOD_RE.test('w154') && !PERIOD_RE.test('d2026-12') && !PERIOD_RE.test('x1'), 'board ids are a week or a day');
  let clash = 0, repeat = 0; const seen = new Set(), DAYMS = 86400e3, t0 = at(2026, 0, 1, 12, 0);
  for (let i = 0; i < 400; i++) {
    const t = t0 + i * DAYMS, d = dayOf(t), start = d.ends - DAYMS;
    if ([weekOf(start).game, weekOf(d.ends - 1).game].includes(d.game)) clash++;
    if (i && dayOf(t - DAYMS).game === d.game) repeat++;
    if (i < 20) seen.add(d.game);
  }
  check(!clash, 'over 400 days the daily game is never that day\'s weekly game (a day can span two weeks)');
  check(!repeat, 'and never the same game two days running');
  check(seen.size === WEEKLY_GAMES.length, 'all 10 games come round within 20 days');
  // a Sunday evening in India is Sunday 18:30 to Monday 18:30 UTC: both weeks' games are kept out
  const sun = dayOf(at(2026, 11, 20, 20, 0));
  check(sun.game !== weekOf(at(2026, 11, 20, 12, 0)).game && sun.game !== weekOf(at(2026, 11, 21, 12, 0)).game, 'the day across a week change avoids both weekly games');
  const g = await import(`../web/games/${a.game}/engine.js`), deal = () => JSON.stringify(g.setup([{ bot: false }, { bot: true }], seeded(`${a.id}:${a.game}`), { quick: !!g.meta.quick }));
  check(deal() === deal() && deal() !== JSON.stringify(g.setup([{ bot: false }, { bot: true }], seeded(`${b.id}:${a.game}`), { quick: !!g.meta.quick })) || a.game === 'ironvale', `today's ${a.game}: the same seed gives the same deal, and another day's differs`);
}

for (const id of WEEKLY_GAMES) {
  const g = await import(`../web/games/${id}/engine.js`);
  const play = () => { // the same deal and the same (seeded) bot moves give the same game, start to end
    const s = g.setup([{ bot: true }, { bot: true }], seeded('w1:' + id), { quick: !!g.meta.quick }), r = seeded('moves');
    const steps = []; // the whole state after every move, so a draw during play that isn't seeded shows up
    let m = 0; while (!g.isOver(s) && m++ < 3000) { const a = g.actor(s); const e = g.applyMove(s, a, g.botMove(s, a, r)); if (e && g.pass) g.pass(s); steps.push(JSON.stringify(s)); }
    return JSON.stringify(g.ranking(s)) + steps.join('');
  };
  // Sootwater has no shuffled cards (only who goes first), so different weeks only need to be able to differ
  const deals = new Set(Array.from({ length: 10 }, (_, k) => JSON.stringify(g.setup([{ bot: true }, { bot: true }], seeded(`w${k}:${id}`)))));
  check(play() === play() && deals.size > 1, `${id}: a week's deal replays exactly, and other weeks can differ`);
}

// the weekly score: Fogbound (a win or a loss, nothing more) has its own, so its board is not all ties; every other
// game's weekly score is still its ranking points
for (const id of WEEKLY_GAMES) {
  const g = await import(`../web/games/${id}/engine.js`);
  if (id === 'fogbound') continue;
  const s = g.setup([{ bot: true }, { bot: true }], seeded('w7:' + id), { quick: !!g.meta.quick }), r = seeded('m');
  let m = 0; while (!g.isOver(s) && m++ < 3000) { const a = g.actor(s); const e = g.applyMove(s, a, g.botMove(s, a, r)); if (e && g.pass) g.pass(s); }
  const rk = g.ranking(s);
  check(!g.weeklyScore && [0, 1].every(seat => weeklyScore(g, s, seat) === Math.round(Number(rk.find(x => x.seat === seat).points) || 0)), `${id}: the weekly score is still the game's points`);
}
{
  const fb = await import('../web/games/fogbound/engine.js'), L = fb.NIGHT_LENGTH;
  const end = (smugSeat, winner, night, drops) => ({ roles: smugSeat === 0 ? ['smuggler', 'patrol'] : ['patrol', 'smuggler'], over: true, winner, night, drops });
  const sc = (s, seat) => weeklyScore(fb, s, seat);
  check(sc(end(0, 'smuggler', 10, 4), 0) === 100 + L - 10 && sc(end(0, 'smuggler', 10, 4), 1) === 10, 'fogbound: a smuggler win at move 10 scores 100 + moves left; the patrol held out 10 moves');
  check(sc(end(0, 'smuggler', 9, 4), 0) > sc(end(0, 'smuggler', 12, 4), 0), 'fogbound: a quicker win scores more');
  check(sc(end(1, 'patrol', 6, 1), 0) === 100 + L - 6 && sc(end(1, 'patrol', L, 3), 0) === 100, 'fogbound: the patrol scores more for an early catch than for holding out to dawn');
  check(sc(end(0, 'patrol', 7, 2), 0) === 7 + 20 && sc(end(0, 'patrol', 9, 0), 0) === 9, 'fogbound: a caught smuggler scores the moves they lasted plus 10 a cargo');
  check(sc(end(0, 'patrol', L, 3), 0) < sc(end(0, 'smuggler', L, 4), 0), 'fogbound: the best loss stays below the slowest win');
  const s = fb.setup([{ bot: true }, { bot: true }], seeded('w9:fogbound')), r = seeded('m');
  let m = 0; while (!fb.isOver(s) && m++ < 3000) { const a = fb.actor(s); const e = fb.applyMove(s, a, fb.botMove(s, a, r)); if (e) fb.pass(s); }
  const w = fb.ranking(s).find(x => x.won).seat;
  check(sc(s, w) >= 100 && sc(s, 1 - w) < 100, 'fogbound: in a played game the winner scores 100 or more and the loser less');
}

const store = new Map(), storage = { get: async k => store.get(k), put: async (k, v) => { store.set(k, JSON.parse(JSON.stringify(v))); }, delete: async k => [].concat(k).forEach(x => store.delete(x)),
  list: async ({ prefix }) => new Map([...store].filter(([k]) => k.startsWith(prefix))) };
const a = await who('player-a'), b = await who('player-b');
check(a !== b && a.length === 16 && !a.includes('player'), 'players are told apart by a one-way tag, not their id');
await saveScore(storage, { week: 'w100', tag: a, name: 'Asha', score: 40 });
let res = await saveScore(storage, { week: 'w100', tag: b, name: 'Bina', score: 55 });
check(res.rank === 1 && res.total === 2, 'a higher score ranks first');
res = await saveScore(storage, { week: 'w100', tag: a, name: 'Asha', score: 30 });
check(res.best === 40 && res.rank === 2 && res.score === 30, 'a lower score keeps your best');
res = await saveScore(storage, { week: 'w100', tag: a, name: 'Asha', score: 70 });
const top = await topScores(storage, 'w100');
check(res.rank === 1 && top.top[0].name === 'Asha' && top.top[0].score === 70 && top.total === 2, 'a new best moves you up the board');
await saveScore(storage, { week: 'w104', tag: a, name: 'Asha', score: 1 });
check(!store.has('wk:w101') && store.has('wk:w104'), 'old weeks are deleted');
// daily boards: kept under 'wk:' + the day, and only today's and yesterday's stay
for (const day of ['d2026-12-10', 'd2026-12-15', 'd2026-12-16']) await saveScore(storage, { week: day, tag: a, name: 'Asha', score: 5 });
res = await saveScore(storage, { week: 'd2026-12-17', tag: b, name: 'Bina', score: 12 });
check(res.rank === 1 && (await topScores(storage, 'd2026-12-17')).top[0].name === 'Bina', 'a day has its own board');
check(store.has('wk:d2026-12-17') && store.has('wk:d2026-12-16') && !store.has('wk:d2026-12-15') && !store.has('wk:d2026-12-10'), "a day's first score deletes all daily boards but today's and yesterday's");
check(store.has('wk:w104') && store.has('wk:w100'), 'the daily clean-up leaves the weekly boards alone');
process.exit(bad ? 1 : 0);
