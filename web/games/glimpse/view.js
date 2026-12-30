// Glimpse board for the Open Seat Games website. Draws the server's view (your own glimpses only) and sends bids;
// the server decides what is legal. Every visible word comes from a look's word table: EN here, DESI in desi.js,
// BANGLA in bangla.js (same keys). The server's error messages and suggested bids are English and go through `word`.
import { lotArt } from './lots.js?v=my93iful';
import { panes } from '../panes.js?v=my93iful';
import { SLOTS, COINS, FEE, COLLECTIONS, SET, setBonus, FULL, kindOf, valueOf, scoreOf } from './engine.js?v=my93iful';
import { EN } from './words.js?v=my93iful';
import { DESI } from './desi.js?v=my93iful';
import { BANGLA } from './bangla.js?v=my93iful';
import { swapper, wantsEnglish } from '../reword.js?v=my93iful';
import { keyboard } from '../keys.js?v=my93iful';
import { mover, turnOf } from '../moves.js?v=my93iful';

/** The word table for a table's look ('' classic, 'desi', 'bangla'); Bangla players may ask for English words. */
export const wordsOf = skin => (skin === 'desi' ? DESI : skin === 'bangla' && !wantsEnglish() ? BANGLA : EN);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = g => `<svg class="ico" aria-hidden="true"><use href="#gl-i-${g}"/></svg>`;
const ICON = { c: 'clock', l: 'lamp', r: 'record', s: 'trinket', j: 'junk', x: 'curse', g: 'jewel' };

/** Icon sprite; also used by the How to play pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="gl-i-clock" viewBox="0 0 24 24"><circle cx="12" cy="13" r="9"/><circle cx="12" cy="13" r="7" style="fill:var(--gl-face,#fff)"/><path d="M12 8v5l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M5 4l3-2M19 4l-3-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
  <symbol id="gl-i-lamp" viewBox="0 0 24 24"><path d="M9 2h6l-1 2h-4z"/><path d="M8 5h8l2 9H6z"/><path d="M10 7h4l1 5H9z" style="fill:var(--gl-face,#fff)" opacity=".7"/><path d="M11 14h2v5h-2z"/><path d="M7 19h10l1 3H6z"/></symbol>
  <symbol id="gl-i-record" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="7.5" fill="none" style="stroke:var(--gl-face,#fff)" stroke-width=".6" opacity=".45"/><circle cx="12" cy="12" r="5.5" fill="none" style="stroke:var(--gl-face,#fff)" stroke-width=".6" opacity=".45"/><circle cx="12" cy="12" r="3" style="fill:var(--gl-label,#c33)"/><circle cx="12" cy="12" r=".9" style="fill:var(--gl-face,#fff)"/></symbol>
  <symbol id="gl-i-trinket" viewBox="0 0 24 24"><circle cx="12" cy="6" r="3.5"/><path d="M8 10h8l2 11H6z"/><path d="M9.5 13h5" style="stroke:var(--gl-face,#fff)" stroke-width="1.2" opacity=".6"/></symbol>
  <symbol id="gl-i-junk" viewBox="0 0 24 24"><path d="M5 9h14l-1.5 11a2 2 0 0 1-2 1.8h-7a2 2 0 0 1-2-1.8z"/><path d="M4 7h7l1-2 2 3h6v1H4z"/><path d="M10 11l2 4-1 3M15 12l-2 3" fill="none" style="stroke:var(--gl-face,#fff)" stroke-width="1.2" opacity=".7"/></symbol>
  <symbol id="gl-i-curse" viewBox="0 0 24 24"><ellipse cx="12" cy="10" rx="7" ry="8.5"/><ellipse cx="12" cy="10" rx="5" ry="6.5" style="fill:var(--gl-face,#fff)" opacity=".55"/><path d="M9 4l3 5-2 3 4 4-1 3" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M11 18h2v4h-2z"/></symbol>
  <symbol id="gl-i-jewel" viewBox="0 0 24 24"><circle cx="12" cy="15" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M8 2h8l2 4-6 6-6-6z"/><path d="M6 6h12M10 2l2 10 2-10" fill="none" style="stroke:var(--gl-face,#fff)" stroke-width=".8" opacity=".6"/></symbol>
  <symbol id="gl-i-trunk" viewBox="0 0 24 24"><path d="M3 9a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v2H3z"/><path d="M3 12h18v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M10 10h4v4h-4z" style="fill:var(--gl-face,#fff)"/><path d="M7 6v15M17 6v15" style="stroke:var(--gl-face,#fff)" stroke-width="1" opacity=".5"/></symbol>
  <symbol id="gl-i-eye" viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="4" style="fill:var(--gl-face,#fff)"/><circle cx="12" cy="12" r="2"/></symbol>
  <symbol id="gl-i-gavel" viewBox="0 0 24 24"><path d="M13.5 2.5l6 6-2.5 2.5-6-6z"/><path d="M9.6 6.4l6 6-1.8 1.8-6-6z" opacity=".75"/><path d="M11 10.5l1.8 1.8L5 20a1.3 1.3 0 0 1-1.8-1.8z"/><path d="M13 20h9v2h-9z"/></symbol>
</svg>`;

/** One item. id null: a face-down slot. size: '' | 'sm'. */
export function itemHTML(id, { size = '', T = EN, seen = false, extra = '' } = {}) {
  if (!id) return `<span class="gl-item back ${size}" role="img" aria-label="${esc(T.unseen)}">${ico('trunk')}<span class="nm">?</span></span>`;
  const k = id[0], v = valueOf(id);
  return `<span class="gl-item k-${k} ${size} ${seen ? 'seen' : ''}" role="img" aria-label="${esc(T.worth(T.item[k], v))}">
    <b class="v">${v < 0 ? '−' + -v : v}</b><i class="gl-kind">${ico(ICON[k])}</i>${lotArt(id, T === DESI ? 'desi' : T === BANGLA ? 'bangla' : '')}<span class="nm">${esc(T.item[k])}</span>${seen ? `<i class="gl-eye">${ico('eye')}</i>` : ''}${extra}</span>`;
}

export function mount(el, ctx) {
  el.classList.add('gl'); if (ctx.skin) el.classList.add(ctx.skin);
  const T = wordsOf(ctx.skin);
  el.innerHTML = `${ICONS}<div class="gl-board">
    <div class="gl-col gl-a">
      <section class="gl-pane gl-stage" data-r="stage"><div data-r="status"></div><div data-r="trunk"></div><div data-r="bids"></div><div data-r="act"></div></section>
      <section class="gl-pane gl-mine"><h2 class="gl-label">${esc(T.glimpsesH)}</h2><div data-r="glimpses"></div></section>
      <section class="gl-pane gl-last"><h2 class="gl-label" data-r="lasth">${esc(T.lastH)}</h2><div data-r="last"></div></section>
      <details class="rules gl-rules"><summary>${esc(T.rulesH)}</summary><ol>${T.rules.map(li => `<li>${li}</li>`).join('')}</ol></details>
    </div>
    <div class="gl-col gl-b">
      <section class="gl-pane gl-who"><h2 class="gl-label">${esc(T.bidders)}</h2><div data-r="players"></div></section>
      <section class="gl-pane gl-bag"><h2 class="gl-label">${esc(T.leftH)}</h2><div data-r="left"></div></section>
      <section class="gl-pane gl-logp"><h2 class="gl-label">${esc(T.logH)}</h2><ol class="gl-log" data-r="log"></ol></section>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  let snap = null, busy = false, lore = null, story = false, want = null, wantKey = '';

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : T.seatName(i));
  const youOf = () => { const y = R().you; return Number.isInteger(y) && y >= 0 && y < V().n ? y : null; };
  const range = (v, me) => [v.call === 2 && v.first ? v.first[me] : 0, v.coins[me]];
  const mustPick = () => { const v = V(), me = youOf(); return me !== null && !v.over && v.picks[me] === null; };
  const send = bid => { busy = true; ctx.send({ bid }); render(); };

  function logText(e) {
    const n = i => `<b>${esc(nameOf(i))}</b>`;
    switch (e.k) {
      case 'start': return T.logStart(n(e.p));
      case 'first': return T.logFirst(e.t + 1, e.bids.map((b, i) => `${esc(nameOf(i))} ${b}`).join(', '));
      case 'sold': return T.logSold(n(e.p), e.t + 1, e.price, e.value) + (e.tie ? ` ${T.logTie}` : '');
      case 'unsold': return T.logUnsold(e.t + 1);
      case 'fee': return T.logFee(n(e.p), FEE);
      case 'next': return T.logNext(e.t + 1, n(e.p));
      case 'end': return T.logEnd;
    }
    return '';
  }

  /** The bid pad: a number with − and +, a few quick picks, and the button that sends it. */
  function padHTML(v, me) {
    const [lo, hi] = range(v, me), key = `${v.t}.${v.call}`;
    if (wantKey !== key || want === null) { wantKey = key; want = lo; }
    want = Math.max(lo, Math.min(hi, want));
    const chips = [...new Set([lo, Math.min(hi, lo + 1), Math.min(hi, lo + 3), Math.min(hi, lo + 6), hi])];
    return `<div class="gl-pad">
      <p class="gl-padh">${esc(v.call === 1 ? T.yourFirst : T.yourLast)}</p>
      <div class="gl-dial">
        <button type="button" class="gl-step" data-a="less" ${want <= lo ? 'disabled' : ''} aria-label="${esc(T.less)}">−</button>
        <output class="gl-num" aria-live="polite" aria-label="${esc(T.bidIs(want))}"><b>${want}</b><span>${esc(T.coinWord(want))}</span></output>
        <button type="button" class="gl-step" data-a="more" ${want >= hi ? 'disabled' : ''} aria-label="${esc(T.more)}">+</button>
      </div>
      <div class="gl-chips">${chips.map(b => `<button type="button" class="gl-chip ${b === want ? 'on' : ''}" data-bid="${b}" aria-pressed="${b === want}" aria-label="${esc(b === hi && b > lo ? T.allInIs(b) : T.chipIs(b))}">${b === hi && b > lo ? esc(T.allIn) : b}</button>`).join('')}</div>
      <button type="button" class="gl-btn primary gl-send" data-a="send">${esc(T.bidBtn(want))}</button>
      <p class="gl-hint">${v.call === 1 ? esc(T.hint1) : esc(T.hint2(lo))}</p></div>`;
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), me = youOf(), room = R(), Tn = v.trunks.length, cur = v.over ? null : v.trunks[v.t];

    // status line
    let status, hint;
    if (v.over) {
      const w = snap.ranking ? snap.ranking[0].seat : 0;
      status = w === me ? T.endYou : T.endWho(nameOf(w)); hint = '';
    } else if (busy) { status = T.sending; hint = ''; }
    else if (mustPick()) { status = v.call === 1 ? T.statusFirst : T.statusLast; hint = T.statusHint; }
    else if (me !== null) { status = T.youBid(v.picks[me]); hint = T.waitOthers; }
    else { status = T.watchingH; hint = T.watching; }
    $('status').innerHTML = `<h2 class="gl-label gl-head">${v.over ? esc(T.overH) : `<button type="button" class="lore-btn" data-a="story">${esc(T.trunkOf(v.t + 1, Tn))}</button> · <span class="gl-call c${v.call}">${esc(T.call[v.call])}</span>`}</h2>
      <p class="gl-status">${esc(status)}</p>${hint ? `<p class="gl-hint">${esc(hint)}</p>` : ''}`;

    // the trunk on the block: your glimpse face up, the rest face down
    if (cur) {
      const slots = Array.from({ length: SLOTS }, (_, i) => (cur.mine && cur.mine.slot === i ? itemHTML(cur.mine.id, { T, seen: true }) : itemHTML(null, { T })));
      $('trunk').innerHTML = `<div class="gl-trunk" data-lore="trunk">${slots.map(h => `<div class="gl-slot">${h}</div>`).join('')}</div>
        ${cur.mine ? `<p class="gl-hint">${esc(T.youSaw(T.item[cur.mine.id[0]], valueOf(cur.mine.id)))}</p>` : ''}`;
    } else $('trunk').innerHTML = '';

    // first calls (shown in the last call) and who has bid
    if (cur) {
      $('bids').innerHTML = `<div class="gl-calls" role="list" aria-label="${esc(v.call === 2 ? T.firstCalls : T.whoBid)}">${v.picks.map((p, i) => {
        const first = v.call === 2 && v.first ? v.first[i] : null, top = first !== null && first === Math.max(...v.first) && first > 0;
        return `<span role="listitem" class="gl-call1 ${p === null ? 'wait' : 'in'} ${top ? 'top' : ''}" aria-label="${esc(T.callLabel(nameOf(i), first, p !== null))}">
          <span class="nm">${esc(nameOf(i))}</span>${first !== null ? `<b>${first}</b>` : ''}<i>${p === null ? '…' : '✓'}</i></span>`;
      }).join('')}</div>${v.call === 2 ? `<p class="gl-hint">${esc(T.firstNote(FEE))}</p>` : ''}`;
    } else $('bids').innerHTML = '';

    $('act').innerHTML = mustPick() && !busy ? padHTML(v, me) : '';

    // your glimpses, one per trunk
    $('glimpses').innerHTML = me === null ? `<p class="gl-hint">${esc(T.noGlimpses)}</p>` : `<div class="gl-strip">${v.trunks.map((tr, i) => {
      const id = tr.open ? tr.items[tr.seen[me]] : tr.mine && tr.mine.id;
      const cls = tr.open ? 'past' : i === v.t ? 'now' : '';
      const tag = tr.open ? (tr.winner === me ? T.boughtTag : tr.winner === null ? T.unsoldTag : T.goneTag) : i === v.t ? T.nowTag : '';
      return `<div class="gl-g ${cls}" data-item="${id}"><span class="gl-gn">${i + 1}</span>${itemHTML(id, { size: 'sm', T })}<span class="gl-gt">${esc(tag)}</span></div>`;
    }).join('')}</div><p class="gl-hint">${esc(T.glimpsesNote)}</p>`;

    // the last trunk opened: every item, who glimpsed it, and every bid
    const lastI = (() => { for (let i = v.trunks.length - 1; i >= 0; i--) if (v.trunks[i].open) return i; return -1; })();
    if (lastI < 0) { $('lasth').textContent = T.lastH; $('last').innerHTML = `<p class="gl-hint">${esc(T.noneYet)}</p>`; }
    else {
      const tr = v.trunks[lastI], total = tr.items.reduce((a, id) => a + valueOf(id), 0);
      $('lasth').textContent = T.lastOf(lastI + 1);
      $('last').innerHTML = `<div class="gl-open">${tr.items.map((id, si) => {
          const who = tr.seen.flatMap((s, i) => (s === si ? [nameOf(i)] : []));
          return `<div class="gl-slot">${itemHTML(id, { T })}<span class="gl-saw">${esc(who.length ? T.seenBy(who.join(', ')) : T.nobodySaw)}</span></div>`;
        }).join('')}</div>
        <p class="gl-res">${esc(tr.winner === null ? T.resUnsold : T.resSold(nameOf(tr.winner), tr.price, total))}</p>
        <table class="gl-tab"><thead><tr><th scope="col">${esc(T.colName)}</th><th scope="col">${esc(T.colFirst)}</th><th scope="col">${esc(T.colLast)}</th><th scope="col">${esc(T.colSaw)}</th></tr></thead><tbody>
        ${tr.first.map((f, i) => `<tr class="${i === tr.winner ? 'won' : ''}"><th scope="row">${esc(nameOf(i))}${i === tr.winner ? ` <span class="gl-tag win">${esc(T.boughtTag)}</span>` : ''}${i === tr.opener ? ` <span class="gl-tag">${esc(T.feeTag(FEE))}</span>` : ''}</th>
          <td>${f}</td><td>${tr.last[i]}</td><td>${itemHTML(tr.items[tr.seen[i]], { size: 'sm', T })}</td></tr>`).join('')}</tbody></table>`;
    }

    // bidders
    $('players').innerHTML = Array.from({ length: v.n }, (_, i) => {
      const seat = room.seats[i] || {}, sc = scoreOf(v, i), own = v.owned[i];
      const sets = COLLECTIONS.map(c => [c, own.filter(id => id[0] === c).length]).filter(([, k]) => k);
      const odd = own.filter(id => !COLLECTIONS.includes(id[0]));
      return `<div data-seat="${i}" class="gl-pl ${!v.over && v.picks[i] === null ? 'wait' : ''}">
        <div class="gl-plh"><span class="gl-pln">${esc(nameOf(i))}</span>${i === me ? `<span class="gl-tag">${esc(T.you)}</span>` : ''}${seat.bot ? `<span class="gl-tag">${esc(T.bot)}</span>` : ''}
          ${!v.over && i === v.gavel ? `<span class="gl-tag gav" data-lore="gavel" aria-label="${esc(T.gavelIs)}">${ico('gavel')}</span>` : ''}
          <span class="gl-coins" aria-label="${esc(T.coinsIs(v.coins[i]))}">${v.coins[i]}</span></div>
        <div class="gl-plf">${sets.map(([c, k]) => `<span class="gl-own k-${c}" aria-label="${esc(T.ownIs(T.col[c], k, setBonus(k)))}">${ico(ICON[c])}${k}</span>`).join('')}
          ${odd.map(id => `<span class="gl-own k-${id[0]}" aria-label="${esc(T.worth(T.item[id[0]], valueOf(id)))}">${ico(ICON[id[0]])}${valueOf(id)}</span>`).join('')}
          <span class="gl-sc">${esc(T.scoreIs(sc.total))}</span>
          ${!v.over ? `<span class="gl-pk">${esc(v.picks[i] === null ? T.thinking : T.bidIn)}</span>` : ''}</div></div>`;
    }).join('');

    // what is still in the trunks (public counting)
    const left = v.left, has = id => left[id] || 0;
    $('left').innerHTML = `<div class="gl-left">${COLLECTIONS.map(c => `<button type="button" class="gl-lrow lore-btn" data-item="${c}">${ico(ICON[c])}<span class="gl-ln">${esc(T.col[c])}</span>
        <span class="gl-lv">${[2, 3, 4, 5, 6, 7].map(n => `<i class="${has(c + n) ? '' : 'gone'}">${n}</i>`).join('')}</span></button>`).join('')}
      ${['g9', 's1', 'j0', 'x5'].map(id => `<button type="button" class="gl-lrow lore-btn" data-item="${id}">${ico(ICON[id[0]])}<span class="gl-ln">${esc(T.item[id[0]])} (${valueOf(id)})</span><span class="gl-lc">×${has(id)}</span></button>`).join('')}</div>
      <p class="gl-hint">${esc(T.leftNote(FULL.length, v.trunks.length * SLOTS))}</p>`;

    $('log').innerHTML = v.log.slice(0, 14).map(e => `<li>${logText(e)}</li>`).join('');
    overlay();
  }

  function overlay() {
    const root = $('overlay');
    if (lore) {
      const key = lore.length > 1 && lore !== 'trunk' && lore !== 'gavel' ? lore[0] : lore, L = T.lore[key];
      if (!L) { lore = null; root.innerHTML = ''; return; }
      const pic = key === 'trunk' ? itemHTML(null, { T }) : key === 'gavel' ? `<span class="gl-item gav">${ico('gavel')}</span>` : itemHTML(lore.length > 1 ? lore : lore + '5', { T });
      root.innerHTML = `<div class="gl-overlay" data-s="backdrop"><div class="gl-sheet" role="dialog" aria-modal="true" aria-label="${esc(L[0])}">
        <div class="lore-head">${pic}<h2>${esc(L[0])}</h2></div>
        <div class="lore-box"><p>${esc(L[1])}</p></div><p class="lore-rule">${esc(L[2])}</p>
        <div class="gl-actrow"><button type="button" class="gl-btn" data-s="close">${esc(T.close)}</button></div></div></div>`;
      return;
    }
    if (story) {
      root.innerHTML = `<div class="gl-overlay" data-s="backdrop"><div class="gl-sheet" role="dialog" aria-modal="true" aria-label="${esc(T.title)}"><h2>${esc(T.title)}</h2><div class="lore-box"><p>${esc(T.prologue)}</p></div><div class="gl-actrow"><button type="button" class="gl-btn" data-s="close">${esc(T.close)}</button></div></div></div>`;
      return;
    }
    root.innerHTML = '';
  }

  // what just happened: the trunk opens and its four things go to whoever bought it
  const moves = mover(el, { you: youOf, keep: ['[data-r="trunk"]'], show(e, k, a, b) {
    if (e.k === 'sold') { const tr = b.trunks[e.t], to = k.seat(e.p); k.jolt(k.one('[data-r="trunk"]'), 3); k.scraps(k.one('[data-r="trunk"]'), ['#D8A25E', '#FFF6E2', '#B23A2E', '#E9B949'], { n: 14, spread: 110, up: 50, delay: 80 }); tr.items.forEach((id, n) => k.fly(k.was('[data-r="trunk"]'), to, itemHTML(id, { size: 'sm', T }), { delay: n * 120, onLand: () => k.bump(to) })); k.float(to, `−${e.price}`, { delay: 200, cls: e.p === youOf() ? 'me' : '' }); }
    else if (e.k === 'fee') k.float(k.seat(e.p), `+${FEE}`, { delay: 700, cls: e.p === youOf() ? 'me' : '' });
    else if (e.k === 'first') k.bump(k.one('.gl-call1.top'));
  } });

  const TAPS = 'button,[data-s],[data-item],[data-lore]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset;
    if (d.s) { if (d.s === 'backdrop' && e.target !== t) return; lore = null; story = false; overlay(); return; }
    if (d.item && d.item !== 'null' && d.item !== 'undefined') { lore = d.item; overlay(); return; }
    if (d.lore) { lore = d.lore; overlay(); return; }
    if (d.a === 'story') { story = true; overlay(); return; }
    if (!mustPick() || busy) return;
    const [lo, hi] = range(V(), youOf());
    if (d.bid !== undefined) { want = Math.max(lo, Math.min(hi, +d.bid)); render(); return; }
    if (d.a === 'less') { want = Math.max(lo, want - 1); render(); return; }
    if (d.a === 'more') { want = Math.min(hi, want + 1); render(); return; }
    if (d.a === 'send') send(want);
  }
  function onKey(e) { if (e.key === 'Escape' && (lore || story)) { lore = null; story = false; overlay(); } }
  el.addEventListener('click', onClick);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    update(s) { const was = snap && snap.view; moves.before(); snap = s; busy = false; render(); moves.after(was, s.view); },
    turn: () => { const v = snap && snap.view; return turnOf(v && mustPick(), v && `${v.t}.${v.call}`, v && (v.call === 1 ? T.yourFirst : T.yourLast), $('act')); }, // the turn moment (see room.js)
    error() { busy = false; render(); },
    detail: r => T.detail(r.coins, r.items, r.sets), // one line under each name in the results panel
    note: () => T.note,
    reveal: () => { const n = snap && snap.view ? V().trunks.filter(tr => tr.open).length : 0; return n ? { id: n - 1, pane: $('last').closest('.gl-pane') } : null; }, // the trunk just opened (see room.js)
    word: T === EN ? null : swapper(T), // for error pop-ups and suggested bids, which the app draws
    destroy() { unkeys(); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('gl', 'desi', 'bangla'); },
  };
}

/** Sound for a new auction log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'first': return ['reveal'];
    case 'sold': return e.value >= e.price ? ['sell'] : ['buy'];
    case 'fee': return ['collect'];
    case 'next': return ['deal'];
    case 'end': return ['bell'];
  }
  return null;
}
