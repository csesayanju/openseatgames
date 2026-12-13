// The home page's game list (web/games/meta.js) must match every engine's meta.
import { META } from '../web/games/meta.js';
import fs from 'node:fs';
let bad = 0;
const ids = fs.readdirSync(new URL('../web/games/', import.meta.url), { withFileTypes: true }).filter(d => d.isDirectory() && fs.existsSync(new URL(`../web/games/${d.name}/engine.js`, import.meta.url))).map(d => d.name);
for (const id of ids) {
  const { meta } = await import(`../web/games/${id}/engine.js`);
  if (JSON.stringify(meta) !== JSON.stringify(META[id])) { bad++; console.log('FAIL meta.js is out of date for', id, '(run node tools/meta.mjs)'); }
}
if (Object.keys(META).length !== ids.length) { bad++; console.log('FAIL meta.js has a different set of games'); }
console.log(bad ? 'meta check failed' : `ok   meta.js matches all ${ids.length} engines`);
process.exit(bad ? 1 : 0);
