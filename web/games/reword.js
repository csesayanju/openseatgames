// Rewords a board for a look (such as Bangla) without changing the board's code: whole texts first
// (stories), then names and words, in text nodes and aria-labels. Only text is touched, never
// classes or data attributes, and every swap is one pass, so running it again changes nothing.

const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A string → string function for a look: { exact: [[from, to]], words: [[from, to]] }. */
export function swapper(look) {
  const exact = new Map(look.exact || []), done = new Set(exact.values()), dict = new Map(look.words || []);
  const keys = [...dict.keys()].sort((a, b) => b.length - a.length);
  const re = keys.length ? new RegExp(`\\b(?:${keys.map(escRe).join('|')})\\b`, 'g') : null;
  return t => {
    if (!t) return t;
    const k = t.trim();
    if (done.has(k)) return t; // a story already swapped in: its words are final
    if (exact.has(k)) return t.replace(k, exact.get(k));
    return re ? t.replace(re, m => dict.get(m)) : t;
  };
}

/** Keep everything under root reworded as the board redraws. Returns a stop function. */
export function reword(root, look) {
  const swap = swapper(look);
  const pass = () => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const p = n.parentNode && n.parentNode.nodeName;
      if (p === 'STYLE' || p === 'SCRIPT') continue;
      const t = swap(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t;
    }
    root.querySelectorAll('[aria-label],[title]').forEach(e => {
      for (const a of ['aria-label', 'title']) { const v = e.getAttribute(a); if (v) { const t = swap(v); if (t !== v) e.setAttribute(a, t); } }
    });
  };
  const mo = new MutationObserver(pass);
  mo.observe(root, { childList: true, subtree: true, characterData: true });
  pass();
  return () => mo.disconnect();
}
