// Site tours: short guided walks through the home page and through each game's board. Each opens
// by itself the first time a device sees that page; the "Tour" button in the header replays the one
// for the page you're on. A step can spotlight a part of the page (sel, optionally widened to the
// nearest `up` ancestor); a step without a target is a centred card, and an `optional` step whose
// target isn't on screen is left out.

const STEPS = [
  { title: 'Welcome to Open Seat Games', text: 'Free board games to play with friends, each on your own phone or computer. No accounts and nothing to download. This quick tour shows you around.' },
  { sel: '#pf-name', pad: 8, title: 'Pick a name', text: 'This is how other players see you at the table. It stays on this device for next time.' },
  { sel: '.pf-games .pf-game', pad: 6, title: 'Start a table', text: 'Choose a game and tap Start a table. You get a 4-letter code to send to friends. Not enough people? Add bots to fill the empty seats. "How to play" explains the rules.' },
  { sel: '#pf-code', pad: 8, title: 'Join a friend', text: 'Got a code from a friend? Type it here and tap Join, or just open the invite link they sent you.' },
  { sel: '#pf-hints0', up: '.pf-check', pad: 8, title: 'Suggested moves', text: 'New to a game? Tick this before starting a table, and on your turn you get the 3 best moves with a Play button. The host can also switch it in the lobby.' },
  { sel: '#pf-open', up: '.pf-card', pad: 6, title: 'Open tables', text: 'Tables waiting for players show up here. Tap Join to take a seat.' },
  { sel: '#pf-tour', pad: 6, title: "That's it", text: 'Have fun! You can replay this tour anytime with the Tour button up here.' },
];
const DONE_KEY = 'osg-tour-done';

/** Has this device finished or skipped the tour stored under `key`? */
export function tourSeen(key = DONE_KEY) { try { return localStorage.getItem(key) === '1'; } catch { return true; } }
function markSeen(key) { try { localStorage.setItem(key, '1'); } catch { /* private mode */ } }

/** Steps for a game board, shared start and end around the game's own steps. */
export function gameSteps(name, steps) {
  return [
    { title: `How ${name} works here`, text: `A quick look around the ${name} table. Everything updates live for every player, and the board tells you when it's your turn.` },
    ...steps,
    { sel: '#pf-hints', optional: true, title: 'Suggested moves', text: 'This table has suggested moves on. On your turn, the 3 best moves show up here. Tap Play to make one, or ignore them and play your own way.' },
    { sel: '#pf-game details', optional: true, title: 'Full rules', text: 'Open this any time for the complete rules.' },
    { sel: '#pf-tour', title: "You're ready", text: 'Good luck! Tap Tour up here to see this again.' },
  ];
}

let active = null;

export function startTour({ steps = STEPS, key = DONE_KEY } = {}) {
  if (active) return;
  const STEPS_ALL = steps;
  steps = STEPS_ALL.filter(st => !st.optional || findTarget(st));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const opener = document.activeElement;
  const root = document.createElement('div');
  root.className = 'pf-tour';
  root.innerHTML = `<div class="pf-tour-hole" aria-hidden="true"></div>
    <div class="pf-tour-card" role="dialog" aria-modal="true" aria-labelledby="pf-tour-t" aria-describedby="pf-tour-x" tabindex="-1">
      <div class="pf-tour-head"><span class="pf-tour-n" id="pf-tour-n"></span><button type="button" class="pf-tour-skip" data-t="skip">Skip tour</button></div>
      <h2 id="pf-tour-t"></h2><p id="pf-tour-x"></p>
      <div class="pf-tour-foot"><div class="pf-tour-dots" aria-hidden="true">${steps.map(() => '<i></i>').join('')}</div>
        <button type="button" class="pf-btn" data-t="back">Back</button><button type="button" class="pf-btn primary" data-t="next">Next</button></div>
    </div>`;
  document.body.appendChild(root);
  const hole = root.querySelector('.pf-tour-hole'), card = root.querySelector('.pf-tour-card');
  let i = 0, target = null, raf = 0;

  const targetFor = findTarget;
  function place() {
    const step = steps[i], vw = innerWidth, vh = innerHeight, narrow = vw < 600;
    if (!target) {
      hole.hidden = true; card.classList.remove('pf-tour-sheet');
      card.style.left = Math.max(12, (vw - card.offsetWidth) / 2) + 'px';
      card.style.top = Math.max(12, (vh - card.offsetHeight) / 2) + 'px';
      return;
    }
    const r = target.getBoundingClientRect(), p = step.pad || 6;
    hole.hidden = false;
    Object.assign(hole.style, { left: r.left - p + 'px', top: r.top - p + 'px', width: r.width + 2 * p + 'px', height: r.height + 2 * p + 'px' });
    if (narrow) { card.classList.add('pf-tour-sheet'); card.style.left = ''; card.style.top = ''; return; }
    card.classList.remove('pf-tour-sheet');
    const cw = card.offsetWidth, ch = card.offsetHeight, gap = 14;
    let top = r.bottom + p + gap;
    if (top + ch > vh - 12) top = r.top - p - gap - ch;          // no room below: go above
    if (top < 12) top = Math.min(vh - ch - 12, Math.max(12, r.top + 12)); // tall target: overlap its top
    const left = Math.min(vw - cw - 12, Math.max(12, r.left + r.width / 2 - cw / 2));
    card.style.left = left + 'px'; card.style.top = top + 'px';
  }
  const queue = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };

  function show(n) {
    i = Math.max(0, Math.min(steps.length - 1, n));
    const step = steps[i];
    root.querySelector('#pf-tour-n').textContent = `${i + 1} of ${steps.length}`;
    root.querySelector('#pf-tour-t').textContent = step.title;
    root.querySelector('#pf-tour-x').textContent = step.text;
    root.querySelectorAll('.pf-tour-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
    root.querySelector('[data-t=back]').hidden = i === 0;
    root.querySelector('[data-t=next]').textContent = i === steps.length - 1 ? 'Done' : i === 0 ? 'Show me around' : 'Next';
    root.querySelector('[data-t=skip]').hidden = i === steps.length - 1;
    target = targetFor(step);
    if (target) {
      const r = target.getBoundingClientRect(), narrow = innerWidth < 600;
      // keep the target clear of the header, and (on phones) of the bottom sheet
      const top = 64, bottom = innerHeight - (narrow ? card.offsetHeight + 24 : 24);
      if (r.top < top || r.bottom > bottom) {
        const y = scrollY + r.top - (narrow ? top : Math.max(top, (innerHeight - r.height) / 3));
        scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    place(); queue();
    card.focus({ preventScroll: true });
  }
  function close() {
    markSeen(key);
    removeEventListener('resize', queue); removeEventListener('scroll', queue, true);
    document.removeEventListener('keydown', onKey, true);
    cancelAnimationFrame(raf); clearInterval(tick);
    root.remove(); active = null;
    if (opener && opener.focus && document.contains(opener)) opener.focus({ preventScroll: true });
  }
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); if (i < steps.length - 1) show(i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
    else if (e.key === 'Tab') { // keep focus inside the card
      const f = [...card.querySelectorAll('button:not([hidden])')];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === card)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  root.addEventListener('click', e => {
    const b = e.target.closest('button[data-t]'); if (!b) return;
    if (b.dataset.t === 'skip') close();
    else if (b.dataset.t === 'back') show(i - 1);
    else if (i === steps.length - 1) close(); else show(i + 1);
  });
  addEventListener('resize', queue); addEventListener('scroll', queue, true);
  document.addEventListener('keydown', onKey, true);
  // the page may re-render (e.g. the open-tables list refreshes): find the target again if it was replaced
  const tick = setInterval(() => { if (target && !document.contains(target)) { target = targetFor(steps[i]); queue(); } }, 500);
  active = { close };
  show(0);
}
export function closeTour() { if (active) active.close(); }

function findTarget(step) {
  if (!step.sel) return null;
  let el = document.querySelector(step.sel);
  if (el && step.up) el = el.closest(step.up) || el;
  if (!el || el.closest('[hidden]')) return null;
  const r = el.getBoundingClientRect();
  return r.width || r.height ? el : null;
}
