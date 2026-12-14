// Start the local game server (wrangler dev on :8787) for tests and checks, or reuse one that is
// already running. Returns { base, stop() }; stop() only stops a server this script started.
import { spawn, execSync } from 'node:child_process';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const BASE = 'http://127.0.0.1:8787';

async function up() {
  try { const r = await fetch(BASE + '/api/health', { signal: AbortSignal.timeout(1500) }); return r.ok; } catch { return false; }
}

export async function devServer({ quiet = true } = {}) {
  if (await up()) return { base: BASE, stop() {} };
  const win = process.platform === 'win32';
  const child = spawn('npx', ['wrangler', 'dev', '--port', '8787', '--var', 'BOT_DELAY_MS:40', '--var', 'AWAY_MS:2000', '--var', 'TIMER_UNIT_MS:50', '--var', 'ADMIN_KEY:local-test-only'], { cwd: path.join(ROOT, 'server'), shell: win, detached: !win, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  const keep = d => { log += d; if (!quiet) process.stdout.write(d); };
  child.stdout.on('data', keep); child.stderr.on('data', keep);
  const stop = () => {
    try { if (win) execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' }); else process.kill(-child.pid, 'SIGTERM'); } catch { /* already gone */ }
  };
  const t0 = Date.now();
  while (Date.now() - t0 < 90000) {
    if (/Ready on/.test(log) && await up()) return { base: BASE, stop };
    if (child.exitCode !== null) break;
    await new Promise(r => setTimeout(r, 500));
  }
  stop();
  throw new Error('The local game server did not start:\n' + log.slice(-1500));
}
