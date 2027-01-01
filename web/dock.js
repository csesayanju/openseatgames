// The button that finishes your move, always in reach on a laptop: when its row is off the screen (the board is taller
// than the window), a copy of the row floats at the bottom edge. A tap on the copy presses the real button, and the
// copy goes as soon as the real row is in view. Phones have their tabs (phone.js) and a TV has no buttons (tv.js).
//
//   const dock = makeDock(boardEl);   dock.stop() when the board goes
//
// It looks for the confirm button the boards already have (`.primary` or `.go`, enabled) in an act row.
import { PHONE } from './phone.js?v=mycvrs1n';

const GO = '.primary:not(:disabled),.go:not(:disabled)', ROW = '[data-r="act"],[class*="actrow"],[class$="-act"],[class*="-act "],[class$="-acts"]', AWAY = '[role="dialog"],[class$="-sheet"],.pf-dock,[hidden]';

export function makeDock(el) {
  const box = document.createElement('div'), mq = matchMedia(PHONE);
  box.className = 'pf-dock'; box.hidden = true; box.setAttribute('aria-hidden', 'true'); // the real buttons are there for the keyboard and for screen readers
  el.appendChild(box);
  let from = [], shown = '', due = 0;
  const top = () => { const t = document.querySelector('.pf-top'); return t ? t.getBoundingClientRect().bottom : 0; };
  const seen = b => { const r = b.getBoundingClientRect(); return r.top >= top() - 2 && r.bottom <= innerHeight + 2; };
  const hide = () => { if (!box.hidden) { box.hidden = true; box.innerHTML = ''; } shown = ''; from = []; };
  function look() {
    due = 0;
    if (mq.matches) { hide(); return; }
    const all = [...el.querySelectorAll(GO)].filter(b => b.closest(ROW) && !b.closest(AWAY) && b.getBoundingClientRect().height > 5);
    if (!all.length || all.some(seen)) { hide(); return; }
    const row = all[0].parentElement, r = row.getBoundingClientRect(), pane = (row.closest('section') || row).getBoundingClientRect();
    const btns = [...row.querySelectorAll('button')].filter(b => b.getBoundingClientRect().height > 5), key = btns.map(b => b.outerHTML).join('');
    from = btns;
    if (key !== shown) {
      shown = key;
      box.replaceChildren(...btns.map((b, i) => {
        const c = b.cloneNode(true); // without its marks, so a board never takes the copy for its own button
        for (const x of [c, ...c.querySelectorAll('*')]) for (const a of [...x.attributes]) if (a.name.startsWith('data-') || a.name === 'id') x.removeAttribute(a.name);
        c.tabIndex = -1; c.dataset.dock = i; return c;
      }));
    }
    box.style.left = `${Math.round(Math.max(8, pane.left))}px`; box.style.maxWidth = `${Math.round(Math.max(r.width, pane.width))}px`;
    box.hidden = false;
  }
  const soon = () => { if (!due) due = requestAnimationFrame(look); };
  box.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-dock]'), real = b && from[+b.dataset.dock]; if (real && real.isConnected && !real.disabled) real.click(); });
  const eye = new MutationObserver(list => { if (list.some(m => !box.contains(m.target))) soon(); });
  eye.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'hidden', 'class'] });
  addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon);
  soon();
  return { stop() { eye.disconnect(); removeEventListener('scroll', soon); removeEventListener('resize', soon); cancelAnimationFrame(due); box.remove(); } };
}
