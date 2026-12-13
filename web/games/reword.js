// Rewords a board for a look (such as Bangla) without changing the board's code. Each text node is
// matched in three steps: whole texts (`exact`, e.g. stories and labels), then sentence patterns
// (`patterns`, regex on the whole node, so a line can be rebuilt in Bengali word order), then
// names and words (`words`). Only text and aria-labels/titles are touched, never classes or data
// attributes, and outputs never match again, so running it twice changes nothing. Anything inside
// [data-keep] (e.g. rules already written in the look's language) is left alone.

const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Patterns write "-এর" (of) and "-এ" (at) after a name. For a name in Bengali script, join the ending the way
// Bengali does: গোসাবা → গোসাবার / গোসাবায়, সৌরভ → সৌরভের / সৌরভে, ক্যানিং → ক্যানিংয়ের / ক্যানিংয়ে.
// Latin-script names (most players) keep the hyphen: "Sourav-এর".
const OPEN = /[\u09be\u09bf\u09c0\u09c1\u09c2\u0985-\u0994]$/, GLIDE = /[\u09c7\u09cb\u09cc\u0982]$/;
const joinBn = s => s
  .replace(/([\u0980-\u09ff]+)-এর/g, (m, w) => w + (OPEN.test(w) ? 'র' : GLIDE.test(w) ? 'য়ের' : 'ের'))
  .replace(/([\u0980-\u09ff]+)-এ(?![\u0980-\u09ff])/g, (m, w) => w + (/[\u09be\u0986]$/.test(w) ? 'য়' : OPEN.test(w) ? 'তে' : GLIDE.test(w) ? 'য়ে' : 'ে'));

/** A string → string function for a look: { exact: [[from, to]], patterns: [[regex source, to]], words: [[from, to]] }. */
export function swapper(look) {
  const exact = new Map(look.exact || []), done = new Set(exact.values()), dict = new Map(look.words || []);
  const pats = (look.patterns || []).map(([src, to]) => [new RegExp(src, 'g'), to]);
  const keys = [...dict.keys()].sort((a, b) => b.length - a.length);
  const re = keys.length ? new RegExp(`\\b(?:${keys.map(escRe).join('|')})\\b`, 'g') : null;
  const words = s => (re ? s.replace(re, m => dict.get(m)) : s);
  return t => {
    if (!t) return t;
    const k = t.trim();
    if (!k || done.has(k)) return t; // a text already swapped in: its words are final
    if (exact.has(k)) return t.replace(k, exact.get(k));
    let out = k;
    for (const [p, to] of pats) out = out.replace(p, to);
    out = joinBn(words(out));
    return out === k ? t : t.replace(k, out);
  };
}

/** Keep everything under root reworded as the board redraws. Returns a stop function.
 *  Only what changed is looked at (new elements and edited text), each distinct text is worked out once,
 *  and the observer forgets the changes this rewording itself makes, so a board update costs one small pass. */
export function reword(root, look) {
  const raw = swapper(look), memo = new Map();
  const swap = t => {
    let r = memo.get(t);
    if (r === undefined) { r = raw(t); if (memo.size > 4000) memo.clear(); memo.set(t, r); }
    return r;
  };
  const skip = el => !el || el.nodeName === 'STYLE' || el.nodeName === 'SCRIPT' || !!el.closest('[data-keep]');
  const text = n => { if (skip(n.parentElement)) return; const t = swap(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; };
  const attrs = e => {
    if (e.closest('[data-keep]')) return;
    for (const a of ['aria-label', 'title']) { const v = e.getAttribute(a); if (v) { const t = swap(v); if (t !== v) e.setAttribute(a, t); } }
  };
  /** Reword one node: a text node, or an element with everything inside it. */
  const node = n => {
    if (n.nodeType === 3) { text(n); return; }
    if (n.nodeType !== 1) return;
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let t = w.nextNode(); t; t = w.nextNode()) text(t);
    if (n.hasAttribute('aria-label') || n.hasAttribute('title')) attrs(n);
    n.querySelectorAll('[aria-label],[title]').forEach(attrs);
  };
  const mo = new MutationObserver(records => {
    const seen = new Set();
    for (const r of records) {
      if (r.type === 'characterData') { if (!seen.has(r.target)) { seen.add(r.target); text(r.target); } continue; }
      if (r.type === 'attributes') { if (r.target.isConnected) attrs(r.target); continue; }
      r.addedNodes.forEach(n => { if (!seen.has(n) && n.isConnected) { seen.add(n); node(n); } });
    }
    mo.takeRecords(); // our own edits: already final
  });
  mo.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title'] });
  node(root);
  return () => mo.disconnect();
}

/** Whether this player chose to see a look's board in English (the per-player EN toggle). */
export const wantsEnglish = () => { try { return localStorage.getItem('osg.lookText') === 'en'; } catch { return false; } };
