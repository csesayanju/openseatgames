// Your first game of a title: one gentle bot (two where a game needs three) and the short version. Somebody who plays a
// sensible move half the time and a rather random one the other half must win about half of them or more (the bots'
// slips are set by game in web/games/levels.js). And a round against bots must not drag (botPause in server/src/turns.js).
// The random numbers come from a fixed seed. Each game runs in its own process. Usage: node tests/first.test.mjs [game,game]
import fs from 'node:fs';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { levelMove, FIRST } from '../web/games/levels.js';
import { botPause } from '../server/src/turns.js';
const LEAST = id => ({ floodward: 0.25, hopnight: 0.33, glimpse: 0.33 }[id] || 0.42), MOST = 0.85; // a team game against a hard river; three at the table

const ids = process.argv[2] ? process.argv[2].split(',') : fs.readdirSync(new URL('../web/games/', import.meta.url), { withFileTypes: true })
  .filter(d => d.isDirectory() && fs.existsSync(new URL(`../web/games/${d.name}/engine.js`, import.meta.url))).map(d => d.name);
if (ids.length > 1) {
  let bad = 0;
  const pace = Array.from({ length: 12 }, (_, k) => botPause(900, { solo: true, again: k > 0, run: k })), sum = pace.reduce((a, b) => a + b, 0);
  const slow = botPause(900, { run: 9 }) === 900 && botPause(900, { run: 9, again: true }) === 540; // with friends at the table: as ever
  console.log(pace[0] === 900 && pace.every(x => x >= 180) && sum < 4500 && slow ? `ok   twelve bot moves in a row take ${(sum / 1000).toFixed(1)}s` : (bad++, `FAIL bot pace ${pace} ${slow}`));
  const self = fileURLToPath(import.meta.url), queue = [...ids];
  const one = () => new Promise(done => { const id = queue.shift(); if (!id) return done(); const c = spawn(process.execPath, [self, id], { stdio: ['ignore', 'inherit', 'inherit'] }); c.on('close', code => { if (code) bad++; one().then(done); }); });
  await Promise.all(Array.from({ length: Math.max(1, Math.min(ids.length, os.cpus().length - 1)) }, one));
  console.log(bad ? `${bad} problem(s) with first games` : 'first games ok in every game'); process.exit(bad ? 1 : 0);
}

let seed = 11;
Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const id = ids[0], g = await import(`../web/games/${id}/engine.js`), n = Math.max(2, g.meta.minPlayers), N = 100;
const beginner = (s, a) => { const r = Math.random() < 0.5 ? null : g.rankMoves(s, a, Math.random, 'easy'); return r && r.length ? r[Math.floor(Math.random() * Math.ceil(r.length * 0.7))].m : levelMove(g, s, a, 'easy'); };
let wins = 0, refused = 0, stuck = 0;
for (let k = 0; k < N; k++) {
  const me = k % n, s = g.setup(Array.from({ length: n }, () => ({ bot: true })), undefined, { quick: !!g.meta.quick }); let moves = 0;
  while (!g.isOver(s) && moves++ < 4000) {
    const a = g.actor(s); if (a === null) break;
    if (g.applyMove(s, a, a === me ? beginner(s, a) : levelMove(g, s, a, FIRST))) { refused++; if (g.applyMove(s, a, g.botMove(s, a)) && g.pass) g.pass(s); }
  }
  if (!g.isOver(s)) { stuck++; continue; }
  const r = g.ranking(s), mine = r.find(x => x.seat === me);
  if (r.some(x => x.won !== undefined)) wins += mine.won ? 1 : 0;
  else { const top = r.filter(x => x.points === r[0].points); wins += top.includes(mine) ? 1 / top.length : 0; }
}
const rate = wins / N, ok = rate >= LEAST(id) && rate <= MOST && !stuck;
console.log(`${ok ? 'ok  ' : 'FAIL'} ${id.padEnd(11)} a beginner wins ${Math.round(rate * 100)}% of first games${stuck ? `, ${stuck} stuck` : ''}${refused ? `, ${refused} refused moves` : ''}`);
process.exit(ok ? 0 : 1);
