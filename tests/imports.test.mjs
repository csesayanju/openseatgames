// The site is split into modules (web/core.js, home.js, room.js, app.js). A name from core.js that a module
// uses without importing it only fails when that line runs (e.g. on a board move), so check it here.
import fs from 'node:fs';
const web = new URL('../web/', import.meta.url), read = f => fs.readFileSync(new URL(f, web), 'utf8');
const core = read('core.js');
const exported = new Set();
for (const m of core.matchAll(/^export (?:const|let|function|async function)\s+([A-Za-z_$][\w$]*)/gm)) exported.add(m[1]);
for (const m of core.matchAll(/^export (?:const|let)\s[^\n]*/gm)) for (const n of m[0].matchAll(/,\s*([A-Za-z_$][\w$]*)\s*=/g)) exported.add(n[1]);
let bad = 0;
for (const f of ['app.js', 'home.js', 'room.js']) {
  const src = read(f);
  const imported = new Set();
  for (const m of src.matchAll(/^import \{([^}]*)\} from/gm)) m[1].split(',').forEach(x => imported.add(x.trim().split(/\s+as\s+/).pop()));
  // strip strings' plain text roughly: template literals keep ${...} code, which is what matters
  const body = src.replace(/^import[^\n]*$/gm, '').replace(/\/\/[^\n]*/g, '').replace(/'(?:[^'\\\n]|\\.)*'/g, "''");
  const missing = [...exported].filter(n => !imported.has(n)
    && !new RegExp(`(?:const|let|var|function)\\s+${n.replace('$', '\\$')}\\b|[(,]\\s*${n.replace('$', '\\$')}\\s*[,)=]`).test(body) // declared or a parameter here
    && new RegExp(`(^|[^\\w$.'"-])${n.replace('$', '\\$')}(?![\\w$:'"-])`).test(body));
  if (missing.length) { bad++; console.log(`FAIL ${f} uses ${missing.join(', ')} from core.js without importing it`); }
  else console.log(`ok   ${f} imports everything it uses from core.js`);
}
process.exit(bad ? 1 : 0);
