// Open Seat Games website: the home page (game list, filters, open tables, Play vs bots and name pop-ups).
import { cover } from './covers.js?v=mycy11ya';
import { dailyArt, weeklyArt, nightArt, GROUP_ART } from './homeart.js?v=mycy11ya';
import { deviceId, track } from './stats.js?v=mycy11ya';
import { pageOf, warmGame, GAMES, FIND, isQuick, isEasy, isLight, LEVELS, LOOKS, meHTML, bestBots, newTo, helpFor, seg, bare, installHTML, blurbFor, TIME_BN, timeFor, SIDES, sideChips, pageLook, W, picker, bnOn, lookName, looksOf, API, $, esc, langHTML, lsGet, lsSet, myName, toast, recentTables, tourMod, takePendingTour, botLevel, levelChips, HELP, quickChip, setChallenge, crews, forgetCrew, newPid, maxMinutes, busyHTML, PID } from './core.js?v=mycy11ya';
import { nightWords, askNight, askTV, tellHost } from './night.js?v=mycy11ya';
import { busyAt, busyRecheck } from './busy.js?v=mycy11ya';

export let wantPlayers = '', wantQuick = false, wantEasy = false; // the home page's filters

/* ================= players picker (the one filter on the home page) ================= */
function finderHTML() {
  return `<div class="pf-finder"><div class="pf-pick" role="group" aria-label="${W.howMany}"><span>${W.howMany}</span>
    ${['', '2', '3', '4', '5', '6'].map(n => `<button type="button" class="pf-chip" data-n="${n}" aria-pressed="${wantPlayers === n}">${n || W.any}</button>`).join('')}</div>
    <div class="pf-pick"><button type="button" class="pf-chip" data-f="quick" aria-pressed="${wantQuick}">${W.quick}</button><button type="button" class="pf-chip" data-f="easy" aria-pressed="${wantEasy}">${W.easy}</button></div></div>`;
}
function applyFinder() {
  let shown = 0;
  document.querySelectorAll('#pf-games [data-game]').forEach(a => {
    const id = a.dataset.game, m = GAMES[id].meta;
    const ok = (!wantPlayers || (+wantPlayers >= m.minPlayers && +wantPlayers <= m.maxPlayers)) && (!wantQuick || isQuick(id)) && (!wantEasy || isEasy(id));
    a.hidden = !ok; if (ok) shown++;
    const tm = a.querySelector('[data-time]'); if (tm) tm.textContent = timeFor(id, ok && wantPlayers ? +wantPlayers : 0);
  });
  document.querySelectorAll('.pf-group').forEach(g => { g.hidden = !g.querySelector('[data-game]:not([hidden])'); });
  document.querySelectorAll('.pf-pick .pf-chip[data-n]').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.n === wantPlayers)));
  document.querySelectorAll('.pf-pick .pf-chip[data-f]').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.f === 'quick' ? wantQuick : wantEasy)));
  $('pf-games-h').textContent = wantPlayers ? W.gamesFor(shown, wantPlayers) : W.games;
}
function wireFinder() {
  document.querySelector('.pf-finder').addEventListener('click', e => {
    const c = e.target.closest('.pf-chip'); if (!c) return;
    if (c.dataset.f === 'quick') wantQuick = !wantQuick;
    else if (c.dataset.f === 'easy') wantEasy = !wantEasy;
    else wantPlayers = c.dataset.n;
    applyFinder();
  });
  applyFinder();
}

/** Play vs bots: pick how many bots (one already chosen), then Play. Calls done(bots). */
function askBots(id, done) {
  if ($('pf-ask')) return;
  warmGame(id);
  const g = GAMES[id], m = g.meta, first = newTo(id), lo = Math.max(1, m.minPlayers - 1), best = first ? lo : bestBots(id), hi = m.maxPlayers - 1;
  // start from the players filter if it fits this game, else the last pick for this game, else the best number
  const fromFilter = wantPlayers && +wantPlayers - 1 >= lo && +wantPlayers - 1 <= hi ? +wantPlayers - 1 : 0;
  const last = +lsGet('bots-' + id);
  let pick = fromFilter || (last >= lo && last <= hi ? last : best);
  let side = SIDES[id] ? lsGet('side-' + id) || '' : '';
  let level = first ? 'first' : botLevel(), help = helpFor(id), short = !!m.quick && (first || lsGet('quick-' + id) === '1'); // a first game: one gentle bot, the short version
  const name = (lookName(id, pageLook) || m.name).replace(/ \(.*\)$/, '');
  const box = document.createElement('div');
  box.id = 'pf-ask'; box.className = 'pf-ask';
  const chips = () => Array.from({ length: hi - lo + 1 }, (_, k) => lo + k).map(b => `<button type="button" role="radio" aria-checked="${b === pick}" data-bots="${b}" tabindex="${b === pick ? 0 : -1}" aria-label="${esc(W.botsOpt(b, b + 1))}${b === best ? `, ${W.recommended}` : ''}">${b}${b === best ? ' <span aria-hidden="true">★</span>' : ''}</button>`).join('');
  const howLong = () => W.timeWith(timeFor(id, pick + 1, short), pick + 1);
  box.innerHTML = `<form class="pf-ask-card pf-start" role="dialog" aria-modal="true" aria-labelledby="pf-ask-h">
    <div class="pf-start-h"><h2 id="pf-ask-h">${langHTML(W.botsH(name))}</h2><button class="pf-start-x" type="button" data-ask="cancel" aria-label="${W.cancel}">✕</button></div>
    <div class="pf-opt"><p class="pf-optq">${W.botsQ}</p><div class="pf-seg" role="radiogroup" aria-label="${W.botsQ}"${lo === hi ? ' hidden' : ''}>${chips()}</div><p class="pf-optsub" id="pf-asktime">${esc(howLong())}</p></div>
    ${SIDES[id] ? `<div class="pf-botchips pf-sides" role="group" aria-label="${W.sideQ}">${sideChips(id, side, 'data-side')}</div>` : ''}
    ${levelChips(level, 'data-lvl', first)}
    ${quickChip(id, short, 'data-short')}
    ${seg(W.helpQ, 'data-help', HELP.map(h => [h, W.help[h]]), help, W.helpSub[help])}
    <div class="pf-start-go"><button class="pf-btn primary" type="submit">${W.startGame}</button></div></form>`;
  document.body.appendChild(box);
  const back = document.activeElement, group = box.querySelector('[role=radiogroup]');
  const redraw = focus => { group.querySelectorAll('[data-bots]').forEach(c => { const on = +c.dataset.bots === pick; c.setAttribute('aria-checked', String(on)); c.tabIndex = on ? 0 : -1; if (on && focus) c.focus(); }); $('pf-asktime').textContent = howLong(); };
  const close = () => { box.remove(); document.removeEventListener('keydown', onKey); if (back && back.focus) back.focus(); };
  const onKey = e => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Tab') { // keep focus inside the dialog
      const f = [...box.querySelectorAll('button:not([tabindex="-1"])')], i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
    if (group.contains(document.activeElement) && /^Arrow/.test(e.key)) { e.preventDefault(); pick = Math.min(hi, Math.max(lo, pick + (/Right|Down/.test(e.key) ? 1 : -1))); redraw(true); }
  };
  document.addEventListener('keydown', onKey);
  box.addEventListener('click', e => {
    if (e.target === box || e.target.closest('[data-ask="cancel"]')) { close(); return; }
    const c = e.target.closest('[data-bots]'); if (c) { pick = +c.dataset.bots; redraw(true); }
    const sh = e.target.closest('[data-short]'); if (sh) { short = !short; sh.setAttribute('aria-checked', String(short)); redraw(false); }
    const lv = e.target.closest('[data-lvl]'); if (lv) { level = lv.dataset.lvl; box.querySelectorAll('[data-lvl]').forEach(b => b.setAttribute('aria-pressed', String(b === lv))); }
    const hp = e.target.closest('[data-help]'); if (hp) { help = hp.dataset.help; lsSet('help', help); box.querySelectorAll('[data-help]').forEach(b => b.setAttribute('aria-pressed', String(b === hp))); hp.closest('.pf-opt').querySelector('.pf-optsub').textContent = W.helpSub[help]; }
    const sd = e.target.closest('[data-side]'); if (sd) { side = sd.dataset.side; box.querySelectorAll('[data-side]').forEach(b => b.setAttribute('aria-pressed', String(b === sd))); }
  });
  box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (SIDES[id]) lsSet('side-' + id, side); if (level !== 'first') { lsSet('bots-' + id, String(pick)); lsSet('level', level); } if (m.quick && level !== 'first') lsSet('quick-' + id, short ? '1' : ''); close(); done(pick, side, level, short, help); });
  setTimeout(() => { const c = group.querySelector('[aria-checked="true"]'); if (c) c.focus(); }, 30);
}
/** A small pop-up asking for the player's name. Calls done(name) once they continue. */
function askName(done, prefill = '') {
  if ($('pf-ask')) return;
  const box = document.createElement('div');
  box.id = 'pf-ask'; box.className = 'pf-ask';
  box.innerHTML = `<form class="pf-ask-card" role="dialog" aria-modal="true" aria-labelledby="pf-ask-h">
    <h2 id="pf-ask-h">${W.askH}</h2><p>${W.askP}</p>
    <input class="pf-input" id="pf-ask-name" maxlength="20" autocomplete="nickname" placeholder="${W.namePh}" required>
    <div class="pf-row"><button class="pf-btn primary" type="submit">${W.cont}</button><button class="pf-btn" type="button" data-ask="cancel">${W.cancel}</button></div></form>`;
  document.body.appendChild(box);
  const input = $('pf-ask-name'), back = document.activeElement;
  const close = () => { box.remove(); document.removeEventListener('keydown', onKey); if (back && back.focus) back.focus(); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-ask="cancel"]')) close(); });
  box.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value.trim().slice(0, 20); if (!v) { input.focus(); return; }
    lsSet('name', v); lsSet('autoname', ''); close(); done(v);
  });
  input.value = prefill;
  setTimeout(() => { input.focus(); input.select(); }, 30);
}

/** Bots games need no name pop-up: a first-timer plays as a friendly default ("Player 4821"), changed any time with ✎. */
function ensureName() {
  if (myName()) return;
  const v = W.defaultName(1000 + Math.floor(Math.random() * 9000)).slice(0, 20);
  lsSet('name', v); lsSet('autoname', v);
}
const autoName = () => !!myName() && myName() === lsGet('autoname'); // still the default nobody chose
/** Quick start plays the last game played vs bots, else the shortest quick, easy game. */
function quickGame() {
  const last = lsGet('lastbots'); if (GAMES[last]) return last;
  const ids = Object.keys(GAMES).filter(id => isQuick(id) && isEasy(id));
  return (ids.length ? ids : Object.keys(GAMES)).sort((a, b) => maxMinutes(a) - maxMinutes(b))[0];
}
/** The settings Quick start uses for a game: the last pick from the bots picker, else the recommended ones. */
function quickPlan(id) {
  const m = GAMES[id].meta, lo = Math.max(1, m.minPlayers - 1), hi = m.maxPlayers - 1, last = +lsGet('bots-' + id);
  if (newTo(id)) return { bots: lo, side: '', level: 'first', short: !!m.quick };
  return { bots: last >= lo && last <= hi ? last : bestBots(id), side: SIDES[id] ? lsGet('side-' + id) || '' : '', level: botLevel(), short: !!m.quick && lsGet('quick-' + id) === '1' };
}
function quickStartHTML() {
  const id = quickGame(), p = quickPlan(id), name = (lookName(id, pageLook) || GAMES[id].meta.name).replace(/ \(.*\)$/, '');
  return `<div class="pf-quickstart"><button class="pf-btn primary" type="button" data-act="quickstart">⚡ ${W.quickStart}</button>
    <span class="pf-note">${langHTML(W.quickStartWhat(name, p.bots, W.lv[p.level]))}</span></div>`;
}

/* ================= home ================= */
/** Up to 3 tables this player was at lately, to jump back in. */
function continueHTML() {
  const l = recentTables(); if (!l.length) return '';
  return `<section class="pf-continue" aria-labelledby="pf-cont-h"><h2 class="pf-h2" id="pf-cont-h">${W.continueH}</h2><div class="pf-row">${l.map(t =>
    `<button class="pf-btn pf-contbtn" type="button" data-join="${t.code}"><b>${t.code}</b><span>${langHTML((lookName(t.game, t.skin) || GAMES[t.game].meta.name).replace(/ \(.*\)$/, ''))} · ${W.status[t.status] || ''}</span></button>`).join('')}</div></section>`;
}
/** People you finished a game with on this device: start a new table for them, or go back to the last one. */
function crewsHTML() {
  const l = crews(); if (!l.length) return '';
  const day = 86400e3, today = Math.floor(Date.now() / day);
  return `<section class="pf-continue pf-crews" aria-labelledby="pf-crews-h"><h2 class="pf-h2" id="pf-crews-h">${W.crewsH}</h2>
    <p class="pf-note" style="margin:0">${W.crewHint}</p>${l.map(c => {
      const g = GAMES[c.game], gname = g ? (lookName(c.game, pageLook) || g.meta.name).replace(/ \(.*\)$/, '') : c.game;
      const names = c.names.map(esc).join(', '), fresh = Date.now() - c.at < 2 * day; // a table is kept 2 days after its last move
      return `<div class="pf-crew"><span class="m"><b>${names}</b><small>${langHTML(W.crewWhen(gname, today - Math.floor(c.at / day)))}</small></span>
        <span class="pf-row">${g ? `<button class="pf-btn" type="button" data-create="${c.game}">${W.crewNew}</button>` : ''}${fresh ? `<button class="pf-btn" type="button" data-join="${esc(c.code)}">${W.crewBack(esc(c.code))}</button>` : ''}
        <button class="pf-linkbtn" type="button" data-forget="${esc(c.key)}" aria-label="${esc(W.crewForget(c.names.join(', ')))}" title="${esc(W.crewForget(c.names.join(', ')))}">✕</button></span></div>`;
    }).join('')}</section>`;
}
/** The picture at the top of a challenge card: its own scene (sunrise for today's deal, a night arena for the weekly
 *  challenge) with the game of the day dealt onto it as a small card. Without a game yet, it keeps the same height. */
function challengeBand(kind, head, id = '') {
  const day = kind === 'daily', name = id ? (lookName(id, pageLook) || GAMES[id].meta.name).replace(/ \(.*\)$/, '') : '';
  return `<div class="pf-chband ${kind}">${day ? dailyArt(pageLook) : weeklyArt(pageLook)}
    <div class="pf-chtext"><h2 id="pf-${kind}-h">${head}</h2><b>${name ? langHTML(name) : '&nbsp;'}</b></div>
    ${id ? `<span class="pf-chcard">${cover(id, pageLook)}</span>` : ''}</div>`;
}
const TVI = '<svg class="pf-bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 20h8"/></svg>';
/** An evening with friends: a game night (one table, several games), and the big screen for the room. */
const nightHTML = () => { const L = nightWords(); return `<section class="pf-tile pf-nighttile" aria-labelledby="pf-night-h"><div class="pf-chband night">${nightArt(pageLook)}<div class="pf-chtext"><h2 id="pf-night-h">${L.h}</h2></div></div>
  <div class="pf-chbody"><p>${L.sub}</p><div class="pf-row"><button class="pf-btn primary" type="button" data-act="night">${L.plan}</button><button class="pf-btn" type="button" data-act="bigscreen" title="${esc(L.hostSub)}">${TVI}${innerWidth < 800 ? L.tv : L.host}</button></div></div></section>`; };
/** Five boxes fanned out beside the title, a different five each day; a click opens the game. */
function heroFan() {
  const ids = Object.keys(GAMES), day = Math.floor(Date.now() / 86400e3), five = [0, 1, 2, 3, 4].map(k => ids[(day * 5 + k * 7) % ids.length]);
  return `<div class="pf-fan">${five.map((id, k) => `<button class="pf-cover" type="button" data-open="${id}" aria-haspopup="dialog" style="--k:${k - 2}">${cover(id, pageLook)}<b class="pf-cover-t">${langHTML(titleOf(id).title)}</b></button>`).join('')}</div>`;
}
/** The box under the pointer turns a little towards it, and its layers slide apart (platform.css, --mx and --my from -1 to 1). */
function tilt(e) {
  const c = e.pointerType === 'mouse' && e.target.closest('.pf-cover'); if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(2)); c.style.setProperty('--my', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(2));
}
const PAWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a5 5 0 0 1 3 9l3 8h1v3H5v-3h1l3-8a5 5 0 0 1 3-9z"/></svg>';
/** A game's name in the page's look (own: the look has its own name for it). */
const titleOf = id => { const own = lookName(id, pageLook); return { own, title: own ? own.replace(/ \(.*\)$/, '') : GAMES[id].meta.name }; };
/** A box taken off the shelf: what the game is, and the three things to do with it. act(event) handles its buttons. */
/** A picture of the game's real board partway through a game, in the look's own words (tools/boards.mjs). */
const BOARD_SHAPE = { deedham: [1.03,1.03,1.03], pollbury: [1.08,1.08,1.08], farholm: [0.78,0.78,0.78], railspan: [0.85,0.88,0.85], tilewick: [1.19,1.19,1.19], marchmoor: [0.93,0.93,0.93], glasshouse: [1.47,1.45,1.45], tidemark: [1.19,1.18,1.18], fogbound: [1.51,1.51,1.51], emberdeep: [1.25,1.25,1.24], kitefall: [1.55,1.55,1.54], ironvale: [1.62,1.62,1.62], steamreach: [1.53,1.53,1.53], nightfeast: [1.61,1.6,1.59], loomhall: [1.36,1.36,1.35], footlight: [1.25,1.25,1.25], dawnchalk: [1.07,1.07,1.06], floodward: [1.79,1.79,1.79], glimpse: [0.85,0.85,0.84], hopnight: [1.74,1.74,1.74], shoalhold: [1.2,1.2,1.2], masterhall: [1.61,1.61,1.61] };
const boardPic = id => new URL(`./boards/${id}${pageLook ? '-' + pageLook : ''}.webp${new URL(import.meta.url).search}`, import.meta.url).href;
function gameSheet(id, act) {
  if ($('pf-sheetbox')) return;
  const g = GAMES[id], m = g.meta, { own, title } = titleOf(id), li = LEVELS.indexOf(FIND[id].level), back = document.activeElement;
  warmGame(id);
  const box = document.createElement('div'); box.id = 'pf-sheetbox'; box.className = 'pf-ask pf-sheetbox';
  box.innerHTML = `<div class="pf-ask-card pf-gamesheet" role="dialog" aria-modal="true" aria-labelledby="pf-sheet-h">
    <div class="pf-sheet-art" style="background:${g.art}"><span class="pf-stand">${cover(id, pageLook, 'play')}</span><h2 id="pf-sheet-h">${langHTML(title)}${own ? `<small>${esc(m.name)}</small>` : ''}</h2><button class="pf-sheet-x" type="button" data-close aria-label="${esc(W.cancel)}">✕</button></div>
    <div class="pf-sheet-body">${BOARD_SHAPE[id] ? `<figure class="pf-board" style="--r:${BOARD_SHAPE[id][['', 'desi', 'bangla'].indexOf(pageLook || '')]}"><button type="button" data-zoom aria-label="${esc(W.boardBig)}"><img src="${boardPic(id)}" alt="${esc(`${title}: ${W.board}`)}" decoding="async"></button><figcaption>${W.board}</figcaption></figure>` : ''}
    <div class="pf-sheet-in"><p class="pf-facts"><span>${W.players(m.minPlayers, m.maxPlayers)}</span><span>${esc(timeFor(id, wantPlayers && !document.querySelector(`[data-game="${id}"]`).hidden ? +wantPlayers : 0))}</span><span class="pf-lvl l${li}" title="${esc(W.levelTips[li])}">${W.levels[li]}</span></p>
      <p class="pf-sheet-p">${esc(blurbFor(id))}</p>
      <div class="pf-sheet-go"><button class="pf-btn primary" type="button" data-create="${id}">${W.start}</button><button class="pf-btn" type="button" data-quick="${id}">${W.playBots}</button></div>
      <div class="pf-row pf-sheet-more"><a class="pf-link" href="${pageOf(id)}/">${W.howto}</a>${innerWidth < 800 ? '' : `<button class="pf-linkbtn" type="button" data-big="${id}" title="${esc(nightWords().hostSub)}">${TVI}${nightWords().host}</button>`}</div></div></div></div>`;
  document.body.appendChild(box);
  const pic = box.querySelector('.pf-board img'), noPic = () => box.querySelector('.pf-board')?.remove(); // offline, or a game without a picture yet
  pic?.addEventListener('error', noPic);
  const zoom = on => { const z = box.querySelector('.pf-boardbig'); if (z) { z.remove(); box.querySelector('[data-zoom]').focus(); } else if (on) { box.insertAdjacentHTML('beforeend', `<button type="button" class="pf-boardbig" aria-label="${esc(W.cancel)}"><img src="${pic.src}" alt="${esc(pic.alt)}"></button>`); box.lastElementChild.focus(); } return !!z; };
  const close = () => { box.remove(); document.removeEventListener('keydown', onKey); if (back && back.focus) back.focus({ preventScroll: true }); };
  const onKey = e => {
    if (e.key === 'Escape') { if (!zoom()) close(); return; }
    if (e.key !== 'Tab') return;
    if (box.querySelector('.pf-boardbig')) { e.preventDefault(); return; }
    const f = [...box.querySelectorAll('button,a[href]')], n = f.indexOf(document.activeElement); // keep focus inside the sheet
    if (e.shiftKey && n <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && n === f.length - 1) { e.preventDefault(); f[0].focus(); }
  };
  document.addEventListener('keydown', onKey); addEventListener('hashchange', close, { once: true });
  box.addEventListener('click', e => { if (e.target.closest('.pf-boardbig,[data-zoom]')) zoom(true); else if (e.target === box || e.target.closest('[data-close]')) close(); else if (e.target.closest('[data-create],[data-quick],[data-big]')) { close(); act(e); } });
  box.querySelector('[data-create]').focus({ preventScroll: true });
}
export function homeView() {
  const main = $('main');
  const bn = bnOn();
  // a game box on the shelf: its cover opens the sheet with the rest (gameSheet)
  const card = ([id, g]) => {
    const { own, title } = titleOf(id), li = LEVELS.indexOf(FIND[id].level), m = g.meta;
    return `
    <article class="pf-game" data-game="${id}"><button class="pf-cover" type="button" data-open="${id}" aria-haspopup="dialog" style="background:${g.art}">${cover(id, pageLook)}
      <b class="pf-cover-t">${langHTML(title)}${own ? `<small>${esc(m.name)}</small>` : ''}</b>
      <span class="pf-cover-f"><span aria-label="${esc(W.players(m.minPlayers, m.maxPlayers))}">${PAWN}${m.minPlayers}–${m.maxPlayers}</span><span data-time="${id}">${esc(bn ? TIME_BN(m.time) : m.time)}</span><span class="pf-cover-l l${li}">${W.levels[li]}</span></span></button></article>`; };
  // Popular games (FIND: popular) come first and show only there; the rest are split into light and deep
  const sort = id => (FIND[id].popular ? 'p' : isLight(id) ? 'l' : 'd');
  const group = (k, h) => `<section class="pf-group" aria-labelledby="pf-g-${k}"><h3 class="pf-grouph" id="pf-g-${k}">${GROUP_ART[k]}${h}</h3>
    <div class="pf-games">${Object.entries(GAMES).filter(([id]) => sort(id) === k).map(card).join('')}</div></section>`;
  const gameCards = group('p', W.groupPopular) + group('l', W.groupLight) + group('d', W.groupDeep);
  main.innerHTML = `
    <section class="pf-hero">
      <div><h1>${W.h1}</h1>
        <p>${W.hero}</p>
        <div class="pf-joinbar">
        <div class="pf-field"><label for="pf-code">${W.codeLabel}</label>
          <div class="pf-row"><input class="pf-input code" id="pf-code" maxlength="4" autocomplete="off" placeholder="${W.codePh}" aria-label="${W.codeAria}"><button class="pf-btn" type="button" data-act="join">${W.join}</button></div></div>
        ${quickStartHTML()}
        <div class="pf-herofoot"><p class="pf-me" id="pf-me">${meHTML()}</p>${installHTML()}</div>
      </div></div>
      <div class="pf-heroside">${heroFan()}</div>
    </section>
    <p class="pf-down" id="pf-down" role="status" hidden>${W.serverDown}</p>
    <div id="pf-busy" hidden></div>
    ${continueHTML()}
    <div id="pf-crewbox">${crewsHTML()}</div>
    <div class="pf-tiles"><section class="pf-tile pf-daily" id="pf-daily" aria-labelledby="pf-daily-h" hidden></section>
      <section class="pf-tile pf-weekly" id="pf-weekly" aria-labelledby="pf-weekly-h" hidden></section>
      ${nightHTML()}</div>
    <div class="pf-cols solo" id="pf-cols">
      <section class="pf-card pf-tables" id="pf-tables" hidden><h2 class="pf-h2">${W.waiting}</h2><div class="pf-list" id="pf-open"></div></section>
      <section class="pf-card" style="background:transparent;border:none;padding:0"><h2 class="pf-h2" id="pf-games-h">${W.games}</h2>
        ${finderHTML()}
        <div id="pf-games">${gameCards}</div></section>
    </div>`;
  wireFinder();
  $('pf-code').addEventListener('keydown', e => { if (e.key === 'Enter') join(); });

  /** Tables with friends (and the public weekly board) need a name they will know: ask if there is none, or only the default. */
  function needName(then) {
    if (myName() && !autoName()) return false;
    askName(v => { $('pf-me').innerHTML = meHTML(); then(); });
    return true;
  }
  /** weekly: true for the weekly challenge, 'daily' for today's deal (the server picks the game and its rules). */
  async function create(game, quick = false, side = '', level = botLevel(), short = false, weekly = false, teach = false, night = null, big = false, help = '') {
    if (help) teach = help === 'coach'; // against bots: off, suggested moves, or the coach (who needs them too)
    if (big) { /* this screen hosts: nobody plays on it, so it needs no name */ }
    else if (quick && !weekly) { ensureName(); $('pf-me').innerHTML = meHTML(); lsSet('lastbots', game); } // vs bots: no pop-up
    else if (needName(() => create(game, quick, side, level, short, weekly, teach, night))) return;
    warmGame(game);
    try {
      const r = await fetch(`${API}/api/rooms`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game, weekly: weekly === true, daily: weekly === 'daily', listed: false, hints: teach || (help ? help === 'moves' : lsGet('hints') === '1'), // nobody finds a table until its host makes it public
        level, quick: short, ...(night ? { night } : {}), ...(big ? { tv: PID } : {}), skin: looksOf(game).includes(pageLook) ? pageLook : '' }) });
      const b = await r.json();
      if (r.status === 429) { toast(W.tooMany); return; }
      { const at = await busyAt(r, b); if (at) { showBusy(at, true); return; } }
      if (!r.ok) throw new Error(b.error || 'failed');
      track('create', game, weekly === 'daily' ? 'daily' : weekly ? 'weekly' : night ? 'night' : quick ? 'bots' : 'friends');
      if (big) { location.hash = b.code + '~TV'; return; }
      sessionStorage.setItem('osg-autosit', b.code);
      if (teach) sessionStorage.setItem('osg-learn', b.code);
      if (quick) { sessionStorage.setItem('osg-quick', b.code); sessionStorage.setItem('osg-quickn', String(+quick || 2)); sessionStorage.setItem('osg-quickside', side || ''); }
      location.hash = b.code;
    } catch { toast(W.createFail); }
  }
  /** A guided first game: as few gentle bots as the game allows, its shorter version, and the coach (coach.js). */
  const learn = id => create(id, Math.max(1, GAMES[id].meta.minPlayers - 1), '', 'first', !!GAMES[id].meta.quick, false, true);
  /** The free game server is full for today: say when it opens again (and, after a tap, move there). */
  function showBusy(at, focus = false) {
    const box = $('pf-busy'); if (!box) return;
    box.innerHTML = busyHTML(at); box.hidden = false; $('pf-down').hidden = true;
    if (focus) { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); const h = box.querySelector('h2'); if (h) h.focus({ preventScroll: true }); }
  }
  /** This TV or laptop runs the table (#CODE~TV): the others join from their phones with the link. */
  const hostHere = plan => create(plan[0], false, '', undefined, false, false, false, plan.length > 1 ? plan.slice(1) : null, true);
  const showTable = () => askTV('', c => { if (!/^[A-Z]{4}(-[A-Z0-9]{6})?$/.test(c)) { toast(W.codeBad); return false; } location.hash = c + '~TV'; return true; });
  function join(code, back = false) { // back: returning to your own seat (Continue), so no name pop-up
    code = (code || $('pf-code').value || '').trim().toUpperCase();
    if (!/^[A-Z]{4}(-[A-Z0-9]{6})?$/.test(code)) { toast(W.codeBad); return; } // a private table's code comes with its key
    if (back) ensureName(); else if (needName(() => join(code))) return;
    sessionStorage.setItem('osg-autosit', code.slice(0, 4));
    location.hash = code;
  }
  function onClick(e) {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.open) gameSheet(t.dataset.open, onClick);
    else if (t.dataset.create) create(t.dataset.create);
    else if (t.dataset.quick) askBots(t.dataset.quick, (n, side, level, short, help) => create(t.dataset.quick, n, side, level, short, false, false, null, false, help));
    else if (t.dataset.act === 'join') join();
    else if (t.dataset.act === 'night') askNight(plan => create(plan[0], false, '', undefined, false, false, false, plan.slice(1)));
    else if (t.dataset.big) hostHere([t.dataset.big]);
    else if (t.dataset.act === 'bigscreen') { if (innerWidth < 800) tellHost(); else askNight(hostHere, true, showTable); }
    else if (t.dataset.act === 'quickstart') { const id = quickGame(), p = quickPlan(id); create(id, p.bots, p.side, p.level, p.short, false, false, null, false, helpFor(id)); }
    else if (t.dataset.act === 'rename') askName(() => { $('pf-me').innerHTML = meHTML(); }, myName());
    else if (t.dataset.join) join(t.dataset.join, t.classList.contains('pf-contbtn'));
    else if (t.dataset.report) { // report a name on the weekly board (once per name from this device)
      const did = deviceId() || lsGet('rid') || (lsSet('rid', newPid().slice(0, 24)), lsGet('rid')), done = lsGet('reported').split(',');
      if (!done.includes(t.dataset.report)) { fetch(`${API}/api/report`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ week: t.dataset.week, id: t.dataset.report, did }) }).catch(() => {}); lsSet('reported', [...done, t.dataset.report].slice(-50).join(',')); }
      t.disabled = true; toast(W.reported);
    }
    else if (t.dataset.weekly) create(t.dataset.weekly, 1, '', 'hard', false, true);
    else if (t.dataset.daily) create(t.dataset.daily, 1, '', 'hard', false, 'daily');
    else if (t.dataset.forget) { forgetCrew(t.dataset.forget); $('pf-crewbox').innerHTML = crewsHTML(); const h = $('pf-crews-h') || $('pf-games-h'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } } // keep keyboard focus on the page
  }
  main.addEventListener('click', onClick); main.addEventListener('pointermove', tilt, { passive: true });
  document.title = W.docHome;

  // Arriving from a game page's "Start a table" link (?create=<game>)
  const params = new URLSearchParams(location.search);
  // ...or its "Play vs bots" link (?bots=<game>); a friend's challenge (?beat=<score>) is kept for the results
  const wanted = params.get('create'), botsFor = params.get('bots'), teachFor = params.get('learn'), beat = params.get('beat');
  const forGame = GAMES[wanted] ? wanted : GAMES[botsFor] ? botsFor : GAMES[teachFor] ? teachFor : '';
  if (forGame && /^\d{1,4}$/.test(beat || '')) setChallenge(forGame, +beat);
  if (forGame) {
    ['create', 'bots', 'learn', 'beat'].forEach(k => params.delete(k));
    try { history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '') + location.hash); } catch { /* ignore */ }
    if (wanted === forGame) create(wanted); // asks for a name first if there isn't one
    else if (teachFor === forGame) learn(forGame);
    else askBots(forGame, (n, side, level, short, help) => create(forGame, n, side, level, short, false, false, null, false, help));
  }

  // This week's challenge: the game, time left, the best scores, and your own best (kept on this device). The same
  // answer carries today's deal (daily), shown at the top under Quick start, its board folded away.
  function drawDeals(wk) {
    const d = wk.daily, dbox = $('pf-daily');
    if (d && dbox && GAMES[d.game]) {
      const dname = (lookName(d.game, pageLook) || GAMES[d.game].meta.name).replace(/ \(.*\)$/, ''), [day, dbest] = lsGet('daily-best').split(':');
      dbox.innerHTML = `${challengeBand('daily', W.dailyH, d.game)}<div class="pf-chbody">
        <p class="pf-note">${langHTML(W.dailyWhat(dname))}</p>
        <div class="pf-row"><button class="pf-btn" type="button" data-daily="${d.game}">${W.dailyPlay}</button>${day === d.day && dbest ? `<span class="pf-note">${W.weeklyYours(esc(dbest))}</span>` : ''}</div>
        ${d.top && d.top.length ? `<details class="pf-daily-board"><summary>${W.dailyTop(esc(d.total))}</summary><ol class="pf-wk-top">${d.top.slice(0, 10).map(x => `<li><span>${esc(x.name)}</span><b>${esc(x.score)}</b>${x.id && x.name !== 'Player' ? `<button type="button" class="pf-linkbtn pf-report" data-report="${esc(x.id)}" data-week="${esc(d.day)}" aria-label="${esc(W.reportName(x.name))}" title="${esc(W.reportName(x.name))}">⚑</button>` : ''}</li>`).join('')}</ol></details>` : ''}</div>`;
      dbox.hidden = false;
    }
    const box = $('pf-weekly'); if (!box || !GAMES[wk.game]) return;
    const g = GAMES[wk.game], name = (lookName(wk.game, pageLook) || g.meta.name).replace(/ \(.*\)$/, '');
    const left = Math.floor((wk.ends - Date.now()) / 86400e3), mine = lsGet('weekly-' + wk.week);
    box.innerHTML = `${challengeBand('weekly', W.weeklyH, wk.game)}<div class="pf-chbody">
      <p style="margin:0">${langHTML(W.weeklyWhat(name, W.weeklyLeft(left)))}</p>
      <div class="pf-row"><button class="pf-btn primary" type="button" data-weekly="${wk.game}">${W.weeklyPlay}</button>${mine ? `<span class="pf-note">${W.weeklyYours(esc(mine))}</span>` : ''}</div>
      <details class="pf-daily-board"><summary>${W.weeklyTop}</summary>${W.weeklyHow && W.weeklyHow[wk.game] ? `<p class="pf-note">${W.weeklyHow[wk.game]}</p>` : ''}${wk.top && wk.top.length ? `<ol class="pf-wk-top">${wk.top.slice(0, 5).map(x => `<li><span>${esc(x.name)}</span><b>${esc(x.score)}</b>${x.id && x.name !== 'Player' ? `<button type="button" class="pf-linkbtn pf-report" data-report="${esc(x.id)}" data-week="${esc(wk.week)}" aria-label="${esc(W.reportName(x.name))}" title="${esc(W.reportName(x.name))}">⚑</button>` : ''}</li>`).join('')}</ol>` : `<p class="pf-note" style="margin:0">${W.weeklyNone}</p>`}
      <p class="pf-note" style="margin:0">${W.weeklyOnline}</p></details></div>`;
    box.hidden = false;
  }
  // Last time's answer is shown at once while it still holds; otherwise the cards keep their place, so nothing jumps.
  {
    let had = null; try { had = JSON.parse(lsGet('deals') || 'null'); } catch { /* old copy */ }
    const holds = had && had.ends > Date.now() && had.daily && had.daily.ends > Date.now(), same = wk => JSON.stringify({ ...wk, now: 0 });
    if (holds) drawDeals(had);
    else for (const [kind, head] of [['daily', W.dailyH], ['weekly', W.weeklyH]]) { const b = $('pf-' + kind); b.innerHTML = challengeBand(kind, head); b.classList.add('pf-soon'); b.hidden = false; }
    const settle = () => document.querySelectorAll('.pf-soon').forEach(b => { b.classList.remove('pf-soon'); if (!b.querySelector('button')) b.hidden = true; });
    fetch(`${API}/api/weekly`).then(r => r.json()).then(wk => { if (!holds || same(wk) !== same(had)) drawDeals(wk); settle(); lsSet('deals', JSON.stringify(wk)); }).catch(settle);
  }

  // The open-tables list refreshes every 15 s while you're looking, once a minute after 3 idle minutes, and stops
  // after 15 (any tap, key or return to the tab wakes it): each refresh costs the free game server a request.
  let alive = true, timer = null, fails = 0, lastActive = Date.now();
  const nextIn = () => { const idle = Date.now() - lastActive; return idle > 15 * 60e3 ? 0 : idle > 3 * 60e3 ? 60e3 : 15e3; };
  const wake = () => { const sleeping = !nextIn(); lastActive = Date.now(); if (sleeping && alive && !document.hidden) { clearTimeout(timer); poll(); } };
  ['pointerdown', 'keydown', 'scroll'].forEach(ev => addEventListener(ev, wake, { passive: true }));
  const onVis = () => { if (!document.hidden) wake(); }; document.addEventListener('visibilitychange', onVis);
  const schedule = () => { const t = nextIn(); if (alive && t) timer = setTimeout(poll, t); };
  async function poll() {
    if (document.hidden) { schedule(); return; } // no polling from a background tab
    try {
      const r = await fetch(`${API}/api/rooms`); const b = await r.json(); fails = 0; $('pf-down').hidden = true;
      if (!alive) return;
      const at = await busyAt(r, b);
      if (at) { showBusy(at); $('pf-tables').hidden = true; $('pf-cols').classList.add('solo'); clearTimeout(timer); timer = setTimeout(poll, busyRecheck(at)); return; } // busy: check again rarely
      $('pf-busy').hidden = true;
      // Only tables someone is actually sitting at, newest few first; hide the panel when there are none.
      const rooms = (b.rooms || []).filter(t => t.seats > 0 && t.seats < t.max).slice(0, 3);
      $('pf-tables').hidden = !rooms.length; $('pf-cols').classList.toggle('solo', !rooms.length);
      $('pf-open').innerHTML = rooms.length ? rooms.map(t => `<div class="pf-trow"><span class="c">${esc(t.code)}</span>
          <span class="m"><b>${esc(t.hostName || W.someone)}</b> · ${langHTML(bare(lookName(t.game, t.skin) || (GAMES[t.game] && GAMES[t.game].meta.name) || t.game))} · ${W.seatedOf(t.seats, t.max)}${lookName(t.game, t.skin) ? ` · ${langHTML(bare(LOOKS[t.skin].label))}` : ''}${t.hints ? ` · ${W.hintsOn}` : ''}</span>
          <button class="pf-btn" type="button" data-join="${esc(t.code)}">${W.join}</button></div>`).join('')
        : '';
    } catch {
      fails++;
      if (alive && fails >= 2) { $('pf-tables').hidden = true; $('pf-cols').classList.add('solo'); $('pf-down').hidden = false; }
    }
    schedule();
  }
  poll();
  // The tour no longer opens by itself; it runs when asked for (the header Tour button).
  if (takePendingTour()) { setTimeout(() => { if (alive) tourMod().then(t => t.startTour()).catch(() => {}); }, 300); }
  return { kind: 'home', destroy() { alive = false; clearTimeout(timer); ['pointerdown', 'keydown', 'scroll'].forEach(ev => removeEventListener(ev, wake)); document.removeEventListener('visibilitychange', onVis); main.removeEventListener('click', onClick); main.removeEventListener('pointermove', tilt); tourMod().then(t => t.closeTour()).catch(() => {}); } };
}
