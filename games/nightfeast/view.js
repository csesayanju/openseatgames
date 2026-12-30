// Nightfeast board for the Open Seat Games website. Draws the server's view and sends moves;
// the server decides what is legal.
import { panes } from '../panes.js?v=my93iful';
import { CN, CA, CARDS, CRAVINGS, PRICES, HAND, MAX_COINS, START_COINS, START_HAND, REST, SERVE_PAY, CRAVING_PTS, LEFTOVER, feastBonus, samplerBonus, platterKind, platterPoints, cravingsFor } from './engine.js?v=my93iful';
import { dishArt } from './dishes.js?v=my93iful';
import { DISH_LORE, CRAVING_LORE } from './lore.js?v=my93iful';
import { BANGLA } from './bangla.js?v=my93iful';
import { DESI } from './desi.js?v=my93iful';
import { reword, swapper, wantsEnglish } from '../reword.js?v=my93iful';
import { keyboard } from '../keys.js?v=my93iful';
import { mover, turnOf } from '../moves.js?v=my93iful';
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = g => `<svg class="ico" aria-hidden="true"><use href="#nf-i-${g}"/></svg>`;
const pl = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** Icon sprite; also used by the How to play page pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="nf-i-sweet" viewBox="0 0 24 24"><path d="M5 11h14l-2 10H7z"/><path d="M4.5 10.5C4.5 6.4 8 4 12 4s7.5 2.4 7.5 6.5z" opacity=".75"/><circle cx="12" cy="3" r="1.8"/></symbol>
  <symbol id="nf-i-spicy" viewBox="0 0 24 24"><path d="M17.5 6.5c2.4 2.4 1.8 7-1.6 10.6C12 21 6 22.4 3.4 21c2.6-.6 6.4-3.4 8.8-7.2 1.8-2.8 2.4-5.6 2.4-7.4.9-.2 2.1.3 2.9.1z"/><path d="M14.6 6.4c0-1.8.9-3.2 2.6-3.9.5.9.3 2.4-.3 3.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="nf-i-savoury" viewBox="0 0 24 24"><path d="M2.5 15.5C3 10 7 7 12 7s9 3 9.5 8.5c-3 2.2-6.2 3-9.5 3s-6.5-.8-9.5-3z"/><path d="M7 9.5c.8 1.4.8 3 0 4.4M10.3 8c.7 1.8.7 4 0 6M13.7 8c-.7 1.8-.7 4 0 6M17 9.5c-.8 1.4-.8 3 0 4.4" fill="none" style="stroke:var(--nf-line,#fff)" stroke-width="1.3" stroke-linecap="round"/></symbol>
  <symbol id="nf-i-sour" viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z"/><path d="M12 12 6.2 6.4M12 12V4.6M12 12l5.8-5.6M12 12 4.4 10M12 12l7.6-2" fill="none" style="stroke:var(--nf-line,#fff)" stroke-width="1.2"/><path d="M2 14h20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="nf-i-drink" viewBox="0 0 24 24"><path d="M5 7h14l-1.6 13.2A2 2 0 0 1 15.4 22H8.6a2 2 0 0 1-2-1.8z"/><path d="M14 7 16 1.8l1.8.6L16.1 7" /><circle cx="10" cy="17" r="1.1" style="fill:var(--nf-line,#fff)"/><circle cx="13.5" cy="18.5" r="1.1" style="fill:var(--nf-line,#fff)"/><circle cx="12" cy="15" r="1.1" style="fill:var(--nf-line,#fff)"/></symbol>
  <symbol id="nf-i-lantern" viewBox="0 0 24 24"><path d="M10 2h4v2h-4z"/><path d="M12 4c-4.4 0-7 3.6-7 8s2.6 8 7 8 7-3.6 7-8-2.6-8-7-8z"/><path d="M12 4c-1.8 2-2.6 4.8-2.6 8s.8 6 2.6 8M12 4c1.8 2 2.6 4.8 2.6 8s-.8 6-2.6 8" fill="none" style="stroke:var(--nf-line,#fff)" stroke-width="1.2"/><path d="M10 20h4v2h-4z"/></symbol>
  <symbol id="nf-i-star" viewBox="0 0 24 24"><path d="m12 2 2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 16.9l-6.1 3.5 1.5-6.8L2.2 9l6.9-.7z"/></symbol>
</svg>`;

const RULES = `<details class="rules"><summary>How to play Nightfeast</summary><ul>
  <li>Everyone starts with ${START_HAND} dishes and ${START_COINS} lanterns. On your turn do one thing: <b>take</b> a dish, <b>serve</b> a platter, or <b>rest</b>.</li>
  <li><b>Take:</b> pick any dish in the market and pay its stall's price: ${PRICES.join(', ')} lanterns from left to right. The row slides left and a new dish arrives on the right. You can carry ${HAND} dishes.</li>
  <li><b>Serve:</b> lay down 3 or more dishes that are all one cuisine (a <b>feast</b>) or all different cuisines (a <b>sampler</b>). Score the dishes' values plus a bonus. Feast: 3 dishes +${feastBonus(3)}, 4 +${feastBonus(4)}, 5 or more +${feastBonus(5)}. Sampler: 3 +${samplerBonus(3)}, 4 +${samplerBonus(4)}, 5 +${samplerBonus(5)}. Serving also earns ${SERVE_PAY} lanterns.</li>
  <li><b>Rest:</b> take ${REST} lanterns. You can hold ${MAX_COINS}.</li>
  <li><b>Cravings:</b> the first platter that matches a craving wins it, worth +${CRAVING_PTS}.</li>
  <li>At the end of each round the dish in the leftmost stall goes cold and leaves the market, and the next round opens one seat further on.</li>
  <li>When the kitchens run out of dishes, the round plays out and the market closes. Each dish still in your hand costs ${LEFTOVER} point. Most points wins; ties go to more cravings, then fewer dishes in hand.</li></ul></details>`;

const kindText = cards => {
  const kind = platterKind(cards);
  return kind === 'feast' ? `a ${CA[CARDS[cards[0]].cu]} feast of ${cards.length}` : kind === 'sampler' ? `a sampler of ${cards.length}` : '';
};

export function mount(el, ctx) {
  el.classList.add('nf');
  // a look (Bangla or Desi): same board in that look's colours and words; Bangla shows English if this player chose it
  if (ctx.skin) el.classList.add(ctx.skin);
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null, unword = LOOK ? reword(el, LOOK) : null;
  el.innerHTML = `${ICONS}<div class="nf-board">
    <div class="nf-left">
      <section class="nf-pane"><h2 class="nf-label" data-r="marketlabel">The market</h2><div class="nf-market" data-r="market"></div><p class="nf-hint nf-mhint" data-r="markethint"></p></section>
      <section class="nf-pane"><h2 class="nf-label">Cravings<span class="lore-tip"> · tap one to meet who's hungry</span></h2><div class="nf-cravings" data-r="cravings"></div></section>
      ${(LOOK && LOOK.rules) || RULES}
    </div>
    <div class="nf-right">
      <section class="nf-pane" data-r="status"></section>
      <section class="nf-pane"><h2 class="nf-label">Diners</h2><div data-r="players"></div></section>
      <section class="nf-pane"><h2 class="nf-label">Market log</h2><ol class="nf-log" data-r="log"></ol></section>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  let snap = null, sel = [], sheet = null, busy = false, focused = '';

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `Player ${i + 1}`);
  const mine = () => { const v = V(); return v && !v.over && v.turn === R().you; };
  const canAct = () => mine() && !busy;
  const me = () => (R().you >= 0 ? V().players[R().you] : null);
  const send = move => { busy = true; sel = []; sheet = null; ctx.send(move); render(); };

  const lantern = n => `<span class="nf-coin">${ico('lantern')}${n}</span>`;
  const cardLabel = c => `${CARDS[c].d}, ${CN[CARDS[c].cu]} ${CARDS[c].v}`;
  /** A dish card. attrs: extra attributes for the button. */
  const card = (c, attrs = '', label = cardLabel(c), cls = '') => { const x = CARDS[c];
    return `<button type="button" class="nf-card cu-${x.cu} v${x.v} ${cls}" ${attrs} aria-label="${esc(label)}">
      <span class="nf-cv" aria-hidden="true">${x.v}</span><span class="nf-ck" aria-hidden="true">${ico(x.cu)}</span><span class="nf-cico">${dishArt(x.d, ctx.skin || '')}</span><span class="nf-cd">${esc(x.d)}</span><span class="nf-cc">${CN[x.cu]}</span></button>`; };
  const mini = c => { const x = CARDS[c]; return `<button type="button" class="nf-mini cu-${x.cu}" data-lore="${c}" aria-label="${esc(cardLabel(c))}">${ico(x.cu)}${x.v}</button>`; };

  function logText(e) {
    const n = `<b>${esc(nameOf(e.p))}</b>`;
    switch (e.k) {
      case 'start': return `The lanterns are lit. ${n} goes first.`;
      case 'take': return `${n} took ${esc(CARDS[e.c].d)}${e.cost ? ` for ${pl(e.cost, 'lantern', 'lanterns')}` : ' for free'}.`;
      case 'serve': return `${n} served ${kindText(e.cards)} for ${e.pts} points.${e.cr.map(id => `<span> Craving won: ${esc(CRAVINGS[id][0])}, +${CRAVING_PTS}.</span>`).join('')}`;
      case 'rest': return e.c ? `${n} rested and took ${pl(e.c, 'lantern', 'lanterns')}.` : `${n} rested.`;
      case 'cold': return `${esc(CARDS[e.c].d)} went cold and left the market.`;
      case 'last': return 'The kitchens are empty. This is the last round.';
      case 'end': return 'The lanterns are out. The night market has closed.';
      case 'pass': return `${n} had no move and passed.`;
    }
    return '';
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), you = room.you, act = canAct(), p = me();
    const full = p && p.hand && p.hand.length >= HAND;

    $('marketlabel').textContent = `The market · ${pl(v.deckCount, 'dish', 'dishes')} still in the kitchens`;
    $('market').innerHTML = v.market.map((c, i) => {
      const cost = PRICES[i], ok = act && !full && p && cost <= p.coins;
      return `<div class="nf-stall ${ok ? 'ok' : ''}">${i === 0 && !v.over ? '<span class="nf-cold">goes cold next</span>' : ''}
        ${card(c, `data-m="${i}"`, `${cardLabel(c)}, ${cost ? `costs ${pl(cost, 'lantern', 'lanterns')}` : 'free'}`)}
        <span class="nf-price">${cost ? lantern(cost) : '<span class="nf-free">Free</span>'}</span></div>`;
    }).join('') || '<p class="nf-hint">The market is empty.</p>';
    $('markethint').textContent = act ? (full ? `Your hands are full (${HAND} dishes). Serve a platter or rest.` : 'Tap a dish to read about it and take it. Stalls on the left are cheaper.') : 'Tap a dish to read about it.';

    $('cravings').innerHTML = v.cravings.map(cr => {
      const [who, want] = CRAVINGS[cr.id];
      return `<button type="button" class="nf-crave ${cr.by !== null ? 'won' : ''}" data-crave="${cr.id}" aria-label="${esc(who)} wants ${esc(want)}${cr.by !== null ? `, won by ${esc(nameOf(cr.by))}` : ''}">
        <span class="nf-cw">${esc(who)}</span><span class="nf-cwant">${esc(want)}</span>
        <span class="nf-cpts">${cr.by !== null ? `<span class="nf-cby">${esc(nameOf(cr.by))}</span>` : `<span class="nf-plus">+${CRAVING_PTS}</span>`}</span></button>`;
    }).join('');

    let status, hint;
    if (v.over) {
      const w = snap.ranking ? snap.ranking[0].seat : 0;
      status = w === you ? 'You won the night' : `${nameOf(w)} won the night`;
      hint = ''; // the shared results panel above the board has the scores and the rematch
    } else if (busy) { status = 'Sending your move…'; hint = 'One moment.'; }
    else if (mine()) { status = 'Your turn'; hint = 'Take a dish from the market, pick 3 or more dishes in your hand to serve a platter, or rest.'; }
    else if (room.seats[v.turn] && room.seats[v.turn].bot) { status = `${nameOf(v.turn)} is choosing…`; hint = v.lastRound ? 'Last round.' : `Round ${v.round}.`; }
    else { status = `${nameOf(v.turn)}'s turn`; hint = you < 0 ? 'You are watching this game.' : (room.seats[v.turn] && !room.seats[v.turn].connected ? 'They seem to be offline. The game waits for them to come back.' : 'Their move appears as soon as they make it.'); }

    let hand = '';
    if (p && p.hand && !v.over) {
      sel = sel.filter(c => p.hand.includes(c));
      const kind = platterKind(sel), pts = platterPoints(sel), crs = kind ? cravingsFor(v, sel) : [];
      const gain = Math.min(REST, MAX_COINS - p.coins);
      let build = '';
      if (act && sel.length) {
        build = `<div class="nf-build ${kind ? 'ok' : ''}" aria-live="polite">${kind
          ? `<p class="nf-bt">Serve ${kindText(sel)}: ${pts} points</p>${crs.map(id => `<p class="nf-bc">Wins a craving: ${esc(CRAVINGS[id][0])}, +${CRAVING_PTS}</p>`).join('')}`
          : `<p class="nf-bt">${sel.length < 3 ? `Pick ${3 - sel.length} more` : 'Not a platter'}</p><p class="nf-hint">A platter is 3 or more dishes, all one cuisine or all different.</p>`}
          <div class="nf-actrow"><button type="button" class="nf-btn primary" data-a="serve" ${kind ? '' : 'disabled'}>Serve platter</button><button type="button" class="nf-btn" data-a="clear">Clear</button></div></div>`;
      }
      hand = `<div class="nf-purse"><span>Your lanterns</span>${lantern(p.coins)}${mine() ? `<button type="button" class="nf-btn" data-a="rest" ${act ? '' : 'disabled'}>Rest +${gain}</button>` : ''}</div>
        <h2 class="nf-label" style="margin-top:12px">Your dishes · ${p.hand.length}/${HAND}</h2>
        <div class="nf-hand">${p.hand.map(c => card(c, `data-h="${c}" aria-pressed="${sel.includes(c)}"`, `${cardLabel(c)}${act ? (sel.includes(c) ? ', on your platter' : ', tap to add to your platter') : ''}`, sel.includes(c) ? 'sel' : '')).join('') || '<p class="nf-hint">Your hands are empty.</p>'}</div>${build}`;
    }
    $('status').innerHTML = `<h2 class="nf-label">${v.over ? 'Market closed' : v.lastRound ? 'Last round' : `Round ${v.round}`}</h2>
      <p class="nf-status">${esc(status)}</p><p class="nf-hint">${esc(hint)}</p>${hand}
      `;

    $('players').innerHTML = v.players.map((q, qi) => {
      const seat = room.seats[qi] || {}, cur = qi === v.turn && !v.over;
      return `<div data-seat="${qi}" class="nf-pl ${cur ? 'cur' : ''}"><div class="nf-plh"><span class="nf-pln">${esc(nameOf(qi))}</span>${qi === you ? '<span class="nf-tag">You</span>' : ''}${seat.bot ? '<span class="nf-tag">Bot</span>' : ''}${!seat.bot && seat.connected === false ? '<span class="nf-tag">Offline</span>' : ''}
        <span class="nf-plc"><span class="nf-pts" aria-label="${q.score} points">${ico('star')}${q.score}</span></span></div>
        <div class="nf-plf"><span>${pl(q.coins, 'lantern', 'lanterns')}</span><span>${pl(q.cards, 'dish in hand', 'dishes in hand')}</span>${q.won.length ? `<span>${pl(q.won.length, 'craving', 'cravings')}</span>` : ''}</div>
        ${q.platters.length ? `<div class="nf-plates">${q.platters.map(x => `<div class="nf-plate"><span class="nf-pk">${x.kind === 'feast' ? 'Feast' : 'Sampler'}</span>${x.cards.map(mini).join('')}<span class="nf-pp">+${x.pts}</span></div>`).join('')}</div>` : ''}
        ${v.over && q.hand && q.hand.length ? `<div class="nf-plates"><div class="nf-plate left"><span class="nf-pk">Left in hand</span>${q.hand.map(mini).join('')}<span class="nf-pp">−${q.hand.length * LEFTOVER}</span></div></div>` : ''}</div>`;
    }).join('');

    $('log').innerHTML = v.log.slice(0, 14).map(e => `<li>${logText(e)}</li>`).join('');
    renderSheet();
  }

  function renderSheet() {
    const root = $('overlay');
    if (!sheet || !snap || !snap.view) { root.innerHTML = ''; focused = ''; return; }
    const v = V(), p = me();
    let body = '';
    if (sheet.kind === 'dish') {
      const c = sheet.c, x = CARDS[c], [from, fact] = DISH_LORE[x.d];
      const slot = v.market.indexOf(c), cost = slot >= 0 ? PRICES[slot] : null;
      let take = '';
      if (slot >= 0 && canAct()) {
        const full = p.hand.length >= HAND, broke = cost > p.coins;
        take = `${full ? `<p class="nf-miss">Your hands are full. Serve a platter first.</p>` : broke ? `<p class="nf-miss">You need ${pl(cost, 'lantern', 'lanterns')} and you have ${p.coins}.</p>` : ''}
          <button type="button" class="nf-btn primary" data-s="take" ${full || broke ? 'disabled' : ''}>${cost ? `Take it for ${pl(cost, 'lantern', 'lanterns')}` : 'Take it for free'}</button>`;
      }
      body = `<div class="lore-head"><span class="nf-big cu-${x.cu}">${dishArt(x.d, ctx.skin || '')}</span><span class="nf-sico cu-${x.cu}">${ico(x.cu)}</span><h2>${esc(x.d)}</h2></div>
        <p class="lore-rule">${CN[x.cu]} · worth ${x.v}</p>
        <div class="lore-box"><span class="lore-where">${PIN}<span>${esc(from)}</span></span><p>${esc(fact)}</p></div>
        <div class="nf-actrow">${take}<button type="button" class="nf-btn" data-s="close">Close</button></div>`;
    } else if (sheet.kind === 'crave') {
      const cr = v.cravings.find(x => x.id === sheet.id); if (!cr) { sheet = null; root.innerHTML = ''; return; }
      const [who, want] = CRAVINGS[cr.id];
      body = `<h2>${esc(who)}</h2><p class="nf-cwant big">Wants ${esc(want)}</p>
        <p class="lore-story">${esc(CRAVING_LORE[cr.id])}</p>
        <p class="lore-rule">${cr.by !== null ? `Won by ${esc(nameOf(cr.by))}.` : `The first platter that matches wins +${CRAVING_PTS} points.`}</p>
        <div class="nf-actrow"><button type="button" class="nf-btn" data-s="close">Close</button></div>`;
    } else { root.innerHTML = ''; return; }
    root.innerHTML = `<div class="nf-overlay" data-s="backdrop"><div class="nf-sheet" role="dialog" aria-modal="true">${body}</div></div>`;
    // move focus into a sheet when it opens (not on every redraw)
    const key = JSON.stringify(sheet);
    if (key !== focused) { focused = key; const f = root.querySelector && root.querySelector('.nf-sheet .nf-btn:not(:disabled)'); if (f && f.focus) f.focus(); }
  }

  // what just happened: a dish goes from its stall to whoever took it; a platter's points rise above it
  const token = c => `<span class="cu-${CARDS[c].cu}" style="color:var(--c)">${dishArt(CARDS[c].d, ctx.skin || '')}</span>`;
  const moves = mover(el, { you: () => R().you, keep: ['[data-m]', '[data-h]'], show(e, k, a) {
    const me = e.p === R().you, home = k.seat(e.p, '.nf-hand');
    if (e.k === 'take') { const to = (me && k.one(`[data-h="${e.c}"]`)) || home; k.fly(k.was('[data-m]', e.slot), to, token(e.c), { onLand: () => k.bump(to) }); }
    else if (e.k === 'serve') { const s = k.seat(e.p); e.cards.forEach((c, n) => { const h = me && a.players[e.p].hand ? a.players[e.p].hand.indexOf(c) : -1; if (h >= 0) k.fly(k.was('[data-h]', h), s, token(c), { delay: n * 80 }); });
      e.cr.forEach(id => k.bump(k.one(`[data-crave="${id}"]`))); k.scraps(me ? k.one('.nf-hand') : s, ['#FFD27A', '#FF9A7A', '#9FE0C4', '#E77FA5'], { n: 14, spread: 80, up: 50, delay: 420 }); k.float(me ? home : s, `+${e.pts + e.cr.length * CRAVING_PTS}`, { delay: 500, cls: me ? 'me' : '' }); }
  } });

  const TAPS = 'button,[data-s]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset, v = V();
    if (d.a === 'serve') { if (canAct() && platterKind(sel)) send({ k: 'serve', cards: sel.slice() }); return; }
    if (d.a === 'rest') { if (canAct()) send({ k: 'rest' }); return; }
    if (d.a === 'clear') { sel = []; render(); return; }
    if (d.h !== undefined) {
      if (canAct()) { sel = sel.includes(d.h) ? sel.filter(c => c !== d.h) : [...sel, d.h]; render(); }
      else { sheet = { kind: 'dish', c: d.h }; renderSheet(); }
      return;
    }
    if (d.m !== undefined) { const c = v.market[+d.m]; if (c) { sheet = { kind: 'dish', c }; renderSheet(); } return; }
    if (d.lore) { sheet = { kind: 'dish', c: d.lore }; renderSheet(); return; }
    if (d.crave) { sheet = { kind: 'crave', id: d.crave }; renderSheet(); return; }
    if (d.s) {
      if (d.s === 'backdrop' && e.target !== t) return;
      if (d.s === 'backdrop' || d.s === 'close') { sheet = null; renderSheet(); }
      else if (d.s === 'take') { const i = v.market.indexOf(sheet.c); if (canAct() && i >= 0) send({ k: 'take', slot: i }); }
    }
  }
  function onKey(e) { if (e.key === 'Escape' && sheet) { sheet = null; renderSheet(); } }
  el.addEventListener('click', onClick);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    detail: r => `${r.cravings} craving${r.cravings === 1 ? '' : 's'} · ${r.cards} left`, // one line under each name in the results panel
    note: () => `Final points after ${V().round} rounds, minus ${LEFTOVER} for each dish left in hand.`,
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    update(s) {
      const k = x => (x && x.view ? JSON.stringify([x.view.turn, x.view.log.length, x.view.log[0]]) : '');
      const changed = k(s) !== k(snap);
      const was = snap && snap.view; moves.before();
      snap = s; busy = false;
      if (changed && sheet && sheet.kind === 'dish' && snap.view && !snap.view.market.includes(sheet.c)) sheet = null;
      if (changed) sel = [];
      render(); moves.after(was, s.view);
    },
    turn: () => turnOf(snap && snap.view && mine(), V() && V().round, 'Your turn', $('market'), LOOK && swapper(LOOK)), // the turn moment (see room.js)
    error() { busy = false; render(); },
    destroy() { unkeys(); if (unword) unword(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('nf'); },
  };
}

/** Sound for a new market log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'take': return ['buy'];
    case 'serve': return e.cr && e.cr.length ? ['register'] : ['collect', Math.min(4, e.cards.length - 1)];
    case 'rest': return ['work'];
    case 'cold': return ['giveback'];
    case 'last': return ['bell'];
  }
  return null;
}
