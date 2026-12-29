// Sootwater rules engine. Pure ES module shared by the game server (authoritative)
// and the browser (for drawing). No DOM, no network.
//
// An industrial network-building game in two ages. Players build collieries, ironworks, cotton mills
// and potteries in the towns of a river valley, and link the towns by canal (first age) and rail
// (second age). Coal travels only along built links; iron goes anywhere. Both can be bought from
// shared markets whose prices rise as they empty. Mills and potteries score when sold to a port they
// are linked to; collieries and ironworks score when their last cube is used. Every industry that has
// scored ("flipped") raises its owner's income and makes the links beside it worth more. At the end of
// each age, links and flipped industries score points; the canal age then clears its links and its
// first-level industries. Each round, whoever spent least goes first next round.

export const meta = {
  id: 'ironvale',
  name: 'Sootwater',
  minPlayers: 2,
  maxPlayers: 4,
  bots: true,
  blurb: 'Build mills, mines and ironworks across a river valley, link the towns by canal and then rail, and sell to the ports. Spend wisely: the market and the turn order both remember.',
  time: '40–60 min',
  times: { 2: '40 min', 3: '50 min', 4: '60 min' }, quick: { 2: '25 min', 3: '35 min', 4: '40 min' }, // roughly, by number of players (bots move at once, so less with bots)
  skins: ['bangla', 'desi'], // other looks for the same rules (see bangla.js, desi.js)
};

export const TYPES = ['coal', 'iron', 'mill', 'pottery'];
export const TN = { coal: 'Colliery', iron: 'Ironworks', mill: 'Cotton mill', pottery: 'Pottery' };
/** Per type, per level: cost (money, coal, iron), cubes made, points, link value, income, tiles per player. */
const T = (cost, coal, iron, out, vp, link, inc, n) => ({ cost, coal, iron, out, vp, link, inc, n });
export const TILES = {
  coal: [T(5, 0, 0, 2, 1, 2, 3, 1), T(8, 0, 0, 3, 2, 1, 5, 2), T(10, 0, 1, 4, 4, 1, 4, 1)],
  iron: [T(6, 1, 0, 3, 3, 1, 3, 1), T(8, 1, 0, 4, 5, 1, 3, 1), T(10, 1, 0, 5, 7, 1, 2, 1)],
  mill: [T(10, 0, 0, 0, 4, 1, 4, 2), T(13, 1, 0, 0, 6, 2, 4, 2), T(16, 1, 1, 0, 9, 1, 3, 1)],
  pottery: [T(14, 0, 1, 0, 7, 1, 4, 1), T(17, 1, 0, 0, 10, 1, 4, 1), T(20, 2, 0, 0, 13, 2, 3, 1)],
};
export const ROMAN = ['I', 'II', 'III'];

/** Towns 0–14 have building slots; nodes 15–17 are ports. Slots list the industries allowed in them. */
export const NODES = [
  { name: 'Ashford', x: 175, y: 170, slots: [['coal'], ['mill']] },
  { name: 'Brindle', x: 330, y: 95, slots: [['iron'], ['mill', 'pottery']] },
  { name: 'Copperton', x: 445, y: 215, slots: [['coal', 'iron'], ['mill']] },
  { name: 'Dunmere', x: 625, y: 150, slots: [['mill'], ['pottery']] },
  { name: 'Elmbridge', x: 800, y: 95, slots: [['coal'], ['mill', 'pottery']] },
  { name: 'Fallowby', x: 880, y: 255, slots: [['iron'], ['mill']] },
  { name: 'Granby', x: 175, y: 390, slots: [['mill'], ['coal']] },
  { name: 'Hollins', x: 320, y: 300, slots: [['iron'], ['pottery'], ['mill']] },
  { name: 'Ivyhill', x: 520, y: 340, slots: [['coal'], ['mill'], ['iron']] },
  { name: 'Jessop', x: 705, y: 300, slots: [['pottery'], ['coal']] },
  { name: 'Kestle', x: 840, y: 420, slots: [['mill'], ['iron']] },
  { name: 'Lowmoor', x: 265, y: 525, slots: [['coal'], ['pottery']] },
  { name: 'Marrow', x: 430, y: 470, slots: [['mill'], ['mill', 'pottery']] },
  { name: 'Netherby', x: 620, y: 495, slots: [['iron'], ['coal']] },
  { name: 'Oakhurst', x: 770, y: 560, slots: [['mill'], ['pottery']] },
  { name: 'Westmouth', x: 45, y: 285, port: ['mill'], slots: [] },
  { name: 'Northgate', x: 500, y: 40, port: ['pottery', 'mill'], slots: [] },
  { name: 'Saltquay', x: 965, y: 510, port: ['mill', 'pottery'], slots: [] },
];
export const PORTS = [15, 16, 17];
export const PORT_LINK = 2; // a port adds this to every link that touches it
export const EDGES = [[15, 0], [15, 6], [0, 1], [0, 7], [0, 6], [1, 2], [1, 16], [16, 3], [2, 3], [2, 7], [2, 8], [3, 4], [3, 9], [4, 5],
  [5, 9], [5, 10], [6, 7], [6, 11], [7, 8], [7, 12], [8, 9], [8, 12], [8, 13], [9, 10], [9, 13], [10, 17], [10, 14], [14, 17], [11, 12], [12, 13], [13, 14]];
export const ADJ = NODES.map(() => []);
EDGES.forEach(([a, b], e) => { ADJ[a].push({ to: b, e }); ADJ[b].push({ to: a, e }); });

/** Shared markets: cubes fill the dearest slots first; you buy the cheapest cube there is. */
export const COAL_PRICES = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7], COAL_EMPTY = 8;
export const IRON_PRICES = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5], IRON_EMPTY = 6;
export const START_MONEY = 25, START_INCOME = 2, LOAN = 25, LOAN_INCOME = 3, MIN_INCOME = -10;
export const CANAL_COST = 3, RAIL_COST = 5;
export const FIRST_SALE_BONUS = 4;
export const ROUNDS = { 2: 8, 3: 7, 4: 6 }, QUICK_ROUNDS = { 2: 5, 3: 5, 4: 4 }; // rounds per era (quick game)
export const ERA_NAME = { 1: 'Canal age', 2: 'Rail age' };

function shuffle(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- markets ---------- */
/** Cost of buying k cubes from a market holding c cubes (pure). */
export function buyCost(c, k, prices, empty) {
  let cost = 0;
  for (let i = 0; i < k; i++) { cost += c > 0 ? prices[prices.length - c] : empty; if (c > 0) c--; }
  return cost;
}
/** Money earned selling up to k cubes into a market holding c cubes: [sold, money]. */
export function sellTo(c, k, prices) {
  let n = 0, money = 0;
  while (n < k && c < prices.length) { money += prices[prices.length - c - 1]; c++; n++; }
  return [n, money];
}

/* ---------- the network ---------- */
export const tileAt = (s, node, slot) => s.tiles.find(t => t.node === node && t.slot === slot);
export const linkOn = (s, e) => s.links.find(l => l.e === e);
/** Lane distances from `from` (a node or list of nodes) along built links of anyone. */
export function dist(s, from) {
  const d = Array(NODES.length).fill(Infinity), q = [];
  [].concat(from).forEach(x => { d[x] = 0; q.push(x); });
  const built = new Set(s.links.map(l => l.e));
  while (q.length) { const u = q.shift(); for (const { to, e } of ADJ[u]) if (built.has(e) && d[to] === Infinity) { d[to] = d[u] + 1; q.push(to); } }
  return d;
}
/** The nodes in a player's network: towns with their industries and both ends of their links. Empty = may start anywhere. */
export function network(s, seat) {
  const net = new Set();
  s.tiles.forEach(t => { if (t.owner === seat) net.add(t.node); });
  s.links.forEach(l => { if (l.owner === seat) { net.add(EDGES[l.e][0]); net.add(EDGES[l.e][1]); } });
  return net;
}
const portBuys = (p, type) => NODES[p].port.includes(type);
/** Connected groups of nodes along built links (optionally with one extra link): group id per node. */
export function groups(s, extra) {
  const g = NODES.map((_, i) => i), find = x => (g[x] === x ? x : (g[x] = find(g[x])));
  const join = e => { const [a, b] = EDGES[e]; g[find(a)] = find(b); };
  s.links.forEach(l => join(l.e)); if (extra !== undefined) join(extra);
  return NODES.map((_, i) => find(i));
}
const reachesPort = (s, grp, node, type) => PORTS.some((p, pi) => grp[p] === grp[node] && (!type || (portBuys(p, type) && s.demand[pi] > 0)));
/** Ports linked to `node` that still want this good. */
export function portsFor(s, node, type) {
  const d = dist(s, node);
  return PORTS.filter(p => d[p] < Infinity && portBuys(p, type) && s.demand[PORTS.indexOf(p)] > 0).sort((a, b) => d[a] - d[b]);
}

/** Where `k` coal for a build at `from` would come from: nearest linked colliery first, else the market if linked to a port. */
export function planCoal(s, from, k) {
  if (!k) return { ok: true, take: [], market: 0, cost: 0 };
  const d = dist(s, from);
  const mines = s.tiles.filter(t => t.type === 'coal' && t.cubes > 0 && d[t.node] < Infinity).sort((a, b) => d[a.node] - d[b.node] || a.cubes - b.cubes || a.id - b.id);
  const take = []; let need = k;
  for (const t of mines) { const n = Math.min(need, t.cubes); if (n) { take.push([t.id, n]); need -= n; } if (!need) break; }
  if (!need) return { ok: true, take, market: 0, cost: 0 };
  if (!PORTS.some(p => d[p] < Infinity)) return { ok: false, why: 'No coal is linked to that town, and it has no link to a port to buy from the market.' };
  return { ok: true, take, market: need, cost: buyCost(s.coalMkt, need, COAL_PRICES, COAL_EMPTY) };
}
/** Where `k` iron would come from: the ironworks with the fewest cubes left, else the market. Iron needs no link. */
export function planIron(s, k) {
  if (!k) return { ok: true, take: [], market: 0, cost: 0 };
  const works = s.tiles.filter(t => t.type === 'iron' && t.cubes > 0).sort((a, b) => a.cubes - b.cubes || a.id - b.id);
  const take = []; let need = k;
  for (const t of works) { const n = Math.min(need, t.cubes); if (n) { take.push([t.id, n]); need -= n; } if (!need) break; }
  return { ok: true, take, market: need, cost: buyCost(s.ironMkt, need, IRON_PRICES, IRON_EMPTY) };
}
/** The level of the next tile a player would build of this type, or -1. */
export const nextLevel = (p, type) => p.stacks[type].findIndex(n => n > 0);

/** Check a build; returns {ok, why} or {ok:true, level, total, coal, iron}. */
export function checkBuild(s, seat, type, node, slot) {
  const p = s.players[seat], N = NODES[node];
  if (!TYPES.includes(type)) return { ok: false, why: 'Unknown industry.' };
  const lvl = nextLevel(p, type);
  if (lvl < 0) return { ok: false, why: `You have no ${TN[type].toLowerCase()} tiles left.` };
  if (!N || !N.slots[slot]) return { ok: false, why: 'There is no building spot there.' };
  if (!N.slots[slot].includes(type)) return { ok: false, why: `That spot can't hold a ${TN[type].toLowerCase()}.` };
  if (tileAt(s, node, slot)) return { ok: false, why: 'That spot is taken.' };
  const net = network(s, seat);
  if (net.size && !net.has(node)) return { ok: false, why: `${N.name} isn't in your network. Build where you already have an industry or a link.` };
  if (s.era === 1 && s.tiles.some(t => t.owner === seat && t.node === node)) return { ok: false, why: 'In the canal age you may have only one industry in each town.' };
  const row = TILES[type][lvl];
  const coal = planCoal(s, node, row.coal);
  if (!coal.ok) return coal;
  const iron = planIron(s, row.iron);
  const total = row.cost + coal.cost + iron.cost;
  if (p.money < total) return { ok: false, why: `That costs £${total} and you have £${p.money}.` };
  return { ok: true, level: lvl, total, coal, iron };
}
export function checkLink(s, seat, e) {
  const p = s.players[seat];
  if (!EDGES[e]) return { ok: false, why: 'Unknown route.' };
  if (linkOn(s, e)) return { ok: false, why: 'That route is already built.' };
  const [a, b] = EDGES[e], net = network(s, seat);
  if (net.size && !net.has(a) && !net.has(b)) return { ok: false, why: 'A new link must touch your network.' };
  let coal = { ok: true, take: [], market: 0, cost: 0 };
  if (s.era === 2) { coal = planCoal(s, [a, b], 1); if (!coal.ok) return { ok: false, why: 'A railway needs 1 coal, linked to either end or bought through a port.' }; }
  const total = (s.era === 1 ? CANAL_COST : RAIL_COST) + coal.cost;
  if (p.money < total) return { ok: false, why: `That costs £${total} and you have £${p.money}.` };
  return { ok: true, total, coal };
}
/** Your unsold mills and potteries that a linked port will buy now. */
export function sellable(s, seat) {
  return s.tiles.filter(t => t.owner === seat && !t.flipped && (t.type === 'mill' || t.type === 'pottery') && portsFor(s, t.node, t.type).length);
}
export function buildOptions(s, seat) {
  const out = [];
  NODES.forEach((N, node) => N.slots.forEach((types, slot) => types.forEach(type => {
    const c = checkBuild(s, seat, type, node, slot);
    if (c.ok) out.push({ type, node, slot, ...c });
  })));
  return out;
}
export function linkOptions(s, seat) {
  const out = [];
  EDGES.forEach((_, e) => { const c = checkLink(s, seat, e); if (c.ok) out.push({ e, ...c }); });
  return out;
}

/* ---------- scoring ---------- */
/** What a link is worth right now: flipped industries' link values at both ends, plus ports. */
export function linkValue(s, e) {
  return EDGES[e].reduce((a, n) => a + (NODES[n].port ? PORT_LINK : s.tiles.filter(t => t.node === n && t.flipped).reduce((b, t) => b + TILES[t.type][t.lvl].link, 0)), 0);
}
/** Points each player would score if the age ended now: [links, industries]. */
export function eraScore(s, seat) {
  const links = s.links.filter(l => l.owner === seat).reduce((a, l) => a + linkValue(s, l.e), 0);
  const inds = s.tiles.filter(t => t.owner === seat && t.flipped).reduce((a, t) => a + TILES[t.type][t.lvl].vp, 0);
  return [links, inds];
}
export const ranking = s => s.players.map((p, seat) => ({ seat, points: p.vp, money: p.money, income: p.income }))
  .sort((a, b) => b.points - a.points || b.money - a.money || b.income - a.income);

/* ---------- lifecycle ---------- */
export function setup(seats, rnd = Math.random, opts = {}) {
  const n = seats.length;
  const order = shuffle([...Array(n).keys()], rnd);
  const stacks = () => Object.fromEntries(TYPES.map(t => [t, TILES[t].map(r => r.n)]));
  return {
    players: seats.map(sx => ({ bot: !!sx.bot, money: START_MONEY, income: START_INCOME, vp: 0, spent: 0, loans: 0, stacks: stacks(), scored: [] })),
    tiles: [], nextId: 1, links: [],
    coalMkt: COAL_PRICES.length - 1, ironMkt: IRON_PRICES.length - 2,
    demand: demandFor(n), bonus: PORTS.map(() => true),
    era: 1, round: 1, rounds: (opts.quick ? QUICK_ROUNDS : ROUNDS)[n] || 6, quick: !!opts.quick, order, oi: 0, actions: 1,
    over: false, log: [{ k: 'start', p: order[0] }], logSeq: 1,
  };
}
const demandFor = n => [2 + n, 2 + n, 3 + n];
export const actor = s => (s.over ? null : s.order[s.oi]);
export const isOver = s => !!s.over;
export const view = s => clone(s); // everything is public

function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }

function flip(s, t, quiet = false) {
  if (t.flipped) return;
  t.flipped = true;
  const p = s.players[t.owner];
  p.income += TILES[t.type][t.lvl].inc;
  if (!quiet) glog(s, { k: 'flip', p: t.owner, type: t.type, lvl: t.lvl, node: t.node });
}
function useCubes(s, take) {
  for (const [id, n] of take) { const t = s.tiles.find(x => x.id === id); t.cubes -= n; if (t.cubes === 0) flip(s, t); }
}

function nextActor(s) {
  s.actions--;
  if (s.actions > 0) return;
  s.oi++;
  s.actions = s.round === 1 && s.era === 1 ? 1 : 2;
  if (s.oi < s.order.length) return;
  endRound(s);
}
function endRound(s) {
  // income
  s.players.forEach((p, i) => {
    p.money += p.income;
    if (p.money < 0) { const short = -p.money; p.money = 0; p.vp = Math.max(0, p.vp - short); glog(s, { k: 'short', p: i, n: short }); }
  });
  // whoever spent least goes first
  s.order = s.order.map((seat, i) => ({ seat, i })).sort((a, b) => s.players[a.seat].spent - s.players[b.seat].spent || a.i - b.i).map(x => x.seat);
  s.players.forEach(p => { p.spent = 0; });
  s.oi = 0; s.actions = 2;
  if (s.round >= s.rounds) { endEra(s); return; }
  s.round++;
  glog(s, { k: 'round', r: s.round, first: s.order[0] });
}
function endEra(s) {
  const pts = s.players.map((p, seat) => { const [l, i] = eraScore(s, seat); p.vp += l + i; p.scored.push([l, i]); return [l, i]; });
  glog(s, { k: 'score', era: s.era, pts });
  if (s.era === 2) { s.over = true; glog(s, { k: 'end' }); return; }
  // the canal age ends: canals and first-level industries are cleared
  s.links = [];
  s.tiles = s.tiles.filter(t => t.lvl > 0);
  s.players.forEach(p => { TYPES.forEach(t => { p.stacks[t][0] = 0; }); });
  s.demand = demandFor(s.players.length); s.bonus = PORTS.map(() => true);
  s.era = 2; s.round = 1;
  glog(s, { k: 'rail', first: s.order[0] });
}

/**
 * Moves (one action each; two actions a turn, one each in the very first round):
 *   {k:'build', type, node, slot} · {k:'link', e} · {k:'sell', tiles:[id…]} · {k:'loan'} · {k:'pass'}
 */
export function applyMove(s, seat, m) {
  if (s.over) return 'The game is over.';
  if (seat !== actor(s)) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const p = s.players[seat];
  if (m.k === 'build') {
    const c = checkBuild(s, seat, m.type, m.node, m.slot);
    if (!c.ok) return c.why;
    const row = TILES[m.type][c.level];
    p.money -= c.total; p.spent += c.total;
    p.stacks[m.type][c.level]--;
    useCubes(s, c.coal.take); s.coalMkt = Math.max(0, s.coalMkt - c.coal.market);
    useCubes(s, c.iron.take); s.ironMkt = Math.max(0, s.ironMkt - c.iron.market);
    const t = { id: s.nextId++, owner: seat, type: m.type, lvl: c.level, node: m.node, slot: m.slot, cubes: row.out, flipped: false };
    s.tiles.push(t);
    let sold = 0, earned = 0;
    const toPort = m.type === 'coal' && PORTS.some(pt => dist(s, m.node)[pt] < Infinity);
    if (m.type === 'iron' || toPort) {
      const prices = m.type === 'iron' ? IRON_PRICES : COAL_PRICES, key = m.type === 'iron' ? 'ironMkt' : 'coalMkt';
      [sold, earned] = sellTo(s[key], t.cubes, prices);
      s[key] += sold; t.cubes -= sold; p.money += earned;
    }
    glog(s, { k: 'build', p: seat, type: m.type, lvl: c.level, node: m.node, cost: c.total, sold, earned });
    if (row.out && t.cubes === 0) flip(s, t);
  } else if (m.k === 'link') {
    const c = checkLink(s, seat, m.e);
    if (!c.ok) return c.why;
    p.money -= c.total; p.spent += c.total;
    useCubes(s, c.coal.take); s.coalMkt = Math.max(0, s.coalMkt - c.coal.market);
    s.links.push({ e: m.e, owner: seat });
    glog(s, { k: 'link', p: seat, e: m.e, cost: c.total, era: s.era });
  } else if (m.k === 'sell') {
    const ids = Array.isArray(m.tiles) ? [...new Set(m.tiles)] : [];
    if (!ids.length) return 'Choose a mill or pottery to sell.';
    const done = [], tiles = ids.map(id => s.tiles.find(x => x.id === id));
    for (const t of tiles) {
      if (!t || t.owner !== seat || t.flipped || !(t.type === 'mill' || t.type === 'pottery')) return 'You can only sell your own unsold mills and potteries.';
      if (!portsFor(s, t.node, t.type).length) return `No linked port will buy from ${NODES[t.node].name} right now.`;
    }
    for (const t of tiles) {
      const ports = portsFor(s, t.node, t.type);
      if (!ports.length) continue; // an earlier sale in this action used up the last demand
      const port = ports[0], pi = PORTS.indexOf(port);
      s.demand[pi]--;
      let bonus = 0;
      if (s.bonus[pi]) { s.bonus[pi] = false; bonus = FIRST_SALE_BONUS; p.money += bonus; }
      done.push({ type: t.type, node: t.node, port, bonus });
      flip(s, t, true);
    }
    glog(s, { k: 'sell', p: seat, sales: done });
  } else if (m.k === 'loan') {
    if (p.income - LOAN_INCOME < MIN_INCOME) return 'Your income is too low to borrow more.';
    p.money += LOAN; p.income -= LOAN_INCOME; p.loans++;
    glog(s, { k: 'loan', p: seat });
  } else if (m.k === 'pass') {
    glog(s, { k: 'pass', p: seat });
  } else return 'Unknown move.';
  nextActor(s);
  return null;
}
export function pass(s) { const seat = actor(s); if (seat !== null) applyMove(s, seat, { k: 'pass' }); }

/* ---------- bots and suggestions ---------- */
const roundsLeft = s => (s.rounds - s.round) + (s.era === 1 ? s.rounds : 0);
const eraLeft = s => s.rounds - s.round;
/** Every sensible action, scored from the mover's point of view, best first. */
export function rankMoves(s, seat, rnd = Math.random) {
  const p = s.players[seat], R = roundsLeft(s), E = eraLeft(s), opts = [];
  const money = v => v * (R > 4 ? 0.42 : R > 1 ? 0.3 : 0.12);
  const ages = lvl => (s.era === 1 && lvl > 0 ? 1.8 : 1);
  // sales first: they are the surest points
  const sell = sellable(s, seat);
  if (sell.length) {
    let v = 0; const used = s.demand.slice(), ids = [];
    for (const t of sell) {
      const pi = PORTS.indexOf(portsFor(s, t.node, t.type)[0]);
      if (used[pi] <= 0) continue; used[pi]--; ids.push(t.id);
      const r = TILES[t.type][t.lvl]; v += r.vp * ages(t.lvl) + r.inc * R * 0.5 + 2;
    }
    if (ids.length) opts.push({ m: { k: 'sell', tiles: ids }, v });
  }
  const grp0 = groups(s);
  for (const o of buildOptions(s, seat)) {
    const r = TILES[o.type][o.level];
    let chance;
    if (o.type === 'coal' || o.type === 'iron') {
      const linked = o.type === 'iron' || reachesPort(s, grp0, o.node);
      const room = o.type === 'iron' ? IRON_PRICES.length - s.ironMkt : COAL_PRICES.length - s.coalMkt;
      chance = linked && room >= r.out ? 1 : E > 2 ? 0.65 : 0.35;
      if (linked) { const [, cash] = sellTo(o.type === 'iron' ? s.ironMkt : s.coalMkt, r.out, o.type === 'iron' ? IRON_PRICES : COAL_PRICES); o.total -= cash * 0.8; }
    } else {
      chance = reachesPort(s, grp0, o.node, o.type) ? 0.95 : E > 2 ? 0.55 : E > 0 ? 0.3 : 0;
    }
    if (s.era === 1 && o.level === 0 && E < 1 && o.type !== 'coal' && o.type !== 'iron') chance *= 0.4;
    const linkBonus = r.link * (s.links.filter(l => EDGES[l.e].includes(o.node) && l.owner === seat).length * 0.9 + 0.4);
    const v = r.vp * chance * ages(o.level) + r.inc * chance * R * 0.45 + linkBonus - money(o.total) + rnd() * 0.3;
    opts.push({ m: { k: 'build', type: o.type, node: o.node, slot: o.slot }, v });
  }
  const net = network(s, seat), grp = groups(s);
  const goods = s.tiles.filter(t => t.owner === seat && !t.flipped && (t.type === 'mill' || t.type === 'pottery'));
  const before = goods.filter(t => reachesPort(s, grp, t.node, t.type)).length;
  for (const o of linkOptions(s, seat)) {
    const ends = EDGES[o.e];
    let v = 0;
    for (const n of ends) {
      if (NODES[n].port) { v += PORT_LINK; continue; }
      for (const t of s.tiles.filter(x => x.node === n)) v += TILES[t.type][t.lvl].link * (t.flipped ? 1 : 0.6);
      const free = NODES[n].slots.filter((_, i) => !tileAt(s, n, i)).length;
      if (!net.has(n)) v += Math.min(2, free) * (E > 1 ? 0.7 : 0.2);
    }
    // links that let one of our goods reach a port
    const g2 = groups(s, o.e), after = goods.filter(t => reachesPort(s, g2, t.node, t.type)).length;
    v += (after - before) * 5;
    if (!net.size) v -= 1;
    v = v * (E >= 0 ? 1 : 0) - money(o.total) + rnd() * 0.3;
    opts.push({ m: { k: 'link', e: o.e }, v });
  }
  if (p.income - LOAN_INCOME >= MIN_INCOME) opts.push({ m: { k: 'loan' }, v: p.money < 9 && R > 3 ? 2.5 : p.money < 5 && R > 2 ? 1 : -8 });
  opts.push({ m: { k: 'pass' }, v: -0.5 });
  opts.sort((a, b) => b.v - a.v);
  return opts;
}
export function botMove(s, seat, rnd = Math.random) { return rankMoves(s, seat, rnd)[0].m; }

/** Plain-English description of a move. */
export function describe(s, seat, m) {
  if (m.k === 'build') { const c = checkBuild(s, seat, m.type, m.node, m.slot); return `Build a ${TN[m.type].toLowerCase()} ${ROMAN[c.level] || ''} in ${NODES[m.node].name} for £${c.total}`; }
  if (m.k === 'link') { const c = checkLink(s, seat, m.e), [a, b] = EDGES[m.e]; return `Build a ${s.era === 1 ? 'canal' : 'railway'} from ${NODES[a].name} to ${NODES[b].name} for £${c.total}`; }
  if (m.k === 'sell') return `Sell ${m.tiles.length === 1 ? 'your' : m.tiles.length} ${m.tiles.map(id => { const t = s.tiles.find(x => x.id === id); return `${TN[t.type].toLowerCase()} in ${NODES[t.node].name}`; }).join(', ')}`;
  if (m.k === 'loan') return `Take a £${LOAN} loan (income −${LOAN_INCOME})`;
  return 'Pass';
}
export function suggest(s, seat) {
  return rankMoves(s, seat, () => 0.5).slice(0, 3).map(({ m }) => ({ move: m, text: describe(s, seat, m) }));
}
