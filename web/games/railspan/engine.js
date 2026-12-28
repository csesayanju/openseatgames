// Railspan rules engine. Pure ES module shared by the game server (authoritative) and the browser (for drawing).
// No DOM, no network.
//
// A train-route game. Collect train cards in six colours, pay them to claim routes between neighbouring cities, and
// join the two cities on each of your hidden tickets. A turn is one of three things: take cards, claim a route, or
// draw new tickets. Longer routes pay much more. When someone is nearly out of trains, everyone gets one last turn;
// then tickets are added (or taken away) and the longest unbroken line gets a bonus.
//
// The first pick, which starting tickets to keep, is made by everyone at the same time (the `actors` contract: see
// docs/MAP.md, "Picks at the same time"); after that seats take turns. Every random step after the deal (a new
// shuffle of the played cards) comes from a seed kept in the state, which view() never sends.

export const meta = {
  id: 'railspan',
  name: 'Railspan',
  minPlayers: 2,
  maxPlayers: 5,
  bots: true,
  skins: ['bangla', 'desi'], // other looks for the same rules (see view.js, desi.js, bangla.js)
  blurb: 'Collect train cards, claim routes across the mountains and join the cities on your secret tickets. Long routes pay best, but someone else may want the same pass.',
  time: '20–40 min',
  times: { 2: '20 min', 3: '25 min', 4: '35 min', 5: '40 min' }, // roughly, by number of players
  quick: { 2: '12 min', 3: '15 min', 4: '20 min', 5: '25 min' }, // the quick game: fewer trains and tickets
};

export const COLORS = ['r', 'b', 'g', 'y', 'v', 'k'];
export const COLOR_NAME = { r: 'red', b: 'blue', g: 'green', y: 'yellow', v: 'violet', k: 'black', w: 'wild' };
export const PER_COLOR = 15, WILDS = 14, OPEN = 5;
export const SWEEP = 3;            // this many wild cards in the open row: the row is dealt again
export const TRAINS = 30, QUICK_TRAINS = 18;
export const LOW_TRAINS = 2;       // this few trains left at the end of a turn starts the last round
export const START_CARDS = 4;
/** Cards more at the start for later seats, to make up for going later (tuned by bot games), by number of players. */
export const EXTRA_CARDS = { 2: [0, 1], 3: [0, 1, 1], 4: [0, 0, 1, 1], 5: [0, 0, 1, 1, 2] };
export const LONGEST = 8;          // points for the longest unbroken line
export const DRAW = 3;             // tickets drawn on a turn, at least one kept
export const START_TICKETS = 4, START_KEEP = 2, QUICK_TICKETS = 3, QUICK_KEEP = 1;
export const DOUBLES_FROM = 4;     // with this many players both sides of a double route can be claimed
/** Points for a route: 1 for the first train on it, 2 for the second, 3 for the third... */
export const routePoints = len => len * (len + 1) / 2;

/** The cities, by number. The names are the classic look's; the other looks have their own (same graph). */
export const CITY = ['Farrowmouth', 'Gullhaven', 'Dunmere', 'Alderbrook', 'Wendle', 'Ostrey', 'Kestrel Gap', 'Marrow', 'Lonefell', 'Tarnwick', 'Brindle', 'Highcross',
  'Saltern', 'Pinehollow', 'Cairnford', 'Ivorsted', 'Greymoor', 'Thornby', 'Eaglerest', 'Coldwater', 'Stonebridge', 'Rimefoot', 'Northstar', 'Hartsell'];
/** Routes between neighbours: [city, city, length, colour, colour of the second track]. '*' takes any one colour. */
export const LINKS = [
  [0, 1, 2, 'g'], [0, 2, 4, '*'], [1, 2, 3, 'k'], [1, 4, 5, 'y'], [2, 3, 2, '*', '*'], [2, 5, 3, 'v', 'g'],
  [3, 4, 2, 'r', 'b'], [3, 12, 4, 'k'], [4, 12, 3, '*'], [3, 11, 3, 'g'], [5, 11, 4, '*'], [5, 6, 2, '*', '*'],
  [5, 7, 4, 'r'], [6, 7, 2, 'y'], [6, 11, 4, 'b'], [6, 10, 3, '*'], [7, 8, 6, '*', '*'], [7, 9, 4, '*'],
  [7, 10, 2, 'v', 'k'], [8, 9, 6, 'b'], [8, 23, 3, 'r'], [23, 9, 4, '*'], [9, 10, 3, 'y'], [9, 16, 3, 'k', 'v'],
  [10, 15, 3, '*'], [10, 16, 3, '*'], [11, 12, 4, 'v'], [11, 14, 2, 'b', 'v'], [11, 15, 4, 'y'], [12, 13, 4, 'b', 'r'],
  [13, 14, 5, 'r'], [13, 18, 5, 'v', 'k'], [13, 19, 4, 'y'], [14, 15, 2, 'b', 'g'], [14, 18, 4, '*', '*'], [15, 16, 4, 'g'],
  [15, 17, 4, 'k'], [16, 17, 3, '*', '*'], [17, 18, 4, 'y'], [17, 21, 6, 'g'], [18, 19, 4, 'r'], [18, 20, 4, '*', '*'],
  [18, 21, 5, '*'], [19, 20, 3, 'v'], [19, 22, 5, '*'], [20, 21, 2, 'r', 'y'], [20, 22, 3, 'k', 'g'], [21, 22, 4, 'b'],
];
/** Every track that can be claimed. twin: the other side of a double route, or null. */
export const ROUTES = [];
LINKS.forEach(([a, b, len, c, c2], link) => {
  const id = ROUTES.length;
  ROUTES.push({ id, a, b, len, c: c === '*' ? null : c, link, twin: c2 ? id + 1 : null });
  if (c2) ROUTES.push({ id: id + 1, a, b, len, c: c2 === '*' ? null : c2, link, twin: id });
});
/** The tracks at each city. */
export const ADJ = CITY.map(() => []);
ROUTES.forEach(r => { ADJ[r.a].push({ to: r.b, r: r.id }); ADJ[r.b].push({ to: r.a, r: r.id }); });
/** Trains on the shortest way between two cities. */
export const DIST = CITY.map((_, i) => CITY.map((__, j) => (i === j ? 0 : 99)));
for (const r of ROUTES) DIST[r.a][r.b] = DIST[r.b][r.a] = Math.min(DIST[r.a][r.b], r.len);
for (let k = 0; k < CITY.length; k++) for (let i = 0; i < CITY.length; i++) for (let j = 0; j < CITY.length; j++) DIST[i][j] = Math.min(DIST[i][j], DIST[i][k] + DIST[k][j]);
/** Tickets: two cities each. A ticket is worth the trains on the shortest way between them. The first six are the long ones. */
export const TICKETS = [
  [0, 8], [1, 23], [4, 21], [9, 22], [1, 20], [8, 13], [2, 17], [10, 12], [3, 19], [7, 18], [0, 14], [4, 16],
  [15, 22], [5, 23], [11, 20], [6, 17], [2, 13], [5, 12], [16, 21], [14, 19], [3, 7], [9, 11], [5, 15], [1, 6],
  [8, 10], [16, 18], [4, 11], [19, 21], [12, 14], [0, 3], [13, 20], [9, 17], [18, 22], [7, 15], [10, 23], [2, 6],
].map(([a, b], id) => ({ id, a, b, points: DIST[a][b] }));
export const LONG_TICKETS = 6;

/* ---------- lifecycle ---------- */
/** The next random number from the seed in the state. */
function rand(s) { s.rs = (s.rs + 0x6D2B79F5) | 0; let t = Math.imul(s.rs ^ (s.rs >>> 15), 1 | s.rs); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const noCards = () => ({ r: 0, b: 0, g: 0, y: 0, v: 0, k: 0, w: 0 });
export const cardCount = hand => { let n = hand.w; for (const c of COLORS) n += hand[c]; return n; };

/** Everything is dealt from rnd (seeded for a weekly table), which also sets the seed for later shuffles. */
export function setup(seats, rnd = Math.random, opts = {}) {
  const n = seats.length, quick = !!(opts && opts.quick);
  const deck = shuffle([...COLORS.flatMap(c => Array(PER_COLOR).fill(c)), ...Array(WILDS).fill('w')], rnd);
  const all = TICKETS.map(t => t.id), long = shuffle(all.slice(0, LONG_TICKETS), rnd), short = shuffle(all.slice(LONG_TICKETS), rnd);
  const s = {
    phase: 'start', turn: 0, over: false, quick, last: null, took: 0, passes: 0,
    rs: Math.floor(rnd() * 4294967296) | 0, deck, discard: [], open: [], pile: [], owner: ROUTES.map(() => null),
    players: seats.map((sx, i) => {
      const hand = noCards(); for (let k = 0; k < START_CARDS + EXTRA_CARDS[n][i]; k++) hand[deck.pop()]++;
      // one long line and three shorter ones; the quick game has no long lines at all
      const offer = quick ? short.splice(-QUICK_TICKETS) : [long.pop(), ...short.splice(1 - START_TICKETS)];
      return { bot: !!sx.bot, hand, fresh: [], trains: quick ? QUICK_TRAINS : TRAINS, points: 0, tickets: [], offer };
    }),
    log: [], logSeq: 0,
  };
  s.pile = quick ? short : shuffle([...long, ...short], rnd);
  fillRow(s);
  glog(s, { k: 'deal' });
  return s;
}
export const isOver = s => !!s.over;
/** Taking back a move (server/src/undo.js). */
export const undo = { ignore: ['discard', 'back'] }; // cards and tickets you put there yourself
/** Every seat that may move now: at the start everyone still choosing tickets, then the seat whose turn it is. */
export const actors = s => (s.over ? [] : s.phase === 'start' ? s.players.flatMap((p, i) => (p.offer ? [i] : [])) : [s.turn]);
export const actor = s => { const a = actors(s); return a.length ? a[0] : null; };

/** What one seat (null: a watcher) may see: no deck, discards, ticket pile or seed; other hands and tickets only as
 *  numbers until the game is over. */
export function view(s, you) {
  const me = Number.isInteger(you) ? you : -1, v = JSON.parse(JSON.stringify(s));
  v.deckCount = s.deck.length + s.discard.length; v.pileCount = s.pile.length;
  delete v.deck; delete v.discard; delete v.pile; delete v.rs; delete v.back;
  v.oneByOne = s.phase !== 'start'; // seats take turns after the first pick (web/room.js)
  v.players = s.players.map((p, i) => {
    const q = { bot: p.bot, trains: p.trains, points: p.points, cards: cardCount(p.hand), ticketCount: s.phase === 'start' ? null : p.tickets.length, choosing: !!p.offer };
    if (i === me) Object.assign(q, { hand: { ...p.hand }, fresh: [...p.fresh], tickets: [...p.tickets], offer: p.offer && [...p.offer] });
    if (s.over) Object.assign(q, { tickets: [...p.tickets], res: { ...p.res } });
    return q;
  });
  return v;
}

/* ---------- queries (work on full state and on views) ---------- */
/** Why this seat can't claim a track, whatever is in its hand: 'taken', 'twin', 'closed', 'trains', or null. */
export function closed(s, seat, r) {
  const R = ROUTES[r];
  if (s.owner[r] !== null) return 'taken';
  if (R.twin !== null && s.owner[R.twin] !== null) {
    if (s.owner[R.twin] === seat) return 'twin';
    if (s.players.length < DOUBLES_FROM) return 'closed';
  }
  return s.players[seat].trains < R.len ? 'trains' : null;
}
/** The ways to pay for a track: [{c, w}] for each colour with the fewest wild cards (w), then all wilds. */
export function payments(hand, r) {
  const R = ROUTES[r], out = [];
  for (const c of R.c ? [R.c] : COLORS) if (hand[c] > 0) { const n = Math.min(hand[c], R.len), w = R.len - n; if (w <= hand.w) out.push({ c, w }); }
  if (hand.w >= R.len) out.push({ c: null, w: R.len });
  return out.sort((x, y) => x.w - y.w || (y.c ? hand[y.c] : 0) - (x.c ? hand[x.c] : 0));
}
/** Whether a set of tracks joins two cities. owned: a function (track id) → boolean. */
export function joined(owned, a, b) {
  const seen = new Set([a]), todo = [a];
  while (todo.length) { const n = todo.pop(); if (n === b) return true; for (const e of ADJ[n]) if (!seen.has(e.to) && owned(e.r)) { seen.add(e.to); todo.push(e.to); } }
  return false;
}
export const ticketDone = (s, seat, t) => joined(r => s.owner[r] === seat, TICKETS[t].a, TICKETS[t].b);
/** The longest unbroken line of a seat: its track ids, no track twice (a city may be passed twice). */
export function longestLine(s, seat) {
  let best = [], bestLen = 0; const used = new Set(), path = [], mine = ROUTES.filter(r => s.owner[r.id] === seat);
  const walk = (n, len) => {
    if (len > bestLen) { bestLen = len; best = [...path]; }
    for (const e of ADJ[n]) if (s.owner[e.r] === seat && !used.has(e.r)) { used.add(e.r); path.push(e.r); walk(e.to, len + ROUTES[e.r].len); path.pop(); used.delete(e.r); }
  };
  for (const n of new Set(mine.flatMap(r => [r.a, r.b]))) walk(n, 0);
  return { len: bestLen, routes: best };
}
/** Whether anything is left in the deck or the played cards. */
const canDeal = s => (s.deck ? s.deck.length + s.discard.length : s.deckCount) > 0;
/** Most points; a tie goes to more finished tickets, then the longer line. */
export const ranking = s => s.players.map((p, seat) => ({ seat, points: p.res ? p.res.total : p.points, done: p.res ? p.res.done : 0, line: p.res ? p.res.line : 0, missed: p.res ? p.res.missed : 0 }))
  .sort((a, b) => b.points - a.points || b.done - a.done || b.line - a.line);

/* ---------- moves ---------- */
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }
/** The top card of the deck, shuffling the played cards in when it runs out; undefined when there are none. */
function deal(s) {
  if (!s.deck.length && s.discard.length) { s.deck = shuffle(s.discard, () => rand(s)); s.discard = []; }
  return s.deck.pop();
}
/** Fill the open row; with too many wild cards showing, it is dealt again (a few times at most). */
function fillRow(s) {
  for (let tries = 0; tries < 6; tries++) {
    while (s.open.length < OPEN) { const c = deal(s); if (!c) break; s.open.push(c); }
    if (s.open.filter(c => c === 'w').length < SWEEP || !s.deck.length) return;
    s.discard.push(...s.open); s.open = [];
  }
  while (s.open.length < OPEN) { const c = deal(s); if (!c) return; s.open.push(c); }
}

/**
 * Moves: {k:'keep', t:[ids]}   choose which of the tickets offered to keep (at the start, or after drawing)
 *        {k:'open', i}         take card i of the open row (a wild one only as the first card, and it ends the turn)
 *        {k:'deck'}            take the top card of the deck
 *        {k:'claim', r, c, w}  claim track r with w wild cards and the rest in colour c (c null: all wild)
 *        {k:'tickets'}         draw tickets
 *        {k:'pass'}            only when nothing else is possible
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The game is over.';
  if (!actors(s).includes(seat)) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const p = s.players[seat];
  if (p.offer) {
    if (m.k !== 'keep') return 'Choose which tickets to keep first.';
    const least = s.phase === 'start' ? (s.quick ? QUICK_KEEP : START_KEEP) : 1;
    if (!Array.isArray(m.t) || new Set(m.t).size !== m.t.length || !m.t.every(t => p.offer.includes(t))) return 'Choose from the tickets you were given.';
    if (m.t.length < least) return `Keep at least ${least} ticket${least === 1 ? '' : 's'}.`;
    const back = p.offer.filter(t => !m.t.includes(t));
    p.tickets.push(...m.t); p.offer = null;
    if (s.phase === 'start') {
      s.back = [...(s.back || []), ...back];
      if (actors(s).length) return null;
      s.pile.unshift(...shuffle(s.back, () => rand(s))); delete s.back; s.phase = 'play';
      glog(s, { k: 'start', p: s.turn, n: s.players.map(q => q.tickets.length) });
      return null;
    }
    s.pile.unshift(...shuffle(back, () => rand(s)));
    glog(s, { k: 'tickets', p: seat, n: m.t.length });
    return next(s);
  }
  if (m.k === 'keep') return 'You have no tickets to choose from.';
  if (m.k === 'open' || m.k === 'deck') {
    let c, wild = false;
    if (m.k === 'open') {
      c = Number.isInteger(m.i) ? s.open[m.i] : undefined;
      if (!c) return 'There is no card there.';
      if (c === 'w' && s.took) return 'An open wild card counts as two, so it can only be your first card.';
      wild = c === 'w'; s.open.splice(m.i, 1);
      const back = s.open.length; fillRow(s);
      if (s.open.length === OPEN && back === OPEN - 1 && m.i < OPEN - 1) s.open.splice(m.i, 0, s.open.pop()); // the new card goes where the old one was
    } else {
      c = deal(s); if (!c) return 'The deck is empty.';
      if (s.open.length < OPEN) fillRow(s);
    }
    p.hand[c]++; p.fresh = s.took ? [...p.fresh, c] : [c];
    const shown = m.k === 'open' ? c : '?', e = s.took ? s.log.shift() : { k: 'cards', p: seat, cs: [] };
    glog(s, { k: 'cards', p: seat, cs: [...e.cs, shown] }); // both cards of a turn on one line
    if (s.took || wild) return next(s);
    s.took = 1;
    return canDeal(s) || s.open.some(x => x !== 'w') ? null : next(s);
  }
  if (s.took) return 'Take your second card first.';
  if (m.k === 'claim') {
    const R = Number.isInteger(m.r) ? ROUTES[m.r] : null; if (!R) return 'There is no such route.';
    const why = closed(s, seat, m.r);
    if (why) return { taken: 'That route is already taken.', twin: 'You already have the other track of this route.', closed: 'With 2 or 3 players only one track of a double route can be used.', trains: `That route needs ${R.len} trains and you have ${p.trains}.` }[why];
    const w = m.w, c = m.c === undefined ? null : m.c, n = R.len - w;
    if (!Number.isInteger(w) || w < 0 || w > R.len || (n > 0 && !COLORS.includes(c))) return 'Pay with cards of one colour, and wild cards.';
    if (n > 0 && R.c && c !== R.c) return `That route takes ${COLOR_NAME[R.c]} cards.`;
    if (w > p.hand.w || (n > 0 && n > p.hand[c])) return "You don't have the cards for that.";
    p.hand.w -= w; if (n > 0) p.hand[c] -= n;
    s.discard.push(...Array(w).fill('w'), ...Array(n).fill(c));
    p.trains -= R.len; p.points += routePoints(R.len); s.owner[m.r] = seat; p.fresh = [];
    if (s.open.length < OPEN) fillRow(s);
    glog(s, { k: 'claim', p: seat, r: m.r, c: n > 0 ? c : null, w, n: routePoints(R.len) });
    return next(s);
  }
  if (m.k === 'tickets') {
    if (!s.pile.length) return 'There are no tickets left.';
    p.offer = s.pile.splice(-DRAW); p.fresh = [];
    return null;
  }
  if (m.k === 'pass') {
    if (canAct(s, seat)) return 'You can still make a move.';
    glog(s, { k: 'pass', p: seat }); return next(s, true);
  }
  return 'Unknown move.';
}
/** Whether a seat can take a card, draw tickets or claim something. */
export function canAct(s, seat) {
  if (canDeal(s) || s.open.length || (s.pile ? s.pile.length : s.pileCount)) return true;
  return ROUTES.some(r => !closed(s, seat, r.id) && payments(s.players[seat].hand, r.id).length);
}
/** End the turn: the last round starts when someone is nearly out of trains; then everyone has one more turn. */
function next(s, passed) {
  const n = s.players.length;
  s.took = 0; s.passes = passed ? s.passes + 1 : 0;
  if (s.last !== null) s.last--;
  else if (s.players[s.turn].trains <= LOW_TRAINS) { s.last = n; glog(s, { k: 'last', p: s.turn, n: s.players[s.turn].trains }); }
  if (s.last === 0 || s.passes >= n) { finish(s); return null; }
  s.turn = (s.turn + 1) % n;
  return null;
}
function finish(s) {
  const lines = s.players.map((_, i) => longestLine(s, i)), top = Math.max(...lines.map(l => l.len));
  s.over = true;
  s.players.forEach((p, i) => {
    const done = p.tickets.filter(t => ticketDone(s, i, t)), lost = p.tickets.filter(t => !done.includes(t));
    const plus = done.reduce((a, t) => a + TICKETS[t].points, 0), minus = lost.reduce((a, t) => a + TICKETS[t].points, 0), bonus = top && lines[i].len === top ? LONGEST : 0;
    p.res = { routes: p.points, plus, minus, bonus, line: lines[i].len, done: done.length, missed: lost.length, total: p.points + plus - minus + bonus };
  });
  glog(s, { k: 'over', p: ranking(s)[0].seat });
}
/** A stuck seat (the table's guards may call this): keep what it must, take a card, or pass. */
export function pass(s) {
  const a = actor(s); if (a === null) return;
  const o = s.players[a].offer;
  if (o) { applyMove(s, a, { k: 'keep', t: o.slice(0, s.phase === 'start' && !s.quick ? START_KEEP : 1) }); return; }
  if (applyMove(s, a, { k: 'deck' })) if (s.open.findIndex(c => c !== 'w') < 0 || applyMove(s, a, { k: 'open', i: s.open.findIndex(c => c !== 'w') })) applyMove(s, a, { k: 'pass' });
}
/** Every legal move of a seat (a payment with the fewest wild cards for each colour). */
export function legalMoves(s, seat = actor(s)) {
  if (seat === null || !actors(s).includes(seat)) return [];
  const p = s.players[seat], out = [];
  if (p.offer) return subsets(p.offer, s.phase === 'start' ? (s.quick ? QUICK_KEEP : START_KEEP) : 1).map(t => ({ k: 'keep', t }));
  s.open.forEach((c, i) => { if ((c !== 'w' || !s.took) && s.open.indexOf(c) === i) out.push({ k: 'open', i }); });
  if (canDeal(s)) out.push({ k: 'deck' });
  if (s.took) return out;
  for (const R of ROUTES) if (!closed(s, seat, R.id)) for (const { c, w } of payments(p.hand, R.id)) out.push({ k: 'claim', r: R.id, c, w });
  if (s.pile ? s.pile.length : s.pileCount) out.push({ k: 'tickets' });
  return out.length ? out : [{ k: 'pass' }];
}
function subsets(list, least) {
  const out = [];
  for (let b = 1; b < 1 << list.length; b++) { const t = list.filter((_, i) => b & (1 << i)); if (t.length >= least) out.push(t); }
  return out;
}

/* ---------- bots and suggestions ---------- */
// A bot reads only what its seat may see: its own hand and tickets, the open row, who owns what, and how many trains
// and cards the others have. It draws up a plan (the tracks that join its unfinished tickets most cheaply), guesses
// how many turns are left, and rates each move by the final score it leads to: points now, the plan, what the spare
// turns can still earn, and the chance that somebody takes a track of the plan first.

/** The bot's weights, tuned by self-play. */
export const T = {
  draw: 1.12,      // useful cards a turn of drawing brings
  rate: 3,          // points a spare turn is worth
  train: 0.28,      // turns a train is worth when choosing a way
  ease: 0.5,        // how much a route's own points shorten the way
  late: 8,          // points lost for each turn the plan runs over
  spare: 0.45,      // a card left over
  near: 0.025, both: 0.06, any: 0.006, // chance a turn that a rival at one end, both ends, or anyone takes a track
  crowd: 0.008,     // chance a turn, for each rival, that a ticket not yet joined becomes hopeless
  line: 0.5,        // the longest line, as a share of its bonus
  slack: 5,         // turns to spare before new tickets look good
  hope: 0.8,        // how far to trust the worth of tickets not yet seen
};
/** How each level thinks: Medium forgets that others may take its tracks and guesses the time left roughly; Easy
 *  joins its tickets one by one and never draws more. Slips come from ../levels.js. */
const MIND = { hard: { risk: 1, joint: true, more: true }, medium: { risk: 0, joint: true, more: true }, easy: { risk: 0, joint: false, more: false } };

const NC = CITY.length, dist = new Float64Array(NC), from = new Int16Array(NC), shut = new Uint8Array(NC);
/** The cheapest way from a to b over cost[track]; the tracks not yet paid for (cost > 0), or null. */
function way(cost, a, b) {
  dist.fill(Infinity); from.fill(-1); shut.fill(0); dist[a] = 0;
  for (;;) {
    let n = -1, d = Infinity;
    for (let i = 0; i < NC; i++) if (!shut[i] && dist[i] < d) { d = dist[i]; n = i; }
    if (n < 0) return null;
    if (n === b) break;
    shut[n] = 1;
    for (const e of ADJ[n]) { const x = d + cost[e.r]; if (x < dist[e.to] - 1e-9) { dist[e.to] = x; from[e.to] = e.r; } }
  }
  const out = []; let n = b;
  while (n !== a) { const r = from[n], R = ROUTES[r]; if (cost[r] > 0) out.push(r); n = R.a === n ? R.b : R.a; }
  return { d: dist[b], routes: out };
}
/** Cards still missing for a set of tracks, and what is left over. Allots coloured tracks first, then any-colour ones. */
function shortage(hand, need) {
  const left = { ...hand }; let miss = 0, kinds = 0;
  for (const c of COLORS) {
    let want = 0; for (const r of need) if (ROUTES[r].c === c) want += ROUTES[r].len;
    if (want > left[c]) { miss += want - left[c]; kinds++; left[c] = 0; } else left[c] -= want;
  }
  const any = need.filter(r => !ROUTES[r].c).sort((x, y) => ROUTES[y].len - ROUTES[x].len);
  for (const r of any) {
    let best = 'r'; for (const c of COLORS) if (left[c] > left[best]) best = c;
    const use = Math.min(left[best], ROUTES[r].len); left[best] -= use;
    if (use < ROUTES[r].len) { miss += ROUTES[r].len - use; kinds += 2; }
  }
  const w = Math.min(left.w, miss); left.w -= w;
  return { miss: miss - w, kinds, left };
}
/** Turns to claim these tracks: one each, and the drawing. Cards wanted in several colours are easier to find. */
const turnsFor = (need, sh, t) => need.length + sh.miss / (t.draw * (sh.kinds > 2 ? 1.08 : sh.kinds < 2 ? 0.9 : 1));

/** What the bot of a seat knows and thinks: made once a move. */
function mindOf(s, seat, level, t) {
  const p = s.players[seat], M = MIND[level] || MIND.hard, n = s.players.length;
  const hands = q => (q.cards === undefined ? cardCount(q.hand) : q.cards);
  // turns left: how soon the quickest player could use up their trains
  let left = Infinity;
  s.players.forEach((q, i) => { const tr = Math.max(0, q.trains - LOW_TRAINS); const x = tr / 3.3 + Math.max(0, tr - hands(q) * 0.75) / 1.75 + (i === seat ? 0 : 0.5); if (x < left) left = x; });
  left = s.last !== null ? 1 : Math.max(1, left) + 2;
  const base = new Float64Array(ROUTES.length);
  for (const R of ROUTES) {
    if (s.owner[R.id] === seat) { base[R.id] = 0; continue; }
    if (closed(s, seat, R.id)) { base[R.id] = Infinity; continue; }
    const have = R.c ? p.hand[R.c] : Math.max(...COLORS.map(c => p.hand[c]));
    base[R.id] = Math.max(0.4, 1 + Math.max(0, R.len - Math.min(have, R.len) * 0.6) / t.draw + t.train * R.len - t.ease * routePoints(R.len) / t.rate);
  }
  const rivals = [];
  if (M.risk) for (let i = 0; i < n; i++) if (i !== seat) { const at = new Uint8Array(NC); for (const R of ROUTES) if (s.owner[R.id] === i) at[R.a] = at[R.b] = 1; rivals.push({ at, trains: s.players[i].trains }); }
  return { s, seat, p, M, t, left, base, rivals, n };
}
/** The cheapest tracks found that join all these tickets, or null when one can't be joined. */
function connect(m, tickets) {
  if (!tickets.length) return [];
  const orders = !m.M.joint || tickets.length === 1 ? [tickets] : tickets.length === 2 ? [tickets, [tickets[1], tickets[0]]]
    : tickets.map((_, i) => [tickets[i], ...tickets.filter((__, j) => j !== i).sort((a, b) => TICKETS[b].points - TICKETS[a].points)]);
  let best = null, bd = Infinity;
  for (const o of orders) {
    const cost = m.base.slice(), got = []; let d = 0, ok = true;
    for (const id of o) {
      const w = way(cost, TICKETS[id].a, TICKETS[id].b); if (!w) { ok = false; break; }
      d += w.d; for (const r of w.routes) { got.push(r); if (m.M.joint) cost[r] = 0; }
      if (d >= bd) break;
    }
    if (ok && d < bd) { bd = d; best = [...new Set(got)]; }
  }
  return best;
}
const trainsOf = list => { let n = 0; for (const r of list) n += ROUTES[r].len; return n; };
/** The chance that tickets needing this many more turns can still be joined, with rivals building all around. */
const holds = (m, turns) => (m.M.risk ? Math.exp(-m.t.crowd * (m.n - 1) * Math.max(0, turns)) : 1);
const pointsOf = list => { let n = 0; for (const r of list) n += routePoints(ROUTES[r].len); return n; };
const worthOf = ids => { let n = 0; for (const t of ids) n += TICKETS[t].points; return n; };
/** Which unfinished tickets to go for and the tracks they need. Drops the ones that can't be done in time. */
function planFor(m, ids) {
  const rate = set => {
    const need = connect(m, set); if (!need) return null;
    if (trainsOf(need) > m.p.trains) return null;
    const turns = turnsFor(need, shortage(m.p.hand, need), m.t);
    return { set, need, turns, v: 2 * worthOf(set) * holds(m, turns) + pointsOf(need) + (turns > m.left ? -(turns - m.left) * m.t.late * 1.6 : (m.left - turns) * m.t.rate) };
  };
  let cur = rate(ids), set = ids;
  while (set.length) {
    let best = null;
    for (const x of set) { const r = rate(set.filter(y => y !== x)); if (r && (!best || r.v > best.v)) best = r; }
    if (cur && (!best || best.v <= cur.v)) break;
    if (!best) { let low = set[0]; for (const x of set) if (TICKETS[x].points > TICKETS[low].points) low = x; set = set.filter(x => x !== low); cur = rate(set); continue; }
    cur = best; set = best.set;
  }
  return cur || { set: [], need: [], turns: 0, v: m.left * m.t.rate };
}
/** The chance, over the next turns, that somebody else takes each track of the plan, times what that would cost. */
function risks(m, plan) {
  const out = new Map(); if (!m.rivals.length) return out;
  const cost = m.base.slice(); for (const r of plan.need) cost[r] = 0;
  for (const r of plan.need) {
    const R = ROUTES[r]; let ch = 0;
    for (const q of m.rivals) { if (q.trains < R.len) continue; const k = q.at[R.a] + q.at[R.b]; ch += (k === 2 ? m.t.both : k ? m.t.near : 0) + m.t.any; }
    if (R.twin !== null && m.n >= DOUBLES_FROM && m.s.owner[R.twin] === null) ch *= 0.3;
    const keep = cost[r]; cost[r] = Infinity; const tw = R.twin !== null && m.n < DOUBLES_FROM ? cost[R.twin] : null; if (tw !== null) cost[R.twin] = Infinity;
    const w = way(cost, R.a, R.b); cost[r] = keep; if (tw !== null) cost[R.twin] = tw;
    const harm = Math.min(w ? w.d * m.t.rate : 99, 2 * worthOf(plan.set) * 0.6 + 6);
    out.set(r, ch * harm);
  }
  return out;
}
/** The expected final score from here (less what is the same for every move). */
function outlook(m, hand, trains, need, tl, targets) {
  const t = m.t, sh = shortage(hand, need), turns = turnsFor(need, sh, t); let v = pointsOf(need), spare = tl - turns, free = trains - trainsOf(need);
  if (spare < 0) return v + spare * t.late * (1 + need.length * 0.15);
  // spend the spare turns on the best-paying track, then at the usual rate
  const left = sh.left; let pay = 0, w = left.w, had = -1;
  for (let k = 0; k < 2; k++) {
    let best = null, top = 'r'; for (const c of COLORS) if (left[c] > left[top]) top = c;
    for (const r of targets) {
      const R = ROUTES[r]; if (r === had || R.len > free || need.includes(r)) continue;
      const c = R.c || top, miss = Math.max(0, R.len - left[c] - w), tt = 1 + miss / t.draw;
      if (tt > spare) continue;
      const g = routePoints(R.len) - tt * t.rate; if (!best || g > best.g) best = { g, r, tt, c };
    }
    if (!best || best.g < 0) break;
    const len = ROUTES[best.r].len, use = Math.min(left[best.c], len);
    pay += routePoints(len); spare -= best.tt; free -= len; had = best.r; left[best.c] -= use; w = Math.max(0, w - (len - use));
  }
  let over = w * 1.5; for (const c of COLORS) over += left[c];
  return v + pay + Math.min(spare * t.rate, Math.max(0, free) * 2.4) + Math.min(over, 8) * t.spare;
}
/** What the chance of new tickets is worth, by trying a few sets of the tickets this seat hasn't seen. */
function hopeOf(m, plan, rnd) {
  const { s, p, t } = m, unseen = TICKETS.map(x => x.id).filter(x => !p.tickets.includes(x) && !(s.quick && x < LONG_TICKETS));
  const cost = m.base.slice(); for (const r of plan.need) cost[r] = 0;
  const free = p.trains - trainsOf(plan.need), time = m.left - 1 - plan.turns; let sum = 0; const N = 5;
  const worth = id => {
    const w = way(cost, TICKETS[id].a, TICKETS[id].b), P = TICKETS[id].points; if (!w) return -P;
    const all = [...plan.need, ...w.routes], more = turnsFor(all, shortage(p.hand, all), t) - plan.turns;
    if (trainsOf(w.routes) > free || more > time) return -P;
    const ok = holds(m, more + (more > 0 ? plan.turns : 0));
    return P * (2 * ok - 1) + pointsOf(w.routes) - more * t.rate;
  };
  for (let k = 0; k < N; k++) {
    const g = []; for (let i = 0; i < DRAW; i++) g.push(worth(unseen[Math.floor(rnd() * unseen.length)]));
    g.sort((a, b) => b - a); sum += g[0] + Math.max(0, g[1]) * 0.4;
  }
  return sum / N * t.hope;
}
/** Exactly what a claim adds on the very last turn. */
function lastGain(m, r) {
  const { s, seat, p } = m, own = x => s.owner[x] === seat || x === r;
  let v = routePoints(ROUTES[r].len);
  for (const id of p.tickets) if (!ticketDone(s, seat, id) && joined(own, TICKETS[id].a, TICKETS[id].b)) v += 2 * TICKETS[id].points;
  const owner = s.owner.slice(); owner[r] = seat; const mine = longestLine({ owner }, seat).len, before = longestLine(s, seat).len;
  let top = 0; s.players.forEach((_, i) => { if (i !== seat) top = Math.max(top, longestLine(s, i).len); });
  if (mine >= top && before < top) v += LONGEST;
  return v;
}
/** How a track sits with the line this seat already has: 1 if it makes the end of the line longer. */
const joinsMine = (m, r) => { const R = ROUTES[r], at = n => ADJ[n].filter(e => m.s.owner[e.r] === m.seat).length; return at(R.a) === 1 || at(R.b) === 1; };

/** Every legal move of a seat, best first: [{m, v}]. */
export function rankMoves(s, seat, rnd = Math.random, level = 'hard', t = T) {
  if (!actors(s).includes(seat)) return [];
  const m = mindOf(s, seat, level, t), p = m.p, out = [], jig = () => rnd() * 0.02;
  if (p.offer) {
    const had = p.tickets.filter(x => !ticketDone(s, seat, x));
    for (const mv of legalMoves(s, seat)) {
      const open = mv.t.filter(x => !ticketDone(s, seat, x)), ids = [...had, ...open], pl = planFor(m, ids);
      out.push({ m: mv, v: 2 * worthOf(mv.t.filter(x => !open.includes(x))) + pl.v - worthOf(ids) - worthOf(open) * (m.M.more ? 0 : 0.2) + jig() });
    }
    return out.sort((a, b) => b.v - a.v);
  }
  const moves = legalMoves(s, seat);
  if (s.last !== null) { // my last turn: whatever adds the most
    for (const mv of moves) out.push({ m: mv, v: (mv.k === 'claim' ? lastGain(m, mv.r) - mv.w * 0.01 : mv.k === 'tickets' ? -8 : 0) + jig() });
    return out.sort((a, b) => b.v - a.v);
  }
  const plan = planFor(m, p.tickets.filter(x => !ticketDone(s, seat, x))), risk = risks(m, plan);
  let danger = 0; for (const x of risk.values()) danger += x;
  const horizon = Math.min(plan.turns, 5) * 0.5 + 0.5;
  const targets = ROUTES.filter(R => R.len >= 3 && !closed(s, seat, R.id)).map(R => R.id);
  const look = (hand, trains, need, tl) => outlook(m, hand, trains, need, tl, targets);
  const now = look(p.hand, p.trains, plan.need, m.left - 0.5), tl = m.left;
  // what a card of each colour is worth in the hand
  const plus = {}; const gain = c => (plus[c] ??= look({ ...p.hand, [c]: p.hand[c] + 1 }, p.trains, plan.need, tl - 0.5));
  // the deck: what hasn't been seen, by colour
  const unseen = c => (c === 'w' ? WILDS : PER_COLOR) - p.hand[c] - s.open.filter(x => x === c).length;
  for (const mv of moves) {
    let v;
    if (mv.k === 'open') { const c = s.open[mv.i]; v = c === 'w' ? look({ ...p.hand, w: p.hand.w + 1 }, p.trains, plan.need, tl - 1) : gain(c); v -= danger * horizon; }
    else if (mv.k === 'deck') { let n = 0; v = 0; for (const c of [...COLORS, 'w']) { const u = Math.max(0, unseen(c)); n += u; v += u * gain(c); } v = (n ? v / n : now) - danger * horizon + 0.05; }
    else if (mv.k === 'claim') {
      const R = ROUTES[mv.r], hand = { ...p.hand, w: p.hand.w - mv.w }; if (mv.c) hand[mv.c] -= R.len - mv.w;
      const hit = plan.need.includes(mv.r) ? mv.r : R.twin !== null && plan.need.includes(R.twin) ? R.twin : null;
      const need = hit === null ? plan.need : plan.need.filter(x => x !== hit), trains = p.trains - R.len;
      if (trains < trainsOf(need)) v = -60 + routePoints(R.len); // it would leave too few trains for the tickets
      else v = routePoints(R.len) + look(hand, trains, need, tl - 1) - (danger - (hit === null ? 0 : risk.get(hit) || 0)) * horizon + (m.M.risk && joinsMine(m, mv.r) ? t.line : 0);
    }
    else if (mv.k === 'tickets') v = m.M.more && m.left - plan.turns > t.slack ? look(p.hand, p.trains, plan.need, tl - 1) - danger * horizon + hopeOf(m, plan, rnd) : now - 30;
    else v = 0;
    out.push({ m: mv, v: v + jig() });
  }
  return out.sort((a, b) => b.v - a.v);
}
export const botMove = (s, seat, rnd = Math.random, level = 'hard') => rankMoves(s, seat, rnd, level)[0].m;

/** Plain-English description of a move. */
export function describe(s, seat, m) {
  const tk = t => `${CITY[TICKETS[t].a]} – ${CITY[TICKETS[t].b]}`;
  if (m.k === 'keep') return `Keep ${m.t.map(tk).join(' and ')}`;
  if (m.k === 'open') return s.open[m.i] === 'w' ? 'Take the open wild card' : `Take the open ${COLOR_NAME[s.open[m.i]]} card`;
  if (m.k === 'deck') return 'Take a card from the deck';
  if (m.k === 'tickets') return 'Draw new tickets';
  if (m.k === 'pass') return 'Pass';
  const R = ROUTES[m.r], n = R.len - m.w;
  return `Claim ${CITY[R.a]} – ${CITY[R.b]} with ${[n ? `${n} ${COLOR_NAME[m.c]}` : '', m.w ? `${m.w} wild` : ''].filter(Boolean).join(' and ')}: ${routePoints(R.len)} points`;
}
/** Up to 3 suggested moves: the best, then the best of other kinds. */
export function suggest(s, seat) {
  if (s.over || !actors(s).includes(seat)) return [];
  const out = [], seen = new Set();
  for (const { m } of rankMoves(s, seat, () => 0.5)) {
    const key = m.k === 'claim' ? `r${ROUTES[m.r].link}` : m.k === 'open' ? `o${s.open[m.i]}` : m.k === 'keep' ? m.t.join() : m.k;
    if (seen.has(key)) continue; seen.add(key);
    out.push({ move: m, text: describe(s, seat, m) });
    if (out.length === 3) break;
  }
  return out;
}
