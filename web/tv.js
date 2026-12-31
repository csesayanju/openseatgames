// The big screen: a table on a TV or a laptop for the whole room (#CODE~TV). It joins as a watcher the server never sends
// a hidden card, and it can't move. A screen that opened the table (or was given it) is its host: `host` below is its
// buttons, made by room.js. The board is made as big as the screen allows; beside it whose turn it is, the news,
// the evening's score and the code to join. room.js runs the table as usual and hands every state to this panel.
import { GAMES, W, $, esc, langHTML, lookName, bare, siteBase } from './core.js?v=my93iful';
import { qrSVG } from './qr.js?v=my93iful';
import { mapOf } from './phone.js?v=my93iful';
import { nightWords, scoreHTML, listHTML, gameNo, champLine, nextName } from './night.js?v=my93iful';

// parts that are for a player's own hands, or that the panel says itself
const OFF = ['log', 'act', 'riveract', 'hand', 'handlabel', 'bid', 'desk', 'fc', 'stories', 'rules', 'zoom', 'bank', 'live', 'markethint', 'provs', 'overlay', 'legend', 'stacks', 'glimpses', 'holds', 'stamps', 'lore'];
const MIN = 760, MAX = 1900, STEP = 95; // widths tried for the board, in its own pixels

export function tvPanel(main, code) {
  const root = document.documentElement; root.classList.add('pf-tv');
  const side = document.createElement('aside'); side.className = 'tv-side'; side.id = 'tv-side'; main.appendChild(side);
  let el = null, hidden = [], best = 0, late = 0, idle = 0, snap = null, sideWas = '', wide = 0, last = null;
  const link = r => `${siteBase()}?s=tv#${r.private && r.key ? `${code}-${r.key}` : code}`;
  const full = r => (r.private && r.key ? `${code}-${r.key}` : code);

  /** Leave out what only a player needs; a pane with nothing left goes too. */
  function strip() {
    const board = el.querySelector('[class$="-board"],.board'); if (!board) return;
    el.querySelectorAll('[data-r]').forEach(x => { if (OFF.includes(x.dataset.r)) x.dataset.tvoff = ''; });
    hidden = [...board.children].flatMap(c => [...c.children]).filter(p => {
      const own = [...(p.dataset.r ? [p] : []), ...p.querySelectorAll('[data-r]')];
      return p.tagName === 'DETAILS' || p.querySelector('[class$="-stories"]') || (own.length && own.every(x => x.dataset.tvoff !== undefined));
    });
    hidden.forEach(p => { p.dataset.tvoff = ''; });
  }
  /** A small TV (960 px across) is not a phone: switch off the boards' narrow layouts, which stack everything in one column. */
  const muted = [];
  function wideRules() {
    if (innerWidth > 1100 || innerWidth <= innerHeight) return;
    for (const s of document.styleSheets) {
      if (!/\/games\//.test(s.href || '')) continue;
      try { for (const x of s.cssRules) if (x.media && /max-width:\s*(9\d\d|10\d\d)px/.test(x.media.mediaText)) { muted.push([x, x.media.mediaText]); x.media.mediaText = 'not all'; } } catch { /* not loaded yet: the next fit gets it */ }
    }
  }
  /** The width at which the board, enlarged to fill the space, comes out biggest. A game with a map gives the map the
   *  most room, as long as the print stays readable across the room. */
  function fit() {
    const box = $('pf-room'), res = $('pf-results'), over = res && !res.hidden, it = over ? res : el; if (!it || !box) return;
    main.classList.toggle('tv-over', !!over);
    const W0 = box.clientWidth, H0 = box.clientHeight; if (!W0 || !H0) return;
    if (!over && el.table3d && el.table3d.on) { // the 3D table fills the space by itself; only the row of players grows with the screen
      el.style.cssText = `width:${W0}px;height:${H0}px`; const row = el.querySelector('.tb-row'); if (row) { row.style.minHeight = ''; row.style.zoom = Math.max(0.8, H0 / 860); } best = 0; return;
    }
    el.style.height = ''; { const row = el.querySelector('.tb-row'); if (row) row.style.zoom = ''; }
    const q = !over && snap ? mapOf(snap.room.game) : '', map = q && el.querySelector(q), least = 1.22 * H0 / 1047;
    wideRules();
    const tries = []; it.style.zoom = 1;
    for (let w = over ? 620 : MIN; w <= (over ? 900 : MAX); w += STEP) {
      it.style.width = w + 'px';
      const shape = map && (map.querySelector('svg:not(.wide):not(.tall)') || map), z = Math.min(W0 / w, H0 * 0.985 / Math.max(1, it.scrollHeight));
      tries.push({ w, z, area: shape ? z * z * shape.clientWidth * shape.clientHeight : 0 });
    }
    const most = Math.max(...tries.map(t => t.z)), ok = map ? tries.filter(t => t.z >= Math.min(least, most * 0.9)) : tries;
    const { w: at, z: scale } = ok.reduce((a, t) => ((map ? t.area > a.area * 1.02 : t.z > a.z * 1.01) ? t : a));
    it.style.width = at + 'px'; best = Math.min(scale, over ? 2.2 : 3); it.style.zoom = best; wide = at;
    it.style.marginLeft = `${Math.max(0, (W0 / best - at) / 2)}px`;
  }
  const refit = () => { clearTimeout(late); late = setTimeout(fit, 450); }; // once the look's words are in
  /** Only when the board has outgrown its space (or shrunk a lot): a board that changes size with every move is no fun to watch. */
  function check() {
    const box = $('pf-room'), res = $('pf-results'), over = !!(res && !res.hidden); if (!el || !box) return;
    if (over !== main.classList.contains('tv-over')) { fit(); refit(); return; }
    if (over) { refit(); return; } if (!best) return;
    const h = el.scrollHeight * best; if (h > box.clientHeight + 3 || h < box.clientHeight * 0.72 && wide * best < box.clientWidth * 0.9) fit();
  }
  const name = r => bare(lookName(r.game, r.skin) || GAMES[r.game].meta.name);
  function turnLine(r) {
    const L = nightWords(); if (r.status !== 'playing') return '';
    const on = (r.actors || []).map(i => r.seats[i] && r.seats[i].name).filter(Boolean);
    return !on.length ? '' : on.length === r.seats.length && on.length > 1 ? L.all : on.length > 1 || (r.together && !(snap.view && snap.view.oneByOne)) ? L.still(on.join(', ')) : L.turn(on[0]);
  }
  const tableBtn = () => (el && el.table3d ? `<button class="pf-btn tv-3d" type="button" data-tv="table"${el.table3d.off ? ' disabled' : ''}>${el.table3d.label}</button>` : '');
  const buttons = (more = '') => { const L = nightWords(); return `<div class="tv-ctl">${more}${root.requestFullscreen ? `<button class="pf-btn" type="button" data-tv="full">${L.whole}</button>` : ''}<button class="pf-btn" type="button" data-tv="leave">${L.leave}</button></div>`; };
  /** The panel at the side of the board. `news`: the newest lines, in the look's words (HTML). */
  function update(m, news = [], host = '') {
    last = [m, news, host];
    if (el && !main.dataset.tvgame) { main.dataset.tvgame = m.room.game; snap = m; strip(); fit(); refit(); }
    snap = m; const r = m.room, L = nightWords(), over = r.status === 'over';
    const html = `<p class="tv-game">${langHTML(name(r))}${r.night ? `<small>${gameNo(r.night, over)}</small>` : ''}</p>
      ${turnLine(r) ? `<p class="tv-turn">${esc(turnLine(r))}</p>` : ''}<p class="tv-clock" id="tv-clock"></p>
      ${over && r.night && !r.night.plan.length ? `<p class="tv-champ">🏆 ${esc(champLine(r.night))}</p>` : ''}${over && !host && r.night && r.night.plan.length ? `<p class="tv-turn">${langHTML(L.next(nextName(r.night, r.skin)))}</p>` : ''}
      ${host}${host && !over && !/data-tmr/.test(host) ? tableBtn() : ''}
      ${news.length && !over && !/data-tmr/.test(host) ? `<div class="tv-news"><h2>${L.news}</h2>${news.map(x => `<p>${x}</p>`).join('')}</div>` : ''}
      ${r.night && r.night.rows.length ? scoreHTML(r.night, -1, r.skin) : ''}
      <div class="tv-join">${qrSVG(link(r), L.join)}<div><b>${esc(full(r))}</b><span>${L.join}</span></div></div>${buttons(host || over ? '' : tableBtn())}`;
    if (html !== sideWas) { const f = side.contains(document.activeElement) && document.activeElement.dataset, a = f && (f.act ? `[data-act="${f.act}"]` : f.tv ? `[data-tv="${f.tv}"]` : ''); sideWas = html; side.innerHTML = html; const b = a && side.querySelector(a); if (b) b.focus({ preventScroll: true }); }
    check();
  }
  /** Another size, or the 3D table came or went: measure again, and the switch says the other thing. */
  const turned = () => { fit(); if (el && last && main.dataset.tvgame && !main.classList.contains('tv-over')) update(...last); };
  const onClick = e => {
    const b = e.target.closest('[data-tv]'); if (!b) return;
    if (b.dataset.tv === 'table') { if (el && el.table3d) el.table3d.flip(); return; }
    if (b.dataset.tv === 'leave') { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (window.opener) window.close(); location.hash = ''; }
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else root.requestFullscreen().catch(() => {});
  };
  /** A TV remote sends arrow keys: they walk between the host's buttons. */
  const walk = e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || e.target.closest?.('input:not([type="checkbox"]),select')) return;
    const all = [...main.querySelectorAll(':is(.tv-lobby,.tv-side,.tv-ctl,.tb-tools,.pf-pickgame,.pf-planedit) :is(button:not([disabled]),a[href],summary,input)')].filter(x => x.offsetParent !== null || x.closest('.tv-ctl')); if (!all.length) return;
    const at = all.includes(document.activeElement) ? document.activeElement.getBoundingClientRect() : null; let best = at ? null : all[0], far = Infinity;
    if (at) for (const x of all) {
      const b = x.getBoundingClientRect(), dx = (b.left + b.right - at.left - at.right) / 2, dy = (b.top + b.bottom - at.top - at.bottom) / 2, along = dx * d[0] + dy * d[1], off = Math.abs(dx * d[1]) + Math.abs(dy * d[0]);
      if (x !== document.activeElement && along > 4 && along + off * 2 < far) { far = along + off * 2; best = x; }
    }
    if (best) { e.preventDefault(); best.focus(); best.scrollIntoView({ block: 'nearest' }); }
  };
  document.addEventListener('keydown', walk);
  const awake = () => { root.classList.add('pf-tvmove'); clearTimeout(idle); idle = setTimeout(() => root.classList.remove('pf-tvmove'), 4000); };
  main.addEventListener('click', onClick); addEventListener('pointermove', awake); addEventListener('keydown', awake); addEventListener('resize', turned); awake();
  return {
    /** The waiting room: how to join, who is here, what is on tonight. */
    lobby(box, m, host = null) {
      const r = m.room, L = nightWords(); snap = m; el = null; delete main.dataset.tvgame; sideWas = ''; side.innerHTML = ''; main.classList.remove('tv-over');
      const seats = r.seats.map((s, i) => `<li>${s.bot ? '🤖 ' : ''}${esc(s.name)}${host ? `<button type="button" data-kick="${i}" aria-label="${W.remove} ${esc(s.name)}">✕</button>` : ''}</li>`).join('') + Array.from({ length: Math.max(0, r.max - r.seats.length) }, () => `<li class="open">${W.openSeat}</li>`).join('');
      box.innerHTML = `<div class="tv-lobby"><div class="tv-how"><h1>${langHTML(name(r))}</h1>${r.night ? `<p class="tv-no">${L.h} · ${gameNo(r.night, false)}</p>` : ''}
          <div class="tv-qr">${qrSVG(link(r), L.join)}</div><p class="tv-code${full(r).length > 4 ? ' long' : ''}">${esc(full(r))}</p><p class="tv-say">${L.joinHow}</p>${host ? `<div class="tv-send">${host.send}<button class="pf-btn" type="button" data-act="invite">${W.copy}</button></div>` : ''}</div>
        <div class="tv-who"><ul class="tv-seats">${seats}</ul>${host ? `${r.seats.length ? host.go : `<p class="tv-say">${L.nobody}</p>${host.go}`}<div class="tv-host"><button class="pf-btn" type="button" data-act="tvtools" aria-expanded="${!!host.tools}">${L.tools}</button>${host.tools ? `<div class="tv-tools">${host.tools}</div>` : ''}</div>` : `<p class="tv-say">${r.seats.length >= r.min ? L.wait : W.needMore(r.min, false)}</p>`}
          ${r.night ? `<h2>${L.tonight}</h2>${listHTML(r.night, r.game, false, r.skin)}${scoreHTML(r.night, -1, r.skin)}` : ''}</div></div>${buttons()}`;
    },
    /** A new board (it hasn't drawn itself yet: update() measures it). */
    board(x) { el = x; delete main.dataset.tvgame; },
    update, clock(t) { const c = $('tv-clock'); if (c && c.textContent !== t) c.textContent = t; },
    fit: refit,
    destroy() { document.removeEventListener('keydown', walk); muted.forEach(([x, was]) => { x.media.mediaText = was; }); clearTimeout(late); clearTimeout(idle); main.removeEventListener('click', onClick); removeEventListener('pointermove', awake); removeEventListener('keydown', awake); removeEventListener('resize', turned); root.classList.remove('pf-tv', 'pf-tvmove'); delete main.dataset.tvgame; side.remove(); main.classList.remove('tv-over'); },
  };
}
