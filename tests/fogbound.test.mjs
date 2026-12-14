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
console.log(`OK fogbound: ${games} bot games, smuggler won ${smug}; fog, hidden-position and legality checks passed`);
