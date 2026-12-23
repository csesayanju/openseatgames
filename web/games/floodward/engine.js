// Floodward rules engine. Pure ES module shared by the game server (authoritative)
// and the browser (for drawing). No DOM, no network.
//
// A cooperative game: everyone at the table is one team holding a river embankment in the monsoon.
// Eight villages stand along the river, upstream to downstream. Each tide the river rises at a few
// villages, each needing help of one kind (sandbags, boats, medicine, grain) and of some strength.
// Hands are secret. A tide has two picks, both made by everyone at once:
//   1. Lamps. Each player lights one lamp on a threatened village, in the colour of a kind they hold,
//      with a high flame (they hold that kind at 3 or 4) or a low flame (at 1 or 2), or keeps it dark.
//      The rules check a lamp against the hand, so a lamp never lies, but it does not bind you.
//   2. Help. Each player sends one card, face down, to a threatened village, or puts it in the granary.
// The cards are shown together. A village holds when the help sent reaches its need; a card of the
// wrong kind counts half (rounded up). A village that is not held floods for good, and the water it
// was short by spills into the next dry village downstream on the next tide.
// The team wins if at least KEEP villages are still dry after the last tide. Score: 10 a dry village,
// 1 a card in the granary.
import { stillToPick, hidePicks } from '../together.js?v=my05ilqi';

export const meta = {
  id: 'floodward',
  name: 'Floodward',
  minPlayers: 2,
  maxPlayers: 4,
  bots: true,
  coop: true, // everyone wins or loses together (ranking rows carry team: true)
  skins: ['bangla', 'desi'],
  blurb: 'Hold the river together. Light a lamp to show what help you carry, then send one card in secret. Every flood you miss spills into the next village.',
  time: '10–15 min',
  times: { 2: '10 min', 3: '12 min', 4: '15 min' }, // roughly; everyone picks at once, so more players add little
  quick: { 2: '6 min', 3: '7 min', 4: '8 min' },
};

export const VILLAGES = 8, TIDES = 10, QUICK_TIDES = 6, KEEP = 5, QUICK_KEEP = 6;
export const KINDS = ['sand', 'boat', 'medic', 'grain'];
/** Classic names (the looks have their own, see view.js, desi.js, bangla.js). */
export const KIND_NAME = { sand: 'Sandbags', boat: 'Boats', medic: 'Medicine', grain: 'Grain' };
export const VILLAGE_NAMES = ['Reedmouth', 'Willowford', 'Heronby', 'Kingfisher Bend', 'Mudlark', 'Saltmarsh', 'Ferrygate', 'Lowtide'];
/** Strengths of one kind's cards: 10 a kind, 40 in all. */
export const STRENGTHS = [1, 1, 1, 2, 2, 2, 3, 3, 4, 4];
export const HIGH = 3; // a high flame: the card is 3 or more
export const DRY_POINTS = 10;
export const handSize = n => (n === 2 ? 4 : 3);
/** How hard the river pushes, by players: threats a tide and the range of a fresh threat's need. */
export const RIVER = {
  2: { threats: [1, 2], need: [1, 3], late: 1 },
  3: { threats: [1, 1, 2, 2, 2], need: [1, 4], late: 1 },
  4: { threats: [2, 2, 2, 2, 2, 2, 2, 2, 3], need: [1, 4], late: 1 },
};
export const SPILL = 0; // a spill adds this to the water that was short

/** Card ids: kind letter + strength, e.g. 'b3' (Boats, 3). */
export const KIND_OF = { s: 'sand', b: 'boat', m: 'medic', g: 'grain' };
export const cardOf = id => ({ kind: KIND_OF[id[0]], v: +id.slice(1) });
export const cardId = (kind, v) => kind[0] + v;
export const FULL = KINDS.flatMap(k => STRENGTHS.map(v => cardId(k, v)));
/** What a card adds to a threat: its strength if the kind matches, else half, rounded up. */
export const helpOf = (id, kind) => { const c = cardOf(id); return c.kind === kind ? c.v : Math.ceil(c.v / 2); };
export const cardName = id => { const c = cardOf(id); return `${KIND_NAME[c.kind]} ${c.v}`; };

function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// The game keeps its random state in itself (s.rng), so the whole river follows from the deal and the moves:
// a seeded deal gives every team the same river.
function rngOf(s) {
  return () => { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];

/* ---------- queries ---------- */
export const dryCount = s => s.villages.filter(v => v.dry).length;
export const scoreOf = s => dryCount(s) * DRY_POINTS + s.granary.length;
export const isOver = s => !!s.over;
/** Everyone wins or loses together: one row per seat, all the same. */
export const ranking = s => s.villages && s.hands.map((_, seat) => ({ seat, points: scoreOf(s), won: s.won === true, team: true, dry: dryCount(s), stored: s.granary.length }));
export const threatAt = (s, v) => s.threats.find(t => t.v === v) || null;

/* ---------- lifecycle ---------- */
export function setup(seats, rnd = Math.random, opts = {}) {
  const n = seats.length;
  const s = {
    n, tide: 0, tides: opts.quick ? QUICK_TIDES : TIDES, keep: opts.quick ? QUICK_KEEP : KEEP, quick: !!opts.quick,
    phase: 'lamp', over: false, won: null,
    villages: Array.from({ length: VILLAGES }, () => ({ dry: true, flooded: 0, held: 0 })),
    threats: [], spill: [], lamps: seats.map(() => null), picks: seats.map(() => null),
    hands: seats.map(() => []), deck: [], discard: [], granary: [], shown: null,
    bots: seats.map(sx => !!sx.bot), log: [], logSeq: 0,
    rng: Math.floor(rnd() * 4294967296) | 0,
  };
  const r = rngOf(s);
  s.deck = shuffle(FULL.slice(), r);
  for (let i = 0; i < n; i++) for (let k = 0; k < handSize(n); k++) s.hands[i].push(s.deck.pop());
  nextTide(s);
  return s;
}

function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }

/** The river rises: spills from last tide, then fresh threats at other dry villages. */
function nextTide(s) {
  const r = rngOf(s), cfg = RIVER[s.n] || RIVER[4];
  s.tide++;
  const late = s.tide > Math.ceil(s.tides * 2 / 3) ? cfg.late : 0;
  const threats = [];
  for (const sp of s.spill) {
    if (!s.villages[sp.v].dry) continue;
    const t = threats.find(x => x.v === sp.v);
    if (t) t.need += sp.need; else threats.push({ v: sp.v, kind: sp.kind, need: sp.need, spill: true });
  }
  s.spill = [];
  const want = Math.max(threats.length, pick(cfg.threats, r));
  const free = s.villages.map((v, i) => i).filter(i => s.villages[i].dry && !threats.some(t => t.v === i));
  shuffle(free, r);
  while (threats.length < want && free.length) {
    const v = free.pop(), [lo, hi] = cfg.need;
    threats.push({ v, kind: pick(KINDS, r), need: lo + late + Math.floor(r() * (hi - lo + 1)), spill: false });
  }
  threats.sort((a, b) => a.v - b.v);
  s.threats = threats;
  s.phase = 'lamp';
  s.lamps = s.hands.map(() => null);
  s.picks = s.hands.map(() => null);
  glog(s, { k: 'tide', t: s.tide, threats: threats.map(t => ({ ...t })) });
}

/** Every seat still to pick this tide (seats with no cards left skip the help pick). */
export const actors = s => (s.over ? [] : stillToPick(s.picks));
/** The first seat still to pick, for tools and tests that step one seat at a time. */
export const actor = s => { const a = actors(s); return a.length ? a[0] : null; };

/** What one seat may see: its own hand, counts of the others', the deck's size, and only who has picked. */
export function view(s, you) {
  const v = JSON.parse(JSON.stringify(s));
  delete v.rng;
  v.deckCount = s.deck.length;
  delete v.deck;
  v.handCounts = s.hands.map(h => h.length);
  v.hands = s.hands.map((h, i) => (i === you ? h.slice() : null));
  v.picks = hidePicks(s.picks, you);
  return v;
}

/* ---------- moves ---------- */
/** Whether a lamp of this kind and flame is honest for this hand. */
export const lampFits = (hand, kind, high) => hand.some(id => { const c = cardOf(id); return c.kind === kind && (c.v >= HIGH) === !!high; });

/**
 * Moves. Lamp pick: {k:'lamp', v, kind, high} light a lamp on threatened village v, or {k:'dark'}.
 *        Help pick: {k:'send', c, v} send card c to threatened village v, or {k:'store', c} put it in the granary.
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The river has gone down. The game is over.';
  if (!actors(s).includes(seat)) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const hand = s.hands[seat];
  if (s.phase === 'lamp') {
    if (m.k === 'dark') s.picks[seat] = { k: 'dark' };
    else if (m.k === 'lamp') {
      if (!threatAt(s, m.v)) return 'Light your lamp on a village the river is rising at.';
      if (!KINDS.includes(m.kind)) return 'Unknown move.';
      if (!lampFits(hand, m.kind, m.high)) return 'A lamp must match a card in your hand.';
      s.picks[seat] = { k: 'lamp', v: m.v, kind: m.kind, high: !!m.high };
    } else return 'First light a lamp, or keep it dark.';
    if (!stillToPick(s.picks).length) showLamps(s);
    return null;
  }
  // help
  if (m.k !== 'send' && m.k !== 'store') return 'Send a card, or put one in the granary.';
  if (!hand.includes(m.c)) return "That card isn't in your hand.";
  if (m.k === 'send' && !threatAt(s, m.v)) return 'Send help to a village the river is rising at.';
  s.picks[seat] = m.k === 'send' ? { k: 'send', c: m.c, v: m.v } : { k: 'store', c: m.c };
  if (!stillToPick(s.picks).length) resolveTide(s);
  return null;
}

function showLamps(s) {
  s.lamps = s.picks.map(p => (p && p.k === 'lamp' ? { v: p.v, kind: p.kind, high: p.high } : null));
  s.phase = 'help';
  // a seat with no cards (only once the deck and discards are gone) has nothing to send
  s.picks = s.hands.map(h => (h.length ? null : { k: 'none' }));
  glog(s, { k: 'lamps', lamps: s.lamps.map(l => (l ? { ...l } : null)) });
  if (!stillToPick(s.picks).length) resolveTide(s);
}

function resolveTide(s) {
  const r = rngOf(s), commits = s.picks.map(p => ({ ...p }));
  commits.forEach((p, seat) => {
    if (p.k === 'send' || p.k === 'store') { const h = s.hands[seat]; h.splice(h.indexOf(p.c), 1); }
    if (p.k === 'store') s.granary.push(p.c);
  });
  const results = s.threats.map(t => {
    const sent = commits.filter(p => p.k === 'send' && p.v === t.v);
    const total = sent.reduce((a, p) => a + helpOf(p.c, t.kind), 0), held = total >= t.need;
    const res = { v: t.v, kind: t.kind, need: t.need, total, held, spillTo: null, spill: 0 };
    if (held) s.villages[t.v].held++;
    else {
      s.villages[t.v].dry = false; s.villages[t.v].flooded = s.tide;
      let to = t.v + 1; while (to < VILLAGES && !s.villages[to].dry) to++;
      if (to < VILLAGES) { res.spillTo = to; res.spill = t.need - total + SPILL; s.spill.push({ v: to, kind: t.kind, need: res.spill }); }
    }
    return res;
  });
  commits.forEach(p => { if (p.k === 'send') s.discard.push(p.c); });
  s.shown = { tide: s.tide, threats: s.threats.map(t => ({ ...t })), lamps: s.lamps.map(l => (l ? { ...l } : null)), commits, results };
  glog(s, { k: 'reveal', t: s.tide, commits, results, stored: commits.filter(p => p.k === 'store').length });
  // draw back up
  const size = handSize(s.n);
  for (let i = 0; i < s.n; i++) {
    while (s.hands[i].length < size) {
      if (!s.deck.length) { if (!s.discard.length) break; s.deck = shuffle(s.discard.splice(0), r); glog(s, { k: 'reshuffle', n: s.deck.length }); }
      s.hands[i].push(s.deck.pop());
    }
  }
  s.threats = [];
  if (dryCount(s) < s.keep) { s.over = true; s.won = false; s.phase = 'over'; s.picks = s.picks.map(() => null); glog(s, { k: 'end', won: false, dry: dryCount(s), score: scoreOf(s) }); return; }
  if (s.tide >= s.tides) { s.over = true; s.won = true; s.phase = 'over'; s.picks = s.picks.map(() => null); glog(s, { k: 'end', won: true, dry: dryCount(s), score: scoreOf(s) }); return; }
  nextTide(s);
}

/** A stand-in pick for a seat (move timer, dropped player): no lamp, or store the weakest card. */
export function pass(s) {
  const seat = actor(s); if (seat === null) return;
  if (s.phase === 'lamp') { applyMove(s, seat, { k: 'dark' }); return; }
  const h = s.hands[seat].slice().sort((a, b) => cardOf(a).v - cardOf(b).v);
  applyMove(s, seat, { k: 'store', c: h[0] });
}

/* ---------- bots and suggestions ---------- */
// Bots see only what a player sees: their own hand, the threats, the lamps once shown, and the cards already played
// (the discards and the granary are public). They never read another seat's hand or a pick that is not shown yet.

/** Cards nobody has shown yet (the deck and every hand), by id: public knowledge, the same for every seat. */
function unshown(s) {
  const left = {}; FULL.forEach(id => { left[id] = (left[id] || 0) + 1; });
  for (const id of [...s.discard, ...s.granary]) left[id]--;
  return left;
}
/** What a lamp promises a threat of this kind, on average, from the cards not shown yet. */
export function lampHelp(s, lamp, kind, left = unshown(s)) {
  let n = 0, sum = 0;
  for (const [id, c] of Object.entries(left)) {
    const x = cardOf(id); if (c <= 0 || x.kind !== lamp.kind || (x.v >= HIGH) !== lamp.high) continue;
    n += c; sum += c * (x.kind === kind ? x.v : Math.ceil(x.v / 2));
  }
  return n ? sum / n : (lamp.high ? 3.5 : 1.5) * (lamp.kind === kind ? 1 : 0.5);
}
// chance a threat is held, from the help expected and how many of those cards are only known by their lamp
const holdChance = (exp, need, unsure) => {
  if (!unsure) return exp >= need ? 1 : 0;
  const z = (exp - need + 0.5) / (0.35 + 0.4 * unsure);
  return 1 / (1 + Math.exp(-2.5 * z));
};
// a village lost costs its 10 points, more when its water spills into a dry village below, and far more near defeat
function floodCost(s, t) {
  let to = t.v + 1; while (to < VILLAGES && !s.villages[to].dry) to++;
  const tidesLeft = s.tides - s.tide, dry = dryCount(s);
  return DRY_POINTS + (to < VILLAGES && tidesLeft > 0 ? 4 : 0) + (dry - 1 < s.keep ? 40 : dry - 1 === s.keep ? 8 : 0);
}
// what keeping a card in hand is worth for later tides (strong cards more)
const keepValue = (s, id) => (s.tide >= s.tides ? 0 : 0.3 * cardOf(id).v);

/** The team plan from public information only (threats and lamps), so every bot works out the same one:
 *  each lamp-holder goes to one threat or stores. Returns the target of each seat (a village, or null: store)
 *  and the help expected at each threat. Ties go to the village a lamp was lit on, so a lamp means what it says. */
export function teamPlan(s) {
  const left = unshown(s), seats = s.lamps.map((l, i) => i), T = s.threats;
  const help = s.lamps.map(l => (l ? T.map(t => lampHelp(s, l, t.kind, left)) : null));
  const opts = s.lamps.map(l => (l ? [null, ...T.map((t, j) => j)] : [null]));
  let best = null, bestV = -Infinity;
  const cur = seats.map(() => null);
  const score = () => {
    let v = 0;
    T.forEach((t, j) => {
      let exp = 0, unsure = 0;
      cur.forEach((x, i) => { if (x === j) { exp += help[i][j]; unsure++; } });
      v += holdChance(exp, t.need, unsure) * floodCost(s, t);
    });
    cur.forEach((x, i) => { if (x === null) v += 1; else if (s.lamps[i] && T[x].v === s.lamps[i].v) v += 0.3; });
    return v;
  };
  const go = i => {
    if (i === seats.length) { const v = score(); if (v > bestV + 1e-9) { bestV = v; best = cur.slice(); } return; }
    for (const o of opts[i]) { cur[i] = o; go(i + 1); }
  };
  go(0);
  return { to: best.map(j => (j === null ? null : T[j].v)), help };
}

/** Help pick: the best card and target for this seat's real hand, if the others follow the team plan. */
function helpOptions(s, seat) {
  const plan = teamPlan(s), T = s.threats, opts = [];
  const exp = {}, unsure = {};
  T.forEach(t => { exp[t.v] = 0; unsure[t.v] = 0; });
  plan.to.forEach((v, i) => { if (i === seat || v === null) return; const j = T.findIndex(t => t.v === v); exp[v] += plan.help[i][j]; unsure[v]++; });
  const held = (t, add) => holdChance(exp[t.v] + add, t.need, unsure[t.v] + (add ? 0.01 : 0));
  const base = T.reduce((a, t) => a + held(t, 0) * floodCost(s, t), 0), mine = plan.to[seat];
  for (const c of new Set(s.hands[seat])) {
    for (const t of T) {
      const add = helpOf(c, t.kind), word = mine === t.v ? 0.8 : 0; // the others counted on you going where the plan sends you
      opts.push({ m: { k: 'send', c, v: t.v }, v: base + (held(t, add) - held(t, 0)) * floodCost(s, t) - keepValue(s, c) + word - Math.max(0, exp[t.v] + add - t.need) * 0.05 });
    }
    opts.push({ m: { k: 'store', c }, v: base + 1 - keepValue(s, c) + (mine === null ? 0.8 : 0) });
  }
  return opts;
}

/** Lamp pick: where this hand could do the most good, shown honestly. */
function lampOptions(s, seat) {
  const hand = s.hands[seat], opts = [], n = s.n;
  // the help this seat could add at each threat, with its best card there
  for (const t of s.threats) {
    const share = t.need / Math.max(1, Math.min(n, s.threats.length ? n / s.threats.length : 1)); // a fair share of the need
    for (const c of new Set(hand)) {
      const x = cardOf(c), add = helpOf(c, t.kind);
      const fit = Math.min(add, t.need) / t.need, waste = Math.max(0, add - t.need) * 0.08;
      const v = fit * floodCost(s, t) * 0.5 + (add >= share ? 1.5 : 0) + (x.kind === t.kind ? 1 : 0) + (t.spill ? 0.5 : 0) - waste - keepValue(s, c) * 0.3;
      const m = { k: 'lamp', v: t.v, kind: x.kind, high: x.v >= HIGH };
      const old = opts.find(o => o.m.k === 'lamp' && o.m.v === m.v && o.m.kind === m.kind && o.m.high === m.high);
      if (!old) opts.push({ m, v }); else old.v = Math.max(old.v, v);
    }
  }
  const best = Math.max(0, ...opts.map(o => o.v));
  opts.push({ m: { k: 'dark' }, v: best > 3 ? 0 : 2.5 });
  return opts;
}

/** Every pick for this seat, scored from the team's point of view, best first. */
export function rankMoves(s, seat, rnd = Math.random) {
  if (s.over || !s.hands[seat]) return [];
  const opts = s.phase === 'lamp' ? lampOptions(s, seat) : helpOptions(s, seat);
  opts.forEach(o => { o.v += rnd() * 0.01; });
  opts.sort((a, b) => b.v - a.v);
  return opts;
}
export function botMove(s, seat, rnd = Math.random) { const r = rankMoves(s, seat, rnd); return r.length ? r[0].m : { k: 'dark' }; }

/** Plain-English description of a pick. */
export function describe(s, seat, m) {
  const vn = v => VILLAGE_NAMES[v];
  if (m.k === 'dark') return 'Keep your lamp dark';
  if (m.k === 'lamp') return `Light a ${m.high ? 'high' : 'low'} ${KIND_NAME[m.kind]} lamp at ${vn(m.v)}`;
  if (m.k === 'store') return `Put ${cardName(m.c)} in the granary`;
  if (m.k === 'send') { const t = threatAt(s, m.v), h = t ? helpOf(m.c, t.kind) : 0; return `Send ${cardName(m.c)} to ${vn(m.v)} (+${h} of ${t ? t.need : 0})`; }
  return '';
}
/** Up to 3 suggested picks for this seat. */
export function suggest(s, seat) {
  return rankMoves(s, seat, () => 0.5).slice(0, 3).map(({ m }) => ({ move: m, text: describe(s, seat, m) }));
}
