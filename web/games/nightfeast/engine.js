// Nightfeast rules engine. Pure ES module shared by the game server (authoritative)
// and the browser (for drawing). No DOM, no network.
//
// A lantern-lit night market. On your turn take one dish from the market row (the stalls on the left
// are cheaper), serve a platter of 3 or more dishes from your hand, or rest for lanterns. A platter is
// either a feast (all one cuisine) or a sampler (all different cuisines). Three cravings are on show:
// the first platter to match one wins it. At the end of every round the oldest dish goes cold and
// leaves the market, and the next round opens one seat further on. When the pile runs out the round plays out, and unserved dishes cost a point each.

export const meta = {
  id: 'nightfeast',
  name: 'Nightfeast',
  minPlayers: 2,
  maxPlayers: 5,
  bots: true,
  blurb: 'Fill your hands at a lantern-lit night market, then serve platters: a feast of one cuisine or a sampler of many. Grab the cheap stalls, chase the cravings, and don’t get caught holding cold food.',
  time: '10–20 min',
  times: { 2: '10 min', 3: '15 min', 4: '15–20 min', 5: '20 min' }, // roughly, by number of players (bots move at once, so less with bots)
  skins: ['bangla', 'desi'], // other looks for the same rules (see bangla.js)
};

export const CUISINES = ['sweet', 'spicy', 'savoury', 'sour', 'drink'];
export const CN = { sweet: 'Sweet', spicy: 'Spicy', savoury: 'Savoury', sour: 'Sour', drink: 'Drinks' };
/** Cuisine as an adjective inside a sentence ("a Spicy feast", "a Drinks feast"). */
export const CA = { sweet: 'Sweet', spicy: 'Spicy', savoury: 'Savoury', sour: 'Sour', drink: 'Drinks' };

/** Dishes per cuisine: [value-1 dish, value-1 dish, value-2 dish, value-3 dish]. */
export const DISHES = {
  sweet: ['Churros', 'Mochi', 'Baklava', 'Kulfi'],
  spicy: ['Chilli Corn', 'Tteokbokki', 'Mapo Tofu', 'Jerk Chicken'],
  savoury: ['Dumplings', 'Empanadas', 'Takoyaki', 'Shawarma'],
  sour: ['Pickles', 'Green Mango', 'Ceviche', 'Tom Yum'],
  drink: ['Mint Tea', 'Ginger Beer', 'Horchata', 'Bubble Tea'],
};
/** The 60 cards: per cuisine six 1s (three of each 1-dish), four 2s and two 3s. */
export const CARDS = {};
{
  let n = 0;
  for (const cu of CUISINES) {
    const [a, b, two, three] = DISHES[cu];
    const add = (d, v, k) => { for (let i = 0; i < k; i++) CARDS['c' + n++] = { cu, v, d }; };
    add(a, 1, 3); add(b, 1, 3); add(two, 2, 4); add(three, 3, 2);
  }
}
export const ALL = Object.keys(CARDS);

export const START_HAND = 3, MARKET = 5, START_COINS = 3, MAX_COINS = 8, HAND = 8;
/** Lanterns to take the dish in each market stall, left to right. */
export const PRICES = [0, 0, 1, 1, 2];
export const REST = 2, SERVE_PAY = 2, CRAVING_PTS = 4, LEFTOVER = 1, OPEN_CRAVINGS = 3;
export const feastBonus = n => (n >= 5 ? 9 : n === 4 ? 5 : n === 3 ? 2 : 0);
export const samplerBonus = n => (n >= 5 ? 8 : n === 4 ? 4 : n === 3 ? 1 : 0);

/** Cravings: id → [patron, what they want]. Checked by cravingMet. */
export const CRAVINGS = {
  hot: ['The Fire-Eater', 'a Spicy feast'],
  sugar: ['The Lantern Children', 'a Sweet feast'],
  all5: ['The Travelling Critic', 'a sampler of all five'],
  wide: ['The Ferry Crew', 'a sampler of 4 or more'],
  big: ['The Wrestler', 'dishes worth 10 or more'],
  twin3: ['The Night Mayor', 'a platter with two 3s'],
  ones: ['The Students', 'a platter of only 1s'],
  feast5: ['The Wedding Party', 'a feast of 5 or more'],
};
export const CRAVING_IDS = Object.keys(CRAVINGS);

function shuffle(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- queries (work on full state and on views) ---------- */
/** 'feast', 'sampler', or null for a set of cards that isn't a platter. */
export function platterKind(cards) {
  if (!Array.isArray(cards) || cards.length < 3) return null;
  const cus = cards.map(c => CARDS[c].cu), k = new Set(cus).size;
  if (k === 1) return 'feast';
  if (k === cus.length) return 'sampler';
  return null;
}
/** Points for a platter's dishes (before cravings). */
export function platterPoints(cards) {
  const kind = platterKind(cards); if (!kind) return 0;
  const sum = cards.reduce((a, c) => a + CARDS[c].v, 0);
  return sum + (kind === 'feast' ? feastBonus(cards.length) : samplerBonus(cards.length));
}
export function cravingMet(id, cards) {
  const kind = platterKind(cards); if (!kind) return false;
  const vs = cards.map(c => CARDS[c].v), cu = CARDS[cards[0]].cu;
  switch (id) {
    case 'hot': return kind === 'feast' && cu === 'spicy';
    case 'sugar': return kind === 'feast' && cu === 'sweet';
    case 'all5': return kind === 'sampler' && cards.length === 5;
    case 'wide': return kind === 'sampler' && cards.length >= 4;
    case 'big': return vs.reduce((a, b) => a + b, 0) >= 10;
    case 'twin3': return vs.filter(v => v === 3).length >= 2;
    case 'ones': return vs.every(v => v === 1);
    case 'feast5': return kind === 'feast' && cards.length >= 5;
  }
  return false;
}
/** Open cravings this platter would win. */
export const cravingsFor = (s, cards) => s.cravings.filter(c => c.by === null && cravingMet(c.id, cards)).map(c => c.id);
export const handCount = p => (p.hand ? p.hand.length : p.cards);
export const price = i => PRICES[i];

export function ranking(s) {
  const rows = s.players.map((q, i) => ({ seat: i, points: q.score, cravings: q.won.length, cards: handCount(q), platters: q.platters.length }));
  rows.sort((a, b) => b.points - a.points || b.cravings - a.cravings || a.cards - b.cards || a.seat - b.seat);
  const top = rows[0];
  rows.forEach(r => { r.won = r.points === top.points && r.cravings === top.cravings && r.cards === top.cards; });
  return rows;
}

/* ---------- lifecycle ---------- */
export function setup(seats, rnd = Math.random) {
  const deck = shuffle(ALL.slice(), rnd);
  const players = seats.map(sx => ({ bot: !!sx.bot, hand: deck.splice(-START_HAND), coins: START_COINS, score: 0, platters: [], won: [] }));
  const pool = shuffle(CRAVING_IDS.slice(), rnd);
  return {
    players, deck, market: deck.splice(-MARKET), gone: [], served: 0,
    cravings: pool.slice(0, OPEN_CRAVINGS).map(id => ({ id, by: null })),
    turn: 0, first: 0, round: 1, lastRound: false, over: false, log: [{ k: 'start', p: 0, seq: 0 }], logSeq: 0,
  };
}
export const actor = s => (s.over ? null : s.turn);
export const isOver = s => !!s.over;

/** What one seat may see: other hands become counts, the pile becomes a count. */
export function view(s, seat) {
  const v = JSON.parse(JSON.stringify(s));
  v.deckCount = s.deck.length; delete v.deck;
  v.goneCount = s.gone.length;
  v.players.forEach((p, i) => {
    p.cards = p.hand.length;
    if (i !== seat && !s.over) p.hand = null;
  });
  return v;
}

/* ---------- moves ---------- */
// Each entry gets a running number (seq) so the website can tell which entries are new (for sounds).
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }

/**
 * Moves:
 *   {k:'take', slot}        take the dish in market stall `slot` (0–4), paying its price
 *   {k:'serve', cards:[…]}  serve 3+ cards from your hand as a feast or a sampler
 *   {k:'rest'}              take 2 lanterns (up to 8)
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The night market has closed.';
  if (seat !== s.turn) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const p = s.players[seat];
  switch (m.k) {
    case 'take': {
      const i = m.slot;
      if (!Number.isInteger(i) || i < 0 || i >= s.market.length) return 'Pick a dish from the market.';
      if (p.hand.length >= HAND) return `Your hands are full: you can carry ${HAND} dishes. Serve a platter first.`;
      const cost = PRICES[i];
      if (cost > p.coins) return `That dish costs ${cost} lanterns and you have ${p.coins}.`;
      const c = s.market[i];
      p.coins -= cost; p.hand.push(c);
      s.market.splice(i, 1);
      refill(s);
      glog(s, { k: 'take', p: seat, c, slot: i, cost });
      checkDeck(s, seat);
      return endTurn(s);
    }
    case 'serve': {
      const cards = m.cards;
      if (!Array.isArray(cards) || cards.length < 3) return 'Pick 3 or more dishes from your hand.';
      if (new Set(cards).size !== cards.length || cards.some(c => typeof c !== 'string' || !p.hand.includes(c))) return 'You can only serve dishes from your hand.';
      const kind = platterKind(cards);
      if (!kind) return 'A platter must be all one cuisine (a feast) or all different cuisines (a sampler).';
      const pts = platterPoints(cards), cr = cravingsFor(s, cards);
      p.hand = p.hand.filter(c => !cards.includes(c));
      const gain = Math.min(SERVE_PAY, MAX_COINS - p.coins);
      p.coins += gain;
      p.score += pts + cr.length * CRAVING_PTS;
      p.platters.push({ kind, cards: cards.slice(), pts });
      cr.forEach(id => { s.cravings.find(c => c.id === id).by = seat; p.won.push(id); });
      s.served += cards.length;
      glog(s, { k: 'serve', p: seat, kind, cards: cards.slice(), pts, cr, coins: gain });
      return endTurn(s);
    }
    case 'rest': {
      const gain = Math.min(REST, MAX_COINS - p.coins);
      p.coins += gain;
      glog(s, { k: 'rest', p: seat, c: gain });
      return endTurn(s);
    }
    default: return 'Unknown move.';
  }
}
function refill(s) { while (s.market.length < MARKET && s.deck.length) s.market.push(s.deck.pop()); }
function checkDeck(s, seat) { if (!s.deck.length && !s.lastRound) { s.lastRound = true; glog(s, { k: 'last', p: seat }); } }
function endTurn(s) {
  const n = s.players.length;
  s.turn = (s.turn + 1) % n;
  if (s.turn !== s.first) return null;
  // round over: everyone has had the same number of turns
  if (s.lastRound) {
    s.over = true;
    s.players.forEach(p => { p.leftover = p.hand.length * LEFTOVER; p.score -= p.leftover; });
    glog(s, { k: 'end', p: 0 });
    return null;
  }
  s.round++;
  // the next round opens one seat further on, so nobody always gets first pick
  s.first = (s.first + 1) % n; s.turn = s.first;
  // the oldest dish goes cold and leaves the market
  if (s.market.length) {
    const c = s.market.shift();
    s.gone.push(c);
    refill(s);
    glog(s, { k: 'cold', p: 0, c });
    checkDeck(s, 0);
  }
  return null;
}
/** Skip a turn (no seat is ever stuck: resting is always legal). */
export function pass(s) { if (s.over) return; glog(s, { k: 'pass', p: s.turn }); endTurn(s); }

/* ---------- bot ---------- */
const AVG = 1.67; // average card value
/** Every legal platter in a hand (at most 8 cards, so at most 219 subsets). */
export function platters(hand) {
  const out = [], n = hand.length;
  for (let mask = 0; mask < 1 << n; mask++) {
    let k = 0; for (let b = mask; b; b &= b - 1) k++;
    if (k < 3) continue;
    const cards = hand.filter((_, i) => mask >> i & 1);
    if (platterKind(cards)) out.push(cards);
  }
  return out;
}
/** Rough worth of a hand that hasn't been served yet, counting the platters it is building toward. */
function potential(s, hand, turnsLeft) {
  if (!hand.length) return 0;
  const open = s.cravings.filter(c => c.by === null).map(c => c.id);
  const reach = Math.min(1, turnsLeft / 4); // chance of still finishing a plan
  let bestPlan = -Infinity;
  for (const cu of CUISINES) {
    const mine = hand.filter(c => CARDS[c].cu === cu), n = mine.length, sum = mine.reduce((a, c) => a + CARDS[c].v, 0);
    let v;
    if (n >= 3) v = sum + feastBonus(n) + (n < 5 ? 1.2 * reach : 0);
    else v = (sum + (3 - n) * AVG + feastBonus(3)) * (n === 2 ? 0.55 : 0.2) * reach;
    if ((cu === 'spicy' && open.includes('hot')) || (cu === 'sweet' && open.includes('sugar'))) v += (n >= 3 ? 1 : n / 3 * reach) * CRAVING_PTS * 0.7;
    if (n >= 4 && open.includes('feast5')) v += CRAVING_PTS * 0.5 * reach;
    if (v > bestPlan) bestPlan = v;
  }
  const by = {}; hand.forEach(c => { const x = CARDS[c]; if (!by[x.cu] || x.v > CARDS[by[x.cu]].v) by[x.cu] = c; });
  const k = Object.keys(by).length, top = Object.values(by).reduce((a, c) => a + CARDS[c].v, 0);
  let sv;
  if (k >= 3) sv = top + samplerBonus(k) + (k < 5 ? 1.5 * reach : 0);
  else sv = (top + (3 - k) * AVG + samplerBonus(3)) * (k === 2 ? 0.45 : 0.15) * reach;
  if (open.includes('all5')) sv += (k / 5) ** 2 * CRAVING_PTS * (k === 5 ? 1 : reach * 0.8);
  if (open.includes('wide')) sv += Math.min(1, k / 4) ** 2 * CRAVING_PTS * (k >= 4 ? 1 : reach * 0.8);
  // the best plan, plus a little for spare cards, which might start the next platter
  return Math.max(bestPlan, sv) + Math.max(0, hand.length - 4) * 0.2 * reach - (reach < 0.5 ? hand.length * LEFTOVER * (1 - reach) : 0);
}
/** Turns this seat probably still gets (including this one). */
function turnsLeft(s) {
  if (s.lastRound) return 1;
  const n = s.players.length, perRound = 1 + n * 0.5; // cards that leave the pile in a round, roughly
  return Math.max(1, Math.ceil(s.deck.length / perRound));
}
function coinWorth(coins) { return coins <= 2 ? 0.7 : coins <= 5 ? 0.45 : 0.15; }

/** Every move the bot considers, scored, best first. */
export function rankMoves(s, seat, rnd = Math.random) {
  const p = s.players[seat], tl = turnsLeft(s);
  const base = potential(s, p.hand, tl - 1);
  const opts = [];
  const gainRest = Math.min(REST, MAX_COINS - p.coins);
  opts.push({ m: { k: 'rest' }, v: gainRest * coinWorth(p.coins) - 0.6 });
  if (p.hand.length < HAND) {
    s.market.forEach((c, i) => {
      const cost = PRICES[i]; if (cost > p.coins) return;
      const after = potential(s, [...p.hand, c], tl - 1);
      opts.push({ m: { k: 'take', slot: i }, v: after - base - cost * coinWorth(p.coins - cost) + rnd() * 0.3 });
    });
  }
  const seen = new Set();
  for (const cards of platters(p.hand)) {
    const key = cards.slice().sort().join(); if (seen.has(key)) continue; seen.add(key);
    const rest = p.hand.filter(c => !cards.includes(c));
    const now = platterPoints(cards) + cravingsFor(s, cards).length * CRAVING_PTS;
    const v = now + Math.min(SERVE_PAY, MAX_COINS - p.coins) * coinWorth(p.coins) + potential(s, rest, tl - 1) - base
      - (tl > 2 ? waitGain(s, p, cards) : 0);
    opts.push({ m: { k: 'serve', cards }, v });
  }
  opts.sort((a, b) => b.v - a.v);
  return opts;
}
/** How much better this platter could get by waiting a turn or two (a 3-feast that could become a 4 or 5). */
function waitGain(s, p, cards) {
  const kind = platterKind(cards), n = cards.length;
  if (n >= 5) return 0;
  if (kind === 'feast') {
    const cu = CARDS[cards[0]].cu, onShow = s.market.filter((c, i) => CARDS[c].cu === cu && PRICES[i] <= p.coins).length;
    if (!onShow || p.hand.length >= HAND) return 0;
    return (feastBonus(n + 1) - feastBonus(n) + AVG) * 0.45;
  }
  const have = new Set(cards.map(c => CARDS[c].cu));
  const onShow = s.market.filter((c, i) => !have.has(CARDS[c].cu) && PRICES[i] <= p.coins).length;
  if (!onShow || p.hand.length >= HAND) return 0;
  return (samplerBonus(n + 1) - samplerBonus(n) + AVG) * 0.4;
}
export function botMove(s, seat, rnd = Math.random) { return rankMoves(s, seat, rnd)[0].m; }

const dishOf = c => CARDS[c].d;
/** Plain-English description of a move, from the mover's point of view. */
export function describe(s, seat, m) {
  switch (m.k) {
    case 'take': { const c = s.market[m.slot], cost = PRICES[m.slot];
      return `Take ${dishOf(c)} (${CN[CARDS[c].cu]} ${CARDS[c].v}) ${cost ? `for ${cost} lantern${cost === 1 ? '' : 's'}` : 'for free'}`; }
    case 'serve': { const kind = platterKind(m.cards), cr = cravingsFor(s, m.cards), pts = platterPoints(m.cards);
      const what = kind === 'feast' ? `a ${CA[CARDS[m.cards[0]].cu]} feast of ${m.cards.length}` : `a sampler of ${m.cards.length}`;
      return `Serve ${what} for ${pts} points${cr.length ? `, plus ${cr.length === 1 ? 'a craving' : `${cr.length} cravings`} (+${cr.length * CRAVING_PTS})` : ''}`; }
    case 'rest': return `Rest and take ${Math.min(REST, MAX_COINS - s.players[seat].coins)} lanterns`;
  }
  return '';
}
/** Up to 3 suggested moves for the seat whose turn it is, best first. */
export function suggest(s, seat) {
  const out = [], seen = new Set();
  for (const { m } of rankMoves(s, seat, () => 0.5)) {
    const text = describe(s, seat, m);
    if (seen.has(text)) continue; seen.add(text);
    if (applyMove(JSON.parse(JSON.stringify(s)), seat, m)) continue;
    out.push({ move: m, text });
    if (out.length === 3) break;
  }
  return out;
}
