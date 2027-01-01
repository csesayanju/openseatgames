// Tidemark board for the Open Seat Games website. Draws the server's view and sends moves;
// the server decides what is legal.
import { goodArt } from './goods.js?v=mycvrs1n';
import { panes } from '../panes.js?v=mycvrs1n';
import { GOODS, GN, GN1, HAND, MAX_PRICE, ORDERS, NEWS, DISCOUNT, DOCK_PAY, LEFTOVER, START_COINS, handCount, canFill, saleValue, setBonus, pricesAfterSale, boatCost } from './engine.js?v=mycvrs1n';
import { GOOD_LORE, ORDER_LORE } from './lore.js?v=mycvrs1n';
import { BANGLA } from './bangla.js?v=mycvrs1n';
import { DESI } from './desi.js?v=mycvrs1n';
import { reword, swapper, wantsEnglish } from '../reword.js?v=mycvrs1n';
import { keyboard } from '../keys.js?v=mycvrs1n';
import { mover, turnOf } from '../moves.js?v=mycvrs1n';
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = g => `<svg class="ico" aria-hidden="true"><use href="#tm-i-${g}"/></svg>`;

/** Icon sprite; also used by the How to play page pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="tm-i-rice" viewBox="0 0 24 24"><path d="M3 11h18a9 9 0 0 1-18 0z"/><ellipse cx="8" cy="8.2" rx="1.6" ry="1"/><ellipse cx="12" cy="7" rx="1.6" ry="1"/><ellipse cx="16" cy="8.2" rx="1.6" ry="1"/><ellipse cx="10" cy="9.6" rx="1.4" ry=".8"/><ellipse cx="14" cy="9.6" rx="1.4" ry=".8"/></symbol>
  <symbol id="tm-i-mango" viewBox="0 0 24 24"><path d="M13 6c5 0 8 4.2 7 9-1 4.6-6 7.4-10.6 5.6C5 19 3.4 14.6 5.4 10.6 7 7.6 9.8 6 13 6z"/><path d="M12.6 6.2C12 4 10.4 2.8 8.4 2.6c.4 2 1.8 3.4 4.2 3.6z"/></symbol>
  <symbol id="tm-i-fish" viewBox="0 0 24 24"><path d="M2.5 12c3-4.6 8.4-6.4 13-4.2 1.6.8 2.8 2 3.6 3.2l3-2.4v6.8l-3-2.4c-.8 1.2-2 2.4-3.6 3.2-4.6 2.2-10-.4-13-4.2zm5.3-1.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z" fill-rule="evenodd"/></symbol>
  <symbol id="tm-i-tea" viewBox="0 0 24 24"><path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z"/><path d="M4 20 15 9" style="stroke:var(--tm-leafvein,#fff)" stroke-width="1.4" fill="none"/></symbol>
  <symbol id="tm-i-silk" viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="3" rx="1"/><rect x="6" y="18" width="12" height="3" rx="1"/><path d="M8 6h8v12H8z" opacity=".85"/><path d="M16 9c3 0 4 2 4 5s-1 6-3 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="tm-i-coin" viewBox="0 0 24 24"><circle cx="12" cy="13.6" r="9.2" opacity=".5"/><circle cx="12" cy="11" r="9.2"/><circle cx="12" cy="11" r="6.4" fill="none" style="stroke:var(--tm-coinline,#fff)" stroke-width="1.3" stroke-dasharray="1.6 1.2"/><path d="M12 7.2 13.3 9.8 16 11 13.3 12.2 12 14.8 10.7 12.2 8 11 10.7 9.800z" style="fill:var(--tm-coinline,#fff)"/></symbol>
</svg>`;

const RULES = `<details class="rules"><summary>How to play Tidemark</summary><ul>
  <li>Everyone starts with ${START_COINS} coins. On your turn, do one thing: <b>buy</b> from the river, <b>sell</b> at the pier, <b>fill an order</b>, or <b>work the docks</b> for ${DOCK_PAY} coins.</li>
  <li><b>Buy:</b> one boat, or two boats carrying the same good. A boat costs its good's pier price, minus a discount near the downstream end (${DISCOUNT.filter(d => d).join(" and ")} off, never below 1 coin). You can hold ${HAND} goods.</li>
  <li><b>The river flows:</b> at the end of each round the downstream boat drifts away and a new one arrives upstream.</li>
  <li><b>Market news</b> opens each round and shifts some prices. Everyone can see the next piece of news coming.</li>
  <li><b>Sell:</b> sell any number of one good for its price each. Selling 3 or more earns a bonus (3: +2, 4: +5, 5+: +8).</li>
  <li><b>Prices move:</b> the good you sell drops one step per item sold, and the other goods rise by the same total, starting with whichever has gone unsold the longest.</li>
  <li><b>Fill an order:</b> hand in the goods an order asks for and collect its coins.</li>
  <li>Who goes first rotates every round. When the river can't be refilled, or the orders run out, the round plays out and the market closes. Unsold goods are worth ${LEFTOVER} coin each. Most coins wins.</li></ul></details>`;

export function mount(el, ctx) {
  el.classList.add('tm');
  // a look (Bangla or Desi): same board in that look's colours and words; Bangla shows English if this player chose it
  if (ctx.skin) el.classList.add(ctx.skin);
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null, unword = LOOK ? reword(el, LOOK) : null;
  el.innerHTML = `${ICONS}<div class="tm-board">
    <div class="tm-left">
      <section class="tm-pane"><h2 class="tm-label">Pier prices<span class="lore-tip"> · tap a good for its story</span></h2><div data-r="prices"></div><div data-r="news"></div></section>
      <section class="tm-pane"><h2 class="tm-label" data-r="riverlabel">The river</h2><div class="tm-river" data-r="river"></div><div data-r="riveract"></div></section>
      <section class="tm-pane"><h2 class="tm-label">Orders<span class="lore-tip"> · tap one to see who's buying</span></h2><div class="tm-orders" data-r="orders"></div></section>
      ${(LOOK && LOOK.rules) || RULES}
    </div>
    <div class="tm-right">
      <section class="tm-pane" data-r="status"></section>
      <section class="tm-pane"><h2 class="tm-label">Traders</h2><div data-r="players"></div></section>
      <section class="tm-pane"><h2 class="tm-label">Market log</h2><ol class="tm-log" data-r="log"></ol></section>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  let snap = null, sel = [], sheet = null, busy = false;

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `Player ${i + 1}`);
  const mine = () => { const v = V(); return v && !v.over && v.turn === R().you; };
  const canAct = () => mine() && !busy;
  const me = () => (R().you >= 0 ? V().players[R().you] : null);
  const send = move => { busy = true; sel = []; sheet = null; ctx.send(move); render(); };

  const goodChip = (g, n) => `<span class="tm-chip g-${g}" title="${n} ${GN[g]}">${ico(g)}${n}</span>`;
  const needHTML = need => GOODS.filter(g => need[g]).map(g => goodChip(g, need[g])).join('');
  const coin = n => `<span class="tm-coin">${ico('coin')}${n}</span>`;

  function logText(e) {
    const n = `<b>${esc(nameOf(e.p))}</b>`;
    switch (e.k) {
      case 'start': return `The market opens at dawn. ${n} goes first.`;
      case 'take': return `${n} bought ${e.n === 2 ? 'two boats of' : 'a boat of'} ${GN1[e.g]}${e.c !== undefined ? ` for ${e.c} coin${e.c === 1 ? '' : 's'}` : ''}.`;
      case 'work': return `${n} worked the docks for ${e.c} coins.`;
      case 'drift': return `A boat of ${GN1[e.g]} drifted away downstream.`;
      case 'news': return `News: <b>${esc(NEWS[e.n].name)}</b>.${e.ch.length ? ' ' + e.ch.map(([g, d]) => `${GN[g]} ${d > 0 ? '+' : ''}${d}`).join(', ') + '.' : ''}`;
      case 'sell': return `${n} sold ${e.n} ${GN1[e.g]} for ${e.c} coins. ${GN[e.g]} ${e.from}→${e.to}${e.up.length ? `; ${e.up.map(x => GN1[x]).join(', ')} rose` : ''}.`;
      case 'fill': return `${n} filled <b>${esc(ORDERS[e.o].name)}</b> for ${e.c} coins.`;
      case 'last': return 'The river is running dry. This is the last round.';
      case 'end': return 'The market has closed.';
      case 'pass': return `${n} had no move and passed.`;
    }
    return '';
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), you = room.you, act = canAct(), p = me();
    const idleOrder = GOODS.slice().sort((a, b) => v.idle[b] - v.idle[a] || GOODS.indexOf(b) - GOODS.indexOf(a));
    const nextUp = idleOrder[0];

    $('prices').innerHTML = `<div class="tm-prices">${GOODS.map(g => `<div class="tm-prow g-${g}">
        <button type="button" class="tm-pg lore-btn" data-lore="${g}" aria-label="${GN[g]}: read its story">${ico(g)}<span>${GN[g]}</span></button>
        <span class="tm-track" aria-hidden="true">${Array.from({ length: MAX_PRICE }, (_, i) => `<i class="${i < v.prices[g] ? 'on' : ''}"></i>`).join('')}</span>
        <span class="tm-price" aria-label="${GN[g]} sells for ${v.prices[g]}">${v.prices[g]}</span>
        ${g === nextUp && !v.over ? '<span class="tm-next" title="Unsold the longest, so it rises first after the next sale">rises next</span>' : '<span class="tm-next ph"></span>'}
      </div>`).join('')}</div>`;

    const shiftHTML = sh => { const e = Object.entries(sh); return e.length ? e.map(([g, d]) => `<span class="tm-chip g-${g}">${ico(g)}${d > 0 ? '▲' : '▼'}${Math.abs(d)}</span>`).join('') : '<span class="tm-hint">No price change</span>'; };
    $('news').innerHTML = `<div class="tm-news">
        ${v.news ? `<div class="tm-newsitem"><span class="tm-nk">This round</span><span class="tm-nn">${esc(NEWS[v.news].name)}</span><span class="tm-ns">${shiftHTML(NEWS[v.news].shift)}</span></div>` : ''}
        ${v.nextNews && !v.lastRound && !v.over ? `<div class="tm-newsitem next"><span class="tm-nk">Next round</span><span class="tm-nn">${esc(NEWS[v.nextNews].name)}</span><span class="tm-ns">${shiftHTML(NEWS[v.nextNews].shift)}</span></div>` : ''}
      </div>`;

    $('riverlabel').textContent = `The river · ${v.deckCount} boats upstream`;
    const selGood = sel.length ? v.river[sel[0]] : null;
    $('river').innerHTML = v.river.map((g, i) => {
      const on = sel.includes(i);
      const ok = act && (on || !sel.length || (sel.length === 1 && g === selGood));
      const c = boatCost(v, i), disc = c < v.prices[g];
      return `<button type="button" class="tm-boat g-${g} ${on ? 'sel' : ''}" data-boat="${i}" ${ok ? '' : 'disabled'} aria-pressed="${on}" aria-label="Boat with ${GN1[g]}, costs ${c}${on ? ', selected' : ''}">
        ${i === 0 ? '<span class="tm-drift">drifts next</span>' : ''}
        <span class="tm-boat-ico">${goodArt(g, ctx.skin || '')}</span><span class="tm-boat-n">${GN[g]}</span><span class="tm-boat-p">${disc ? `<s>${v.prices[g]}</s>` : ''}${coin(c)}</span></button>`;
    }).join('') || '<p class="tm-hint">The river is empty.</p>';
    const room2 = p ? HAND - handCount(p) : 0;
    const cost = sel.reduce((a, i) => a + boatCost(v, i), 0), broke = p && cost > p.coins;
    $('riveract').innerHTML = act ? `<div class="tm-actrow"><button type="button" class="tm-btn primary" data-a="take" ${sel.length && sel.length <= room2 && !broke ? '' : 'disabled'}>${sel.length ? `Buy${sel.length === 2 ? " both" : ""} for ${cost}` : 'Buy'}</button>
        <button type="button" class="tm-btn" data-a="clear" ${sel.length ? '' : 'disabled'}>Clear</button>
        <span class="tm-hint">${sel.length > room2 ? `You can hold ${HAND}. Sell something first.` : broke ? `You have ${p.coins} coins.` : sel.length === 1 && v.river.filter(x => x === selGood).length > 1 ? `Tap another ${GN1[selGood]} boat to buy two.` : !sel.length ? '← downstream boats are cheaper' : ''}</span></div>` : '';

    $('orders').innerHTML = v.orders.map(id => {
      const o = ORDERS[id], can = act && p && canFill(p, o);
      return `<button type="button" class="tm-order ${can ? 'can' : ''}" data-order="${id}" aria-label="${esc(o.name)}, pays ${o.value} coins">
        <span class="tm-oname">${esc(o.name)}</span><span class="tm-oneed">${needHTML(o.need)}</span><span class="tm-oval">${coin(o.value)}</span></button>`;
    }).join('') + `<p class="tm-hint" style="margin:0">${v.orderDeckCount} more orders to come.${act ? ' Outlined orders are ones you can fill now.' : ''}</p>`;

    let status, hint;
    if (v.over) {
      const w = snap.ranking ? snap.ranking[0].seat : 0;
      status = w === you ? 'You made the most coins' : `${nameOf(w)} made the most coins`;
      hint = ''; // the shared results panel above the board has the scores and the rematch
    } else if (busy) { status = 'Sending your move…'; hint = 'One moment.'; }
    else if (mine()) { status = 'Your turn'; hint = 'Buy from the river, tap a good in your hand to sell it, tap an order to fill it, or work the docks.'; }
    else if (room.seats[v.turn] && room.seats[v.turn].bot) { status = `${nameOf(v.turn)} is haggling…`; hint = v.lastRound ? 'Last round.' : `Round ${v.round}.`; }
    else { status = `${nameOf(v.turn)}'s turn`; hint = you < 0 ? 'You are watching this game.' : (room.seats[v.turn] && !room.seats[v.turn].connected ? 'They seem to be offline. The game waits for them to come back.' : 'Their move appears as soon as they make it.'); }
    const hand = p && !v.over ? `<div class="tm-purse"><span>Your purse</span>${coin(p.coins)}${mine() ? `<button type="button" class="tm-btn" data-a="work" ${act ? '' : 'disabled'}>Work the docks +${DOCK_PAY}</button>` : ''}</div>
      <h2 class="tm-label" style="margin-top:12px">Your goods · ${handCount(p)}/${HAND}</h2><div class="tm-hand">${GOODS.map(g => {
        const n = p.hand[g];
        return `<button type="button" class="tm-hgood g-${g}" data-sell="${g}" ${act && n ? '' : 'disabled'} aria-label="${n} ${GN1[g]}${act && n ? ', tap to sell' : ''}"><span class="tm-hico">${goodArt(g, ctx.skin || '')}</span><span class="tm-hn">${n}</span><span class="tm-hl">${GN[g]}</span></button>`;
      }).join('')}</div>` : '';
    $('status').innerHTML = `<h2 class="tm-label">${v.lastRound && !v.over ? 'Last round' : v.over ? 'Market closed' : `Round ${v.round}`}</h2>
      <p class="tm-status">${esc(status)}</p><p class="tm-hint">${esc(hint)}</p>${hand}
      `;

    $('players').innerHTML = v.players.map((q, qi) => {
      const seat = room.seats[qi] || {}, cur = qi === v.turn && !v.over;
      const handTxt = q.hand ? `<div class="tm-qhand">${GOODS.filter(g => q.hand[g]).map(g => goodChip(g, q.hand[g])).join('') || '<span class="tm-hint">No goods</span>'}</div>` : '';
      return `<div data-seat="${qi}" class="tm-pl ${cur ? 'cur' : ''}"><div class="tm-plh"><span class="tm-pln">${esc(nameOf(qi))}</span>${qi === you ? '<span class="tm-tag">You</span>' : ''}${seat.bot ? '<span class="tm-tag">Bot</span>' : ''}${!seat.bot && seat.connected === false ? '<span class="tm-tag">Offline</span>' : ''}
        <span class="tm-plc">${coin(q.coins)}</span></div>
        <div class="tm-plf"><span>${q.cards} good${q.cards === 1 ? '' : 's'} in hand</span><span>${q.orders.length} order${q.orders.length === 1 ? '' : 's'} filled</span></div>${qi !== you || v.over ? handTxt : ''}</div>`;
    }).join('');

    $('log').innerHTML = v.log.slice(0, 14).map(e => `<li>${logText(e)}</li>`).join('');
    renderSheet();
  }

  function renderSheet() {
    const root = $('overlay');
    if (!sheet || !snap || !snap.view) { root.innerHTML = ''; return; }
    const v = V(), p = me();
    let body = '';
    if (sheet.kind === 'sell') {
      if (!canAct() || !p || !p.hand[sheet.g]) { sheet = null; root.innerHTML = ''; return; }
      const g = sheet.g, max = p.hand[g], n = Math.min(Math.max(1, sheet.n), max);
      sheet.n = n;
      const after = pricesAfterSale(v.prices, v.idle, g, n);
      const ups = GOODS.filter(x => after[x] > v.prices[x]).map(x => `${GN[x]} ${v.prices[x]}→${after[x]}`);
      body = `<h2>Sell ${GN1[g]}</h2>
        <div class="tm-step"><button type="button" class="tm-btn" data-s="minus" ${n > 1 ? '' : 'disabled'} aria-label="One fewer">−</button>
          <span class="tm-stepn">${n}</span><button type="button" class="tm-btn" data-s="plus" ${n < max ? '' : 'disabled'} aria-label="One more">+</button>
          <span class="tm-hint">of ${max}</span></div>
        <p><b>${saleValue(v, g, n)} coins</b>: ${n} × ${v.prices[g]}${setBonus(n) ? ` + ${setBonus(n)} bonus for selling ${n}` : ''}.</p>
        <p class="tm-hint">${GN[g]} drops to ${after[g]}.${ups.length ? ` ${ups.join(', ')}.` : ''}${n < 3 && max >= 3 ? ' Sell 3 or more at once for a bonus.' : ''}</p>
        <div class="tm-actrow"><button type="button" class="tm-btn primary" data-s="sell">Sell ${n}</button><button type="button" class="tm-btn" data-s="close">Cancel</button></div>`;
    } else if (sheet.kind === 'order') {
      const o = ORDERS[sheet.id];
      if (!canAct() || !v.orders.includes(sheet.id)) { sheet = null; root.innerHTML = ''; return; }
      const can = p && canFill(p, o);
      const miss = GOODS.filter(g => o.need[g] && (!p || p.hand[g] < o.need[g])).map(g => `${o.need[g] - (p ? p.hand[g] : 0)} ${GN1[g]}`);
      const worth = GOODS.reduce((a, g) => a + (o.need[g] || 0) * v.prices[g], 0);
      body = `<h2>${esc(o.name)}</h2><div class="tm-oneed big">${needHTML(o.need)}</div>
        <p class="lore-story">${esc(ORDER_LORE[o.name] || '')}</p>
        <p>Pays <b>${o.value} coins</b>. Selling the same goods at today's prices would bring about ${worth}, and orders don't move prices.</p>
        ${can ? '' : `<p class="tm-miss">You still need ${esc(miss.join(', '))}.</p>`}
        <div class="tm-actrow"><button type="button" class="tm-btn primary" data-s="fill" ${can ? '' : 'disabled'}>Fill order</button><button type="button" class="tm-btn" data-s="close">Cancel</button></div>`;
    } else if (sheet.kind === 'good') {
      const g = sheet.g, [from, fact] = GOOD_LORE[g];
      body = `<div class="lore-head"><span class="tm-pg g-${g}" style="font-size:22px">${ico(g)}</span><h2>${GN[g]}</h2></div>
        <div class="lore-box"><span class="lore-where">${PIN}<span>From ${esc(from.charAt(0).toLowerCase() + from.slice(1))}</span></span><p>${esc(fact)}</p></div>
        <p class="lore-rule">Sells at the pier for ${v.prices[g]} coin${v.prices[g] === 1 ? '' : 's'} right now.</p>
        <div class="tm-actrow"><button type="button" class="tm-btn" data-s="close">Close</button></div>`;
    } else if (sheet.kind === 'olore') {
      const o = ORDERS[sheet.id];
      body = `<h2>${esc(o.name)}</h2><div class="tm-oneed big">${needHTML(o.need)}</div>
        <p class="lore-story">${esc(ORDER_LORE[o.name] || '')}</p>
        <p class="lore-rule">Pays ${o.value} coins to whoever brings these goods${p && !v.over ? (canFill(p, o) ? '. You could fill it on your turn.' : '.') : '.'}</p>
        <div class="tm-actrow"><button type="button" class="tm-btn" data-s="close">Close</button></div>`;
    } else { root.innerHTML = ''; return; }
    root.innerHTML = `<div class="tm-overlay" data-s="backdrop"><div class="tm-sheet" role="dialog" aria-modal="true">${body}</div></div>`;
  }

  // what just happened: goods come off the boat, go up to the pier or to a buyer, and the coins come back
  const token = g => `<span class="tm-boat-ico g-${g}">${goodArt(g, ctx.skin || '')}</span>`;
  const moves = mover(el, { you: () => R().you, keep: ['.tm-boat', '.tm-order'], show(e, k, a) {
    const me = e.p === R().you, purse = k.seat(e.p, '.tm-purse'), good = g => (me ? k.one(`.tm-hgood.g-${g}`) : k.seat(e.p)), won = c => k.float(purse, `+${c}`, { delay: 500, cls: me ? 'me' : '' });
    if (e.k === 'take') { let n = e.n; a.river.forEach((g, i) => { if (n && g === e.g) { n--; k.fly(k.was('.tm-boat', i), good(g), token(g), { delay: n * 110, onLand: () => k.bump(good(g)) }); } }); }
    else if (e.k === 'sell') { for (let i = 0; i < e.n; i++) k.fly(good(e.g), k.one(`[data-r="prices"] [data-lore="${e.g}"]`), token(e.g), { delay: i * 90 }); won(e.c); }
    else if (e.k === 'fill') { k.scraps(purse, ['#F2C14E', '#FFF3DA', '#C8263A', '#4E8A3C'], { n: 14, spread: 80, up: 50, delay: 480 }); let n = 0; for (const [g, c] of Object.entries(ORDERS[e.o].need)) for (let i = 0; i < c; i++) k.fly(good(g), k.was('.tm-order', a.orders.indexOf(e.o)), token(g), { delay: n++ * 90 }); won(e.c); }
    else if (e.k === 'work') won(e.c);
  } });

  const TAPS = 'button,[data-s]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset, v = V();
    if (d.a === 'take') { if (canAct() && sel.length) send({ k: 'take', idx: sel.slice() }); return; }
    if (d.a === 'work') { if (canAct()) send({ k: 'work' }); return; }
    if (d.a === 'clear') { sel = []; render(); return; }
    if (d.boat !== undefined && canAct()) {
      const i = +d.boat;
      if (sel.includes(i)) sel = sel.filter(x => x !== i);
      else if (!sel.length || (sel.length === 1 && v.river[sel[0]] === v.river[i])) sel.push(i);
      else sel = [i];
      render(); return;
    }
    if (d.sell && canAct()) { sheet = { kind: 'sell', g: d.sell, n: me().hand[d.sell] }; renderSheet(); return; }
    if (d.order) { sheet = canAct() ? { kind: 'order', id: d.order } : { kind: 'olore', id: d.order }; renderSheet(); return; }
    if (d.lore) { sheet = { kind: 'good', g: d.lore }; renderSheet(); return; }
    if (d.s) {
      if (d.s === 'backdrop' && e.target !== t) return;
      if (d.s === 'backdrop' || d.s === 'close') { sheet = null; renderSheet(); }
      else if (d.s === 'minus') { sheet.n--; renderSheet(); }
      else if (d.s === 'plus') { sheet.n++; renderSheet(); }
      else if (d.s === 'sell') send({ k: 'sell', good: sheet.g, n: sheet.n });
      else if (d.s === 'fill') send({ k: 'fill', order: sheet.id });
    }
  }
  function onKey(e) { if (e.key === 'Escape' && sheet) { sheet = null; renderSheet(); } }
  el.addEventListener('click', onClick);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    detail: r => `${r.orders} order${r.orders === 1 ? '' : 's'}`, // one line under each name in the results panel
    note: () => `After ${V().round} rounds, counting ${LEFTOVER} coin for each unsold good.`,
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    update(s) {
      const k = x => (x && x.view ? JSON.stringify([x.view.turn, x.view.log.length, x.view.log[0]]) : '');
      const changed = k(s) !== k(snap);
      const was = snap && snap.view; moves.before();
      snap = s; busy = false;
      if (changed && sheet && (sheet.kind === 'sell' || sheet.kind === 'order')) sheet = null;
      if (changed) sel = [];
      render(); moves.after(was, s.view);
    },
    turn: () => turnOf(snap && snap.view && mine(), V() && V().round, 'Your turn', $('river'), LOOK && swapper(LOOK)), // the turn moment (see room.js)
    error() { busy = false; render(); },
    destroy() { unkeys(); if (unword) unword(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('tm'); },
  };
}


/** Sound for a new market log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'take': return ['buy'];
    case 'sell': return ['sell', e.n];
    case 'fill': return ['register'];
    case 'work': return ['work'];
    case 'drift': return ['drift'];
    case 'news': return ['news'];
    case 'last': return ['bell'];
  }
  return null;
}
