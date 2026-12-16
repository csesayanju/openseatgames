// Kitefall rules engine. Pure ES module shared by the game server (authoritative)
// and the browser (for drawing). No DOM, no network.
//
// A trick-taking card game at a kite festival. 40 kite cards in four colours, 1–10.
// Five rounds, dealt 4, 5, 6, 7 then 8 cards. Each round a gust card is turned up: kites of
// its colour ride the gust (they beat every other colour). Everyone secretly bids how many
// tricks they will win; bids are revealed together once all are in. Then play tricks:
// follow the led colour if you can; the highest gust kite wins, otherwise the highest kite
// of the led colour. Hit your bid exactly for 5 + 3 per trick bid; miss and lose 2 per
// trick you were off. Most points after five rounds wins.

export const meta = {
  id: 'kitefall',
  name: 'Kitefall',
  minPlayers: 2,
  maxPlayers: 4,
  bots: true,
  skins: ['bangla', 'desi'], // other looks for the same rules (see view.js)
  blurb: 'A trick-taking card game at a kite festival. Bid in secret how many tricks you\'ll win, ride the gust, and hit your bid exactly.',
  time: '15–25 min',
  times: { 2: '15 min', 3: '20 min', 4: '25 min' }, // roughly, by number of players (bots move at once, so less with bots)
};

export const COLORS = ['r', 'b', 'y', 'g'];
export const CN = { r: 'Crimson', b: 'Azure', y: 'Saffron', g: 'Jade' };
export const HANDS = [4, 5, 6, 7, 8];
export const EXACT_BASE = 5, PER_TRICK = 3, MISS = 2;
export const FULL = COLORS.flatMap(c => Array.from({ length: 10 }, (_, i) => c + (i + 1)));
export const colorOf = id => id[0];
export const valueOf = id => +id.slice(1);
export const cardName = id => `${CN[id[0]]} ${valueOf(id)}`;
/** Points for a round. */
export const roundPoints = (bid, won) => (bid === won ? EXACT_BASE + PER_TRICK * bid : -MISS * Math.abs(bid - won));

function shuffle(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// A seeded game (the weekly challenge) keeps its random state in the game itself (s.rng, a whole number), so every
// shuffle and draw during play follows from the deal and the moves, and everyone gets the same game. Unseeded games
// have no s.rng and keep using Math.random (or the rnd passed in).
const seedFrom = rnd => (rnd === Math.random ? undefined : Math.floor(rnd() * 4294967296) | 0);
function rngOf(s, rnd = Math.random) {
  if (typeof s.rng !== 'number') return rnd;
  return () => { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const sortHand = h => h.sort((a, b) => COLORS.indexOf(colorOf(a)) - COLORS.indexOf(colorOf(b)) || valueOf(a) - valueOf(b));

/* ---------- queries ---------- */
export const trumpOf = s => colorOf(s.gust);
/** Which play in a trick wins: the highest gust kite, else the highest of the led colour. */
export function trickWinner(trick, trump) {
  let best = 0;
  for (let i = 1; i < trick.length; i++) {
    const a = trick[best].c, b = trick[i].c;
    const at = colorOf(a) === trump, bt = colorOf(b) === trump;
    if (bt && !at) best = i;
    else if (bt === at && colorOf(b) === colorOf(a) && valueOf(b) > valueOf(a)) best = i;
  }
  return best;
}
/** Cards a seat may play now. */
export function legal(s, seat) {
  const h = s.players[seat].hand;
  if (!h || s.phase !== 'play') return [];
  if (!s.trick.length) return h.slice();
  const led = colorOf(s.trick[0].c), follow = h.filter(c => colorOf(c) === led);
  return follow.length ? follow : h.slice();
}
export function ranking(s) {
  return s.players.map((p, seat) => ({ seat, points: p.score, exact: p.history.filter(r => r.bid === r.won).length }))
    .sort((a, b) => b.points - a.points || b.exact - a.exact);
}

/* ---------- lifecycle ---------- */
function deal(s, rnd) {
  const n = s.players.length, size = HANDS[s.round - 1];
  const deck = shuffle(FULL.slice(), rnd);
  s.players.forEach(p => { p.hand = sortHand(deck.splice(0, size)); p.bid = null; p.won = 0; });
  s.gust = deck.pop();
  s.dealer = (s.first + s.round - 1) % n;
  s.turn = (s.dealer + 1) % n; s.leader = s.turn;
  s.phase = 'bid'; s.trick = []; s.tricksPlayed = 0;
  glog(s, { k: 'deal', r: s.round, n: size, gust: s.gust, p: s.dealer });
}
export function setup(seats, rnd = Math.random) {
  const s = {
    players: seats.map(sx => ({ bot: !!sx.bot, hand: [], bid: null, won: 0, score: 0, history: [] })),
    first: Math.floor(rnd() * seats.length), round: 1, dealer: 0, turn: 0, leader: 0, phase: 'bid',
    gust: null, trick: [], lastTrick: null, tricksPlayed: 0, over: false, log: [],
  };
  deal(s, rnd);
  { const seed = seedFrom(rnd); if (seed !== undefined) s.rng = seed; }
  return s;
}
export const actor = s => (s.over ? null : s.turn);
export const isOver = s => !!s.over;

/** What one seat may see: your own hand; other hands as counts; bids stay sealed until all are in. */
export function view(s, seat) {
  const v = JSON.parse(JSON.stringify(s));
  delete v.rng;
  const sealed = s.phase === 'bid';
  v.players.forEach((p, i) => {
    p.cards = s.players[i].hand.length;
    if (i !== seat && !s.over) p.hand = null;
    p.bidIn = p.bid !== null;
    if (sealed && i !== seat) p.bid = null;
  });
  return v;
}

/* ---------- moves ---------- */
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }

function endRound(s, rnd) {
  const res = s.players.map(p => { const pts = roundPoints(p.bid, p.won); p.score += pts; p.history.push({ bid: p.bid, won: p.won, pts }); return pts; });
  glog(s, { k: 'score', r: s.round, pts: res, bids: s.players.map(p => p.bid), won: s.players.map(p => p.won) });
  if (s.round >= HANDS.length) { s.over = true; glog(s, { k: 'end' }); return; }
  s.round++;
  deal(s, rnd);
}

/** Moves: {k:'bid', n} during bidding · {k:'play', card} during tricks. */
export function applyMove(s, seat, m, rnd = Math.random) {
  if (s.over) return 'The festival is over.';
  if (seat !== s.turn) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  rnd = rngOf(s, rnd);
  const n = s.players.length, p = s.players[seat];
  if (s.phase === 'bid') {
    if (m.k !== 'bid') return 'Choose how many tricks you will win.';
    if (!Number.isInteger(m.n) || m.n < 0 || m.n > p.hand.length) return `Bid from 0 to ${p.hand.length} tricks.`;
    p.bid = m.n;
    glog(s, { k: 'bid', p: seat });
    s.turn = (s.turn + 1) % n;
    if (s.players.every(q => q.bid !== null)) {
      s.phase = 'play'; s.turn = s.leader;
      glog(s, { k: 'reveal', bids: s.players.map(q => q.bid) });
    }
    return null;
  }
  if (m.k !== 'play') return 'Play a card.';
  if (!p.hand.includes(m.card)) return "That card isn't in your hand.";
  if (!legal(s, seat).includes(m.card)) return `Follow the led colour: play a ${CN[colorOf(s.trick[0].c)]} kite.`;
  p.hand.splice(p.hand.indexOf(m.card), 1);
  s.trick.push({ p: seat, c: m.card });
  glog(s, { k: 'play', p: seat, c: m.card, lead: s.trick.length === 1 });
  if (s.trick.length < n) { s.turn = (s.turn + 1) % n; return null; }
  const w = s.trick[trickWinner(s.trick, trumpOf(s))].p;
  s.players[w].won++; s.tricksPlayed++;
  s.lastTrick = { cards: s.trick, winner: w, gust: trumpOf(s) };
  glog(s, { k: 'trick', p: w, c: s.trick.find(t => t.p === w).c, gust: colorOf(s.trick.find(t => t.p === w).c) === trumpOf(s) && colorOf(s.trick[0].c) !== trumpOf(s) });
  s.trick = []; s.turn = w; s.leader = w;
  if (!p.hand.length) endRound(s, rnd);
  return null;
}
export function pass(s) {
  const seat = s.turn;
  if (s.phase === 'bid') applyMove(s, seat, { k: 'bid', n: 0 });
  else applyMove(s, seat, { k: 'play', card: legal(s, seat)[0] });
}

/* ---------- bots and suggestions ---------- */
/** Rough chance a card takes a trick, given the gust colour. */
function cardStrength(c, trump) {
  const v = valueOf(c);
  if (colorOf(c) === trump) return v >= 8 ? 0.9 : v >= 6 ? 0.65 : v >= 4 ? 0.4 : 0.22;
  return v === 10 ? 0.75 : v === 9 ? 0.5 : v === 8 ? 0.28 : v === 7 ? 0.12 : 0.03;
}
/** How many tricks a hand should win. */
export function expectTricks(hand, trump, players) {
  const sc = players === 2 ? 1.85 : players === 3 ? 1.25 : 0.93;
  return hand.reduce((a, c) => a + cardStrength(c, trump), 0) * sc;
}

export function rankMoves(s, seat, rnd = Math.random) {
  const p = s.players[seat], trump = trumpOf(s), n = s.players.length;
  if (s.phase === 'bid') {
    const e = expectTricks(p.hand, trump, n);
    return Array.from({ length: p.hand.length + 1 }, (_, b) => ({ m: { k: 'bid', n: b }, v: -Math.abs(b - e) + rnd() * 0.3, e }))
      .sort((a, b) => b.v - a.v);
  }
  const need = p.bid - p.won, left = p.hand.length;
  const want = need > 0;
  const cur = s.trick.length ? s.trick[trickWinner(s.trick, trump)].c : null;
  const after = n - s.trick.length - 1;
  const beats = c => !cur || trickWinner([{ c: cur }, { c }], trump) === 1;
  return legal(s, seat).map(c => {
    const v = valueOf(c), isT = colorOf(c) === trump;
    let winP = 0;
    if (beats(c)) winP = after === 0 ? 1 : Math.min(1, cardStrength(c, trump) + (cur ? 0.1 : 0) + (after === 1 ? 0.15 : 0));
    let sc;
    if (want) sc = winP * 10 - v * 0.15 - (isT && need < left ? 0.6 : 0) + (need >= left ? winP * 5 : 0);
    else sc = -winP * 10 + v * 0.25 + (isT ? -0.5 : 0);
    return { m: { k: 'play', card: c }, v: sc + rnd() * 0.05, winP };
  }).sort((a, b) => b.v - a.v);
}
export function botMove(s, seat, rnd = Math.random) { return rankMoves(s, seat, rnd)[0].m; }

/** Plain-English description of a move, from the mover's point of view. */
export function describe(s, seat, m, r) {
  if (m.k === 'bid') {
    const e = expectTricks(s.players[seat].hand, trumpOf(s), s.players.length);
    return `Bid ${m.n} trick${m.n === 1 ? '' : 's'} (your hand looks good for about ${Math.round(e * 10) / 10})`;
  }
  const p = s.players[seat], need = p.bid - p.won, w = r ? r.winP : 0;
  const why = need > 0 ? (w >= 0.95 ? 'takes this trick' : w >= 0.5 ? 'likely takes this trick' : w > 0 ? 'might take this trick' : 'saves your winners for later')
    : (w === 0 ? 'stays out of this trick' : w < 0.4 ? 'probably loses this trick' : 'risks taking a trick you don\'t need');
  return `Play ${cardName(m.card)} (${why})`;
}
/** Up to 3 suggested moves for the seat whose turn it is. Uses only that seat's hand and the table. */
export function suggest(s, seat) {
  return rankMoves(s, seat, () => 0.5).slice(0, 3).map(r => ({ move: r.m, text: describe(s, seat, r.m, r) }));
}
