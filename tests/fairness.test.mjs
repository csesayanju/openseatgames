// Fairness: with Medium bots in every seat (identical Hard bots shadow each other and skew seats), no seat may win much more often than its fair share, and bots
// must never make a move the rules refuse. Every game, every player count.
// Usage: node tests/fairness.test.mjs [game,game]  (FAIR_GAMES=n games per player count, default 600, and at most
// FAIR_SECONDS per player count, default 3; fewer games simply widen the allowed spread)
import fs from 'node:fs';
import { levelMove } from '../web/games/levels.js';
const N = +process.env.FAIR_GAMES || 600, BUDGET = (+process.env.FAIR_SECONDS || 3) * 1000, MOVE_CAP = 5000;
const ids = process.argv[2] ? process.argv[2].split(',') : fs.readdirSync(new URL('../web/games/', import.meta.url), { withFileTypes: true })
  .filter(d => d.isDirectory() && fs.existsSync(new URL(`../web/games/${d.name}/engine.js`, import.meta.url))).map(d => d.name);
let bad = 0;
for (const id of ids) {
  const g = await import(`../web/games/${id}/engine.js`);
  // a lopsided share in a short sample may be luck (there are some 130 of them in a run): a fresh one, four times as long, decides
  const check = (quick, n, more = 1) => {
    const t0 = Date.now(), wins = Array(n).fill(0); let refused = 0, stuck = 0, first = '';
    let played = 0;
    for (let k = 0; k < N * more && (k < 60 * more || Date.now() - t0 < BUDGET * more); k++) {
      played++;
      const s = g.setup(Array.from({ length: n }, () => ({ bot: true })), undefined, { quick });
      let moves = 0;
      while (!g.isOver(s) && moves++ < MOVE_CAP) {
        const a = g.actor(s); if (a === null) break;
        let mv = levelMove(g, s, a, 'medium'), err = g.applyMove(s, a, mv);
        if (err) { mv = g.botMove(s, a); err = g.applyMove(s, a, mv); } // a weaker pick may be refused; the best move never may
        // no legal move at all (e.g. Glasshouse with an empty bank and a full reserve) is a fair pass, not a bot bug
        if (err && typeof g.rankMoves === 'function' && !g.rankMoves(s, a).length) { if (g.pass) g.pass(s); else break; continue; }
        if (err) { refused++; if (!first) first = `${JSON.stringify(mv)}: ${err}`; if (g.pass) g.pass(s); else break; }
      }
      if (!g.isOver(s)) { stuck++; continue; }
      const r = g.ranking(s), same = x => JSON.stringify({ ...x, seat: 0 }) === JSON.stringify({ ...r[0], seat: 0 }), top = r.filter(same); // ties broken by the game's own tiebreaks
      if (id === 'fogbound') { if (s.winner === 'smuggler') wins[0]++; continue; } // a role game: count smuggler wins
      top.forEach(x => { wins[x.seat] += 1 / top.length; });
    }
    const done = played - stuck, share = wins.map(w => w / Math.max(1, done)), fair = 1 / n;
    // allowed spread: 3.5 standard errors around a fair share, plus 3 points of slack
    const tol = 3.5 * Math.sqrt(fair * (1 - fair) / Math.max(1, done)) + 0.03;
    // Fogbound: Medium bots hide the smuggler less well; side balance itself is checked with Hard bots in fogbound.test
    const worst = id === 'fogbound' ? (share[0] < 0.15 || share[0] > 0.85 ? 1 : 0) : Math.max(...share.map(x => Math.abs(x - fair)));
    const ok = !refused && !stuck && worst <= tol;
    if (!ok && more === 1 && !refused && !stuck) { console.log(`again ${id} ${n}p${quick ? ' quick' : ''}: ${share.map(x => `${Math.round(x * 100)}%`).join(' ')} in ${done} games`); return check(quick, n, 4); }
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${id.padEnd(11)} ${n}p${quick ? ' quick' : ''}  ${id === 'fogbound' ? `smuggler wins ${Math.round(share[0] * 100)}%` : share.map(x => `${Math.round(x * 100)}%`).join(' ')}`
      + `${refused ? `  ${refused} refused bot moves (${first})` : ''}${stuck ? `  ${stuck} stuck` : ''}  (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  };
  for (const quick of g.meta.quick ? [false, true] : [false]) for (let n = g.meta.minPlayers; n <= g.meta.maxPlayers; n++) check(quick, n);
}
console.log(bad ? `${bad} check(s) failed` : 'every seat gets a fair chance, and bots only make legal moves');
process.exit(bad ? 1 : 0);
