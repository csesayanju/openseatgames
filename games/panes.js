// The parts of a board (its [data-r="…"] elements), found once and redrawn only when they change. A board draws itself
// again after every move by setting each part's innerHTML; most parts are the same as before, and setting them anyway
// costs a phone time, restarts animations and puts a scrolled hand back to its start.
//   const $ = panes(el);  $('hand').innerHTML = html;   // does nothing when html is what this part was last given
const own = (p, k) => Object.getOwnPropertyDescriptor(p, k);

function keepSame(n) {
  if (own(n, 'innerHTML')) return n; // already done
  const html = own(Element.prototype, 'innerHTML'), text = own(Node.prototype, 'textContent');
  if (!html || !text) return n; // not a browser (tests)
  let last = null;
  Object.defineProperty(n, 'innerHTML', { configurable: true, get() { return html.get.call(this); },
    set(v) { v = String(v); if (v === last) return; html.set.call(this, v); last = v; } });
  Object.defineProperty(n, 'textContent', { configurable: true, get() { return text.get.call(this); },
    set(v) { last = null; text.set.call(this, v); } });
  return n;
}

export function panes(root) {
  const found = new Map();
  return k => {
    let n = found.get(k);
    if (n && root.contains(n)) return n;
    n = root.querySelector(`[data-r="${k}"]`);
    if (n) found.set(k, typeof Element === 'undefined' ? n : keepSame(n)); else found.delete(k);
    return n;
  };
}
