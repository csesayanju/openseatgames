// Glasshouse board for the Open Seat Games website. Draws the server's view of the game
// and sends moves; the server decides what is legal.
import { panes } from '../panes.js?v=myctotmw';
import { EL, ALL, EN, TIER, WIN, QUICK_WIN, CAT, NATS, bonus, ntok, points, canAfford, canMove, takeValid } from './engine.js?v=myctotmw';
import { PLANT_SPRITES, plantSVG, natPortrait } from './plants.js?v=myctotmw';
import { PLANT_LORE, NAT_LORE, TIER_LORE } from './lore.js?v=myctotmw';
import { BANGLA } from './bangla.js?v=myctotmw';
import { DESI } from './desi.js?v=myctotmw';
import { reword, swapper, wantsEnglish } from '../reword.js?v=myctotmw';
import { keyboard } from '../keys.js?v=myctotmw';
import { mover, turnOf } from '../moves.js?v=myctotmw';

const ico = k => `<svg class="ico" aria-hidden="true"><use href="#gh-i-${k}"/></svg>`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SHY = { Bougainvillea:'Bougain|villea', Welwitschia:'Welwit|schia', Moonflower:'Moon|flower', Watercress:'Water|cress', Spearmint:'Spear|mint', Horsetail:'Horse|tail',
  Portulaca:'Portu|laca', Calendula:'Calen|dula', Nicotiana:'Nicoti|ana', Primrose:'Prim|rose', Maidenhair:'Maiden|hair', Gladiolus:'Gladi|olus', Bristlecone:'Bristle|cone',
  Duckweed:'Duck|weed', Milkweed:'Milk|weed', Beetroot:'Beet|root', Tuberose:'Tube|rose', Lavender:'Laven|der', Sequoia:'Se|quoia', Mangrove:'Man|grove', Turmeric:'Tur|meric',
  Marigold:'Mari|gold', Sunflower:'Sun|flower', Dandelion:'Dande|lion', Moonwort:'Moon|wort', Rafflesia:'Raffle|sia', Ginseng:'Gin|seng', Clematis:'Clema|tis',
  Paradise:'Para|dise', Hibiscus:'Hibis|cus', Saguaro:'Sagu|aro', Foxtail:'Fox|tail', Gazania:'Gaza|nia', Lantana:'Lan|tana', Papyrus:'Papy|rus', Ginkgo:'Gink|go',
  Wollemi:'Wolle|mi', Wisteria:'Wiste|ria', Trumpet:'Trum|pet', Jasmine:'Jas|mine', Kadupul:'Kadu|pul' };
const shy = n => n.split(' ').map(w => (SHY[w] ? SHY[w].replace('|', '­') : w)).join(' ');

/** Icon sprite; also used by the How to play page pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="gh-i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.6"/><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></g></symbol>
  <symbol id="gh-i-rain" viewBox="0 0 24 24"><path d="M12 2.5S5 10.6 5 15a7 7 0 0 0 14 0c0-4.4-7-12.5-7-12.5z"/></symbol>
  <symbol id="gh-i-soil" viewBox="0 0 24 24"><path d="M12 4c.9 2.5.4 4.6-1 6.2 1.8-.6 3.6-.4 5 .8-1.9.6-3.4 1.4-4 3H11c-.3-2.7.1-6.6 1-10z"/><path d="M2 20c2.2-4.2 6-6 10-6s7.8 1.8 10 6z"/></symbol>
  <symbol id="gh-i-wind" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M3 8.5h10.5a3 3 0 1 0-3-3"/><path d="M3 13h15.5a3 3 0 1 1-3 3"/><path d="M3 17.5h7"/></g></symbol>
  <symbol id="gh-i-moon" viewBox="0 0 24 24"><path d="M15.5 3a9 9 0 1 0 5.6 15.4A7.6 7.6 0 0 1 15.5 3z"/></symbol>
  <symbol id="gh-i-honey" viewBox="0 0 24 24"><path d="M12 2.2l8.5 4.9v9.8L12 21.8l-8.5-4.9V7.1z"/></symbol>
</svg>${PLANT_SPRITES}`;

const RULES = `<details class="rules"><summary>How to play Glasshouse</summary><ul>
  <li>On your turn, do one thing: <b>collect</b> elements, <b>cultivate</b> a plant, or <b>take a cutting</b>.</li>
  <li><b>Collect:</b> take 3 different elements, or 2 of the same element if the supply has at least 4 of it. Tap an element twice to take two.</li>
  <li><b>Cultivate:</b> pay a plant's cost. Every plant you own counts as one free element of its colour from then on.</li>
  <li><b>Take a cutting:</b> reserve a plant (or a blind one from a tray) and gain 1 honey, which pays for any element. You can hold 3 cuttings.</li>
  <li>You may hold at most 10 elements. Return extras at the end of your turn.</li>
  <li>If there is nothing you can do, you pass. If every grower passes in a row, the season ends there.</li>
  <li>A naturalist visits automatically once your plants meet their interests: 3 bloom each.</li>
  <li>When someone reaches ${WIN} bloom (${QUICK_WIN} in a quick game), the round plays out. Most bloom wins; ties go to whoever grew fewer plants.</li></ul></details>`;

export function mount(el, ctx) {
  el.classList.add('gh');
  // a look (Bangla or Desi): same board in that look's colours and words; Bangla shows English if this player chose it
  if (ctx.skin) el.classList.add(ctx.skin);
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null;
  const grown = LOOK === BANGLA ? 'bangla' : LOOK ? 'desi' : ''; // which plants are drawn: the ones the names on the cards belong to
  el.innerHTML = `${ICONS}<div class="board">
    <div class="left">
      <section class="pane p-nats"><h2 class="label">Visiting naturalists · 3 bloom each<span class="lab-tip"> · tap one to meet them</span></h2><div class="nats" data-r="nats"></div></section>
      <section class="pane p-market"><h2 class="label">Nursery<span class="lab-tip"> · tap a plant for its story</span></h2><div data-r="market"></div></section>
      ${(LOOK && LOOK.rules) || RULES}
    </div>
    <div class="right">
      <section class="pane" id="supply-pane" data-r="supply"></section>
      <section class="pane p-players"><h2 class="label">Growers</h2><div data-r="players"></div></section>
      <section class="pane p-log"><h2 class="label">Garden journal</h2><ol class="log" data-r="log"></ol></section>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  let snap = null, sel = [], sheet = null, busy = false;

  const V = () => snap.view;
  const R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `Player ${i + 1}`);
  const mine = () => { const v = V(); return v && !v.over && v.turn === R().you; };
  const canAct = () => mine() && V().phase === 'act' && !busy;
  const send = move => { busy = true; sel = []; sheet = null; ctx.send(move); render(); };
  const cardAt = f => {
    const v = V();
    if (f.type === 'market') return v.market[f.tier][f.idx];
    const r = v.players[v.turn].reserved[f.idx]; return r && r.id;
  };

  function costHTML(cost) { return EL.filter(e => cost[e]).map(e => `<span class="cost t-${e}" title="${EN[e]}">${ico(e)}${cost[e]}</span>`).join(''); }
  function cardHTML(c, attrs, extra = '') {
    return `<button type="button" class="card el-${c.el} ${extra}" ${attrs} aria-label="${esc(c.name)}, ${TIER[c.tier]}, ${c.pts} bloom, gives ${EN[c.el]}">
      <div class="c-top"><span class="pts">${c.pts || ''}</span><span class="bonus t-${c.el}" title="Gives ${EN[c.el]}">${ico(c.el)}</span></div>
      <div class="c-name">${esc(shy(c.name))}</div><div class="c-cost">${costHTML(c.cost)}</div>${plantSVG(c.name, 'plant c-pic', grown)}</button>`;
  }
  function logText(e) {
    const n = `<b>${esc(nameOf(e.p))}</b>`;
    switch (e.k) {
      case 'start': return `The glasshouses on Lantern Hill open for the season. ${n} goes first.`;
      case 'take': return `${n} collected ${e.els.map(x => EN[x]).join(', ')}.`;
      case 'buy': { const c = CAT[e.c]; return `${n} cultivated ${esc(c.name)}${c.pts ? ` (+${c.pts} bloom)` : ''}.`; }
      case 'res': return `${n} took a cutting of ${esc(CAT[e.c].name)}${e.h ? ' and 1 honey' : ''}.`;
      case 'resDeck': return `${n} took a blind ${TIER[e.t].toLowerCase()} cutting${e.h ? ' and 1 honey' : ''}.`;
      case 'ret': return `${n} returned elements to keep 10.`;
      case 'nat': { const x = NATS[e.n]; return `<b>${esc(x.name)}</b>, ${esc(x.ep)}, visited ${n}'s glasshouse (+3 bloom).`; }
      case 'win': return `${n} reached ${e.w || WIN} bloom. The round plays out, then the season ends.`;
      case 'end': return 'The season is over.';
      case 'pass': return `${n} had no move and passed.`;
    }
    return '';
  }
  function selHint() {
    if (sel.length === 2 && sel[0] === sel[1]) return `Taking 2 ${EN[sel[0]]}.`;
    const s = `Selected: ${sel.map(e => EN[e]).join(', ')}.`;
    return sel.length === 1 && V().bank[sel[0]] >= 4 ? s + ' Tap it again to take 2 of the same.' : s;
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), you = room.you, p = v.players[v.turn], act = canAct(), stuck = act && !canMove(v, you);

    $('nats').innerHTML = v.nats.length ? v.nats.map(id => { const n = NATS[id]; return `<button type="button" class="nat" data-nat="${id}" aria-label="${esc(n.name)}, ${esc(n.ep)}: read their story"><div class="nat-head">${natPortrait(+id.slice(1))}<div class="nat-who"><div class="nat-name">${esc(n.name)}</div><div class="nat-ep">${esc(n.ep)}</div></div></div>
      <div class="reqs">${EL.filter(e => n.req[e]).map(e => `<span class="req t-${e}" title="${n.req[e]} ${EN[e]} plants">${ico(e)}${n.req[e]}</span>`).join('')}<span class="nat-pts" title="3 bloom">3</span></div></button>`; }).join('')
      : `<p class="hint" style="margin:0">Every naturalist has found a host this season.</p>`;

    // phones show what a tray's deck does beside its count (.dl): real text, so a look's words swap it
    $('market').innerHTML = [2, 1, 0].map(t => { const open = act && v.deckCounts[t] && p.reserved.length < 3; return `<div class="tray">
      <button type="button" class="deck ${open ? '' : 'off'}" data-deck="${t}" title="${TIER[t]}: read about them${act ? ', or take a blind cutting' : ''}">
        <span class="pips">${'●'.repeat(t + 1)}</span><span class="tn">${TIER[t]}</span><span class="dc">${v.deckCounts[t]}<span class="dl"> ${open ? 'left · tap for a blind cutting' : 'left · tap to read'}</span></span></button>
      ${v.market[t].map((id, i) => (id ? cardHTML(CAT[id], `data-mk="${t},${i}"`, act && canAfford(p, CAT[id]) ? 'can' : '') : `<div class="card empty" aria-hidden="true"></div>`)).join('')}
    </div>`; }).join('');

    let status, hint;
    if (v.over) {
      const w = snap.ranking ? snap.ranking[0].seat : 0;
      status = w === you ? 'You win the season' : `${nameOf(w)} wins the season`;
      hint = ''; // the shared results panel above the board has the scores and the rematch
    } else if (busy) { status = 'Sending your move…'; hint = 'One moment.'; }
    else if (mine() && v.phase === 'return') { const x = ntok(p) - 10; status = `Return ${x} element${x > 1 ? 's' : ''}`; hint = 'You can hold 10. Tap your elements in your grower panel to put them back.'; }
    else if (stuck) { status = 'Your turn'; hint = 'No elements left to take, and no plant you can afford. All you can do is pass.'; }
    else if (mine()) { status = 'Your turn'; hint = sel.length ? selHint() : 'Tap elements to collect, or tap a plant to grow or reserve it. Outlined plants are affordable.'; }
    else if (room.seats[v.turn] && room.seats[v.turn].bot) { status = `${nameOf(v.turn)} is tending the beds…`; hint = v.finalRound ? 'Final round.' : `Round ${v.round}.`; }
    else { status = `${nameOf(v.turn)}'s turn`; hint = you < 0 ? 'You are watching this game.' : (room.seats[v.turn] && !room.seats[v.turn].connected ? 'They seem to be offline. The game waits for them to come back.' : 'Their move appears as soon as they make it.'); }
    const valid = takeValid(v.bank, sel);
    $('supply').innerHTML = `<h2 class="label">Supply${v.finalRound && !v.over ? ' · final round' : ` · round ${v.round}`}</h2>
      <p class="status">${esc(status)}</p><p class="hint">${esc(hint)}</p>
      <div class="supply">${ALL.map(k => {
        const n = sel.filter(x => x === k).length, can = act && k !== 'honey' && v.bank[k] > 0;
        return `<button type="button" class="tokbtn ${n ? 'sel' : ''}" data-tok="${k}" ${can ? '' : 'disabled'} aria-label="${EN[k]}, ${v.bank[k]} left${n ? `, ${n} selected` : ''}">
          <span class="tok t-${k}">${ico(k)}${n ? `<span class="badge">${n}</span>` : ''}</span><span class="tokn">${v.bank[k]}</span><span class="tokl">${k === 'moon' ? 'Moon' : EN[k]}</span></button>`; }).join('')}</div>
      ${stuck ? '<div class="actrow"><button type="button" class="btn primary" data-a="pass">Pass</button></div>' : act ? `<div class="actrow"><button type="button" class="btn primary" data-a="collect" ${valid ? '' : 'disabled'}>Collect${sel.length ? ` ${sel.length}` : ''}</button><button type="button" class="btn" data-a="clear" ${sel.length ? '' : 'disabled'}>Clear</button></div>` : ''}
      `;

    $('players').innerHTML = v.players.map((q, qi) => {
      const seat = room.seats[qi] || {};
      const isCur = qi === v.turn && !v.over, retMode = isCur && v.phase === 'return' && qi === you && !busy;
      const plants = EL.map(e => { const b = bonus(q, e); return `<div class="cell plant ${b ? 't-' + e : 'zero'}" title="${b} ${EN[e]} plants">${b ? ico(e) : ''}${b}</div>`; }).join('') + '<div></div>';
      const toks = ALL.map(k => { const n = q.tokens[k];
        if (retMode && n > 0) return `<button type="button" class="cell tcell t-${k}" data-ret="${k}" aria-label="Return one ${EN[k]}">${ico(k)}${n}</button>`;
        return `<div class="cell tcell ${n ? 't-' + k : 'zero'}" title="${n} ${EN[k]}">${n ? ico(k) : ''}${n}</div>`; }).join('');
      const canUse = isCur && qi === you && v.phase === 'act' && !busy;
      const cuttings = q.reserved.map((r, i) => {
        if (r.hidden) return `<span class="mini"><b>?</b>Blind ${TIER[r.tier].toLowerCase()}</span>`;
        const c = CAT[r.id];
        return `<button type="button" class="mini el-${c.el}" data-res="${i}" data-pl="${qi}">${plantSVG(c.name, 'plant mini-pic', grown)}<span class="bonus t-${c.el}" style="width:18px;height:18px;font-size:11px">${ico(c.el)}</span><b>${c.pts || ''}</b>${esc(c.name)}${r.blind ? ' (blind)' : ''}</button>`;
      }).join('');
      return `<section class="pl ${isCur ? 'cur' : ''}" data-seat="${qi}">
        <div class="pl-head"><span class="pl-name">${esc(nameOf(qi))}</span>${qi === you ? '<span class="tag">You</span>' : ''}${seat.bot ? '<span class="tag">Bot</span>' : ''}${!seat.bot && seat.connected === false ? '<span class="tag">Offline</span>' : ''}<span class="pl-pts">${points(q)} <small>/ ${WIN}</small></span></div>
        <div class="inv"><span class="rl">Plants</span>${plants}<span class="rl">Elements</span>${toks}</div>
        ${q.reserved.length ? `<div class="mini-row">${cuttings}</div>` : ''}
        <div class="pl-foot"><span>${q.cards.length} plant${q.cards.length === 1 ? '' : 's'}</span><span>${q.reserved.length}/3 cuttings</span><span>${ntok(q)}/10 elements</span>${q.nats.length ? `<span>Hosted ${q.nats.map(n => esc(NATS[n].name)).join(', ')}</span>` : ''}</div>
      </section>`;
    }).join('');

    $('log').innerHTML = v.log.slice(0, 14).map(e => `<li>${logText(e)}</li>`).join('');
    renderSheet();
  }

  const pin = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>';
  function loreHTML(c) {
    const l = PLANT_LORE[c.name]; if (!l) return '';
    return `<div class="lore"><p class="hab">${pin}<span><b>Grows wild:</b> ${esc(l[0])}</span></p><p>${esc(l[1])}</p></div>`;
  }
  const reqHTML = n => EL.filter(e => n.req[e]).map(e => `<span class="req t-${e}" title="${n.req[e]} ${EN[e]} plants">${ico(e)}${n.req[e]}</span>`).join('');

  function renderSheet() {
    const root = $('overlay');
    if (!sheet || !snap || !snap.view) { root.innerHTML = ''; return; }
    const v = V();
    let body = '';
    if (sheet.kind === 'card') {
      const p = v.players[v.turn], id = cardAt(sheet.f);
      if (!id || !canAct()) { sheet = null; root.innerHTML = ''; return; }
      const c0 = CAT[id];
      const c = CAT[id], aff = canAfford(p, c);
      const miss = EL.map(e => [e, Math.max(0, (c.cost[e] || 0) - bonus(p, e) - p.tokens[e])]).filter(x => x[1]);
      const missTxt = miss.length ? `Short ${miss.map(([e, n]) => `${n} ${EN[e]}`).join(', ')}${p.tokens.honey ? `; you have ${p.tokens.honey} honey` : ''}.` : '';
      const canRes = sheet.f.type === 'market' && p.reserved.length < 3;
      body = `<div class="big">${cardHTML(c, 'disabled tabindex="-1"')}<div style="display:flex;flex-direction:column;gap:6px;min-width:0">
          <h2>${esc(c.name)}</h2><p>${TIER[c.tier]} · ${c.pts} bloom · counts as 1 ${EN[c.el]} forever</p>
          ${aff ? '<p>You can cultivate this now.</p>' : `<p class="miss">${esc(missTxt)}</p>`}</div></div>${loreHTML(c0)}
        <div class="row"><button type="button" class="btn primary" data-s="buy" ${aff ? '' : 'disabled'}>Cultivate</button>
        ${sheet.f.type === 'market' ? `<button type="button" class="btn" data-s="reserve" ${canRes ? '' : 'disabled'}>Take a cutting${v.bank.honey ? ' (+1 honey)' : ''}</button>` : ''}
        <button type="button" class="btn" data-s="close">Cancel</button></div>`;
    } else if (sheet.kind === 'info') {
      const c = CAT[sheet.id];
      body = `<div class="big">${cardHTML(c, 'disabled tabindex="-1"')}<div style="display:flex;flex-direction:column;gap:6px;min-width:0">
          <h2>${esc(c.name)}</h2><p>${TIER[c.tier]} · ${c.pts} bloom · counts as 1 ${EN[c.el]} forever</p></div></div>${loreHTML(c)}
        <div class="row"><button type="button" class="btn" data-s="close">Close</button></div>`;
    } else if (sheet.kind === 'nat') {
      const n = NATS[sheet.id], i = +sheet.id.slice(1);
      body = `<div class="nat-big">${natPortrait(i)}<div><h2>${esc(n.name)}</h2><p class="nat-ep">${esc(n.ep)}</p></div></div>
        <p class="story">${esc(NAT_LORE[i] || '')}</p>
        <div class="lore"><p><b>Will stay with the first grower who has</b></p><div class="reqs">${reqHTML(n)}</div><p>plants of these colours, and brings them 3 bloom.</p></div>
        <div class="row"><button type="button" class="btn" data-s="close">Close</button></div>`;
    } else if (sheet.kind === 'tier') {
      body = `<h2>${TIER[sheet.tier]}s</h2><p class="story">${esc(TIER_LORE[sheet.tier])}</p><p>${v.deckCounts[sheet.tier]} left in the tray.</p>
        <div class="row"><button type="button" class="btn" data-s="close">Close</button></div>`;
    } else if (sheet.kind === 'deck') {
      body = `<h2>Blind ${TIER[sheet.tier].toLowerCase()} cutting</h2><p class="story">${esc(TIER_LORE[sheet.tier])}</p><p>Take the top ${TIER[sheet.tier].toLowerCase()} from the tray without seeing it${v.bank.honey ? ', and gain 1 honey' : ''}. Only you will see which plant it is.</p>
        <div class="row"><button type="button" class="btn primary" data-s="deck">Take cutting</button><button type="button" class="btn" data-s="close">Cancel</button></div>`;
    } else { root.innerHTML = ''; return; }
    root.innerHTML = `<div class="overlay" data-s="backdrop"><div class="sheet" role="dialog" aria-modal="true">${body}</div></div>`;
  }

  function toggleTok(k) {
    const v = V();
    if (v.bank[k] <= 0) return;
    if (sel.length === 2 && sel[0] === sel[1]) { sel = [k]; return; }
    if (sel.includes(k)) { sel = sel.length === 1 && v.bank[k] >= 4 ? [k, k] : sel.filter(x => x !== k); return; }
    if (sel.length < 3) sel.push(k);
  }

  // what just happened: elements go to whoever took them, a grown plant to its grower, and a naturalist moves in
  const moves = mover(el, { you: () => R().you, keep: ['[data-mk]', '.nat'], show(e, k, a) {
    const home = k.seat(e.p), me = e.p === R().you ? 'me' : '', grid = [2, 1, 0].flatMap(t => a.market[t]).filter(Boolean);
    const plant = c => `<span class="mini el-${c.el}">${plantSVG(c.name, 'plant mini-pic', grown)}</span>`;
    if (e.k === 'take') e.els.forEach((x, n) => k.fly(k.one(`[data-tok="${x}"]`), home, `<span class="cost t-${x}">${ico(x)}</span>`, { delay: n * 110, onLand: () => n || k.bump(home) }));
    else if (e.k === 'buy' || e.k === 'res') {
      const c = CAT[e.c], n = grid.indexOf(e.c); if (n >= 0) k.fly(k.was('[data-mk]', n), home, plant(c), { onLand: () => k.bump(home) });
      if (e.k === 'buy' && c.pts) k.float(home, `+${c.pts}`, { delay: 550, cls: me });
      if (e.h) k.fly(k.one('[data-tok="honey"]'), home, `<span class="cost t-honey">${ico('honey')}</span>`, { delay: 200 });
    } else if (e.k === 'resDeck') k.fly(k.one(`[data-deck="${e.t}"]`), home, k.bit('?'));
    else if (e.k === 'nat') { k.fly(k.was('.nat', a.nats.indexOf(e.n)), home, k.bit(natPortrait(+e.n.slice(1))), { delay: 500, ms: 900 }); k.float(home, '+3', { delay: 1300, cls: me }); }
  } });

  const TAPS = 'button,[data-s]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset;
    if (d.a === 'collect') { if (canAct() && takeValid(V().bank, sel)) send({ k: 'take', els: sel.slice() }); return; }
    if (d.a === 'pass') { if (canAct() && !canMove(V(), V().turn)) send({ k: 'pass' }); return; }
    if (d.a === 'clear') { sel = []; render(); return; }
    if (d.tok && canAct()) { toggleTok(d.tok); render(); return; }
    if (d.nat) { sheet = { kind: 'nat', id: d.nat }; renderSheet(); return; }
    if (d.mk && !canAct()) { const [tier, idx] = d.mk.split(',').map(Number); const id = V().market[tier][idx]; if (id) { sheet = { kind: 'info', id }; renderSheet(); } return; }
    if (d.mk && canAct()) { const [tier, idx] = d.mk.split(',').map(Number); sheet = { kind: 'card', f: { type: 'market', tier, idx } }; renderSheet(); return; }
    if (d.res !== undefined && !(canAct() && +d.pl === V().turn)) { const r = V().players[+d.pl].reserved[+d.res]; if (r && r.id) { sheet = { kind: 'info', id: r.id }; renderSheet(); } return; }
    if (d.res !== undefined && canAct()) { sheet = { kind: 'card', f: { type: 'reserve', idx: +d.res } }; renderSheet(); return; }
    if (d.deck !== undefined) { const tier = +d.deck, v = V(), p = v.players[v.turn]; sheet = { kind: canAct() && v.deckCounts[tier] && p.reserved.length < 3 ? 'deck' : 'tier', tier }; renderSheet(); return; }
    if (d.ret && mine() && V().phase === 'return' && !busy) { send({ k: 'return', el: d.ret }); return; }
    if (d.s) {
      if (d.s === 'backdrop' && e.target !== t) return;
      const f = sheet && sheet.f, tier = sheet && sheet.tier;
      if (d.s === 'backdrop' || d.s === 'close') { sheet = null; renderSheet(); }
      else if (d.s === 'buy') send({ k: 'buy', from: f });
      else if (d.s === 'reserve') send({ k: 'reserve', from: f });
      else if (d.s === 'deck') send({ k: 'reserve', from: { type: 'deck', tier } });
    }
  }
  function onKey(e) { if (e.key === 'Escape' && sheet) { sheet = null; renderSheet(); } }
  el.addEventListener('click', onClick);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  const unword = LOOK ? reword(el, LOOK) : null;
  return {
    detail: r => `${r.cards} plants`, // one line under each name in the results panel
    note: () => `Final bloom after ${V().round} rounds.`,
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    update(s) {
      const prevKey = snap && snap.view ? JSON.stringify([snap.view.turn, snap.view.phase, snap.view.log.length, snap.view.log[0]]) : '';
      const was = snap && snap.view; moves.before();
      snap = s; busy = false;
      const key = s.view ? JSON.stringify([s.view.turn, s.view.phase, s.view.log.length, s.view.log[0]]) : '';
      if (key !== prevKey && sheet && (sheet.kind === 'card' || sheet.kind === 'deck')) sheet = null;
      if (!mine()) sel = [];
      render(); moves.after(was, s.view);
    },
    turn: () => turnOf(snap && snap.view && mine(), V().round, 'Your turn', $('supply'), LOOK && swapper(LOOK)), // the turn moment (see room.js)
    error() { busy = false; render(); },
    destroy() { unkeys(); if (unword) unword(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('gh'); },
  };
}


/** Sound for a new journal entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'take': return ['collect', (e.els || []).length];
    case 'buy': return ['bloom'];
    case 'res': case 'resDeck': return ['cutting'];
    case 'nat': return ['naturalist'];
    case 'ret': return ['giveback'];
    case 'win': return ['bell'];
  }
  return null;
}
