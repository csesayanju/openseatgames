// Shared by tools/check.mjs and tools/perf.mjs: a small static server for web/, and a hidden Edge or Chrome driven
// over the DevTools protocol (no installs).
import http from 'node:http';
import zlib from 'node:zlib';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execSync } from 'node:child_process';
import { ROOT } from './devserver.mjs';

const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---- a tiny static server for web/
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain' };
export function serveWeb({ gzip = false, cache = false } = {}) {
  const web = path.join(ROOT, 'web');
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let f = path.join(web, p);
    if (!f.startsWith(web)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { res.writeHead(404).end(); return; }
    const type = TYPES[path.extname(f)] || 'application/octet-stream', zip = gzip && !/png/.test(type);
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': cache ? 'max-age=600' : 'no-store', ...(zip ? { 'Content-Encoding': 'gzip' } : {}) }); // GitHub Pages: gzip, kept 10 minutes
    if (zip) res.end(zlib.gzipSync(fs.readFileSync(f))); else fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

// ---- a hidden browser, driven over the DevTools protocol
function findBrowser() {
  const c = [process.env.CHROME, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium-browser', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  return c.find(p => p && fs.existsSync(p));
}
export async function browser({ show = process.argv.includes('--show') } = {}) {
  const exe = findBrowser(); if (!exe) throw new Error('No Edge or Chrome found (set CHROME=path).');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'osg-check-'));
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
  return { evaluate, navigate, pageErrors, close, init, events, send: (m, p) => send(m, p, sessionId) };
}
