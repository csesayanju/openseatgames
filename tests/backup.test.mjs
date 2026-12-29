// Backup and restore (server/src/backup.js) on Node's own SQLite: save, lose everything, put it back, twice.
import { register } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
const stub = 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }';
register('data:text/javascript,' + encodeURIComponent(`
  export async function resolve(spec, ctx, next) {
    return spec === 'cloudflare:workers' ? { url: 'data:text/javascript,' + ${JSON.stringify(encodeURIComponent(stub))}, shortCircuit: true } : next(spec, ctx);
  }`));
const { Stats } = await import('../server/src/stats.js');
const { TABLES, readBoards, putBoards } = await import('../server/src/backup.js');
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', what); };
function store() {
  const db = new DatabaseSync(':memory:');
  const s = new Stats({ storage: { sql: { exec(sql, ...args) {
    if (!args.length && sql.includes(';')) { db.exec(sql); return { toArray: () => [] }; }
    const st = db.prepare(sql), rows = /^\s*(SELECT|WITH)/i.test(sql) ? st.all(...args) : (st.run(...args.map(x => (x === undefined ? null : x))), []); return { toArray: () => rows };
  } } } }, {});
  const call = async (path, body) => { const r = await s.fetch(new Request('https://stats' + path, body ? { method: 'POST', body: JSON.stringify(body) } : undefined)); return { status: r.status, body: await r.json().catch(() => null) }; };
  return { db, call };
}
const save = async a => { const out = {}; for (const part of Object.keys(TABLES)) { const t = out[part] = { cols: [], rows: [], pages: 0 }; let after = 0; while (after !== null) { const p = (await a.call(`/backup?part=${part}&after=${after}`)).body; t.cols = p.cols; t.rows.push(...p.rows); t.pages++; after = p.next; } } return out; };
const load = async (b, file) => { let added = 0, same = 0; for (const [part, t] of Object.entries(file)) for (let i = 0; i < t.rows.length; i += 400) { const r = (await b.call('/backup', { part, cols: t.cols, rows: t.rows.slice(i, i + 400) })).body; added += r.added; same += r.same; } return { added, same }; };

const a = store(), did = k => 'device0000000000' + k;
for (let k = 0; k < 5; k++) {
  await a.call('/hit', { did: did(k), page: '/', src: 'wa', browser: 'Chrome', os: 'Android', kind: 'Phone', city: "O'Brien; DROP TABLE hits" });
  await a.call('/open', { sid: 'sid' + k, did: did(k), game: 'tidemark', code: 'ABCD', seated: true, status: 'lobby' });
  await a.call('/ev', { did: did(k), ev: 'move', game: 'tidemark' });
}
await a.call('/close', { sid: 'sid0', seated: true, status: 'over' });
await a.call('/game', { code: 'ABCD', game: 'tidemark', humans: 4, bots: 0 }); await a.call('/game', { code: 'ABCD', end: true, moves: 77 });
await a.call('/err', { src: 'browser', kind: 'error', game: '', msg: 'oops' });
await a.call('/problem', { game: 'tidemark', text: 'It broke', info: '{}', state: 'x'.repeat(100000) });
await a.call('/social', { op: 'save', text: 'Come and play', title: 'Hello' });
const ins = a.db.prepare('INSERT INTO hits(ts, did, page) VALUES(?, ?, ?)'); for (let k = 0; k < 4500; k++) ins.run(Date.now() - k, did(1), '/p' + k);
const file = await save(a), dump = async x => JSON.stringify(Object.fromEntries(Object.entries(await save(x)).map(([k, t]) => [k, t.rows.map(r => JSON.stringify(r)).sort()])));
check(Object.values(file).every(t => t.rows.length), 'a backup has rows from every table');
check(file.hits.rows.length === 4505 && file.hits.pages === 3, `big tables come in pages (${file.hits.pages})`);
const tables = a.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(x => x.name).filter(n => !n.startsWith('sqlite_'));
check(tables.every(t => TABLES[t]), 'no stats table is left out of the backup');
check(tables.every(t => a.db.prepare(`PRAGMA table_info(${t})`).all().every(c => c.name === 'id' || TABLES[t].cols.includes(c.name))), 'no column is left out of the backup');

const b = store(), first = await load(b, file), total = Object.values(file).reduce((n, t) => n + t.rows.length, 0);
check(first.added === total && first.same === 0, `everything goes back into an empty store (${first.added} rows)`);
check(await dump(a) === await dump(b), 'the restored store is the same as the first');
const again = await load(b, file); check(again.added === 0 && again.same === total, 'restoring twice adds nothing');
await b.call('/hit', { did: did(0), page: '/new' }); const v = () => b.db.prepare('SELECT visits FROM devices WHERE did = ?').get(did(0)).visits;
const was = v(); await load(b, file); check(v() === was && was === 2, 'a restore never overwrites newer counts');
const c = store(); await c.call('/social', { op: 'save', text: 'Newer post', title: 'New' }); await load(c, { posts: file.posts });
check((await c.call('/social')).body.posts.length === 2, "old posts come back next to new ones that took their number");
for (const x of [{ part: 'sqlite_master', cols: ['name'], rows: [] }, { part: 'hits', cols: ['nope'], rows: [[1]] }, { part: 'constructor', cols: [], rows: [] }, { part: 'hits', cols: ['ts', 'did', 'page'], rows: 'x' }, { part: 'hits', cols: ['ts', 'did', 'page'], rows: Array(501).fill([1, 'a', 'b']) }])
  check((await b.call('/backup', x)).status === 400, `refused: ${JSON.stringify(x).slice(0, 60)}`);

const kv = o => { const m = new Map(Object.entries(o)); return { m, get: async k => m.get(k), put: async (k, x) => { m.set(k, x); }, list: async ({ prefix }) => new Map([...m].filter(([k]) => k.startsWith(prefix))) }; };
const T1 = 'a'.repeat(20), T2 = 'b'.repeat(20), one = kv({ 'wk:w10': { [T1]: { name: 'Asha', score: 50, ts: 1, hidden: true }, [T2]: { name: 'Ravi', score: 40, ts: 2 } }, 'wk:w3': { [T1]: { name: 'Old', score: 1, ts: 1 } }, 'r:ABCD': {} });
const boards = await readBoards(one); check(Object.keys(boards).sort().join() === 'w10,w3', 'boards are read, open tables are not');
const two = kv({ 'wk:w10': { [T2]: { name: 'Ravi', score: 90, ts: 5 } } }), r = await putBoards(two, boards, ['w10', 'w9']);
const w = two.m.get('wk:w10'); check(r.added === 1 && w[T1].score === 50 && w[T1].hidden && w[T2].score === 90, 'a lost score comes back (still hidden), a better one stays');
check(!two.m.has('wk:w3'), 'boards that are no longer kept stay away');
check((await putBoards(kv({}), { w10: { bad: { score: 1 }, [T1]: { name: 5, score: 'x' } } }, ['w10'])).added === 0, 'broken board entries are skipped');
console.log(bad ? `\n${bad} check(s) failed` : '\nOK backup'); process.exit(bad ? 1 : 0);
