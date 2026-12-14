// Loomhall rules engine. Pure ES module shared by the game server (authoritative)
// and the browser (for drawing). No DOM, no network.
//
// The weavers' guild hall of a river town. Thread tiles sit in pairs on a wheel of eight spaces.
// On your turn you move the shuttle round the wheel, take both tiles where it stops, and weave
// them into your own 4×4 cloth for good. Rows and columns of one colour, rows and columns with
// four different motifs, matching motifs side by side and the guild's three public patterns
// all score. The shuttle moves up to 3 spaces for free; going further costs silk.

export const meta = {
  id: 'loomhall',
  name: 'Loomhall',
  minPlayers: 2,
  maxPlayers: 4,
  bots: true,
  blurb: 'Draft thread tiles from a spinning wheel and weave them into your own 4×4 cloth. Rows of one colour, rows of four motifs and the guild patterns score.',
  time: '25–35 min',
  times: { 2: '25 min', 3: '30 min', 4: '35 min' }, // roughly, by number of players (bots move at once, so less with bots)
  skins: ['bangla', 'desi'],
};

export const COLOURS = ['indigo', 'madder', 'saffron', 'green', 'ivory'];
export const MOTIFS = ['leaf', 'star', 'wave', 'diamond'];
/** Colour names on labels, and in sentences. */
export const CN = { indigo: 'Indigo', madder: 'Madder', saffron: 'Saffron', green: 'Green', ivory: 'Ivory' };
export const MN = { leaf: 'Leaf', star: 'Star', wave: 'Wave', diamond: 'Diamond' };
export const SIZE = 4, CELLS = SIZE * SIZE, SPACES = 8, PER_SPACE = 2, COPIES = 4;
export const TILES = COLOURS.length * MOTIFS.length * COPIES; // 80
export const FREE_STEPS = 3, START_SILK = 3;
/** Extra starting silk by seat, to make up for picking later (more in a two-player game). */
export const seatSilk = (seat, n) => seat * (n === 2 ? 2 : 1);
export const COLOUR_LINE = 8, MOTIF_LINE = 5, PAIR = 1, FIRST = 6, LATER = 3, DISCARD = 1;
/** Empty spaces needed before the wheel is refilled. */
export const REFILL_AT = 4;

/** Tile ids 0..79: colour = id>>4, motif = (id>>2)&3, copy = id&3. */
export const colourOf = t => COLOURS[t >> 4];
export const motifOf = t => MOTIFS[(t >> 2) & 3];
export const tileName = t => `${CN[colourOf(t)]} ${MN[motifOf(t)]}`;
export const cellName = i => `row ${Math.floor(i / SIZE) + 1}, column ${(i % SIZE) + 1}`;

const range = n => Array.from({ length: n }, (_, i) => i);
export const ROWS = range(SIZE).map(r => range(SIZE).map(c => r * SIZE + c));
export const COLS = range(SIZE).map(c => range(SIZE).map(r => r * SIZE + c));
export const LINES = [...ROWS, ...COLS];
/** Orthogonally adjacent cell pairs. */
export const PAIRS = [];
for (let i = 0; i < CELLS; i++) { if (i % SIZE < SIZE - 1) PAIRS.push([i, i + 1]); if (i + SIZE < CELLS) PAIRS.push([i, i + SIZE]); }
const BLOCKS = [];
for (let r = 0; r < SIZE - 1; r++) for (let c = 0; c < SIZE - 1; c++) { const i = r * SIZE + c; BLOCKS.push([i, i + 1, i + SIZE, i + SIZE + 1]); }
const DIAGS = [[0, 5, 10, 15], [3, 6, 9, 12]], CORNERS = [[0, 3, 12, 15]], CENTRE = [[5, 6, 9, 10]];

/** The guild's pattern cards. kind: same/diff + colour/motif; done when any one of `sets` is full and fits. */
const PATTERN_LIST = [
  ['Corner Knots', 'Four corners of one colour', CORNERS, 'sameC'],
  ['Dye Pool', 'A 2×2 block of one colour', BLOCKS, 'sameC'],
  ['Rainbow Thread', 'A diagonal of four different colours', DIAGS, 'diffC'],
  ['Heart of the Cloth', 'The centre 2×2 with four different motifs', CENTRE, 'diffM'],
  ['Warp of Many Dyes', 'A column of four different colours', COLS, 'diffC'],
  ['Weft of Many Dyes', 'A row of four different colours', ROWS, 'diffC'],
  ['Four Winds', 'Four corners with four different motifs', CORNERS, 'diffM'],
  ['Ladder Stitch', 'A diagonal of one motif', DIAGS, 'sameM'],
  ['Border Band', 'A row of one motif', ROWS, 'sameM'],
  ['Pillar', 'A column of one motif', COLS, 'sameM'],
];
export const PATTERNS = {};
PATTERN_LIST.forEach(([name, text, sets, kind], i) => { PATTERNS['p' + i] = { id: 'p' + i, name, text, sets, kind }; });
export const PATTERN_COUNT = 3;

function shuffle(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- cloth queries (work on full state and on views) ---------- */
const keyOf = (t, kind) => (kind[4] === 'C' ? t >> 4 : (t >> 2) & 3);
/** Does a set of cells fit a kind? full: every cell must be woven. */
function fits(loom, cells, kind, full = true) {
  const vals = [];
  for (const i of cells) { const t = loom[i]; if (t === null || t === undefined) { if (full) return false; continue; } vals.push(keyOf(t, kind)); }
  if (kind.startsWith('same')) return vals.every(v => v === vals[0]);
  return new Set(vals).size === vals.length;
}
export const patternDone = (loom, pid) => PATTERNS[pid].sets.some(set => fits(loom, set, PATTERNS[pid].kind));
/** The cells that complete a pattern in this cloth (first matching set), or null. */
export const patternCells = (loom, pid) => PATTERNS[pid].sets.find(set => fits(loom, set, PATTERNS[pid].kind)) || null;
export const emptyCells = loom => range(CELLS).filter(i => loom[i] === null);
export const isFull = loom => loom.every(t => t !== null);
const lineFull = (loom, line) => line.every(i => loom[i] !== null);

/** Points in a cloth from lines and pairs (patterns, silk and discards come from the player). */
export function clothScore(loom) {
  let colour = 0, motif = 0, pairs = 0;
  for (const line of LINES) {
    if (!lineFull(loom, line)) continue;
    if (fits(loom, line, 'sameC')) colour += COLOUR_LINE;
    if (fits(loom, line, 'diffM')) motif += MOTIF_LINE;
  }
  for (const [a, b] of PAIRS) if (loom[a] !== null && loom[b] !== null && ((loom[a] >> 2) & 3) === ((loom[b] >> 2) & 3)) pairs += PAIR;
  return { colour, motif, pairs };
}
/** Points a seat holds for patterns: 6 for completing one first, 3 for completing it later. */
export function patternPoints(s, seat) {
  return s.patterns.reduce((a, pid) => { const c = s.claims[pid] || []; const k = c.indexOf(seat); return a + (k < 0 ? 0 : k === 0 ? FIRST : LATER); }, 0);
}
/** A seat's score right now, broken down. Everything is public. */
export function scoreOf(s, seat) {
  const p = s.players[seat], cl = clothScore(p.loom), pat = patternPoints(s, seat);
  const total = cl.colour + cl.motif + cl.pairs + pat + p.silk - p.discards * DISCARD;
  return { ...cl, patterns: pat, silk: p.silk, discards: p.discards, total };
}
export function ranking(s) {
  const rows = s.players.map((p, i) => ({ seat: i, points: scoreOf(s, i).total, dist: p.dist, silk: p.silk, ...scoreOf(s, i) }));
  rows.sort((a, b) => b.points - a.points || a.dist - b.dist || b.silk - a.silk || a.seat - b.seat);
  const top = rows[0];
  rows.forEach(r => { r.won = r.points === top.points && r.dist === top.dist && r.silk === top.silk; });
  return rows;
}

/* ---------- the wheel ---------- */
/** Steps from the shuttle to a space, clockwise (1..7; 0 is the shuttle's own space). */
export const stepsTo = (s, sp) => (sp - s.shuttle + SPACES) % SPACES;
/** How far the shuttle goes for free: 3 spaces, or as far as the nearest space with tiles. */
export function freeSteps(s) {
  for (let d = 1; d < SPACES; d++) if (s.wheel[(s.shuttle + d) % SPACES].length) return Math.max(FREE_STEPS, d);
  return FREE_STEPS;
}
/** Silk it costs to stop at a space. */
export const silkCost = (s, sp) => Math.max(0, stepsTo(s, sp) - freeSteps(s));
/** Spaces this seat may stop at now. */
export function reachable(s, seat) {
  const p = s.players[seat];
  return range(SPACES).filter(sp => sp !== s.shuttle && s.wheel[sp].length && silkCost(s, sp) <= p.silk);
}

/* ---------- lifecycle ---------- */
export function setup(seats, rnd = Math.random) {
  const bag = shuffle(range(TILES), rnd);
  const wheel = range(SPACES).map(() => bag.splice(-PER_SPACE));
  const pats = shuffle(Object.keys(PATTERNS), rnd).slice(0, PATTERN_COUNT);
  return {
    players: seats.map((sx, i) => ({ bot: !!sx.bot, loom: Array(CELLS).fill(null), silk: START_SILK + seatSilk(i, seats.length), dist: 0, discards: 0 })),
    bag, wheel, shuttle: 0, patterns: pats, claims: Object.fromEntries(pats.map(p => [p, []])),
    turn: 0, round: 1, lastRound: false, over: false, log: [{ k: 'start', p: 0, seq: 0 }], logSeq: 0,
  };
}
export const actor = s => (s.over ? null : s.turn);
export const isOver = s => !!s.over;

/** Everything on the table is public; only the order of the bag is hidden. */
export function view(s, seat) {
  const v = JSON.parse(JSON.stringify(s));
  v.bagCount = s.bag.length; delete v.bag;
  return v;
}

/* ---------- moves ---------- */
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }

/**
 * Move: {space, cells:[i, j]}: stop the shuttle at a space, take its tiles, and weave tile k into cells[k].
 * When your cloth has fewer empty cells than tiles, give one cell per empty cell; the rest are cut away (−1 each).
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The weaving is over.';
  if (seat !== s.turn) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const p = s.players[seat];
  const sp = m.space;
  if (!Number.isInteger(sp) || sp < 0 || sp >= SPACES) return 'Pick a space on the wheel.';
  if (sp === s.shuttle) return 'The shuttle has to move at least one space.';
  const tiles = s.wheel[sp];
  if (!tiles.length) return 'That space is empty.';
  const cost = silkCost(s, sp);
  if (cost > p.silk) return `That costs ${cost} silk and you have ${p.silk}.`;
  const free = emptyCells(p.loom), need = Math.min(tiles.length, free.length);
  const cells = Array.isArray(m.cells) ? m.cells : null;
  if (!cells || cells.length !== need) return need === 1 ? 'Choose 1 empty cell for the tile.' : `Choose ${need} empty cells, one for each tile.`;
  if (cells.some(c => !Number.isInteger(c) || c < 0 || c >= CELLS || p.loom[c] !== null)) return 'Tiles can only go into empty cells of your cloth.';
  if (new Set(cells).size !== cells.length) return 'Each tile needs its own cell.';

  const steps = stepsTo(s, sp);
  p.silk -= cost; p.dist += steps; s.shuttle = sp;
  s.wheel[sp] = [];
  const woven = tiles.slice(0, need), cut = tiles.slice(need);
  const linesBefore = LINES.filter(l => lineFull(p.loom, l)).length;
  woven.forEach((t, k) => { p.loom[cells[k]] = t; });
  const lines = LINES.filter(l => lineFull(p.loom, l)).length - linesBefore;
  p.silk += lines;
  p.discards += cut.length;
  s.cut = (s.cut || []).concat(cut);
  const pats = [];
  for (const pid of s.patterns) {
    if (s.claims[pid].includes(seat) || !patternDone(p.loom, pid)) continue;
    pats.push([pid, s.claims[pid].length === 0 ? FIRST : LATER]);
    s.claims[pid].push(seat);
  }
  glog(s, { k: 'take', p: seat, sp, d: steps, c: cost, t: woven, cells: cells.slice(), cut, lines, pats });
  // refill once half the wheel stands empty
  const empty = range(SPACES).filter(i => !s.wheel[i].length);
  if (empty.length >= REFILL_AT && s.bag.length) {
    let n = 0;
    for (const i of empty) { s.wheel[i] = s.bag.splice(-PER_SPACE); n += s.wheel[i].length; }
    glog(s, { k: 'refill', p: seat, n });
  }
  if (isFull(p.loom) && !s.lastRound) { s.lastRound = true; glog(s, { k: 'last', p: seat }); }
  endTurn(s);
}

function endTurn(s) {
  const n = s.players.length;
  for (let tries = 0; tries <= n; tries++) {
    s.turn = (s.turn + 1) % n;
    if (s.turn === 0) {
      if (s.lastRound) return finish(s);
      s.round++;
    }
    if (reachable(s, s.turn).length && !isFull(s.players[s.turn].loom)) return;
    if (!s.wheel.some(w => w.length)) return finish(s); // nothing left to take anywhere
    glog(s, { k: 'pass', p: s.turn });
  }
  finish(s);
}
function finish(s) { s.over = true; glog(s, { k: 'end', p: 0 }); }
/** Skip a stuck turn (the engine already skips seats with no move; kept for the server). */
export function pass(s) { if (!s.over) { glog(s, { k: 'pass', p: s.turn }); endTurn(s); } }

/* ---------- bot ---------- */
// How likely a partly woven line or pattern is to come good, by how many of its 4 cells are woven.
const SAME_ODDS = [0.03, 0.1, 0.25, 0.55, 1], DIFF_ODDS = [0.3, 0.4, 0.55, 0.75, 1];
function setValue(loom, set, kind, worth) {
  let k = 0; for (const i of set) if (loom[i] !== null) k++;
  if (!fits(loom, set, kind, false)) return 0;
  return worth * (kind.startsWith('same') ? SAME_ODDS : DIFF_ODDS)[k];
}
/** The bot's estimate of a cloth's final worth to a seat (completed points plus likely ones). */
export function clothValue(s, seat, loom) {
  let v = 0;
  for (const line of LINES) {
    v += setValue(loom, line, 'sameC', COLOUR_LINE) + setValue(loom, line, 'diffM', MOTIF_LINE);
  }
  for (const [a, b] of PAIRS) {
    if (loom[a] !== null && loom[b] !== null) { if (((loom[a] >> 2) & 3) === ((loom[b] >> 2) & 3)) v += PAIR; }
    else if (loom[a] !== null || loom[b] !== null) v += 0.22;
  }
  for (const pid of s.patterns) {
    const c = s.claims[pid];
    if (c.includes(seat)) continue;
    const pt = PATTERNS[pid], worth = c.length ? LATER : FIRST;
    let best = 0;
    for (const set of pt.sets) best = Math.max(best, setValue(loom, set, pt.kind, worth));
    v += best;
  }
  return v;
}

/** Every move the bot considers, scored, best first. Only the best placement per space is kept. */
export function rankMoves(s, seat, rnd = Math.random) {
  const p = s.players[seat], free = emptyCells(p.loom), base = clothValue(s, seat, p.loom);
  const opts = [];
  for (const sp of reachable(s, seat)) {
    const tiles = s.wheel[sp], need = Math.min(tiles.length, free.length), cost = silkCost(s, sp);
    let best = null;
    const loom = p.loom.slice();
    const tryCells = cells => {
      cells.forEach((c, k) => { loom[c] = tiles[k]; });
      const lines = LINES.filter(l => l.some(i => cells.includes(i)) && lineFull(loom, l)).length;
      const v = clothValue(s, seat, loom) - base + lines * 1.0;
      cells.forEach(c => { loom[c] = null; });
      if (!best || v > best.v) best = { v, cells: cells.slice() };
    };
    if (need === 0) tryCells([]);
    else if (need === 1) free.forEach(a => tryCells([a]));
    else for (const a of free) for (const b of free) if (a !== b) tryCells([a, b]);
    const cut = tiles.length - need;
    opts.push({ m: { space: sp, cells: best.cells }, v: best.v - cost * 1.4 - cut * DISCARD - stepsTo(s, sp) * 0.01 + rnd() * 0.3 });
  }
  opts.sort((a, b) => b.v - a.v);
  return opts;
}
export function botMove(s, seat, rnd = Math.random) {
  const r = rankMoves(s, seat, rnd);
  return r.length ? r[0].m : { space: -1, cells: [] };
}

/** Plain-English description of a move, from the mover's point of view. */
export function describe(s, seat, m) {
  const tiles = s.wheel[m.space] || [], cost = silkCost(s, m.space);
  const what = tiles.map(tileName).join(' and ');
  const where = m.cells.map(cellName).join(' and ');
  return `Take ${what} from space ${m.space + 1} (${cost ? `${cost} silk` : 'free'}), weave at ${where}`;
}
/** Up to 3 suggested moves, best first, each from a different space. */
export function suggest(s, seat) {
  const out = [];
  for (const { m } of rankMoves(s, seat, () => 0.5)) {
    if (applyMove(JSON.parse(JSON.stringify(s)), seat, m)) continue;
    out.push({ move: m, text: describe(s, seat, m) });
    if (out.length === 3) break;
  }
  return out;
}
