// Glimpse rules engine. Pure ES module shared by the game server (authoritative) and the browser (for drawing).
// No DOM, no network.
//
// An auction of locked trunks at an old auction house, for 3 to 6. Every trunk holds 4 hidden items, and every
// player has peeked at one item in every trunk (a glimpse): with up to 4 players each sees a different one, with
// 5 or 6 some glimpses overlap. You see all your own glimpses from the start, so you can plan your coins.
// Each trunk is sold in two sealed calls, both picked by everyone at the same time and shown together:
//   1. First call: bid any amount you have (0 is fine). The bids are shown, and they leak what each bidder saw.
//   2. Last call: bid again, never below your own first-call bid. The highest last call wins the trunk and pays it.
//      Ties go to the higher first call, then to the seat nearest the gavel (it moves on each trunk).
//      If everyone bids 0, nobody buys it. The top first-call bidder who does not win it earns the opener's fee.
// The trunk is opened for all to see (and who glimpsed what). Your score is your coins, plus the items you bought,
// plus a bonus for each collection (clocks, lamps, records) you hold several of. Cursed items cost you.
import { stillToPick, hidePicks } from '../together.js?v=my8gvhfn';

export const meta = {
  id: 'glimpse',
  name: 'Glimpse',
  minPlayers: 3,
  maxPlayers: 6,
  bots: true,
  skins: ['bangla', 'desi'], // other looks for the same rules (see view.js, bangla.js, desi.js)
  blurb: 'Locked trunks, sealed bids. Everyone has peeked at a different corner of every trunk, and every bid gives away what the bidder saw. Or does it?',
  time: '10–20 min',
  times: { 3: '10 min', 4: '12–15 min', 5: '15 min', 6: '15–20 min' }, // roughly, by number of players (bots pick at once, so less with bots)
  quick: { 3: '6 min', 4: '8 min', 5: '10 min', 6: '10–12 min' },
};

export const TRUNKS = 8, QUICK_TRUNKS = 5; // trunks in a game
export const SLOTS = 4;                     // items in a trunk
export const COINS = 20;                    // coins each player starts with (coins left count as points)
export const FEE = 1;                       // the opener's fee
export const COLLECTIONS = ['c', 'l', 'r']; // clocks, lamps, records
/** Bonus for holding k items of one collection. */
export const SET = [0, 0, 2, 5, 9, 14, 20];
export const setBonus = k => SET[Math.min(k, SET.length - 1)] + Math.max(0, k - (SET.length - 1)) * 6;
// The bag: [id, copies]. Collection items are c2..c7, l2..l7, r2..r7 (worth their number). s1 trinket (1),
// j0 junk (0), x5 cursed (−5), g9 jewel (9). More items than a game uses, so counting never gives it all away.
export const BAG = [
  ...COLLECTIONS.flatMap(c => [2, 3, 4, 5, 6, 7].map(v => [c + v, 1])),
  ['s1', 6], ['j0', 6], ['x5', 4], ['g9', 2],
];
export const FULL = BAG.flatMap(([id, n]) => Array(n).fill(id));
export const KINDS = [...new Set(FULL)];
export const kindOf = id => (COLLECTIONS.includes(id[0]) ? 'set' : { s: 'trinket', j: 'junk', x: 'curse', g: 'jewel' }[id[0]]);
export const valueOf = id => (id[0] === 'x' ? -(+id.slice(1)) : +id.slice(1));

function shuffle(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- lifecycle ---------- */
/** A new game. All the dealing happens here, from rnd, so a seeded rnd gives everyone the same deal. */
export function setup(seats, rnd = Math.random, opts = {}) {
  const n = seats.length, T = opts.quick ? QUICK_TRUNKS : TRUNKS;
  const bag = shuffle(FULL.slice(), rnd);
  const trunks = Array.from({ length: T }, () => {
    const items = bag.splice(0, SLOTS);
    // who glimpsed which slot: 4 different slots, then round again (5 and 6 players overlap). Who shares a glimpse is
    // drawn anew for each trunk: a fixed pair would never know anything of its own, and win less often
    const order = shuffle([0, 1, 2, 3], rnd), who = Array.from({ length: n }, (_, i) => i), seen = Array(n);
    if (n > SLOTS) shuffle(who, rnd);
    who.forEach((seat, i) => { seen[seat] = order[i % SLOTS]; });
    return { items, seen, open: false };
  });
  const gavel = Math.floor(rnd() * n);
  const s = {
    n, quick: !!opts.quick, trunks, t: 0, call: 1,
    picks: Array(n).fill(null), first: null,
    coins: Array(n).fill(COINS), owned: Array.from({ length: n }, () => []), fees: Array(n).fill(0),
    gavel, over: false, log: [], logSeq: 0,
  };
  glog(s, { k: 'start', t: 0, p: gavel });
  autofill(s);
  return s;
}
export const isOver = s => !!s.over;
/** Every seat still to pick in this call (empty once the game is over). */
export const actors = s => (s.over ? [] : stillToPick(s.picks));
/** The first seat still to pick, for tools that step one seat at a time. */
export const actor = s => { const a = actors(s); return a.length ? a[0] : null; };

/** The bids a seat may make now: [low, high]. */
export function bidRange(s, seat) {
  const low = s.call === 2 && s.first ? s.first[seat] : 0;
  return [low, s.coins[seat]];
}

/** Score of one seat: coins, items, collection bonuses. Works on a state or a view (items are public once bought). */
export function scoreOf(s, seat) {
  const own = s.owned[seat], items = own.reduce((a, id) => a + valueOf(id), 0);
  const sets = COLLECTIONS.reduce((a, c) => a + setBonus(own.filter(id => id[0] === c).length), 0);
  return { coins: s.coins[seat], items, sets, total: s.coins[seat] + items + sets };
}
export const ranking = s => Array.from({ length: s.n }, (_, seat) => { const x = scoreOf(s, seat); return { seat, points: x.total, coins: x.coins, items: x.items, sets: x.sets }; })
  .sort((a, b) => b.points - a.points || b.coins - a.coins);

/** What one seat may see (you: a seat, or null for a watcher). Unopened trunks show only your own glimpse;
 *  nobody gets another seat's glimpse, another seat's pick in this call, or the order of the bag. */
export function view(s, you) {
  const me = Number.isInteger(you) && you >= 0 && you < s.n ? you : null;
  const v = JSON.parse(JSON.stringify(s));
  v.trunks = s.trunks.map(tr => (tr.open ? JSON.parse(JSON.stringify(tr)) : {
    open: false, mine: me === null ? null : { slot: tr.seen[me], id: tr.items[tr.seen[me]] },
  }));
  v.picks = hidePicks(s.picks, me);
  v.you = me; v.isView = true;
  v.left = unopened(s);
  return v;
}
/** A view for this seat: bots and hints get the whole state on the server, but read only what the seat may see. */
const asView = (s, seat) => (s.isView ? s : view(s, seat));
/** How many of each item are not yet out of a trunk (public: the bag minus every opened trunk). */
export function unopened(s) {
  if (s.left) return { ...s.left };
  const l = {}; FULL.forEach(id => { l[id] = (l[id] || 0) + 1; });
  s.trunks.forEach(tr => { if (tr.open) tr.items.forEach(id => { l[id]--; }); });
  return l;
}

/* ---------- moves ---------- */
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }

/** Seats with only one possible bid (no coins, or a first call that was all-in) bid it at once. */
function autofill(s) {
  while (!s.over) {
    s.picks.forEach((p, i) => { if (p === null) { const [lo, hi] = bidRange(s, i); if (lo === hi) s.picks[i] = lo; } });
    if (stillToPick(s.picks).length) return;
    resolve(s);
  }
}

/** Everyone has picked: show the bids, and after the last call sell the trunk. */
function resolve(s) {
  const bids = s.picks.slice(), tr = s.trunks[s.t];
  s.picks = Array(s.n).fill(null);
  if (s.call === 1) {
    s.first = bids; s.call = 2;
    glog(s, { k: 'first', t: s.t, bids });
    return;
  }
  const first = s.first, top = Math.max(...bids);
  let winner = null;
  if (top > 0) {
    const tied = bids.flatMap((b, i) => (b === top ? [i] : []));
    const best = Math.max(...tied.map(i => first[i]));
    const left = tied.filter(i => first[i] === best);
    winner = left.length === 1 ? left[0] : left.sort((a, b) => ((a - s.gavel + s.n) % s.n) - ((b - s.gavel + s.n) % s.n))[0];
  }
  // the opener's fee: the one top first-call bid (above 0), when that bidder does not win the trunk
  const fTop = Math.max(...first), fBy = first.flatMap((b, i) => (b === fTop ? [i] : []));
  const opener = fTop > 0 && fBy.length === 1 && fBy[0] !== winner ? fBy[0] : null;
  tr.open = true; tr.first = first; tr.last = bids; tr.winner = winner; tr.price = winner === null ? 0 : top; tr.opener = opener; tr.gavel = s.gavel;
  if (winner !== null) {
    s.coins[winner] -= top; s.owned[winner].push(...tr.items);
    glog(s, { k: 'sold', t: s.t, p: winner, price: top, value: tr.items.reduce((a, id) => a + valueOf(id), 0), tie: bids.filter(b => b === top).length > 1 });
  } else glog(s, { k: 'unsold', t: s.t });
  if (opener !== null) { s.coins[opener] += FEE; s.fees[opener] += FEE; glog(s, { k: 'fee', t: s.t, p: opener }); }
  s.first = null; s.call = 1; s.t++; s.gavel = (s.gavel + 1) % s.n;
  if (s.t >= s.trunks.length) { s.over = true; glog(s, { k: 'end' }); return; }
  glog(s, { k: 'next', t: s.t, p: s.gavel });
}

/** Moves: {bid: n}, a whole number of coins from your lowest allowed bid (0, or your first call) to all you have. */
export function applyMove(s, seat, m) {
  if (s.over) return 'The auction is over.';
  if (!actors(s).includes(seat)) return "It isn't your turn.";
  const b = m && m.bid;
  if (!Number.isInteger(b)) return 'Choose a bid.';
  const [lo, hi] = bidRange(s, seat);
  if (b > hi) return "You don't have that many coins.";
  if (b < lo) return 'Your last call cannot be lower than your first call.';
  s.picks[seat] = b;
  if (!stillToPick(s.picks).length) { resolve(s); autofill(s); }
  return null;
}
/** A stand-in for a seat that cannot move: the lowest bid it may make. */
export function pass(s) { const a = actor(s); if (a !== null) applyMove(s, a, { bid: bidRange(s, a)[0] }); }

/* ---------- bots and suggestions ----------
   Bots work from view(state, seat) only, so they never see another seat's glimpse or pick.
   Easy: values a trunk by its own glimpse plus the average item, bids loosely and never reads anyone.
   Medium: counts what is left, values collections, and reads the first-call bids roughly; bids a fair share of its value.
   Hard: reads every first-call bid as evidence about the item that player glimpsed (a Bayesian update over what is
   left, using how that player has bid before on trunks now opened), then picks the last call that earns the most
   against its model of everyone's bids. Its first call is mixed: honest, quiet with a good trunk, or now and then a
   bluff on a poor one to collect the opener's fee. */
const ALPHA = 0.4; // how much of a trunk's value a typical first call shows
const BLUFF = 0.2, QUIET = 0.25; // how often Hard bluffs a poor glimpse, and keeps quiet about a good one

/** Everything a bot needs, from what this seat can see. */
function readView(v, seat) {
  const left = { ...v.left };
  // my glimpses in trunks still to come are known to me, so they are not among the unknowns
  v.trunks.forEach(tr => { if (!tr.open && tr.mine) left[tr.mine.id]--; });
  const all = Object.values(left).reduce((a, x) => a + Math.max(0, x), 0) || 1;
  const own = v.owned[seat], count = c => own.filter(id => id[0] === c).length;
  /** What one more item is worth to me, counting the collection bonus it adds. */
  const worth = id => valueOf(id) + (kindOf(id) === 'set' ? setBonus(count(id[0]) + 1) - setBonus(count(id[0])) : 0);
  const pool = Object.entries(left).filter(([, x]) => x > 0).map(([id, x]) => ({ id, p: x / all }));
  const mu = pool.reduce((a, x) => a + x.p * valueOf(x.id), 0);     // the average unknown item, as anyone would value it
  const muMe = pool.reduce((a, x) => a + x.p * worth(x.id), 0);     // the average unknown item, to me
  return { left, pool, mu, muMe, worth, trunksLeft: v.trunks.filter(tr => !tr.open).length };
}

/** How seat j turns a glimpse into a first call, learned from opened trunks: slope a, and how often it's off the line. */
function profileOf(v, j, mu) {
  let sxy = 0.4 * 3 * 100, sxx = 3 * 100, off = 0.6, n = 2; // prior: a = 0.4, eps = 0.3
  for (const tr of v.trunks) {
    if (!tr.open || !tr.first) continue;
    const x = Math.max(1, valueOf(tr.items[tr.seen[j]]) + (SLOTS - 1) * mu), b = tr.first[j];
    sxy += x * b; sxx += x * x; n++;
    if (Math.abs(b - ALPHA * x) > 3.5) off++;
  }
  return { a: Math.min(1.2, Math.max(0.05, sxy / sxx)), eps: Math.min(0.7, Math.max(0.15, off / n)) };
}

const normPdf = (x, m, sd) => Math.exp(-0.5 * ((x - m) / sd) ** 2) / sd;
const normCdf = z => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };

/** What seat j probably glimpsed, given its first call b: a probability for each kind still unknown. */
function posterior(R, prof, b, coins, sd = 2.2) {
  const w = R.pool.map(({ id, p }) => {
    const pred = Math.min(coins, Math.max(0, prof.a * (valueOf(id) + (SLOTS - 1) * R.mu)));
    const like = prof.eps / (coins + 1) + (1 - prof.eps) * normPdf(b, pred, sd);
    return { id, p: p * like };
  });
  const z = w.reduce((a, x) => a + x.p, 0) || 1;
  return w.map(x => ({ id: x.id, p: x.p / z }));
}

/** My estimate of the current trunk's worth to me. level: 'easy' | 'medium' | 'hard'. */
function trunkValue(v, seat, R, level) {
  const tr = v.trunks[v.t], mine = tr.mine ? tr.mine.id : null, U = SLOTS - (mine ? 1 : 0);
  if (level === 'easy') return (mine ? valueOf(mine) : 0) + U * R.mu;
  let est = (mine ? R.worth(mine) : 0) + U * R.muMe;
  if (v.call !== 2 || !v.first) return est;
  const others = Array.from({ length: v.n }, (_, j) => j).filter(j => j !== seat);
  const shifts = others.map(j => {
    if (level === 'medium') { // a rough read: a first call well above the usual share means a good glimpse
      const usual = ALPHA * (R.mu * SLOTS);
      return Math.max(-4, Math.min(5, (v.first[j] - usual) * 0.5));
    }
    const post = posterior(R, profileOf(v, j, R.mu), v.first[j], v.coins[j]);
    return post.reduce((a, x) => a + x.p * R.worth(x.id), 0) - R.muMe;
  });
  // with more players than unknown slots, some glimpses overlap mine or each other: scale the evidence down
  const k = Math.min(1, U / Math.max(1, others.length));
  return est + k * shifts.reduce((a, x) => a + x, 0);
}

/** What each rival might bid in the last call: [mean, spread, floor, cap] for each other seat. */
/** How seat j turns what it saw into a last call, learned from opened trunks: share k of its value, spread sd. */
function lastCallsOf(v, j, mu) {
  let sxy = 0.72 * 300, sxx = 300, n = 0, res = 0;
  const seen = v.trunks.filter(tr => tr.open && tr.last);
  for (const tr of seen) { const x = Math.max(1, valueOf(tr.items[tr.seen[j]]) + (SLOTS - 1) * mu); sxy += x * tr.last[j]; sxx += x * x; }
  const k = Math.min(1.3, Math.max(0.3, sxy / sxx));
  for (const tr of seen) { const x = Math.max(1, valueOf(tr.items[tr.seen[j]]) + (SLOTS - 1) * mu); res += (tr.last[j] - k * x) ** 2; n++; }
  return { k, sd: Math.min(5, Math.max(1.8, Math.sqrt((res + 2.6 * 2.6 * 3) / (n + 3)))) };
}

function rivals(v, seat, R, level = 'hard') {
  return Array.from({ length: v.n }, (_, j) => j).filter(j => j !== seat).map(j => {
    let their = SLOTS * R.mu;
    if (v.call === 2 && v.first) {
      const post = posterior(R, profileOf(v, j, R.mu), v.first[j], v.coins[j]);
      their = post.reduce((a, x) => a + x.p * valueOf(x.id), 0) + (SLOTS - 1) * R.mu;
    }
    const floor = v.call === 2 && v.first ? v.first[j] : 0, how = level === 'hard' ? lastCallsOf(v, j, R.mu) : { k: 0.72, sd: 2.6 };
    return { j, m: Math.max(floor, how.k * their), sd: how.sd, floor, cap: v.coins[j], first: floor };
  });
}

/** Chance my bid b wins the trunk, against the rivals' modelled last calls (ties: first call, then the gavel). */
function winChance(v, seat, b, rv) {
  if (b <= 0) return 0;
  const myFirst = v.call === 2 && v.first ? v.first[seat] : b, order = j => (j - v.gavel + v.n) % v.n;
  let p = 1;
  for (const r of rv) {
    const below = b > r.cap ? 1 : b <= r.floor ? 0 : normCdf((b - 0.5 - r.m) / r.sd);
    const equal = b > r.cap || b < r.floor ? 0 : Math.max(0, normCdf((b + 0.5 - r.m) / r.sd) - normCdf((b - 0.5 - r.m) / r.sd)) + (b === r.floor ? normCdf((b - 0.5 - r.m) / r.sd) : 0);
    const tieWin = myFirst > r.first ? 1 : myFirst < r.first ? 0 : order(seat) < order(r.j) ? 1 : 0;
    p *= Math.min(1, below + equal * tieWin);
  }
  return p;
}

/** Hard plays the standings: behind the leader with few trunks left, a trunk is worth more than its items,
 *  because only buying can close the gap (scores are public: coins and bought items). */
function chase(v, seat) {
  const mine = scoreOf(v, seat).total, best = Math.max(...Array.from({ length: v.n }, (_, j) => (j === seat ? -Infinity : scoreOf(v, j).total)));
  const left = v.trunks.length - v.t, gap = best - mine;
  return gap > 0 ? Math.min(CHASE_CAP, gap / left) * CHASE : 0;
}
const CHASE = 0.6, CHASE_CAP = 8;

/** Every bid I may make now, valued from my seat's view, best first. */
function ranked(v, seat, level = 'hard') {
  // at a big table a player who never buys rarely wins: lean a little towards buying as seats are added
  const R = readView(v, seat), V = trunkValue(v, seat, R, level) + 0.5 * Math.max(0, v.n - 3) + (level === 'hard' ? chase(v, seat) : 0), [lo, hi] = [v.call === 2 && v.first ? v.first[seat] : 0, v.coins[seat]];
  const rv = rivals(v, seat, R, level), out = [];
  // coins kept for later trunks I have a good glimpse of are worth a little more than face value while trunks remain
  const later = v.trunks.slice(v.t + 1).filter(tr => tr.mine && R.worth(tr.mine.id) >= 5).length;
  const tight = later ? Math.max(0, 1 - (hi - 6 * later) / 10) * 0.15 : 0;
  if (v.call === 2) {
    const fTop = Math.max(...v.first), opener = v.first[seat] === fTop && fTop > 0 && v.first.filter(x => x === fTop).length === 1;
    for (let b = lo; b <= hi; b++) {
      const p = winChance(v, seat, b, rv);
      out.push({ m: { bid: b }, v: p * (V - b * (1 + tight)) + (opener ? (1 - p) * FEE : 0), p, V });
    }
  } else {
    // a first call commits me to at least that much, earns the fee if someone outbids me, and shows my hand
    for (let b = lo; b <= hi; b++) {
      const p = winChance(v, seat, b, rv.map(r => ({ ...r, m: 0.72 * SLOTS * R.mu + 0.15 * b }))); // nobody raises past it
      const fee = b > 0 ? FEE * (1 - p) * Math.min(1, b / (ALPHA * SLOTS * R.mu + 2)) * 0.8 : 0;
      const leak = V > 6 ? 0.18 * b * Math.min(1, (V - 6) / 8) : 0; // a big honest call invites raises
      out.push({ m: { bid: b }, v: p * (V - b) + fee - leak + 0.25, p, V });
    }
  }
  return out.sort((a, b) => b.v - a.v || a.m.bid - b.m.bid);
}

/** Every bid, scored from the mover's point of view, best first (bots and the hints use it). */
export function rankMoves(s, seat, rnd = Math.random, level = 'hard') {
  if (s.over) return [];
  return ranked(asView(s, seat), seat, level).map(({ m, v }) => ({ m, v }));
}

/** A bot's bid. level: 'easy' | 'medium' | 'hard' (the server passes it through web/games/levels.js). */
export function botMove(s, seat, rnd = Math.random, level = 'hard') {
  const v = asView(s, seat), [lo, hi] = [v.call === 2 && v.first ? v.first[seat] : 0, v.coins[seat]];
  const clamp = b => ({ bid: Math.max(lo, Math.min(hi, Math.round(b))) });
  const R = readView(v, seat), V = trunkValue(v, seat, R, level);
  if (level === 'easy') {
    if (v.call === 1) return clamp(rnd() < 0.5 ? 0 : V * (0.2 + rnd() * 0.4));
    return clamp(V * (0.6 + rnd() * 0.5));
  }
  if (level === 'medium') {
    if (v.call === 1) return clamp(V * (0.25 + rnd() * 0.15) - 0.5);
    return ranked(v, seat, 'medium')[0].m; // the best bid against its model of the table, from a rough read
  }
  // hard
  if (v.call === 1) {
    // its first call is the best one against its model of the table, mixed among near-best bids; but now and then a
    // bluff on a poor glimpse (to lure a raise and collect the opener's fee), or a quiet call on a good trunk
    const r = rnd(), mine = v.trunks[v.t].mine, poor = mine && R.worth(mine.id) <= 1;
    if (poor && V < SLOTS * R.mu && r < BLUFF) return clamp(Math.min(V + 2, 3 + rnd() * 3));
    if (V >= 11 && r < QUIET) return clamp(rnd() * 2);
  }
  const list = ranked(v, seat, 'hard'), best = list[0].v;
  const near = list.filter(x => x.v >= best - (v.call === 1 ? 0.8 : 0.25)); // mix among near-best bids
  return near[Math.floor(rnd() * near.length)].m;
}

/** Plain-English description of a bid, with what the mover can see. */
export function describe(s, seat, m) {
  const v = asView(s, seat), R = readView(v, seat), V = Math.round(trunkValue(v, seat, R, 'hard'));
  if (m.bid === 0) return v.call === 1 ? 'Bid 0 and give nothing away' : 'Bid 0 and let it go';
  return `Bid ${m.bid} (you value this trunk at about ${V})`;
}
/** Up to 3 suggested bids for a seat that still has to pick. */
export function suggest(s, seat) {
  if (!actors(s).includes(seat)) return [];
  const v = view(s, seat), seen = new Set();
  return ranked(v, seat, 'hard').filter(x => !seen.has(x.m.bid) && seen.add(x.m.bid)).slice(0, 3).map(({ m }) => ({ move: m, text: describe(v, seat, m) }));
}
