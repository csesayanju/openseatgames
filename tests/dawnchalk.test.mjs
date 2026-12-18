// Dawnchalk rules: seeding, the mirror, smudges and scoring, picks hidden until everyone has drawn,
// moves refused when they should be, and bots of every level never refused (in every step, all seats at once).
import * as G from '../web/games/dawnchalk/engine.js';
import { levelMove } from '../web/games/levels.js';

const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
let checks = 0;
const ok = (c, msg) => { checks++; if (!c) { console.log(`FAIL dawnchalk: ${msg}`); process.exit(1); } };
const seats = n => Array.from({ length: n }, () => ({ bot: true }));
const at = (r, c) => r * G.SIZE + c;

// ---- seeding: the same seed deals the same strokes and mirrors; everyone shares one deal; quick is shorter
{
  const a = G.setup(seats(3), rng(42)), b = G.setup(seats(5), rng(42)), c = G.setup(seats(3), rng(43));
  ok(JSON.stringify([a.strokes, a.mirrors]) === JSON.stringify([b.strokes, b.mirrors]), 'the same seed deals the same strokes and mirrors');
  ok(JSON.stringify(a.strokes) !== JSON.stringify(c.strokes), 'another seed deals other strokes');
  ok(a.strokes.length === G.STEPS && a.mirrors.length === G.STEPS, `a game has ${G.STEPS} strokes`);
  ok(G.setup(seats(2), rng(1), { quick: true }).strokes.length === G.QUICK_STEPS, `a quick game has ${G.QUICK_STEPS} strokes`);
  for (let k = 0; k < 200; k++) {
    const s = G.setup(seats(1), rng(k));
    ok(s.strokes.every(([x, y]) => x >= 0 && x < 4 && y >= 0 && y < 4), 'stroke colours are 0-3');
    ok(s.mirrors.every((m, i) => G.MIRRORS.includes(m) && !(i >= 2 && m === s.mirrors[i - 1] && m === s.mirrors[i - 2])), 'never three mirrors alike in a row');
  }
}

// ---- the mirror: each is its own inverse, a half turn is left-right then top-bottom
for (const m of G.MIRRORS) for (let i = 0; i < G.CELLS; i++) ok(G.mirror(m, G.mirror(m, i)) === i, `${m} undoes itself`);
ok(G.mirror('lr', at(1, 1)) === at(1, 4) && G.mirror('tb', at(1, 1)) === at(4, 1) && G.mirror('diag', at(1, 4)) === at(4, 1) && G.mirror('turn', at(0, 0)) === at(5, 5), 'mirrors land where they should');

// ---- one step by hand: copies, a smudge, same-colour copies, and the score
{
  const s = G.setup(seats(2), rng(5));
  s.strokes[0] = [0, 1]; s.mirrors[0] = 'lr'; s.strokes[1] = [2, 2]; s.mirrors[1] = 'lr';
  s.players[1].grid[at(0, 4)] = 3; // seat 1 has blue where its copy will land
  ok(G.actor(s) === 0 && G.actors(s).join() === '0,1', 'everyone places at once');
  ok(G.applyMove(s, 0, { cells: [at(0, 1), at(0, 2)] }) === null, 'a stroke on two empty cells side by side is fine');
  ok(G.actors(s).join() === '1', 'a seat that has drawn waits for the others');
  ok(G.applyMove(s, 0, { cells: [at(2, 1), at(2, 2)] }) === "It isn't your turn.", 'a seat cannot draw twice in one step');
  // hidden picks: seat 1 and a watcher see only that seat 0 has drawn, never where
  const v1 = G.view(s, 1), vw = G.view(s, null), v0 = G.view(s, 0);
  ok(v1.picks[0] === true && vw.picks[0] === true && v1.picks[1] === null, 'others see only that a pick is in');
  ok(JSON.stringify(v0.picks[0]) === JSON.stringify({ cells: [at(0, 1), at(0, 2)] }), 'you see your own pick');
  ok(!JSON.stringify(v1).includes(`"cells":[${at(0, 1)},${at(0, 2)}]`), 'your pick is nowhere in a rival\'s view');
  ok(v1.strokes === undefined && v1.mirrors === undefined && v1.ahead.length === 3 && JSON.stringify(v1.stroke) === '[0,1]', 'later strokes stay hidden; three mirrors are on show');
  ok(G.applyMove(s, 1, { cells: [at(0, 0), at(0, 1)] }) === null, 'the last pick resolves the step');
  const p0 = s.players[0].grid, p1 = s.players[1].grid;
  ok(p0[at(0, 1)] === 0 && p0[at(0, 2)] === 1 && p0[at(0, 4)] === 0 && p0[at(0, 3)] === 1, 'the left-right copy is drawn');
  ok(s.players[0].smudges === 0, 'copies on empty cells do not smudge');
  ok(p1[at(0, 5)] === 0 && p1[at(0, 4)] === 3 && s.players[1].smudges === 1, 'a copy on another colour smudges and leaves the cell as it was');
  ok(G.scoreOf(s, 1).total === -G.SMUDGE, 'a smudge costs 2');
  ok(s.step === 1 && s.picks.every(x => x === null) && s.shown.picks[0].copies.length === 2, 'the step moves on and the picks are shown');
  // step 2: [ochre, ochre]; a copy on its own colour is free, and shapes score
  const g = s.players[0].grid; g.fill(null); g[at(3, 0)] = 2; g[at(3, 5)] = 2;
  ok(G.applyMove(s, 0, { cells: [at(3, 1), at(3, 2)] }) === null && G.applyMove(s, 1, { cells: [at(5, 0), at(5, 1)] }) === null, 'step 2 is drawn');
  ok(s.players[0].smudges === 0 && g.filter(x => x === 2).length === 6, 'copies on the same colour change nothing');
  ok(G.scoreOf(s, 0).shapes === 12, 'a shape of 6 scores 2 a cell');
}
{ // shape sizes
  const grid = Array(G.CELLS).fill(null);
  grid[0] = 1; grid[1] = 1; ok(G.shapesOf(grid).length === 1 && G.shapePoints(2) === 0, 'two cells are not a shape yet');
  grid[2] = 1; ok(G.shapePoints(G.shapesOf(grid)[0].cells.length) === 3, 'a shape of 3 scores 3');
  grid[7] = 1; grid[13] = 1; ok(G.shapePoints(5) === 5 && G.shapesOf(grid)[0].cells.length === 5, 'cells side by side join one shape');
  grid[6] = 2; ok(G.shapesOf(grid).length === 2, 'another colour is another shape');
}

// ---- refused moves
{
  const s = G.setup(seats(1), rng(9));
  ok(G.applyMove(s, 0, { cells: [0, 2] }) === 'The two cells must be side by side.', 'cells apart are refused');
  ok(G.applyMove(s, 0, { cells: [5, 6] }) === 'The two cells must be side by side.', 'a row end and the next row start are not side by side');
  ok(G.applyMove(s, 0, { cells: [3, 3] }) === 'The two cells must be side by side.', 'one cell twice is refused');
  ok(G.applyMove(s, 0, { cells: [0, 99] }) === 'Choose two cells for the stroke.', 'cells off the doorstep are refused');
  ok(G.applyMove(s, 0, { drop: true }) === 'There is still room for this stroke.', 'a stroke can be let go only with no room');
  ok(G.applyMove(s, 0, null) === 'Unknown move.', 'no move is refused');
  s.players[0].grid[0] = 1;
  ok(G.applyMove(s, 0, { cells: [0, 1] }) === 'A stroke only goes on empty cells.', 'chalked cells are refused');
  s.players[0].grid = s.players[0].grid.map((x, i) => ((Math.floor(i / 6) + i) % 2 ? 1 : null)); // a checkerboard: no room
  ok(!G.hasRoom(s.players[0].grid) && G.applyMove(s, 0, { drop: true }) === null && s.players[0].dropped === 1, 'with no room the stroke is let go');
  ok(G.rankMoves(G.setup(seats(1), rng(3)), 0).length > 0, 'bots always have a move');
}

// ---- bots of every level, every player count, full and quick: never refused, the game ends, picks resolve together
let games = 0;
const avg = { easy: 0, medium: 0, hard: 0 }, n0 = { easy: 0, medium: 0, hard: 0 };
for (let g = 0; g < 90; g++) {
  const n = 1 + (g % 6), quick = g % 4 === 3, rnd = rng(500 + g), lv = ['easy', 'medium', 'hard'];
  const s = G.setup(seats(n), rnd, { quick });
  let moves = 0;
  while (!G.isOver(s) && moves++ < 200) {
    const step = s.step;
    for (const seat of G.actors(s)) {
      const before = JSON.stringify(s.players.map(p => p.grid));
      const err = G.applyMove(s, seat, levelMove(G, s, seat, lv[seat % 3], rnd));
      ok(!err, `a ${lv[seat % 3]} bot was refused: ${err}`);
      if (s.step === step) ok(JSON.stringify(s.players.map(p => p.grid)) === before, 'no doorstep changes until everyone has drawn');
    }
    ok(s.step === step + 1, 'a step ends when all seats have drawn');
    if (!G.isOver(s)) for (let i = 0; i < n; i++) ok(G.view(s, i).picks.every(x => x === null), 'a new step starts with no picks');
  }
  ok(G.isOver(s) && G.actors(s).length === 0 && G.actor(s) === null, 'the game ends with nobody on move');
  ok(s.step === (quick ? G.QUICK_STEPS : G.STEPS), 'every stroke was drawn');
  const r = G.ranking(s);
  ok(r.length === n && r[0].won && r.every((x, i) => !i || x.points <= r[i - 1].points), 'ranking is sorted and has a winner');
  s.players.forEach((p, i) => { const l = lv[i % 3]; if (!quick) { avg[l] += G.scoreOf(s, i).total; n0[l]++; } });
  ok(G.view(s, 0).stroke === null && Array.isArray(G.view(s, 0).strokes), 'once over, the whole deal is shown');
  games++;
}
const mean = l => (n0[l] ? avg[l] / n0[l] : 0);
ok(mean('hard') > mean('medium') && mean('medium') > mean('easy'), `bots get better by level (easy ${mean('easy').toFixed(1)}, medium ${mean('medium').toFixed(1)}, hard ${mean('hard').toFixed(1)})`);
// suggestions are legal moves
{ const s = G.setup(seats(2), rng(77)); const h = G.suggest(s, 0); ok(h.length === 3 && h.every(x => G.applyMove(JSON.parse(JSON.stringify(s)), 0, x.move) === null && /now$/.test(x.text)), 'suggestions are legal and described'); }

console.log(`OK dawnchalk: ${games} bot games, ${checks} checks; seeding, mirrors, smudges, scoring, hidden picks and bot levels passed (avg easy ${mean('easy').toFixed(1)}, medium ${mean('medium').toFixed(1)}, hard ${mean('hard').toFixed(1)})`);
