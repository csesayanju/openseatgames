// Farholm rules engine. Pure ES module shared by the game server (authoritative) and the browser (for drawing).
// No DOM, no network.
//
// A windy northern island of 19 hexes. Two dice say which hexes pay their good to the villages and towns on their
// corners. Goods build roads, villages, towns and action cards, and everyone may trade. A 7 brings the gale: big
// hands lose half, and the gale shuts one hex and blows a card from one player to another. First to WIN points on
// their own turn wins.

import { bundle, sizeOf, covers, handOver, badOffer, openOffer, toAnswer, traders, answer, deals, sameBundle } from '../trade.js?v=my8tntzh';

export const meta = {
  id: 'farholm',
  name: 'Farholm',
  minPlayers: 2,
  maxPlayers: 4,
  bots: true,
  skins: ['bangla', 'desi'], // other looks for the same rules (see view.js, desi.js, bangla.js)
  blurb: 'Settle a windy northern island. The dice decide which land pays, so choose your corners well, trade with the whole table, and grow villages into towns. First to 10 points wins.',
  time: '20–45 min',
  times: { 2: '20 min', 3: '35 min', 4: '45 min' }, // roughly, by number of players
  quick: { 2: '12 min', 3: '20 min', 4: '25 min' }, // the quick game: to 7 points
};

export const WIN = 10, QUICK_WIN = 7;
export const GOODS = ['wood', 'turf', 'fish', 'grain', 'stone'];
export const GOOD_NAME = { wood: 'Timber', turf: 'Turf', fish: 'Fish', grain: 'Barley', stone: 'Stone' };
export const COST = { road: { wood: 1, turf: 1 }, village: { wood: 1, turf: 1, fish: 1, grain: 1 }, town: { grain: 2, stone: 3 }, card: { fish: 1, grain: 1, stone: 1 } };
export const PIECES = { road: 15, village: 5, town: 4 }; // what each player has to build with
export const BANK = 19;           // cards of each good
export const HAND_SAFE = 7;       // more than this when a 7 is rolled: lose half
export const ROAD_MIN = 5, GUARD_MIN = 3, TITLE_POINTS = 2;
export const OFFERS = 3;          // offers to the other players in one turn
export const RATE = 4, HARBOUR_RATE = 3, GOOD_RATE = 2, DUEL_RATE = 3; // bank rates; two-player games trade at DUEL_RATE
export const BANK_SHOWN = 5;      // the bank's stock is shown up to here ("5+"), so nobody can work out a hand from it

/** Action cards: how many of each there are. mark: a hidden point. */
export const CARDS = { watch: 14, mark: 5, crew: 2, wreck: 2, levy: 2 };
export const CARD_NAME = { watch: 'Storm Watch', mark: 'Landmark', crew: 'Road Crew', wreck: 'Washed Ashore', levy: 'Island Levy' };

/* ---------- the island: 19 hexes in rows of 3, 4, 3, 4, 3 and 2 ---------- */
const ROWS = [[3, 1], [4, 0], [3, 1], [4, 0], [3, 1], [2, 2]]; // hexes in a row, and how far in it starts (half hexes)
/** Hexes, corners and edges with whole-number places: x in half hex widths, y in quarter hex heights. */
export const HEXES = ROWS.flatMap(([n, o], r) => Array.from({ length: n }, (_, i) => ({ x: o + 2 * i, y: 3 * r })));
export const VERTS = [], EDGES = [];
{
  const at = new Map(), ed = new Map(), C = [[0, -2], [1, -1], [1, 1], [0, 2], [-1, 1], [-1, -1]];
  HEXES.forEach((h, hi) => {
    h.v = C.map(([dx, dy]) => {
      const k = `${h.x + dx},${h.y + dy}`;
      if (!at.has(k)) { at.set(k, VERTS.length); VERTS.push({ x: h.x + dx, y: h.y + dy, h: [], e: [], n: [] }); }
      const v = at.get(k); VERTS[v].h.push(hi); return v;
    });
    h.v.forEach((a, i) => {
      const b = h.v[(i + 1) % 6], k = a < b ? `${a},${b}` : `${b},${a}`;
      if (!ed.has(k)) { ed.set(k, EDGES.length); EDGES.push({ a: Math.min(a, b), b: Math.max(a, b), h: [] }); }
      EDGES[ed.get(k)].h.push(hi);
    });
  });
  EDGES.forEach((e, i) => { VERTS[e.a].e.push(i); VERTS[e.b].e.push(i); VERTS[e.a].n.push(e.b); VERTS[e.b].n.push(e.a); });
}
export const NEXT = HEXES.map((h, i) => HEXES.flatMap((o, j) => (i !== j && h.v.filter(v => o.v.includes(v)).length === 2 ? [j] : []))); // hexes side by side
/** The shore edges, in order round the island. */
export const SHORE = (() => {
  const open = EDGES.flatMap((e, i) => (e.h.length === 1 ? [i] : [])), out = [open[0]];
  let v = EDGES[open[0]].b;
  while (out.length < open.length) { const e = open.find(x => !out.includes(x) && (EDGES[x].a === v || EDGES[x].b === v)); out.push(e); v = EDGES[e].a === v ? EDGES[e].b : EDGES[e].a; }
  return out;
})();
const LAND = { wood: 4, fish: 4, grain: 4, turf: 3, stone: 3, bare: 1 };
const NUMBERS = [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12];
const HARBOURS = ['any', 'any', 'any', ...GOODS]; // three that take anything 3 for 1, one for each good at 2 for 1
/** How many of the 36 rolls of two dice give a number. */
export const pips = n => (n ? 6 - Math.abs(7 - n) : 0);

/* ---------- lifecycle ---------- */
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** The next random number of this game, from the seed kept in the state (never shown: see view). */
function rand(s) { s.seed = (s.seed + 0x6D2B79F5) | 0; let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const none = () => ({ wood: 0, turf: 0, fish: 0, grain: 0, stone: 0 });

/** Number tokens with the 6s and 8s apart, and no two equal numbers side by side. */
function deal(land, rnd) {
  const spots = land.flatMap((l, i) => (l === 'bare' ? [] : [i])), hot = n => n === 6 || n === 8;
  for (;;) {
    const num = Array(19).fill(0), left = shuffle(NUMBERS.slice(), rnd);
    spots.forEach((h, i) => { num[h] = left[i]; });
    if (NEXT.every((ns, h) => ns.every(j => !num[h] || !num[j] || (num[h] !== num[j] && !(hot(num[h]) && hot(num[j])))))) return num;
  }
}
export function setup(seats, rnd = Math.random, opts = {}) {
  const n = seats.length, quick = !!(opts && opts.quick);
  const land = shuffle(Object.entries(LAND).flatMap(([k, c]) => Array(c).fill(k)), rnd), num = deal(land, rnd);
  // harbours: evenly round the shore from a random start, never sharing a corner
  const from = Math.floor(rnd() * SHORE.length), kinds = shuffle(HARBOURS.slice(), rnd);
  const harbours = kinds.map((k, i) => ({ e: SHORE[(from + Math.floor(i * SHORE.length / kinds.length)) % SHORE.length], k }));
  const first = Math.floor(rnd() * n), order = Array.from({ length: n }, (_, i) => (first + i) % n);
  const s = {
    land, num, harbours, gale: land.indexOf('bare'), corners: Array(VERTS.length).fill(null), roads: Array(EDGES.length).fill(null),
    win: quick ? QUICK_WIN : WIN, quick, first, start: [...order, ...order.slice().reverse()], turn: first, round: 0, phase: 'start', dice: null, gains: null,
    players: seats.map(x => ({ bot: !!x.bot, goods: none(), cards: [], watch: 0 })),
    bank: Object.fromEntries(GOODS.map(g => [g, BANK])),
    deck: shuffle(Object.entries(CARDS).flatMap(([k, c]) => Array(c).fill(k)), rnd),
    longest: null, guard: null, free: 0, played: false, offers: 0, offer: null, lose: null, turns: 0, over: false, winner: null,
    log: [], logSeq: 0, seed: Math.floor(rnd() * 4294967296) | 0,
  };
  glog(s, { k: 'begin', p: first });
  return s;
}
export const isOver = s => !!s.over;
/** Taking back a move (server/src/undo.js). */
export const undo = { never: ['play', 'gale'], ignore: ['bank', 'tried'] }; // a levy that finds nothing still tells you so
/** Everyone who may move now: usually the player on turn; everyone who must lose cards on a 7; everyone an offer waits for. */
export function actors(s) {
  if (s.over) return [];
  if (s.phase === 'lose') return s.lose.flatMap((x, i) => (Number.isInteger(x) && x > 0 ? [i] : []));
  if (s.offer) return traders(s.offer, i => s.players[i].bot);
  return [s.turn];
}
/** The first of them, for tools that step one seat at a time. */
export const actor = s => { const a = actors(s); return a.length ? a[0] : null; };

/** What one seat (null: a watcher) may see. Hands, action cards and what was lost or blown away stay hidden: others see
 *  counts only. The deck, the dice to come (the seed) and the exact stock of the bank are never sent. */
export function view(s, you) {
  const v = JSON.parse(JSON.stringify(s)), me = Number.isInteger(you) ? you : -1;
  delete v.seed; v.deckCount = s.deck.length; delete v.deck; delete v.tried;
  v.oneByOne = s.phase !== 'lose';
  v.bank = Object.fromEntries(GOODS.map(g => [g, Math.min(BANK_SHOWN, s.bank[g])]));
  v.players.forEach((p, i) => {
    p.hand = sizeOf(s.players[i].goods); p.cardCount = p.cards.length;
    if (i !== me) { delete p.goods; delete p.cards; }
    if (s.over) p.marks = marks(s.players[i]);
  });
  v.log = v.log.map(e => { if (e.only) { if (!e.only.includes(me)) delete e.g; delete e.only; } return e; });
  return v;
}

/* ---------- queries (work on full state and on views) ---------- */
const marks = p => p.cards.filter(c => c.c === 'mark').length;
export const count = (s, i, level) => s.corners.reduce((a, c) => a + (c && c[0] === i && c[1] === level ? 1 : 0), 0);
export const roadsOf = (s, i) => s.roads.reduce((a, r) => a + (r === i ? 1 : 0), 0);
/** Points everyone can see. */
export const openPoints = (s, i) => s.corners.reduce((a, c) => a + (c && c[0] === i ? c[1] : 0), 0) + (s.longest === i ? TITLE_POINTS : 0) + (s.guard === i ? TITLE_POINTS : 0);
/** Points with the hidden Landmarks (only for a seat whose cards you can see). */
export const points = (s, i) => openPoints(s, i) + (s.players[i].cards ? marks(s.players[i]) : s.players[i].marks || 0);
/** What the bank asks from this seat for one card, per good. */
export function rates(s, i) {
  const base = s.players.length === 2 ? DUEL_RATE : RATE, out = Object.fromEntries(GOODS.map(g => [g, base]));
  for (const h of s.harbours) {
    const e = EDGES[h.e], mine = v => s.corners[v] && s.corners[v][0] === i;
    if (!mine(e.a) && !mine(e.b)) continue;
    if (h.k === 'any') GOODS.forEach(g => { out[g] = Math.min(out[g], HARBOUR_RATE); }); else out[h.k] = GOOD_RATE;
  }
  return out;
}
/** The longest unbroken road of a seat: no edge twice, and another player's building breaks it. */
export function roadLength(s, i) {
  const used = new Set(); let best = 0;
  const walk = (v, n) => {
    if (n > best) best = n;
    if (n && s.corners[v] && s.corners[v][0] !== i) return;
    for (const e of VERTS[v].e) if (s.roads[e] === i && !used.has(e)) { used.add(e); walk(EDGES[e].a === v ? EDGES[e].b : EDGES[e].a, n + 1); used.delete(e); }
  };
  const ends = new Set(); s.roads.forEach((r, e) => { if (r === i) { ends.add(EDGES[e].a); ends.add(EDGES[e].b); } });
  for (const v of ends) walk(v, 0);
  return best;
}
/** Can this seat build on this edge: free, and joined to its own road or building (not through another player's)? */
export function roadFits(s, i, e) {
  if (s.roads[e] !== null) return false;
  return [EDGES[e].a, EDGES[e].b].some(v => { const c = s.corners[v]; return c ? c[0] === i : VERTS[v].e.some(x => s.roads[x] === i); });
}
/** An empty corner with no building next door. */
export const cornerFree = (s, v) => !s.corners[v] && VERTS[v].n.every(x => !s.corners[x]);
/** Where a seat may build now, whatever it holds: { road, village, town } as lists. */
export function spots(s, i, kind) {
  if (s.phase === 'start') return kind === 'village' ? VERTS.flatMap((_, v) => (cornerFree(s, v) ? [v] : [])) : [];
  if (kind === 'road') return roadsOf(s, i) >= PIECES.road ? [] : EDGES.flatMap((_, e) => (roadFits(s, i, e) ? [e] : []));
  if (kind === 'village') return count(s, i, 1) >= PIECES.village ? [] : VERTS.flatMap((c, v) => (cornerFree(s, v) && c.e.some(e => s.roads[e] === i) ? [v] : []));
  return count(s, i, 2) >= PIECES.town ? [] : s.corners.flatMap((c, v) => (c && c[0] === i && c[1] === 1 ? [v] : []));
}
/** Who the gale can take a card from on a hex: the others with a building there and a card in hand. */
export const victims = (s, i, h) => [...new Set(HEXES[h].v.flatMap(v => (s.corners[v] && s.corners[v][0] !== i ? [s.corners[v][0]] : [])))]
  .filter(q => (s.players[q].goods ? sizeOf(s.players[q].goods) : s.players[q].hand) > 0).sort((a, b) => a - b);
/** Is a card in hand playable this turn (a card bought this turn has to wait)? */
export const playable = (s, i, c) => c !== 'mark' && !s.played && s.players[i].cards.some(x => x.c === c && x.t < s.turns);
/** First by winning, then points, towns and roads. */
export const ranking = s => s.players.map((_, seat) => ({ seat, points: points(s, seat), villages: count(s, seat, 1), towns: count(s, seat, 2), marks: marks(s.players[seat]), road: s.longest === seat, guard: s.guard === seat }))
  .sort((a, b) => (b.seat === s.winner) - (a.seat === s.winner) || b.points - a.points || b.towns - a.towns || b.villages - a.villages);

/* ---------- moves ---------- */
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }
const sig = o => JSON.stringify([o.give, o.get]); // to tell a repeated offer
const whole = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
function pay(s, i, cost) { handOver(s.players[i].goods, s.bank, cost); }

/**
 * Moves: {k:'start', v, e}          a starting village and the road beside it
 *        {k:'roll'}                 roll the dice
 *        {k:'lose', g}              on a 7: the cards you give up, {good: count}
 *        {k:'gale', h, q}           move the gale to hex h and take a card from seat q (null when nobody is there)
 *        {k:'road', e} {k:'village', v} {k:'town', v} {k:'buy'}   build, or buy an action card
 *        {k:'play', c, ...}         c 'watch' with h and q; 'crew' (two free roads); 'wreck' with get (two goods); 'levy' with g
 *        {k:'bank', give, get}      trade with the bank at your rates
 *        {k:'offer', give, get}     offer a trade to everyone; {k:'answer', a:'yes'|'no'|'counter', give, get} answers it
 *        {k:'deal', q}              trade with seat q on its answer; {k:'close'} call the offer off
 *        {k:'end'}                  end the turn
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The game is over.';
  if (!actors(s).includes(seat)) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const err = step(s, seat, m);
  if (!err) settle(s);
  return err;
}
function step(s, seat, m) {
  const p = s.players[seat];
  if (s.phase === 'start') return m.k === 'start' ? startAt(s, seat, m) : 'Choose a corner for your village and an edge for your road first.';
  if (s.phase === 'lose') return m.k === 'lose' ? lose(s, seat, m) : 'First choose which cards you lose.';
  if (s.phase === 'gale') return m.k === 'gale' ? gale(s, seat, m) : 'Move the gale first.';
  if (s.offer) {
    if (seat !== s.offer.from) return m.k === 'answer' ? reply(s, seat, m) : 'Answer the offer first.';
    if (m.k === 'answer') return 'Unknown move.';
    if (m.k === 'deal') return take(s, seat, m);
    s.offer = null; // anything else the offerer does calls the offer off
    if (m.k === 'close') return null;
  }
  if (s.phase === 'roll') {
    if (m.k === 'roll') return roll(s, seat);
    if (m.k === 'play' && m.c === 'watch') return play(s, seat, m);
    return 'Roll the dice first.';
  }
  switch (m.k) {
    case 'road': {
      if (!whole(m.e, EDGES.length)) return 'Unknown move.';
      if (s.roads[m.e] !== null) return 'There is a road there already.';
      if (!roadFits(s, seat, m.e)) return 'A road has to join your own road or building.';
      if (roadsOf(s, seat) >= PIECES.road) return 'You have built all your roads.';
      if (s.free) s.free--; else { if (!covers(p.goods, COST.road)) return 'You don’t have the goods for a road.'; pay(s, seat, COST.road); }
      s.roads[m.e] = seat; titles(s); glog(s, { k: 'road', p: seat });
      if (s.free && !spots(s, seat, 'road').length) s.free = 0;
      return null;
    }
    case 'village': {
      if (!whole(m.v, VERTS.length)) return 'Unknown move.';
      if (!cornerFree(s, m.v)) return 'Buildings must be at least two edges apart.';
      if (!VERTS[m.v].e.some(e => s.roads[e] === seat)) return 'A village has to stand on your own road.';
      if (count(s, seat, 1) >= PIECES.village) return 'You have built all your villages. Turn one into a town first.';
      if (!covers(p.goods, COST.village)) return 'You don’t have the goods for a village.';
      pay(s, seat, COST.village); s.corners[m.v] = [seat, 1]; titles(s); glog(s, { k: 'village', p: seat, v: m.v });
      return null;
    }
    case 'town': {
      if (!whole(m.v, VERTS.length)) return 'Unknown move.';
      const c = s.corners[m.v];
      if (!c || c[0] !== seat || c[1] !== 1) return 'Only one of your own villages can become a town.';
      if (count(s, seat, 2) >= PIECES.town) return 'You have built all your towns.';
      if (!covers(p.goods, COST.town)) return 'You don’t have the goods for a town.';
      pay(s, seat, COST.town); s.corners[m.v] = [seat, 2]; glog(s, { k: 'town', p: seat, v: m.v });
      return null;
    }
    case 'buy': {
      if (!s.deck.length) return 'There are no action cards left.';
      if (!covers(p.goods, COST.card)) return 'You don’t have the goods for an action card.';
      pay(s, seat, COST.card); const c = s.deck.pop(); p.cards.push({ c, t: s.turns }); glog(s, { k: 'buy', p: seat, g: c, only: [seat] });
      return null;
    }
    case 'play': return play(s, seat, m);
    case 'bank': return bankTrade(s, seat, m);
    case 'offer': {
      const give = bundle(m.give, GOODS), get = bundle(m.get, GOODS), bad = badOffer(give, get);
      if (bad) return bad;
      if (s.offers >= OFFERS) return `You can make at most ${OFFERS} offers in one turn.`;
      if (!covers(p.goods, give)) return 'You don’t have the goods you are offering.';
      // a seat with too few cards in hand (everyone can see that) can't take part
      s.offer = openOffer(seat, s.players.length, give, get, s.players.flatMap((q, i) => (sizeOf(q.goods) < 1 ? [i] : [])));
      s.offers++; (s.tried ||= {})[seat] = { sig: sig({ give, get }), t: s.turns }; glog(s, { k: 'offer', p: seat, give, get });
      return null;
    }
    case 'end': return endTurn(s, seat);
  }
  return ['roll', 'start', 'lose', 'gale', 'deal', 'answer', 'close'].includes(m.k) ? 'You can’t do that now.' : 'Unknown move.';
}

function startAt(s, seat, m) {
  if (!whole(m.v, VERTS.length) || !whole(m.e, EDGES.length)) return 'Choose a corner for your village and an edge for your road first.';
  if (!cornerFree(s, m.v)) return 'Buildings must be at least two edges apart.';
  if (EDGES[m.e].a !== m.v && EDGES[m.e].b !== m.v) return 'Your first roads start at the village you just placed.';
  s.corners[m.v] = [seat, 1]; s.roads[m.e] = seat;
  const second = s.start.length <= s.players.length, got = {};
  if (second) VERTS[m.v].h.forEach(h => { const g = s.land[h]; if (g !== 'bare' && s.bank[g]) { got[g] = (got[g] || 0) + 1; handOver(s.bank, s.players[seat].goods, { [g]: 1 }); } });
  glog(s, { k: 'start', p: seat, v: m.v, ...(second ? { get: got } : {}) });
  s.start.shift();
  if (s.start.length) s.turn = s.start[0]; else { s.turn = s.first; s.phase = 'roll'; s.turns = 1; s.round = 1; glog(s, { k: 'turn', p: s.turn }); }
  return null;
}
function roll(s, seat) {
  const a = 1 + Math.floor(rand(s) * 6), b = 1 + Math.floor(rand(s) * 6), n = a + b;
  s.dice = [a, b]; s.gains = null;
  if (n === 7) {
    glog(s, { k: 'roll', p: seat, n });
    s.lose = s.players.map(p => { const h = sizeOf(p.goods); return h > HAND_SAFE ? Math.floor(h / 2) : 0; });
    s.phase = s.lose.some(x => x) ? 'lose' : 'gale';
    if (s.phase === 'gale') s.lose = null;
    return null;
  }
  const due = s.players.map(() => ({}));
  HEXES.forEach((h, hi) => {
    if (s.num[hi] !== n || s.gale === hi) return;
    for (const v of h.v) { const c = s.corners[v]; if (c) due[c[0]][s.land[hi]] = (due[c[0]][s.land[hi]] || 0) + c[1]; }
  });
  const short = [];
  for (const g of GOODS) { // when the bank can't pay everyone a good, nobody gets it; a single player gets what is left
    const all = due.reduce((x, d) => x + (d[g] || 0), 0), who = due.filter(d => d[g]);
    if (all > s.bank[g]) { short.push(g); if (who.length === 1 && s.bank[g]) who[0][g] = s.bank[g]; else who.forEach(d => { delete d[g]; }); }
  }
  due.forEach((d, i) => handOver(s.bank, s.players[i].goods, d));
  s.gains = due; s.phase = 'main';
  glog(s, { k: 'roll', p: seat, n, due, ...(short.length ? { short } : {}) });
  return null;
}
function lose(s, seat, m) {
  const g = bundle(m.g, GOODS), need = s.lose[seat], p = s.players[seat];
  if (!g || sizeOf(g) !== need) return `Choose exactly ${need} cards to lose.`;
  if (!covers(p.goods, g)) return 'You don’t have those cards.';
  handOver(p.goods, s.bank, g); s.lose[seat] = -need; // minus: done
  glog(s, { k: 'lose', p: seat, n: need, g, only: [seat] });
  if (!s.lose.some(x => x > 0)) { s.lose = null; s.phase = 'gale'; }
  return null;
}
/** Move the gale and take a random card. Checks first, so a refused move changes nothing. */
function blow(s, seat, m) {
  if (!whole(m.h, HEXES.length)) return 'Choose a hex for the gale.';
  if (m.h === s.gale) return 'The gale has to move to another hex.';
  const from = victims(s, seat, m.h), q = m.q === undefined ? null : m.q;
  if (from.length ? !from.includes(q) : q !== null) return 'Choose a player on that hex to take a card from.';
  s.gale = m.h;
  let g = null;
  if (q !== null) {
    const pile = GOODS.flatMap(x => Array(s.players[q].goods[x]).fill(x));
    g = pile[Math.floor(rand(s) * pile.length)]; handOver(s.players[q].goods, s.players[seat].goods, { [g]: 1 });
  }
  glog(s, { k: 'gale', p: seat, h: m.h, q, g, only: q === null ? [] : [seat, q] });
  return null;
}
function gale(s, seat, m) { const err = blow(s, seat, m); if (!err) s.phase = 'main'; return err; }
function play(s, seat, m) {
  const p = s.players[seat];
  if (!Object.keys(CARDS).includes(m.c) || m.c === 'mark') return 'That card can’t be played.';
  if (!p.cards.some(x => x.c === m.c)) return 'You don’t have that card.';
  if (s.played) return 'You can play only one action card a turn.';
  if (!playable(s, seat, m.c)) return 'A card you bought this turn has to wait until your next turn.';
  if (m.c === 'watch') {
    const err = blow(s, seat, m); if (err) return err;
    p.watch++;
  } else if (m.c === 'crew') {
    const n = Math.min(2, PIECES.road - roadsOf(s, seat), spots(s, seat, 'road').length ? 2 : 0);
    if (n < 1) return 'You have nowhere to build a road.';
    s.free = n;
  } else if (m.c === 'wreck') {
    const get = bundle(m.get, GOODS);
    if (!get || sizeOf(get) !== 2) return 'Choose exactly two goods.';
    if (!covers(s.bank, get)) return 'The bank doesn’t have those goods.';
    handOver(s.bank, p.goods, get); m = { ...m, get };
  } else {
    if (!GOODS.includes(m.g)) return 'Choose a good to call in.';
  }
  p.cards.splice(p.cards.findIndex(x => x.c === m.c && x.t < s.turns), 1); s.played = true;
  if (m.c === 'watch') { s.log[0].card = true; titles(s); return null; }
  const e = { k: 'play', p: seat, c: m.c };
  if (m.c === 'wreck') e.get = m.get;
  if (m.c === 'levy') { // everyone hands over all they have of it
    let n = 0; s.players.forEach((q, i) => { if (i !== seat) { n += q.goods[m.g]; handOver(q.goods, p.goods, { [m.g]: q.goods[m.g] }); } });
    e.good = m.g; e.n = n;
  }
  glog(s, e);
  return null;
}
/** Why a bank trade is refused, or null. The goods given must be whole lots at this seat's rates. */
export function badBank(s, seat, give, get) {
  const bad = badOffer(give, get); if (bad) return bad;
  const r = rates(s, seat); let lots = 0;
  for (const g in give) { if (give[g] % r[g]) return `The bank asks you ${r[g]} ${GOOD_NAME[g]} for one card.`; lots += give[g] / r[g]; }
  if (lots !== sizeOf(get)) return `For that the bank gives you ${lots} card${lots === 1 ? '' : 's'}.`;
  return null;
}
function bankTrade(s, seat, m) {
  const give = bundle(m.give, GOODS), get = bundle(m.get, GOODS), p = s.players[seat], bad = badBank(s, seat, give, get);
  if (bad) return bad;
  if (!covers(p.goods, give)) return 'You don’t have the goods you are offering.';
  if (!covers(s.bank, get)) return 'The bank doesn’t have those goods.';
  handOver(p.goods, s.bank, give); handOver(s.bank, p.goods, get);
  glog(s, { k: 'bank', p: seat, give, get });
  return null;
}
function reply(s, seat, m) {
  const err = answer(s.offer, seat, m, s.players[seat].goods, GOODS);
  if (!err) { const a = s.offer.answers[seat]; glog(s, a.give ? { k: 'counter', p: seat, give: a.get, get: a.give } : { k: a, p: seat }); }
  return err;
}
function take(s, seat, m) {
  const d = deals(s.offer).find(x => x.seat === m.q);
  if (!d) return 'That player hasn’t agreed to a trade.';
  const a = s.players[seat], b = s.players[m.q];
  if (!covers(a.goods, d.give)) return 'You don’t have the goods for that trade.';
  if (!covers(b.goods, d.get)) return 'They no longer have the goods for that trade.';
  handOver(a.goods, b.goods, d.give); handOver(b.goods, a.goods, d.get);
  s.offer = null; if (s.tried) delete s.tried[seat]; glog(s, { k: 'deal', p: seat, q: m.q, give: d.give, get: d.get });
  return null;
}
function endTurn(s, seat) {
  s.turn = (seat + 1) % s.players.length; s.turns++; if (s.turn === s.first) s.round++;
  s.phase = 'roll'; s.free = 0; s.played = false; s.offers = 0; s.offer = null; s.dice = null; s.gains = null;
  glog(s, { k: 'turn', p: s.turn });
  return null;
}
/** Who holds the two titles. Longest road: at least ROAD_MIN, and longer than the holder's. Largest guard: at least
 *  GUARD_MIN played, and more than the holder. */
function titles(s) {
  const len = s.players.map((_, i) => roadLength(s, i)), top = Math.max(...len);
  if (top < ROAD_MIN) { if (s.longest !== null) { s.longest = null; glog(s, { k: 'noroad' }); } }
  else if (s.longest === null || len[s.longest] < top) {
    const who = len.flatMap((n, i) => (n === top ? [i] : [])), now = who.length === 1 ? who[0] : null;
    if (now !== s.longest) { s.longest = now; glog(s, now === null ? { k: 'noroad' } : { k: 'longest', p: now, n: top }); }
  }
  s.players.forEach((p, i) => { if (p.watch >= GUARD_MIN && i !== s.guard && (s.guard === null || p.watch > s.players[s.guard].watch)) { s.guard = i; glog(s, { k: 'guard', p: i, n: p.watch }); } });
}
/** A player wins on their own turn only. */
function settle(s) {
  if (s.phase === 'start' || s.over || points(s, s.turn) < s.win) return;
  s.over = true; s.winner = s.turn; s.offer = null; s.lose = null; s.free = 0;
  glog(s, { k: 'over', p: s.turn, n: points(s, s.turn) });
}
/** A stuck seat (the table's guards may call this): the plainest legal move. */
export function pass(s) {
  const i = actor(s); if (i === null) return;
  if (s.phase === 'start') { const v = spots(s, i, 'village')[0]; applyMove(s, i, { k: 'start', v, e: VERTS[v].e[0] }); }
  else if (s.phase === 'lose') applyMove(s, i, { k: 'lose', g: dropAny(s, i) });
  else if (s.phase === 'gale') { const h = HEXES.findIndex((_, x) => x !== s.gale && !victims(s, i, x).length), t = h >= 0 ? h : s.gale ? 0 : 1; applyMove(s, i, { k: 'gale', h: t, q: h >= 0 ? null : victims(s, i, t)[0] }); }
  else if (s.offer) applyMove(s, i, i === s.offer.from ? { k: 'close' } : { k: 'answer', a: 'no' });
  else applyMove(s, i, { k: s.phase === 'roll' ? 'roll' : 'end' });
}
function dropAny(s, i) { const g = {}, have = { ...s.players[i].goods }; for (let n = s.lose[i]; n > 0; n--) { const k = GOODS.reduce((a, b) => (have[b] > have[a] ? b : a)); have[k]--; g[k] = (g[k] || 0) + 1; } return g; }

/* ---------- bots and suggestions ---------- */
// A bot weighs a position in points: what it has, what its land brings in, and the best things it could build next,
// each worth less the longer its goods take to come in. It reads its own hand and cards only; of the others it uses
// what everyone can see (buildings, counts, the last roll).

/** The bot's weights, tuned by self-play. */
export const T = {
  vp: 1.0, flow: 3.2, wide: 0.55, sharp: 9, port: 1.5, any: 0.5, // a point; cards a roll; each kind of good; harbours
  g: { wood: 1, turf: 1, fish: 0.85, grain: 1.15, stone: 1.1 },
  fade: 0.88, second: 0.45, third: 0.2, // goals: worth lost per round of waiting; the next best ones
  card: 0.7, held: 0.45, watch: 0.3, army: 0.12, road: 0.03, race: 0.14,
  rival: 0.45, risk: 0.16, spare: 0.02, // a goal someone else reaches first; cards over the safe hand; a card in hand
  ask: 0.1, bid: 0.16, odds: 0.55, lead: 0.12, duel: 0.35, // trades: what a bot wants from an answer, and from its own offer
};
const HOW = GOODS.length, C_ROAD = [1, 1, 0, 0, 0], C_VILLAGE = [1, 1, 1, 1, 0], C_TOWN = [0, 0, 0, 2, 3], C_CARD = [0, 0, 1, 1, 1];
const toList = g => GOODS.map(k => g[k]);
const GI = Object.fromEntries(GOODS.map((g, i) => [g, i]));

/** Cards a roll this seat's land brings in, per good; the hex under the gale counts for a part. */
function income(s, i) {
  const r = [0, 0, 0, 0, 0];
  s.corners.forEach((c, v) => { if (c && c[0] === i) for (const h of VERTS[v].h) if (s.num[h]) r[GI[s.land[h]]] += c[1] * pips(s.num[h]) / 36 * (h === s.gale ? 0.45 : 1); });
  return r;
}
const landWorth = (r, t) => { let x = 0; for (let g = 0; g < HOW; g++) x += t.g[GOODS[g]] * (t.flow * r[g] + t.wide * (1 - Math.exp(-r[g] * t.sharp))); return x; };
const portAt = (s, v) => { for (const h of s.harbours) if (EDGES[h.e].a === v || EDGES[h.e].b === v) return h.k; return null; };
const portWorth = (k, r, rate, t) => (k === null ? 0 : k === 'any' ? (rate.includes(HARBOUR_RATE) || rate.every(x => x <= 3) ? 0 : t.any) : rate[GI[k]] <= 2 ? 0 : t.port * r[GI[k]] * 2 + 0.05);
/** How many roads each corner is from this seat's network (0: a corner its roads already touch), up to `max`. */
function reach(s, i, max = 3) {
  const d = Array(VERTS.length).fill(9), q = [];
  const open = v => !s.corners[v] || s.corners[v][0] === i;
  s.roads.forEach((r, e) => { if (r === i) for (const v of [EDGES[e].a, EDGES[e].b]) if (d[v]) { d[v] = 0; q.push(v); } });
  s.corners.forEach((c, v) => { if (c && c[0] === i && d[v]) { d[v] = 0; q.push(v); } });
  while (q.length) {
    const v = q.shift(); if (d[v] >= max || !open(v)) continue;
    for (const e of VERTS[v].e) { if (s.roads[e] !== null) continue; const w = EDGES[e].a === v ? EDGES[e].b : EDGES[e].a; if (d[w] > d[v] + 1) { d[w] = d[v] + 1; q.push(w); } }
  }
  return d;
}
/** Rolls until these goods cover a cost, trading what is left over at the bank. */
function wait(cost, have, r, rate) {
  for (let t = 0; t <= 60; t += t < 10 ? 1 : t < 24 ? 2 : 6) {
    let short = 0, spare = 0;
    for (let g = 0; g < HOW; g++) { const x = have[g] + r[g] * t - cost[g]; if (x < 0) short -= x; else spare += t ? x / rate[g] * 0.85 : Math.floor(x / rate[g]); }
    if (short <= spare + 1e-9) return t;
  }
  return 80;
}
/** The things worth building next for a seat: [{ cost, v }], worked out from the board alone. */
function goals(s, i, t, r, rate, near) {
  const out = [], base = landWorth(r, t), late = left(s);
  if (count(s, i, 2) < PIECES.town) s.corners.forEach((c, v) => {
    if (!c || c[0] !== i || c[1] !== 1) return;
    const r2 = r.slice(); for (const h of VERTS[v].h) if (s.num[h]) r2[GI[s.land[h]]] += pips(s.num[h]) / 36;
    out.push({ cost: C_TOWN, v: t.vp + (landWorth(r2, t) - base) * late });
  });
  if (count(s, i, 1) < PIECES.village) {
    const d = reach(s, i), other = near.reach;
    VERTS.forEach((c, v) => {
      if (d[v] > 3 || !cornerFree(s, v)) return;
      const r2 = r.slice(); for (const h of c.h) if (s.num[h]) r2[GI[s.land[h]]] += pips(s.num[h]) / 36;
      let x = t.vp + (landWorth(r2, t) - base + portWorth(portAt(s, v), r2, rate, t)) * late;
      if (d[v] && other.some(o => o && o[v] <= d[v])) x *= 1 - t.rival;
      const cost = C_VILLAGE.slice(); cost[0] += d[v]; cost[1] += d[v];
      out.push({ cost, v: x });
    });
  }
  if (s.deck.length) out.push({ cost: C_CARD, v: t.card });
  // the longest road, when a few more would take it
  if (s.longest !== i) {
    const need = Math.max(ROAD_MIN, s.longest === null ? 0 : near.len[s.longest] + 1) - near.mine;
    if (need <= 3 && roadsOf(s, i) + need <= PIECES.road) out.push({ cost: [need, need, 0, 0, 0], v: TITLE_POINTS * t.vp * 0.85 });
  }
  return out;
}
/** How much of the game is left to enjoy more land, from 1 down. */
const left = s => { let top = 0; for (let i = 0; i < s.players.length; i++) top = Math.max(top, openPoints(s, i)); return Math.max(0.15, Math.min(1, (s.win + 1 - top) / (s.win - 2))); };

/** What a bot needs to know of the others' networks: it hardly changes with its own move, so it is worked out once a move. */
const others = (s, i) => ({ reach: s.players.map((_, q) => (q === i ? null : reach(s, q, 2))), len: s.players.map((_, q) => (q === i ? 0 : roadLength(s, q))), mine: 0 });
/** What the board is worth to a seat, whatever it holds: worked out once, then weighed with any hand (see handWorth). */
function board(s, i, t = T, near = others(s, i)) {
  near.mine = roadLength(s, i);
  const r = income(s, i), rate = toList(rates(s, i)), late = left(s), p = s.players[i], n = s.players.length;
  let v = landWorth(r, t) * late + points(s, i) * t.vp;
  if (rate.some(x => x === 3) && n > 2) v += t.any * late * 0.6;
  rate.forEach((x, g) => { if (x === 2) v += t.port * r[g] * late; });
  const wait1 = p.cards.filter(c => c.c === 'watch').length, more = p.cards.length - marks(p) - wait1;
  v += more * t.held + wait1 * t.watch;
  if (s.guard !== i) { const need = Math.max(GUARD_MIN, s.guard === null ? 0 : s.players[s.guard].watch + 1) - p.watch; v += need <= 3 ? t.army * (4 - need) * (1 + Math.min(wait1, need)) : 0; } else v += 0.1;
  v += Math.min(near.mine, 12) * t.road;
  if (s.longest === i) v += Math.min(2, near.mine - Math.max(...near.len)) * t.race;
  return { v, r, rate, goals: goals(s, i, t, r, rate, near), n, points: points(s, i), win: s.win };
}
function handWorth(b, have, t = T) {
  if (b.points >= b.win) return 1000 + b.points;
  let a = 0, c = 0, d = 0, total = 0;
  for (const g of b.goals) { const x = g.v * Math.pow(t.fade, wait(g.cost, have, b.r, b.rate) / b.n); if (x > a) { d = c; c = a; a = x; } else if (x > c) { d = c; c = x; } else if (x > d) d = x; }
  for (let g = 0; g < HOW; g++) total += have[g];
  return b.v + a + t.second * c + t.third * d + total * t.spare - Math.max(0, total - HAND_SAFE) * t.risk;
}
/** How good this seat's position is, in points. */
export const worth = (s, i, t = T) => handWorth(board(s, i, t), toList(s.players[i].goods), t);

/** Bank trades that make a hand cover a cost: [{ give, get }] with what is left, or null. */
function byBank(have, cost, rate, stock) {
  const x = have.map((n, g) => n - cost[g]), out = [];
  for (let g = 0; g < HOW; g++) while (x[g] < 0) {
    let best = -1; for (let k = 0; k < HOW; k++) if (x[k] >= rate[k] && (best < 0 || x[k] - rate[k] > x[best] - rate[best])) best = k;
    if (best < 0 || stock[GOODS[g]] < 1) return null;
    x[best] -= rate[best]; x[g]++; out.push({ k: 'bank', give: { [GOODS[best]]: rate[best] }, get: { [GOODS[g]]: 1 } });
  }
  return { trades: out, rest: x };
}
/** A light copy to try a building or a gale on. */
const fork = s => ({ ...s, corners: s.corners.slice(), roads: s.roads.slice(), log: [], players: s.players.map(p => ({ ...p, goods: { ...p.goods } })) });

/** What each hex is worth shutting with the gale, for this seat: [{ h, q, v }], best first. */
function galeSpots(s, i, t) {
  const mine = toList(s.players[i].goods), need = board(s, i, t), my = openPoints(s, i);
  const threat = s.players.map((_, q) => { const x = openPoints(s, q); return q === i ? 0 : (0.7 + 0.12 * Math.max(-3, x - my)) * (x >= s.win - 2 ? 1.8 : 1) / (s.players.length > 2 ? 1.4 : 1); });
  let steal = 0; for (let g = 0; g < HOW; g++) { const h2 = mine.slice(); h2[g]++; steal += (handWorth(need, h2, t) - handWorth(need, mine, t)) / HOW; }
  const now = HEXES[s.gale].v.reduce((a, v) => a + (s.corners[v] && s.corners[v][0] === i ? s.corners[v][1] * pips(s.num[s.gale]) / 36 : 0), 0) * t.flow * 0.6;
  const out = [];
  HEXES.forEach((hx, h) => {
    if (h === s.gale) return;
    let v = now; const w = pips(s.num[h]) / 36 * t.flow * 0.6 * (t.g[s.land[h]] || 0);
    for (const x of hx.v) { const c = s.corners[x]; if (c) v += c[0] === i ? -1.4 * c[1] * w : threat[c[0]] * c[1] * w; }
    const who = victims(s, i, h);
    if (!who.length) { out.push({ h, q: null, v }); return; }
    for (const q of who) out.push({ h, q, v: v + Math.max(0, steal) + 0.25 * threat[q] + 0.01 * Math.min(8, sizeOf(s.players[q].goods)) });
  });
  return out.sort((a, b) => b.v - a.v);
}
/** What the others probably hold of each good: their card counts, shared out by what their land brings in. */
function guess(s, i) {
  return s.players.map((p, q) => {
    if (q === i) return null;
    const r = income(s, q).map(x => x + 0.04), sum = r.reduce((a, x) => a + x, 0), n = sizeOf(p.goods);
    return r.map(x => n * x / sum);
  });
}
/** Would trading with this player hand them the game? They are close to winning, on what everyone can see. */
const tooClose = (s, i, foe) => { const x = openPoints(s, foe), c = s.players[foe].cards.length; return x >= s.win - 2 || (x + Math.min(1, c) >= s.win - 1) || (s.players.length > 2 && x >= s.win - 3 && x > openPoints(s, i) + 1); };

/** An answer to the offer on the table: yes, no or a counter-offer, by what the swap does for this seat. */
function weighOffer(s, i, level, t = T) {
  const o = s.offer, foe = o.from, no = { k: 'answer', a: 'no' };
  if (tooClose(s, i, foe)) return no;
  const b = board(s, i, t), have = toList(s.players[i].goods), base = handWorth(b, have, t), duel = s.players.length === 2;
  const after = (give, get) => { const x = have.slice(); for (const g in give) x[GI[g]] -= give[g]; for (const g in get) x[GI[g]] += get[g]; return x.some(n => n < 0) ? -99 : handWorth(b, x, t) - base; };
  const need = t.ask + (duel ? t.duel : 0) + Math.max(0, openPoints(s, foe) - openPoints(s, i)) * t.lead;
  const gain = after(o.get, o.give);
  if (gain >= need) return { k: 'answer', a: 'yes' };
  if (level === 'easy' || duel) return no;
  // a counter: the same goods for something this seat wants more, or one card more of what was offered
  let best = null; const wants = guess(s, i)[foe];
  for (const get of [...GOODS.filter(g => !o.get[g]).map(g => ({ [g]: 1 })), ...(sizeOf(o.give) === 1 ? Object.keys(o.give).map(g => ({ [g]: 2 })) : [])]) {
    const g = Object.keys(get)[0]; if (sameBundle(get, o.give) || wants[GI[g]] < 0.7 * get[g]) continue;
    const v = after(o.get, get); if (v >= need + 0.05 && (!best || v > best.v)) best = { v, get };
  }
  return best ? { k: 'answer', a: 'counter', give: { ...o.get }, get: best.get } : no;
}
/** An offer worth making to the table, or null: a card this seat can spare for one it wants, that somebody probably has. */
function thinkOffer(s, i, b, have, base, t) {
  if (s.players.length < 3) return null;
  const theirs = guess(s, i), late = s.players.map((_, q) => q !== i && !tooClose(s, i, q) && sizeOf(s.players[q].goods) > 0);
  if (!late.some(Boolean)) return null;
  const inc = s.players.map((_, q) => income(s, q)); let best = null;
  for (let g = 0; g < HOW; g++) for (const n of [1, 2]) {
    if (have[g] < n) continue;
    for (let w = 0; w < HOW; w++) {
      if (w === g) continue;
      let chance = 0; theirs.forEach((o, q) => { if (o && late[q]) chance = Math.max(chance, Math.min(1, o[w]) * (inc[q][g] < 0.09 ? 1 : 0.55) * (n === 2 ? 1.3 : 1)); });
      if (chance < t.odds) continue;
      const x = have.slice(); x[g] -= n; x[w]++;
      const v = handWorth(b, x, t) - base; if (v < t.bid) continue;
      if (!best || v * chance > best.s) best = { s: v * chance, v: v * Math.min(1, chance), m: { k: 'offer', give: { [GOODS[g]]: n }, get: { [GOODS[w]]: 1 } } };
    }
  }
  return best;
}
/** Every sensible move of a seat, best first: [{ m, v }]. A building that needs bank trades first is one plan: its first trade. */
export function rankMoves(s, seat, rnd = Math.random, level = 'hard', t = T) {
  if (!actors(s).includes(seat)) return [];
  const p = s.players[seat], out = [], put = (m, v) => out.push({ m, v: v + rnd() * 0.004 }), done = () => out.sort((a, b) => b.v - a.v);
  if (s.phase === 'start') return rankStart(s, seat, t, put, done);
  if (s.phase === 'lose') { put({ k: 'lose', g: bestLoss(s, seat, t) }, 1); return out; }
  if (s.phase === 'gale') { for (const x of galeSpots(s, seat, t)) put({ k: 'gale', h: x.h, q: x.q }, x.v); return done(); }
  if (s.offer) {
    if (seat !== s.offer.from) { put(weighOffer(s, seat, level, t), 1); return out; }
    const have = toList(p.goods), b = board(s, seat, t), base = handWorth(b, have, t);
    for (const d of deals(s.offer)) {
      if (!covers(p.goods, d.give) || tooClose(s, seat, d.seat)) continue;
      const x = have.slice(); for (const g in d.give) x[GI[g]] -= d.give[g]; for (const g in d.get) x[GI[g]] += d.get[g];
      put({ k: 'deal', q: d.seat }, handWorth(b, x, t) - base - 0.03 * Math.max(0, openPoints(s, d.seat) - 3));
    }
    put({ k: 'close' }, 0.02);
    return done();
  }
  const watch = playable(s, seat, 'watch') ? galeSpots(s, seat, t)[0] : null;
  const guardUp = s.guard !== seat && p.watch + 1 >= GUARD_MIN && (s.guard === null || p.watch + 1 > s.players[s.guard].watch) ? TITLE_POINTS * t.vp : 0;
  if (s.phase === 'roll') {
    put({ k: 'roll' }, 0.35);
    if (watch) { const mine = HEXES[s.gale].v.some(v => s.corners[v] && s.corners[v][0] === seat) && s.num[s.gale]; put({ k: 'play', c: 'watch', h: watch.h, q: watch.q }, guardUp || (mine ? 0.3 + watch.v * 0.5 : 0)); }
    return done();
  }
  const have = toList(p.goods), near = others(s, seat), b = board(s, seat, t, near), base = handWorth(b, have, t), pts = points(s, seat);
  put({ k: 'end' }, base);
  /** After a road on a copy: does it take the longest road? */
  const claim = (f, o) => { const n = roadLength(f, seat); if (n >= ROAD_MIN && f.longest !== seat && (f.longest === null || n > o.len[f.longest])) f.longest = seat; };
  /** Try a building: pay (through the bank if need be), put it down, weigh what is left. */
  const tryBuild = (m, cost, change) => {
    const how = s.free && m.k === 'road' ? { trades: [], rest: have } : byBank(have, cost, b.rate, s.bank); if (!how) return;
    const f = fork(s); change(f); if (m.k === 'village') titles(f); else if (m.k === 'road') claim(f, near);
    put(how.trades[0] || m, handWorth(board(f, seat, t, near), how.rest, t) - how.trades.length * 0.01);
  };
  for (const v of spots(s, seat, 'town')) tryBuild({ k: 'town', v }, C_TOWN, f => { f.corners[v] = [seat, 2]; });
  for (const v of spots(s, seat, 'village')) tryBuild({ k: 'village', v }, C_VILLAGE, f => { f.corners[v] = [seat, 1]; });
  if (s.free || byBank(have, C_ROAD, b.rate, s.bank)) for (const e of spots(s, seat, 'road')) tryBuild({ k: 'road', e }, C_ROAD, f => { f.roads[e] = seat; });
  if (s.free) { out.forEach(x => { if (x.m.k === 'end') x.v = -50; }); return done(); }
  if (s.deck.length) { // a card: worth its average, and the odd hidden point near the end
    const how = byBank(have, C_CARD, b.rate, s.bank);
    if (how) put(how.trades[0] || { k: 'buy' }, handWorth({ ...b, goals: b.goals }, how.rest, t) + t.card + (pts >= s.win - 1 ? 0.5 : 0) - how.trades.length * 0.01);
  }
  if (watch) put({ k: 'play', c: 'watch', h: watch.h, q: watch.q }, base + watch.v - t.watch + t.army + guardUp + (pts + (guardUp ? 2 : 0) >= s.win ? 900 : 0));
  if (playable(s, seat, 'crew') && spots(s, seat, 'road').length) {
    let f = fork(s), v = 0;
    for (let k = 0; k < 2; k++) {
      let best = null; for (const e of spots(f, seat, 'road')) { const g = fork(f); g.roads[e] = seat; claim(g, near); const x = handWorth(board(g, seat, t, near), have, t); if (!best || x > best.x) best = { x, g }; }
      if (best) { f = best.g; v = best.x; }
    }
    put({ k: 'play', c: 'crew' }, v - t.held * 0.7);
  }
  if (playable(s, seat, 'wreck')) for (let g = 0; g < HOW; g++) for (let w = g; w < HOW; w++) {
    const get = {}; get[GOODS[g]] = 1; get[GOODS[w]] = (get[GOODS[w]] || 0) + 1; if (!covers(s.bank, get)) continue;
    const x = have.slice(); x[g]++; x[w]++; put({ k: 'play', c: 'wreck', get }, handWorth(b, x, t) - t.held * 0.9);
  }
  if (playable(s, seat, 'levy')) {
    const theirs = guess(s, seat);
    for (let g = 0; g < HOW; g++) { const n = Math.round(theirs.reduce((a, o) => a + (o ? o[g] : 0), 0)); if (n < 2) continue; const x = have.slice(); x[g] += n; put({ k: 'play', c: 'levy', g: GOODS[g] }, handWorth(b, x, t) - t.held * 0.9 + 0.06 * n); }
  }
  const old = (s.tried || {})[seat], ago = old ? s.turns - old.t : 99, n = s.players.length; // the last offer nobody took
  if (level !== 'easy' && !s.offers && ago > n) { // one offer a turn, none right after a failed one, and not the same one again soon
    const o = thinkOffer(s, seat, b, have, base, t);
    if (o && !(ago <= 3 * n && old.sig === sig(o.m))) put(o.m, base + o.v);
  }
  return done();
}
/** The cards that hurt least to lose, one at a time. */
function bestLoss(s, i, t) {
  const b = board(s, i, t), have = toList(s.players[i].goods), g = {};
  for (let n = s.lose[i]; n > 0; n--) {
    let best = -1, top = -1e9;
    for (let k = 0; k < HOW; k++) if (have[k]) { have[k]--; const v = handWorth(b, have, t); have[k]++; if (v > top) { top = v; best = k; } }
    have[best]--; g[GOODS[best]] = (g[GOODS[best]] || 0) + 1;
  }
  return g;
}
/** Starting places: what the corner brings in on top of the first village, its harbour, and room to grow. */
function rankStart(s, i, t, put, done) {
  const r = income(s, i), rate = toList(rates(s, i)), base = landWorth(r, t), second = s.start.length <= s.players.length;
  const val = v => { const r2 = r.slice(); for (const h of VERTS[v].h) if (s.num[h]) r2[GI[s.land[h]]] += pips(s.num[h]) / 36; return landWorth(r2, t) - base + portWorth(portAt(s, v), r2, rate, t) * 0.8; };
  for (const v of spots(s, i, 'village')) {
    let x = val(v);
    if (second) { const have = [0, 0, 0, 0, 0]; VERTS[v].h.forEach(h => { if (s.num[h]) have[GI[s.land[h]]]++; }); x += 0.06 * (Math.min(1, have[0]) + Math.min(1, have[1])) + 0.03 * have.filter(Boolean).length; }
    const f = fork(s); f.corners[v] = [i, 1];
    let road = null; // toward the best corner two roads away
    for (const e of VERTS[v].e) {
      if (s.roads[e] !== null) continue;
      const w = EDGES[e].a === v ? EDGES[e].b : EDGES[e].a; let y = 0;
      for (const z of VERTS[w].n) if (z !== v && cornerFree(f, z)) y = Math.max(y, val(z));
      if (!road || y > road.y) road = { y, e };
    }
    if (road) put({ k: 'start', v, e: road.e }, x + 0.25 * road.y);
  }
  return done();
}
/** The best move. A person's unanswered offer or trade is never decided for them: a stand-in says no, or calls it off. */
export function botMove(s, seat, rnd = Math.random, level = 'hard') {
  if (s.offer && !s.players[seat].bot) return seat === s.offer.from ? { k: 'close' } : { k: 'answer', a: 'no' };
  const r = rankMoves(s, seat, rnd, level);
  return r.length ? r[0].m : { k: s.phase === 'roll' ? 'roll' : 'end' };
}

/** Where a corner or an edge is, by the land around it: "Timber 8, Fish 5 and the sea". */
const placeOf = (s, hs, sea) => { const x = hs.map(h => (s.num[h] ? `${GOOD_NAME[s.land[h]]} ${s.num[h]}` : 'the bare rock')); if (sea) x.push('the sea'); return x.length < 2 ? x[0] : `${x.slice(0, -1).join(', ')} and ${x[x.length - 1]}`; };
const byCorner = (s, v) => placeOf(s, VERTS[v].h, VERTS[v].h.length < 3), byEdge = (s, e) => placeOf(s, EDGES[e].h, EDGES[e].h.length < 2);
const words = b => Object.keys(b).map(g => `${b[g]} ${GOOD_NAME[g]}`).join(', ');
/** Plain-English description of a move. */
export function describe(s, seat, m) {
  const gale = () => `move the gale to ${placeOf(s, [m.h])}${m.q === null || m.q === undefined ? '' : ' and take a card'}`;
  switch (m.k) {
    case 'start': return `Settle by ${byCorner(s, m.v)}`;
    case 'roll': return 'Roll the dice';
    case 'lose': return `Give up ${words(m.g)}`;
    case 'gale': { const t = gale(); return t[0].toUpperCase() + t.slice(1); }
    case 'road': return `Build a road between ${byEdge(s, m.e)}`;
    case 'village': return `Build a village by ${byCorner(s, m.v)}`;
    case 'town': return `Turn your village by ${byCorner(s, m.v)} into a town`;
    case 'buy': return 'Buy an action card';
    case 'play': return m.c === 'watch' ? `Play ${CARD_NAME.watch}: ${gale()}` : m.c === 'crew' ? `Play ${CARD_NAME.crew}: 2 free roads` : m.c === 'wreck' ? `Play ${CARD_NAME.wreck}: take ${words(m.get)}` : `Play ${CARD_NAME.levy}: call in all ${GOOD_NAME[m.g]}`;
    case 'bank': return `At the bank: ${words(m.give)} for ${words(m.get)}`;
    case 'offer': return `Offer everyone ${words(m.give)} for ${words(m.get)}`;
    case 'answer': return m.a === 'yes' ? 'Accept the trade' : m.a === 'no' ? 'Say no to the trade' : `Counter: ${words(m.give)} for ${words(m.get)}`;
    case 'deal': { const d = s.offer && deals(s.offer).find(x => x.seat === m.q); return d ? `Trade ${words(d.give)} for ${words(d.get)}` : 'Trade'; }
    case 'close': return 'Call off the offer';
    case 'end': return 'End your turn';
  }
  return '';
}
/** Up to 3 suggested moves for a seat on move: the best, then the best of other kinds. */
export function suggest(s, seat) {
  if (!actors(s).includes(seat)) return [];
  if (s.offer && seat === s.offer.from && toAnswer(s.offer).length) return []; // still waiting for answers
  const out = [], seen = new Set();
  for (const { m } of rankMoves(s, seat, () => 0.5)) {
    const key = s.phase === 'main' && !s.offer ? m.k + (m.c || '') : JSON.stringify(m); if (seen.has(key)) continue; seen.add(key);
    out.push({ move: m, text: describe(s, seat, m) });
    if (out.length === 3) break;
  }
  if (s.offer && seat !== s.offer.from && out.length && out[0].move.a !== 'no') out.push({ move: { k: 'answer', a: 'no' }, text: 'Say no to the trade' });
  return out;
}
