// Taking back a move (server/src/undo.js): in every game, a move that can be taken back must have shown the mover
// nothing: the engine used no chance, and the parts of the state this seat cannot see are the same before and after
// (hiddenIn). Dice, draws and searches never qualify.
import fs from 'node:fs';
import { quiet, watchChance, keep, hiddenIn, UNDO_MAX, UNDO_SIZE } from '../server/src/undo.js';
const SEC = Number(process.argv[2]) || 0.8, dir = new URL('../web/games/', import.meta.url), copy = x => JSON.parse(JSON.stringify(x));
let failed = 0; const check = (ok, what) => { if (!ok) { failed++; console.log('FAIL ' + what); } };
// the pieces
check(hiddenIn({ a: 1, deck: [3, 4] }, { a: 1 }).length > 0 && !hiddenIn({ a: 1 }, { a: 1 }).length, 'hiddenIn finds what a view leaves out');
{ const real = Math.random; const x = watchChance(() => Math.random()), y = watchChance(() => 1); check(x.used && !y.used && Math.random === real, 'watchChance notices chance and puts Math.random back'); try { watchChance(() => { throw new Error('x'); }); } catch { /* expected */ } check(Math.random === real, 'watchChance puts Math.random back after a crash'); }
{ let l = []; for (let i = 0; i < 40; i++) l = keep(l, { seat: 0, state: { i } }); check(l.length === UNDO_MAX && l.at(-1).state.i === 39, 'keep holds the newest few'); l = []; for (let i = 0; i < 9; i++) l = keep(l, { seat: 0, state: 'x'.repeat(50e3) }); check(JSON.stringify(l).length <= UNDO_SIZE * 1.1, 'keep holds a limited size'); }
// kinds of move that must never (or must at least sometimes) be undoable
const NEVER = { farholm: ['roll', 'buy', 'gale'], deedham: ['roll'], marchmoor: ['attack'], railspan: ['open', 'deck', 'tickets'], emberdeep: ['dig', 'peek'], fogbound: ['patrol'], tilewick: ['put'] };
const MUST = { farholm: ['road', 'end'], deedham: ['build'], marchmoor: ['place'], railspan: ['claim'], emberdeep: ['haul'], ironvale: [], steamreach: [], glasshouse: [], fogbound: ['sail'], loomhall: [], footlight: [], masterhall: [], shoalhold: [], pollbury: [], kitefall: [] };
for (const id of fs.readdirSync(dir).filter(d => fs.existsSync(new URL(`${d}/engine.js`, dir)))) {
  const G = await import(new URL(`${id}/engine.js`, dir)), t0 = Date.now(), n = Math.min(3, G.meta.maxPlayers), by = {};
  while (Date.now() - t0 < SEC * 1000) {
    let s = G.setup(Array.from({ length: n }, () => ({ bot: true })));
    for (let k = 0; k < 1500 && !G.isOver(s) && Date.now() - t0 < SEC * 3000; k++) {
      const i = G.actors ? G.actors(s)[0] : G.actor(s), m = G.botMove(s, i), before = copy(s), next = copy(s);
      const { result: err, used } = watchChance(() => G.applyMove(next, i, copy(m))); if (err) break;
      const dry = id === 'railspan' && m.k === 'open' && !before.deck.length && !before.discard.length; // no card left to turn over: nothing new to see
      const ok = !dry && !used && quiet(G, before, next, i, m), b = by[m.k || '?'] || (by[m.k || '?'] = [0, 0]); b[1]++; if (ok) b[0]++;
      check(!ok || !G.isOver(next), `${id}: the last move of a game stays`);
      s = next;
    }
  }
  for (const k of NEVER[id] || []) check(!by[k] || !by[k][0], `${id} ${k}: tells you something, so it stays`);
  if (MUST[id]) check(Object.values(by).some(b => b[0]), `${id}: some moves can be taken back`);
  for (const k of MUST[id] || []) check(!by[k] || by[k][0] > 0, `${id} ${k}: can be taken back`);
  if (G.undo) check(Object.keys(G.undo).every(k => k === 'never' || k === 'ignore'), `${id}: undo settings`);
  console.log(`ok   ${id.padEnd(11)} ${Object.entries(by).map(([k, [a, b]]) => `${k} ${a}/${b}`).join(' · ')}`);
}
console.log(failed ? `${failed} failed` : 'only quiet moves can be taken back'); process.exit(failed ? 1 : 0);
