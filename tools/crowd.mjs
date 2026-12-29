// Crowd test: many phones on one Wi-Fi (one internet address), at tables of four, against a game server.
//   node tools/crowd.mjs --phones 50 [--secs 25] [--think 4000,10000] [--base http://127.0.0.1:8787]
//   node tools/crowd.mjs --live --phones 50      the real server: seats and emojis only, no game is started and no
//                                                device id is sent, so nothing reaches the stats; tables are closed
// The phones open the home page, sit down together, play suggested moves, all lose the Wi-Fi once and come back.
// It prints what was refused and how long the waits were, and exits 1 when anything was refused or lost.
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const LIVE = process.argv.includes('--live'), N = +arg('phones', 50), SECS = +arg('secs', LIVE ? 15 : 25), [T0, T1] = arg('think', '4000,10000').split(',').map(Number);
const BASE = LIVE ? 'https://open-seat-games.open-seat-games-server.workers.dev' : arg('base', 'http://127.0.0.1:8787');
if (LIVE && N > 200) { console.log('At most 200 phones on the real server.'); process.exit(1); }
const ORIGIN = LIVE ? 'https://csesayanju.github.io' : 'http://localhost:8000', UA = 'Mozilla/5.0 (Linux; Android 14) Chrome/140 Mobile';
const GAMES = ['hopnight', 'dawnchalk', 'glimpse', 'tilewick', 'masterhall', 'kitefall', 'tidemark', 'loomhall'], SIZE = 4;
const nap = ms => new Promise(r => setTimeout(r, ms)), rnd = (a, b) => a + Math.random() * (b - a);
const id = n => Array.from({ length: n }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('');
const T = {}, bad = {}, note = (k, ms) => (T[k] || (T[k] = [])).push(ms), fail = k => { bad[k] = (bad[k] || 0) + 1; };
let bytes = 0, moves = 0;

async function call(k, path, body) {
  const t = performance.now();
  try {
    const r = await fetch(BASE + path, { method: body ? 'POST' : 'GET', headers: { Origin: ORIGIN, 'User-Agent': UA, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000) });
    const b = await r.json(); note(k, performance.now() - t);
    if (!r.ok || r.status === 202) { fail(`${k}: ${r.status}`); return null; }
    return b;
  } catch (e) { fail(`${k}: ${e.name}`); return null; }
}

class Phone {
  constructor(i) { this.i = i; this.pid = id(20); this.did = id(24); this.snap = null; this.sent = 0; this.on = true; }
  home() { return Promise.all([call('home page', '/api/rooms'), call('home page', '/api/weekly'), LIVE ? 0 : call('visit counted', '/api/hit', { did: this.did, page: '/' })]); }
  /** Connects, trying again like the real site does (0.8 s, 1.6 s, ...). True once the table has answered. */
  async join(kind) {
    const t = performance.now();
    for (let n = 0; n < 5 && this.on; n++) { if (await this.connect()) { note(kind, performance.now() - t); return true; } fail(`${kind}: refused, tried again`); await nap(800 * 2 ** n); }
    fail(`${kind}: gave up`); return false;
  }
  connect() {
    return new Promise(done => {
      let ok = false; const ws = this.ws = new WebSocket(`${BASE.replace('http', 'ws')}/api/rooms/${this.code}/ws?pid=${this.pid}&name=Phone${this.i}${LIVE ? '' : '&did=' + this.did}`, { headers: { Origin: ORIGIN } });
      const timer = setTimeout(() => { done(false); try { ws.close(); } catch { /* closed */ } }, 15000);
      ws.onmessage = ev => { bytes += ev.data.length; const m = JSON.parse(ev.data); if (!ok) { ok = true; clearTimeout(timer); done(true); } this.got(m); };
      ws.onerror = ws.onclose = () => { clearTimeout(timer); done(false); };
    });
  }
  send(m) { try { this.ws.send(JSON.stringify(m)); } catch { /* closing */ } }
  got(m) {
    if (m.t === 'react' && this.wave && m.seat === this.snap.room.you) { note('emoji shown', performance.now() - this.wave); this.wave = 0; }
    if (m.t === 'error' && this.asked) { this.asked = 0; this.refused = (this.refused || 0) + 1; this.think(); }
    if (m.t !== 'state') return;
    this.snap = m; const r = m.room;
    if (this.asked && r.last && r.last.seat === r.you && r.last.n > this.lastN) { note('move shown', performance.now() - this.asked); this.asked = 0; moves++; }
    this.think();
  }
  think() {
    if (this.timer || this.asked || LIVE) return;
    this.timer = setTimeout(() => {
      this.timer = 0; const s = this.snap; if (!s || !this.on || s.room.status !== 'playing' || !s.hints || !s.hints.length || this.ws.readyState !== 1) return;
      const h = s.hints[(this.refused || 0) % s.hints.length]; this.lastN = s.room.last ? s.room.last.n : 0; this.asked = performance.now(); this.send({ t: 'move', move: h.move });
    }, rnd(T0, T1));
  }
}

const t0 = performance.now(), phones = Array.from({ length: N }, (_, i) => new Phone(i + 1)), tables = [];
for (let i = 0; i < N; i += SIZE) tables.push(phones.slice(i, i + SIZE));
await Promise.all(phones.map(async p => { await nap(rnd(0, 5000)); await p.home(); }));
await Promise.all(tables.map(async (ps, i) => {
  await nap(rnd(0, 4000));
  const host = ps[0], made = await call('table made', '/api/rooms', { game: GAMES[i % GAMES.length], listed: !LIVE, hints: true });
  if (!made) return;
  ps.code = made.code;
  await Promise.all(ps.map(async (p, k) => { p.code = made.code; await nap(k ? rnd(500, 4000) : 0); p.in = await p.join('sat down'); if (p.in) p.send({ t: 'sit' }); }));
  await nap(800);
  if (LIVE) return;
  if (ps.length < SIZE) for (let k = ps.length; k < 2; k++) host.send({ t: 'addBot' });
  await nap(200); host.send({ t: 'start' });
}));
const seated = phones.filter(p => p.snap && p.snap.room.you >= 0);
if (LIVE) for (let k = 0; k < 5; k++) { await Promise.all(seated.map(async p => { await nap(rnd(0, SECS * 200)); p.wave = performance.now(); p.send({ t: 'react', e: k }); })); await nap(400); }
else await nap(SECS * 1000);
// the Wi-Fi drops: everybody at once, and everybody comes back within two seconds
for (const p of seated) { p.asked = 0; p.ws.onclose = null; p.ws.close(); }
await Promise.all(seated.map(async p => { await nap(rnd(300, 2000)); await p.join('back after Wi-Fi drop'); }));
await nap(LIVE ? 500 : SECS * 400);
const lost = phones.length - phones.filter(p => p.ws && p.ws.readyState === 1 && p.snap.room.you >= 0).length;
const state = tables.map(ps => ps[0].snap && ps[0].snap.room.status);
for (const p of phones) { p.on = false; clearTimeout(p.timer); }
for (const ps of tables) if (ps.code) for (const p of ps) p.send({ t: 'close' }); // only the host's counts
await nap(1500); for (const p of phones) try { p.ws.close(); } catch { /* never joined */ }

const pc = (a, q) => Math.round(a.sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * q))]);
console.log(`${N} phones, ${tables.length} tables, one address, ${Math.round((performance.now() - t0) / 1000)} s${LIVE ? ' (real server)' : ''}`);
for (const [k, a] of Object.entries(T)) console.log(`  ${k.padEnd(24)} ${String(a.length).padStart(5)}x   usual ${String(pc(a, 0.5)).padStart(5)} ms   slow ${String(pc(a, 0.95)).padStart(5)} ms   worst ${String(pc(a, 1)).padStart(5)} ms`);
if (!LIVE) console.log(`  tables in play: ${state.filter(s => s === 'playing' || s === 'over').length} of ${tables.length}; ${moves} moves; ${(bytes / 1024 / N).toFixed(0)} KB sent to each phone`);
const out = Object.entries(bad); out.forEach(([k, n]) => console.log(`  REFUSED ${k}  ${n}x`)); if (lost) console.log(`  LOST ${lost} phone(s) are not at their table`);
console.log(out.length || lost ? 'not everybody could play' : 'everybody could play');
process.exit(out.length || lost ? 1 : 0);
