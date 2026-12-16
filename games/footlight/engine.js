// Footlight rules engine. Pure ES module shared by the game server (authoritative)
// and the browser (for drawing). No DOM, no network.
//
// Rival touring theatre companies of the 1890s build their troupe (a deck of cards) and drive
// their wagons round a ring of eight towns. Each town has a play waiting to be staged. Play
// your hand to pool Drama, Music, Dance and coin, then move, hire new performers from the
// market, and stage the play in your town if your talents meet what it needs. Plays earn fame.
// When the play deck runs out, or someone reaches 30 fame, the round plays out: most fame wins.

export const meta = {
  id: 'footlight',
  name: 'Footlight',
  minPlayers: 2,
  maxPlayers: 4,
  bots: true,
  blurb: 'Lead a touring theatre company round a ring of towns. Hire actors, musicians and dancers, then stage the right play in the right town before a rival troupe does.',
  time: '40–60 min',
  times: { 2: '40 min', 3: '50 min', 4: '60 min' }, quick: { 2: '25 min', 3: '30 min', 4: '40 min' }, // roughly, by number of players (bots move at once, so less with bots)
  skins: ['bangla', 'desi'],
};

export const TALENTS = ['drama', 'music', 'dance'];
export const TN = { drama: 'Drama', music: 'Music', dance: 'Dance' };
export const FADE = 6; // a play nobody stages for this many rounds comes off the bill
export const HAND = 5, FAME_GOAL = 30, MOVE_COST = 2, COMPETE = 1, MIN_DECK = 6, ROUND_LIMIT = 40;
export const QUICK_GOAL = 16, QUICK_LIMIT = 24; // quick game
/** Later seats start their first turn with a few coins, to make up for going later. */
export const HEAD_START = { 2: [0, 1], 3: [0, 1, 2], 4: [0, 1, 2, 3] };
export const REWARD_COIN = 2, FREE_CARD_MAX = 4;
export const TOWNS = ['Ashcombe', 'Pellbury', 'Saltmere', 'Wexley Cross', 'Thornhallow', 'Marrowdene', 'Gullwater', 'Brindle Hill'];
export const NTOWNS = TOWNS.length;

/**
 * Card kinds. drama/music/dance: talent; coin; draw: draw cards when played; retire: may retire
 * (remove from your company) a card from hand or discard; moves: extra free wagon steps;
 * fame: extra fame if you stage a play this turn; bonus: +1 Dance if you play another Dance card;
 * copy: copies the talent of the strongest other card you played this turn.
 */
export const CARDS = {
  hopeful: { name: 'Hopeful', cost: 0, coin: 1, start: 4 },
  actor: { name: 'Jobbing Actor', cost: 0, drama: 1, start: 3 },
  fiddler: { name: 'Fiddler', cost: 0, music: 1, start: 2 },
  stagehand: { name: 'Stagehand', cost: 0, coin: 1, draw: 1, start: 1 },
  trouper: { name: 'Old Trouper', cost: 2, drama: 1, retire: 1, n: 3 },
  tragedian: { name: 'Tragedian', cost: 3, drama: 2, n: 4 },
  cornet: { name: 'Cornet Player', cost: 3, music: 2, n: 4 },
  manager: { name: 'Manager', cost: 3, coin: 2, n: 3 },
  costumer: { name: 'Costume Maker', cost: 3, dance: 1, coin: 1, n: 3 },
  agent: { name: 'Advance Agent', cost: 3, coin: 1, moves: 2, n: 2 },
  acrobat: { name: 'Acrobat', cost: 3, drama: 1, dance: 1, n: 2 },
  dancer: { name: 'Dancer', cost: 4, dance: 2, bonus: 1, n: 4 },
  prompter: { name: 'Prompter', cost: 4, draw: 2, n: 3 },
  understudy: { name: 'Understudy', cost: 4, copy: 1, n: 3 },
  leading: { name: 'Leading Lady', cost: 5, drama: 3, n: 3 },
  soprano: { name: 'Soprano', cost: 5, music: 2, drama: 1, n: 2 },
  bandmaster: { name: 'Bandmaster', cost: 6, music: 3, coin: 1, n: 2 },
  idol: { name: 'Matinee Idol', cost: 7, drama: 3, fame: 2, n: 2 },
};
export const START_KINDS = Object.keys(CARDS).filter(k => CARDS[k].start);
export const MARKET_KINDS = Object.keys(CARDS).filter(k => CARDS[k].n);
export const MARKET = 6;
export const kindOf = id => String(id).split('#')[0];
export const card = id => CARDS[kindOf(id)];

/** Plays: [name, needs, fame, reward]. Reward: coin (+2 coins now), retire (retire a card), card (a free card costing 4 or less). */
const SHOW_LIST = [
  ['Box and Cox', { drama: 2 }, 3, 'coin'],
  ['Black-Eyed Susan', { drama: 1, music: 1 }, 3, 'coin'],
  ['Trial by Jury', { music: 2 }, 3, 'retire'],
  ['Maria Marten', { drama: 3 }, 4, 'coin'],
  ['Cinderella', { drama: 1, music: 1, dance: 2 }, 5, 'coin'],
  ['East Lynne', { drama: 4 }, 5, null],
  ['Uncle Tom\'s Cabin', { drama: 3, music: 1 }, 5, 'retire'],
  ['HMS Pinafore', { music: 3, dance: 1 }, 5, 'coin'],
  ['Our American Cousin', { drama: 3, dance: 1 }, 5, 'retire'],
  ['Giselle', { music: 1, dance: 3 }, 5, 'card'],
  ['The Pirates of Penzance', { drama: 1, music: 4 }, 6, null],
  ['The Lady of Lyons', { drama: 3, music: 2 }, 6, 'card'],
  ['The Corsican Brothers', { drama: 4, dance: 1 }, 6, 'card'],
  ['Lady Audley\'s Secret', { drama: 5 }, 6, 'retire'],
  ['The Black Crook', { music: 2, dance: 3 }, 6, null],
  ['Sweeney Todd', { drama: 4, music: 2 }, 7, null],
  ['The Mikado', { drama: 2, music: 4 }, 7, 'card'],
  ['Aladdin', { drama: 2, music: 2, dance: 2 }, 7, 'coin'],
  ['The Bells', { drama: 5 }, 7, null],
  ['Coppélia', { music: 3, dance: 3 }, 7, 'card'],
  ['The Octoroon', { drama: 4, music: 2, dance: 1 }, 8, null],
  ['Hamlet', { drama: 6, music: 1 }, 9, null],
];
export const SHOWS = {};
SHOW_LIST.forEach(([name, need, fame, reward], i) => { SHOWS['s' + i] = { id: 's' + i, name, need, fame, reward }; });
export const REWARD_TEXT = { coin: `+${REWARD_COIN} coins this turn`, retire: 'retire a card', card: `a free card costing ${FREE_CARD_MAX} or less` };

function shuffle(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// A seeded game (the weekly challenge) keeps its random state in the game itself (s.rng, a whole number), so every
// shuffle and draw during play follows from the deal and the moves, and everyone gets the same game. Unseeded games
// have no s.rng and keep using Math.random (or the rnd passed in).
const seedFrom = rnd => (rnd === Math.random ? undefined : Math.floor(rnd() * 4294967296) | 0);
function rngOf(s, rnd = Math.random) {
  if (typeof s.rng !== 'number') return rnd;
  return () => { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- queries (work on full state and on views) ---------- */
export const ringDist = (a, b) => { const d = Math.abs(a - b) % NTOWNS; return Math.min(d, NTOWNS - d); };
/** Coins it costs the player whose turn it is to drive from here to town `to`. */
export function moveCost(s, to) {
  const p = s.players[s.turn], d = ringDist(p.town, to), t = s.t, free = 1 + t.freeMoves;
  return MOVE_COST * (Math.max(0, t.steps + d - free) - Math.max(0, t.steps - free));
}
/** Talent pooled from the cards in play this turn. */
export function talents(play) {
  const ks = play.map(kindOf), out = { drama: 0, music: 0, dance: 0 };
  const dancers = ks.filter(k => CARDS[k].dance).length;
  let best = null, bestV = 0;
  for (const k of ks) {
    const c = CARDS[k];
    for (const t of TALENTS) out[t] += c[t] || 0;
    if (c.bonus && dancers >= 2) out.dance += c.bonus;
    const v = TALENTS.reduce((a, t) => a + (c[t] || 0), 0);
    if (!c.copy && v > bestV) { best = c; bestV = v; }
  }
  if (best) for (const k of ks) if (CARDS[k].copy) for (const t of TALENTS) out[t] += best[t] || 0;
  return out;
}
export const meets = (pool, need) => TALENTS.every(t => (pool[t] || 0) >= (need[t] || 0));
export const rivalsAt = (s, seat, town) => s.players.some((q, i) => i !== seat && q.town === town);
/** Coins needed to stage the play in `town` (the competition fee), or null if no play is there. */
export const stageFee = (s, seat, town) => (s.towns[town] ? (rivalsAt(s, seat, town) ? COMPETE : 0) : null);
export const cardsOwned = p => (p.deck ? p.deck.length : p.deckCount) + (p.hand ? p.hand.length : p.handCount) + (p.discard ? p.discard.length : p.discardCount) + p.play.length;
export function ranking(s) {
  return s.players.map((q, i) => ({ seat: i, points: q.fame, shows: q.shows.length, cards: cardsOwned(q) }))
    .sort((a, b) => b.points - a.points || b.shows - a.shows || a.cards - b.cards);
}
/** What the current player can do with a card: describe its effect in words. */
export function cardText(kind) {
  const c = CARDS[kind], bits = [];
  for (const t of TALENTS) if (c[t]) bits.push(`${TN[t]} ${c[t]}`);
  if (c.coin) bits.push(`+${c.coin} coin${c.coin === 1 ? '' : 's'}`);
  if (c.draw) bits.push(`draw ${c.draw} card${c.draw === 1 ? '' : 's'}`);
  if (c.bonus) bits.push('+1 Dance if you play another Dance card');
  if (c.copy) bits.push('copies the talent of your strongest other card in play');
  if (c.retire) bits.push('retire a card from your hand or discard pile');
  if (c.moves) bits.push(`${c.moves} more free wagon steps`);
  if (c.fame) bits.push(`+${c.fame} fame if you stage a play this turn`);
  return bits.join(', ');
}

/* ---------- lifecycle ---------- */
function freshTurn() { return { coin: 0, steps: 0, freeMoves: 0, retire: 0, freeCard: false, staged: false, fame: 0 }; }
export function setup(seats, rnd = Math.random, opts = {}) {
  const n = seats.length;
  const troupe = shuffle(MARKET_KINDS.flatMap(k => Array.from({ length: CARDS[k].n }, (_, i) => `${k}#${i}`)), rnd);
  const showDeck = shuffle(Object.keys(SHOWS), rnd);
  // the easiest plays start in the towns nearest the wagons, so everyone has an early chance
  const players = seats.map((sx, i) => {
    const deck = shuffle(START_KINDS.flatMap(k => Array.from({ length: CARDS[k].start }, (_, j) => `${k}#p${i}${j}`)), rnd);
    return { bot: !!sx.bot, deck, hand: deck.splice(-HAND), discard: [], play: [], town: Math.floor(i * NTOWNS / n), fame: 0, shows: [] };
  });
  const towns = Array(NTOWNS).fill(null), start = showDeck.splice(-NTOWNS);
  const size = id => TALENTS.reduce((a, t) => a + (SHOWS[id].need[t] || 0), 0);
  // swap the easiest plays in the deck for anything big dealt where a wagon starts
  players.forEach(p => {
    const easy = showDeck.map((id, i) => [id, i]).filter(([id]) => size(id) <= 2);
    const at = p.town;
    if (size(start[at]) > 3 && easy.length) { const [id, i] = easy[0]; showDeck[i] = start[at]; start[at] = id; }
  });
  start.forEach((id, i) => { towns[i] = id; });
  const s = {
    players, troupe, market: troupe.splice(-MARKET), trash: [],
    showDeck, towns, posted: Array(NTOWNS).fill(1), turn: 0, round: 1, last: false, over: false,
    t: freshTurn(), log: [], logSeq: 0, goal: opts.quick ? QUICK_GOAL : FAME_GOAL, limit: opts.quick ? QUICK_LIMIT : ROUND_LIMIT, quick: !!opts.quick,
  };
  glog(s, { k: 'start', p: 0 });
  { const seed = seedFrom(rnd); if (seed !== undefined) s.rng = seed; }
  return s;
}
export const actor = s => (s.over ? null : s.turn);
export const isOver = s => !!s.over;

/** What one seat may see: hands and discards of others become counts, every deck becomes a count. */
export function view(s, seat) {
  const v = clone(s);
  delete v.rng;
  v.troupeCount = s.troupe.length; delete v.troupe;
  v.showDeckCount = s.showDeck.length; delete v.showDeck;
  v.players.forEach((p, i) => {
    p.deckCount = p.deck.length; delete p.deck;
    p.handCount = p.hand.length; p.discardCount = p.discard.length;
    if (i !== seat) { p.hand = null; p.discard = null; }
  });
  return v;
}

/* ---------- moves ---------- */
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }
function draw(p, n, rnd) {
  for (let i = 0; i < n; i++) {
    if (!p.deck.length) { if (!p.discard.length) return; p.deck = shuffle(p.discard, rnd); p.discard = []; }
    p.hand.push(p.deck.pop());
  }
}
function playCard(s, p, id, rnd) {
  p.hand.splice(p.hand.indexOf(id), 1); p.play.push(id);
  const c = card(id);
  s.t.coin += c.coin || 0; s.t.retire += c.retire || 0; s.t.freeMoves += c.moves || 0; s.t.fame += c.fame || 0;
  if (c.draw) draw(p, c.draw, rnd);
}
function lastRound(s, why, seat) { if (!s.last) { s.last = true; glog(s, { k: 'last', p: seat, why, g: s.goal || FAME_GOAL }); } }

/**
 * Moves (several per turn, then end):
 *   {k:'play', id}      play one card from your hand
 *   {k:'playall'}       play every card in your hand (and any it draws)
 *   {k:'move', to}      drive your wagon to town `to` (first step each turn free, then 2 coins a step)
 *   {k:'buy', id}       hire a card from the market into your discard pile
 *   {k:'stage'}         stage the play in your town (once a turn)
 *   {k:'retire', id}    retire a card from your hand or discard pile (needs a retire from a card or play)
 *   {k:'end'}           end your turn: discard everything, draw 5
 */
export function applyMove(s, seat, m, rnd = Math.random) {
  if (s.over) return 'The festival is over.';
  if (seat !== s.turn) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  rnd = rngOf(s, rnd);
  const p = s.players[seat], t = s.t;
  switch (m.k) {
    case 'play': {
      if (!p.hand.includes(m.id)) return "That card isn't in your hand.";
      playCard(s, p, m.id, rnd);
      glog(s, { k: 'play', p: seat, c: [kindOf(m.id)] });
      return null;
    }
    case 'playall': {
      if (!p.hand.length) return 'Your hand is empty.';
      const played = [];
      for (let guard = 0; p.hand.length && guard < 60; guard++) { const id = p.hand[0]; played.push(kindOf(id)); playCard(s, p, id, rnd); }
      glog(s, { k: 'play', p: seat, c: played });
      return null;
    }
    case 'move': {
      const to = m.to;
      if (!Number.isInteger(to) || to < 0 || to >= NTOWNS) return 'Choose a town on the circuit.';
      if (to === p.town) return 'Your wagon is already there.';
      const c = moveCost(s, to), d = ringDist(p.town, to);
      if (c > t.coin) return `Driving there costs ${c} coins and you have ${t.coin}.`;
      t.coin -= c; t.steps += d; p.town = to;
      glog(s, { k: 'move', p: seat, to, c });
      return null;
    }
    case 'buy': {
      const i = s.market.indexOf(m.id);
      if (i < 0) return 'That card is no longer in the market.';
      const c = card(m.id), free = t.freeCard && c.cost <= FREE_CARD_MAX;
      if (!free && c.cost > t.coin) return `That costs ${c.cost} coins and you have ${t.coin}.`;
      if (free) t.freeCard = false; else t.coin -= c.cost;
      s.market.splice(i, 1); p.discard.push(m.id);
      if (s.troupe.length) s.market.push(s.troupe.pop());
      glog(s, { k: 'buy', p: seat, c: kindOf(m.id), cost: free ? 0 : c.cost });
      return null;
    }
    case 'stage': {
      if (t.staged) return 'You have already staged a play this turn.';
      const sh = SHOWS[s.towns[p.town]];
      if (!sh) return 'There is no play waiting in this town.';
      const pool = talents(p.play);
      if (!meets(pool, sh.need)) return `Your company can't stage ${sh.name} yet: ${needText(pool, sh.need)}.`;
      const fee = stageFee(s, seat, p.town);
      if (fee > t.coin) return `A rival troupe is in town: staging here costs ${fee} coin and you have ${t.coin}.`;
      t.coin -= fee; t.staged = true;
      const fame = sh.fame + t.fame;
      p.fame += fame; p.shows.push(sh.id);
      if (sh.reward === 'coin') t.coin += REWARD_COIN;
      if (sh.reward === 'retire') t.retire++;
      if (sh.reward === 'card') t.freeCard = true;
      s.towns[p.town] = s.showDeck.length ? s.showDeck.pop() : null; s.posted[p.town] = s.round;
      glog(s, { k: 'stage', p: seat, s: sh.id, town: p.town, fame, fee, next: s.towns[p.town] });
      if (!s.showDeck.length) lastRound(s, 'shows', seat);
      if (p.fame >= (s.goal || FAME_GOAL)) lastRound(s, 'fame', seat);
      return null;
    }
    case 'retire': {
      if (t.retire < 1) return 'You have no card to retire this turn.';
      const inHand = p.hand.includes(m.id), inDisc = p.discard.includes(m.id);
      if (!inHand && !inDisc) return 'You can only retire a card from your hand or discard pile.';
      if (cardsOwned(p) <= MIN_DECK) return `Your company must keep at least ${MIN_DECK} cards.`;
      const from = inHand ? p.hand : p.discard;
      from.splice(from.indexOf(m.id), 1); s.trash.push(m.id); t.retire--;
      glog(s, { k: 'retire', p: seat, c: kindOf(m.id) });
      return null;
    }
    case 'end': return endTurn(s, rnd);
    default: return 'Unknown move.';
  }
}
/** Text of what is missing for a play, e.g. "need 2 more Drama". */
export function needText(pool, need) {
  return 'need ' + TALENTS.filter(t => (need[t] || 0) > (pool[t] || 0)).map(t => `${need[t] - (pool[t] || 0)} more ${TN[t]}`).join(', ');
}
function endTurn(s, rnd) {
  const seat = s.turn, p = s.players[seat], n = s.players.length;
  p.discard.push(...p.hand, ...p.play); p.hand = []; p.play = [];
  draw(p, HAND, rnd);
  s.t = freshTurn();
  s.turn = (seat + 1) % n;
  if (s.turn !== 0) { if (s.round === 1) s.t.coin = HEAD_START[n][s.turn] || 0; return null; }
  if (s.last) {
    s.over = true;
    glog(s, { k: 'over', p: ranking(s)[0].seat });
    return null;
  }
  s.round++;
  // the card that has waited longest in the market leaves for the bottom of the troupe deck
  if (s.market.length && s.troupe.length) {
    const old = s.market.shift(); s.troupe.unshift(old); s.market.push(s.troupe.pop());
    glog(s, { k: 'rotate', p: 0, c: kindOf(old) });
  }
  // the play that has waited longest, if nobody staged it for FADE rounds, goes back under the play deck
  let old = -1;
  s.towns.forEach((id, i) => { if (id && s.round - s.posted[i] >= FADE && (old < 0 || s.posted[i] < s.posted[old])) old = i; });
  if (old >= 0 && s.showDeck.length) {
    const gone = s.towns[old]; s.showDeck.unshift(gone); s.towns[old] = s.showDeck.pop(); s.posted[old] = s.round;
    glog(s, { k: 'fade', p: 0, town: old, s: gone, next: s.towns[old] });
  }
  if (s.round >= (s.limit || ROUND_LIMIT)) lastRound(s, 'limit', 0);
  return null;
}
/** A stuck seat ends its turn. */
export function pass(s) { if (!s.over) endTurn(s, rngOf(s)); }

/* ---------- bot and suggestions ---------- */
const REWARD_VAL = { coin: 1.2, retire: 1.0, card: 1.6 };
/** Share of each talent the plays on the map ask for, plus a little so no talent is worthless. */
function demand(s) {
  const d = { drama: 0.5, music: 0.5, dance: 0.5 };
  s.towns.forEach(id => { if (id) for (const t of TALENTS) d[t] += SHOWS[id].need[t] || 0; });
  const sum = d.drama + d.music + d.dance;
  for (const t of TALENTS) d[t] /= sum;
  return d;
}
/** How much a card would help this seat's company (roughly in fame). */
export function cardValue(s, seat, kind) {
  const c = CARDS[kind], d = demand(s), p = s.players[seat];
  const owned = cardsOwned(p), maxFame = Math.max(...s.players.map(q => q.fame));
  let v = 0;
  for (const t of TALENTS) v += (c[t] || 0) * (0.55 + 2.4 * d[t]);
  if (c.bonus) v += 0.5;
  if (c.copy) v += 2.6;
  v += (c.coin || 0) * (s.round < 10 ? 0.9 : 0.6);
  v += (c.draw || 0) * (owned > 12 ? 1.2 : 0.8);
  v += (c.retire || 0) * (s.round < 10 ? 0.9 : 0.3);
  v += (c.moves || 0) * 0.35;
  v += (c.fame || 0) * 1.4;
  // late in the festival a new card may never be drawn
  if (s.last) v *= 0.15; else if (maxFame >= 22 || s.showDeck.length <= 3) v *= 0.55;
  return v;
}
/** Plays this seat could stage right now from the cards in play: [{town, cost, score}], best first. */
export function stageOptions(s, seat) {
  const p = s.players[seat], t = s.t;
  if (t.staged) return [];
  const pool = talents(p.play), out = [];
  for (let town = 0; town < NTOWNS; town++) {
    const sh = SHOWS[s.towns[town]]; if (!sh || !meets(pool, sh.need)) continue;
    const mc = town === p.town ? 0 : moveCost(s, town), fee = stageFee(s, seat, town), cost = mc + fee;
    if (cost > t.coin) continue;
    out.push({ town, cost, fame: sh.fame + t.fame, score: sh.fame + t.fame + (REWARD_VAL[sh.reward] || 0) - cost * 0.45 - (fee ? 0.2 : 0) });
  }
  return out.sort((a, b) => b.score - a.score);
}
function worstCard(s, seat) {
  const p = s.players[seat];
  const rank = id => { const k = kindOf(id); return k === 'hopeful' ? 0 : k === 'actor' ? 1 : k === 'fiddler' ? 2 : 9; };
  const pool = [...p.discard, ...p.hand].filter(id => rank(id) < 9).sort((a, b) => rank(a) - rank(b));
  return pool[0] || null;
}
/** The best market buy for this seat right now, or null. */
function bestBuy(s, seat) {
  const t = s.t; let best = null;
  for (const id of s.market) {
    const c = card(id), free = t.freeCard && c.cost <= FREE_CARD_MAX;
    if (!free && c.cost > t.coin) continue;
    const v = cardValue(s, seat, kindOf(id)) - (free ? 0 : c.cost * 0.12);
    if (v > 0.9 && (!best || v > best.v)) best = { id, v };
  }
  return best;
}
/** Where to park the wagon for next turn: one free step toward plays this company can likely meet. */
function parkTown(s, seat) {
  const p = s.players[seat];
  if (s.t.steps >= 1 + s.t.freeMoves) return null;
  const all = [...p.deck || [], ...p.hand || [], ...p.discard || [], ...p.play].map(kindOf);
  const avg = { drama: 0, music: 0, dance: 0 };
  for (const k of all) for (const t of TALENTS) avg[t] += (CARDS[k][t] || 0) / all.length;
  const hopes = town => {
    const sh = SHOWS[s.towns[town]]; if (!sh) return 0;
    const ok = TALENTS.every(t => (sh.need[t] || 0) <= avg[t] * HAND * 1.35 + 0.4);
    return ok ? sh.fame - (rivalsAt(s, seat, town) ? 0.8 : 0) : 0;
  };
  // the most promising play on the circuit, counting about a fame point lost per town of travel
  let goal = null;
  for (let town = 0; town < NTOWNS; town++) {
    const v = hopes(town) - 1.1 * Math.max(0, ringDist(p.town, town) - 1);
    if (v > 0 && (!goal || v > goal.v)) goal = { town, v };
  }
  if (!goal || ringDist(p.town, goal.town) <= 1) return null; // already within a free step of it
  const step = [(p.town + 1) % NTOWNS, (p.town + NTOWNS - 1) % NTOWNS].sort((a, b) => ringDist(a, goal.town) - ringDist(b, goal.town))[0];
  const c = moveCost(s, step);
  return c === 0 || (c <= s.t.coin && !bestBuy(s, seat)) ? step : null;
}
/** The bot's next step this turn. Plays everything, stages the best play it can reach, retires weak cards, hires, parks the wagon, ends. */
export function botMove(s, seat) {
  const p = s.players[seat], t = s.t;
  if (p.hand.length) return { k: 'playall' };
  const st = stageOptions(s, seat)[0];
  if (st) return st.town === p.town ? { k: 'stage' } : { k: 'move', to: st.town };
  if (t.retire > 0 && cardsOwned(p) > 9) { const w = worstCard(s, seat); if (w) return { k: 'retire', id: w }; }
  const b = bestBuy(s, seat); if (b) return { k: 'buy', id: b.id };
  const park = parkTown(s, seat); if (park !== null) return { k: 'move', to: park };
  return { k: 'end' };
}
/** Run a plan on a copy of the state: follow the bot, but stage at a chosen town (or not at all). */
function plan(s, seat, target) {
  const c = clone(s), steps = [];
  for (let guard = 0; guard < 30; guard++) {
    let m;
    const p = c.players[seat];
    if (p.hand.length) m = { k: 'playall' };
    else if (target !== null && !c.t.staged) m = p.town === target ? { k: 'stage' } : { k: 'move', to: target };
    else { m = botMove(target === null ? { ...c, t: { ...c.t, staged: true } } : c, seat); if (m.k === 'stage' || (m.k === 'move' && target === null && moveCost(c, m.to) > 0)) m = { k: 'end' }; }
    if (m.k === 'end') break;
    const before = clone(c);
    if (applyMove(c, seat, m, () => 0.5)) break;
    steps.push({ m, s: before });
  }
  return { steps, after: c };
}
/** Plain-English description of one step, from the mover's point of view. */
export function describe(s, seat, m) {
  const p = s.players[seat];
  switch (m.k) {
    case 'playall': return `Play all ${p.hand.length} cards`;
    case 'play': return `Play ${card(m.id).name}`;
    case 'move': { const c = moveCost(s, m.to); return `Drive to ${TOWNS[m.to]} (${c ? `${c} coins` : 'free'})`; }
    case 'stage': { const sh = SHOWS[s.towns[p.town]]; return `Stage ${sh.name} for ${sh.fame + s.t.fame} fame`; }
    case 'buy': { const c = card(m.id), free = s.t.freeCard && c.cost <= FREE_CARD_MAX; return `Hire ${c.name} (${free ? 'free' : `${c.cost} coins`})`; }
    case 'retire': return `Retire ${card(m.id).name}`;
    case 'end': return 'End your turn';
  }
  return '';
}
/** Up to 3 plans for the rest of this turn, best first. Each gives its first step as the move to play. */
/** The bot's move first, then other reasonable ones (staging elsewhere, other buys, ending the turn), for bot levels. */
export function rankMoves(s, seat) {
  const p = s.players[seat], t = s.t, out = [{ m: botMove(s, seat), v: Infinity }];
  if (p.hand.length) return out;
  const add = (m, v) => { if (!out.some(o => JSON.stringify(o.m) === JSON.stringify(m))) out.push({ m, v }); };
  stageOptions(s, seat).forEach((st, i) => add(st.town === p.town ? { k: 'stage' } : { k: 'move', to: st.town }, 5 - i));
  for (const id of s.market) {
    const c = card(id), free = t.freeCard && c.cost <= FREE_CARD_MAX;
    if (free || c.cost <= t.coin) add({ k: 'buy', id }, cardValue(s, seat, kindOf(id)) - (free ? 0 : c.cost * 0.12));
  }
  add({ k: 'end' }, 0);
  return out.sort((x, y) => y.v - x.v);
}

export function suggest(s, seat) {
  if (s.over || s.turn !== seat) return [];
  const p = s.players[seat];
  const drawers = p.hand.filter(id => card(id).draw);
  if (drawers.length) {
    const names = [...new Set(drawers.map(id => card(id).name))].join(', ');
    return [{ move: { k: 'playall' }, text: `Play all ${p.hand.length} cards first: your ${names} will draw more, then plan the rest` }];
  }
  let base = s, pre = [];
  if (p.hand.length) { base = clone(s); pre = [{ m: { k: 'playall' }, s }]; applyMove(base, seat, { k: 'playall' }, () => 0.5); }
  const targets = stageOptions(base, seat).slice(0, 2).map(o => o.town);
  const plans = [...targets, null].map(target => {
    const r = plan(base, seat, target), steps = [...pre, ...r.steps];
    const fame = r.after.players[seat].fame - p.fame;
    const buys = r.steps.filter(x => x.m.k === 'buy').reduce((a, x) => a + cardValue(base, seat, kindOf(x.m.id)), 0);
    return { steps, score: fame + buys * 0.5 };
  });
  const out = [], seen = new Set();
  for (const pl of plans.sort((a, b) => b.score - a.score)) {
    const text = pl.steps.length ? pl.steps.map(x => describe(x.s, seat, x.m)).join(' · ') + ' · End your turn' : 'End your turn';
    if (seen.has(text)) continue; seen.add(text);
    out.push({ move: pl.steps.length ? pl.steps[0].m : { k: 'end' }, text });
  }
  return out.slice(0, 3);
}
