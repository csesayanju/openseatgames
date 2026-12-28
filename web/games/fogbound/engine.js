// Fogbound rules engine. Pure ES module shared by the game server (authoritative)
// and the browser (for drawing). No DOM, no network.
//
// One player is the Smuggler, hidden in the fog of an archipelago. Everyone else crews the
// Harbour Patrol's four boats. The Smuggler wins by landing cargo at 3 harbours before dawn;
// each landing reveals where they are. The Patrol wins by sailing onto the Smuggler's island,
// trapping them, or holding out until dawn. After each patrol move, a boat hears oars if the
// Smuggler is one lane away.
//
// The public "fog" (every island the Smuggler could be on) is worked out only from public
// events, so every player, and the patrol bots, see the same deduction.

export const meta = {
  id: 'fogbound',
  name: 'Fogbound',
  minPlayers: 2,
  maxPlayers: 5,
  bots: true,
  blurb: 'One player is a smuggler hidden in the fog; everyone else crews the harbour patrol. Land 4 cargoes before dawn, or catch the smuggler first.',
  time: '15–25 min',
  times: { 2: '15 min', 3: '20 min', 4: '20–25 min', 5: '25 min' }, // roughly, by number of players (bots move at once, so less with bots)
  skins: ['bangla', 'desi'], // other looks for the same rules (see bangla.js)
};

export const NODES = [[98, 83], [254, 78], [364, 84], [480, 81], [635, 93], [739, 71], [871, 94], [176, 182], [323, 222], [438, 207], [544, 181], [695, 183], [810, 191], [97, 339], [233, 330], [364, 331], [494, 314], [654, 346], [778, 333], [882, 312], [155, 427], [312, 442], [448, 441], [586, 461], [668, 433], [847, 445], [78, 574], [246, 558], [343, 561], [520, 579], [608, 557], [739, 549], [907, 554]];
export const EDGES = [[0,1],[0,7],[1,2],[1,8],[2,3],[2,8],[3,9],[4,5],[4,10],[4,11],[5,6],[5,11],[5,12],[6,12],[7,8],[7,14],[8,9],[8,14],[9,10],[9,15],[9,16],[10,11],[11,12],[11,17],[12,18],[12,19],[13,14],[13,20],[14,15],[14,20],[14,21],[15,16],[15,21],[15,22],[16,17],[16,22],[16,23],[17,18],[18,19],[18,25],[20,21],[20,26],[20,27],[21,22],[21,27],[21,28],[22,23],[22,29],[23,24],[23,30],[24,30],[25,31],[25,32],[26,27],[27,28],[29,30],[30,31],[31,32]];
export const NAMES = ['Gannet Rock', 'Saltmarsh', 'Kelp Point', 'Cormorant Isle', 'Brine Key', 'Whalebone', 'Northlight', 'Heron Cay', 'Drowned Bell', 'Lantern Shoal', 'Tern Island', 'Old Mill', 'Mistral Head',
  'Wreckers Cove', 'Cobble Sound', 'Crown Island', 'Fogwatch', 'Sealhaven', 'Driftwood', 'Easterly', 'Puffin Ledge', 'Anchor Isle', 'The Narrows', 'Smugglers Rest', 'Oyster Bed',
  'Gale Point', 'Southmoor', 'Pebble Key', 'Lobster Pot', 'Coral Gate', 'Ropewalk', 'Mooring Isle', 'Farhaven'];
/** Harbours where the Smuggler can land cargo, one landing each. */
export const HARBOURS = [0, 3, 6, 13, 19, 26, 29, 32];
export const PATROL_START = [9, 15, 16, 22];
// Balanced with bot-vs-bot simulations: the Smuggler wins about half the time at every table size.
export const DROPS_TO_WIN = 4;
export const NIGHT_LENGTH = 18;   // smuggler moves before dawn
export const SAIL = 2;            // lanes per smuggler move
export const FAST_SAILS = 2;      // moves of SAIL + 1 lanes
export const START_GAP = 2;       // smuggler starts at least this far from every boat

export const N = NODES.length;
export const ADJ = Array.from({ length: N }, () => []);
EDGES.forEach(([a, b]) => { ADJ[a].push(b); ADJ[b].push(a); });
/** All-pairs lane distances. */
export const DIST = ADJ.map((_, s) => {
  const d = Array(N).fill(Infinity); d[s] = 0; const q = [s];
  while (q.length) { const u = q.shift(); for (const v of ADJ[u]) if (d[v] === Infinity) { d[v] = d[u] + 1; q.push(v); } }
  return d;
});
/** Islands the Smuggler may start on (public): not a harbour, and at least START_GAP lanes from every boat. */
export const START_CANDIDATES = [...Array(N).keys()].filter(i => !HARBOURS.includes(i) && PATROL_START.every(b => DIST[b][i] >= START_GAP));

function shuffle(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- queries ---------- */
export const boatNodes = s => s.boats.map(b => b.at);
/** How far the Smuggler may sail this turn: up to `range` lanes, one more with a fast sail. */
export const sailRange = fast => SAIL + (fast ? 1 : 0);
/** Every island within `range` lanes of any island in `from`, never passing through a patrol boat. */
export function reach(s, from, range) {
  const blocked = new Set(boatNodes(s));
  const seen = new Set(), out = new Set();
  let frontier = [...from];
  frontier.forEach(x => seen.add(x));
  for (let step = 0; step < range; step++) {
    const next = [];
    for (const u of frontier) for (const v of ADJ[u]) if (!blocked.has(v) && !seen.has(v)) { seen.add(v); out.add(v); next.push(v); }
    frontier = next;
  }
  return out;
}
/** Islands the Smuggler can end on this turn (always a different island). */
export function smugglerMoves(s, from, fast) {
  return [...reach(s, [from], sailRange(fast))].filter(v => v !== from);
}
/** An unused harbour, where the Smuggler can land cargo as they arrive. */
export const isOpenHarbour = (s, x) => HARBOURS.includes(x) && !s.used.includes(x);
function beginPatrol(s) {
  s.patrolQueue = s.roles.map((r, i) => (r === 'patrol' ? i : -1)).filter(i => i >= 0 && s.boats.some(b => b.owner === i));
  nextPatrol(s);
  return null;
}
/** The boats a seat commands. */
export const boatsOf = (s, seat) => s.boats.map((b, i) => ({ ...b, i })).filter(b => b.owner === seat);
export function ranking(s) {
  const smugWon = s.winner === 'smuggler';
  return s.roles.map((r, seat) => ({ seat, role: r, won: (r === 'smuggler') === smugWon, points: (r === 'smuggler') === smugWon ? 1 : 0 }))
    .sort((a, b) => b.points - a.points || (a.role === 'smuggler' ? -1 : 1));
}
/** The weekly challenge's score for one seat. A plain win or loss would leave the board mostly tied, so a win
 *  scores 100 plus 1 for each round left before dawn (a quicker win is better), and a loss scores 1 for each round
 *  you lasted, plus 10 for each cargo you landed as the smuggler. Every loss stays below every win. */
export function weeklyScore(s, seat) {
  if (!s.over) return 0;
  const smug = s.roles[seat] === 'smuggler', won = smug === (s.winner === 'smuggler');
  return won ? 100 + Math.max(0, NIGHT_LENGTH - s.night) : s.night + (smug ? 10 * s.drops : 0);
}

/* ---------- lifecycle ---------- */
export function setup(seats, rnd = Math.random) {
  const n = seats.length;
  // a player may ask to be the smuggler or the patrol (seat.side); otherwise the smuggler is drawn at random
  const all = seats.map((_, i) => i), keen = all.filter(i => seats[i].side === 'smuggler'), free = all.filter(i => seats[i].side !== 'patrol');
  const pool = keen.length ? keen : free.length ? free : all;
  const smugSeat = pool[Math.floor(rnd() * pool.length)];
  const roles = seats.map((_, i) => (i === smugSeat ? 'smuggler' : 'patrol'));
  const patrol = roles.map((r, i) => (r === 'patrol' ? i : -1)).filter(i => i >= 0);
  const boats = PATROL_START.map((at, i) => ({ at, owner: patrol[i % patrol.length] }));
  const at = START_CANDIDATES[Math.floor(rnd() * START_CANDIDATES.length)];
  return {
    roles, boats, players: seats.map(sx => ({ bot: !!sx.bot })),
    smuggler: { seat: smugSeat, at, path: [at], fast: FAST_SAILS },
    used: [], drops: 0, night: 0, turn: smugSeat, phase: 'smuggler', patrolQueue: [],
    fog: START_CANDIDATES.slice(), heard: [], over: false, winner: null, reason: null,
    log: [{ k: 'start', p: smugSeat }],
  };
}
export const actor = s => (s.over ? null : s.turn);
export const isOver = s => !!s.over;
/** Taking back a move (server/src/undo.js). */
export const undo = { never: ['patrol'] }; // a search tells the patrol where the smuggler isn't

/** What one seat may see. Only the Smuggler (and everyone, once it's over) sees where they are. */
export function view(s, seat) {
  const v = JSON.parse(JSON.stringify(s));
  if (!s.over && seat !== s.smuggler.seat) { v.smuggler.at = null; v.smuggler.path = null; }
  return v;
}

/* ---------- moves ---------- */
// Each entry gets a running number (seq) so the website can tell which entries are new (for sounds).
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }
function end(s, winner, reason) { s.over = true; s.winner = winner; s.reason = reason; glog(s, { k: 'end', w: winner, r: reason, at: s.smuggler.at }); }

function startSmugglerTurn(s) {
  s.turn = s.smuggler.seat; s.phase = 'smuggler';
  const at = s.smuggler.at;
  if (!smugglerMoves(s, at, false).length && !(s.smuggler.fast > 0 && smugglerMoves(s, at, true).length)) {
    end(s, 'patrol', 'trapped');
  }
}
function nextPatrol(s) {
  if (s.patrolQueue.length) { s.turn = s.patrolQueue.shift(); s.phase = 'patrol'; return; }
  // round over
  if (s.night >= NIGHT_LENGTH) { end(s, 'patrol', 'dawn'); return; }
  startSmugglerTurn(s);
}

/**
 * Moves:
 *   Smuggler: {k:'sail', to, fast?:bool, drop?:bool}  drop = land cargo on arriving at an unused harbour
 *   Patrol:   {k:'patrol', to:[node per boat you command, in boat order]}  (staying put is allowed)
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The night is over.';
  if (seat !== s.turn) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  if (s.phase === 'smuggler') {
    const sm = s.smuggler;
    if (m.k !== 'sail') return 'Choose where to sail.';
    const fast = !!m.fast;
    if (fast && sm.fast <= 0) return 'You have no fast sails left.';
    if (!Number.isInteger(m.to) || !smugglerMoves(s, sm.at, fast).includes(m.to)) return `Sail up to ${sailRange(fast)} lanes to an island without a patrol boat, never passing a boat.`;
    if (m.drop && !isOpenHarbour(s, m.to)) return 'You can only land cargo at a harbour that has not been used.';
    let f = new Set();
    for (const u of s.fog) for (const v of reach(s, [u], sailRange(fast))) f.add(v);
    sm.at = m.to; sm.path.push(m.to); s.night++;
    if (fast) sm.fast--;
    s.heard = [];
    s.fog = [...f].sort((a, b) => a - b);
    if (m.drop) {
      s.used.push(sm.at); s.drops++; s.fog = [sm.at];
      glog(s, { k: 'drop', p: seat, at: sm.at, n: s.night, fast });
      if (s.drops >= DROPS_TO_WIN) { end(s, 'smuggler', 'drops'); return null; }
      return beginPatrol(s);
    }
    glog(s, { k: 'sail', p: seat, fast, n: s.night });
    return beginPatrol(s);
  }
  // patrol
  if (m.k !== 'patrol' || !Array.isArray(m.to)) return 'Choose where each of your boats goes.';
  const mine = boatsOf(s, seat);
  if (m.to.length !== mine.length) return 'Give a destination for each of your boats.';
  const others = new Set(s.boats.filter(b => b.owner !== seat).map(b => b.at));
  const dest = new Set();
  for (let k = 0; k < mine.length; k++) {
    const to = m.to[k], from = mine[k].at;
    if (!Number.isInteger(to) || (to !== from && !ADJ[from].includes(to))) return 'Each boat moves one lane or stays put.';
    if (others.has(to) || dest.has(to)) return 'Two boats cannot share an island.';
    dest.add(to);
  }
  mine.forEach((b, k) => { s.boats[b.i].at = m.to[k]; });
  const sm = s.smuggler.at;
  const caught = mine.find(b => s.boats[b.i].at === sm);
  if (caught) { glog(s, { k: 'patrol', p: seat, moved: mine.map(b => b.i) }); end(s, 'patrol', 'caught'); return null; }
  // sightings for this seat's boats, and the public deduction
  const heard = mine.filter(b => DIST[s.boats[b.i].at][sm] === 1).map(b => b.i);
  let f = s.fog.filter(x => !s.boats.some(b => b.at === x));
  for (const b of mine) {
    const at = s.boats[b.i].at;
    f = heard.includes(b.i) ? f.filter(x => DIST[at][x] === 1) : f.filter(x => DIST[at][x] !== 1);
  }
  s.fog = f;
  s.heard = [...new Set([...s.heard, ...heard])];
  glog(s, { k: 'patrol', p: seat, moved: mine.map(b => b.i), heard });
  nextPatrol(s);
  return null;
}
/** Skip a turn when the seat has no legal move (should not happen; boats can always stay). */
export function pass(s) {
  glog(s, { k: 'pass', p: s.turn });
  if (s.phase === 'smuggler') { end(s, 'patrol', 'trapped'); return; }
  nextPatrol(s);
}

/* ---------- bots ---------- */
const minBoatDist = (boats, x) => boats.reduce((m, b) => Math.min(m, DIST[b][x]), Infinity);

export function botMove(s, seat, rnd = Math.random) { return rankMoves(s, seat, rnd)[0].m; }
/** Every move the bot considers (the best few for the patrol), scored, best first. */
export function rankMoves(s, seat, rnd = Math.random) {
  return s.phase === 'smuggler' ? smugglerBot(s, rnd) : patrolBot(s, seat, rnd);
}
/** Plain-English description of a move, from the mover's point of view. */
export function describe(s, seat, m) {
  if (m.k === 'sail') return `${m.fast ? 'Fast sail' : 'Sail'} to ${NAMES[m.to]}${m.drop ? ' and land cargo' : ''}`;
  if (m.k === 'patrol') {
    const mine = boatsOf(s, seat);
    return mine.map((b, k) => `boat ${b.i + 1} ${m.to[k] === b.at ? 'holds' : 'to ' + NAMES[m.to[k]]}`).join(', ').replace(/^b/, 'B');
  }
  return '';
}
/** Up to 3 suggested moves for the seat whose turn it is, best first. Uses only what that seat knows. */
export function suggest(s, seat) {
  const out = [], seen = new Set();
  for (const { m } of rankMoves(s, seat, () => 0.5)) {
    const key = m.k === 'sail' ? m.to : JSON.stringify(m); // three different islands for the smuggler
    if (seen.has(key)) continue; seen.add(key);
    if (applyMove(JSON.parse(JSON.stringify(s)), seat, m) !== null) continue;
    out.push({ move: m, text: describe(s, seat, m) });
    if (out.length === 3) break;
  }
  return out;
}

function smugglerBot(s, rnd) {
  const sm = s.smuggler, boats = boatNodes(s);
  const open = HARBOURS.filter(h => !s.used.includes(h));
  const opts = [];
  for (const fast of sm.fast > 0 ? [false, true] : [false]) {
    for (const to of smugglerMoves(s, sm.at, fast)) {
      const danger = minBoatDist(boats, to);
      const goal = open.length ? Math.min(...open.map(h => DIST[to][h])) : 0;
      const exits = ADJ[to].filter(v => !boats.includes(v)).length;
      const atHarbour = open.includes(to);
      let v = -goal * 1.2 + Math.min(danger, 4) * 1.5 + exits * 0.35 + rnd() * 0.8;
      if (danger <= 1) v -= 14;                    // a boat can sail onto us next
      else if (danger === 2) v -= atHarbour ? 4 : 1.5; // a harbour we'd have to sit at next turn
      if (atHarbour && danger >= 3) v += 3;
      if (fast) v -= 2.5 + (sm.fast === 1 ? 1.5 : 0);
      if (atHarbour && danger >= 2) opts.push({ m: { k: 'sail', to, fast, drop: true }, v: v + 8 + (s.drops === DROPS_TO_WIN - 1 ? 50 : 0) - (danger === 2 ? 3 : 0) });
      opts.push({ m: { k: 'sail', to, fast }, v });
    }
  }
  if (!opts.length) return [{ m: { k: 'sail', to: -1 }, v: 0 }];
  opts.sort((a, b) => b.v - a.v);
  return opts;
}

function patrolBot(s, seat, rnd) {
  const mine = boatsOf(s, seat);
  const fixed = s.boats.filter(b => b.owner !== seat).map(b => b.at);
  const fog = s.fog;
  const open = HARBOURS.filter(h => !s.used.includes(h));
  const choices = mine.map(b => [b.at, ...ADJ[b.at]].filter(x => !fixed.includes(x)));
  const top = []; // best few configurations, kept sorted
  const pick = (k, acc) => {
    if (k === choices.length) {
      if (new Set(acc).size !== acc.length) return;
      const all = [...fixed, ...acc];
      let v = 0;
      // chance of landing on the smuggler right now
      const hits = acc.filter(x => fog.includes(x)).length;
      v += (hits / Math.max(1, fog.length)) * 40;
      // stay close to everywhere they might be
      v -= fog.reduce((a, x) => a + minBoatDist(all, x), 0) / Math.max(1, fog.length) * 3;
      // guard open harbours the smuggler could reach soon
      const reach = open.filter(h => fog.some(x => DIST[x][h] <= 3));
      v -= reach.reduce((a, h) => a + Math.min(4, minBoatDist(all, h)), 0) * 0.5;
      // spread out
      for (let i = 0; i < acc.length; i++) for (let j = 0; j < all.length; j++) if (all[j] !== acc[i] && DIST[acc[i]][all[j]] <= 1) v -= 0.6;
      v += rnd() * 0.3;
      if (top.length < 4 || v > top[top.length - 1].v) {
        top.push({ m: { k: 'patrol', to: acc.slice() }, v });
        top.sort((a, b) => b.v - a.v); if (top.length > 4) top.pop();
      }
      return;
    }
    for (const c of choices[k]) pick(k + 1, [...acc, c]);
  };
  pick(0, []);
  return top.length ? top : [{ m: { k: 'patrol', to: mine.map(b => b.at) }, v: 0 }];
}
