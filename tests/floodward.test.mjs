// Floodward: rules, flood spread, seeding, hidden hands in view(), and bots that are never refused.
import * as G from '../web/games/floodward/engine.js';
import { levelMove, BOT_LEVELS } from '../web/games/levels.js';
const fail = m => { throw new Error(m); };
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const bots = n => Array.from({ length: n }, () => ({ bot: true }));
const cardsOf = s => [...s.deck, ...s.discard, ...s.granary, ...s.hands.flat()].sort().join();
const FULL = G.FULL.slice().sort().join();

// bot games at every level and size: never refused, cards never made or lost, the game always ends
let games = 0, picks = 0;
for (const quick of [false, true]) for (const level of BOT_LEVELS) for (const n of [2, 3, 4]) for (let k = 0; k < 8; k++) {
  const s = G.setup(bots(n), Math.random, { quick });
  let t = 0;
  while (!G.isOver(s) && t < 400) {
    const seat = G.actor(s), m = levelMove(G, s, seat, level), err = G.applyMove(s, seat, m);
    if (err) fail(`${level} bot pick refused (${JSON.stringify(m)}): ${err}`);
    t++;
    if (cardsOf(s) !== FULL) fail('cards made or lost');
    if (s.hands.some(h => h.length > G.handSize(n))) fail('hand too big');
  }
  if (!G.isOver(s)) fail('game did not finish');
  if (s.tide > s.tides) fail('played too many tides');
  if (s.won !== (G.dryCount(s) >= s.keep)) fail('won does not match the dry villages');
  if (s.won && s.tide !== s.tides) fail('won before the last tide');
  const r = G.ranking(s);
  if (r.length !== n || r.some(x => !x.team || x.points !== G.scoreOf(s) || x.won !== s.won)) fail('team ranking wrong');
  games++; picks += t;
}

// everyone picks at once: every seat is on move; a seat that has picked is not; off-turn picks are refused
{
  const s = G.setup(bots(3), seeded(1));
  if (G.actors(s).join() !== '0,1,2' || G.actor(s) !== 0) fail('not everyone on move at the lamp pick');
  if (G.applyMove(s, 1, { k: 'dark' })) fail('dark lamp refused');
  if (G.actors(s).join() !== '0,2') fail('a seat that picked is still on move');
  if (G.applyMove(s, 1, { k: 'dark' }) === null) fail('a second pick in one round was accepted');
  if (s.phase !== 'lamp' || s.lamps.some(l => l)) fail('lamps shown before everyone picked');
  // a lamp must match the hand: kind and flame
  const t = s.threats[0], c = G.cardOf(s.hands[0][0]);
  const other = G.KINDS.find(k => !s.hands[0].some(id => G.cardOf(id).kind === k));
  if (other && G.applyMove(s, 0, { k: 'lamp', v: t.v, kind: other, high: false }) === null) fail('a lamp for a kind not held was accepted');
  if (!s.hands[0].some(id => G.cardOf(id).kind === c.kind && (G.cardOf(id).v >= G.HIGH) !== (c.v >= G.HIGH))
    && G.applyMove(s, 0, { k: 'lamp', v: t.v, kind: c.kind, high: c.v < G.HIGH }) === null) fail('a lamp with the wrong flame was accepted');
  const calm = s.villages.findIndex((v, i) => !G.threatAt(s, i));
  if (G.applyMove(s, 0, { k: 'lamp', v: calm, kind: c.kind, high: c.v >= G.HIGH }) === null) fail('a lamp on a calm village was accepted');
  if (G.applyMove(s, 0, { k: 'lamp', v: t.v, kind: c.kind, high: c.v >= G.HIGH })) fail('an honest lamp was refused');
  if (G.applyMove(s, 0, { k: 'send', c: s.hands[0][0], v: t.v }) === null) fail('a help pick in the lamp round was accepted');
  if (G.applyMove(s, 2, { k: 'dark' })) fail('dark lamp refused');
  if (s.phase !== 'help' || !s.lamps[0] || s.lamps[0].kind !== c.kind || s.lamps[1] !== null) fail('lamps not shown together');
  if (G.actors(s).join() !== '0,1,2') fail('not everyone on move at the help pick');
  if (G.applyMove(s, 0, { k: 'send', c: 'x9', v: t.v }) === null) fail('a card not in hand was sent');
}

// hidden hands and picks: no seat ever sees another seat's cards or pick, watchers see no hand at all
{
  const s = G.setup(bots(4), seeded(2));
  G.applyMove(s, 2, { k: 'dark' });
  for (const you of [0, 1, 2, 3, null]) {
    const v = G.view(s, you);
    if ('deck' in v || 'rng' in v) fail('deck or random state sent to a seat');
    v.hands.forEach((h, i) => { if (i === you ? JSON.stringify(h) !== JSON.stringify(s.hands[i]) : h !== null) fail(`seat ${you} sees hand ${i}`); });
    if (v.handCounts.join() !== s.hands.map(h => h.length).join() || v.deckCount !== s.deck.length) fail('counts wrong');
    if (you === 2 ? v.picks[2].k !== 'dark' : v.picks[2] !== true) fail('picks not hidden');
    const json = JSON.stringify({ ...v, hands: null, log: null, shown: null });
    if (you !== null && s.hands.some((h, i) => i !== you && h.some(id => json.includes(`"${id}"`) && !s.discard.includes(id) && !s.hands[you].includes(id)))) fail('another hand leaks through the view');
  }
  // help picks stay hidden until the last is in
  for (const i of [0, 1, 3]) G.applyMove(s, i, { k: 'dark' });
  G.applyMove(s, 0, { k: 'store', c: s.hands[0][0] });
  if (JSON.stringify(G.view(s, 1).picks) !== '[true,null,null,null]') fail('a help pick leaks');
}

// floods: a village not held floods, and the water it was short by spills into the next dry village downstream
{
  const s = G.setup(bots(2), seeded(3));
  s.villages[3].dry = false; // already flooded: the spill skips it
  s.threats = [{ v: 2, kind: 'boat', need: 6, spill: false }, { v: 6, kind: 'sand', need: 3, spill: false }];
  s.hands = [['b3', 'm4', 's1', 'g1'], ['s3', 'g2', 'b1', 'm1']];
  for (const i of [0, 1]) G.applyMove(s, i, { k: 'dark' });
  G.applyMove(s, 0, { k: 'send', c: 'm4', v: 2 }); // wrong kind: half, rounded up = 2
  G.applyMove(s, 1, { k: 'send', c: 's3', v: 6 });
  const res = s.shown.results;
  const r2 = res.find(x => x.v === 2), r6 = res.find(x => x.v === 6);
  if (r2.total !== 2 || r2.held || s.villages[2].dry) fail('village 2 should flood with 2 of 6');
  if (r2.spillTo !== 4 || r2.spill !== 4 + G.SPILL) fail(`spill should go to village 4 with ${4 + G.SPILL}, got ${r2.spillTo}/${r2.spill}`);
  if (!r6.held || !s.villages[6].dry) fail('village 6 should hold');
  const t4 = G.threatAt(s, 4);
  if (!t4 || t4.kind !== 'boat' || t4.need < 4 || !t4.spill) fail('the spill did not reach village 4 next tide');
  if (s.tide !== 2 || s.hands.some(h => h.length !== 4)) fail('next tide or redraw wrong');
  // the last village spills into the sea
  const s2 = G.setup(bots(2), seeded(4));
  s2.threats = [{ v: 7, kind: 'grain', need: 9, spill: false }];
  for (const i of [0, 1]) G.applyMove(s2, i, { k: 'dark' });
  for (const i of [0, 1]) G.applyMove(s2, i, { k: 'store', c: s2.hands[i][0] });
  if (s2.villages[7].dry || s2.shown.results[0].spillTo !== null || s2.granary.length !== 2) fail('the last village should flood into the sea');
  if (G.scoreOf(s2) !== 7 * G.DRY_POINTS + 2) fail('score wrong');
}

// losing: the game ends at once when fewer than KEEP villages are dry
{
  const s = G.setup(bots(2), seeded(5));
  for (let i = 0; i < G.VILLAGES - G.KEEP; i++) s.villages[i].dry = false;
  s.threats = [{ v: 7, kind: 'grain', need: 9, spill: false }];
  for (const i of [0, 1]) G.applyMove(s, i, { k: 'dark' });
  for (const i of [0, 1]) G.applyMove(s, i, { k: 'store', c: s.hands[i][0] });
  if (!G.isOver(s) || s.won !== false || G.actors(s).length || G.actor(s) !== null) fail('the river should have won');
  if (G.applyMove(s, 0, { k: 'dark' }) === null) fail('a pick after the end was accepted');
  if (G.ranking(s).some(x => x.won)) fail('a lost game ranked as won');
}

// seeding: the same seed and picks give the same river; quick games are shorter
{
  const play = seed => { const s = G.setup(bots(3), seeded(seed)); while (!G.isOver(s)) { const a = G.actor(s); G.applyMove(s, a, G.botMove(s, a, () => 0.5)); } return JSON.stringify(s.log); };
  if (play(11) !== play(11)) fail('the same seed gave a different game');
  if (play(11) === play(12)) fail('different seeds gave the same game');
  const q = G.setup(bots(2), seeded(1), { quick: true });
  if (q.tides !== G.QUICK_TIDES || q.keep !== G.QUICK_KEEP) fail('quick game settings');
}

// bots read only what a player sees: another seat's hand or hidden pick never changes a bot's ranking
{
  const s = G.setup(bots(3), seeded(6));
  const before = JSON.stringify(G.rankMoves(s, 0, () => 0.5));
  const t = JSON.parse(JSON.stringify(s)); t.hands[1] = ['s4', 's4', 'b4']; t.picks[2] = { k: 'dark' };
  if (JSON.stringify(G.rankMoves(t, 0, () => 0.5)) !== before) fail('a bot read a hidden hand or pick (lamp round)');
  for (let i = 0; i < 3; i++) G.applyMove(s, i, G.botMove(s, i));
  const b2 = JSON.stringify(G.rankMoves(s, 0, () => 0.5));
  const u = JSON.parse(JSON.stringify(s)); u.hands[2] = ['g4', 'g4', 'g4']; u.picks[1] = { k: 'store', c: u.hands[1][0] };
  if (JSON.stringify(G.rankMoves(u, 0, () => 0.5)) !== b2) fail('a bot read a hidden hand or pick (help round)');
  if (G.suggest(s, 0).length < 1 || !G.suggest(s, 0).every(x => x.text && x.move)) fail('no suggestions');
}

console.log(`OK floodward: ${games} bot games at every level, avg ${Math.round(picks / games)} picks; lamps, floods, spills, seeding and hidden-hand checks passed`);
