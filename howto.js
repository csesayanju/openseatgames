// Illustrated "How to play" slides shown over a game board. Each game provides its slides in
// games/<id>/howto.js as [{ title, text, art }] where art is an HTML/SVG picture drawn with the
// game's own colours (the picture sits inside the game's root class, e.g. .tm, so its palette applies).
// Opens by itself the first time a device plays a game; the header "How to play" button reopens it.

let active = null;

export function howtoSeen(key) { try { return localStorage.getItem(key) === '1'; } catch { return true; } }
function markSeen(key) { try { localStorage.setItem(key, '1'); } catch { /* private mode */ } }

/**
 * @param {{ name: string, slides: {title:string,text:string,art:string}[], rootClass: string, key: string }} o
 */
export function openHowTo({ name, slides, rootClass, key }) {
  if (active || !slides || !slides.length) return;
  const opener = document.activeElement;
  const root = document.createElement('div');
  root.className = 'ht-overlay';
  root.innerHTML = `<div class="ht-sheet" role="dialog" aria-modal="true" aria-labelledby="ht-t" aria-describedby="ht-x" tabindex="-1">
      <div class="ht-head"><span class="ht-kicker">How to play ${esc(name)}</span><span class="ht-n" id="ht-n"></span>
        <button type="button" class="ht-skip" data-h="skip">Skip</button></div>
      <div class="ht-art ${rootClass}" aria-hidden="true"></div>
      <h2 id="ht-t"></h2><p id="ht-x"></p>
      <div class="ht-foot"><div class="ht-dots" aria-hidden="true">${slides.map(() => '<i></i>').join('')}</div>
        <button type="button" class="pf-btn" data-h="back">Back</button><button type="button" class="pf-btn primary" data-h="next">Next</button></div>
    </div>`;
  document.body.appendChild(root);
  const sheet = root.querySelector('.ht-sheet'), art = root.querySelector('.ht-art');
  let i = 0;
  function show(n) {
    i = Math.max(0, Math.min(slides.length - 1, n));
    const sl = slides[i];
    root.querySelector('#ht-n').textContent = `${i + 1} of ${slides.length}`;
    art.innerHTML = sl.art;
    art.classList.remove('ht-in'); void art.offsetWidth; art.classList.add('ht-in');
    root.querySelector('#ht-t').textContent = sl.title;
    root.querySelector('#ht-x').innerHTML = sl.text; // trusted, authored with the game
    root.querySelectorAll('.ht-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
    root.querySelector('[data-h=back]').hidden = i === 0;
    root.querySelector('[data-h=next]').textContent = i === slides.length - 1 ? "Let's play" : 'Next';
    root.querySelector('[data-h=skip]').textContent = i === slides.length - 1 ? 'Close' : 'Skip';
    sheet.focus({ preventScroll: true });
  }
  function close() {
    markSeen(key);
    document.removeEventListener('keydown', onKey, true);
    root.remove(); active = null;
    if (opener && opener.focus && document.contains(opener)) opener.focus({ preventScroll: true });
  }
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); if (i < slides.length - 1) show(i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
    else if (e.key === 'Tab') {
      const f = [...sheet.querySelectorAll('button:not([hidden])')];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === sheet)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  root.addEventListener('click', e => {
    if (e.target === root) { close(); return; }
    const b = e.target.closest('button[data-h]'); if (!b) return;
    if (b.dataset.h === 'skip') close();
    else if (b.dataset.h === 'back') show(i - 1);
    else if (i === slides.length - 1) close(); else show(i + 1);
  });
  // swipe between slides on touch screens
  let x0 = null;
  sheet.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  sheet.addEventListener('touchend', e => {
    if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
  });
  document.addEventListener('keydown', onKey, true);
  active = { close };
  show(0);
}
export function closeHowTo() { if (active) active.close(); }

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
