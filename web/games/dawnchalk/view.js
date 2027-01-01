// Dawnchalk board for the Open Seat Games website. Draws the server's view and sends moves;
// the server decides what is legal. Everyone places the same stroke at once, so the board never waits on a turn:
// you pick two cells, check where the mirror copy lands, and draw. Others' picks stay hidden until all are in.
import { panes } from '../panes.js?v=mycy11ya';
import { SIZE, CELLS, COLOURS, CN, MIRRORS, MN, SMUDGE, MIN_SHAPE, BIG_SHAPE, cellName, mirror, sideBySide, hasRoom, draw,
  shapesOf, shapePoints, scoreOf, strokeOf, aheadOf, totalSteps } from './engine.js?v=mycy11ya';
import { PROLOGUE, COLOUR_LORE, MIRROR_LORE } from './lore.js?v=mycy11ya';
import { BANGLA } from './bangla.js?v=mycy11ya';
import { DESI } from './desi.js?v=mycy11ya';
import { reword, swapper, wantsEnglish } from '../reword.js?v=mycy11ya';
import { keyboard } from '../keys.js?v=mycy11ya';
import { mover, turnOf } from '../moves.js?v=mycy11ya';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = s => s[0].toUpperCase() + s.slice(1);
const cname = c => CN[COLOURS[c]];
const signed = n => `${n >= 0 ? '+' : '−'}${Math.abs(n)}`;

/** A small picture of a mirror: the square, its fold line and which way the copy goes. Also used by the How to play slides. */
export function mirrorIcon(m) {
  const line = { lr: '<path d="M12 2v20" class="ax"/><path d="M5 12h3M16 12h3" /><path d="M8 9.5 10 12l-2 2.5M16 9.5 14 12l2 2.5"/>',
    tb: '<path d="M2 12h20" class="ax"/><path d="M12 5v3M12 16v3"/><path d="M9.5 8 12 10l2.5-2M9.5 16 12 14l2.5 2"/>',
    diag: '<path d="M3 3l18 18" class="ax"/><path d="M15 6.5h2.5V9M9 17.5H6.5V15"/>',
    turn: '<circle cx="12" cy="12" r="1.6" class="dot"/><path d="M12 5a7 7 0 0 1 7 7" /><path d="M16.8 10.2 19 12.4l2-2.4"/><path d="M12 19a7 7 0 0 1-7-7"/><path d="M7.2 13.8 5 11.6 3 14"/>' }[m];
  return `<svg class="dc-mi" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="3" class="sq"/>${line}</svg>`;
}
/** A chalk mark for a colour. */
export const chalkHTML = (c, cls = '') => `<span class="dc-chalk k-${COLOURS[c]} ${cls}" aria-hidden="true"></span>`;

const RULES = `<details class="rules"><summary>How to play Dawnchalk</summary><ul>
  <li><b>Goal:</b> the best doorstep after the last stroke. Most points wins; a tie goes to fewer smudges.</li>
  <li>Everyone has their own ${SIZE}×${SIZE} doorstep and gets the <b>same strokes</b> in the same order. Everyone places each stroke at the same time.</li>
  <li><b>A stroke</b> is two chalk cells side by side. Put it on any two empty cells side by side. Flip it to swap its colours.</li>
  <li><b>The mirror</b> then copies both cells: left–right, top–bottom, across the diagonal, or a half turn. You see this step's mirror and the next two.</li>
  <li>A copy on an empty cell draws there. On chalk of the same colour, nothing happens. On chalk of another colour it <b>smudges: −${SMUDGE}</b>.</li>
  <li><b>Shapes:</b> cells of one colour joined side by side. A shape of ${MIN_SHAPE} or more cells scores 1 a cell; ${BIG_SHAPE} or more scores 2 a cell.</li>
  <li>No two empty cells side by side? The stroke is let go, for no points.</li></ul></details>`;

export function mount(el, ctx) {
  el.classList.add('dc');
  if (ctx.skin) el.classList.add(ctx.skin);
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null, unword = LOOK ? reword(el, LOOK) : null;
  el.innerHTML = `<div class="dc-board">
    <div class="dc-left">
      <section class="dc-pane dc-top" data-r="status"></section>
      <section class="dc-pane" data-r="strokepane"><h2 class="dc-label">This stroke</h2><div data-r="stroke"></div></section>
      <section class="dc-pane" data-r="mypane"><h2 class="dc-label" data-r="minelabel">Your doorstep</h2><div data-r="mine"></div><div data-r="act"></div></section>
      ${(LOOK && LOOK.rules) || RULES}
    </div>
    <div class="dc-right">
      <section class="dc-pane"><h2 class="dc-label">Doorsteps</h2><div data-r="players"></div></section>
      <section class="dc-pane"><h2 class="dc-label">Chalk and mirrors, tap for a story</h2><div class="dc-legend" data-r="legend"></div></section>
      <section class="dc-pane"><h2 class="dc-label">Dawn log</h2><ol class="dc-log" data-r="log"></ol></section>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  // sel: the cells picked for this step's stroke (a, then b) and whether it is flipped
  let snap = null, sel = null, flip = false, sheet = null, busy = false;

  const V = () => snap.view, R = () => snap.room;
  const you = () => R().you;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `Player ${i + 1}`);
  const me = () => (you() >= 0 && V().players[you()] ? V().players[you()] : null);
  const myPick = () => { const v = V(); return me() && v.picks && v.picks[you()] && typeof v.picks[you()] === 'object' ? v.picks[you()] : null; };
  const canAct = () => { const v = V(); return !!me() && !v.over && v.picks && v.picks[you()] === null && !busy; };
  const send = move => { busy = true; sel = null; ctx.send(move); render(); };
  /** The move the selection makes: the stroke's first colour goes on cells[0]. */
  const selCells = () => (sel && sel.b !== null ? (flip ? [sel.b, sel.a] : [sel.a, sel.b]) : null);

  /** My doorstep with a stroke laid in (from the selection or my locked pick), and what the mirror does. */
  function preview(cells) {
    const v = V(), g = me().grid.slice(), base = scoreOf({ players: [{ grid: g.slice(), smudges: 0, dropped: 0 }] }, 0).total;
    const r = draw(g, v.stroke, v.ahead[0], cells);
    const gain = scoreOf({ players: [{ grid: g, smudges: r.smudged.length, dropped: 0 }] }, 0).total - base;
    return { grid: g, cells, ...r, gain };
  }

  function logText(e) {
    switch (e.k) {
      case 'start': return '<span>The street is still dark. The first stroke is out.</span>';
      case 'step': {
        const head = `<span>Stroke ${e.n}: ${cname(e.stroke[0])} and ${cname(e.stroke[1])}, mirror ${MN[e.m]}.</span>`;
        const rows = e.res.map(([g, sm, drop], i) => `<b>${esc(nameOf(i))}</b> <span>${drop ? 'let the stroke go.' : sm ? `scored ${signed(g)} with ${sm === 1 ? '1 smudge' : `${sm} smudges`}.` : `scored ${signed(g)}.`}</span>`);
        return `${head} ${rows.join(' ')}`;
      }
      case 'end': return '<span>The sun is up. The doorsteps are done.</span>';
    }
    return '';
  }

  /** A doorstep grid. Mine (own) has buttons; others are pictures. marks: cell → class names; shapes marked by size. */
  function gridHTML(grid, { own = false, small = false, label = '', marks = new Map(), axis = '' } = {}) {
    const inShape = new Map();
    for (const sh of shapesOf(grid)) if (sh.cells.length >= MIN_SHAPE) for (const c of sh.cells) inShape.set(c, sh.cells.length >= BIG_SHAPE ? 'big' : 'sc');
    const cell = i => {
      const c = grid[i], mk = marks.get(i) || {}, cls = `dc-cell ${c !== null ? 'k-' + COLOURS[c] : 'empty'} ${inShape.get(i) || ''} ${mk.cls || ''}`;
      if (!own) return `<span class="${cls}"></span>`;
      const what = mk.say || (c !== null ? `${cname(c)} chalk` : 'empty');
      return `<button type="button" class="${cls}" data-cell="${i}" ${mk.tap ? '' : 'disabled'} aria-label="${cap(cellName(i))}: ${what}"></button>`;
    };
    const cells = Array.from({ length: CELLS }, (_, i) => cell(i)).join('');
    if (small) return `<span class="dc-grid mini" role="img" aria-label="${esc(label)}">${cells}</span>`;
    return `<div class="dc-gridwrap">${axis ? `<span class="dc-axis m-${axis}" aria-hidden="true"></span>` : ''}<div class="dc-grid ${own ? 'own' : ''}">${cells}</div></div>`;
  }

  function mirrorsHTML(ahead) {
    const when = ['Now', 'Next', 'Then'];
    return `<div class="dc-mirrors">${ahead.map((m, k) => `<button type="button" class="dc-mirror ${k ? '' : 'now'}" data-lore-m="${m}" aria-label="Mirror ${when[k].toLowerCase()}: ${MN[m]}. Read its story">
      <span class="dc-when">${when[k]}</span>${mirrorIcon(m)}<span class="dc-mn">${MN[m]}</span></button>`).join('')}</div>`;
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), p = me(), total = totalSteps(v), pick = myPick(), act = canAct();
    if (!act) sel = null;

    // status: the step, the dawn bar, what to do
    const step = Math.min(v.step + 1, total), left = total - v.step;
    let status, hint;
    if (v.over) { const w = snap.ranking ? snap.ranking[0].seat : 0; status = w === you() ? 'Your doorstep is the finest on the street' : `${nameOf(w)}'s doorstep is the finest on the street`; hint = ''; }
    else if (busy) { status = 'Drawing your stroke…'; hint = 'One moment.'; }
    else if (act) { status = 'Place the stroke'; hint = sel && sel.b !== null ? 'Check where the copy lands, then press Draw.' : sel ? 'Now tap a cell next to it.' : 'Tap an empty cell for the stroke, then one next to it.'; }
    else if (pick) { const n = v.picks.filter(x => x === null).length; status = 'Your stroke is in'; hint = n === 1 ? 'Waiting for 1 more doorstep.' : `Waiting for ${n} more doorsteps.`; }
    else { status = 'The street is drawing'; hint = you() < 0 ? 'You are watching this game.' : ''; }
    const dawn = Math.round((v.over ? total : v.step) / total * 100);
    $('status').innerHTML = `<div class="dc-steprow"><h2 class="dc-label">${v.over ? 'Sunrise' : `Stroke ${step} of ${total}`}</h2>${p ? `<span class="dc-score"><b>${scoreOf(v, you()).total}</b> <span>points</span></span>` : ''}</div>
      <div class="dc-dawn" role="progressbar" aria-label="Dawn" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${dawn}"><i style="width:${dawn}%"></i></div>
      <p class="dc-status">${esc(status)}</p>${hint ? `<p class="dc-hint">${esc(hint)}</p>` : ''}${!v.over && left === 1 ? '<p class="dc-hint dc-last">Last stroke.</p>' : ''}`;

    // this stroke and the mirrors
    $('strokepane').hidden = v.over;
    if (!v.over) {
      const st = v.stroke;
      const a = flip ? st[1] : st[0], b = flip ? st[0] : st[1];
      $('stroke').innerHTML = `<div class="dc-strokerow"><span class="dc-stroke" role="img" aria-label="This stroke: ${cname(a)} and ${cname(b)}">${chalkHTML(a, 'big')}${chalkHTML(b, 'big')}</span>${mirrorsHTML(v.ahead)}</div>`;
    }

    // my doorstep
    $('mypane').hidden = !p;
    if (p) {
      const sc = scoreOf(v, you()), marks = new Map();
      let pv = null;
      if (act && sel && sel.b !== null) pv = preview(selCells());
      else if (pick && pick.cells) pv = preview(pick.cells);
      const grid = pv ? pv.grid : p.grid;
      if (pv) {
        pv.cells.forEach((c, k) => marks.set(c, { cls: 'pend', say: `${cname(v.stroke[k])}, this stroke` }));
        pv.copies.forEach(c => marks.set(c, { cls: 'copy', say: `${cname(pv.grid[c])}, mirror copy` }));
        pv.smudged.forEach(c => marks.set(c, { cls: `smudge ${p.grid[c] === null ? 'pend' : ''}`, say: `${cname(pv.grid[c])} chalk, smudged by the copy` }));
      } else if (v.shown && v.shown.picks[you()] && !v.over) { // last step's stroke and copy, faintly
        const sh = v.shown.picks[you()];
        (sh.cells || []).concat(sh.copies).forEach(c => marks.set(c, { cls: 'last' }));
        sh.smudged.forEach(c => marks.set(c, { cls: 'smudge' }));
      }
      if (act) {
        for (let i = 0; i < CELLS; i++) {
          if (p.grid[i] !== null) continue;
          const open = !sel ? true : sel.b === null ? i === sel.a || sideBySide(sel.a, i) : true;
          const was = marks.get(i);
          if (was && was.cls === 'pend') { marks.set(i, { ...was, tap: true, say: `${was.say}, tap to take it back` }); continue; }
          if (was) { marks.set(i, { ...was, tap: true }); continue; }
          if (!open) { marks.set(i, { tap: true, say: 'empty, tap to start the stroke here instead' }); continue; }
          const startHere = !sel || sel.b !== null;
          marks.set(i, { cls: startHere ? '' : 'open', tap: true, say: startHere ? 'empty, tap to start the stroke here' : i === sel.a ? 'empty, the stroke starts here' : 'empty, tap to end the stroke here' });
        }
        if (sel && sel.b === null) marks.set(sel.a, { cls: 'anchor', tap: true, say: `${cname(flip ? v.stroke[1] : v.stroke[0])}, the stroke starts here, tap to take it back` });
      }
      $('minelabel').textContent = `Your doorstep · ${sc.total} points`;
      $('mine').innerHTML = gridHTML(grid, { own: true, marks, axis: v.over ? '' : v.ahead[0] })
        + `<p class="dc-hint dc-key"><i class="dc-dot sc"></i> a shape of ${MIN_SHAPE}+ · <i class="dc-dot big"></i> a shape of ${BIG_SHAPE}+ (double) · the dashed line is this step's mirror</p>`;
      let actHTML = '';
      if (act) {
        const room0 = hasRoom(p.grid);
        if (!room0) actHTML = `<p class="dc-hint">No two empty cells side by side are left.</p><div class="dc-actrow"><button type="button" class="dc-btn primary" data-a="drop">Let it go</button></div>`;
        else {
          const ready = !!pv;
          actHTML = `${ready ? `<p class="dc-gain ${pv.smudged.length ? 'bad' : ''}">${pv.smudged.length ? `This stroke: ${signed(pv.gain)} now, with ${pv.smudged.length === 1 ? '1 smudge' : `${pv.smudged.length} smudges`}.` : `This stroke: ${signed(pv.gain)} now.`}</p>` : ''}
            <div class="dc-actrow"><button type="button" class="dc-btn primary" data-a="draw" ${ready ? '' : 'disabled'}>Draw</button>
            ${v.stroke[0] !== v.stroke[1] ? '<button type="button" class="dc-btn" data-a="flip" aria-label="Flip the stroke: swap its colours">⇄ Flip</button>' : ''}
            <button type="button" class="dc-btn" data-a="clear" ${sel ? '' : 'disabled'}>Clear</button></div>`;
        }
      } else if (pick && pv) actHTML = `<p class="dc-gain">Your stroke: ${signed(pv.gain)} once everyone has drawn.</p>`;
      $('act').innerHTML = actHTML;
    }

    // the other doorsteps
    $('players').innerHTML = v.players.map((q, qi) => {
      const seat = room.seats[qi] || {}, sc = scoreOf(v, qi), pk = v.picks ? v.picks[qi] : null;
      const state = v.over ? '' : pk ? '<span class="dc-tag done">Drawn</span>' : '<span class="dc-tag">Placing…</span>';
      const last = v.shown && v.shown.picks[qi], lastTxt = last && !v.over ? (last.drop ? 'Let the last stroke go' : `Last stroke ${signed(last.gain)}`) : '';
      return `<div data-seat="${qi}" class="dc-pl ${qi === you() ? 'me' : ''}"><button type="button" class="dc-minibtn" data-player="${qi}" aria-label="Look at ${esc(nameOf(qi))}'s doorstep">${gridHTML(q.grid, { small: true, label: `${nameOf(qi)}'s doorstep` })}</button>
        <div class="dc-plb"><div class="dc-plh"><span class="dc-pln">${esc(nameOf(qi))}</span>${qi === you() ? '<span class="dc-tag">You</span>' : ''}${seat.bot ? '<span class="dc-tag">Bot</span>' : ''}${!seat.bot && seat.connected === false ? '<span class="dc-tag">Offline</span>' : ''}</div>
        <div class="dc-plf"><b class="dc-plc">${sc.total}</b> <span>points</span>${sc.smudges ? ` · <span>${sc.smudges === 1 ? '1 smudge' : `${sc.smudges} smudges`}</span>` : ''}</div>
        <div class="dc-plf">${state}${lastTxt ? ` <span>${lastTxt}</span>` : ''}</div></div></div>`;
    }).join('');

    $('legend').innerHTML = `<button type="button" class="dc-chip" data-a="story">The story</button>${COLOURS.map((c, k) => `<button type="button" class="dc-chip" data-lore-c="${c}" aria-label="${CN[c]}: read its story">${chalkHTML(k)}${CN[c]}</button>`).join('')}
      ${MIRRORS.map(m => `<button type="button" class="dc-chip" data-lore-m="${m}" aria-label="${MN[m]}: read its story">${mirrorIcon(m)}${MN[m]}</button>`).join('')}`;
    $('log').innerHTML = v.log.slice(0, 12).map(e => `<li>${logText(e)}</li>`).join('');
    renderSheet();
  }

  function breakdown(q) {
    const shapes = shapesOf(q.grid).filter(sh => sh.cells.length >= MIN_SHAPE).sort((a, b) => b.cells.length - a.cells.length);
    const sc = scoreOf({ players: [q] }, 0);
    return `<div class="dc-break">${shapes.map(sh => `<div><span>${chalkHTML(sh.colour)} ${cname(sh.colour)} shape of ${sh.cells.length}</span><b>${shapePoints(sh.cells.length)}</b></div>`).join('') || '<div><span>No shapes yet</span><b>0</b></div>'}
      ${q.smudges ? `<div><span>${q.smudges === 1 ? '1 smudge' : `${q.smudges} smudges`}</span><b>−${q.smudges * SMUDGE}</b></div>` : ''}
      ${q.dropped ? `<div><span>${q.dropped === 1 ? '1 stroke let go' : `${q.dropped} strokes let go`}</span><b>0</b></div>` : ''}
      <div class="tot"><span>Total</span><b>${sc.total}</b></div></div>`;
  }

  function renderSheet() {
    const root = $('overlay');
    if (!sheet || !snap || !snap.view) { root.innerHTML = ''; return; }
    const v = V(), close = '<div class="dc-actrow"><button type="button" class="dc-btn" data-s="close">Close</button></div>';
    let body = '';
    if (sheet.kind === 'player') {
      const q = v.players[sheet.seat];
      body = `<h2>${esc(nameOf(sheet.seat))}'s doorstep</h2>${gridHTML(q.grid, { small: true, label: `${nameOf(sheet.seat)}'s doorstep` }).replace('dc-grid mini', 'dc-grid big')}${breakdown(q)}${close}`;
    } else if (sheet.kind === 'colour') {
      const [from, fact] = COLOUR_LORE[sheet.c];
      body = `<div class="lore-head">${chalkHTML(COLOURS.indexOf(sheet.c), 'big')}<h2>${CN[sheet.c]}</h2></div><p class="lore-where">${esc(from)}</p><p class="lore-story">${esc(fact)}</p>${close}`;
    } else if (sheet.kind === 'mirror') {
      body = `<div class="lore-head">${mirrorIcon(sheet.m)}<h2>${MN[sheet.m]}</h2></div><p class="lore-story">${esc(MIRROR_LORE[sheet.m])}</p>${close}`;
    } else if (sheet.kind === 'prologue') {
      body = `<h2>Dawnchalk</h2><p class="lore-story">${esc(PROLOGUE)}</p>${close}`;
    } else { root.innerHTML = ''; return; }
    root.innerHTML = `<div class="dc-overlay" data-s="backdrop"><div class="dc-sheet" role="dialog" aria-modal="true" tabindex="-1">${body}</div></div>`;
    const b = root.querySelector('[data-s="close"]'); if (b) b.focus();
  }

  const focusCell = i => { const c = el.querySelector(`[data-cell="${i}"]`); if (c) c.focus(); };
  // what just happened: everyone's strokes and copies appear together, and what each one earned rises above it
  const moves = mover(el, { you, show(e, k, a, b) {
    if (e.k !== 'step' || !b.shown) return;
    const mineNow = b.shown.picks[you()];
    if (mineNow) (mineNow.copies || []).forEach(c => k.bump(k.one(`[data-r="mine"] .dc-cell`, c)));
    if (mineNow && (mineNow.copies || []).length) k.scraps(k.one(`[data-r="mine"] .dc-cell`, mineNow.copies[0]), ['#FFFDF6', '#F29BB2', '#E9B04A', '#7DB2E8'], { n: 8, spread: 44, up: 26, size: 6, delay: 120 });
    e.res.forEach(([g], i) => { const at = i === you() ? k.one('[data-r="mine"]') : k.one(`[data-seat="${i}"]`); if (g) k.float(at, `${g > 0 ? '+' : '−'}${Math.abs(g)}`, { delay: 250, cls: i === you() ? 'me' : '' }); });
  } });

  const TAPS = 'button,[data-s]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset;
    if (d.a === 'draw') { const c = selCells(); if (canAct() && c) send({ cells: c }); return; }
    if (d.a === 'drop') { if (canAct()) send({ drop: true }); return; }
    if (d.a === 'clear') { sel = null; render(); return; }
    if (d.a === 'flip') { if (canAct()) { flip = !flip; render(); } return; }
    if (d.a === 'story') { sheet = { kind: 'prologue' }; renderSheet(); return; }
    if (d.cell !== undefined) {
      if (!canAct()) return;
      const i = +d.cell;
      if (me().grid[i] !== null) return;
      if (sel && sel.a === i) { sel = null; render(); focusCell(i); return; }
      if (sel && sel.b === i) { sel.b = null; render(); focusCell(i); return; }
      if (sel && sel.a !== null && sel.b === null && sideBySide(sel.a, i)) { sel.b = i; render(); const b = el.querySelector('[data-a="draw"]'); if (b) b.focus(); return; }
      sel = { a: i, b: null }; render(); focusCell(i);
      return;
    }
    if (d.loreC) { sheet = { kind: 'colour', c: d.loreC }; renderSheet(); return; }
    if (d.loreM) { sheet = { kind: 'mirror', m: d.loreM }; renderSheet(); return; }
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
    detail: r => (r.smudges === 1 ? '1 smudge' : `${r.smudges} smudges`), // one line under each name in the results panel
    note: () => `The doorsteps after ${totalSteps(V())} strokes.`,
    reveal: () => { const sh = snap && snap.view && !V().over && V().shown; return sh ? { id: sh.step, pane: $('players').closest('.dc-pane'), gain: you() >= 0 ? sh.picks[you()].gain : undefined } : null; }, // the stroke everyone has just drawn (see room.js)
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    update(s) {
      const k = x => (x && x.view ? JSON.stringify([x.view.step, x.view.over]) : '');
      if (k(s) !== k(snap)) { sel = null; flip = false; }
      const was = snap && snap.view; moves.before();
      snap = s; busy = false;
      render(); moves.after(was, s.view);
    },
    turn: () => { const v = snap && snap.view; return turnOf(v && me() && !v.over && v.picks && v.picks[you()] === null, v && v.step, 'Place the stroke', $('mine'), LOOK && swapper(LOOK)); }, // the turn moment (see room.js)
    error() { busy = false; render(); },
    destroy() { unkeys(); if (unword) unword(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('dc'); },
  };
}

/** Sound for a new dawn log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'step': return e.res.some(r => r[1]) ? ['card'] : e.res.some(r => r[0] >= 6) ? ['score'] : ['card'];
    case 'end': return ['bell'];
  }
  return null;
}
