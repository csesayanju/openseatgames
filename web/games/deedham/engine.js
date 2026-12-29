// Deedham rules engine. Pure ES module shared by the game server (authoritative) and the browser (for drawing).
// No DOM, no network.
//
// A market town with one lane that runs all the way round it: 28 spaces, 18 streets in seven districts and three toll
// bridges. Roll, walk, buy what nobody owns or let the whole table bid for it in secret, and take rent. All the streets
// of a district let you build upward, floor by floor. A fixed number of rounds; whoever is worth the most then wins.
// Nobody is ever out: a player who can't pay hands everything over and starts afresh on a loan.

import { bundle, sizeOf, covers, badOffer, openOffer, toAnswer, traders, answer, deals } from '../trade.js?v=my8tntzh';
import { stillToPick, hidePicks } from '../together.js?v=my8tntzh';

export const meta = {
  id: 'deedham',
  name: 'Deedham',
  minPlayers: 2,
  maxPlayers: 6,
  bots: true,
  skins: ['bangla', 'desi'], // other looks for the same rules (see view.js, desi.js, bangla.js)
  blurb: 'Stroll round a small market town with a purse of coins. Buy streets, bid for the ones others leave, trade for the last piece of a district and build it up floor by floor. The richest neighbour when the bell rings wins.',
  time: '25–45 min',
  times: { 2: '25 min', 3: '30 min', 4: '35 min', 5: '40 min', 6: '45 min' }, // roughly, by number of players
  quick: { 2: '12 min', 3: '15 min', 4: '18 min', 5: '20 min', 6: '22 min' }, // the quick game: half the rounds
};

/* ---------- the town ---------- */
export const START = 150;         // coins to begin with, before the first deeds are paid for
export const FIRST = 2;           // streets everyone has already bought when the game begins
export const WAGE = 20;           // for passing the Market Cross, or stopping there
export const LOAN = 40;           // a fresh start: lent by the town, taken off your worth at the end
export const OFFERS = 2;          // trade offers in one turn
export const TOP = 4;             // floors on one street
export const TOLL = [4, 10, 20];  // rent of a bridge, by how many its owner has
export const FAVOUR = 8;          // the Good Turn card pays the next rent of at least this
export const STROLL = 6;          // the Short Cut card walks up to this far
export const ROUNDS = { 2: 24, 3: 20, 4: 17, 5: 15, 6: 13 }, QUICK_ROUNDS = { 2: 13, 3: 11, 4: 9, 5: 8, 6: 7 };
/** Later players find fewer streets for sale, so they begin with a few more coins: by place in the turn order. */
export const EDGE = { 2: [0, 7], 3: [0, 3, 10], 4: [0, 2, 9, 11], 5: [0, 6, 10, 12, 16], 6: [0, 2, 6, 9, 15, 19] };
export const QUICK_EDGE = { 2: [0, 2], 3: [0, 4, 9], 4: [0, 3, 5, 8], 5: [0, 5, 7, 9, 13], 6: [0, 3, 5, 8, 11, 14] };

/** Districts: the price of a floor there. The last one is the bridges, where nothing can be built. */
export const GROUPS = [{ floor: 8 }, { floor: 9 }, { floor: 12 }, { floor: 14 }, { floor: 17 }, { floor: 19 }, { floor: 24 }, { floor: 0 }].map((g, i) => ({ ...g, id: i, deeds: [] }));
export const BRIDGES = 7;
/** Rent as a part of the price: bare, then with 1 to 4 floors. */
const RENT = [0.12, 0.5, 1.1, 1.8, 2.5];
/** The lane, clockwise from the top left: a deed is [district, price]. */
const LANE = ['cross', [0, 10], 'post', [0, 12], [7, 20], [1, 14], 'coach', [1, 14], [1, 16], [2, 18], 'post', [2, 20], [3, 22], [3, 22],
  'ford', [3, 24], [7, 20], [4, 26], [4, 26], [4, 28], 'rates', [5, 30], 'post', [5, 30], [5, 32], [7, 20], [6, 36], [6, 40]];
export const DEEDS = [];
export const SPACES = LANE.map((x, at) => {
  if (typeof x === 'string') return { t: x };
  const [g, price] = x, d = DEEDS.length;
  DEEDS.push({ d, at, g, price, pledge: price / 2, redeem: Math.ceil(price * 0.55), rent: g === BRIDGES ? TOLL : RENT.map(r => Math.max(1, Math.round(price * r))) });
  GROUPS[g].deeds.push(d);
  return { t: 'deed', d };
});
export const N = SPACES.length;
export const spaceOf = t => SPACES.findIndex(x => x.t === t);
export const KINDS = ['cash', ...DEEDS.map(x => `d${x.d}`)]; // what a trade can hold: coins, and deeds one of each

/** Letters in the post: how many of each. n: coins. stroll and favour are kept in hand until used. */
export const POST = { prize: { c: 1, n: 12 }, debt: { c: 1, n: 15 }, goose: { c: 1, n: 8 }, pies: { c: 1, n: 12 }, roofs: { c: 1, n: 3 }, fiddle: { c: 1, n: 4 }, review: { c: 1, n: 2 }, lamps: { c: 1, n: 12 },
  relief: { c: 1, n: 12 }, band: { c: 1 }, bridge: { c: 2 }, wheel: { c: 1 }, dog: { c: 2, n: 4 }, seat: { c: 1 }, stroll: { c: 2 }, favour: { c: 2 } };
export const KEPT = ['stroll', 'favour'];

/* ---------- lifecycle ---------- */
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** The next random number of this game, from the seed kept in the state (never shown: see view). */
function rand(s) { s.seed = (s.seed + 0x6D2B79F5) | 0; let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

/** Everyone's first streets: never two of one district for the same player. */
function firstDeeds(n, rnd) {
  const k = FIRST, streets = DEEDS.filter(x => x.g !== BRIDGES).map(x => x.d);
  for (;;) {
    const d = shuffle(streets.slice(), rnd), out = Array.from({ length: n }, (_, i) => d.slice(i * k, (i + 1) * k));
    if (out.every(h => new Set(h.map(x => DEEDS[x].g)).size === h.length)) return out;
  }
}
export function setup(seats, rnd = Math.random, opts = {}) {
  const n = seats.length, quick = !!(opts && opts.quick), first = Math.floor(rnd() * n), hands = firstDeeds(n, rnd), edge = (quick ? QUICK_EDGE : EDGE)[n];
  const s = {
    owner: DEEDS.map(() => null), floors: DEEDS.map(() => 0), pledged: DEEDS.map(() => false), moved: {}, // moved: the turn a deed last changed hands in a trade
    players: seats.map((x, i) => ({ bot: !!x.bot, at: 0, coins: START + edge[(i - first + n) % n], held: [], mud: false, loans: 0 })),
    first, turn: first, round: 1, rounds: (quick ? QUICK_ROUNDS : ROUNDS)[n], quick, turns: 1, phase: 'roll', dice: null, debt: null, sale: null, bids: null, shown: null, offers: 0, offer: null,
    deck: shuffle(Object.entries(POST).flatMap(([k, x]) => Array(x.c).fill(k)), rnd), used: [], over: false, winner: null, log: [], logSeq: 0, seed: Math.floor(rnd() * 4294967296) | 0,
  };
  hands.forEach((h, i) => h.forEach(d => { s.owner[d] = i; s.players[i].coins -= DEEDS[d].price; }));
  glog(s, { k: 'begin', p: first });
  return s;
}
export const isOver = s => !!s.over;
/** Taking back a move (server/src/undo.js). */
export const undo = { ignore: ['tried', 'moved'] };
/** Everyone who may move now: the player on turn, everyone still to bid, or everyone an offer waits for. */
export function actors(s) {
  if (s.over) return [];
  if (s.phase === 'bid') return stillToPick(s.bids);
  if (s.offer) return traders(s.offer, i => s.players[i].bot);
  return [s.turn];
}
/** The first of them, for tools that step one seat at a time. */
export const actor = s => { const a = actors(s); return a.length ? a[0] : null; };

/** What one seat (null: a watcher) may see. Bids stay secret until all are in, letters kept in hand are seen by their
 *  holder only (others see how many), and the pile of letters and the dice to come (the seed) are never sent. */
export function view(s, you) {
  const v = JSON.parse(JSON.stringify(s)), me = Number.isInteger(you) ? you : -1;
  delete v.seed; delete v.deck; delete v.used; delete v.tried; delete v.moved;
  v.oneByOne = s.phase !== 'bid';
  if (s.bids) v.bids = hidePicks(s.bids, me);
  v.players.forEach((p, i) => { p.kept = p.held.length; if (i !== me && !s.over) delete p.held; });
  v.log = v.log.map(e => { if (e.only) { if (!e.only.includes(me)) delete e.c; delete e.only; } return e; });
  return v;
}

/* ---------- queries (work on full state and on views) ---------- */
export const deedsOf = (s, i) => s.owner.flatMap((o, d) => (o === i ? [d] : []));
/** Does one player own the whole district (and who)? null when not. */
export function holder(s, g) { const o = s.owner[GROUPS[g].deeds[0]]; return o !== null && GROUPS[g].deeds.every(d => s.owner[d] === o) ? o : null; }
/** What landing on a deed costs now. */
export function rentOf(s, d) {
  const x = DEEDS[d], o = s.owner[d]; if (o === null || s.pledged[d]) return 0;
  if (x.g === BRIDGES) return TOLL[GROUPS[BRIDGES].deeds.filter(b => s.owner[b] === o).length - 1];
  return s.floors[d] ? x.rent[s.floors[d]] : x.rent[0] * (holder(s, x.g) === o ? 2 : 1);
}
const builtUp = (s, g) => GROUPS[g].deeds.some(d => s.floors[d]);
export const floorsOf = (s, i) => s.floors.reduce((a, f, d) => a + (s.owner[d] === i ? f : 0), 0);
/** Everything a player is worth: coins, deeds at their price (pledged: half), floors at what they cost, less any loans. */
export const worth = (s, i) => s.owner.reduce((a, o, d) => a + (o === i ? (s.pledged[d] ? DEEDS[d].price - DEEDS[d].pledge : DEEDS[d].price) + s.floors[d] * GROUPS[DEEDS[d].g].floor : 0), s.players[i].coins - s.players[i].loans * LOAN);
/** Why a deed can't be built on, sold down, pledged or redeemed by this seat now, or null when it can. */
export function whyNot(s, i, k, d) {
  if (!Number.isInteger(d) || !DEEDS[d]) return 'Unknown move.';
  if (s.owner[d] !== i) return 'That isn’t your deed.';
  const x = DEEDS[d], g = GROUPS[x.g], fl = g.deeds.map(y => s.floors[y]);
  switch (k) {
    case 'build':
      if (x.g === BRIDGES) return 'Nobody builds on a bridge.';
      if (holder(s, x.g) !== i) return 'You need every street in the district to build.';
      if (g.deeds.some(y => s.pledged[y])) return 'Redeem every deed in the district before you build.';
      if (s.floors[d] >= TOP) return 'That street is as tall as it gets.';
      if (s.floors[d] > Math.min(...fl)) return 'Build evenly: the lower streets of the district come first.';
      return s.players[i].coins < g.floor ? 'You don’t have the coins for that.' : null;
    case 'sell':
      if (!s.floors[d]) return 'There are no floors to sell there.';
      return s.floors[d] < Math.max(...fl) ? 'Sell evenly: the taller streets of the district come first.' : null;
    case 'pledge':
      if (s.pledged[d]) return 'That deed is pledged already.';
      return builtUp(s, x.g) ? 'Sell the floors in the district first.' : null;
    case 'redeem':
      if (!s.pledged[d]) return 'That deed isn’t pledged.';
      return s.players[i].coins < x.redeem ? 'You don’t have the coins for that.' : null;
  }
  return 'Unknown move.';
}
export const sellPrice = d => GROUPS[DEEDS[d].g].floor / 2 | 0;
/** All the coins a player could still raise by selling floors and pledging deeds. */
export const canRaise = (s, i) => s.owner.reduce((a, o, d) => a + (o !== i ? 0 : s.floors[d] * sellPrice(d) + (s.pledged[d] ? 0 : DEEDS[d].pledge)), 0);
/** What a seat can put into a trade: its coins, and its deeds in districts with no floors. */
export function stockOf(s, i) {
  const out = { cash: s.players[i].coins };
  s.owner.forEach((o, d) => { if (o === i && !builtUp(s, DEEDS[d].g)) out[`d${d}`] = 1; });
  return out;
}
/** The richest first, then coins, then deeds. A game that ended because everyone else went under has a winner already. */
export const ranking = s => s.players.map((p, seat) => ({ seat, points: worth(s, seat), coins: p.coins, deeds: deedsOf(s, seat).length, floors: floorsOf(s, seat), loans: p.loans }))
  .sort((a, b) => b.points - a.points || b.coins - a.coins || b.deeds - a.deeds);

/* ---------- moves ---------- */
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }
const sig = o => JSON.stringify([o.give, o.get]); // to tell a repeated offer
const MANAGE = ['build', 'sell', 'pledge', 'redeem'];

/**
 * Moves: {k:'roll'}                      roll and walk; everything that follows is worked out, and the turn passes on
 *        {k:'build'|'sell'|'pledge'|'redeem', d}   before you roll: a floor up or down, a deed pledged or bought back
 *        {k:'stroll', n}                 play a Short Cut: walk n spaces (1 to STROLL) instead of rolling
 *        {k:'buy'} {k:'auction'}         on an unsold deed: pay its price, or let everyone bid
 *        {k:'bid', n}                    one secret bid each, all at once (0: none)
 *        {k:'ride', d}                   from the Coach Yard: go to any deed on the board, or null to stay
 *        {k:'raise'}                     when you owe more than you have: let the town pick what to sell and pledge
 *        {k:'offer', give, get}          offer a trade; {k:'answer', a:'yes'|'no'|'counter', give, get} answers it
 *        {k:'deal', q}                   trade with seat q on its answer; {k:'close'} call the offer off
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The game is over.';
  if (!actors(s).includes(seat)) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const p = s.players[seat];
  if (s.phase === 'bid') return bid(s, seat, m);
  if (s.offer) {
    if (seat !== s.offer.from) return m.k === 'answer' ? reply(s, seat, m) : 'Answer the offer first.';
    if (m.k === 'deal') return take(s, seat, m);
    if (m.k === 'close') { s.offer = null; return null; }
    return 'Settle your offer or call it off first.';
  }
  if (s.phase === 'debt') {
    if (m.k === 'raise') { while (p.coins < s.debt.n) { const x = raiseStep(s, seat); manage(s, seat, x.k, x.d); } return settleDebt(s); }
    if (m.k !== 'sell' && m.k !== 'pledge') return 'First raise the coins you owe.';
    const e = manage(s, seat, m.k, m.d); return e || settleDebt(s);
  }
  if (s.phase === 'buy') {
    const d = s.sale.d;
    if (m.k === 'sell' || m.k === 'pledge') return manage(s, seat, m.k, m.d);
    if (m.k === 'auction') { openSale(s, d); return null; }
    if (m.k !== 'buy') return 'Buy it or send it to auction first.';
    if (p.coins < DEEDS[d].price) return 'You don’t have the coins for that.';
    p.coins -= DEEDS[d].price; s.owner[d] = seat; s.sale = null; glog(s, { k: 'buy', p: seat, d, n: DEEDS[d].price }); whole(s, seat, d);
    return endTurn(s);
  }
  if (s.phase === 'ride') {
    if (m.k !== 'ride') return 'Choose where the coach takes you first.';
    if (m.d === null) { glog(s, { k: 'stay', p: seat }); return endTurn(s); }
    if (!Number.isInteger(m.d) || !DEEDS[m.d]) return 'The coach only stops at deeds.';
    p.at = DEEDS[m.d].at; glog(s, { k: 'ride', p: seat, d: m.d });
    return land(s, seat);
  }
  if (MANAGE.includes(m.k)) return manage(s, seat, m.k, m.d);
  switch (m.k) {
    case 'roll': {
      const a = 1 + Math.floor(rand(s) * 6), b = p.mud ? 0 : 1 + Math.floor(rand(s) * 6);
      s.dice = b ? [a, b] : [a]; p.mud = false; glog(s, { k: 'roll', p: seat, n: a + b, ...(b ? {} : { one: true }) });
      return walk(s, seat, a + b);
    }
    case 'stroll':
      if (!p.held.includes('stroll')) return 'You don’t have that card.';
      if (!Number.isInteger(m.n) || m.n < 1 || m.n > STROLL) return `A Short Cut is 1 to ${STROLL} spaces.`;
      spend(s, p, 'stroll'); p.mud = false; s.dice = null; glog(s, { k: 'stroll', p: seat, n: m.n });
      return walk(s, seat, m.n);
    case 'offer': {
      const give = bundle(m.give, KINDS), get = bundle(m.get, KINDS), bad = badOffer(give, get);
      if (bad) return bad;
      if (s.offers >= OFFERS) return `You can make at most ${OFFERS} offers in one turn.`;
      if (!covers(stockOf(s, seat), give)) return 'You can’t give what isn’t yours, or a deed in a built-up district.';
      // deeds have one owner each and everyone can see whose they are: only seats that own what you ask for can answer
      const asks = Object.keys(get).filter(k => k !== 'cash');
      const out = s.players.flatMap((q, i) => { const x = stockOf(s, i); return i !== seat && (asks.length ? asks.every(k => x[k]) : x.cash > 0) ? [] : [i]; });
      if (out.length === s.players.length) return 'Nobody can give you all of that.';
      s.offer = openOffer(seat, s.players.length, give, get, out); s.offers++;
      (s.tried ||= {})[seat] = { sig: sig({ give, get }), t: s.turns }; glog(s, { k: 'offer', p: seat, give, get });
      return null;
    }
  }
  return ['buy', 'auction', 'bid', 'ride', 'raise', 'answer', 'deal', 'close'].includes(m.k) ? 'You can’t do that now.' : 'Unknown move.';
}

function manage(s, seat, k, d) {
  const bad = whyNot(s, seat, k, d); if (bad) return bad;
  const p = s.players[seat], x = DEEDS[d], n = k === 'build' ? GROUPS[x.g].floor : k === 'sell' ? sellPrice(d) : k === 'pledge' ? x.pledge : x.redeem;
  if (k === 'build') { p.coins -= n; s.floors[d]++; } else if (k === 'sell') { p.coins += n; s.floors[d]--; } else if (k === 'pledge') { p.coins += n; s.pledged[d] = true; } else { p.coins -= n; s.pledged[d] = false; }
  glog(s, { k, p: seat, d, n, ...(k === 'build' || k === 'sell' ? { f: s.floors[d] } : {}) });
  return null;
}
/** Say so when a district is complete. */
function whole(s, seat, d) { const g = DEEDS[d].g; if (holder(s, g) === seat) glog(s, { k: 'whole', p: seat, g }); }
function spend(s, p, c) { p.held.splice(p.held.indexOf(c), 1); s.used.push(c); }

/* ---------- walking and what waits there ---------- */
function walk(s, seat, n) {
  const p = s.players[seat], to = p.at + n;
  p.at = to % N;
  if (to >= N) { p.coins += WAGE; glog(s, { k: 'wage', p: seat, n: WAGE }); }
  return land(s, seat);
}
/** The player stands on a new space: do what it says, then pass the turn on (unless they have something to decide). */
function land(s, seat) {
  const p = s.players[seat], x = SPACES[p.at];
  switch (x.t) {
    case 'ford': p.mud = true; glog(s, { k: 'mud', p: seat }); break;
    case 'rates': { const n = Math.floor(p.coins / 10); p.coins -= n; glog(s, { k: 'rates', p: seat, n }); break; }
    case 'coach': s.phase = 'ride'; glog(s, { k: 'coach', p: seat }); return null;
    case 'post': return post(s, seat);
    case 'deed': {
      const o = s.owner[x.d];
      if (o === null) { // too poor to buy it at all: straight to auction
        s.phase = 'buy'; s.sale = { d: x.d }; glog(s, { k: 'free', p: seat, d: x.d });
        if (p.coins + canRaise(s, seat) < DEEDS[x.d].price) openSale(s, x.d);
        return null;
      }
      if (o === seat) { glog(s, { k: 'home', p: seat, d: x.d }); break; }
      const n = rentOf(s, x.d);
      if (!n) { glog(s, { k: 'norent', p: seat, d: x.d }); break; }
      if (n >= FAVOUR && p.held.includes('favour')) { spend(s, p, 'favour'); glog(s, { k: 'favour', p: seat, q: o, d: x.d, n }); break; }
      return owe(s, seat, o, n, x.d);
    }
  }
  return endTurn(s);
}
function post(s, seat) {
  if (!s.deck.length) { s.deck = shuffle(s.used, () => rand(s)); s.used = []; }
  const p = s.players[seat], c = s.deck.pop(), n = POST[c].n, e = { k: 'post', p: seat, c };
  glog(s, e);
  if (KEPT.includes(c)) { p.held.push(c); e.kept = true; e.only = [seat]; return endTurn(s); }
  s.used.push(c);
  const gain = x => { p.coins += x; e.n = x; return endTurn(s); };
  const most = f => s.players.reduce((a, q, i) => { const b = (i - seat + s.players.length) % s.players.length; return !a || f(q.coins, a.c) || (q.coins === a.c && b < a.b) ? { i, c: q.coins, b } : a; }, null).i; // a tie: the nearest in turn order
  switch (c) {
    case 'prize': case 'debt': return gain(n);
    case 'review': return gain(n * deedsOf(s, seat).length);
    case 'fiddle': { let all = 0; s.players.forEach((q, i) => { if (i !== seat) { const x = Math.min(n, q.coins); q.coins -= x; all += x; } }); return gain(all); }
    case 'goose': case 'pies': e.n = n; return owe(s, seat, null, n);
    case 'roofs': { const x = n * floorsOf(s, seat); e.n = x; return x ? owe(s, seat, null, x) : endTurn(s); }
    case 'lamps': { const q = most((a, b) => a > b), x = Math.min(n, s.players[q].coins); s.players[q].coins -= x; e.q = q; e.n = x; return endTurn(s); }
    case 'relief': { const q = most((a, b) => a < b); s.players[q].coins += n; e.q = q; e.n = n; return endTurn(s); }
    case 'band': return walk(s, seat, N - p.at);
    case 'bridge': { let k = 1; while (!(SPACES[(p.at + k) % N].t === 'deed' && DEEDS[SPACES[(p.at + k) % N].d].g === BRIDGES)) k++; return walk(s, seat, k); }
    case 'dog': return walk(s, seat, n);
    case 'wheel': p.at = spaceOf('ford'); return land(s, seat);
    case 'seat': s.phase = 'ride'; return null;
  }
  return endTurn(s);
}

/* ---------- paying ---------- */
/** Seat owes n coins to another player (or to the town: null). Paid at once when possible. */
function owe(s, seat, to, n, d = null) {
  const p = s.players[seat]; s.debt = { p: seat, to, n, d };
  if (p.coins < n && p.coins + canRaise(s, seat) >= n) { s.phase = 'debt'; glog(s, { k: 'short', p: seat, q: to, n }); return null; }
  return p.coins < n ? broke(s) : settleDebt(s);
}
function settleDebt(s) {
  const { p, to, n, d } = s.debt; if (s.players[p].coins < n) return null;
  s.players[p].coins -= n; if (to !== null) { s.players[to].coins += n; glog(s, { k: 'rent', p, q: to, n, d }); } else if (s.phase === 'debt') glog(s, { k: 'paid', p, n });
  s.debt = null;
  return endTurn(s);
}
/** Nothing left to sell: everything goes to whoever was owed (to the town: deeds are for sale again), and the player
 *  starts afresh on a loan. When everyone but one has been through this, the game ends. */
function broke(s) {
  const { p, to } = s.debt, x = s.players[p];
  deedsOf(s, p).forEach(d => { x.coins += s.floors[d] * sellPrice(d); s.floors[d] = 0; s.owner[d] = to; if (to === null) s.pledged[d] = false; });
  if (to !== null) s.players[to].coins += x.coins;
  x.held.forEach(c => s.used.push(c)); x.held = []; x.coins = LOAN; x.loans++; s.debt = null;
  glog(s, { k: 'broke', p, q: to, n: LOAN });
  if (s.players.filter(q => !q.loans).length <= 1) return finish(s);
  return endTurn(s);
}
function endTurn(s) {
  s.phase = 'roll'; s.sale = null; s.debt = null; s.offers = 0; s.offer = null;
  s.turn = (s.turn + 1) % s.players.length; s.turns++;
  if (s.turn === s.first) { if (s.round >= s.rounds) return finish(s); s.round++; if (s.round === s.rounds) glog(s, { k: 'last' }); }
  return null;
}
function finish(s) {
  s.over = true; s.phase = 'over'; s.offer = null; const r = ranking(s); s.winner = r[0].seat;
  glog(s, { k: 'over', p: s.winner, n: r[0].points });
  return null;
}

/* ---------- auctions: one secret bid each, all at once ---------- */
function openSale(s, d) {
  s.phase = 'bid'; s.sale = { d }; s.bids = s.players.map(q => (q.coins > 0 ? null : 0)); glog(s, { k: 'auction', p: s.turn, d });
  if (!stillToPick(s.bids).length) closeSale(s);
}
function bid(s, seat, m) {
  if (m.k !== 'bid') return 'Make your bid first.';
  if (!Number.isInteger(m.n) || m.n < 0) return 'A bid is a whole number of coins.';
  if (m.n > s.players[seat].coins) return 'You can’t bid more coins than you have.';
  s.bids[seat] = m.n;
  if (!stillToPick(s.bids).length) closeSale(s);
  return null;
}
/** The highest bid wins and is paid. A tie goes to the player whose turn it is, then on round the table. */
function closeSale(s) {
  const d = s.sale.d, n = s.players.length, top = Math.max(...s.bids);
  s.shown = { d, bids: s.bids, p: null }; s.bids = null;
  if (top > 0) {
    let q = s.turn; while (s.shown.bids[q] !== top) q = (q + 1) % n;
    s.players[q].coins -= top; s.owner[d] = q; s.shown.p = q; glog(s, { k: 'won', p: q, d, n: top, bids: s.shown.bids }); whole(s, q, d);
  } else glog(s, { k: 'nobid', d });
  endTurn(s);
}

/* ---------- trading ---------- */
function reply(s, seat, m) {
  const err = answer(s.offer, seat, m, stockOf(s, seat), KINDS);
  if (err) return err;
  const a = s.offer.answers[seat];
  if (a.give && !covers(stockOf(s, s.offer.from), a.give)) { s.offer.answers[seat] = null; return 'They can’t give you that.'; }
  glog(s, a.give ? { k: 'counter', p: seat, give: a.get, get: a.give } : { k: a, p: seat });
  return null;
}
function swap(s, i, q, give, get) {
  for (const [from, to, b] of [[i, q, give], [q, i, get]]) for (const k in b) {
    if (k === 'cash') { s.players[from].coins -= b.cash; s.players[to].coins += b.cash; } else { const d = +k.slice(1); s.owner[d] = to; s.moved[d] = s.turns; }
  }
}
function take(s, seat, m) {
  const d = deals(s.offer).find(x => x.seat === m.q);
  if (!d) return 'That player hasn’t agreed to a trade.';
  if (!covers(stockOf(s, seat), d.give)) return 'You don’t have what that trade needs.';
  if (!covers(stockOf(s, m.q), d.get)) return 'They no longer have what that trade needs.';
  swap(s, seat, m.q, d.give, d.get);
  s.offer = null; if (s.tried) delete s.tried[seat]; glog(s, { k: 'deal', p: seat, q: m.q, give: d.give, get: d.get });
  for (const [who, b] of [[seat, d.get], [m.q, d.give]]) new Set(Object.keys(b).filter(k => k !== 'cash').map(k => DEEDS[+k.slice(1)].g)).forEach(g => whole(s, who, GROUPS[g].deeds[0]));
  return null;
}
/** A stuck seat (the table's guards may call this): the plainest legal move. */
export function pass(s) {
  const i = actor(s); if (i === null) return;
  applyMove(s, i, s.phase === 'bid' ? { k: 'bid', n: 0 } : s.offer ? (i === s.offer.from ? { k: 'close' } : { k: 'answer', a: 'no' }) : s.phase === 'debt' ? { k: 'raise' } : s.phase === 'buy' ? { k: 'auction' } : s.phase === 'ride' ? { k: 'ride', d: null } : { k: 'roll' });
}

/* ---------- bots and suggestions ---------- */
// A bot weighs a position in coins: what each player is worth now, plus the rent their streets should still bring in,
// less the rent they should still pay. Coins, deeds and floors are open to everyone, so nothing hidden is read: not the
// letters others keep, not the bids of an auction before it closes, not the dice.

/** The bot's weights, tuned by self-play. */
export const T = {
  land: 1.05 / N, grow: 0.75, part: 0.1, spare: 0.7, soon: 14, // chance to land on a space in a turn; discount on floors not yet built; part of a district; coins it would build with
  safe: 0.3, worst: 0.2, // coins kept back: of the rent a roll away on average, and at worst
  deny: 0.1, shade: 0.75, over: 0.8, extra: 0, // auctions: weight on keeping a deed from a rival; share of its value to bid; share of a rival's value to beat; pull toward buying at the price
  ask: 4, bid: 5, lead: 30, // what a trade must bring; how strongly the leader counts
};
/** Turns the others (or this seat) still have. */
const turnsLeft = (s, i) => s.rounds - s.round + ((i - s.first + s.players.length) % s.players.length >= (s.turn - s.first + s.players.length) % s.players.length ? 1 : 0);
/** What each seat can expect: [{ now: worth, in: rent to come }], from the board alone. */
export function outlook(s, t = T) {
  const n = s.players.length, left = s.players.map((_, i) => turnsLeft(s, i)), all = left.reduce((a, x) => a + x, 0);
  const now = s.players.map((_, i) => worth(s, i)), inn = Array(n).fill(0), rents = Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let purse = Math.max(0, s.players[i].coins * t.spare) + t.soon * Math.min(3, left[i] / 3), r = 0;
    for (let g = GROUPS.length - 1; g >= 0; g--) { // the dearest districts are built first
      const ds = GROUPS[g].deeds, mine = ds.filter(d => s.owner[d] === i); if (!mine.length) continue;
      const base = mine.reduce((a, d) => a + rentOf(s, d), 0);
      if (g === BRIDGES) { r += base; continue; }
      const up = f => ds.reduce((a, d) => a + rentAt(DEEDS[d].rent, f), 0), floor = GROUPS[g].floor;
      if (mine.length === ds.length) {
        const has = ds.reduce((a, d) => a + s.floors[d], 0), owed = ds.reduce((a, d) => a + (s.pledged[d] ? DEEDS[d].redeem : 0), 0), more = Math.max(0, Math.min(ds.length * TOP - has, (purse - owed) / floor));
        purse = Math.max(0, purse - more * floor - owed);
        r += base + Math.max(0, up((has + more) / ds.length) - base) * t.grow;
      } else {
        const lost = ds.some(d => s.owner[d] !== null && s.owner[d] !== i); // somebody holds a street of it: a trade is needed
        r += base + (up(2) - base) * t.part * Math.pow(mine.length / ds.length, 2) * (lost ? 0.6 : 1);
      }
    }
    rents[i] = r;
  }
  for (let i = 0; i < n; i++) { inn[i] += rents[i] * t.land * (all - left[i]); for (let j = 0; j < n; j++) if (j !== i) inn[i] -= rents[j] * t.land * left[i]; }
  return now.map((x, i) => x + inn[i]);
}
function rentAt(r, f) { if (f <= 0) return r[0] * 2; if (f < 1) return r[0] * 2 + (r[1] - r[0] * 2) * f; const a = Math.min(TOP - 1, Math.floor(f)); return r[a] + (r[a + 1] - r[a]) * (f - a); }
/** How well seat i stands against the rest, the strongest of them counting most. */
export function standing(s, i, t = T) {
  const o = outlook(s, t), top = Math.max(...o.map((x, j) => (j === i ? -1e9 : x))); let w = 0, sum = 0;
  o.forEach((x, j) => { if (j !== i) { const k = Math.exp((x - top) / t.lead); w += k; sum += k * x; } });
  return o[i] - sum / w - pinch(s, i, t);
}
const ODDS = [0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map(x => x / 36);
/** The rent waiting within a roll: on average and at worst. */
function ahead(s, i) {
  const p = s.players[i]; let avg = 0, worst = 0;
  for (let n = 1; n <= 12; n++) { const x = SPACES[(p.at + n) % N], odds = p.mud ? (n <= 6 ? 1 / 6 : 0) : ODDS[n]; if (!odds || x.t !== 'deed' || s.owner[x.d] === i) continue; const r = rentOf(s, x.d); avg += r * odds; worst = Math.max(worst, r); }
  return { avg, worst };
}
/** Coins a bot likes to keep in hand. */
const reserve = (s, i, t) => { const a = ahead(s, i); return 3 + a.avg * t.safe + a.worst * t.worst; };
/** What it costs to be short of coins: floors go for half. */
const pinch = (s, i, t) => Math.max(0, reserve(s, i, t) - s.players[i].coins) * 0.4;
const fork = s => ({ ...s, owner: s.owner.slice(), floors: s.floors.slice(), pledged: s.pledged.slice(), moved: { ...s.moved }, players: s.players.map(p => ({ ...p })), log: [] });

/** What a deed is worth to a seat, in coins: having it, against the strongest rival for it having it. */
function valueOf(s, i, d, t = T) {
  const f = fork(s); f.owner[d] = i; const mine = standing(f, i, t); f.owner[d] = null;
  let least = standing(f, i, t);
  for (let j = 0; j < s.players.length; j++) if (j !== i && s.players[j].coins >= DEEDS[d].price * 0.5) { f.owner[d] = j; f.players[j].coins -= Math.min(s.players[j].coins, DEEDS[d].price); least = Math.min(least, standing(f, i, t)); f.players[j].coins = s.players[j].coins; }
  f.owner[d] = null;
  return { full: mine - least, own: mine - standing(f, i, t) };
}
/** The step that raises coins at the least loss: a pledge or a floor sold. */
function raiseStep(s, i, t = T) {
  let best = null;
  for (const d of deedsOf(s, i)) for (const k of ['sell', 'pledge']) {
    if (whyNot(s, i, k, d)) continue;
    const x = DEEDS[d], got = k === 'sell' ? sellPrice(d) : x.pledge, was = rentOf(s, d), left = turnsLeft(s, i) * (s.players.length - 1);
    const loss = k === 'sell' ? GROUPS[x.g].floor - got + (was - (s.floors[d] > 1 ? x.rent[s.floors[d] - 1] : x.rent[0] * 2)) * t.land * left : x.redeem - x.pledge + was * t.land * left + (holder(s, x.g) === i ? 8 : 0);
    if (!best || loss / got < best.v) best = { k, d, v: loss / got };
  }
  return best;
}
const giveOf = (ds, cash) => { const b = {}; if (cash > 0) b.cash = cash; ds.forEach(d => { b[`d${d}`] = 1; }); return b; };
/** What a swap does for both sides: [this seat's gain, the other's]. */
function gains(s, i, q, give, get, base, t) {
  const f = fork(s); swap(f, i, q, give, get);
  return [standing(f, i, t) - base[i], standing(f, q, t) - base[q]];
}
/** Trades worth offering: a street that completes a district for one side, for a deed and coins that suit both. Best first. */
function thinkOffer(s, i, t) {
  if (s.players.length < 3) return []; // with two, what helps one side hurts the other: there is never a trade both want
  const n = s.players.length, base = s.players.map((_, j) => standing(s, j, t)), mine = Object.keys(stockOf(s, i)).filter(k => k !== 'cash').map(k => +k.slice(1)), out = [];
  const fresh = d => s.moved[d] === undefined || s.turns - s.moved[d] > 2 * n; // a street that just changed hands stays put a while
  /** The streets among `ds` that would complete one of seat j's districts, as sets. */
  const sets = (ds, j) => GROUPS.filter(g => g.id !== BRIDGES).flatMap(g => { const need = g.deeds.filter(d => s.owner[d] !== j); return need.length && need.length < g.deeds.length && need.every(d => ds.includes(d)) ? [need] : []; });
  for (let q = 0; q < n; q++) {
    if (q === i) continue;
    const theirs = Object.keys(stockOf(s, q)).filter(k => k !== 'cash').map(k => +k.slice(1)), want = sets(theirs, i), theyWant = sets(mine, q), pairs = [];
    for (const w of want) { pairs.push([[], w]); for (const d of mine) if (DEEDS[d].g !== DEEDS[w[0]].g) pairs.push([[d], w]); for (const x of theyWant) if (x.length > 1) pairs.push([x, w]); }
    for (const x of theyWant) { pairs.push([x, []]); for (const d of theirs) if (DEEDS[d].g !== DEEDS[x[0]].g) pairs.push([x, [d]]); }
    for (const [a, b] of pairs) {
      if (![...a, ...b].every(fresh)) continue;
      let cash = 0, ok = null; // coins on top, from this seat (minus: from them), until the other side is content
      for (let k = 0; k < 5; k++) {
        const [me, them] = gains(s, i, q, giveOf(a, cash), giveOf(b, -cash), base, t);
        if (them >= t.ask && them < t.ask + 4) { ok = { me, them }; break; }
        cash += Math.round((t.ask + 1.5 - them) / 1.3); if (cash > s.players[i].coins || -cash > s.players[q].coins) break;
      }
      if (!ok || ok.me < t.bid || (!a.length && cash <= 0) || (!b.length && cash >= 0)) continue;
      out.push({ v: ok.me, q, m: { k: 'offer', give: giveOf(a, cash), get: giveOf(b, -cash) } });
    }
  }
  return out.sort((a, b) => b.v - a.v);
}
/** An answer to the offer on the table: yes, no or a counter-offer (the same trade with more coins for this seat). */
function weighOffer(s, i, level, t) {
  const o = s.offer, q = o.from, no = { k: 'answer', a: 'no' }, base = s.players.map((_, j) => standing(s, j, t)), have = stockOf(s, i);
  const need = t.ask * (level === 'easy' ? 1.5 : 1);
  const can = covers(have, o.get), [me] = gains(s, i, q, o.get, o.give, base, t);
  if (can && me >= need) return { k: 'answer', a: 'yes' };
  if (level === 'easy' || !Object.keys(o.get).some(k => k !== 'cash') && !Object.keys(o.give).some(k => k !== 'cash')) return no;
  let cash = Math.ceil((need + 1 - me) / 1.3);
  for (let k = 0; k < 3; k++) {
    // shift coins toward this seat: ask for more, or pay less
    const net = (o.give.cash || 0) - (o.get.cash || 0) + cash, give = { ...o.get }, get = { ...o.give }; delete give.cash; delete get.cash; if (net > 0) get.cash = net; if (net < 0) give.cash = -net;
    if (net > s.players[q].coins || !sizeOf(give) || !sizeOf(get) || !covers(have, give)) return no;
    const [a, b] = gains(s, i, q, give, get, base, t);
    if (a >= need) return b >= 0 ? { k: 'answer', a: 'counter', give, get } : no;
    cash += Math.ceil((need + 1 - a) / 1.3);
  }
  return no;
}
/** One secret bid: what the deed is worth to this seat, and no more than it takes to beat the others (as far as open coins and deeds tell). */
function bestBid(s, i, level, rnd, t) {
  const d = s.sale.d, coins = s.players[i].coins, price = DEEDS[d].price;
  if (level === 'easy') return Math.min(coins, Math.round(price * (0.3 + rnd() * 0.6)));
  const mine = valueOf(s, i, d, t), keep = Math.max(0, reserve(s, i, t) * 0.6), v = Math.min(mine.own * (1 - t.deny) + mine.full * t.deny, coins - (mine.own > price * 1.6 ? 0 : keep));
  if (v < 1) return 0;
  if (level === 'medium') return Math.max(0, Math.min(coins, Math.round(Math.min(v, price * 1.5) * (0.7 + rnd() * 0.2))));
  let rival = 0; s.players.forEach((p, j) => { if (j !== i && p.coins) { const w = valueOf(s, j, d, t); rival = Math.max(rival, Math.min(p.coins, w.own * (1 - t.deny) + w.full * t.deny)); } });
  return Math.max(0, Math.min(coins, Math.round(Math.min(v * t.shade, rival * t.over + 1 + rnd() * 2))));
}
/** Where the coach should go: the deed worth the most to stand on. */
function rides(s, i, t) {
  const p = s.players[i], base = standing(s, i, t);
  return DEEDS.map(x => {
    const o = s.owner[x.d]; if (o === i) return { d: x.d, v: 0.2 - ahead({ ...s, players: s.players.map((q, j) => (j === i ? { ...q, at: x.at } : q)) }, i).avg * 0.3 };
    if (o !== null) return { d: x.d, v: -2 * rentOf(s, x.d) - 1 };
    if (p.coins < x.price) return { d: x.d, v: -1 };
    const f = fork(s); f.owner[x.d] = i; f.players[i].coins -= x.price; return { d: x.d, v: standing(f, i, t) - base + 0.5 * (valueOf(s, i, x.d, t).full - valueOf(s, i, x.d, t).own) };
  });
}
/** Every sensible move of a seat, best first: [{ m, v }]. */
export function rankMoves(s, seat, rnd = Math.random, level = 'hard', t = T) {
  if (!actors(s).includes(seat)) return [];
  const p = s.players[seat], out = [], put = (m, v) => out.push({ m, v: v + rnd() * 0.01 }), done = () => out.sort((a, b) => b.v - a.v);
  if (s.phase === 'bid') {
    const n = bestBid(s, seat, level, rnd, t); put({ k: 'bid', n }, 3);
    if (n) { put({ k: 'bid', n: Math.max(1, Math.round(n * 0.7)) }, 2); put({ k: 'bid', n: 0 }, 1); }
    return done();
  }
  if (s.offer) {
    if (seat !== s.offer.from) { put(weighOffer(s, seat, level, t), 1); return out; }
    const base = s.players.map((_, j) => standing(s, j, t));
    for (const d of deals(s.offer)) if (covers(stockOf(s, seat), d.give) && covers(stockOf(s, d.seat), d.get)) { const v = gains(s, seat, d.seat, d.give, d.get, base, t)[0]; if (v > 0) put({ k: 'deal', q: d.seat }, v); }
    put({ k: 'close' }, 0.5);
    return done();
  }
  if (s.phase === 'debt') { put({ k: 'raise' }, 2); const x = raiseStep(s, seat, t); if (x) put({ k: x.k, d: x.d }, 1); return done(); }
  if (s.phase === 'ride') { for (const x of rides(s, seat, t)) put({ k: 'ride', d: x.d }, x.v); put({ k: 'ride', d: null }, 0); return done().slice(0, 12); }
  if (s.phase === 'buy') {
    const d = s.sale.d, x = DEEDS[d], v = valueOf(s, seat, d, t), short = x.price - p.coins;
    if (short <= 0) {
      const f = fork(s); f.owner[d] = seat; f.players[seat].coins -= x.price; put({ k: 'buy' }, v.full - x.price - pinch(f, seat, t) + pinch(s, seat, t) + t.extra);
    } else if (v.own > x.price * 1.6) { const r = raiseStep(s, seat, t); if (r && r.v < 0.5) put({ k: r.k, d: r.d }, v.own - x.price - short); } // pledge something to complete a district
    put({ k: 'auction' }, 0);
    return done();
  }
  // before the roll: build, redeem, trade, a short cut, then roll
  put({ k: 'roll' }, 0);
  const others = s.players.reduce((a, _, j) => a + (j === seat ? 0 : turnsLeft(s, j)), 0) * t.land, spare = p.coins - reserve(s, seat, t);
  for (const d of deedsOf(s, seat)) {
    const x = DEEDS[d], floor = GROUPS[x.g].floor;
    if (!whyNot(s, seat, 'build', d)) { const f = s.floors[d], gain = (x.rent[f + 1] - rentOf(s, d)) * others; if (gain > 0.5) put({ k: 'build', d }, spare >= floor ? gain / floor * 10 : gain / floor * 10 - 3 - (floor - spare)); }
    if (!whyNot(s, seat, 'redeem', d)) { const f = fork(s); f.pledged[d] = false; const gain = (rentOf(f, d) + (holder(s, x.g) === seat ? x.rent[1] : 0)) * others - (x.redeem - x.pledge); put({ k: 'redeem', d }, spare >= x.redeem ? gain * 0.8 : gain - 4 - (x.redeem - spare)); }
  }
  // pledge spare deeds to build on a district that is ready
  if (level !== 'easy') for (const g of GROUPS) if (g.id !== BRIDGES && holder(s, g.id) === seat && g.deeds.every(d => !s.pledged[d]) && others > 1.2 && spare < g.floor && g.deeds.some(d => s.floors[d] < 3)) {
    const y = deedsOf(s, seat).filter(d => holder(s, DEEDS[d].g) !== seat && !whyNot(s, seat, 'pledge', d) && DEEDS[d].g !== BRIDGES).sort((a, b) => rentOf(s, a) - rentOf(s, b))[0];
    if (y !== undefined) put({ k: 'pledge', d: y }, 2.5);
  }
  if (p.held.includes('stroll')) {
    const roll = (() => { let a = 0; for (let n = 2; n <= 12; n++) a += ODDS[n] * stand(s, seat, n, t); return a; })();
    for (let n = 1; n <= STROLL; n++) { const v = stand(s, seat, n, t) - roll - 4; if (v > -4) put({ k: 'stroll', n }, v); }
  }
  const old = (s.tried || {})[seat], ago = old ? s.turns - old.t : 99, n = s.players.length; // the last offer nobody took
  if (level !== 'easy' && !s.offers && ago > n) { // one offer a turn, none right after a failed one, and not the same one again soon
    const o = thinkOffer(s, seat, t).find(x => !(ago <= 4 * n && old.sig === sig(x.m)));
    if (o) put(o.m, 20 + o.v);
  }
  return done();
}
/** What it is worth to end up n spaces on. */
function stand(s, i, n, t) {
  const p = s.players[i], to = p.at + n, x = SPACES[to % N], w = to >= N ? WAGE : 0;
  if (x.t !== 'deed') return w + { cross: 0, ford: -2, rates: -p.coins / 10, coach: 8, post: 3 }[x.t];
  const o = s.owner[x.d]; if (o === i) return w; if (o !== null) return w - rentOf(s, x.d);
  return w + (p.coins + w >= DEEDS[x.d].price ? Math.max(0, valueOf(s, i, x.d, t).full - DEEDS[x.d].price) : 0);
}
/** The best move. Nobody trades for a person who is away: a stand-in makes no offers, says no, or calls the offer off. */
export function botMove(s, seat, rnd = Math.random, level = 'hard') {
  if (s.offer && !s.players[seat].bot) return seat === s.offer.from ? { k: 'close' } : { k: 'answer', a: 'no' };
  const r = rankMoves(s, seat, rnd, level).find(x => x.m.k !== 'offer' || s.players[seat].bot);
  return r ? r.m : { k: 'roll' };
}

/* ---------- moves in words ---------- */
export const DEED_NAME = ['Eel Steps', 'Osier Walk', 'Swan Bridge', 'Kiln Row', 'Jug Alley', 'Glaze Court', 'Pippin Path', 'Cider Yard', 'Loom Street', 'Bobbin Lane', 'Madder Close', 'Cobble Bridge',
  'Ringers Row', 'Clapper Court', 'Steeple Hill', 'Wick Street', 'Tallow Place', 'Lantern Parade', 'Chain Bridge', 'Rook Terrace', 'Keep Crescent'];
const words = b => Object.keys(b).map(k => (k === 'cash' ? `${b[k]} coins` : DEED_NAME[+k.slice(1)])).join(' + ');
/** Plain-English description of a move. */
export function describe(s, seat, m) {
  const D = d => DEED_NAME[d];
  switch (m.k) {
    case 'roll': return 'Roll and walk';
    case 'stroll': return `Play Short Cut: walk ${m.n}`;
    case 'buy': return `Buy ${D(s.sale.d)} for ${DEEDS[s.sale.d].price} coins`;
    case 'auction': return `Send ${D(s.sale.d)} to auction`;
    case 'bid': return m.n ? `Bid ${m.n} coins for ${D(s.sale.d)}` : `Don’t bid for ${D(s.sale.d)}`;
    case 'ride': return m.d === null ? 'Stay where you are' : `Ride to ${D(m.d)}`;
    case 'build': return `Build a floor on ${D(m.d)} for ${GROUPS[DEEDS[m.d].g].floor} coins`;
    case 'sell': return `Sell a floor of ${D(m.d)} for ${sellPrice(m.d)} coins`;
    case 'pledge': return `Pledge ${D(m.d)} for ${DEEDS[m.d].pledge} coins`;
    case 'redeem': return `Redeem ${D(m.d)} for ${DEEDS[m.d].redeem} coins`;
    case 'raise': return 'Let the town raise the coins for you';
    case 'offer': return `Offer ${words(m.give)} for ${words(m.get)}`;
    case 'answer': return m.a === 'yes' ? 'Accept the trade' : m.a === 'no' ? 'Say no to the trade' : `Counter: ${words(m.give)} for ${words(m.get)}`;
    case 'deal': { const d = s.offer && deals(s.offer).find(x => x.seat === m.q); return d ? `Trade ${words(d.give)} for ${words(d.get)}` : 'Trade'; }
    case 'close': return 'Call off the offer';
  }
  return '';
}
/** Up to 3 suggested moves for a seat on move: the best, then the best of other kinds. */
export function suggest(s, seat) {
  if (!actors(s).includes(seat)) return [];
  if (s.offer && seat === s.offer.from && toAnswer(s.offer).length) return []; // still waiting for answers
  const out = [], seen = new Set();
  for (const { m } of rankMoves(s, seat, () => 0.5)) {
    const key = s.phase === 'roll' && !s.offer ? m.k : JSON.stringify(m); if (seen.has(key)) continue; seen.add(key);
    out.push({ move: m, text: describe(s, seat, m) });
    if (out.length === 3) break;
  }
  if (s.offer && seat !== s.offer.from && out.length && out[0].move.a !== 'no') out.push({ move: { k: 'answer', a: 'no' }, text: 'Say no to the trade' });
  return out;
}
