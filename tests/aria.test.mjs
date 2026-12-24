// Screen-reader labels in the player's look. Every board is drawn in Node on a stand-in page (no browser):
// bots play each game to the end and every aria-label and title the board writes is collected, then put
// through the board's own word swapper (the same one that rewords the live board). For the Bangla look,
// any label still in English fails the test. For Desi, the labels must at least be swapped where the look
// has words; Desi keeps English sentences on purpose, so --look desi only lists them.
// Usage: node tests/aria.test.mjs [--show] [--game id] [--look desi]
import { playBoard, NAMES } from './board-page.mjs';

const args = process.argv.slice(2), SHOW = args.includes('--show');
const LOOK = args.includes('--look') ? args[args.indexOf('--look') + 1] : 'bangla'; // --look desi: list Desi labels (no failure: Desi keeps English on purpose)
const ONLY = args.includes('--game') ? args[args.indexOf('--game') + 1] : '';
const GAMES = ['tidemark', 'fogbound', 'emberdeep', 'kitefall', 'nightfeast', 'glasshouse', 'ironvale', 'steamreach', 'loomhall', 'footlight', 'dawnchalk', 'floodward', 'glimpse', 'hopnight',
  'shoalhold',
  'masterhall',
  'farholm',
  'railspan',
  'tilewick',
  'marchmoor',
  'deedham',
  'pollbury'].filter(g => !ONLY || g === ONLY);

// ---- the labels in an HTML string
const unesc = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function labels(html) {
  const out = [], re = /\b(aria-label|title)="([^"]*)"/g;
  for (let m; (m = re.exec(html));) if (m[2].trim()) out.push([m[1], unesc(m[2])]);
  return out;
}
// English left: three Latin letters in a row, once player names and marks every look keeps are taken out
const english = s => /[A-Za-z]{3,}/.test(s.replace(new RegExp(`\\b(${NAMES.join('|')})\\b`, 'g'), '').replace(/\b[IVX]+\b/g, ''));

// ---- play each game with bots and draw it for one seat in a look
async function labelsOf(id, skin, you) {
  const { view, written } = await playBoard(id, skin, you);
  const say = view.word || (t => t), seen = new Map();
  for (const h of written) for (const [a, v] of labels(h)) { const w = say(v); if (!seen.has(w)) seen.set(w, [a, v]); }
  view.destroy();
  return seen;
}

let failed = 0;
for (const id of GAMES) {
  const left = new Map(), all = new Set();
  for (const you of [0, 1, 2]) {
    let seen;
    try { seen = await labelsOf(id, LOOK, you); } catch (e) { console.log(`FAIL ${id}: the board did not draw: ${e.stack || e}`); failed++; break; }
    for (const [w, [a, v]] of seen) { all.add(w); if (LOOK === 'bangla' && english(w)) left.set(v, `${a}: ${v}${w !== v ? `  →  ${w}` : ''}`); }
  }
  if (all.size < 10) { failed++; console.log(`FAIL ${id}: only ${all.size} labels drawn: the stand-in page missed the board`); }
  if (SHOW) [...all].forEach(w => console.log(`   ${id}: ${w}`));
  if (left.size) { failed++; console.log(`FAIL ${id}: ${left.size} label(s) still in English in the Bangla look`); [...left.values()].slice(0, 40).forEach(x => console.log('   ' + x)); }
  else console.log(`ok   ${id}: ${all.size} labels${LOOK === 'bangla' ? ', all in Bangla' : ''}`);
}
if (failed) { console.log(`\n${failed} game(s) with English labels`); process.exit(1); }
console.log('\nOK aria: every board label is in Bangla in the Bangla look');
process.exit(0);
