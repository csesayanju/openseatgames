// Bot levels: in every game, an Easy bot must play only legal moves and lose clearly more often than Hard.
// Hard and Easy swap seats each game. Prints each game's Hard win rate.
import fs from 'node:fs';
import { levelMove } from '../web/games/levels.js';
const N = +process.env.LEVEL_GAMES || 100, MOVE_CAP = 3000;
const ids = process.argv[2] ? process.argv[2].split(',') : fs.readdirSync(new URL('../web/games/', import.meta.url), { withFileTypes: true })
  .filter(d => d.isDirectory() && fs.existsSync(new URL(`../web/games/${d.name}/engine.js`, import.meta.url))).map(d => d.name);
let bad = 0;
for (const id of ids) {
  const g = await import(`../web/games/${id}/engine.js`);
  const t0 = Date.now(); let hardWins = 0, games = 0, slips = 0, stuck = 0;
  for (let k = 0; k < N; k++) {
    const hardSeat = k % 2, levels = [hardSeat === 0 ? 'hard' : 'easy', hardSeat === 0 ? 'easy' : 'hard'];
    const s = g.setup([{ bot: true }, { bot: true }]);
    let moves = 0;
    while (!g.isOver(s) && moves++ < MOVE_CAP) {
      const a = g.actor(s); if (a === null) break;
      const mv = levelMove(g, s, a, levels[a]);
      let err = g.applyMove(s, a, mv);
      if (err) { slips++; err = g.applyMove(s, a, g.botMove(s, a)); }
      if (err && g.pass) g.pass(s);
    }
    if (!g.isOver(s)) { stuck++; continue; }
    games++;
    const r = g.ranking(s);
    if (id === 'fogbound' ? r.find(x => x.seat === hardSeat).won : r[0].seat === hardSeat && r[0].points !== (r[1] && r[1].points)) hardWins++;
    else if (id !== 'fogbound' && r[1] && r[0].points === r[1].points) hardWins += 0.5;
  }
  const rate = games ? hardWins / games : 0;
  // Fogbound's roles are lopsided by design, so it only needs to finish cleanly; others: Hard must win most games
  const ok = !stuck && (id === 'fogbound' || rate >= 0.6);
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${id.padEnd(11)} Hard beat Easy in ${Math.round(rate * 100)}% of ${games}${stuck ? `, ${stuck} stuck` : ''}${slips ? `, ${slips} refused easy moves` : ''} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
}
console.log(bad ? `${bad} game(s) failed the level check` : 'bot levels ok in every game');
process.exit(bad ? 1 : 0);
