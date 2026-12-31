// Floodward board for the Open Seat Games website. Draws the server's view and sends picks;
// the server decides what is legal. Everyone picks at once (see engine.js), so the board only
// shows your own pick and who else has picked, never what.
import { panes } from '../panes.js?v=my93iful';
import { KINDS, HIGH, cardOf, helpOf, threatAt, dryCount, lampFits } from './engine.js?v=my93iful';
import { PROLOGUE, LORE } from './lore.js?v=my93iful';
import { DESI } from './desi.js?v=my93iful';
import { BANGLA } from './bangla.js?v=my93iful';
import { swapper, wantsEnglish } from '../reword.js?v=my93iful';
import { keyboard } from '../keys.js?v=my93iful';
import { sceneDefs } from '../scenery.js?v=my93iful';
import { PIECES_FW, SHAPES, landSVG, floodSVG } from './map.js?v=my93iful';
import { mover, turnOf } from '../moves.js?v=my93iful';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
/** Every player-facing word. Desi Tadka (Baandh, the Kosi) lives in desi.js, Bangla (বাদাবন, the Sundarbans) in
 *  bangla.js, with the same keys; the rules never change. */
export const CLASSIC = {
  title: 'Floodward',
  kinds: { sand: 'Sandbags', boat: 'Boats', medic: 'Medicine', grain: 'Grain' },
  villages: ['Reedmouth', 'Willowford', 'Heronby', 'Kingfisher Bend', 'Mudlark', 'Saltmarsh', 'Ferrygate', 'Lowtide'],
  river: 'The river', upstream: 'Upstream', downstream: 'Downstream to the sea',
  hand: 'Your hand', crew: 'The crew', log: 'River log', granary: 'Granary', lastTide: 'Last tide',
  high: 'High flame', low: 'Low flame', dark: 'Dark lamp',
  tideOf: (t, n) => `Tide ${t} of ${n}`,
  dryOf: (d, k) => `${d} villages dry · keep ${k}`,
  phaseLamp: 'Light your lamp', phaseHelp: 'Send your help',
  hintLamp: `Tap a card, then a village where the river is rising. Your lamp shows the card's kind and its flame: high for ${HIGH} or more, low below.`,
  hintHelp: 'Tap a card, then a village or the granary. Everyone\'s cards are shown together.',
  waitLamp: 'Your lamp is lit. Waiting for the others.', waitHelp: 'Your card is in. Waiting for the others.',
  watching: 'You are watching this game.',
  lightBtn: 'Light lamp', darkBtn: 'Keep dark', sendBtn: 'Send', storeBtn: 'To the granary',
  pickCard: 'Tap a card first.', pickVillage: 'Now tap a village.',
  needs: n => `needs ${n}`, spill: 'Spill', flooded: 'Under water', calm: 'Calm', heldN: n => (n ? `held ${n}×` : ''),
  cardLabel: (k, v) => `${k} ${v}`,
  lampLabel: (who, k, high) => `${who ? who + ': ' : ''}${k}, ${high ? 'high flame' : 'low flame'}`,
  villageLabel: (name, state) => `${name}, ${state}`,
  threatState: (k, n, spill) => `the river needs ${k} ${n}${spill ? ', water spilled from upstream' : ''}`,
  lampsHere: n => plural(n, 'lamp', 'lamps'),
  cards: n => plural(n, 'card', 'cards'),
  picked: 'Picked', choosing: 'Choosing…', you: 'You', bot: 'Bot', offline: 'Offline',
  yourLamp: 'Your lamp', yourCard: 'Your card',
  stored: n => `${n} in the granary`,
  total: (got, need) => `${got} of ${need}`,
  held: 'Held', flood: 'Flooded', spillTo: (n, v) => `${n} spills to ${v}`, toSea: 'Into the sea',
  logTide: (t, list) => `Tide ${t}: the river rises at ${list}.`,
  logLamps: n => (n ? `${plural(n, 'lamp is', 'lamps are')} lit.` : 'Every lamp stays dark.'),
  logHeld: (v, got, need) => `${v} held (${got} of ${need}).`,
  logFlood: (v, got, need) => `${v} flooded (${got} of ${need}).`,
  logSpill: (v, n) => `The water spills on to ${v} (+${n}).`,
  logStore: n => `${plural(n, 'card', 'cards')} went to the granary.`,
  logShuffle: 'The used cards are shuffled back in.',
  wonTitle: 'The embankment held', lostTitle: 'The river won',
  won: (d) => `The monsoon is over and ${d} villages are dry.`, lost: (d, k) => `Only ${d} villages are dry; the crew needed ${k}.`,
  note: (d, g) => `${d} dry villages × 10 + ${g} in the granary.`,
  detail: r => `${r.dry} villages dry · ${r.stored} stored`,
  close: 'Close',
  rules: k => `<details class="rules"><summary>How to play Floodward</summary><ul>
  <li><b>Goal:</b> you are one team. Keep at least <b>${k}</b> of 8 villages dry until the last tide.</li>
  <li>Each tide the river rises at a few villages. Each needs one kind of help (sandbags, boats, medicine or grain) and some strength.</li>
  <li><b>Lamps first.</b> Everyone lights a lamp at the same time, on a village, in the kind of a card they hold, with a high flame (3–4) or a low flame (1–2). Or keeps it dark. A lamp can't lie, but it doesn't bind you.</li>
  <li><b>Then help.</b> Everyone sends one card in secret to a village, or puts it in the granary. All cards are shown together.</li>
  <li>A village holds if the help reaches its need. A card of the wrong kind counts half, rounded up.</li>
  <li>A village that isn't held floods for good, and the water it was short by spills into the next dry village downstream.</li>
  <li>Score: 10 for each dry village, 1 for each card in the granary.</li></ul></details>`,
  prologue: PROLOGUE, lore: LORE,
};
export const skinOf = skin => (skin === 'desi' ? DESI : skin === 'bangla' ? BANGLA : CLASSIC);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = g => `<svg class="ico" aria-hidden="true"><use href="#fw-i-${g}"/></svg>`;

/** Icon sprite; also used by the How to play pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="fw-i-sand" viewBox="0 0 24 24"><path d="M5 9c0-3 3-4 7-4s7 1 7 4l1 9c0 2-4 3-8 3s-8-1-8-3z"/><path d="M9 5l3-2 3 2" fill="none" stroke="currentColor" stroke-width="1.6"/></symbol>
  <symbol id="fw-i-boat" viewBox="0 0 24 24"><path d="M2 14h20l-3 5H5z"/><path d="M11 3v10H5z" opacity=".75"/><path d="M12 5l6 8h-6z"/></symbol>
  <symbol id="fw-i-medic" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 10h2v3h3v2h-3v3h-2v-3H8v-2h3z" style="fill:var(--fw-on,#fff)"/></symbol>
  <symbol id="fw-i-grain" viewBox="0 0 24 24"><path d="M12 22V9" stroke="currentColor" stroke-width="1.8"/><ellipse cx="12" cy="5" rx="2" ry="3"/><ellipse cx="8.5" cy="9" rx="1.8" ry="3" transform="rotate(-30 8.5 9)"/><ellipse cx="15.5" cy="9" rx="1.8" ry="3" transform="rotate(30 15.5 9)"/><ellipse cx="8.5" cy="14" rx="1.8" ry="3" transform="rotate(-30 8.5 14)"/><ellipse cx="15.5" cy="14" rx="1.8" ry="3" transform="rotate(30 15.5 14)"/></symbol>
  <symbol id="fw-i-lamp" viewBox="0 0 24 24"><path d="M9 2h6v2H9z"/><path d="M7 5h10l-1 2H8z"/><path d="M8 8h8v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z" opacity=".35"/><path d="M12 9.5c1.8 2.2 2.3 3.6 2.3 4.8a2.3 2.3 0 0 1-4.6 0c0-1.2.5-2.6 2.3-4.8z"/><path d="M8 21h8v1H8z"/></symbol>
  <symbol id="fw-i-wave" viewBox="0 0 24 24"><path d="M1 9c3 0 3-3 5.5-3S9 9 12 9s3-3 5.5-3S20 9 23 9v4c-3 0-3-3-5.5-3S15 13 12 13s-3-3-5.5-3S4 13 1 13z"/><path d="M1 17c3 0 3-3 5.5-3S9 17 12 17s3-3 5.5-3 2.5 3 5.5 3v4H1z" opacity=".6"/></symbol>
  <symbol id="fw-i-hut" viewBox="0 0 24 24"><path d="M12 3 2 11h3v9h14v-9h3z"/><path d="M10 20v-5h4v5" style="fill:var(--fw-on,#fff)" opacity=".7"/></symbol>
  <symbol id="fw-i-granary" viewBox="0 0 24 24"><path d="M4 10 12 4l8 6z"/><rect x="5" y="10" width="14" height="10" rx="1"/><path d="M5 14h14M5 17h14" style="stroke:var(--fw-on,#fff)" stroke-width="1" opacity=".5"/></symbol>
</svg>`;

/** One card. o: { S, size: ''|'sm', sel, btn (a tap target), ghost }. */
export function cardHTML(id, o = {}) {
  const S = o.S || CLASSIC;
  if (!id) return `<span class="fw-card back ${o.size || ''}" aria-hidden="true">${ico('wave')}</span>`;
  const c = cardOf(id), lab = S.cardLabel(S.kinds[c.kind], c.v);
  const inner = `<b class="v">${c.v}</b>${ico(c.kind)}<span class="nm">${esc(S.kinds[c.kind])}</span><span class="fl ${c.v >= HIGH ? 'hi' : 'lo'}" aria-hidden="true"></span>`;
  if (o.btn) return `<button type="button" class="fw-card k-${c.kind} ${o.size || ''} ${o.sel ? 'sel' : ''}" data-card="${id}" aria-pressed="${!!o.sel}" aria-label="${esc(lab)}">${inner}</button>`;
  return `<span class="fw-card k-${c.kind} ${o.size || ''} ${o.ghost ? 'ghost' : ''}" role="img" aria-label="${esc(lab)}">${inner}</span>`;
}
/** A lamp chip: kind colour and flame. */
export const lampHTML = (l, S = CLASSIC, who = '') => `<span class="fw-lamp k-${l.kind} ${l.high ? 'hi' : 'lo'}" role="img" aria-label="${esc(S.lampLabel(who, S.kinds[l.kind], l.high))}">${ico('lamp')}${who ? `<span class="who">${esc(who)}</span>` : ''}</span>`;

export function mount(el, ctx) {
  el.classList.add('fw'); if (ctx.skin) el.classList.add(ctx.skin);
  // Bangla: the Bengali words, unless this player chose English (then the classic words in the Bangla colours)
  const S = ctx.skin === 'bangla' && wantsEnglish() ? CLASSIC : skinOf(ctx.skin);
  const LOOK = S === CLASSIC ? null : S;
  const land = ctx.skin === 'bangla' || ctx.skin === 'desi' ? ctx.skin : 'classic';
  el.innerHTML = `${ICONS}<div class="fw-board">
    <div class="fw-main">
      <section class="fw-pane" data-r="status"></section>
      <section class="fw-pane fw-river"><h2 class="fw-label"><span>${esc(S.river)}</span><span class="fw-sub">${esc(S.upstream)} → ${esc(S.downstream)}</span></h2><div class="fw-mapbox"><div class="fw-map" data-own>${sceneDefs(PIECES_FW)}${landSVG('wide', land)}${landSVG('tall', land)}<div data-r="river"></div></div></div></section>
      <section class="fw-pane"><h2 class="fw-label">${esc(S.hand)}</h2><div data-r="hand"></div><div data-r="act"></div></section>
    </div>
    <div class="fw-side">
      <section class="fw-pane"><h2 class="fw-label">${esc(S.crew)}</h2><div data-r="crew"></div></section>
      <section class="fw-pane" data-r="lastpane"><h2 class="fw-label">${esc(S.lastTide)}</h2><div data-r="last"></div></section>
      <section class="fw-pane"><h2 class="fw-label">${esc(S.log)}</h2><ol class="fw-log" data-r="log"></ol></section>
      <div data-r="rules"></div>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  let snap = null, busy = false, selCard = null, selTo = null, lore = null, story = false, seen = '', rulesFor = 0;

  const V = () => snap.view, R = () => snap.room;
  const vname = i => S.villages[i];
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `#${i + 1}`);
  const myPick = () => { const v = V(), you = R().you; return you >= 0 && v.picks ? v.picks[you] : null; };
  const onMove = () => { const v = V(), you = R().you; return you >= 0 && !v.over && v.picks && v.picks[you] === null; };
  const canAct = () => onMove() && !busy;
  const send = move => { busy = true; ctx.send(move); selCard = null; selTo = null; render(); };

  function logText(e) {
    switch (e.k) {
      case 'tide': return S.logTide(e.t, e.threats.map(t => `<b>${esc(vname(t.v))}</b>`).join(', '));
      case 'lamps': return S.logLamps(e.lamps.filter(Boolean).length);
      case 'reveal': return [
        ...e.results.map(r => (r.held ? S.logHeld : S.logFlood)(`<b>${esc(vname(r.v))}</b>`, r.total, r.need) + (r.spillTo !== null ? ' ' + S.logSpill(`<b>${esc(vname(r.spillTo))}</b>`, r.spill) : '')),
        e.stored ? S.logStore(e.stored) : ''].filter(Boolean).join(' ');
      case 'reshuffle': return S.logShuffle;
      case 'end': return e.won ? S.won(e.dry) : S.lost(e.dry, V().keep);
    }
    return '';
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), you = room.you, hand = you >= 0 && v.hands ? v.hands[you] || [] : [], act = canAct();
    if (rulesFor !== v.keep) { rulesFor = v.keep; $('rules').innerHTML = S.rules(v.keep); }
    if (seen !== `${v.tide}.${v.phase}`) { // a new pick: the help pick starts where your lamp pointed
      seen = `${v.tide}.${v.phase}`; selCard = null; selTo = null;
      const l = v.phase === 'help' && you >= 0 && v.lamps && v.lamps[you];
      if (l) { selTo = l.v; selCard = hand.find(id => cardOf(id).kind === l.kind && (cardOf(id).v >= HIGH) === l.high) || null; }
    }
    if (selCard && !hand.includes(selCard)) selCard = null;
    if (selTo !== null && selTo !== 'granary' && !threatAt(v, selTo)) selTo = null;
    const lampPhase = v.phase === 'lamp', mine = myPick();

    // status
    let status, hint;
    if (v.over) { status = v.won ? S.wonTitle : S.lostTitle; hint = v.won ? S.won(dryCount(v)) : S.lost(dryCount(v), v.keep); }
    else if (you < 0) { status = lampPhase ? S.phaseLamp : S.phaseHelp; hint = S.watching; }
    else if (busy) { status = lampPhase ? S.phaseLamp : S.phaseHelp; hint = '…'; }
    else if (mine) { status = lampPhase ? S.phaseLamp : S.phaseHelp; hint = lampPhase ? S.waitLamp : S.waitHelp; }
    else { status = lampPhase ? S.phaseLamp : S.phaseHelp; hint = lampPhase ? S.hintLamp : S.hintHelp; }
    $('status').innerHTML = `<h2 class="fw-label"><button type="button" class="lore-btn" data-a="story">${esc(S.tideOf(Math.min(v.tide, v.tides), v.tides))}</button><span class="fw-sub">${esc(S.dryOf(dryCount(v), v.keep))}</span></h2>
      <p class="fw-status">${esc(status)}</p><p class="fw-hint">${esc(hint)}</p>
      <div class="fw-meter" role="img" aria-label="${esc(S.dryOf(dryCount(v), v.keep))}">${v.villages.map((x, i) => `<i class="${x.dry ? 'dry' : 'wet'} ${i === v.keep - 1 ? 'mark' : ''}"></i>`).join('')}</div>`;

    // the river: villages from upstream to downstream
    const lampsAt = i => (v.lamps || []).map((l, s) => (l && l.v === i ? { ...l, s } : null)).filter(Boolean);
    const shown = v.shown && v.shown.tide === v.tide - 1 && lampPhase ? v.shown : null; // last tide's result, until the next lamps
    const at = i => Object.entries(SHAPES).map(([k, s]) => `--${k}x:${(s.sign[i][0] / s.W * 100).toFixed(2)}%;--${k}y:${(s.sign[i][1] / s.H * 100).toFixed(2)}%`).join(';');
    const wet = new Set(), risk = new Set(); v.villages.forEach((x, i) => { if (!x.dry) wet.add(i); else if (threatAt(v, i)) risk.add(i); });
    $('river').innerHTML = `${Object.keys(SHAPES).map(k => floodSVG(k, wet, risk, Math.min(1, (v.tide - 1) / v.tides * 0.65 + wet.size * 0.09))).join('')}<ol class="fw-villages">${v.villages.map((x, i) => {
      const t = threatAt(v, i), lamps = lampsAt(i), res = shown && shown.results.find(r => r.v === i);
      const target = act && t && (lampPhase ? selCard && lampFits(hand, cardOf(selCard).kind, cardOf(selCard).v >= HIGH) : !!selCard);
      const state = !x.dry ? S.flooded : t ? S.threatState(S.kinds[t.kind], t.need, t.spill) : S.calm;
      const pv = !lampPhase && selCard && t ? helpOf(selCard, t.kind) : null;
      const body = `<span class="fw-vn">${ico(x.dry ? 'hut' : 'wave')}<span>${esc(vname(i))}</span></span>
        ${t ? `<span class="fw-threat k-${t.kind}">${ico(t.kind)}<b>${t.need}</b><span>${esc(S.needs(t.need))}</span>${t.spill ? `<em>${esc(S.spill)}</em>` : ''}</span>` : `<span class="fw-calm">${esc(!x.dry ? S.flooded : S.heldN(x.held) || S.calm)}</span>`}
        ${lamps.length ? `<span class="fw-lamps">${lamps.map(l => lampHTML(l, S, l.s === you ? S.you : nameOf(l.s))).join('')}</span>` : ''}
        ${pv !== null ? `<span class="fw-add">+${pv}</span>` : ''}
        ${res ? `<span class="fw-res ${res.held ? 'ok' : 'bad'}">${esc(res.held ? S.held : S.flood)} · ${esc(S.total(res.total, res.need))}</span>` : ''}`;
      const cls = `fw-v ${x.dry ? '' : 'wet'} ${t ? 'risk' : ''} ${selTo === i ? 'sel' : ''} ${target ? 'can' : ''}`;
      const label = S.villageLabel(vname(i), state) + (lamps.length ? `, ${S.lampsHere(lamps.length)}` : '');
      return target
        ? `<li style="${at(i)}"><button type="button" class="${cls}" data-to="${i}" aria-pressed="${selTo === i}" aria-label="${esc(label)}">${body}</button></li>`
        : `<li style="${at(i)}"><div class="${cls}" role="group" aria-label="${esc(label)}">${body}</div></li>`;
    }).join('')}</ol>`;
    apart();

    // your hand and the pick
    if (you < 0) { $('hand').innerHTML = ''; $('act').innerHTML = ''; }
    else {
      const ownLamp = v.lamps && v.lamps[you];
      $('hand').innerHTML = `<div class="fw-hand">${hand.map(id => cardHTML(id, { S, btn: act, sel: id === selCard })).join('')}</div>
        ${!lampPhase && ownLamp && !v.over ? `<p class="fw-hint">${esc(S.yourLamp)}: ${lampHTML(ownLamp, S)} ${esc(vname(ownLamp.v))}</p>` : ''}
        ${mine && mine !== true && !v.over ? `<p class="fw-hint fw-mine">${esc(lampPhase ? S.yourLamp : S.yourCard)}: ${mine.k === 'dark' ? esc(S.dark) : mine.k === 'lamp' ? `${lampHTML(mine, S)} ${esc(vname(mine.v))}` : mine.k === 'store' ? `${cardHTML(mine.c, { S, size: 'sm' })} → ${esc(S.granary)}` : mine.k === 'send' ? `${cardHTML(mine.c, { S, size: 'sm' })} → ${esc(vname(mine.v))}` : ''}</p>` : ''}`;
      if (!act) $('act').innerHTML = '';
      else if (lampPhase) {
        const ok = selCard && selTo !== null && selTo !== 'granary';
        $('act').innerHTML = `<p class="fw-hint">${esc(!selCard ? S.pickCard : selTo === null ? S.pickVillage : '')}</p><div class="fw-actrow">
          <button type="button" class="fw-btn primary" data-a="light" ${ok ? '' : 'disabled'}>${ico('lamp')} ${esc(S.lightBtn)}</button>
          <button type="button" class="fw-btn" data-a="dark">${esc(S.darkBtn)}</button></div>`;
      } else {
        const ok = selCard && selTo !== null && selTo !== 'granary';
        $('act').innerHTML = `<p class="fw-hint">${esc(!selCard ? S.pickCard : selTo === null ? S.pickVillage : '')}</p><div class="fw-actrow">
          <button type="button" class="fw-btn primary" data-a="send" ${ok ? '' : 'disabled'}>${esc(S.sendBtn)}</button>
          <button type="button" class="fw-btn" data-a="store" ${selCard ? '' : 'disabled'}>${ico('granary')} ${esc(S.storeBtn)}</button></div>`;
      }
    }

    // the crew: who has picked (never what), lamps, cards in hand
    $('crew').innerHTML = v.hands.map((h, i) => {
      const seat = room.seats[i] || {}, p = v.picks ? v.picks[i] : null, l = v.lamps && v.lamps[i];
      return `<div data-seat="${i}" class="fw-pl ${p === null && !v.over ? 'cur' : ''}"><span class="fw-pln">${esc(nameOf(i))}</span>
        ${i === you ? `<span class="fw-tag">${esc(S.you)}</span>` : ''}${seat.bot ? `<span class="fw-tag">${esc(S.bot)}</span>` : ''}${!seat.bot && seat.connected === false ? `<span class="fw-tag">${esc(S.offline)}</span>` : ''}
        <span class="fw-plr">${!lampPhase && l ? lampHTML(l, S) : ''}<span class="fw-cards">${esc(S.cards(v.handCounts ? v.handCounts[i] : h ? h.length : 0))}</span>
        ${v.over ? '' : `<span class="fw-pk ${p === null ? '' : 'done'}">${esc(p === null ? S.choosing : S.picked)}</span>`}</span></div>`;
    }).join('') + `<p class="fw-hint fw-gran">${ico('granary')} ${esc(S.stored(v.granary.length))}</p>`;

    // the last tide: every card that was sent
    const L = v.shown;
    $('lastpane').hidden = !L;
    $('last').innerHTML = L ? `<ul class="fw-last">${L.results.map(r => `<li class="${r.held ? 'ok' : 'bad'}"><b>${esc(vname(r.v))}</b> <span class="fw-res ${r.held ? 'ok' : 'bad'}">${esc(r.held ? S.held : S.flood)} · ${esc(S.total(r.total, r.need))}</span>
        <span class="fw-sent">${L.commits.map((c, s) => (c.k === 'send' && c.v === r.v ? `<span>${cardHTML(c.c, { S, size: 'sm' })}<i>${esc(s === you ? S.you : nameOf(s))}</i></span>` : '')).join('')}</span>
        ${r.spillTo !== null ? `<span class="fw-hint">${esc(S.spillTo(r.spill, vname(r.spillTo)))}</span>` : !r.held ? `<span class="fw-hint">${esc(S.toSea)}</span>` : ''}</li>`).join('')}
        ${L.commits.some(c => c.k === 'store') ? `<li><b>${esc(S.granary)}</b> <span class="fw-sent">${L.commits.map((c, s) => (c.k === 'store' ? `<span>${cardHTML(c.c, { S, size: 'sm' })}<i>${esc(s === you ? S.you : nameOf(s))}</i></span>` : '')).join('')}</span></li>` : ''}</ul>` : '';

    $('log').innerHTML = v.log.slice(0, 14).map(e => `<li>${logText(e)}</li>`).join('');
    renderOverlay();
  }

  function renderOverlay() {
    const root = $('overlay');
    if (lore && S.lore[lore]) {
      const [title, text, rule] = S.lore[lore];
      const pic = KINDS.includes(lore) ? cardHTML(lore[0] + '3', { S }) : `<span class="fw-card back">${ico(lore === 'lamp' ? 'lamp' : lore === 'granary' ? 'granary' : 'wave')}</span>`;
      root.innerHTML = `<div class="fw-overlay" data-s="backdrop"><div class="fw-sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="lore-head">${pic}<h2>${esc(title)}</h2></div><div class="lore-box"><p>${esc(text)}</p></div><p class="lore-rule">${esc(rule)}</p>
        <div class="fw-actrow"><button type="button" class="fw-btn" data-s="close">${esc(S.close)}</button></div></div></div>`;
      return;
    }
    if (story) {
      root.innerHTML = `<div class="fw-overlay" data-s="backdrop"><div class="fw-sheet" role="dialog" aria-modal="true" aria-label="${esc(S.title)}"><h2>${esc(S.title)}</h2><div class="lore-box"><p>${esc(S.prologue)}</p></div>
        <p class="fw-lorelinks">${[...KINDS, 'lamp', 'granary'].map(k => `<button type="button" class="fw-chip" data-lore="${k}">${esc(S.lore[k][0])}</button>`).join('')}</p>
        <div class="fw-actrow"><button type="button" class="fw-btn" data-s="close">${esc(S.close)}</button></div></div></div>`;
      return;
    }
    root.innerHTML = '';
  }

  // on the tall (phone) map a full sign can reach the next village: the signs of one bank move apart, so that every name stays in view
  function apart() {
    const box = el.querySelector('.fw-map'); if (!box) return; // the board has just been cleared
    const all = [...box.querySelectorAll('.fw-villages > li')];
    all.forEach(li => { li.style.marginTop = li.style.zIndex = ''; });
    if (!all.length || getComputedStyle(box.querySelector('.fw-land.tall')).display === 'none') return;
    const H = box.clientHeight, one = all.map(li => ({ li, y: li.offsetTop, h: li.offsetHeight, x: li.offsetLeft }));
    for (const left of [true, false]) {
      const bank = one.filter(o => (o.x < box.clientWidth / 2) === left).sort((a, b) => a.y - b.y); let from = 3;
      const gap = Math.min(5, (H - 6 - bank.reduce((n, o) => n + o.h, 0)) / Math.max(1, bank.length - 1)); // no room: each sign lies over the foot of the one above
      bank.forEach((o, i) => { if (gap < 0) o.li.style.zIndex = i + 1; o.to = Math.max(o.y, from); from = o.to + o.h + gap; });
      let end = H - 3; bank.reverse().forEach(o => { o.to = Math.min(o.to, end - o.h); end = o.to - gap; });
      bank.forEach(o => { if (Math.abs(o.to - o.y) > 1) o.li.style.marginTop = `${Math.round(o.to - o.y)}px`; });
    }
  }
  if (window.ResizeObserver) new ResizeObserver(apart).observe(el.querySelector('.fw-map'));

  // what just happened: lamps go out to their villages; then every card sent arrives at once, and a village holds or floods
  const moves = mover(el, { you: () => R().you, show(e, k, a, b) {
    const spot = i => k.one('.fw-villages > li', i), from = i => (i === R().you ? k.one('[data-r="hand"]') : k.seat(i));
    if (e.k === 'lamps') (e.lamps || []).forEach((l, i) => { if (l) k.fly(from(i), spot(l.v), lampHTML(l, S), { delay: i * 120, onLand: () => k.bump(spot(l.v)) }); });
    else if (e.k === 'reveal') {
      e.commits.forEach((p, i) => { if (p && p.k === 'send') k.fly(from(i), spot(p.v), cardHTML(p.c, { S, size: 'sm' }), { delay: i * 120 }); });
      e.results.forEach(r => { if (!r.held) { const li = spot(r.v); k.scraps(li, ['#4F97B5', '#CDE8EF', '#FFFFFF'], { n: 12, spread: 60, up: 34, delay: 760 }); k.jolt(li && li.firstElementChild, 3); } }); e.results.forEach(r => k.float(spot(r.v), r.held ? '✓' : '✗', { delay: 800, cls: r.held ? 'me' : '' }));
    }
  } });

  const TAPS = 'button,[data-s]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset, v = V();
    if (d.lore) { lore = d.lore; story = false; renderOverlay(); return; }
    if (d.a === 'story') { story = true; renderOverlay(); return; }
    if (d.s) { if (d.s === 'backdrop' && e.target !== t) return; lore = null; story = false; renderOverlay(); return; }
    if (!canAct()) return;
    if (d.card) { selCard = selCard === d.card ? null : d.card; if (selTo !== null && v.phase === 'lamp' && selCard && !threatAt(v, selTo)) selTo = null; render(); return; }
    if (d.to !== undefined) { selTo = +d.to; render(); return; }
    if (d.a === 'dark') { send({ k: 'dark' }); return; }
    if (d.a === 'light' && selCard && selTo !== null) { const c = cardOf(selCard); send({ k: 'lamp', v: selTo, kind: c.kind, high: c.v >= HIGH }); return; }
    if (d.a === 'send' && selCard && selTo !== null) { send({ k: 'send', c: selCard, v: selTo }); return; }
    if (d.a === 'store' && selCard) { send({ k: 'store', c: selCard }); }
  }
  function onKey(e) { if (e.key === 'Escape' && (lore || story)) { lore = null; story = false; renderOverlay(); } }
  el.addEventListener('click', onClick);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    update(s) { const was = snap && snap.view; moves.before(); snap = s; busy = false; render(); moves.after(was, s.view); },
    turn: () => { const v = snap && snap.view; return turnOf(v && onMove(), v && `${v.tide}.${v.phase}`, v && (v.phase === 'lamp' ? S.phaseLamp : S.phaseHelp), $('hand')); }, // the turn moment (see room.js)
    error() { busy = false; render(); },
    detail: r => S.detail(r), // one line under the team in the results panel
    note: () => S.note(dryCount(V()), V().granary.length),
    reveal: () => (snap && snap.view && V().shown ? { id: V().shown.tide, pane: $('lastpane') } : null), // the tide just settled (see room.js)
    word: LOOK && LOOK.exact ? swapper(LOOK) : null, // for error pop-ups and suggested picks, which the app draws
    destroy() { unkeys(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('fw'); },
  };
}

/** Sound for a new river log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'tide': return ['drift'];
    case 'lamps': return ['lantern'];
    case 'reveal': return e.results.some(r => !r.held) ? ['crack', 2] : ['haul', 4];
    case 'end': return ['bell'];
  }
  return null;
}
