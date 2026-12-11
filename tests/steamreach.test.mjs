import * as G from '../web/games/steamreach/engine.js';
let games = 0, moves = 0, worst = 0; const res = [], kinds = {};
for (const n of [2, 3, 4, 2, 3, 4, 2, 3, 4, 4]) {
  const s = G.setup(Array.from({ length: n }, () => ({ bot: true })));
  const total = () => s.cubes.flat().length + Object.values(s.bag).reduce((a, b) => a + b, 0) + s.players.reduce((a, p) => a + p.delivered, 0);
  const start = total();
  let t = 0;
  while (!G.isOver(s) && t < 3000) {
    const seat = G.actor(s), t0 = performance.now(), m = G.botMove(s, seat);
    worst = Math.max(worst, performance.now() - t0);
    kinds[m.k] = (kinds[m.k] || 0) + 1;
    const err = G.applyMove(s, seat, m);
    if (err) throw new Error(`bot move refused (${JSON.stringify(m)}): ${err}`);
    t++;
    if (s.players.some(p => p.money < 0)) throw new Error('negative money');
    if (total() !== start) throw new Error('cubes created or lost');
    if (new Set(s.links.map(l => l.e)).size !== s.links.length) throw new Error('double track');
    if (s.players.some(p => p.built > G.BUILDS)) throw new Error('built too much');
  }
  if (!G.isOver(s)) throw new Error('game did not finish');
  games++; moves += t; res.push(G.ranking(s).map(r => r.points).join('/'));
}
// rules
{
  const s = G.setup([{}, {}]); const a = G.actor(s);
  const town = G.EDGES.findIndex(([x, y]) => !G.isCity(x) && !G.isCity(y));
  if (G.applyMove(s, a, { k: 'link', e: town }) === null) throw new Error('track between two towns from nowhere accepted');
  const e1 = G.EDGES.findIndex(([x, y]) => x === 0 && y === 10), e2 = G.EDGES.findIndex(([x, y]) => x === 10 && y === 5);
  if (G.applyMove(s, a, { k: 'link', e: e1 }) !== null) throw new Error('link from a city refused');
  if (G.applyMove(s, a, { k: 'share' }) !== null || s.players[a].money !== G.START_MONEY - 2 + G.SHARE_CASH) throw new Error('share wrong');
  if (G.applyMove(s, a, { k: 'link', e: e2 }) !== null) throw new Error('extending own track refused');
  G.applyMove(s, a, { k: 'done' });
  G.applyMove(s, G.actor(s), { k: 'done' });
  // put a yellow cube in Harrowgate (0): yellow city Tamsworth (5) is 2 links away
  s.cubes[0] = ['y'];
  const mover = G.actor(s);
  if (G.applyMove(s, mover, { k: 'deliver', node: 0, color: 'y', path: [0, 10, 5] }) === null) throw new Error('2-link delivery with a 1-link loco accepted');
  s.players[mover].loco = 2;
  const inc = s.players[a].income;
  if (G.applyMove(s, mover, { k: 'deliver', node: 0, color: 'y', path: [0, 10, 5] }) !== null) throw new Error('delivery refused');
  if (s.players[a].income !== inc + 2) throw new Error('track owner not paid');
}
console.log(`OK steamreach: ${games} bot games, avg ${Math.round(moves / games)} moves, slowest bot move ${worst.toFixed(1)}ms; scores ${res.join(' | ')}; moves`, kinds);
