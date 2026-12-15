// Uptime check for the live site and game server (run by .github/workflows/uptime.yml every 30 minutes, or by
// hand: node tools/uptime.mjs). Exits 1 and prints what failed when something is down.
const SITE = process.env.SITE || 'https://csesayanju.github.io/openseatgames/';
const API = process.env.API || 'https://open-seat-games.open-seat-games-server.workers.dev';
const ORIGIN = new URL(SITE).origin;
const results = [];
async function step(name, fn) {
  const t0 = Date.now();
  try { const note = await fn(); results.push({ name, ok: true, ms: Date.now() - t0, note: note || '' }); }
  catch (e) { results.push({ name, ok: false, ms: Date.now() - t0, note: String(e && e.message || e).slice(0, 200) }); }
}
const get = async (url, opts = {}) => { const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(15000) }); return { status: r.status, text: await r.text() }; };

await step('Home page', async () => { const r = await get(SITE); if (r.status !== 200 || !/app\.js\?v=/.test(r.text)) throw new Error(`status ${r.status}`); });
await step('A game page', async () => { const r = await get(SITE + 'tidemark/'); if (r.status !== 200 || !/og-tidemark\.png/.test(r.text)) throw new Error(`status ${r.status}`); });
await step('Game server health', async () => {
  const r = await get(API + '/api/health?deep=1'), b = JSON.parse(r.text);
  if (!b.ok) throw new Error(`not ok: ${r.text.slice(0, 120)}`);
  return b.ms !== undefined ? `lobby and stats answered in ${b.ms} ms` : "";
});
await step('Make a table and sit down', async () => {
  const r = await get(API + '/api/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: ORIGIN }, body: JSON.stringify({ game: 'tidemark', listed: false }) });
  const code = JSON.parse(r.text).code; if (!code) throw new Error(`no table: status ${r.status}`);
  const pid = Array.from(crypto.getRandomValues(new Uint8Array(18)), b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
  await new Promise((resolve, reject) => {
    const ws = new WebSocket(`${API.replace('http', 'ws')}/api/rooms/${code}/ws?pid=${pid}&name=Uptime`, { headers: { Origin: ORIGIN } });
    const timer = setTimeout(() => { try { ws.close(); } catch {} reject(new Error('no answer from the table in 15 s')); }, 15000);
    ws.onopen = () => ws.send(JSON.stringify({ t: 'sit' }));
    ws.onerror = () => { clearTimeout(timer); reject(new Error('could not connect to the table')); };
    ws.onmessage = ev => {
      const m = JSON.parse(ev.data);
      if (m.t === 'state' && m.room.you === 0) { ws.send(JSON.stringify({ t: 'close' })); clearTimeout(timer); setTimeout(() => { try { ws.close(); } catch {} resolve(); }, 300); }
    };
  });
  return `table ${code}, closed again`;
});

const down = results.filter(r => !r.ok);
for (const r of results) console.log(`${r.ok ? 'ok  ' : 'DOWN'} ${r.name.padEnd(26)} ${String(r.ms).padStart(5)} ms  ${r.note}`);
console.log(down.length ? `\n${down.length} check(s) failed` : '\nEverything is up');
process.exit(down.length ? 1 : 0);
