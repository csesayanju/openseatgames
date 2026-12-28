// Play every game to the end in a hidden real browser (Edge/Chrome, no installs), through a local
// game server and a local copy of the site. For each game: did it start and finish, does the shared
// results panel show a score line for every player, any page errors, and (for Bangla) any English
// left on screen. Prints a short report; exits 1 on any problem.
// Usage: node tools/check.mjs [--look bangla|desi|classic] [--game id[,id]] [--players 3] [--show]
//        node tools/check.mjs --weekly [game[,game]|all]  (the weekly challenge: started from the home page card,
//        played to the end against its Hard bot; with no game, this week's real game)
//        node tools/check.mjs --daily [game[,game]|all]  (today's deal, the same way from its card at the top of the
//        home page; with no game, today's real game)
import http from 'node:http';
import net from 'node:net';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execSync } from 'node:child_process';
import { ROOT, devServer } from './devserver.mjs';

const args = process.argv.slice(2), opt = (f, d) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : d; };
const LOOK = opt('--look', 'bangla') === 'classic' ? '' : opt('--look', 'bangla');
const PLAYERS = +opt('--players', 3);
const ALL = ['tidemark', 'fogbound', 'emberdeep', 'kitefall', 'nightfeast', 'glasshouse', 'ironvale', 'steamreach', 'loomhall', 'footlight', 'dawnchalk', 'floodward', 'glimpse', 'hopnight',
  'shoalhold',
  'masterhall',
  'farholm',
  'railspan',
  'tilewick',
  'marchmoor',
  'deedham',
  'pollbury'];
const GAMES = opt('--game', '') ? opt('--game').split(',') : ALL;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---- a tiny static server for web/
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain' };
function serveWeb() {
  const web = path.join(ROOT, 'web');
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let f = path.join(web, p);
    if (!f.startsWith(web)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

// ---- a hidden browser, driven over the DevTools protocol
function findBrowser() {
  const c = [process.env.CHROME, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium-browser', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  return c.find(p => p && fs.existsSync(p));
}
async function browser() {
  const exe = findBrowser(); if (!exe) throw new Error('No Edge or Chrome found (set CHROME=path).');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'osg-check-'));
  const show = args.includes('--show');
  const child = spawn(exe, [...(show ? [] : ['--headless=new']), '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--window-size=1100,900', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let err = ''; child.stderr.on('data', d => { err += d; });
  const kill = () => { try { if (process.platform === 'win32') execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' }); else child.kill('SIGKILL'); } catch {} };
  // the browser writes its debugging port to DevToolsActivePort in the profile folder
  let wsUrl = null; const t0 = Date.now();
  while (!wsUrl && Date.now() - t0 < 30000) {
    const m = err.match(/DevTools listening on (ws:\/\/\S+)/); if (m) wsUrl = m[1];
    const f = path.join(dir, 'DevToolsActivePort');
    if (!wsUrl && fs.existsSync(f)) { const [p, w] = fs.readFileSync(f, 'utf8').split(/\r?\n/); if (p && w) wsUrl = `ws://127.0.0.1:${p}${w}`; }
    if (!wsUrl) await sleep(300);
  }
  if (!wsUrl) { kill(); throw new Error('Browser did not start: ' + err.slice(-500)); }
  const ws = new WebSocket(wsUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const waiting = new Map(), events = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } else if (m.method) events.push(m); };
  const send = (method, params = {}, sessionId) => new Promise(r => { const i = ++id; waiting.set(i, r); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
  const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
  const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Runtime.enable', {}, sessionId);
  const evaluate = async (expression, timeout = 600000) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, timeout }, sessionId);
    if (r.result && r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
    return r.result && r.result.result ? r.result.result.value : undefined;
  };
  const init = async source => { await send('Page.enable', {}, sessionId); await send('Page.addScriptToEvaluateOnNewDocument', { source }, sessionId); };
  const navigate = async url => { await send('Page.navigate', { url }, sessionId); await sleep(2500); };
  const pageErrors = () => events.splice(0).filter(e => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error'))
    .map(e => e.method === 'Runtime.exceptionThrown' ? (e.params.exceptionDetails.exception?.description || e.params.exceptionDetails.text) : e.params.args.map(a => a.value || a.description).join(' '))
    .filter(t => !/ERR_CONNECTION_REFUSED|favicon|ServiceWorker|api\/hit/.test(t));
  // ask the browser to quit (Edge hands off to another process, so killing the first one isn't enough), then make sure
  const close = async () => {
    try { send('Browser.close'); } catch {}
    await sleep(1500); try { ws.close(); } catch {} kill();
    if (process.platform === 'win32') try { execSync(`powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match '${path.basename(dir)}' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"`, { stdio: 'ignore' }); } catch {}
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
  };
  return { evaluate, navigate, pageErrors, close, init };
}

// ---- what runs in the page: start a bots game, play the suggested move until the end, report
const DRIVER = (id, bots) => `(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), out = { english: [] };
  const scan = () => {
    const keep = new Set(), names = new Set([...document.querySelectorAll('[class$="-pln"], .pf-podium .nm')].map(e => e.firstChild && e.firstChild.textContent.trim()));
    const ok = s => /[A-Za-z]{3,}/.test(s.replace(/Open Seat Games|Tester|Bolt|Gizmo|Sprocket|Widget|Cog|Rivet|\\bEN\\b|QR|WhatsApp|\\b[A-Z]{4}\\b|\\b[IVX]+\\b|\\([^)]*\\)/g, ''));
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const p = n.parentElement; if (!p || p.closest('script,style,noscript,footer,[hidden],small,.pf-lookpop,.pf-lookmenu')) continue;
      const t = n.textContent.trim(); if (t && ok(t) && !names.has(t) && p.getClientRects().length) keep.add(t.slice(0, 90)); }
    document.querySelectorAll('[aria-label],[title],[placeholder]').forEach(e => { if (e.closest('footer,[hidden],.pf-lookpop,.pf-lookmenu')) return;
      for (const a of ['aria-label', 'title', 'placeholder']) { const v = e.getAttribute(a); if (v && ok(v)) keep.add('@' + a + ': ' + v.slice(0, 70)); } });
    keep.forEach(x => { if (!out.english.includes(x)) out.english.push(x); });
  };
  location.hash = ''; await sleep(800);
  const q = document.querySelector('[data-quick="${id}"]'); if (!q) return { error: 'no Play vs bots button' };
  q.click(); await sleep(400);
  const ask = document.getElementById('pf-ask'); if (!ask) return { error: 'bot picker did not open' };
  const chip = ask.querySelector('[data-bots="${bots}"]'); if (chip) chip.click();
  ask.querySelector('.pf-btn.primary').click();
  const t0 = Date.now(); let moves = 0, started = false, lastTap = null, tapAt = 0;
  while (Date.now() - t0 < 240000) {
    const rs = document.getElementById('pf-results');
    if (rs && !rs.hidden) { await sleep(600); scan();
      out.head = rs.querySelector('h2') && rs.querySelector('h2').textContent;
      out.note = (rs.querySelector('.pf-res-note') || {}).textContent || '';
      out.rows = [...rs.querySelectorAll('.pf-podium li')].map(li => ({ name: li.querySelector('.nm').firstChild.textContent.trim(), detail: (li.querySelector('.dt') || {}).textContent || '', score: li.querySelector('b').textContent }));
      out.moves = moves; out.secs = Math.round((Date.now() - t0) / 1000); out.code = location.hash; return out; }
    if (!started && document.querySelector('[data-r]')) { started = true; scan(); }
    { const go = document.querySelector('#pf-reveal button'); if (go) { if (!out.reveals) scan(); out.reveals = (out.reveals || 0) + 1; go.click(); } } // how the round went: read it, go on
    // tap a suggestion once per board: the panel is redrawn when the server answers. Tapping the same button again every 250 ms
    // on a slow machine passes the server's 40-messages-per-10-s limit, and then real moves are dropped too (a CI flake).
    const b = document.querySelector('button[data-hint="0"]');
    // and never faster than one tap per 300 ms: the server drops (silently) more than 40 messages in 10 s from one connection
    if (b && Date.now() - tapAt >= 300 && (b !== lastTap || Date.now() - tapAt > 3000)) { lastTap = b; tapAt = Date.now(); b.click(); moves++; if (moves % 4 === 1) scan(); }
    await sleep(250);
  }
  out.error = started ? 'did not finish in 4 minutes' : 'game did not start'; out.moves = moves; return out;
})()`;

// ---- the weekly challenge (--weekly). A weekly table has no suggested moves, so the check plays real moves. It
// keeps its own copy of the whole game in Node: the deal follows from the week's seed (setup with seeded()), so the
// copy is checked against the first board the page gets; each bot move is found by trying the bot's moves on the copy
// until one gives exactly the board the server sent; our move is the engine's botMove on the copy, sent over the
// page's own WebSocket as the board would send it. To reach the page's socket, and to point the page at this check's
// own game server (each weekly game needs a server started with WEEKLY_TEST_GAME), a script added only to this
// hidden browser wraps WebSocket and fetch. Nothing in the site changes for players.
const DAILY = args.includes('--daily'), WEEKLY = args.includes('--weekly') || DAILY;
const PREFS = `(() => { const s = (k, v) => localStorage.setItem(k, v);
    s('osg.look', ${JSON.stringify(LOOK)}); s('osg.lookSeen', '1'); s('osg.lookHint', '1'); s('osg-tour-done', '1'); s('osg-name', 'Tester'); s('osg-hints', '1'); if (${args.includes('--english-text')}) s('osg.lookText', 'en');
    ${JSON.stringify(ALL)}.forEach(g => s('osg-howto-' + g, '1')); })()`;
const freePort = () => new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });

/** A game server of our own on a free port (never :8787, which other runs may share), with this weekly (or daily) game
 *  forced; game '' keeps the real one. */
async function weeklyServer(game, daily = false) {
  const port = await freePort(), insp = await freePort(), state = fs.mkdtempSync(path.join(os.tmpdir(), 'osg-weekly-'));
  const win = process.platform === 'win32';
  const child = spawn('npx', ['wrangler', 'dev', '--port', String(port), '--inspector-port', String(insp), '--persist-to', state, '--var', 'BOT_DELAY_MS:40', '--var', 'AWAY_MS:2000', '--var', 'TIMER_UNIT_MS:50', ...(game ? ['--var', `${daily ? 'DAILY' : 'WEEKLY'}_TEST_GAME:${game}`] : []), '--var', 'LIST_CACHE_MS:0'],
    { cwd: path.join(ROOT, 'server'), shell: win, detached: !win, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; child.stdout.on('data', d => { log += d; }); child.stderr.on('data', d => { log += d; });
  const stop = async () => { // stop it, then remove its storage (Windows keeps the files locked for a moment)
    try { if (win) execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' }); else process.kill(-child.pid, 'SIGTERM'); } catch {}
    for (let i = 0; i < 10 && fs.existsSync(state); i++) { try { fs.rmSync(state, { recursive: true, force: true }); } catch { await sleep(500); } }
  };
  const base = `http://127.0.0.1:${port}`, t0 = Date.now();
  while (Date.now() - t0 < 90000) {
    if (/Ready on/.test(log)) try { if ((await fetch(base + '/api/health', { signal: AbortSignal.timeout(1500) })).ok) return { port, base, stop }; } catch {}
    if (child.exitCode !== null) break;
    await sleep(500);
  }
  await stop(); throw new Error('The weekly game server did not start:\n' + log.slice(-1500));
}
// added to the hidden browser only: send the page's API calls to our server, and keep its socket and messages
const HOOK = port => `(() => {
  const fix = u => String(u).replace(/(\\/\\/(localhost|127\\.0\\.0\\.1)):8787\\b/, '$1:${port}');
  const W0 = window.WebSocket, F0 = window.fetch.bind(window), B0 = navigator.sendBeacon && navigator.sendBeacon.bind(navigator);
  window.__osg = { q: [], ws: null };
  window.WebSocket = class extends W0 { constructor(u, p) { super(fix(u), p); window.__osg.ws = this;
    this.addEventListener('message', e => { try { const m = JSON.parse(e.data); if (m.t === 'state' || m.t === 'error') window.__osg.q.push(m); } catch {} }); } };
  window.fetch = (u, o) => F0(typeof u === 'string' ? fix(u) : u, o);
  if (B0) navigator.sendBeacon = (u, d) => B0(fix(u), d);
})()`;

async function weeklyRun(site) {
  const { WEEKLY_GAMES, weekOf, dayOf, seeded, weeklyScore } = await import(pathToFileURL(path.join(ROOT, 'server/src/weekly.js')).href);
  const flag = DAILY ? '--daily' : '--weekly', want = opt(flag, ''), today = !want || want.startsWith('--');
  const list = today ? [(DAILY ? dayOf() : weekOf()).game] : want === 'all' ? WEEKLY_GAMES : want.split(',');
  const wrong = list.filter(g => !WEEKLY_GAMES.includes(g)); if (wrong.length) throw new Error(`not in the weekly rotation: ${wrong.join(', ')} (it has ${WEEKLY_GAMES.join(', ')})`);
  console.log(`${DAILY ? 'Today’s deal' : 'Weekly challenge'}: ${list.join(', ')}, look: ${LOOK || 'classic'}\n`);
  let problems = 0;
  for (const id of list) {
    const g = await import(pathToFileURL(path.join(ROOT, 'web/games', id, 'engine.js')).href);
    let gs = null, b = null, r;
    try {
      gs = await weeklyServer(DAILY && today ? '' : id, DAILY); b = await browser(); await b.init(HOOK(gs.port));
      await b.navigate(site); await b.evaluate(PREFS); await b.navigate(site); b.pageErrors();
      r = await playWeekly(b, g, id, seeded, gs.base, weeklyScore);
      r.errs = b.pageErrors();
    } catch (e) { r = { error: String(e.message || e) }; }
    finally { if (b) await b.close(); if (gs) await gs.stop(); }
    const bad = [];
    if (r.error) bad.push(r.error);
    if (r.errs && r.errs.length) bad.push(`${r.errs.length} page error(s): ${r.errs.slice(0, 2).join(' | ').slice(0, 300)}`);
    problems += bad.length;
    console.log(`${bad.length ? 'FAIL' : 'ok  '}  ${id.padEnd(11)} ${r.secs ?? '-'}s, ${r.moves ?? 0} moves, ${r.botMoves ?? 0} bot moves${r.week ? ` · ${DAILY ? 'day' : 'week'} ${r.week}${r.quick ? ', quick' : ''}` : ''}`);
    if (r.line) console.log(`        ${r.line}`);
    if (r.rows) console.log(`        ${r.rows}`);
    bad.forEach(x => console.log('        - ' + x));
  }
  console.log(problems ? `\n${problems} problem(s) found` : `\n${DAILY ? 'today’s deal' : 'weekly challenge'} played through cleanly`);
  return problems;
}

/** Start the weekly game (or today's deal) from its home page card, play it to the end, and read the results and the board. */
async function playWeekly(b, g, id, seeded, base, weeklyScore) {
  const out = { moves: 0, botMoves: 0 }, t0 = Date.now(), same = (a, c) => JSON.stringify(a) === JSON.stringify(c);
  const fail = e => { out.error = e; out.secs = Math.round((Date.now() - t0) / 1000); return out; };
  const box = DAILY ? 'pf-daily' : 'pf-weekly', data = DAILY ? 'daily' : 'weekly', mark = DAILY ? '☀️' : '🗓', what = DAILY ? 'daily' : 'weekly';
  // the home page card, as a player would
  const card = await b.evaluate(`(async () => { location.hash = ''; for (let i = 0; i < 60; i++) { const x = document.querySelector('#${box} [data-${data}]');
    if (x && !document.getElementById('${box}').hidden) { const game = x.dataset.${data}; x.click(); return game; } await new Promise(r => setTimeout(r, 250)); } return null; })()`);
  if (!card) return fail(`no ${what} card on the home page`);
  if (card !== id) return fail(`the ${what} card offers ${card}, not ${id}`);
  // S: every full game state that still fits the boards the server sent. In a game with hidden information (Fogbound's
  // smuggler) several bot moves look the same on our board, so we keep them all and later boards rule them out.
  let s = null, S = [], you = -1, last = null, sent = false, sentAt = 0;
  const view = st => g.view(st, you);
  const uniq = list => { const m = new Map(); for (const x of list) m.set(JSON.stringify(x), x); return [...m.values()].slice(0, 400); }; // too few and the true one can be dropped (Fogbound hides where the smuggler is)
  const botStep = (st, a, want) => { // every bot move that turns this copy into the board the server sent
    const seen = new Set(), tries = [...((g.rankMoves && g.rankMoves(st, a)) || []).map(x => x.m)], fits = [];
    for (let i = 0; i < 300; i++) {
      if (i >= tries.length) tries.push(g.botMove(st, a));
      const m = tries[i], k = JSON.stringify(m); if (seen.has(k)) continue; seen.add(k);
      const c = structuredClone(st); let err; try { err = g.applyMove(c, a, m); } catch { continue; }
      if (!err && same(view(c), want)) fits.push(c);
    }
    return fits;
  };
  while (Date.now() - t0 < 360000) {
    for (const m of await b.evaluate('(document.querySelector(\'#pf-reveal button\') || { click() {} }).click(), window.__osg ? window.__osg.q.splice(0) : []')) {
      if (m.t === 'error') return fail('the server refused: ' + m.msg);
      last = m;
      if (!m.view || !m.room || !['playing', 'over'].includes(m.room.status)) continue;
      if (!m.room.weekly || (m.room.weekly.week[0] === 'd') !== DAILY) return fail(`the table is not a ${what} table`);
      if (m.room.hints || m.hints) return fail('the weekly table offers suggested moves');
      if (!s) { // the deal: the same for everyone this week
        out.week = m.room.weekly.week; out.quick = !!m.room.quick; you = m.room.you;
        if (!!m.room.quick !== !!g.meta.quick) return fail('quick mode does not match the game (it should be on when the game has it)');
        if (m.room.seats.length !== 2 || m.room.seats.filter(x => x.bot).length !== 1 || m.room.level !== 'hard') return fail('not one player against one Hard bot');
        s = g.setup(m.room.seats.map(x => ({ bot: x.bot, side: x.side || '' })), seeded(`${out.week}:${id}`), { quick: !!m.room.quick });
        if (!same(view(s), m.view)) return fail('the deal is not the seeded weekly deal');
        S = [s]; continue;
      }
      { const fit = S.filter(x => same(view(x), m.view)); if (fit.length) { S = fit; s = S[0]; continue; } }
      const a = g.actor(s);
      if (a === null || a === you) return fail(`the board changed when it was not the bot's turn (move ${out.moves})`);
      const next = uniq(S.filter(x => g.actor(x) === a).flatMap(x => botStep(x, a, m.view))); if (!next.length) return fail(`could not follow the bot's move ${out.botMoves + 1}`);
      S = next; s = S[0]; out.botMoves++; sent = false;
    }
    if (s && last && last.ranking) break;
    // at most one move per 300ms: the server drops (silently) more than 40 messages in 10 seconds from one connection,
    // and a game with many small steps a turn (Footlight) would otherwise run into it
    if (s && !g.isOver(s) && g.actor(s) === you && last && last.room.actor === you && same(view(s), last.view) && !sent && Date.now() - sentAt >= 300) {
      const move = g.botMove(s, you), c = structuredClone(s), err = g.applyMove(c, you, move);
      if (err) return fail(`the engine's own move was refused on the copy: ${err}`);
      S = [c, ...S.slice(1).map(x => { const y = structuredClone(x); return g.applyMove(y, you, move) ? null : y; }).filter(Boolean)];
      await b.evaluate(`window.__osg.ws.send(${JSON.stringify(JSON.stringify({ t: 'move', move }))})`);
      s = c; out.moves++; sent = true; sentAt = Date.now(); // the server's next board must match this
    } else sent = false;
    await sleep(120);
  }
  if (!last || !last.ranking) return fail(s ? 'did not finish in 6 minutes' : 'the weekly game did not start');
  // the results panel: a weekly line with the score and the rank, and a score line for each player
  const res = await b.evaluate(`(async () => { for (let i = 0; i < 40; i++) { const rs = document.getElementById('pf-results'), l = rs && !rs.hidden && [...rs.querySelectorAll('.pf-chline')].find(x => x.textContent.includes('${mark}'));
    if (l) return { line: l.textContent.trim(), rows: [...rs.querySelectorAll('.pf-podium li')].map(li => li.querySelector('.nm').firstChild.textContent.trim() + ': ' + li.querySelector('b').textContent + (li.querySelector('.dt') ? ' (' + li.querySelector('.dt').textContent + ')' : '')) };
    await new Promise(r => setTimeout(r, 250)); } return null; })()`);
  out.secs = Math.round((Date.now() - t0) / 1000);
  if (!res) return fail(`the results show no ${what} line`);
  out.line = res.line; out.rows = res.rows.join(' · ');
  const wr = last.room.weekly.res, mine = weeklyScore(g, s, you); // the game's weekly score (Fogbound's), else its points
  if (!wr) return fail('the server sent no weekly result');
  if (wr.score !== mine) return fail(`the weekly score ${wr.score} is not the game score ${mine}`);
  if (!res.line.includes('#') || !res.line.includes(String(wr.rank)) || !res.line.includes(String(wr.total))) return fail('the weekly line has no rank of total');
  if (res.rows.length !== 2) return fail('the results do not list both players');
  // the board: the score is on this week's board, and on the home page card
  const wk = await (await fetch(base + '/api/weekly', { headers: { Origin: 'http://localhost:8000' } })).json();
  const board = DAILY ? wk.daily : wk, other = DAILY ? wk : wk.daily;
  if (!board || !board.top || !board.top.some(x => x.name === 'Tester' && x.score === wr.best)) return fail(`the ${what} board does not list Tester with ${wr.best}`);
  if (other && other.top && other.top.some(x => x.name === 'Tester')) return fail(`the score went on the ${DAILY ? 'weekly' : 'daily'} board too`);
  const shown = await b.evaluate(`(async () => { location.hash = ''; for (let i = 0; i < 40; i++) { const x = document.querySelector('#${box} .pf-wk-top');
    if (x && x.textContent.includes('Tester')) return true; await new Promise(r => setTimeout(r, 250)); } return false; })()`);
  if (!shown) return fail('the home page card does not show the score');
  return out;
}

const srv = await serveWeb(), port = srv.address().port, site = `http://localhost:${port}/`;
if (WEEKLY) { const bad = await weeklyRun(site).catch(e => { console.log('FAIL  ' + (e.stack || e)); return 1; }); srv.close(); process.exit(bad ? 1 : 0); }
const server = await devServer();
let b = null, problems = 0;
try {
  b = await browser();
  await b.navigate(site);
  await b.evaluate(PREFS);
  await b.navigate(site); b.pageErrors();
  console.log(`Checking ${GAMES.length} game(s), look: ${LOOK || 'classic'}, ${PLAYERS} players\n`);
  for (const id of GAMES) {
    const r = await b.evaluate(DRIVER(id, PLAYERS - 1));
    const errs = b.pageErrors(), eng = LOOK === 'bangla' ? (r.english || []) : [];
    const bad = [];
    if (r.error) bad.push(r.error);
    if (!r.error && (!r.rows || !r.rows.length)) bad.push('no results rows');
    if (r.rows && r.rows.some(x => !x.detail)) bad.push('a results row has no score line');
    if (errs.length) bad.push(`${errs.length} page error(s): ${errs.slice(0, 2).join(' | ').slice(0, 300)}`);
    if (eng.length) bad.push(`English at a Bangla table: ${eng.slice(0, 6).join(' / ')}`);
    problems += bad.length;
    console.log(`${bad.length ? 'FAIL' : 'ok  '}  ${id.padEnd(11)} ${r.secs ?? '-'}s, ${r.moves ?? 0} moves ${r.head ? '· ' + r.head : ''}`);
    if (r.rows) console.log(`        ${r.rows.map(x => `${x.name}: ${x.score}${x.detail ? ' (' + x.detail + ')' : ''}`).join(' · ')}`);
    bad.forEach(x => console.log('        - ' + x));
  }
} finally { if (b) await b.close(); server.stop(); srv.close(); }
console.log(problems ? `\n${problems} problem(s) found` : '\nall games played through cleanly');
process.exit(problems ? 1 : 0);
