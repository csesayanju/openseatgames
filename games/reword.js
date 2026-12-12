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

/** Keep everything under root reworded as the board redraws. Returns a stop function. */
export function reword(root, look) {
  const swap = swapper(look);
  const pass = () => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const p = n.parentElement;
      if (!p || p.nodeName === 'STYLE' || p.nodeName === 'SCRIPT' || p.closest('[data-keep]')) continue;
      const t = swap(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t;
    }
    root.querySelectorAll('[aria-label],[title]').forEach(e => {
      if (e.closest('[data-keep]')) return;
      for (const a of ['aria-label', 'title']) { const v = e.getAttribute(a); if (v) { const t = swap(v); if (t !== v) e.setAttribute(a, t); } }
    });
  };
  const mo = new MutationObserver(pass);
  mo.observe(root, { childList: true, subtree: true, characterData: true });
  pass();
  return () => mo.disconnect();
}

/** Whether this player chose to see a look's board in English (the per-player EN toggle). */
export const wantsEnglish = () => { try { return localStorage.getItem('osg.lookText') === 'en'; } catch { return false; } };
