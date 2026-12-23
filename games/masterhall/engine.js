// Masterhall rules engine. Pure ES module shared by the game server (authoritative) and the browser (for drawing).
// No DOM, no network.
//
// Each player runs a craft house. In turns, everyone sends one worker at a time to a shared workshop: gather clay,
// timber or pigment, craft pieces, take a commission, deliver it, earn coins or hire. A job gives more the higher
// the worker's skill, and every job raises that skill by one. After a job at skill 4 the worker retires as a master
// into one of five halls: a seat worth points (early seats are worth more), a power for the rest of the game and a
// bonus at the end. So the best worker is always about to leave. A full workshop lets in only a worker more skilled
// than everyone inside, who pays a coin to the last player to go there. Most points after the last round wins.

export const meta = {
  id: 'masterhall',
  name: 'Masterhall',
  minPlayers: 2,
  maxPlayers: 4,
  bots: true,
  skins: ['bangla', 'desi'], // other looks for the same rules (see view.js, desi.js, bangla.js)
  blurb: 'Train apprentices in an old guild town. Every job makes a worker better, and after the fourth they retire as a master into a hall that helps you for the rest of the game. Your best worker is always about to leave.',
  time: '25–50 min',
  times: { 2: '25 min', 3: '35 min', 4: '50 min' }, // roughly, by number of players
  quick: { 2: '15 min', 3: '20 min', 4: '30 min' }, // the quick game: 5 rounds instead of 8
};

export const ROUNDS = 8, QUICK_ROUNDS = 5;
export const TOP = 4;             // a job at this skill is a worker's last
export const START_WORKERS = 3, MIN_WORKERS = 2, MAX_WORKERS = 4;
/** Coins each seat starts with, by number of players; seats 3 and 4 also start with 1 clay and 1 timber. Tuned by bot
 *  games so that going first is worth no more than going last. */
export const START_COINS = { 2: [4, 3], 3: [4, 3, 4], 4: [3, 5, 4, 3] };
export const QUICK_COINS = { 2: [5, 4], 3: [4, 3, 4], 4: [5, 5, 3, 3] };
export const ORDER_LIMIT = 3;     // commissions a house may have open
export const DISPLAY = 5;         // commissions on the board
export const SQUEEZE = 1;         // coins paid to squeeze into a full workshop
export const HIRE_COST = 6;       // less the worker's skill
export const COINS_PER = 3;       // coins left that make a point at the end
export const UNFINISHED = 2;      // points lost for each commission still open at the end
export const GOODS = ['clay', 'wood', 'pig'];

/** Workshops. gather: a material; the rest are their own jobs. */
export const SHOPS = ['clay', 'wood', 'pig', 'craft', 'take', 'deliver', 'market', 'hire'];
export const SHOP_NAME = { clay: 'Clay Pit', wood: 'Timber Yard', pig: 'Pigment Mill', craft: 'Long Bench', take: 'Order Desk', deliver: 'Delivery Gate', market: 'Market Row', hire: 'Guild Gate' };
/** Workshops that are never full. The others have this many places, by number of players. */
export const OPEN = ['deliver', 'market', 'hire'];
export const PLACES = { 2: 1, 3: 2, 4: 2 };
export const placesAt = (s, shop) => (OPEN.includes(shop) ? Infinity : PLACES[s.players.length]);

/** Halls: the power and the end bonus are applied by id below. */
export const HALLS = ['stores', 'school', 'purse', 'makers', 'patrons'];
export const HALL_NAME = { stores: 'Stores Hall', school: 'School Hall', purse: 'Counting Hall', makers: "Makers' Hall", patrons: "Patrons' Hall" };
/** Points for the 1st, 2nd, 3rd... seat taken in a hall; a hall has as many seats as there are players. */
export const SEATS = [6, 4, 3, 2];
export const seatsIn = s => s.players.length;
export const NO_SEAT = 1;         // points for retiring when every hall is full
export const STORES_MORE = 1, SCHOOL_START = 2, PURSE_COINS = 2, MAKERS_FREE = 1, PATRON_POINTS = 1;
export const BONUS_MAX = 5, STORES_PER = 2, SCHOOL_PER = 1, PURSE_PER = 3, MAKERS_PER = 2, PATRONS_PER = 1; // end bonuses

/** Commissions: [id, needs, lowest skill that may deliver it, points]. There are two of each. p: pieces. */
const ORDER_LIST = [
  ['doorbell', { p: 1, pig: 1 }, 1, 8],
  ['tiles', { clay: 2, pig: 1 }, 1, 6],
  ['toys', { wood: 2, pig: 1 }, 1, 6],
  ['oven', { clay: 2, wood: 2 }, 1, 8],
  ['fiddle', { p: 1, wood: 2 }, 1, 9],
  ['jars', { p: 1, clay: 2 }, 1, 9],
  ['lantern', { p: 2 }, 1, 10],
  ['mirror', { p: 1, pig: 2 }, 2, 10],
  ['clock', { p: 2, pig: 1 }, 2, 13],
  ['fountain', { clay: 3, pig: 2 }, 2, 10],
  ['stagefront', { wood: 3, pig: 2 }, 2, 10],
  ['puppets', { p: 2, pig: 2 }, 2, 14],
  ['chandelier', { p: 3 }, 1, 14],
  ['organ', { p: 3, pig: 1 }, 3, 18],
  ['window', { p: 3, pig: 2 }, 3, 20],
  ['carousel', { p: 2, pig: 3 }, 3, 17],
  ['belltower', { p: 4, pig: 1 }, 3, 22],
  ['greatclock', { p: 4, pig: 2 }, 4, 26],
];
export const ORDERS = {};
ORDER_LIST.forEach(([id, need, skill, points]) => { ORDERS[id] = { id, need, skill, points }; });
export const ORDER_NAME = {
  doorbell: 'Shop Bells', tiles: 'Painted Tiles', toys: 'Toy Animals', oven: "Baker's Oven", fiddle: 'Fiddle Case', jars: 'Apothecary Jars',
  lantern: 'Harbour Lantern', mirror: 'Gilded Mirror', clock: 'Mantel Clock', fountain: 'Square Fountain', stagefront: 'Playhouse Front', puppets: 'Puppet Troupe',
  chandelier: 'Glass Chandelier', organ: 'Chapel Organ', window: 'Rose Window', carousel: 'Carousel Horses', belltower: 'Tower Bells', greatclock: 'Great Town Clock',
};
export const kindOf = c => String(c).split('#')[0];
export const order = c => ORDERS[kindOf(c)];

/* ---------- lifecycle ---------- */
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const has = (p, hall) => p.masters.some(m => m.h === hall);
export const hasHall = has;
function addWorker(p, arrive = false) {
  const w = { id: p.nextId++, sk: has(p, 'school') ? SCHOOL_START : 1, at: null };
  if (arrive) w.new = true; // starts next round
  p.workers.push(w);
  return w;
}
/** The deck is shuffled once at the start from rnd (seeded for a weekly table); play needs no more random numbers. */
export function setup(seats, rnd = Math.random, opts = {}) {
  const n = seats.length, quick = !!(opts && opts.quick);
  const deck = shuffle(ORDER_LIST.flatMap(([id]) => [`${id}#1`, `${id}#2`]), rnd);
  const s = {
    nm: Math.floor(rnd() * 36), // where the workers' names start (view.js)
    rounds: quick ? QUICK_ROUNDS : ROUNDS, round: 0, first: 0, turn: 0, over: false, quick, retiring: null,
    players: seats.map((sx, i) => {
      const p = { bot: !!sx.bot, coins: (quick ? QUICK_COINS : START_COINS)[n][i], clay: i > 1 ? 1 : 0, wood: i > 1 ? 1 : 0, pig: 0, pieces: 0, orders: [], done: [], points: 0, sent: 0, workers: [], masters: [], nextId: 0, out: false };
      for (let k = 0; k < START_WORKERS; k++) addWorker(p);
      return p;
    }),
    shops: Object.fromEntries(SHOPS.map(k => [k, []])), halls: Object.fromEntries(HALLS.map(h => [h, []])),
    display: deck.splice(-DISPLAY), deck, log: [], logSeq: 0, n,
  };
  glog(s, { k: 'start', p: 0 });
  return s;
}
export const isOver = s => !!s.over;
export const actor = s => (s.over ? null : s.turn);
/** What anyone may see: everything but the order of the commission deck. */
export function view(s) {
  const v = JSON.parse(JSON.stringify(s));
  v.deckCount = s.deck.length; delete v.deck;
  return v;
}

/* ---------- queries (work on full state and on views) ---------- */
export const idle = p => (p.out ? [] : p.workers.filter(w => w.at === null && !w.new));
export const hireCost = sk => HIRE_COST - sk;
/** What a workshop gives a worker of this skill in this house. */
export function yieldOf(p, shop, sk) {
  if (GOODS.includes(shop)) return sk + 1 + (has(p, 'stores') ? STORES_MORE : 0);
  if (shop === 'craft') return Math.min(sk, p.clay, p.wood);
  if (shop === 'market') return sk + 1;
  if (shop === 'take') return sk - 1;
  if (shop === 'deliver') return sk + (has(p, 'patrons') ? PATRON_POINTS : 0);
  return 0;
}
/** The fee to enter a workshop with this skill: 0 with a free place, SQUEEZE to squeeze in, null if it is closed to them. */
export function entry(s, shop, sk) {
  const here = s.shops[shop];
  if (here.length < placesAt(s, shop)) return 0;
  return here.every(x => sk > x.sk) ? SQUEEZE : null;
}
/** What is still missing for a commission: {clay: 1, p: 2}, or null when it can be delivered. */
export function missing(p, need) {
  const out = {}; let any = false;
  for (const k in need) { const have = k === 'p' ? p.pieces : p[k]; if (have < need[k]) { out[k] = need[k] - have; any = true; } }
  return any ? out : null;
}
/** Why a worker can't do this job now (an error text), or null. */
export function blocked(s, seat, w, shop, c) {
  const p = s.players[seat], fee = entry(s, shop, w.sk);
  if (fee === null) return 'That workshop is full. Only a worker more skilled than everyone inside can squeeze in.';
  if (fee > p.coins) return `Squeezing in costs ${fee} coin and you have ${p.coins}.`;
  const purse = p.coins - fee;
  if (shop === 'craft' && !yieldOf(p, 'craft', w.sk) && !has(p, 'makers')) return 'You need at least 1 clay and 1 timber to craft a piece.';
  if (shop === 'hire') {
    if (p.workers.length >= MAX_WORKERS) return `Your house has room for ${MAX_WORKERS} workers.`;
    if (purse < hireCost(w.sk)) return `Hiring costs ${hireCost(w.sk) + fee} coins here and you have ${p.coins}.`;
  }
  if (shop === 'take') {
    if (p.orders.length >= ORDER_LIMIT) return `You can have at most ${ORDER_LIMIT} open commissions.`;
    if (!s.display.length) return 'There are no commissions left.';
    if (c !== undefined && !s.display.includes(c)) return 'That commission is no longer on the board.';
  }
  if (shop === 'deliver') {
    if (!p.orders.length) return 'You have no open commission to deliver.';
    if (c === undefined) return p.orders.some(o => !blocked(s, seat, w, shop, o)) ? null : 'You have no commission this worker can deliver yet.';
    if (!p.orders.includes(c)) return 'That commission is not yours.';
    if (order(c).skill > w.sk) return `That commission needs a worker of skill ${order(c).skill}.`;
    if (missing(p, order(c).need)) return "You don't have everything that commission needs.";
  }
  return null;
}
/** The end bonus of each hall for a player, as if the game ended now. */
export function hallBonus(p, hall) {
  return p.masters.filter(m => m.h === hall).length * bonusEach(p, hall);
}
/** What one master in this hall would score for this player at the end (BONUS_MAX at most). */
export const bonusEach = (p, hall) => Math.min(BONUS_MAX, bonusRaw(p, hall));
function bonusRaw(p, hall) {
  switch (hall) {
    case 'stores': return Math.floor((p.clay + p.wood + p.pig + p.pieces) / STORES_PER);
    case 'school': return p.masters.length * SCHOOL_PER;
    case 'purse': return Math.floor(p.coins / PURSE_PER);
    case 'makers': return Math.floor(p.sent / MAKERS_PER);
    case 'patrons': return p.done.length * PATRONS_PER;
  }
  return 0;
}
/** Final points: commissions and seats, the hall bonuses, less what is still open. */
export const total = p => p.points + Math.floor(p.coins / COINS_PER) + HALLS.reduce((a, h) => a + hallBonus(p, h), 0) - UNFINISHED * p.orders.length;
/** Most points; a tie goes to more commissions delivered, then more coins. */
export const ranking = s => s.players.map((p, seat) => ({ seat, points: s.over ? p.final : total(p), orders: p.done.length, masters: p.masters.length, coins: p.coins }))
  .sort((a, b) => b.points - a.points || b.orders - a.orders || b.coins - a.coins);

/* ---------- moves ---------- */
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }

/**
 * Moves: {k:'work', w, s, c?} send worker w (its id) to workshop s; c: the commission to take or deliver
 *        {k:'retire', h}      after a fourth job: the hall this master joins
 *        {k:'rest'}           keep the workers you have left at home this round (they don't gain skill)
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The game is over.';
  if (seat !== s.turn) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const p = s.players[seat];
  if (s.retiring) {
    if (m.k !== 'retire') return 'Choose a hall for your new master first.';
    if (!HALLS.includes(m.h)) return 'Choose one of the five halls.';
    if (s.halls[m.h].length >= seatsIn(s)) return 'That hall is full.';
    seatMaster(s, seat, m.h);
    return next(s);
  }
  if (m.k === 'rest') { p.out = true; glog(s, { k: 'rest', p: seat }); return next(s); }
  if (m.k !== 'work') return 'Unknown move.';
  const w = idle(p).find(x => x.id === m.w);
  if (!w) return 'That worker is not free.';
  if (!SHOPS.includes(m.s)) return 'Unknown move.';
  if ((m.s === 'take' || m.s === 'deliver') && typeof m.c !== 'string') return 'Choose a commission.';
  const err = blocked(s, seat, w, m.s, m.c); if (err) return err;
  const fee = entry(s, m.s, w.sk), here = s.shops[m.s], sk = w.sk;
  const e = { k: 'work', p: seat, w: w.id, sk, s: m.s };
  if (fee) {
    const to = here[here.length - 1].p; p.coins -= fee; e.fee = fee; e.to = to;
    if (to !== seat) s.players[to].coins += fee;
  }
  const n = yieldOf(p, m.s, sk);
  switch (m.s) {
    case 'clay': case 'wood': case 'pig': p[m.s] += n; e.n = n; break;
    case 'craft': { const free = has(p, 'makers') ? MAKERS_FREE : 0; p.clay -= n; p.wood -= n; p.pieces += n + free; e.n = n + free; break; }
    case 'market': p.coins += n; e.n = n; break;
    case 'hire': p.coins -= hireCost(sk); e.n = hireCost(sk); e.nw = addWorker(p, true).id; break;
    case 'take': {
      s.display.splice(s.display.indexOf(m.c), 1); p.orders.push(m.c); p.coins += n; e.c = m.c; e.n = n;
      if (s.deck.length) s.display.push(s.deck.pop());
      break;
    }
    case 'deliver': {
      const o = order(m.c);
      for (const k in o.need) if (k === 'p') { p.pieces -= o.need.p; p.sent += o.need.p; } else p[k] -= o.need[k];
      p.orders.splice(p.orders.indexOf(m.c), 1); p.done.push(m.c); p.points += o.points + n; e.c = m.c; e.n = o.points + n;
      break;
    }
  }
  here.push({ p: seat, w: w.id, sk }); w.at = m.s; w.sk++;
  glog(s, e);
  if (sk >= TOP) {
    p.workers.splice(p.workers.indexOf(w), 1);
    if (HALLS.some(h => s.halls[h].length < seatsIn(s))) { s.retiring = { w: w.id }; return null; }
    s.retiring = { w: w.id }; seatMaster(s, seat, null);
  }
  return next(s);
}
function seatMaster(s, seat, h) {
  const p = s.players[seat], w = s.retiring.w, n = h ? s.halls[h].length : -1, pts = h ? SEATS[n] : NO_SEAT;
  if (h) s.halls[h].push({ p: seat, w });
  p.masters.push({ h, w, pts }); p.points += pts; s.retiring = null;
  glog(s, { k: 'retire', p: seat, w, h, n: pts });
}
/** Pass the turn to the next player with a worker to send, or end the round. */
function next(s) {
  const n = s.players.length;
  for (let k = 1; k <= n; k++) { const i = (s.turn + k) % n; if (idle(s.players[i]).length) { s.turn = i; return null; } }
  s.round++;
  SHOPS.forEach(k => { s.shops[k] = []; });
  if (s.round >= s.rounds) {
    s.over = true;
    s.players.forEach(p => { p.bonus = Object.fromEntries(HALLS.map(h => [h, hallBonus(p, h)])); p.final = total(p); });
    glog(s, { k: 'over', p: ranking(s)[0].seat });
    return null;
  }
  s.players.forEach(p => {
    p.out = false;
    p.workers.forEach(w => { w.at = null; delete w.new; });
    while (p.workers.length < MIN_WORKERS) addWorker(p);
    if (has(p, 'purse')) p.coins += PURSE_COINS;
  });
  s.first = (s.first + 1) % n; s.turn = s.first;
  glog(s, { k: 'round', p: s.first, r: s.round + 1 });
  return null;
}
/** A stuck seat (the table's guards may call this): the first open hall, or rest. */
export function pass(s) {
  if (s.over) return;
  if (s.retiring) applyMove(s, s.turn, { k: 'retire', h: HALLS.find(h => s.halls[h].length < seatsIn(s)) }); else applyMove(s, s.turn, { k: 'rest' });
}

/* ---------- bots and suggestions ---------- */
/** Every legal move of the player whose turn it is. */
export function legalMoves(s) {
  const seat = s.turn, p = s.players[seat], out = [];
  if (s.retiring) return HALLS.filter(h => s.halls[h].length < seatsIn(s)).map(h => ({ k: 'retire', h }));
  const seen = new Set();
  for (const w of idle(p)) {
    if (seen.has(w.sk)) continue; seen.add(w.sk); // workers of the same skill are the same to a bot
    for (const shop of SHOPS) {
      if (shop === 'take' || shop === 'deliver') {
        const list = shop === 'take' ? s.display : p.orders, kinds = new Set();
        for (const c of list) { if (kinds.has(kindOf(c))) continue; kinds.add(kindOf(c)); if (!blocked(s, seat, w, shop, c)) out.push({ k: 'work', w: w.id, s: shop, c }); }
      } else if (!blocked(s, seat, w, shop)) out.push({ k: 'work', w: w.id, s: shop });
    }
  }
  out.push({ k: 'rest' });
  return out;
}
/** The bot's weights, tuned by self-play (points). */
export const T = {
  job: 1.6, skill: 0.5, // a job to spare: its worth, and more for each level of skill
  lone: 0.35,      // the share of that left when too few jobs remain to start something new
  coin: 0.12, good: 0.36, piece: 1.4,
  seat: 3.6,       // a future retirement
  stores: 0.9, school: 0.85, purse: 0.75, makers: 1, patrons: 0.6, // each hall's power, per round left
  extra: 2.2,      // the skill points a delivery brings
  span: 5, slack: 0.5, tight: 0.6,
};

/** How good this seat's position is, in points: what it has, plus what its workers can still do. */
export function worth(s, seat, t = T) {
  const p = s.players[seat], left = s.over ? 0 : s.rounds - 1 - s.round;
  let v = p.points, jobs = 0, skills = 0, retires = 0, topSkill = 0;
  // the workers' jobs to come, round by round
  const team = [], work = sk => { jobs++; skills += sk; if (sk > topSkill) topSkill = sk; };
  if (!s.over) for (const w of p.workers) {
    if (w.at === null && !w.new && !p.out) { work(w.sk); if (w.sk >= TOP) retires++; else team.push(w.sk + 1); } else team.push(w.sk);
  }
  const fresh = has(p, 'school') ? SCHOOL_START : 1;
  for (let r = 0; r < left; r++) {
    while (team.length < MIN_WORKERS) team.push(fresh);
    for (let i = team.length - 1; i >= 0; i--) { work(team[i]); if (team[i] >= TOP) { team.splice(i, 1); retires++; } else team[i]++; }
  }
  if (s.retiring && s.turn === seat) retires++;
  v += retires * t.seat;
  // commissions in hand, the best paid first: the jobs each still needs, against the jobs still to come
  const g = { clay: p.clay, wood: p.wood, pig: p.pig, p: p.pieces }, avg = jobs ? skills / jobs : 1;
  const rate = avg + 1 + (has(p, 'stores') ? STORES_MORE : 0), make = avg + (has(p, 'makers') ? MAKERS_FREE : 0);
  const each = t.extra + (has(p, 'patrons') ? PATRON_POINTS + PATRONS_PER : 0);
  const trips = (x, per) => (x > 0 ? Math.max(1, x / per + t.slack * 0.5) : 0);
  for (const o of p.orders.map(order).sort((a, b) => b.points - a.points)) {
    const need = o.need, pc = Math.max(0, (need.p || 0) - g.p);
    const c = Math.max(0, (need.clay || 0) + pc - g.clay), w = Math.max(0, (need.wood || 0) + pc - g.wood), q = Math.max(0, (need.pig || 0) - g.pig);
    const effort = 1 + trips(pc, make) + trips(c, rate) + trips(w, rate) + trips(q, rate);
    const short = effort + t.tight - jobs; // too few jobs to be sure of it
    if (short < 1 && topSkill >= o.skill) {
      const sure = short <= 0 ? 1 : 1 - short;
      jobs -= effort; v += (o.points + each) * sure - UNFINISHED * (1 - sure);
      g.p = Math.max(0, g.p - (need.p || 0));
      g.clay = Math.max(0, g.clay - (need.clay || 0) - pc); g.wood = Math.max(0, g.wood - (need.wood || 0) - pc); g.pig = Math.max(0, g.pig - (need.pig || 0));
    } else v -= UNFINISHED;
  }
  jobs = Math.max(0, jobs);
  const span = Math.min(1, jobs / t.span);
  v += jobs * (t.job + t.skill * avg) * (t.lone + (1 - t.lone) * span);
  const use = s.over ? 0 : Math.min(1, left / 2);
  v += (Math.min(g.clay, 6) + Math.min(g.wood, 6) + Math.min(g.pig, 5)) * t.good * use + Math.min(g.p, 5) * t.piece * use;
  v += s.over ? Math.floor(p.coins / COINS_PER) : p.coins / COINS_PER * 0.95 + Math.min(p.coins, 6) * t.coin * Math.min(1, left / 3);
  // hall powers for the rounds left, and the end bonuses
  for (const h of HALLS) if (has(p, h)) v += t[h] * left + hallBonus(p, h);
  if (has(p, 'school')) v += Math.min(retires, 2) * SCHOOL_PER;
  if (has(p, 'makers')) v += Math.min(jobs, 8) * 0.1;
  return v;
}
/** A copy to try a move on: no log, and no deck, so a bot can't see the next commission. */
function fork(s) {
  return {
    ...s, log: [], deck: [], display: s.display.slice(), retiring: s.retiring && { ...s.retiring },
    players: s.players.map(p => ({ ...p, orders: p.orders.slice(), done: p.done.slice(), masters: p.masters.slice(), workers: p.workers.map(w => ({ ...w })) })),
    shops: Object.fromEntries(SHOPS.map(k => [k, s.shops[k].slice()])), halls: Object.fromEntries(HALLS.map(h => [h, s.halls[h].slice()])),
  };
}
const bestRetire = (f, seat, t) => { // the hall it would pick after a last job
  let best = null;
  for (const m of legalMoves(f)) { const c = fork(f); applyMove(c, seat, m); const v = worth(c, seat, t); if (!best || v > best.v) best = { v, m }; }
  return best;
};
/** Every legal move, best first, by the position it leads to. */
export function rankMoves(s, seat, rnd = Math.random, level = 'hard', t = T) {
  if (s.over || seat !== s.turn) return [];
  return legalMoves(s).map(m => {
    const f = fork(s); applyMove(f, seat, m);
    const v = f.retiring ? bestRetire(f, seat, t).v : worth(f, seat, t);
    return { m, v: v + rnd() * 0.05 };
  }).sort((a, b) => b.v - a.v);
}
const LOOK = { hard: 5, medium: 3 }; // moves a level thinks through to the end of the round
/** Play each of the best few moves on to the end of the round with this house alone, and keep the best end. */
function plan(s, seat, rnd, width) {
  const top = rankMoves(s, seat, rnd).slice(0, width);
  if (top.length < 2) return top[0].m;
  let best = null;
  for (const { m } of top) {
    const f = fork(s), round = s.round; applyMove(f, seat, m);
    for (let k = 0; k < 30 && !f.over && f.round === round; k++) {
      if (f.turn !== seat) applyMove(f, f.turn, { k: 'rest' }); else applyMove(f, seat, rankMoves(f, seat, () => 0)[0].m);
    }
    const v = worth(f, seat);
    if (!best || v > best.v) best = { v, m };
  }
  return best.m;
}
/** The best move: Hard and Medium plan the rest of the round, Easy looks one move ahead. */
export const botMove = (s, seat, rnd = Math.random, level = 'hard') => (LOOK[level] ? plan(s, seat, rnd, LOOK[level]) : rankMoves(s, seat, rnd)[0].m);

/** Plain-English description of a move. */
export function describe(s, seat, m) {
  if (m.k === 'rest') return 'Rest your workers this round';
  if (m.k === 'retire') return `Seat your master in the ${HALL_NAME[m.h]}: ${SEATS[s.halls[m.h].length]} points`;
  const p = s.players[seat], w = p.workers.find(x => x.id === m.w), n = yieldOf(p, m.s, w.sk), who = `Skill ${w.sk} to the ${SHOP_NAME[m.s]}`;
  const last = w.sk >= TOP ? ', then retire' : '';
  switch (m.s) {
    case 'clay': return `${who}: ${n} clay${last}`;
    case 'wood': return `${who}: ${n} timber${last}`;
    case 'pig': return `${who}: ${n} pigment${last}`;
    case 'craft': { const k = n + (has(p, 'makers') ? MAKERS_FREE : 0); return `${who}: craft ${k} piece${k === 1 ? '' : 's'}${last}`; }
    case 'market': return `${who}: ${n} coins${last}`;
    case 'hire': return `${who}: hire for ${hireCost(w.sk)} coin${hireCost(w.sk) === 1 ? '' : 's'}${last}`;
    case 'take': return `${who}: take ${ORDER_NAME[kindOf(m.c)]}${last}`;
    case 'deliver': return `${who}: deliver ${ORDER_NAME[kindOf(m.c)]} for ${order(m.c).points + n} points${last}`;
  }
  return '';
}
/** Up to 3 suggested moves for the player whose turn it is: the best move, then the best at two other workshops. */
export function suggest(s, seat) {
  if (s.over || s.turn !== seat) return [];
  const out = [], seen = new Set(), half = () => 0.5;
  for (const m of [botMove(s, seat, half), ...rankMoves(s, seat, half).map(x => x.m)]) {
    const key = m.k === 'work' ? m.s : m.k + (m.h || ''); if (seen.has(key)) continue; seen.add(key);
    out.push({ move: m, text: describe(s, seat, m) });
    if (out.length === 3) break;
  }
  return out;
}
