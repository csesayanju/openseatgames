// Marchmoor rules engine. Pure ES module shared by the game server (authoritative) and the browser (for drawing).
// No DOM, no network.
//
// A moor of 34 regions in 6 provinces. On your turn: count your land (points), get troops, place them, attack your
// neighbours with dice as often as you like, then make one last march. Take a region and you earn a card; three cards
// that match bring more troops. The game lasts a set number of rounds and the most points win, unless somebody holds
// most of the moor first. Nobody is ever out: a player with no land comes back on their next turn.
import { REGIONS, PROVINCES, NEXT } from './map.js?v=mycvrs1n';
export { REGIONS, PROVINCES, NEXT };

export const meta = {
  id: 'marchmoor',
  name: 'Marchmoor',
  minPlayers: 2,
  maxPlayers: 5,
  bots: true,
  skins: ['bangla', 'desi'], // other looks for the same rules (see view.js, desi.js, bangla.js)
  blurb: 'Drums, banners and dice on a windy moor. Place your troops, march on your neighbours and hold whole provinces for extra points. The most points after the last round win, and nobody is ever knocked out for good.',
  time: '20–45 min',
  times: { 2: '20 min', 3: '30 min', 4: '40 min', 5: '45 min' }, // roughly, by number of players
  quick: { 2: '12 min', 3: '18 min', 4: '22 min', 5: '25 min' }, // the quick game: fewer rounds
};

export const ROUNDS = { 2: 10, 3: 9, 4: 8, 5: 7 }, QUICK_ROUNDS = { 2: 6, 3: 5, 4: 5, 5: 4 };
export const LAND = REGIONS.length;               // 34
export const CROWN = 23;                          // start your turn with this many regions and you win at once
export const DEAL = { 2: 12, 3: 10, 4: 8, 5: 6 }; // regions each player starts with; the moorfolk keep the rest
export const START_TROOPS = { 2: 2, 3: 2, 4: 2, 5: 2 }, FOLK_TROOPS = 2; // troops in each region at the start
/** Extra starting troops by place in the turn order, to make every seat equal (measured with bots): with two players
 *  going second is harder; with more, going early is, because the last seats have the last word before the final count. */
export const LATE = { 2: [0, 4], 3: [1, 1, 0], 4: [4, 2, 2, 0], 5: [4, 3, 3, 1, 0] };
// a quick game is over before the later seats feel it, so it needs less
export const LATE_QUICK = { 2: [0, 4], 3: [1, 1, 0], 4: [2, 2, 1, 0], 5: [3, 2, 2, 1, 0] };
export const PER_TROOP = 3, MIN_TROOPS = 3;       // a troop for every 3 regions, at least 3
export const BACK_TROOPS = 6;                     // a player who comes back brings this many
export const CARDS = { drum: 11, pipe: 11, flag: 11, goose: 3 }; // a goose goes with anything
export const CARD_NAME = { drum: 'Drum', pipe: 'Pipes', flag: 'Banner', goose: 'Goose' };
export const SAME = 5, MIXED = 8;                 // troops for three alike, and for one of each
export const HAND_MAX = 5;                        // with this many cards you must trade a set first
export const FOLK = -1;                           // the owner of a region nobody has claimed

/* ---------- lifecycle ---------- */
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** The next random number of this game, from the seed kept in the state (never shown: see view). */
function rand(s) { s.seed = (s.seed + 0x6D2B79F5) | 0; let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

export function setup(seats, rnd = Math.random, opts = {}) {
  const n = seats.length, quick = !!(opts && opts.quick), first = Math.floor(rnd() * n);
  let own;
  do { // deal the land; nobody may start with a whole province
    own = Array(LAND).fill(FOLK);
    shuffle(REGIONS.map((_, i) => i), rnd).slice(0, n * DEAL[n]).forEach((r, k) => { own[r] = k % n; });
  } while (PROVINCES.some(p => own[p.land[0]] !== FOLK && p.land.every(r => own[r] === own[p.land[0]])));
  const s = {
    own, n: own.map(o => (o === FOLK ? FOLK_TROOPS : START_TROOPS[n])), players: seats.map(x => ({ bot: !!x.bot, cards: [], points: 0, from: [0, 0] })),
    first, turn: first, round: 1, rounds: (quick ? QUICK_ROUNDS : ROUNDS)[n], quick, phase: 'place', left: 0, gain: null, took: false, follow: null, fight: null, turns: 1,
    deck: shuffle(Object.entries(CARDS).flatMap(([k, c]) => Array(c).fill(k)), rnd), used: [],
    over: false, winner: null, how: null, log: [], logSeq: 0, seed: Math.floor(rnd() * 4294967296) | 0,
  };
  (quick ? LATE_QUICK : LATE)[n].forEach((extra, k) => { const mine = shuffle(landOf(s, (first + k) % n), rnd); for (let x = 0; x < extra; x++) s.n[mine[x % mine.length]]++; });
  glog(s, { k: 'begin', p: first });
  startTurn(s);
  return s;
}
export const isOver = s => !!s.over;
export const actor = s => (s.over ? null : s.turn);

/** What one seat (null: a watcher) may see. Cards in hand are the owner's own business: others see how many. The deck
 *  and the dice to come (the seed) are never sent. */
export function view(s, you) {
  const v = JSON.parse(JSON.stringify(s)), me = Number.isInteger(you) ? you : -1;
  delete v.seed; delete v.deck; delete v.used;
  v.players.forEach((p, i) => { p.hand = p.cards.length; if (i !== me) delete p.cards; });
  v.log = v.log.map(e => { if (e.only !== undefined) { if (e.only !== me) delete e.c; delete e.only; } return e; });
  return v;
}

/* ---------- queries (work on full state and on views) ---------- */
export const landOf = (s, i) => s.own.flatMap((o, r) => (o === i ? [r] : []));
export const troopsOf = (s, i) => s.own.reduce((a, o, r) => a + (o === i ? s.n[r] : 0), 0);
export const provincesOf = (s, i) => PROVINCES.flatMap((p, k) => (p.land.every(r => s.own[r] === i) ? [k] : []));
/** What a seat's land is worth now: { land, extra (provinces), points, troops }. */
export function income(s, i) {
  const land = landOf(s, i).length, extra = provincesOf(s, i).reduce((a, k) => a + PROVINCES[k].bonus, 0);
  return { land, extra, points: land + extra, troops: Math.max(MIN_TROOPS, Math.floor(land / PER_TROOP)) + extra };
}
/** Troops for three cards, or 0 when they don't make a set. */
export function setWorth(c) {
  if (!Array.isArray(c) || c.length !== 3 || c.some(x => !Object.hasOwn(CARDS, x))) return 0;
  const plain = c.filter(x => x !== 'goose'), kinds = new Set(plain).size;
  return kinds === plain.length ? MIXED : kinds === 1 ? SAME : 0;
}
/** The best set in a hand, spending as few geese as it can, or null. */
export function bestSet(hand) {
  let best = null;
  for (let a = 0; a < hand.length; a++) for (let b = a + 1; b < hand.length; b++) for (let c = b + 1; c < hand.length; c++) {
    const set = [hand[a], hand[b], hand[c]], w = setWorth(set), v = w - 0.1 * set.filter(x => x === 'goose').length;
    if (w && (!best || v > best.v)) best = { v, w, set };
  }
  return best;
}
/** Where a region's troops can attack. */
export const targets = (s, r) => (s.n[r] > 1 ? NEXT[r].filter(j => s.own[j] !== s.own[r]) : []);
/** The regions joined to this one through its owner's land. */
export function joined(s, r) {
  const seen = new Set([r]), q = [r];
  while (q.length) for (const j of NEXT[q.pop()]) if (s.own[j] === s.own[r] && !seen.has(j)) { seen.add(j); q.push(j); }
  seen.delete(r); return [...seen];
}
/** Where a player with no land may come back: the regions with the fewest troops, never anybody's last one. */
export function landings(s) {
  const count = s.players.map((_, i) => landOf(s, i).length), ok = s.own.flatMap((o, r) => (o === FOLK || count[o] > 1 ? [r] : [])), low = Math.min(...ok.map(r => s.n[r]));
  return ok.filter(r => s.n[r] === low);
}
/** First whoever won at once, then points, regions and troops. */
export const ranking = s => s.players.map((p, seat) => ({ seat, points: p.points, land: landOf(s, seat).length, provinces: provincesOf(s, seat).length, troops: troopsOf(s, seat), crown: !!s.over && s.how !== 'points' && s.winner === seat, won: !!s.over && s.winner === seat }))
  .sort((a, b) => b.crown - a.crown || b.points - a.points || b.land - a.land || b.troops - a.troops);

/* ---------- moves ---------- */
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }
const region = r => Number.isInteger(r) && r >= 0 && r < LAND;
const whole = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;

/**
 * Moves: {k:'back', r}                  with no land: come back on region r
 *        {k:'set', c:[a, b, c]}         trade three cards for troops
 *        {k:'place', r, n}              put n of your new troops on your region r
 *        {k:'attack', from, to, all}    one roll of the dice, or (all) roll on until it is decided
 *        {k:'follow', n}                after taking a region: n more troops march in
 *        {k:'move', from, to, n}        one last march between joined regions; it ends the turn
 *        {k:'end'}                      end the turn
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The game is over.';
  if (seat !== s.turn) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  switch (m.k) {
    case 'back': {
      if (s.phase !== 'back') return 'You can’t do that now.';
      if (!region(m.r) || !landings(s).includes(m.r)) return 'Come back where the fewest troops are.';
      const q = s.own[m.r]; s.own[m.r] = seat; s.n[m.r] = 1; s.left = BACK_TROOPS - 1; s.phase = 'place'; glog(s, { k: 'back', p: seat, r: m.r, q });
      return null;
    }
    case 'set': {
      if (s.phase !== 'place') return 'Cards are traded before you place your troops.';
      const hand = s.players[seat].cards.slice(), w = setWorth(m.c);
      if (!w) return 'Those three cards don’t make a set.';
      for (const c of m.c) { const i = hand.indexOf(c); if (i < 0) return 'You don’t have those cards.'; hand.splice(i, 1); }
      s.players[seat].cards = hand; s.used.push(...m.c); s.left += w; glog(s, { k: 'set', p: seat, set: m.c.slice(), n: w });
      return null;
    }
    case 'place': {
      if (s.phase !== 'place') return s.phase === 'back' ? 'First choose where you come back.' : 'You can’t do that now.';
      if (s.players[seat].cards.length >= HAND_MAX) return `With ${HAND_MAX} cards you must trade a set first.`;
      if (!region(m.r) || s.own[m.r] !== seat) return 'Place troops on your own regions.';
      if (!whole(m.n, 1, s.left)) return 'You don’t have that many troops to place.';
      s.n[m.r] += m.n; s.left -= m.n; glog(s, { k: 'place', p: seat, r: m.r, n: m.n });
      if (!s.left) s.phase = 'attack';
      return null;
    }
    case 'attack': return s.phase === 'attack' ? attack(s, seat, m) : early(s);
    case 'follow': {
      if (s.phase !== 'follow') return 'You can’t do that now.';
      const { from, to } = s.follow;
      if (!whole(m.n, 0, s.n[from] - 1)) return 'One troop has to stay behind.';
      s.n[from] -= m.n; s.n[to] += m.n; s.follow = null; s.phase = 'attack';
      return null;
    }
    case 'move': {
      if (s.phase !== 'attack') return early(s);
      if (!region(m.from) || !region(m.to) || s.own[m.from] !== seat || s.own[m.to] !== seat || m.from === m.to) return 'The last march goes between two of your own regions.';
      if (!whole(m.n, 1, s.n[m.from] - 1)) return 'One troop has to stay behind.';
      if (!joined(s, m.from).includes(m.to)) return 'Those regions aren’t joined by your own land.';
      s.n[m.from] -= m.n; s.n[m.to] += m.n; glog(s, { k: 'move', p: seat, r: m.from, to: m.to, n: m.n });
      return endTurn(s);
    }
    case 'end': return s.phase === 'attack' ? endTurn(s) : early(s);
  }
  return 'Unknown move.';
}
const early = s => (s.phase === 'follow' ? 'First choose how many troops march in.' : s.phase === 'back' ? 'First choose where you come back.' : 'Place all your troops first.');

const roll = (s, n) => Array.from({ length: n }, () => 1 + Math.floor(rand(s) * 6)).sort((a, b) => b - a);
function attack(s, seat, m) {
  if (!region(m.from) || s.own[m.from] !== seat) return 'Attack from one of your own regions.';
  if (!region(m.to) || s.own[m.to] === seat) return 'Choose a region that isn’t yours.';
  if (!NEXT[m.from].includes(m.to)) return 'Those regions don’t touch.';
  if (s.n[m.from] < 2) return 'You need at least 2 troops to attack: one stays behind.';
  const q = s.own[m.to]; let a, d, la = 0, ld = 0, rolls = 0;
  do {
    a = roll(s, Math.min(3, s.n[m.from] - 1)); d = roll(s, Math.min(2, s.n[m.to])); rolls++;
    for (let i = 0; i < Math.min(a.length, d.length); i++) if (a[i] > d[i]) { s.n[m.to]--; ld++; } else { s.n[m.from]--; la++; }
  } while (m.all === true && s.n[m.to] > 0 && s.n[m.from] > 1);
  const won = s.n[m.to] === 0;
  s.fight = { p: seat, q, from: m.from, to: m.to, a, d, la, ld, rolls, won, seq: s.logSeq + 1 };
  glog(s, { k: 'fight', p: seat, q, r: m.from, to: m.to, la, ld, won });
  if (!won) return null;
  s.own[m.to] = seat; s.took = true;
  const go = Math.min(a.length, s.n[m.from] - 1); s.n[m.from] -= go; s.n[m.to] = go; // at least the dice that won it march in
  if (q !== FOLK && !s.own.includes(q)) {
    const p = s.players[seat], c = s.players[q].cards; glog(s, { k: 'out', p: seat, q, n: c.length });
    p.cards.push(...c); s.players[q].cards = [];
  }
  if (!s.own.some(o => o !== FOLK && o !== seat)) return finish(s, seat, 'all');
  if (s.n[m.from] > 1) { s.follow = { from: m.from, to: m.to }; s.phase = 'follow'; }
  return null;
}
/** Add a count to a player's points; `from` keeps what came from land and what from provinces, for the score sheet. */
function score(s, i, g) {
  const p = s.players[i]; p.points += g.points;
  if (p.from) p.from = [p.from[0] + g.land, p.from[1] + g.extra];
}
/** Count the land of the player on turn, and hand out troops. */
function startTurn(s) {
  const i = s.turn, g = income(s, i);
  s.took = false; s.follow = null;
  if (!g.land) { s.phase = 'back'; s.left = BACK_TROOPS; s.gain = null; glog(s, { k: 'landless', p: i }); return; }
  if (s.round > 1) score(s, i, g); // everyone starts level: the first count is in round 2
  s.gain = g; s.left = g.troops; s.phase = 'place'; glog(s, { k: 'turn', p: i, n: g.troops, pts: s.round > 1 ? g.points : 0 });
  if (g.land >= CROWN) finish(s, i, 'crown');
}
function endTurn(s) {
  const i = s.turn;
  if (s.took) {
    if (!s.deck.length) { s.deck = shuffle(s.used, () => rand(s)); s.used = []; }
    if (s.deck.length) { const c = s.deck.pop(); s.players[i].cards.push(c); glog(s, { k: 'card', p: i, c, only: i }); }
  }
  s.turn = (i + 1) % s.players.length; s.turns++;
  if (s.turn === s.first) {
    s.round++;
    if (s.round > s.rounds) { // the last count: everyone at once
      s.round = s.rounds; const pts = s.players.map((p, k) => { const x = income(s, k); score(s, k, x); return x.points; });
      glog(s, { k: 'count', pts }); return finish(s, null, 'points');
    }
  }
  startTurn(s);
  return null;
}
function finish(s, seat, how) {
  s.over = true; s.how = how; s.phase = 'over'; s.left = 0; s.took = false; s.follow = null;
  s.winner = seat; s.winner = ranking(s)[0].seat;
  glog(s, { k: 'over', p: s.winner, how, n: s.players[s.winner].points });
  return null;
}
/** A stuck seat (the table's guards may call this): the plainest legal move. */
export function pass(s) {
  if (s.over) return;
  const i = s.turn;
  if (s.phase === 'back') applyMove(s, i, { k: 'back', r: landings(s)[0] });
  else if (s.phase === 'place') { const set = s.players[i].cards.length >= HAND_MAX && bestSet(s.players[i].cards); applyMove(s, i, set ? { k: 'set', c: set.set } : { k: 'place', r: landOf(s, i)[0], n: s.left }); }
  else applyMove(s, i, s.phase === 'follow' ? { k: 'follow', n: 0 } : { k: 'end' });
}

/* ---------- odds ---------- */
/** Chances of one roll with a and d dice: [[attackers lost, defenders lost, chance]]. */
const ONE = {};
for (let a = 1; a <= 3; a++) for (let d = 1; d <= 2; d++) {
  const t = {}, all = 6 ** (a + d);
  for (let x = 0; x < all; x++) {
    let y = x; const A = [], D = []; for (let k = 0; k < a + d; k++) { (k < a ? A : D).push(y % 6); y = Math.floor(y / 6); }
    A.sort((p, q) => q - p); D.sort((p, q) => q - p);
    let la = 0, ld = 0; for (let k = 0; k < Math.min(a, d); k++) if (A[k] > D[k]) ld++; else la++;
    t[`${la},${ld}`] = (t[`${la},${ld}`] || 0) + 1 / all;
  }
  ONE[`${a}${d}`] = Object.entries(t).map(([k, p]) => [...k.split(',').map(Number), p]);
}
const MEMO = new Map();
/** Rolling on until it is decided, with a troops that may march against d: { p: chance to win, a: attackers left if it
 *  works, d: defenders left if it doesn't }. */
export function odds(a, d) {
  a = Math.round(a); d = Math.round(d); // a bot looking ahead works with averages
  if (d <= 0) return { p: 1, a, d: 0 }; if (a <= 0) return { p: 0, a: 0, d };
  if (a > 45 || d > 45) { const f = Math.max(a, d) / 45, o = odds(Math.max(1, Math.round(a / f)), Math.max(1, Math.round(d / f))); return { p: o.p, a: o.a * f, d: o.d * f }; }
  const key = a * 100 + d; if (MEMO.has(key)) return MEMO.get(key);
  let p = 0, ea = 0, ed = 0;
  for (const [la, ld, c] of ONE[`${Math.min(3, a)}${Math.min(2, d)}`]) { const o = odds(a - la, d - ld); p += c * o.p; ea += c * o.p * o.a; ed += c * (1 - o.p) * o.d; }
  const out = { p, a: p > 0 ? ea / p : 0, d: p < 1 ? ed / (1 - p) : 0 };
  MEMO.set(key, out); return out;
}

/* ---------- bots and suggestions ---------- */
// A bot weighs a position in points: the land it will probably still hold at its next count, provinces nearly whole, its
// troops and where they stand, and how well the others do. It reads its own cards only, and only counts the others' cards.

/** The bot's weights, tuned by self-play. */
export const T = {
  far: 2.6, edge: 1.9, part: 0.55, troop: 0.16, idle: 0.09, foe: 0.35, lead: 0.05, card: 1.9, loot: 1.2, out: 0.5, chain: 0.85,
};
/** How many rounds ahead land counts, and who can still attack this seat before its next count. */
function prep(s, i, t) {
  const N = s.players.length, left = s.rounds - s.round + 1, place = k => (k - s.first + N) % N;
  const foes = s.players.map((_, q) => q !== i && (left > 1 || place(q) > place(i)));
  const inc = s.players.map((_, q) => (foes[q] ? income(s, q).troops * 0.45 + (s.players[q].hand ?? s.players[q].cards.length) * 0.5 : 0));
  const mine = s.players[i].points, w = s.players.map((p, q) => (q === i ? 0 : t.foe / (N - 1) * Math.max(0.3, Math.min(2.5, 1 + t.lead * (p.points - mine)))));
  if (N === 2) w.forEach((x, q) => { if (q !== i) w[q] = t.foe * 2; });
  return { i, far: Math.min(left, t.far), foes, inc, w, last: left <= 1 };
}
function worth(c, own, n, t) {
  const { i, foes, inc, w } = c, hold = Array(LAND); let land = 0, troops = 0, v = 0;
  for (let r = 0; r < LAND; r++) {
    const o = own[r];
    if (o !== i) { if (o >= 0) v -= w[o]; continue; }
    let thr = 0, open = false;
    for (const j of NEXT[r]) { const q = own[j]; if (q === i) continue; open = true; if (q >= 0 && foes[q]) { const x = n[j] - 1 + inc[q]; if (x > thr) thr = x; } }
    const h = thr > 0 ? 1 / (1 + Math.pow(thr / (n[r] + 0.7), t.edge) * 0.8) : 1;
    hold[r] = h; land += h; troops += open ? n[r] : n[r] * (1 - t.idle * 5);
  }
  for (const p of PROVINCES) {
    let mine = 0, h = 1, other = own[p.land[0]];
    for (const r of p.land) { if (own[r] === i) { mine++; if (hold[r] < h) h = hold[r]; } if (own[r] !== other) other = -1; }
    if (mine === p.land.length) land += p.bonus * h * 1.25; else if (mine) land += p.bonus * t.part * Math.pow(mine / p.land.length, 2);
    if (other >= 0 && other !== i) v -= w[other] * p.bonus * 1.8;
  }
  return (land + v) * c.far + (c.last ? 0.02 : t.troop) * troops;
}
/** The best attack from region r on this position: { v: what it adds, to, p }. depth: how many conquests it looks on. */
function bestAttack(s, c, own, n, r, base, took, t, depth, only = -1) {
  let best = { v: 0, to: -1, p: 0 };
  if (n[r] < 2) return best;
  for (const j of NEXT[r]) if (own[j] !== c.i && (only < 0 || only === j)) { const x = tryAttack(s, c, own, n, r, j, base, took, t, depth); if (x.v > best.v || only === j) best = x; }
  return best;
}
function tryAttack(s, c, own, n, r, j, base, took, t, depth) {
  const q = own[j], a = n[r], d = n[j], o = odds(a - 1, d);
  let win = 0;
  if (o.p > 0.02) {
    const left = Math.max(1, o.a);
    own[j] = c.i; n[r] = 1; n[j] = left; win = worth(c, own, n, t);
    // or keep the troops at home and send only what must go
    if (left > 3) { n[r] = 1 + left - 3; n[j] = 3; const keep = worth(c, own, n, t); if (keep > win) win = keep; n[r] = 1; n[j] = left; }
    if (depth > 0 && left >= 2) { const more = bestAttack(s, c, own, n, j, win, true, t, depth - 1); if (more.v > 0) win += t.chain * more.v; }
    if (q >= 0 && !own.includes(q)) win += t.out + t.loot * (s.players[q].hand ?? s.players[q].cards.length);
    if (!took && !c.last) win += t.card;
  }
  own[j] = q; n[r] = 1; n[j] = Math.max(1, o.d);
  const lose = o.p < 0.98 ? worth(c, own, n, t) : 0;
  n[r] = a; n[j] = d;
  return { v: o.p * win + (1 - o.p) * lose - base, to: j, p: o.p };
}
/** Every sensible move of a seat, best first: [{ m, v }]. */
export function rankMoves(s, seat, rnd = Math.random, level = 'hard', t = T) {
  if (s.over || seat !== s.turn) return [];
  const out = [], put = (m, v) => out.push({ m, v: v + rnd() * 0.01 }), done = () => out.sort((a, b) => b.v - a.v);
  const c = prep(s, seat, t), own = s.own.slice(), n = s.n.slice(), hand = s.players[seat].cards || [], deep = level === 'hard' ? 2 : level === 'medium' ? 1 : 0;
  if (s.phase === 'back') { for (const r of landings(s)) { const q = own[r]; own[r] = seat; n[r] = BACK_TROOPS; const v = worth(c, own, n, t); put({ k: 'back', r }, v + bestAttack(s, c, own, n, r, v, false, t, deep).v); own[r] = q; n[r] = s.n[r]; } return done(); }
  if (s.phase === 'place') {
    const set = bestSet(hand);
    if (set && (hand.length >= HAND_MAX || set.w === MIXED || hand.length > 3 || s.rounds - s.round < 3)) { put({ k: 'set', c: set.set }, 1000); if (hand.length >= HAND_MAX) return out; }
    const base = worth(c, own, n, t), spots = landOf(s, seat).filter(r => NEXT[r].some(j => own[j] !== seat)), k = s.left;
    for (const r of spots.length ? spots : landOf(s, seat)) {
      n[r] += k; const v = worth(c, own, n, t);
      put({ k: 'place', r, n: k }, v - base + bestAttack(s, c, own, n, r, v, s.took, t, deep).v); n[r] -= k;
    }
    return done();
  }
  const base = worth(c, own, n, t);
  if (s.phase === 'follow') {
    const { from, to } = s.follow, max = n[from] - 1, a = n[from], b = n[to];
    for (const k of new Set([max, 0, Math.ceil(max / 2)])) {
      n[from] = a - k; n[to] = b + k; const v = worth(c, own, n, t);
      put({ k: 'follow', n: k }, v - base + Math.max(bestAttack(s, c, own, n, to, v, true, t, deep).v, bestAttack(s, c, own, n, from, v, true, t, deep).v) + k * 0.001);
    }
    return done();
  }
  put({ k: 'end' }, 0);
  for (const r of landOf(s, seat)) if (n[r] > 1) for (const j of targets(s, r)) { const x = tryAttack(s, c, own, n, r, j, base, s.took, t, deep); put({ k: 'attack', from: r, to: j, all: true }, x.v); }
  const fights = out.length > 1 ? Math.max(...out.map(x => (x.m.k === 'attack' ? x.v : -99))) : -99;
  // the last march: only when no attack is worth making (it ends the turn)
  for (const r of landOf(s, seat)) if (n[r] > 1) {
    const all = n[r] - 1;
    for (const j of joined(s, r)) { n[r] -= all; n[j] += all; const v = worth(c, own, n, t) - base; n[r] += all; n[j] -= all; if (v > 0.02) put({ k: 'move', from: r, to: j, n: all }, fights > 0.05 ? Math.min(v, 0.04) : v); }
  }
  return done();
}
/** The best move. */
export function botMove(s, seat, rnd = Math.random, level = 'hard') {
  const r = rankMoves(s, seat, rnd, level);
  return r.length ? r[0].m : { k: 'end' };
}

const name = r => REGIONS[r].name;
/** Plain-English description of a move. */
export function describe(s, seat, m) {
  switch (m.k) {
    case 'back': return `Come back at ${name(m.r)}`;
    case 'set': return `Trade 3 cards for ${setWorth(m.c)} troops`;
    case 'place': return `Place ${m.n} on ${name(m.r)}`;
    case 'attack': return `Attack ${name(m.to)} from ${name(m.from)}${m.all ? ' until it is decided' : ''}`;
    case 'follow': return m.n ? `March ${m.n} more into ${name(s.follow.to)}` : 'Leave the rest where they are';
    case 'move': return `March ${m.n} from ${name(m.from)} to ${name(m.to)} and end your turn`;
    case 'end': return 'End your turn';
  }
  return '';
}
/** Up to 3 suggested moves for the seat on move, best first. */
export function suggest(s, seat) {
  if (s.over || seat !== s.turn) return [];
  const all = rankMoves(s, seat, () => 0.5), out = all.slice(0, 3);
  if (s.phase === 'attack' && !out.some(x => x.m.k === 'end') && out.length === 3) out[2] = all.find(x => x.m.k === 'end') || out[2];
  return out.map(({ m }) => ({ move: m, text: describe(s, seat, m) }));
}
