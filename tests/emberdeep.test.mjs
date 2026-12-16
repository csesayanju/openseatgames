import * as G from '../web/games/emberdeep/engine.js';
let games = 0, turns = 0;
for (const n of [2, 3, 4, 5, 2, 3, 4, 5, 3, 4]) {
  const s = G.setup(Array.from({ length: n }, () => ({ bot: true })));
  let t = 0;
  while (!G.isOver(s) && t < 3000) {
    const seat = G.actor(s), m = G.botMove(s, seat);
    const err = G.applyMove(s, seat, m);
    if (err) throw new Error('bot move refused: ' + err);
    t++;
    if (s.deck.length + s.discard.length + s.cart.length !== G.FULL.length) throw new Error('cards created or lost');
    if (G.cracksOf(s.cart) >= G.CAVE_IN) throw new Error('cart survived a cave-in');
    if (s.players.some(p => p.lanterns < 0)) throw new Error('negative lanterns');
  }
  if (!G.isOver(s)) throw new Error('game did not finish');
  if (!s.players.some(p => p.banked >= G.GOAL)) throw new Error('ended without reaching the goal');
  if (s.turn !== s.first) throw new Error('last round not finished');
  games++; turns += t;
}
// scoring
if (G.cartValue(['g3', 'c1', 'g2', 't0', 'g5', 'g1']) !== 3 + 2 + 5 + G.DEEP_BONUS + 1 + G.DEEP_BONUS) throw new Error('deep bonus wrong');
if (G.cracksOf(['c2', 't0', 'c1', 'c3']) !== 4) throw new Error('timber wrong');
// a cave-in loses the cart
{
  const s = G.setup([{}, {}]); s.turn = 0; s.first = 0;
  s.deck.push('g5', 'c3', 'c1'); // next draws: c1, c3, g5
  G.applyMove(s, 0, { k: 'dig' }); G.applyMove(s, 0, { k: 'dig' });
  if (s.players[0].banked !== 0 || s.turn !== 1 || s.players[0].caveins !== 1) throw new Error('cave-in not applied');
  if (G.applyMove(s, 1, { k: 'haul' }) === null) throw new Error('hauled an empty cart');
  if (G.applyMove(s, 0, { k: 'dig' }) === null) throw new Error('out-of-turn move accepted');
}
// peeking is private and costs a lantern
{
  const s = G.setup([{}, {}]); s.turn = 0; s.first = 0;
  G.applyMove(s, 0, { k: 'peek' });
  const top = s.deck[s.deck.length - 1];
  if (s.players[0].lanterns !== G.LANTERNS - 1 || s.peek !== top) throw new Error('peek wrong');
  const mine = G.view(s, 0), theirs = G.view(s, 1);
  if (mine.peek !== top || theirs.peek !== null || !theirs.peeked) throw new Error('peek leaked or missing');
  if ('deck' in theirs || theirs.deckCount !== s.deck.length) throw new Error('deck order leaked');
  if (G.applyMove(s, 0, { k: 'peek' }) === null) throw new Error('double peek accepted');
  G.applyMove(s, 0, { k: 'dig' });
  if (s.cart[0] !== top || s.peek) throw new Error('peeked card not drawn');
  const hint = G.suggest(s, 0);
  if (!hint.length || !hint[0].text) throw new Error('no suggestions');
}
// seeded play (the weekly challenge): the same seed and the same moves give the same state at every step, another
// seed can give another game, the draws during play come from the seed kept in the state (s.rng),
// unseeded games carry no seed, and no player's view shows it
{
  const { seeded } = await import('../server/src/weekly.js');
  const runSeeded = seed => {
    const st = G.setup([{ bot: true }, { bot: true }], seeded(seed), { quick: !!G.meta.quick }), mv = seeded('moves'), steps = [JSON.stringify(st)];
    for (let k = 0; !G.isOver(st) && k < 3000; k++) { const a = G.actor(st); if (G.applyMove(st, a, G.botMove(st, a, mv)) && G.pass) G.pass(st); steps.push(JSON.stringify(st)); }
    if (!G.isOver(st)) throw new Error('seeded game did not finish');
    return steps;
  };
  const one = runSeeded('w1:emberdeep'), two = runSeeded('w1:emberdeep'), other = runSeeded('w2:emberdeep');
  one.forEach((x, i) => { if (x !== two[i]) throw new Error(`seeded game went another way at step ${i}`); });
  if (one.length !== two.length) throw new Error('seeded game lasted another length');
  if (one.join() === other.join()) throw new Error('two seeds gave the same game');
  if (typeof JSON.parse(one[0]).rng !== 'number' || JSON.parse(one[0]).rng === JSON.parse(one.at(-1)).rng) throw new Error('seeded game did not draw from its seed');
  if ('rng' in G.setup([{}, {}])) throw new Error('unseeded game carries a seed');
  if ([0, 1].some(seat => 'rng' in G.view(JSON.parse(one[1]), seat))) throw new Error('a view shows the seed');
}
console.log(`OK emberdeep: ${games} bot games, avg ${Math.round(turns / games)} moves; cards, cave-ins, scoring and peek privacy checks passed`);
