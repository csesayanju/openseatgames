import * as G from '../web/games/ironvale/engine.js';
let games = 0, moves = 0, worst = 0; const vps = [], kinds = {};
for (const n of [2, 3, 4, 2, 3, 4, 2, 3, 4, 4]) {
  const s = G.setup(Array.from({ length: n }, () => ({ bot: true })));
  let t = 0;
  while (!G.isOver(s) && t < 2000) {
    const seat = G.actor(s), t0 = performance.now(), m = G.botMove(s, seat);
    worst = Math.max(worst, performance.now() - t0);
    kinds[m.k] = (kinds[m.k] || 0) + 1;
    const err = G.applyMove(s, seat, m);
    if (err) throw new Error(`bot move refused (${JSON.stringify(m)}): ${err}`);
    t++;
    if (s.players.some(p => p.money < 0)) throw new Error('negative money');
    if (s.coalMkt < 0 || s.coalMkt > G.COAL_PRICES.length || s.ironMkt < 0 || s.ironMkt > G.IRON_PRICES.length) throw new Error('market out of range');
    if (s.tiles.some(x => x.cubes < 0)) throw new Error('negative cubes');
    if (s.players.some(p => G.TYPES.some(k => p.stacks[k].some(c => c < 0)))) throw new Error('negative stack');
    const spots = new Set(s.tiles.map(x => x.node + ':' + x.slot)); if (spots.size !== s.tiles.length) throw new Error('two tiles in one spot');
    if (new Set(s.links.map(l => l.e)).size !== s.links.length) throw new Error('double link');
  }
  if (!G.isOver(s)) throw new Error('game did not finish');
  games++; moves += t; vps.push(s.players.map(p => p.vp).join('/'));
}
// rules
{
  const s = G.setup([{}, {}]); const a = G.actor(s), b = 1 - a;
  if (G.applyMove(s, b, { k: 'pass' }) === null) throw new Error('out of turn accepted');
  if (G.applyMove(s, a, { k: 'build', type: 'mill', node: 0, slot: 0 }) === null) throw new Error('mill on a coal spot accepted');
  if (G.applyMove(s, a, { k: 'build', type: 'mill', node: 0, slot: 1 }) !== null) throw new Error('first mill refused');
  if (s.players[a].money !== G.START_MONEY - 10 || G.actor(s) !== b) throw new Error('first round should be one action');
  if (G.applyMove(s, b, { k: 'build', type: 'coal', node: 0, slot: 0 }) !== null) throw new Error('first build anywhere refused');
  // round 2: build away from network refused; link from network allowed
  const c = G.actor(s);
  if (G.checkBuild(s, c, 'coal', 13, 1).ok) throw new Error('build outside network accepted');
  const e = G.EDGES.findIndex(([x, y]) => (x === 15 && y === 0));
  if (G.applyMove(s, c, { k: 'link', e }) !== null) throw new Error('canal from network refused');
  // the mill (if ours or not) can now sell to Westmouth
  const mill = s.tiles.find(x => x.type === 'mill');
  if (!G.portsFor(s, mill.node, 'mill').includes(15)) throw new Error('port link not seen');
}
// markets
if (G.buyCost(2, 3, G.COAL_PRICES, G.COAL_EMPTY) !== 7 + 7 + 8) throw new Error('buyCost wrong');
if (G.sellTo(12, 5, G.COAL_PRICES).join() !== '2,2') throw new Error('sellTo wrong');
console.log(`OK ironvale: ${games} bot games, avg ${Math.round(moves / games)} actions, slowest bot move ${worst.toFixed(1)}ms; points ${vps.join(' | ')}; actions`, kinds);
