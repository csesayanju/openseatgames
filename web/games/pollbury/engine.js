// Pollbury rules engine. Pure ES module shared by the game server (authoritative) and the browser (for drawing).
// No DOM, no network.
//
// A small town picks its next mayor. On your turn you first answer a question from the townsfolk with one of two
// stands: each gives goods and one step in a style of leading. Then spend the goods: win voters in the seven
// districts, move voters next door, buy and play favour cards. Whoever has more than half of a district's doors
// holds it, votes and all, and gets its small perk. When every district is held or the last day is over, most votes win.
//
// Each player sees their own next question early, to think while others play. Held favour cards, the next questions,
// the decks and the seed are never sent to anybody else (see view).
import { QUESTIONS } from './questions.js?v=my17s681';

export const meta = {
  id: 'pollbury',
  name: 'Pollbury',
  minPlayers: 2,
  maxPlayers: 5,
  bots: true,
  skins: ['bangla', 'desi'], // other looks for the same rules (see view.js, desi.js, bangla.js)
  blurb: 'Run for mayor of a town with strong opinions about ducks. Take a stand on its silliest questions, win voters door by door, and hold more than half a district to lock in its votes.',
  time: '20–45 min',
  times: { 2: '20 min', 3: '30 min', 4: '40 min', 5: '45 min' }, // roughly, by number of players
  quick: { 2: '12 min', 3: '18 min', 4: '22 min', 5: '25 min' }, // the quick game: fewer days and doors
};

export const GOODS = ['pie', 'poster', 'tea', 'tune'];
export const GOOD_NAME = { pie: 'Pie', poster: 'Poster', tea: 'Tea', tune: 'Tune' };
export const STYLES = ['host', 'tinker', 'gardener', 'clipboard', 'story'];
export const STYLE_NAME = { host: 'Host', tinker: 'Tinker', gardener: 'Gardener', clipboard: 'Clipboard', story: 'Storyteller' };
export const STEP1 = 2, STEP2 = 4, QUICK_STEP1 = 1, QUICK_STEP2 = 2; // steps in a style for its first and its second skill (sooner in a quick game)
export const step1 = s => (s.quick ? QUICK_STEP1 : STEP1), step2 = s => (s.quick ? QUICK_STEP2 : STEP2);
export const HOLD = 10;            // goods one player can carry
export const HAND = 3;             // favour cards in hand
export const FAVOUR = 2, MOVE_OWN = 1, MOVE_OTHER = 2, CHARM = 2, SWAP = 2; // prices in goods
export const START_GOODS = 2;
/** Goods more at the start for later turns, to make up for going later (tuned by bot games), by number of players. */
export const EXTRA_GOODS = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3], 5: [0, 1, 2, 2, 3] }, QUICK_EXTRA = { 2: [0, 2], 3: [0, 2, 3], 4: [0, 1, 2, 3], 5: [0, 1, 2, 2, 3] };

/** The districts. a, b: the goods its people like (two of a and one of b win two voters...). perk: what holding it gives. */
export const DISTRICTS = [
  { id: 'station', name: 'Station Road', a: 'poster', b: 'tea', perk: 'poster', next: [1, 3, 4] },
  { id: 'lantern', name: 'Lantern Street', a: 'tune', b: 'poster', perk: 'tune', next: [0, 2, 4] },
  { id: 'clock', name: 'Clock Hill', a: 'tune', b: 'tea', perk: 'favour', next: [1, 4, 6] },
  { id: 'harbour', name: 'Harbour Row', a: 'pie', b: 'tune', perk: 'pie', next: [0, 4, 5] },
  { id: 'market', name: 'Market Cross', a: 'pie', b: 'tea', perk: 'least', next: [0, 1, 2, 3, 5, 6] },
  { id: 'duck', name: 'Duck Green', a: 'tea', b: 'pie', perk: 'tea', next: [3, 4, 6] },
  { id: 'orchard', name: 'The Orchards', a: 'poster', b: 'pie', perk: 'move', next: [2, 4, 5] },
];
export const ND = DISTRICTS.length;
/** Doors in each district (always odd) by number of players, and the days until the vote. */
export const DOORS = { 2: [9, 11, 11, 9, 13, 9, 11], 3: [9, 11, 11, 9, 13, 9, 11], 4: [9, 11, 11, 9, 13, 9, 11], 5: [11, 11, 11, 11, 13, 11, 11] };
export const QUICK_DOORS = { 2: [3, 5, 5, 3, 7, 3, 5], 3: [5, 5, 5, 5, 7, 5, 5], 4: [5, 5, 5, 5, 9, 5, 5], 5: [5, 7, 7, 5, 9, 5, 7] };
export const DAYS = { 2: 14, 3: 11, 4: 10, 5: 9 }, QUICK_DAYS = { 2: 7, 3: 6, 4: 5, 5: 5 };
/** Votes a district is worth to whoever holds it: a voter somewhere you don't hold is worth 1. */
export const VOTES = { 3: 5, 5: 8, 7: 11, 9: 14, 11: 17, 13: 20 };
export const majority = doors => (doors + 1) / 2;

export const FAVOURS = ['cousins', 'market', 'mixup', 'gossip', 'works', 'walk', 'photo'];
export const FAVOUR_NAME = { cousins: 'Cousins in Town', market: 'Bumper Hamper', mixup: 'Address Mix-up', gossip: 'Good Gossip', works: 'Road Works', walk: 'Long Dog Walk', photo: 'Front Page Photo' };
export const COPIES = { cousins: 4, market: 4, mixup: 3, gossip: 3, works: 3, walk: 3, photo: 4 };

/* ---------- lifecycle ---------- */
/** The next random number of this game, from the seed kept in the state (never shown: see view). */
function rand(s) { s.seed = (s.seed + 0x6D2B79F5) | 0; let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const fresh = () => ({ moves: 0, swap: false, bought: false, played: false, extra: false, grow: false, charm: false });
export const sizeOf = g => g.pie + g.poster + g.tea + g.tune;

export function setup(seats, rnd = Math.random, opts = {}) {
  const n = seats.length, quick = !!(opts && opts.quick), first = Math.floor(rnd() * n);
  const deck = shuffle(QUESTIONS.map((_, i) => i), rnd);
  const s = {
    quick, first, turn: first, day: 1, days: (quick ? QUICK_DAYS : DAYS)[n], phase: 'answer', over: false,
    doors: (quick ? QUICK_DOORS : DOORS)[n].slice(), voters: DISTRICTS.map(() => Array(n).fill(0)), held: DISTRICTS.map(() => null), shut: DISTRICTS.map(() => null),
    did: fresh(),
    players: seats.map((x, i) => ({
      bot: !!x.bot, goods: { pie: 0, poster: 0, tea: 0, tune: 0 }, lean: { host: 0, tinker: 0, gardener: 0, clipboard: 0, story: 0 },
      cards: [], q: deck.pop(), calm: false,
    })),
    questions: deck, favours: shuffle(FAVOURS.flatMap(f => Array(COPIES[f]).fill(f)), rnd), used: [],
    log: [], logSeq: 0, seed: Math.floor(rnd() * 4294967296) | 0,
  };
  for (let k = 0; k < n; k++) {
    const g = s.players[(first + k) % n].goods, kinds = shuffle(GOODS.slice(), rnd);
    for (let j = 0; j < START_GOODS + (quick ? QUICK_EXTRA : EXTRA_GOODS)[n][k]; j++) g[kinds[j % 4]]++;
  }
  glog(s, { k: 'begin', p: first });
  return s;
}
export const isOver = s => !!s.over;
export const actor = s => (s.over ? null : s.turn);

/** What one seat (null: a watcher) may see. Another player's favour cards are only a number; their question shows on
 *  their turn. The decks and the seed are never sent. */
export function view(s, you) {
  const v = JSON.parse(JSON.stringify(s)), me = Number.isInteger(you) ? you : -1;
  delete v.seed; delete v.questions; v.favourCount = s.favours.length + s.used.length; delete v.favours; delete v.used;
  v.players.forEach((p, i) => {
    p.cardCount = p.cards.length;
    if (i === me) return;
    if (!s.over) delete p.cards;
    if (i !== s.turn || s.phase !== 'answer' || s.over) delete p.q;
  });
  return v;
}

/* ---------- queries (work on full state and on views) ---------- */
export const holds = (s, i, perk) => DISTRICTS.some((d, j) => d.perk === perk && s.held[j] === i);
/** 0, 1 or 2: how many skills of a style this seat has. */
export const skill = (s, i, st) => { const n = s.players[i].lean[st]; return n >= step2(s) ? 2 : n >= step1(s) ? 1 : 0; };
export const free = (s, d) => { let n = s.doors[d]; for (const x of s.voters[d]) n -= x; return n; };
export const open = (s, d) => s.held[d] === null && s.shut[d] === null;
/** Goods that win n voters at once in a district. */
export function price(d, n) { const { a, b } = DISTRICTS[d], c = { pie: 0, poster: 0, tea: 0, tune: 0 }; c[a] = n > 1 ? 2 : 1; c[b] = n > 2 ? 2 : 1; return c; }
export const covers = (g, c) => g.pie >= c.pie && g.poster >= c.poster && g.tea >= c.tea && g.tune >= c.tune;
/** The voters a win of n really brings: hosts bring one more. */
export function brings(s, i, d, n) {
  const h = skill(s, i, 'host'), extra = !s.did.extra && (h === 2 || (h === 1 && n === 3)) ? 1 : 0;
  return Math.min(n + extra, free(s, d));
}
export const favourPrice = (s, i) => Math.max(0, FAVOUR - (holds(s, i, 'favour') ? 1 : 0) - (skill(s, i, 'story') > 0 ? 1 : 0));
export const moveLimit = (s, i) => (holds(s, i, 'move') ? 2 : 1);
/** Whether seat i may touch a voter of seat p: own ones always; others once between two of their turns, and never a full Clipboard's. */
export const mayTouch = (s, i, p) => i === p || (!s.players[p].calm && skill(s, p, 'clipboard') < 2);
export const movePrice = (s, i, p) => (i !== p ? MOVE_OTHER : skill(s, i, 'gardener') > 0 ? 0 : MOVE_OWN);
/** Any goods as payment: taken from what this seat has most of. */
export function spare(goods, n) {
  const g = { ...goods }, out = { pie: 0, poster: 0, tea: 0, tune: 0 };
  if (sizeOf(g) < n) return null;
  while (n-- > 0) { let best = GOODS[0]; for (const x of GOODS) if (g[x] > g[best]) best = x; g[best]--; out[best]++; }
  return out;
}
/** How many of one kind a swap costs now, and what it brings: a Tinker's first swap of the turn is better. */
export function swapRate(s, i) { const t = s.did.swap ? 0 : skill(s, i, 'tinker'); return { give: t ? 1 : SWAP, get: t === 2 ? 2 : 1 }; }
/** What an answer brings a seat: goods (with extras, before the carrying limit) and the style. */
export function answerGain(s, i, q, a) {
  const { style, goods } = QUESTIONS[q].ways[a], out = { pie: 0, poster: 0, tea: 0, tune: 0 }, p = s.players[i];
  for (const g of goods) out[g]++;
  const c = skill(s, i, 'clipboard'); if (c) out[goods[0]]++;
  for (const g of GOODS) if (holds(s, i, g)) out[g]++;
  if (holds(s, i, 'least')) { let low = GOODS[0]; for (const g of GOODS) if (p.goods[g] + out[g] < p.goods[low] + out[low]) low = g; out[low]++; }
  return { style, goods: out };
}
/** The votes of a seat now: districts held, and every voter elsewhere. */
export function tally(s, i) {
  let districts = 0, votes = 0, loose = 0, voters = 0;
  for (let d = 0; d < ND; d++) { voters += s.voters[d][i]; if (s.held[d] === i) { districts++; votes += VOTES[s.doors[d]]; } else loose += s.voters[d][i]; }
  return { districts, votes, loose, voters, total: votes + loose };
}
/** Place in the order of play: 0 goes first. */
export const place = (s, i) => (i - s.first + s.players.length) % s.players.length;
/** Most votes; a tie goes to more districts, then more voters in town, then whoever plays later in the day. */
export const ranking = s => s.players.map((_, seat) => { const t = tally(s, seat); return { seat, points: t.total, districts: t.districts, voters: t.voters, loose: t.loose, order: place(s, seat) }; })
  .sort((x, y) => y.points - x.points || y.districts - x.districts || y.voters - x.voters || y.order - x.order);

/* ---------- moves ---------- */
function glog(s, e) { if (!s.log) return; s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }
const isD = d => Number.isInteger(d) && d >= 0 && d < ND;
const isP = (s, p) => Number.isInteger(p) && p >= 0 && p < s.players.length;
const pay = (p, c) => { for (const g of GOODS) p.goods[g] -= c[g]; };
/** Lock in every district where somebody now has more than half of the doors. */
function settle(s) {
  for (let d = 0; d < ND; d++) if (s.held[d] === null) {
    const m = majority(s.doors[d]), w = s.voters[d].findIndex(x => x >= m);
    if (w >= 0) { s.held[d] = w; s.shut[d] = null; glog(s, { k: 'hold', p: w, d, n: VOTES[s.doors[d]] }); }
  }
}
const touch = (s, seat, p) => { if (p !== seat) s.players[p].calm = true; };
const why = (s, d) => (s.held[d] !== null ? 'That district is already decided.' : s.shut[d] !== null ? 'Road works: nobody can do anything there right now.' : null);
const left = 'That candidate was already troubled since their last turn. Leave them be for now.';
const firm = "A full Clipboard keeps its voters: they can't be moved or won over.";
const noTouch = (s, p) => (skill(s, p, 'clipboard') === 2 ? firm : left);

/**
 * Moves: {k:'answer', a}        take stand 0 or 1 on your question (first thing on a turn)
 *        {k:'win', d, n}        win 1, 2 or 3 voters in district d
 *        {k:'swap', g, to}      swap goods of one kind for another
 *        {k:'move', p, d, e}    move a voter of seat p from district d to its neighbour e
 *        {k:'favour'}           buy a favour card
 *        {k:'play', c, ...}     play one: cousins d,e; market; mixup d,e,p; gossip d,p; works d; walk d,e; photo s
 *        {k:'grow', d}          a second-step Gardener's free voter
 *        {k:'charm', d, p}      a second-step Storyteller wins over a voter
 *        {k:'end'}              end the turn
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The game is over.';
  if (seat !== s.turn) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const err = act(s, seat, m);
  if (err === null && !s.over) settle(s);
  if (err === null && !s.over && s.held.every(h => h !== null)) finish(s);
  return err;
}
function act(s, seat, m) {
  const p = s.players[seat];
  if (s.phase === 'answer') {
    if (m.k !== 'answer') return 'Answer your question first.';
    if (m.a !== 0 && m.a !== 1) return 'Pick one of the two stands.';
    const g = answerGain(s, seat, p.q, m.a), got = {}; let room = HOLD - sizeOf(p.goods);
    for (const x of GOODS) { got[x] = Math.min(room, g.goods[x]); room -= got[x]; p.goods[x] += got[x]; }
    p.lean[g.style]++;
    glog(s, { k: 'answer', p: seat, q: p.q, a: m.a, s: g.style, g: got });
    if (p.lean[g.style] === step1(s) || p.lean[g.style] === step2(s)) glog(s, { k: 'skill', p: seat, s: g.style, n: p.lean[g.style] === step2(s) ? 2 : 1 });
    if (s.log) p.q = s.day < s.days ? s.questions.pop() : null; // the next one, to think about while others play
    s.phase = 'act';
    return null;
  }
  switch (m.k) {
    case 'answer': return 'You have already answered today.';
    case 'end': return next(s);
    case 'win': {
      if (!isD(m.d) || ![1, 2, 3].includes(m.n)) return 'Pick a district and how many voters to win.';
      const w = why(s, m.d); if (w) return w;
      if (free(s, m.d) < m.n) return 'There are not enough free doors there.';
      const c = price(m.d, m.n); if (!covers(p.goods, c)) return "You don't have the goods for that.";
      const n = brings(s, seat, m.d, m.n); if (n > m.n) s.did.extra = true;
      pay(p, c); s.voters[m.d][seat] += n; glog(s, { k: 'win', p: seat, d: m.d, n }); return null;
    }
    case 'swap': {
      if (!GOODS.includes(m.g) || !GOODS.includes(m.to) || m.g === m.to) return 'Pick two different goods to swap.';
      const r = swapRate(s, seat); if (p.goods[m.g] < r.give) return "You don't have the goods for that.";
      p.goods[m.g] -= r.give; p.goods[m.to] += Math.min(r.get, HOLD - sizeOf(p.goods));
      if (skill(s, seat, 'tinker')) s.did.swap = true;
      glog(s, { k: 'swap', p: seat, g: m.g, n: r.give, to: m.to, m: r.get }); return null;
    }
    case 'move': {
      if (!isD(m.d) || !isD(m.e) || !isP(s, m.p)) return 'Pick a voter and a neighbouring district.';
      if (!DISTRICTS[m.d].next.includes(m.e)) return 'Voters only move to a district next door.';
      if (s.did.moves >= moveLimit(s, seat)) return 'You have no moves left this turn.';
      const w = why(s, m.d) || why(s, m.e); if (w) return w;
      if (!s.voters[m.d][m.p]) return 'There is no such voter there.';
      if (!free(s, m.e)) return 'There are not enough free doors there.';
      if (!mayTouch(s, seat, m.p)) return noTouch(s, m.p);
      const c = spare(p.goods, movePrice(s, seat, m.p)); if (!c) return "You don't have the goods for that.";
      pay(p, c); s.did.moves++; s.voters[m.d][m.p]--; s.voters[m.e][m.p]++; touch(s, seat, m.p);
      glog(s, { k: 'move', p: seat, o: m.p, d: m.d, e: m.e }); return null;
    }
    case 'favour': {
      if (s.did.bought) return 'One favour card a turn.';
      if (p.cards.length >= HAND) return `You can hold ${HAND} favour cards at most.`;
      if (!s.favours.length && !s.used.length) return 'There are no favour cards left.';
      const c = spare(p.goods, favourPrice(s, seat)); if (!c) return "You don't have the goods for that.";
      if (!s.favours.length) { s.favours = shuffle(s.used, () => rand(s)); s.used = []; }
      pay(p, c); p.cards.push(s.favours.pop()); s.did.bought = true; glog(s, { k: 'favour', p: seat }); return null;
    }
    case 'play': return play(s, seat, m);
    case 'grow': {
      if (skill(s, seat, 'gardener') < 2 || s.did.grow) return "You can't do that now.";
      if (!isD(m.d)) return 'Pick a district.';
      const w = why(s, m.d); if (w) return w;
      if (s.voters[m.d][seat] < 2) return 'You need two voters there first.';
      if (!free(s, m.d)) return 'There are not enough free doors there.';
      s.did.grow = true; s.voters[m.d][seat]++; glog(s, { k: 'grow', p: seat, d: m.d }); return null;
    }
    case 'charm': {
      if (skill(s, seat, 'story') < 2 || s.did.charm) return "You can't do that now.";
      const e = talk(s, seat, m); if (e) return e;
      const c = spare(p.goods, CHARM); if (!c) return "You don't have the goods for that.";
      pay(p, c); s.did.charm = true; swing(s, seat, m); glog(s, { k: 'charm', p: seat, o: m.p, d: m.d }); return null;
    }
  }
  return 'Unknown move.';
}
/** Whether a voter of seat m.p in m.d can be won over: an error text or null. */
function talk(s, seat, m) {
  if (!isD(m.d) || !isP(s, m.p) || m.p === seat) return "Pick another candidate's voter.";
  const w = why(s, m.d); if (w) return w;
  if (!s.voters[m.d][m.p]) return 'There is no such voter there.';
  if (!s.voters[m.d][seat]) return 'You need a voter of your own there first.';
  return mayTouch(s, seat, m.p) ? null : noTouch(s, m.p);
}
function swing(s, seat, m) { s.voters[m.d][m.p]--; s.voters[m.d][seat]++; touch(s, seat, m.p); }
function play(s, seat, m) {
  const p = s.players[seat], c = m.c, at = p.cards.indexOf(c), e = { k: 'play', p: seat, c };
  if (at < 0) return "You don't have that card.";
  if (s.did.played) return 'One favour card played a turn.';
  const pair = () => (!isD(m.d) || !isD(m.e) || m.d === m.e ? 'Pick two districts.' : why(s, m.d) || why(s, m.e));
  const near = () => (DISTRICTS[m.d].next.includes(m.e) ? null : 'Those two are not next to each other.');
  let w = null;
  if (c === 'cousins') {
    w = pair() || near() || (free(s, m.d) && free(s, m.e) ? null : 'There are not enough free doors there.'); if (w) return w;
    s.voters[m.d][seat]++; s.voters[m.e][seat]++; e.d = m.d; e.e = m.e;
  } else if (c === 'market') {
    if (sizeOf(p.goods) >= HOLD) return 'You have no room for more goods.';
    for (const g of GOODS) if (sizeOf(p.goods) < HOLD) p.goods[g]++;
  } else if (c === 'mixup') {
    w = pair() || near(); if (w) return w;
    if (!isP(s, m.p) || m.p === seat) return "Pick another candidate's voter.";
    if (!s.voters[m.d][seat] || !s.voters[m.e][m.p]) return 'There is no such voter there.';
    if (!mayTouch(s, seat, m.p)) return noTouch(s, m.p);
    s.voters[m.d][seat]--; s.voters[m.e][seat]++; s.voters[m.e][m.p]--; s.voters[m.d][m.p]++; touch(s, seat, m.p); e.d = m.d; e.e = m.e; e.o = m.p;
  } else if (c === 'gossip') {
    w = talk(s, seat, m); if (w) return w;
    swing(s, seat, m); e.d = m.d; e.o = m.p;
  } else if (c === 'works') {
    if (!isD(m.d)) return 'Pick a district.';
    w = why(s, m.d); if (w) return w;
    s.shut[m.d] = seat; e.d = m.d;
  } else if (c === 'walk') {
    w = pair(); if (w) return w;
    const n = Math.min(2, s.voters[m.d][seat], free(s, m.e));
    if (!s.voters[m.d][seat]) return 'There is no such voter there.';
    if (!n) return 'There are not enough free doors there.';
    s.voters[m.d][seat] -= n; s.voters[m.e][seat] += n; e.d = m.d; e.e = m.e; e.n = n;
  } else if (c === 'photo') {
    if (!STYLES.includes(m.s)) return 'Pick a style.';
    p.lean[m.s]++; e.s = m.s;
  }
  p.cards.splice(at, 1); s.used.push(c); s.did.played = true; glog(s, e);
  if (c === 'photo' && (p.lean[m.s] === step1(s) || p.lean[m.s] === step2(s))) glog(s, { k: 'skill', p: seat, s: m.s, n: p.lean[m.s] === step2(s) ? 2 : 1 });
  return null;
}
function next(s) {
  s.turn = (s.turn + 1) % s.players.length;
  if (s.turn === s.first) { if (s.day >= s.days) { finish(s); return null; } s.day++; glog(s, { k: 'day', n: s.day }); }
  s.phase = 'answer'; s.did = fresh(); s.players[s.turn].calm = false;
  for (let d = 0; d < ND; d++) if (s.shut[d] === s.turn) s.shut[d] = null;
  return null;
}
function finish(s) { s.over = true; s.phase = 'over'; glog(s, { k: 'over', p: ranking(s)[0].seat }); }
/** A stuck seat (the table's guards may call this): take the first stand, or end the turn. */
export function pass(s) { if (!s.over && applyMove(s, s.turn, s.phase === 'answer' ? { k: 'answer', a: 0 } : { k: 'end' })) s.over = true; }

/** The ways to play one favour card now. Works on the owner's view too. */
export function cardPlays(s, seat, c) {
  const out = [], n = s.players.length, ds = []; for (let d = 0; d < ND; d++) if (open(s, d)) ds.push(d);
  if (c === 'market') { if (sizeOf(s.players[seat].goods) < HOLD) out.push({ k: 'play', c }); }
  else if (c === 'photo') for (const st of STYLES) out.push({ k: 'play', c, s: st });
  else if (c === 'works') for (const d of ds) out.push({ k: 'play', c, d });
  else if (c === 'gossip') { for (const d of ds) if (s.voters[d][seat]) for (let p = 0; p < n; p++) if (p !== seat && s.voters[d][p] && mayTouch(s, seat, p)) out.push({ k: 'play', c, d, p }); }
  else for (const d of ds) for (const e of ds) {
    if (d === e) continue;
    const near = DISTRICTS[d].next.includes(e);
    if (c === 'cousins') { if (d < e && near && free(s, d) && free(s, e)) out.push({ k: 'play', c, d, e }); }
    else if (c === 'walk') { if (s.voters[d][seat] && free(s, e)) out.push({ k: 'play', c, d, e }); }
    else if (c === 'mixup' && near && s.voters[d][seat]) for (let p = 0; p < n; p++) if (p !== seat && s.voters[e][p] && mayTouch(s, seat, p)) out.push({ k: 'play', c, d, e, p });
  }
  return out;
}
/** The voters this seat can move now: [{k:'move', p, d, e}]. */
export function voterMoves(s, seat) {
  const out = [], have = sizeOf(s.players[seat].goods); if (s.did.moves >= moveLimit(s, seat)) return out;
  for (let d = 0; d < ND; d++) if (open(s, d)) for (const e of DISTRICTS[d].next) if (open(s, e) && free(s, e)) for (let p = 0; p < s.players.length; p++) if (s.voters[d][p] && mayTouch(s, seat, p) && have >= movePrice(s, seat, p)) out.push({ k: 'move', p, d, e });
  return out;
}
export const winMoves = (s, seat) => { const out = []; for (let d = 0; d < ND; d++) if (open(s, d)) for (let n = 1; n <= 3; n++) if (free(s, d) >= n && covers(s.players[seat].goods, price(d, n))) out.push({ k: 'win', d, n }); return out; };
export const canBuy = (s, seat) => { const p = s.players[seat]; return !s.did.bought && (p.cards ? p.cards.length : p.cardCount) < HAND && (s.favours ? s.favours.length + s.used.length : s.favourCount) > 0 && sizeOf(p.goods) >= favourPrice(s, seat); };
export const growMoves = (s, seat) => { const out = []; if (skill(s, seat, 'gardener') === 2 && !s.did.grow) for (let d = 0; d < ND; d++) if (open(s, d) && s.voters[d][seat] >= 2 && free(s, d)) out.push({ k: 'grow', d }); return out; };
export const charmMoves = (s, seat) => (skill(s, seat, 'story') === 2 && !s.did.charm && sizeOf(s.players[seat].goods) >= CHARM ? cardPlays(s, seat, 'gossip').map(({ d, p }) => ({ k: 'charm', d, p })) : []);
export function swapMoves(s, seat) { const r = swapRate(s, seat), g = s.players[seat].goods, out = []; for (const a of GOODS) if (g[a] >= r.give) for (const b of GOODS) if (a !== b) out.push({ k: 'swap', g: a, to: b }); return out; }
/** Every legal move of a seat. */
export function legalMoves(s, seat = actor(s)) {
  if (s.over || seat !== s.turn) return [];
  if (s.phase === 'answer') return [{ k: 'answer', a: 0 }, { k: 'answer', a: 1 }];
  const p = s.players[seat], out = [...winMoves(s, seat), ...growMoves(s, seat), ...charmMoves(s, seat), ...voterMoves(s, seat), ...swapMoves(s, seat)];
  if (canBuy(s, seat)) out.push({ k: 'favour' });
  if (!s.did.played) for (const c of new Set(p.cards)) out.push(...cardPlays(s, seat, c));
  out.push({ k: 'end' });
  return out;
}

/* ---------- bots and suggestions ---------- */
// A bot reads only what its seat may see: the board, everyone's goods and styles, its own cards and question. It rates
// a position by the votes it expects in the end: for each district the chance that each player gets past half of the
// doors, voters elsewhere, and what goods, cards, perks and style steps can still bring in the days left. Medium takes
// the best next step; Hard also plays each good step on to the end of its turn before choosing.

/** The bot's weights, tuned by self-play. */
export const T = {
  close: 0.75,     // how fast the chance of a district falls with each voter still needed
  nobody: 0.22,    // the chance that nobody gets it, against somebody one voter away
  rival: 0.55,     // how much the strongest rival's votes count against mine (two players: much more)
  good: 0.95,      // votes a good is worth with days to come
  same: 0.12,      // less for each good of a kind past the second
  card: 1.7,       // a favour card in the hand
  perk: 0.85,      // a district's perk, for each day left
  step: 0.42,      // a style skill, for each day left
};
const PERK = { pie: 1, poster: 1, tea: 1, tune: 1, least: 1.1, favour: 0.5, move: 0.4 };
const SKILL = { host: [0.6, 1.3], tinker: [0.8, 1.7], gardener: [0.5, 2.4], clipboard: [1, 1.5], story: [0.6, 2] };

/** A copy that moves can be tried on: no log, no decks. */
function fork(s) {
  return {
    quick: s.quick, first: s.first, turn: s.turn, day: s.day, days: s.days, phase: s.phase, over: false, doors: s.doors, did: { ...s.did },
    voters: s.voters.map(x => x.slice()), held: s.held.slice(), shut: s.shut.slice(), log: null, used: [], favours: [],
    players: s.players.map(p => ({ goods: { ...p.goods }, lean: { ...p.lean }, cards: p.cards ? p.cards.slice() : null, cardCount: p.cards ? p.cards.length : p.cardCount, q: p.q, calm: p.calm })),
  };
}
const odds = new Float64Array(6);
/** Expected votes for a seat from here (see above), against the others. */
export function worth(s, seat, t = T) {
  const n = s.players.length, votes = new Float64Array(n), late = s.days - s.day; let perks = 0;
  for (let d = 0; d < ND; d++) {
    const row = s.voters[d], V = VOTES[s.doors[d]], h = s.held[d];
    if (h !== null) { for (let i = 0; i < n; i++) votes[i] += i === h ? V : row[i]; if (h === seat) perks += PERK[DISTRICTS[d].perk]; continue; }
    const room = free(s, d), m = majority(s.doors[d]); let sum = t.nobody * (1 + 3 / (late + 1));
    for (let i = 0; i < n; i++) { const need = m - row[i]; odds[i] = need > room ? 0 : Math.exp(-t.close * (need - 1) * (1 + 1.5 / (late + 1))); sum += odds[i]; }
    for (let i = 0; i < n; i++) { const c = odds[i] / sum; votes[i] += c * V + (1 - c) * row[i]; if (i === seat) perks += c * 0.6 * PERK[DISTRICTS[d].perk]; }
  }
  let top = -1, all = 0; for (let i = 0; i < n; i++) if (i !== seat) { top = Math.max(top, votes[i]); all += votes[i]; }
  const p = s.players[seat]; let v = votes[seat] - (n === 2 ? 0.9 * top : t.rival * top + 0.3 * all / (n - 1));
  if (late > 0 || s.phase === 'answer') {
    let g = 0; for (const x of GOODS) { const k = p.goods[x]; for (let j = 0; j < k; j++) g += t.good - (j > 1 ? t.same * (j - 1) : 0); }
    v += g * (late ? 1 : 0.6);
  }
  v += (p.cards ? p.cards.length : 0) * (late ? t.card : 0) + perks * t.perk * late;
  for (const st of STYLES) { const k = p.lean[st], S = SKILL[st]; const a = k >= step1(s) ? S[0] : k ? S[0] * 0.35 : 0, to = step2(s) - k, b = to <= 0 ? S[1] : to === 1 ? S[1] * 0.4 : to === 2 ? S[1] * 0.12 : 0; v += (a + b) * t.step * late * 1.6; }
  return v;
}
/** The position after a move, or null when it is refused. A bought card is a card, whichever it is. */
function after(s, seat, m) {
  const f = fork(s);
  if (m.k === 'end') return f;
  if (m.k === 'favour') { const p = f.players[seat], c = spare(p.goods, favourPrice(f, seat)); for (const g of GOODS) p.goods[g] -= c[g]; p.cards.push('?'); f.did.bought = true; return f; }
  return applyMove(f, seat, m) ? null : f;
}
function step(s, seat, moves, t) {
  const out = [];
  for (const m of moves) { const f = after(s, seat, m); if (f) out.push({ m, f, v: worth(f, seat, t) - (m.k === 'play' ? 0 : 0.01) }); }
  return out.sort((a, b) => b.v - a.v);
}
/** Play a turn on greedily and give the best value on the way. */
function onward(f, seat, t, depth) {
  let v = worth(f, seat, t), cur = f;
  while (depth-- > 0) { const r = step(cur, seat, legalMoves(cur, seat).filter(m => m.k !== 'end' && m.k !== 'favour'), t); if (!r.length || (r[0].v <= v && depth < 1)) break; cur = r[0].f; v = Math.max(v, r[0].v); if (r[0].v < v - 1.5) break; }
  return v;
}
/** Every legal move of a seat, best first: [{m, v}]. */
export function rankMoves(s, seat, rnd = Math.random, level = 'hard', t = T) {
  if (s.over || seat !== s.turn) return [];
  const all = step(s, seat, legalMoves(s, seat), t);
  for (const x of all) x.v += rnd() * 0.02;
  if (level === 'hard' || s.phase === 'answer') {
    const deep = s.phase === 'answer' ? 2 : 6;
    all.slice(0, deep).forEach(x => { if (x.m.k !== 'end') x.v = Math.max(x.v, onward(x.f, seat, t, 4)); });
  }
  all.sort((a, b) => b.v - a.v);
  return all.map(({ m, v }) => ({ m, v }));
}
export const botMove = (s, seat, rnd = Math.random, level = 'hard') => rankMoves(s, seat, rnd, level)[0].m;

const some = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
/** Plain-English description of a move (the looks reword these, see their patterns). */
export function describe(s, seat, m) {
  const D = d => DISTRICTS[d].name;
  if (m.k === 'answer') return `Answer: ${QUESTIONS[s.players[seat].q].ways[m.a].text}`;
  if (m.k === 'win') return `Win ${some(brings(s, seat, m.d, m.n), 'voter')} in ${D(m.d)}`;
  if (m.k === 'swap') { const r = swapRate(s, seat); return `Swap ${r.give} ${GOOD_NAME[m.g]} for ${r.get} ${GOOD_NAME[m.to]}`; }
  if (m.k === 'move') return m.p === seat ? `Move your voter from ${D(m.d)} to ${D(m.e)}` : `Move a rival voter from ${D(m.d)} to ${D(m.e)}`;
  if (m.k === 'favour') return 'Buy a favour card';
  if (m.k === 'grow') return `Grow one voter in ${D(m.d)}`;
  if (m.k === 'charm') return `Win over a rival voter in ${D(m.d)}`;
  if (m.k === 'end') return 'End your turn';
  const c = `Play ${FAVOUR_NAME[m.c]}`;
  return m.s ? `${c}: ${STYLE_NAME[m.s]}` : m.e !== undefined ? `${c}: ${D(m.d)}, ${D(m.e)}` : m.d !== undefined ? `${c}: ${D(m.d)}` : c;
}
/** Up to 3 suggested moves: the best, then the best of other kinds. */
export function suggest(s, seat) {
  if (s.over || seat !== s.turn) return [];
  const out = [], seen = new Set();
  for (const { m } of rankMoves(s, seat, () => 0.5)) {
    const key = m.k === 'win' ? `w${m.d}` : m.k === 'answer' ? `a${m.a}` : m.k === 'play' ? `p${m.c}` : m.k;
    if (seen.has(key)) continue; seen.add(key);
    out.push({ move: m, text: describe(s, seat, m) });
    if (out.length === 3) break;
  }
  return out;
}
