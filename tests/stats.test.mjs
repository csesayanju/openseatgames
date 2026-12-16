// Stats saving mode (server/src/stats.js): near the daily limit, page visits and then funnel steps stop being
// recorded, while table sessions, games and problems are kept. Runs the real Stats object on Node's own SQLite.
import { register } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

// 'cloudflare:workers' only exists inside the Worker: give Node a stand-in DurableObject
const stub = 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }';
register('data:text/javascript,' + encodeURIComponent(`
  export async function resolve(spec, ctx, next) {
    return spec === 'cloudflare:workers' ? { url: 'data:text/javascript,' + ${JSON.stringify(encodeURIComponent(stub))}, shortCircuit: true } : next(spec, ctx);
  }`));
const { Stats, CHECK_MS } = await import('../server/src/stats.js');

let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', what); };
// ctx.storage.sql.exec(sql, ...args).toArray(), as in a Durable Object
function fakeCtx() {
  const db = new DatabaseSync(':memory:');
  return { storage: { sql: { exec(sql, ...args) {
    if (!args.length && sql.includes(';')) { db.exec(sql); return { toArray: () => [] }; }
    args = args.map(x => x === undefined ? null : x);
    const st = db.prepare(sql), rows = /^\s*(SELECT|WITH)/i.test(sql) ? st.all(...args) : (st.run(...args), []);
    return { toArray: () => rows };
  } } }, db };
}

const DAY = 86400e3;
let now = Math.floor(Date.UTC(2026, 11, 16) / DAY) * DAY + 3600e3; // 01:00 UTC
Date.now = () => now;
const ctx = fakeCtx();
const s = new Stats(ctx, { STATS_SAVE_AT: '3' }); // 3% here instead of 60%: 3,000 estimated rows
const did = 'abcdefghijklmnop1234';
const post = (p, b) => s.fetch(new Request('https://stats/' + p, { method: 'POST', body: JSON.stringify(b) }));
const count = t => ctx.db.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n;
const write = async () => {
  await post('hit', { did, page: 'home' });
  await post('ev', { did, ev: 'create', game: 'glasshouse' });
  await post('open', { did, sid: 's' + now, game: 'glasshouse', code: 'ABCD', seated: 1 });
  await post('close', { sid: 's' + now, seated: 1 });
  await post('game', { code: 'ABCD', game: 'glasshouse', humans: 1, bots: 1 });
  await post('err', { src: 'server', kind: 'test', msg: 'x' });
};
const counts = () => ['hits', 'events', 'sessions', 'games', 'errors'].map(count);
const grew = (a, b) => b.map((n, i) => n > a[i]);
const fill = rows => { // add today's finished games until the estimate passes `rows` rows written
  const ins = ctx.db.prepare('INSERT INTO games(code, game, start, end, humans, bots, moves) VALUES(?, ?, ?, ?, 1, 1, ?)');
  while (s.usage(now).rows < rows) ins.run('ZZZZ', 'glasshouse', now, now, 100);
};

let a = counts(); await write(); let b = counts();
check(grew(a, b).every(Boolean), 'below the threshold every kind of stat is written');
check(!s.report(now).usage.saving, 'admin page: not saving');

fill(3100); now += CHECK_MS;
a = counts(); await write(); b = counts();
check(!grew(a, b)[0] && grew(a, b).slice(1).every(Boolean), 'past 3%: page visits skipped; funnel steps, sessions, games and problems kept');
let u = s.report(now).usage;
check(u.saving && u.skipping.join() === 'visits' && u.skipped.visits === 1 && u.savingSince, 'admin page: saving, skipping visits');

fill(4100); now += 60e3;
a = counts(); await write(); b = counts();
check(grew(a, b)[1], 'the estimate is cached: not re-read within 5 minutes');
now += CHECK_MS;
a = counts(); await write(); b = counts();
check(!grew(a, b)[0] && !grew(a, b)[1] && grew(a, b).slice(2).every(Boolean), 'past 4% (a third more): funnel steps skipped too; sessions, games and problems kept');
u = s.report(now).usage;
check(u.skipping.join() === 'visits,funnel steps' && u.skipped.steps === 1, 'admin page: skipping visits and funnel steps');

now = Math.floor(now / DAY) * DAY + DAY + 60e3; // next UTC day: today's estimate starts from zero
a = counts(); await write(); b = counts();
check(grew(a, b).every(Boolean) && !s.report(now).usage.saving, 'at 00:00 UTC saving mode ends');

check(new Stats(fakeCtx(), {}).saveAt === 60, 'the threshold is 60% without STATS_SAVE_AT');
process.exit(bad ? 1 : 0);
