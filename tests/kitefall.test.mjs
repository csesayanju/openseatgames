import * as G from '../web/games/kitefall/engine.js';
let games = 0, turns = 0;
for (const n of [2, 3, 4, 2, 3, 4, 2, 3, 4, 4]) {
  const s = G.setup(Array.from({ length: n }, () => ({ bot: true })));
  let t = 0;
  while (!G.isOver(s) && t < 2000) {
    const seat = G.actor(s), m = G.botMove(s, seat);
    if (s.phase === 'play' && !G.legal(s, seat).includes(m.card)) throw new Error('bot chose an illegal card');
    const err = G.applyMove(s, seat, m);
    if (err) throw new Error('bot move refused: ' + err);
    t++;
    const cards = s.players.reduce((a, p) => a + p.hand.length, 0) + s.trick.length;
    if (cards > G.HANDS[s.round - 1] * n) throw new Error('cards created');
    if (s.players.some(p => new Set(p.hand).size !== p.hand.length)) throw new Error('duplicate card');
  }
  if (!G.isOver(s)) throw new Error('game did not finish');
  if (s.players.some(p => p.history.length !== G.HANDS.length)) throw new Error('rounds missing');
  if (s.players.some(p => p.score !== p.history.reduce((a, h) => a + G.roundPoints(h.bid, h.won), 0))) throw new Error('score mismatch');
  s.players[0].history.forEach((h, r) => { if (s.players.reduce((a, p) => a + p.history[r].won, 0) !== G.HANDS[r]) throw new Error('tricks per round wrong'); });
  games++; turns += t;
}
// trick rules
if (G.trickWinner([{ c: 'r5' }, { c: 'r9' }, { c: 'b10' }], 'g') !== 1) throw new Error('led colour should win');
if (G.trickWinner([{ c: 'r5' }, { c: 'g1' }, { c: 'r10' }], 'g') !== 1) throw new Error('gust colour should win');
if (G.roundPoints(2, 2) !== 11 || G.roundPoints(0, 0) !== 5 || G.roundPoints(3, 1) !== -4) throw new Error('scoring wrong');
// sealed bids, hidden hands, follow colour
{
  const s = G.setup([{}, {}, {}]);
  const a = s.turn, b = (a + 1) % 3;
  if (G.applyMove(s, b, { k: 'bid', n: 1 }) === null) throw new Error('out-of-turn bid accepted');
  if (G.applyMove(s, a, { k: 'bid', n: 9 }) === null) throw new Error('impossible bid accepted');
  G.applyMove(s, a, { k: 'bid', n: 2 });
  const vb = G.view(s, b);
  if (vb.players[a].bid !== null || !vb.players[a].bidIn) throw new Error('sealed bid leaked');
  if (vb.players[a].hand !== null || vb.players[a].cards !== 4 || vb.players[b].hand.length !== 4) throw new Error('hands leaked or missing');
  G.applyMove(s, b, { k: 'bid', n: 0 }); G.applyMove(s, (b + 1) % 3, { k: 'bid', n: 1 });
  if (s.phase !== 'play' || G.view(s, b).players[a].bid !== 2) throw new Error('bids not revealed');
  const lead = s.turn, card = s.players[lead].hand[0];
  G.applyMove(s, lead, { k: 'play', card });
  const nx = s.turn, h = s.players[nx].hand, off = h.find(c => G.colorOf(c) !== G.colorOf(card));
  if (h.some(c => G.colorOf(c) === G.colorOf(card)) && off && G.applyMove(s, nx, { k: 'play', card: off }) === null) throw new Error('renege accepted');
  if (!G.suggest(s, nx).length) throw new Error('no suggestions');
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
  const one = runSeeded('w1:kitefall'), two = runSeeded('w1:kitefall'), other = runSeeded('w2:kitefall');
  one.forEach((x, i) => { if (x !== two[i]) throw new Error(`seeded game went another way at step ${i}`); });
  if (one.length !== two.length) throw new Error('seeded game lasted another length');
  if (one.join() === other.join()) throw new Error('two seeds gave the same game');
  if (typeof JSON.parse(one[0]).rng !== 'number' || JSON.parse(one[0]).rng === JSON.parse(one.at(-1)).rng) throw new Error('seeded game did not draw from its seed');
  if ('rng' in G.setup([{}, {}])) throw new Error('unseeded game carries a seed');
  if ([0, 1].some(seat => 'rng' in G.view(JSON.parse(one[1]), seat))) throw new Error('a view shows the seed');
}
console.log(`OK kitefall: ${games} bot games, avg ${Math.round(turns / games)} moves; tricks, scoring, sealed bids and hidden hands checks passed`);
