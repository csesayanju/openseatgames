// Tilewick rules engine. Pure ES module shared by the game server (authoritative) and the browser (for drawing).
// No DOM, no network.
//
// Players build one map together. On your turn you get a square tile, put it beside the map so that every edge matches
// its neighbours, and may stand one of your helpers on a road, town, shrine or field of that tile, if nobody is on
// that whole feature yet. Finished roads, towns and shrines score at once and their helpers come home; whoever has the
// most helpers there gets the points, and a tie gives everyone tied all of them. At the end unfinished features score
// less, and each field scores for the finished towns beside it. A tile that fits nowhere is swapped for the next that does.

export const meta = {
  id: 'tilewick',
  name: 'Tilewick',
  minPlayers: 2,
  maxPlayers: 5,
  bots: true,
  skins: ['bangla', 'desi'], // other looks for the same rules (see view.js, desi.js, bangla.js)
  blurb: 'Build a hill country together, one tile at a time. Roads, walled towns and wayside shrines score when they are finished, and your seven helpers claim them. The map is shared; the points are not.',
  time: '25–35 min',
  times: { 2: '25 min', 3: '25 min', 4: '30 min', 5: '35 min' }, // roughly, by number of players
  quick: { 2: '15 min', 3: '15 min', 4: '15 min', 5: '20 min' }, // the quick game: fewer tiles, no fields
};

export const HELPERS = 7;
export const ROAD = 1, TOWN = 2, TOWN_OPEN = 1, MARKET = 2, MARKET_OPEN = 1, SHRINE = 9, FIELD = 3; // points
/** Tiles drawn in a game, always the same number for every player (the first tile is on the table already). */
export const drawsFor = (n, quick) => (quick ? Math.floor(36 / n) * n : 60);

/* ---------- the tiles ----------
   Sides are 0 top, 1 right, 2 bottom, 3 left. A side is T (town), R (road) or F (field). Fields are listed by half-sides,
   clockwise from the top left: 0 1 on top, 2 3 on the right, 4 5 on the bottom (right half first), 6 7 on the left.
   A road cuts a side into two halves that can belong to two fields. at: where a helper stands, from the middle. */
const T = (sides, x, y) => ({ kind: 't', sides, at: [x, y] });
const R = (sides, x, y) => ({ kind: 'r', sides, at: [x, y] });
const F = (halves, x, y, ...touch) => ({ kind: 'f', halves, at: [x, y], touch });
const S = { kind: 's', at: [0, 0] };
const SE = F([3, 4], 34, 34), SW = F([5, 6], -34, 34), NE = F([1, 2], 34, -34), NW = F([7, 0], -34, -34);
/** [id, how many, sides, what is on it, market?]. Our own set: 61 tiles, counting the first one on the table. */
const LIST = [
  ['shrine', 3, 'FFFF', [S, F([0, 1, 2, 3, 4, 5, 6, 7], 31, 31)]],
  ['shrineroad', 3, 'FFRF', [S, R([2], 0, 34), F([0, 1, 2, 3, 4, 5, 6, 7], 32, -30)]],
  ['mill', 2, 'FFRF', [R([2], 0, 30), F([0, 1, 2, 3, 4, 5, 6, 7], 31, 10)]],
  ['straight', 5, 'RFRF', [R([0, 2], 0, 0), F([1, 2, 3, 4], 30, 0), F([5, 6, 7, 0], -30, 0)]],
  ['bend', 6, 'FFRR', [R([2, 3], -11, 11), F([5, 6], -35, 35), F([0, 1, 2, 3, 4, 7], 22, -20)]],
  ['fork', 3, 'FRRR', [R([1], 32, 0), R([2], 0, 32), R([3], -32, 0), F([7, 0, 1, 2], 0, -30), SE, SW]],
  ['cross', 1, 'RRRR', [R([0], 0, -34), R([1], 34, 0), R([2], 0, 34), R([3], -34, 0), NE, SE, SW, NW]],
  ['bridge', 2, 'RRRR', [R([0, 2], 0, -34), R([1, 3], 34, 0), NE, SE, SW, NW]],
  ['gate', 3, 'TFRF', [T([0], 0, -36), R([2], 0, 16), F([2, 3, 4], 30, 12, 0), F([5, 6, 7], -30, 12, 0)]],
  ['hamlet', 3, 'TFFF', [T([0], 0, -36), F([2, 3, 4, 5, 6, 7], 0, 18, 0)]],
  ['lane', 3, 'TRFR', [T([0], 0, -36), R([1, 3], 0, 9), F([7, 2], -34, -13, 0), F([3, 4, 5, 6], 0, 34)]],
  ['laneright', 2, 'TRRF', [T([0], 0, -36), R([1, 2], 13, 13), F([3, 4], 35, 35), F([2, 5, 6, 7], -26, 10, 0)]],
  ['laneleft', 2, 'TFRR', [T([0], 0, -36), R([2, 3], -13, 13), F([5, 6], -35, 35), F([2, 3, 4, 7], 26, 10, 0)]],
  ['townfork', 2, 'TRRR', [T([0], 0, -36), R([1], 32, 5), R([2], 0, 34), R([3], -32, 5), F([7, 2], -20, -14, 0), F([3, 4], 34, 34), F([5, 6], -34, 34)]],
  ['facing', 1, 'TFTF', [T([0], 0, -36), T([2], 0, 36), F([2, 3, 6, 7], 0, 0, 0, 1)]],
  ['corners', 2, 'TTFF', [T([0], 0, -36), T([1], 36, 0), F([4, 5, 6, 7], -18, 18, 0, 1)]],
  ['threeway', 1, 'TTTF', [T([0], 0, -36), T([1], 36, 0), T([2], 0, 36), F([6, 7], -20, 0, 0, 1, 2)]],
  ['facinglane', 1, 'TRTR', [T([0], 0, -36), T([2], 0, 36), R([1, 3], 0, 0), F([7, 2], 32, -14, 0), F([3, 6], -32, 14, 1)]],
  ['band', 1, 'TFTF', [T([0, 2], 0, 0), F([2, 3], 37, 0, 0), F([6, 7], -37, 0, 0)]],
  ['bandmarket', 1, 'TFTF', [T([0, 2], 0, 14), F([2, 3], 37, 0, 0), F([6, 7], -37, 0, 0)], true],
  ['bandgates', 1, 'TRTR', [T([0, 2], 0, 0), R([1], 37, 0), R([3], -37, 0), F([2], 38, -24, 0), F([3], 38, 24, 0), F([6], -38, 24, 0), F([7], -38, -24, 0)]],
  ['corner', 2, 'TTFF', [T([0, 1], 24, -24), F([4, 5, 6, 7], -20, 20, 0)]],
  ['cornermarket', 1, 'TTFF', [T([0, 1], 34, -8), F([4, 5, 6, 7], -20, 20, 0)], true],
  ['cornerlane', 2, 'TTRR', [T([0, 1], 24, -24), R([2, 3], -14, 14), F([5, 6], -36, 36), F([4, 7], 18, 34, 0)]],
  ['cornerlanemarket', 1, 'TTRR', [T([0, 1], 34, -8), R([2, 3], -14, 14), F([5, 6], -36, 36), F([4, 7], 18, 34, 0)], true],
  ['cornergate', 1, 'TTRF', [T([0, 1], 24, -24), R([2], 0, 30), F([4], 20, 38, 0), F([5, 6, 7], -28, 12, 0)]],
  ['cornergateleft', 1, 'TTFR', [T([0, 1], 24, -24), R([3], -30, 0), F([7], -38, -20, 0), F([4, 5, 6], -12, 28, 0)]],
  ['wide', 1, 'TTFT', [T([0, 1, 3], 0, -12), F([4, 5], 0, 38, 0)]],
  ['widemarket', 1, 'TTFT', [T([0, 1, 3], 26, -12), F([4, 5], 0, 38, 0)], true],
  ['widegate', 1, 'TTRT', [T([0, 1, 3], 0, -12), R([2], 0, 38), F([4], 23, 40, 0), F([5], -23, 40, 0)]],
  ['widegatemarket', 1, 'TTRT', [T([0, 1, 3], 26, -12), R([2], 0, 38), F([4], 23, 40, 0), F([5], -23, 40, 0)], true],
  ['heart', 1, 'TTTT', [T([0, 1, 2, 3], 0, 20)], true],
];
/** The tile kinds: {id, count, market, segs, rot}. segs: the features, keyed t0 r0 f0 s. rot[r]: the tile after r quarter turns. */
export const TILES = LIST.map(([id, count, sides, list, market]) => {
  const n = { t: 0, r: 0, f: 0 };
  const segs = list.map(g => ({ ...g, key: g.kind === 's' ? 's' : g.kind + n[g.kind]++ })), towns = segs.map((g, j) => (g.kind === 't' ? j : -1)).filter(j => j >= 0);
  const rot = [0, 1, 2, 3].map(r => {
    const side = [-1, -1, -1, -1], half = Array(8).fill(-1);
    segs.forEach((g, j) => {
      (g.sides || []).forEach(e => { side[(e + r) % 4] = j; });
      (g.halves || []).forEach(h => { half[(h + 2 * r) % 8] = j; });
    });
    return { sides: [0, 1, 2, 3].map(e => sides[(e - r + 4) % 4]).join(''), side, half };
  });
  // turns that look different: a turn is dropped when an earlier one gives the same tile
  const sig = r => rot[r].sides + JSON.stringify([side0(rot[r].side), side0(rot[r].half)]);
  function side0(a) { const seen = new Map(); return a.map(x => { if (x < 0) return x; if (!seen.has(x)) seen.set(x, seen.size); return seen.get(x); }); }
  const turns = [0, 1, 2, 3].filter(r => ![0, 1, 2, 3].some(q => q < r && sig(q) === sig(r)));
  return { id, count, market: !!market, segs, rot, turns, touch: segs.map(g => (g.touch || []).map(k => towns[k])) };
});
export const typeOf = id => TILES.findIndex(t => t.id === id);
export const START = typeOf('gate');
export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const FACING = [5, 4, 7, 6, 1, 0, 3, 2]; // the half-side across from each half-side
const cellKey = (x, y) => (x + 100) * 256 + y + 100;
const CODE = { T: 1, R: 2, F: 3 };
/** What a tile shows its neighbours, as a number: 2 bits a side. A pattern is the same for an empty place, 0 where any side will do. */
const SHOWS = TILES.map(t => t.rot.map(q => [0, 1, 2, 3].reduce((a, e) => a | (CODE[q.sides[e]] << (2 * e)), 0)));
const maskOf = p => { let m = 0; for (let e = 0; e < 4; e++) if ((p >> (2 * e)) & 3) m |= 3 << (2 * e); return m; };
const MASK = Array.from({ length: 256 }, (_, p) => maskOf(p));
export const fits = (t, r, pattern) => (SHOWS[t][r] & MASK[pattern]) === pattern;
/** Which tile kinds fit a pattern in some turn. */
const FIT_KINDS = Array.from({ length: 256 }, (_, p) => TILES.map((t, i) => i).filter(i => [0, 1, 2, 3].some(r => fits(i, r, p))));

/* ---------- lifecycle ---------- */
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** The bag is shuffled once at the start from rnd (seeded for a weekly table); play needs no more random numbers. */
export function setup(seats, rnd = Math.random, opts = {}) {
  const n = seats.length, quick = !!(opts && opts.quick);
  const deck = shuffle(TILES.flatMap((t, i) => Array(t.count - (i === START ? 1 : 0)).fill(i)), rnd).slice(0, drawsFor(n, quick));
  const s = {
    quick, over: false, turn: 0, n: 0,
    tiles: [[0, 0, START, 0, -1]], // the map: [x, y, tile kind, quarter turns, who put it there]
    men: [],                       // helpers on the map: {p, i: index in tiles, on: feature key}
    players: seats.map(x => ({ bot: !!x.bot, points: 0, left: HELPERS, by: { r: 0, t: 0, s: 0, f: 0 } })),
    deck, tile: null, last: null, log: [], logSeq: 0,
  };
  glog(s, { k: 'start', p: 0 });
  draw(s);
  return s;
}
export const isOver = s => !!s.over;
export const actor = s => (s.over ? null : s.turn);
/** What anyone may see: everything but the tiles still in the bag. Only how many there are. */
export function view(s) {
  const v = JSON.parse(JSON.stringify(s));
  v.deckCount = s.deck.length; delete v.deck;
  return v;
}
/** The next tile from the bag that fits somewhere; one that doesn't goes to the bottom of the bag. */
function draw(s) {
  const front = [...frontier(s.tiles).values()].map(c => c.p);
  for (let k = s.deck.length; k > 0; k--) {
    const t = s.deck.pop();
    if (front.some(p => FIT_KINDS[p].includes(t))) { s.tile = t; return; }
    s.deck.unshift(t); glog(s, { k: 'swap', p: s.turn, t });
  }
  finish(s);
}

/* ---------- the map ---------- */
function mapOf(tiles) { const m = new Map(); for (let i = 0; i < tiles.length; i++) m.set(cellKey(tiles[i][0], tiles[i][1]), i); return m; }
/** The empty places beside the map: key -> {x, y, p: the pattern a tile there must match}. */
export function frontier(tiles) {
  const m = mapOf(tiles), out = new Map();
  for (const [x, y, t, r] of tiles) for (let e = 0; e < 4; e++) {
    const nx = x + DX[e], ny = y + DY[e], k = cellKey(nx, ny);
    if (m.has(k)) continue;
    let c = out.get(k); if (!c) out.set(k, c = { x: nx, y: ny, p: 0 });
    c.p |= CODE[TILES[t].rot[r].sides[e]] << (2 * ((e + 2) % 4));
  }
  return out;
}
/** The places the tile in play can go: [{x, y, turns: [quarter turns]}], from the top row down. */
export function places(s) {
  if (s.tile === null || s.over) return [];
  const out = [];
  for (const c of frontier(s.tiles).values()) { const turns = TILES[s.tile].turns.filter(r => fits(s.tile, r, c.p)); if (turns.length) out.push({ x: c.x, y: c.y, turns }); }
  return out.sort((a, b) => a.y - b.y || a.x - b.x);
}

/**
 * Every feature on the map: joined roads, towns, fields and shrines.
 * Each is {kind, tiles: [index], open: sides with no neighbour yet (a shrine: empty places around it), cells: the empty
 * places it opens to, markets, men: [indexes in s.men], towns: Set of features beside a field}. comp[i][j] is the feature of
 * part j of tile i.
 */
export function features(s) {
  const tiles = s.tiles, m = mapOf(tiles), base = [], up = [];
  for (const q of tiles) { base.push(up.length); for (let j = 0; j < TILES[q[2]].segs.length; j++) up.push(up.length); }
  const find = a => { while (up[a] !== a) { up[a] = up[up[a]]; a = up[a]; } return a; };
  const join = (a, b) => { a = find(a); b = find(b); if (a !== b) up[Math.max(a, b)] = Math.min(a, b); };
  const near = tiles.map(([x, y]) => [0, 1, 2, 3].map(e => { const i = m.get(cellKey(x + DX[e], y + DY[e])); return i === undefined ? -1 : i; }));
  for (let i = 0; i < tiles.length; i++) {
    const A = TILES[tiles[i][2]].rot[tiles[i][3]];
    for (const e of [1, 2]) { // each pair of neighbours once: to the right and below
      const n = near[i][e]; if (n < 0) continue;
      const B = TILES[tiles[n][2]].rot[tiles[n][3]];
      if (A.side[e] >= 0) join(base[i] + A.side[e], base[n] + B.side[(e + 2) % 4]);
      for (const h of [2 * e, 2 * e + 1]) if (A.half[h] >= 0) join(base[i] + A.half[h], base[n] + B.half[FACING[h]]);
    }
  }
  const list = [], at = new Map(), comp = [];
  for (let i = 0; i < tiles.length; i++) {
    const [x, y, t, r] = tiles[i], K = TILES[t], Q = K.rot[r], row = [];
    for (let j = 0; j < K.segs.length; j++) {
      const root = find(base[i] + j), kind = K.segs[j].kind;
      let c = at.get(root);
      if (c === undefined) { c = list.length; at.set(root, c); list.push({ kind, tiles: [], open: 0, cells: [], markets: 0, men: [], towns: null }); }
      const f = list[c]; row.push(c);
      if (f.tiles[f.tiles.length - 1] !== i) { f.tiles.push(i); if (kind === 't' && K.market) f.markets++; }
      if (kind === 's') {
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const k = cellKey(x + dx, y + dy); if (!m.has(k)) { f.open++; f.cells.push(k); } }
      }
    }
    for (let e = 0; e < 4; e++) if (near[i][e] < 0 && Q.side[e] >= 0) { const f = list[row[Q.side[e]]], k = cellKey(x + DX[e], y + DY[e]); f.open++; if (!f.cells.includes(k)) f.cells.push(k); }
    comp.push(row);
  }
  for (let i = 0; i < tiles.length; i++) TILES[tiles[i][2]].touch.forEach((ts, j) => { for (const k of ts) { const f = list[comp[i][j]]; (f.towns ||= new Set()).add(comp[i][k]); } });
  s.men.forEach((h, k) => { list[comp[h.i][TILES[tiles[h.i][2]].segs.findIndex(g => g.key === h.on)]].men.push(k); });
  return { list, comp, map: m };
}
export const isDone = f => f.kind !== 'f' && f.open === 0;
/** Points a road, town or shrine is worth, finished or not. */
export function worthOf(kind, tiles, markets, open) {
  if (kind === 'r') return tiles * ROAD;
  if (kind === 't') return open ? tiles * TOWN_OPEN + markets * MARKET_OPEN : tiles * TOWN + markets * MARKET;
  if (kind === 's') return SHRINE - open;
  return 0;
}
export const pointsOf = (f, F) => (f.kind === 'f' ? FIELD * [...(f.towns || [])].filter(c => isDone(F.list[c])).length : worthOf(f.kind, f.tiles.length, f.markets, f.open));
/** Who has the most helpers there (everyone tied), from [helpers of each seat]. */
const leaders = count => { const top = Math.max(...count); return top ? count.map((k, p) => (k === top ? p : -1)).filter(p => p >= 0) : []; };
export const holders = (s, f) => { const c = s.players.map(() => 0); f.men.forEach(k => { c[s.men[k].p]++; }); return leaders(c); };

/**
 * What putting the tile at x, y with r quarter turns does: for each part of the tile, the whole feature it would belong to:
 * {kind, segs: [parts of this tile], from: [features joined], tiles, markets, open, men}. F is features(s).
 */
export function preview(s, F, x, y, r, t = s.tile) {
  const K = TILES[t], Q = K.rot[r], n = K.segs.length, group = Array.from({ length: n }, (_, j) => j), touch = Array.from({ length: n }, () => []), openAdd = Array(n).fill(0);
  const sides = Array(n).fill(0);
  for (let e = 0; e < 4; e++) {
    const i = F.map.get(cellKey(x + DX[e], y + DY[e])), B = i === undefined ? null : TILES[s.tiles[i][2]].rot[s.tiles[i][3]], j = Q.side[e];
    if (j >= 0) { if (B) { const c = F.comp[i][B.side[(e + 2) % 4]]; if (!touch[j].includes(c)) touch[j].push(c); sides[j]++; } else openAdd[j]++; }
    if (B) for (const h of [2 * e, 2 * e + 1]) if (Q.half[h] >= 0) { const c = F.comp[i][B.half[FACING[h]]]; if (!touch[Q.half[h]].includes(c)) touch[Q.half[h]].push(c); }
  }
  // two parts of the tile that reach the same feature are one feature now (a road or a field that comes round in a loop)
  for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) if (group[a] !== group[b] && touch[a].some(c => touch[b].includes(c))) { const from = group[a], to = group[b]; for (let k = 0; k < n; k++) if (group[k] === from) group[k] = to; }
  // ...and joining may chain: a joined to b through one feature, b to c through another; the pass above has them all, since any
  // two parts sharing a feature get the same group
  const out = [];
  for (let g = 0; g < n; g++) {
    const segs = []; for (let k = 0; k < n; k++) if (group[k] === g) segs.push(k);
    if (!segs.length) continue;
    const from = []; let open = 0, contacts = 0;
    for (const k of segs) { for (const c of touch[k]) if (!from.includes(c)) from.push(c); open += openAdd[k]; contacts += sides[k]; }
    const kind = K.segs[g].kind;
    let tiles = 1, markets = kind === 't' && K.market ? 1 : 0; const men = [];
    if (kind === 's') { open = 0; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if ((dx || dy) && !F.map.has(cellKey(x + dx, y + dy))) open++; }
    else if (from.length === 1) { const f = F.list[from[0]]; tiles += f.tiles.length; markets += f.markets; open += f.open - contacts; men.push(...f.men); }
    else if (from.length) {
      const all = new Set();
      for (const c of from) { const f = F.list[c]; f.tiles.forEach(i => all.add(i)); open += f.open; men.push(...f.men); }
      open -= contacts; tiles += all.size;
      if (kind === 't') for (const i of all) if (TILES[s.tiles[i][2]].market) markets++;
    }
    out.push({ kind, segs, from, tiles, markets, open: kind === 'f' ? 1 : open, men });
  }
  return out;
}
/** Shrines around x, y (feature numbers): each has one empty place fewer once a tile lies there. */
function shrinesNear(s, F, x, y) {
  const out = [];
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    const i = F.map.get(cellKey(x + dx, y + dy)); if (i === undefined) continue;
    const j = TILES[s.tiles[i][2]].segs.findIndex(g => g.kind === 's'); if (j >= 0) out.push(F.comp[i][j]);
  }
  return out;
}
/** The parts of the tile a helper may stand on at x, y, r: [{key, kind, group}]. In a quick game nobody stands on fields. */
export function standable(s, F, x, y, r, seat = s.turn) {
  if (!s.players[seat] || !s.players[seat].left) return [];
  return preview(s, F, x, y, r).filter(g => !g.men.length && !(s.quick && g.kind === 'f'))
    .flatMap(g => g.segs.map(j => ({ key: TILES[s.tile].segs[j].key, kind: g.kind, group: g }))).sort((a, b) => 'trsf'.indexOf(a.kind) - 'trsf'.indexOf(b.kind));
}

/* ---------- moves ---------- */
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }
export const KIND_NAME = { r: 'road', t: 'town', s: 'shrine', f: 'field' };
const whole = v => Number.isInteger(v) && Math.abs(v) < 90;

/** The one move: {k: 'put', x, y, r, on}: the tile at x, y (from the first tile; y grows downwards) after r quarter turns
 *  clockwise, and a helper on part `on` of it (t0, r0, f0, s...) or null. */
export function applyMove(s, seat, m) {
  if (s.over) return 'The game is over.';
  if (seat !== s.turn) return "It isn't your turn.";
  if (!m || typeof m !== 'object' || m.k !== 'put' || !whole(m.x) || !whole(m.y) || ![0, 1, 2, 3].includes(m.r)) return 'Unknown move.';
  const { x, y, r } = m, on = m.on === undefined ? null : m.on, front = frontier(s.tiles), c = front.get(cellKey(x, y)), p = s.players[seat];
  if (!c) return s.tiles.some(q => q[0] === x && q[1] === y) ? 'There is already a tile there.' : 'A tile has to touch the map.';
  if (!fits(s.tile, r, c.p)) return "The sides don't match there.";
  if (on !== null) {
    const j = TILES[s.tile].segs.findIndex(g => g.key === on);
    if (j < 0) return 'There is no such place on this tile.';
    if (s.quick && on[0] === 'f') return 'There are no field helpers in a quick game.';
    if (!p.left) return 'All your helpers are on the map.';
    if (preview(s, features(s), x, y, r).find(g => g.segs.includes(j)).men.length) return `Someone is already on that ${KIND_NAME[on[0]]}.`;
  }
  const i = s.tiles.length;
  s.tiles.push([x, y, s.tile, r, seat]);
  if (on !== null) { s.men.push({ p: seat, i, on }); p.left--; }
  s.last = { i, scored: [] }; s.n++;
  glog(s, { k: 'put', p: seat, x, y, on: on === null ? null : on[0] });
  // score what this tile finished
  const F = features(s), home = new Set(), row = F.comp[i];
  for (const c of new Set([...row, ...shrinesNear(s, F, x, y)])) {
    const f = F.list[c]; if (!isDone(f) || !f.men.length) continue;
    pay(s, f, F, 'done'); f.men.forEach(k => home.add(k));
  }
  if (home.size) { s.men.forEach((h, k) => { if (home.has(k)) s.players[h.p].left++; }); s.men = s.men.filter((h, k) => !home.has(k)); }
  s.tile = null;
  if (!s.deck.length) { finish(s); return null; }
  s.turn = (s.turn + 1) % s.players.length;
  draw(s);
  return null;
}
function pay(s, f, F, k) {
  const n = pointsOf(f, F), who = holders(s, f);
  who.forEach(p => { s.players[p].points += n; s.players[p].by[f.kind] += n; });
  const spot = s.men[f.men[f.men.length - 1]];
  if (n && k === 'done') { s.last.scored.push({ i: spot.i, on: spot.on, n, p: who }); glog(s, { k, f: f.kind, who, n, z: f.tiles.length }); }
  return n;
}
/** The end: unfinished features and fields score, and every helper stays where it stood. */
function finish(s) {
  const F = features(s), was = s.players.map(p => p.points);
  s.over = true; s.tile = null; s.end = []; // for the map: what each helper brought at the end
  for (const f of F.list) if (f.men.length) { const n = pay(s, f, F, 'end'), who = holders(s, f); f.men.forEach(k => s.end.push({ k, n: who.includes(s.men[k].p) ? n : 0 })); }
  s.players.forEach((p, i) => { p.final = p.points - was[i]; });
  s.players.map((p, i) => i).reverse().forEach(i => glog(s, { k: 'end', p: i, n: s.players[i].final }));
  glog(s, { k: 'over', p: ranking(s)[0].seat });
}
/** Points if the game ended now: what is scored, and what the helpers on the map would bring. */
export function totals(s, F = features(s)) {
  const out = s.players.map(p => p.points); if (s.over) return out;
  for (const f of F.list) if (f.men.length) { const n = pointsOf(f, F); holders(s, f).forEach(p => { out[p] += n; }); }
  return out;
}
/** Most points; a tie goes to more points from towns. */
export const ranking = s => s.players.map((p, seat) => ({ seat, points: p.points, towns: p.by.t, roads: p.by.r, shrines: p.by.s, fields: p.by.f, quick: s.quick }))
  .sort((a, b) => b.points - a.points || b.towns - a.towns);
/** A stuck seat (the table's guards may call this): the first place that fits, and no helper. */
export function pass(s) {
  if (s.over) return;
  const c = places(s)[0]; if (c) applyMove(s, s.turn, { k: 'put', x: c.x, y: c.y, r: c.turns[0], on: null });
}

/* ---------- bots and suggestions ---------- */
/** The bot's weights, tuned by self-play (points). */
export const W = {
  others: 1.17,   // how much the leaders' points count against mine, shared among the other players
  hand: 8.6,      // what the last helper at home is worth; the k-th last is worth hand / k ** ease
  ease: 1.94,
  span: 17,       // turns left from which a helper is worth that much; fewer turns, less
  reach: 0.9,     // how many of the tiles to come go where a feature needs them (1 = my own share)
  step: 0.45,     // a feature with more open sides is less likely to be finished
  field: 0.68,    // sure points on a field, against points in hand
  grow: 0.096,    // what a field may still gain, a turn left
  lock: 1.88,     // a helper stuck on the map
  farm: 1.93,     // the cost of a field helper, who never comes home, against another's
  back: 0.19,     // the share of its cost a helper gets back by being likely to come home
};
const handOf = (w, k) => (k > 0 ? w.hand / Math.min(k, HELPERS) ** w.ease : 0);
/** Everything a bot needs to weigh the moves of this turn. */
function study(s, seat, w, map) {
  const { F, front } = map || { F: features(s), front: frontier(s.tiles) }, n = s.players.length, left = s.deck ? s.deck.length : s.deckCount;
  // the tiles nobody has seen: kinds are known to everyone, the order is not
  const unseen = TILES.map(t => t.count); s.tiles.forEach(q => { unseen[q[2]]--; }); unseen[s.tile]--;
  const all = unseen.reduce((a, b) => a + b, 0), fitN = new Int16Array(256).fill(-1);
  const turns = left / n, draws = turns * w.reach;
  const chance = p => { // that an empty place with this pattern gets its tile in time
    if (fitN[p] < 0) fitN[p] = FIT_KINDS[p].reduce((a, i) => a + unseen[i], 0);
    return all ? 1 - (1 - fitN[p] / all) ** draws : 0;
  };
  return { F, n, left, turns, front, chance, seat, w, tf: Math.min(1, turns / w.span) };
}
/** What a feature is worth to each seat now: expected points, less a share of a helper that may never come home. */
function expect(A, kind, tiles, markets, open, p, townPts, count, me, w) {
  const lead = leaders(count); if (!lead.length) return 0;
  const n = kind === 'f' ? townPts : p * worthOf(kind, tiles, markets, 0) + (1 - p) * worthOf(kind, tiles, markets, kind === 's' ? open * (1 - 0.5 * Math.min(1, A.turns / 6)) : open);
  const stuck = w.lock * A.tf * (kind === 'f' ? 1 : 1 - p);
  let v = 0;
  for (let q = 0; q < A.n; q++) {
    if (!count[q]) continue;
    const mine = (lead.includes(q) ? n : 0) - stuck * count[q];
    v += q === me ? mine : -mine * w.others / (A.n - 1);
  }
  return v;
}
const NONE = [];
/** The chance a feature is finished, from the empty places it still needs. over: patterns changed by the new tile. */
function finishChance(A, kind, cells, open, over) {
  if (!open) return 1;
  let p = 1;
  for (const k of cells) { const c = A.front.get(k); const pat = over && over.has(k) ? over.get(k) : c ? c.p : 0; p *= A.chance(pat); if (!p) return 0; }
  return p * A.w.step ** (kind === 's' ? open / 2 : open);
}
/** Every legal move of the player whose turn it is, with what it is worth. */
function weigh(s, seat, w = W, map = null) {
  const A = study(s, seat, w, map), { F } = A, out = [], K = TILES[s.tile], me = s.players[seat], home = me.left;
  const countOf = men => { const c = Array(A.n).fill(0); for (const k of men) c[s.men[k].p]++; return c; };
  // the features on the map as they are
  const was = F.list.map(f => { f.p = f.kind === 'f' ? 0 : finishChance(A, f.kind, f.cells, f.open); return 0; });
  const fields = [], needs = new Map(); // needs: empty place -> roads, towns and shrines with helpers that wait for it
  F.list.forEach((f, c) => {
    f.count = f.men.length ? countOf(f.men) : null;
    if (f.kind === 'f') { if (f.count) fields.push(c); return; }
    if (f.count) for (const k of f.cells) { const l = needs.get(k); if (l) l.push(c); else needs.set(k, [c]); }
    if (f.count) was[c] = expect(A, f.kind, f.tiles.length, f.markets, f.open, f.p, 0, f.count, seat, w);
  });
  const fieldPts = towns => FIELD * towns * w.field;
  const fieldVal = (sum, tiles, count) => expect(A, 'f', tiles, 0, 1, 0, fieldPts(sum) + w.grow * A.turns, count, seat, w);
  const sumOf = f => { let a = 0; if (f.towns) for (const c of f.towns) a += F.list[c].p; return a; };
  for (const c of fields) was[c] = fieldVal(sumOf(F.list[c]), 0, F.list[c].count);
  const cost = home ? handOf(w, home) * A.tf : 0;

  for (const c of A.front.values()) for (const r of K.turns) {
    if (!fits(s.tile, r, c.p)) continue;
    const { x, y } = c, g = preview(s, F, x, y, r), over = new Map(), here = cellKey(x, y);
    for (let e = 0; e < 4; e++) { const k = cellKey(x + DX[e], y + DY[e]); if (F.map.has(k)) continue; const q = A.front.get(k); over.set(k, (q ? q.p : 0) | (CODE[K.rot[r].sides[e]] << (2 * ((e + 2) % 4)))); }
    let v = 0; const newP = new Map(), base = [];
    // roads, towns and shrines this tile belongs to
    g.forEach((q, i) => {
      if (q.kind === 'f') return;
      let cells = NONE;
      if (q.open) {
        cells = [];
        for (const f of q.from) for (const k of F.list[f].cells) if (k !== here && !cells.includes(k)) cells.push(k);
        if (q.kind === 's') { for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const k = cellKey(x + dx, y + dy); if (k !== here && !F.map.has(k)) cells.push(k); } }
        else for (const j of q.segs) for (const e0 of K.segs[j].sides) { const e = (e0 + r) % 4, k = cellKey(x + DX[e], y + DY[e]); if (!F.map.has(k) && !cells.includes(k)) cells.push(k); }
      }
      q.p = finishChance(A, q.kind, cells, q.open, over);
      q.from.forEach(f => { newP.set(f, q.p); v -= was[f]; });
      q.count = q.men.length ? countOf(q.men) : null;
      if (q.count) v += expect(A, q.kind, q.tiles, q.markets, q.open, q.p, 0, q.count, seat, w);
      if (!q.open && q.men.length) q.count.forEach((k, p) => { if (k) v += (p === seat ? 1 : -w.others / (A.n - 1)) * handOf(w, s.players[p].left + k) * k * A.tf; });
    });
    const beside = new Set(needs.get(here));
    for (const k of over.keys()) if (needs.has(k)) for (const i of needs.get(k)) if (!newP.has(i)) beside.add(i);
    for (const i of newP.keys()) beside.delete(i);
    // features beside it whose empty places changed: shrines with one place fewer, roads and towns with a harder place to fill
    for (const f of beside) {
      const q = F.list[f], open = q.kind === 's' && q.cells.includes(here) ? q.open - 1 : q.open;
      const p = finishChance(A, q.kind, q.cells.filter(k => k !== here), open, over); newP.set(f, p);
      if (!q.count) continue;
      v += expect(A, q.kind, q.tiles.length, q.markets, open, p, 0, q.count, seat, w) - was[f];
      if (!open) q.count.forEach((k, a) => { if (k) v += (a === seat ? 1 : -w.others / (A.n - 1)) * handOf(w, s.players[a].left + k) * k * A.tf; });
    }
    // fields: those with helpers, by the towns beside them
    if (!s.quick) {
      const townNow = new Map(); g.forEach((q, i) => { if (q.kind === 't') { q.from.forEach(f => townNow.set(f, i)); } });
      const sum = (from, own) => { // chance of each town beside, once each
        const seen = new Set(); let a = 0;
        const add = i => { if (!seen.has(i)) { seen.add(i); a += g[i].p; } };
        for (const f of from) if (F.list[f].towns) for (const c2 of F.list[f].towns) { if (townNow.has(c2)) add(townNow.get(c2)); else if (!seen.has(-1 - c2)) { seen.add(-1 - c2); a += newP.has(c2) ? newP.get(c2) : F.list[c2].p; } }
        for (const j of own) for (const k of K.touch[j]) add(g.findIndex(q => q.segs.includes(k)));
        return a;
      };
      const joined = new Set();
      g.forEach(q => {
        if (q.kind !== 'f') return;
        q.from.forEach(f => { joined.add(f); v -= was[f]; });
        q.count = q.men.length ? countOf(q.men) : null; q.sum = sum(q.from, q.segs);
        if (q.count) v += fieldVal(q.sum, 0, q.count);
      });
      for (const f of fields) if (!joined.has(f) && [...(F.list[f].towns || [])].some(c2 => newP.has(c2))) v += fieldVal(sum([f], NONE), 0, F.list[f].count) - was[f];
    }
    out.push({ m: { k: 'put', x, y, r, on: null }, v });
    if (!home) continue;
    const one = Array(A.n).fill(0); one[seat] = 1;
    for (const q of g) {
      if (q.men.length || (s.quick && q.kind === 'f')) continue;
      const e = q.kind === 'f' ? fieldVal(q.sum, 0, one) : expect(A, q.kind, q.tiles, q.markets, q.open, q.p, 0, one, seat, w);
      out.push({ m: { k: 'put', x, y, r, on: K.segs[q.segs[0]].key }, v: v + e - (q.kind !== 'f' && !q.open ? 0 : cost * (q.kind === 'f' ? w.farm : 1 - w.back * q.p)) });
    }
  }
  return out;
}
/** Every legal move, best first. */
export function rankMoves(s, seat, rnd = Math.random, level = 'hard', w = W) {
  if (s.over || seat !== s.turn) return [];
  return weigh(s, seat, w).map(q => ({ m: q.m, v: q.v + rnd() * 0.02 })).sort((a, b) => b.v - a.v);
}
/** Hard also looks one turn ahead: what the next player could do with a few tiles that may come, after each of its best moves. */
export const LOOK = { moves: 4, tiles: 3, share: 0.9 };
function ahead(s, seat, rnd, o = LOOK, w = W) {
  const top = rankMoves(s, seat, rnd, 'hard', w), left = s.deck ? s.deck.length : s.deckCount, first = top[0];
  if (!first || !left || o.share === 0) return first && first.m;
  const list = top.slice(0, o.moves).filter(q => q.v > first.v - 4); if (list.length < 2) return first.m;
  const bag = TILES.flatMap((t, i) => Array(Math.max(0, t.count - s.tiles.filter(q => q[2] === i).length - (s.tile === i ? 1 : 0))).fill(i));
  const kinds = Array.from({ length: Math.min(o.tiles, bag.length) }, (_, i, a) => bag[Math.floor((i + rnd()) * bag.length / Math.min(o.tiles, bag.length))]);
  let best = null;
  for (const q of list) {
    let sum = 0, n = 0;
    const f = { ...s, log: [], deck: Array(left).fill(kinds[0]), tiles: s.tiles.slice(), men: s.men.slice(), players: s.players.map(p => ({ ...p, by: { ...p.by } })) };
    applyMove(f, seat, q.m);
    if (!f.over) {
      const map = { F: features(f), front: frontier(f.tiles) };
      for (const t of kinds) {
        f.tile = t;
        let v = -Infinity; for (const z of weigh(f, f.turn, w, map)) if (z.v > v) v = z.v;
        if (v > -Infinity) { sum += v; n++; }
      }
    }
    const v = q.v - (n ? o.share * sum / n / (s.players.length - 1) : 0);
    if (!best || v > best.v) best = { v, m: q.m };
  }
  return best.m;
}
export { ahead as lookAhead };
/** The best move of a level: Hard looks a turn ahead, Medium and Easy at the map as it is. */
export const botMove = (s, seat, rnd = Math.random, level = 'hard') => (level === 'hard' ? ahead(s, seat, rnd) : rankMoves(s, seat, rnd, level)[0].m);

/** Where a place is, from the first tile: "2 right, 1 up". */
export function whereOf(x, y) {
  const h = x ? `${Math.abs(x)} ${x > 0 ? 'right' : 'left'}` : '', v = y ? `${Math.abs(y)} ${y > 0 ? 'down' : 'up'}` : '';
  return h && v ? `${h}, ${v}` : h || v || 'first tile';
}
/** Points this move brings the player at once. */
export function pointsNow(s, seat, m, F = features(s)) {
  let n = 0;
  const share = (kind, men, pts, mine) => { const c = s.players.map(() => 0); men.forEach(k => { c[s.men[k].p]++; }); if (mine) c[seat]++; if (leaders(c).includes(seat)) n += pts; };
  for (const g of preview(s, F, m.x, m.y, m.r)) if (g.kind !== 'f' && !g.open) share(g.kind, g.men, worthOf(g.kind, g.tiles, g.markets, 0), !!m.on && g.segs.some(j => TILES[s.tile].segs[j].key === m.on));
  for (const c of shrinesNear(s, F, m.x, m.y)) if (F.list[c].open === 1) share('s', F.list[c].men, SHRINE, false);
  return n;
}
/** Plain-English description of a move. */
export function describe(s, seat, m) {
  const n = pointsNow(s, seat, m);
  return `${whereOf(m.x, m.y)}: ${m.on ? `helper on the ${KIND_NAME[m.on[0]]}` : 'no helper'}${n ? `, ${n} point${n === 1 ? '' : 's'} now` : ''}`;
}
/** Up to 3 suggested moves for the player whose turn it is, each at another place or with the helper elsewhere. */
export function suggest(s, seat) {
  if (s.over || s.turn !== seat) return [];
  const out = [], seen = new Set(), half = () => 0.5;
  for (const m of [botMove(s, seat, half), ...rankMoves(s, seat, half).map(q => q.m)]) {
    const text = describe(s, seat, m); if (seen.has(text)) continue; seen.add(text);
    out.push({ move: m, text });
    if (out.length === 3) break;
  }
  return out;
}
