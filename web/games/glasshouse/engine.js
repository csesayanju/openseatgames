// Glasshouse rules engine. Pure ES module shared by the game server (authoritative)
// and the browser (catalog data for drawing). No DOM, no network.

export const meta = {
  id: 'glasshouse',
  name: 'Glasshouse',
  minPlayers: 2,
  maxPlayers: 4,
  bots: true,
  blurb: 'Gather sun, rain, soil, wind and moonlight. Grow plants that make the next ones cheaper, and win over visiting naturalists.',
  time: '30–45 min',
  times: { 2: '30 min', 3: '35–40 min', 4: '45 min' }, quick: { 2: '20 min', 3: '25–30 min', 4: '30 min' }, // roughly, by number of players (bots move at once, so less with bots)
  skins: ['bangla', 'desi'], // other looks for the same rules (see bangla.js)
};

export const EL = ['sun', 'rain', 'soil', 'wind', 'moon'];
export const ALL = [...EL, 'honey'];
export const EN = { sun: 'Sun', rain: 'Rain', soil: 'Soil', wind: 'Wind', moon: 'Moonlight', honey: 'Honey' };
export const TIER = ['Seedling', 'Shrub', 'Rare bloom'];
export const WIN = 15, QUICK_WIN = 8; // bloom to end the season (quick game: 8, and everyone starts with one of each element)
export const HAND_LIMIT = 10;
export const MAX_CUTTINGS = 3;

const NAMES = {
  sun: [["Marigold","Zinnia","Poppy","Calendula","Cosmos","Lantana","Portulaca","Gazania"],["Sunflower","Agave","Bird of Paradise","Hibiscus","Bougainvillea","King Protea"],["Saguaro","Welwitschia","Dragon Blood Tree","Baobab"]],
  rain: [["Maidenhair Fern","Watercress","Spearmint","Blue Flag Iris","Horsetail","Duckweed","Sedge","Marsh Violet"],["Water Lily","Sacred Lotus","Papyrus","Pitcher Plant","Tree Fern","Taro"],["Giant Water Lily","Rafflesia","Red Mangrove","Corpse Flower"]],
  soil: [["Radish","Wild Garlic","Beetroot","Turnip","Crocus","Tulip","Shallot","Red Clover"],["Ginseng","Saffron Crocus","Wasabi","Ginger","Turmeric","Tree Peony"],["Truffle Oak","Ancient Ginkgo","Wollemi Pine","Mandrake"]],
  wind: [["Dandelion","Thistle","Foxtail","Milkweed","Lavender","Yarrow","Blue Fescue","Clematis"],["Giant Bamboo","Pampas Grass","Sugar Maple","Wisteria","Cotton","Olive"],["Giant Sequoia","Bristlecone Pine","Kapok Tree","Cedar of Lebanon"]],
  moon: [["Evening Primrose","Four O'Clock","Nicotiana","Moonwort","Night Phlox","Night Stock","Dame's Rocket","Silver Sage"],["Moonflower","Night Jasmine","Datura","Tuberose","Angel's Trumpet","Night Gladiolus"],["Ghost Orchid","Night-blooming Cereus","Kadupul","Black Bat Flower"]],
};
// cost patterns: offset from the plant's own element -> amount, then bloom
const PAT = [
  [[{1:1,2:1,3:1,4:1},0],[{1:1,2:1,3:2,4:1},0],[{1:2,4:2},0],[{3:3},0],[{0:1,1:1,2:3},0],[{1:2,3:1},0],[{2:1,3:2,4:2},0],[{4:4},1]],
  [[{1:2,2:2,3:3},1],[{0:2,3:3,4:3},1],[{1:4,2:2,4:1},2],[{3:5},2],[{0:5,2:3},2],[{2:6},3]],
  [[{1:3,2:3,3:5,4:3},3],[{2:7},4],[{0:3,2:6,3:3},4],[{0:3,2:7},5]],
];
const NATN = [["Amara Osei","fern hunter"],["Lucien Thorne","seed collector"],["Mira Halvorsen","alpine botanist"],["Tomás Iturbe","orchid smuggler"],["Yuki Asahara","moss cartographer"],
  ["Petra Vlk","root physician"],["Hamid Sadeghi","saffron trader"],["Odile Marchetti","herbarium keeper"],["Rafael Quispe","cloud-forest guide"],["Agnes Llewelyn","night gardener"]];

export const CAT = {};
const TIER_IDS = [[], [], []];
EL.forEach((el, i) => PAT.forEach((tp, t) => tp.forEach(([p, pts], j) => {
  const cost = {};
  for (const k in p) cost[EL[(i + +k) % 5]] = p[k];
  const id = `${t}-${el}-${j}`;
  CAT[id] = { id, tier: t, el, pts, cost, name: NAMES[el][t][j] };
  TIER_IDS[t].push(id);
})));
export const NATS = {};
EL.forEach((e, i) => {
  const a = 'n' + i * 2, b = 'n' + (i * 2 + 1);
  NATS[a] = { id: a, req: { [e]: 4, [EL[(i + 2) % 5]]: 4 } };
  NATS[b] = { id: b, req: { [e]: 3, [EL[(i + 1) % 5]]: 3, [EL[(i + 3) % 5]]: 3 } };
});
Object.values(NATS).forEach((n, i) => { n.name = NATN[i][0]; n.ep = NATN[i][1]; });

function shuffle(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- queries (work on full state and on views) ---------- */
export const bonus = (p, e) => p.cards.reduce((s, id) => s + (CAT[id].el === e ? 1 : 0), 0);
export const ntok = p => ALL.reduce((s, k) => s + p.tokens[k], 0);
export const points = p => p.cards.reduce((s, id) => s + CAT[id].pts, 0) + 3 * p.nats.length;
export function shortfall(p, c) { let s = 0; for (const e in c.cost) s += Math.max(0, c.cost[e] - bonus(p, e) - p.tokens[e]); return s; }
export const canAfford = (p, c) => shortfall(p, c) <= p.tokens.honey;
export function takeValid(bank, s) {
  if (!Array.isArray(s) || !s.length || s.some(e => !EL.includes(e))) return false;
  if (s.length === 2 && s[0] === s[1]) return bank[s[0]] >= 4;
  return new Set(s).size === s.length && s.length <= 3 && s.every(e => bank[e] > 0);
}
/** Whether the seat has anything to do on its turn. If not (no elements left to take, no room for a cutting, no plant it
 *  can afford) it may pass. A tray only has cards while its row in the nursery is full, so the nursery covers blind cuttings. */
export function canMove(s, seat) {
  if (s.phase === 'return' || EL.some(e => s.bank[e] > 0)) return true;
  const p = s.players[seat], plants = s.market.flat().filter(Boolean);
  if (plants.length && p.reserved.length < MAX_CUTTINGS) return true;
  return [...plants, ...p.reserved.map(r => r.id)].some(id => canAfford(p, CAT[id]));
}
export function ranking(state) {
  return state.players.map((q, i) => ({ seat: i, points: points(q), cards: q.cards.length }))
    .sort((a, b) => b.points - a.points || a.cards - b.cards);
}

/* ---------- lifecycle ---------- */
// seats: [{bot:boolean}] in turn order
export function setup(seats, rnd = Math.random, opts = {}) {
  const n = seats.length, per = n === 2 ? 4 : n === 3 ? 5 : 7;
  const bank = {}; EL.forEach(e => bank[e] = per); bank.honey = 5;
  const decks = [0, 1, 2].map(t => shuffle(TIER_IDS[t].slice(), rnd));
  const market = decks.map(d => [d.pop(), d.pop(), d.pop(), d.pop()]);
  return {
    players: seats.map(s => ({ bot: !!s.bot, tokens: Object.fromEntries(ALL.map(k => [k, opts.quick && EL.includes(k) ? 1 : 0])), cards: [], reserved: [], nats: [] })),
    bank, decks, market, nats: shuffle(Object.keys(NATS), rnd).slice(0, n + 1),
    turn: 0, round: 1, finalRound: false, over: false, phase: 'act', log: [{ k: 'start', p: 0 }], win: opts.quick ? QUICK_WIN : WIN, quick: !!opts.quick,
  };
}
/** The seat whose input the game is waiting for, or null when it is over. */
export const actor = s => (s.over ? null : s.turn);
export const isOver = s => !!s.over;

/** What one seat may see. seat = null for spectators. */
export function view(s, seat) {
  const v = JSON.parse(JSON.stringify(s));
  v.deckCounts = s.decks.map(d => d.length);
  delete v.decks;
  v.players.forEach((p, i) => {
    p.reserved = p.reserved.map(r => (r.blind && i !== seat ? { hidden: true, tier: CAT[r.id].tier } : r));
  });
  return v;
}

/* ---------- moves ---------- */
// Each entry gets a running number (seq) so the website can tell which entries are new (for sounds).
function glog(s, e) { s.logSeq = (s.logSeq || 0) + 1; e.seq = s.logSeq; s.log.unshift(e); s.log = s.log.slice(0, 40); }
function cardAt(s, f) {
  if (!f || typeof f !== 'object') return null;
  if (f.type === 'market') return (s.market[f.tier] || [])[f.idx] || null;
  if (f.type === 'reserve') { const r = s.players[s.turn].reserved[f.idx]; return r ? r.id : null; }
  return null;
}
function refill(s, t, i) { s.market[t][i] = s.decks[t].pop() || null; }

/** Apply a move for `seat`. Returns an error message, or null when applied. Mutates `s`. */
export function applyMove(s, seat, m) {
  if (s.over) return 'The game is over.';
  if (seat !== s.turn) return "It isn't your turn.";
  if (!m || typeof m !== 'object') return 'Unknown move.';
  const p = s.players[s.turn];
  if (s.phase === 'return') {
    if (m.k !== 'return') return 'Return elements until you hold 10.';
    if (!ALL.includes(m.el) || p.tokens[m.el] <= 0) return "You don't have that element.";
    p.tokens[m.el]--; s.bank[m.el]++;
    if (ntok(p) <= HAND_LIMIT) { glog(s, { k: 'ret', p: s.turn }); s.phase = 'act'; finishTurn(s); }
    return null;
  }
  switch (m.k) {
    case 'take': {
      if (!takeValid(s.bank, m.els)) return 'Take 3 different elements, or 2 of one when the supply has at least 4.';
      m.els.forEach(e => { s.bank[e]--; p.tokens[e]++; });
      glog(s, { k: 'take', p: s.turn, els: m.els.slice() });
      return afterAction(s);
    }
    case 'buy': {
      const id = cardAt(s, m.from); if (!id) return 'That plant is not available.';
      const c = CAT[id]; if (!canAfford(p, c)) return "You can't afford that plant yet.";
      for (const e in c.cost) {
        let need = Math.max(0, c.cost[e] - bonus(p, e));
        const use = Math.min(need, p.tokens[e]); p.tokens[e] -= use; s.bank[e] += use; need -= use;
        p.tokens.honey -= need; s.bank.honey += need;
      }
      p.cards.push(id);
      if (m.from.type === 'market') refill(s, m.from.tier, m.from.idx); else p.reserved.splice(m.from.idx, 1);
      glog(s, { k: 'buy', p: s.turn, c: id });
      return afterAction(s);
    }
    case 'reserve': {
      if (p.reserved.length >= MAX_CUTTINGS) return 'You already hold 3 cuttings.';
      const f = m.from || {};
      let id, blind = false;
      if (f.type === 'deck') { if (![0, 1, 2].includes(f.tier)) return 'Unknown tray.'; id = s.decks[f.tier].pop(); blind = true; if (!id) return 'That tray is empty.'; }
      else if (f.type === 'market') { id = cardAt(s, f); if (!id) return 'That plant is not available.'; refill(s, f.tier, f.idx); }
      else return 'Unknown move.';
      p.reserved.push({ id, blind });
      const h = s.bank.honey > 0; if (h) { s.bank.honey--; p.tokens.honey++; }
      glog(s, blind ? { k: 'resDeck', p: s.turn, t: f.tier, h } : { k: 'res', p: s.turn, c: id, h });
      return afterAction(s);
    }
    case 'pass': {
      if (canMove(s, s.turn)) return 'You can still make a move.';
      pass(s);
      return null;
    }
    default: return 'Unknown move.';
  }
}
function afterAction(s) {
  s.passes = 0;
  const p = s.players[s.turn];
  if (ntok(p) > HAND_LIMIT) {
    if (p.bot) { while (ntok(p) > HAND_LIMIT) { const k = [...EL].sort((a, b) => p.tokens[b] - p.tokens[a])[0]; p.tokens[k]--; s.bank[k]++; } glog(s, { k: 'ret', p: s.turn }); }
    else { s.phase = 'return'; return null; }
  }
  finishTurn(s);
  return null;
}
function finishTurn(s) {
  const p = s.players[s.turn];
  const ok = s.nats.filter(id => Object.entries(NATS[id].req).every(([e, v]) => bonus(p, e) >= v));
  if (ok.length) { const n = ok[0]; s.nats = s.nats.filter(x => x !== n); p.nats.push(n); glog(s, { k: 'nat', p: s.turn, n }); }
  if (!s.finalRound && points(p) >= (s.win || WIN)) { s.finalRound = true; glog(s, { k: 'win', p: s.turn, w: s.win || WIN }); }
  s.turn = (s.turn + 1) % s.players.length;
  // everyone passed in a row: a pass changes nothing, so nobody could ever move again
  if (s.passes >= s.players.length || (s.turn === 0 && s.finalRound)) { s.over = true; glog(s, { k: 'end', p: 0 }); }
  else if (s.turn === 0) s.round++;
  s.phase = 'act';
}

/* ---------- bot ---------- */
/** Choose a move for the bot in `seat`. Never mutates `s`. */
export function botMove(s, seat, rnd = Math.random) {
  const p = s.players[seat];
  if (s.phase === 'return') return { k: 'return', el: [...EL].sort((a, b) => p.tokens[b] - p.tokens[a])[0] };
  const cands = [];
  s.market.forEach((row, t) => row.forEach((id, i) => { if (id) cands.push({ c: CAT[id], from: { type: 'market', tier: t, idx: i } }); }));
  p.reserved.forEach((r, i) => cands.push({ c: CAT[r.id], from: { type: 'reserve', idx: i } }));
  const natHelp = c => (s.nats.some(id => NATS[id].req[c.el] && bonus(p, c.el) < NATS[id].req[c.el]) ? 1 : 0);
  const early = p.cards.length < 8;
  const val = c => c.pts * 3 + natHelp(c) * 1.5 + (c.tier === 0 && early ? 1 : 0) - shortfall(p, c) * 0.1 + rnd() * 0.3;
  const aff = cands.filter(x => canAfford(p, x.c)).sort((a, b) => val(b.c) - val(a.c));
  if (aff.length && (aff[0].c.pts > 0 || early || natHelp(aff[0].c))) return { k: 'buy', from: aff[0].from };
  const score = x => x.c.pts * 1.6 + natHelp(x.c) * 0.9 + (early && x.c.tier === 0 ? 1.2 : 0) - Math.max(0, shortfall(p, x.c) - p.tokens.honey);
  cands.sort((a, b) => score(b) - score(a));
  const target = cands[0];
  const takeAny = () => {
    const av = shuffle(EL.filter(e => s.bank[e] > 0), rnd).slice(0, 3);
    if (av.length) return { k: 'take', els: av };
    if (p.reserved.length < MAX_CUTTINGS) for (let t = 0; t < 3; t++) for (let i = 0; i < 4; i++) if (s.market[t][i]) return { k: 'reserve', from: { type: 'market', tier: t, idx: i } };
    if (aff.length) return { k: 'buy', from: aff[0].from };
    return { k: 'pass' }; // nothing else is legal (see canMove)
  };
  if (!target) return aff.length ? { k: 'buy', from: aff[0].from } : takeAny();
  const need = EL.map(e => [e, Math.max(0, (target.c.cost[e] || 0) - bonus(p, e) - p.tokens[e])]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  const room = HAND_LIMIT - ntok(p);
  const avail = need.filter(([e]) => s.bank[e] > 0);
  if (room <= 1 && p.reserved.length < MAX_CUTTINGS && target.from.type === 'market') return { k: 'reserve', from: target.from };
  // at the hand limit a take only hands tokens back (two bots can trade the same token forever): do something real
  if (room <= 0) {
    if (aff.length) return { k: 'buy', from: aff[0].from };
    const mk = cands.find(x => x.from.type === 'market');
    if (p.reserved.length < MAX_CUTTINGS && mk) return { k: 'reserve', from: mk.from };
  }
  if (avail.length === 1 && avail[0][1] >= 2 && s.bank[avail[0][0]] >= 4 && room >= 2) return { k: 'take', els: [avail[0][0], avail[0][0]] };
  if (avail.length) {
    const pick = avail.map(x => x[0]).slice(0, 3);
    const others = shuffle(EL.filter(e => !pick.includes(e) && s.bank[e] > 0), rnd);
    while (pick.length < 3 && pick.length < Math.max(1, room) && others.length) pick.push(others.pop());
    return { k: 'take', els: pick };
  }
  if (aff.length) return { k: 'buy', from: aff[0].from };
  if (p.reserved.length < MAX_CUTTINGS && target.from.type === 'market' && s.bank.honey > 0) return { k: 'reserve', from: target.from };
  return takeAny();
}

/** Skip the turn of a seat with no legal move (very rare); the table's guards may also call this for a stuck bot. */
export function pass(s) {
  s.passes = canMove(s, s.turn) ? 0 : (s.passes || 0) + 1;
  glog(s, { k: 'pass', p: s.turn }); finishTurn(s);
}

/* ---------- suggestions ---------- */
/** Plain-English description of a move, from the mover's point of view. */
export function describe(s, seat, m) {
  const p = s.players[seat];
  switch (m.k) {
    case 'take': return m.els.length === 2 && m.els[0] === m.els[1] ? `Collect 2 ${EN[m.els[0]]}` : `Collect ${m.els.map(e => EN[e]).join(', ')}`;
    case 'buy': { const id = m.from.type === 'market' ? s.market[m.from.tier][m.from.idx] : p.reserved[m.from.idx].id; const c = CAT[id];
      return `Cultivate ${c.name}${m.from.type === 'reserve' ? ' from your cuttings' : ''} (${c.pts} bloom, gives ${EN[c.el]})`; }
    case 'reserve': return m.from.type === 'deck' ? `Take a blind ${TIER[m.from.tier].toLowerCase()} cutting` : `Take a cutting of ${CAT[s.market[m.from.tier][m.from.idx]].name}`;
    case 'return': return `Return 1 ${EN[m.el]}`;
    case 'pass': return 'Pass';
  }
  return '';
}
function legalMoves(s, seat) {
  const p = s.players[seat], out = [];
  if (s.phase === 'return') { ALL.forEach(el => { if (p.tokens[el] > 0) out.push({ k: 'return', el }); }); return out; }
  const av = EL.filter(e => s.bank[e] > 0);
  for (let a = 0; a < av.length; a++) for (let b = a + 1; b < av.length; b++) for (let c = b + 1; c < av.length; c++) out.push({ k: 'take', els: [av[a], av[b], av[c]] });
  if (av.length < 3) { if (av.length === 2) out.push({ k: 'take', els: av.slice() }); if (av.length === 1) out.push({ k: 'take', els: av.slice() }); }
  EL.forEach(e => { if (s.bank[e] >= 4) out.push({ k: 'take', els: [e, e] }); });
  s.market.forEach((row, t) => row.forEach((id, i) => {
    if (!id) return;
    if (canAfford(p, CAT[id])) out.push({ k: 'buy', from: { type: 'market', tier: t, idx: i } });
    if (p.reserved.length < MAX_CUTTINGS) out.push({ k: 'reserve', from: { type: 'market', tier: t, idx: i } });
  }));
  p.reserved.forEach((r, i) => { if (canAfford(p, CAT[r.id])) out.push({ k: 'buy', from: { type: 'reserve', idx: i } }); });
  return out.length ? out : [{ k: 'pass' }];
}
/** How good a grower's position looks (rough, for ranking suggestions). */
function evalGrower(s, p) {
  let v = points(p) * 5;
  EL.forEach(e => { v += Math.min(bonus(p, e), 5) * 1.4; });
  s.nats.forEach(id => { const r = NATS[id].req; const need = Object.values(r).reduce((a, b) => a + b, 0);
    const have = Object.entries(r).reduce((a, [e, k]) => a + Math.min(k, bonus(p, e)), 0); v += (have / need) * 2.5; });
  const toks = ntok(p);
  v += EL.reduce((a, e) => a + p.tokens[e], 0) * 0.55 + p.tokens.honey * 0.85 - Math.max(0, toks - HAND_LIMIT) * 1.2;
  const targets = [...s.market.flat().filter(Boolean), ...p.reserved.map(r => r.id)].map(id => CAT[id])
    .map(c => (c.pts + 1) * Math.max(0, 1 - shortfall(p, c) / 7)).sort((a, b) => b - a).slice(0, 3);
  v += targets.reduce((a, b) => a + b, 0) * 0.8 + p.reserved.length * 0.3;
  return v;
}
/** Up to 3 suggested moves for the seat whose turn it is, best first. The bot's own choice leads. */
/** Every legal move, scored by how good the grower looks afterwards, best first (used by hints and bot levels). */
export function rankMoves(s, seat) {
  const legal = legalMoves(s, seat).filter(m => applyMove(JSON.parse(JSON.stringify(s)), seat, m) === null);
  return legal.map(m => {
    const c = JSON.parse(JSON.stringify(s)); c.players[seat].bot = false;
    // Don't let the ranking peek at the real next card in a tray: draw from a neutral (sorted) order instead.
    c.decks = c.decks.map(d => d.slice().sort());
    applyMove(c, seat, m);
    return { m, v: evalGrower(c, c.players[seat]) };
  }).sort((a, b) => b.v - a.v);
}

export function suggest(s, seat) {
  const scored = rankMoves(s, seat);
  const first = botMove(s, seat, () => 0.5);
  const list = [first, ...scored.map(x => x.m)];
  const out = [], seen = new Set();
  for (const m of list) {
    const key = JSON.stringify(m.k === 'take' ? { k: 'take', els: [...m.els].sort() } : m);
    if (seen.has(key)) continue; seen.add(key);
    if (applyMove(JSON.parse(JSON.stringify(s)), seat, m) !== null) continue;
    out.push({ move: m, text: describe(s, seat, m) });
    if (out.length === 3) break;
  }
  return out;
}
