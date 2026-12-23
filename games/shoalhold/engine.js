// Shoalhold rules engine. Pure ES module shared by the game server (authoritative) and the browser (for drawing).
// No DOM, no network.
//
// Farming families settle river islands that will not stay put. The river is 37 hexes; each is water, sand or firm
// ground (sand held by reeds). Each round every seat takes a turn of 3 steps: land a settler on a shore, move a group
// across an island, plant reeds, or build a hut. Then everyone secretly plays one current card (a direction and a
// strength) and the cards are shown together. Opposite pushes cancel, the river adds a known push of its own, and the
// strongest push left is the round's current. Land that faces it washes away; each patch of sand slides along its
// line and settles on the first open water beyond the island. Islands are scored three times: the most people on an
// island score its size, second place scores half.
//
// Two kinds of moves in one game (see docs/MAP.md, "Picks at the same time"): in the 'act' phase actors() is the one
// seat on turn, in the 'tide' phase every seat still to play a card.
import { stillToPick, hidePicks } from '../together.js?v=my0fq3y4';

export const meta = {
  id: 'shoalhold',
  name: 'Shoalhold',
  minPlayers: 2,
  maxPlayers: 4,
  bots: true,
  skins: ['bangla', 'desi'], // other looks for the same rules (see view.js, desi.js, bangla.js)
  blurb: 'Settle river islands that drift, split and join. Everyone secretly pushes the current, sand washes off one shore and settles on another, and the most people on each island score it.',
  time: '20–40 min',
  times: { 2: '20–25 min', 3: '30 min', 4: '35–40 min' }, // roughly, by number of players
  quick: { 2: '15 min', 3: '20 min', 4: '25 min' }, // the quick game: 6 rounds instead of 9
};

export const ROUNDS = 9, QUICK_ROUNDS = 6;
export const SCORINGS = 3;        // scored this many times, evenly spaced (after rounds 3, 6, 9; quick: 2, 4, 6)
export const STEPS = 3;           // steps (action points) in a turn
export const SETTLERS = 9;        // each player's settlers
export const HUTS = 3;            // each player's huts
export const HUT_WORTH = 2;       // a hut counts as this many people
export const CROWD = 3;           // most settlers one hex can hold
export const HAND = 4;            // current cards in hand
export const STEADY = 4, STRONG = 6; // pushes left over for a steady and a strong current; fewer make a gentle one
export const RIVER_PUSH = 1;      // the river's own push each round
export const ISLANDS = { 2: [5, 4, 3], 3: [5, 4, 3, 2], 4: [5, 4, 4, 3] }; // island sizes at the start
const WATER = 0, SAND = 1, FIRM = 2;

/* ---------- the river: a hex board of radius 3, pointed tops ---------- */
/** Directions, clockwise from east: E, SE, SW, W, NW, NE. */
export const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
export const DIR_NAME = ['East', 'Southeast', 'Southwest', 'West', 'Northwest', 'Northeast'];
export const STRENGTH_NAME = ['', 'gentle', 'steady', 'strong'];
const R = 3;
/** Every hex as {q, r}, row by row from the top left. */
export const HEXES = [];
for (let r = -R; r <= R; r++) for (let q = Math.max(-R, -r - R); q <= Math.min(R, -r + R); q++) HEXES.push({ q, r });
export const N = HEXES.length;
const AT = new Map(HEXES.map((h, i) => [h.q * 100 + h.r, i]));
const at = (q, r) => { const i = AT.get(q * 100 + r); return i === undefined ? -1 : i; };
/** NEAR[h][d]: the hex next to h in direction d, or -1 past the edge. */
export const NEAR = HEXES.map(h => DIRS.map(([q, r]) => at(h.q + q, h.r + r)));
/** A hex's name: row letter A–G from the top, then its place in the row. */
export const HEX_NAME = HEXES.map(h => 'ABCDEFG'[h.r + R] + (h.q - Math.max(-R, -h.r - R) + 1));
/** DOWN[d]: every hex, furthest downstream first, so sand that settles never lands on sand still to move. */
const DOWN = DIRS.map(([dq, dr]) => HEXES.map((h, i) => i).sort((a, b) => along(b, dq, dr) - along(a, dq, dr) || a - b));
function along(i, dq, dr) { const { q, r } = HEXES[i], y = -q - r, dy = -dq - dr; return q * dq + r * dr + y * dy; }

/** What a current does to the land. A hex faces the current when the hex just upstream of it is open water; a steady
 *  current needs open water on one of the two sides next to that as well, a gentle one on both. Facing land drops a
 *  level: firm ground to sand, sand to water. Sand that washes away slides downstream along its line, over the
 *  island, and settles on the first water; past the edge it comes back in at the other end of the line. */
export function drift(land, d, s) {
  const out = land.slice(), washed = [], worn = [], grown = [];
  if (!s) return { land: out, washed, worn, grown };
  const up = (d + 3) % 6, wet = i => i < 0 || !land[i];
  for (const h of DOWN[d]) {
    if (!land[h]) continue;
    const nr = NEAR[h];
    if (!wet(nr[up])) continue;
    if (s < 3 && wet(nr[(up + 1) % 6]) + wet(nr[(up + 5) % 6]) < 3 - s) continue;
    if (land[h] === FIRM) { out[h] = SAND; worn.push(h); } else { out[h] = WATER; washed.push(h); }
  }
  for (const h of washed) {
    let x = h;
    do {
      const nx = NEAR[x][d];
      if (nx >= 0) x = nx; else { while (NEAR[x][up] >= 0) x = NEAR[x][up]; } // round to the other end of the line
    } while (out[x] !== WATER);
    out[x] = SAND; grown.push(x);
  }
  return { land: out, washed, worn, grown };
}

/** The islands: label[h] is the island a land hex belongs to (-1 for water), size[k] how many hexes island k has. */
export function islandsOf(land) {
  const label = Array(N).fill(-1), size = [];
  for (let h = 0; h < N; h++) {
    if (!land[h] || label[h] >= 0) continue;
    const k = size.length, todo = [h]; label[h] = k; let n = 0;
    while (todo.length) { const x = todo.pop(); n++; for (const y of NEAR[x]) if (y >= 0 && land[y] && label[y] < 0) { label[y] = k; todo.push(y); } }
    size.push(n);
  }
  return { label, size };
}
export const isShore = (land, h) => land[h] > 0 && NEAR[h].some(x => x < 0 || !land[x]);

/** Current cards are numbers 0–17: a direction and a strength 1–3. */
export const cardDir = c => Math.floor(c / 3), cardStrength = c => c % 3 + 1;
export const cardOf = (d, s) => d * 3 + s - 1;
// which tied push wins: the one nearest the river's own direction, clockwise first
const NEAREST = [0, 1, 5, 2, 4, 3];
/** The current some cards make together with the river's push: {d, s}, or s 0 when nothing is left. */
export function combine(cards, river) {
  const net = [0, 0, 0]; // one line of push per pair of opposite directions; positive is the first of the pair
  net[river % 3] += river < 3 ? RIVER_PUSH : -RIVER_PUSH;
  for (const c of cards) { const d = cardDir(c); net[d % 3] += (d < 3 ? 1 : -1) * cardStrength(c); }
  return fromNet(net, river);
}
function fromNet(net, river) {
  const top = Math.max(Math.abs(net[0]), Math.abs(net[1]), Math.abs(net[2]));
  if (!top) return { d: river, s: 0 };
  for (const o of NEAREST) { const d = (river + o) % 6, v = net[d % 3]; if ((d < 3 ? v : -v) === top) return { d, s: top >= STRONG ? 3 : top >= STEADY ? 2 : 1, push: top }; }
  return { d: river, s: 0 };
}

/* ---------- lifecycle ---------- */
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/** The starting islands: grown one by one from random hexes, never touching. All sand: firm ground at the start would
 *  hand whoever gets there first a hut for one step. */
function growIslands(sizes, rnd) {
  for (let tries = 0; tries < 400; tries++) {
    const land = Array(N).fill(WATER); let ok = true;
    for (const size of sizes) {
      const free = HEXES.map((_, h) => h).filter(h => !land[h] && NEAR[h].every(x => x < 0 || !land[x]));
      if (!free.length) { ok = false; break; }
      const isle = [free[Math.floor(rnd() * free.length)]];
      while (isle.length < size) {
        const rim = [...new Set(isle.flatMap(h => NEAR[h]))].filter(x => free.includes(x) && !isle.includes(x));
        if (!rim.length) { ok = false; break; }
        // rather round than stringy: of two tries take the one that touches more of the island
        const pick = () => rim[Math.floor(rnd() * rim.length)], touch = h => NEAR[h].filter(x => isle.includes(x)).length;
        const a = pick(), b = pick(); isle.push(touch(a) >= touch(b) ? a : b);
      }
      if (!ok) break;
      isle.forEach(h => { land[h] = SAND; });
    }
    if (ok) return land;
  }
  // never seen in practice: three bars in a row, far apart
  const land = Array(N).fill(WATER); [4, 5, 6, 15, 16, 17, 18, 28, 29, 30, 31].forEach(h => { land[h] = SAND; }); return land;
}

/** Everything random (islands, the river's pushes, each player's deck) is dealt at the start from rnd. */
export function setup(seats, rnd = Math.random, opts = {}) {
  const n = seats.length, rounds = opts && opts.quick ? QUICK_ROUNDS : ROUNDS;
  const river = [];
  for (let r = 0; r < rounds; r++) { let d; do { d = Math.floor(rnd() * 6); } while (r && d === river[r - 1]); river.push(d); }
  const start = Math.floor(rnd() * n); // who goes first is drawn by lot
  const s = {
    rounds, round: 0, phase: 'act', over: false, river,
    land: growIslands(ISLANDS[Math.max(2, Math.min(4, n))], rnd),
    men: HEXES.map(() => Array(n).fill(0)), huts: Array(N).fill(null),
    order: seats.map((_, i) => (start + i) % n), first: start, turn: 0, steps: STEPS,
    picks: Array(n).fill(null),
    players: seats.map(sx => {
      const deck = shuffle([...Array(18).keys()], rnd);
      return { bot: !!sx.bot, points: 0, gains: [], supply: SETTLERS, huts: HUTS, hand: deck.splice(0, HAND).sort((a, b) => a - b), deck, played: [] };
    }),
    shown: null, log: [], logSeq: 0,
  };
  glog(s, { k: 'round', round: 0, d: river[0] });
  return s;
}
export const isOver = s => !!s.over;
/** Who may move now: the seat on turn, or in the tide everyone who has not played a card yet. */
export const actors = s => (s.over ? [] : s.phase === 'act' ? [s.order[s.turn]] : stillToPick(s.picks));
export const actor = s => { const a = actors(s); return a.length ? a[0] : null; };
/** The rounds that end in scoring, as round numbers from 0. */
export const scoringRounds = s => Array.from({ length: SCORINGS }, (_, k) => (k + 1) * s.rounds / SCORINGS - 1);
export const scoresNow = s => scoringRounds(s).includes(Math.min(s.round, s.rounds - 1));

/** People each seat has on each island: settlers count one, a hut counts HUT_WORTH. */
export function presence(s, isles = islandsOf(s.land)) {
  const n = s.players.length, out = isles.size.map(() => Array(n).fill(0));
  for (let h = 0; h < N; h++) {
    const k = isles.label[h]; if (k < 0) continue;
    for (let p = 0; p < n; p++) out[k][p] += s.men[h][p];
    if (s.huts[h] !== null) out[k][s.huts[h]] += HUT_WORTH;
  }
  return out;
}
/** Points one island gives each seat: the most people score its size, second place half (rounded down). Tied for
 *  most: each of them scores half, and nobody is second. Tied for second: each scores half. */
export function islandScore(size, people) {
  const top = Math.max(...people), half = Math.floor(size / 2);
  if (!top) return people.map(() => 0);
  if (people.filter(x => x === top).length > 1) return people.map(x => (x === top ? half : 0));
  const next = Math.max(0, ...people.filter(x => x < top));
  return people.map(x => (x === top ? size : x && x === next ? half : 0));
}
/** What a scoring right now would give each seat. */
export function scoreNow(s) {
  const isles = islandsOf(s.land), who = presence(s, isles), sum = s.players.map(() => 0);
  const list = isles.size.map((size, k) => { const pts = islandScore(size, who[k]); pts.forEach((x, p) => { sum[p] += x; }); return { size, who: who[k], pts, h: isles.label.indexOf(k) }; });
  return { sum, list };
}
/** Points first, then people still on the islands (a hut counts as HUT_WORTH). */
export const ranking = s => {
  const who = presence(s);
  return s.players.map((p, seat) => ({ seat, points: p.points, people: who.reduce((a, w) => a + w[seat], 0) }))
    .sort((a, b) => b.points - a.points || b.people - a.people);
};

/** What one seat (null: a watcher) may see: its own hand and card, never another seat's hand, deck or card, nor any
 *  deck's order or the river's pushes in rounds to come. */
export function view(s, you) {
  const v = JSON.parse(JSON.stringify(s)), me = Number.isInteger(you) ? you : -1;
  v.river = s.river.slice(0, s.round + 1);
  v.picks = hidePicks(s.picks, me);
  v.players.forEach((p, i) => { p.deck = p.deck.length; if (i !== me) p.hand = p.hand.length; });
  v.oneByOne = s.phase === 'act'; // seats take turns in this phase (web/room.js: nobody has "picked" yet)
  return v;
}

/* ---------- moves ---------- */
function glog(s, e) { s.logSeq++; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 60); }
const isHex = h => Number.isInteger(h) && h >= 0 && h < N;
const crowd = (s, h) => s.men[h].reduce((a, b) => a + b, 0);

/** Why a seat can't take this step now, or null. The board uses it too, to light up the hexes that work. */
export function whyNot(s, seat, m) {
  const p = s.players[seat];
  if (m.k === 'land') {
    if (!isHex(m.h) || !s.land[m.h]) return 'Settlers need land under their feet.';
    if (!isShore(s.land, m.h)) return 'Boats land on a shore: pick a hex with water beside it.';
    if (!p.supply) return 'All your settlers are on the islands already.';
    if (crowd(s, m.h) >= CROWD) return `That hex is full: ${CROWD} settlers at most.`;
    return null;
  }
  if (m.k === 'move') {
    if (!isHex(m.from) || !isHex(m.to) || m.from === m.to || !s.land[m.to]) return 'Settlers need land under their feet.';
    const n = m.n === undefined ? 1 : m.n;
    if (!Number.isInteger(n) || n < 1 || s.men[m.from][seat] < n) return 'You have no settlers there to move.';
    const { label } = islandsOf(s.land);
    if (label[m.from] !== label[m.to]) return 'Settlers walk on land: stay on the same island.';
    if (crowd(s, m.to) + n > CROWD) return `That hex is full: ${CROWD} settlers at most.`;
    return null;
  }
  if (m.k === 'reeds') {
    if (!isHex(m.h) || s.land[m.h] !== SAND) return 'Reeds are planted on sand.';
    if (!s.men[m.h][seat]) return 'You need a settler there to do that.';
    return null;
  }
  if (m.k === 'hut') {
    if (!isHex(m.h) || s.land[m.h] !== FIRM) return 'A hut needs firm ground: plant reeds first.';
    if (!s.men[m.h][seat]) return 'You need a settler there to do that.';
    if (s.huts[m.h] !== null) return 'There is a hut there already.';
    if (!p.huts) return 'You have no huts left to build.';
    return null;
  }
  if (m.k === 'end') return null;
  return 'Unknown move.';
}

/** A legal step, played on the state (no log, no turn change): shared by the game and the bots' look ahead. */
function step(s, seat, m) {
  const p = s.players[seat];
  if (m.k === 'land') { s.men[m.h][seat]++; p.supply--; }
  else if (m.k === 'move') { const n = m.n === undefined ? 1 : m.n; s.men[m.from][seat] -= n; s.men[m.to][seat] += n; }
  else if (m.k === 'reeds') s.land[m.h] = FIRM;
  else if (m.k === 'hut') { s.huts[m.h] = seat; p.huts--; }
}

/**
 * Moves: {k:'land', h}          a settler from your supply onto a shore
 *        {k:'move', from, to, n} n of your settlers from one hex to another on the same island
 *        {k:'reeds', h}         sand under one of your settlers becomes firm ground
 *        {k:'hut', h}           a hut on firm ground under one of your settlers
 *        {k:'end'}              end your turn early
 *        {k:'card', c}          the tide: play current card c from your hand, in secret
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The game is over.';
  if (!actors(s).includes(seat)) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const p = s.players[seat];
  if (s.phase === 'tide') {
    if (m.k !== 'card') return 'The turns are done: play a current card.';
    if (!p.hand.includes(m.c)) return 'That card is not in your hand.';
    s.picks[seat] = m.c;
    if (!stillToPick(s.picks).length) tide(s);
    return null;
  }
  if (m.k === 'card') return 'Current cards are played after everyone has had a turn.';
  const err = whyNot(s, seat, m); if (err) return err;
  if (m.k !== 'end') {
    step(s, seat, m); s.steps--;
    glog(s, m.k === 'move' ? { k: 'move', p: seat, from: m.from, to: m.to, n: m.n === undefined ? 1 : m.n } : { k: m.k, p: seat, h: m.h });
  } else { glog(s, { k: 'rest', p: seat }); s.steps = 0; }
  if (s.steps > 0) return null;
  s.steps = STEPS; s.turn++;
  if (s.turn >= s.order.length) { s.phase = 'tide'; s.turn = 0; }
  return null;
}

/** Every card is in: show them, move the land, score if it is time, start the next round. */
function tide(s) {
  const cards = s.picks.slice(), river = s.river[s.round], { d, s: str } = combine(cards, river), before = s.land;
  const w = drift(s.land, d, str), lost = s.players.map(() => 0), huts = s.players.map(() => 0);
  for (const h of w.washed) {
    s.men[h].forEach((k, p) => { if (k) { lost[p] += k; s.players[p].supply += k; } });
    s.men[h] = s.players.map(() => 0);
    if (s.huts[h] !== null) { huts[s.huts[h]]++; s.huts[h] = null; }
  }
  s.land = w.land;
  s.shown = { round: s.round, cards, river, d, s: str, before, washed: w.washed, worn: w.worn, grown: w.grown, lost, huts, isles: null };
  glog(s, { k: 'tide', d, s: str, cards, river, washed: w.washed.length, worn: w.worn.length, lost, huts });
  s.players.forEach((p, i) => { p.played.push(cards[i]); p.hand = p.hand.filter(c => c !== cards[i]); if (p.deck.length) p.hand = [...p.hand, p.deck.shift()].sort((a, b) => a - b); });
  if (scoresNow(s)) {
    const { sum, list } = scoreNow(s);
    s.players.forEach((p, i) => { p.points += sum[i]; p.gains.push(sum[i]); });
    s.shown.isles = list; s.shown.sum = sum;
    glog(s, { k: 'score', sum, n: scoringRounds(s).indexOf(s.round) + 1 });
  }
  s.picks = s.picks.map(() => null); s.phase = 'act'; s.turn = 0; s.steps = STEPS; s.round++;
  if (s.round >= s.rounds) { s.over = true; glog(s, { k: 'end' }); return; }
  // the most points go first, so whoever is behind has the last word; equal points: in turn, from the next seat round
  const n = s.players.length; s.first = (s.first + 1) % n;
  s.order = s.players.map((_, i) => i).sort((a, b) => s.players[b].points - s.players[a].points || (a - s.first + n) % n - (b - s.first + n) % n);
  glog(s, { k: 'round', round: s.round, d: s.river[s.round] });
}

/** What a current would do, for the forecast: the land it moves, and what each seat would lose. */
export function forecast(s, d, str) {
  const w = drift(s.land, d, str), lost = s.players.map(() => 0), huts = s.players.map(() => 0);
  for (const h of w.washed) { s.men[h].forEach((k, p) => { lost[p] += k; }); if (s.huts[h] !== null) huts[s.huts[h]]++; }
  return { ...w, lost, huts };
}

/* ---------- bots and suggestions ---------- */
// Every bot works on what its seat may see (view(s, seat)); the few hidden things it needs (others' hands) are guessed
// from the cards they have not played yet. All 19 currents (6 directions × 3 strengths, or still water) are worked
// out once for the land as it is; a step is then judged by what each current would leave of it.
const OUT = [{ d: 0, s: 0 }]; for (let d = 0; d < 6; d++) for (let k = 1; k <= 3; k++) OUT.push({ d, s: k });
const outOf = ({ d, s }) => (s ? 1 + d * 3 + s - 1 : 0);
const sig = x => 1 / (1 + Math.exp(-x));

/** The boards after each current that matters. Given `base` (the worlds of the same land before reeds were planted on
 *  hex `reed`), a world is worked out again only where that hex would have washed away. */
function worlds(land, need, base = null, reed = -1) {
  return OUT.map((o, i) => {
    if (!need[i]) return null;
    if (base && base[i].keep[reed] >= 0) return base[i];
    const w = drift(land, o.d, o.s), gone = new Set(w.washed), isles = islandsOf(w.land);
    return { keep: land.map((x, h) => (x && !gone.has(h) ? isles.label[h] : -1)), size: isles.size }; // people stay only where the land did
  });
}
/** What one island is worth to a seat, softly: people can still come and go before it is scored (heat). Its own
 *  likely points, less a share of the others'. */
function worth(size, people, at, me, n, heat, share) {
  let mine = 0, rest = 0;
  for (let p = 0; p < n; p++) {
    const x = people[at + p]; if (!x) continue;
    let a = 0, b = 0; // the best and second best of the others
    for (let q = 0; q < n; q++) if (q !== p) { const y = people[at + q]; if (y > a) { b = a; a = y; } else if (y > b) b = y; }
    const first = sig((x - a) / heat), second = (1 - first) * sig((x - b) / heat); // an empty rival spot counts too: someone may still land there
    const v = size * (first + second / 2);
    if (p === me) mine = v; else rest += v;
  }
  return mine - rest * share;
}
const ALIVE = 0.25; // a settler still standing after the current is worth this much: it need not be landed again
/** A position in every world: who is on which island, and what each island is worth to a seat. */
function reading(ws, men, huts, T) {
  return ws.map(w => {
    if (!w) return null;
    const { keep, size } = w, n = T.n, who = new Float64Array(size.length * n), val = new Float64Array(size.length); let sum = 0;
    for (let h = 0; h < N; h++) {
      const k = keep[h]; if (k < 0) continue;
      const m = men[h], o = k * n;
      for (let p = 0; p < n; p++) who[o + p] += m[p];
      if (huts[h] !== null) who[o + huts[h]] += HUT_WORTH;
      sum += ALIVE * m[T.me];
    }
    for (let k = 0; k < size.length; k++) sum += val[k] = worth(size[k], who, k * n, T.me, n, T.heat, T.share);
    return { w, who, val, sum };
  });
}
/** A reading's worth in world i after `me` gains `x` people on hex a and loses `y` from hex b (b -1: none). */
function shifted(r, T, a, x, b, y, men) {
  const { w, who, val } = r, ka = w.keep[a], kb = b < 0 ? -1 : w.keep[b];
  let v = r.sum;
  if (men) v += ALIVE * ((ka >= 0 ? x : 0) - (kb >= 0 ? y : 0));
  if (ka === kb) { if (ka < 0 || x === y) return v; }
  const one = (k, by) => { const o = k * T.n; who[o + T.me] += by; const nv = worth(w.size[k], who, o, T.me, T.n, T.heat, T.share); who[o + T.me] -= by; return nv - val[k]; };
  if (ka >= 0) v += one(ka, x);
  if (kb >= 0) v += one(kb, -y);
  return v;
}
/** The best a seat can hope for: the current list that suits these worths most (one list per card it might play). */
function bestOf(chances, u) {
  let best = -Infinity;
  for (const c of chances) { let x = 0; for (let i = 0; i < u.length; i++) if (c[i]) x += c[i] * u[i]; if (x > best) best = x; }
  return best;
}

/** The chance of each current when a seat plays card `mine` and each other seat's card has the given chances. */
function currents(mine, others, river) {
  let states = new Map();
  const net = [0, 0, 0]; net[river % 3] += river < 3 ? RIVER_PUSH : -RIVER_PUSH;
  const add = (v, c) => { const d = cardDir(c), w = v.slice(); w[d % 3] += (d < 3 ? 1 : -1) * cardStrength(c); return w; };
  const key = v => (v[0] + 20) * 10000 + (v[1] + 20) * 100 + v[2] + 20;
  const first = mine === null ? net : add(net, mine); states.set(key(first), [first, 1]);
  for (const cards of others) {
    const next = new Map();
    for (const [v, p] of states.values()) for (const [c, q] of cards) {
      const w = add(v, c), k = key(w), old = next.get(k);
      if (old) old[1] += p * q; else next.set(k, [w, p * q]);
    }
    states = next;
  }
  const out = Array(OUT.length).fill(0);
  for (const [v, p] of states.values()) out[outOf(fromNet(v, river))] += p;
  return out;
}

const LEVELS = {
  easy: { aware: 1, wide: 1, deep: 1, noise: 1.2, card: 'any' },
  medium: { aware: 1, wide: 1, deep: 1, noise: 0.15, card: 'own' },
  hard: { aware: 2, wide: 5, deep: 3, noise: 0, card: 'read' },
};
/** How unsettled the islands still are: other seats' steps to come before the next scoring. */
function heatOf(v, seat) {
  const next = scoringRounds(v).find(r => r >= v.round), later = (next === undefined ? 0 : next - v.round);
  const after = v.phase === 'act' ? v.order.length - 1 - v.order.indexOf(seat) : 0;
  return 0.45 + 0.35 * after + 0.7 * later;
}
const terms = (v, me, heat = heatOf(v, me)) => ({ me, n: v.players.length, heat, share: 1 / (v.players.length - 1) }); // share: how much others' points count against you
const ALL = OUT.map(() => 1);

/** The cards another seat may play, with chances. Plainly: any card it has not played. `read`: leaning towards the
 *  ones that suit it, as far as a hand of four lets it choose. */
function guess(v, seat, read, ws = null) {
  const out = [];
  for (let p = 0; p < v.players.length; p++) {
    if (p === seat) continue;
    const left = [...Array(18).keys()].filter(c => !v.players[p].played.includes(c));
    if (!read) { out.push(left.map(c => [c, 1 / left.length])); continue; }
    const u = reading(ws, v.men, v.huts, terms(v, p, 0.8)), like = left.map(c => u[outOf(combine([c], v.river[v.round]))].sum);
    const top = Math.max(...like), w = like.map(x => Math.exp((x - top) / 1.5) + 0.12), t = w.reduce((a, b) => a + b, 0);
    out.push(left.map((c, i) => [c, w[i] / t]));
  }
  return out;
}

/** Every legal step for a seat. */
function stepsFor(v, seat, label = islandsOf(v.land).label) {
  const out = [], p = v.players[seat], full = [], mine = [];
  for (let h = 0; h < N; h++) { full.push(crowd(v, h)); if (v.men[h][seat]) mine.push(h); }
  for (let h = 0; h < N; h++) if (v.land[h] && p.supply && full[h] < CROWD && isShore(v.land, h)) out.push({ k: 'land', h });
  for (const h of mine) {
    if (v.land[h] === SAND) out.push({ k: 'reeds', h });
    else if (p.huts && v.huts[h] === null) out.push({ k: 'hut', h });
    for (let to = 0; to < N; to++) if (to !== h && label[to] === label[h]) for (let n = Math.min(v.men[h][seat], CROWD - full[to]); n > 0; n--) out.push({ k: 'move', from: h, to, n });
  }
  return out;
}

/** Steps for the seat on turn, best first: {m, v}. Hard looks ahead to the end of its turn along its best few lines. */
function rankSteps(v, seat, L, rnd) {
  const T = terms(v, seat), river = v.river[v.round];
  // the currents to plan around: the river and any cards; or, for Hard, one list for each card in hand
  let ws = L.aware > 1 ? worlds(v.land, ALL) : null;
  const others = guess(v, seat, L.aware > 1, ws);
  const chances = (L.aware > 1 ? v.players[seat].hand.map(c => currents(c, others, river)) : [currents(null, others, river)])
    .map(c => c.map(x => (x < 0.004 ? 0 : x))); // a current that hardly ever comes isn't worth the time
  const need = OUT.map((_, i) => chances.some(c => c[i] > 0));
  ws = worlds(v.land, need, ws, -1);
  /** Every step from a position, with its worth. */
  const open = st => {
    const rd = reading(st.ws, st.men, st.huts, T), base = bestOf(chances, rd.map(r => (r ? r.sum : 0)));
    const list = stepsFor(st, seat).map(m => {
      if (m.k === 'reeds') {
        const land = st.land.slice(); land[m.h] = FIRM;
        const w2 = worlds(land, need, st.ws, m.h), hit = w2.map((w, i) => (w && w !== st.ws[i] ? w : null)), r2 = reading(hit, st.men, st.huts, T);
        return { m, ws: w2, v: bestOf(chances, rd.map((r, i) => (r ? (r2[i] || r).sum : 0))) };
      }
      const [a, x, b, y] = m.k === 'move' ? [m.to, m.n, m.from, m.n] : m.k === 'hut' ? [m.h, HUT_WORTH, -1, 0] : [m.h, 1, -1, 0];
      return { m, v: bestOf(chances, rd.map(r => (r ? shifted(r, T, a, x, b, y, m.k !== 'hut') : 0))) };
    });
    return { base, list };
  };
  const after = (st, x) => {
    const y = { ...st, land: st.land.slice(), men: st.men.map(m => m.slice()), huts: st.huts.slice(), players: st.players.map(p => ({ ...p })), ws: x.ws || st.ws };
    step(y, seat, x.m); return y;
  };
  const byWorth = (a, b) => b.v - a.v, start = { ...v, ws }, { base, list } = open(start);
  list.forEach(x => { x.v += L.noise ? (rnd() - 0.5) * 2 * L.noise : rnd() * 1e-6; });
  list.sort(byWorth); list.push({ m: { k: 'end' }, v: base - 0.01 });
  const depth = Math.min(L.deep, v.steps);
  if (depth > 1) {
    let front = list.slice(0, L.wide).filter(x => x.m.k !== 'end').map(x => ({ root: x, st: start, x }));
    for (let k = 1; k < depth && front.length; k++) {
      const next = front.flatMap(f => { const st = after(f.st, f.x); return open(st).list.sort(byWorth).slice(0, L.wide).map(x => ({ root: f.root, st, x })); });
      next.forEach(y => { if (!(y.root.far >= y.x.v)) y.root.far = y.x.v; });
      front = next.sort((a, b) => b.x.v - a.x.v).slice(0, L.wide);
    }
    list.forEach(x => { if (x.far !== undefined) x.v = Math.max(x.far, x.v); else if (x.m.k !== 'end') x.v -= 100; }); // the lines looked at come first, by where they lead
    list.sort(byWorth);
  }
  return list.map(({ m, v: x }) => ({ m, v: x }));
}
/** Current cards for a seat, best first: what each would leave it, given what the others may play. */
function rankCards(v, seat, L, rnd) {
  const river = v.river[v.round], hand = v.players[seat].hand;
  if (L.card === 'any') return hand.map(c => ({ m: { k: 'card', c }, v: rnd() })).sort((a, b) => b.v - a.v);
  const ws = worlds(v.land, ALL), others = L.card === 'read' ? guess(v, seat, true, ws) : [], u = reading(ws, v.men, v.huts, terms(v, seat));
  return hand.map(c => ({ m: { k: 'card', c }, v: bestOf([currents(c, others, river)], u.map(r => r.sum)) + rnd() * (L.noise || 1e-6) })).sort((a, b) => b.v - a.v);
}
export function rankMoves(s, seat, rnd = Math.random, level = 'hard') {
  const v = view(s, seat), L = LEVELS[level] || LEVELS.hard;
  return v.phase === 'tide' ? rankCards(v, seat, L, rnd) : rankSteps(v, seat, L, rnd);
}
/** A bot's move at a level. Easy judges roughly and plays any card. Medium weighs the currents that
 *  might come, one step at a time, and plays the card that would suit it alone. Hard plans its whole turn around the
 *  card it means to play, and reads which currents the others would like. */
export const levelMove = (s, seat, level = 'hard', rnd = Math.random) => rankMoves(s, seat, rnd, level)[0].m;
export const botMove = (s, seat, rnd = Math.random) => levelMove(s, seat, 'hard', rnd);
/** Nobody has a stuck turn in Shoalhold, but a table's guards may call this: end the turn, or play the first card. */
export function pass(s) { const a = actor(s); if (a !== null) applyMove(s, a, s.phase === 'tide' ? { k: 'card', c: s.players[a].hand[0] } : { k: 'end' }); }

export const cardName = c => `${DIR_NAME[cardDir(c)]} ${cardStrength(c)}`;
/** Plain-English description of a move. */
export function describe(s, seat, m) {
  const isle = h => { const { label, size } = islandsOf(s.land); return size[label[h]]; };
  switch (m.k) {
    case 'land': return `Land a settler on ${HEX_NAME[m.h]} (island of ${isle(m.h)})`;
    case 'move': return `Move ${m.n || 1} from ${HEX_NAME[m.from]} to ${HEX_NAME[m.to]}`;
    case 'reeds': return `Plant reeds on ${HEX_NAME[m.h]}`;
    case 'hut': return `Build a hut on ${HEX_NAME[m.h]}`;
    case 'card': return `Play the current card ${cardName(m.c)}`;
  }
  return 'End the turn';
}
/** Up to 3 suggested moves for a seat on move. */
export function suggest(s, seat) {
  if (!actors(s).includes(seat)) return [];
  return rankMoves(s, seat, () => 0.5).slice(0, 3).map(({ m }) => ({ move: m, text: describe(s, seat, m) }));
}
