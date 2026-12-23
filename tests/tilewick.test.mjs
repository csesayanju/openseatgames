// Tilewick rules: the tile set, matching sides, joined roads, towns and fields (loops, helpers meeting, bridges, fields split
// by roads and by the edge of the map), scoring, helpers coming home, the end and its ties, the hidden bag, tiles that fit
// nowhere, the quick game, bots of every level never refused (2 to 5 seats), and every text worded in Desi and Bangla.
import fs from 'node:fs';
import * as G from '../web/games/tilewick/engine.js';
import { levelMove } from '../web/games/levels.js';
import { skinOf } from '../web/games/tilewick/view.js';
import { skinned } from '../web/games/tilewick/howto.js';
import { swapper } from '../web/games/reword.js';

let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.log('FAIL ' + what); } };
const seats = n => Array.from({ length: n }, () => ({ bot: true }));
/** A small seeded random source. */
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const errors = new Set(); // every refusal met below, checked for words at the end
const T = G.typeOf, put = (x, y, r = 0, on = null) => ({ k: 'put', x, y, r, on });
const no = (s, seat, m, what, say) => { const was = JSON.stringify(s), e = G.applyMove(s, seat, m); if (e) errors.add(e); check(!!e && (!say || e === say), `refused: ${what} (${e})`); check(JSON.stringify(s) === was, `${what}: a refusal changes nothing`); };
const yes = (s, m, what) => { const e = G.applyMove(s, s.turn, m); check(e === null, `${what}: ${e}`); };
/** A table with this map: tiles [x, y, id, quarter turns], helpers [seat, index of tile, part], the tile in play, the bag. */
function table(tiles, men = [], tile = 'straight', { n = 2, bag = 20, quick = false } = {}) {
  const s = G.setup(seats(n), seeded(1), { quick });
  s.tiles = tiles.map(([x, y, id, r = 0]) => [x, y, T(id), r, -1]); s.men = men.map(([p, i, on]) => ({ p, i, on }));
  s.players.forEach((p, i) => { p.left = G.HELPERS - s.men.filter(h => h.p === i).length; });
  s.tile = T(tile); s.deck = Array(bag).fill(T('straight')); return s;
}
/** The feature that part `key` of tile i belongs to. */
const feat = (s, i, key) => { const F = G.features(s); return F.list[F.comp[i][G.TILES[s.tiles[i][2]].segs.findIndex(g => g.key === key)]]; };
const same = (s, i, a, j, b) => feat2(s, i, a) === feat2(s, j, b), feat2 = (s, i, key) => G.features(s).comp[i][G.TILES[s.tiles[i][2]].segs.findIndex(g => g.key === key)];
const points = s => s.players.map(p => p.points).join();

// ---- the tile set
{
  check(G.TILES.reduce((a, t) => a + t.count, 0) === 61 && new Set(G.TILES.map(t => t.id)).size === G.TILES.length, '61 tiles, each kind once');
  for (const t of G.TILES) for (let r = 0; r < 4; r++) {
    const q = t.rot[r];
    for (let e = 0; e < 4; e++) {
      const c = q.sides[e], j = q.side[e], [a, b] = [q.half[2 * e], q.half[2 * e + 1]];
      check(c === 'F' ? j === -1 && a >= 0 && a === b : j >= 0 && t.segs[j].kind === c.toLowerCase(), `${t.id} turned ${r}: side ${e} has its part`);
      check(c === 'T' ? a === -1 && b === -1 : a >= 0 && b >= 0 && t.segs[a].kind === 'f' && t.segs[b].kind === 'f', `${t.id} turned ${r}: field beside side ${e}`);
    }
  }
  check(G.TILES.find(t => t.id === 'cross').turns.length === 1 && G.TILES.find(t => t.id === 'straight').turns.length === 2 && G.TILES.find(t => t.id === 'gate').turns.length === 4, 'turns that look the same are listed once');
}
// ---- setup, seeded, equal turns, a bag nobody sees
{
  const a = G.setup(seats(4), seeded(9)), b = G.setup(seats(4), seeded(9)), c = G.setup(seats(4), seeded(10));
  check(JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(a.deck) !== JSON.stringify(c.deck), 'the seed decides the bag');
  for (let n = 2; n <= 5; n++) for (const quick of [false, true]) {
    const s = G.setup(seats(n), seeded(n), { quick }), draws = G.drawsFor(n, quick);
    check(s.deck.length + 1 === draws && draws % n === 0 && draws === (quick ? (n === 5 ? 35 : 36) : 60), `${n} seats${quick ? ' quick' : ''}: ${draws} tiles, the same number each`);
    for (const seat of [undefined, null, 0, n - 1]) { const v = G.view(s, seat); check(!('deck' in v) && v.deckCount === s.deck.length, 'the bag is only a number'); }
    const w = G.setup(seats(n), seeded(n), { quick }); w.deck.reverse();
    check(JSON.stringify(G.view(s)) === JSON.stringify(G.view(w)), 'nothing in the view depends on the order in the bag');
  }
  const s = G.setup(seats(3), seeded(4)), t = JSON.parse(JSON.stringify(s)); t.deck.reverse();
  for (const level of ['easy', 'medium', 'hard']) check(JSON.stringify(G.botMove(s, 0, seeded(1), level)) === JSON.stringify(G.botMove(t, 0, seeded(1), level)), 'a bot never reads the bag');
}
// ---- where a tile may go
{
  const s = table([[0, 0, 'gate']]); // a town on top, a road going down
  no(s, 1, put(0, 1), 'another seat', "It isn't your turn."); no(s, 0, null, 'nonsense'); no(s, 0, { k: 'dance' }, 'an unknown move'); no(s, 0, put(0, 1, 4), 'five quarter turns'); no(s, 0, put(0.5, 1), 'half a place');
  no(s, 0, put(0, 0), 'on a tile', 'There is already a tile there.'); no(s, 0, put(1, 1), 'corner to corner', 'A tile has to touch the map.'); no(s, 0, put(7, 7), 'far away', 'A tile has to touch the map.');
  no(s, 0, put(0, 1, 1), 'a field against a road', "The sides don't match there."); no(s, 0, put(0, -1, 0), 'a road against a town', "The sides don't match there.");
  no(s, 0, put(0, 1, 0, 't0'), 'a part the tile lacks', 'There is no such place on this tile.');
  const at = G.places(s).map(c => `${c.x},${c.y}:${c.turns}`).join(' '); check(at === '-1,0:0 1,0:0 0,1:0', `places of a straight road: ${at}`);
  s.players[0].left = 0; no(s, 0, put(0, 1, 0, 'r0'), 'nobody at home', 'All your helpers are on the map.'); s.players[0].left = 7;
  yes(s, put(0, 1, 0, 'r0'), 'a matching tile'); check(s.turn === 1 && s.players[0].left === 6 && s.men.length === 1, 'the helper is on the map, the turn moves on');
  s.tile = T('straight'); no(s, 1, put(0, 2, 0, 'r0'), 'a road already taken, from its other end', 'Someone is already on that road.');
  yes(s, put(0, 2, 0, 'f0'), 'the field beside it is free');
}
// ---- roads: ends, a loop, a bridge
{
  const s = table([[0, 0, 'gate'], [0, 1, 'straight']], [[0, 1, 'r0']], 'mill'); yes(s, put(0, 2, 2), 'the road ends at a mill');
  check(points(s) === '3,0' && s.players[0].left === 7 && !s.men.length, `three tiles, 3 points, the helper comes home: ${points(s)}`);
  const ring = table([[0, 0, 'bend', 3], [1, 0, 'bend', 0], [1, 1, 'bend', 1]], [[1, 0, 'r0']], 'bend'); yes(ring, put(0, 1, 2), 'the last bend of a loop');
  check(points(ring) === '0,4', `a loop of four has no ends and scores 4: ${points(ring)}`);
  // inside and outside of the loop are two fields
  check(!same(ring, 0, 'f0', 0, 'f1') && G.features(ring).list.filter(f => f.kind === 'f').length === 2, 'a closed loop cuts the field in two');
  const taken = table([[0, 0, 'bend', 3], [1, 0, 'bend', 0], [1, 1, 'bend', 1]], [], 'bend'); yes(taken, put(0, 1, 2, 'r0'), 'a helper on the tile that closes the loop'); check(points(taken) === '4,0' && taken.players[0].left === 7, 'it scores and comes straight home');
  const b = table([[0, 0, 'bridge']]), cross = b.tiles[0][2]; check(G.TILES[cross].segs.filter(g => g.kind === 'r').length === 2 && !same(b, 0, 'r0', 0, 'r1'), 'roads on a bridge do not join');
  b.men = [{ p: 1, i: 0, on: 'r0' }]; const free = G.standable(b, G.features(b), 0, 1, 0).concat(G.standable(b, G.features(b), 1, 0, 1)).filter(q => q.kind === 'r'); check(free.length === 1, 'the other road over the bridge is free');
  // a road that goes round and over its own bridge is one road, and each tile counts once
  const o = table([[0, 0, 'bridge'], [1, 0, 'bend', 0], [1, 1, 'bend', 1]], [[0, 0, 'r0']], 'bend'); check(!same(o, 0, 'r0', 0, 'r1'), 'not yet joined');
  yes(o, put(0, 1, 2), 'the road comes round'); check(same(o, 0, 'r0', 0, 'r1') && feat(o, 0, 'r0').tiles.length === 4 && feat(o, 0, 'r0').open === 2, 'over and under are one road of 4 tiles with 2 open ends');
}
// ---- towns: markets, closing, two helpers meeting (more helpers, a tie, both on one tile)
{
  const s = table([[0, 0, 'cornermarket', 1], [0, 1, 'hamlet', 0]], [[0, 0, 't0']], 'hamlet'); // towns right and below
  const f = feat(s, 0, 't0'); check(f.tiles.length === 2 && f.open === 1 && f.markets === 1 && G.pointsOf(f, G.features(s)) === 3, 'an open town: 1 a tile, 1 a market');
  yes(s, put(1, 0, 3), 'the last wall'); check(points(s) === '8,0', `3 tiles and a market: 8 (${points(s)})`);
  // two towns with helpers become one
  const meet = men => { const m = table([[0, 0, 'hamlet', 1], [2, 0, 'hamlet', 3], [0, 1, 'shrine'], [1, 1, 'shrine']], men, 'band'); const turn = [0, 1].find(r => G.fits(m.tile, r, G.frontier(m.tiles).get([...G.frontier(m.tiles).keys()].find(k => { const c = G.frontier(m.tiles).get(k); return c.x === 1 && c.y === 0; })).p)); check(turn !== undefined, 'the band fits between'); yes(m, put(1, 0, turn), 'two towns meet'); return m; };
  check(points(meet([[0, 0, 't0'], [1, 1, 't0']])) === '6,6', 'one helper each: both score all of it');
  const both = meet([[0, 0, 't0'], [1, 1, 't0']]); check(both.players.every(p => p.left === 7), 'and both come home');
  const more = meet([[0, 0, 't0'], [1, 1, 't0'], [1, 1, 't0']]); check(points(more) === '0,6' && more.players.every(p => p.left === 7), 'more helpers take it all, and everybody comes home');
  const mid = table([[0, 0, 'hamlet', 1], [2, 0, 'hamlet', 3]], [[0, 0, 't0']], 'band'); no(mid, 0, put(1, 0, 1, 't0'), 'joining with a helper on the new tile', 'Someone is already on that town.');
  // one town reached twice by the same tile counts it once
  const ring = table([[0, 0, 'corner', 1], [1, 0, 'corner', 2], [0, 1, 'corner', 0]], [[1, 0, 't0']], 'corner'); // a town around one shared corner
  yes(ring, put(1, 1, 3), 'the fourth corner'); check(points(ring) === '0,8' && feat(ring, 0, 't0').tiles.length === 4, `four tiles in a ring: 8 (${points(ring)})`);
}
// ---- shrines
{
  const around = [[0, 0, 'shrine'], [-1, -1, 'shrine'], [0, -1, 'shrine'], [1, -1, 'shrine'], [-1, 0, 'shrine'], [1, 0, 'shrine'], [-1, 1, 'shrine'], [0, 1, 'shrine']];
  const s = table(around, [[1, 0, 's']], 'shrine'); check(feat(s, 0, 's').open === 1 && G.pointsOf(feat(s, 0, 's'), G.features(s)) === 8, 'one place empty: 8 so far');
  check(G.pointsNow(s, 0, put(1, 1)) === 0 && G.pointsNow({ ...s, turn: 1 }, 1, put(1, 1)) === 9, 'the points a move brings');
  yes(s, put(1, 1), 'another player fills the last place'); check(points(s) === '0,9' && s.players[1].left === 7, 'a shrine scores 9 for the player standing there, whoever finishes it');
  const own = table(around.slice(1).concat([[1, 1, 'shrine']]), [], 'shrine'); yes(own, put(0, 0, 0, 's'), 'a shrine into the gap'); check(points(own) === '9,0' && own.players[0].left === 7, 'a shrine placed in a full ring scores at once');
}
// ---- fields: split by roads, joined round the end of a road, cut by towns, the edge of the map, and scoring
{
  const s = table([[0, 0, 'straight'], [0, 1, 'straight']]); check(!same(s, 0, 'f0', 0, 'f1') && same(s, 0, 'f0', 1, 'f0') === !same(s, 0, 'f0', 1, 'f1'), 'a road splits the field in two, all along');
  const m = table([[0, 0, 'straight'], [0, 1, 'mill', 2], [1, 0, 'shrine'], [-1, 0, 'shrine']]); check(same(m, 0, 'f0', 0, 'f1') && same(m, 2, 'f0', 3, 'f0'), 'round the mill at the end of a road both sides are one field');
  check(!same(table([[0, 0, 'cross']]), 0, 'f0', 0, 'f1') && new Set(G.features(table([[0, 0, 'cross']])).comp[0]).size === G.TILES[T('cross')].segs.length, 'four fields around a crossing');
  // a road that runs off the edge of the map splits too; it does not join round the outside
  const off = table([[0, 0, 'straight'], [1, 0, 'shrine'], [-1, 0, 'shrine']]); check(!same(off, 1, 'f0', 2, 'f0'), 'fields do not join round the outside of the map');
  const wall = table([[0, 0, 'band', 0], [1, 0, 'shrine'], [-1, 0, 'shrine']]); check(!same(wall, 0, 'f0', 0, 'f1'), 'a town across a tile splits the field');
  // 2 finished towns and an unfinished one beside a field
  const end = table([[0, 0, 'facing'], [0, -1, 'hamlet', 2], [0, 1, 'hamlet', 0], [1, 0, 'hamlet', 1]], [[0, 0, 'f0'], [1, 3, 'f0'], [1, 1, 'f0']], 'shrine', { bag: 0 });
  const f = feat(end, 0, 'f0'); check(f.men.length === 2 && f.towns.size === 3 && G.pointsOf(f, G.features(end)) === 2 * G.FIELD, 'a field counts each finished town beside it once');
  yes(end, put(-1, 0), 'the last tile'); check(end.over && points(end) === '6,9' && end.players[1].final === 9, `field: 6 each for the shared field, 3 for the field behind (${points(end)})`);
  no(end, 1, put(-2, 0), 'a move after the end', 'The game is over.');
  // two field helpers meeting: more takes all
  const two = table([[0, 0, 'hamlet', 0], [0, -1, 'hamlet', 2], [2, 0, 'shrine']], [[0, 0, 'f0'], [1, 2, 'f0'], [1, 2, 'f0']], 'shrine', { bag: 0 }); yes(two, put(1, 0), 'fields meet'); check(points(two) === '0,3', `more helpers take the field: ${points(two)}`);
  // the same town touches a field in two places: once
  const once = table([[0, 0, 'facing'], [0, -1, 'hamlet', 2], [0, 1, 'wide', 0]]); check(feat(once, 0, 'f0').towns.size === 2, 'towns are counted, not walls');
}
// ---- the end: unfinished features, helpers stay, ties; the last tile's own points
{
  const s = table([[0, 0, 'straight'], [5, 0, 'cornermarket'], [9, 0, 'shrine'], [9, 1, 'shrine']], [[0, 0, 'r0'], [1, 1, 't0'], [1, 2, 's']], 'straight', { bag: 0 });
  check(G.totals(s).join() === '1,4', `if it ended now: ${G.totals(s)}`);
  yes(s, put(0, 1), 'the last tile'); check(s.over && points(s) === '2,4' && s.men.length === 3 && s.end.length === 3, `a road 1 a tile, a town 1 a tile and 1 a market, a shrine 1 and 1 a neighbour: ${points(s)}`);
  s.players[0].points = 4; s.players[0].by.t = 0; check(G.ranking(s)[0].seat === 1, 'a tie goes to more points from towns'); s.players[0].by.t = 9; check(G.ranking(s)[0].seat === 0, 'either way round');
}
// ---- a tile that fits nowhere goes under the bag
{
  // every open side is a town, and the next tile has none
  const w = table([[0, 0, 'heart']]);
  check(G.places({ ...w, tile: T('shrine') }).length === 0, 'a shrine has no place beside a town');
  w.tile = T('heart'); w.deck = [T('heart'), T('shrine')]; yes(w, put(1, 0), 'a town'); check(w.tile === T('heart') && w.deck.length === 1 && w.deck[0] === T('shrine') && w.log.some(e => e.k === 'swap'), 'the shrine goes to the bottom, the next tile is drawn');
  yes(w, put(2, 0), 'another'); check(w.over, 'when no tile left fits, the game ends');
}
// ---- the quick game: no field helpers, fields score nothing
{
  const s = table([[0, 0, 'gate']], [], 'straight', { quick: true }); no(s, 0, put(0, 1, 0, 'f0'), 'a field helper in a quick game', 'There are no field helpers in a quick game.');
  check(G.standable(s, G.features(s), 0, 1, 0).every(q => q.kind !== 'f'), 'and none is offered');
}

// ---- joined features against a slow, plain flood fill, and the look ahead of one tile against the map itself
const FACE = h => { const e = h >> 1, first = h % 2 === 0; return 2 * ((e + 2) % 4) + (first ? 1 : 0); }; // clockwise half-sides: the first of one side meets the second of the other
function flood(s) {
  const at = new Map(s.tiles.map((q, i) => [`${q[0]},${q[1]}`, i])), seen = new Set(), out = [], step = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (let i0 = 0; i0 < s.tiles.length; i0++) for (let j0 = 0; j0 < G.TILES[s.tiles[i0][2]].segs.length; j0++) {
    if (seen.has(`${i0}:${j0}`)) continue;
    const all = [], todo = [[i0, j0]]; seen.add(`${i0}:${j0}`); let open = 0;
    while (todo.length) {
      const [i, j] = todo.pop(); all.push(`${i}:${j}`); const [x, y, t, r] = s.tiles[i], q = G.TILES[t].rot[r], kind = G.TILES[t].segs[j].kind;
      if (kind === 's') { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (!at.has(`${x + a},${y + b}`)) open++; continue; }
      for (let h = 0; h < 8; h++) {
        const e = h >> 1; if (kind === 'f' ? q.half[h] !== j : q.side[e] !== j || h % 2) continue;
        const n = at.get(`${x + step[e][0]},${y + step[e][1]}`); if (n === undefined) { if (kind !== 'f') open++; continue; }
        const o = G.TILES[s.tiles[n][2]].rot[s.tiles[n][3]], k = kind === 'f' ? o.half[FACE(h)] : o.side[(e + 2) % 4]; check(k >= 0, 'neighbours match');
        if (!seen.has(`${n}:${k}`)) { seen.add(`${n}:${k}`); todo.push([n, k]); }
      }
    }
    out.push(`${G.TILES[s.tiles[i0][2]].segs[j0].kind}${G.TILES[s.tiles[i0][2]].segs[j0].kind === 'f' ? '' : open} ${all.sort().join(' ')}`);
  }
  return out.sort().join('|');
}
function fast(s) {
  const F = G.features(s), parts = F.list.map(() => []); F.comp.forEach((row, i) => row.forEach((c, j) => parts[c].push(`${i}:${j}`)));
  return F.list.map((f, c) => `${f.kind}${f.kind === 'f' ? '' : f.open} ${parts[c].sort().join(' ')}`).sort().join('|');
}
let maps = 0, tries = 0, loops = 0;
for (let k = 0; k < 12; k++) {
  const rnd = seeded(900 + k), s = G.setup(seats(2 + k % 4), rnd);
  while (!s.over) {
    const list = G.places(s), F = G.features(s), c = list[Math.floor(rnd() * list.length)], r = c.turns[Math.floor(rnd() * c.turns.length)];
    // the preview of one tile must say what the map says once it lies there
    const u = { ...s, tiles: [...s.tiles, [c.x, c.y, s.tile, r, 0]] }, U = G.features(u), row = U.comp[U.comp.length - 1];
    for (const g of G.preview(s, F, c.x, c.y, r)) {
      const f = U.list[row[g.segs[0]]]; tries++; if (g.segs.length > 1) loops++;
      const ok = g.segs.every(j => row[j] === row[g.segs[0]]) && row.filter(q => q === row[g.segs[0]]).length === g.segs.length && f.tiles.length === g.tiles && f.markets === g.markets && (g.kind === 'f' || f.open === g.open) && [...f.men].sort().join() === [...g.men].sort().join();
      check(ok, `preview of ${G.TILES[s.tile].id} ${c.x},${c.y} turned ${r}, part ${g.segs}`);
    }
    const stand = G.standable(s, F, c.x, c.y, r); const m = put(c.x, c.y, r, stand.length && rnd() < 0.7 ? stand[Math.floor(rnd() * stand.length)].key : null);
    yes(s, m, 'a random move'); maps++;
    if (maps % 3 === 0) check(flood(s) === fast(s), `joined features after ${s.tiles.length} tiles (game ${k})`);
    check(s.players.every((p, i) => p.left + s.men.filter(h => h.p === i).length === G.HELPERS), 'no helper is lost');
    if (failed > 12) break;
  }
  check(s.players.every(p => p.points === p.by.r + p.by.t + p.by.s + p.by.f), 'the parts add up');
}
check(loops > 20, `the random maps have loops (${loops})`);

// ---- bots of every level play whole games, never refused; collect the suggested moves
let games = 0, spent = 0, played = 0; const texts = new Set();
for (const quick of [false, true]) for (let n = 2; n <= 5; n++) for (const level of ['easy', 'medium', 'hard']) {
  const s = G.setup(seats(n), seeded(100 * n), { quick }), rnd = seeded(7 * n), turns = Array(n).fill(0);
  while (!G.isOver(s)) {
    const seat = G.actor(s); turns[seat]++;
    if (level === 'easy') {
      const tips = G.suggest(s, seat); check(tips.length > 0 && tips.every(t => t.text && !G.applyMove(JSON.parse(JSON.stringify(s)), seat, t.move)), 'suggestions are legal');
      tips.forEach(t => texts.add(t.text));
    }
    const t0 = performance.now(), m = levelMove(G, s, seat, level, rnd); if (level === 'hard') { spent += performance.now() - t0; played++; }
    const err = G.applyMove(s, seat, m); if (err) { check(false, `${level} bot refused at ${n} seats: ${err}`); break; }
  }
  check(Math.max(...turns) - Math.min(...turns) <= 1, `${n} seats: turns shared out ${turns}`);
  games++;
}
check(spent / played < 40, `a hard bot takes ${(spent / played).toFixed(1)} ms a move`);

// ---- pictures on the how-to slides follow the rules: every two tiles beside each other match
{
  const src = fs.readFileSync(new URL('../web/games/tilewick/howto.js', import.meta.url), 'utf8'); let pics = 0;
  for (const [, body] of src.matchAll(/pic\((\[\[.*?\]\]), \[/g)) {
    const list = [...body.matchAll(/\[(-?\d+), (-?\d+), '(\w+)', (\d)\]/g)].map(q => [+q[1], +q[2], q[3], +q[4]]); pics++;
    for (const [x, y, id, r] of list) for (const [e, dx, dy] of [[1, 1, 0], [2, 0, 1]]) { const o = list.find(q => q[0] === x + dx && q[1] === y + dy); if (o) check(G.TILES[T(id)].rot[r].sides[e] === G.TILES[T(o[2])].rot[o[3]].sides[(e + 2) % 4], `slide ${pics}: ${id} against ${o[2]}`); }
  }
  check(pics >= 7, `pictures found: ${pics}`);
}
// ---- words: every key in every look, and no English left in an error or a suggested move
{
  const EN = skinOf(''), shape = (a, b, at, look) => { for (const k in a) { if (k === 'rules') continue; if (typeof a[k] !== typeof b[k]) check(false, `${look} has no ${at}${k}`); else if (a[k] && typeof a[k] === 'object') shape(a[k], b[k], `${at}${k}.`, look); } };
  for (const look of ['desi', 'bangla']) {
    const W = skinOf(look), say = swapper(W); shape(EN, W, '', look);
    for (const t of [...errors, ...texts]) { const x = say(t); check(look === 'bangla' ? !/[A-Za-z]{2}/.test(x) : x !== t && !/\b(the|your|helper|road|town|shrine|field|right|left|up|down|now)\b/i.test(x), `${look}: "${t}" is "${x}"`); }
    check(skinned(look).length === skinned('').length && skinned(look).every(x => x.title && x.text && x.art && !/undefined|NaN/.test(x.art + x.text)), `${look} slides`);
  }
}

if (failed) { console.log(`${failed} Tilewick check(s) failed`); process.exit(1); }
console.log(`OK tilewick: ${games} bot games, ${maps} random maps and ${tries} previews (${loops} loops) against the plain count; roads, towns, shrines, fields, helpers meeting, the end, ${errors.size} errors and ${texts.size} suggestions in both looks; hard bot ${(spent / played).toFixed(1)} ms a move`);
