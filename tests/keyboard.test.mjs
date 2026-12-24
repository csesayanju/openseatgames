// Keyboard play: everything a player can tap on a board can also be reached with Tab and played with
// Enter or Space. Boards are drawn in Node on the stand-in page (tests/board-page.mjs) while bots play each
// game, with test taps on the human seat's turns so sheets and selections are drawn too. For each board:
//  - its click listener's selector (what a tap acts on) is read by sending it a probe click;
//  - the board must hand that selector to keyboard() from web/games/keys.js, which makes those elements
//    focusable and plays them with Enter/Space;
//  - every drawn element a tap acts on must then be reachable: a real button/input/link, an element with
//    tabindex 0 or more, or one keys.js stamps (it matches the registered selector and isn't data-nokey).
//    tabindex="-1" on a tap target that isn't a disabled button fails.
// Usage: node tests/keyboard.test.mjs [--game id]
import { playBoard, tags, fits } from './board-page.mjs';

const args = process.argv.slice(2);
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
const NATIVE = ['button', 'input', 'select', 'textarea', 'summary'];
const REG = () => globalThis[Symbol.for('osg.keys')];

/** The selectors a board's click listeners look for, read from a probe click. */
function tapSelectors(clicks) {
  const seen = [];
  const t = { tagName: 'DIV', dataset: {}, classList: { contains: () => false }, getAttribute: () => null, hasAttribute: () => false,
    matches: sel => { seen.push(sel); return false; }, closest: sel => { seen.push(sel); return null; } };
  for (const f of clicks) try { f({ target: t, currentTarget: t, preventDefault() {}, stopPropagation() {} }); } catch { /* fine */ }
  return seen;
}

let failed = 0;
for (const id of GAMES) {
  const bad = new Map(); let targets = 0, stamped = 0, skipped = 0, why = '';
  for (const you of [0, 1, 2]) {
    let r;
    try { r = await playBoard(id, '', you); } catch (e) { why = `the board did not draw: ${e.stack || e}`; break; }
    const sels = tapSelectors(r.clicks), keyed = REG() && REG().get(r.el);
    r.view.destroy();
    if (!sels.length) { why = 'no click listener with a selector found'; break; }
    if (!keyed) { why = `taps act on "${sels.join(' | ')}" but the board never calls keyboard() from keys.js`; break; }
    const parts = s => s.split(',').map(x => x.trim());
    const missing = sels.flatMap(parts).filter(p => !NATIVE.some(n => p.startsWith(n)) && !parts(keyed).includes(p));
    if (missing.length) { why = `keyboard() misses tap targets ${[...new Set(missing)].join(', ')}`; break; }
    for (const el of tags(r.written)) {
      if (!sels.some(s => fits(el, s)) || el.attrs['data-s'] === 'backdrop') continue;
      targets++;
      const ti = el.attrs.tabindex;
      if (NATIVE.includes(el.tag) || (el.tag === 'a' && 'href' in el.attrs)) { if (ti === '-1' && !('disabled' in el.attrs)) bad.set(`<${el.tag}> with tabindex="-1"`, el); continue; }
      if (ti !== undefined) { if (+ti < 0) bad.set(`<${el.tag} ${Object.keys(el.attrs).filter(k => k.startsWith('data-')).join(' ')}> has tabindex="-1"`, el); continue; }
      if ('data-nokey' in el.attrs) { skipped++; continue; }
      if (fits(el, keyed)) { stamped++; continue; }
      bad.set(`<${el.tag} ${Object.keys(el.attrs).filter(k => k.startsWith('data-')).join(' ')}> can't be reached by keyboard`, el);
    }
  }
  if (why) { failed++; console.log(`FAIL ${id}: ${why}`); continue; }
  if (targets < 10) { failed++; console.log(`FAIL ${id}: only ${targets} tap targets drawn: the stand-in page missed the board`); continue; }
  if (bad.size) { failed++; console.log(`FAIL ${id}: ${bad.size} tap target(s) without keyboard access`); [...bad.keys()].slice(0, 20).forEach(k => console.log('   ' + k)); continue; }
  console.log(`ok   ${id}: ${targets} tap targets, ${stamped} made focusable by keys.js${skipped ? `, ${skipped} left to a neighbour (data-nokey)` : ''}`);
}
if (failed) { console.log(`\n${failed} board(s) not fully playable by keyboard`); process.exit(1); }
console.log('\nOK keyboard: every tap target on every board can be reached with Tab and played with Enter or Space');
process.exit(0);
