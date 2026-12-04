// Tidemark rules engine. Pure ES module shared by the game server (authoritative)
// and the browser (for drawing). No DOM, no network.
//
// A floating market at dawn. Players take goods from the boats on the river, then
// sell them at the pier or fill a buyer's order. Prices move: selling a good sinks its
// price, and the same number of steps lifts the cheapest other goods. The sum of all
// prices never changes, so every sale reshapes the market for everyone else.

export const meta = {
  id: 'tidemark',
  name: 'Tidemark',
  minPlayers: 2,
  maxPlayers: 4,
  bots: true,
  blurb: 'Trade rice, mangoes, fish, tea and silk at a floating dawn market. Every sale sinks that price and lifts the others, so pick your moment.',
  time: '15–25 min',
};

export const GOODS = ['rice', 'mango', 'fish', 'tea', 'silk'];
export const GN = { rice: 'Rice', mango: 'Mangoes', fish: 'Fish', tea: 'Tea', silk: 'Silk' };
export const GN1 = { rice: 'rice', mango: 'mango', fish: 'fish', tea: 'tea', silk: 'silk' };
const COUNT = { rice: 13, mango: 11, fish: 10, tea: 9, silk: 7 };
export const START_PRICE = { rice: 2, mango: 3, fish: 4, tea: 5, silk: 6 };
export const MIN_PRICE = 1, MAX_PRICE = 10;
/** Later seats start with a few coins to make up for going later. */
export const SEAT_COINS = 2;
export const HAND = 7, RIVER = 5, OPEN_ORDERS = 3;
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
    return { bot: !!sx.bot, hand, coins: seatNo * SEAT_COINS, orders: [] };
  });
  const orders = shuffle(Object.keys(ORDERS), rnd);
  return {
    players, deck, river: deck.splice(-RIVER), prices: { ...START_PRICE },
    idle: Object.fromEntries(GOODS.map(g => [g, 0])),
    orderDeck: orders, orders: orders.splice(-OPEN_ORDERS),
    turn: 0, round: 1, lastRound: false, over: false, log: [{ k: 'start', p: 0 }],
  };
}
export const actor = s => (s.over ? null : s.turn);
export const isOver = s => !!s.over;

/** What one seat may see: other hands become counts, the deck becomes a count. */
export function view(s, seat) {
  const v = JSON.parse(JSON.stringify(s));
  v.deckCount = s.deck.length; delete v.deck;
  v.orderDeckCount = s.orderDeck.length; delete v.orderDeck;
  v.players.forEach((p, i) => {
    p.cards = handCount(p);
    if (i !== seat && !s.over) p.hand = null;
  });
  return v;
}

/* ---------- moves ---------- */
function glog(s, e) { s.log.unshift(e); s.log = s.log.slice(0, 40); }

/**
 * Moves:
 *   {k:'take', idx:[i] | [i,j]}   take one boat, or two boats carrying the same good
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
      goods.forEach(g => p.hand[g]++);
      [...idx].sort((a, b) => b - a).forEach(i => s.river.splice(i, 1));
      while (s.river.length < RIVER && s.deck.length) s.river.push(s.deck.pop());
      glog(s, { k: 'take', p: seat, g: goods[0], n: goods.length });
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
  s.turn = (s.turn + 1) % s.players.length;
  if (s.turn === 0) {
    if (s.lastRound) { s.over = true; glog(s, { k: 'end', p: 0 }); }
    else s.round++;
  }
  return null;
}
/** Skip a turn when the seat has no legal move. */
export function pass(s) { glog(s, { k: 'pass', p: s.turn }); endTurn(s); }

/* ---------- bot ---------- */
export function botMove(s, seat, rnd = Math.random) {
  const p = s.players[seat];
  const held = handCount(p);
  const late = s.lastRound || s.deck.length <= 4;
  // How much an order wants a good we might pick up
  const orderPull = g => s.orders.reduce((a, id) => {
    const o = ORDERS[id]; if (!o.need[g]) return a;
    const missing = Object.entries(o.need).reduce((m, [x, k]) => m + Math.max(0, k - p.hand[x]), 0);
    return a + (p.hand[g] < o.need[g] ? 3 / (1 + missing) : 0);
  }, 0);

  const opts = [];
  for (const id of s.orders) {
    const o = ORDERS[id]; if (!canFill(p, o)) continue;
    const cost = Object.entries(o.need).reduce((a, [g, k]) => a + k * s.prices[g], 0);
    opts.push({ m: { k: 'fill', order: id }, v: o.value - cost * 0.55 + 4 });
  }
  for (const g of GOODS) {
    const n = p.hand[g]; if (!n) continue;
    const val = saleValue(s, g, n);
    let v = val - (late ? 0 : 7) - (n === 1 && !late ? 4 : 0) + (held >= HAND - 1 ? 4 : 0);
    if (s.prices[g] >= 7) v += 3;
    opts.push({ m: { k: 'sell', good: g, n }, v });
  }
  const room = HAND - held;
  if (room > 0 && !late) {
    s.river.forEach((g, i) => {
      const unit = s.prices[g] * 0.55 + orderPull(g) + p.hand[g] * 0.6 + rnd() * 0.5;
      opts.push({ m: { k: 'take', idx: [i] }, v: unit });
      if (room >= 2) for (let j = i + 1; j < s.river.length; j++) if (s.river[j] === g) opts.push({ m: { k: 'take', idx: [i, j] }, v: unit * 2 + 0.8 });
    });
  } else if (room > 0) {
    // Last round: only grab goods we can still cash in this turn... we can't, so take nothing unless forced
    s.river.forEach((g, i) => opts.push({ m: { k: 'take', idx: [i] }, v: -5 }));
  }
  if (!opts.length) return { k: 'take', idx: [] }; // no legal move; the server passes
  opts.sort((a, b) => b.v - a.v);
  return opts[0].m;
}
