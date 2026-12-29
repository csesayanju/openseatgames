// Game night: the evening's points, the plan, the running score, and the words in every look.
import fs from 'node:fs';
import { PRIZES, PLAN_MAX, cleanPlan, prizes, addGame, nightView } from '../server/src/night.js';
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', what); };
const pts = rk => prizes(rk).map(x => x.prize).join();
check(pts([{ seat: 2 }, { seat: 0 }, { seat: 1 }, { seat: 3 }, { seat: 4 }]) === '5,3,2,1,1', 'five players: 5, 3, 2, 1, 1');
check(pts([{ seat: 0, won: true }, { seat: 1, won: true }, { seat: 2, won: false }]) === '5,5,2', 'a shared win gives both the full points');
check(pts([{ seat: 0, won: true, role: 'a' }, { seat: 1, won: false, role: 'b' }, { seat: 2, won: false, role: 'b' }]) === '5,1,1', 'a side that lost has no order in it');
check(pts([{ seat: 0, won: true, role: 'b' }, { seat: 1, won: true, role: 'b' }, { seat: 2, won: false, role: 'a' }]) === '5,5,1', 'a side that won gets the full points each');
check(pts([{ seat: 0, team: true, won: true }, { seat: 1, team: true, won: true }]) === '3,3' && pts([{ seat: 0, team: true, won: false }]) === '1', 'everybody together: 3 for a win, 1 for a loss');
check(pts([]) === '', 'no ranking, no points');
const games = { a: 1, b: 1 };
check(cleanPlan(['a', 'x', 'constructor', 5, 'b', 'a'], games).join() === 'a,b,a' && !cleanPlan('a', games).length && !cleanPlan(undefined, games).length, 'only known games are planned');
check(cleanPlan(Array(50).fill('a'), games).length === PLAN_MAX, 'the plan has a limit');

const P = (n, bot) => ({ pid: 'secret-' + n, name: n, bot }), A = P('Asha'), B = P('Bilal'), R = P('Bolt', true), C = P('Chitra');
const r = { night: { plan: ['b'], done: [] }, seats: [A, B, R] };
addGame(r.night, 'a', [{ seat: 0 }, { seat: 1 }, { seat: 2 }], r.seats);
r.seats = [C, A, B]; // Bolt left, Chitra came late, seats moved
addGame(r.night, 'b', [{ seat: 2 }, { seat: 0 }, { seat: 1 }], r.seats);
const v = nightView(r), row = n => v.rows.find(x => x.name === n);
check(v.done.join() === 'a,b' && v.plan.join() === 'b', 'games played and games to come');
check(row('Asha').total === 7 && row('Bilal').total === 8 && row('Chitra').total === 3 && row('Bolt').total === 2, 'the score follows the person, not the seat');
check(row('Chitra').got.join('|') === '|3' && row('Bolt').got.join('|') === '2|' && row('Bolt').seat === -1 && row('Asha').seat === 1, 'late comers and people who left');
check(v.rows[0].name === 'Bilal' && v.rows.map(x => x.place).join() === '1,2,3,4', 'the leader is first');
check(!JSON.stringify(v).includes('secret'), 'no player ids are sent');
const tie = { night: { plan: [], done: [] }, seats: [A, B] };
addGame(tie.night, 'a', [{ seat: 0 }, { seat: 1 }], tie.seats); addGame(tie.night, 'a', [{ seat: 1 }, { seat: 0 }], tie.seats);
check(nightView(tie).rows.every(x => x.place === 1), 'level on points and wins: the evening is shared');
check(nightView({ seats: [] }) === null, 'an ordinary table has no evening');

const src = fs.readFileSync(new URL('../web/night.js', import.meta.url), 'utf8');
const W = new Function(`return ${src.slice(src.indexOf('const WORDS = ') + 14, src.indexOf('\n};') + 2)}`)(), keys = Object.keys(W['']);
for (const l of ['desi', 'bangla']) check(keys.join() === Object.keys(W[l]).join() && keys.every(k => typeof W[l][k] === typeof W[''][k]), `every line is there in ${l}`);
check(['', 'desi', 'bangla'].every(l => PRIZES.slice(0, 3).every(p => W[l].rule.includes(String(p)))), 'the rule on the page names the points the server gives');
console.log(bad ? `\n${bad} failed` : '\nGame night holds up'); process.exit(bad ? 1 : 0);
