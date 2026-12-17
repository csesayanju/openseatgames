// Keyboard play for a board. Every board handles taps with one click listener that looks for
// `e.target.closest(TAPS)`. keyboard(root, TAPS) makes those same elements reachable with Tab and played
// with Enter or Space: real buttons and inputs already are; anything else (cards drawn as divs, SVG towns,
// tracks and cubes) gets tabindex="0" and role="button", and Enter/Space sends it a click.
// It also keeps focus on the board when the board redraws, so a keyboard player isn't thrown to the top
// of the page: back on the same control if it is still there, else on one of the same kind, else the board.
// Mark an element data-nokey to leave it out (a tap target that repeats one next to it).

const NATIVE = 'button,input,select,textarea,a[href],summary';
// tests read which selector each board registered (shared across stamped ?v= copies of this module)
const REG = (globalThis[Symbol.for('osg.keys')] ||= new WeakMap());

/** The CSS selector that finds this control again after a redraw: its id, or its tag with its data-* attributes
 *  (its label only when it has none: labels change as the control does, "Sun, 5 left" → "Sun, 5 left, 1 selected"). */
function sig(a) {
  if (a.id) return '#' + CSS.escape(a.id);
  let d = [...a.attributes].filter(x => x.name.startsWith('data-'));
  if (!d.length) d = [...a.attributes].filter(x => x.name === 'aria-label');
  return d.length ? a.tagName.toLowerCase() + d.map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join('') : null;
}
/** A looser selector: the same tag carrying the same first data-* attribute (another card in the hand). */
function kind(a) {
  const d = [...a.attributes].find(x => x.name.startsWith('data-'));
  return d ? `${a.tagName.toLowerCase()}[${d.name}]` : null;
}
const usable = e => e && e.isConnected && !e.disabled && !e.closest('[hidden],[inert],[aria-hidden="true"]') && e.getClientRects().length > 0;

/** Make every `taps` element under root playable by keyboard. Returns a stop function. */
export function keyboard(root, taps) {
  REG.set(root, taps);
  let want = null, loose = null; // where focus was on this board, to put it back after a redraw
  const stamp = () => root.querySelectorAll(taps).forEach(e => {
    if (e.matches(NATIVE) || e.dataset.s === 'backdrop' || e.closest('[data-nokey]')) return;
    if (!e.hasAttribute('tabindex')) e.setAttribute('tabindex', '0');
    if (!e.hasAttribute('role')) e.setAttribute('role', 'button');
  });
  const onKey = e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const t = e.target;
    if (!t || !t.matches || t.matches(NATIVE) || !t.matches(taps) || !root.contains(t)) return;
    e.preventDefault();
    t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  };
  const onFocus = e => {
    if (root.contains(e.target) && e.target !== root) { want = sig(e.target); loose = kind(e.target); }
    else if (e.target !== root) want = loose = null; // the player moved on
  };
  const onPointer = e => { if (!root.contains(e.target)) want = loose = null; };
  const lost = () => { const a = document.activeElement; return !a || a === document.body || !a.isConnected; };
  const mo = new MutationObserver(() => {
    stamp();
    if (!want || !lost()) return;
    let b = null;
    try { b = [...root.querySelectorAll(want)].find(usable) || (loose && [...root.querySelectorAll(loose)].find(x => usable(x) && (x.matches(NATIVE) || x.hasAttribute('tabindex')))); } catch { /* an odd attribute value */ }
    if (!b) { if (!root.hasAttribute('tabindex')) root.setAttribute('tabindex', '-1'); b = root; }
    b.focus({ preventScroll: true });
  });
  mo.observe(root, { childList: true, subtree: true });
  stamp();
  root.addEventListener('keydown', onKey);
  document.addEventListener('focusin', onFocus);
  document.addEventListener('pointerdown', onPointer, true);
  return () => {
    mo.disconnect(); root.removeEventListener('keydown', onKey);
    document.removeEventListener('focusin', onFocus); document.removeEventListener('pointerdown', onPointer, true);
  };
}
