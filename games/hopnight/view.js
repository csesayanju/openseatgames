// Hopnight board for the Open Seat Games website. Draws the server's view and sends picks; the server decides
// what is legal. Everyone picks at once (see engine.js), so the board shows only your own pick until the reveal.
import { panes } from '../panes.js?v=myctotmw';
import { STALLS, FIRST, LONE, WAIT, STALL_NAME, hourOf, hourNow, actors } from './engine.js?v=myctotmw';
import { PROLOGUE, STALL_LORE } from './lore.js?v=myctotmw';
import { DESI } from './desi.js?v=myctotmw';
import { BANGLA } from './bangla.js?v=myctotmw';
import { swapper, wantsEnglish } from '../reword.js?v=myctotmw';
import { keyboard } from '../keys.js?v=myctotmw';
import { sceneDefs, traveller } from '../scenery.js?v=myctotmw';
import { still, fly, float, bump } from '../motion.js?v=myctotmw';
import { SHAPES, FAIR, landSVG, fairSVG, spot } from './map.js?v=myctotmw';

const join = (xs, and = 'and') => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${and} ${xs[xs.length - 1]}`);
const s1 = n => (n === 1 ? '' : 's');
const ampm = h => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;

/** Every word on the board. Desi Tadka (Dussehra Mela) lives in desi.js, Bangla (ঠাকুর দেখা) in bangla.js, with the same
 *  keys; the rules never change. */
const CLASSIC = {
  title: 'Hopnight', stall: STALL_NAME, icon: ['wheel', 'carousel', 'stage', 'food', 'fortune', 'fireworks'],
  hour: ampm, hourOf: (r, n) => `Hour ${r} of ${n}`, lastHour: 'Last hour',
  fairH: 'Open this hour', closedNow: names => `Closed this hour: ${names}`, stampsH: 'Your stamps', loreTip: '· tap one for its story',
  visitors: 'Visitors', logH: 'Fair log', lastH: h => `Where everyone went at ${h}`,
  points: 'points', close: 'Close', first: `+${FIRST} first visit`, yourPick: 'Your pick', yourSign: 'Your sign',
  here: 'Already here:', signsHere: 'Signs:', nobody: 'Nobody came',
  pick: 'Pick a stall', pickHint: `Its points are split among everyone who goes there. Alone? +${LONE}.`,
  waiting: n => `Waiting for ${n} more…`, waitingHint: 'Your pick is in. Nobody sees it until every pick is in.',
  onShortcut: 'You took the shortcut', onShortcutHint: "You pick after everyone else's picks are shown.",
  shortcutNow: 'Shortcut: pick now', shortcutNowHint: "Everyone else's picks are on the stalls. Pick where it pays.",
  othersShortcut: names => `${names} took the shortcut`, othersShortcutHint: 'They see where everyone went, then pick last.',
  watching: 'You are watching this game.', sending: 'Sending…', closedTitle: 'The fair is closed',
  signBtn: 'Put up a sign', signCancel: 'Cancel', signHint: 'Tap the stall your sign points to. Everyone sees it, and it can be a bluff.',
  signDone: stall => `Your sign: heading to ${stall}`,
  shortcutBtn: 'Take the shortcut', shortcutUsed: 'Shortcut used', shortcutHint: 'Once a game: pick after seeing where everyone went.',
  picked: 'picked', picking: 'picking…', signTo: stall => `heading to ${stall}`, shortcutReady: 'shortcut ready',
  stamps: n => `${n} stamp${s1(n)}`, you: 'You', bot: 'Bot', offline: 'Offline',
  each: (n, k) => (k > 1 ? `+${n} each` : `+${n}`), lone: 'alone', firstMark: 'first visit',
  // screen-reader labels
  stallLabel: (name, v, first, mode) => `${name}, ${v} point${s1(v)}${first ? `, first visit +${FIRST}` : ''}. ${mode === 'sign' ? 'Put your sign here.' : 'Pick it.'}`,
  stallShut: (name, v) => `${name}, ${v} point${s1(v)}`,
  stampLabel: (name, got) => `${name}: ${got ? 'stamped' : 'not visited yet'}. Its story.`,
  seatLabel: name => name,
  // the log
  open: h => `The fair opens at ${h}.`, sign: (name, stall) => `${name} put up a sign: heading to ${stall}.`,
  shortcutLog: names => `${names} took the shortcut and pick last.`, hourLog: (h, parts) => `${h}: ${parts}.`,
  hourPart: (stall, names, pts) => `${names} at ${stall} (+${pts})`, closed: 'The fair is closed.', and: 'and',
  note: n => `Points after ${n} hours.`, detail: n => `${n} stamp${s1(n)}`,
  prologue: PROLOGUE, lore: STALL_LORE,
};
export const skinOf = skin => (skin === 'desi' ? DESI : skin === 'bangla' ? BANGLA : CLASSIC);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = g => `<svg class="ico" aria-hidden="true"><use href="#hn-i-${g}"/></svg>`;

/** Icon sprite; also used by the How to play pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="hn-i-wheel" viewBox="0 0 24 24"><circle cx="12" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2v16M4 10h16M6.3 4.3l11.4 11.4M17.7 4.3 6.3 15.7" stroke="currentColor" stroke-width="1.1"/><circle cx="12" cy="10" r="1.8"/><path d="M12 10 7 22h2l3-6 3 6h2z"/></symbol>
  <symbol id="hn-i-carousel" viewBox="0 0 24 24"><path d="M12 2 2 8h20z"/><path d="M4 8h16v1.5H4z"/><path d="M6 9.5v9M12 9.5v9M18 9.5v9" stroke="currentColor" stroke-width="1.2"/><path d="M4.5 13.5h3l.5 2h-4zM10.5 15h3l.5 2h-4zM16.5 13h3l.5 2h-4z"/><path d="M3 19h18v2H3z"/></symbol>
  <symbol id="hn-i-stage" viewBox="0 0 24 24"><path d="M2 3h20v3H2z"/><path d="M2 6h4c0 5 1 9 2 12H2zM22 6h-4c0 5-1 9-2 12h6z"/><circle cx="12" cy="11" r="2"/><path d="M12 13v4M10 15h4" stroke="currentColor" stroke-width="1.4"/><path d="M1 18h22v3H1z"/></symbol>
  <symbol id="hn-i-food" viewBox="0 0 24 24"><path d="M2 11h20a10 8 0 0 1-20 0z"/><path d="M7 9c0-3 2-4 2-6M12 9c0-3 2-4 2-6M17 9c0-3-2-4-2-6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 20h8v2H8z"/></symbol>
  <symbol id="hn-i-fortune" viewBox="0 0 24 24"><path d="M12 1 2 11h20z"/><path d="M4 11h16v10H4z" opacity=".35"/><circle cx="12" cy="15" r="3.6"/><path d="M8.5 21h7l-1-2h-5z"/><path d="M12 1v-1" stroke="currentColor"/></symbol>
  <symbol id="hn-i-fireworks" viewBox="0 0 24 24"><path d="M12 2v5M12 13v5M5 10h5M14 10h5M7 5l3 3M14 12l3 3M17 5l-3 3M10 12l-3 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="10" r="1.6"/><path d="M11 18h2l1 5h-4z"/></symbol>
  <symbol id="hn-i-pandal" viewBox="0 0 24 24"><path d="M12 1 1 9h22z"/><path d="M3 9h18v2H3z"/><path d="M4 11h3v10H4zM17 11h3v10h-3z"/><path d="M7 11h10c0 3-2 5-5 5s-5-2-5-5z" opacity=".35"/><circle cx="12" cy="17" r="2.2"/><path d="M2 21h20v2H2z"/></symbol>
  <symbol id="hn-i-pot" viewBox="0 0 24 24"><path d="M8 3h8v2l-1 1c4 2 6 5 6 8 0 5-4 8-9 8s-9-3-9-8c0-3 2-6 6-8L8 5z"/><path d="M5 13h14" stroke="var(--hn-on,#fff)" stroke-width="1.2" opacity=".6"/></symbol>
  <symbol id="hn-i-lamp" viewBox="0 0 24 24"><path d="M12 2c2 3 3 5 3 7a3 3 0 0 1-6 0c0-2 1-4 3-7z"/><path d="M2 14h20c-1 4-5 7-10 7S3 18 2 14z"/><path d="M1 22h22v1H1z" opacity=".5"/></symbol>
  <symbol id="hn-i-dhak" viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v11c0 1.7 3.6 3 8 3s8-1.3 8-3V6c0 1.7-3.6 3-8 3S4 7.7 4 6z" opacity=".6"/><path d="M20 4 23 0M18 3l2-3" stroke="currentColor" stroke-width="1.4"/><path d="M6 14l4 3M10 11l5 5M15 11l3 2" stroke="currentColor" stroke-width="1"/></symbol>
  <symbol id="hn-i-dandiya" viewBox="0 0 24 24"><path d="M4 21 15 4l1.6 1L5.6 22z"/><path d="M20 21 9 4 7.4 5l11 17z"/><circle cx="15.8" cy="4.5" r="1.8"/><circle cx="8.2" cy="4.5" r="1.8"/></symbol>
  <symbol id="hn-i-bangles" viewBox="0 0 24 24"><circle cx="8" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="16" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="2.4" opacity=".7"/></symbol>
  <symbol id="hn-i-sign" viewBox="0 0 24 24"><path d="M11 2h2v20h-2z"/><path d="M4 4h13l4 3.5-4 3.5H4z"/></symbol>
  <symbol id="hn-i-shortcut" viewBox="0 0 24 24"><path d="M4 20c0-8 4-12 12-12h1V4l6 6-6 6v-4h-1c-5 0-8 3-9 8z"/></symbol>
  <symbol id="hn-i-stamp" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2"/><path d="m8 12 3 3 5-6" fill="none" stroke="currentColor" stroke-width="2.2"/></symbol>
</svg>`;

/** A seat's round token: its colour and first letter. */
const avatar = (name, seat, cls = '') => `<span class="hn-av c${seat} ${cls}" aria-hidden="true">${esc((String(name).trim()[0] || '?').toUpperCase())}</span>`;

const rules = S => `<details class="rules"><summary>How to play ${S.title}</summary><ul>
  <li>The night has one round an hour. Each hour, four of the six stalls open, each showing its points.</li>
  <li>Everyone picks one open stall at the same time, in secret. The picks are shown together.</li>
  <li>A stall's points are <b>split evenly</b> (rounded down) among everyone who picked it. A lone visitor gets <b>+${LONE}</b>.</li>
  <li>Your <b>first visit</b> to a stall gets <b>+${FIRST}</b> and a stamp on your card.</li>
  <li><b>Sign:</b> once an hour, before you pick, put up a public "heading to…" sign. It can be a bluff.</li>
  <li><b>Shortcut:</b> once a game, wait and pick after everyone else's picks are shown.</li>
  <li>Most points when the fair closes wins. A tie goes to whoever has more stamps.</li></ul></details>`;

export function mount(el, ctx) {
  el.classList.add('hn'); if (ctx.skin) el.classList.add(ctx.skin);
  // Bangla: the Bengali board, unless this player chose English (then the classic board in the Bangla colours)
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null;
  const S = LOOK || CLASSIC;
  const land = ctx.skin === 'bangla' || ctx.skin === 'desi' ? ctx.skin : 'classic';
  el.innerHTML = `${ICONS}<div class="hn-board">
    <div class="hn-left">
      <section class="hn-pane" data-r="status"></section>
      <section class="hn-pane"><h2 class="hn-label" data-r="fairlabel"></h2><div class="hn-mapbox"><div class="hn-map">${sceneDefs(FAIR)}${landSVG('wide', land)}${landSVG('tall', land)}<div data-r="stalls"></div></div></div><p class="hn-hint" data-r="closed"></p><div data-r="act"></div></section>
      <section class="hn-pane" data-r="reveal" hidden></section>
      ${S.rules || rules(S)}
    </div>
    <div class="hn-right">
      <section class="hn-pane"><h2 class="hn-label">${S.visitors}</h2><div data-r="players"></div></section>
      <section class="hn-pane"><h2 class="hn-label"><span>${S.stampsH}</span><span class="lore-tip"> ${S.loreTip}</span></h2><div data-r="stamps"></div></section>
      <section class="hn-pane"><h2 class="hn-label">${S.logH}</h2><ol class="hn-log" data-r="log"></ol></section>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  let where = []; // the stall each visitor stands at on the map (-1: at the gate)
  const stroll = traveller({
    find: i => Object.keys(SHAPES).map(k => [el.querySelector(`.hn-ground.top.${k} [data-man="${i}"]`), k]),
    route: (k, a, b, i) => { const [x, y] = spot(k, b, +i, where.flatMap((m, j) => (m === b ? [j] : []))), [x0, y0] = spot(k, a, 0, [0]), s = SHAPES[k];
      const via = k === 'wide' ? [[x0 < s.W / 2 ? 270 : 530, 238], [x < s.W / 2 ? 270 : 530, 238]] : [[168, y0], [168, y]]; // along the promenade
      return [[x0, y0], ...via, [x, y]].map(p => [p[0] - x, p[1] - y]); },
  });
  let snap = null, busy = false, signing = false, lore = null, story = false, landed = -1;

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `${S.visitors} ${i + 1}`);
  const you = () => (R().you >= 0 ? R().you : -1);
  const onMove = () => { const v = V(); return !!v && !v.over && you() >= 0 && actors(v).includes(you()); };
  const canAct = () => onMove() && !busy;
  const send = move => { busy = true; signing = false; ctx.send(move); render(); };
  const stallName = n => S.stall[n];

  function logText(e) {
    const v = V(), b = i => `<b>${esc(nameOf(i))}</b>`;
    switch (e.k) {
      case 'start': return S.open(S.hour(hourOf(v, 0)));
      case 'sign': return S.sign(b(e.p), esc(stallName(e.n)));
      case 'shortcut': return S.shortcutLog(join(e.ps.map(b), S.and));
      case 'hour': {
        const by = {}; e.picks.forEach((n, i) => { (by[n] = by[n] || []).push(i); });
        const val = v.night[e.round].val;
        const parts = Object.entries(by).map(([n, ps]) => S.hourPart(esc(stallName(+n)), join(ps.map(b), S.and), Math.floor(val[n] / ps.length) + (ps.length === 1 ? LONE : 0)));
        return S.hourLog(S.hour(hourOf(v, e.round)), parts.join(' · '));
      }
      case 'end': return S.closed;
    }
    return '';
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), me = you(), h = hourNow(v), act = canAct(), mine = me >= 0 ? v.picks[me] : null;
    const myStamps = me >= 0 ? v.players[me].stamps : [];
    const lateNames = v.second ? v.late.map(nameOf) : [];

    // status: the hour, what to do now, your points
    let status, hint;
    if (v.over) { status = S.closedTitle; hint = ''; }
    else if (busy) { status = S.sending; hint = ''; }
    else if (me < 0) { status = v.second ? S.othersShortcut(join(lateNames.map(esc), S.and)) : S.pick; hint = S.watching; }
    else if (v.second && v.late.includes(me) && mine === WAIT) { status = S.shortcutNow; hint = S.shortcutNowHint; }
    else if (onMove()) { status = S.pick; hint = signing ? S.signHint : S.pickHint; }
    else if (mine === WAIT) { status = S.onShortcut; hint = S.onShortcutHint; }
    else if (v.second) { status = S.othersShortcut(join(lateNames.filter((_, k) => v.late[k] !== me).map(esc), S.and)); hint = S.othersShortcutHint; }
    else { status = S.waiting(actors(v).length); hint = S.waitingHint; }
    const p = me >= 0 ? v.players[me] : null;
    const round = Math.min(v.round, v.rounds - 1) + 1;
    $('status').innerHTML = `<h2 class="hn-label"><button type="button" class="lore-btn" data-a="story">${v.over ? esc(S.title) : `${round === v.rounds ? S.lastHour : S.hourOf(round, v.rounds)} · ${S.hour(hourOf(v, round - 1))}`}</button></h2>
      <p class="hn-status">${status}</p>${hint ? `<p class="hn-hint">${hint}</p>` : ''}
      ${p ? `<div class="hn-purse"><b>${p.points}</b><span>${S.points}</span><span class="hn-dot">·</span><span>${S.stamps(p.stamps.length)}</span></div>` : ''}`;

    // the open stalls
    $('fairlabel').textContent = v.over ? S.closedTitle : S.fairH;
    const closed = [...Array(STALLS).keys()].filter(n => !h.open.includes(n));
    const early = v.second ? v.picks.map((x, i) => (Number.isInteger(x) && !v.late.includes(i) ? x : null)) : null;
    const at = n => Object.entries(SHAPES).map(([k, s]) => `--${k}x:${(s.at[n][0] / s.W * 100).toFixed(2)}%;--${k}y:${((s.at[n][1] + 10) / s.H * 100).toFixed(2)}%`).join(';');
    // the visitors on the map: by the stall of the picks everyone has seen, and you where you have just picked
    where = v.players.map((_, i) => (i === me && Number.isInteger(mine) && !v.over ? mine : early && early[i] !== null ? early[i] : v.shown ? v.shown.picks[i] : -1));
    const open = v.over ? [] : h.open, names = v.players.map((_, i) => esc(nameOf(i)));
    $('stalls').innerHTML = `${Object.keys(SHAPES).map(k => fairSVG(k, land, open, where, names)).join('')}${open.map(n => {
      const first = me >= 0 && !myStamps.includes(n), signs = v.signs.flatMap((x, i) => (x === n ? [i] : []));
      const here = early ? early.flatMap((x, i) => (x === n ? [i] : [])) : [];
      const picked = mine === n, mode = signing ? 'sign' : 'pick';
      const canTap = act && !(signing && v.signs[me] !== null);
      return `<button type="button" class="hn-stall ${picked ? 'mine' : ''} ${signing ? 'signing' : ''}" style="${at(n)}" data-n="${n}" ${canTap ? '' : 'disabled'}
        aria-label="${esc(S.stallLabel(stallName(n), h.val[n], first, mode))}">
        <span class="hn-snm">${esc(stallName(n))}</span>
        <b class="hn-spts">${h.val[n]}</b>
        ${first ? `<span class="hn-first">${S.first}</span>` : '<span class="hn-first none"></span>'}
        ${here.length ? `<span class="hn-row"><span class="hn-tiny">${S.here}</span>${here.map(i => avatar(nameOf(i), i)).join('')}</span>` : ''}
        ${signs.length ? `<span class="hn-row">${ico('sign')}${signs.map(i => avatar(nameOf(i), i, 'sm')).join('')}</span>` : ''}
        ${picked ? `<span class="hn-mine">${S.yourPick}</span>` : ''}</button>`;
    }).join('')}${(v.over ? [...Array(STALLS).keys()] : closed).map(n => `<span class="hn-shut" style="${at(n)}" aria-hidden="true">${esc(stallName(n))}</span>`).join('')}`;
    $('closed').textContent = v.over ? '' : S.closedNow(closed.map(n => stallName(n)).join(' · '));
    stroll({ ...where });

    // actions: sign and shortcut
    const canSign = act && !v.second && v.signs[me] === null, canShort = act && !v.second && p && p.shortcut;
    $('act').innerHTML = !v.over && me >= 0 ? `<div class="hn-actrow">
      ${v.signs[me] !== null && v.signs[me] !== undefined ? `<span class="hn-note">${ico('sign')} ${S.signDone(esc(stallName(v.signs[me])))}</span>`
        : `<button type="button" class="hn-btn ${signing ? 'on' : ''}" data-a="sign" ${canSign ? '' : 'disabled'} aria-pressed="${signing}">${ico('sign')} ${signing ? S.signCancel : S.signBtn}</button>`}
      <button type="button" class="hn-btn" data-a="shortcut" ${canShort ? '' : 'disabled'}>${ico('shortcut')} ${p && p.shortcut ? S.shortcutBtn : S.shortcutUsed}</button>
      </div>${p && p.shortcut && canShort ? `<p class="hn-hint">${S.shortcutHint}</p>` : ''}` : '';

    // where everyone went last hour (avatars land once)
    const sh = v.shown;
    $('reveal').hidden = !sh;
    if (sh) {
      const fresh = sh.round !== landed; landed = sh.round;
      const by = {}; sh.picks.forEach((n, i) => { (by[n] = by[n] || []).push(i); });
      const hh = v.night[sh.round];
      $('reveal').innerHTML = `<h2 class="hn-label">${S.lastH(S.hour(hourOf(v, sh.round)))}</h2><ul class="hn-reveal">${hh.open.map(n => {
        const ps = by[n] || [];
        return `<li class="${ps.length === 1 ? 'lone' : ''}"><span class="hn-rn">${ico(S.icon[n])}<span>${esc(stallName(n))}</span><b>${hh.val[n]}</b></span>
          <span class="hn-rp">${ps.length ? ps.map((i, k) => `<span class="hn-land ${fresh ? 'in' : ''}" style="--d:${k * 90}ms">${avatar(nameOf(i), i)}<span class="hn-rnm">${esc(nameOf(i))}</span>
            <span class="hn-gain">+${sh.gain[i].pts}</span>${sh.gain[i].first || sh.gain[i].lone ? `<i class="hn-why">${[sh.gain[i].lone ? S.lone : '', sh.gain[i].first ? S.firstMark : ''].filter(Boolean).join(' · ')}</i>` : ''}</span>`).join('') : `<span class="hn-tiny">${S.nobody}</span>`}</span></li>`;
      }).join('')}</ul>`;
    }

    // visitors
    const moving = v.over ? [] : actors(v);
    $('players').innerHTML = v.players.map((q, i) => {
      const seat = room.seats[i] || {}, sign = v.signs[i];
      const state = v.over ? '' : moving.includes(i) ? S.picking : S.picked;
      return `<div data-seat="${i}" class="hn-pl ${moving.includes(i) ? 'cur' : ''}">${avatar(nameOf(i), i)}
        <div class="hn-plm"><div class="hn-plh"><span class="hn-pln">${esc(nameOf(i))}</span>${i === me ? `<span class="hn-tag">${S.you}</span>` : ''}${seat.bot ? `<span class="hn-tag">${S.bot}</span>` : ''}${!seat.bot && seat.connected === false ? `<span class="hn-tag">${S.offline}</span>` : ''}</div>
        <div class="hn-plf">${state ? `<span>${state}</span>` : ''}${sign !== null && sign !== undefined ? `<span class="hn-sg">${ico('sign')} ${esc(S.signTo(stallName(sign)))}</span>` : ''}<span>${S.stamps(q.stamps.length)}</span>${q.shortcut && !v.over ? `<span>${ico('shortcut')} ${S.shortcutReady}</span>` : ''}</div></div>
        <b class="hn-plb">${q.points}</b></div>`;
    }).join('');

    // your stamps (tap for a stall's story)
    $('stamps').innerHTML = `<div class="hn-stamps">${[...Array(STALLS).keys()].map(n => {
      const got = myStamps.includes(n);
      return `<button type="button" class="hn-stamp lore-btn ${got ? 'got' : ''}" data-lore="${n}" aria-label="${esc(S.stampLabel(stallName(n), got))}">${ico(S.icon[n])}<span>${esc(stallName(n))}</span>${got ? `<span class="hn-tick">${ico('stamp')}</span>` : ''}</button>`;
    }).join('')}</div>`;

    $('log').innerHTML = v.log.slice(0, 14).map(e => `<li>${logText(e)}</li>`).join('');
    renderSheet();
  }

  /* What just happened, shown on the map: a sign flies up from its owner; when the hour is settled the visitors walk to their
     stalls (stroll) and then each one's points rise above them. */
  const manAt = i => [...el.querySelectorAll(`.hn-ground.top [data-man="${i}"]`)].find(m => m.getClientRects().length);
  let landTimer = 0;
  function happened(a, b) {
    if (still()) return;
    b.signs.forEach((n, i) => { if (Number.isInteger(n) && a.signs[i] !== n) fly(el, i === you() ? $('act') : el.querySelector(`[data-seat="${i}"] .hn-av`), el.querySelector(`.hn-stall[data-n="${n}"]`), ico('sign')); });
    if (!b.shown || (a.shown && a.shown.round === b.shown.round)) return;
    clearTimeout(landTimer); landTimer = setTimeout(() => {
      if (!el.isConnected || !snap.view.shown) return;
      const sh = snap.view.shown, sets = new Map(); // one score for everyone who got the same at the same stall
      sh.gain.forEach((g, i) => { const k = `${sh.picks[i]} ${g.pts}`; sets.set(k, [...(sets.get(k) || []), i]); });
      const high = {};
      for (const who of sets.values()) {
        const n = sh.picks[who[0]], m = manAt(who[who.length >> 1]), r = m && m.getBoundingClientRect(); if (!r) continue;
        const up = (high[n] = (high[n] ?? -1) + 1) * 30;
        float(el, { left: r.left, width: r.width, right: r.right, height: r.height, top: r.top - up, bottom: r.bottom - up }, S.each(sh.gain[who[0]].pts, who.length), { delay: up * 4, cls: who.includes(you()) ? 'me' : '' });
      }
      bump(el.querySelector('.hn-purse b'));
    }, 950);
  }

  function renderSheet() {
    const root = $('overlay');
    if (lore !== null) {
      const [title, tale, rule] = S.lore[lore];
      root.innerHTML = `<div class="hn-overlay" data-s="backdrop"><div class="hn-sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="lore-head"><span class="hn-sico big">${ico(S.icon[lore])}</span><h2>${esc(title)}</h2></div>
        <div class="lore-box"><p>${esc(tale)}</p></div><p class="lore-rule">${esc(rule)}</p>
        <div class="hn-actrow"><button type="button" class="hn-btn" data-s="close">${S.close}</button></div></div></div>`;
      return;
    }
    if (story) {
      root.innerHTML = `<div class="hn-overlay" data-s="backdrop"><div class="hn-sheet" role="dialog" aria-modal="true" aria-label="${esc(S.title)}"><h2>${esc(S.title)}</h2><div class="lore-box"><p>${esc(S.prologue)}</p></div><div class="hn-actrow"><button type="button" class="hn-btn" data-s="close">${S.close}</button></div></div></div>`;
      return;
    }
    root.innerHTML = '';
  }

  const TAPS = 'button,[data-s],[data-n],[data-lore]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset;
    if (d.lore !== undefined) { lore = +d.lore; renderSheet(); return; }
    if (d.n !== undefined) {
      if (!canAct()) return;
      send(signing ? { k: 'sign', n: +d.n } : { k: 'pick', n: +d.n });
      return;
    }
    if (d.a === 'sign') { if (canAct()) { signing = !signing; render(); } return; }
    if (d.a === 'shortcut') { if (canAct()) send({ k: 'shortcut' }); return; }
    if (d.a === 'story') { story = true; renderSheet(); return; }
    if (d.s) {
      if (d.s === 'backdrop' && e.target !== t) return;
      lore = null; story = false; renderSheet();
    }
  }
  function onKey(e) { if (e.key === 'Escape' && (lore !== null || story)) { lore = null; story = false; renderSheet(); } }
  el.addEventListener('click', onClick);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    update(s) { const was = snap && snap.view; snap = s; busy = false; if (!onMove()) signing = false; render(); if (was && s.view && s.view.round >= was.round) happened(was, s.view); },
    error() { busy = false; render(); },
    detail: r => S.detail(r.stamps), // one line under each name in the results panel
    note: () => S.note(V().rounds),
    turn: () => (snap && snap.view && onMove() ? { id: `${V().round}${V().second}`, text: V().second ? S.shortcutNow : S.pick, el: el.querySelector('.hn-mapbox') } : null), // the turn moment (see room.js)
    reveal: () => { const sh = snap && snap.view && V().shown; return sh ? { wait: 2100, id: sh.round, pane: $('reveal'), gain: you() >= 0 ? sh.gain[you()].pts : undefined } : null; }, // the round just settled (see room.js)
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    destroy() { clearTimeout(landTimer); unkeys(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('hn'); },
  };
}

/** Sound for a new log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'sign': return ['card'];
    case 'shortcut': return ['bell'];
    case 'hour': return ['reveal'];
    case 'end': return ['score'];
  }
  return null;
}
