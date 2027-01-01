// Marchmoor board for the Open Seat Games website. Draws the server's view and sends moves; the server decides what is
// legal. The moor is one SVG (draw.js): tap a region, set how many troops, and confirm with the button under the map or a second tap.
import { panes } from '../panes.js?v=myctotmw';
import { REGIONS, PROVINCES, NEXT, ROUNDS, QUICK_ROUNDS, LAND, CROWN, CARDS, SAME, MIXED, HAND_MAX, PER_TROOP, MIN_TROOPS, BACK_TROOPS, FOLK, FOLK_TROOPS,
  actor, income, landOf, provincesOf, troopsOf, targets, joined, landings, setWorth, odds } from './engine.js?v=myctotmw';
import { moorSVG, markOf, esc, DEFS, MID, W, H } from './draw.js?v=myctotmw';
import { PROLOGUE, STORIES } from './lore.js?v=myctotmw';
import { DESI } from './desi.js?v=myctotmw';
import { BANGLA } from './bangla.js?v=myctotmw';
import { swapper, wantsEnglish } from '../reword.js?v=myctotmw';
import { keyboard } from '../keys.js?v=myctotmw';
import { mover, turnOf } from '../moves.js?v=myctotmw';
import { tableView } from '../tableview.js?v=myctotmw';

const s1 = n => (n === 1 ? '' : 's');

/** Every word on the board. Desi Tadka (Nagada) lives in desi.js and Bangla (তেপান্তর) in bangla.js, with the same keys;
 *  the rules never change. */
const CLASSIC = {
  title: 'Marchmoor', region: REGIONS.map(r => r.name), prov: PROVINCES.map(p => p.name), folk: 'the moorfolk', card: { drum: 'Drum', pipe: 'Pipes', flag: 'Banner', goose: 'Goose' },
  roundOf: (a, b) => `round ${a} of ${b}`, yourTurn: 'Your turn', turnOf: n => `${n}’s turn`, watching: 'You are watching this game.', waitHint: 'You can look round the map while you wait.', sending: 'Sending…', over: n => `${n} wins the moor`,
  how: { points: 'The last round is over and the land has been counted.', crown: `They started a turn with ${CROWN} regions or more.`, all: 'Nobody else has a region left.' },
  placeYou: n => `Place ${n} troop${s1(n)}`, placeHint: 'Tap one of your regions. One beside a neighbour does the most good.', mustSet: `You have ${HAND_MAX} cards or more: trade a set first.`, setFirst: 'You have a set of cards. Trade it now, before your troops are placed.',
  gain: (t, land, extra) => `${t} troops: ${t - extra} for ${land} region${s1(land)}${extra ? `, ${extra} for whole provinces` : ''}.`,
  fightYou: 'Attack, or end your turn', fightHint: 'Tap a neighbour’s region to attack it. Take at least one this turn and you get a card.', fightTook: 'You took a region, so a card is yours when the turn ends.', noFight: 'Nobody you can reach. Make a last march, or end your turn.',
  followYou: r => `${r} is yours`, followHint: r => `How many more troops march in from ${r}?`, moveYou: 'One last march', moveHint: 'Tap where the troops are, then where they go. It has to be joined by your own land, and it ends your turn.',
  backYou: 'You are back!', backHint: n => `Tap a marked region to land there with ${n} troops.`,
  mapH: 'The moor', label: (r, p, who, n) => `${r} in ${p}: ${who}, ${n} troop${s1(n)}`, zoom: 'Bigger map', unzoom: 'Whole map',
  verb: { place: 'Place troops', back: 'Come back here', from: 'March from here', to: 'March to here', attack: 'Attack', pick: 'Attack from here' },
  arrow: (a, na, b, nb) => `${a} (${na}) → ${b} (${nb})`, chance: p => `Chance to take it: about ${p}%`, again: 'Tap the same region again for one roll.', confirm: 'Tap it again, or use the button.', pickTarget: r => `From ${r}: now tap a neighbour.`, pickMove: r => `From ${r}: now tap where they go.`,
  btn: { place: (n, r) => `Place ${n} on ${r}`, back: r => `Land at ${r}`, once: 'One roll', all: 'Roll until it is decided', follow: n => (n ? `March ${n} more in` : 'Everyone else stays'), move: n => `March ${n} and end the turn`, last: 'Last march', attack: 'Back to attacking', end: 'End turn', cancel: 'Cancel', max: n => `All ${n}`, none: 'None', less: 'One fewer', more: 'One more' },
  troops: n => `${n} troop${s1(n)}`, count: 'How many troops',
  fight: (a, b, r) => `${a} against ${b} at ${r}`, lost: (n, k) => `${n} lost ${k}`, held: r => `${r} held.`, fell: r => `${r} was taken.`, dice: (n, xs) => `${n}’s dice: ${xs.join(', ')}`, rolls: n => (n > 1 ? `last of ${n} rolls` : ''),
  cardsH: n => `Your cards: ${n}`, noCards: 'None yet. Take at least one region in a turn and you get a card.', setsHint: `Three alike bring ${SAME} troops, one of each brings ${MIXED}. A goose goes with anything.`, setBtn: (xs, w) => `Trade ${xs.join(', ')} for ${w} troops`, setNow: 'Sets are traded at the start of your turn.', noSet: 'No set yet.',
  players: 'Players', bot: 'Bot', you: 'You', offline: 'Offline', acting: 'on turn', points: 'points', land: n => `${n} region${s1(n)}`, cards: n => `${n} card${s1(n)}`, next: n => `+${n} at the next count`,
  provH: 'Provinces', provHint: 'Hold a whole province for its extra points and troops. Tap one to find it on the map.', mine: (a, b) => `you have ${a} of ${b}`, heldBy: n => `held by ${n}`, open: 'nobody holds it', show: (p, b) => `Show ${p}, worth ${b} extra`,
  logH: 'News from the moor', storiesH: 'Moor stories', close: 'Close',
  log: {
    begin: n => `The heather is purple and the drums are out. ${n} goes first.`, turn: (n, t, p) => `${n}’s turn: ${p ? `${p} point${s1(p)} and ` : ''}${t} new troops.`, landless: n => `${n} has no land and comes back this turn.`, back: (n, r) => `${n} is back, at ${r}.`,
    set: (n, w) => `${n} traded three cards for ${w} troops.`, place: (n, k, r) => `${n} placed ${k} on ${r}.`, won: (n, r, q, la, ld) => `${n} took ${r} from ${q} (lost ${la}, beat ${ld}).`, held: (n, r, q, la, ld) => `${n} attacked ${r}, but ${q} held it (lost ${la}, beat ${ld}).`,
    out: (n, q, k) => `${q} has no land left. ${n} gets ${k ? `their ${k} card${s1(k)}` : 'no cards, there were none'}. ${q} will be back.`, move: (n, k, a, b) => `${n} marched ${k} from ${a} to ${b}.`, card: (n, c) => `${n} got a card${c ? `: ${c}` : ''}.`, count: xs => `The last count: ${xs}.`, over: (n, p) => `${n} wins with ${p} points!`,
  },
  detail: (l, p, t, crown) => [`${l} region${s1(l)}`, p ? `${p} province${s1(p)}` : '', `${t} troop${s1(t)}`, crown ? 'won the moor outright' : ''].filter(Boolean).join(' · '), note: n => `Most points after ${n} rounds win.`,
  prologue: PROLOGUE, stories: STORIES,
};
export const skinOf = skin => (skin === 'desi' ? DESI : skin === 'bangla' ? BANGLA : CLASSIC);

/* ---------- small pictures ---------- */
const DICE = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
export const die = (n, cls = '') => `<svg class="mm-die ${cls}" viewBox="-12 -12 24 24" aria-hidden="true"><rect x="-11" y="-11" width="22" height="22" rx="5"/>${DICE[n].map(([x, y]) => `<circle cx="${x * 5.5}" cy="${y * 5.5}" r="2.1"/>`).join('')}</svg>`;
/** The card pictures. The looks swap the names, not the shapes: a drum, a wind instrument, a flag and a bird. */
export const ICONS = `${DEFS}<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="mm-i-drum" viewBox="0 0 24 24"><path d="M3 9v8c0 2 4 4 9 4s9-2 9-4V9z" fill="#B5432E"/><ellipse cx="12" cy="9" rx="9" ry="3.8" fill="#F6E7C8" stroke="#5B2A1C" stroke-width="1.2"/><path d="M4 12l4 8 4-7.500 4 7.500 4-8" fill="none" stroke="#F6E7C8" stroke-width="1.3"/><path d="M5 2l6 6M19 2l-6 6" stroke="#5B2A1C" stroke-width="1.8" stroke-linecap="round"/></symbol>
  <symbol id="mm-i-pipe" viewBox="0 0 24 24"><path d="M2 20.500 15 7.500l2.500 2.500L4.500 22z" fill="#8A5A24"/><path d="M14 8l2-5 6 6-5 2z" fill="#D9A33B" stroke="#6B4410" stroke-width="1"/><g fill="#2A1A0A"><circle cx="8" cy="17" r="1"/><circle cx="10.500" cy="14.500" r="1"/><circle cx="13" cy="12" r="1"/></g></symbol>
  <symbol id="mm-i-flag" viewBox="0 0 24 24"><path d="M5 2v20" stroke="#5B3A1C" stroke-width="2.2" stroke-linecap="round"/><path d="M6 3.500h15l-4 5 4 5H6z" fill="#2C5E8F"/><circle cx="11" cy="8.500" r="2.300" fill="#F6E7C8"/></symbol>
  <symbol id="mm-i-goose" viewBox="0 0 24 24"><path d="M3 14q3 1 6-1l1-7q.5-4 4-4 2.500 0 3 2.500l3 1-3 1.200q-.5 2-1.500 3.800 4 1 4 5 0 5.500-7 5.500-8 0-9.500-7z" fill="#FFFFFF" stroke="#55606B" stroke-width="1.2" stroke-linejoin="round"/><path d="M17 4.500l3 1-3 1.200z" fill="#E08A1E"/><circle cx="14.800" cy="4.600" r=".9" fill="#1B2530"/><path d="M8 15q4 3 8 0" fill="none" stroke="#8E99A3" stroke-width="1.300"/><path d="M11 21v2M14 21v2" stroke="#E08A1E" stroke-width="1.500"/></symbol>
</svg>`;
export const cardPic = (c, cls = '') => `<svg class="ico ${cls}" aria-hidden="true"><use href="#mm-i-${c}"/></svg>`;

const list = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const roundsSay = R => Object.keys(R).map(n => `${R[n]} with ${n} players`);
const rules = S => `<details class="rules"><summary>How to play ${S.title}</summary><ul>
  <li><b>Goal:</b> have the most points after the last round: ${list(roundsSay(ROUNDS))}. A quick game has ${list(Object.values(QUICK_ROUNDS).map(String))} rounds.</li>
  <li><b>Points:</b> at the start of each of your turns, from the second round on, you get 1 point for every region you hold, and the extra points of every province you hold whole. After the last round everybody is counted once more.</li>
  <li><b>Winning at once:</b> start your turn with ${CROWN} of the ${LAND} regions, or be the only player with land.</li>
  <li><b>New troops:</b> 1 for every ${PER_TROOP} regions, at least ${MIN_TROOPS}, plus the extra of your whole provinces. Place them all on your own regions.</li>
  <li><b>Attack</b> any region that touches yours, or lies across a ferry. Crags can’t be crossed. You roll up to 3 dice, always leaving 1 troop at home, and the defender up to 2. The highest dice are compared, then the next highest: the lower one loses a troop, and the defender wins ties. The server rolls for both sides. Attack as often as you like, one roll at a time or until it is decided.</li>
  <li><b>Taking a region:</b> when the last defender is gone, at least the troops that rolled march in, and as many more as you like.</li>
  <li><b>Cards:</b> take at least one region in your turn and you get one card at the end of it. Before you place troops, trade three alike for ${SAME} troops or one of each for ${MIXED}. A goose goes with anything. With ${HAND_MAX} cards you must trade. The pack has ${CARDS.drum} of each kind and ${CARDS.goose} geese.</li>
  <li><b>Last march:</b> once, at the end, move troops from one region to another that is joined to it by your own land. Then your turn is over.</li>
  <li><b>Nobody is ever out.</b> Take somebody’s last region and you get their cards. On their next turn they come back with ${BACK_TROOPS} troops, on a region with the fewest troops on the map.</li>
  <li><b>The moorfolk</b> hold the land nobody was dealt, ${FOLK_TROOPS} troops in each region. They defend it, but never attack.</li>
  <li><b>Ties</b> go to more regions, then more troops. Because some seats have a harder start, some players begin with a few extra troops.</li></ul></details>`;

export function mount(el, ctx) {
  el.classList.add('mm'); if (ctx.skin) el.classList.add(ctx.skin);
  // Bangla: the Bengali board, unless this player chose English (then the classic board in the Bangla colours)
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null;
  const S = LOOK || CLASSIC;
  el.innerHTML = `${ICONS}<div class="mm-board">
    <div class="mm-left">
      <section class="mm-pane" data-r="status"></section>
      <section class="mm-pane" data-r="cards" hidden></section>
      <section class="mm-pane mm-moor"><div class="mm-map" data-r="map"></div><button type="button" class="mm-btn mm-zoom" data-a="zoom" data-r="zoom"></button><div data-r="act" class="mm-act"></div><div data-r="fight" class="mm-fight" hidden></div></section>
    </div>
    <div class="mm-right">
      <section class="mm-pane"><h2 class="mm-label">${S.players}</h2><div data-r="players"></div></section>
      <section class="mm-pane"><h2 class="mm-label">${S.provH}</h2><div data-r="provs"></div><p class="mm-hint">${S.provHint}</p></section>
      <section class="mm-pane"><h2 class="mm-label">${S.logH}</h2><ol class="mm-log" data-r="log"></ol></section>
      <section class="mm-pane"><h2 class="mm-label">${S.storiesH}</h2><div data-r="stories"></div></section>
      ${S.rules || rules(S)}
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  // sel, to: the regions picked; num: how many troops (null: as many as can go); march: choosing the last march; show: a province lit up
  let snap = null, busy = false, sel = -1, to = -1, num = null, march = false, show = -1, zoom = false, lore = null, onTable = null, table = null;

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (i === FOLK ? S.folk : R().seats[i] ? R().seats[i].name : `${i + 1}`), names = () => V().players.map((_, i) => nameOf(i));
  const you = () => (R().you >= 0 ? R().you : -1);
  const mine = () => !!snap.view && !V().over && !busy && you() >= 0 && actor(V()) === you();
  const reset = () => { sel = -1; to = -1; num = null; march = false; };
  const send = (move, keep = false) => { busy = true; if (!keep) reset(); ctx.send(move); render(); };
  const token = i => `<span class="mm-tok c${i}" aria-hidden="true">${esc(markOf(names(), i))}</span>`;
  const place = r => S.region[r];

  /** The regions a tap can pick now. */
  function taps() {
    const v = V(), i = you(); if (!mine()) return [];
    if (v.phase === 'back') return landings(v);
    if (v.phase === 'place') return v.players[i].cards.length >= HAND_MAX ? [] : landOf(v, i);
    if (v.phase !== 'attack') return [];
    if (march) { const from = landOf(v, i).filter(r => v.n[r] > 1 && joined(v, r).length); return sel < 0 ? from : [...new Set([sel, ...joined(v, sel)])]; }
    const from = landOf(v, i).filter(r => targets(v, r).length);
    return [...new Set([...from, ...from.flatMap(r => targets(v, r))])];
  }
  /** The most troops the move being chosen can take. */
  const most = () => { const v = V(); return v.phase === 'place' ? v.left : v.phase === 'follow' ? v.n[v.follow.from] - 1 : march && sel >= 0 ? v.n[sel] - 1 : 0; };
  const count = () => (num === null ? most() : Math.max(v0(), Math.min(num, most()))), v0 = () => (V().phase === 'follow' ? 0 : 1);
  /** The move the button would make, or null while something is still missing. */
  function chosen(all = false) {
    const v = V(); if (!mine()) return null;
    if (v.phase === 'follow') return { k: 'follow', n: count() };
    if (v.phase === 'back') return sel >= 0 ? { k: 'back', r: sel } : null;
    if (v.phase === 'place') return sel >= 0 ? { k: 'place', r: sel, n: count() } : null;
    if (sel < 0 || to < 0) return null;
    return march ? { k: 'move', from: sel, to, n: count() } : { k: 'attack', from: sel, to, all };
  }

  /** A tap on a region: pick it, or play it when it was picked already. */
  function pick(r) {
    const v = V(), i = you(); if (!taps().includes(r)) return;
    if (v.phase === 'back' || v.phase === 'place') { if (sel === r) send(chosen()); else { sel = r; num = null; render(); } return; }
    if (march) {
      if (r === sel) { sel = -1; to = -1; } else if (sel < 0) sel = r; else if (r === to) { send(chosen()); return; } else to = r;
      num = null; render(); return;
    }
    if (v.own[r] === i) { sel = sel === r ? -1 : r; to = -1; render(); return; }
    if (r === to && sel >= 0) { send(chosen(), true); return; }
    // a neighbour: from the region picked, or from the strongest one beside it
    if (sel < 0 || !targets(v, sel).includes(r)) sel = NEXT[r].filter(j => v.own[j] === i && v.n[j] > 1).sort((a, b) => v.n[b] - v.n[a])[0];
    to = r; render();
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), i = you(), me = i >= 0 ? v.players[i] : null, my = mine(), can = taps();
    if (sel >= 0 && my && v.phase !== 'follow' && !can.includes(sel)) { sel = -1; to = -1; } if (to >= 0 && my && !can.includes(to)) to = -1;

    // status
    let status, hint = '';
    const hasSet = my && v.phase === 'place' && setsOf(me.cards).length;
    if (v.over) { status = S.over(esc(nameOf(v.winner))); hint = S.how[v.how]; }
    else if (busy) status = S.sending;
    else if (!my) { status = S.turnOf(esc(nameOf(v.turn))); hint = i < 0 ? S.watching : S.waitHint; }
    else if (v.phase === 'back') { status = S.backYou; hint = S.backHint(BACK_TROOPS); }
    else if (v.phase === 'place') { status = S.placeYou(v.left); hint = me.cards.length >= HAND_MAX ? S.mustSet : `${v.gain ? `${S.gain(v.gain.troops, v.gain.land, v.gain.extra)} ` : ''}${hasSet ? S.setFirst : S.placeHint}`; }
    else if (v.phase === 'follow') { status = S.followYou(place(v.follow.to)); hint = S.followHint(place(v.follow.from)); }
    else if (march) { status = S.moveYou; hint = S.moveHint; }
    else { status = S.fightYou; hint = can.length ? (v.took ? S.fightTook : S.fightHint) : S.noFight; }
    const f = v.fight, side = (p, xs, lost, cls) => `<span class="mm-side"><span class="mm-who">${p === FOLK ? '' : token(p)}<b>${esc(nameOf(p))}</b></span><span role="img" aria-label="${esc(S.dice(nameOf(p), xs))}">${xs.map(n => die(n, cls)).join('')}</span><span class="mm-hint">${S.lost('', lost).trim()}</span></span>`;
    $('status').innerHTML = `<h2 class="mm-label"><button type="button" class="lore-btn" data-lore="p">${esc(S.title)}</button> · ${S.roundOf(v.round, v.rounds)}</h2>
      <p class="mm-status">${status}</p>${hint ? `<p class="mm-hint">${hint}</p>` : ''}`;
    // the last roll stays under the map, where the tapping happens
    $('fight').hidden = !f || v.over; $('fight').innerHTML = f && !v.over ? `<p class="mm-hint"><b>${S.fight(esc(nameOf(f.p)), esc(nameOf(f.q)), place(f.to))}</b> ${f.won ? S.fell(place(f.to)) : S.held(place(f.to))}${f.rolls > 1 ? ` <span>(${S.rolls(f.rolls)})</span>` : ''}</p><div class="mm-roll">${side(f.p, f.a, f.la, 'att')}${side(f.q, f.d, f.ld, 'def')}</div>` : '';

    // your cards
    $('cards').hidden = !me || v.over; $('cards').innerHTML = me && !v.over ? cardsHTML(me, my) : '';

    // the moor
    const verb = r => (v.phase === 'back' ? S.verb.back : v.phase === 'place' ? S.verb.place : march ? (sel < 0 || r === sel ? S.verb.from : S.verb.to) : v.own[r] === i ? S.verb.pick : S.verb.attack);
    let light = null;
    if (show >= 0) light = PROVINCES[show].land; else if (my && v.phase === 'follow') light = [v.follow.from, v.follow.to]; else if (sel >= 0 && my && v.phase === 'attack') light = march ? can : [sel, ...targets(v, sel)];
    const map = $('map'), was = [map.scrollLeft, map.scrollTop];
    map.classList.toggle('big', zoom);
    map.innerHTML = moorSVG(v, { S, look: ctx.skin || '', names: names(), can, verb, sel: my && v.phase === 'follow' ? v.follow.from : sel, to: my && v.phase === 'follow' ? v.follow.to : to, light, hot: f && !my ? f.to : -1 });
    if (zoom) { map.scrollLeft = was[0]; map.scrollTop = was[1]; }
    onTable = { v, names: names(), marks: names().map((_, k) => markOf(names(), k)), me: i, words: { region: S.region, prov: S.prov }, can, sel: my && v.phase === 'follow' ? v.follow.from : sel, to: my && v.phase === 'follow' ? v.follow.to : to, light, hot: f && !my && !v.over ? f.to : -1 }; if (table) table.draw();
    $('zoom').textContent = zoom ? S.unzoom : S.zoom; $('zoom').setAttribute('aria-pressed', String(zoom));
    renderAct(can);

    // the players, in turn order
    $('players').innerHTML = v.players.map((_, k) => (v.first + k) % v.players.length).map(k => {
      const x = v.players[k], seat = R().seats[k] || {}, g = income(v, k), on = !v.over && v.turn === k, held = provincesOf(v, k);
      return `<div data-seat="${k}" class="mm-pl ${on ? 'cur' : ''}">${token(k)}
        <div class="mm-plm"><div class="mm-plh"><span class="mm-pln">${esc(nameOf(k))}</span>${k === i ? `<span class="mm-tag">${S.you}</span>` : ''}${seat.bot ? `<span class="mm-tag">${S.bot}</span>` : ''}${!seat.bot && seat.connected === false ? `<span class="mm-tag">${S.offline}</span>` : ''}${on ? `<span class="st">${S.acting}</span>` : ''}</div>
        <div class="mm-plf"><span>${S.land(g.land)}</span><span>${S.troops(troopsOf(v, k))}</span><span>${S.cards(x.hand)}</span></div>
        <div class="mm-plf">${held.map(p => `<b>${S.prov[p]}</b>`).join('')}${v.over ? '' : `<span>${S.next(g.points)}</span>`}</div></div>
        <span class="mm-plb"><b>${x.points}</b><small>${S.points}</small></span></div>`;
    }).join('');
    $('provs').innerHTML = PROVINCES.map((p, k) => {
      const o = v.own[p.land[0]], whole = o !== FOLK && p.land.every(r => v.own[r] === o), have = p.land.filter(r => v.own[r] === i).length;
      return `<button type="button" class="mm-prov ${show === k ? 'on' : ''}" data-p="${k}" aria-pressed="${show === k}" aria-label="${esc(`${S.show(S.prov[k], p.bonus)}. ${whole ? S.heldBy(nameOf(o)) : i >= 0 ? S.mine(have, p.land.length) : S.open}`)}"><b>+${p.bonus}</b><span>${S.prov[k]}</span><span class="who">${whole ? `${token(o)} ${esc(nameOf(o))}` : i >= 0 ? `${have}/${p.land.length}` : ''}</span></button>`;
    }).join('');
    $('log').innerHTML = v.log.slice(0, 24).map(e => `<li>${logText(e)}</li>`).join('');
    $('stories').innerHTML = `<div class="mm-row">${S.stories.map((x, k) => `<button type="button" class="mm-btn" data-lore="${k}">${esc(x[0])}</button>`).join('')}</div>`;
    renderSheet();
  }

  /** Under the map: how many troops, and the buttons for what was picked. */
  function renderAct(can) {
    const v = V(), i = you(); let h = '';
    const say = (a, b = '') => `<p class="mm-hint" aria-live="polite">${a ? `<b>${a}</b>` : ''}${a && b ? ' · ' : ''}${b}</p>`;
    const btn = (a, text, go = false, extra = '') => `<button type="button" class="mm-btn ${go ? 'go' : ''}" data-a="${a}" ${extra}>${text}</button>`;
    const step = lo => { const n = count(), m = most(); return m > lo ? `<div class="mm-step" role="group" aria-label="${esc(S.count)}">${btn('less', '−', false, `aria-label="${esc(S.btn.less)}" ${n <= lo ? 'disabled' : ''}`)}<output>${n}</output>${btn('more', '+', false, `aria-label="${esc(S.btn.more)}" ${n >= m ? 'disabled' : ''}`)}${lo === 0 ? btn('none', S.btn.none, false, n === 0 ? 'disabled' : '') : ''}${btn('max', S.btn.max(m), false, n === m ? 'disabled' : '')}</div>` : ''; };
    if (mine()) {
      if (v.phase === 'back') h = sel < 0 ? '' : say(place(sel), S.confirm) + btn('ok', S.btn.back(place(sel)), true);
      else if (v.phase === 'place') h = !can.length ? '' : sel < 0 ? say('', S.placeHint) : say(place(sel), S.confirm) + step(1) + btn('ok', S.btn.place(count(), place(sel)), true);
      else if (v.phase === 'follow') h = say(S.arrow(place(v.follow.from), v.n[v.follow.from] - count(), place(v.follow.to), v.n[v.follow.to] + count())) + step(0) + btn('ok', S.btn.follow(count()), true);
      else {
        if (march) h = sel < 0 ? '' : to < 0 ? say('', S.pickMove(place(sel))) : say(S.arrow(place(sel), v.n[sel] - count(), place(to), v.n[to] + count()), S.confirm) + step(1) + btn('ok', S.btn.move(count()), true);
        else if (sel >= 0 && to >= 0) h = say(S.arrow(place(sel), v.n[sel], place(to), v.n[to]), `${S.chance(Math.round(odds(v.n[sel] - 1, v.n[to]).p * 100))}. ${S.again}`) + `<div class="mm-row">${btn('ok', S.btn.once)}${btn('all', S.btn.all, true)}</div>`;
        else if (sel >= 0) h = say('', S.pickTarget(place(sel)));
        const canMarch = landOf(v, i).some(r => v.n[r] > 1 && joined(v, r).length);
        h += `<div class="mm-row">${march ? btn('attack', S.btn.attack) : btn('march', S.btn.last, false, canMarch ? '' : 'disabled')}${btn('end', S.btn.end)}</div>`;
      }
    }
    $('act').innerHTML = h;
  }

  /** The different sets in a hand: [{ c, w }], best first. */
  function setsOf(hand) {
    const seen = new Map();
    for (let a = 0; a < hand.length; a++) for (let b = a + 1; b < hand.length; b++) for (let c = b + 1; c < hand.length; c++) { const x = [hand[a], hand[b], hand[c]].sort(), w = setWorth(x); if (w) seen.set(x.join(), { c: x, w }); }
    return [...seen.values()].sort((a, b) => b.w - a.w || a.c.filter(x => x === 'goose').length - b.c.filter(x => x === 'goose').length).slice(0, 4);
  }
  function cardsHTML(me, my) {
    const sets = setsOf(me.cards), now = my && V().phase === 'place';
    return `<h2 class="mm-label">${S.cardsH(me.cards.length)}</h2>${me.cards.length ? `<div class="mm-cards">${me.cards.map(c => `<span class="mm-card">${cardPic(c)}<span>${S.card[c]}</span></span>`).join('')}</div>` : `<p class="mm-hint">${S.noCards}</p>`}
      ${sets.length && now ? `<div class="mm-row">${sets.map((x, k) => `<button type="button" class="mm-btn mm-set ${k ? '' : 'go'}" data-set="${x.c.join()}" aria-label="${esc(S.setBtn(x.c.map(c => S.card[c]), x.w))}">${x.c.map(c => cardPic(c)).join('')}<span>→ ${S.troops(x.w)}</span></button>`).join('')}</div>` : ''}
      ${me.cards.length ? `<p class="mm-hint">${sets.length ? (now ? '' : `${S.setNow} `) : `${S.noSet} `}${S.setsHint}</p>` : ''}`;
  }

  function logText(e) {
    const b = i => `<b>${esc(nameOf(i))}</b>`, L = S.log, r = place(e.r), t = place(e.to);
    switch (e.k) {
      case 'begin': case 'landless': return L[e.k](b(e.p));
      case 'turn': return L.turn(b(e.p), e.n, e.pts);
      case 'back': return L.back(b(e.p), r);
      case 'set': return L.set(b(e.p), e.n);
      case 'place': return L.place(b(e.p), e.n, r);
      case 'fight': return (e.won ? L.won : L.held)(b(e.p), t, b(e.q), e.la, e.ld);
      case 'out': return L.out(b(e.p), b(e.q), e.n);
      case 'move': return L.move(b(e.p), e.n, r, t);
      case 'card': return L.card(b(e.p), e.c ? S.card[e.c] : '');
      case 'count': return L.count(e.pts.map((x, i) => `${b(i)} +${x}`).join(', '));
      case 'over': return L.over(b(e.p), e.n);
    }
    return '';
  }

  function renderSheet() {
    const root = $('overlay');
    if (lore === null) { root.innerHTML = ''; return; }
    const [title, tale] = lore === 'p' ? [S.title, S.prologue] : S.stories[lore];
    root.innerHTML = `<div class="mm-overlay" data-s="backdrop"><div class="mm-sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2>
      <div class="lore-box"><p>${esc(tale)}</p></div><div class="mm-row"><button type="button" class="mm-btn" data-s="close">${S.close}</button></div></div></div>`;
  }

  // what just happened: troops arrive and march, both sides see what a fight cost, and cards and points go to their owner
  const moves = mover(el, { you, show(e, k) {
    const cls = i => (i === you() ? 'me' : ''), home = i => k.seat(i), at = r => (table && table.on && table.box((MID[r][0] - W / 2) * 0.095, 2.5, (MID[r][1] - H / 2) * 0.095)) || k.one(`[data-at="${r}"]`), walk = !(table && table.on); // on the 3D table the troops walk there themselves
    if (e.k === 'turn') { if (e.pts) k.float(home(e.p), `+${e.pts}`, { cls: cls(e.p) }); }
    else if (e.k === 'place') { if (walk) k.fly(e.p === you() ? k.one('.mm-act') : home(e.p), at(e.r), token(e.p)); k.float(at(e.r), `+${e.n}`, { delay: 600, cls: cls(e.p) }); }
    else if (e.k === 'fight') { k.scraps(at(e.to), ['#FFF6E0', '#4F6B3E', '#7A3E8C', '#C8A45A'], { n: 10, spread: 48, up: 28, delay: 420 }); if (e.won) { const f = el.querySelectorAll('.mm-flag')[e.to]; if (f && f.animate) f.animate([{ transform: 'translateY(-26px) rotate(-7deg)' }, { transform: 'translateY(0) rotate(4deg)', offset: 0.6 }, { transform: 'none' }], { duration: 520, delay: 480, easing: 'ease-out', fill: 'backwards' }); } k.fly(at(e.r), at(e.to), token(e.p)); if (e.la) k.float(at(e.r), `−${e.la}`, { delay: 500, cls: cls(e.p) }); if (e.ld) k.float(at(e.to), `−${e.ld}`, { delay: 700, cls: cls(e.q) }); }
    else if (e.k === 'move') { if (walk) k.fly(at(e.r), at(e.to), token(e.p)); k.float(at(e.to), `+${e.n}`, { delay: 700, cls: cls(e.p) }); }
    else if (e.k === 'back') k.fly(home(e.p), at(e.r), token(e.p));
    else if (e.k === 'card') k.fly(k.one('.mm-map'), e.p === you() ? k.one('.mm-cards') : home(e.p), e.c && e.p === you() ? k.bit(cardPic(e.c)) : k.bit('+1'));
    else if (e.k === 'set') k.float(k.one('.mm-act') || home(e.p), `+${e.n}`, { cls: cls(e.p) });
    else if (e.k === 'count') e.pts.forEach((n, i) => k.float(home(i), `+${n}`, { cls: cls(i) }));
  } });
  const TAPS = 'button,[data-s],[data-g]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset;
    if (d.lore !== undefined) { lore = d.lore === 'p' ? 'p' : +d.lore; renderSheet(); const b = $('overlay').querySelector('button'); if (b) b.focus(); return; }
    if (d.s) { if (d.s === 'close' || e.target === t) { lore = null; renderSheet(); } return; }
    if (d.p !== undefined) { show = show === +d.p ? -1 : +d.p; render(); return; }
    if (d.a === 'zoom') { zoom = !zoom; render(); if (zoom && sel >= 0) { const m = $('map'); m.scrollLeft = (m.scrollWidth - m.clientWidth) / 2; } return; }
    if (!mine()) return;
    show = -1;
    if (d.g !== undefined) { pick(+d.g); return; }
    if (d.set) { send({ k: 'set', c: d.set.split(',') }); return; }
    switch (d.a) {
      case 'ok': case 'all': { const m = chosen(d.a === 'all'); if (m) send(m, m.k === 'attack'); return; }
      case 'end': send({ k: 'end' }); return;
      case 'march': case 'attack': reset(); march = d.a === 'march'; break;
      case 'less': num = count() - 1; break;
      case 'more': num = count() + 1; break;
      case 'none': num = 0; break;
      case 'max': num = null; break;
      default: return;
    }
    render();
  }
  const onKey = e => { if (e.key !== 'Escape') return; if (lore !== null) { lore = null; renderSheet(); } else if (sel >= 0 || march || show >= 0) { reset(); show = -1; if (snap) render(); } };
  el.addEventListener('click', onClick);
  if (ctx.table) table = tableView(el, { pane: '.mm-moor', skin: LOOK ? ctx.skin : '', load: () => import('./table.js?v=myctotmw'), state: () => onTable && { ...onTable, focus: +(el.querySelector('.mm-reg:focus-visible')?.dataset.at ?? -1) }, tap(r) { if (mine()) { show = -1; pick(r); } } });
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    update(s) {
      const a = snap && snap.view, b = s.view, was = a && a.phase === 'follow' ? a.follow.to : -1;
      moves.before(); snap = s; busy = false;
      if (!a || !b || a.turns !== b.turns || a.phase !== b.phase || a.over !== b.over || a.left !== b.left) {
        reset();
        // march on from the region just taken
        if (b && b.phase === 'attack' && mine() && a) { const r = was >= 0 ? was : b.fight && b.fight.won && b.turns === a.turns ? b.fight.to : -1; if (r >= 0 && targets(b, r).length) sel = r; }
      } else if (to >= 0 && b.own[to] === you()) { sel = targets(b, to).length ? to : -1; to = -1; }
      render(); moves.after(a, b);
    },
    turn: () => turnOf(snap && mine(), V().turns, S.yourTurn, $('status')), // the turn moment (see room.js)
    error() { busy = false; render(); },
    detail: r => S.detail(r.land, r.provinces, r.troops, r.crown), // one line under each name in the results panel
    note: () => S.note(V().rounds),
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    destroy() { if (table) table.destroy(); unkeys(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('mm'); },
  };
}

/** Sound for a new log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'fight': return [e.won ? 'score' : 'deal'];
    case 'place': return ['work'];
    case 'set': return ['reveal'];
    case 'card': return ['card'];
    case 'move': return ['drift'];
    case 'back': return ['gust'];
    case 'out': return ['news'];
    case 'count': return ['bell'];
  }
  return null;
}
