import * as G from '../web/games/tidemark/engine.js';
const total = 62; let games = 0, turns = 0;
for (const n of [2, 3, 4, 2, 3, 4, 2, 3, 4, 4]) {
  const s = G.setup(Array.from({ length: n }, () => ({ bot: true })));
  let t = 0;
  const priceSum = G.GOODS.reduce((a, g) => a + s.prices[g], 0);
  while (!G.isOver(s) && t < 1000) {
    const seat = G.actor(s), m = G.botMove(s, seat);
    if (G.applyMove(s, seat, m)) G.pass(s);
    t++;
    const cards = s.deck.length + s.river.length + s.players.reduce((a, p) => a + G.handCount(p), 0);
    if (cards > total) throw new Error('cards created');
    if (G.GOODS.reduce((a, g) => a + s.prices[g], 0) !== priceSum) throw new Error('price sum changed');
    if (G.GOODS.some(g => s.prices[g] < G.MIN_PRICE || s.prices[g] > G.MAX_PRICE)) throw new Error('price out of range');
    if (s.players.some(p => G.handCount(p) > G.HAND)) throw new Error('hand limit broken');
    if (s.players.some(p => p.coins < 0)) throw new Error('negative coins');
  }
  if (!G.isOver(s)) throw new Error('game did not finish');
  games++; turns += t;
}
const s = G.setup([{}, {}]);
const v1 = G.view(s, 1);
if (v1.players[0].hand !== null || v1.players[1].hand === null) throw new Error('hands leaked or missing');
if ('deck' in v1 || 'orderDeck' in v1 || 'newsDeck' in v1) throw new Error('deck order leaked');
if (!v1.nextNews || v1.nextNews !== s.newsDeck[s.newsDeck.length - 1]) throw new Error('next news not shown');
if (v1.players[0].cards !== 3) throw new Error('hand count missing');
if (G.applyMove(s, 1, { k: 'take', idx: [0] }) === null) throw new Error('out-of-turn move accepted');
{ // buying costs the discounted price, and you can't overspend
  const t = G.setup([{}, {}]); const cost = G.boatCost(t, 4), c0 = t.players[0].coins;
  if (G.boatCost(t, 0) !== Math.max(1, t.prices[t.river[0]] - G.DISCOUNT[0])) throw new Error('discount wrong');
  if (G.applyMove(t, 0, { k: 'take', idx: [4] }) !== null || t.players[0].coins !== c0 - cost) throw new Error('buying did not charge');
  const u = G.setup([{}, {}]); u.players[0].coins = 0; u.prices[u.river[4]] = 5;
  if (G.applyMove(u, 0, { k: 'take', idx: [4] }) === null) throw new Error('bought without coins');
  const w = G.setup([{}, {}]); const before = w.players[0].coins;
  G.applyMove(w, 0, { k: 'work' }); G.applyMove(w, 1, { k: 'work' });
  if (w.players[0].coins !== before + G.DOCK_PAY) throw new Error('dock work did not pay');
  if (w.turn !== 1 || w.round !== 2 || !w.news) throw new Error('round did not rotate, or no news');
}
const diff = s.river.findIndex(g => g !== s.river[0]);
if (diff > 0 && G.applyMove(s, 0, { k: 'take', idx: [0, diff] }) === null) throw new Error('mixed take accepted');
if (G.applyMove(s, 0, { k: 'sell', good: 'silk', n: 9 }) === null) throw new Error('oversell accepted');
const p = G.pricesAfterSale({ rice: 2, mango: 3, fish: 4, tea: 5, silk: 6 }, { rice: 0, mango: 3, fish: 1, tea: 2, silk: 0 }, 'silk', 3);
if (p.silk !== 3 || p.mango !== 4 || p.tea !== 6 || p.fish !== 5) throw new Error('price rule wrong ' + JSON.stringify(p));
console.log(`OK tidemark: ${games} bot games, avg ${Math.round(turns / games)} moves; prices, hands and hidden-info checks passed`);
