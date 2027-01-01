// Loomhall board for the Open Seat Games website. Draws the server's view and sends moves;
// the server decides what is legal.
import { panes } from '../panes.js?v=myctotmw';
import { COLOURS, MOTIFS, CN, MN, SIZE, CELLS, SPACES, ROWS, COLS, LINES, PATTERNS, FREE_STEPS, START_SILK, COLOUR_LINE, MOTIF_LINE, PAIR, FIRST, LATER, DISCARD, REFILL_AT,
  colourOf, motifOf, tileName, cellName, stepsTo, silkCost, reachable, emptyCells, clothScore, scoreOf, patternDone, patternCells } from './engine.js?v=myctotmw';
import { PROLOGUE, COLOUR_LORE, MOTIF_LORE, PATTERN_LORE } from './lore.js?v=myctotmw';
import { BANGLA } from './bangla.js?v=myctotmw';
import { DESI } from './desi.js?v=myctotmw';
import { reword, swapper, wantsEnglish } from '../reword.js?v=myctotmw';
import { keyboard } from '../keys.js?v=myctotmw';
import { mover, turnOf } from '../moves.js?v=myctotmw';
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = g => `<svg class="ico" aria-hidden="true"><use href="#lh-i-${g}"/></svg>`;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** Icon sprite; also used by the How to play page pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="lh-i-leaf" viewBox="0 0 24 24"><path d="M12 2.5c4.6 3.6 6.4 7.6 5.6 11.6-.7 3.3-3 5.6-5.6 7.4-2.6-1.8-4.9-4.1-5.6-7.4C5.6 10.1 7.4 6.1 12 2.5z"/><path d="M12 6.5v15" style="stroke:var(--lh-vein,#fff)" stroke-width="1.3" fill="none" opacity=".7"/></symbol>
  <symbol id="lh-i-star" viewBox="0 0 24 24"><path d="M12 1.5l2.6 5.2 5.8-1.4-1.4 5.8 5 2.9-5 2.9 1.4 5.8-5.8-1.4L12 22.5l-2.6-5.2-5.8 1.4 1.4-5.8-5-2.9 5-2.9-1.4-5.8 5.8 1.4z" transform="translate(12 12) scale(.9) translate(-12 -12)"/></symbol>
  <symbol id="lh-i-wave" viewBox="0 0 24 24"><path d="M1.5 9c3-4 6-4 9 0s6 4 9 0l3-2.2v4.4c-3 4-6 4-9 0s-6-4-9 0L1.5 13.4z"/><path d="M1.5 16c3-4 6-4 9 0s6 4 9 0l3-2.2v4.4c-3 4-6 4-9 0s-6-4-9 0l-3 2.2z" opacity=".75"/></symbol>
  <symbol id="lh-i-diamond" viewBox="0 0 24 24"><path d="M12 1.5 22.5 12 12 22.5 1.5 12z"/><path d="M12 7l5 5-5 5-5-5z" style="fill:var(--lh-vein,#fff)" opacity=".55"/></symbol>
  <symbol id="lh-w-leaf" viewBox="0 0 48 48"><g style="display:var(--wa,inline)"><path d="M7.5 2l2.7 4 2.7-4zM7.5 46l2.7-4 2.7 4zM2 7.5l4 2.7-4 2.700zM46 7.5l-4 2.7 4 2.700zM14.3 2l2.7 4 2.7-4zM14.3 46l2.7-4 2.7 4zM2 14.3l4 2.7-4 2.700zM46 14.3l-4 2.7 4 2.700zM21.3 2l2.7 4 2.7-4zM21.3 46l2.7-4 2.7 4zM2 21.3l4 2.7-4 2.700zM46 21.3l-4 2.7 4 2.700zM28.3 2l2.7 4 2.7-4zM28.3 46l2.7-4 2.7 4zM2 28.3l4 2.7-4 2.700zM46 28.3l-4 2.7 4 2.700zM35.1 2l2.7 4 2.7-4zM35.1 46l2.7-4 2.7 4zM2 35.1l4 2.7-4 2.700zM46 35.1l-4 2.7 4 2.700z" opacity=".8"/></g><g style="display:var(--wb,none)"><path d="M4 4h40v40H4zM6.8 6.800h34.400v34.400H6.800z" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".85"/><path d="M8.5 8.500q7-1 6 4-1 3-3.5 1.5 1.5-1.5-.5-2-2 0-2-3.500zM39.5 8.500q-7-1-6 4 1 3 3.5 1.5-1.5-1.5.5-2 2 0 2-3.500zM8.5 39.500q7 1 6-4-1-3-3.5-1.5 1.5 1.5-.5 2-2 0-2 3.500zM39.5 39.500q-7 1-6-4 1-3 3.5-1.5-1.5 1.5.5 2 2 0 2 3.500z"/></g><g style="display:var(--wc,none)"><path d="M4 4h40v40H4z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" stroke-dasharray="3.6 3.4"/><path d="M8 8h.1M40 8h.1M8 40h.1M40 40h.1M11.5 8h.1M8 11.500h.1M36.5 8h.1M40 11.500h.1M8 36.500h.1M11.5 40h.1M40 36.500h.1M36.5 40h.1" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.4"/></g><path d="M24 6.500c8 6 11 12 10 19-1 6-5 10-10 14-5-4-9-8-10-14-1-7 2-13 10-19z"/><path d="M24 12v30M24 19l-5-4.500M24 19l5-4.500M24 26l-7-6M24 26l7-6M24 33l-6-5M24 33l6-5" fill="none" style="stroke:var(--c)" stroke-linecap="round" stroke-width="1.7"/><path d="M12 34q-3 0-4-3 4-1 6 2zM36 34q3 0 4-3-4-1-6 2z"/></symbol>
  <symbol id="lh-w-star" viewBox="0 0 48 48"><g style="display:var(--wa,inline)"><path d="M7.5 2l2.7 4 2.7-4zM7.5 46l2.7-4 2.7 4zM2 7.5l4 2.7-4 2.700zM46 7.5l-4 2.7 4 2.700zM14.3 2l2.7 4 2.7-4zM14.3 46l2.7-4 2.7 4zM2 14.3l4 2.7-4 2.700zM46 14.3l-4 2.7 4 2.700zM21.3 2l2.7 4 2.7-4zM21.3 46l2.7-4 2.7 4zM2 21.3l4 2.7-4 2.700zM46 21.3l-4 2.7 4 2.700zM28.3 2l2.7 4 2.7-4zM28.3 46l2.7-4 2.7 4zM2 28.3l4 2.7-4 2.700zM46 28.3l-4 2.7 4 2.700zM35.1 2l2.7 4 2.7-4zM35.1 46l2.7-4 2.7 4zM2 35.1l4 2.7-4 2.700zM46 35.1l-4 2.7 4 2.700z" opacity=".8"/></g><g style="display:var(--wb,none)"><path d="M4 4h40v40H4zM6.8 6.800h34.400v34.400H6.800z" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".85"/><path d="M8.5 8.500q7-1 6 4-1 3-3.5 1.5 1.5-1.5-.5-2-2 0-2-3.500zM39.5 8.500q-7-1-6 4 1 3 3.5 1.5-1.5-1.5.5-2 2 0 2-3.500zM8.5 39.500q7 1 6-4-1-3-3.5-1.5 1.5 1.5-.5 2-2 0-2 3.500zM39.5 39.500q-7 1-6-4 1-3 3.5-1.5-1.5 1.5.5 2 2 0 2 3.500z"/></g><g style="display:var(--wc,none)"><path d="M4 4h40v40H4z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" stroke-dasharray="3.6 3.4"/><path d="M8 8h.1M40 8h.1M8 40h.1M40 40h.1M11.5 8h.1M8 11.500h.1M36.5 8h.1M40 11.500h.1M8 36.500h.1M11.5 40h.1M40 36.500h.1M36.5 40h.1" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.4"/></g><path d="M24.0 7.0L27.6 15.2L36.0 12.0L32.8 20.4L41.0 24.0L32.8 27.6L36.0 36.0L27.6 32.8L24.0 41.0L20.4 32.8L12.0 36.0L15.2 27.6L7.0 24.0L15.2 20.4L12.0 12.0L20.4 15.2z"/><path d="M24.0 14.5L26.1 18.9L30.7 17.3L29.1 21.9L33.5 24.0L29.1 26.1L30.7 30.7L26.1 29.1L24.0 33.5L21.9 29.1L17.3 30.7L18.9 26.1L14.5 24.0L18.9 21.9L17.3 17.3L21.9 18.9z" style="fill:var(--c)"/><circle cx="24" cy="24" r="3.6"/><path d="M24 11.500v3M24 33.500v3M11.5 24h3M33.5 24h3" fill="none" style="stroke:var(--c)" stroke-linecap="round" stroke-width="1.6"/></symbol>
  <symbol id="lh-w-wave" viewBox="0 0 48 48"><g style="display:var(--wa,inline)"><path d="M7.5 2l2.7 4 2.7-4zM7.5 46l2.7-4 2.7 4zM2 7.5l4 2.7-4 2.700zM46 7.5l-4 2.7 4 2.700zM14.3 2l2.7 4 2.7-4zM14.3 46l2.7-4 2.7 4zM2 14.3l4 2.7-4 2.700zM46 14.3l-4 2.7 4 2.700zM21.3 2l2.7 4 2.7-4zM21.3 46l2.7-4 2.7 4zM2 21.3l4 2.7-4 2.700zM46 21.3l-4 2.7 4 2.700zM28.3 2l2.7 4 2.7-4zM28.3 46l2.7-4 2.7 4zM2 28.3l4 2.7-4 2.700zM46 28.3l-4 2.7 4 2.700zM35.1 2l2.7 4 2.7-4zM35.1 46l2.7-4 2.7 4zM2 35.1l4 2.7-4 2.700zM46 35.1l-4 2.7 4 2.700z" opacity=".8"/></g><g style="display:var(--wb,none)"><path d="M4 4h40v40H4zM6.8 6.800h34.400v34.400H6.800z" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".85"/><path d="M8.5 8.500q7-1 6 4-1 3-3.5 1.5 1.5-1.5-.5-2-2 0-2-3.500zM39.5 8.500q-7-1-6 4 1 3 3.5 1.5-1.5-1.5.5-2 2 0 2-3.500zM8.5 39.500q7 1 6-4-1-3-3.5-1.5 1.5 1.5-.5 2-2 0-2 3.500zM39.5 39.500q-7 1-6-4 1-3 3.5-1.5-1.5 1.5.5 2 2 0 2 3.500z"/></g><g style="display:var(--wc,none)"><path d="M4 4h40v40H4z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" stroke-dasharray="3.6 3.4"/><path d="M8 8h.1M40 8h.1M8 40h.1M40 40h.1M11.5 8h.1M8 11.500h.1M36.5 8h.1M40 11.500h.1M8 36.500h.1M11.5 40h.1M40 36.500h.1M36.5 40h.1" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.4"/></g><g transform="translate(5 5.5) scale(1.58)"><path d="M1.5 9c3-4 6-4 9 0s6 4 9 0l3-2.2v4.4c-3 4-6 4-9 0s-6-4-9 0L1.5 13.4z"/><path d="M1.5 16c3-4 6-4 9 0s6 4 9 0l3-2.2v4.4c-3 4-6 4-9 0s-6-4-9 0l-3 2.2z"/><path d="M3 10.2c2.5-2.7 4.7-2.5 7 .3s6 4 9 1.2M3 17.2c2.5-2.7 4.7-2.5 7 .3s6 4 9 1.2" fill="none" style="stroke:var(--c)" stroke-width="1"/></g><path d="M14 8.5l2 2-2 2-2-2zM24 8.5l2 2-2 2-2-2zM34 8.5l2 2-2 2-2-2zM14 37l2 2-2 2-2-2zM24 37l2 2-2 2-2-2zM34 37l2 2-2 2-2-2z"/></symbol>
  <symbol id="lh-w-diamond" viewBox="0 0 48 48"><g style="display:var(--wa,inline)"><path d="M7.5 2l2.7 4 2.7-4zM7.5 46l2.7-4 2.7 4zM2 7.5l4 2.7-4 2.700zM46 7.5l-4 2.7 4 2.700zM14.3 2l2.7 4 2.7-4zM14.3 46l2.7-4 2.7 4zM2 14.3l4 2.7-4 2.700zM46 14.3l-4 2.7 4 2.700zM21.3 2l2.7 4 2.7-4zM21.3 46l2.7-4 2.7 4zM2 21.3l4 2.7-4 2.700zM46 21.3l-4 2.7 4 2.700zM28.3 2l2.7 4 2.7-4zM28.3 46l2.7-4 2.7 4zM2 28.3l4 2.7-4 2.700zM46 28.3l-4 2.7 4 2.700zM35.1 2l2.7 4 2.7-4zM35.1 46l2.7-4 2.7 4zM2 35.1l4 2.7-4 2.700zM46 35.1l-4 2.7 4 2.700z" opacity=".8"/></g><g style="display:var(--wb,none)"><path d="M4 4h40v40H4zM6.8 6.800h34.400v34.400H6.800z" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".85"/><path d="M8.5 8.500q7-1 6 4-1 3-3.5 1.5 1.5-1.5-.5-2-2 0-2-3.500zM39.5 8.500q-7-1-6 4 1 3 3.5 1.5-1.5-1.5.5-2 2 0 2-3.500zM8.5 39.500q7 1 6-4-1-3-3.5-1.5 1.5 1.5-.5 2-2 0-2 3.500zM39.5 39.500q-7 1-6-4 1-3 3.5-1.5-1.5 1.5.5 2 2 0 2 3.500z"/></g><g style="display:var(--wc,none)"><path d="M4 4h40v40H4z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" stroke-dasharray="3.6 3.4"/><path d="M8 8h.1M40 8h.1M8 40h.1M40 40h.1M11.5 8h.1M8 11.500h.1M36.5 8h.1M40 11.500h.1M8 36.500h.1M11.5 40h.1M40 36.500h.1M36.5 40h.1" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.4"/></g><path d="M24 6.5 41.5 24 24 41.5 6.5 24z"/><path d="M24 12.5 35.5 24 24 35.5 12.5 24z" style="fill:var(--c)"/><path d="M24 16.5 31.5 24 24 31.5 16.5 24z"/><path d="M24 20.8 27.2 24 24 27.2 20.8 24z" style="fill:var(--c)"/><path d="M12 10.500l2 2-2 2-2-2zM36 10.500l2 2-2 2-2-2zM12 33.500l2 2-2 2-2-2zM36 33.500l2 2-2 2-2-2z"/></symbol>
  <symbol id="lh-i-silk" viewBox="0 0 24 24"><path d="M5 3h14v3H5zM5 18h14v3H5z"/><path d="M7 6h10v12H7z" opacity=".55"/><path d="M7 8.5 17 7M7 11.5l10-1.5M7 14.5l10-1.5M7 17.5 17 16" style="stroke:var(--lh-vein,#fff)" stroke-width="1.1" fill="none"/></symbol>
  <symbol id="lh-i-shuttle" viewBox="0 0 24 24"><path d="M1 12c4-4 8-5.5 11-5.5S19 8 23 12c-4 4-8 5.5-11 5.5S5 16 1 12z"/><rect x="8" y="10" width="8" height="4" rx="2" style="fill:var(--lh-vein,#fff)" opacity=".8"/></symbol>
  <symbol id="lh-i-loom" viewBox="0 0 24 24"><path d="M3 2h2v20H3zM19 2h2v20h-2zM3 4h18v2H3zM3 18h18v2H3z"/><path d="M7 6v12M10 6v12M13 6v12M16 6v12" stroke="currentColor" stroke-width="1" fill="none" opacity=".6"/></symbol>
</svg>`;

/** A thread tile. */
export const tileHTML = (t, cls = '') => `<span class="lh-tile c-${colourOf(t)} ${cls}" title="${tileName(t)}">${ico(motifOf(t))}<svg class="lh-wv" aria-hidden="true"><use href="#lh-w-${motifOf(t)}"/></svg></span>`;

const RULES = `<details class="rules"><summary>How to play Loomhall</summary><ul>
  <li>Everyone weaves their own 4×4 cloth. The wheel has ${SPACES} spaces with 2 thread tiles on each, and one shuttle.</li>
  <li><b>On your turn</b> move the shuttle clockwise. Up to ${FREE_STEPS} spaces is free; each space beyond that costs 1 silk. Take <b>both tiles</b> where it stops and weave each into an empty cell of your cloth. Tiles never move once woven.</li>
  <li>If the next ${FREE_STEPS} spaces are all empty, the first space with tiles is free. A tile with no room left in your cloth is cut away for −${DISCARD} point.</li>
  <li>When ${REFILL_AT} or more spaces stand empty, every empty space gets 2 new tiles from the bag.</li>
  <li><b>Silk:</b> the first weaver starts with ${START_SILK}, and each later seat with 1 more (2 more in a two-player game). Finishing a row or column earns 1 silk. Unspent silk is worth 1 point at the end.</li>
  <li><b>Scoring:</b> a full row or column of one colour ${COLOUR_LINE}; a full row or column with four different motifs ${MOTIF_LINE}; every pair of side-by-side tiles with the same motif ${PAIR}.</li>
  <li><b>Guild patterns:</b> three are on show. The first weaver to complete one scores ${FIRST}, anyone later ${LATER}.</li>
  <li>When someone's cloth is full, the round plays out and the guild judges the cloths. Most points wins; ties go to whoever moved the shuttle less, then to more silk.</li></ul></details>`;

export function mount(el, ctx) {
  el.classList.add('lh');
  if (ctx.skin) el.classList.add(ctx.skin);
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null, unword = LOOK ? reword(el, LOOK) : null;
  el.innerHTML = `${ICONS}<div class="lh-board">
    <div class="lh-left">
      <section class="lh-pane"><h2 class="lh-label" data-r="wheellabel">The wheel</h2><div class="lh-wheelwrap"><div class="lh-wheel" data-r="wheel"></div></div><div data-r="tray"></div>
        <div class="lh-legend" data-r="legend"></div></section>
      <section class="lh-pane" data-r="mypane"><h2 class="lh-label" data-r="clothlabel">Your cloth</h2><div data-r="cloth"></div></section>
      <section class="lh-pane"><h2 class="lh-label">Guild patterns<span class="lore-tip"> · tap one for its story</span></h2><div class="lh-pats" data-r="patterns"></div></section>
      ${(LOOK && LOOK.rules) || RULES}
    </div>
    <div class="lh-right">
      <section class="lh-pane" data-r="status"></section>
      <section class="lh-pane"><h2 class="lh-label">Weavers</h2><div data-r="players"></div></section>
      <section class="lh-pane"><h2 class="lh-label">Hall log</h2><ol class="lh-log" data-r="log"></ol></section>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  // pick: the space chosen this turn, the order tiles were placed in ([tile index, cell]), and which tile goes next
  let snap = null, pick = null, sheet = null, busy = false;

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `Player ${i + 1}`);
  const mine = () => { const v = V(); return v && !v.over && v.turn === R().you; };
  const canAct = () => mine() && !busy;
  const me = () => (R().you >= 0 ? V().players[R().you] : null);
  const send = move => { busy = true; pick = null; sheet = null; ctx.send(move); render(); };

  const pickTiles = () => (pick ? V().wheel[pick.space] : []);
  const need = () => { const p = me(); return pick && p ? Math.min(pickTiles().length, emptyCells(p.loom).length) : 0; };
  const placedCells = () => { const c = []; if (pick) pick.placed.forEach(([k, cell]) => { c[k] = cell; }); return c; };
  const nextTile = () => { if (!pick) return -1; const done = new Set(pick.placed.map(x => x[0])); if (!done.has(pick.active) && pick.active < need()) return pick.active; for (let k = 0; k < need(); k++) if (!done.has(k)) return k; return -1; };
  /** My cloth with this turn's tiles laid in. */
  const pendingLoom = () => { const p = me(); const loom = p.loom.slice(); if (pick) pick.placed.forEach(([k, cell]) => { loom[cell] = pickTiles()[k]; }); return loom; };

  function logText(e) {
    const n = `<b>${esc(nameOf(e.p))}</b>`;
    switch (e.k) {
      case 'start': return `<span>The guild hall opens.</span> ${n} <span>weaves first.</span>`;
      case 'take': {
        const tiles = e.t.length ? e.t.map(tileName).join(' and ') : 'nothing';
        let out = `${n} <span>${e.c ? `moved the shuttle ${plural(e.d, 'space', 'spaces')} for ${e.c} silk and wove ${tiles}.` : `moved the shuttle ${plural(e.d, 'space', 'spaces')} and wove ${tiles}.`}</span>`;
        if (e.lines) out += ` <span>${e.lines === 1 ? 'Finished a line: +1 silk.' : `Finished ${e.lines} lines: +${e.lines} silk.`}</span>`;
        for (const [pid, pts] of e.pats) out += ` <span>${pts === FIRST ? `Completed ${PATTERNS[pid].name} first: +${pts}.` : `Completed ${PATTERNS[pid].name}: +${pts}.`}</span>`;
        if (e.cut && e.cut.length) out += ` <span>${e.cut.length === 1 ? `No room for 1 tile: −${DISCARD}.` : `No room for ${e.cut.length} tiles: −${e.cut.length * DISCARD}.`}</span>`;
        return out;
      }
      case 'refill': return `<span>The wheel is refilled with ${e.n} new tiles.</span>`;
      case 'last': return `${n}<span>'s cloth is full. This is the last round.</span>`;
      case 'end': return '<span>The guild has judged the cloths.</span>';
      case 'pass': return `${n} <span>had no move and passed.</span>`;
    }
    return '';
  }

  function wheelHTML(v, act) {
    const p = me(), can = act ? new Set(reachable(v, R().you)) : new Set();
    const spaces = Array.from({ length: SPACES }, (_, sp) => {
      const a = (-90 + sp * (360 / SPACES)) * Math.PI / 180, x = 50 + 39 * Math.cos(a), y = 50 + 39 * Math.sin(a);
      const tiles = v.wheel[sp], here = sp === v.shuttle, d = stepsTo(v, sp), cost = silkCost(v, sp);
      const ok = can.has(sp), on = pick && pick.space === sp;
      const costTxt = !tiles.length || here || v.over ? '' : cost ? `${cost} silk` : 'free';
      const label = `Space ${sp + 1}: ${tiles.length ? tiles.map(tileName).join(', ') : 'empty'}${here ? ', the shuttle is here' : `, ${plural(d, 'step', 'steps')}`}${costTxt && act ? `, ${costTxt}` : ''}${act && tiles.length && !here && !ok ? ", you can't afford it" : ''}${on ? ', chosen' : ''}`;
      return `<button type="button" class="lh-space ${here ? 'here' : ''} ${on ? 'sel' : ''} ${ok ? 'ok' : ''} ${tiles.length ? '' : 'empty'}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%" data-space="${sp}" ${ok && !busy ? '' : 'disabled'} aria-pressed="${!!on}" aria-label="${label}">
        <span class="lh-sn" aria-hidden="true">${sp + 1}</span><span class="lh-stiles">${tiles.map(t => tileHTML(t)).join('') || (here ? '' : '<span class="lh-tile none"></span>')}</span>
        ${here ? `<span class="lh-shuttle" aria-hidden="true">${ico('shuttle')}</span>` : costTxt && act ? `<span class="lh-cost ${cost ? 'pay' : ''}" aria-hidden="true">${cost ? `${ico('silk')}${cost}` : 'free'}</span>` : ''}</button>`;
    }).join('');
    return `${spaces}<div class="lh-hub" aria-hidden="true"><span class="lh-hubn">${v.bagCount}</span><span class="lh-hubl">in the bag</span></div>`;
  }

  /** A cloth grid; mine gets row and column markers and can be woven into. */
  function clothHTML(loom, { own = false, mineNow = false, small = false, ghost = [], cells = null, label = '' } = {}) {
    const ghostAt = new Map(ghost);
    const cellBtn = i => {
      const t = loom[i], g = ghostAt.get(i), hit = cells && cells.includes(i);
      if (small) return `<span class="lh-cell ${hit ? 'hit' : ''}">${t !== null ? tileHTML(t) : ''}</span>`;
      if (!own) return `<span class="lh-cell ${hit ? 'hit' : ''}" role="img" aria-label="${t !== null ? `${cellName(i)}: ${tileName(t)}` : `${cellName(i)}: empty`}">${t !== null ? tileHTML(t) : ''}</span>`;
      const placing = mineNow && t === null && g === undefined && nextTile() >= 0;
      const lab = t !== null ? `${cellName(i)}: ${tileName(t)}` : g !== undefined ? `${cellName(i)}: ${tileName(g)}, placed this turn` : `${cellName(i)}: empty${placing ? ', tap to weave here' : ''}`;
      const btn = t !== null || g !== undefined || placing;
      return `<button type="button" class="lh-cell ${g !== undefined ? 'pend' : ''} ${placing ? 'open' : ''} ${hit ? 'hit' : ''}" data-cell="${i}" ${btn ? '' : 'disabled'} aria-label="${lab}">${t !== null ? tileHTML(t) : g !== undefined ? tileHTML(g, 'ghost') : ''}</button>`;
    };
    if (small) return `<span class="lh-mini" role="img" aria-label="${esc(label)}">${Array.from({ length: CELLS }, (_, i) => cellBtn(i)).join('')}</span>`;
    const full = loom.slice(); ghost.forEach(([i, t]) => { full[i] = t; });
    const mark = (line, name) => {
      const ts = line.map(i => full[i]).filter(t => t !== null);
      if (ts.length === SIZE) {
        const sc = clothScore(Object.assign(Array(CELLS).fill(null), Object.fromEntries(line.map(i => [i, full[i]]))));
        const pts = sc.colour + sc.motif;
        return `<span class="lh-mark ${pts ? 'win' : 'none'}" title="${name}: ${pts ? `scores ${pts}` : 'scores nothing'}">${pts ? '+' + pts : '·'}</span>`;
      }
      const sameC = ts.length >= 2 && ts.every(t => colourOf(t) === colourOf(ts[0])), diffM = ts.length >= 2 && new Set(ts.map(motifOf)).size === ts.length;
      const tips = [sameC ? 'one colour so far' : '', diffM ? 'all different motifs so far' : ''].filter(Boolean).join(', ');
      return `<span class="lh-mark" ${tips ? `title="${name}: ${tips}"` : ''}>${sameC ? `<i class="lh-dot c-${colourOf(ts[0])}"></i>` : ''}${diffM ? '<i class="lh-neq">≠</i>' : ''}</span>`;
    };
    let html = '';
    for (let r = 0; r < SIZE; r++) { for (let c = 0; c < SIZE; c++) html += cellBtn(r * SIZE + c); html += mark(ROWS[r], `Row ${r + 1}`); }
    for (let c = 0; c < SIZE; c++) html += mark(COLS[c], `Column ${c + 1}`);
    return `<div class="lh-cloth ${mineNow ? 'live' : ''}">${html}<span></span></div>`;
  }

  /** Points this turn's weave would add right now (lines, pairs, patterns and silk). */
  function gain(v, p, loom) {
    const a = clothScore(p.loom), b = clothScore(loom);
    let pts = (b.colour + b.motif + b.pairs) - (a.colour + a.motif + a.pairs);
    const full = l => l.every(i => loom[i] !== null), was = l => l.every(i => p.loom[i] !== null);
    pts += LINES.filter(l => full(l) && !was(l)).length; // a silk each
    for (const pid of v.patterns) if (!v.claims[pid].includes(R().you) && patternDone(loom, pid)) pts += v.claims[pid].length ? LATER : FIRST;
    return pts - (pick ? silkCost(v, pick.space) : 0);
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), you = room.you, act = canAct(), p = me();
    if (pick && (!act || !v.wheel[pick.space] || !v.wheel[pick.space].length)) pick = null;

    $('wheellabel').textContent = `The wheel · ${v.bagCount} tiles in the bag`;
    $('wheel').innerHTML = wheelHTML(v, act);
    $('legend').innerHTML = `<span class="lh-hint">Dyes and motifs, tap for a story:</span><button type="button" class="lh-chip" data-a="story">${ico('loom')}The story</button>${COLOURS.map(c => `<button type="button" class="lh-chip" data-lore-c="${c}" aria-label="${CN[c]}: read its story"><i class="lh-dot c-${c}"></i>${CN[c]}</button>`).join('')}
      ${MOTIFS.map(m => `<button type="button" class="lh-chip" data-lore-m="${m}" aria-label="${MN[m]}: read its story">${ico(m)}${MN[m]}</button>`).join('')}`;

    // the tray: this turn's tiles, placed one by one
    if (pick && p) {
      const tiles = pickTiles(), cells = placedCells(), nx = nextTile(), cost = silkCost(v, pick.space), done = nx < 0;
      const loom = pendingLoom(), g = gain(v, p, loom);
      $('tray').innerHTML = `<div class="lh-tray"><div class="lh-trayt">${tiles.map((t, k) => {
          const placed = cells[k] !== undefined, cut = k >= need();
          return `<button type="button" class="lh-traytile ${k === nx ? 'sel' : ''} ${placed ? 'placed' : ''}" data-tray="${k}" ${placed || cut ? 'disabled' : ''} aria-pressed="${k === nx}" aria-label="${tileName(t)}${placed ? `, woven at ${cellName(cells[k])}` : cut ? ', no room: cut away' : k === nx ? ', weaving next' : ''}">${tileHTML(t)}<span>${tileName(t)}</span></button>`;
        }).join('')}</div>
        <p class="lh-hint">${done ? `This weave: ${g >= 0 ? '+' : ''}${g} points now${cost ? `, after ${cost} silk` : ''}.` : `Tap an empty cell of your cloth for the ${tileName(tiles[nx])}.`}</p>
        <div class="lh-actrow"><button type="button" class="lh-btn primary" data-a="weave" ${done ? '' : 'disabled'}>Weave</button>
          <button type="button" class="lh-btn" data-a="undo" ${pick.placed.length ? '' : 'disabled'}>Undo</button>
          <button type="button" class="lh-btn" data-a="cancel">Pick another space</button></div></div>`;
    } else $('tray').innerHTML = act ? `<p class="lh-hint lh-trayhint">Tap a space on the wheel. Up to ${FREE_STEPS} steps is free; each step beyond costs 1 silk.</p>` : '';

    // my cloth
    $('mypane').hidden = !p;
    if (p) {
      const sc = scoreOf(v, you);
      $('clothlabel').textContent = `Your cloth · ${sc.total} points`;
      const ghost = pick ? pick.placed.map(([k, cell]) => [cell, pickTiles()[k]]) : [];
      $('cloth').innerHTML = clothHTML(p.loom, { own: true, mineNow: !!pick, ghost }) + `<p class="lh-hint lh-key"><i class="lh-dot c-indigo"></i> one colour so far · <i class="lh-neq">≠</i> all different motifs so far · +N a finished line's points</p>`;
    }

    // patterns
    $('patterns').innerHTML = v.patterns.map(pid => {
      const pt = PATTERNS[pid], c = v.claims[pid];
      const cells = new Set(pt.sets[0]);
      const who = c.length ? c.map((s, k) => `<span class="lh-claim ${k ? '' : 'first'}">${esc(nameOf(s))} +${k ? LATER : FIRST}</span>`).join('') : `<span class="lh-hint">Open · first +${FIRST}, later +${LATER}</span>`;
      return `<button type="button" class="lh-pat ${p && c.includes(you) ? 'mine' : ''}" data-pat="${pid}" aria-label="${pt.name}: ${pt.text}. Read its story">
        <span class="lh-patd" aria-hidden="true">${Array.from({ length: CELLS }, (_, i) => `<i class="${cells.has(i) ? 'on k-' + pt.kind : ''}"></i>`).join('')}</span>
        <span class="lh-patb"><span class="lh-patn">${pt.name}</span><span class="lh-patt">${pt.text}${pt.sets.length > 1 ? ', anywhere' : ''}</span><span class="lh-claims">${who}</span></span></button>`;
    }).join('');

    // status
    let status, hint;
    if (v.over) {
      const w = snap.ranking ? snap.ranking[0].seat : 0;
      status = w === you ? 'Your cloth wins the guild prize' : `${nameOf(w)}'s cloth wins the guild prize`;
      hint = ''; // the shared results panel above the board has the scores and the rematch
    } else if (busy) { status = 'Sending your weave…'; hint = 'One moment.'; }
    else if (mine()) { status = 'Your turn'; hint = pick ? 'Weave each tile into an empty cell, then press Weave.' : 'Move the shuttle: tap a space with tiles on the wheel.'; }
    else if (room.seats[v.turn] && room.seats[v.turn].bot) { status = `${nameOf(v.turn)} is weaving…`; hint = v.lastRound ? 'Last round.' : `Round ${v.round}.`; }
    else { status = `${nameOf(v.turn)}'s turn`; hint = you < 0 ? 'You are watching this game.' : (room.seats[v.turn] && !room.seats[v.turn].connected ? 'They seem to be offline. The game waits for them to come back.' : 'Their weave appears as soon as they make it.'); }
    $('status').innerHTML = `<h2 class="lh-label">${v.lastRound && !v.over ? 'Last round' : v.over ? 'Cloths judged' : `Round ${v.round}`}</h2>
      <p class="lh-status">${esc(status)}</p><p class="lh-hint">${esc(hint)}</p>
      ${p && !v.over ? `<div class="lh-purse"><span class="lh-silk" title="Silk">${ico('silk')}<b>${p.silk}</b> <span>silk</span></span><span class="lh-pts"><b>${scoreOf(v, you).total}</b> <span>points</span></span></div>` : ''}
      `;

    // players
    $('players').innerHTML = v.players.map((q, qi) => {
      const seat = room.seats[qi] || {}, cur = qi === v.turn && !v.over, sc = scoreOf(v, qi);
      return `<div data-seat="${qi}" class="lh-pl ${cur ? 'cur' : ''}"><div class="lh-plh"><span class="lh-pln">${esc(nameOf(qi))}</span>${qi === you ? '<span class="lh-tag">You</span>' : ''}${seat.bot ? '<span class="lh-tag">Bot</span>' : ''}${!seat.bot && seat.connected === false ? '<span class="lh-tag">Offline</span>' : ''}
        <span class="lh-plc">${sc.total}</span></div>
        <div class="lh-plrow"><button type="button" class="lh-minibtn" data-player="${qi}" aria-label="Look at ${esc(nameOf(qi))}'s cloth">${clothHTML(q.loom, { small: true, label: `${nameOf(qi)}'s cloth` })}</button>
        <div class="lh-plf"><span>${ico('silk')} ${plural(q.silk, 'silk', 'silk')}</span><span>${plural(q.loom.filter(t => t !== null).length, 'tile', 'tiles')} woven</span><span>${plural(q.dist, 'step', 'steps')} of shuttle</span></div></div></div>`;
    }).join('');

    $('log').innerHTML = v.log.slice(0, 14).map(e => `<li>${logText(e)}</li>`).join('');
    renderSheet();
  }

  function breakdown(sc) {
    return `<div class="lh-break">
      <div><span>Rows and columns of one colour</span><b>${sc.colour}</b></div>
      <div><span>Rows and columns of four motifs</span><b>${sc.motif}</b></div>
      <div><span>Matching side-by-side pairs</span><b>${sc.pairs}</b></div>
      <div><span>Guild patterns</span><b>${sc.patterns}</b></div>
      <div><span>Silk left</span><b>${sc.silk}</b></div>
      ${sc.discards ? `<div><span>Tiles cut away</span><b>−${sc.discards * DISCARD}</b></div>` : ''}
      <div class="tot"><span>Total</span><b>${sc.total}</b></div></div>`;
  }

  function renderSheet() {
    const root = $('overlay');
    if (!sheet || !snap || !snap.view) { root.innerHTML = ''; return; }
    const v = V();
    let body = '';
    const close = '<div class="lh-actrow"><button type="button" class="lh-btn" data-s="close">Close</button></div>';
    const colourBox = c => { const [from, fact] = COLOUR_LORE[c]; return `<div class="lore-box"><span class="lore-where">${PIN}<span>${esc(from)}</span></span><p>${esc(fact)}</p></div>`; };
    if (sheet.kind === 'tile') {
      const t = sheet.t, c = colourOf(t), m = motifOf(t);
      body = `<div class="lore-head">${tileHTML(t, 'lg')}<h2>${tileName(t)}</h2></div>${colourBox(c)}
        <p class="lore-story">${esc(MOTIF_LORE[m])}</p>${close}`;
    } else if (sheet.kind === 'colour') {
      body = `<div class="lore-head"><i class="lh-dot big c-${sheet.c}"></i><h2>${CN[sheet.c]}</h2></div>${colourBox(sheet.c)}
        <p class="lore-rule">${COLOUR_LINE} points for every full row or column of this one colour.</p>${close}`;
    } else if (sheet.kind === 'motif') {
      body = `<div class="lore-head"><span class="lh-motif">${ico(sheet.m)}</span><h2>${MN[sheet.m]}</h2></div><p class="lore-story">${esc(MOTIF_LORE[sheet.m])}</p>
        <p class="lore-rule">${PAIR} point for every pair of side-by-side tiles with the same motif.</p>${close}`;
    } else if (sheet.kind === 'pattern') {
      const pt = PATTERNS[sheet.id], c = v.claims[sheet.id];
      body = `<h2>${pt.name}</h2><p><b>${pt.text}${pt.sets.length > 1 ? ', anywhere in the cloth' : ''}.</b></p>
        <p class="lore-story">${esc(PATTERN_LORE[pt.name] || '')}</p>
        <p class="lore-rule">${c.length ? `First completed by ${esc(nameOf(c[0]))} for ${FIRST}. Anyone else who completes it scores ${LATER}.` : `Not yet completed. The first weaver to complete it scores ${FIRST}, anyone later ${LATER}.`}</p>${close}`;
    } else if (sheet.kind === 'player') {
      const q = v.players[sheet.seat];
      const done = v.patterns.map(pid => patternCells(q.loom, pid)).filter(Boolean).flat();
      body = `<h2>${esc(nameOf(sheet.seat))}'s cloth</h2>${clothHTML(q.loom, { cells: done })}${breakdown(scoreOf(v, sheet.seat))}${close}`;
    } else if (sheet.kind === 'prologue') {
      body = `<h2>Loomhall</h2><p class="lore-story">${esc(PROLOGUE)}</p>${close}`;
    } else { root.innerHTML = ''; return; }
    root.innerHTML = `<div class="lh-overlay" data-s="backdrop"><div class="lh-sheet" role="dialog" aria-modal="true" tabindex="-1">${body}</div></div>`;
    const b = root.querySelector('[data-s="close"]'); if (b) b.focus();
  }

  // what just happened: the tiles go from the wheel into the cloth, and the points they made rise
  const moves = mover(el, { you: () => R().you, keep: ['.lh-space'], show(e, k, a, b) {
    if (e.k !== 'take') return;
    const own = e.p === R().you, from = k.was('.lh-space', e.sp);
    e.t.forEach((t, n) => { const to = own ? k.one(`[data-r="cloth"] [data-cell="${e.cells[n]}"]`) : k.one(`[data-seat="${e.p}"] .lh-mini .lh-cell`, e.cells[n]) || k.seat(e.p); k.fly(from, to, tileHTML(t), { delay: n * 140, onLand: () => own && k.bump(to) }); });
    const up = scoreOf(b, e.p).total - scoreOf(a, e.p).total;
    if (up > 1) k.scraps(own ? k.one('[data-r="cloth"]') : k.seat(e.p), ['#B8453B', '#2F4F9A', '#D99A2E', '#3F8A4A', '#F2E9D5'], { n: Math.min(18, 6 + up * 2), spread: 90, up: 60, delay: 620 });
    if (up) k.float(k.seat(e.p, '.lh-pts'), `${up > 0 ? '+' : '−'}${Math.abs(up)}`, { delay: 700, cls: own ? 'me' : '' });
  } });

  const TAPS = 'button,[data-s]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset, v = V();
    if (d.a === 'weave') { if (canAct() && pick && nextTile() < 0) send({ space: pick.space, cells: placedCells().slice(0, need()) }); return; }
    if (d.a === 'undo') { if (pick && pick.placed.length) { pick.active = pick.placed.pop()[0]; render(); } return; }
    if (d.a === 'cancel') { pick = null; render(); return; }
    if (d.a === 'story') { sheet = { kind: 'prologue' }; renderSheet(); return; }
    if (d.space !== undefined) {
      if (!canAct()) return;
      const sp = +d.space;
      pick = pick && pick.space === sp ? null : { space: sp, placed: [], active: 0 };
      render();
      if (pick) { const c = el.querySelector('.lh-cell.open'); if (c) c.focus(); }
      return;
    }
    if (d.tray !== undefined) { if (pick) { pick.active = +d.tray; render(); } return; }
    if (d.cell !== undefined) {
      const i = +d.cell, p = me();
      if (pick && p && p.loom[i] === null) {
        const k = pick.placed.findIndex(x => x[1] === i);
        if (k >= 0) { pick.active = pick.placed[k][0]; pick.placed.splice(k, 1); render(); return; } // tap a tile placed this turn to take it back
        const nx = nextTile();
        if (nx >= 0) { pick.placed.push([nx, i]); pick.active = nx + 1; render(); const n = el.querySelector('.lh-cell.open') || el.querySelector('[data-a="weave"]'); if (n) n.focus(); }
        return;
      }
      if (p && p.loom[i] !== null) { sheet = { kind: 'tile', t: p.loom[i] }; renderSheet(); }
      return;
    }
    if (d.loreC) { sheet = { kind: 'colour', c: d.loreC }; renderSheet(); return; }
    if (d.loreM) { sheet = { kind: 'motif', m: d.loreM }; renderSheet(); return; }
    if (d.pat) { sheet = { kind: 'pattern', id: d.pat }; renderSheet(); return; }
    if (d.player !== undefined) { sheet = { kind: 'player', seat: +d.player }; renderSheet(); return; }
    if (d.s) {
      if (d.s === 'backdrop' && e.target !== t) return;
      if (d.s === 'backdrop' || d.s === 'close') { sheet = null; renderSheet(); }
    }
  }
  function onKey(e) { if (e.key === 'Escape' && sheet) { sheet = null; renderSheet(); } }
  el.addEventListener('click', onClick);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    detail: r => `${r.dist} step${r.dist === 1 ? '' : 's'}`, // one line under each name in the results panel
    note: () => `The guild's judging after ${V().round} rounds.`,
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    update(s) {
      const k = x => (x && x.view ? JSON.stringify([x.view.turn, x.view.log.length, x.view.log[0]]) : '');
      const changed = k(s) !== k(snap);
      const was = snap && snap.view; moves.before();
      snap = s; busy = false;
      if (changed) { pick = null; }
      render(); moves.after(was, s.view);
    },
    turn: () => turnOf(snap && snap.view && mine(), V().round, 'Your turn', $('wheel'), LOOK && swapper(LOOK)), // the turn moment (see room.js)
    error() { busy = false; render(); },
    destroy() { unkeys(); if (unword) unword(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('lh'); },
  };
}

/** Sound for a new hall log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'take': return e.pats && e.pats.length ? ['score'] : e.lines ? ['collect', Math.min(4, 1 + e.lines)] : ['card'];
    case 'refill': return ['deal'];
    case 'last': return ['bell'];
  }
  return null;
}
