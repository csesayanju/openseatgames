// Tidemark rules engine. Pure ES module shared by the game server (authoritative)
// and the browser (for drawing). No DOM, no network.
//
// A floating market at dawn. Players buy goods off the boats on the river, then sell them
// at the pier or fill a buyer's order. Boats near the downstream end are cheaper, and the
// last one drifts away at the end of every round. Prices move: selling a good sinks its
// price and lifts the goods that have gone unsold longest, and each round opens with market
// news that shifts prices again. The next piece of news is public, so you can buy ahead of it.

export const meta = {
  id: 'tidemark',
  name: 'Tidemark',
  minPlayers: 2,
  maxPlayers: 4,
  bots: true,
  blurb: 'Buy low off the river boats, sell high at the pier. Every sale sinks that price, and the market news moves it again. Trade rice, mangoes, fish, tea and silk.',
  time: '15–25 min',
  times: { 2: '15 min', 3: '20 min', 4: '25 min' }, // roughly, by number of players (bots move at once, so less with bots)
  skins: ['bangla', 'desi'], // other looks for the same rules (see bangla.js)
};

export const GOODS = ['rice', 'mango', 'fish', 'tea', 'silk'];
export const GN = { rice: 'Rice', mango: 'Mangoes', fish: 'Fish', tea: 'Tea', silk: 'Silk' };
export const GN1 = { rice: 'rice', mango: 'mango', fish: 'fish', tea: 'tea', silk: 'silk' };
const COUNT = { rice: 16, mango: 14, fish: 12, tea: 11, silk: 9 };
export const START_PRICE = { rice: 2, mango: 3, fish: 4, tea: 5, silk: 6 };
export const MIN_PRICE = 1, MAX_PRICE = 10;
export const START_COINS = 10;
/** Later seats start with a few more coins (who starts each round also rotates). */
export const SEAT_COINS = 0;
export const HAND = 7, RIVER = 5, OPEN_ORDERS = 3;
/** Discount on a boat by berth: berth 0 is downstream and drifts away next. */
export const DISCOUNT = [2, 1, 0, 0, 0];
export const DOCK_PAY = 2;
/** Each unsold good is worth this much when the market closes. */
export const LEFTOVER = 1;
export const boatCost = (s, i) => Math.max(1, s.prices[s.river[i]] - (DISCOUNT[i] || 0));
export const setBonus = n => (n >= 5 ? 8 : n === 4 ? 5 : n === 3 ? 2 : 0);

const ORDER_LIST = [
  ['Harvest Feast', { rice: 2, mango: 1, fish: 1 }],
  ['Temple Offering', { mango: 2, tea: 1 }],
  ["Tailor's Bolt", { silk: 2, tea: 1 }],
  ["Fisher's Supper", { fish: 2, rice: 2 }],
  ["Monk's Pantry", { rice: 3, tea: 1 }],
  ['Village Wedding', { rice: 1, mango: 1, fish: 1, tea: 1, silk: 1 }],
  ["Merchant's Chest", { silk: 1, tea: 2 }],
  ['River Picnic', { mango: 2, fish: 1 }],
  ["Governor's Banquet", { fish: 2, tea: 1, silk: 1 }],
  ['Lantern Festival', { mango: 1, tea: 1, silk: 1 }],
  ["Sailor's Rations", { rice: 2, fish: 1 }],
  ['Tea Caravan', { tea: 2, mango: 1 }],
  ['Dowry Gift', { silk: 2, mango: 1 }],
  ['Night Kitchen', { fish: 1, mango: 1, rice: 1 }],
  ['Rice Barge', { rice: 4 }],
  ['Pearl Diver Party', { fish: 3, mango: 1 }],
];
// Market news: price shifts that open each round. Steps up and down always match, so the
// total of all prices stays the same.
const NEWS_LIST = [
  ['Monsoon floods the paddies', { rice: 2, fish: -2 }],
  ['A royal wedding is announced', { silk: 2, rice: -2 }],
  ['Blight in the upriver orchards', { mango: 2, tea: -2 }],
  ['Record catch at the reef', { fish: -2, mango: 2 }],
  ['Tea clippers held up by storms', { tea: 2, silk: -2 }],
  ['The silk road reopens', { silk: -2, fish: 2 }],
  ['Temple festival week', { mango: 1, rice: 1, tea: -1, silk: -1 }],
  ['Drought in the lowlands', { rice: 2, mango: -1, fish: -1 }],
  ['Fishing ban for the spawning season', { fish: 2, rice: -2 }],
  ['Bumper tea harvest', { tea: -2, rice: 1, mango: 1 }],
  ['A merchant fleet drops anchor', { silk: 1, tea: 1, rice: -1, fish: -1 }],
  ['Mango season peaks', { mango: -2, silk: 1, tea: 1 }],
  ['Calm waters, a quiet market', {}],
  ['Spice traders buy up the tea', { tea: 2, mango: -1, fish: -1 }],
];
export const NEWS = {};
NEWS_LIST.forEach(([name, shift], i) => { NEWS['n' + i] = { id: 'n' + i, name, shift }; });
/** Prices after a piece of news (pure). Each step up is paired with a step down. */
export function pricesAfterNews(prices, shift) {
  const pr = { ...prices };
  const ups = [], downs = [];
  for (const [g, d] of Object.entries(shift)) for (let i = 0; i < Math.abs(d); i++) (d > 0 ? ups : downs).push(g);
  for (let i = 0; i < Math.min(ups.length, downs.length); i++) {
    if (pr[ups[i]] < MAX_PRICE && pr[downs[i]] > MIN_PRICE) { pr[ups[i]]++; pr[downs[i]]--; }
  }
  return pr;
}

export const ORDERS = {};
ORDER_LIST.forEach(([name, need], i) => {
  const n = Object.values(need).reduce((a, b) => a + b, 0);
  const base = Object.entries(need).reduce((a, [g, k]) => a + START_PRICE[g] * k, 0);
  ORDERS['o' + i] = { id: 'o' + i, name, need, value: Math.round(base * 1.25) + n };
});

function shuffle(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- queries (work on full state and on views) ---------- */
export const handCount = p => GOODS.reduce((s, g) => s + p.hand[g], 0);
export const canFill = (p, o) => Object.entries(o.need).every(([g, k]) => p.hand[g] >= k);
export function ranking(s) {
  return s.players.map((q, i) => ({ seat: i, points: q.coins, orders: q.orders.length }))
    .sort((a, b) => b.points - a.points || b.orders - a.orders);
}
/** Coins for selling n of good g at the current price, including the set bonus. */
export const saleValue = (s, g, n) => n * s.prices[g] + setBonus(n);
/**
 * Prices after selling n of good g (pure). The sold good sinks by n (not below 1), and the
 * same number of steps go to the other goods, one each, starting with whichever has gone
 * unsold the longest. Buyers crave what the market hasn't seen in a while.
 */
export function pricesAfterSale(prices, idle, g, n) {
  const pr = { ...prices };
  const drop = Math.min(n, pr[g] - MIN_PRICE);
  pr[g] -= drop;
  const order = GOODS.filter(x => x !== g).sort((a, b) => idle[b] - idle[a] || GOODS.indexOf(b) - GOODS.indexOf(a));
  let left = drop;
  for (let pass = 0; left > 0 && pass < 3; pass++) for (const x of order) { if (left > 0 && pr[x] < MAX_PRICE) { pr[x]++; left--; } }
  return pr;
}

/* ---------- lifecycle ---------- */
export function setup(seats, rnd = Math.random) {
  const deck = shuffle(GOODS.flatMap(g => Array(COUNT[g]).fill(g)), rnd);
  const players = seats.map((sx, seatNo) => {
    const hand = Object.fromEntries(GOODS.map(g => [g, 0]));
    for (let i = 0; i < 3; i++) hand[deck.pop()]++;
    return { bot: !!sx.bot, hand, coins: START_COINS + seatNo * SEAT_COINS, orders: [] };
  });
  const orders = shuffle(Object.keys(ORDERS), rnd);
  return {
    players, deck, river: deck.splice(-RIVER), prices: { ...START_PRICE },
    idle: Object.fromEntries(GOODS.map(g => [g, 0])),
    orderDeck: orders, orders: orders.splice(-OPEN_ORDERS),
    newsDeck: shuffle(Object.keys(NEWS), rnd), news: null, drifted: 0,
    turn: 0, first: 0, round: 1, lastRound: false, over: false, log: [{ k: 'start', p: 0 }],
  };
}
export const actor = s => (s.over ? null : s.turn);
export const isOver = s => !!s.over;

/** What one seat may see: other hands become counts, decks become counts, only the next news shows. */
export function view(s, seat) {
  const v = JSON.parse(JSON.stringify(s));
  v.deckCount = s.deck.length; delete v.deck;
  v.orderDeckCount = s.orderDeck.length; delete v.orderDeck;
  v.nextNews = s.newsDeck.length ? s.newsDeck[s.newsDeck.length - 1] : null; delete v.newsDeck;
  v.players.forEach((p, i) => {
    p.cards = handCount(p);
    if (i !== seat && !s.over) p.hand = null;
  });
  return v;
}

/* ---------- moves ---------- */
// Each entry gets a running number (seq) so the website can tell which entries are new (for sounds).
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }

/**
 * Moves:
 *   {k:'take', idx:[i] | [i,j]}   buy one boat, or two boats carrying the same good
 *   {k:'work'}                    work the docks for a few coins
 *   {k:'sell', good, n}           sell n of one good at the pier
 *   {k:'fill', order}             fill an open order with goods from your hand
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The market has closed.';
  if (seat !== s.turn) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const p = s.players[seat];
  switch (m.k) {
    case 'take': {
      const idx = Array.isArray(m.idx) ? m.idx : [];
      if (idx.length < 1 || idx.length > 2 || new Set(idx).size !== idx.length || idx.some(i => !Number.isInteger(i) || !s.river[i])) return 'Pick one boat, or two boats with the same good.';
      const goods = idx.map(i => s.river[i]);
      if (goods.length === 2 && goods[0] !== goods[1]) return 'Two boats must carry the same good.';
      if (handCount(p) + goods.length > HAND) return `You can hold ${HAND} goods. Sell or fill an order first.`;
      const cost = idx.reduce((a, i) => a + boatCost(s, i), 0);
      if (cost > p.coins) return `That costs ${cost} coins and you have ${p.coins}.`;
      p.coins -= cost;
      goods.forEach(g => p.hand[g]++);
      [...idx].sort((a, b) => b - a).forEach(i => s.river.splice(i, 1));
      while (s.river.length < RIVER && s.deck.length) s.river.push(s.deck.pop());
      glog(s, { k: 'take', p: seat, g: goods[0], n: goods.length, c: cost });
      if (s.river.length < RIVER && !s.lastRound) { s.lastRound = true; glog(s, { k: 'last', p: seat }); }
      return endTurn(s);
    }
    case 'sell': {
      const g = m.good, n = m.n;
      if (!GOODS.includes(g) || !Number.isInteger(n) || n < 1) return 'Choose a good and how many to sell.';
      if (p.hand[g] < n) return `You only have ${p.hand[g]} ${GN1[g]}.`;
      const coins = saleValue(s, g, n);
      p.hand[g] -= n; p.coins += coins;
      const before = { ...s.prices };
      s.prices = pricesAfterSale(s.prices, s.idle, g, n);
      GOODS.forEach(x => { s.idle[x] = x === g ? 0 : s.idle[x] + 1; });
      const up = GOODS.filter(x => s.prices[x] > before[x]);
      glog(s, { k: 'sell', p: seat, g, n, c: coins, from: before[g], to: s.prices[g], up });
      return endTurn(s);
    }
    case 'work': {
      p.coins += DOCK_PAY;
      glog(s, { k: 'work', p: seat, c: DOCK_PAY });
      return endTurn(s);
    }
    case 'fill': {
      const i = s.orders.indexOf(m.order);
      if (i < 0) return 'That order is no longer open.';
      const o = ORDERS[m.order];
      if (!canFill(p, o)) return "You don't have the goods for that order.";
      for (const [g, k] of Object.entries(o.need)) p.hand[g] -= k;
      p.coins += o.value; p.orders.push(o.id);
      s.orders.splice(i, 1);
      if (s.orderDeck.length) s.orders.push(s.orderDeck.pop());
      glog(s, { k: 'fill', p: seat, o: o.id, c: o.value });
      if (!s.orders.length && !s.lastRound) { s.lastRound = true; glog(s, { k: 'last', p: seat }); }
      return endTurn(s);
    }
    default: return 'Unknown move.';
  }
}
function endTurn(s) {
  const n = s.players.length;
  s.turn = (s.turn + 1) % n;
  if (s.turn !== s.first) return null;
  // round over: the next round starts one seat further on, so nobody always gets first pick
  if (s.lastRound) {
    s.over = true;
    s.players.forEach(p => { const n = handCount(p); p.leftover = n * LEFTOVER; p.coins += p.leftover; });
    glog(s, { k: 'end', p: 0 });
    return null;
  }
  s.round++;
  s.first = (s.first + 1) % n; s.turn = s.first;
  // the current carries the downstream boat away
  if (s.river.length) {
    const g = s.river.shift();
    s.drifted++;
    while (s.river.length < RIVER && s.deck.length) s.river.push(s.deck.pop());
    glog(s, { k: 'drift', p: 0, g });
    if (s.river.length < RIVER) { s.lastRound = true; glog(s, { k: 'last', p: 0 }); }
  }
  // market news
  if (s.newsDeck.length) {
    const n = NEWS[s.newsDeck.pop()];
    const before = { ...s.prices };
    s.prices = pricesAfterNews(s.prices, n.shift);
    s.news = n.id;
    glog(s, { k: 'news', p: 0, n: n.id, ch: GOODS.filter(g => s.prices[g] !== before[g]).map(g => [g, s.prices[g] - before[g]]) });
  } else s.news = null;
  return null;
}
/** Skip a turn when the seat has no legal move. */
export function pass(s) { glog(s, { k: 'pass', p: s.turn }); endTurn(s); }

/* ---------- bot ---------- */
export function botMove(s, seat, rnd = Math.random) { return rankMoves(s, seat, rnd)[0].m; }

/** Plain-English description of a move, from the mover's point of view. */
export function describe(s, seat, m) {
  switch (m.k) {
    case 'take': { const g = s.river[m.idx[0]], c = m.idx.reduce((a, i) => a + boatCost(s, i), 0); const at = [...m.idx].sort((x, y) => x - y).map(i => i + 1);
      return `Buy ${m.idx.length} ${GN1[g]} (boat${at.length === 2 ? `s ${at[0]} and ${at[1]}` : ` ${at[0]}`}) for ${c} coin${c === 1 ? '' : 's'}`; }
    case 'sell': return `Sell ${m.n} ${GN1[m.good]} for ${saleValue(s, m.good, m.n)} coins`;
    case 'fill': return `Fill ${ORDERS[m.order].name} for ${ORDERS[m.order].value} coins`;
    case 'work': return `Work the docks for ${DOCK_PAY} coins`;
  }
  return '';
}
/** Up to 3 suggested moves for the seat whose turn it is, best first. */
export function suggest(s, seat) {
  const out = [], seen = new Set();
  for (const { m } of rankMoves(s, seat, () => 0.5)) {
    // Buying the same good in the same amount from different boats is one idea: keep only the best-ranked one.
    const key = m.k === 'take' ? `take:${s.river[m.idx[0]]}:${m.idx.length}` : JSON.stringify(m);
    if (seen.has(key)) continue; seen.add(key);
    if (applyMove(JSON.parse(JSON.stringify(s)), seat, m) !== null) continue;
    out.push({ move: m, text: describe(s, seat, m) });
    if (out.length === 3) break;
  }
  return out;
}

/** Every move the bot considers, scored, best first. */
export function rankMoves(s, seat, rnd = Math.random) {
  const p = s.players[seat];
  const held = handCount(p);
  const late = s.lastRound || s.deck.length <= 3;
  const next = s.newsDeck.length ? NEWS[s.newsDeck[s.newsDeck.length - 1]].shift : {};
  const idleRank = GOODS.slice().sort((a, b) => s.idle[b] - s.idle[a]);
  // What a good in hand is probably worth later: drifts toward the average, nudged by the coming news
  const est = g => s.prices[g] * 0.55 + 4 * 0.45 + (next[g] || 0) * 0.7 + (idleRank[0] === g ? 0.6 : idleRank[1] === g ? 0.3 : 0);
  const orderPull = g => s.orders.reduce((a, id) => {
    const o = ORDERS[id]; if (!o.need[g] || p.hand[g] >= o.need[g]) return a;
    const missing = Object.entries(o.need).reduce((m, [x, k]) => m + Math.max(0, k - p.hand[x]), 0);
    return a + 3 / (1 + missing);
  }, 0);

  const opts = [{ m: { k: 'work' }, v: DOCK_PAY - 1.5 + (p.coins < 3 ? 2 : 0) }];
  for (const id of s.orders) {
    const o = ORDERS[id]; if (!canFill(p, o)) continue;
    const worth = Object.entries(o.need).reduce((a, [g, k]) => a + k * (late ? LEFTOVER : est(g)), 0);
    opts.push({ m: { k: 'fill', order: id }, v: o.value - worth + 2 });
  }
  for (const g of GOODS) {
    const n = p.hand[g]; if (!n) continue;
    for (const k of new Set([n, Math.min(n, 3), 1])) {
      const keep = late ? LEFTOVER : est(g) + (next[g] || 0) * 0.3;
      let v = saleValue(s, g, k) - k * keep + (held >= HAND - 1 ? 2 : 0) + (late ? 3 : 0) - 0.5;
      opts.push({ m: { k: 'sell', good: g, n: k }, v });
    }
  }
  const room = HAND - held;
  if (room > 0) {
    s.river.forEach((g, i) => {
      const c = boatCost(s, i);
      const gain = (late ? LEFTOVER : est(g) + (p.hand[g] >= 2 ? 0.8 : p.hand[g] * 0.4)) + orderPull(g) - c + rnd() * 0.4;
      if (c <= p.coins) opts.push({ m: { k: 'take', idx: [i] }, v: gain });
      if (room >= 2) for (let j = i + 1; j < s.river.length; j++) {
        if (s.river[j] !== g) continue;
        const c2 = c + boatCost(s, j);
        if (c2 <= p.coins) opts.push({ m: { k: 'take', idx: [i, j] }, v: gain * 2 - (c2 - 2 * c) + 0.6 });
      }
    });
  }
  opts.sort((a, b) => b.v - a.v);
  return opts;
}
