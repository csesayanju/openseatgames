// Write web/games/meta.js: every game's meta (name, players, time, blurb, looks) in one small file,
// so the home page can list the games without downloading their rules. The engines stay the source:
// run this after changing a game's meta (tools/stamp.mjs runs it before every publish).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const web = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', 'web');
const games = path.join(web, 'games');

export async function writeMeta() {
  const ids = fs.readdirSync(games, { withFileTypes: true }).filter(d => d.isDirectory() && fs.existsSync(path.join(games, d.name, 'engine.js'))).map(d => d.name).sort();
  const meta = {};
  for (const id of ids) meta[id] = (await import(pathToFileURL(path.join(games, id, 'engine.js')).href)).meta;
  const out = `// Made by tools/meta.mjs from each game's engine.js. Do not edit by hand.\nexport const META = ${JSON.stringify(meta, null, 2)};\n`;
  fs.writeFileSync(path.join(games, 'meta.js'), out);
  return ids;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  console.log('meta for', (await writeMeta()).join(', '));
}
