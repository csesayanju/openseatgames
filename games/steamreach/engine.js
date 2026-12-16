// Steamreach rules engine. Pure ES module shared by the game server (authoritative)
// and the browser (for drawing). No DOM, no network.
//
// A railway freight game. Players lay track between the towns and cities of a hilly region, then
// carry goods cubes along any track (anyone's) to a city of the cube's colour. Every link a delivery
// uses raises its owner's income by 1, so good routes pay you even when rivals use them. Money is
// tight: issue shares for cash (each one costs £1 every round, and 3 points at the end), and pay to
// run a bigger locomotive that can haul goods further. Final score: income ×3, plus 1 per link you
// built, minus 3 per share.

export const meta = {
  id: 'steamreach',
  name: 'Steamreach',
  minPlayers: 2,
  maxPlayers: 4,
  bots: true,
  skins: ['bangla', 'desi'], // other looks for the same rules (see view.js)
  blurb: 'Lay track across the hills, haul goods to the cities that want them, and earn every time anyone rides your rails. Borrow with shares, but every share costs you at the end.',
  time: '30–45 min',
  times: { 2: '30 min', 3: '35–40 min', 4: '45 min' }, quick: { 2: '20 min', 3: '25 min', 4: '30 min' }, // roughly, by number of players (bots move at once, so less with bots)
};

export const COLORS = ['r', 'b', 'y', 'p', 'k'];
export const CN = { r: 'Red', b: 'Blue', y: 'Yellow', p: 'Purple', k: 'Black' };
export const GOOD = { r: 'bricks', b: 'cloth', y: 'grain', p: 'dye', k: 'coal' };

/** Cities (with a colour) take deliveries; towns (no colour) are junctions. */
export const NODES = [
  { name: 'Harrowgate', x: 115, y: 115, c: 'r' },
  { name: 'Pellham', x: 420, y: 80, c: 'b' },
  { name: 'Quarrybank', x: 760, y: 85, c: 'y' },
  { name: 'Redfern', x: 935, y: 250, c: 'p' },
  { name: 'Stoneleigh', x: 105, y: 400, c: 'k' },
  { name: 'Tamsworth', x: 395, y: 320, c: 'y' },
  { name: 'Upton Vale', x: 655, y: 290, c: 'r' },
  { name: 'Vossberg', x: 900, y: 520, c: 'b' },
  { name: 'Wexley', x: 545, y: 560, c: 'p' },
  { name: 'Yarrowby', x: 175, y: 580, c: 'k' },
  { name: 'Fernhill', x: 265, y: 205 },
  { name: 'Gilsby', x: 585, y: 170 },
  { name: 'Hatch End', x: 795, y: 330 },
  { name: 'Inchmoor', x: 255, y: 425 },
  { name: 'Jarrow Cross', x: 500, y: 420 },
  { name: 'Kilnsey', x: 720, y: 460 },
  { name: 'Lark Rise', x: 365, y: 520 },
];
/** [a, b, cost]: 2 open country, 3 hills, 4 a river or a long climb. */
export const EDGES = [[0, 10, 2], [0, 1, 3], [0, 4, 3], [10, 1, 2], [10, 5, 2], [10, 13, 3], [4, 13, 2], [4, 9, 3], [13, 5, 2], [13, 16, 2],
  [9, 16, 2], [1, 11, 2], [5, 11, 3], [5, 14, 2], [11, 2, 3], [11, 6, 2], [2, 3, 3], [2, 12, 4], [6, 12, 2], [3, 12, 2],
  [6, 14, 2], [6, 15, 3], [12, 15, 2], [12, 7, 4], [3, 7, 4], [14, 8, 2], [14, 16, 3], [16, 8, 2], [8, 15, 2], [15, 7, 2]];
export const ADJ = NODES.map(() => []);
EDGES.forEach(([a, b], e) => { ADJ[a].push({ to: b, e }); ADJ[b].push({ to: a, e }); });
export const isCity = n => !!NODES[n].c;

export const START_MONEY = 10, START_SHARES = 2, SHARE_CASH = 5, MAX_SHARES = 15, SHARE_POINTS = 3;
export const BUILDS = 3, MAX_LOCO = 6, CITY_CAP = 5, INCOME_POINTS = 3, MIN_INCOME = -10;
export const ROUNDS = { 2: 8, 3: 8, 4: 7 }, QUICK_ROUNDS = { 2: 5, 3: 5, 4: 4 }; // rounds (quick game)
export const BAG = 12; // cubes of each colour
/** Income above these levels shrinks a little at the end of each round. */
export const incomeTax = inc => (inc > 30 ? 6 : inc > 20 ? 4 : inc > 10 ? 2 : 0);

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

/* ---------- queries ---------- */
export const linkOn = (s, e) => s.links.find(l => l.e === e);
export const edgeBetween = (a, b) => ADJ[a].find(x => x.to === b);
/** A player's track touches these nodes. */
export function trackNodes(s, seat) {
  const n = new Set(); s.links.forEach(l => { if (l.owner === seat) { n.add(EDGES[l.e][0]); n.add(EDGES[l.e][1]); } }); return n;
}
export function checkLink(s, seat, e) {
  const p = s.players[seat];
  if (s.phase !== 'build') return { ok: false, why: 'You can only build track in the building phase.' };
  if (!EDGES[e]) return { ok: false, why: 'Unknown route.' };
  if (linkOn(s, e)) return { ok: false, why: 'That route already has track.' };
  if (p.built >= BUILDS) return { ok: false, why: `You can build ${BUILDS} links a round.` };
  const [a, b, cost] = EDGES[e], mine = trackNodes(s, seat);
  if (!isCity(a) && !isCity(b) && !mine.has(a) && !mine.has(b)) return { ok: false, why: 'Track must start at a city or join your own track.' };
  if (p.money < cost) return { ok: false, why: `That costs £${cost} and you have £${p.money}. You can issue a share for £${SHARE_CASH}.` };
  return { ok: true, cost };
}
export const linkOptions = (s, seat) => EDGES.map((_, e) => ({ e, ...checkLink(s, seat, e) })).filter(o => o.ok);

/**
 * Every delivery a locomotive of `loco` links can make: from a city holding a cube, along built track,
 * to the first city of the cube's colour, never revisiting a node. Keeps, for each cube and destination,
 * the path that pays `seat` best. Returns [{node, color, path, own, others}].
 */
export function deliveries(s, seat, loco, links = s.links) {
  const owner = new Map(links.map(l => [l.e, l.owner]));
  const best = new Map();
  for (let start = 0; start < NODES.length; start++) {
    const colors = [...new Set(s.cubes[start] || [])];
    for (const color of colors) {
      const seen = new Set([start]);
      const walk = (u, path, own, others) => {
        if (path.length - 1 >= loco) return;
        for (const { to, e } of ADJ[u]) {
          if (!owner.has(e) || seen.has(to)) continue;
          const o = owner.get(e), own2 = own + (o === seat ? 1 : 0), oth2 = others + (o === seat ? 0 : 1), p2 = [...path, to];
          if (NODES[to].c === color) {
            const k = `${start}:${color}:${to}`, cur = best.get(k);
            if (!cur || own2 > cur.own || (own2 === cur.own && oth2 < cur.others)) best.set(k, { node: start, color, path: p2, own: own2, others: oth2 });
            continue; // a cube stops at the first city of its colour
          }
          seen.add(to); walk(to, p2, own2, oth2); seen.delete(to);
        }
      };
      walk(start, [start], 0, 0);
    }
  }
  return [...best.values()];
}
/** Check a delivery path; returns null or the reason it is not allowed. */
export function checkPath(s, seat, m) {
  const p = s.players[seat], path = Array.isArray(m.path) ? m.path : [];
  if (!(s.cubes[m.node] || []).includes(m.color)) return 'There is no such cube there.';
  if (path.length < 2 || path[0] !== m.node) return 'Choose where the cube goes.';
  if (path.length - 1 > p.loco) return `Your locomotive can haul ${p.loco} link${p.loco === 1 ? '' : 's'}. Upgrade it to go further.`;
  if (new Set(path).size !== path.length) return 'A delivery cannot visit the same place twice.';
  for (let i = 1; i < path.length; i++) {
    const x = edgeBetween(path[i - 1], path[i]);
    if (!x || !linkOn(s, x.e)) return 'There is no track along that route.';
    if (i < path.length - 1 && NODES[path[i]].c === m.color) return `The cube must stop at the first ${CN[m.color].toLowerCase()} city.`;
  }
  if (NODES[path[path.length - 1]].c !== m.color) return `This cube must go to a ${CN[m.color].toLowerCase()} city.`;
  return null;
}
export const finalScore = p => p.income * INCOME_POINTS + p.links - p.shares * SHARE_POINTS;
export function ranking(s) {
  return s.players.map((p, seat) => ({ seat, points: finalScore(p), money: p.money, income: p.income }))
    .sort((a, b) => b.points - a.points || b.money - a.money);
}

/* ---------- lifecycle ---------- */
function draw(s, rnd) {
  const all = COLORS.flatMap(c => Array(s.bag[c]).fill(c));
  if (!all.length) return null;
  const c = all[Math.floor(rnd() * all.length)]; s.bag[c]--; return c;
}
export function setup(seats, rnd = Math.random, opts = {}) {
  const n = seats.length, order = shuffle([...Array(n).keys()], rnd);
  const s = {
    players: seats.map(sx => ({ bot: !!sx.bot, money: START_MONEY, shares: START_SHARES, income: 0, loco: 1, links: 0, built: 0, delivered: 0 })),
    links: [], cubes: NODES.map(() => []), bag: Object.fromEntries(COLORS.map(c => [c, BAG])),
    round: 1, rounds: (opts.quick ? QUICK_ROUNDS : ROUNDS)[n] || 7, quick: !!opts.quick, phase: 'build', order, oi: 0, over: false, log: [], logSeq: 0,
  };
  NODES.forEach((N, i) => { if (N.c) for (let k = 0; k < 2; k++) s.cubes[i].push(draw(s, rnd)); });
  glog(s, { k: 'start', p: order[0] });
  { const seed = seedFrom(rnd); if (seed !== undefined) s.rng = seed; }
  return s;
}
export const actor = s => (s.over ? null : s.order[s.oi]);
export const isOver = s => !!s.over;
export const view = s => { const v = clone(s); delete v.rng; return v; };

function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }

function advance(s, rnd) {
  s.oi++;
  if (s.oi < s.order.length) return;
  s.oi = 0;
  if (s.phase === 'build') { s.phase = 'move1'; return; }
  if (s.phase === 'move1') { s.phase = 'move2'; return; }
  endRound(s, rnd);
}
function endRound(s, rnd) {
  const money = [];
  s.players.forEach((p, i) => {
    const tax = incomeTax(p.income);
    p.money += p.income - p.shares - p.loco;
    if (p.money < 0) { p.income = Math.max(MIN_INCOME, p.income + p.money); money.push({ p: i, short: -p.money }); p.money = 0; }
    p.income -= tax;
    p.built = 0;
  });
  money.forEach(x => glog(s, { k: 'short', p: x.p, n: x.short }));
  if (s.round >= s.rounds) { s.over = true; glog(s, { k: 'end' }); return; }
  // new goods arrive
  const n = s.players.length + 2, got = [];
  const cities = NODES.map((N, i) => i).filter(isCity);
  for (let k = 0; k < n; k++) {
    const open = cities.filter(c => s.cubes[c].length < CITY_CAP); if (!open.length) break;
    const c = draw(s, rnd); if (!c) break;
    const at = open[Math.floor(rnd() * open.length)]; s.cubes[at].push(c); got.push([at, c]);
  }
  // poorest railway builds first next round
  s.order = s.order.map((seat, i) => ({ seat, i })).sort((a, b) => s.players[a.seat].income - s.players[b.seat].income || a.i - b.i).map(x => x.seat);
  s.round++; s.phase = 'build';
  glog(s, { k: 'round', r: s.round, got, first: s.order[0] });
}

/**
 * Building phase: {k:'share'} · {k:'link', e} (up to 3) · {k:'done'}
 * Each of the two moving phases: {k:'deliver', node, color, path:[node…]} · {k:'upgrade'} · {k:'pass'}
 */
export function applyMove(s, seat, m, rnd = Math.random) {
  if (s.over) return 'The game is over.';
  if (seat !== actor(s)) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  rnd = rngOf(s, rnd);
  const p = s.players[seat];
  if (s.phase === 'build') {
    if (m.k === 'share') {
      if (p.shares >= MAX_SHARES) return `You can issue at most ${MAX_SHARES} shares.`;
      p.shares++; p.money += SHARE_CASH; glog(s, { k: 'share', p: seat, n: p.shares }); return null;
    }
    if (m.k === 'link') {
      const c = checkLink(s, seat, m.e); if (!c.ok) return c.why;
      p.money -= c.cost; p.built++; p.links++; s.links.push({ e: m.e, owner: seat });
      glog(s, { k: 'link', p: seat, e: m.e, cost: c.cost });
      if (p.built >= BUILDS) advance(s, rnd);
      return null;
    }
    if (m.k === 'done') { if (!p.built) glog(s, { k: 'nobuild', p: seat }); advance(s, rnd); return null; }
    return 'In the building phase you can build track, issue a share, or finish.';
  }
  if (m.k === 'deliver') {
    const err = checkPath(s, seat, m); if (err) return err;
    s.cubes[m.node].splice(s.cubes[m.node].indexOf(m.color), 1);
    const pay = {};
    for (let i = 1; i < m.path.length; i++) { const o = linkOn(s, edgeBetween(m.path[i - 1], m.path[i]).e).owner; s.players[o].income++; pay[o] = (pay[o] || 0) + 1; }
    p.delivered++;
    glog(s, { k: 'deliver', p: seat, color: m.color, from: m.node, to: m.path[m.path.length - 1], n: m.path.length - 1, pay });
    advance(s, rnd); return null;
  }
  if (m.k === 'upgrade') {
    if (p.loco >= MAX_LOCO) return 'Your locomotive is already the biggest.';
    p.loco++; glog(s, { k: 'upgrade', p: seat, loco: p.loco }); advance(s, rnd); return null;
  }
  if (m.k === 'pass') { glog(s, { k: 'pass', p: seat }); advance(s, rnd); return null; }
  return 'In a moving phase you can deliver a cube, upgrade your locomotive, or pass.';
}
export function pass(s) { const seat = actor(s); if (seat === null) return; applyMove(s, seat, { k: s.phase === 'build' ? 'done' : 'pass' }); }

/* ---------- bots and suggestions ---------- */
const deliveryValue = (d, R) => d.own * (R + 1) * 0.9 - d.others * 0.4;
/** The best few deliveries a seat could make with the given track and locomotive. */
function bestDeliveries(s, seat, loco, links) {
  return deliveries(s, seat, loco, links).sort((a, b) => b.own - a.own || a.others - b.others);
}
function potential(s, seat, loco, links) {
  // the value of the top two deliveries open to us (we get two moving actions a round)
  const ds = bestDeliveries(s, seat, loco, links); return (ds[0] ? ds[0].own : 0) + (ds[1] ? ds[1].own * 0.6 : 0) + (ds[2] ? ds[2].own * 0.25 : 0);
}
/** Bot tuning (found by self-play): share-for-track thresholds, and when to issue a share to pay the bills. */
const K = { sr: 0.6, sp: 0.5, st: 0.8, us: 0, ur: 1, uv: 3, cap: 8 };
export function rankMoves(s, seat, rnd = Math.random) {
  const p = s.players[seat], R = s.rounds - s.round, opts = [];
  if (s.phase === 'build') {
    const base = potential(s, seat, Math.max(p.loco, 2), s.links);
    const all = EDGES.map((_, e) => e).filter(e => !linkOn(s, e) && p.built < BUILDS);
    for (const e of all) {
      const [a, b, cost] = EDGES[e], mine = trackNodes(s, seat);
      if (!isCity(a) && !isCity(b) && !mine.has(a) && !mine.has(b)) continue;
      const gain = potential(s, seat, Math.max(p.loco, 2), [...s.links, { e, owner: seat }]) - base;
      // links near cities with lots of cubes have future value too
      const cubes = (s.cubes[a] || []).length + (s.cubes[b] || []).length;
      const v = gain * (R + 1) * 0.8 + cubes * 0.25 * (R > 1 ? 1 : 0) + (mine.has(a) || mine.has(b) ? 0.6 : 0) + 1 /* a point at the end */ - cost * (R > 2 ? 0.55 : 0.9) + rnd() * 0.3;
      if (p.money >= cost) opts.push({ m: { k: 'link', e }, v });
      else if (p.shares < MAX_SHARES && v - (R + 1) * K.sr - SHARE_POINTS * K.sp > K.st) opts.push({ m: { k: 'share' }, v: v - (R + 1) * K.sr - SHARE_POINTS * K.sp });
    }
    // keep enough cash to pay expenses
    const short = p.shares + p.loco - p.income - p.money;
    if (short >= K.us && p.shares < Math.min(MAX_SHARES, K.cap) && R >= K.ur) opts.push({ m: { k: 'share' }, v: K.uv + short * 0.3 });
    opts.push({ m: { k: 'done' }, v: 0.4 });
  } else {
    const ds = bestDeliveries(s, seat, p.loco, s.links);
    for (const d of ds.slice(0, 12)) opts.push({ m: { k: 'deliver', node: d.node, color: d.color, path: d.path }, v: deliveryValue(d, R) + rnd() * 0.2 });
    if (p.loco < MAX_LOCO && R > 0) {
      const now = ds[0] ? ds[0].own : 0, up = bestDeliveries(s, seat, p.loco + 1, s.links), later = up[0] ? up[0].own : 0;
      opts.push({ m: { k: 'upgrade' }, v: (later - now) * (R + 1) * 0.7 + (p.loco < 3 ? 1.2 : 0) - (R + 1) * 0.5 });
    }
    opts.push({ m: { k: 'pass' }, v: 0 });
  }
  opts.sort((a, b) => b.v - a.v);
  return opts;
}
export function botMove(s, seat, rnd = Math.random) { return rankMoves(s, seat, rnd)[0].m; }

export function describe(s, seat, m) {
  if (m.k === 'link') { const [a, b, c] = EDGES[m.e]; return `Build track from ${NODES[a].name} to ${NODES[b].name} for £${c}`; }
  if (m.k === 'share') return `Issue a share for £${SHARE_CASH} (−£1 a round, −${SHARE_POINTS} points at the end)`;
  if (m.k === 'done') return 'Finish building';
  if (m.k === 'deliver') {
    const own = m.path.slice(1).filter((n, i) => linkOn(s, edgeBetween(m.path[i], n).e).owner === seat).length;
    return `Haul ${GOOD[m.color]} from ${NODES[m.node].name} to ${NODES[m.path[m.path.length - 1]].name} (+${own} income for you)`;
  }
  if (m.k === 'upgrade') return `Upgrade your locomotive to ${s.players[seat].loco + 1} links`;
  return 'Pass';
}
export function suggest(s, seat) {
  const seen = new Set();
  return rankMoves(s, seat, () => 0.5).filter(({ m }) => { const k = JSON.stringify(m); if (seen.has(k)) return false; seen.add(k); return true; })
    .slice(0, 3).map(({ m }) => ({ move: m, text: describe(s, seat, m) }));
}
