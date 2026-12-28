// Site tours: short guided walks through the home page and the How to play pages. Each opens by
// itself the first time a device sees that page; the "Tour" button in the header replays it.
// (During a game, the header button opens the game's illustrated How to play instead: howto.js.)
// A step can spotlight a part of the page (sel, optionally widened to the
// nearest `up` ancestor); a step without a target is a centred card, and an `optional` step whose
// target isn't on screen is left out.

const STEPS = [
  { title: 'Welcome to Open Seat Games', text: 'Free board games to play with friends, each on your own phone or computer. No accounts and nothing to download. This quick tour shows you around.' },
  { sel: '.pf-games .pf-game', pad: 6, title: 'Start a table', text: 'Choose a game and tap Start a table. You get a 4-letter code to send to friends. Not enough people? Add bots to fill the empty seats. New to the game? Turn on suggested moves in the lobby. "How to play" explains the rules.' },
  { sel: '#pf-code', pad: 8, title: 'Join a friend', text: 'Got a code from a friend? Type it here and tap Join, or just open the invite link they sent you.' },
  { sel: '#pf-look', pad: 6, title: 'Change the look', text: 'Every game also comes in a Desi Tadka and a বাংলা look: new colours, story, music and words, same rules. On a phone this button also holds sound and music.' },
  { sel: '#pf-tables:not([hidden])', pad: 6, optional: true, title: 'Waiting for players', text: 'Tables with a free seat show up here. Tap Join to sit down.' },
  { sel: '#pf-tour', pad: 6, title: "That's it", text: 'Have fun! Replay this tour anytime with the Tour button, and set sound and music with the speaker button.' },
];
/** The same tour in Bengali, for the বাংলা look. */
const STEPS_BN = [
  { title: 'Open Seat Games-এ স্বাগত', text: 'বন্ধুদের সঙ্গে বিনা পয়সার বোর্ড গেম, যে যার ফোন বা কম্পিউটার থেকে। অ্যাকাউন্ট লাগে না, কিছু নামাতেও হয় না। চলো, একবার ঘুরিয়ে দেখাই।' },
  { sel: '.pf-games .pf-game', pad: 6, title: 'টেবিল খোলো', text: 'একটা খেলা বেছে "টেবিল খোলো" ছুঁলেই চার অক্ষরের একটা কোড পাবে, সেটা বন্ধুদের পাঠাও। লোক কম? খালি সিটে বট বসিয়ে দাও। খেলাটা নতুন? লবিতে চালের পরামর্শ চালু করো। নিয়ম জানতে "কীভাবে খেলবে" দেখো।' },
  { sel: '#pf-code', pad: 8, title: 'বন্ধুর টেবিলে যাও', text: 'বন্ধু কোড পাঠিয়েছে? এখানে লিখে "যোগ দাও" ছোঁও, নয়তো বন্ধুর পাঠানো লিংকটা সোজা খোলো।' },
  { sel: '#pf-look', pad: 6, title: 'রূপ বদলাও', text: 'প্রতিটা খেলার দেসি তড়কা আর বাংলা রূপও আছে: নতুন রং, গল্প, গান আর ভাষা, নিয়ম একই। ফোনে এই বোতামেই শব্দ আর গানও পাবে।' },
  { sel: '#pf-tables:not([hidden])', pad: 6, optional: true, title: 'খেলোয়াড়ের অপেক্ষায়', text: 'যে টেবিলে সিট খালি, সেগুলো এখানে দেখা যায়। "যোগ দাও" ছুঁয়ে বসে পড়ো।' },
  { sel: '#pf-tour', pad: 6, title: 'ব্যস, এইটুকুই', text: 'জমিয়ে খেলো! "ঘুরে দেখো" ছুঁলে এই ঘোরাটা আবার দেখতে পাবে, আর স্পিকারের বোতাম থেকে শব্দ আর গান ঠিক করে নিও। ওপরের "রূপ" থেকে পুরো সাইটের রং আর ভাষা বদলানো যায়।' },
];
/** The same tour in Hinglish, for the Desi Tadka look. */
const STEPS_DESI = [
  { title: 'Open Seat Games mein swagat hai', text: 'Doston ke saath free board games, sab apne phone ya computer se. Na account, na download. Chalo, ek chhota sa tour.' },
  { sel: '.pf-games .pf-game', pad: 6, title: 'Table lagao', text: 'Game chuno aur "Table lagao" dabao. 4-letter code milega, woh doston ko bhejo. Log kam hain? Khaali seats pe bots bula lo. Game naya hai? Lobby mein salah chalu kar lo. Rules ke liye "Kaise khelte hain" dekho.' },
  { sel: '#pf-code', pad: 8, title: 'Dost ke table pe jao', text: 'Dost ne code bheja? Yahan likho aur "Join karo" dabao, ya seedha unka bheja invite link kholo.' },
  { sel: '#pf-look', pad: 6, title: 'Look badlo', text: 'Har game ka ek Desi Tadka aur ek বাংলা look bhi hai: naye rang, kahani, music aur bhasha, rules wahi. Phone pe isi button mein sound aur music bhi hai.' },
  { sel: '#pf-tables:not([hidden])', pad: 6, optional: true, title: 'Khiladiyon ka intezaar', text: 'Jin tables pe seat khaali hai, woh yahan dikhte hain. "Join karo" dabao aur baith jao.' },
  { sel: '#pf-tour', pad: 6, title: 'Bas, itna hi', text: 'Mazze se khelo! Tour dobara dekhna ho toh upar "Tour" dabao, aur speaker wale button se sound aur music set karo.' },
];
const bn = () => document.documentElement.lang === 'bn';
const desi = () => document.documentElement.dataset.look === 'desi';
const DONE_KEY = 'osg-tour-done';

/** Has this device finished or skipped the tour stored under `key`? */
export function tourSeen(key = DONE_KEY) { try { return localStorage.getItem(key) === '1'; } catch { return true; } }
function markSeen(key) { try { localStorage.setItem(key, '1'); } catch { /* private mode */ } }

let active = null;

/**
 * Start a tour. Steps are { title, text, sel?, up?, pad?, optional?, art? }. `art` is an HTML picture
 * shown in the card (drawn inside `artClass`, e.g. a game's root class so its colours apply), and
 * `html: true` lets `text` carry simple markup. `kicker` labels the card ("How to play Tidemark"). `onClose` runs when it is finished or skipped.
 */
export function startTour({ steps, key = DONE_KEY, artClass = '', kicker = '', firstLabel, lastLabel, onClose } = {}) {
  if (active) return;
  const B = bn(), D = !B && desi(); // the বাংলা and Desi Tadka looks: the tour's own words in Bengali or Hinglish
  steps = steps || (B ? STEPS_BN : D ? STEPS_DESI : STEPS);
  firstLabel = firstLabel || (B ? 'ঘুরিয়ে দেখাও' : D ? 'Dikhao' : 'Show me around'); lastLabel = lastLabel || (B ? 'হয়ে গেছে' : D ? 'Ho gaya' : 'Done');
  const L = B ? { skip: 'থাক', skipTour: 'থাক, পরে দেখব', back: 'পিছনে', next: 'এগোও', of: (a, b) => `${a}/${b}` }
    : D ? { skip: 'Chhodo', skipTour: 'Tour chhodo', back: 'Peeche', next: 'Aage', of: (a, b) => `${a}/${b}` }
    : { skip: 'Skip', skipTour: 'Skip tour', back: 'Back', next: 'Next', of: (a, b) => `${a} of ${b}` };
  const STEPS_ALL = steps;
  steps = STEPS_ALL.filter(st => !st.optional || findTarget(st));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const opener = document.activeElement;
  const root = document.createElement('div');
  root.className = 'pf-tour';
  root.innerHTML = `<div class="pf-tour-hole" aria-hidden="true"></div>
    <div class="pf-tour-card" role="dialog" aria-modal="true" aria-labelledby="pf-tour-t" aria-describedby="pf-tour-x" tabindex="-1">
      <div class="pf-tour-head">${kicker ? `<span class="pf-tour-k">${kicker}</span>` : ''}<span class="pf-tour-n" id="pf-tour-n"></span><button type="button" class="pf-tour-skip" data-t="skip">${kicker ? L.skip : L.skipTour}</button></div>
      <div class="pf-tour-art ht-art ${artClass}" aria-hidden="true" hidden></div>
      <h2 id="pf-tour-t"></h2><p id="pf-tour-x"></p>
      <div class="pf-tour-foot"><div class="pf-tour-dots" aria-hidden="true">${steps.map(() => '<i></i>').join('')}</div>
        <button type="button" class="pf-btn" data-t="back">${L.back}</button><button type="button" class="pf-btn primary" data-t="next">${L.next}</button></div>
    </div>`;
  document.body.appendChild(root);
  const hole = root.querySelector('.pf-tour-hole'), card = root.querySelector('.pf-tour-card');
  let i = 0, target = null, raf = 0;

  const targetFor = findTarget;
  const artEl = root.querySelector('.pf-tour-art');
  /** Shrink a picture that is wider than the card so nothing gets cut off. */
  function fitArt() {
    if (artEl.hidden) return;
    artEl.style.zoom = '';
    const z0 = parseFloat(getComputedStyle(artEl).zoom) || 1;
    const inner = Math.max(...[...artEl.children].map(c => c.scrollWidth)), room = artEl.clientWidth - 16;
    if (inner > room) artEl.style.zoom = String(Math.max(.55, z0 * room / inner));
  }
  function place() {
    const step = steps[i], vw = innerWidth, vh = innerHeight, narrow = vw < 600;
    if (!target) {
      hole.hidden = true; card.classList.remove('pf-tour-sheet'); card.style.width = ''; fitArt();
      card.style.left = Math.max(12, (vw - card.offsetWidth) / 2) + 'px';
      card.style.top = Math.max(12, (vh - card.offsetHeight) / 2) + 'px';
      return;
    }
    const r = target.getBoundingClientRect(), p = step.pad || 6;
    hole.hidden = false;
    Object.assign(hole.style, { left: r.left - p + 'px', top: r.top - p + 'px', width: r.width + 2 * p + 'px', height: r.height + 2 * p + 'px' });
    if (narrow) { card.classList.add('pf-tour-sheet'); card.style.left = ''; card.style.top = ''; card.style.width = ''; fitArt(); return; }
    card.classList.remove('pf-tour-sheet');
    card.style.width = ''; fitArt();
    let cw = card.offsetWidth, ch = card.offsetHeight;
    const gap = 16, m = 12, MIN_W = 290;
    const clampTop = t => Math.min(vh - ch - m, Math.max(64, t));
    const spaceR = vw - m - (r.right + p + gap), spaceL = r.left - p - gap - m;
    // narrow the card (down to MIN_W) if that lets it sit beside the target instead of on top of it
    const fit = space => { if (space < cw) { card.style.width = space + 'px'; fitArt(); cw = card.offsetWidth; ch = card.offsetHeight; } return ch <= vh - 64 - m; };
    let left, top;
    if (spaceR >= MIN_W && fit(spaceR)) { left = r.right + p + gap; top = clampTop(r.top); }              // beside, on the right
    else if (spaceL >= MIN_W && fit(spaceL)) { left = r.left - p - gap - cw; top = clampTop(r.top); }     // beside, on the left
    else {
      card.style.width = ''; fitArt(); cw = card.offsetWidth; ch = card.offsetHeight;
      left = Math.min(vw - cw - m, Math.max(m, r.left + r.width / 2 - cw / 2));
      if (r.bottom + p + gap + ch <= vh - m) top = r.bottom + p + gap;                                     // below
      else if (r.top - p - gap - ch >= 64) top = r.top - p - gap - ch;                                      // above
      else { left = vw - cw - m; top = vh - ch - m; }                                                       // big target: tuck into the corner
    }
    card.style.left = left + 'px'; card.style.top = top + 'px';
  }
  const queue = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };

  let settle = 0;
  /** Scroll so the target is clear of the header and (on phones) of the bottom sheet. */
  function reveal(behavior) {
    if (!target || !document.contains(target)) return;
    const r = target.getBoundingClientRect(), narrow = innerWidth < 600;
    const top = 64, bottom = innerHeight - (narrow ? card.offsetHeight + 24 : 24);
    if (r.top < top || (r.bottom > bottom && r.height < bottom - top)) {
      const y = scrollY + r.top - (narrow ? top : Math.max(top, (innerHeight - r.height) / 3));
      scrollTo({ top: Math.max(0, y), behavior });
    } else if (r.bottom > bottom && r.top > top) scrollTo({ top: Math.max(0, scrollY + r.top - top), behavior }); // taller than the room: show its top
  }
  function show(n) {
    i = Math.max(0, Math.min(steps.length - 1, n));
    const step = steps[i];
    root.querySelector('#pf-tour-n').textContent = L.of(i + 1, steps.length);
    root.querySelector('#pf-tour-t').textContent = step.title;
    root.querySelector('#pf-tour-x')[step.html ? 'innerHTML' : 'textContent'] = step.text; // html only for text written with the site
    const art = artEl;
    art.hidden = !step.art; art.innerHTML = step.art || '';
    card.classList.toggle('has-art', !!step.art);
    if (step.art) { art.classList.remove('ht-in'); void art.offsetWidth; art.classList.add('ht-in'); }
    root.querySelectorAll('.pf-tour-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
    root.querySelector('[data-t=back]').hidden = i === 0;
    root.querySelector('[data-t=next]').textContent = i === steps.length - 1 ? lastLabel : i === 0 ? firstLabel : L.next;
    root.querySelector('[data-t=skip]').hidden = i === steps.length - 1;
    target = targetFor(step);
    reveal(reduce ? 'auto' : 'smooth');
    // a quick run of clicks can cut a smooth scroll short: check again once it has settled
    clearTimeout(settle); settle = setTimeout(() => reveal('auto'), 700);
    place(); queue();
    card.focus({ preventScroll: true });
  }
  function close() {
    markSeen(key);
    removeEventListener('resize', queue); removeEventListener('scroll', queue, true);
    document.removeEventListener('keydown', onKey, true);
    cancelAnimationFrame(raf); clearInterval(tick); clearTimeout(settle);
    root.remove(); active = null;
    if (onClose) onClose();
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
