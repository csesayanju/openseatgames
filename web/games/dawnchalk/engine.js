// Dawnchalk rules engine. Pure ES module shared by the game server (authoritative)
// and the browser (for drawing). No DOM, no network.
//
// Before the house wakes, everyone chalks a pattern on their own 6×6 doorstep. Each step one chalk stroke
// (two coloured cells side by side) is shown to everyone at once, and everyone places it on their own
// doorstep in secret. Then the step's mirror copies the stroke: left–right, top–bottom, across the diagonal
// or a half turn. A copy that lands on chalk of another colour smudges (−2). Shapes of one colour score.
// Everyone picks at the same time (the `actors` contract, see docs/MAP.md), so nobody waits for a turn.
import { stillToPick, hidePicks } from '../together.js?v=mxzq9ngd';

export const meta = {
  id: 'dawnchalk',
  name: 'Dawnchalk',
  minPlayers: 1,
  maxPlayers: 6,
  bots: true,
  blurb: 'Everyone gets the same chalk strokes. Place each one on your own doorstep, and a turning mirror copies it. Nobody waits for a turn.',
  time: '5–8 min',
  times: { 1: '5 min', 2: '6 min', 3: '6 min', 4: '7 min', 5: '7 min', 6: '8 min' }, // everyone picks at once, so more players add little
  quick: { 1: '3 min', 2: '4 min', 3: '4 min', 4: '4 min', 5: '5 min', 6: '5 min' },
  skins: ['bangla', 'desi'],
};

export const SIZE = 6, CELLS = SIZE * SIZE;
export const COLOURS = ['white', 'rose', 'ochre', 'blue'];
/** Colour names on labels and in sentences. */
export const CN = { white: 'White', rose: 'Rose', ochre: 'Ochre', blue: 'Blue' };
export const MIRRORS = ['lr', 'tb', 'diag', 'turn'];
export const MN = { lr: 'Left–right', tb: 'Top–bottom', diag: 'Diagonal', turn: 'Half turn' };
export const STEPS = 10, QUICK_STEPS = 6, AHEAD = 3; // strokes in a game; mirrors on show (this step's and the next two)
export const SMUDGE = 2, MIN_SHAPE = 3, BIG_SHAPE = 6; // a shape of 3+ cells scores 1 a cell; 6+ scores 2 a cell

const range = n => Array.from({ length: n }, (_, i) => i);
export const rowOf = i => Math.floor(i / SIZE), colOf = i => i % SIZE;
export const cellName = i => `row ${rowOf(i) + 1}, column ${colOf(i) + 1}`;
export const colourName = c => CN[COLOURS[c]];
/** Where the mirror copies a cell. */
export function mirror(m, i) {
  const r = rowOf(i), c = colOf(i), L = SIZE - 1;
  if (m === 'lr') return r * SIZE + (L - c);
  if (m === 'tb') return (L - r) * SIZE + c;
  if (m === 'diag') return c * SIZE + r;
  return (L - r) * SIZE + (L - c); // turn
}
/** Cell pairs side by side (each pair once, smaller cell first). */
export const PAIRS = [];
for (let i = 0; i < CELLS; i++) { if (colOf(i) < SIZE - 1) PAIRS.push([i, i + 1]); if (rowOf(i) < SIZE - 1) PAIRS.push([i, i + SIZE]); }
export const sideBySide = (a, b) => (Math.abs(a - b) === 1 && rowOf(a) === rowOf(b)) || Math.abs(a - b) === SIZE;
const NB = range(CELLS).map(i => [i - SIZE, i + SIZE, colOf(i) ? i - 1 : -1, colOf(i) < SIZE - 1 ? i + 1 : -1].filter(j => j >= 0 && j < CELLS));

/* ---------- reading state and views alike ---------- */
/** This step's stroke: [colour for the first cell, colour for the second], or null once the drawing is over. */
export const strokeOf = s => (s.stroke !== undefined ? s.stroke : s.over ? null : s.strokes[s.step]);
/** This step's mirror and the next ones on show. */
export const aheadOf = s => (s.ahead !== undefined ? s.ahead : s.mirrors.slice(s.step, s.step + AHEAD));
export const totalSteps = s => (s.total !== undefined ? s.total : s.strokes.length);

/* ---------- scoring ---------- */
/** Shapes in a grid: [{colour, cells}], one per group of same-colour cells side by side. */
export function shapesOf(grid) {
  const seen = new Uint8Array(CELLS), out = [];
  for (let i = 0; i < CELLS; i++) {
    if (seen[i] || grid[i] === null || grid[i] === undefined || grid[i] < 0) continue;
    const c = grid[i], cells = [i]; seen[i] = 1;
    for (let k = 0; k < cells.length; k++) for (const j of NB[cells[k]]) if (!seen[j] && grid[j] === c) { seen[j] = 1; cells.push(j); }
    out.push({ colour: c, cells });
  }
  return out;
}
export const shapePoints = n => (n >= BIG_SHAPE ? 2 * n : n >= MIN_SHAPE ? n : 0);
/** A seat's score right now: shapes, smudges, total. Everything on a doorstep is public. */
export function scoreOf(s, seat) {
  const p = s.players[seat];
  const shapes = shapesOf(p.grid).reduce((a, sh) => a + shapePoints(sh.cells.length), 0);
  return { shapes, smudges: p.smudges, dropped: p.dropped, total: shapes - p.smudges * SMUDGE };
}
export function ranking(s) {
  const rows = s.players.map((p, i) => ({ seat: i, points: scoreOf(s, i).total, smudges: p.smudges }));
  rows.sort((a, b) => b.points - a.points || a.smudges - b.smudges || a.seat - b.seat);
  const top = rows[0];
  rows.forEach(r => { r.won = r.points === top.points && r.smudges === top.smudges; });
  return rows;
}

/* ---------- lifecycle ---------- */
function deal(rnd, n) {
  const strokes = range(n).map(() => [Math.floor(rnd() * COLOURS.length), Math.floor(rnd() * COLOURS.length)]);
  const mirrors = [];
  for (let k = 0; k < n; k++) {
    let m;
    do m = MIRRORS[Math.floor(rnd() * MIRRORS.length)]; while (k >= 2 && m === mirrors[k - 1] && m === mirrors[k - 2]); // never three alike in a row
    mirrors.push(m);
  }
  return { strokes, mirrors };
}
export function setup(seats, rnd = Math.random, opts = {}) {
  const { strokes, mirrors } = deal(rnd, opts.quick ? QUICK_STEPS : STEPS);
  return {
    players: seats.map(sx => ({ bot: !!sx.bot, grid: Array(CELLS).fill(null), smudges: 0, dropped: 0 })),
    strokes, mirrors, step: 0, picks: seats.map(() => null), shown: null, over: false, quick: !!opts.quick,
    log: [{ k: 'start', p: 0, seq: 1 }], logSeq: 1,
  };
}
export const isOver = s => !!s.over;
/** Every seat still to place this step's stroke (empty once the drawing is over). */
export const actors = s => (isOver(s) ? [] : stillToPick(s.picks));
/** The first seat still to place, for tools that step one seat at a time. */
export const actor = s => { const a = actors(s); return a.length ? a[0] : null; };

/** What one seat (null: a watcher) may see: this step's stroke and the mirrors on show, its own pick, and only
 *  whether the others have placed. Later strokes and mirrors stay on the server until the drawing is over. */
export function view(s, you) {
  const v = JSON.parse(JSON.stringify(s));
  v.picks = hidePicks(s.picks, you);
  v.total = s.strokes.length;
  if (!s.over) { v.stroke = s.strokes[s.step]; v.ahead = s.mirrors.slice(s.step, s.step + AHEAD); delete v.strokes; delete v.mirrors; }
  else { v.stroke = null; v.ahead = []; }
  return v;
}

/* ---------- moves ---------- */
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }
/** Is there room anywhere for a stroke (two empty cells side by side)? */
export const hasRoom = grid => PAIRS.some(([a, b]) => grid[a] === null && grid[b] === null);

/** Draw a stroke and its mirror copy on a grid (changed in place). Returns what happened. */
export function draw(grid, stroke, m, cells) {
  cells.forEach((c, k) => { grid[c] = stroke[k]; });
  const copies = [], smudged = [];
  cells.forEach((c, k) => {
    const t = mirror(m, c);
    if (grid[t] === null) { grid[t] = stroke[k]; copies.push(t); }
    else if (grid[t] !== stroke[k]) smudged.push(t);
  });
  return { copies, smudged };
}

/**
 * Move: {cells: [a, b]}: chalk the stroke's first colour at a and its second at b (two empty cells side by side;
 * swap them to flip the stroke). {drop: true} is allowed only when no two empty cells sit side by side.
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The drawing is over.';
  if (!actors(s).includes(seat)) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const grid = s.players[seat].grid;
  if (m.drop) {
    if (hasRoom(grid)) return 'There is still room for this stroke.';
    s.picks[seat] = { drop: true };
  } else {
    const cells = m.cells;
    if (!Array.isArray(cells) || cells.length !== 2 || cells.some(c => !Number.isInteger(c) || c < 0 || c >= CELLS)) return 'Choose two cells for the stroke.';
    if (cells[0] === cells[1] || !sideBySide(cells[0], cells[1])) return 'The two cells must be side by side.';
    if (grid[cells[0]] !== null || grid[cells[1]] !== null) return 'A stroke only goes on empty cells.';
    s.picks[seat] = { cells: cells.slice() };
  }
  if (!stillToPick(s.picks).length) resolve(s);
  return null;
}

/** Everyone has placed: draw every stroke and its copy, show the picks, and move to the next step. */
function resolve(s) {
  const stroke = s.strokes[s.step], m = s.mirrors[s.step];
  const shown = s.picks.map((pk, i) => {
    const p = s.players[i], before = scoreOf(s, i).total;
    if (pk.drop) { p.dropped++; return { drop: true, gain: 0, copies: [], smudged: [] }; }
    const r = draw(p.grid, stroke, m, pk.cells);
    p.smudges += r.smudged.length;
    return { cells: pk.cells, copies: r.copies, smudged: r.smudged, gain: scoreOf(s, i).total - before };
  });
  s.shown = { step: s.step, stroke, mirror: m, picks: shown };
  glog(s, { k: 'step', p: 0, n: s.step + 1, stroke, m, res: shown.map(x => [x.gain, x.smudged.length, x.drop ? 1 : 0]) });
  s.step++;
  s.picks = s.picks.map(() => null);
  if (s.step >= s.strokes.length) { s.over = true; glog(s, { k: 'end', p: 0 }); }
}

/* ---------- bot ---------- */
// Bots see only what a player sees: this step's stroke and the mirrors on show (never later strokes, never others' picks).
const SCORE_BUF = new Int8Array(CELLS), SEEN = new Uint8Array(CELLS), STACK = new Int8Array(CELLS);
/** Fast score of a grid kept as an Int8Array (−1 empty): its shapes, and (in POT) a little for small groups that may grow. */
let POT = 0;
function fastValue(g) {
  SEEN.fill(0); let v = 0; POT = 0;
  for (let i = 0; i < CELLS; i++) {
    if (SEEN[i] || g[i] < 0) continue;
    const c = g[i]; let n = 0, top = 0, open = 0; STACK[top++] = i; SEEN[i] = 1;
    while (top) {
      const x = STACK[--top]; n++;
      for (const j of NB[x]) { if (g[j] === c && !SEEN[j]) { SEEN[j] = 1; STACK[top++] = j; } else if (g[j] < 0) open++; }
    }
    v += shapePoints(n);
    if (open) POT += n === 1 ? 0.25 : n === 2 ? 1.3 : n < BIG_SHAPE ? 0.25 * (n - 2) : 0; // nearly a shape, or nearly a big one
  }
  return v;
}
/** Place a stroke and its copy on an Int8Array grid; returns [changed cells, smudges] so it can be undone. */
function put(g, stroke, m, a, b) {
  const ch = []; let sm = 0;
  g[a] = stroke[0]; g[b] = stroke[1]; ch.push(a, b);
  const ta = mirror(m, a), tb = mirror(m, b);
  if (g[ta] < 0) { g[ta] = stroke[0]; ch.push(ta); } else if (g[ta] !== stroke[0]) sm++;
  if (g[tb] < 0) { g[tb] = stroke[1]; ch.push(tb); } else if (g[tb] !== stroke[1]) sm++;
  return [ch, sm];
}
const undo = (g, ch) => { for (const c of ch) g[c] = -1; };
const toInt8 = grid => Int8Array.from(grid, x => (x === null ? -1 : x));
/** Every way to place a stroke on a grid: [a, b] with stroke[0] at a (both orders, once if the colours match). */
function placements(g, stroke) {
  const out = [];
  for (const [a, b] of PAIRS) if (g[a] < 0 && g[b] < 0) { out.push([a, b]); if (stroke[0] !== stroke[1]) out.push([b, a]); }
  return out;
}
// The next stroke is unknown: every colour pair, each with its chance (two orders of two colours are one pair here).
const NEXT = [];
for (let a = 0; a < COLOURS.length; a++) for (let b = a; b < COLOURS.length; b++) NEXT.push([[a, b], (a === b ? 1 : 2) / (COLOURS.length ** 2)]);
/** The best a grid can gain from one more stroke under mirror m (shapes only, smudges counted). */
function bestGain(g, stroke, m, base) {
  let best = -Infinity;
  for (const [a, b] of placements(g, stroke)) {
    const [ch, sm] = put(g, stroke, m, a, b);
    const v = fastValue(g) - sm * SMUDGE;
    undo(g, ch);
    if (v > best) best = v;
  }
  return best === -Infinity ? 0 : best - base;
}

/** Every move the bot considers, scored, best first. The best few are checked one stroke ahead, under the next mirror. */
export function rankMoves(s, seat, rnd = Math.random, { look = 10 } = {}) {
  const stroke = strokeOf(s), ahead = aheadOf(s), g = toInt8(s.players[seat].grid);
  if (!stroke) return [];
  const opts = [];
  const base = fastValue(g), last = ahead.length < 2;
  for (const [a, b] of placements(g, stroke)) {
    const [ch, sm] = put(g, stroke, ahead[0], a, b);
    const now = fastValue(g) - sm * SMUDGE - base;
    const v = now + (last ? 0 : POT) * 0.6;
    undo(g, ch);
    opts.push({ m: { cells: [a, b] }, now, v });
  }
  if (!opts.length) return [{ m: { drop: true }, v: 0, now: 0 }];
  opts.sort((x, y) => y.v - x.v);
  if (!last && look > 0) { // one stroke ahead: the next mirror is on show, the next stroke is not
    const top = opts.slice(0, look);
    for (const o of top) {
      const [a, b] = o.m.cells, [ch, sm] = put(g, stroke, ahead[0], a, b);
      const here = fastValue(g) - sm * SMUDGE, pot = POT;
      let exp = 0;
      for (const [st, w] of NEXT) exp += w * bestGain(g, st, ahead[1], here);
      undo(g, ch);
      o.v = o.now + exp * 0.7 + pot * 0.6 + 100; // checked moves rank above unchecked ones
    }
  }
  for (const o of opts) o.v += rnd() * 0.05;
  opts.sort((x, y) => y.v - x.v);
  return opts;
}
export function botMove(s, seat, rnd = Math.random) {
  const r = rankMoves(s, seat, rnd);
  return r.length ? r[0].m : { drop: true };
}

/** Plain-English description of a move, from the mover's point of view. */
export function describe(s, seat, m) {
  if (m.drop) return 'No room: let this stroke go';
  const st = strokeOf(s), g = s.players[seat].grid.slice(), base = scoreOf({ players: [{ grid: g, smudges: 0, dropped: 0 }] }, 0).total;
  const r = draw(g, st, aheadOf(s)[0], m.cells);
  const gain = scoreOf({ players: [{ grid: g, smudges: r.smudged.length, dropped: 0 }] }, 0).total - base;
  return `${colourName(st[0])} at ${cellName(m.cells[0])}, ${colourName(st[1])} at ${cellName(m.cells[1])}: ${gain >= 0 ? '+' : '−'}${Math.abs(gain)} now`;
}
/** Up to 3 suggested moves, best first. */
export function suggest(s, seat) {
  const out = [];
  for (const { m } of rankMoves(s, seat, () => 0.5)) {
    out.push({ move: m, text: describe(s, seat, m) });
    if (out.length === 3) break;
  }
  return out;
}
