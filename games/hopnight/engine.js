// Hopnight rules engine. Pure ES module shared by the game server (authoritative) and the browser (for drawing).
// No DOM, no network.
//
// A night at the fair, one hour a round. Six stalls; four are open each hour, each showing its points. Everyone
// picks one open stall in secret at the same time (the `actors` contract: see docs/MAP.md, "Picks at the same
// time"), and the picks are shown together. A stall's points are split evenly (rounded down) among everyone who
// went there. A lone visitor gets +3, and your first visit to a stall gets +2 (a stamp on your card).
// Before picking you may post one public "heading to…" sign an hour; it may be a bluff. Once a game you may take
// the shortcut: you pick after everyone else's picks are shown. Most points after the last hour wins; a tie goes
// to whoever has more stamps.
import { stillToPick, hidePicks } from '../together.js?v=my0g8dt7';

export const meta = {
  id: 'hopnight',
  name: 'Hopnight',
  minPlayers: 3,
  maxPlayers: 6,
  bots: true,
  skins: ['bangla', 'desi'], // other looks for the same rules (see view.js, desi.js, bangla.js)
  blurb: 'Festival night: everyone picks a stall in secret, and a stall\'s points are split among everyone who went. Go where the crowd isn\'t. Best with 5 or 6.',
  time: '5–10 min',
  times: { 3: '5 min', 4: '6 min', 5: '8 min', 6: '8–10 min' }, // roughly, by number of players
  quick: { 3: '3 min', 4: '4 min', 5: '5 min', 6: '5–6 min' }, // the quick game: 5 hours instead of 8
};

export const STALLS = 6;          // stalls at the fair (ids 0..5)
export const OPEN = 4;            // open each hour
export const ROUNDS = 8, QUICK_ROUNDS = 5;
export const LOW = 4, HIGH = 12;  // a stall's points in an hour
export const LONE = 3;            // bonus for the only visitor at a stall
export const FIRST = 2;           // bonus for a first visit (a new stamp)
export const START_HOUR = 19;     // the first hour is 7 pm
/** Classic stall names (the looks rename them in view.js). */
export const STALL_NAME = ['Big Wheel', 'Carousel', 'Main Stage', 'Food Row', 'Fortune Tent', 'Fireworks Hill'];
export const WAIT = 'wait';       // a pick held back by the shortcut

/** The hour a round is, on a 24-hour clock (quick games start later, so they also end at 3 am). */
export const hourOf = (s, r = s.round) => (START_HOUR + (ROUNDS - s.rounds) + r) % 24;

/* ---------- lifecycle ---------- */
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/** The whole night is dealt at the start from rnd (seeded for a weekly table), so play needs no more random numbers. */
export function setup(seats, rnd = Math.random, opts = {}) {
  const rounds = opts && opts.quick ? QUICK_ROUNDS : ROUNDS;
  const night = [];
  for (let r = 0; r < rounds; r++) {
    // every stall closes at least once in a while: never the same two closed two hours running
    let open;
    do { open = shuffle([...Array(STALLS).keys()], rnd).slice(0, OPEN).sort((a, b) => a - b); }
    while (r && night[r - 1].open.join() === open.join());
    const val = {}; open.forEach(id => { val[id] = LOW + Math.floor(rnd() * (HIGH - LOW + 1)); });
    night.push({ open, val });
  }
  const n = seats.length;
  return {
    rounds, round: 0, night, over: false,
    picks: Array(n).fill(null), signs: Array(n).fill(null), second: false, late: [],
    players: seats.map(sx => ({ bot: !!sx.bot, points: 0, stamps: [], lone: 0, shortcut: true })),
    shown: null, history: [], log: [{ k: 'start', seq: 1 }], logSeq: 1,
  };
}
export const isOver = s => !!s.over;
/** Every seat that may pick now: before the reveal, the seats still to pick; after it, the seats on the shortcut. */
export const actors = s => (s.over ? [] : s.second ? s.picks.flatMap((p, i) => (p === WAIT ? [i] : [])) : stillToPick(s.picks));
/** The first of them, for tools that step one seat at a time. */
export const actor = s => { const a = actors(s); return a.length ? a[0] : null; };
/** The stalls open this hour and their points. */
export const hourNow = s => s.night[Math.min(s.round, s.rounds - 1)];
/** Points first, then stamps. */
export const ranking = s => s.players.map((p, seat) => ({ seat, points: p.points, stamps: p.stamps.length }))
  .sort((a, b) => b.points - a.points || b.stamps - a.stamps);

/** What one seat (null: a watcher) may see. Before the reveal: only its own pick, and who else has picked (a seat
 *  on the shortcut looks like any other seat that has picked). After it, for the shortcut seats: everyone's first
 *  picks, but not what the other shortcut seats now pick. */
export function view(s, you) {
  const v = JSON.parse(JSON.stringify(s));
  const me = Number.isInteger(you) ? you : -1;
  if (!s.second) {
    v.picks = hidePicks(s.picks, me);
    s.picks.forEach((p, i) => { if (p === WAIT && i !== me) v.players[i].shortcut = true; });
  } else {
    v.picks = s.picks.map((p, i) => (i === me || !s.late.includes(i) ? p : p === WAIT ? WAIT : true));
  }
  return v;
}

/* ---------- moves ---------- */
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }
const isOpen = (s, n) => Number.isInteger(n) && hourNow(s).open.includes(n);

/**
 * Moves: {k:'pick', n, sign?} pick open stall n (sign: also post a sign first, before the reveal only)
 *        {k:'sign', n}  post a public "heading to…" sign (once an hour, before your pick; it may be a bluff)
 *        {k:'shortcut'} wait and pick after everyone else's picks are shown (once a game)
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The night is over.';
  if (!actors(s).includes(seat)) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const p = s.players[seat];
  const postSign = n => {
    if (s.second) return 'Signs go up before the picks are shown.';
    if (s.signs[seat] !== null) return 'You have already put up a sign this hour.';
    if (!isOpen(s, n)) return 'That stall is closed this hour.';
    s.signs[seat] = n; glog(s, { k: 'sign', p: seat, n });
    return null;
  };
  if (m.k === 'sign') return postSign(m.n);
  if (m.k === 'shortcut') {
    if (s.second) return 'You are already on the shortcut.';
    if (!p.shortcut) return 'You have used your shortcut.';
    p.shortcut = false; s.picks[seat] = WAIT;
    return next(s);
  }
  if (m.k === 'pick') {
    if (!isOpen(s, m.n)) return 'That stall is closed this hour.';
    if (m.sign !== undefined && m.sign !== null) { const err = postSign(m.sign); if (err) return err; }
    s.picks[seat] = m.n;
    return next(s);
  }
  return 'Unknown move.';
}

/** After a pick: start the shortcut picks, or show the picks and score the hour once every pick is in. */
function next(s) {
  if (actors(s).length) return null;
  if (!s.second && s.picks.includes(WAIT)) {
    s.second = true; s.late = s.picks.flatMap((p, i) => (p === WAIT ? [i] : []));
    glog(s, { k: 'shortcut', ps: s.late.slice(), picks: s.picks.slice() });
    return null;
  }
  score(s);
  return null;
}
function score(s) {
  const h = hourNow(s), crowd = {};
  s.picks.forEach(n => { crowd[n] = (crowd[n] || 0) + 1; });
  const gain = s.picks.map((n, i) => {
    const p = s.players[i], k = crowd[n], first = !p.stamps.includes(n);
    const pts = Math.floor(h.val[n] / k) + (k === 1 ? LONE : 0) + (first ? FIRST : 0);
    p.points += pts; if (k === 1) p.lone++; if (first) p.stamps.push(n);
    return { pts, lone: k === 1, first };
  });
  s.shown = { round: s.round, picks: s.picks.slice(), signs: s.signs.slice(), late: s.late.slice(), gain, crowd };
  s.history.push({ open: h.open.slice(), val: { ...h.val }, picks: s.picks.slice(), signs: s.signs.slice(), late: s.late.slice() });
  glog(s, { k: 'hour', round: s.round, picks: s.picks.slice(), gain: gain.map(g => g.pts), late: s.late.slice() });
  s.picks = s.picks.map(() => null); s.signs = s.signs.map(() => null); s.second = false; s.late = [];
  s.round++;
  if (s.round >= s.rounds) { s.over = true; glog(s, { k: 'end' }); }
}

/* ---------- reading the crowd (bots and suggestions) ---------- */
// Every bot works on view(s, seat), so it can never see another seat's hidden pick. Inside, an hour is plain arrays
// over its open stalls (index j = h.open[j]): vals[j] its points, fb[i][j] seat i's first-visit bonus there, and a
// crowd q[i][j] each seat's chance of going there. Outside (crowdOf, expected), a crowd is keyed by stall id.

/** Points seat i expects at open stall j: the points split among everyone there, the lone bonus, the first visit. */
function gain(vals, fbi, i, j, q, extra = 0) {
  const dist = [1, 0, 0, 0, 0, 0, 0, 0]; let len = 1; // dist[k]: chance that k of the other seats go there
  for (let o = 0; o < q.length; o++) {
    if (o === i) continue;
    const x = q[o][j]; if (!x) continue;
    for (let k = len; k > 0; k--) dist[k] = dist[k] * (1 - x) + dist[k - 1] * x;
    dist[0] *= 1 - x; len++;
  }
  let e = 0;
  for (let k = 0; k < len; k++) { const c = k + extra; e += dist[k] * (Math.floor(vals[j] / (c + 1)) + (c === 0 ? LONE : 0)); }
  return e + fbi[j];
}
function soft(xs, temp) {
  let top = -Infinity; for (const x of xs) if (x > top) top = x;
  const w = xs.map(x => Math.exp((x - top) / temp)); let sum = 0; for (const x of w) sum += x;
  return w.map(x => x / sum);
}
const hourArrays = (h, stamps) => ({ vals: h.open.map(n => h.val[n]), fb: stamps.map(st => h.open.map(n => (st.includes(n) ? 0 : FIRST))) });
const toIds = (h, row) => Object.fromEntries(h.open.map((n, j) => [n, row[j]]));
const toRow = (h, d) => h.open.map(n => (d && d[n]) || 0);

/** What a bot weighs at open stall j: its own expected points, less the average of the others' (in 2 players the
 *  gap is all that counts). Going where others go costs them points too. */
function worth(A, seat, j, q) {
  const w = 1 / Math.max(1, q.length - 1);
  const rest = q.map((r, i) => (i === seat ? [0, 0, 0, 0] : r));
  let others = 0;
  for (let i = 0; i < q.length; i++) {
    if (i === seat) continue;
    for (let k = 0; k < A.vals.length; k++) if (q[i][k]) others += w * q[i][k] * gain(A.vals, A.fb[i], i, k, rest, k === j ? 1 : 0);
  }
  return gain(A.vals, A.fb[seat], seat, j, q) - others;
}

// The kinds of picker a bot imagines: g goes for the biggest number, u goes anywhere, a reads the crowd loosely,
// b reads it sharply, h plays like a Hard bot. A seat is a mix of them (weights adding up to 1), or `fixed` when its
// pick is known. Bots know which seats are bots (the board shows it) and that every bot at a table plays at the
// table's level, so a Hard bot pictures the other bots as playing like itself and reads only the people.
const HARD_TEMP = 1.0;
const PRIOR = { g: 0.3, u: 0.15, a: 0.35, b: 0.2 };
/** The crowd once it settles: every reader picks by what it expects given everyone else, over and over until the
 *  chances stop moving (eight damped steps are plenty). So a reader never assumes it alone spotted a quiet stall. */
function settle(A, kinds) {
  const m = A.vals.length, U = Array(m).fill(1 / m), G = A.fb.map(f => soft(A.vals.map((x, j) => x + f[j]), 0.8));
  let q = kinds.map(k => k.fixed || U);
  for (let it = 0; it < 8; it++) {
    q = q.map((qi, i) => {
      const k = kinds[i]; if (k.fixed) return qi;
      const e = A.vals.map((_, j) => gain(A.vals, A.fb[i], i, j, q));
      const a = k.a ? soft(e, 1.2) : null, b = k.b ? soft(e, 0.5) : null, hh = k.h ? soft(e, HARD_TEMP) : null;
      return qi.map((x, j) => 0.5 * x + 0.5 * ((k.g ? k.g * G[i][j] : 0) + (k.u ? k.u * U[j] : 0) + (a ? k.a * a[j] : 0) + (b ? k.b * b[j] : 0) + (hh ? k.h * hh[j] : 0)));
    });
  }
  return q;
}

/** Hard's reading of every seat from the public history: how well each kind of picker explains its past picks, and
 *  how often its past signs told the truth. Kept for the last few histories, as every bot at a table asks the same. */
const READS = new Map();
function readSeats(v) {
  const key = v.players.length + JSON.stringify(v.history);
  if (READS.has(key)) return READS.get(key);
  const now = v.players.map(() => []), w = v.players.map(() => ({ ...PRIOR })), signs = v.players.map(() => [0, 0]);
  for (const h of v.history) {
    const A = hourArrays(h, now), loose = settle(A, now.map(() => ({ a: 1 }))), sharp = settle(A, now.map(() => ({ b: 1 })));
    h.picks.forEach((n, i) => {
      const j = h.open.indexOf(n);
      if (!h.late.includes(i)) { // a shortcut pick was made with the picks in view: it says little
        const G = soft(A.vals.map((x, k) => x + A.fb[i][k]), 0.8);
        const like = { g: G[j], u: 1 / h.open.length, a: loose[i][j], b: sharp[i][j] };
        let t = 0; for (const k in like) { w[i][k] *= 0.15 / h.open.length + 0.85 * like[k]; t += w[i][k]; }
        for (const k in like) w[i][k] /= t;
      }
      if (h.signs[i] !== null) { signs[i][0]++; if (h.signs[i] === n) signs[i][1]++; }
    });
    h.picks.forEach((n, i) => { if (!now[i].includes(n)) now[i].push(n); });
  }
  const out = { w, trust: signs.map(([all, honest]) => (honest + 1) / (all + 2)) };
  if (READS.size > 40) READS.delete(READS.keys().next().value);
  READS.set(key, out);
  return out;
}

/** The crowd as a level sees it, as arrays (see above). Medium: everyone reads the crowd. Hard: each seat read from
 *  its habits, then its sign this hour, trusted as far as its signs have earned. Picks already shown are known. */
function crowd(v, seat, A, level) {
  const h = hourNow(v), fixed = i => (v.second && i !== seat && Number.isInteger(v.picks[i]) ? { fixed: h.open.map(n => (n === v.picks[i] ? 1 : 0)) } : null);
  if (level !== 'hard') return settle(A, v.players.map((_, i) => fixed(i) || { a: 1 }));
  const r = readSeats(v);
  const q = settle(A, v.players.map((_, i) => fixed(i) || (i === seat || v.players[i].bot ? { h: 1 } : r.w[i])));
  return q.map((qi, i) => {
    const j = h.open.indexOf(v.signs[i]), t = r.trust[i] * 0.8;
    return i === seat || fixed(i) || j < 0 ? qi : qi.map((x, k) => (1 - t) * x + (k === j ? t : 0));
  });
}
/** Each other seat's chance of going to each open stall, keyed by stall id (level: 'medium' or 'hard'). */
export function crowdOf(v, seat, level = 'hard') {
  const h = hourNow(v), A = hourArrays(h, v.players.map(p => p.stamps));
  return crowd(v, seat, A, level).map((row, i) => (i === seat ? {} : toIds(h, row)));
}
/** Points this seat expects at stall n this hour, given a crowd keyed by stall id. */
export function expected(v, seat, n, q) {
  const h = hourNow(v), A = hourArrays(h, v.players.map(p => p.stamps));
  return gain(A.vals, A.fb[seat], seat, h.open.indexOf(n), q.map(d => toRow(h, d)));
}

/** Every pick, scored by Hard's reading of the crowd (see worth), best first. */
export function rankMoves(s, seat, rnd = Math.random) {
  const v = view(s, seat), h = hourNow(v), A = hourArrays(h, v.players.map(p => p.stamps)), q = crowd(v, seat, A, 'hard');
  return h.open.map((n, j) => ({ m: { k: 'pick', n }, v: worth(A, seat, j, q) + rnd() * 0.01 })).sort((a, b) => b.v - a.v);
}

/** Whether a bot of this level takes its shortcut this hour. */
function wantsShortcut(v, seat, level, rnd) {
  const p = v.players[seat];
  if (!p.shortcut || v.second) return false;
  const left = v.rounds - v.round; // hours left, this one included
  if (left === 1) return true;
  if (level === 'easy') return rnd() < 0.12;
  if (level === 'medium') return left <= 3 && rnd() < 0.35;
  // Hard: when the hour is rich (a big stall to win or lose), or when it is behind late in the night
  const h = hourNow(v), top = Math.max(...h.open.map(n => h.val[n])), lead = Math.max(...v.players.map((q, i) => (i === seat ? -1 : q.points)));
  if (top >= 11 && left <= Math.ceil(v.rounds / 2)) return rnd() < 0.4; // a rich hour in the second half of the night
  return p.points < lead - 6 && left <= 3 && rnd() < 0.5;
}
/** A sign to post with the pick (or undefined): honest more often than not, so signs are worth reading, but never always. */
function signFor(v, seat, level, pick, rnd) {
  const h = hourNow(v), chance = { easy: 0.2, medium: 0.3, hard: 0.35 }[level], truth = { easy: 0.9, medium: 0.7, hard: 0.65 }[level];
  if (v.second || v.signs[seat] !== null || rnd() >= chance) return undefined;
  if (rnd() < truth) return pick;
  const others = h.open.filter(n => n !== pick);
  return others[Math.floor(rnd() * others.length)]; // a bluff: point somewhere else
}
const pickFrom = (p, rnd) => { let x = rnd(); for (let j = 0; j < p.length; j++) { x -= p[j]; if (x <= 0) return j; } return p.length - 1; };

/** A bot's move at a level. Easy mostly goes for the biggest number; Medium reads the crowd as a whole; Hard reads
 *  each person's habits and every sign, and knows how its fellow bots think. All three mix their picks, so no bot
 *  is easy to read (a table of identical bots that all dodge the big stall hands it to anyone who just goes there). */
export function levelMove(s, seat, level = 'hard', rnd = Math.random) {
  const v = view(s, seat), h = hourNow(v);
  if (wantsShortcut(v, seat, level, rnd)) return { k: 'shortcut' };
  let j;
  if (level === 'easy') j = rnd() < 0.2 ? Math.floor(rnd() * h.open.length) : pickFrom(soft(h.open.map(n => h.val[n]), 0.4), rnd);
  else {
    const hard = level !== 'medium', A = hourArrays(h, v.players.map(p => p.stamps)), q = crowd(v, seat, A, hard ? 'hard' : 'medium');
    j = pickFrom(soft(h.open.map((_, k) => worth(A, seat, k, q)), hard ? HARD_TEMP : 1.2), rnd);
  }
  const n = h.open[j], sign = signFor(v, seat, level, n, rnd);
  return sign === undefined ? { k: 'pick', n } : { k: 'pick', n, sign };
}
export const botMove = (s, seat, rnd = Math.random) => levelMove(s, seat, 'hard', rnd);
/** Nobody has a stuck turn in Hopnight, but a table's guards may call this: the seat picks the first open stall. */
export function pass(s) { const a = actor(s); if (a !== null) applyMove(s, a, { k: 'pick', n: hourNow(s).open[0] }); }

/** Plain-English description of a pick, with what this seat expects there. */
export function describe(s, seat, m) {
  const h = hourNow(s);
  if (m.k === 'shortcut') return 'Take the shortcut';
  if (m.k === 'sign') return `Put up a sign for ${STALL_NAME[m.n]}`;
  const v = view(s, seat), e = expected(v, seat, m.n, crowdOf(v, seat));
  return `${STALL_NAME[m.n]}: ${h.val[m.n]} points, about ${Math.round(e)} for you`;
}
/** Up to 3 suggested picks for a seat on move. */
export function suggest(s, seat) {
  if (!actors(s).includes(seat)) return [];
  return rankMoves(s, seat, () => 0.5).slice(0, 3).map(({ m }) => ({ move: m, text: describe(s, seat, m) }));
}
