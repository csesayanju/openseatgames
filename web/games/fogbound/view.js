// Fogbound board for the Open Seat Games website. Draws the archipelago and sends moves;
// the server decides what is legal and keeps the Smuggler's position secret.
import { PIECES_FB, SWIM, landmark } from './isles.js?v=mycy11ya';
import { panes } from '../panes.js?v=mycy11ya';
import { beside, sceneDefs, tiers, stage, grain, blob, sheet, put, keep, noise } from '../scenery.js?v=mycy11ya';
import { NODES, EDGES, NAMES, HARBOURS, ADJ, DROPS_TO_WIN, NIGHT_LENGTH, FAST_SAILS, SAIL, smugglerMoves, isOpenHarbour, boatsOf } from './engine.js?v=mycy11ya';
import { ROLE_LORE, ISLE_LORE } from './lore.js?v=mycy11ya';
import { BANGLA } from './bangla.js?v=mycy11ya';
import { DESI } from './desi.js?v=mycy11ya';
import { reword, swapper, wantsEnglish } from '../reword.js?v=mycy11ya';
import { keyboard } from '../keys.js?v=mycy11ya';
import { mover, turnOf } from '../moves.js?v=mycy11ya';
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BOAT_COLORS = ['#E4572E', '#2E86AB', '#D9A21B', '#8E5BC2', '#2FA36B'];

const RULES = `<details class="rules"><summary>How to play Fogbound</summary><ul>
  <li>One player is the <b>Smuggler</b>. Everyone else crews the <b>Harbour Patrol</b>'s four boats, shared out between them.</li>
  <li><b>Smuggler:</b> each turn, sail up to ${SAIL} lanes, never through a patrol boat. Twice a night you can make a fast sail of ${SAIL + 1} lanes. Land cargo at ${DROPS_TO_WIN} different harbours (anchors) to win. Landing cargo shows everyone where you are.</li>
  <li><b>Patrol:</b> on your turn, move each of your boats one lane, or leave it where it is. Sail onto the Smuggler's island to catch them. If the Smuggler can't move, they're trapped.</li>
  <li>After a patrol boat moves, it <b>hears oars</b> if the Smuggler is one lane away.</li>
  <li>The shaded islands are everywhere the Smuggler could be, worked out from what everyone has seen.</li>
  <li>If dawn breaks after ${NIGHT_LENGTH} smuggler moves, the Patrol wins.</li></ul></details>`;

/** The sea at night: cut waves one behind another, and a small island under every stop. P: where the stops are on this shape of map. */
const GROW = { '': ['pine', 'tree', 'pine'], desi: ['palm', 'palm', 'tree'], bangla: ['bush', 'palm', 'tree'] };
const seaArt = (look, tall, P) => keep(`fb${look}${tall}`, () => {
  const [X, Y, W, H] = tall ? [-44, 36, 724, 700] : [30, 26, 920, 606], grow = GROW[look] || GROW[''], at = NODES.map((_, i) => P(i));
  const isle = i => { const [x, y] = at[i], big = HARBOURS.includes(i) ? 1.2 : 1, side = i % 2 ? -1 : 1, [k, s] = landmark(look, i);
    return `<path class="fb-foam" d="${blob(x, y + 2, 44 * big, 31 * big, i + 3, 0.3, 9)}"/>` + sheet(blob(x, y + 2, 38 * big, 26 * big, i + 3, 0.34, 9), 'fb-sand', 1.5, 4) + sheet(blob(x, y, 30 * big, 19 * big, i + 40, 0.3, 9), 'fb-turf', 0, 1.5)
      + put(grow[i % 3], x - 23 * side * big, y + 1, 0.6) + put(k, x + 19 * side * big, y - 5, s * (big > 1 ? 1.1 : 1)); };
  // the emptiest patches of sea, one after another, each with something in it
  const swim = [], room = (x, y) => Math.min(...at.map(([a, b]) => Math.hypot(a - x, (b + 6 - y) * 1.25) - 28), ...EDGES.map(([a, b]) => beside(at[a], at[b], x, y) * 1.5), ...swim.map(q => Math.hypot(q[0] - x, q[1] - y) / 3.2), (x - X) * 0.9, (X + W - x) * 0.9, y - Y - 8, Y + H - y + 6);
  for (const k of SWIM[look] || SWIM['']) { let best = null; for (let x = X + 40; x < X + W - 40; x += 9) for (let y = Y + 40; y < Y + H - 24; y += 9) { const r = room(x, y); if (!best || r > best[2]) best = [x, y, r]; } if (best[2] > 24) swim.push([...best, k]); }
  const sea = swim.map(([x, y, r, k], i) => `<g class="fb-swim">${put(k, x, y + 8, Math.min(1.5, r / 30) * (i % 2 ? 1 : 1.05))}<path class="sc-wave" d="M${x - 34} ${y + 11}q5-5 10 0t10 0 10 0 10 0 10 0 10 0 8 0"/></g>`).join('');
  return `<svg x="${X}" y="${Y}" width="${W}" height="${H}" pointer-events="none">${tiers(W, H, tall ? 12 : 10, { amp: 7, len: 46, k: 3 })}${stage(W, H, tall ? 9 : 16, 11)}</svg><g pointer-events="none">${sea}</g>|<g pointer-events="none">${NODES.map((_, i) => i).sort((a, b) => at[a][1] - at[b][1]).map(isle).join('')}</g>`;
});
/** A bank of fog over an island where the smuggler could be: three sheets of torn paper, one behind another. */
const FOG = 'M-37 11a11 11 0 0 1 3-20 15 15 0 0 1 24-13 17 17 0 0 1 28 4 13 13 0 0 1 17 15 9 9 0 0 1-1 16q-8 5-16 0-9 6-18 0-9 6-19 0-10 5-18-2z';
const FOG_FRONT = 'M-42 17q-3-10 7-12 4-9 13-5 6-8 14-1 8-7 14 1 9-4 13 5 10 0 9 9 0 5-7 5-9 4-17 0-9 5-18 0-9 4-17 0-9 2-11-2z';
const fogBank = `<path class="fb-fogs" d="${FOG}" transform="translate(0 5)"/><path class="f1" d="${FOG}"/><path class="f2" d="${FOG_FRONT}"/><path class="fb-curl" d="M-20-14q5-7 12-2M4-17q6-4 10 2M-31 11q5-6 10 0t10 0M4 10q5-6 10 0t10 0"/>`;

export function mount(el, ctx) {
  el.classList.add('fb');
  // a look (Bangla or Desi): same board in that look's colours and words; Bangla shows English if this player chose it
  if (ctx.skin) el.classList.add(ctx.skin);
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null, unword = LOOK ? reword(el, LOOK) : null;
  el.innerHTML = `<div class="fb-board">
    <div class="fb-left"><section class="fb-pane fb-mapwrap">${sceneDefs(PIECES_FB)}<div data-r="map"></div></section>${(LOOK && LOOK.rules) || RULES}</div>
    <div class="fb-right">
      <section class="fb-pane" data-r="status"></section>
      <section class="fb-pane"><h2 class="fb-label">The night<span class="lore-tip"> · tap any island for its story</span></h2><div data-r="night"></div></section>
      <section class="fb-pane"><h2 class="fb-label">Ship's log</h2><ol class="fb-log" data-r="log"></ol></section>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  let snap = null, busy = false, sheet = null;
  let fast = false, dest = null, drop = true;          // smuggler's plan
  let plan = [], selBoat = 0;                          // patrol's plan (node per own boat)

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `Player ${i + 1}`);
  const you = () => R().you;
  const myRole = () => (you() >= 0 ? V().roles[you()] : null);
  const mine = () => { const v = V(); return v && !v.over && v.turn === you(); };
  const canAct = () => mine() && !busy;
  const boatColor = i => BOAT_COLORS[V().boats[i].owner % BOAT_COLORS.length];
  const send = move => { busy = true; sheet = null; ctx.send(move); render(); };

  function resetPlan() {
    const v = V();
    fast = false; dest = null; drop = true;
    plan = you() >= 0 ? boatsOf(v, you()).map(b => b.at) : [];
    selBoat = 0;
  }

  function targets() {
    const v = V();
    if (!canAct()) return [];
    if (v.phase === 'smuggler') return v.smuggler.at === null ? [] : smugglerMoves(v, v.smuggler.at, fast);
    const myB = boatsOf(v, you()), b = myB[selBoat];
    if (!b) return [];
    const others = new Set(v.boats.filter(x => x.owner !== you()).map(x => x.at));
    const planned = new Set(plan.filter((_, k) => k !== selBoat));
    return [b.at, ...ADJ[b.at]].filter(x => !others.has(x) && !planned.has(x));
  }

  function mapSVG() {
    const v = V(), fog = new Set(v.fog), tg = new Set(targets()), seeSm = v.smuggler.at !== null;
    const isSm = myRole() === 'smuggler';
    const portrait = el.clientWidth > 0 && el.clientWidth < 600;
    const P = i => (portrait ? [NODES[i][1], 14 + NODES[i][0] * 0.74] : NODES[i]);
    const myB = you() >= 0 && v.phase === 'patrol' && canAct() ? boatsOf(v, you()) : [];
    let s = `<svg viewBox="${portrait ? '-44 36 724 700' : '30 26 920 606'}" class="fb-map" role="group" aria-label="Archipelago map">`;
    const [water, isles] = seaArt(ctx.skin || '', portrait, P).split('|');
    s += water;
    s += EDGES.map(([a, b]) => `<line class="fb-lane" x1="${P(a)[0]}" y1="${P(a)[1]}" x2="${P(b)[0]}" y2="${P(b)[1]}"/>`).join('');
    s += isles;
    if (!v.over) s += [...fog].map(i => `<g class="fb-fog" transform="translate(${P(i)[0]} ${P(i)[1]}) scale(${i % 2 ? -1.12 : 1.12} 1.12)">${fogBank}</g>`).join('');
    // smuggler trail (only the smuggler, and everyone after the game)
    if (seeSm && v.smuggler.path && v.smuggler.path.length > 1) {
      s += `<polyline class="fb-trail" points="${v.smuggler.path.map(i => P(i).join(',')).join(' ')}"/>`;
    }
    // patrol plan arrows
    myB.forEach((b, k) => { if (plan[k] !== undefined && plan[k] !== b.at) s += `<line class="fb-plan" x1="${P(b.at)[0]}" y1="${P(b.at)[1]}" x2="${P(plan[k])[0]}" y2="${P(plan[k])[1]}" stroke="${boatColor(b.i)}"/>`; });
    if (dest !== null && v.phase === 'smuggler' && seeSm) s += `<line class="fb-plan" x1="${P(v.smuggler.at)[0]}" y1="${P(v.smuggler.at)[1]}" x2="${P(dest)[0]}" y2="${P(dest)[1]}" style="stroke:var(--smug)"/>`;
    // labels near the map's side edges hang inward so long names (in any look) are not cut off
    const [L, R] = portrait ? [-44, 680] : [30, 950], edge = x => (x > R - 70 ? 1 : x < L + 70 ? -1 : 0);
    NODES.forEach((_, i) => {
      const [x, y] = P(i);
      const harb = HARBOURS.includes(i), used = v.used.includes(i), t = tg.has(i);
      const label = `${NAMES[i]}${harb ? (used ? ', harbour, cargo landed' : ', harbour') : ''}${fog.has(i) ? ', the smuggler could be here' : ''}`;
      s += `<g class="fb-node ${t ? 'tgt' : ''} ${harb ? 'harb' : ''} ${used ? 'used' : ''} ${dest === i || (myB.length && plan[selBoat] === i && t) ? 'chosen' : ''}" data-isle="${i}" ${t ? `data-node="${i}" role="button" tabindex="0"` : ''} aria-label="${esc(label)}">
        ${t ? `<circle class="fb-hit" cx="${x}" cy="${y}" r="26"/>` : ''}
        <circle class="fb-isle" cx="${x}" cy="${y}" r="${harb ? 15 : 12}"/>
        ${harb ? `<path class="fb-anchor" transform="translate(${x - 8} ${y - 8}) scale(.667)" d="M12 2a3 3 0 0 1 1 5.8V10h3v2h-3v7.9c2.6-.4 4.7-2.3 5.4-4.9H16l3.5-4 3.5 4h-2.1C20 19.6 16.4 23 12 23S4 19.6 3.1 15H1l3.5-4L8 15H5.6c.7 2.6 2.8 4.5 5.4 4.9V12H8v-2h3V7.8A3 3 0 0 1 12 2zm0 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>` : ''}
        <text class="fb-name ${harb ? 'h' : ''}" x="${x + edge(x) * 14}" y="${y + (harb ? 32 : 28)}"${edge(x) ? ` style="text-anchor:${edge(x) > 0 ? 'end' : 'start'}"` : ''}>${esc(NAMES[i])}</text></g>`;
    });
    // boats
    v.boats.forEach((b, i) => {
      const [x, y] = P(b.at), heard = v.heard.includes(i), sel = myB.length && myB[selBoat] && myB[selBoat].i === i;
      const myBoat = myB.some(q => q.i === i);
      s += `<g class="fb-boat ${sel ? 'sel' : ''}" ${myBoat ? `data-boat="${i}" role="button" tabindex="0" aria-label="Your boat ${i + 1}"` : `aria-label="Patrol boat ${i + 1}"`} transform="translate(${x} ${y}) scale(${portrait ? 1.5 : 1.3})">
        ${heard ? '<circle class="fb-heard" r="30"/>' : ''}
        <path class="fb-halo" d="M-17 -3h34l-6 11h-22zM-1 -20v17h-11zM1 -22v19h10z"/><path d="M-17 -3h34l-6 11h-22z" fill="${boatColor(i)}"/><path d="M-1 -20v17h-11z" fill="${boatColor(i)}" opacity=".75"/><path d="M1 -22v19h10z" fill="${boatColor(i)}"/>
        <text class="fb-bn" y="5">${i + 1}</text></g>`;
    });
    if (seeSm) {
      const [x, y] = P(v.smuggler.at);
      s += `<g class="fb-smug" transform="translate(${x} ${y}) scale(${portrait ? 1.4 : 1.2})" aria-label="${isSm ? 'You' : 'The smuggler'}"><circle r="19" class="fb-smug-ring"/>
        <path d="M-15 4h30l-5 9h-20z"/><path d="M0 -19v21h-13z"/><path d="M2 -16v18h11z" opacity=".8"/></g>`;
    }
    return s + `<g transform="translate(${portrait ? '-44 36' : '30 26'})">${portrait ? grain(724, 700) : grain(920, 606)}</g></svg>`;
  }

  function logText(e) {
    const n = e.p !== undefined ? `<b>${esc(nameOf(e.p))}</b>` : '';
    switch (e.k) {
      case 'start': return `Night falls over the islands. ${n} is the smuggler, hidden in the fog.`;
      case 'sail': return `The smuggler slipped through the fog${e.fast ? ' on a fast sail' : ''}. (Move ${e.n})`;
      case 'drop': return `Cargo landed at <b>${esc(NAMES[e.at])}</b>! The smuggler was seen there${e.fast ? ' after a fast sail' : ''}.`;
      case 'patrol': return `${n} moved their boat${e.moved.length > 1 ? 's' : ''}. ${e.heard && e.heard.length ? `Boat ${e.heard.map(i => i + 1).join(' and ')} heard oars nearby!` : e.heard ? 'No oars heard.' : ''}`;
      case 'end': return e.w === 'smuggler' ? `The last cargo is ashore. The smuggler wins!` : e.r === 'caught' ? `The patrol caught the smuggler at <b>${esc(NAMES[e.at])}</b>!` : e.r === 'trapped' ? `The smuggler is boxed in at <b>${esc(NAMES[e.at])}</b>. The patrol wins!` : `Dawn breaks over ${esc(NAMES[e.at])}. The patrol wins!`;
      case 'pass': return `${n} passed.`;
    }
    return '';
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), me = you(), role = myRole(), act = canAct();
    $('map').innerHTML = mapSVG();

    const smName = nameOf(v.smuggler.seat);
    let status, hint, controls = '';
    if (v.over) {
      const smWon = v.winner === 'smuggler';
      status = role ? ((role === 'smuggler') === smWon ? 'You win' : 'You lose') : (smWon ? 'The smuggler wins' : 'The patrol wins');
      hint = (smWon ? `${smName} landed ${DROPS_TO_WIN} cargoes.` : v.reason === 'caught' ? `The patrol caught ${smName}.` : v.reason === 'trapped' ? `${smName} was trapped.` : `Dawn broke before ${smName} landed ${DROPS_TO_WIN} cargoes.`) + ' The dotted line shows the smuggler\'s route.';
      controls = ''; // the shared results panel has the scores and the rematch
    } else if (busy) { status = 'Sending your move…'; hint = 'One moment.'; }
    else if (mine() && v.phase === 'smuggler') {
      status = 'Your move, smuggler';
      const open = dest !== null && isOpenHarbour(v, dest);
      hint = dest === null ? `Tap a glowing island to sail there (up to ${fast ? SAIL + 1 : SAIL} lanes). Harbours with an anchor take your cargo.` : `Sail to ${NAMES[dest]}.`;
      controls = `<div class="fb-actrow">
          <button type="button" class="fb-btn ${fast ? 'on' : ''}" data-a="fast" ${v.smuggler.fast > 0 ? '' : 'disabled'} aria-pressed="${fast}">Fast sail · ${v.smuggler.fast} left</button></div>
        ${open ? `<label class="fb-check"><input type="checkbox" data-a="drop" ${drop ? 'checked' : ''}> Land cargo here. Everyone will see where you are.</label>` : ''}
        <div class="fb-actrow"><button type="button" class="fb-btn primary" data-a="sail" ${dest !== null ? '' : 'disabled'}>${dest === null ? 'Choose an island' : open && drop ? 'Sail and land cargo' : 'Sail'}</button>
          <button type="button" class="fb-btn" data-a="reset" ${dest !== null || fast ? '' : 'disabled'}>Reset</button></div>`;
    } else if (mine()) {
      const myB = boatsOf(v, me);
      status = 'Your patrol';
      hint = myB.length > 1 ? `Pick a boat, then tap where it goes (or tap its own island to hold). Boat ${myB[selBoat].i + 1} is selected.` : 'Tap where your boat goes, or tap its own island to hold position.';
      controls = `<div class="fb-boats">${myB.map((b, k) => `<button type="button" class="fb-bchip ${k === selBoat ? 'sel' : ''}" data-sb="${k}" style="--bc:${boatColor(b.i)}">Boat ${b.i + 1}: ${plan[k] === b.at ? 'hold' : 'to ' + esc(NAMES[plan[k]])}</button>`).join('')}</div>
        <div class="fb-actrow"><button type="button" class="fb-btn primary" data-a="patrol">Move ${myB.length > 1 ? 'boats' : 'boat'}</button><button type="button" class="fb-btn" data-a="reset">Reset</button></div>`;
    } else if (room.seats[v.turn] && room.seats[v.turn].bot) {
      status = v.phase === 'smuggler' ? `${nameOf(v.turn)} is slipping through the fog…` : `${nameOf(v.turn)} is steering the patrol…`;
      hint = role === 'smuggler' ? 'Stay out of reach of the boats.' : `The smuggler could be on ${v.fog.length} island${v.fog.length === 1 ? '' : 's'}.`;
    } else {
      status = `${nameOf(v.turn)}'s turn`;
      hint = me < 0 ? 'You are watching this game.' : (room.seats[v.turn] && !room.seats[v.turn].connected ? 'They seem to be offline. The game waits for them to come back.' : v.phase === 'smuggler' ? 'The smuggler is moving in secret.' : 'Their move appears as soon as they make it.');
    }
    const roleCard = role === 'smuggler' ? `<div class="fb-role smug">You are the <b>Smuggler</b>. Land ${DROPS_TO_WIN} cargoes before dawn without being caught. <button type="button" class="lore-link" data-a="role">Your story</button></div>`
      : role === 'patrol' ? `<div class="fb-role pat">You crew the <b>Patrol</b>: ${boatsOf(v, me).map(b => `<span class="fb-dot" style="background:${boatColor(b.i)}"></span>boat ${b.i + 1}`).join(', ')}. Catch the smuggler (${esc(smName)}). <button type="button" class="lore-link" data-a="role">Your story</button></div>` : '';
    $('status').innerHTML = `${roleCard}<p class="fb-status">${esc(status)}</p><p class="fb-hint">${esc(hint)}</p>${controls}`;

    const crews = [...new Set(v.boats.map(b => b.owner))];
    $('night').innerHTML = `<div class="fb-meters">
        <div><span class="fb-mk">Move</span><span class="fb-mv">${v.night}<small>/${NIGHT_LENGTH}</small></span></div>
        <div><span class="fb-mk">Cargo landed</span><span class="fb-mv">${v.drops}<small>/${DROPS_TO_WIN}</small></span></div>
        <div><span class="fb-mk">Fast sails</span><span class="fb-mv">${v.smuggler.fast}<small>/${FAST_SAILS}</small></span></div>
        <div><span class="fb-mk">Could be on</span><span class="fb-mv">${v.over ? '–' : v.fog.length}<small> island${v.fog.length === 1 && !v.over ? '' : 's'}</small></span></div></div>
      ${v.used.length ? `<p class="fb-hint">Landed at: ${v.used.map(h => esc(NAMES[h])).join(', ')}.</p>` : ''}
      <div class="fb-crew"><span data-seat="${v.smuggler.seat}"><span class="fb-dot smug"></span>${esc(smName)} (smuggler)${room.seats[v.smuggler.seat] && room.seats[v.smuggler.seat].bot ? ' · bot' : ''}</span>
        ${crews.map(o => `<span data-seat="${o}">${v.boats.map((b, i) => b.owner === o ? `<span class="fb-dot" style="background:${boatColor(i)}"></span>` : '').join('')}${esc(nameOf(o))}${o === me ? ' (you)' : ''}${room.seats[o] && room.seats[o].bot ? ' · bot' : ''}</span>`).join('')}</div>`;

    $('log').innerHTML = v.log.slice(0, 14).map(e => `<li>${logText(e)}</li>`).join('');
    renderSheet();
  }

  function renderSheet() {
    const root = $('overlay');
    if (!sheet || !snap || !snap.view) { root.innerHTML = ''; return; }
    const v = V(), smWon = v.winner === 'smuggler';
    const wrap = body => `<div class="fb-overlay" data-s="backdrop"><div class="fb-sheet" role="dialog" aria-modal="true">${body}
      <div class="fb-actrow"><button type="button" class="fb-btn" data-s="close">Close</button></div></div></div>`;
    if (sheet.kind === 'isle') {
      const i = sheet.i, harb = HARBOURS.includes(i), used = v.used.includes(i);
      const here = v.boats.map((b, k) => (b.at === i ? k + 1 : 0)).filter(Boolean);
      const facts = [harb ? (used ? 'Harbour: cargo has already landed here.' : 'Harbour: the smuggler can land cargo here.') : 'No harbour, so no cargo can land here.',
        here.length ? `Patrol boat ${here.join(' and ')} is here.` : '', !v.over && v.fog.includes(i) ? 'The smuggler could be here.' : ''].filter(Boolean);
      root.innerHTML = wrap(`<h2>${esc(NAMES[i])}</h2><div class="lore-box"><p>${esc(ISLE_LORE[i] || '')}</p></div>
        <p class="lore-rule">${facts.map(esc).join(' ')}</p>`);
      return;
    }
    if (sheet.kind === 'role') {
      const r = myRole();
      root.innerHTML = wrap(`<h2>${r === 'smuggler' ? 'The smuggler' : 'The Harbour Patrol'}</h2><p class="lore-story">${esc(ROLE_LORE[r] || '')}</p>`);
      return;
    }
    root.innerHTML = '';
  }

  function pickNode(i) {
    const v = V();
    if (!canAct() || !targets().includes(i)) return;
    if (v.phase === 'smuggler') { dest = i; drop = true; }
    else {
      plan[selBoat] = i;
      const n = boatsOf(v, you()).length;
      if (n > 1) selBoat = (selBoat + 1) % n;
    }
    render();
  }

  // what just happened: boats glide to where they went, and landed cargo shows where. The smuggler's own sail moves only on
  // the smuggler's map.
  const glide = (x, from) => {
    const m = x && from && x.animate && x.getScreenCTM(); if (!m) return;
    const r = x.getBoundingClientRect(), dx = (from.left + from.width / 2 - r.left - r.width / 2) / m.a, dy = (from.bottom - r.bottom) / m.d;
    if (Math.abs(dx) + Math.abs(dy) > 1) x.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0px,0px)' }], { duration: 900, easing: 'ease-in-out', composite: 'add' });
  };
  const moves = mover(el, { you, keep: ['.fb-boat', '.fb-smug'], show(e, k, a, b) {
    if (e.k === 'patrol') e.moved.forEach(i => { if (a.boats[i].at !== b.boats[i].at) glide(k.one('.fb-boat', i), k.was('.fb-boat', i)); });
    else if (e.k === 'sail' || e.k === 'drop') glide(k.one('.fb-smug'), k.was('.fb-smug'));
    if (e.k === 'drop') k.scraps(k.one(`[data-isle="${e.at}"]`), ['#E9B44C', '#8A5A34', '#FFF8E6'], { n: 10, spread: 42, up: 34, delay: 300 });
    else if (e.k === 'patrol' || e.k === 'sail') [...el.querySelectorAll('.fb-fog')].forEach(f => f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 }));
    else if (e.k === 'end' && e.r === 'caught') { k.jolt(k.one('.fb-map'), 4); k.scraps(k.one(`[data-isle="${e.at}"]`), ['#FFC857', '#FFF8E6', '#D1495B'], { n: 16, spread: 90, up: 60 }); }
    if (e.k === 'drop') k.float(k.one(`[data-isle="${e.at}"]`), `${b.drops}/${DROPS_TO_WIN}`, { delay: 800, cls: e.p === you() ? 'me' : '' });
  } });

  const TAPS = 'button,[data-node],[data-boat],[data-isle],[data-s],input[data-a]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset, v = V();
    if (d.a === 'role') { sheet = { kind: 'role' }; renderSheet(); return; }
    if (d.isle !== undefined && !(d.node !== undefined && canAct())) { sheet = { kind: 'isle', i: +d.isle }; renderSheet(); return; }
    if (d.s) { if (d.s === 'backdrop' && e.target !== t) return; sheet = null; renderSheet(); return; }
    if (!canAct()) return;
    if (d.node !== undefined) { pickNode(+d.node); return; }
    if (d.boat !== undefined) { const k = boatsOf(v, you()).findIndex(b => b.i === +d.boat); if (k >= 0) { selBoat = k; render(); } return; }
    if (d.sb !== undefined) { selBoat = +d.sb; render(); return; }
    if (d.a === 'fast') { fast = !fast; if (dest !== null && !smugglerMoves(v, v.smuggler.at, fast).includes(dest)) dest = null; render(); return; }
    if (d.a === 'drop') { drop = t.checked; render(); return; }
    if (d.a === 'reset') { resetPlan(); render(); return; }
    if (d.a === 'sail' && dest !== null) { send({ k: 'sail', to: dest, fast, drop: isOpenHarbour(v, dest) && drop }); return; }
    if (d.a === 'patrol') { send({ k: 'patrol', to: plan.slice() }); return; }
  }
  function onKey(e) {
    if (e.key === 'Escape' && sheet) { sheet = null; renderSheet(); return; }
  }
  let lastPortrait = null;
  function onResize() { const p = el.clientWidth < 600; if (p !== lastPortrait) { lastPortrait = p; render(); } }
  el.addEventListener('click', onClick);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);

  return {
    detail: r => (r.role === 'smuggler' ? 'Smuggler' : 'Patrol'), // one line under each name in the results panel
    note: () => `${V().drops} of ${DROPS_TO_WIN} cargoes landed in ${V().night} moves.`,
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    update(s) {
      const k = x => (x && x.view ? JSON.stringify([x.view.turn, x.view.phase, x.view.log.length, x.view.log[0]]) : '');
      const changed = k(s) !== k(snap);
      const was = snap && snap.view; moves.before();
      snap = s; busy = false;
      if (changed) resetPlan();
      render(); moves.after(was, s.view);
    },
    turn: () => turnOf(snap && snap.view && mine(), `${V().phase}${V().night}`, V().phase === 'smuggler' ? 'Your move, smuggler' : 'Your patrol', $('map'), LOOK && swapper(LOOK)), // the turn moment (see room.js)
    error() { busy = false; render(); },
    destroy() { unkeys(); if (unword) unword(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); el.innerHTML = ''; el.classList.remove('fb'); },
  };
}


/** Sound for a new ship's log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'sail': return ['oars', !!e.fast];
    case 'patrol': return [e.heard && e.heard.length ? 'heard' : 'patrol'];
    case 'drop': return ['cargo'];
    case 'end': return e.r === 'caught' ? ['caught'] : e.r === 'dawn' ? ['dawn'] : null;
  }
  return null;
}
