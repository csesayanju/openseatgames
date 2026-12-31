// A table on a phone: the whole game on one screen. The board's parts are shared out over a few tabs in a bar at the
// bottom: the first has everything you need for a move, the others the scores, the news and the stories. The map (or
// the one part that can give way) is made as tall as the space that is left. Wider screens keep the board as it is.
//
//   const phone = phoneBoard(boardEl, id, look, main);   phone.update() after a redraw · phone.show(el) opens its tab
//
// A new game needs a line in TABS: tab -> its parts in order (the [data-r] names, or a selector); a part may be in two
// tabs. Parts nobody names (the news, the rules, the stories) go to "more". `fit` is the part that gives way: 'svg' (a
// drawing, scaled) or 'tall' (a drawn map with signs on it, squeezed so the print stays readable), with its least height.
// `move` puts a [data-r] into another part. `jump`: a tap on the first selector goes to the first tab (what it shows is
// drawn there) when the others are all on the board after it. Small-screen sizes of a game's parts are at the end of its own stylesheet.
const TABS = {
  tidemark: { play: ['prices', 'river', 'status'], orders: ['orders'], players: ['players'], move: { news: 'orders' } },
  fogbound: { play: ['map', 'status'], players: ['night'], fit: ['svg', 'map', 260] },
  emberdeep: { play: ['status', 'tunnel', 'cave'], players: ['players'] },
  kitefall: { play: ['gust', 'hand', 'status'], players: ['players', 'scores'] },
  nightfeast: { play: ['market', 'status'], goals: ['cravings'], players: ['players'] },
  glasshouse: { play: ['market', 'supply'], goals: ['nats'], players: ['players'] },
  ironvale: { play: ['status', 'map'], stock: ['stacks', 'markets'], players: ['players'], fit: ['svg', 'map', 280] },
  steamreach: { play: ['status', 'map'], stock: ['goods'], players: ['players'], fit: ['svg', 'map', 280] },
  loomhall: { play: ['status', 'wheel', 'mypane'], goals: ['patterns'], players: ['players'], move: { legend: 'patterns' } },
  footlight: { map: ['status', 'map'], cards: ['status', 'mine', 'market'], players: ['players'], fit: ['tall', '.fl-map', 330] },
  farholm: { play: ['status', 'offer', 'map', 'hand', 'desk'], cards: ['cards'], players: ['players'], fit: ['svg', 'map', 264] },
  railspan: { play: ['status', 'cards', 'map'], goals: ['tickets', 'can'], players: ['players'], jump: [['[data-ticket]', '[data-ticket][aria-pressed="true"]']], fit: ['svg', 'map', 240] },
  tilewick: { play: ['map'], players: ['players', 'holds'] },
  marchmoor: { play: ['status', 'map'], cards: ['cards', 'provs'], players: ['players'], jump: [['[data-p]', '[data-p].on']], fit: ['svg', 'map', 260] },
  deedham: { play: ['status', 'offer', 'debt', 'town'], mine: ['offer', 'debt', 'mine', 'desk'], players: ['players'] },
  pollbury: { play: ['status', 'map', 'act'], players: ['players'], fit: ['svg', 'map', 210] },
  dawnchalk: { play: ['status', 'strokepane', 'mypane'], players: ['players'] },
  floodward: { play: ['status', 'river', 'hand'], players: ['crew', 'lastpane'], fit: ['tall', '.fw-map', 250] },
  glimpse: { play: ['stage', 'glimpses'], stock: ['left'], players: ['players', 'last'] },
  hopnight: { play: ['status', 'stalls'], players: ['reveal', 'players', 'stamps'], fit: ['tall', '.hn-map', 290] },
  shoalhold: { play: ['status', 'river', 'hand'], cards: ['hand', 'fc'], players: ['tide', 'players', 'isles'], fit: ['svg', 'river', 210], jump: [['[data-c]', '.sh-card.on'], ['[data-fd],[data-fs]', '[data-fd].on', '[data-fs].on']] },
  masterhall: { play: ['status', 'house', 'shops'], goals: ['house', 'board', 'halls'], players: ['players'], fit: ['tall', '.mh-map', 344] },
};
const WORDS = {
  '': { play: 'Board', map: 'Map', cards: 'Cards', orders: 'Orders', goals: 'Goals', stock: 'Stock', mine: 'Yours', players: 'Players', more: 'More', bar: 'Parts of the board' },
  desi: { play: 'Board', map: 'Map', cards: 'Patte', orders: 'Orders', goals: 'Goals', stock: 'Maal', mine: 'Tumhara', players: 'Players', more: 'Aur', bar: 'Board ke hisse' },
  bangla: { play: 'বোর্ড', map: 'ম্যাপ', cards: 'তাস', orders: 'অর্ডার', goals: 'লক্ষ্য', stock: 'মাল', mine: 'তোমার', players: 'খেলোয়াড়', more: 'আরও', bar: 'বোর্ডের অংশ' },
};
const ICON = {
  play: '<path d="M4 4h16v16H4zM4 12h16M12 4v16"/>', map: '<path d="M9 5 4 7v12l5-2 6 2 5-2V5l-5 2zM9 5v12M15 7v12"/>',
  cards: '<path d="M5 6h9v13H5zM14 8l5 1.5L16 19"/>', orders: '<path d="M6 4h12v16H6zM9 9h6M9 13h6"/>', goals: '<path d="M6 21V4M6 5h11l-2.5 3.5L17 12H6"/>',
  stock: '<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>', mine: '<path d="M5 20c0-4 3-6 7-6s7 2 7 6M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7"/>',
  players: '<path d="M3 19c0-3 2-5 5.500-5s5.500 2 5.500 5M8.500 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M16 14c3 0 5 2 5 5M15.500 5a3 3 0 0 1 0 6"/>', more: '<path d="M6 12h.01M12 12h.01M18 12h.01"/>',
};
export const PHONE = '(max-width:560px)';
export const phoneGames = Object.keys(TABS);
/** The map of a game that has one (a selector), for the big screen. */
export const mapOf = id => { const f = TABS[id] && TABS[id].fit; return !f ? '' : /^[.#]/.test(f[1]) ? f[1] : `[data-r="${f[1]}"]`; };
const EXTRA = ['fit', 'move', 'jump'];
/** What a game's line names: its parts, or its tabs (for tests/phone.test.mjs). */
export const phoneParts = (id, tabs = false) => { const c = TABS[id], t = Object.keys(c).filter(k => !EXTRA.includes(k)); return tabs ? t : [...t.flatMap(k => c[k]), ...(c.fit ? [c.fit[1]] : []), ...Object.entries(c.move || {}).flat()]; };

/** `main` gets the bar of tabs; in the replay there is none, and the board lives in a box (`stage`) instead of the page. */
export function phoneBoard(el, id, look, main, stage = null) {
  const cfg = TABS[id], board = el.querySelector('[class$="-board"],.board');
  if (!cfg || !board) return null;
  const W = WORDS[look] || WORDS[''], mq = matchMedia(PHONE), names = Object.keys(cfg).filter(k => !EXTRA.includes(k));
  const parts = [...board.children].flatMap(col => { col.dataset.pcol = ''; return [...col.children]; }).filter(x => x.tagName !== 'STYLE');
  const partOf = q => { const n = el.querySelector(/^[.#]/.test(q) ? q : `[data-r="${q}"]`); return n && parts.find(p => p.contains(n)); };
  if (mq.matches) for (const [q, to] of Object.entries(cfg.move || {})) { const a = el.querySelector(`[data-r="${q}"]`), b = el.querySelector(`[data-r="${to}"]`); if (a && b) b.after(a); }
  let n = 1;
  for (const t of names) for (const q of cfg[t]) {
    const p = partOf(q); if (!p) { console.error(`phone: ${id} has no part "${q}"`); continue; }
    p.dataset.pt = p.dataset.pt ? `${p.dataset.pt} ${t}` : t; if (!p.style.getPropertyValue('--po')) p.style.setProperty('--po', n++);
  }
  for (const p of parts) if (!p.dataset.pt) { p.dataset.pt = 'more'; p.style.setProperty('--po', 90); }
  const has = t => parts.some(p => p.dataset.pt.split(' ').includes(t));
  const tabs = [...names, 'more'].filter(has);
  if (mq.matches) for (const p of parts) if (p.tagName === 'DETAILS' && !p.classList.contains('rules')) p.open = true; // a tab of its own: nothing to fold away
  const bar = document.createElement('div');
  bar.className = 'pf-tabs'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', W.bar);
  bar.innerHTML = tabs.map(t => `<button type="button" data-tab="${t}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t]}</svg><span>${W[t]}</span></button>`).join('');
  if (main) { main.appendChild(bar); main.dataset.tabs = ''; }
  let now = '';
  const at = {}; // where each tab was scrolled to
  function open(t, top = false) {
    if (t !== now) {
      if (now) at[now] = scrollY;
      now = t; el.dataset.ptab = t; if (main) main.dataset.tabs = t;
      bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tab === t)));
      if (mq.matches) { fit(); (stage || window).scrollTo(0, top || stage ? 0 : at[t] || 0); }
    }
  }
  const onBar = e => { const b = e.target.closest('button[data-tab]'); if (b) { if (b.dataset.tab === now) scrollTo({ top: 0, behavior: 'smooth' }); else open(b.dataset.tab); } };
  bar.addEventListener('click', onBar);
  // noted before the board answers the tap (it draws itself again, and the button is gone), looked at after it
  const onJump = e => { const j = now !== tabs[0] && mq.matches && cfg.jump.find(([tap]) => e.target.closest(tap)); if (j) setTimeout(() => { if (j.slice(1).every(q => el.querySelector(q))) open(tabs[0], true); }); };
  if (cfg.jump) el.addEventListener('click', onJump, true);

  /* The part that gives way. During a turn it only gets smaller (a map that grows and shrinks with every hint text would
     be worse than one a little too small). It is measured afresh when your next turn begins, or the screen turns. */
  const [how, sel, least] = cfg.fit || [], flex = sel && el.querySelector(/^[.#]/.test(sel) ? sel : `[data-r="${sel}"]`);
  let size = 0, floor = 0; // floor: the least height at which every sign has been on the map; kept, so it doesn't pump with every turn
  const clear = () => { size = 0; if (flex) { delete flex.dataset.fit; flex.style.removeProperty('--fit'); } };
  // the drawings of a squeezed map are stretched with it, so roads and people still meet the signs
  const stretch = () => { if (size && how === 'tall') flex.querySelectorAll('svg.tall').forEach(x => x.setAttribute('preserveAspectRatio', 'none')); };
  function fit() { squeeze(); unclip(); }
  function squeeze() {
    if (!flex || !mq.matches || !flex.getClientRects().length) return; stretch();
    const shape = how === 'svg' ? flex.querySelector('svg') : flex; if (!shape) return;
    const vis = parts.filter(p => p.getClientRects().length); if (vis.some(p => p.dataset.r === 'offer')) return; // a trade comes and goes
    const head = el.getBoundingClientRect().top, tall = Math.max(...vis.map(p => p.getBoundingClientRect().bottom)) - head;
    const over = tall + 6 - (stage ? stage.clientHeight - 16 : innerHeight - bar.offsetHeight - head - scrollY);
    const h = shape.getBoundingClientRect().height; if (over < 2 || !h) return;
    const tips = stage ? null : document.getElementById('pf-hints'), tip = tips && !tips.hidden ? tips.offsetHeight : 0; // suggestions may not eat the map: it keeps most of the size it has without them
    const next = Math.max(least, floor, h - over, Math.min(h, (h - over + tip) * 0.85)); if (size && next > size - 2) return;
    size = next; flex.dataset.fit = how;
    flex.style.setProperty('--fit', `${Math.floor(size)}px`); stretch();
  }
  /** Signs stand at a share of the map's height but keep their own size, so a low one can hang over the edge: move it up
   *  as far as the sign above it allows, and only then make the map taller. A map with data-own spaces its signs itself. */
  function unclip() {
    if (how !== 'tall' || 'own' in flex.dataset || !size || !mq.matches || !flex.getClientRects().length) return;
    const signs = [...flex.querySelectorAll('li,.mh-shop,.hn-stall,.hn-shut')].filter(x => getComputedStyle(x).position === 'absolute');
    for (let k = 0; k < 14; k++) {
      signs.forEach(x => { x.style.translate = ''; });
      const edge = flex.getBoundingClientRect().bottom - 3, box = signs.map(x => { const r = x.getBoundingClientRect(), b = x.querySelector('button'); return { l: r.left, r: r.right, t: r.top, b: Math.max(r.bottom, b ? b.getBoundingClientRect().bottom : 0) }; });
      let left = 0;
      box.forEach((s, n) => {
        const over = s.b - edge; if (over <= 0) return;
        const above = Math.max(-1e4, ...box.filter(o => o !== s && o.t < s.t && o.l < s.r && o.r > s.l).map(o => o.b)), up = Math.min(over, Math.max(0, s.t - above - 3));
        signs[n].style.translate = `0 ${-up}px`; left = Math.max(left, over - up);
      });
      if (left < 1) break;
      floor = size += left; flex.style.setProperty('--fit', `${Math.ceil(size)}px`);
    }
  }
  let myTurn = false;
  /** A new turn of yours: the map may grow back after something tall (tickets, a card, a long hint) has gone. */
  function regrow() {
    if (!size) return;
    const was = size; clear(); fit();
    if (size > was && size - was < 14) { size = was; flex.style.setProperty('--fit', `${Math.floor(size)}px`); } // hardly a difference: keep still
  }
  // a hint longer than its two lines opens on a tap
  const onHint = e => { const h = mq.matches && !e.target.closest('button,a') && e.target.closest('[class$="-hint"],[class$="-trayhint"],.hint'); if (h && (h.dataset.full !== undefined || h.scrollHeight > h.clientHeight + 2)) h.toggleAttribute('data-full'); };
  el.addEventListener('click', onHint);
  let wide = innerWidth, high = innerHeight, late = 0;
  const onSize = () => { if (innerWidth === wide && Math.abs(innerHeight - high) < 120) return; wide = innerWidth; high = innerHeight; floor = 0; clear(); fit(); };
  addEventListener('resize', onSize);
  open(tabs[0]);
  return {
    get on() { return mq.matches; },
    update(mine) { if (!mq.matches) return; if (mine && !myTurn) regrow(); myTurn = !!mine; fit(); clearTimeout(late); late = setTimeout(fit, 400); }, // again when the look's words are in
    /** Open the tab that holds this part of the board, if it isn't on screen. */
    show(x) { const p = mq.matches && x && parts.find(y => y.contains(x)); if (p && !p.dataset.pt.split(' ').includes(now)) { open(p.dataset.pt.split(' ')[0], true); return true; } return false; },
    /** Open the tab that shows the most of these parts. */
    best(list) {
      if (!mq.matches || !list.length) return;
      const n = t => list.filter(x => parts.some(p => p.contains(x) && p.dataset.pt.split(' ').includes(t))).length;
      const [a, ...rest] = tabs; open(n(a) ? a : rest.reduce((x, t) => (n(t) > n(x) ? t : x), a), true);
    },
    destroy() { el.removeEventListener('click', onJump, true); el.removeEventListener('click', onHint); removeEventListener('resize', onSize); clearTimeout(late); bar.remove(); if (main) delete main.dataset.tabs; },
  };
}
