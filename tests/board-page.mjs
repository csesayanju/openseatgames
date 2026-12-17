// A stand-in page for drawing boards in Node with no browser (used by aria.test.mjs and keyboard.test.mjs).
// Every element is a stub that takes any call and records the HTML and labels written to it; bots play a
// game while one seat's board is drawn, and test taps pick elements from what the board drew.
export const page = { written: [] };
const NAMES = ['Asha', 'Bilal', 'Chitra'];
export { NAMES };

export function stub() {
  const own = {};
  return new Proxy(function () {}, {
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
      if (k === 'setAttribute') return (a, v) => { (own.__attrs ||= {})[a] = String(v); if (a === 'aria-label' || a === 'title') page.written.push(`${a}="${v}"`); };
      if (k === 'insertAdjacentHTML') return (pos, html) => page.written.push(String(html));
      if (k === 'dataset' || k === 'style') return (own[k] = {});
      if (['innerHTML', 'outerHTML', 'textContent', 'value', 'id', 'className', 'nodeValue'].includes(k)) return '';
      if (['hidden', 'open', 'checked', 'disabled', 'isConnected'].includes(k)) return false;
      if (['offsetWidth', 'offsetHeight', 'clientWidth', 'clientHeight', 'scrollTop', 'scrollLeft', 'scrollHeight', 'scrollWidth'].includes(k)) return 0;
      return (own[k] = stub());
    },
    set(t, k, v) {
      own[k] = v;
      if (k === 'innerHTML' || k === 'outerHTML') page.written.push(String(v));
      if (k === 'title' || k === 'ariaLabel') page.written.push(`${k === 'title' ? 'title' : 'aria-label'}="${v}"`);
      return true;
    },
    apply() { return stub(); },
    construct() { return stub(); },
  });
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

/** Every element tag in some HTML, with its attributes. */
export function tags(htmls) {
  const out = [];
  for (const h of htmls) for (const m of h.matchAll(/<([a-zA-Z]+)\b([^>]*)>/g)) {
    const attrs = {}; for (const a of m[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g)) attrs[a[1]] = a[2] ?? '';
    out.push({ tag: m[1].toLowerCase(), attrs });
  }
  return out;
}
/** Taps: the elements in the drawn HTML that carry data-* (or are buttons). */
export const tappable = htmls => tags(htmls).filter(({ tag, attrs }) => tag === 'button' || Object.keys(attrs).some(k => k.startsWith('data-') && k !== 'data-r' && k !== 'data-keep'));

/** Whether an element matches a simple selector list (tags, [attr] and [attr="value"] parts). */
export const fits = ({ tag, attrs }, sel) => sel.split(',').some(part => {
  part = part.trim(); const tg = part.match(/^[a-z]+/), need = [...part.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)];
  if (tg && tg[0] !== tag) return false;
  return need.every(([, a, v]) => a in attrs && (v === undefined || attrs[a] === v)) && !!(tg || need.length);
});
const camel = s => s.replace(/-([a-z])/g, (m, c) => c.toUpperCase());
/** A click event on one drawn element, sent to the board's click listeners. */
export function tap(handlers, el) {
  const { tag, attrs } = el;
  const dataset = {}; for (const [k, v] of Object.entries(attrs)) if (k.startsWith('data-')) dataset[camel(k.slice(5))] = v;
  const t = { tagName: tag.toUpperCase(), dataset, checked: true, value: '', disabled: false, classList: { contains: () => false },
    getAttribute: a => attrs[a] ?? null, hasAttribute: a => a in attrs, matches: sel => fits(el, sel), closest: sel => (fits(el, sel) ? t : null) };
  const e = { target: t, currentTarget: t, preventDefault() {}, stopPropagation() {} };
  for (const f of handlers) try { f(e); } catch { /* a stand-in tap the board did not expect */ }
}

/** Play one game with bots while seat `you`'s board is drawn in a look, tapping around on that seat's turns.
 *  Returns the view, its element, its click listeners and everything it drew. */
export async function playBoard(id, skin, you) {
  const G = await import(`../web/games/${id}/engine.js`), V = await import(`../web/games/${id}/view.js`);
  page.written = [];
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
        const pool = tappable(page.written.slice(-30)); if (!pool.length) break;
        tap(clicks, pool[Math.floor(Math.random() * pool.length)]);
      }
      if (sent) { const m = sent; sent = null; if (!G.applyMove(s, a, m)) { draw(); continue; } view.error(); }
    }
    const err = G.applyMove(s, a, G.botMove(s, a)); if (err) throw new Error(`${id}: bot move refused: ${err}`);
    draw();
  }
  return { view, el, clicks, written: page.written };
}
