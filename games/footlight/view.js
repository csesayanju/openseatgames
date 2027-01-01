// Footlight board for the Open Seat Games website. Draws the server's view and sends moves;
// the server decides what is legal.
import { faceArt } from './faces.js?v=mycvrs1n';
import { panes } from '../panes.js?v=mycvrs1n';
import {
  TALENTS, TN, CARDS, SHOWS, TOWNS, NTOWNS, HAND, FAME_GOAL, QUICK_GOAL, MOVE_COST, COMPETE, MIN_DECK, FREE_CARD_MAX, REWARD_COIN, FADE,
  kindOf, card, talents, meets, moveCost, stageFee, needText, cardText, cardsOwned, ringDist,
} from './engine.js?v=mycvrs1n';
import { CARD_LORE, TOWN_LORE, PLAY_LORE } from './lore.js?v=mycvrs1n';
import { BANGLA } from './bangla.js?v=mycvrs1n';
import { DESI } from './desi.js?v=mycvrs1n';
import { reword, swapper, wantsEnglish } from '../reword.js?v=mycvrs1n';
import { keyboard } from '../keys.js?v=mycvrs1n';
import { SCENE_DEFS, traveller, markOf } from '../scenery.js?v=mycvrs1n';
import { SHAPES, drive, landSVG, wagonSVG } from './map.js?v=mycvrs1n';
import { mover, turnOf } from '../moves.js?v=mycvrs1n';
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = g => `<svg class="ico" aria-hidden="true"><use href="#fl-i-${g}"/></svg>`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/** Icon sprite; also used by the How to play page pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="fl-i-drama" viewBox="0 0 24 24"><path d="M3 4c4 1.6 8 1.6 12 0v6c0 4.4-2.6 7.6-6 8.6C5.6 17.6 3 14.4 3 10z"/><path d="M6 8.6c.8-.6 1.8-.6 2.6 0M10 8.6c.8-.6 1.8-.6 2.6 0M6.4 12.6c1.6 1.4 4.2 1.4 5.8 0" fill="none" style="stroke:var(--fl-cut,#fff)" stroke-width="1.3" stroke-linecap="round"/><path d="M16.4 7.2c1.6.4 3.1.4 4.6-.2v5.6c0 3.8-2.2 6.6-5.2 7.4-.9-.3-1.8-.8-2.5-1.4 2-1.6 3.1-4.1 3.1-7.2z" opacity=".55"/></symbol>
  <symbol id="fl-i-music" viewBox="0 0 24 24"><path d="M9 4.6 20 2v13.4a3.2 3.2 0 1 1-2-3V6.2l-7 1.7v9.5a3.2 3.2 0 1 1-2-3z"/></symbol>
  <symbol id="fl-i-dance" viewBox="0 0 24 24"><circle cx="13" cy="3.6" r="2.2"/><path d="M12.2 6.6c-2.2.4-4 1.6-5.6 3.4l1.4 1.2c1-1 2-1.8 3.2-2.2l-1.4 5.2-4.4 1.6.6 1.8 5.2-1.4 1.6-2 3.4 6.4 1.8-.8-3.4-7.6 1-3.4c1.4 1.4 3.4 2.2 5.4 2.2v-1.8c-2.4 0-4.2-1.4-5.4-3.2z"/></symbol>
  <symbol id="fl-i-coin" viewBox="0 0 24 24"><circle cx="12" cy="13.6" r="9.2" opacity=".5"/><circle cx="12" cy="11" r="9.2"/><circle cx="12" cy="11" r="6.4" fill="none" style="stroke:var(--fl-cut,#fff)" stroke-width="1.3" stroke-dasharray="1.6 1.2"/><path d="M12 7.2 13.3 9.8 16 11 13.3 12.2 12 14.8 10.7 12.2 8 11 10.7 9.800z" style="fill:var(--fl-cut,#fff)"/></symbol>
  <symbol id="fl-i-fame" viewBox="0 0 24 24"><path d="m12 2 2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 16.9l-6.1 3.5 1.5-6.8L2.2 9l6.9-.7z"/></symbol>
  <symbol id="fl-i-draw" viewBox="0 0 24 24"><rect x="3" y="5" width="11" height="15" rx="2" opacity=".55"/><rect x="9" y="3" width="11" height="15" rx="2"/><path d="M14.5 7.5v6M11.5 10.5h6" style="stroke:var(--fl-cut,#fff)" stroke-width="1.8" stroke-linecap="round"/></symbol>
  <symbol id="fl-i-retire" viewBox="0 0 24 24"><path d="M4 3h11v6h-2V5H6v14h7v-4h2v6H4z"/><path d="m15 8 6 4-6 4v-3H9v-2h6z"/></symbol>
  <symbol id="fl-i-wagon" viewBox="0 0 24 24"><path d="M3 6c0-1.7 1.3-3 3-3h10c1.7 0 3 1.3 3 3v9H3z"/><path d="M19 9h2.5l1.5 3v3h-4z" opacity=".7"/><circle cx="7" cy="18.5" r="2.6"/><circle cx="17" cy="18.5" r="2.6"/></symbol>
  <symbol id="fl-i-copy" viewBox="0 0 24 24"><path d="M3 4c3 1.2 6 1.2 9 0v5c0 3.4-2 5.8-4.5 6.6C5 14.8 3 12.4 3 9z" opacity=".55"/><path d="M12 9c3 1.2 6 1.2 9 0v5c0 3.4-2 5.8-4.5 6.6C14 19.8 12 17.4 12 14z"/></symbol>
  <symbol id="fl-i-gift" viewBox="0 0 24 24"><path d="M3 9h18v4H3zM5 13h14v8H5z"/><path d="M12 9v12" style="stroke:var(--fl-cut,#fff)" stroke-width="1.8"/><path d="M12 9C9 9 7 7.6 7.6 6 8.4 4 11 5.6 12 9c1-3.4 3.6-5 4.4-3 .6 1.6-1.4 3-4.4 3z"/></symbol>
</svg>`;

const RULES = `<details class="rules"><summary>How to play Footlight</summary><ul>
  <li>You run a touring theatre company. Your cards are your company: you start with 10 and draw a hand of ${HAND}. Most <b>fame</b> wins.</li>
  <li><b>Play cards</b> from your hand to pool their <b>Drama</b>, <b>Music</b> and <b>Dance</b> and their coins. Some draw more cards or retire weak ones.</li>
  <li>Then, in any order: <b>drive</b> your wagon round the circuit (the first step each turn is free, each extra town costs ${MOVE_COST} coins), <b>hire</b> cards from the market with your coins (they go to your discard pile), and <b>stage</b> at most one play in your town.</li>
  <li><b>Stage a play</b> when the talent you played meets what it needs. Take its fame and its reward. A new play goes up in that town. If a rival's wagon is in the same town, staging costs ${COMPETE} coin more.</li>
  <li>Rewards: +${REWARD_COIN} coins this turn, retire a card, or a free card costing up to ${FREE_CARD_MAX}.</li>
  <li>When you end your turn, everything you played and anything left in your hand goes to your discard pile, and you draw ${HAND} new cards. Your deck is reshuffled from the discard pile when it runs out.</li>
  <li>At the end of each round the oldest card in the market leaves, and a play that has waited ${FADE} rounds comes off the bill.</li>
  <li>The festival ends after the round in which the play deck runs out or someone reaches ${FAME_GOAL} fame (${QUICK_GOAL} in a quick game). Ties go to more plays staged, then fewer cards.</li></ul></details>`;

/** Short ability tags on a card face. */
function abil(c) {
  const out = [];
  if (c.draw) out.push(`${ico('draw')}Draw ${c.draw}`);
  if (c.retire) out.push(`${ico('retire')}Retire 1`);
  if (c.copy) out.push(`${ico('copy')}Copy`);
  if (c.bonus) out.push('+1 with Dance');
  if (c.moves) out.push(`${ico('wagon')}+${c.moves} steps`);
  if (c.fame) out.push(`${ico('fame')}+${c.fame} fame`);
  return out;
}
const tone = c => (c.copy ? 'copy' : c.dance ? 'dance' : c.music ? 'music' : c.drama ? 'drama' : c.coin && !c.draw && !c.moves ? 'coin' : 'help');

export function mount(el, ctx) {
  el.classList.add('fl');
  if (ctx.skin) el.classList.add(ctx.skin);
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null, unword = LOOK ? reword(el, LOOK) : null;
  const land = ctx.skin === 'bangla' || ctx.skin === 'desi' ? ctx.skin : 'classic';
  el.innerHTML = `${ICONS}<div class="fl-board">
    <div class="fl-left">
      <section class="fl-pane"><h2 class="fl-label">The circuit<span class="lore-tip"> · tap a town for its play and story</span></h2><div class="fl-mapbox"><div class="fl-map">${SCENE_DEFS}${landSVG('wide', land)}${landSVG('tall', land)}<div data-r="map"></div></div></div></section>
      <section class="fl-pane"><h2 class="fl-label" data-r="mktlabel">Market</h2><div class="fl-market" data-r="market"></div></section>
      ${(LOOK && LOOK.rules) || RULES}
    </div>
    <div class="fl-right">
      <section class="fl-pane" data-r="status"></section>
      <section class="fl-pane" data-r="mine"></section>
      <section class="fl-pane"><h2 class="fl-label">Troupes</h2><div data-r="players"></div></section>
      <section class="fl-pane"><h2 class="fl-label">Playbill</h2><ol class="fl-log" data-r="log"></ol></section>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  let snap = null, sheet = null, busy = false, back = null;


  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `Troupe ${i + 1}`);
  const mine = () => { const v = V(); return v && !v.over && v.turn === R().you; };
  const canAct = () => mine() && !busy;
  const me = () => (R().you >= 0 ? V().players[R().you] : null);
  const send = move => { busy = true; sheet = null; ctx.send(move); render(); };

  const chip = (t, n) => `<span class="fl-chip t-${t}" title="${n} ${TN[t]}">${ico(t)}${n}</span>`;
  const needHTML = need => TALENTS.filter(t => need[t]).map(t => chip(t, need[t])).join('');
  const needWords = need => TALENTS.filter(t => need[t]).map(t => `${need[t]} ${TN[t]}`).join(', ');
  const coin = n => `<span class="fl-coin">${ico('coin')}${n}</span>`;
  const fame = n => `<span class="fl-fame">${ico('fame')}${n}</span>`;
  const rewardIco = r => (r === 'coin' ? ico('coin') : r === 'retire' ? ico('retire') : r === 'card' ? ico('gift') : '');
  const rewardText = r => (r === 'coin' ? `+${REWARD_COIN} coins this turn` : r === 'retire' ? 'Retire a card' : r === 'card' ? `A free card costing up to ${FREE_CARD_MAX}` : 'No reward');
  const wagon = i => `<span class="fl-wag s${i}" title="${esc(nameOf(i))}">${ico('wagon')}</span>`;

  function cardFace(id, where, extra = '') {
    const k = kindOf(id), c = CARDS[k];
    const tal = TALENTS.filter(t => c[t]).map(t => chip(t, c[t])).join('') + (c.coin ? `<span class="fl-chip t-coin" title="${plural(c.coin, 'coin')}">${ico('coin')}${c.coin}</span>` : '');
    const label = where === 'hand' ? `${c.name}: ${cardText(k)}. Tap to play` : where === 'market' ? `${c.name}, costs ${c.cost}: ${cardText(k)}` : `${c.name}: ${cardText(k)}`;
    return `<button type="button" class="fl-card c-${tone(c)}" data-card="${esc(id)}" data-where="${where}" ${extra} aria-label="${esc(label)}">${faceArt(k, ctx.skin || '', where === 'market' ? 'xMinYMax meet' : undefined)}
      <span class="fl-cname">${esc(c.name)}</span>${where === 'market' ? `<span class="fl-cost">${coin(c.cost)}</span>` : ''}
      <span class="fl-ctal">${tal}</span>${abil(c).map(a => `<span class="fl-cab">${a}</span>`).join('')}</button>`;
  }
  const listKinds = ks => { const m = new Map(); ks.forEach(k => m.set(k, (m.get(k) || 0) + 1)); return [...m].map(([k, n]) => (n > 1 ? `${CARDS[k].name} ×${n}` : CARDS[k].name)).join(', '); };

  function logText(e) {
    const n = `<b>${esc(nameOf(e.p))}</b>`;
    switch (e.k) {
      case 'start': return `The touring season opens. ${n} sets out first.`;
      case 'play': return `${n} played ${listKinds(e.c)}.`;
      case 'move': return `${n} drove to ${TOWNS[e.to]}${e.c ? ` for ${e.c} coins` : ''}.`;
      case 'buy': return `${n} hired ${CARDS[e.c].name}${e.cost ? ` for ${e.cost} coins` : ' free'}.`;
      case 'stage': return `${n} staged ${SHOWS[e.s].name} in ${TOWNS[e.town]}, +${e.fame} fame.`;
      case 'retire': return `${n} retired ${CARDS[e.c].name}.`;
      case 'rotate': return `${CARDS[e.c].name} left the market.`;
      case 'fade': return `${SHOWS[e.s].name} came off the bill in ${TOWNS[e.town]}.`;
      case 'last': return e.why === 'fame' ? `${n} has ${e.g || FAME_GOAL} fame. This is the last round.` : e.why === 'shows' ? 'The last play is on the bill. This is the last round.' : 'The season is ending. This is the last round.';
      case 'over': return `The festival is over. ${n} wins.`;
    }
    return '';
  }

  /** The wagons on the road, side by side in the same town. */
  function wagons(shape) {
    const v = V(), s = SHAPES[shape], names = v.players.map((_, i) => nameOf(i));
    return `<svg class="fl-carts ${shape}" viewBox="0 0 ${s.W} ${s.H}" aria-hidden="true">${v.players.map((q, i) => {
      const here = v.players.flatMap((x, k) => (x.town === q.town ? [k] : [])), dx = (here.indexOf(i) - (here.length - 1) / 2) * (shape === 'wide' ? 36 : 25);
      return `<g transform="translate(${s.town[q.town][0] + dx} ${s.town[q.town][1] + (shape === 'wide' ? 7 : 5)})"><g data-cart="${i}" class="${i === v.turn && !v.over ? 'cur' : ''}"><g transform="scale(${shape === 'wide' ? 1.2 : 1})">${wagonSVG(i, esc(markOf(names, i)))}</g></g></g>`;
    }).join('')}</svg>`;
  }
  /** Show a drive: the wagon rolls along the road to its new town. */
  const roll = traveller({
    find: i => Object.keys(SHAPES).map(k => [el.querySelector(`.fl-carts.${k} [data-cart="${i}"]`), k]), time: (a, b) => 450 + 350 * ringDist(a, b),
    route: (k, a, b) => { const [x, y] = SHAPES[k].town[b]; return drive(k, a, b).map(p => [p[0] - x, p[1] - y]); },
  });

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), you = room.you, act = canAct(), p = me(), cur = v.players[v.turn];
    const pool = talents(cur.play);

    // the circuit: a sign with the play at each town of the drawn map (map.js), and the wagons on the ring road
    const oldest = v.towns.reduce((o, id, i) => (id && (o < 0 || v.posted[i] < v.posted[o]) ? i : o), -1);
    const at = i => Object.entries(SHAPES).map(([k, s]) => `--${k}x:${(s.sign[i][0] / s.W * 100).toFixed(2)}%;--${k}y:${(s.sign[i][1] / s.H * 100).toFixed(2)}%`).join(';');
    $('map').innerHTML = `${Object.keys(SHAPES).map(wagons).join('')}${v.towns.map((id, i) => {
      const sh = SHOWS[id], here = v.players.map((q, qi) => (q.town === i ? qi : -1)).filter(x => x >= 0);
      const yours = p && p.town === i, fading = id && i === oldest && v.round - v.posted[i] >= FADE - 1 && !v.over;
      const ok = sh && v.turn === you && !v.over && meets(pool, sh.need);
      const c = act && !yours ? moveCost(v, i) : null, go = c !== null && c <= v.t.coin; // a town your wagon can reach now, and what the drive costs
      const label = `${TOWNS[i]}. ${sh ? `${sh.name}. Needs ${needWords(sh.need)}. ${sh.fame} fame.` : 'No play.'}${here.length ? ` Wagons: ${here.map(nameOf).join(', ')}.` : ''}${go ? (c ? ` Driving here costs ${c} coins.` : ' You can drive here free.') : ''}`;
      return `<button type="button" class="fl-town${yours ? ' mine' : ''}${ok ? ' can' : ''}${go ? ' go' : ''}${i > 3 && i < 7 ? ' low' : ''}" style="${at(i)}" data-town="${i}" aria-label="${esc(label)}">
        <span class="fl-tname">${esc(TOWNS[i])}</span>
        ${sh ? `<span class="fl-play">${esc(sh.name)}</span><span class="fl-need">${needHTML(sh.need)}</span>
        <span class="fl-trow">${fame(sh.fame)}${sh.reward ? `<span class="fl-rw" title="${esc(rewardText(sh.reward))}">${rewardIco(sh.reward)}</span>` : ''}${fading ? '<span class="fl-fade">fading</span>' : ''}</span>` : '<span class="fl-hint">No play</span>'}
        ${go ? `<span class="fl-go">${ico('wagon')}${c}</span>` : ''}</button>`;
    }).join('')}<div class="fl-mid"><span class="fl-mround">${v.over ? 'Curtain' : v.last ? 'Last round' : `Round ${v.round}`}</span>
      <span class="fl-hint">${plural(v.showDeckCount, 'play')} left in the deck</span></div>`;
    roll(Object.fromEntries(v.players.map((q, i) => [i, q.town])));

    $('mktlabel').textContent = `Market · ${v.troupeCount} more in the troupe deck`;
    $('market').innerHTML = v.market.map(id => cardFace(id, 'market', act && (CARDS[kindOf(id)].cost <= v.t.coin || (v.t.freeCard && CARDS[kindOf(id)].cost <= FREE_CARD_MAX)) ? 'data-afford="1"' : '')).join('') || '<p class="fl-hint">The market is empty.</p>';

    let status, hint;
    if (v.over) {
      const w = snap.ranking ? snap.ranking[0].seat : 0;
      status = w === you ? 'You won the festival' : `${nameOf(w)} won the festival`;
      hint = ''; // the shared results panel above the board has the scores and the rematch
    } else if (busy) { status = 'Sending your move…'; hint = 'One moment.'; }
    else if (mine()) { status = 'Your turn'; hint = p.hand.length ? 'Play your cards to pool talent and coins, then drive, hire and stage.' : 'Drive, hire from the market or stage the play in your town, then end your turn.'; }
    else if (room.seats[v.turn] && room.seats[v.turn].bot) { status = `${nameOf(v.turn)} is rehearsing…`; hint = v.last ? 'Last round.' : `Round ${v.round}.`; }
    else { status = `${nameOf(v.turn)}'s turn`; hint = you < 0 ? 'You are watching this game.' : (room.seats[v.turn] && !room.seats[v.turn].connected ? 'They seem to be offline. The game waits for them to come back.' : 'Their move appears as soon as they make it.'); }

    // this turn's pool: the current player's talent and coins (cards in play are public)
    const t = v.t, freeLeft = Math.max(0, 1 + t.freeMoves - t.steps);
    const tags = v.over ? [] : [
      freeLeft ? `${ico('wagon')}${plural(freeLeft, 'free step')} left` : '',
      t.retire ? `${ico('retire')}Retire ${t.retire}` : '',
      t.freeCard ? `${ico('gift')}Free card up to ${FREE_CARD_MAX}` : '',
      t.fame ? `${ico('fame')}+${t.fame} fame if you stage` : '',
      t.staged ? 'Play staged' : '',
    ].filter(Boolean);
    const sh = SHOWS[v.towns[cur.town]], fee = stageFee(v, v.turn, cur.town);
    let stageLine = '';
    if (!v.over && sh && !t.staged) stageLine = meets(pool, sh.need) ? (fee > t.coin ? `A rival is in ${TOWNS[cur.town]}: staging costs ${fee} coin more.` : `Ready to stage ${sh.name}.`) : `${sh.name} here: ${needText(pool, sh.need)}.`;
    const canStage = act && sh && !t.staged && meets(pool, sh.need) && fee <= t.coin;
    $('status').innerHTML = `<h2 class="fl-label">${v.over ? 'Curtain' : v.last ? 'Last round' : `Round ${v.round}`}</h2>
      <p class="fl-status">${esc(status)}</p><p class="fl-hint">${esc(hint)}</p>
      ${v.over ? '' : `<div class="fl-pool" aria-label="${esc(`${v.turn === you ? 'Your' : `${nameOf(v.turn)}'s`} pool: ${TALENTS.map(x => `${pool[x]} ${TN[x]}`).join(', ')}, ${plural(t.coin, 'coin')}`)}">
        ${TALENTS.map(x => `<span class="fl-pv t-${x}" title="${TN[x]}">${ico(x)}<b>${pool[x]}</b><small>${TN[x]}</small></span>`).join('')}
        <span class="fl-pv t-coin" title="Coins">${ico('coin')}<b>${t.coin}</b><small>Coins</small></span></div>
        ${tags.length ? `<div class="fl-tags">${tags.map(x => `<span class="fl-tag">${x}</span>`).join('')}</div>` : ''}
        ${stageLine ? `<p class="fl-hint fl-stageline">${esc(stageLine)}</p>` : ''}`}
      ${mine() ? `<div class="fl-actrow">
        <button type="button" class="fl-btn" data-a="playall" ${act && p.hand.length ? '' : 'disabled'}>Play all</button>
        <button type="button" class="fl-btn primary" data-a="stage" ${canStage ? '' : 'disabled'}>${sh ? `Stage ${esc(sh.name)}` : 'Stage'}</button>
        ${t.retire ? `<button type="button" class="fl-btn" data-a="retire" ${act ? '' : 'disabled'}>Retire a card</button>` : ''}
        <button type="button" class="fl-btn" data-a="end" ${act ? '' : 'disabled'}>End turn</button></div>` : ''}
      `;

    // your company: hand, cards on stage this turn, deck and discard
    const showPlay = cur.play.length && !v.over;
    $('mine').hidden = !p && !showPlay;
    $('mine').innerHTML = `${p && !v.over ? `<h2 class="fl-label">Your hand · ${p.hand.length}</h2>
      <div class="fl-hand">${p.hand.map(id => cardFace(id, 'hand', act ? '' : 'data-idle="1"')).join('') || '<p class="fl-hint">No cards in hand.</p>'}</div>` : ''}
      ${showPlay ? `<h2 class="fl-label" style="margin-top:12px">${v.turn === you ? 'On stage this turn' : `${esc(nameOf(v.turn))} has on stage`}</h2><div class="fl-hand">${cur.play.map(id => cardFace(id, 'play')).join('')}</div>` : ''}
      ${p ? `<div class="fl-actrow"><span class="fl-hint">${plural(p.deckCount, 'card')} in your deck</span><button type="button" class="fl-btn" data-a="discard">Discard pile · ${p.discard.length}</button></div>` : ''}`;

    $('players').innerHTML = v.players.map((q, qi) => {
      const seat = room.seats[qi] || {}, on = qi === v.turn && !v.over;
      return `<div data-seat="${qi}" class="fl-pl s${qi} ${on ? 'cur' : ''}"><div class="fl-plh">${wagon(qi)}<span class="fl-pln">${esc(nameOf(qi))}</span>${qi === you ? '<span class="fl-tagx">You</span>' : ''}${seat.bot ? '<span class="fl-tagx">Bot</span>' : ''}${!seat.bot && seat.connected === false ? '<span class="fl-tagx">Offline</span>' : ''}
        <span class="fl-plf" aria-label="${q.fame} fame of ${v.goal || FAME_GOAL}">${fame(q.fame)}<small>/${v.goal || FAME_GOAL}</small></span></div>
        <div class="fl-bar" aria-hidden="true"><i style="width:${Math.min(100, q.fame / (v.goal || FAME_GOAL) * 100)}%"></i></div>
        <div class="fl-plm"><span>In ${esc(TOWNS[q.town])}</span><span>${plural(q.shows.length, 'play')} staged</span><span>${plural(cardsOwned(q), 'card')}</span><span>${plural(q.handCount, 'card')} in hand</span></div></div>`;
    }).join('');

    $('log').innerHTML = v.log.slice(0, 16).map(e => logText(e)).filter(Boolean).map(x => `<li>${x}</li>`).join('');
    renderSheet();
  }

  function cardSheet(id, where) {
    const v = V(), k = kindOf(id), c = CARDS[k], [who, fact] = CARD_LORE[k];
    const free = v.t.freeCard && c.cost <= FREE_CARD_MAX, can = canAct() && (free || c.cost <= v.t.coin);
    let btn = '';
    if (where === 'market' && canAct()) btn = `<button type="button" class="fl-btn primary" data-s="buy" ${can ? '' : 'disabled'}>${free ? 'Hire free' : `Hire for ${c.cost} coins`}</button>`;
    if (where === 'hand' && canAct()) btn = '<button type="button" class="fl-btn primary" data-s="play">Play it</button>';
    return `<div class="lore-head"><span class="fl-who c-${tone(c)}">${faceArt(k, ctx.skin || '')}</span><span class="fl-big c-${tone(c)}">${ico(tone(c) === 'help' ? (c.draw ? 'draw' : c.retire ? 'retire' : 'wagon') : tone(c))}</span><h2>${esc(c.name)}</h2></div>
      <div class="lore-box"><p>${esc(who)}</p><p>${esc(fact)}</p></div>
      <p class="lore-rule">${esc(cardText(k))}.${c.cost ? ` Costs ${c.cost} coins in the market.` : ' One of the cards every company starts with.'}</p>
      ${where === 'market' && canAct() && !can ? `<p class="fl-miss">You have ${plural(v.t.coin, 'coin')}.</p>` : ''}
      <div class="fl-actrow">${btn}<button type="button" class="fl-btn" data-s="close">Close</button></div>`;
  }
  /** The play on its stage: the kinds of player it needs, two of a kind where it needs three or more. Picture only; the numbers are below it. */
  const CAST = { drama: ['tragedian', 'leading'], music: ['fiddler', 'cornet'], dance: ['dancer', 'acrobat'] };
  function sceneHTML(need) {
    const cast = TALENTS.flatMap(t => CAST[t].slice(0, (need[t] || 0) > 2 ? 2 : need[t] ? 1 : 0)).slice(0, 4);
    return `<div class="fl-scene" aria-hidden="true">${cast.map(k => faceArt(k, ctx.skin || '', 'xMidYMax meet')).join('')}</div>`;
  }
  function townSheet(i) {
    const v = V(), sh = SHOWS[v.towns[i]], p = me(), you = R().you, cur = v.players[v.turn];
    const here = v.players.map((q, qi) => (q.town === i ? qi : -1)).filter(x => x >= 0);
    let line = '', btns = '';
    if (p && !v.over) {
      if (p.town === i) line = 'Your wagon is here.';
      else { const c = mine() ? moveCost(v, i) : null; line = c === null ? `${plural(ringDist(p.town, i), 'town')} from your wagon.` : c ? `Driving here costs ${c} coins.` : 'You can drive here free.'; }
    }
    if (canAct() && p.town !== i) { const c = moveCost(v, i); btns += `<button type="button" class="fl-btn" data-s="move" ${c <= v.t.coin ? '' : 'disabled'}>${c ? `Drive here for ${c} coins` : 'Drive here free'}</button>`; }
    if (sh && mine()) {
      const pool = talents(cur.play), fee = stageFee(v, you, i);
      if (fee) line += ` A rival is here: staging costs ${fee} coin more.`;
      if (!meets(pool, sh.need)) line += ` Your cards on stage ${needText(pool, sh.need)}.`;
      if (canAct() && p.town === i) btns = `<button type="button" class="fl-btn primary" data-s="stage" ${!v.t.staged && meets(pool, sh.need) && fee <= v.t.coin ? '' : 'disabled'}>Stage it</button>` + btns;
    }
    return `<div class="lore-head"><span class="fl-big">${ico('wagon')}</span><h2>${esc(TOWNS[i])}</h2></div>
      <div class="lore-box"><span class="lore-where">${PIN}<span>${esc(TOWN_LORE[TOWNS[i]] || '')}</span></span></div>
      ${sh ? `<div class="fl-sheetplay">${sceneHTML(sh.need)}<h3>${esc(sh.name)}</h3><div class="fl-need big">${needHTML(sh.need)}${fame(sh.fame)}</div>
        <p class="lore-story">${esc(PLAY_LORE[sh.name] || '')}</p>
        <p class="lore-rule">${sh.fame} fame.${sh.reward ? ` Reward: ${esc(rewardText(sh.reward))}.` : ''}</p></div>` : '<p class="lore-rule">No play is on the bill here.</p>'}
      ${here.length ? `<p class="lore-rule">Wagons here: ${here.map(qi => esc(nameOf(qi))).join(', ')}.</p>` : ''}
      ${line ? `<p class="fl-miss">${esc(line.trim())}</p>` : ''}
      <div class="fl-actrow">${btns}<button type="button" class="fl-btn" data-s="close">Close</button></div>`;
  }

  function renderSheet() {
    const root = $('overlay');
    if (!sheet || !snap || !snap.view) { root.innerHTML = ''; return; }
    const v = V(), p = me();
    let body = '';
    if (sheet.kind === 'card') {
      const ok = sheet.where === 'market' ? v.market.includes(sheet.id) : sheet.where === 'hand' ? p && p.hand.includes(sheet.id) : true;
      if (!ok) { sheet = null; root.innerHTML = ''; return; }
      body = cardSheet(sheet.id, sheet.where);
    } else if (sheet.kind === 'town') body = townSheet(sheet.i);
    else if (sheet.kind === 'retire') {
      if (!canAct() || !v.t.retire) { sheet = null; root.innerHTML = ''; return; }
      const ids = [...p.hand, ...p.discard], small = cardsOwned(p) <= MIN_DECK;
      body = `<h2>Retire a card</h2><p>Choose a card from your hand or discard pile to leave your company for good. Weak cards retired means strong cards drawn more often.</p>
        ${small ? `<p class="fl-miss">Your company must keep at least ${MIN_DECK} cards.</p>` : `<div class="fl-hand">${ids.map(id => cardFace(id, 'retire')).join('') || '<p class="fl-hint">No cards in your hand or discard pile.</p>'}</div>`}
        <div class="fl-actrow"><button type="button" class="fl-btn" data-s="close">Not now</button></div>`;
    } else if (sheet.kind === 'discard') {
      if (!p) { sheet = null; root.innerHTML = ''; return; }
      body = `<h2>Your discard pile</h2><p class="fl-hint">These cards are shuffled into your deck when it runs out. Tap one for its story.</p>
        <div class="fl-hand">${p.discard.map(id => cardFace(id, 'discard')).join('') || '<p class="fl-hint">Your discard pile is empty.</p>'}</div>
        <div class="fl-actrow"><button type="button" class="fl-btn" data-s="close">Close</button></div>`;
    } else { root.innerHTML = ''; return; }
    const had = root.querySelector('.fl-sheet');
    root.innerHTML = `<div class="fl-overlay" data-s="backdrop"><div class="fl-sheet" role="dialog" aria-modal="true" tabindex="-1">${body}</div></div>`;
    if (!had) { const f = root.querySelector('.fl-sheet .fl-btn.primary:not(:disabled)') || root.querySelector('.fl-sheet'); if (f) f.focus(); }
  }
  function closeSheet() { sheet = null; renderSheet(); if (back && back.isConnected) back.focus(); back = null; }
  function openSheet(s, from) { back = from || null; sheet = s; renderSheet(); }

  // what just happened (the wagons drive by themselves, see roll): cards go on stage, a hired player joins, a play brings fame
  const moves = mover(el, { you: () => R().you, keep: ['[data-where="hand"]', '[data-where="market"]'], show(e, k, a, b) {
    const home = k.seat(e.p), me = e.p === R().you ? 'me' : '', chip = c => k.bit(ico(tone(CARDS[c]) === 'help' ? 'draw' : tone(CARDS[c])));
    if (e.k === 'play') { const pool = k.one('.fl-pool'), hand = me ? a.players[e.p].hand.map(kindOf) : []; e.c.forEach((c, n) => { const i = hand.indexOf(c); if (i >= 0) hand[i] = ''; k.fly(i >= 0 ? k.was('[data-where="hand"]', i) : home, pool, chip(c), { delay: n * 90 }); }); }
    else if (e.k === 'buy') k.fly(k.was('[data-where="market"]', a.market.findIndex(id => kindOf(id) === e.c && !b.market.includes(id))), k.seat(e.p, '[data-a="discard"]'), chip(e.c), { ms: 800 });
    else if (e.k === 'stage') { const t = k.one(`[data-town="${e.town}"]`); k.scraps(t, ['#C8263A', '#F2C14E', '#FFF6E4', '#7B2E63'], { n: 16, spread: 80, up: 54, delay: 200 }); k.fly(t, home, k.bit(ico('fame')), { ms: 800 }); k.float(t, `+${e.fame}`, { cls: me }); k.float(home, `+${e.fame}`, { delay: 700, cls: me }); }
  } });

  const TAPS = 'button,[data-s]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset;
    if (d.a === 'playall') { if (canAct()) send({ k: 'playall' }); return; }
    if (d.a === 'stage') { if (canAct()) send({ k: 'stage' }); return; }
    if (d.a === 'end') { if (canAct()) send({ k: 'end' }); return; }
    if (d.a === 'retire') { openSheet({ kind: 'retire' }, t); return; }
    if (d.a === 'discard') { openSheet({ kind: 'discard' }, t); return; }
    if (d.card) {
      if (d.where === 'hand' && canAct()) { send({ k: 'play', id: d.card }); return; }
      if (d.where === 'retire' && canAct()) { send({ k: 'retire', id: d.card }); return; }
      openSheet({ kind: 'card', id: d.card, where: d.where }, t); return;
    }
    if (d.town !== undefined) { openSheet({ kind: 'town', i: +d.town }, t); return; }
    if (d.s) {
      if (d.s === 'backdrop' && e.target !== t) return;
      if (d.s === 'backdrop' || d.s === 'close') closeSheet();
      else if (d.s === 'buy') send({ k: 'buy', id: sheet.id });
      else if (d.s === 'play') send({ k: 'play', id: sheet.id });
      else if (d.s === 'move') send({ k: 'move', to: sheet.i });
      else if (d.s === 'stage') send({ k: 'stage' });
    }
  }
  function onKey(e) { if (e.key === 'Escape' && sheet) closeSheet(); }
  el.addEventListener('click', onClick);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    detail: r => `${r.shows} play${r.shows === 1 ? '' : 's'} · ${r.cards} card${r.cards === 1 ? '' : 's'}`, // one line under each name in the results panel
    note: () => `Final fame after ${V().round} rounds. Ties go to more plays staged, then fewer cards.`,
    word: LOOK ? swapper(LOOK) : null,
    update(s) {
      const k = x => (x && x.view ? JSON.stringify([x.view.turn, x.view.logSeq]) : '');
      const changed = k(s) !== k(snap);
      const was = snap && snap.view; moves.before();
      snap = s; busy = false;
      if (changed && sheet && sheet.kind === 'retire' && !(s.view.t && s.view.t.retire)) sheet = null;
      render(); moves.after(was, s.view);
    },
    turn: () => turnOf(snap && snap.view && mine(), V().round, 'Your turn', $('mine'), LOOK && swapper(LOOK)), // the turn moment (see room.js)
    error() { busy = false; render(); },
    destroy() { unkeys(); if (unword) unword(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('fl'); },
  };
}

/** Sound for a new log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'play': return ['card'];
    case 'move': return ['timber'];
    case 'buy': return ['buy'];
    case 'stage': return ['score'];
    case 'retire': return ['giveback'];
    case 'rotate': case 'fade': return ['drift'];
    case 'last': return ['bell'];
  }
  return null;
}
