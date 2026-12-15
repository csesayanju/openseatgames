// Every script in the project must parse. (Plain `node --check file.js` does not report syntax errors in these
// module files on Node 22, so each file is piped to Node as a module instead.)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const root = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => {
  const p = path.join(d, e.name);
  return e.isDirectory() ? (['node_modules', '.wrangler', '.git'].includes(e.name) ? [] : walk(p)) : /\.m?js$/.test(e.name) ? [p] : [];
});
const files = ['web', 'server/src', 'tools', 'tests'].flatMap(d => walk(path.join(root, d)));
let bad = 0;
for (const f of files) {
  const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: fs.readFileSync(f), encoding: 'utf8' });
  if (r.status !== 0) { bad++; console.log(`FAIL ${path.relative(root, f)}: ${(r.stderr.match(/SyntaxError[^\n]*/) || ['syntax error'])[0]}\n${r.stderr.split('\n').slice(1, 3).join('\n')}`); }
}
console.log(bad ? `${bad} file(s) do not parse` : `ok   all ${files.length} scripts parse`);
process.exit(bad ? 1 : 0);
