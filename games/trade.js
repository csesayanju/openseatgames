// Live trading between players, for any game where the player on turn may offer things for things to the whole table
// (Farholm; see docs/MAP.md, "Trading between players"). Pure code, shared by the server and the browser: it keeps
// the offer and the answers; the game says what a seat has and swaps the goods. The panel is in tradeview.js.
//
// A bundle is what changes hands: { kind: count } with whole numbers above 0, such as { wood: 2 } or { cash: 50 }. A
// one-of-a-kind thing (a property card) is a kind with count 1.
// An offer: { from, give, get, answers }. give and get are always seen from the player who made the offer. answers has
// one entry per seat: null (still to answer), 'yes', 'no', or a counter-offer { give, get } (again from the
// offerer's side). The offerer's own entry is 'from'.

/** A clean copy of a bundle, or null when it is empty or not a bundle of these kinds. */
export function bundle(b, kinds) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
  const out = {};
  for (const k of Object.keys(b)) {
    if (!kinds.includes(k) || !Number.isInteger(b[k]) || b[k] < 0 || b[k] > 9999) return null;
    if (b[k]) out[k] = b[k];
  }
  return Object.keys(out).length ? out : null;
}
export const sizeOf = b => Object.values(b).reduce((a, n) => a + n, 0);
/** Does a stock { kind: count } cover a bundle? */
export const covers = (stock, b) => Object.keys(b).every(k => (stock[k] || 0) >= b[k]);
export const sameBundle = (a, b) => sizeOf(a) === sizeOf(b) && Object.keys(a).every(k => a[k] === b[k]);
/** Take a bundle from one stock and put it in another (either may be null: the bank). */
export function handOver(from, to, b) { for (const k in b) { if (from) from[k] -= b[k]; if (to) to[k] = (to[k] || 0) + b[k]; } }

/** Why these two sides can't be an offer, or null: something on both sides, and never the same kind on both. */
export function badOffer(give, get) {
  if (!give || !get) return 'An offer needs something on both sides.';
  if (Object.keys(give).some(k => k in get)) return 'You can’t offer and ask for the same thing.';
  return null;
}
/** Put an offer on the table. `out`: seats that can't take part (they count as "no"). */
export const openOffer = (from, seats, give, get, out = []) =>
  ({ from, give, get, answers: Array.from({ length: seats }, (_, i) => (i === from ? 'from' : out.includes(i) ? 'no' : null)) });

/** The seats that still have to answer. */
export const toAnswer = o => (o ? o.answers.flatMap((a, i) => (a === null ? [i] : [])) : []);
/** Everyone on move while an offer is open: who still has to answer, then the offerer, who may take an answer or call
 *  it off at any moment. A bot offerer waits until everyone has answered, so people get their time to think. */
export const traders = (o, isBot) => { const w = toAnswer(o); return w.length && isBot(o.from) ? w : [...w, o.from]; };

/** Record a seat's answer: { a: 'yes' }, { a: 'no' } or { a: 'counter', give, get }, where a counter's give is what
 *  this seat would hand over and get what it wants back. `stock`: what this seat has. Returns an error text or null. */
export function answer(o, seat, m, stock, kinds) {
  if (o.answers[seat] !== null) return 'You have already answered this offer.';
  if (m.a === 'no') { o.answers[seat] = 'no'; return null; }
  if (m.a === 'yes') {
    if (!covers(stock, o.get)) return 'You don’t have what they are asking for.';
    o.answers[seat] = 'yes'; return null;
  }
  if (m.a !== 'counter') return 'Unknown move.';
  const give = bundle(m.give, kinds), get = bundle(m.get, kinds), bad = badOffer(give, get);
  if (bad) return bad;
  if (!covers(stock, give)) return 'You don’t have the goods you are offering.';
  // the same deal back is simply a yes
  o.answers[seat] = sameBundle(give, o.get) && sameBundle(get, o.give) ? 'yes' : { give: get, get: give };
  return null;
}
/** The deals on the table, from the offerer's side: [{ seat, give, get, counter }]. */
export const deals = o => o.answers.flatMap((a, seat) => (a === 'yes' ? [{ seat, give: o.give, get: o.get, counter: false }]
  : a && a.give ? [{ seat, give: a.give, get: a.get, counter: true }] : []));
