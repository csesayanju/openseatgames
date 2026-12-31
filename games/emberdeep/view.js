// Emberdeep board for the Open Seat Games website. Draws the server's view and sends moves;
// the server decides what is legal.
import { mineSVG, down } from './mine.js?v=my93iful';
import { panes } from '../panes.js?v=my93iful';
import { GOAL, CAVE_IN, DEEP, DEEP_BONUS, LANTERNS, TIMBER, CAVE, GEM_NAME, cardOf, cartValue, cracksOf, digOdds } from './engine.js?v=my93iful';
import { PROLOGUE, CARD_LORE } from './lore.js?v=my93iful';
import { DESI } from './desi.js?v=my93iful';
import { BANGLA } from './bangla.js?v=my93iful';
import { reword, swapper, wantsEnglish } from '../reword.js?v=my93iful';
import { keyboard } from '../keys.js?v=my93iful';
import { mover, turnOf } from '../moves.js?v=my93iful';

/** Every player-facing word a look can change. Desi Tadka (Golconda) lives in desi.js, Bangla (Raniganj) in bangla.js; the rules never change. */
const CLASSIC = { title: 'Emberdeep', gem: GEM_NAME, crack: 'Crack', cracks: 'Cracks', timber: 'Timber', lantern: 'Lantern',
  tunnel: 'The tunnel', tunnelOf: 'dig', cave: 'the cave', cart: 'cart', inCart: 'in the cart',
  caveIn: 'Cave-in!', caveIns: ['cave-in', 'cave-ins'], miners: 'Miners', log: 'Mine log',
  open: 'The mine opens.', closed: 'The mine has closed.', closedTitle: 'Mine closed',
  most: 'dug the most gems', mostYou: 'You dug the most gems', deep: 'Deep seam', prologue: PROLOGUE, lore: CARD_LORE };
export const skinOf = skin => (skin === 'desi' ? DESI : skin === 'bangla' ? BANGLA : CLASSIC);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = g => `<svg class="ico" aria-hidden="true"><use href="#ed-i-${g}"/></svg>`;

/** Icon sprite; also used by the How to play pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="ed-i-gem" viewBox="0 0 24 24"><path d="M7 3h10l5 6-10 12L2 9z"/><path d="M2 9h20M7 3l5 18M17 3l-5 18M7 3l-1.5 6M17 3l1.5 6" fill="none" style="stroke:var(--ed-facet,#fff)" stroke-width=".9" opacity=".55"/></symbol>
  <symbol id="ed-i-crack" viewBox="0 0 24 24"><path d="M11 1l-2 6 4 3-5 5 3 3-3 5h2l4-5-3-3 5-5-4-3 2-6z"/></symbol>
  <symbol id="ed-i-timber" viewBox="0 0 24 24"><rect x="2" y="3" width="4" height="18" rx="1"/><rect x="18" y="3" width="4" height="18" rx="1"/><rect x="1" y="2" width="22" height="4" rx="1"/><path d="M6 17 18 7" stroke="currentColor" stroke-width="2.5"/></symbol>
  <symbol id="ed-i-lantern" viewBox="0 0 24 24"><path d="M9 2h6v2H9z"/><path d="M7 5h10l-1 2H8z"/><path d="M8 8h8v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z" opacity=".35"/><path d="M12 10c1.6 2 2 3.2 2 4.3a2 2 0 0 1-4 0c0-1.1.4-2.3 2-4.3z"/><path d="M8 21h8v1H8z"/></symbol>
  <symbol id="ed-i-tokri" viewBox="0 0 24 24"><path d="M3 9h18l-2.2 10.2A2 2 0 0 1 16.8 21H7.2a2 2 0 0 1-2-1.8z"/><path d="M6 9c0-4 3-6 6-6s6 2 6 6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 13h14M6 17h12" style="stroke:var(--ed-facet,#fff)" stroke-width="1" opacity=".5"/></symbol>
  <symbol id="ed-i-heera" viewBox="0 0 24 24"><path d="M6 3h12l4 5-10 13L2 8z"/><path d="M2 8h20M9 3 7.5 8 12 21 16.5 8 15 3M7.5 8 12 3l4.5 5" fill="none" style="stroke:var(--ed-facet,#fff)" stroke-width=".9" opacity=".6"/></symbol>
  <symbol id="ed-i-cart" viewBox="0 0 24 24"><path d="M2 7h20l-2.5 9h-15z"/><circle cx="7" cy="19" r="2"/><circle cx="17" cy="19" r="2"/></symbol>
</svg>`;

/** One cave card. size: '' | 'sm' | 'lg'. extra: deep bonus marker. */
export function cardHTML(id, { size = '', deep = false, ghost = false, S = CLASSIC } = {}) {
  if (!id) return `<span class="ed-card back ${size}" aria-label="Face-down card">${ico('lantern')}</span>`;
  const c = cardOf(id);
  if (c.kind === 'gem') return `<span class="ed-card gem q${c.v} ${size} ${deep ? 'deep' : ''} ${ghost ? 'ghost' : ''}" aria-label="${S.gem[c.v]}, worth ${c.v}${deep ? ` plus ${DEEP_BONUS}` : ''}">
    <b class="v">${c.v}${deep ? `<i>+${DEEP_BONUS}</i>` : ''}</b>${ico(S !== CLASSIC && c.v === 5 ? 'heera' : 'gem')}<span class="nm">${S.gem[c.v]}</span></span>`;
  if (c.kind === 'crack') return `<span class="ed-card crack ${size} ${ghost ? 'ghost' : ''}" aria-label="${c.v} crack${c.v > 1 ? 's' : ''}">
    <b class="v">${c.v}</b><span class="ed-cr">${Array.from({ length: c.v }, () => ico('crack')).join('')}</span><span class="nm">${c.v > 1 ? S.cracks : S.crack}</span></span>`;
  return `<span class="ed-card timber ${size} ${ghost ? 'ghost' : ''}" aria-label="${S.timber}, removes ${TIMBER} cracks"><b class="v">−${TIMBER}</b>${ico('timber')}<span class="nm">${S.timber}</span></span>`;
}
/** The crack meter: CAVE_IN segments. */
export const meterHTML = (n, warn) => `<span class="ed-meter ${warn ? 'warn' : ''}" aria-label="${n} of ${CAVE_IN} cracks">${Array.from({ length: CAVE_IN }, (_, i) => `<i class="${i < n ? 'on' : ''} ${i === CAVE_IN - 1 ? 'last' : ''}"></i>`).join('')}</span>`;

const rules = S => `<details class="rules"><summary>How to play ${S.title}</summary><ul>
  <li>On your turn, <b>dig</b>: flip the next card from ${S.cave}. Gems go in your ${S.cart}. Cracks add up. ${S.timber} removes ${TIMBER} cracks.</li>
  <li>Reach <b>${CAVE_IN} cracks</b> in one dig and it's a ${S.caveIns[0]}: you lose everything in your ${S.cart} this turn.</li>
  <li><b>Haul out</b> any time after your first card to bank your ${S.cart}'s gems and end your turn.</li>
  <li><b>${S.deep}:</b> from the ${DEEP}th card of a dig on, every gem is worth ${DEEP_BONUS} more.</li>
  <li><b>${S.lantern}:</b> ${LANTERNS} times a game, peek at the next card before deciding. Only you see it.</li>
  <li>${S.cave[0].toUpperCase() + S.cave.slice(1)} isn't reshuffled until it runs out, so the panel shows exactly what's left in it.</li>
  <li>When someone banks <b>${GOAL}</b>, the round is finished so everyone has had the same number of turns. Most gems wins.</li></ul></details>`;

export function mount(el, ctx) {
  el.classList.add('ed'); if (ctx.skin) el.classList.add(ctx.skin);
  // Bangla or Desi: the look's words plus a rewording pass over the rest of the board. Bangla shows the classic
  // English board in the Bangla colours if this player chose English.
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null, unword = LOOK ? reword(el, LOOK) : null;
  const S = ctx.skin === 'bangla' ? (LOOK || CLASSIC) : skinOf(ctx.skin);
  const card = (id, o = {}) => cardHTML(id, { ...o, S });
  el.innerHTML = `${ICONS}<div class="ed-board">
    <div class="ed-left">
      <section class="ed-pane ed-mine"><h2 class="ed-label" data-r="tunnellabel">${S.tunnel}</h2><div data-r="tunnel"></div><div data-r="act"></div></section>
      <section class="ed-pane"><h2 class="ed-label" data-r="cavelabel">Left in ${S.cave}</h2><div data-r="cave"></div></section>
      ${(LOOK && LOOK.rules) || rules(S)}
    </div>
    <div class="ed-right">
      <section class="ed-pane" data-r="status"></section>
      <section class="ed-pane"><h2 class="ed-label">${S.miners} · first to ${GOAL}</h2><div data-r="players"></div></section>
      <section class="ed-pane"><h2 class="ed-label">${S.log}</h2><ol class="ed-log" data-r="log"></ol></section>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  let snap = null, busy = false, results = false, drawn = '', lore = null, story = false;

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `Miner ${i + 1}`);
  const mine = () => { const v = V(); return v && !v.over && v.turn === R().you; };
  const canAct = () => mine() && !busy;
  const send = move => { busy = true; ctx.send(move); render(); };

  function logText(e) {
    const n = `<b>${esc(nameOf(e.p))}</b>`;
    switch (e.k) {
      case 'start': return `${S.open} ${n} digs first.`;
      case 'dig': {
        const c = cardOf(e.id);
        if (c.kind === 'gem') return `${n} found ${S.gem[c.v]} (${c.v}${e.deep ? ` +${DEEP_BONUS} deep` : ''}).`;
        if (c.kind === 'crack') return `${n} hit ${c.v > 1 ? c.v + ' cracks' : 'a crack'}: ${e.cracks} of ${CAVE_IN}.`;
        return `${n} shored up the ${S === CLASSIC ? 'tunnel' : 'pit'} with ${S === CLASSIC ? 'timber' : 'a balli'}.`;
      }
      case 'peek': return `${n} lit a ${S.lantern.toLowerCase()} to peek at the next card.`;
      case 'haul': return `${n} hauled out ${e.n} card${e.n === 1 ? '' : 's'} and banked <b>${e.v}</b> (now ${e.total}).`;
      case 'cavein': return `${S.caveIn} ${n} lost ${e.lost === 0 ? `an empty ${S.cart}` : `a ${S.cart} worth ${e.lost}`}.`;
      case 'reshuffle': return `${S.cave[0].toUpperCase() + S.cave.slice(1)} ran dry, so the spoil heap was shuffled back in (${e.n} cards).`;
      case 'last': return `${n} reached ${GOAL}! The round is finished, then ${S === CLASSIC ? 'the mine closes' : 'the pits close'}.`;
      case 'end': return S.closed;
      case 'pass': return `${n} passed.`;
    }
    return '';
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), you = room.you, act = canAct(), digger = v.turn;
    const cracks = cracksOf(v.cart), value = cartValue(v.cart);
    const odds = v.over ? null : digOdds(v, you === digger ? you : -1);

    // the tunnel: this turn's cards
    $('tunnellabel').textContent = v.over ? S.tunnel : `${digger === you ? 'Your' : `${nameOf(digger)}'s`} dig · ${v.cart.length} card${v.cart.length === 1 ? '' : 's'}`;
    // only cards flipped since the last draw slide in
    const prev = drawn.split(','), key = (i) => `${v.turn}.${v.round}.${i}.${v.cart[i]}`;
    const cards = v.cart.map((id, i) => `<div data-card="${id}" class="ed-slot ${prev.includes(key(i)) ? '' : 'in'} ${i + 1 >= DEEP ? 'deepzone' : ''}">${card(id, { deep: i + 1 >= DEEP && cardOf(id).kind === 'gem' })}<span class="ed-depth">${i + 1}</span></div>`).join('');
    drawn = v.cart.map((_, i) => key(i)).join(',');
    const next = !v.over ? `<div class="ed-slot next ${v.cart.length + 1 >= DEEP ? 'deepzone' : ''}">${v.peek ? card(v.peek, { ghost: true }) : `<span class="ed-card back">${v.peeked ? ico('lantern') : '?'}</span>`}
      <span class="ed-depth">${v.peek ? 'next' : v.peeked ? 'peeked' : 'next'}</span></div>` : '';
    $('tunnel').innerHTML = `<div class="ed-tunnel" style="--n:${v.cart.length + (v.over ? 0 : 1)}">${mineSVG(v.cart.length, v.cart.filter(id => cardOf(id).kind === 'gem').length, LOOK ? ctx.skin : ctx.skin === 'bangla' ? 'bangla' : '')}${cards}${next}</div>
      <div class="ed-cartrow"><span class="ed-cart">${ico(S === CLASSIC ? 'cart' : 'tokri')}<b>${value}</b><span>${S.inCart}</span></span>
        <span class="ed-crk">${meterHTML(cracks, cracks >= CAVE_IN - 2)}<span>${cracks} of ${CAVE_IN} cracks</span></span></div>
      ${!v.over && v.cart.length < DEEP ? `<p class="ed-hint">${S.deep}: from card ${DEEP} on, gems are worth +${DEEP_BONUS}.</p>` : !v.over ? `<p class="ed-hint ed-glow">You're in the ${S.deep.toLowerCase()}: every gem is worth +${DEEP_BONUS}.</p>` : ''}`;

    const p = you >= 0 ? v.players[you] : null;
    $('act').innerHTML = act ? `<div class="ed-actrow">
        <button type="button" class="ed-btn primary" data-a="dig">Dig</button>
        <button type="button" class="ed-btn" data-a="haul" ${v.cart.length ? '' : 'disabled'}>Haul out${v.cart.length ? ` · bank ${value}` : ''}</button>
        <button type="button" class="ed-btn" data-a="peek" ${p.lanterns > 0 && !v.peek && !v.peeked ? '' : 'disabled'}>${ico('lantern')} Peek (${p.lanterns} left)</button></div>
        <p class="ed-hint">${odds.known ? (odds.p ? `<b class="ed-bad">Your ${S.lantern.toLowerCase()} shows the next card means a ${S.caveIns[0]}.</b> Haul out!` : `<b>Your ${S.lantern.toLowerCase()} shows the next card is safe.</b>`) : `Next card: <b>${Math.round(odds.p * 100)}%</b> chance of a ${S.caveIns[0]}.`}</p>` : '';

    // what's left in the cave
    $('cavelabel').innerHTML = `Left in ${S.cave} · ${v.deckCount} card${v.deckCount === 1 ? '' : 's'}<span class="lore-tip"> · tap a card for its story</span>`;
    $('cave').innerHTML = `<div class="ed-cave">${CAVE.map(([k, val]) => {
        const id = k[0] + val, n = v.left[id] || 0;
        return `<button type="button" class="ed-left1 lore-btn ${n ? '' : 'none'}" data-card="${id}">${card(id, { size: 'sm' })}<span>×${n}</span></button>`;
      }).join('')}</div>
      ${odds && !odds.known ? `<p class="ed-hint" style="margin-top:8px">Odds for ${digger === you ? 'you' : esc(nameOf(digger))} on the next card: <b>${Math.round(odds.p * 100)}%</b> ${S.caveIns[0]}, about +${odds.gain.toFixed(1)} gems.</p>` : ''}`;

    let status, hint;
    if (v.over) {
      const w = snap.ranking ? snap.ranking[0].seat : 0;
      status = w === you ? S.mostYou : `${nameOf(w)} ${S.most}`;
      hint = ''; // the shared results panel above the board has the scores and the rematch
    } else if (busy) { status = 'Sending…'; hint = 'One moment.'; }
    else if (mine()) { status = 'Your turn to dig'; hint = v.cart.length ? `Dig deeper, haul out to bank your ${S.cart}, or peek with your ${S.lantern.toLowerCase()}.` : 'Flip your first card.'; }
    else if (room.seats[digger] && room.seats[digger].bot) { status = `${nameOf(digger)} is digging…`; hint = v.lastRound ? 'Last round.' : `Round ${v.round}.`; }
    else { status = `${nameOf(digger)} is digging`; hint = you < 0 ? 'You are watching this game.' : (room.seats[digger] && !room.seats[digger].connected ? 'They seem to be offline. The game waits for them to come back.' : `Watch their ${S.cart}, and hope for a ${S.caveIns[0]}.`); }
    $('status').innerHTML = `<h2 class="ed-label">${v.over ? S.closedTitle : `<button type="button" class="lore-btn" data-a="story">${v.lastRound ? 'Last round' : `Round ${v.round}`}</button>`}</h2>
      <p class="ed-status">${esc(status)}</p><p class="ed-hint">${esc(hint)}</p>
      ${p && !v.over ? `<div class="ed-purse"><span>You've banked</span><b>${p.banked}</b><span data-card="lantern" class="ed-lamps" aria-label="${p.lanterns} lanterns left">${Array.from({ length: LANTERNS }, (_, i) => `<span class="${i < p.lanterns ? '' : 'out'}">${ico('lantern')}</span>`).join('')}</span></div>` : ''}
      `;

    $('players').innerHTML = v.players.map((q, qi) => {
      const seat = room.seats[qi] || {}, cur = qi === digger && !v.over;
      return `<div data-seat="${qi}" class="ed-pl ${cur ? 'cur' : ''}"><div class="ed-plh"><span class="ed-pln">${esc(nameOf(qi))}</span>${qi === you ? '<span class="ed-tag">You</span>' : ''}${seat.bot ? '<span class="ed-tag">Bot</span>' : ''}${!seat.bot && seat.connected === false ? '<span class="ed-tag">Offline</span>' : ''}
        <span class="ed-plb">${q.banked}</span></div>
        <div class="ed-bar"><i style="width:${Math.min(100, q.banked / GOAL * 100)}%"></i>${cur && value ? `<i class="pend" style="width:${Math.min(100 - Math.min(100, q.banked / GOAL * 100), value / GOAL * 100)}%"></i>` : ''}</div>
        <div class="ed-plf"><span class="ed-lamps sm">${Array.from({ length: LANTERNS }, (_, i) => `<span class="${i < q.lanterns ? '' : 'out'}">${ico('lantern')}</span>`).join('')}</span><span>best haul ${q.best}</span><span>${q.caveins} ${S.caveIns[q.caveins === 1 ? 0 : 1]}</span></div></div>`;
    }).join('');

    $('log').innerHTML = v.log.slice(0, 14).map(e => `<li>${logText(e)}</li>`).join('');
    renderResults();
  }

  function renderResults() {
    const root = $('overlay');
    if (lore) {
      const key = lore[0] === 'c' ? 'crack' : lore[0] === 't' ? 'timber' : lore, [title, story, rule] = S.lore[key];
      const pic = lore === 'lantern' ? `<span class="ed-card back">${ico('lantern')}</span>` : card(lore);
      root.innerHTML = `<div class="ed-overlay" data-s="backdrop"><div class="ed-sheet" role="dialog" aria-modal="true">
        <div class="lore-head">${pic}<h2>${lore === 'c1' ? S.crack : esc(title)}</h2></div>
        <div class="lore-box"><p>${esc(story)}</p></div><p class="lore-rule">${esc(rule)}</p>
        <div class="ed-actrow"><button type="button" class="ed-btn" data-s="close">Close</button></div></div></div>`;
      return;
    }
    if (story) {
      root.innerHTML = `<div class="ed-overlay" data-s="backdrop"><div class="ed-sheet" role="dialog" aria-modal="true"><h2>${esc(S.title)}</h2><div class="lore-box"><p>${esc(S.prologue)}</p></div><div class="ed-actrow"><button type="button" class="ed-btn" data-s="close">Close</button></div></div></div>`;
      return;
    }
    root.innerHTML = ''; // results live in the shared panel now
  }

  // what just happened: the card comes up out of the cave, a full cart goes to its miner, a cave-in takes it all
  const moves = mover(el, { you: () => R().you, keep: ['.ed-slot:not(.next)'], show(e, k, a, b) {
    const home = k.seat(e.p, '.ed-purse b');
    const sink = from => { const g = k.one('.em-view'), to = b.cart ? down(b.cart.length) : 0; if (g && g.animate && from !== to) g.animate([{ transform: `translate(0,${-from}px)` }, { transform: `translate(0,${-to}px)` }], { duration: 650, easing: 'cubic-bezier(.4,0,.3,1)' }); };
    if (e.k === 'dig' && b.cart && b.cart.length) { sink(down(b.cart.length - 1)); k.scraps(k.one('.ed-slot:not(.next)', -1), cardOf(e.id).kind === 'gem' ? ['#FFC857', '#8FD0E8', '#D1495B'] : ['#8A5A34', '#5A3323', '#D9CDBF'], { n: 8, spread: 44, delay: 420 }); }
    else if ((e.k === 'haul' || e.k === 'cavein') && a.cart) sink(down(a.cart.length));
    if (e.k === 'dig') { const s = k.one('.ed-slot:not(.next)', -1); k.fly(k.one('[data-r="cave"]'), s, card(e.id, { size: 'sm' }), { onLand: () => k.bump(s) }); }
    else if (e.k === 'haul') { a.cart.forEach((id, n) => { if (cardOf(id).kind === 'gem') k.fly(k.was('.ed-slot:not(.next)', n), home, card(id, { size: 'sm' }), { delay: n * 70 }); }); k.float(home, `+${e.v}`, { delay: 600, cls: e.p === R().you ? 'me' : '' }); }
    else if (e.k === 'cavein') { const t = k.one('[data-r="tunnel"]'); if (t && t.animate) t.animate([{ transform: 'none' }, { transform: 'translate(-7px,3px)' }, { transform: 'translate(7px,-3px)' }, { transform: 'translate(-5px,2px)' }, { transform: 'none' }], { duration: 480 }); for (const n of [0, 160]) k.scraps(t, ['#4A2A1F', '#8A4A28', '#D9CDBF', '#201008'], { n: 14, spread: 170, up: 26, size: 15, delay: n, ms: 900 }); if (e.lost) k.float(t, `−${e.lost}`, { delay: 200 }); }
  } });

  const TAPS = 'button,[data-s],[data-card]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset;
    if (d.card) { lore = d.card; renderResults(); return; }
    if (d.a === 'dig' || d.a === 'haul' || d.a === 'peek') { if (canAct()) send({ k: d.a }); return; }
    if (d.a === 'story') { story = true; renderResults(); return; }
    if (d.s) {
      if (d.s === 'backdrop' && e.target !== t) return;
      results = false; lore = null; story = false; renderResults();
    }
  }
  function onKey(e) { if (e.key === 'Escape' && (results || lore || story)) { results = false; lore = null; story = false; renderResults(); } }
  el.addEventListener('click', onClick);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    update(s) { const was = snap && snap.view; moves.before(); snap = s; busy = false; if (!s.ranking) results = false; render(); moves.after(was, s.view); },
    turn: () => turnOf(snap && snap.view && mine(), `${V().round}`, 'Your turn to dig', $('act'), LOOK && swapper(LOOK)), // the turn moment (see room.js)
    error() { busy = false; render(); },
    detail: r => `best haul ${r.best}`, // one line under each name in the results panel
    note: () => `Gems banked after ${V().round} round${V().round === 1 ? '' : 's'}.`,
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    destroy() { unkeys(); if (unword) unword(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('ed', 'desi'); },
  };
}

/** Sound for a new mine log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'dig': { const c = cardOf(e.id); return c.kind === 'gem' ? ['gem', c.v + (e.deep ? 2 : 0)] : c.kind === 'crack' ? ['crack', e.cracks] : ['timber']; }
    case 'peek': return ['lantern'];
    case 'haul': return ['haul', e.v];
    case 'cavein': return ['cavein'];
    case 'reshuffle': return ['drift'];
    case 'last': return ['bell'];
  }
  return null;
}
