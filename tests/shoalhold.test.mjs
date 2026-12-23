// Shoalhold rules: how currents combine, how land washes away and settles (nothing is ever lost), steps and their
// refusals, scoring and its ties, hidden hands and cards, seeding, and bots of every level never refused and quick.
import * as G from '../web/games/shoalhold/engine.js';
import { levelMove } from '../web/games/levels.js';

let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.log('FAIL ' + what); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const seats = n => Array.from({ length: n }, () => ({ bot: true }));
/** A small seeded random source. */
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const at = n => G.HEX_NAME.indexOf(n), landOf = o => { const l = Array(G.N).fill(0); for (const k in o) l[at(k)] = o[k]; return l; };
const names = hs => hs.map(h => G.HEX_NAME[h]).sort().join();
const total = l => l.filter(Boolean).length;
const E = 0, SE = 1, W = 3, NW = 4, NE = 5;

// ---- the board and the start
{
  check(G.N === 37 && G.HEX_NAME[0] === 'A1' && G.HEX_NAME[36] === 'G4' && G.HEX_NAME[18] === 'D4', '37 hexes, named A1 to G4');
  check(G.NEAR.every((nr, h) => nr.every((x, d) => x < 0 || G.NEAR[x][(d + 3) % 6] === h)), 'neighbours agree both ways');
  const a = G.setup(seats(4), seeded(9)), b = G.setup(seats(4), seeded(9)), c = G.setup(seats(4), seeded(10));
  check(same(a, b) && !same(a.land, c.land), 'the same seed deals the same game, another seed another');
  check(a.rounds === G.ROUNDS && G.setup(seats(2), seeded(1), { quick: true }).rounds === G.QUICK_ROUNDS, 'full and quick lengths');
  check(same(G.scoringRounds(a), [2, 5, 8]) && same(G.scoringRounds({ rounds: 6 }), [1, 3, 5]), 'scored after rounds 3, 6, 9 (quick 2, 4, 6)');
  const starts = new Set();
  for (let k = 0; k < 300; k++) for (const n of [2, 3, 4]) {
    const s = G.setup(seats(n), seeded(1000 * n + k)), sizes = G.islandsOf(s.land).size.sort((x, y) => y - x);
    if (!same(sizes, [...G.ISLANDS[n]].sort((x, y) => y - x))) check(false, `${n} players: islands ${sizes}`);
    if (!s.land.every(x => x < 2)) check(false, 'all sand at the start');
    if (n === 4) starts.add(s.order[0]);
  }
  check(starts.size === 4, 'who goes first is drawn by lot');
}

// ---- cards into a current
{
  const card = G.cardOf, c = (cards, river) => { const { d, s } = G.combine(cards, river); return [d, s].join(); };
  check(G.cardDir(card(4, 2)) === 4 && G.cardStrength(card(4, 2)) === 2, 'cards know their direction and push');
  check(c([card(E, 3)], E) === `${E},2`, 'a push of 3 with the river makes 4: steady');
  check(c([card(E, 3), card(W, 3)], SE) === `${SE},1`, 'opposite pushes cancel: the river decides');
  check(c([card(W, 1)], E) === `${E},0`, 'everything cancelled: still water');
  check(c([card(E, 3), card(E, 3)], SE) === `${E},3` && c([card(E, 3), card(E, 2)], SE) === `${E},2` && c([card(E, 2), card(E, 1)], SE) === `${E},1`, 'gentle to 3, steady from 4, strong from 6');
  check(c([card(E, 2), card(W, 3), card(NE, 1), card(NE, 1)], SE) === `${NE},1`, 'the strongest push left wins');
  check(c([card(E, 3), card(NW, 3)], NE) === `${E},1`, 'a tie goes to the push nearest the river, clockwise first');
  check(c([card(NW, 3), card(W, 3)], E) === `${NW},1`, 'a push the river works against is weaker');
}

// ---- the land moves
{
  // a row of three, current east: the west end washes and settles past the east end
  let w = G.drift(landOf({ D2: 1, D3: 1, D4: 1 }), E, 1);
  check(names(w.washed) === 'D2' && names(w.grown) === 'D5' && names(w.land.flatMap((x, h) => (x ? [h] : []))) === 'D3,D4,D5', 'a bar drifts one hex downstream');
  // firm ground takes one hit, then goes
  w = G.drift(landOf({ D2: 2, D3: 1, D4: 1 }), E, 3);
  check(!w.washed.length && names(w.worn) === 'D2' && w.land[at('D2')] === 1 && !w.grown.length, 'firm ground turns to sand and holds');
  check(names(G.drift(w.land, E, 3).washed) === 'D2', 'and washes away the next time');
  // past the edge the sand comes back at the other end of its line
  w = G.drift(landOf({ D6: 1, D7: 1 }), E, 1);
  check(names(w.washed) === 'D6' && names(w.grown) === 'D1', 'sand past the edge comes back at the other end of the line');
  // strength: C3 leads, D3 sits beside water on one side, a flat front needs a strong current
  const flat = landOf({ B3: 1, C3: 1, D4: 1, E3: 1, C4: 1, D5: 1, E4: 1 });
  const hit = [1, 2, 3].map(s => names(G.drift(flat, E, s).washed));
  check(hit[0].length <= hit[1].length && hit[1].length <= hit[2].length && hit[2].split(',').length > hit[0].split(',').length, `stronger currents take more: ${hit.join(' / ')}`);
  check(!G.drift(flat, E, 0).washed.length, 'still water moves nothing');
  // nothing is ever lost, any board, any current; washed hexes end as water and new sand never lands on them
  const rnd = seeded(77); let ok = true;
  for (let k = 0; k < 4000; k++) {
    const l = Array.from({ length: G.N }, () => (rnd() < 0.5 ? 0 : rnd() < 0.7 ? 1 : 2)), x = G.drift(l, k % 6, 1 + k % 3);
    if (total(x.land) !== total(l) || x.washed.length !== x.grown.length) ok = false;
    if (x.washed.some(h => l[h] !== 1) || x.worn.some(h => l[h] !== 2 || x.land[h] !== 1)) ok = false;
  }
  check(ok, 'the river never gains or loses land');
  check(names(G.drift(landOf(Object.fromEntries(['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'].map(x => [x, 1]))), E, 3).washed) === 'D1', 'a full row facing the edge still loses its first hex (it comes back to the same place)');
}

// ---- steps and refusals
const table = (n, land, first = 0) => { const s = G.setup(seats(n), seeded(5)); s.land = landOf(land); s.order = [...Array(n).keys()].map(i => (first + i) % n); s.first = first; return s; };
{
  const s = table(2, { D2: 1, D3: 1, D4: 1, F2: 1 }), go = (seat, m) => G.applyMove(s, seat, m);
  check(same(G.actors(s), [0]) && go(1, { k: 'land', h: at('D2') }) === "It isn't your turn.", 'one seat on turn');
  check(go(0, { k: 'land', h: at('A1') }) !== null && go(0, null) !== null && go(0, { k: 'dance' }) === 'Unknown move.' && go(0, { k: 'land', h: 99 }) !== null && go(0, { k: 'land' }) !== null, 'water and nonsense refused');
  check(go(0, { k: 'reeds', h: at('D3') }) !== null && go(0, { k: 'hut', h: at('D3') }) !== null && go(0, { k: 'card', c: s.players[0].hand[0] }) !== null, 'no reeds without a settler, no hut on sand, no card on your turn');
  check(go(0, { k: 'land', h: at('D3') }) === null && s.steps === 2 && s.players[0].supply === G.SETTLERS - 1, 'landing takes a step and a settler');
  check(go(0, { k: 'reeds', h: at('D3') }) === null && s.land[at('D3')] === 2 && go(0, { k: 'reeds', h: at('D3') }) !== null, 'reeds make firm ground, once');
  check(go(0, { k: 'hut', h: at('D3') }) === null && s.huts[at('D3')] === 0 && s.players[0].huts === G.HUTS - 1, 'a hut on firm ground');
  check(same(G.actors(s), [1]), 'after three steps the next seat is on turn');
  check(go(1, { k: 'land', h: at('D2') }) === null && go(1, { k: 'move', from: at('D2'), to: at('F2'), n: 1 }) !== null && go(1, { k: 'move', from: at('D2'), to: at('D4'), n: 2 }) !== null, 'no walking over water, no more settlers than there are');
  check(go(1, { k: 'move', from: at('D2'), to: at('D4'), n: 1 }) === null && s.men[at('D4')][1] === 1, 'a walk across the island');
  check(go(1, { k: 'end' }) === null && s.phase === 'tide' && same(G.actors(s), [0, 1]), 'ending early; then everyone plays a card at once');
  check(go(0, { k: 'land', h: at('D2') }) !== null && go(0, { k: 'card', c: 17 - 0.5 }) !== null && go(0, { k: 'card', c: [...Array(18).keys()].find(c => !s.players[0].hand.includes(c)) }) === 'That card is not in your hand.', 'only a card from your hand');
}
{
  const s = table(2, { D2: 1, D3: 1 });
  s.men[at('D2')] = [2, 1];
  check(/full/.test(G.applyMove(s, 0, { k: 'land', h: at('D2') })), 'a hex holds three settlers, anyone’s');
  s.players[0].supply = 0; check(G.applyMove(s, 0, { k: 'land', h: at('D3') }) !== null, 'no settler left to land');
  const inner = landOf({ C3: 1, C4: 1, D3: 1, D4: 1, D5: 1, E3: 1, E4: 1 });
  check(!G.isShore(inner, at('D4')) && G.isShore(inner, at('D3')) && G.isShore(landOf({ A1: 1 }), at('A1')), 'a shore has water, or the edge, beside it');
}

// ---- the tide: what is lost, hidden cards, the next round
{
  const s = table(2, { D2: 1, D3: 1, D4: 1 });
  s.phase = 'tide'; s.river[0] = E; s.river[1] = SE;
  s.men[at('D2')] = [2, 1]; s.men[at('D3')] = [0, 1]; s.huts[at('D2')] = 1; s.players[0].supply -= 2; s.players[1].supply -= 2; s.players[1].huts--;
  const mine = s.players[0].hand[0], other = s.players[1].hand[0];
  s.players[0].hand[0] = G.cardOf(E, 1); s.players[1].hand[0] = G.cardOf(E, 2);
  s.players[0].deck = s.players[0].deck.filter(c => c !== G.cardOf(E, 1)); s.players[1].deck = s.players[1].deck.filter(c => c !== G.cardOf(E, 2));
  void mine; void other;
  check(G.applyMove(s, 0, { k: 'card', c: G.cardOf(E, 1) }) === null && same(G.actors(s), [1]), 'a card is in; the others still pick');
  check(G.applyMove(s, 0, { k: 'card', c: s.players[0].hand[1] }) === "It isn't your turn.", 'one card each');
  const v1 = G.view(s, 1), w = G.view(s, null), v0 = G.view(s, 0);
  check(v1.picks[0] === true && w.picks[0] === true && v0.picks[0] === G.cardOf(E, 1), 'others see only that a card is in');
  check(v1.players[0].hand === G.HAND && Array.isArray(v1.players[1].hand) && w.players[1].hand === G.HAND && typeof v1.players[1].deck === 'number', 'hands and decks stay hidden, your own hand shows');
  check(v1.river.length === 1, 'the river’s later pushes stay hidden');
  check(G.applyMove(s, 1, { k: 'card', c: G.cardOf(E, 2) }) === null && s.round === 1 && s.phase === 'act', 'the last card moves the river on');
  check(s.shown.d === E && s.shown.s === 2 && names(s.shown.washed) === 'D2', 'pushes 1 + 2 + 1 make a steady current');
  check(s.players[0].supply === G.SETTLERS && s.players[1].supply === G.SETTLERS - 1 && s.men[at('D3')][1] === 1 && s.men[at('D2')].every(x => !x), 'settlers on washed land go home, the rest stay');
  check(s.huts[at('D2')] === null && s.players[1].huts === G.HUTS - 1 && same(s.shown.huts, [0, 1]), 'a washed hut is lost');
  check(s.players.every(p => p.hand.length === G.HAND && p.played.length === 1), 'a new card for the one played');
  check(s.men[at('D5')].every(x => !x) && s.land[at('D5')] === 1, 'new sand starts empty');
  check(same(s.shown.cards, [G.cardOf(E, 1), G.cardOf(E, 2)]), 'the cards are shown to everyone afterwards');
}

// ---- scoring
{
  const is = (size, who, want) => check(same(G.islandScore(size, who), want), `size ${size}, people ${who}: ${G.islandScore(size, who)}`);
  is(5, [3, 1], [5, 2]); is(5, [2, 2], [2, 2]); is(4, [0, 0], [0, 0]); is(4, [1, 0], [4, 0]); is(1, [2, 1], [1, 0]);
  is(6, [4, 2, 2, 1], [6, 3, 3, 0]); is(6, [3, 3, 1, 0], [3, 3, 0, 0]); is(5, [0, 2, 0, 1], [0, 5, 0, 2]);
  const s = table(2, { D2: 1, D3: 2, F2: 1 }); s.men[at('D2')] = [1, 0]; s.men[at('D3')] = [0, 1]; s.huts[at('D3')] = 1; s.men[at('F2')] = [1, 0];
  check(same(G.scoreNow(s).sum, [1 + 1, 2]), `a hut counts as two people: ${G.scoreNow(s).sum}`);
  s.players[0].points = 9; s.players[1].points = 9;
  check(G.ranking(s)[0].seat === 1 && G.ranking(s)[0].people === 3, 'a tie goes to more people on the islands');
}

// ---- the leader goes first once points are scored; a full log of a game adds up
{
  const s = G.setup(seats(3), seeded(21)); let ok = true;
  while (!G.isOver(s)) {
    const r = s.round, a = G.actor(s); G.applyMove(s, a, G.levelMove(s, a, 'medium', seeded(r * 31 + a)));
    if (s.round !== r && !s.over && s.players[s.order[0]].points !== Math.max(...s.players.map(p => p.points))) ok = false;
  }
  check(ok, 'the most points go first');
  check(s.players.every(p => p.gains.length === G.SCORINGS && p.points === p.gains.reduce((a, b) => a + b, 0)), 'three scorings add up to the points');
}

// ---- a bot never reads what its seat can't see
{
  const a = G.setup(seats(3), seeded(6)); const b = JSON.parse(JSON.stringify(a)), seat = a.order[0], foe = a.order[1];
  b.players[foe].hand = b.players[foe].deck.splice(0, 4); b.river[1] = (b.river[1] + 1) % 6;
  for (const L of ['easy', 'medium', 'hard']) check(same(G.levelMove(a, seat, L, seeded(1)), G.levelMove(b, seat, L, seeded(1))), `${L}: the same step whatever others hold`);
  a.phase = b.phase = 'tide'; a.picks[foe] = a.players[foe].hand[0]; b.picks[foe] = b.players[foe].hand[2];
  for (const L of ['easy', 'medium', 'hard']) check(same(G.levelMove(a, seat, L, seeded(1)), G.levelMove(b, seat, L, seeded(1))), `${L}: the same card whatever others played`);
}

// ---- bots of every level play whole games, never refused, at every size; nobody and nothing goes missing
let games = 0, moves = 0, time = 0, slow = 0;
for (const quick of [false, true]) for (let n = 2; n <= 4; n++) for (const level of ['easy', 'medium', 'hard']) for (let k = 0; k < 3; k++) {
  const s = G.setup(seats(n), seeded(100 * n + k), { quick }), land = total(s.land); let turns = 0;
  while (!G.isOver(s) && turns++ < 800) {
    const act = G.actors(s), seat = act[Math.floor(Math.random() * act.length)], t0 = performance.now(), m = levelMove(G, s, seat, level), dt = performance.now() - t0;
    if (level === 'hard') { moves++; time += dt; if (dt > 60) slow++; }
    if (k === 0 && !G.suggest(s, seat).every(x => x.text && !/undefined/.test(x.text))) check(false, 'suggestions read well');
    const err = G.applyMove(s, seat, m);
    if (err) { check(false, `${level} bot refused at ${n} seats: ${err}`); break; }
    if (total(s.land) !== land) { check(false, 'land went missing'); break; }
    const out = s.players.map((p, i) => p.supply + s.men.reduce((a, x) => a + x[i], 0));
    if (out.some(x => x !== G.SETTLERS)) { check(false, `settlers went missing: ${out}`); break; }
    if (s.men.some((x, h) => x.some(Boolean) && !s.land[h]) || s.huts.some((x, h) => x !== null && !s.land[h])) { check(false, 'someone stands in the water'); break; }
  }
  check(G.isOver(s) && G.actor(s) === null, `${n} seats ${level}${quick ? ' quick' : ''} finished`);
  games++;
}
check(time / moves < 15, `Hard is quick: ${(time / moves).toFixed(1)} ms a move`);

if (failed) { console.log(`${failed} Shoalhold check(s) failed`); process.exit(1); }
console.log(`OK shoalhold: ${games} bot games; currents, drifting land, steps, scoring, hidden cards and seeding checked; Hard ${(time / moves).toFixed(1)} ms a move`);
