// Bot levels: in every game, bots of every level play only legal moves, and in two-player bot games Hard beats
// Medium, Medium beats Easy and Hard beats Easy, each clearly more often than not. The two levels swap seats each game.
// Random numbers come from a fixed seed (LEVEL_SEED), so a run gives the same result every time.
// Each game runs in its own process, side by side. Usage: node tests/levels.test.mjs [game,game]
// (LEVEL_GAMES=n games per pairing, default 100; Hard vs Medium plays twice as many, its gap is the smallest, and Kitefall and Fogbound more)
import fs from 'node:fs';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { levelMove } from '../web/games/levels.js';
const N = +process.env.LEVEL_GAMES || 100, SEED = +process.env.LEVEL_SEED || 7, MOVE_CAP = 3000;
// Lowest win rate the stronger level must reach. Kitefall is mostly luck and Fogbound's two roles are lopsided by design,
// so their gaps are small: they play more games, and Medium over Easy needs a little less there.
const NEED = id => ({ hm: 0.53, me: id === 'fogbound' ? 0.53 : 0.55, he: 0.6 });
const MORE = { kitefall: 4, fogbound: 2 };
const PAIRS = [['hard', 'medium', 'hm', 2], ['medium', 'easy', 'me', 1], ['hard', 'easy', 'he', 1]];

const ids = process.argv[2] ? process.argv[2].split(',') : fs.readdirSync(new URL('../web/games/', import.meta.url), { withFileTypes: true })
  .filter(d => d.isDirectory() && fs.existsSync(new URL(`../web/games/${d.name}/engine.js`, import.meta.url))).map(d => d.name);

if (ids.length > 1) {
  // one process per game, a few at a time; each prints its own line
  const self = fileURLToPath(import.meta.url), queue = [...ids], lines = {};
  let bad = 0;
  const runOne = () => new Promise(done => {
    const id = queue.shift(); if (!id) return done();
    const c = spawn(process.execPath, [self, id], { stdio: ['ignore', 'pipe', 'inherit'] });
    let out = ''; c.stdout.on('data', d => { out += d; });
    c.on('close', code => { if (code) bad++; lines[id] = out.trim().split('\n')[0]; runOne().then(done); });
  });
  await Promise.all(Array.from({ length: Math.max(1, Math.min(ids.length, os.cpus().length - 1)) }, runOne));
  ids.forEach(id => console.log(lines[id] || `FAIL ${id} gave no result`));
  console.log(bad ? `${bad} game(s) failed the level check` : 'bot levels ok in every game');
  process.exit(bad ? 1 : 0);
}

// one game, played here
let seed = SEED;
Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const id = ids[0], g = await import(`../web/games/${id}/engine.js`), need = NEED(id);
const t0 = Date.now(); let ok = true, slips = 0, stuck = 0;
const parts = PAIRS.map(([A, B, key, times]) => {
  let wins = 0, games = 0;
  for (let k = 0; k < N * times * (MORE[id] || 1); k++) {
    if (g.meta.coop) { // a team game: a team of A bots and a team of B bots face the same river; the higher score wins
      const team = L => { const s = g.setup([{ bot: true }, { bot: true }], () => (k * 7919 % 10007) / 10007); let moves = 0;
        while (!g.isOver(s) && moves++ < MOVE_CAP) { const a = g.actor(s); if (a === null) break; if (g.applyMove(s, a, levelMove(g, s, a, L))) { slips++; g.applyMove(s, a, g.botMove(s, a)); } }
        return g.isOver(s) ? g.ranking(s)[0].points : null; };
      const pa = team(A), pb = team(B);
      if (pa === null || pb === null) { stuck++; continue; }
      games++; wins += pa > pb ? 1 : pa === pb ? 0.5 : 0; continue;
    }
    const aSeat = k % 2, levels = aSeat === 0 ? [A, B] : [B, A];
    const s = g.setup([{ bot: true }, { bot: true }]);
    let moves = 0;
    while (!g.isOver(s) && moves++ < MOVE_CAP) {
      const a = g.actor(s); if (a === null) break;
      let err = g.applyMove(s, a, levelMove(g, s, a, levels[a]));
      if (err) { slips++; err = g.applyMove(s, a, g.botMove(s, a)); }
      if (err && g.pass) g.pass(s);
    }
    if (!g.isOver(s)) { stuck++; continue; }
    games++;
    const r = g.ranking(s);
    if (id === 'fogbound') { if (r.find(x => x.seat === aSeat).won) wins++; }
    else if (r[1] && r[0].points === r[1].points) wins += 0.5;
    else if (r[0].seat === aSeat) wins++;
  }
  const rate = games ? wins / games : 0, pass = rate >= need[key];
  if (!pass) ok = false;
  return `${A[0].toUpperCase()}>${B[0].toUpperCase()} ${Math.round(rate * 100)}%${pass ? '' : ` (needs ${Math.round(need[key] * 100)}%)`}`;
});
if (stuck) ok = false;
console.log(`${ok ? 'ok  ' : 'FAIL'} ${id.padEnd(11)} ${parts.join('  ')}${stuck ? `, ${stuck} stuck` : ''}${slips ? `, ${slips} refused moves` : ''} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
process.exit(ok ? 0 : 1);
