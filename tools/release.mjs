// One-command release: test, stamp, commit, push, publish the site (gh-pages) and wait until the new
// version is live. With --server, also deploy the game server (wrangler deploy) before publishing.
// Usage: node tools/release.mjs "Short summary" [--body "more lines"] [--server] [--skip-tests] [--skip-check] [--no-wait]
// It refuses to commit files that look like secrets (.dev.vars, .env, keys), and plays every game at a Bangla table
// (tools/check.mjs) after the tests unless --skip-check.
import { execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT } from './devserver.mjs';
import { runTests } from './test.mjs';

const args = process.argv.slice(2), flag = f => args.includes(f);
const opt = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : ''; };
const title = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--body');
if (!title) { console.log('Usage: node tools/release.mjs "Short summary" [--body "..."] [--server] [--skip-tests] [--skip-check] [--no-wait]'); process.exit(1); }
const SITE = 'https://csesayanju.github.io/openseatgames';
const sh = (cmd, o = {}) => execSync(cmd, { cwd: ROOT, encoding: 'utf8', stdio: o.show ? 'inherit' : 'pipe', ...o });
const step = s => console.log(`\n== ${s}`);

step('Tests');
if (!flag('--skip-tests') && !(await runTests())) { console.log('Stopped: fix the failing tests first.'); process.exit(1); }

step('Secrets');
{ // never commit something that looks like a secret, even if .gitignore misses it
  const risky = sh('git status --porcelain --untracked-files=all').split('\n').map(l => l.slice(3).trim()).filter(Boolean)
    .filter(f => /(^|\/)(\.dev\.vars|\.env(\..*)?|.*\.pem|.*\.p12|.*\.key|credentials.*\.json|secrets?\..*)$/i.test(f));
  if (risky.length) { console.log('Stopped: these look like secrets and must not be committed:\n  ' + risky.join('\n  ') + '\nMove them or add them to .gitignore.'); process.exit(1); }
  console.log('no secret files in the change');
}

if (!flag('--skip-tests') && !flag('--skip-check')) {
  step('Play every game (Bangla)');
  const c = spawnSync(process.execPath, ['tools/check.mjs', '--look', 'bangla'], { cwd: ROOT, encoding: 'utf8' });
  const out = (c.stdout || '') + (c.stderr || '');
  console.log(out.trim().split('\n').filter(l => /^(ok|FAIL)|played through|problem/.test(l)).join('\n'));
  if (c.status !== 0) { console.log('Stopped: a game did not play through cleanly.'); process.exit(1); }
}

step('Stamp');
console.log(sh('node tools/stamp.mjs').trim().split('\n').pop());
const stampV = (fs.readFileSync(path.join(ROOT, 'web/index.html'), 'utf8').match(/app\.js\?v=([a-z0-9]+)/) || [])[1];

if (flag('--server')) {
  step('Deploy the game server');
  const r = spawnSync('npx', ['wrangler', 'deploy'], { cwd: path.join(ROOT, 'server'), shell: process.platform === 'win32', encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stderr || '');
  const ver = (out.match(/Current Version ID: (\S+)/) || [])[1];
  if (r.status !== 0 || !ver) { console.log(out.slice(-1500)); console.log('Stopped: server deploy failed.'); process.exit(1); }
  console.log('server version', ver);
}

step('Commit and push');
if (!sh('git status --porcelain').trim()) console.log('nothing to commit');
else {
  const msg = `${title}\n\n${opt('--body') ? opt('--body') + '\n\n' : ''}Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n`;
  const f = path.join(os.tmpdir(), 'osg-release-msg.txt'); fs.writeFileSync(f, msg);
  sh('git add -A');
  sh(`git -c user.name=csesayanju -c user.email=30983416+csesayanju@users.noreply.github.com commit -q -F "${f}"`);
  console.log(sh('git log --oneline -1').trim());
}
sh('git push -q origin HEAD');
{ // the GitHub test run for this exact commit (it can take a few seconds to appear)
  const head = sh('git rev-parse HEAD').trim();
  for (let i = 0; i < 10; i++) {
    let run = ''; try { run = sh(`gh run list -w tests -L 5 --json url,headSha --jq '[.[] | select(.headSha == "${head}")][0].url // ""'`).trim(); } catch { break; } // gh missing
    if (run) { console.log('GitHub tests:', run); break; }
    await new Promise(r => setTimeout(r, 3000));
  }
}

step('Publish the site');
console.log(sh('git subtree push --prefix web origin gh-pages 2>&1').trim().split('\n').pop());

if (flag('--no-wait') || !stampV) process.exit(0);
step(`Waiting for v=${stampV} to be live`);
const t0 = Date.now();
let retried = false;
while (Date.now() - t0 < 20 * 60000) {
  try {
    const html = await (await fetch(`${SITE}/?z=${Date.now()}`, { cache: 'no-store' })).text();
    if (html.includes(`app.js?v=${stampV}`)) { console.log(`live after ${Math.round((Date.now() - t0) / 1000)}s: ${SITE}/`); process.exit(0); }
  } catch { /* network blip */ }
  // GitHub Pages sometimes fails to deploy ("try again later"): ask once for a fresh build
  if (!retried && Date.now() - t0 > 6 * 60000) {
    try {
      const st = sh('gh api repos/csesayanju/openseatgames/actions/runs --jq ".workflow_runs[0].conclusion"').trim();
      if (st === 'failure') { sh('gh api -X POST repos/csesayanju/openseatgames/pages/builds'); retried = true; console.log('Pages deploy failed on GitHub; asked for a fresh build'); }
    } catch { /* gh not available */ }
  }
  await new Promise(r => setTimeout(r, 10000));
}
console.log('Not live after 20 minutes. Check https://github.com/csesayanju/openseatgames/actions');
process.exit(1);
