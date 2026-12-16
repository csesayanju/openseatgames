import * as G from '../web/games/fogbound/engine.js';
let games = 0, smug = 0;
for (const n of [2, 3, 4, 5, 2, 3, 4, 5, 2, 5]) for (let r = 0; r < 4; r++) {
  const s = G.setup(Array.from({ length: n }, () => ({ bot: true })));
  let t = 0;
  while (!G.isOver(s) && t < 500) {
    const seat = G.actor(s), m = G.botMove(s, seat);
    const err = G.applyMove(s, seat, m);
    if (err) throw new Error(`illegal bot move ${JSON.stringify(m)}: ${err}`);
    if (!s.over && !s.fog.includes(s.smuggler.at)) throw new Error('fog lost the smuggler');
    if (new Set(s.boats.map(b => b.at)).size !== s.boats.length) throw new Error('boats share an island');
    t++;
    if (!s.over) {
      // a patrol view must never reveal the smuggler
      const pv = G.view(s, s.roles.indexOf('patrol'));
      if (pv.smuggler.at !== null || pv.smuggler.path !== null || JSON.stringify(pv.log).includes('"at":' + s.smuggler.at + ',"n"') && !s.log.some(e => e.k === 'drop' && e.at === s.smuggler.at)) throw new Error('smuggler position leaked');
    }
  }
  if (!G.isOver(s)) throw new Error('game did not finish');
  games++; if (s.winner === 'smuggler') smug++;
}
const s = G.setup([{}, {}, {}]);
const sm = s.smuggler.seat, pat = s.roles.indexOf('patrol');
if (G.view(s, pat).smuggler.at !== null) throw new Error('patrol sees smuggler');
if (G.view(s, sm).smuggler.at !== s.smuggler.at) throw new Error('smuggler cannot see self');
if (G.view(s, null).smuggler.at !== null) throw new Error('spectator sees smuggler');
if (G.applyMove(s, pat, { k: 'patrol', to: [] }) === null) throw new Error('out-of-turn move accepted');
const far = [...Array(G.N).keys()].find(x => G.DIST[s.smuggler.at][x] > 3);
if (G.applyMove(s, sm, { k: 'sail', to: far }) === null) throw new Error('too-long sail accepted');
// side wishes: asking for the smuggler always gets it; asking for the patrol never does
for (let k = 0; k < 50; k++) {
  const s1 = G.setup([{ side: 'smuggler' }, { bot: true }, { bot: true }]);
  if (s1.smuggler.seat !== 0) throw new Error('asked for smuggler, did not get it');
  const s2 = G.setup([{ side: 'patrol' }, { bot: true }, { bot: true }, { bot: true }]);
  if (s2.smuggler.seat === 0) throw new Error('asked for patrol, got smuggler');
  const s3 = G.setup([{ side: 'patrol' }, { side: 'patrol' }]);
  if (![0, 1].includes(s3.smuggler.seat)) throw new Error('everyone patrol still needs a smuggler');
}
// seeded play (the weekly challenge): the same seed and the same moves give the same state at every step, another
// seed can give another game (Fogbound draws nothing after the deal)
{
  const { seeded } = await import('../server/src/weekly.js');
  const runSeeded = seed => {
    const st = G.setup([{ bot: true }, { bot: true }], seeded(seed), { quick: !!G.meta.quick }), mv = seeded('moves'), steps = [JSON.stringify(st)];
    for (let k = 0; !G.isOver(st) && k < 3000; k++) { const a = G.actor(st); if (G.applyMove(st, a, G.botMove(st, a, mv)) && G.pass) G.pass(st); steps.push(JSON.stringify(st)); }
    if (!G.isOver(st)) throw new Error('seeded game did not finish');
    return steps;
  };
  const one = runSeeded('w1:fogbound'), two = runSeeded('w1:fogbound'), other = runSeeded('w2:fogbound');
  one.forEach((x, i) => { if (x !== two[i]) throw new Error(`seeded game went another way at step ${i}`); });
  if (one.length !== two.length) throw new Error('seeded game lasted another length');
  if (one.join() === other.join()) throw new Error('two seeds gave the same game');
}
console.log(`OK fogbound: ${games} bot games, smuggler won ${smug}; fog, hidden-position and legality checks passed`);
