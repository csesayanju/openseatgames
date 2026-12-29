// The game review (web/analyse.js, web/games/redeal.js, server/src/record.js): a recorded game replays to exactly the same
// end in every game, dealing the hidden parts again never changes what a player can see, and the analysis makes sense.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { replay, analyse, story, choices, grade, accuracy, wins, actorsOf, GRADES } from '../web/analyse.js';
import { redeal, REDEALS } from '../web/games/redeal.js';
import { withDice, dice } from '../web/games/chance.js';
import { startRecord, record, unrecord, RECORD_SIZE } from '../server/src/record.js';
import { tryMove, botTurn } from '../server/src/guard.js';
import { levelMove } from '../web/games/levels.js';
import { reviewWords } from '../web/reviewwords.js';

const ids = fs.readdirSync(new URL('../web/games/', import.meta.url), { withFileTypes: true }).filter(d => d.isDirectory() && fs.existsSync(new URL(`../web/games/${d.name}/engine.js`, import.meta.url))).map(d => d.name);
const only = process.argv.slice(2), json = x => JSON.stringify(x), copy = x => JSON.parse(json(x));
assert.deepEqual(ids.slice().sort(), REDEALS.slice().sort(), 'every game has a rule in redeal.js');

const count = x => { const c = {}; json(x).split(/[^\w#'-]+/).forEach(w => { c[w] = (c[w] || 0) + 1; }); return c; };
for (const id of only.length ? only : ids) {
  const g = await import(`../web/games/${id}/engine.js`), n = Math.min(g.meta.maxPlayers, Math.max(g.meta.minPlayers, 3)), rnd = dice(7);
  // a game played the way the server plays it, bots of all levels, with a take-back on the way
  let s = g.setup(Array.from({ length: n }, () => ({ bot: true })), undefined, { quick: !!g.meta.quick }), rec = startRecord(s), changed = 0, seen = 0, k = 0;
  while (!g.isOver(s) && k++ < 3000) {
    const on = actorsOf(g, s), a = on[Math.floor(rnd() * on.length)], seed = 1 + Math.floor(rnd() * 4e9);
    if (k === 6) { const m = g.botMove(s, a), r = tryMove(g, s, a, m, seed), at = rec.moves.length; if (r.state) { rec = record(rec, a, m, r.used ? seed : 0, 900); rec = unrecord(rec, at); } }
    if (k % 7 === 0) for (const seat of [0, 1]) { // another deal of what this player can't see
      const c = structuredClone(s); redeal(id, c, seat, rnd);
      const v = g.view(c, seat), w = g.view(s, seat); seen++;
      assert.equal(json(v), json(w), `${id}: a new deal changed what seat ${seat} sees`);
      if (json(c) !== json(s)) changed++;
      if (id !== 'fogbound') { const x = structuredClone(c), y = structuredClone(s); for (const z of [x, y]) { delete z.seed; delete z.rng; delete z.rs; } if (!['farholm', 'railspan', 'tidemark'].includes(id)) assert.deepEqual(count(x), count(y), `${id}: cards were lost or made up`); }
      const open = structuredClone(s); redeal(id, open, null, rnd); assert.equal(json(g.view(open, seat)), json(w), `${id}: the open deal changed a hand`);
    }
    const t = botTurn(g, s, a, () => levelMove(g, s, a, ['easy', 'medium', 'hard'][a % 3]), seed);
    rec = record(rec, a, t.move, t.used ? seed : 0, 1500); s = t.state;
  }
  assert.ok(g.isOver(s), `${id} ended`);
  const got = copy(rec), states = replay(g, got);
  assert.equal(json(states[states.length - 1]), json(s), `${id}: the replay ends differently`);
  assert.ok(json(rec).length < RECORD_SIZE / 2, `${id}: the record is ${json(rec).length} characters`);
  if (!['ironvale', 'hopnight', 'steamreach', 'fogbound'].includes(id)) assert.ok(changed > 0 || seen === 0, `${id}: no new deal was any different`);

  const t = story(g, got), end = g.ranking(s), w = wins(end, n); assert.equal(t.moves, got.moves.length); if (t.held) assert.ok(t.held.every(x => x >= 0 && x <= 1));
  assert.ok(end[0].team || end.some(x => x.role) || Math.abs(w.reduce((a, b) => a + b, 0) - 1) < 1e-9, `${id}: one win to share`);
  let r = null, reports = 0; for await (const x of analyse(g, got, 0, { budget: 400 })) { r = x; reports++; if (x.done) break; }
  assert.ok(r && r.done && reports);
  for (const c of r.curve) { assert.ok(c.p.every(x => x >= 0 && x <= 1)); if (!end[0].team && !end.some(x => x.role)) assert.ok(Math.abs(c.p.reduce((a, b) => a + b, 0) - 1) < 1e-6, `${id}: win chances add up`); }
  for (const p of r.picks) { assert.equal(got.moves[p.k][0], 0); const x = grade(p); assert.ok(x === null || GRADES.includes(x)); assert.ok(g.describe(states[p.base], 0, got.moves[p.k][1]), `${id}: move ${p.k} has no words`); if (p.best) assert.ok(g.describe(states[p.base], 0, p.best)); }
  assert.ok(r.picks.length <= choices(g, got, states, 0).length);
  const acc = accuracy(r.picks); assert.ok(acc === null || (acc >= 0 && acc <= 100));
  console.log(`ok   ${id.padEnd(11)} ${String(got.moves.length).padStart(4)} moves, ${(json(rec).length / 1000).toFixed(0)}k, ${r.picks.length} choices`);
}

// Fogbound: the patrol's new deals put the smuggler anywhere the fog allows, and the smuggler's own knowledge stays
{
  const g = await import('../web/games/fogbound/engine.js'), s = g.setup([{ bot: true, side: 'smuggler' }, { bot: true }, { bot: true }], dice(3)), at = new Set();
  for (let i = 0; i < 200; i++) { const c = structuredClone(s); redeal('fogbound', c, 1, dice(i)); assert.ok(s.fog.includes(c.smuggler.at)); at.add(c.smuggler.at); const d = structuredClone(s); redeal('fogbound', d, 0, dice(i)); assert.equal(d.smuggler.at, s.smuggler.at); }
  assert.equal(at.size, s.fog.length);
}
// grades
const c = (lost, se = 0.01, o = {}) => ({ n: 30, lost, se, chance: 0.5, bestChance: 0.5 + lost, ...o });
assert.deepEqual([-0.1, 0, 0.03, 0.06, 0.12, 0.3].map(x => grade(c(x))), ['great', 'best', 'good', 'slip', 'mistake', 'blunder']);
assert.equal(grade(c(0.3, 0.3)), 'good', 'a loss lost in the noise is not a blunder'); assert.equal(grade(c(0.3, 0.01, { n: 3 })), null); assert.equal(grade(c(0.1, 0.01, { chance: 0.98 })), 'good');
assert.equal(accuracy([]), null); assert.equal(accuracy([{ top: true }]), 100); assert.equal(accuracy([{ top: true }, c(0.3)]), 50);
// a record that grows too long is dropped, and stays dropped
{ let r = startRecord({ a: 1 }); for (let i = 0; r && i < 1e6; i++) r = record(r, 0, { x: 'y'.repeat(5000) }, 0, 0); assert.equal(r, null); assert.equal(record(r, 0, {}, 0, 0), null); assert.equal(unrecord(startRecord({}), undefined), null); }
{ const real = Math.random; assert.throws(() => withDice(1, () => { throw new Error('x'); })); assert.equal(Math.random, real); assert.equal(withDice(5, () => Math.random()).result, withDice(5, () => Math.random()).result); }
// the words: the same keys in every look, no English in Bangla
{
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}:${typeof v}`])).sort(), en = keys(reviewWords(''));
  for (const l of ['desi', 'bangla']) assert.deepEqual(keys(reviewWords(l)), en, l);
  const all = o => Object.values(o).flatMap(v => (typeof v === 'function' ? [v(1, 2, 3)] : typeof v === 'object' ? all(v) : [v])); for (const x of all(reviewWords('bangla'))) assert.ok(!/[A-Za-z]{2,}/.test(x), x);
}
console.log('review.test: every game can be reviewed');
