// Kitefall board for the Open Seat Games website. Draws the server's view and sends moves;
// the server decides what is legal.
import { kiteArt } from './kites.js?v=mycvrs1n';
import { panes } from '../panes.js?v=mycvrs1n';
import { COLORS, CN, HANDS, EXACT_BASE, PER_TRICK, MISS, colorOf, valueOf, cardName, trumpOf, legal, trickWinner } from './engine.js?v=mycvrs1n';
import { PROLOGUE, CLUB_LORE, KITE_LORE } from './lore.js?v=mycvrs1n';
import { DESI, DESI_RW } from './desi.js?v=mycvrs1n';
import { BANGLA, BANGLA_RW } from './bangla.js?v=mycvrs1n';
import { reword, swapper, wantsEnglish } from '../reword.js?v=mycvrs1n';
import { keyboard } from '../keys.js?v=mycvrs1n';
import { mover, turnOf } from '../moves.js?v=mycvrs1n';

/** Every player-facing word that a skin can change. Desi Tadka lives in desi.js, Bangla in bangla.js; the rules never change. */
const CLASSIC = { title: 'Kitefall', cn: CN, kite: 'kite', kites: 'kites', gust: 'the gust', gustTitle: 'The gust', ride: 'ride the gust', riding: 'riding the gust',
  trick: 'trick', tricks: 'tricks', flyers: 'Flyers', log: 'Festival log', won: 'won the festival', youWon: 'You won the festival', over: 'Festival over',
  end: 'The festival is over.', took: 'took the trick with', icon: 'kite', prologue: PROLOGUE, clubLore: CLUB_LORE, kiteLore: KITE_LORE };
// A player who switched a Bangla board to English (the EN toggle) gets the classic words, in the Bangla colours.
export const skinOf = skin => (skin === 'desi' ? DESI : skin === 'bangla' && !wantsEnglish() ? BANGLA : CLASSIC);
const cap = t => t[0].toUpperCase() + t.slice(1);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = g => `<svg class="ico" aria-hidden="true"><use href="#kf-i-${g}"/></svg>`;

/** Icon sprite; also used by the How to play pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="kf-i-kite" viewBox="0 0 24 32"><path d="M12 1 22 11 12 22 2 11z"/><path d="M12 1 22 11 12 22z" style="fill:var(--kf-spar,#fff)" opacity=".24"/><path d="M12 1v21M2 11h20" fill="none" style="stroke:var(--kf-spar,#fff)" stroke-width="1.2" opacity=".75"/><path d="M12 22c-2 3 2 4 0 7s2 2 1 3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M10 24l-3 1.5 3 1.5zM14 27.5l3 1.5-3 1.5z"/></symbol>
  <symbol id="kf-i-swallow" viewBox="0 0 24 32"><path d="M12 3Q17 5 23 4 21 11 15 13l3 10-6-5-6 5 3-10Q3 11 1 4 7 5 12 3z"/><path d="M12 3Q17 5 23 4 21 11 15 13l3 10-6-5z" style="fill:var(--kf-spar,#fff)" opacity=".24"/><path d="M12 3v15M3.5 6 12 12l8.5-6" fill="none" style="stroke:var(--kf-spar,#fff)" stroke-width="1.2" opacity=".75"/><path d="M12 18v5c-2 3 2 4 0 7" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></symbol>
  <symbol id="kf-i-box" viewBox="0 0 24 32"><path d="M4 2 14 1l6 3v6l-10 1-6-3zM4 15l10-1 6 3v6l-10 1-6-3z"/><path d="M4 2l6 3v6l-6-3zM4 15l6 3v6l-6-3z" style="fill:var(--kf-spar,#fff)" opacity=".24"/><path d="M4 2v19M10 5v19M20 4v19M14 1v13" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><path d="M4 2l6 3 10-1M4 15l6 3 10-1" fill="none" style="stroke:var(--kf-spar,#fff)" stroke-width="1.2" opacity=".75"/><path d="M12 24c-2 3 2 4 0 7" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></symbol>
  <symbol id="kf-i-sled" viewBox="0 0 24 32"><path d="M6 1h12l5 9-5 12-6-4-6 4L1 10z"/><path d="M6 1h6v17l-6 4zM18 1l5 9-5 12z" style="fill:var(--kf-spar,#fff)" opacity=".2"/><path d="M6 1v21M18 1v21M1 10h22" fill="none" style="stroke:var(--kf-spar,#fff)" stroke-width="1.2" opacity=".75"/><path d="M7 22c-2 3 1 4 0 8M17 22c-2 3 1 4 0 8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></symbol>
  <symbol id="kf-i-patang" viewBox="0 0 24 32"><path d="M12 1 23 12 12 23 1 12z"/><path d="M12 1 23 12 12 23z" style="fill:var(--kf-spar,#fff)" opacity=".24"/><circle cx="7.6" cy="12" r="2.2" style="fill:var(--kf-spar,#fff)" opacity=".8"/><circle cx="16.4" cy="12" r="2.2" style="fill:var(--kf-spar,#fff)" opacity=".8"/><path d="M12 1v22M2.6 12.4Q12 3.5 21.4 12.4" fill="none" style="stroke:var(--kf-spar,#fff)" stroke-width="1.2" opacity=".75"/><path d="M12 22.4 8.6 26.6h6.8z"/><path d="M12 26.6c-1.5 1.8 1.5 2.6 0 5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></symbol>
  <symbol id="kf-i-tukkal" viewBox="0 0 24 32"><path d="M1 13Q2 2 12 2T23 13Q18 9 14.5 12L18 23 12 20 6 23 9.5 12Q6 9 1 13z"/><path d="M12 2Q22 2 23 13 18 9 14.5 12L18 23 12 20z" style="fill:var(--kf-spar,#fff)" opacity=".24"/><path d="M12 2v18M3.5 8Q12 3 20.5 8" fill="none" style="stroke:var(--kf-spar,#fff)" stroke-width="1.2" opacity=".75"/><circle cx="12" cy="9.5" r="2.3" style="fill:var(--kf-spar,#fff)" opacity=".8"/><path d="M7 23c-2 3 1 4-1 7M17 23c2 3-1 4 1 7" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></symbol>
  <symbol id="kf-i-tara" viewBox="0 0 24 32"><path d="M12 0 15.4 6.2 22.4 6 18.8 12 22.4 18 15.4 17.8 12 24 8.6 17.8 1.6 18 5.2 12 1.6 6 8.6 6.2z"/><path d="M12 0 15.4 6.2 22.4 6 18.8 12 22.4 18 15.4 17.8 12 24z" style="fill:var(--kf-spar,#fff)" opacity=".24"/><path d="M12 0v24M1.6 6 22.4 18M22.4 6 1.6 18" fill="none" style="stroke:var(--kf-spar,#fff)" stroke-width="1" opacity=".75"/><path d="M9 21c-3 3 0 5-2 8M15 21c3 3 0 5 2 8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></symbol>
  <symbol id="kf-i-cheel" viewBox="0 0 24 32"><path d="M12 1Q14.5 3 14 6 19 4 23.5 9 20 9 19.5 11.5 17 11 16 13.5L14 14 17 23 12 21 7 23 10 14 8 13.5Q7 11 4.5 11.5 4 9 .5 9 5 4 10 6 9.5 3 12 1z"/><path d="M12 1Q14.5 3 14 6 19 4 23.5 9 20 9 19.5 11.5 17 11 16 13.5L14 14 17 23 12 21z" style="fill:var(--kf-spar,#fff)" opacity=".24"/><path d="M12 5v16M3.5 8Q12 8 12 12 12 8 20.5 8" fill="none" style="stroke:var(--kf-spar,#fff)" stroke-width="1.2" opacity=".75"/><path d="M12 21c-2 3 2 5 0 9" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></symbol>
  <symbol id="kf-i-petkata" viewBox="0 0 24 32"><path d="M12 1 23 12 12 23 1 12z"/><path d="M6 7 18 7 23 12 18 17H6L1 12z" style="fill:var(--kf-spar,#fff)" opacity=".34"/><path d="M12 1v22M6 7h12M6 17h12" fill="none" style="stroke:var(--kf-spar,#fff)" stroke-width="1.2" opacity=".75"/><path d="M12 23v3M12 26l-3 5M12 26l3 5M12 26v5" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></symbol>
  <symbol id="kf-i-maach" viewBox="0 0 24 32"><path d="M12 1Q20 5 19 13L23 17 18 17Q16 20 14 21L19 28 12 25.5 5 28 10 21Q8 20 6 17L1 17 5 13Q4 5 12 1z"/><path d="M12 1Q20 5 19 13L23 17 18 17Q16 20 14 21L19 28 12 25.5z" style="fill:var(--kf-spar,#fff)" opacity=".24"/><path d="M6 10Q9 13 12 10 15 13 18 10M6.5 14Q9 17 12 14 15 17 17.5 14" fill="none" style="stroke:var(--kf-spar,#fff)" stroke-width="1.2" opacity=".75"/><circle cx="9.3" cy="6.5" r="1.3" style="fill:var(--kf-spar,#fff)"/><circle cx="14.7" cy="6.5" r="1.3" style="fill:var(--kf-spar,#fff)"/><path d="M12 25v6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></symbol>
  <symbol id="kf-i-dhaus" viewBox="0 0 24 32"><path d="M5 8Q5 1 12 1T19 8L23 10 20 14H15L18 23H6L9 14H4L1 10z"/><path d="M12 1Q19 1 19 8L23 10 20 14H15L18 23H12z" style="fill:var(--kf-spar,#fff)" opacity=".24"/><path d="M12 1v22M3 10.5h18M7.5 19h9M6 7Q12 3 18 7" fill="none" style="stroke:var(--kf-spar,#fff)" stroke-width="1.2" opacity=".75"/><path d="M8 23c-3 3 1 4-1 8M16 23c3 3-1 4 1 8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></symbol>
  <symbol id="kf-i-wind" viewBox="0 0 24 24"><path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="kf-i-trick" viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5z" opacity=".35"/><path d="M3 5h10l4 4v12H3z"/></symbol>
</svg>`;

/** Each colour flies a kite of its own shape, in every look, so colour is never the only sign. Desi: a fighter, a tukkal, a star
 *  and a hawk. Bangla: a petkata, a fish, a box and a dhaus. */
const KITES = { classic: { r: 'kite', b: 'swallow', y: 'box', g: 'sled' }, desi: { r: 'patang', b: 'tukkal', y: 'tara', g: 'cheel' }, bangla: { r: 'petkata', b: 'maach', y: 'box', g: 'dhaus' } };
/** One kite card. */
export function cardHTML(id, { size = '', gust = false, win = false, cls = '', S = CLASSIC } = {}) {
  if (!id) return `<span class="kf-card back ${size}">${ico(S.icon)}</span>`;
  const c = colorOf(id), v = valueOf(id);
  return `<span class="kf-card c-${c} ${size} ${gust ? 'gust' : ''} ${win ? 'win' : ''} ${cls}" aria-label="${S.cn[c]} ${v}${gust ? `, ${S.riding}` : ''}">
    <b class="v">${v}</b>${kiteArt(KITES[S === DESI ? 'desi' : S === BANGLA ? 'bangla' : 'classic'][c], v)}<b class="v2">${v}</b></span>`;
}

const rules = S => `<details class="rules"><summary>How to play ${S.title}</summary><ul>
  <li>Five rounds. Everyone is dealt ${HANDS.join(', ').replace(/, (\d+)$/, ' then $1')} cards. 40 ${S.kites}: ${Object.values(S.cn).slice(0, 3).join(', ')} and ${S.cn.g}, 1 to 10.</li>
  <li>A card for <b>${S.gust}</b> is turned up each round. ${cap(S.kites)} of its colour ${S.ride} and beat every other colour.</li>
  <li><b>Bid in secret</b> how many ${S.tricks} you'll win. Bids are shown once everyone has bid.</li>
  <li>The player after the dealer leads. <b>Follow the led colour</b> if you can; if you can't, play anything. The highest ${S.kite} ${S.riding} wins the ${S.trick}, otherwise the highest ${S.kite} of the led colour. The winner leads next.</li>
  <li>Hit your bid exactly: <b>${EXACT_BASE} + ${PER_TRICK} per ${S.trick}</b> you bid. Miss: <b>−${MISS} per ${S.trick}</b> you were off. Most points after five rounds wins.</li></ul></details>`;

export function mount(el, ctx) {
  el.classList.add('kf');
  const S = skinOf(ctx.skin); if (ctx.skin === 'desi' || ctx.skin === 'bangla') el.classList.add(ctx.skin);
  // a look (Bangla or Desi): S holds its words; BANGLA_RW / DESI_RW reword the sentences the board writes around them
  const LOOK = S === BANGLA ? BANGLA_RW : S === DESI ? DESI_RW : null, unword = LOOK ? reword(el, LOOK) : null;
  const nameCard = id => `${S.cn[colorOf(id)]} ${valueOf(id)}`;
  const card = (id, o = {}) => cardHTML(id, { ...o, S });
  el.innerHTML = `${ICONS}<div class="kf-board">
    <div class="kf-left">
      <section class="kf-pane kf-sky"><div class="kf-skyhead"><div data-r="gust"></div><div data-r="trickinfo"></div></div><div class="kf-trick" data-r="trick"></div></section>
      <section class="kf-pane"><h2 class="kf-label" data-r="handlabel">Your hand</h2><div data-r="hand"></div><div data-r="bid"></div></section>
      ${S.rules || rules(S)}
    </div>
    <div class="kf-right">
      <section class="kf-pane" data-r="status"></section>
      <section class="kf-pane"><h2 class="kf-label">${S.flyers}</h2><div data-r="players"></div></section>
      <section class="kf-pane"><h2 class="kf-label">Scores</h2><div data-r="scores"></div></section>
      <section class="kf-pane"><h2 class="kf-label">${S.log}</h2><ol class="kf-log" data-r="log"></ol></section>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  let snap = null, busy = false, sel = null, bid = null, results = false, shown = new Set(), lore = null, story = false;

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `Flyer ${i + 1}`);
  const mine = () => { const v = V(); return v && !v.over && v.turn === R().you; };
  const canAct = () => mine() && !busy;
  const send = move => { busy = true; sel = null; bid = null; ctx.send(move); render(); };

  function logText(e) {
    const n = `<b>${esc(nameOf(e.p))}</b>`;
    switch (e.k) {
      case 'deal': return `Round ${e.r}: ${e.n} cards each. ${S.gustTitle} is <b>${S.cn[colorOf(e.gust)]}</b>.`;
      case 'bid': return `${n} placed a sealed bid.`;
      case 'reveal': return `Bids revealed: ${e.bids.map((b, i) => `${esc(nameOf(i))} ${b}`).join(', ')}.`;
      case 'play': return `${n} ${e.lead ? 'led' : 'played'} ${nameCard(e.c)}.`;
      case 'trick': return `${n} ${S.took} ${nameCard(e.c)}${e.gust ? `, ${S.riding}` : ''}.${S.cries ? ' ' + S.cries[valueOf(e.c) % S.cries.length] : ''}`;
      case 'score': return `Round ${e.r} scored: ${e.pts.map((p, i) => `${esc(nameOf(i))} ${p > 0 ? '+' : ''}${p}`).join(', ')}.`;
      case 'end': return S.end;
    }
    return '';
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), you = room.you, act = canAct(), n = v.players.length, trump = trumpOf(v);
    const me = you >= 0 ? v.players[you] : null;

    $('gust').innerHTML = `<div class="kf-gust"><button type="button" class="lore-btn" data-kite="${v.gust}" aria-label="${nameCard(v.gust)}: read its story">${card(v.gust, { size: 'sm', gust: true })}</button><div><span class="kf-label" style="margin:0">${S.gustTitle} · round ${v.round} of ${HANDS.length}<span class="lore-tip"> · tap a ${S.kite} for its story</span></span>
      <span class="kf-gn c-${trump}">${ico('wind')} ${S.cn[trump]} ${S.kites} ${S.ride}</span></div></div>`;

    // the trick in progress, or the last one taken
    let plays = v.trick, label = '';
    const showLast = !v.trick.length && v.lastTrick;
    if (showLast) { plays = v.lastTrick.cards; label = `${v.lastTrick.winner === you ? 'You' : esc(nameOf(v.lastTrick.winner))} took the last ${S.trick}`; }
    else if (v.phase === 'play') label = v.trick.length ? `${cap(S.trick)} ${v.tricksPlayed + 1}: follow ${S.cn[colorOf(v.trick[0].c)]}` : `${cap(S.trick)} ${v.tricksPlayed + 1}: ${v.turn === you ? 'you lead' : `${esc(nameOf(v.turn))} leads`}`;
    else if (v.phase === 'bid') label = 'Bidding: everyone bids in secret';
    $('trickinfo').innerHTML = `<span class="kf-ti">${label}</span>`;
    const wIdx = plays.length ? trickWinner(plays, showLast ? v.lastTrick.gust : trump) : -1;
    const order = Array.from({ length: n }, (_, i) => (v.leader + i) % n);
    const bySeat = {}; plays.forEach((t, i) => { bySeat[t.p] = { c: t.c, win: i === wIdx && (showLast || plays.length === n) }; });
    const seatsShown = showLast ? plays.map(t => t.p) : order;
    // only cards that weren't on the table at the last draw fly in
    const now = new Set(plays.map(t => `${v.round}:${v.tricksPlayed - (showLast ? 1 : 0)}:${t.p}:${t.c}`));
    const fresh = k => !shown.has(k);
    $('trick').innerHTML = seatsShown.map(s => {
      const t = bySeat[s], key = t ? `${v.round}:${v.tricksPlayed - (showLast ? 1 : 0)}:${s}:${t.c}` : '';
      return `<div ${t ? `data-kite="${t.c}"` : ''} class="kf-play ${t && fresh(key) ? 'in' : ''} ${t && t.win ? 'won' : ''} ${!t && s === v.turn && v.phase === 'play' ? 'wait' : ''} ${showLast ? 'old' : ''}">
        ${t ? card(t.c, { gust: colorOf(t.c) === (showLast ? v.lastTrick.gust : trump), win: t.win }) : '<span class="kf-card empty"></span>'}
        <span class="kf-pn">${s === you ? 'You' : esc(nameOf(s))}</span></div>`;
    }).join('');
    shown = now;

    // your hand
    const can = act && v.phase === 'play' ? legal(v, you) : [];
    if (sel && !can.includes(sel)) sel = null;
    $('handlabel').textContent = me ? `Your hand · ${me.hand ? me.hand.length : 0} card${me && me.hand && me.hand.length === 1 ? '' : 's'}` : 'Hands';
    $('hand').innerHTML = me && me.hand ? `<div class="kf-hand">${me.hand.map(c => {
        const ok = can.includes(c), playing = act && v.phase === 'play';
        return `<button type="button" class="kf-hcard ${sel === c ? 'sel' : ''} ${playing && !ok ? 'no' : ''} ${playing ? '' : 'look'}" data-card="${c}" ${ok || !playing ? '' : 'disabled'} aria-pressed="${sel === c}" aria-label="${nameCard(c)}${ok ? (sel === c ? ', selected: tap again to play' : ', tap to choose') : ''}">${card(c, { gust: colorOf(c) === trump })}</button>`;
      }).join('') || '<p class="kf-hint">No cards left.</p>'}</div>
      ${act && v.phase === 'play' ? `<div class="kf-actrow"><button type="button" class="kf-btn primary" data-a="play" ${sel ? '' : 'disabled'}>${sel ? `Play ${nameCard(sel)}` : 'Choose a card'}</button>
        <span class="kf-hint">${v.trick.length && can.length && can.every(c => colorOf(c) === colorOf(v.trick[0].c)) ? `You must follow ${S.cn[colorOf(v.trick[0].c)]}.` : v.trick.length ? `No ${S.cn[colorOf(v.trick[0].c)]}: play anything. A ${S.cn[trump]} ${S.kite} would ${S.ride}.` : 'You lead: play any card.'}</span></div>` : ''}`
      : '<p class="kf-hint">You are watching. Hands are hidden.</p>';
    $('bid').innerHTML = act && v.phase === 'bid' ? `<div class="kf-bid"><span class="kf-label" style="margin:0">How many ${S.tricks} will you win?</span>
        <div class="kf-bids">${Array.from({ length: me.hand.length + 1 }, (_, b) => `<button type="button" class="kf-bidn ${bid === b ? 'sel' : ''}" data-bid="${b}" aria-pressed="${bid === b}">${b}</button>`).join('')}</div>
        <div class="kf-actrow"><button type="button" class="kf-btn primary" data-a="bid" ${bid === null ? 'disabled' : ''}>${bid === null ? 'Choose a bid' : `Bid ${bid}`}</button>
        <span class="kf-hint">${bid === null ? 'Exact bids score.' : `Hit it exactly for ${EXACT_BASE + PER_TRICK * bid} points.`}</span></div></div>` : '';

    let status, hint;
    if (v.over) {
      const w = snap.ranking ? snap.ranking[0].seat : 0;
      status = w === you ? S.youWon : `${nameOf(w)} ${S.won}`;
      hint = ''; // the shared results panel above the board has the scores and the rematch
    } else if (busy) { status = 'Sending…'; hint = 'One moment.'; }
    else if (mine()) { status = v.phase === 'bid' ? 'Your bid' : v.trick.length ? 'Your play' : 'Your lead'; hint = v.phase === 'bid' ? `Pick the number of ${S.tricks} you expect to win. Nobody sees it until all bids are in.` : me.bid - me.won > 0 ? `You need ${me.bid - me.won} more ${me.bid - me.won === 1 ? S.trick : S.tricks}.` : me.bid === me.won ? `You have your bid. Try not to win any more ${S.tricks}.` : `You're ${me.won - me.bid} over your bid.`; }
    else if (room.seats[v.turn] && room.seats[v.turn].bot) { status = `${nameOf(v.turn)} is ${v.phase === 'bid' ? 'bidding' : 'choosing a card'}…`; hint = `Round ${v.round} of ${HANDS.length}.`; }
    else { status = `${nameOf(v.turn)}'s ${v.phase === 'bid' ? 'bid' : 'turn'}`; hint = you < 0 ? 'You are watching this game.' : (room.seats[v.turn] && !room.seats[v.turn].connected ? 'They seem to be offline. The game waits for them to come back.' : 'Their move appears as soon as they make it.'); }
    $('status').innerHTML = `<h2 class="kf-label">${v.over ? S.over : `<button type="button" class="lore-btn" data-a="story">Round ${v.round} of ${HANDS.length}</button>`}</h2>
      <p class="kf-status">${esc(status)}</p><p class="kf-hint">${esc(hint)}</p>
      `;

    $('players').innerHTML = v.players.map((q, qi) => {
      const seat = room.seats[qi] || {}, cur = qi === v.turn && !v.over;
      const bidTxt = v.phase === 'bid' && !v.over ? (q.bid !== null ? `bid ${q.bid}` : q.bidIn ? 'bid sealed' : 'bidding…') : `${q.won} of ${q.bid} ${S.tricks}`;
      const pips = v.phase === 'play' && !v.over ? `<span class="kf-pips">${Array.from({ length: Math.max(q.bid, q.won) }, (_, i) => `<i class="${i < q.won ? (i < q.bid ? 'on' : 'over') : ''}"></i>`).join('') || '<span class="kf-zero">bid 0</span>'}</span>` : '';
      return `<div data-seat="${qi}" class="kf-pl ${cur ? 'cur' : ''}"><div class="kf-plh"><span class="kf-pln">${esc(nameOf(qi))}</span>${qi === you ? '<span class="kf-tag">You</span>' : ''}${seat.bot ? '<span class="kf-tag">Bot</span>' : ''}${qi === v.dealer && !v.over ? '<span class="kf-tag">Dealer</span>' : ''}${!seat.bot && seat.connected === false ? '<span class="kf-tag">Offline</span>' : ''}
        <span class="kf-plp">${q.score}</span></div>
        <div class="kf-plf"><span>${v.over ? `${q.history.filter(h => h.bid === h.won).length} exact bids` : bidTxt}</span>${pips}<span>${v.over ? '' : `${q.cards} card${q.cards === 1 ? '' : 's'}`}</span></div></div>`;
    }).join('');

    const rounds = v.players[0].history.length;
    $('scores').innerHTML = rounds ? `<table class="kf-table"><thead><tr><th>Round</th>${v.players.map((_, i) => `<th>${i === you ? 'You' : esc(nameOf(i))}</th>`).join('')}</tr></thead><tbody>
      ${Array.from({ length: rounds }, (_, r) => `<tr><td>${r + 1}</td>${v.players.map(q => { const h = q.history[r]; return `<td class="${h.bid === h.won ? 'hit' : 'miss'}" title="bid ${h.bid}, won ${h.won}">${h.pts > 0 ? '+' : ''}${h.pts}</td>`; }).join('')}</tr>`).join('')}
      <tr class="tot"><td>Total</td>${v.players.map(q => `<td>${q.score}</td>`).join('')}</tr></tbody></table>` : '<p class="kf-hint" style="margin:0">Scores appear after each round.</p>';

    $('log').innerHTML = v.log.slice(0, 14).map(e => `<li>${logText(e)}</li>`).join('');
    renderResults();
  }

  function renderResults() {
    const root = $('overlay');
    if (lore && snap && snap.view) {
      const c = colorOf(lore), [kite, story] = S.kiteLore[valueOf(lore)], gust = c === trumpOf(V());
      root.innerHTML = `<div class="kf-overlay" data-s="backdrop"><div class="kf-sheet" role="dialog" aria-modal="true">
        <div class="lore-head">${card(lore, { size: 'sm', gust })}<div><h2>${esc(kite)}</h2><span class="kf-hint">${nameCard(lore)}</span></div></div>
        <div class="lore-box"><p>${esc(story)}</p></div>
        <p class="lore-story">${esc(S.clubLore[c])}</p>
        <p class="lore-rule">${gust ? `${S.cn[c]} ${S.kites} ${S.ride} this round and beat every other colour.` : `Beats lower ${S.cn[c]} ${S.kites} when ${S.cn[c]} is led.`}</p>
        <div class="kf-actrow"><button type="button" class="kf-btn" data-s="close">Close</button></div></div></div>`;
      return;
    }
    if (story) {
      root.innerHTML = `<div class="kf-overlay" data-s="backdrop"><div class="kf-sheet" role="dialog" aria-modal="true"><h2>${esc(S.title)}</h2><p class="lore-story">${esc(S.prologue)}</p><div class="kf-actrow"><button type="button" class="kf-btn" data-s="close">Close</button></div></div></div>`;
      return;
    }
    root.innerHTML = ''; // results live in the shared panel now
  }

  // what just happened: a kite goes up from whoever played it, and the trick flies to whoever won it
  const moves = mover(el, { you: () => R().you, keep: ['.kf-hcard'], show(e, k, a, b) {
    if (e.k === 'play') {
      const to = [...el.querySelectorAll('[data-r="trick"] [data-kite]')].find(x => x.dataset.kite === e.c), h = e.p === R().you && a.players[e.p].hand ? a.players[e.p].hand.indexOf(e.c) : -1;
      if (to) k.fly(h >= 0 ? k.was('.kf-hcard', h) : k.seat(e.p), to, card(e.c, { size: 'sm' }), { onLand: () => k.bump(to) });
    } else if (e.k === 'trick') { k.scraps(el.querySelector('[data-r="trick"] .kf-card.win'), ['#FFF8E6', '#FFD27A', '#E4572E', '#3D7DD8', '#3F9E6B'], { n: 12, spread: 64, up: 46, delay: 200 }); const all = [...el.querySelectorAll('[data-r="trick"] [data-kite]')]; if (b.lastTrick) all.forEach((x, n) => k.fly(x, k.seat(e.p), card(x.dataset.kite, { size: 'sm' }), { delay: 900 + n * 80 })); }
    else if (e.k === 'score') e.pts.forEach((p, i) => k.float(k.seat(i), `${p > 0 ? '+' : '−'}${Math.abs(p)}`, { delay: 300, cls: i === R().you ? 'me' : '' }));
  } });

  const TAPS = 'button,[data-s],[data-kite]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset;
    if (d.kite || (d.card && !(canAct() && V().phase === 'play'))) { lore = d.kite || d.card; renderResults(); return; }
    if (d.card && canAct()) { if (sel === d.card) send({ k: 'play', card: sel }); else { sel = d.card; render(); } return; }
    if (d.a === 'play') { if (canAct() && sel) send({ k: 'play', card: sel }); return; }
    if (d.bid !== undefined && canAct()) { bid = +d.bid; render(); return; }
    if (d.a === 'bid') { if (canAct() && bid !== null) send({ k: 'bid', n: bid }); return; }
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
    detail: r => `${r.exact} exact bid${r.exact === 1 ? '' : 's'}`, // one line under each name in the results panel
    note: () => `Points after ${HANDS.length} rounds.`,
    reveal: () => { const v = snap && snap.view, n = v && !v.over ? v.players[0].history.length : 0, me = n ? v.players[snap.room.you] : null; return n ? { id: n - 1, pane: $('scores').closest('.kf-pane'), gain: me ? me.history[n - 1].pts : undefined } : null; }, // the round just scored (see room.js)
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    update(s) {
      const k = x => (x && x.view ? JSON.stringify([x.view.turn, x.view.phase, x.view.round]) : '');
      if (k(s) !== k(snap)) { sel = null; bid = null; }
      const was = snap && snap.view; moves.before();
      snap = s; busy = false; if (!s.ranking) results = false; render(); moves.after(was, s.view);
    },
    turn: () => { const v = snap && snap.view; return turnOf(v && mine(), v && `${v.round}.${v.phase}.${v.tricksPlayed}`, v && (v.phase === 'bid' ? 'Your bid' : v.trick.length ? 'Your play' : 'Your lead'), v && v.phase === 'bid' ? $('bid') : $('hand'), LOOK && swapper(LOOK)); }, // the turn moment (see room.js)
    error() { busy = false; render(); },
    destroy() { unkeys(); if (unword) unword(); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('kf', 'desi', 'bangla'); },
  };
}

/** Sound for a new festival log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'deal': return ['deal'];
    case 'bid': return ['seal'];
    case 'reveal': return ['reveal'];
    case 'play': return ['card'];
    case 'trick': return e.gust ? ['gust'] : ['trick'];
    case 'score': return ['score'];
  }
  return null;
}
