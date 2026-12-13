import * as G from '../web/games/loomhall/engine.js';

// a small seeded random so failures can be replayed
const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const all = s => [...s.bag, ...s.wheel.flat(), ...s.players.flatMap(p => p.loom.filter(t => t !== null)), ...(s.cut || [])];
const fail = msg => { throw new Error(msg); };

let games = 0, turns = 0;
const wins = { 2: [0, 0], 3: [0, 0, 0], 4: [0, 0, 0, 0] }, pts = { 2: [], 3: [], 4: [] };
for (let g = 0; g < 240; g++) {
  const n = 2 + (g % 3), rnd = rng(1000 + g);
  const s = G.setup(Array.from({ length: n }, () => ({ bot: true })), rnd);
  if (s.patterns.length !== G.PATTERN_COUNT || new Set(s.patterns).size !== G.PATTERN_COUNT) fail('patterns not dealt');
  let t = 0;
  while (!G.isOver(s) && t < 500) {
    const seat = G.actor(s), m = G.botMove(s, seat, rnd);
    const before = JSON.stringify(s.players[seat].loom.filter(x => x !== null).length);
    const err = G.applyMove(s, seat, m);
    if (err) fail(`bot move refused (${n}p game ${g}): ${err} ${JSON.stringify(m)}`);
    t++;
    const tiles = all(s);
    if (tiles.length !== G.TILES || new Set(tiles).size !== G.TILES) fail('tiles created or lost');
    if (s.players.some(p => p.silk < 0)) fail('negative silk');
    if (s.wheel.some(w => w.length > G.PER_SPACE)) fail('overfull space');
    if (+before >= s.players[seat].loom.filter(x => x !== null).length && !s.players[seat].discards) fail('nothing woven');
    for (const pid of s.patterns) {
      const c = s.claims[pid];
      if (new Set(c).size !== c.length) fail('pattern claimed twice');
      s.players.forEach((p, i) => { if (G.patternDone(p.loom, pid) !== c.includes(i)) fail('pattern claim out of step'); });
    }
    // the shuttle never stops on an empty space, and every seat can always move or is skipped
    if (!G.isOver(s) && !G.reachable(s, s.turn).length) fail('stuck seat given the turn');
  }
  if (!G.isOver(s)) fail('game did not finish');
  if (!s.players.some(p => G.isFull(p.loom))) fail('ended without a full cloth');
  if (s.players.some(p => p.discards)) fail('tiles were cut in a normal game');
  const r = G.ranking(s);
  r.forEach(x => {
    const sc = G.scoreOf(s, x.seat);
    if (x.points !== sc.colour + sc.motif + sc.pairs + sc.patterns + sc.silk - sc.discards) fail('score does not add up');
  });
  for (let i = 1; i < r.length; i++) if (r[i].points > r[i - 1].points) fail('ranking out of order');
  wins[n][r[0].seat]++; pts[n].push(...r.map(x => x.points));
  // everyone gets the same number of turns
  const woven = s.players.map(p => p.loom.filter(x => x !== null).length);
  if (new Set(woven).size !== 1) fail('uneven turns: ' + woven);
  games++; turns += t;
}

/* ---------- views ---------- */
{
  const s = G.setup([{}, {}, {}], rng(7));
  const v = G.view(s, 1), sv = G.view(s, null);
  if ('bag' in v || 'bag' in sv) fail('bag order leaked');
  if (v.bagCount !== s.bag.length) fail('bag count missing');
  if (JSON.stringify(v.wheel) !== JSON.stringify(s.wheel) || v.players[0].loom.length !== 16) fail('public table missing from view');
}

/* ---------- scoring edge cases ---------- */
const T = (c, m, k = 0) => (c << 4) | (m << 2) | k; // colour index, motif index, copy
{
  const loom = Array(16).fill(null);
  // row 1: four indigo tiles with four different motifs → 8 + 5, and no matching pairs
  [0, 1, 2, 3].forEach(i => { loom[i] = T(0, i); });
  let sc = G.clothScore(loom);
  if (sc.colour !== 8 || sc.motif !== 5 || sc.pairs !== 0) fail('row scoring wrong ' + JSON.stringify(sc));
  // row 2: four stars of different colours → 3 pairs in the row, plus 1 under the star above
  [4, 5, 6, 7].forEach((i, k) => { loom[i] = T(k, 1); });
  sc = G.clothScore(loom);
  if (sc.colour !== 8 || sc.motif !== 5 || sc.pairs !== 4) fail('pair scoring wrong ' + JSON.stringify(sc));
  // a partly woven column scores nothing
  if (G.clothScore([T(0, 0), null, null, null, T(0, 0), ...Array(11).fill(null)]).colour) fail('partial line scored');
}
{ // patterns: first gets 6, later 3; corners same colour
  const s = G.setup([{}, {}], rng(3));
  s.patterns = ['p0', 'p6', 'p9']; s.claims = { p0: [], p6: [], p9: [] };
  const corner = [0, 3, 12, 15];
  s.players[0].loom = Array(16).fill(null); corner.forEach((i, k) => { s.players[0].loom[i] = T(2, k); });
  if (!G.patternDone(s.players[0].loom, 'p0') || !G.patternDone(s.players[0].loom, 'p6')) fail('corner patterns not seen');
  s.claims.p0 = [1, 0];
  if (G.patternPoints(s, 0) !== 3 || G.patternPoints(s, 1) !== 6) fail('pattern points wrong');
}
{ // a real turn: silk for a finished row, the pattern claim and the refill
  const s = G.setup([{}, {}], rng(11));
  s.patterns = ['p8', 'p1', 'p2']; s.claims = { p8: [], p1: [], p2: [] };
  const p = s.players[0];
  p.loom = Array(16).fill(null); p.loom[0] = T(1, 2, 0); p.loom[1] = T(3, 2, 0);
  s.wheel[2] = [T(4, 2, 1), T(0, 2, 1)];
  [4, 5, 6, 7].forEach(i => { s.wheel[i] = []; });
  const bag0 = s.bag.length;
  const err = G.applyMove(s, 0, { space: 2, cells: [2, 3] });
  if (err) fail('legal move refused: ' + err);
  if (p.silk !== G.START_SILK + 1) fail('no silk for a finished row');
  if (s.claims.p8[0] !== 0) fail('row of one motif not claimed');
  if (p.dist !== 2 || s.shuttle !== 2) fail('shuttle did not move');
  if (s.wheel.filter(w => !w.length).length !== 0 || s.bag.length !== bag0 - 10) fail('wheel not refilled: ' + s.wheel.map(w => w.length));
  if (s.log[0].k !== 'refill' || s.log[1].k !== 'take' || s.log[1].lines !== 1) fail('log wrong');
}
{ // costs: up to 3 steps free, 1 silk each beyond; if the next three are empty the nearest is free
  const s = G.setup([{}, {}], rng(5));
  if (G.silkCost(s, 3) !== 0 || G.silkCost(s, 5) !== 2 || G.silkCost(s, 7) !== 4) fail('silk cost wrong');
  s.players[0].silk = 1;
  if (G.applyMove(s, 0, { space: 6, cells: [0, 1] }) === undefined) fail('overspent silk');
  s.wheel[1] = []; s.wheel[2] = []; s.wheel[3] = []; s.wheel[4] = [];
  s.players[0].silk = 0;
  if (G.silkCost(s, 5) !== 0 || G.silkCost(s, 6) !== 1) fail('nearest space not free');
  if (!G.reachable(s, 0).includes(5)) fail('nearest space unreachable');
}
{ // illegal moves
  const s = G.setup([{}, {}], rng(9));
  const bad = [
    [1, { space: 1, cells: [0, 1] }, 'turn'],
    [0, null, 'null'], [0, { space: 0, cells: [0, 1] }, 'own space'], [0, { space: 9, cells: [0, 1] }, 'off wheel'],
    [0, { space: 1, cells: [0] }, 'too few cells'], [0, { space: 1, cells: [0, 0] }, 'same cell'],
    [0, { space: 1, cells: [0, 16] }, 'off cloth'], [0, { space: 1, cells: [0, 1.5] }, 'fraction'], [0, { space: 1, cells: '01' }, 'string'],
  ];
  for (const [seat, m, why] of bad) if (!G.applyMove(s, seat, m)) fail('illegal move accepted: ' + why);
  s.players[0].loom[5] = T(0, 0);
  if (!G.applyMove(s, 0, { space: 1, cells: [5, 6] })) fail('woven over a tile');
  s.wheel[2] = [];
  if (!G.applyMove(s, 0, { space: 2, cells: [0, 1] })) fail('took from an empty space');
  if (G.applyMove(s, 0, { space: 1, cells: [0, 1] })) fail('legal move refused');
  if (s.turn !== 1) fail('turn did not pass');
}
{ // a full cloth cuts extra tiles away for −1 each, and ends the game after the round
  const s = G.setup([{}, {}], rng(13));
  const p = s.players[1];
  p.loom = Array.from({ length: 16 }, (_, i) => (i === 15 ? null : 40 + i));
  // keep the tiles unique: take those tiles out of the bag and wheel
  const used = new Set(p.loom.filter(x => x !== null));
  s.bag = s.bag.filter(t => !used.has(t)); s.wheel = s.wheel.map(w => w.filter(t => !used.has(t)));
  G.applyMove(s, 0, G.botMove(s, 0, rng(1)));
  const sp = G.reachable(s, 1).find(i => s.wheel[i].length === 2);
  if (sp === undefined) fail('no two-tile space for the test');
  if (!G.applyMove(s, 1, { space: sp, cells: [15, 14] })) fail('two cells accepted for one empty cell');
  if (G.applyMove(s, 1, { space: sp, cells: [15] })) fail('weaving the last cell refused');
  if (p.discards !== 1 || G.scoreOf(s, 1).discards !== 1) fail('cut tile not counted');
  if (!G.isOver(s)) fail('game did not end after the round with a full cloth');
}
{ // suggest gives legal, distinct moves with text
  const s = G.setup([{}, {}, {}], rng(21));
  const h = G.suggest(s, 0);
  if (!h.length || h.length > 3) fail('no suggestions');
  for (const x of h) { if (G.applyMove(JSON.parse(JSON.stringify(s)), 0, x.move)) fail('bad suggestion'); if (!/^Take .+ from space \d/.test(x.text)) fail('suggest text'); }
}

const avg = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
console.log(`OK loomhall: ${games} bot games, avg ${Math.round(turns / games)} moves; tiles, silk, patterns, scoring and hidden-info checks passed`);
if (process.argv.includes('--stats')) for (const n of [2, 3, 4]) console.log(`${n}p wins by seat ${wins[n].join('/')}, avg score ${avg(pts[n])}, min ${Math.min(...pts[n])}, max ${Math.max(...pts[n])}`);
