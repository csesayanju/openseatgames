// Run every test in tests/: the game tests, then the server test against a local game server
// (started here if one isn't running). Prints one line per test file; exits 1 if any failed.
// Usage: node tools/test.mjs [--no-server] [--verbose]
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, devServer } from './devserver.mjs';

export async function runTests({ server = true, verbose = false } = {}) {
  const dir = path.join(ROOT, 'tests');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.test.mjs')).sort();
  const run = f => {
    const t0 = Date.now(), r = spawnSync(process.execPath, [path.join(dir, f)], { encoding: 'utf8', timeout: 600000 });
    const ok = r.status === 0, out = (r.stdout || '') + (r.stderr || '');
    console.log(`${ok ? 'pass' : 'FAIL'}  ${f}  (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
    if (!ok || verbose) console.log(out.split('\n').filter(l => !ok ? /FAIL|Error|error|assert/i.test(l) : true).slice(-25).join('\n'));
    return ok;
  };
  let failed = 0;
  for (const f of files.filter(f => f !== 'server.test.mjs')) if (!run(f)) failed++;
  if (server && files.includes('server.test.mjs')) {
    const s = await devServer();
    try { if (!run('server.test.mjs')) failed++; } finally { s.stop(); }
  }
  console.log(failed ? `${failed} test file(s) failed` : `all ${files.length - (server ? 0 : 1)} test files passed`);
  return failed === 0;
}

if (path.resolve(process.argv[1] || '') === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  const ok = await runTests({ server: !process.argv.includes('--no-server'), verbose: process.argv.includes('--verbose') });
  process.exit(ok ? 0 : 1);
}
