// The score sheet (web/scores.js): in every game, for every table size and version, the rows add up to the final score,
// whoever looks at it; every row has a name in the three looks; every game has a sheet (Fogbound has no points).
// Usage: node tests/scores.test.mjs [seconds per game]
import fs from 'node:fs';
import { SHEETS, WORDS, scoreSheet, rowName } from '../web/scores.js';
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SEC = Number(process.argv[2]) || 1.2, dir = new URL('../web/games/', import.meta.url);
let failed = 0; const check = (ok, what) => { if (!ok) { failed++; if (failed < 30) console.log('FAIL ' + what); } };
for (const id of fs.readdirSync(dir).filter(d => fs.existsSync(new URL(`${d}/engine.js`, dir)))) {
  if (id === 'fogbound') { check(!SHEETS[id], 'fogbound is won or lost, not scored'); continue; }
  check(!!SHEETS[id] && !!WORDS[id], `${id} has a score sheet`); if (!SHEETS[id]) continue;
  const G = await import(new URL(`${id}/engine.js`, dir)), t0 = Date.now(), seen = new Set(); let games = 0;
  const sizes = Array.from({ length: G.meta.maxPlayers - G.meta.minPlayers + 1 }, (_, i) => G.meta.minPlayers + i);
  for (let g = 0; g < sizes.length * 2 || Date.now() - t0 < SEC * 1000; g++) {
    if (Date.now() - t0 > SEC * 12000) break;
    const n = sizes[g % sizes.length], quick = !!G.meta.quick && g % 3 !== 0, s = G.setup(Array.from({ length: n }, () => ({ bot: true })), seeded(g + 1), { quick });
    let k = 0; while (!G.isOver(s) && k++ < 4000) { const i = G.actors ? G.actors(s)[0] : G.actor(s); if (G.applyMove(s, i, G.botMove(s, i, seeded(g * 5000 + k)))) break; }
    if (!G.isOver(s)) continue;
    games++;
    for (const you of [null, 0, n - 1]) {
      const v = JSON.parse(JSON.stringify(G.view(s, you))), sheet = scoreSheet(id, v, G, G.ranking(s));
      check(!!sheet, `${id} ${n}p${quick ? ' quick' : ''}: the rows add up (seat ${you}): ${JSON.stringify(sheet ? '' : (() => { try { return SHEETS[id](v, G).concat([['score', G.ranking(s).map(x => [x.seat, x.points])]]); } catch (e) { return String(e); } })()).slice(0, 400)}`);
      if (sheet) sheet.rows.forEach(r => seen.add(r.key));
    }
  }
  check(games > 0, `${id}: finished a game`);
  for (const key of seen) for (const look of ['', 'desi', 'bangla']) check(!!WORDS[id][key] && !!rowName(id, key, 1, look), `${id}: ${key} has a name in ${look || 'English'}`);
  for (const [key, w] of Object.entries(WORDS[id])) check(w.length === 3 && w.every(Boolean) && /[\u0980-\u09ff]/.test(w[2]) && !/[a-z]/i.test(w[2]), `${id}: ${key} in Bangla`);
  console.log(`ok   ${id.padEnd(11)} ${String(games).padStart(4)} games, rows seen: ${[...seen].join(' ')}${Object.keys(WORDS[id]).filter(x => !seen.has(x)).length ? ` (never: ${Object.keys(WORDS[id]).filter(x => !seen.has(x))})` : ''}`);
}
console.log(failed ? `${failed} failed` : 'every score sheet adds up'); process.exit(failed ? 1 : 0);
