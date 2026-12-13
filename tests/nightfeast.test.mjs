import * as G from '../web/games/nightfeast/engine.js';
const fail = msg => { throw new Error(msg); };
const seeded = seed => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

// the deck
if (G.ALL.length !== 60) fail('deck should have 60 cards');
for (const cu of G.CUISINES) {
  const vs = G.ALL.filter(c => G.CARDS[c].cu === cu).map(c => G.CARDS[c].v);
  if (vs.filter(v => v === 1).length !== 6 || vs.filter(v => v === 2).length !== 4 || vs.filter(v => v === 3).length !== 2) fail('cuisine mix wrong for ' + cu);
}

/** Every card is in exactly one place. */
function where(s) {
  const all = [...s.deck, ...s.market, ...s.gone, ...s.players.flatMap(p => [...p.hand, ...p.platters.flatMap(x => x.cards)])];
  if (all.length !== 60 || new Set(all).size !== 60) fail(`cards created or lost (${all.length}, ${new Set(all).size} unique)`);
}

let games = 0, turns = 0;
for (const n of [2, 3, 4, 5]) for (let rep = 0; rep < 40; rep++) {
  const rnd = seeded(n * 1000 + rep + 1);
  const s = G.setup(Array.from({ length: n }, () => ({ bot: true })), rnd);
  where(s);
  const taken = Array(n).fill(0);
  let t = 0;
  while (!G.isOver(s) && t < 2000) {
    const seat = G.actor(s), m = G.botMove(s, seat, rnd);
    const before = JSON.stringify(s);
    if (rep % 10 === 0) { // the suggestions are legal, and say something
      for (const h of G.suggest(s, seat)) {
        if (!h.text || G.applyMove(JSON.parse(before), seat, h.move)) fail('bad suggestion ' + JSON.stringify(h));
      }
      if (JSON.stringify(s) !== before) fail('suggest changed the state');
    }
    const err = G.applyMove(s, seat, m);
    if (err) fail('bot move refused: ' + err + ' ' + JSON.stringify(m));
    taken[seat]++; t++;
    where(s);
    if (s.players.some(p => p.coins < 0 || p.coins > G.MAX_COINS)) fail('lanterns out of range');
    if (s.players.some(p => p.hand.length > G.HAND)) fail('hand limit broken');
    if (s.market.length > G.MARKET || (s.deck.length && s.market.length !== G.MARKET)) fail('market not refilled');
    for (const p of s.players) {
      const banked = p.platters.reduce((a, x) => a + x.pts, 0) + p.won.length * G.CRAVING_PTS - (p.leftover || 0);
      if (banked !== p.score) fail('score does not add up');
      for (const x of p.platters) if (!G.platterKind(x.cards) || G.platterPoints(x.cards) !== x.pts) fail('bad platter served');
    }
    const claimed = s.cravings.filter(c => c.by !== null);
    if (claimed.length !== s.players.reduce((a, p) => a + p.won.length, 0)) fail('cravings miscounted');
    // hidden information
    const v = G.view(s, 0);
    if ('deck' in v) fail('deck order leaked');
    if (!s.over && v.players.slice(1).some(p => p.hand !== null)) fail('hand leaked');
    if (v.players.some((p, i) => p.cards !== s.players[i].hand.length)) fail('hand count missing');
    const spect = G.view(s, null);
    if (!s.over && spect.players.some(p => p.hand !== null)) fail('spectator sees hands');
  }
  if (!G.isOver(s)) fail('game did not finish');
  if (s.deck.length) fail('ended with cards in the pile');
  if (new Set(taken).size !== 1) fail('unequal turns ' + taken.join(','));
  const r = G.ranking(s);
  if (r.length !== n || !r[0].won || r.some((x, i) => i && x.points > r[i - 1].points)) fail('ranking wrong');
  if (r.some(x => x.points !== s.players[x.seat].score)) fail('ranking points wrong');
  const fv = G.view(s, 1);
  if (fv.players.some(p => !Array.isArray(p.hand))) fail('hands not shown at the end');
  games++; turns += t;
}

// scoring
const pick = (cu, v, k = 1, skip = []) => G.ALL.filter(c => G.CARDS[c].cu === cu && G.CARDS[c].v === v && !skip.includes(c)).slice(0, k);
const f3 = [...pick('spicy', 1, 2), ...pick('spicy', 3)];
if (G.platterKind(f3) !== 'feast' || G.platterPoints(f3) !== 1 + 1 + 3 + 2) fail('3-feast wrong');
const f5 = [...pick('sweet', 1, 3), ...pick('sweet', 3, 2)];
if (G.platterPoints(f5) !== 3 + 6 + 9) fail('5-feast wrong');
const s5 = G.CUISINES.map(cu => pick(cu, 2)[0]);
if (G.platterKind(s5) !== 'sampler' || G.platterPoints(s5) !== 10 + 8) fail('5-sampler wrong');
const s4 = s5.slice(0, 4);
if (G.platterPoints(s4) !== 8 + 4) fail('4-sampler wrong');
const mixed = [...pick('sweet', 1, 2), ...pick('sour', 1)];
if (G.platterKind(mixed) !== null || G.platterPoints(mixed) !== 0) fail('mixed platter accepted');
if (G.platterKind(pick('sour', 1, 2)) !== null) fail('2 cards made a platter');
// cravings
if (!G.cravingMet('hot', f3) || G.cravingMet('sugar', f3) || !G.cravingMet('feast5', f5) || G.cravingMet('feast5', f3)) fail('feast cravings wrong');
if (!G.cravingMet('all5', s5) || G.cravingMet('all5', s4) || !G.cravingMet('wide', s4) || !G.cravingMet('big', s5) || G.cravingMet('big', s4)) fail('sampler cravings wrong');
if (!G.cravingMet('twin3', [...pick('drink', 3, 2), ...pick('drink', 1)]) || G.cravingMet('twin3', f3)) fail('twin3 wrong');
if (!G.cravingMet('ones', pick('sour', 1, 4)) || G.cravingMet('ones', f3)) fail('ones wrong');

// a full serve: points, lanterns, cravings, and the craving goes to the first only
{
  const s = G.setup([{}, {}], seeded(7));
  s.cravings = [{ id: 'hot', by: null }, { id: 'big', by: null }, { id: 'ones', by: null }];
  s.players[0].hand = f3.slice(); s.players[0].coins = 7;
  const err = G.applyMove(s, 0, { k: 'serve', cards: f3.slice() });
  if (err) fail('serve refused: ' + err);
  const p = s.players[0];
  if (p.score !== 7 + G.CRAVING_PTS || p.coins !== G.MAX_COINS || p.hand.length || p.won.join() !== 'hot') fail('serve scored wrong ' + JSON.stringify(p));
  if (s.log[0].k !== 'serve' || s.log[0].coins !== 1) fail('serve log wrong');
  // seat 1 serves another spicy feast: the craving is gone
  const f3b = [...pick('spicy', 1, 1, f3), ...pick('spicy', 2, 2)];
  s.players[1].hand = f3b.slice();
  G.applyMove(s, 1, { k: 'serve', cards: f3b });
  if (s.players[1].score !== 5 + 2 || s.players[1].won.length) fail('craving won twice');
}
// illegal moves
{
  const s = G.setup([{}, {}, {}], seeded(3));
  if (!G.applyMove(s, 1, { k: 'rest' })) fail('out-of-turn move accepted');
  if (!G.applyMove(s, 0, null) || !G.applyMove(s, 0, { k: 'fly' })) fail('nonsense accepted');
  if (!G.applyMove(s, 0, { k: 'take', slot: 5 }) || !G.applyMove(s, 0, { k: 'take', slot: -1 }) || !G.applyMove(s, 0, { k: 'take', slot: '1' })) fail('bad slot accepted');
  s.players[0].coins = 1;
  if (!G.applyMove(s, 0, { k: 'take', slot: 4 })) fail('took without enough lanterns');
  const c0 = s.players[0].coins;
  if (!G.applyMove(s, 0, { k: 'serve', cards: s.players[0].hand.slice(0, 2) })) fail('2-card platter accepted');
  if (!G.applyMove(s, 0, { k: 'serve', cards: [s.market[0], s.market[1], s.market[2]] })) fail('served cards not in hand');
  const h = s.players[0].hand;
  if (!G.applyMove(s, 0, { k: 'serve', cards: [h[0], h[0], h[1]] })) fail('duplicate card accepted');
  s.players[0].hand = mixed.slice();
  if (!G.applyMove(s, 0, { k: 'serve', cards: mixed.slice() })) fail('mixed platter accepted');
  s.players[0].hand = G.ALL.filter(c => !s.market.includes(c)).slice(0, G.HAND);
  if (!G.applyMove(s, 0, { k: 'take', slot: 0 })) fail('took past the hand limit');
  if (s.players[0].coins !== c0 || s.turn !== 0) fail('a refused move changed the state');
  // taking from stall 3 costs 1, slides the row left and refills on the right
  s.players[0].hand = []; s.players[0].coins = 1;
  const row = s.market.slice(), top = s.deck[s.deck.length - 1];
  if (G.applyMove(s, 0, { k: 'take', slot: 3 })) fail('take refused');
  if (s.players[0].coins !== 0 || s.players[0].hand[0] !== row[3] || s.market.join() !== [row[0], row[1], row[2], row[4], top].join()) fail('take did not slide the row');
  // resting caps at the maximum
  s.players[1].coins = G.MAX_COINS - 1; G.applyMove(s, 1, { k: 'rest' });
  if (s.players[1].coins !== G.MAX_COINS) fail('rest cap wrong');
  // round end: the oldest dish goes cold, the next round opens one seat on
  const old = s.market[0];
  G.applyMove(s, 2, { k: 'rest' });
  if (s.gone[0] !== old || s.round !== 2 || s.turn !== 1 || s.log[0].k !== 'cold') fail('round end wrong');
}
// the end: the round plays out after the pile runs out, and unserved dishes cost a point each
{
  const s = G.setup([{}, {}], seeded(11));
  while (s.deck.length > 1) s.gone.push(s.deck.shift());
  G.applyMove(s, 0, { k: 'take', slot: 0 });
  if (!s.lastRound || s.over) fail('last round not started');
  const held = s.players[1].hand.length, sc = s.players[1].score;
  G.applyMove(s, 1, { k: 'rest' });
  if (!s.over || s.players[1].score !== sc - held * G.LEFTOVER) fail('leftover penalty wrong');
  if (!G.applyMove(s, 0, { k: 'rest' })) fail('moved after the end');
}
// tie-breaks: more cravings, then fewer cards
{
  const s = G.setup([{}, {}, {}], seeded(5));
  s.players.forEach(p => { p.score = 20; });
  s.players[2].won = ['hot']; s.players[1].hand = s.players[1].hand.slice(0, 1);
  const r = G.ranking(s);
  if (r.map(x => x.seat).join() !== '2,1,0' || !r[0].won || r[1].won) fail('tie-break wrong ' + JSON.stringify(r));
}
// the bot beats a naive player that serves the first platter it can and otherwise takes the cheapest dish
{
  let botWins = 0; const N = 120;
  for (let i = 0; i < N; i++) {
    const rnd = seeded(500 + i), s = G.setup([{}, {}], rnd), naive = i % 2;
    while (!G.isOver(s)) {
      const a = G.actor(s);
      let m;
      if (a === naive) {
        const pl = G.platters(s.players[a].hand);
        m = pl.length ? { k: 'serve', cards: pl[0] } : s.players[a].hand.length < G.HAND && s.market.length ? { k: 'take', slot: 0 } : { k: 'rest' };
      } else m = G.botMove(s, a, rnd);
      if (G.applyMove(s, a, m)) G.pass(s);
    }
    if (G.ranking(s)[0].seat !== naive) botWins++;
  }
  if (botWins < N * 0.75) fail(`bot only beat the naive player ${botWins}/${N}`);
}
console.log(`OK nightfeast: ${games} bot games at 2–5 players, avg ${Math.round(turns / games)} moves; cards, scores, turns, hidden-info, scoring and illegal-move checks passed`);
