// Emberdeep rules engine. Pure ES module shared by the game server (authoritative)
// and the browser (for drawing). No DOM, no network.
//
// Push-your-luck mining. On your turn you dig into a shared cave deck one card at a time:
// gems go in your cart, cracks add up, timber shores the tunnel. Haul out to bank your cart,
// or dig deeper (from the 5th card on, every gem is worth 2 more). Four cracks and the tunnel caves in:
// the cart is lost. Lanterns let you peek at the next card. First to 60 ends the round; most wins.
//
// The cave deck is shared and only reshuffled when it runs out, so what's left in it is public
// (anyone can count the discards). Only the peeked card is secret, and only to the peeker.

export const meta = {
  id: 'emberdeep',
  name: 'Emberdeep',
  minPlayers: 2,
  maxPlayers: 5,
  bots: true,
  skins: ['bangla', 'desi'], // other looks for the same rules (see view.js, bangla.js)
  blurb: 'Dig deeper for brighter gems, but four cracks and the tunnel caves in. Haul out in time, peek with your lantern, and bank 60 first.',
  time: '10–20 min',
  times: { 2: '10 min', 3: '15 min', 4: '15–20 min', 5: '20 min' }, // roughly, by number of players (bots move at once, so less with bots)
};

export const GOAL = 60;          // banked gems that end the game (the round is finished)
export const CAVE_IN = 4;        // cracks in one dig that collapse the tunnel
export const DEEP = 5;           // from this card of a dig on, each gem is worth DEEP_BONUS more
export const DEEP_BONUS = 2;
export const LANTERNS = 3;       // peeks per player per game
export const TIMBER = 2;         // cracks a timber removes
// The cave: [kind, value, copies]
export const CAVE = [['gem', 1, 7], ['gem', 2, 6], ['gem', 3, 5], ['gem', 4, 4], ['gem', 5, 2], ['crack', 1, 7], ['crack', 2, 5], ['crack', 3, 3], ['timber', 0, 2]];
export const GEM_NAME = { 1: 'Quartz', 2: 'Amber', 3: 'Jade', 4: 'Sapphire', 5: 'Ruby' };
/** Card ids are 'g3', 'c2', 't0'. */
export const cardOf = id => ({ kind: { g: 'gem', c: 'crack', t: 'timber' }[id[0]], v: +id.slice(1) });
export const FULL = CAVE.flatMap(([k, v, n]) => Array(n).fill(k[0] + v));

function shuffle(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// A seeded game (the weekly challenge) keeps its random state in the game itself (s.rng, a whole number), so every
// shuffle and draw during play follows from the deal and the moves, and everyone gets the same game. Unseeded games
// have no s.rng and keep using Math.random (or the rnd passed in).
const seedFrom = rnd => (rnd === Math.random ? undefined : Math.floor(rnd() * 4294967296) | 0);
function rngOf(s, rnd = Math.random) {
  if (typeof s.rng !== 'number') return rnd;
  return () => { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ---------- queries ---------- */
/** Value of a dig's cart: gems, doubled from the DEEP-th card on. */
export function cartValue(cart) { return cart.reduce((a, id, i) => { const c = cardOf(id); return c.kind === 'gem' ? a + c.v + (i + 1 >= DEEP ? DEEP_BONUS : 0) : a; }, 0); }
/** Cracks in a dig, after timber. */
export function cracksOf(cart) { let n = 0; for (const id of cart) { const c = cardOf(id); if (c.kind === 'crack') n += c.v; else if (c.kind === 'timber') n = Math.max(0, n - TIMBER); } return n; }
/** Chance the next card caves the tunnel in, from what's left in the cave. */
export function caveInChance(left, cracks) {
  let bad = 0, all = 0;
  for (const [id, n] of Object.entries(left)) { all += n; const c = cardOf(id); if (c.kind === 'crack' && cracks + c.v >= CAVE_IN) bad += n; }
  return all ? bad / all : 0;
}
export const ranking = s => s.players.map((p, seat) => ({ seat, points: p.banked, best: p.best }))
  .sort((a, b) => b.points - a.points || b.best - a.best);

/* ---------- lifecycle ---------- */
export function setup(seats, rnd = Math.random) {
  const first = Math.floor(rnd() * seats.length);
  const s = {
    players: seats.map(sx => ({ bot: !!sx.bot, banked: 0, lanterns: LANTERNS, best: 0, digs: 0, caveins: 0 })),
    deck: shuffle(FULL.slice(), rnd), discard: [], cart: [], peek: null,
    first, turn: first, round: 1, lastRound: false, over: false,
    log: [{ k: 'start', p: first }],
  };
  { const seed = seedFrom(rnd); if (seed !== undefined) s.rng = seed; }
  return s;
}
export const actor = s => (s.over ? null : s.turn);
export const isOver = s => !!s.over;
/** Taking back a move (server/src/undo.js). */
export const undo = { never: ['peek'] }; // the lantern shows the next card

/** What one seat may see: the deck's order stays hidden; the peeked card only for the peeker. */
export function view(s, seat) {
  const v = JSON.parse(JSON.stringify(s));
  delete v.rng;
  v.deckCount = s.deck.length;
  v.left = {}; FULL.forEach(id => { v.left[id] = 0; }); s.deck.forEach(id => { v.left[id]++; });
  delete v.deck;
  v.peeked = !!s.peek;
  if (s.peek && seat !== s.turn) v.peek = null;
  return v;
}
/** Count what's left in the cave from a state or a view. */
export const leftOf = s => (s.left ? s.left : (() => { const l = {}; FULL.forEach(id => { l[id] = 0; }); s.deck.forEach(id => { l[id]++; }); return l; })());

/* ---------- moves ---------- */
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }

function draw(s, rnd = Math.random) {
  if (!s.deck.length) {
    s.deck = shuffle(s.discard.splice(0), rnd);
    glog(s, { k: 'reshuffle', n: s.deck.length });
  }
  return s.deck.pop();
}
function endTurn(s) {
  s.cart = []; s.peek = null;
  const n = s.players.length;
  if (s.players[s.turn].banked >= GOAL && !s.lastRound) { s.lastRound = true; glog(s, { k: 'last', p: s.turn }); }
  s.turn = (s.turn + 1) % n;
  if (s.turn === s.first) {
    if (s.lastRound) { s.over = true; glog(s, { k: 'end' }); return; }
    s.round++;
  }
}

/**
 * Moves: {k:'dig'} flip the next cave card · {k:'haul'} bank your cart (after at least one card)
 *        {k:'peek'} spend a lantern to see the next card (once per card)
 */
export function applyMove(s, seat, m, rnd = Math.random) {
  if (s.over) return 'The mine has closed.';
  rnd = rngOf(s, rnd);
  if (seat !== s.turn) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const p = s.players[seat];
  if (m.k === 'peek') {
    if (p.lanterns <= 0) return 'Your lantern is out of oil.';
    if (s.peek) return 'You can already see the next card.';
    if (!s.deck.length) { s.deck = shuffle(s.discard.splice(0), rnd); glog(s, { k: 'reshuffle', n: s.deck.length }); }
    p.lanterns--; s.peek = s.deck[s.deck.length - 1];
    glog(s, { k: 'peek', p: seat });
    return null;
  }
  if (m.k === 'haul') {
    if (!s.cart.length) return 'Dig at least once before hauling out.';
    const v = cartValue(s.cart);
    p.banked += v; p.best = Math.max(p.best, v); p.digs++;
    glog(s, { k: 'haul', p: seat, v, n: s.cart.length, total: p.banked });
    s.discard.push(...s.cart);
    endTurn(s);
    return null;
  }
  if (m.k === 'dig') {
    const id = draw(s, rnd);
    if (!id) return applyMove(s, seat, { k: 'haul' }, rnd); // the whole cave is in your cart
    s.peek = null;
    s.cart.push(id);
    const c = cardOf(id), cracks = cracksOf(s.cart), deep = s.cart.length >= DEEP;
    if (c.kind === 'crack' && cracks >= CAVE_IN) {
      const lost = cartValue(s.cart);
      p.caveins++; p.digs++;
      glog(s, { k: 'cavein', p: seat, id, lost, n: s.cart.length });
      s.discard.push(...s.cart);
      endTurn(s);
      return null;
    }
    glog(s, { k: 'dig', p: seat, id, deep: deep && c.kind === 'gem', cracks, n: s.cart.length });
    return null;
  }
  return 'Unknown move.';
}
export function pass(s) { glog(s, { k: 'pass', p: s.turn }); s.discard.push(...s.cart); endTurn(s); }

/* ---------- bots and suggestions ---------- */
/** Expected gain from one more dig (gems at this depth), and the chance it caves in. Uses only public info plus your own peek. */
export function digOdds(s, seat) {
  const cracks = cracksOf(s.cart), bonus = s.cart.length + 1 >= DEEP ? DEEP_BONUS : 0;
  if (s.peek && seat === s.turn) {
    const c = cardOf(s.peek), bust = c.kind === 'crack' && cracks + c.v >= CAVE_IN;
    return { p: bust ? 1 : 0, gain: c.kind === 'gem' ? c.v + bonus : 0, known: true };
  }
  const left = leftOf(s);
  let all = 0, gems = 0;
  for (const [id, n] of Object.entries(left)) { all += n; const c = cardOf(id); if (c.kind === 'gem') gems += c.v * n; }
  if (!all) { // deck empty: the discards come back
    const l2 = {}; s.discard.forEach(id => { l2[id] = (l2[id] || 0) + 1; });
    return digOddsFrom(l2, cracks, bonus);
  }
  return { p: caveInChance(left, cracks), gain: gemGain(left, bonus), known: false };
}
function digOddsFrom(left, cracks, bonus) {
  return { p: caveInChance(left, cracks), gain: gemGain(left, bonus), known: false };
}
/** Average gem value the next card adds (non-gems add nothing). */
function gemGain(left, bonus) {
  let all = 0, gems = 0; for (const [id, n] of Object.entries(left)) { all += n; const c = cardOf(id); if (c.kind === 'gem') gems += (c.v + bonus) * n; }
  return all ? gems / all : 0;
}

/** Every move, scored from the mover's point of view, best first. */
export function rankMoves(s, seat, rnd = Math.random) {
  const p = s.players[seat], cart = cartValue(s.cart), o = digOdds(s, seat);
  const lead = Math.max(...s.players.map((q, i) => (i === seat ? 0 : q.banked)));
  const need = GOAL - p.banked;
  // how bold to be: behind and late → bolder; ahead → safer
  let bold = 1;
  if (s.lastRound) bold = p.banked + cart > lead ? 0.3 : 3;
  else if (lead >= GOAL - 12 && lead > p.banked + cart) bold = 1.6;
  else if (p.banked > lead + 10) bold = 0.8;
  const opts = [];
  if (s.cart.length) {
    let v = cart;
    if (p.banked + cart >= GOAL && !s.lastRound) v += 6;
    if (s.lastRound && p.banked + cart > lead) v += 20;
    opts.push({ m: { k: 'haul' }, v });
  }
  // dig: lose the cart with chance p, otherwise gain the expected gem (and the option to keep going)
  const digV = (1 - o.p) * (cart + o.gain * bold + (s.cart.length >= 3 ? 0.6 : 1.4)) + (o.p ? 0 : 0.5) + rnd() * 0.2;
  opts.push({ m: { k: 'dig' }, v: o.known && o.p === 1 ? -5 : digV });
  if (p.lanterns > 0 && !s.peek && s.cart.length) {
    // a peek is worth it when the next card is a real gamble and the cart is worth protecting
    const risk = o.p * cart;
    const left = p.lanterns, turnsLeft = Math.max(1, need / 9);
    const v = Math.max(cart, digV) + risk * 0.8 - 1.2 - (left === 1 ? 1.5 : 0) - (turnsLeft > 4 ? 1 : 0);
    if (o.p > 0.08) opts.push({ m: { k: 'peek' }, v });
  }
  opts.sort((a, b) => b.v - a.v);
  return opts;
}
export function botMove(s, seat, rnd = Math.random) { return rankMoves(s, seat, rnd)[0].m; }

/** Plain-English description of a move, with the odds the mover can see. */
export function describe(s, seat, m) {
  const o = digOdds(s, seat), cart = cartValue(s.cart);
  if (m.k === 'haul') return `Haul out and bank ${cart} (total ${s.players[seat].banked + cart})`;
  if (m.k === 'peek') return `Light your lantern and peek at the next card (${s.players[seat].lanterns} left)`;
  if (o.known) return o.p ? 'Dig on (the next card caves the tunnel in!)' : `Dig on (the next card is safe${o.gain ? `: +${o.gain}` : ''})`;
  return `Dig on (${Math.round(o.p * 100)}% chance of a cave-in${s.cart.length + 1 >= DEEP ? `, gems +${DEEP_BONUS}` : ''})`;
}
/** Up to 3 suggested moves for the seat whose turn it is. */
export function suggest(s, seat) {
  return rankMoves(s, seat, () => 0.5).slice(0, 3).map(({ m }) => ({ move: m, text: describe(s, seat, m) }));
}
