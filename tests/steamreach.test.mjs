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
  const one = runSeeded('w1:steamreach'), two = runSeeded('w1:steamreach'), other = runSeeded('w2:steamreach');
  one.forEach((x, i) => { if (x !== two[i]) throw new Error(`seeded game went another way at step ${i}`); });
  if (one.length !== two.length) throw new Error('seeded game lasted another length');
  if (one.join() === other.join()) throw new Error('two seeds gave the same game');
  if (typeof JSON.parse(one[0]).rng !== 'number' || JSON.parse(one[0]).rng === JSON.parse(one.at(-1)).rng) throw new Error('seeded game did not draw from its seed');
  if ('rng' in G.setup([{}, {}])) throw new Error('unseeded game carries a seed');
  if ([0, 1].some(seat => 'rng' in G.view(JSON.parse(one[1]), seat))) throw new Error('a view shows the seed');
}
console.log(`OK steamreach: ${games} bot games, avg ${Math.round(moves / games)} moves, slowest bot move ${worst.toFixed(1)}ms; scores ${res.join(' | ')}; moves`, kinds);
