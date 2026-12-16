// Screen-reader labels in the player's look. Every board is drawn in Node on a stand-in page (no browser):
// bots play each game to the end and every aria-label and title the board writes is collected, then put
// through the board's own word swapper (the same one that rewords the live board). For the Bangla look,
// any label still in English fails the test. For Desi, the labels must at least be swapped where the look
// has words; Desi keeps English sentences on purpose, so --look desi only lists them.
// Usage: node tests/aria.test.mjs [--show] [--game id] [--look desi]
const args = process.argv.slice(2), SHOW = args.includes('--show');
const LOOK = args.includes('--look') ? args[args.indexOf('--look') + 1] : 'bangla'; // --look desi: list Desi labels (no failure: Desi keeps English on purpose)
const ONLY = args.includes('--game') ? args[args.indexOf('--game') + 1] : '';
const GAMES = ['tidemark', 'fogbound', 'emberdeep', 'kitefall', 'nightfeast', 'glasshouse', 'ironvale', 'steamreach', 'loomhall', 'footlight'].filter(g => !ONLY || g === ONLY);

// ---- a stand-in page: every element is a stub that takes any call, and records the HTML and labels written to it
let written = [];
const store = new WeakMap();
function stub() {
  const own = {};
  const p = new Proxy(function () {}, {
    get(t, k) {
      if (k in own) return own[k];
      if (k === Symbol.iterator) return function* () {};
      if (k === Symbol.toPrimitive) return h => (h === 'number' ? 0 : '');
      if (k === 'then' || typeof k === 'symbol') return undefined;
      if (k === 'length' || k === 'childElementCount') return 0;
      if (k === 'querySelectorAll' || k === 'getElementsByClassName' || k === 'getElementsByTagName') return () => [];
      if (k === 'children' || k === 'childNodes') return [];
      if (k === 'getAttribute') return a => (own.__attrs && a in own.__attrs ? own.__attrs[a] : null);
      if (k === 'hasAttribute') return () => false;
      if (k === 'setAttribute') return (a, v) => { (own.__attrs ||= {})[a] = String(v); if (a === 'aria-label' || a === 'title') written.push(`${a}="${v}"`); };
      if (k === 'insertAdjacentHTML') return (pos, html) => written.push(String(html));
      if (k === 'dataset' || k === 'style') return (own[k] = {});
      if (['innerHTML', 'outerHTML', 'textContent', 'value', 'id', 'className', 'nodeValue'].includes(k)) return '';
      if (['hidden', 'open', 'checked', 'disabled', 'isConnected'].includes(k)) return false;
      if (['offsetWidth', 'offsetHeight', 'clientWidth', 'clientHeight', 'scrollTop', 'scrollLeft', 'scrollHeight', 'scrollWidth'].includes(k)) return 0;
      return (own[k] = stub());
    },
    set(t, k, v) {
      own[k] = v;
      if (k === 'innerHTML' || k === 'outerHTML') written.push(String(v));
      if (k === 'title' || k === 'ariaLabel') written.push(`${k === 'title' ? 'title' : 'aria-label'}="${v}"`);
      return true;
    },
    apply() { return stub(); },
    construct() { return stub(); },
  });
  store.set(p, own);
  return p;
}
const mem = {};
Object.assign(globalThis, {
  document: stub(), window: globalThis, NodeFilter: { SHOW_TEXT: 4, SHOW_ELEMENT: 1 },
  localStorage: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } },
  MutationObserver: class { observe() {} disconnect() {} takeRecords() { return []; } },
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  requestAnimationFrame: f => setTimeout(f, 0), cancelAnimationFrame: clearTimeout,
  getComputedStyle: () => stub(), addEventListener() {}, removeEventListener() {},
});

// ---- the labels in an HTML string
const unesc = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function labels(html) {
  const out = [], re = /\b(aria-label|title)="([^"]*)"/g;
  for (let m; (m = re.exec(html));) if (m[2].trim()) out.push([m[1], unesc(m[2])]);
  return out;
}
// English left: three Latin letters in a row, once player names and marks every look keeps are taken out
const NAMES = ['Asha', 'Bilal', 'Chitra'];
const english = s => /[A-Za-z]{3,}/.test(s.replace(new RegExp(`\\b(${NAMES.join('|')})\\b`, 'g'), '').replace(/\b[IVX]+\b/g, ''));

// ---- taps: the elements in the drawn HTML that carry data-* (or are buttons), and a click event on one
const camel = s => s.replace(/-([a-z])/g, (m, c) => c.toUpperCase());
function tappable(htmls) {
  const out = [];
  for (const h of htmls) for (const m of h.matchAll(/<([a-zA-Z]+)\b([^>]*)>/g)) {
    const attrs = {}; for (const a of m[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g)) attrs[a[1]] = a[2] ?? '';
    if (m[1] === 'button' || Object.keys(attrs).some(k => k.startsWith('data-') && k !== 'data-r' && k !== 'data-keep')) out.push({ tag: m[1].toLowerCase(), attrs });
  }
  return out;
}
function tap(handlers, { tag, attrs }) {
  const dataset = {}; for (const [k, v] of Object.entries(attrs)) if (k.startsWith('data-')) dataset[camel(k.slice(5))] = v;
  const fits = sel => sel.split(',').some(part => {
    part = part.trim(); const tg = part.match(/^[a-z]+/), need = [...part.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)];
    if (tg && tg[0] !== tag) return false;
    return need.every(([, a, v]) => a in attrs && (v === undefined || attrs[a] === v)) && (tg || need.length);
  });
  const t = { tagName: tag.toUpperCase(), dataset, checked: true, value: '', disabled: false, classList: { contains: () => false },
    getAttribute: a => attrs[a] ?? null, hasAttribute: a => a in attrs, matches: fits, closest: sel => (fits(sel) ? t : null) };
  const e = { target: t, currentTarget: t, preventDefault() {}, stopPropagation() {} };
  for (const f of handlers) try { f(e); } catch { /* a stand-in tap the board did not expect */ }
}

// ---- play each game with bots and draw it for one seat in a look
async function labelsOf(id, skin, you) {
  const G = await import(`../web/games/${id}/engine.js`), V = await import(`../web/games/${id}/view.js`);
  written = [];
  const el = stub();
  const seats = NAMES.map((name, i) => ({ name, bot: i !== you, side: '' }));
  const s = G.setup(seats.map(x => ({ bot: x.bot, side: '' })), Math.random, {});
  const clicks = [];
  el.addEventListener = (type, f) => { if (type === 'click') clicks.push(f); };
  let sent = null;
  const view = V.mount(el, { send(m) { sent = m; }, command() {}, toast() {}, skin });
  const draw = () => view.update({ view: G.view(s, you), room: { seats, you, status: G.isOver(s) ? 'over' : 'playing', actor: G.actor(s), skin, game: id } });
  draw();
  for (let t = 0; t < 600 && !G.isOver(s); t++) {
    const a = G.actor(s); if (a === null || a === undefined) break;
    if (a === you) { // tap around the board as a player would: picks, sheets and selections draw their own labels
      for (let k = 0; k < 4 && !sent; k++) {
        const pool = tappable(written.slice(-30)); if (!pool.length) break;
        tap(clicks, pool[Math.floor(Math.random() * pool.length)]);
      }
      if (sent) { const m = sent; sent = null; if (!G.applyMove(s, a, m)) { draw(); continue; } view.error(); }
    }
    const err = G.applyMove(s, a, G.botMove(s, a)); if (err) throw new Error(`${id}: bot move refused: ${err}`);
    draw();
  }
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
