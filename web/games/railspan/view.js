// Railspan board for the Open Seat Games website. Draws the server's view and sends moves; the server decides what is
// legal. Claiming a route is always two taps: a track on the map (or a city, or a line in the list), then how to pay.
import { panes } from '../panes.js?v=mycvrs1n';
import {
  COLORS, OPEN, SWEEP, TRAINS, QUICK_TRAINS, LOW_TRAINS, LONGEST, DRAW, START_TICKETS, START_KEEP, QUICK_TICKETS, QUICK_KEEP, DOUBLES_FROM,
  CITY, ROUTES, ADJ, TICKETS, routePoints, closed, payments, ticketDone,
} from './engine.js?v=mycvrs1n';
import { sceneDefs } from '../scenery.js?v=mycvrs1n';
import { mapSVG, MARK, PIECES_RS, onTable as spotOf, slotsOf } from './map.js?v=mycvrs1n';
import { PROLOGUE, CITY_LORE } from './lore.js?v=mycvrs1n';
import { DESI } from './desi.js?v=mycvrs1n';
import { BANGLA } from './bangla.js?v=mycvrs1n';
import { swapper, wantsEnglish } from '../reword.js?v=mycvrs1n';
import { keyboard } from '../keys.js?v=mycvrs1n';
import { mover, turnOf } from '../moves.js?v=mycvrs1n';
import { tableView } from '../tableview.js?v=mycvrs1n';

const s1 = n => (n === 1 ? '' : 's');
const COLOR = { r: 'red', b: 'blue', g: 'green', y: 'yellow', v: 'violet', k: 'black', w: 'wild' };
const cardsTaken = cs => {
  const open = cs.filter(c => c !== '?').map(c => COLOR[c]), blind = cs.length - open.length;
  return [open.length ? `${open.join(' and ')} from the row` : '', blind ? `${blind} from the deck` : ''].filter(Boolean).join(', ');
};

/** Every word on the board. Desi Tadka (Musafir) lives in desi.js, Bangla (দূরপাল্লা) in bangla.js, with the same keys;
 *  the rules never change. */
const CLASSIC = {
  title: 'Railspan', about: 'Railspan · the story', city: CITY, color: COLOR, wild: 'wild', any: 'any one colour',
  startH: 'Before the first train', overH: 'End of the line', lastH: 'Last round',
  yourTurn: 'Your turn', turnHint: 'Take cards, claim a route or draw tickets.', second: 'One more card', secondHint: 'Take a second card from the row or the deck.',
  lastTurn: 'Your last turn', lastHint: 'Make it count: this is your final move.', lastSoon: name => `${name} is nearly out of trains. Everyone gets one last turn.`,
  pick: 'Choose your tickets', pickHint: n => `Keep at least ${n}. Tap a ticket to choose it and see its cities on the map.`, keepBtn: n => (n ? `Keep ${n} ticket${s1(n)}` : 'Keep the chosen tickets'),
  pickWait: 'Tickets chosen', pickWaitHint: 'The first train leaves when everyone has chosen.',
  theirTurn: name => `${name}'s turn`, thinking: name => `${name} is thinking…`, theirTickets: name => `${name} is choosing from new tickets.`,
  waitHint: 'Their move shows as soon as they make it.', offlineHint: 'They seem to be offline. The game waits for them.', watching: 'You are watching this game.', sending: 'Sending your move…',
  rowH: 'Train cards', deck: 'Deck', deckLeft: n => `${n} left`, gone: 'empty', twoFor: 'counts as 2', handH: n => `Your cards · ${n}`, gotCards: list => `Just taken: ${list}.`,
  drawBtn: 'Draw new tickets', drawHint: n => `Uses your turn. You get up to ${DRAW} and must keep at least 1. ${n} left.`, passBtn: 'Pass',
  mapH: 'The map', mapTip: '· tap a city or a route', zoomIn: 'Bigger map', zoomOut: 'Whole map', canH: 'Routes you can pay for', canTip: '· tap one to claim it', canNone: 'None yet. Collect cards of one colour.',
  ticketsH: 'Your tickets', ticketsTip: '· tap one to see it on the map', ticketsHidden: 'Only you can see these.', ticketTo: (a, b) => `${a} – ${b}`, done: 'joined', notDone: 'not joined yet', missed: 'missed',
  playersH: 'Railways', logH: 'Station board', trains: n => `${n} train${s1(n)}`, cards: n => `${n} card${s1(n)}`, tickets: n => `${n} ticket${s1(n)}`, choosing: 'choosing tickets',
  points: n => `${n} point${s1(n)}`, pts: n => `${n} pts`, you: 'You', bot: 'Bot', offline: 'Offline', close: 'Close', and: 'and',
  len: n => `${n} trains`, takes: what => `Takes ${what}.`, takesColor: c => `${COLOR[c]} cards`, payH: 'Pay with', pay: (n, c, w) => [n ? `${n} ${COLOR[c]}` : '', w ? `${w} wild` : ''].filter(Boolean).join(' + '),
  first: 'First track', other: 'Second track', takenBy: name => `Taken by ${name}`, shut: 'Closed: only one track is used with 2 or 3 players', twin: 'You have the other track', fewTrains: 'You have too few trains', needCards: 'You need more cards', open: 'Open', claimNow: 'You can claim this now', notNow: 'Wait for your turn to claim it.',
  routesFrom: name => `Routes from ${name}`, story: 'Story',
  resH: 'How the points add up', resRoutes: 'Routes', resPlus: n => `Tickets joined (${n})`, resMinus: n => `Tickets missed (${n})`, resLine: n => `Longest line (${n} trains)`, line: n => `line of ${n}`,
  // screen-reader labels
  cityLabel: (name, n) => `${name}. ${n} route${s1(n)} from here.`, routeLabel: (a, b, n, what, state) => `${a} to ${b}, ${n} trains, ${what}. ${state}.`,
  openLabel: (c, w) => (w ? 'Take the open wild card. It counts as both your cards' : `Take the open ${COLOR[c]} card`), openSeen: c => `Open card: ${COLOR[c]}`, deckLabel: n => `Take a card from the deck, ${n} left`,
  handLabel: list => `Your cards: ${list || 'none'}`, handOne: (n, c) => `${n} ${COLOR[c]}`, ticketLabel: (a, b, n, state) => `${a} to ${b}, ${n} points, ${state}`, chosen: 'chosen', notChosen: 'not chosen',
  canLabel: (a, b, n, p) => `${a} to ${b}: ${n} trains, ${p} points. Choose how to pay`, payLabel: (how, a, b) => `Pay ${how} for ${a} to ${b}`, statLabel: (name, t, c, k) => `${name} has ${t} trains, ${c} cards${k === null ? '' : ` and ${k} tickets`}`,
  // the log
  log: {
    deal: () => 'Tickets are dealt. Everyone is choosing.', start: (name, list) => `All aboard. ${name} goes first. Tickets kept: ${list}.`, kept: (name, n) => `${name} ${n}`,
    cards: (name, cs) => `${name} took ${cardsTaken(cs)}.`, claim: (name, a, b, how, n) => `${name} claimed ${a} – ${b} with ${how}: ${n} points.`, tickets: (name, n) => `${name} drew tickets and kept ${n}.`,
    last: (name, n) => `${name} has ${n} train${s1(n)} left. One last turn for everyone!`, pass: name => `${name} could do nothing and passed.`, over: name => `End of the line. ${name} wins.`,
  },
  note: 'Routes, tickets joined and missed, and the longest line, all counted.', detail: (d, m, l) => `${d} ticket${s1(d)} joined${m ? `, ${m} missed` : ''} · line of ${l}`,
  prologue: PROLOGUE, cityLore: CITY_LORE,
};
export const skinOf = skin => (skin === 'desi' ? DESI : skin === 'bangla' ? BANGLA : CLASSIC);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** A colour's mark as a small picture; also used by the How to play pictures. */
export const markSVG = (c, cls = '') => `<svg class="rs-mk ${cls}" viewBox="-7 -7 14 14" aria-hidden="true">${c ? MARK[c] : ''}</svg>`;
const chip = c => `<span class="rs-chip ${c ? `k-${c}` : 'any'}" aria-hidden="true">${markSVG(c)}</span>`;
const ICON = {
  train: '<path d="M3 5h14a4 4 0 0 1 4 4v7H3zM6 8v4h4V8zm7 0v4h5V9.5L16.5 8z" fill-rule="evenodd"/><circle cx="7.5" cy="18.5" r="2.2"/><circle cx="16.5" cy="18.5" r="2.2"/>',
  card: '<path d="M8 2.5h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z" opacity=".45"/><path d="M5 5.5h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-12a2 2 0 0 1 2-2z"/>',
  ticket: '<path d="M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4zm5 3v2h10V9zm0 4v2h7v-2z" fill-rule="evenodd"/>',
  ok: '<path d="M4 12.5 9.5 18 20 6.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>',
  no: '<path d="m5.5 5.5 13 13m0-13-13 13" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
};
export const ico = g => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICON[g]}</svg>`;
/** A letter for each seat's trains: the first letter of the name, or the seat's number when two names start alike. */
const marksOf = names => { const L = names.map(n => ([...String(n).trim()][0] || '?').toUpperCase()); return L.map((x, i) => (L.filter(y => y === x).length > 1 ? String(i + 1) : x)); };

const RULES = `<details class="rules"><summary>How to play Railspan</summary><ul>
  <li><b>Goal:</b> the most points. Routes give points as you claim them; your secret tickets and the longest line are counted at the end.</li>
  <li><b>Start:</b> everyone gets ${START_TICKETS} tickets, one of them long, and keeps at least ${START_KEEP}. In a quick game: ${QUICK_TICKETS} short ones, and you keep at least ${QUICK_KEEP}.</li>
  <li><b>Your turn:</b> do one of three things: take cards, claim a route, or draw tickets.</li>
  <li><b>Take cards:</b> two cards, each from the open row or the deck. An open wild card counts as two, so it is the only card you take. If ${SWEEP} of the ${OPEN} open cards are wild, the row is dealt again.</li>
  <li><b>Claim a route:</b> pay as many cards of the route's colour as it has spaces. A white route takes any one colour. A wild card stands in for any card.</li>
  <li><b>Points for a route:</b> the first train on it gives 1 point, the second 2, the third 3, and so on: ${[2, 3, 4, 5, 6].map(n => `${n} trains ${routePoints(n)}`).join(', ')}.</li>
  <li><b>Double routes:</b> two tracks side by side. With 2 or 3 players only one of them can be used. From ${DOUBLES_FROM} players both can, by different players.</li>
  <li><b>Draw tickets:</b> take ${DRAW} and keep at least 1.</li>
  <li><b>The end:</b> you have ${TRAINS} trains, or ${QUICK_TRAINS} in a quick game. When someone ends a turn with ${LOW_TRAINS} or fewer left, everyone, that player too, has one last turn. A ticket whose two cities your routes join adds its points; any other takes them away. The longest unbroken line gives ${LONGEST} points; players who tie for it all get them.</li>
  <li><b>A tie</b> goes to more tickets joined, then to the longer line.</li></ul></details>`;

export function mount(el, ctx) {
  el.classList.add('rs'); if (ctx.skin) el.classList.add(ctx.skin);
  // Bangla: the Bengali board, unless this player chose English (then the classic board in the Bangla colours)
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null;
  const S = LOOK || CLASSIC, say = LOOK ? swapper(LOOK) : t => t, MAP = S === CLASSIC ? '' : ctx.skin;
  el.innerHTML = `${sceneDefs(PIECES_RS)}<div class="rs-board">
    <div class="rs-side">
      <section class="rs-pane p-status" data-r="status"></section>
      <section class="rs-pane p-cards" data-r="cards"></section>
      <section class="rs-pane p-tickets" data-r="tickets"></section>
      <section class="rs-pane p-players"><h2 class="rs-label">${S.playersH}</h2><div data-r="players"></div></section>
      <section class="rs-pane p-log"><h2 class="rs-label">${S.logH}</h2><ol class="rs-log" data-r="log"></ol></section>
    </div>
    <div class="rs-main">
      <section class="rs-pane p-map"><div class="rs-label"><h2>${S.mapH}</h2><span class="lore-tip"> ${S.mapTip}</span><button type="button" class="rs-zoom" data-a="zoom" aria-pressed="false">${S.zoomIn}</button></div><div class="rs-mapbox" data-r="map"></div></section>
      <section class="rs-pane p-can" data-r="can"></section>
      ${S.rules || RULES}
    </div></div><p class="rs-live" aria-live="polite" data-r="live"></p><div data-r="overlay"></div>`;
  const $ = panes(el);
  let snap = null, busy = false, sheet = null, back = null, keep = new Set(), offerKey = '', look = null, zoom = false, onTable = null, table = null;

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `${i + 1}`);
  const you = () => (R().you >= 0 ? R().you : -1);
  const me = () => (you() >= 0 ? V().players[you()] : null);
  const choosing = () => !!(me() && me().offer);
  const mine = () => { const v = V(); return !v.over && v.phase !== 'start' && v.turn === you(); };
  const canAct = () => mine() && !busy && !choosing();
  const canClaim = () => canAct() && !V().took;
  const send = move => { busy = true; sheet = null; ctx.send(move); render(); };
  const ends = R1 => [S.city[R1.a], S.city[R1.b]];
  const what = r => (r.c ? S.takesColor(r.c) : S.any);
  const ways = r => (me() && !closed(V(), you(), r.id) ? payments(me().hand, r.id) : []);
  /** Which tracks nobody can use any more: the other side of a taken double route, with few players. */
  const shutSet = v => new Set(ROUTES.filter(r => v.owner[r.id] === null && r.twin !== null && v.owner[r.twin] !== null && v.players.length < DOUBLES_FROM).map(r => r.id));
  /** What this player can do with a track, in words. */
  function stateOf(r) {
    const v = V(), own = v.owner[r.id]; if (own !== null) return S.takenBy(nameOf(own));
    if (shutSet(v).has(r.id)) return S.shut;
    if (you() < 0 || v.over) return S.open;
    const why = closed(v, you(), r.id);
    return why === 'twin' ? S.twin : why === 'trains' ? S.fewTrains : !ways(r).length ? S.needCards : S.claimNow;
  }

  function logText(e) {
    const b = i => `<b>${esc(nameOf(i))}</b>`, L = S.log;
    switch (e.k) {
      case 'deal': return L.deal();
      case 'start': return L.start(b(e.p), e.n.map((n, i) => L.kept(b(i), n)).join(', '));
      case 'cards': return L.cards(b(e.p), e.cs);
      case 'claim': { const r = ROUTES[e.r]; return L.claim(b(e.p), ...ends(r).map(esc), esc(S.pay(r.len - e.w, e.c, e.w)), e.n); }
      case 'tickets': return L.tickets(b(e.p), e.n);
      case 'last': return L.last(b(e.p), e.n);
      case 'pass': return L.pass(b(e.p));
      case 'over': return L.over(b(e.p));
    }
    return '';
  }

  /** One ticket: `mode` 'offer' (tap to choose), 'mine' (tap to look at it) or 'show' (someone's, at the end). */
  function ticketRow(id, mode, done) {
    const t = TICKETS[id], [a, b] = [S.city[t.a], S.city[t.b]], on = mode === 'offer' ? keep.has(id) : look === id;
    const state = mode === 'offer' ? (on ? S.chosen : S.notChosen) : done ? S.done : V().over ? S.missed : S.notDone;
    const body = `<span class="rs-tk-n">${esc(S.ticketTo(a, b))}</span>${mode === 'offer' ? '' : `<span class="rs-tk-s" title="${esc(state)}">${done ? ico('ok') : V().over ? ico('no') : ''}</span>`}<b>${t.points}</b>`;
    if (mode === 'show') return `<li class="rs-tk ${done ? 'done' : 'lost'}">${body}</li>`;
    return `<button type="button" class="rs-tk ${mode} ${on ? 'on' : ''} ${done ? 'done' : ''}" data-${mode === 'offer' ? 'offer' : 'ticket'}="${id}" aria-pressed="${on}" aria-label="${esc(S.ticketLabel(a, b, t.points, state))}">${mode === 'offer' ? `<span class="rs-box">${on ? ico('ok') : ''}</span>` : ''}${body}</button>`;
  }
  /** One track as a line in a list; a tap opens the ways to pay for it. */
  const trackRow = (r, state) => `<button type="button" class="rs-row ${state ? 'st' : ''}" data-track="${r.id}" aria-label="${esc(state ? S.routeLabel(...ends(r), r.len, what(r), state) : S.canLabel(...ends(r), r.len, routePoints(r.len)))}">
      ${chip(r.c)}<span class="rs-rn">${esc(S.ticketTo(...ends(r)))}${state ? `<small>${esc(state)}</small>` : ''}</span><span class="rs-rl">${esc(S.len(r.len))}</span><b>${esc(S.pts(routePoints(r.len)))}</b></button>`;

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), meI = you(), p = me(), offer = p && p.offer;
    const key = offer ? offer.join() : ''; if (key !== offerKey) { offerKey = key; keep = new Set(); look = null; }
    const least = v.phase === 'start' ? (v.quick ? QUICK_KEEP : START_KEEP) : 1;

    el.firstElementChild.classList.toggle('choose', !!offer); // phones: the map right under the tickets to choose from
    // status: whose turn it is, and the tickets to choose from
    let status, hint = '';
    if (v.over) status = S.overH;
    else if (busy) status = S.sending;
    else if (offer) { status = S.pick; hint = S.pickHint(least); }
    else if (v.phase === 'start') { status = S.pickWait; hint = meI < 0 ? S.watching : S.pickWaitHint; if (meI < 0) status = S.startH; }
    else if (mine()) { status = v.took ? S.second : v.last !== null ? S.lastTurn : S.yourTurn; hint = v.took ? S.secondHint : v.last !== null ? S.lastHint : S.turnHint; }
    else {
      const seat = room.seats[v.turn] || {}, nm = esc(nameOf(v.turn));
      status = (seat.bot ? S.thinking : S.theirTurn)(nm);
      hint = v.players[v.turn].choosing ? S.theirTickets(nm) : meI < 0 ? S.watching : !seat.bot && seat.connected === false ? S.offlineHint : S.waitHint;
    }
    $('status').innerHTML = `<h2 class="rs-label"><button type="button" class="lore-btn" data-a="story">${v.phase === 'start' ? S.startH : v.last !== null && !v.over ? S.lastH : S.about}</button></h2>
      <p class="rs-status">${status}</p>${hint ? `<p class="rs-hint">${hint}</p>` : ''}
      ${offer && !busy ? `<div class="rs-tks">${offer.map(t => ticketRow(t, 'offer')).join('')}</div><div class="rs-actrow"><button type="button" class="rs-btn primary" data-a="keep" ${keep.size >= least ? '' : 'disabled'}>${S.keepBtn(keep.size)}</button></div>` : ''}`;

    // the open row, the deck and your hand
    const act = canAct(), hand = p ? [...COLORS, 'w'] : [];
    const row = v.open.map((c, i) => {
      const off = !act || (c === 'w' && v.took);
      return `<button type="button" class="rs-card k-${c}" data-open="${i}" ${off ? 'disabled' : ''} aria-label="${esc(off ? S.openSeen(c) : S.openLabel(c, c === 'w'))}">${markSVG(c)}<span>${esc(S.color[c])}</span>${c === 'w' ? `<small>${esc(S.twoFor)}</small>` : ''}</button>`;
    }).join('');
    const got = p && p.fresh.length ? S.gotCards(p.fresh.map(c => S.color[c]).join(', ')) : '';
    $('cards').innerHTML = `<h2 class="rs-label">${S.rowH}</h2><div class="rs-open">${row}<button type="button" class="rs-card deck" data-a="deck" ${act && v.deckCount ? '' : 'disabled'} aria-label="${esc(S.deckLabel(v.deckCount))}">${ico('train')}<span>${S.deck}</span><small>${v.deckCount ? S.deckLeft(v.deckCount) : S.gone}</small></button></div>
      ${p ? `<h3 class="rs-sub">${S.handH(p.cards)}</h3><div class="rs-hand" role="img" aria-label="${esc(S.handLabel(hand.filter(c => p.hand[c]).map(c => S.handOne(p.hand[c], c)).join(', ')))}">${hand.map(c => `<span class="rs-hc k-${c} ${p.hand[c] ? '' : 'zero'} ${p.fresh.includes(c) ? 'new' : ''}" title="${esc(S.color[c])}">${markSVG(c)}<b>${p.hand[c]}</b></span>`).join('')}</div>
      <p class="rs-hint rs-got">${esc(got)}</p>` : ''}
      ${canClaim() && v.pileCount ? `<div class="rs-actrow"><button type="button" class="rs-btn" data-a="tickets">${ico('ticket')}${S.drawBtn}</button><span class="rs-hint">${S.drawHint(v.pileCount)}</span></div>` : ''}
      ${canClaim() && !v.deckCount && !v.open.length && !v.pileCount && !ROUTES.some(r => ways(r).length) ? `<div class="rs-actrow"><button type="button" class="rs-btn primary" data-a="pass">${S.passBtn}</button></div>` : ''}`;

    if ($('live').textContent !== got) $('live').textContent = got; // read out: a card from the deck is named to its owner only

    // your tickets
    $('tickets').hidden = !p || (!p.tickets.length && !v.over);
    if (p) {
      const mineT = p.tickets.map(t => [t, ticketDone(v, meI, t)]).sort((x, y) => x[1] - y[1] || TICKETS[y[0]].points - TICKETS[x[0]].points);
      $('tickets').innerHTML = `<h2 class="rs-label"><span>${S.ticketsH}</span><span class="lore-tip"> ${S.ticketsTip}</span></h2><div class="rs-tks">${mineT.map(([t, d]) => ticketRow(t, 'mine', d)).join('')}</div>${v.over ? '' : `<p class="rs-hint">${S.ticketsHidden}</p>`}`;
    }

    // the map
    const hot = new Set(); if (offer) keep.forEach(t => { hot.add(TICKETS[t].a); hot.add(TICKETS[t].b); }); if (look !== null) { hot.add(TICKETS[look].a); hot.add(TICKETS[look].b); }
    const can = canClaim() ? ROUTES.filter(r => ways(r).length) : [], names = v.players.map((_, i) => nameOf(i)), last = v.log.find(e => e.k === 'claim');
    const box = $('map'), at = [box.scrollLeft, box.scrollTop];
    box.innerHTML = mapSVG(v, { skin: MAP, city: S.city, marks: marksOf(names), hot, can: new Set(can.map(r => r.id)), shut: shutSet(v), fresh: last ? last.r : null, title: S.mapH, label: i => S.cityLabel(S.city[i], ADJ[i].length) });
    if (zoom) { box.scrollLeft = at[0]; box.scrollTop = at[1]; }
    onTable = { v, names, marks: marksOf(names), me: meI, look: MAP, city: S.city, can: new Set(can.map(r => r.id)), shut: shutSet(v), hot, fresh: last ? last.r : null, act }; if (table) table.draw();

    // what you can pay for now
    $('can').hidden = !canClaim();
    if (canClaim()) {
      const seen = new Set(), list = can.filter(r => { const k = `${r.link}${r.c}`; if (seen.has(k)) return false; seen.add(k); return true; }).sort((x, y) => y.len - x.len || x.id - y.id);
      $('can').innerHTML = `<h2 class="rs-label"><span>${S.canH}</span>${list.length ? `<span class="lore-tip"> ${S.canTip}</span>` : ''}</h2>${list.length ? `<div class="rs-rows">${list.map(r => trackRow(r)).join('')}</div>` : `<p class="rs-hint">${S.canNone}</p>`}`;
    }

    // the railways
    const marks = marksOf(names);
    $('players').innerHTML = v.players.map((q, i) => {
      const seat = room.seats[i] || {}, on = !v.over && (v.phase === 'start' ? q.choosing : i === v.turn), x = q.res;
      return `<div data-seat="${i}" class="rs-pl c${i} ${on ? 'cur' : ''}"><div class="rs-plh"><span class="rs-av" aria-hidden="true">${esc(marks[i])}</span><span class="rs-pln">${esc(nameOf(i))}</span>${i === meI ? `<span class="rs-tag">${S.you}</span>` : ''}${seat.bot ? `<span class="rs-tag">${S.bot}</span>` : ''}${!seat.bot && seat.connected === false ? `<span class="rs-tag">${S.offline}</span>` : ''}<span class="rs-plp">${S.pts(x ? x.total : q.points)}</span></div>
        ${x ? `<dl class="rs-res"><dt>${S.resRoutes}</dt><dd>${x.routes}</dd><dt>${S.resPlus(x.done)}</dt><dd>+${x.plus}</dd><dt>${S.resMinus(x.missed)}</dt><dd>−${x.minus}</dd><dt>${S.resLine(x.line)}</dt><dd>+${x.bonus}</dd></dl><ul class="rs-tks sm">${q.tickets.map(t => ticketRow(t, 'show', ticketDone(v, i, t))).join('')}</ul>`
        : `<div class="rs-plf" role="img" aria-label="${esc(S.statLabel(nameOf(i), q.trains, q.cards, q.ticketCount))}"><span class="${q.trains <= LOW_TRAINS + 4 ? 'low' : ''}">${ico('train')}${S.trains(q.trains)}</span><span>${ico('card')}${S.cards(q.cards)}</span><span>${ico('ticket')}${q.choosing ? S.choosing : S.tickets(q.ticketCount || 0)}</span></div>`}</div>`;
    }).join('');
    $('log').innerHTML = v.log.slice(0, 16).map(e => `<li>${logText(e)}</li>`).join('');
    renderSheet();
  }

  const closeBtn = () => `<button type="button" class="rs-btn" data-s="close">${S.close}</button>`;
  /** One track in the sheet: what it takes, its points, and a button for each way to pay. */
  function trackBox(r, title) {
    const opts = canClaim() ? ways(r) : [], st = stateOf(r), [a, b] = ends(r);
    return `<div class="rs-tb">${title ? `<h3>${title}</h3>` : ''}<p class="rs-need">${`<span class="rs-slots" aria-hidden="true">${Array(r.len).fill(chip(r.c)).join('')}</span>`}<span>${esc(S.len(r.len))} · <b>${esc(S.points(routePoints(r.len)))}</b>. ${esc(S.takes(what(r)))}</span></p>
      ${opts.length ? `<p class="rs-hint">${S.payH}</p><div class="rs-pay">${opts.map(o => { const how = S.pay(r.len - o.w, o.c, o.w); return `<button type="button" class="rs-btn primary" data-pay="${r.id}" data-c="${o.c || ''}" data-w="${o.w}" aria-label="${esc(S.payLabel(how, a, b))}">${r.len - o.w ? chip(o.c) : ''}${o.w ? chip('w') : ''}${esc(how)}</button>`; }).join('')}</div>`
        : `<p class="rs-state">${esc(st)}.${st === S.claimNow ? ` ${esc(S.notNow)}` : ''}</p>`}</div>`;
  }
  function sheetBody() {
    if (sheet.kind === 'story') return [S.title, `<h2>${esc(S.title)}</h2><div class="lore-box"><p>${esc(S.prologue)}</p></div><div class="rs-actrow">${closeBtn()}</div>`];
    if (sheet.kind === 'city') {
      const n = S.city[sheet.i];
      return [n, `<h2>${esc(n)}</h2><div class="lore-box"><p>${esc(S.cityLore[sheet.i])}</p></div><h3 class="rs-sub">${esc(S.routesFrom(n))}</h3><div class="rs-rows">${ADJ[sheet.i].map(e => trackRow(ROUTES[e.r], stateOf(ROUTES[e.r]))).join('')}</div><div class="rs-actrow">${closeBtn()}</div>`];
    }
    if (sheet.kind === 'link') {
      let rs = ROUTES.filter(r => r.link === sheet.link); const t = S.ticketTo(...ends(rs[0]));
      if (rs.length > 1 && rs[0].c === rs[1].c && rs.every(r => V().owner[r.id] === null)) rs = rs.slice(0, 1); // two free tracks alike: one choice is enough
      return [t, `<h2>${esc(t)}</h2>${rs.map((r, i) => trackBox(r, rs.length > 1 ? (i ? S.other : S.first) : '')).join('')}<div class="rs-actrow">${closeBtn()}</div>`];
    }
    return null;
  }
  function renderSheet() {
    const root = $('overlay'), b = sheet && snap && snap.view ? sheetBody() : null;
    if (!b) { sheet = null; root.innerHTML = ''; return; }
    const had = root.querySelector('.rs-sheet');
    root.innerHTML = `<div class="rs-overlay" data-s="backdrop"><div class="rs-sheet" role="dialog" aria-modal="true" aria-label="${esc(b[0])}" tabindex="-1">${b[1]}</div></div>`;
    if (!had) { const f = root.querySelector('.rs-sheet'); if (f) f.focus(); }
  }
  function closeSheet() { sheet = null; renderSheet(); if (back && back.isConnected) back.focus(); back = null; }
  function openSheet(s, from) { if (from && !sheet) back = from; sheet = s; const root = $('overlay'); root.innerHTML = ''; renderSheet(); }

  // what just happened: cards go to whoever took them, a claimed route pays its points
  const moves = mover(el, { you, keep: ['.rs-card[data-open]'], show(e, k, a, b) {
    const own = e.p === you(), me = own ? 'me' : '';
    if (e.k === 'cards') {
      const c = e.cs[e.cs.length - 1], fresh = own ? b.players[e.p].fresh : [], got = own ? fresh[fresh.length - 1] : c, home = own && got && got !== '?' ? k.one(`.rs-hand .k-${got}`) : k.seat(e.p);
      k.fly(c === '?' ? k.one('.rs-card.deck') : k.was('.rs-card[data-open]', a.open.indexOf(c)), home, got && got !== '?' ? `<span class="rs-hc k-${got}">${markSVG(got)}</span>` : k.bit(ico('card')), { onLand: () => k.bump(home) });
    } else if (e.k === 'claim') { const on3 = table && table.on && spotOf(MAP, ...slotsOf(MAP, ROUTES[e.r]).at[ROUTES[e.r].len >> 1]), t = (on3 && table.box(on3[0], 1.5, on3[1])) || k.one('.rs-tr.fresh'); if (t && !on3) [...t.querySelectorAll('.car')].forEach((c, n) => c.animate && c.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 300 + n * 90, easing: 'ease-out', fill: 'backwards' })); k.scraps(t, ['#FFF6E3', '#8A5138', '#C9A24A'], { n: 8, spread: 46, up: 20, delay: 420 }); k.fly(own ? k.one('.rs-hand') : k.seat(e.p), t, k.bit(ico('train'))); k.float(t, `+${e.n}`, { delay: 600, cls: me }); k.float(k.seat(e.p), `+${e.n}`, { delay: 700, cls: me }); }
    else if (e.k === 'tickets') k.fly(k.one('.rs-card.deck'), k.seat(e.p), k.bit(ico('ticket'), e.n));
  } });

  const TAPS = 'button,[data-city],[data-link],[data-s]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap || !snap.view) return;
    const d = t.dataset;
    if (d.offer !== undefined) { const id = +d.offer; if (keep.has(id)) keep.delete(id); else keep.add(id); render(); return; }
    if (d.ticket !== undefined) { look = look === +d.ticket ? null : +d.ticket; render(); return; }
    if (d.open !== undefined) { if (canAct()) send({ k: 'open', i: +d.open }); return; }
    if (d.pay !== undefined) { if (canClaim()) send({ k: 'claim', r: +d.pay, c: d.c || null, w: +d.w }); return; }
    if (d.track !== undefined) { openSheet({ kind: 'link', link: ROUTES[+d.track].link }, t); return; }
    if (d.city !== undefined) { openSheet({ kind: 'city', i: +d.city }, t); return; }
    if (d.link !== undefined) { openSheet({ kind: 'link', link: +d.link }, null); return; }
    if (d.a === 'keep') { if (choosing() && !busy) send({ k: 'keep', t: [...keep] }); return; }
    if (d.a === 'deck') { if (canAct()) send({ k: 'deck' }); return; }
    if (d.a === 'tickets' || d.a === 'pass') { if (canClaim()) send({ k: d.a }); return; }
    if (d.a === 'story') { openSheet({ kind: 'story' }, t); return; }
    if (d.a === 'zoom') {
      zoom = !zoom; const box = $('map'); box.classList.toggle('big', zoom); t.setAttribute('aria-pressed', String(zoom)); t.textContent = zoom ? S.zoomOut : S.zoomIn;
      if (zoom) { box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; box.scrollTop = (box.scrollHeight - box.clientHeight) / 3; } return;
    }
    if (d.s) { if (d.s === 'backdrop' && e.target !== t) return; closeSheet(); }
  }
  function onKey(e) { if (e.key === 'Escape' && sheet) closeSheet(); }
  el.addEventListener('click', onClick);
  if (ctx.table) table = tableView(el, { pane: '.p-map', skin: MAP || (ctx.skin === 'bangla' ? '' : ctx.skin) || '', load: () => import('./table.js?v=mycvrs1n'), state: () => { const d = el.querySelector('.rs-map :focus-visible')?.dataset; return onTable && { ...onTable, focus: d && d.city !== undefined ? `c${d.city}` : '' }; }, tap(k) {
    const n = +k.slice(1); if (k === 'deck') { if (canAct()) send({ k: 'deck' }); } else if (k[0] === 'o') { if (canAct()) send({ k: 'open', i: n }); } else openSheet(k[0] === 'c' ? { kind: 'city', i: n } : { kind: 'link', link: n }, null);
  } });
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    update(s) { const was = snap && snap.view; moves.before(); snap = s; busy = false; render(); moves.after(was, s.view); },
    turn: () => turnOf(snap && snap.view && (mine() || choosing()), V().logSeq - (V().took ? 1 : 0), choosing() ? S.pick : S.yourTurn, $(choosing() ? 'status' : 'cards')), // the turn moment (see room.js)
    error() { busy = false; render(); },
    detail: r => S.detail(r.done, r.missed, r.line), // one line under each name in the results panel
    note: () => S.note,
    word: LOOK ? say : null, // for error pop-ups and suggested moves, which the app draws
    destroy() { if (table) table.destroy(); unkeys(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('rs'); },
  };
}

/** Sound for a new log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  return { cards: ['card'], claim: ['rail'], tickets: ['deal'], start: ['chug'], last: ['whistle'], over: ['score'], pass: ['card'] }[e.k] || null;
}
