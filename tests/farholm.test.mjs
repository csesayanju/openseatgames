// Farholm rules: the island, settling, paying out, building, the gale, cards, titles, trading (all at once), hidden
// hands, every refusal worded in both looks, and bots of every level never refused, never stuck and quick.
import * as G from '../web/games/farholm/engine.js';
import * as T from '../web/games/trade.js';
import { levelMove } from '../web/games/levels.js';
import { swapper } from '../web/games/reword.js';
import { DESI } from '../web/games/farholm/desi.js';
import { BANGLA } from '../web/games/farholm/bangla.js';
import { skinOf } from '../web/games/farholm/view.js';
import { skinned } from '../web/games/farholm/howto.js';

let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.log('FAIL ' + what); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const seats = (n, bot = true) => Array.from({ length: n }, () => ({ bot }));
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const errors = new Set(), said = new Set();
/** Make a move and remember its refusal, to check that both looks have words for it. */
const go = (s, seat, m) => { const e = G.applyMove(s, seat, m); if (e) errors.add(e); return e; };
const no = (s, seat, m, re, what) => { const b = JSON.stringify(s), e = go(s, seat, m); check(re.test(e || ''), `${what}: got ${e}`); check(JSON.stringify(s) === b, `${what}: a refused move changes nothing`); };
const give = (s, p, o) => { for (const g in o) { s.players[p].goods[g] += o[g]; s.bank[g] -= o[g]; } };
const total = s => G.GOODS.every(g => s.bank[g] + s.players.reduce((a, p) => a + p.goods[g], 0) === G.BANK);
/** A game past the settling, with the bots' starting places and empty hands. */
function ready(n = 3, seed = 5, opts = {}) {
  const s = G.setup(seats(n, false), seeded(seed), opts);
  while (s.phase === 'start') { const e = go(s, G.actor(s), G.botMove(s, G.actor(s))); if (e) throw new Error(e); }
  s.players.forEach(p => { for (const g of G.GOODS) { s.bank[g] += p.goods[g]; p.goods[g] = 0; } });
  return s;
}
const main = (n, seed, opts) => { const s = ready(n, seed, opts); s.phase = 'main'; s.dice = [1, 2]; return s; };

// ---- the island
{
  check(G.HEXES.length === 19 && G.VERTS.every((v, i) => v.h.every(h => G.HEXES[h].v.includes(i))) && new Set(G.HEXES.flatMap(h => h.v)).size === G.VERTS.length, '19 hexes, and every corner belongs to one');
  check(G.EDGES.every(e => e.h.length === 1 || e.h.length === 2) && G.VERTS.every(v => v.e.length === v.n.length), 'edges and corners fit together');
  const a = G.setup(seats(4), seeded(3)), b = G.setup(seats(4), seeded(3)), c = G.setup(seats(4), seeded(4));
  check(same(a, b) && !same(a.land, c.land), 'the same seed lays the same island');
  const firsts = new Set();
  for (let k = 0; k < 200; k++) {
    const s = G.setup(seats(2 + k % 3), seeded(k)), hot = n => n === 6 || n === 8; firsts.add(s.first);
    if (!G.NEXT.every((ns, h) => ns.every(j => !(hot(s.num[h]) && hot(s.num[j]))))) check(false, '6s and 8s apart');
    if (s.land.filter(l => l === 'bare').length !== 1 || s.num[s.land.indexOf('bare')] || s.gale !== s.land.indexOf('bare')) check(false, 'one bare rock, no number, where the gale starts');
    const ends = s.harbours.flatMap(h => [G.EDGES[h.e].a, G.EDGES[h.e].b]);
    if (s.harbours.length !== 8 || new Set(ends).size !== 16 || !s.harbours.every(h => G.EDGES[h.e].h.length === 1)) check(false, 'eight harbours on the shore, sharing no corner');
  }
  check(firsts.size === 4, 'who goes first is drawn by lot');
  check(a.deck.length === Object.values(G.CARDS).reduce((x, y) => x + y) && a.win === G.WIN && G.setup(seats(2), seeded(1), { quick: true }).win === G.QUICK_WIN, 'deck size, full and quick targets');
}

// ---- settling
{
  const s = G.setup(seats(3, false), seeded(8)), f = s.first;
  check(same(s.start, [f, (f + 1) % 3, (f + 2) % 3, (f + 2) % 3, (f + 1) % 3, f]), 'there and back again');
  no(s, f, { k: 'roll' }, /Choose a corner/, 'no rolling yet'); no(s, (f + 1) % 3, { k: 'start', v: 0, e: 0 }, /isn't your turn/, 'out of turn');
  const v = G.HEXES[9].v[0], e = G.VERTS[v].e[0], far = G.EDGES.findIndex(x => x.a !== v && x.b !== v);
  no(s, f, { k: 'start', v, e: far }, /start at the village/, 'the road starts at the village');
  check(!go(s, f, { k: 'start', v, e }) && s.corners[v][0] === f && s.roads[e] === f, 'a village and its road');
  no(s, G.actor(s), { k: 'start', v: G.VERTS[v].n[0], e: G.VERTS[G.VERTS[v].n[0]].e[0] }, /two edges apart/, 'too close');
  while (s.phase === 'start') {
    const i = G.actor(s), m = G.botMove(s, i), second = s.start.length <= 3; go(s, i, m);
    const want = second ? G.VERTS[m.v].h.filter(h => s.land[h] !== 'bare').length : 0;
    if (second && T.sizeOf(s.players[i].goods) !== want) check(false, 'the second village brings a card from each hex');
  }
  check(s.phase === 'roll' && s.turn === f && total(s), 'then the first player rolls');
}

// ---- paying out
{
  const s = ready(2, 21); let paid = 0;
  for (let k = 0; k < 60 && !paid; k++) {
    const t = JSON.parse(JSON.stringify(s)); t.seed = k * 7919; go(t, t.turn, { k: 'roll' }); const n = t.dice[0] + t.dice[1]; if (n === 7) continue;
    t.players.forEach((p, i) => { let want = 0; G.HEXES.forEach((h, hi) => { if (t.num[hi] === n && t.gale !== hi) h.v.forEach(v => { if (t.corners[v] && t.corners[v][0] === i) want += t.corners[v][1]; }); }); if (T.sizeOf(p.goods) !== want) check(false, `a ${n} pays seat ${i} ${want}`); paid += want; });
    check(total(t), 'goods come from the bank');
  }
  // a short bank: two owed get nothing, one alone gets what is left
  const u = ready(2, 21), h = G.HEXES.findIndex((x, i) => u.num[i] && u.land[i] !== 'bare'), g = u.land[h];
  const run = (corners, left) => { for (let k = 0; ; k++) { const t = JSON.parse(JSON.stringify(u)); t.corners = t.corners.map(() => null); corners.forEach(([v, c]) => { t.corners[G.HEXES[h].v[v]] = c; }); t.gale = t.land.indexOf('bare'); t.num = t.num.map((x, i) => (i === h ? x : 0)); t.bank[g] = left; t.seed = k; go(t, t.turn, { k: 'roll' }); if (t.dice[0] + t.dice[1] === t.num[h]) return t.players.map(p => p.goods[g]); } };
  check(same(run([[0, [0, 2]], [3, [1, 1]]], 2), [0, 0]), 'the bank can’t pay both: nobody gets it');
  check(same(run([[0, [0, 2]]], 1), [1, 0]), 'one player alone gets what is left');
  check(same(run([[0, [0, 2]], [3, [1, 1]]], 9), [2, 1]), 'a town gets two, a village one');
}

// ---- building
{
  const s = main(3, 5), me = s.turn, road = G.spots(s, me, 'road')[0], own = G.spots(s, me, 'town')[0];
  no(s, me, { k: 'road', e: road }, /goods for a road/, 'no goods, no road'); no(s, me, { k: 'town', v: own }, /goods for a town/, 'no goods, no town'); no(s, me, { k: 'buy' }, /goods for an action/, 'no goods, no card');
  no(s, me, { k: 'road', e: s.roads.findIndex(r => r !== null) }, /already/, 'one road an edge');
  no(s, me, { k: 'road', e: G.EDGES.findIndex((_, e) => s.roads[e] === null && !G.roadFits(s, me, e)) }, /join your own/, 'roads join up');
  no(s, me, { k: 'town', v: s.corners.findIndex(c => c && c[0] !== me) }, /your own villages/, 'not somebody else’s village');
  no(s, me, { k: 'village', v: s.corners.findIndex((c, v) => G.cornerFree(s, v) && !G.VERTS[v].e.some(e => s.roads[e] === me)) }, /on your own road/, 'a village needs a road');
  no(s, me, { k: 'jump' }, /Unknown/, 'an unknown move'); no(s, me, { k: 'roll' }, /can’t do that now/, 'one roll a turn'); no(s, me, null, /Unknown/, 'no move at all');
  give(s, me, { wood: 4, turf: 4, fish: 3, grain: 5, stone: 5 });
  while (!G.spots(s, me, 'village').length) { const e = G.spots(s, me, 'road')[0]; if (go(s, me, { k: 'road', e })) break; }
  const v = G.spots(s, me, 'village')[0];
  if (v === undefined) check(false, 'roads reach a free corner'); else { const was = s.players[me].goods.fish; check(!go(s, me, { k: 'village', v }) && s.players[me].goods.fish === was - 1 && G.points(s, me) === 3, 'a village for one of each'); no(s, me, { k: 'village', v: G.VERTS[v].n.find(x => !s.corners[x]) }, /two edges apart/, 'never next door'); }
  give(s, me, { grain: 1 }); check(!go(s, me, { k: 'town', v: own }) && s.corners[own][1] === 2 && total(s), 'a town replaces a village');
  // the pieces run out
  const full = main(3, 5), a = full.turn; give(full, a, { wood: 9, turf: 9, fish: 5, grain: 9, stone: 9 });
  let n = G.roadsOf(full, a); full.roads.forEach((r, e) => { if (r === null && n < G.PIECES.road) { full.roads[e] = a; n++; } });
  const e2 = full.roads.findIndex((r, e) => r === null && G.roadFits(full, a, e)); if (e2 >= 0) no(full, a, { k: 'road', e: e2 }, /all your roads/, '15 roads');
  const towns = main(3, 5), b = towns.turn; let c = 0; towns.corners.forEach((x, i) => { if (!x && c < 4) { towns.corners[i] = [b, 2]; c++; } }); no(towns, b, { k: 'town', v: towns.corners.findIndex(x => x && x[0] === b && x[1] === 1) }, /all your towns/, '4 towns');
  const vill = main(2, 5), d = vill.turn; vill.roads = vill.roads.map(() => d); vill.corners = vill.corners.map(() => null); let k = 0; G.VERTS.forEach((_, i) => { if (k < 5 && G.cornerFree(vill, i)) { vill.corners[i] = [d, 1]; k++; } }); no(vill, d, { k: 'village', v: G.VERTS.findIndex((_, i) => G.cornerFree(vill, i)) }, /all your villages/, '5 villages');
}

// ---- a 7: losing half, all at once, then the gale
{
  const s = ready(3, 5), me = s.turn, [p, q] = [(me + 1) % 3, (me + 2) % 3];
  give(s, me, { wood: 8 }); give(s, p, { fish: 5, grain: 6 }); give(s, q, { stone: 7 });
  no(s, me, { k: 'end' }, /Roll the dice/, 'roll first');
  for (let k = 0; ; k++) { const t = JSON.parse(JSON.stringify(s)); t.seed = k; G.applyMove(t, me, { k: 'roll' }); if (t.dice[0] + t.dice[1] === 7) { s.seed = k; break; } }
  go(s, me, { k: 'roll' });
  check(s.phase === 'lose' && same([...G.actors(s)].sort(), [me, p].sort()) && s.lose[p] === 5 && !s.lose[q], 'over 7 cards lose half, rounded down; 7 is safe');
  check(G.view(s, me).oneByOne === false, 'everyone at once');
  no(s, p, { k: 'lose', g: { fish: 4 } }, /exactly 5/, 'exactly half'); no(s, p, { k: 'lose', g: { stone: 5 } }, /don’t have those cards/, 'your own cards'); no(s, me, { k: 'roll' }, /which cards you lose/, 'cards first');
  go(s, p, { k: 'lose', g: { fish: 5 } }); check(same(G.actors(s), [me]), 'done is done');
  const seen = who => JSON.stringify(G.view(s, who).log.find(e => e.k === 'lose')); check(/fish/.test(seen(p)) && !/fish/.test(seen(q)) && !/fish/.test(seen(null)), 'what you lost is yours to know');
  go(s, me, { k: 'lose', g: { wood: 4 } }); check(s.phase === 'gale' && total(s), 'then the gale');
  no(s, me, { k: 'end' }, /Move the gale first/, 'the gale must move'); no(s, me, { k: 'gale', h: s.gale, q: null }, /another hex/, 'it has to move'); no(s, me, { k: 'gale', h: 99 }, /Choose a hex/, 'a real hex');
  const h = G.HEXES.findIndex((_, i) => i !== s.gale && G.victims(s, me, i).includes(p)); no(s, me, { k: 'gale', h, q: null }, /Choose a player/, 'choose who');
  const was = T.sizeOf(s.players[p].goods); go(s, me, { k: 'gale', h, q: p }); check(T.sizeOf(s.players[p].goods) === was - 1 && s.phase === 'main' && s.gale === h && total(s), 'one card blows over');
  const card = who => G.view(s, who).log[0].g; check(card(me) && card(p) && card(q) === undefined && card(null) === undefined, 'only those two know which');
}

// ---- cards and titles
{
  const s = main(3, 5), me = s.turn, o = (me + 1) % 3; s.turns = 9;
  const hold = c => { s.players[me].cards.push({ c, t: 1 }); s.played = false; };
  no(s, me, { k: 'play', c: 'crew' }, /don’t have that card/, 'only cards you hold'); no(s, me, { k: 'play', c: 'mark' }, /can’t be played/, 'landmarks stay hidden');
  s.players[me].cards.push({ c: 'crew', t: 9 }); no(s, me, { k: 'play', c: 'crew' }, /until your next turn/, 'not the turn you bought it'); s.players[me].cards = [];
  hold('crew'); go(s, me, { k: 'play', c: 'crew' }); check(s.free === 2, 'two free roads'); s.players[me].cards.push({ c: 'levy', t: 1 }); no(s, me, { k: 'play', c: 'levy', g: 'fish' }, /only one action card/, 'one card a turn'); s.players[me].cards = [];
  go(s, me, { k: 'road', e: G.spots(s, me, 'road')[0] }); go(s, me, { k: 'road', e: G.spots(s, me, 'road')[0] }); check(!s.free && G.roadsOf(s, me) === 4 && total(s), 'built for nothing');
  hold('wreck'); no(s, me, { k: 'play', c: 'wreck', get: { fish: 1 } }, /exactly two/, 'two goods'); s.bank.stone = 1; no(s, me, { k: 'play', c: 'wreck', get: { stone: 2 } }, /bank doesn’t have/, 'if the bank has them'); s.bank.stone = 19; go(s, me, { k: 'play', c: 'wreck', get: { fish: 1, stone: 1 } }); check(s.players[me].goods.fish === 1 && s.players[me].goods.stone === 1, 'washed ashore');
  give(s, o, { grain: 3 }); hold('levy'); no(s, me, { k: 'play', c: 'levy' }, /Choose a good/, 'name a good'); go(s, me, { k: 'play', c: 'levy', g: 'grain' }); check(s.players[me].goods.grain === 3 && !s.players[o].goods.grain, 'the levy takes it all');
  hold('watch'); hold('watch'); hold('watch');
  for (let k = 0; k < 3; k++) { s.played = false; const h = G.HEXES.findIndex((_, i) => i !== s.gale); const w = G.victims(s, me, h); check(!go(s, me, { k: 'play', c: 'watch', h, q: w.length ? w[0] : null }), 'storm watch'); }
  check(s.guard === me && G.openPoints(s, me) === 4, 'three watches hold the Great Watch');
  s.players[o].watch = 3; s.played = false; check(s.guard === me, 'a tie keeps the holder');
  // before the roll
  const r = ready(3, 5), i = r.turn; r.turns = 5; r.players[i].cards.push({ c: 'watch', t: 1 }, { c: 'wreck', t: 1 }); no(r, i, { k: 'play', c: 'wreck', get: { fish: 2 } }, /Roll the dice first/, 'other cards wait for the roll'); const h = G.HEXES.findIndex((_, x) => x !== r.gale && !G.victims(r, i, x).length); check(!go(r, i, { k: 'play', c: 'watch', h, q: null }) && r.phase === 'roll', 'storm watch before the roll');
  // the long road, and breaking it
  const L = main(2, 5), a = L.turn, b = 1 - a; L.corners = L.corners.map(() => null); L.roads = L.roads.map(() => null); const ring = G.HEXES[9].v, edge = (x, y) => G.EDGES.findIndex(e => (e.a === x && e.b === y) || (e.a === y && e.b === x));
  for (let k = 0; k < 4; k++) L.roads[edge(ring[k], ring[k + 1])] = a; give(L, a, { wood: 2, turf: 2 }); check(G.roadLength(L, a) === 4 && L.longest === null, 'four is not enough');
  go(L, a, { k: 'road', e: edge(ring[4], ring[5]) }); check(L.longest === a && G.points(L, a) === 2, 'five is the Long Road');
  go(L, a, { k: 'road', e: edge(ring[5], ring[0]) }); check(G.roadLength(L, a) === 6, 'a ring counts each edge once');
  L.corners[ring[0]] = [b, 1]; check(G.roadLength(L, a) === 6, 'a ring broken in one place still runs round'); L.corners[ring[3]] = [b, 1]; check(G.roadLength(L, a) === 3, 'broken in two places it is halved');
  // winning, only on your own turn
  const w = main(2, 5, { quick: true }), x = w.turn; w.players[1 - x].cards = Array(5).fill({ c: 'mark', t: 0 }); go(w, x, { k: 'end' }); check(w.over && w.winner === 1 - x, 'enough points at the start of your turn wins');
  no(w, x, { k: 'end' }, /game is over/, 'over is over'); check(G.ranking(w)[0].seat === 1 - x && G.view(w, x).players[1 - x].marks === 5 && !G.view(w, x).players[1 - x].cards && !G.actors(w).length, 'landmarks are shown at the end');
}

// ---- the bank and harbours
{
  const s = main(3, 5), me = s.turn; s.harbours = []; give(s, me, { wood: 9 });
  no(s, me, { k: 'bank', give: { wood: 3 }, get: { fish: 1 } }, /asks you 4 Timber/, 'four for one'); no(s, me, { k: 'bank', give: { wood: 4 }, get: { fish: 2 } }, /gives you 1 card/, 'one card a lot'); no(s, me, { k: 'bank', give: { wood: 4 }, get: {} }, /both sides/, 'both sides'); no(s, me, { k: 'bank', give: { wood: 4 }, get: { wood: 1 } }, /same thing/, 'not the same good'); no(s, me, { k: 'bank', give: { fish: 4 }, get: { wood: 1 } }, /don’t have the goods/, 'goods you have');
  s.bank.stone = 0; no(s, me, { k: 'bank', give: { wood: 4 }, get: { stone: 1 } }, /bank doesn’t have/, 'goods it has'); s.bank.stone = 19;
  check(!go(s, me, { k: 'bank', give: { wood: 8 }, get: { fish: 1, stone: 1 } }) && total(s), 'two lots at once');
  const v = G.spots(s, me, 'town')[0], e = G.VERTS[v].e[0]; s.harbours = [{ e, k: 'any' }]; check(G.rates(s, me).fish === 3, 'a harbour'); s.harbours.push({ e, k: 'fish' }); check(G.rates(s, me).fish === 2 && G.rates(s, me).wood === 3, 'its own good at two'); check(G.rates(main(2, 5), 0).wood <= G.DUEL_RATE, 'two players start at three');
}

// ---- trading with everyone at once
{
  const s = main(4, 5), me = s.turn, [a, b, c] = [1, 2, 3].map(k => (me + k) % 4);
  give(s, me, { wood: 3 }); give(s, a, { fish: 2 }); give(s, b, { fish: 1, stone: 2 });
  no(s, me, { k: 'offer', give: { fish: 1 }, get: { wood: 1 } }, /don’t have the goods you are/, 'offer what you hold'); no(s, me, { k: 'offer', give: { wood: 1 }, get: {} }, /both sides/, 'no gifts');
  no(s, me, { k: 'deal', q: a }, /can’t do that now/, 'nothing to settle yet');
  go(s, me, { k: 'offer', give: { wood: 1 }, get: { fish: 1 } });
  check(same([...G.actors(s)].sort(), [me, a, b].sort()) && s.offer.answers[c] === 'no', 'everyone with cards may answer, and the offerer may settle');
  check(G.view(s, a).oneByOne, 'still one player’s turn'); no(s, a, { k: 'end' }, /Answer the offer/, 'answer first'); no(s, me, { k: 'deal', q: a }, /hasn’t agreed/, 'not agreed yet'); no(s, me, { k: 'answer', a: 'yes' }, /Unknown/, 'not your own offer');
  no(s, b, { k: 'answer', a: 'counter', give: { turf: 1 }, get: { wood: 1 } }, /goods you are offering/, 'a counter with goods you lack');
  check(!go(s, b, { k: 'answer', a: 'counter', give: { stone: 1 }, get: { wood: 2 } }), 'a counter-offer'); check(!go(s, a, { k: 'answer', a: 'yes' }), 'a yes'); check(same(G.actors(s), [me]), 'then only the offerer');
  check(same(T.deals(s.offer).map(d => d.seat).sort(), [a, b].sort()), 'two to choose from');
  go(s, me, { k: 'deal', q: b }); check(!s.offer && s.players[me].goods.stone === 1 && s.players[b].goods.wood === 2 && total(s), 'the deal you chose, on its own terms');
  go(s, me, { k: 'offer', give: { wood: 1 }, get: { turf: 1 } }); no(s, a, { k: 'answer', a: 'yes' }, /what they are asking/, 'can’t say yes to what you lack'); go(s, a, { k: 'answer', a: 'no' }); { const e = go(s, a, { k: 'answer', a: 'no' }); check(!!e, 'one answer each'); } check(!go(s, me, { k: 'close' }) && !s.offer, 'called off');
  give(s, me, { wood: 1 }); go(s, me, { k: 'offer', give: { wood: 1 }, get: { fish: 1 } }); go(s, a, { k: 'answer', a: 'yes' }); s.players[a].goods.fish = 0; s.bank.fish += 2; no(s, me, { k: 'deal', q: a }, /no longer/, 'goods gone'); s.players[me].goods.wood = 0; s.players[a].goods.fish = 1; no(s, me, { k: 'deal', q: a }, /goods for that trade/, 'your goods gone');
  go(s, me, { k: 'close' }); s.players[me].goods.wood = 2; no(s, me, { k: 'offer', give: { wood: 1 }, get: { fish: 1 } }, /at most 3 offers/, 'three offers a turn');
  go(s, me, { k: 'end' }); check(s.offers === 0 && !s.offer && s.turn === a, 'a new turn, new offers');
  // nobody can stall it: a stand-in answers no, or calls it off
  const t = main(3, 5), i = t.turn; give(t, i, { wood: 5 }); give(t, (i + 1) % 3, { fish: 3 }); give(t, (i + 2) % 3, { fish: 3 }); go(t, i, { k: 'offer', give: { wood: 2 }, get: { fish: 1 } });
  for (const x of [1, 2]) { const m = G.botMove(t, (i + x) % 3); check(m.k === 'answer' && m.a === 'no', 'a stand-in never trades for a person'); go(t, (i + x) % 3, m); }
  check(G.botMove(t, i).k === 'close', 'and calls the offer off'); go(t, i, G.botMove(t, i)); check(same(G.actors(t), [i]), 'the turn goes on');
}

// ---- nothing hidden leaks, and whole games at every level
{
  const words = { desi: swapper(DESI), bangla: swapper(BANGLA) }; let slowest = 0, moves = 0, spent = 0, trades = 0;
  for (let g = 0; g < 24; g++) {
    const n = 2 + g % 3, s = G.setup(seats(n), seeded(900 + g), { quick: g % 2 === 1 }), lv = i => ['hard', 'medium', 'easy'][(i + g) % 3]; let k = 0;
    while (!G.isOver(s) && k++ < 4000) {
      const as = G.actors(s), i = as[k % as.length];
      if (!as.length) { check(false, 'someone is always on move'); break; }
      const t0 = performance.now(), m = levelMove(G, s, i, lv(i)), dt = performance.now() - t0; spent += dt; moves++; slowest = Math.max(slowest, dt);
      if (k % 7 === 0) {
        for (const you of [i, null]) {
          const v = G.view(s, you), t = JSON.stringify(v);
          if (/"seed"|"deck":|"tried"/.test(t)) check(false, 'the seed and the deck stay on the server');
          v.players.forEach((p, q) => { if (q !== you && (p.goods || p.cards)) check(false, 'other hands stay hidden'); });
          if (v.log.some(e => e.only)) check(false, 'secret log entries are cut');
        }
        for (const x of G.suggest(s, i)) said.add(x.text);
      }
      const e = G.applyMove(s, i, m); if (e) { check(false, `bot move refused: ${e} ${JSON.stringify(m)}`); break; }
      if (m.k === 'deal') trades++;
      if (!total(s)) { check(false, 'goods are never made or lost'); break; }
    }
    check(G.isOver(s), `game ${g} ends`); check(G.points(s, s.winner) >= s.win && s.winner === s.turn, 'won with enough points, on their own turn');
  }
  check(spent / moves < 10, `bots are quick: ${(spent / moves).toFixed(2)} ms a move, slowest ${slowest.toFixed(0)} ms`); check(trades > 5, `bots trade with each other (${trades})`);
  // both looks have words for every refusal and every suggested move
  check(errors.size > 40, `refusals tried: ${errors.size}`); check(said.size > 40, `suggestions seen: ${said.size}`);
  const english = /\b(the|your|you|and|for|between|by|card|cards|road|village|town|Timber|Turf|Fish|Barley|Stone|gale|offer|bank|trade|roll|dice)\b/i;
  for (const look in words) for (const t of [...errors, ...said]) { const w = words[look](t); if (look === 'bangla' ? /[a-z]{3}/i.test(w) : w === t || english.test(w.replace(/\bbank\b|\bcard\b/gi, ''))) check(false, `${look} has no words for: ${t} → ${w}`); }
}

// ---- the looks say everything the classic board says
{
  const C = skinOf('');
  const walk = (a, b, at) => { for (const k in a) { if (b[k] === undefined) { check(false, `${at}.${k} is missing`); continue; } if (typeof a[k] !== typeof b[k]) check(false, `${at}.${k} is another kind of thing`); else if (a[k] && typeof a[k] === 'object') walk(a[k], b[k], `${at}.${k}`); } };
  walk(C, DESI, 'desi'); walk(C, BANGLA, 'bangla');
  for (const l of ['', 'desi', 'bangla']) { const s = skinned(l); check(s.length === 8 && s.every(x => x.title && x.text && x.art && !/undefined|NaN/.test(x.art + x.text)), `how to play slides (${l || 'classic'})`); }
}
if (failed) { console.log(`${failed} failed`); process.exit(1); }
console.log('Farholm: all good');
