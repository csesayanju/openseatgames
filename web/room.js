// Open Seat Games website: a table room: lobby, the game board, the shared results panel, reactions.
import { play, isMuted } from './sfx.js?v=mycy11ya';
import { deviceId, track } from './stats.js?v=mycy11ya';
import { qrSVG } from './qr.js?v=mycy11ya';
import { siteLook, wordsFor, SWATCH } from './looks.js?v=mycy11ya';
import { startMusic, stopMusic, isMusicOn } from './music.js?v=mycy11ya';
import { warmGame, GAMES, LOOKS, REACT, blurbFor, timeFor, SIDES, sideChips, pageLook, W, showLook, picker, bnOn, lookName, WS_API, $, esc, langHTML, lsSet, PID, myName, canShare, toast, rememberTable, forgetTable, turnAlert, setConn, tourMod, setTourButton, levelChips, quickChip, seg, flip, lsGet, newPid, siteBase, tableLink, gameLink, challengeFor, rememberCrew, API, busyHTML, bare } from './core.js?v=mycy11ya';
import { busyAt, busyRecheck } from './busy.js?v=mycy11ya';
import { DEMOS } from './games/demos.js?v=mycy11ya';
import { still } from './games/motion.js?v=mycy11ya';
import { wantsEnglish } from './games/reword.js?v=mycy11ya';
import { phoneBoard } from './phone.js?v=mycy11ya';
import { makeDock } from './dock.js?v=mycy11ya';
import { tape, playBack, closeReplay } from './replay.js?v=mycy11ya';
import { nightWords, planChips, togglePlan, timeLine, scoreHTML, listHTML, gameNo, champLine, nextName, askTV } from './night.js?v=mycy11ya';
import { tvPanel } from './tv.js?v=mycy11ya';
import { reviewWords } from './reviewwords.js?v=mycy11ya';

/* ================= room ================= */
const BAR_ICON = {
  invite: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.3 1.3M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.3-1.3"/>',
  home: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
};
/** A button in the table's bar: words, or on a phone in a game just the picture (the words stay for screen readers). */
const barLabel = k => `<svg class="pf-bi" viewBox="0 0 24 24" aria-hidden="true">${BAR_ICON[k]}</svg><span class="pf-bt">${k === 'home' ? W.allGames : canShare() ? W.share : W.copy}</span>`;
/** `big`: this is the big screen in the room (tv.js), a watcher that shows the board to everybody. */
export function roomView(code, key = '', big = false) {
  const main = $('main');
  main.innerHTML = `<div class="pf-tablebar"><span class="code">${esc(code)}</span><span class="game" id="pf-gname"></span><span class="sp"></span>
      <span class="pf-reactwrap" id="pf-reactwrap" hidden><button class="pf-btn pf-iconbtn" type="button" data-act="reactmenu" id="pf-reactbtn" aria-expanded="false" aria-controls="pf-reacts" aria-label="${W.react}">😊</button>
        <span class="pf-reacts" id="pf-reacts" role="group" aria-label="${W.react}" hidden>${REACT.map((e, i) => `<button type="button" data-react="${i}" aria-label="${W.reactNames[i]}">${e}</button>`).join('')}</span></span><button class="pf-btn" type="button" data-act="invite">${barLabel('invite')}</button><button class="pf-btn" type="button" data-act="home">${barLabel('home')}</button></div>
    <div id="pf-room"><p class="pf-note">${W.joining(esc(code))}</p></div><p class="pf-sr" id="pf-reactlive" aria-live="polite"></p><p class="pf-sr" id="pf-announce" role="status" aria-live="polite"></p>`;
  const roomEl = $('pf-room'), tv = big ? tvPanel(main, code) : null, tvPid = big ? newPid() : '';
  let tvOpen = false; // the big screen's host controls are open
  let plan = null; // the host is changing tonight's games: the list so far
  document.title = W.docTable(code);
  let ws = null, alive = true, snap = null, retry = 0, retryTimer = null, pingTimer = null;
  let busyUntil = 0, busyChecked = 0; // the game server is full for today (free plan): until when, and when we last asked
  let gameView = null, gameMod = null, gameEl = null, mode = null, confirmClose = false;
  // sound bookkeeping: newest log entry heard, and what the last snapshot looked like
  let lastSeq = null, wasMyTurn = false, wasOver = false, lastStatus = null, lastActor = null;
  let autosit = sessionStorage.getItem('osg-autosit') === code;
  sessionStorage.removeItem('osg-autosit');
  let quick = sessionStorage.getItem('osg-quick') === code, quickSent = -1; // Play vs bots: add the chosen number of bots and start
  const quickBots = +sessionStorage.getItem('osg-quickn') || 2, quickSide = sessionStorage.getItem('osg-quickside') || ''; sessionStorage.removeItem('osg-quickn'); sessionStorage.removeItem('osg-quickside');
  sessionStorage.removeItem('osg-quick');
  let shownResults = '', pickOpen = false, settingsOpen = false, resultHead = '';
  // move timer and last move: server clock offset, the last move seen, log lines added since your own last move
  let clockOff = 0, lastN = 0, warned = 0; const fresh = new Set();
  const past = tape(); let phone = null, dock = null; // (dock.js: the confirm button on a laptop) the others' moves since yours (replay.js); the board's tabs on a phone (phone.js)
  let heard = [], scores = null; // the others' newest log lines (copies, to read out), and the last scores read out
  const clockTimer = setInterval(() => { if (mode === 'game') renderTurn(); }, 1000);

  function connect() {
    if (!alive) return;
    const name = myName() || 'Guest';
    try { ws = big ? new WebSocket(`${WS_API}/api/rooms/${code}/ws?pid=${tvPid}&tv=1&by=${PID}${key ? `&key=${key}` : ''}`) : new WebSocket(`${WS_API}/api/rooms/${code}/ws?pid=${PID}&name=${encodeURIComponent(name)}${deviceId() ? `&did=${deviceId()}` : ''}${key ? `&key=${key}` : ''}`); }
    catch { scheduleRetry(); return; }
    let opened = false;
    ws.onopen = () => {
      opened = true; retry = 0; busyUntil = 0; heldSent = false; setConn('');
      clearInterval(pingTimer); pingTimer = setInterval(() => { try { ws.send('ping'); } catch {} }, 30000);
    };
    ws.onmessage = ev => {
      if (ev.data === 'pong') return;
      let m; try { m = JSON.parse(ev.data); } catch { return; }
      if (m.t === 'state') onState(m);
      else if (m.t === 'error' && m.code === 'name') toast(W.nameHidden);
      else if (m.t === 'error' && m.code === 'nightfull') { play('error'); toast(nightWords().full); }
      else if (m.t === 'error' && (m.code === 'undo' || m.code === 'report' || m.code === 'reportfail')) { play('error'); reportAnswer(m.code); toast(W[{ undo: 'undoNo', report: 'reportMax', reportfail: 'reportFail' }[m.code]]); }
      else if (m.t === 'reported') { reportAnswer('ok'); toast(W.reportOk); }
      else if (m.t === 'error' && m.code === 'review') { record = false; if (mode === 'game') renderResults(); }
      else if (m.t === 'error' && m.code === 'turn') { play('error'); toast(W.notYourTurn); if (gameView) gameView.error(); if (mode === 'game' && snap) renderHints(); }
      else if (m.t === 'error') { play('error'); toast(say(m.msg)); if (gameView) gameView.error(); if (mode === 'game' && snap) renderHints(); }
      else if (m.t === 'review') gotRecord(m);
      else if (m.t === 'react') showReaction(m);
      else if (m.t === 'preview') askConfirm(m);
      else if (m.t === 'private') { alive = false; showPrivate(); }
      else if (m.t === 'missing') { alive = false; forgetTable(code); showMissing(); }
      else if (m.t === 'closed') { alive = false; forgetTable(code); toast(W.closed(code)); location.hash = ''; }
    };
    ws.onclose = ev => {
      clearInterval(pingTimer);
      if (!alive || ev.code === 4404 || ev.code === 4410) return;
      if (opened) scheduleRetry(); else checkBusy(); // never got in: maybe the server is full for today
    };
  }
  /** The socket could not open. A browser can't see why, so ask the API (at most every 20 s): busy, or just a blip? */
  async function checkBusy() {
    let at = 0;
    if (Date.now() - busyChecked > 20e3) { busyChecked = Date.now(); try { at = await busyAt(await fetch(`${API}/api/rooms`)); } catch { /* offline: keep retrying */ } }
    if (!alive) return;
    if (at) showBusy(at); else scheduleRetry();
  }
  /** Busy today: a friendly panel instead of the table, and one quiet retry every 10 minutes (or at the reset). */
  function showBusy(at) {
    busyUntil = at; setConn('');
    if (mode === 'game') teardownGame();
    mode = null;
    roomEl.innerHTML = busyHTML(at, `<div class="pf-row"><button class="pf-btn primary" type="button" data-act="busyretry">${W.retry}</button><button class="pf-btn" type="button" data-act="home">${W.allGames}</button></div>`);
    clearTimeout(retryTimer); retryTimer = setTimeout(() => { busyChecked = 0; connect(); }, busyRecheck(at));
  }
  function scheduleRetry() {
    setConn(W.reconnecting);
    const d = Math.min(10000, 800 * 2 ** retry++);
    clearTimeout(retryTimer); retryTimer = setTimeout(connect, d);
  }
  /** Back online, or the tab is shown again (a phone waking up): reconnect now, not after the backoff. */
  function wake() {
    if (!alive || document.hidden) return;
    if (busyUntil) return; // busy today: the panel's own timer and Try again button reconnect
    if (!ws || ws.readyState > 1) { clearTimeout(retryTimer); retry = 0; connect(); }
  }
  window.addEventListener('online', wake); window.addEventListener('pageshow', wake); document.addEventListener('visibilitychange', wake);
  /** A board's pop-up (role="dialog"): give it a name, move focus into it, keep Tab inside, and return focus when it closes. */
  let dialogMO = null, openDialog = null, opener = null;
  const FOCUSABLE = 'button:not([disabled]),a[href],input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';
  const selectorFor = a => {
    if (!a || a === document.body) return null;
    if (a.id) return '#' + CSS.escape(a.id);
    const d = [...a.attributes].filter(x => x.name.startsWith('data-') || x.name === 'aria-label');
    return d.length ? a.tagName.toLowerCase() + d.map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join('') : null;
  };
  function watchDialogs(root) {
    if (dialogMO) dialogMO.disconnect();
    let lastFocus = null; // the last control focused outside a dialog: the one that opened it
    root.addEventListener('focusin', e => { if (!e.target.closest('[role="dialog"]')) lastFocus = selectorFor(e.target); });
    root.addEventListener('pointerdown', e => { const b = e.target.closest(FOCUSABLE); if (b && !b.closest('[role="dialog"]')) lastFocus = selectorFor(b); });
    dialogMO = new MutationObserver(() => {
      const d = root.querySelector('[role="dialog"]');
      if (d) { // a pop-up is open (boards may redraw it, so check every time rather than once)
        if (!openDialog) { const a = document.activeElement; opener = a && root.contains(a) && !d.contains(a) ? selectorFor(a) : lastFocus; }
        openDialog = d;
        if (!d.hasAttribute('aria-label') && !d.hasAttribute('aria-labelledby')) {
          const h = d.querySelector('h1,h2,h3'); if (h) { if (!h.id) h.id = 'pf-dlg-h'; d.setAttribute('aria-labelledby', h.id); }
        }
        if (!d.contains(document.activeElement)) { const f = d.querySelector(FOCUSABLE); if (f) f.focus({ preventScroll: true }); else { d.tabIndex = -1; d.focus({ preventScroll: true }); } }
      } else if (!d && openDialog) {
        openDialog = null;
        const back = opener && root.querySelector(opener); opener = null;
        if (back && (!document.activeElement || document.activeElement === document.body || !document.contains(document.activeElement))) back.focus({ preventScroll: true });
      }
    });
    dialogMO.observe(root, { childList: true, subtree: true });
  }
  function trapTab(e) {
    if (e.key !== 'Tab' || !openDialog || !document.contains(openDialog)) return;
    const f = [...openDialog.querySelectorAll(FOCUSABLE)]; if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); }
  }
  document.addEventListener('keydown', trapTab);
  /** Tell screen readers what just happened at the table (turns, moves, the result). */
  // Lines that come close together (bots moving one after another) are said as one message, so a quick
  // second move doesn't cut the first one off.
  let announceTimer = 0, announceAt = 0, toSay = [];
  function announce(text) {
    const el = $('pf-announce'); if (!el || !text) return;
    if (Date.now() - announceAt > 1500) toSay = [];
    toSay = [...toSay, text].slice(-6); announceAt = Date.now();
    clearTimeout(announceTimer); el.textContent = '';
    announceTimer = setTimeout(() => { el.textContent = toSay.join(' '); }, 60); // clear first, so the same words are read again
  }
  /** Float a reaction up the screen with the sender's name. */
  function showReaction(m) {
    if (!snap || !REACT[m.e]) return;
    const s = snap.room.seats[m.seat]; if (!s) return;
    const el = document.createElement('div');
    el.className = 'pf-float'; el.setAttribute('aria-hidden', 'true');
    // over the sender's seat on the board when it's on screen, else rising from the bottom
    const spot = roomEl.querySelector(`[data-seat="${m.seat}"]`), b = spot && spot.getBoundingClientRect();
    if (b && b.height && b.bottom > 40 && b.top < innerHeight - 40) {
      el.classList.add('at'); el.style.left = `${Math.round(b.left + Math.min(b.width, 220) / 2)}px`; el.style.top = `${Math.round(Math.max(8, b.top))}px`;
    } else el.style.left = `${12 + ((m.seat * 23) % 70)}%`;
    el.innerHTML = `<span class="e">${REACT[m.e]}</span><span class="n">${esc(s.name)}</span>`;
    document.body.appendChild(el);
    const live = $('pf-reactlive'); if (live) live.textContent = `${s.name}: ${W.reactNames[m.e]}`;
    setTimeout(() => el.remove(), 2600);
  }
  const send = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); else toast(W.offline); };
  /* The bots wait while you read: the guide, or what the round brought (the server does this only when the rest of the
     table is bots). Told again after a dropped connection. */
  const reading = new Set(); let heldSent = false;
  function hold(why, on) {
    if (on) reading.add(why); else reading.delete(why);
    tellHold();
    if (!on) setTimeout(showMoment, 200); // a turn that began under the guide or the last round's result
  }
  function tellHold() {
    const on = reading.size > 0;
    if (on === heldSent || !ws || ws.readyState !== 1) return;
    heldSent = on; ws.send(JSON.stringify({ t: 'reading', on }));
  }
  /* The reveal: when a round in which everyone picked at once has been settled, show how it went before the next one.
     A board offers it as reveal(): { id, pane, gain } - the round's number, its own "last round" panel (copied here, so
     it is already in the look's words) and what you scored. */
  let revealed = null, revealAt = 0, revealTimer = 0;
  function closeReveal() {
    const box = $('pf-reveal'); hold('reveal', false); clearTimeout(revealTimer);
    if (!box) return;
    const had = box.contains(document.activeElement);
    box.remove(); document.removeEventListener('keydown', revealKey, true);
    if (had && gameEl) { gameEl.tabIndex = -1; gameEl.focus({ preventScroll: true }); }
  }
  function revealKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeReveal(); } else if (e.key === 'Tab') { e.preventDefault(); $('pf-reveal').querySelector('button').focus(); }
  }
  function checkReveal() {
    if (big && snap.room.status === 'over') { closeReveal(); return; } // the results show every round, and the host's buttons must not be covered
    const r = gameView && gameView.reveal ? gameView.reveal() : null, id = r ? r.id : -1, before = revealed;
    if (!r && snap.ranking) return; // a board that leaves its last round to the results
    revealed = id;
    if (before === null || id === before) return; // the first look at this table, or nothing new
    closeReveal();
    if (id < before) return; // a rematch, or a move taken back
    if (!snap.room.timer) hold('reveal', true);
    clearTimeout(revealTimer); revealTimer = setTimeout(showReveal, still() ? 80 : r.wait || 80); // a board that plays the round out on its map first asks for the time; else once the board's words are in the look's language
  }
  function showReveal() {
    const r = alive && mode === 'game' && gameView && gameView.reveal ? gameView.reveal() : null;
    if (!r || document.querySelector('.pf-tour,.pf-demo')) { hold('reveal', false); return; }
    const pane = r.pane.cloneNode(true); pane.hidden = false;
    pane.querySelectorAll('[tabindex],[id]').forEach(x => { x.removeAttribute('tabindex'); x.removeAttribute('id'); });
    pane.querySelectorAll('button').forEach(b => { const s = document.createElement('span'); s.className = b.className; s.innerHTML = b.innerHTML; b.replaceWith(s); }); // only a picture of the board: nothing to press
    const h = pane.querySelector('h2'); if (h) h.id = 'pf-reveal-h';
    const box = document.createElement('div');
    box.id = 'pf-reveal'; box.className = 'pf-ask';
    box.innerHTML = `<div class="pf-ask-card" role="dialog" aria-modal="true" aria-labelledby="pf-reveal-h">${Number.isFinite(r.gain) ? `<p class="pf-gain"><span>${W.you}</span> <b>${r.gain < 0 ? '−' + -r.gain : '+' + r.gain}</b></p>` : ''}
      <div class="pf-reveal-in ${gameEl.className.replace('pf-gamewrap', '')}"></div><button class="pf-btn primary" type="button">${W.goOn}</button></div>`;
    box.querySelector('.pf-reveal-in').appendChild(pane);
    revealAt = Date.now();
    // a second tap meant for the board must not close it unseen
    box.addEventListener('click', e => { if ((e.target === box || e.target.closest('button')) && Date.now() - revealAt > 450) closeReveal(); });
    document.body.appendChild(box);
    document.addEventListener('keydown', revealKey, true);
    box.querySelector('button').focus({ preventScroll: true });
    if (snap.room.timer || snap.room.you < 0) revealTimer = setTimeout(closeReveal, 7000); // the clock is running, or you are only watching
  }
  /* "Confirm each move" (per device): the server checks and describes the move, then you send it or change it */
  const confirmOn = () => lsGet('confirm') === '1';
  let hintBack = 0; // the timer that gives the suggestion buttons back if a tapped move gets no answer
  const sendMove = move => { if (coach) coach.moved(); return (confirmOn() ? send({ t: 'preview', move }) : send({ t: 'move', move })); };
  function closeConfirm(resetBoard) {
    const box = $('pf-confirm'); if (!box) return;
    box.remove(); document.removeEventListener('keydown', confirmKey, true);
    if (resetBoard && gameView && snap) keepFocus(() => gameView.update(snap)); // undo any picks the board made for that move
  }
  function confirmKey(e) { if (e.key === 'Escape') { e.preventDefault(); closeConfirm(true); } }
  function askConfirm(m) {
    closeConfirm(false);
    if (mode !== 'game' || !snap) return;
    const box = document.createElement('div');
    box.id = 'pf-confirm'; box.className = 'pf-confirm-bar'; box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-labelledby', 'pf-confirm-q');
    box.innerHTML = `<p id="pf-confirm-q"><b>${W.confirmQ}</b> ${esc(say(m.text || ''))}</p>
      <div class="pf-row"><button class="pf-btn primary" type="button" data-cf="send">${W.sendMove}</button><button class="pf-btn" type="button" data-cf="change">${W.changeMove}</button>
      <button class="pf-linkbtn" type="button" data-cf="stop">${W.stopAsking}</button></div>`;
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-cf]'); if (!b) return;
      if (b.dataset.cf === 'change') { closeConfirm(true); return; }
      if (b.dataset.cf === 'stop') lsSet('confirm', '');
      closeConfirm(false); send({ t: 'move', move: m.move });
    });
    document.body.appendChild(box);
    document.addEventListener('keydown', confirmKey, true);
    box.querySelector('[data-cf="send"]').focus();
  }

  /** A code with no table: try another code right here, or start a new table. */
  /** A private table refused us: we need the invite link, not just the code. */
  function showPrivate() {
    { const inv = main.querySelector('[data-act="invite"]'); if (inv) inv.hidden = true; } // we have no key to share
    roomEl.innerHTML = `<div class="pf-card"><p style="margin:0;font-weight:600">${W.privateTable(esc(code))}</p>
      <div class="pf-row"><button class="pf-btn primary" type="button" data-act="newtable">${W.newTable}</button><button class="pf-btn" type="button" data-act="home">${W.allGames}</button></div></div>`;
  }
  /** The code to put in invite links: with the key when the table is private. */
  const linkCode = r => (r && r.private && r.key ? `${code}-${r.key}` : code);
  function showMissing() {
    roomEl.innerHTML = `<div class="pf-card"><p style="margin:0;font-weight:600">${W.noTable(esc(code))}</p>
      <p class="pf-note">${W.typo}</p>
      <div class="pf-field"><label for="pf-code2">${W.tryCode}</label>
        <div class="pf-row"><input class="pf-input code" id="pf-code2" maxlength="4" autocomplete="off" placeholder="${W.codePh}"><button class="pf-btn" type="button" data-act="trycode">${W.join}</button></div></div>
      <div class="pf-row"><button class="pf-btn primary" type="button" data-act="newtable">${W.newTable}</button></div></div>`;
    const inp = $('pf-code2'); inp.addEventListener('keydown', e => { if (e.key === 'Enter') tryCode(); }); inp.focus();
  }
  function tryCode() {
    const c = ($('pf-code2').value || '').trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(c)) { toast(W.codeBad); return; }
    if (big) { location.hash = c + '~TV'; return; }
    sessionStorage.setItem('osg-autosit', c); location.hash = c;
  }

  async function onState(m) {
    if (snap && m.room.last && (!snap.room.last || m.room.last.n !== snap.room.last.n) && !(m.room.together && m.room.last.seat !== m.room.you && onMove(m.room))) closeConfirm(false); // in a game where everyone picks at once, others' picks leave yours open
    snap = m; if (m.room.now) clockOff = m.room.now - Date.now();
    const g = GAMES[m.room.game];
    if ((m.room.skin || '') !== pageLook) { showLook(m.room.skin || ''); redrawBar(); }
    $('pf-gname').innerHTML = langHTML(lookName(m.room.game, m.room.skin) && W !== wordsFor('') ? lookName(m.room.game, m.room.skin).replace(/ \(.*\)$/, '') : (g ? g.meta.name : m.room.game) + (lookName(m.room.game, m.room.skin) ? ` · ${lookName(m.room.game, m.room.skin)}` : ''));
    $('pf-reactwrap').hidden = m.room.you < 0; // reactions are for the people at the table
    // Play vs bots: sit, add the bots and start in one go, not one server answer at a time
    if (quick && autosit && m.room.status === 'lobby' && m.room.you < 0 && !m.room.seats.length && myName()) {
      autosit = quick = false; send({ t: 'sit' });
      for (let n = 1; n < Math.max(m.room.min, Math.min(1 + quickBots, m.room.max)); n++) send({ t: 'addBot' });
      if (quickSide && SIDES[m.room.game]) send({ t: 'side', side: quickSide });
      send({ t: 'start' });
      setTimeout(() => { if (alive && snap && snap.room.status === 'lobby') { quick = true; onState(snap); } }, 4000); // something got lost: go on step by step
    }
    if (autosit && m.room.status === 'lobby' && m.room.you < 0 && m.room.seats.length < m.room.max && myName()) { autosit = false; send({ t: 'sit' }); }
    if (m.room.you >= 0) rememberTable({ code, game: m.room.game, skin: m.room.skin || '', status: m.room.status });
    if (quick && m.room.status === 'lobby' && m.room.isHost) {
      const n = m.room.seats.length, target = Math.max(m.room.min, Math.min(1 + quickBots, m.room.max));
      if (n < target && quickSent !== n) { quickSent = n; send({ t: 'addBot' }); }
      else if (n >= target) { quick = false; if (quickSide && SIDES[m.room.game]) send({ t: 'side', side: quickSide }); send({ t: 'start' }); }
    }
    if (m.room.status === 'lobby') warmGame(m.room.game);
    if (m.room.status === 'lobby' || !m.view) { if (mode !== 'lobby') teardownGame(); mode = 'lobby'; lastStatus = m.room.status; renderLobby(); return; }
    if (mode !== 'game') {
      mode = 'game'; main.classList.add('pf-ingame'); revealed = null;
      if (m.room.you >= 0 && lsGet(`howto-${m.room.game}`) !== '1') hold('tour', true); // the guide is about to open: no bot moves before it is read
      roomEl.innerHTML = `<p class="pf-note" id="pf-watch" hidden>${W.watching}</p><div class="pf-turnrow"><p class="pf-turnline" id="pf-turnline" hidden></p><button class="pf-btn pf-replaybtn" id="pf-replaybtn" type="button" data-act="replay" hidden></button></div><div class="pf-undo" id="pf-undo" hidden><button class="pf-btn" type="button" data-act="undo"><span aria-hidden="true">↶</span> ${W.undo}</button></div><section class="pf-results" id="pf-results" hidden aria-live="polite"></section><section class="pf-hints" id="pf-hints" hidden aria-live="polite"></section><div id="pf-game" class="pf-gamewrap"></div><p class="pf-tablefoot" id="pf-tablefoot" hidden><button class="pf-linkbtn" type="button" data-act="report">${W.reportBtn}</button></p>`;
      $('pf-hints').addEventListener('click', e => {
        const k = e.target.closest('button[data-coach]'); if (k && coach) { if (k.dataset.coach === 'stop') stopCoach(); else coach.show(x => phone && phone.show(x)); return; }
        const b = e.target.closest('button[data-hint]'); if (!b || !snap || !snap.hints) return;
        const h = snap.hints[+b.dataset.hint]; if (!h) return;
        $('pf-hints').querySelectorAll('[data-hint]').forEach(x => { x.disabled = true; });
        play('hint'); if (coach) coach.moved();
        send({ t: 'move', move: h.move });
        // a new board redraws the suggestions; if none comes (a dropped message), give the buttons back instead of leaving them dead
        clearTimeout(hintBack); hintBack = setTimeout(() => { if (mode === 'game' && snap) renderHints(); }, 4000);
      });
      gameEl = $('pf-game');
      watchDialogs(gameEl);
      gameEl.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b && !b.disabled) play('tap'); });
      let mod;
      try { mod = await g.load(); } catch {
        if (!alive) return;
        mode = null;
        roomEl.innerHTML = `<div class="pf-card"><p style="margin:0;font-weight:600">${W.loadFail}</p><div class="pf-row"><button class="pf-btn primary" type="button" data-act="retryload">${W.retry}</button></div></div>`;
        return;
      }
      if (!alive || mode !== 'game') return;
      gameMod = mod;
      if (big || !m.room.tv) startMusic(lookName(m.room.game, m.room.skin) ? m.room.skin : m.room.game);
      gameView = mod.mount(gameEl, { send: sendMove, command: send, toast, table: true, skin: m.room.skin || '' });
      if (tv) tv.board(gameEl); else { phone = phoneBoard(gameEl, m.room.game, guideLook(), main); dock = makeDock(gameEl); }
      setTourButton(true);
      // First time this device plays this game: show the illustrated How to play once the board has drawn.
      if (m.room.you >= 0 && lsGet(`howto-${m.room.game}`) !== '1') setTimeout(() => { if (alive && mode === 'game') gameTour(); }, 600);
      else { hold('tour', false); if (sessionStorage.getItem('osg-learn') === code && m.room.you >= 0) startCoach(); }
    }
    const w = $('pf-watch'); if (w) w.hidden = m.room.you >= 0;
    renderHints();
    const prevTop = logTop();
    if (gameView) keepFocus(() => gameView.update(snap));
    renderUndo(m); if (phone) phone.update(m.room.status === 'playing' && (m.room.actors || []).includes(m.room.you));
    past.keep(m); renderReplay();
    $('pf-tablefoot').hidden = m.room.you < 0;
    markLast(m, prevTop);
    tellHold(); checkReveal(); keepAwake();
    if (!big && m.room.tv && !quiet) { quiet = true; stopMusic(); } // the big screen plays the music for the room
    renderTurn();
    renderResults(); // after the board has this state: it supplies the score details
    if (tv) { tellTV(); setTimeout(() => { if (alive && mode === 'game' && snap === m) tellTV(); }, 120); }
    sounds(m);
    turnMoment();
  }
  let quiet = false;
  const tellTV = () => tv.update(snap, tvNews(), tvTools(snap.room));
  /** The big screen's own buttons while it runs the table: what comes next after a game, and the settings during one. */
  function tvTools(r) {
    if (!r.isHost) return '';
    const L = nightWords(), g = GAMES[r.game], v = r.night;
    if (r.status === 'over') {
      const more = v && v.plan.length;
      return `<div class="tv-host">${more ? `<button class="pf-btn primary" type="button" data-act="nextgame">${langHTML(L.next(nextName(v, r.skin)))}</button>` : ''}<button class="pf-btn${more ? '' : ' primary'}" type="button" data-act="rematch">${v ? L.again : W.rematch}</button>
        ${v ? `<button class="pf-btn" type="button" data-act="${plan ? 'plandone' : 'planedit'}">${plan ? L.done : more ? L.edit : L.add}</button>` : `<button class="pf-btn" type="button" data-act="another" aria-expanded="${pickOpen}">${W.another}</button>`}${closeAsk(r)}</div>`;
    }
    return `<div class="tv-host"><button class="pf-btn" type="button" data-act="tvtools" aria-expanded="${tvOpen}">${L.tools}</button>${tvOpen ? `${timerChips(r)}
      ${g && g.meta.bots && r.seats.some(x => x.bot) ? levelRow(r) : ''}${closeAsk(r)}` : ''}</div>`;
  }
  /** The host, on a phone, while a big screen shows the table: let it run the game. */
  const giveTV = r => (r.isHost && r.tv && !r.tvHost && !r.weekly ? `<div class="pf-givetv"><span>📺 ${esc(nightWords().seen)}</span><button class="pf-btn" type="button" data-act="tvgive">${nightWords().give}</button></div>` : '');
  /** The newest lines of the board's own log, for the big screen. */
  const tvNews = () => { const ol = logEl(); return ol ? [...ol.children].slice(0, 4).map(worded) : []; };
  /* The turn moment: when your turn begins, a board that offers turn() -> { id, text, el } gets a short banner in its own
     words, everything you can tap glows (the class pf-mine, see the game's css), and the place to act comes into view. */
  let moment = null; const toldTurns = new Set(); // what this turn has announced already
  function turnMoment() {
    if (!gameEl || !gameView || !gameView.turn) return;
    const t = snap.room.you >= 0 && snap.room.status === 'playing' && !snap.ranking ? gameView.turn() : null;
    gameEl.classList.toggle('pf-mine', !!t);
    if (!t) { toldTurns.clear(); moment = null; return; }
    if (toldTurns.has(t.id)) return;
    toldTurns.add(t.id); moment = t; showMoment();
  }
  function showMoment() {
    if (!moment || !alive || !gameEl || reading.size || document.querySelector('.pf-ask,.pf-tour,.pf-demo')) return;
    const { text, el } = moment, quiet = still(); moment = null;
    if (phone) phone.show(el);
    const r = el && el.getBoundingClientRect();
    if (sessionStorage.getItem('osg-learn') === code) seeCoach(); // the lesson first; it can show the place itself
    else if (r && r.height && (r.bottom < 70 || r.top > innerHeight - 40)) el.scrollIntoView({ block: 'center', behavior: quiet ? 'auto' : 'smooth' });
    gameEl.querySelectorAll('.pf-moment').forEach(x => x.remove());
    if (!text) return; // the board says it itself (an offer to answer)
    const n = document.createElement('div'); n.className = 'pf-moment'; n.setAttribute('aria-hidden', 'true'); n.textContent = text; // the turn is read out by sounds()
    gameEl.appendChild(n); setTimeout(() => n.remove(), 1900);
  }
  /** The others' moves since yours, played again on the board: offered when it is your turn. */
  function renderReplay() {
    const b = $('pf-replaybtn'); if (!b) return;
    const on = past.steps() > 0 && snap.room.status === 'playing' && onMove(snap.room);
    if (!on && document.activeElement === b) { gameEl.tabIndex = -1; gameEl.focus({ preventScroll: true }); }
    b.hidden = !on; if (on && b.dataset.w !== W.happened) { b.dataset.w = W.happened; b.innerHTML = `<span aria-hidden="true">▶</span> ${W.happened}`; }
  }
  function showReplay() {
    if (mode !== 'game' || !gameMod || !past.steps()) return;
    closeReveal(); hold('replay', true);
    playBack({ ...past.get(), id: snap.room.game, skin: snap.room.skin || '', look: guideLook(), mount: gameMod.mount, onClose: () => hold('replay', false) });
  }
  /** The "take back" button (the server says when your last move can still be undone), and the news that someone did. */
  let undoneN = null; // the last move already told about
  function renderUndo(m) {
    const el = $('pf-undo'), L = m.room.last; if (!el) return;
    const had = !el.hidden && el.contains(document.activeElement);
    el.hidden = !m.room.undo; el.firstElementChild.disabled = false;
    if (had && el.hidden) { gameEl.tabIndex = -1; gameEl.focus({ preventScroll: true }); }
    if (L && L.undo && undoneN !== null && L.n !== undoneN && m.room.seats[L.seat]) { const t = L.seat === m.room.you ? W.undone : W.undoneBy(m.room.seats[L.seat].name); toast(t); announce(t); }
    undoneN = L ? L.n : 0;
  }
  /* Keep the phone's screen on while a game is being played (a phone lying on the table would go dark between turns). */
  let awake = null, waking = false;
  async function keepAwake() {
    const want = alive && mode === 'game' && snap && (big || snap.room.status === 'playing') && (big || snap.room.you >= 0) && !document.hidden;
    if (!want) { if (awake) { const a = awake; awake = null; a.release().catch(() => {}); } return; }
    if (awake || waking || !navigator.wakeLock) return;
    waking = true;
    try { const a = await navigator.wakeLock.request('screen'); awake = a; a.addEventListener('release', () => { if (awake === a) awake = null; }); } catch { /* low battery, or not allowed */ }
    waking = false;
    if (awake && !(alive && mode === 'game')) keepAwake(); // left the table meanwhile
  }
  document.addEventListener('visibilitychange', keepAwake);
  /* "Report a problem": a short note, which the server sends on with a copy of the game (see the privacy page) */
  let reportFrom = null;
  function closeReport() {
    const box = $('pf-report'); if (!box) return;
    box.remove(); document.removeEventListener('keydown', reportKey, true);
    if (reportFrom && document.contains(reportFrom)) reportFrom.focus({ preventScroll: true });
  }
  function reportKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeReport(); return; }
    if (e.key !== 'Tab') return;
    const f = [...$('pf-report').querySelectorAll('textarea,button:not([disabled])')], i = f.indexOf(document.activeElement);
    if (e.shiftKey ? i <= 0 : i === f.length - 1 || i < 0) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
  }
  /** The server's answer to a report: done (or all three used) closes the box; a failure leaves the note to send again. */
  function reportAnswer(code) {
    const box = $('pf-report'); if (!box || code === 'undo') return;
    if (code === 'reportfail') box.querySelector('[type="submit"]').disabled = false; else closeReport();
  }
  function askReport(from) {
    closeReport(); reportFrom = from;
    const box = document.createElement('div');
    box.id = 'pf-report'; box.className = 'pf-ask';
    box.innerHTML = `<form class="pf-ask-card" role="dialog" aria-modal="true" aria-labelledby="pf-report-h" aria-describedby="pf-report-p">
      <h2 id="pf-report-h">${W.reportH}</h2><p id="pf-report-p" class="pf-note">${W.reportP}</p>
      <textarea class="pf-input" id="pf-report-t" rows="4" maxlength="500" required aria-label="${W.reportH}" placeholder="${W.reportPh}"></textarea>
      <div class="pf-row"><button class="pf-btn primary" type="submit">${W.reportSend}</button><button class="pf-btn" type="button" data-rp="no">${W.cancel}</button></div></form>`;
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-rp="no"]')) closeReport(); });
    box.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      const text = $('pf-report-t').value.trim(); if (!text) return;
      if (!ws || ws.readyState !== 1) { toast(W.offline); return; }
      const b = box.querySelector('[type="submit"]'); b.disabled = true;
      setTimeout(() => { b.disabled = false; }, 6000); // no answer (a dropped connection): let them try again
      send({ t: 'report', text });
    });
    document.body.appendChild(box);
    document.addEventListener('keydown', reportKey, true);
    $('pf-report-t').focus();
  }
  /** Run a board update without losing keyboard focus: find the same control again by its data-* attributes. */
  function keepFocus(update) {
    const a = document.activeElement, inBoard = a && gameEl && gameEl.contains(a) && a !== gameEl;
    let sel = null;
    if (inBoard) {
      // data-* attributes, or the label only when there are none: a label changes as the control does ("…, 1 selected")
      let d = [...a.attributes].filter(x => x.name.startsWith('data-'));
      if (!d.length) d = [...a.attributes].filter(x => x.name === 'aria-label');
      sel = a.id ? '#' + CSS.escape(a.id) : d.length ? a.tagName.toLowerCase() + d.map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join('') : null;
    }
    update();
    if (sel && !gameEl.contains(document.activeElement)) { const b = gameEl.querySelector(sel); if (b && !b.disabled) b.focus({ preventScroll: true }); }
  }
  /* ---- Team games (meta.coop, e.g. Floodward): every ranking row has team: true and the same points and won, so the
     results show one team line ("The team won") and one row with everyone at the same place, sharing says "our team",
     and scores are not read out per player. Used below in renderResults, resultShare and scoreNews. */
  const isTeam = rk => !!(rk && rk.length && rk.every(x => x.team));
  const teamHead = rk => (rk[0].won ? W.teamWon : W.teamLost);
  const teamRow = (rk, name, you, det) => `<li class="${rk[0].won ? 'win' : ''}"><span class="pl">★</span><span class="nm">${rk.map(x => esc(name(x.seat)) + (x.seat === you ? ` <span class="pf-tag you">${W.you}</span>` : '')).join(', ')}${det ? `<span class="dt">${langHTML(det)}</span>` : ''}</span><b>${W.pts(rk[0].points)}</b></li>`;
  /** Where the points came from: a row for each way to score, a column for each player in finishing order (scores.js).
   *  Nothing until that file has loaded, in games without points, or when the rows wouldn't add up. */
  let sheets = null;
  function scoreTable(r, rk, name) {
    if (!sheets) { if (sheets === null) { sheets = false; import('./scores.js?v=mycy11ya').then(m => { sheets = m; if (alive && mode === 'game') renderResults(); }).catch(() => { sheets = null; }); } return ''; }
    const s = snap.view && sheets.scoreSheet(r.game, snap.view, GAMES[r.game].engine, rk); if (!s) return '';
    const team = isTeam(rk), cols = team ? [0] : rk.map(x => x.seat), num = x => (x < 0 ? '−' + -x : String(x));
    const row = (label, cells, best) => `<tr><th scope="row">${esc(label)}</th>${cols.map(i => `<td${best && cells[i] === best ? ' class="best"' : cells[i] ? '' : ' class="nil"'}>${num(cells[i])}</td>`).join('')}</tr>`;
    return `<div class="pf-sheet" tabindex="0" role="region" aria-label="${W.sheet}"><table><caption>${W.sheet}</caption>
      <thead><tr><td></td>${cols.map(i => `<th scope="col"${i === r.you && !team ? ' class="you"' : ''}><span>${esc(team ? W.team : name(i))}</span></th>`).join('')}</tr></thead>
      <tbody>${s.rows.map(x => row(sheets.rowName(r.game, x.key, x.n, pageLook === 'bangla' && !bnOn() ? '' : pageLook), x.cells, cols.length > 1 ? Math.max(1, ...x.cells) : 0)).join('')}</tbody>
      <tfoot>${row(W.total, s.total)}</tfoot></table></div>`;
  }
  /* ---- The game review (review.js): the finished game's record comes from the server once, for the numbers on the
     results panel; the review itself opens from its button and does its thinking in this browser. ---- */
  let record = null, stats = null, asked = ''; // record: null (not asked), 'wait', { game, rec } or false (none)
  const rvLook = () => (wantsEnglish() && snap.room.skin === 'bangla' ? '' : snap.room.skin || '');
  function askRecord(r) {
    const id = `${r.game}:${r.last ? r.last.n : 0}`; if (asked === id) return;
    asked = id; record = 'wait'; stats = null; send({ t: 'review' });
  }
  function gotRecord(m) {
    if (!snap || snap.room.status !== 'over' || m.game !== snap.room.game) return;
    record = { game: m.game, rec: { first: m.first, moves: m.moves } };
    import('./review.js?v=mycy11ya').then(x => {
      if (!alive || !record || !record.rec || !snap || !snap.room.seats.length) return;
      const r = snap.room;
      try { stats = x.quickStats(GAMES[r.game].engine, record.rec, { look: rvLook(), names: r.seats.map(s => s.name), you: r.you, word: gameView && gameView.word }); } catch { record = false; }
      if (mode === 'game') renderResults();
    }).catch(() => {});
  }
  const RV_ICON = '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v24h24"/><path d="M8 21l6-7 5 4 8-11"/></svg>';
  function reviewPart(r) {
    const R = reviewWords(rvLook());
    if (r.review === 'shared') return `<p class="pf-res-note">${R.shared}</p>`;
    if (r.review !== 'yes' || record === false) return '';
    return `${stats && stats.length ? `<dl class="pf-quickstats">${stats.map(([a, b, c]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}${c ? `<small>${langHTML(c)}</small>` : ''}</dd></div>`).join('')}</dl>` : ''}
      <button class="pf-rvbtn" type="button" data-act="review" ${stats ? '' : 'disabled'}>${RV_ICON}<span><b>${R.btn}</b><span>${stats ? R.btnSub : R.wait}</span></span></button>`;
  }
  function showReview() {
    if (!record || !record.rec || !snap) return;
    const r = snap.room, id = r.game, key = `review-${id}`; let past = []; try { past = JSON.parse(lsGet(key) || '[]'); } catch { /* start again */ }
    const mine = asked; // each game counts once in "your last reviews"
    track('review', id);
    import('./review.js?v=mycy11ya').then(x => x.openReview({ id, skin: r.skin || '', english: wantsEnglish(), name: bare(lookName(id, r.skin) || GAMES[id].meta.name), seats: r.seats.map(s => ({ name: s.name, bot: !!s.bot })), you: r.you, rec: record.rec, link: gameLink(id, 'review'), toast,
      past: past.filter(p => p.at !== mine || p.code !== code).map(p => p.acc),
      onScore: acc => { lsSet(key, JSON.stringify([...past.filter(p => p.at !== mine || p.code !== code), { acc, at: mine, code }].slice(-10))); } })).catch(() => toast(W.loadFail));
  }
  /** The shared end-of-game panel: who won, a rematch anyone seated can call, another game with the same friends, and sharing. */
  function renderResults() {
    const el = $('pf-results'); if (!el) return;
    const r = snap.room, rk = snap.ranking;
    if (r.stopped && r.status === 'over' && (!rk || !rk.length)) { // the game had to stop and has no result to show
      if (shownResults === 'stopped') return; shownResults = 'stopped'; el.hidden = false;
      el.innerHTML = `<div class="pf-res-head"><h2>${W.stoppedH}</h2><p class="pf-res-note">${W.stoppedText}</p></div>
        <div class="pf-row">${r.you >= 0 ? `<button class="pf-btn primary" type="button" data-act="rematch">${W.rematch}</button>` : ''}<button class="pf-btn" type="button" data-act="home">${W.allGames}</button></div>`;
      return;
    }
    if (!rk || !rk.length) { el.hidden = true; el.innerHTML = ''; shownResults = ''; pickOpen = false; record = stats = null; asked = ''; return; }
    if (r.you >= 0 && !r.stopped) lsSet('done-' + r.game, '1'); // no longer new to this game (newTo in core.js)
    if (r.review === 'yes') askRecord(r);
    const name = i => (r.seats[i] ? r.seats[i].name : '?'), top = rk[0].points;
    // the engine's order already applies its tie-breaks; only games that mark winners (shared wins, teams) can have several
    const winners = rk.some(x => x.won !== undefined) ? rk.filter(x => x.won) : [rk[0]];
    const roles = rk.some(x => x.role); // team games (Fogbound): won or lost, not points
    const iWon = winners.some(x => x.seat === r.you);
    const head = isTeam(rk) ? teamHead(rk) : roles ? (iWon ? W.youWin : W.wins(winners.map(x => name(x.seat)).join(' & '))) : winners.length > 1 ? W.tie(winners.map(x => name(x.seat)).join(', ')) : iWon ? W.youWin : W.wins(name(winners[0].seat));
    // the board's own score details, in the table's words
    const said = f => { try { const t = gameView && gameView[f[0]] ? gameView[f[0]](...f.slice(1)) : ''; return t && gameView.word ? gameView.word(t) : t || ''; } catch { return ''; } };
    const note = said(['note']), dets = rk.map(x => said(['detail', x]));
    // a friend's challenge for this game: did you beat it?
    const ch = !roles && r.you >= 0 ? challengeFor(r.game) : null, myPts = ch ? Math.round(Number((rk.find(x => x.seat === r.you) || {}).points) || 0) : 0;
    // the weekly challenge or today's deal (a day's id starts with d): your score and rank, and your best kept on this device
    const wr = r.weekly && r.weekly.res, daily = !!(r.weekly && r.weekly.week[0] === 'd'), wkLine = wr ? (daily ? W.dailyRes : W.weeklyRes)(wr.score, wr.rank, wr.total, wr.best) : '';
    if (wr && r.you >= 0) { const k = daily ? 'daily-best' : 'weekly-' + r.weekly.week, v = daily ? r.weekly.week + ':' + wr.best : String(wr.best); if (daily ? lsGet(k) !== v : !(+lsGet(k) >= wr.best)) lsSet(k, v); }
    const chLine = ch ? (myPts > ch.score ? W.chWon(ch.score, myPts) : W.chLost(ch.score, myPts)) : '';
    // your crew: the other people at this table, remembered on this device for "Your crews"
    const others = r.seats.filter((s, i) => !s.bot && i !== r.you).map(s => s.name);
    if (r.you >= 0 && others.length) rememberCrew(others, r.game, r.code);
    const sheet = roles ? '' : scoreTable(r, rk, name);
    const night = r.night, NL = night ? nightWords() : null;
    const key = JSON.stringify([night, plan, head, rk.map(x => [x.seat, x.points]), dets, note, r.isHost, r.you, pickOpen, chLine, wkLine, r.stopped, sheet, r.review, stats, record === false]);
    resultHead = head;
    if (key === shownResults) return; shownResults = key;
    const seated = r.you >= 0, n = r.seats.length;
    const fits = Object.entries(GAMES).filter(([id, g]) => n <= g.meta.maxPlayers);
    el.hidden = false;
    el.innerHTML = `<div class="pf-res-head${iWon ? ' won' : ''}"><span class="pf-res-k">${W.gameOver}${night ? ` · ${NL.h}: ${gameNo(night, true)}` : ''}</span><h2>${esc(head)}</h2>${note ? `<p class="pf-res-note">${langHTML(note)}</p>` : ''}${r.stopped ? `<p class="pf-res-note">${W.stoppedText}</p>` : ''}${wkLine ? `<p class="pf-res-note pf-chline won">${daily ? '☀️' : '🗓'} ${esc(wkLine)}</p>${W.weeklyHow && W.weeklyHow[r.game] ? `<p class="pf-res-note">${esc(W.weeklyHow[r.game])}</p>` : ''}` : ''}${chLine ? `<p class="pf-res-note pf-chline${myPts > ch.score ? ' won' : ''}">🏆 ${esc(chLine)}</p>` : ''}</div>
      <ol class="pf-podium">${isTeam(rk) ? teamRow(rk, name, r.you, dets[0]) : rk.map((x, i) => `<li class="${winners.includes(x) ? 'win' : ''}"><span class="pl">${i + 1}</span><span class="nm">${esc(name(x.seat))}${x.seat === r.you ? ` <span class="pf-tag you">${W.you}</span>` : ''}${dets[i] ? `<span class="dt">${langHTML(dets[i])}</span>` : ''}</span><b>${roles ? (x.won ? W.won : W.lost) : W.pts(x.points)}</b></li>`).join('')}</ol>
      <div class="pf-row pf-res-go">${seated ? `<button class="pf-btn${night ? '' : ' primary'}" type="button" data-act="rematch">${night ? NL.again : W.rematch}</button>` : ''}
        ${r.isHost && !night ? `<button class="pf-btn" type="button" data-act="another" aria-expanded="${pickOpen}">${W.another}</button>` : ''}
        <button class="pf-btn" type="button" data-act="shareres">${canShare() ? W.shareResult : W.copyResult}</button>${waResult()}</div>
      ${r.isHost && pickOpen ? `<div class="pf-pickgame" role="group" aria-label="${W.pick}">${fits.map(([id, g]) => `<button type="button" class="pf-chip" data-switch="${id}" ${id === r.game ? 'aria-pressed="true"' : ''}>${langHTML((lookName(id, r.skin) || g.meta.name).replace(/ \(.*\)$/, ''))}</button>`).join('')}</div>` : ''}${night ? nightPart(r) : ''}${sheet}${reviewPart(r)}`;
  }
  /** Tonight, in the results: what comes next (the host opens it), the running score, and the winner after the last game. */
  function nightPart(r) {
    const L = nightWords(), v = r.night, to = nextName(v, r.skin);
    return `<div class="pf-nightres">${v.plan.length ? '' : `<p class="pf-champ"><span aria-hidden="true">🏆</span> ${esc(champLine(v))}</p>`}
      ${r.isHost && plan ? planEditor(r) : r.isHost ? `<div class="pf-row">${v.plan.length ? `<button class="pf-btn primary" type="button" data-act="nextgame">${langHTML(L.next(to))}</button>` : ''}<button class="pf-btn${v.plan.length ? '' : ' primary'}" type="button" data-act="planedit">${v.plan.length ? L.edit : L.add}</button></div>`
      : v.plan.length ? `<p class="pf-note"><b>${langHTML(L.waitNext(to))}</b></p>` : ''}${scoreHTML(v, r.you, r.skin)}</div>`;
  }
  /** The host picks the games still to come. */
  function planEditor(r) {
    const L = nightWords(), n = Math.max(2, r.seats.length);
    return `<div class="pf-planedit"><p class="pf-note">${L.tap}</p>${planChips(plan, n)}<p class="pf-nighttime">${timeLine(plan, n)}</p><button class="pf-btn primary" type="button" data-act="plandone">${L.done}</button></div>`;
  }
  /** Draw the results or the waiting room again (something of tonight's changed on this device only). */
  function redraw() { const s = main.querySelector('.pf-planchips'), at = s && s.scrollTop; if (mode === 'game') renderResults(); else if (mode === 'lobby') renderLobby(); if (tv && mode === 'game') tellTV(); const n = main.querySelector('.pf-planchips'); if (n && at) n.scrollTop = at; }
  /** What a shared result says: a challenge text and the game page's link that carries it (src: where it was sent). */
  function resultShare(src) {
    const r = snap.room, rk = snap.ranking; if (!rk || !rk.length) return null;
    const g = GAMES[r.game], game = (lookName(r.game, r.skin) || g.meta.name).replace(/ \(.*\)$/, '');
    // a challenge: your own score (or the winner's when you were watching), and a link to the game's page that
    // carries it, so whoever opens it can try to beat it. Team games (Fogbound) share who won instead.
    const mine = rk.find(x => x.seat === r.you), pick = mine || rk[0], who = r.seats[pick.seat] ? r.seats[pick.seat].name : '?';
    const p = Math.round(Number(pick.points) || 0), roles = rk.some(x => x.role);
    const text = isTeam(rk) ? W.teamText(game, p, rk[0].won) : roles ? `${W.wins(r.seats[rk[0].seat] ? r.seats[rk[0].seat].name : '?')} · ${game} · Open Seat Games` : W.challengeText(who, game, p);
    const url = gameLink(r.game, src) + (roles ? '' : `&beat=${p}`); // the game's own page: its picture, and a Play button
    return { text, url };
  }
  /** The send button: opens WhatsApp with the message written. Its mark says where it goes, its words what it does. */
  const sendBtn = (text, label, tag) => `<a class="pf-btn pf-wa" ${tag}="wa" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener" aria-label="${esc(label)}: ${W.whatsapp}" title="${W.whatsapp}"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path class="b" d="M12 3a9 9 0 0 0-7.700 13.600L3 21l4.500-1.200A9 9 0 1 0 12 3z"/><path class="h" d="M9.200 7.800c-1.900 1-1.300 3.600.9 5.900s4.900 3 6 1.100l-2-1.500-1.200.8c-1-.5-1.800-1.300-2.300-2.300l.8-1.200z"/></svg></i><span>${label}</span></a>`;
  /** WhatsApp works everywhere, also where the system share menu is missing (computers, in-app browsers). */
  function waResult() {
    const s = resultShare('wa'); if (!s) return '';
    return sendBtn(`${s.text} ${s.url}`, W.sendDare, 'data-resshare');
  }
  function shareResult() {
    const s = resultShare('result'); if (!s) return;
    const { text, url } = s, all = `${text} ${url}`;
    const copy = () => { try { navigator.clipboard.writeText(all).then(() => toast(W.resultCopied), () => toast(all)); } catch { toast(all); } };
    track('resultshare', snap.room.game, canShare() ? 'share' : 'copy');
    // the system share menu where there is one; if it fails (not when the player cancels it), copy instead
    if (canShare()) navigator.share({ text, url }).catch(e => { if (!e || e.name !== 'AbortError') copy(); });
    else copy();
  }
  /** Play sounds for what changed since the last snapshot: new log entries, your turn, the end. */
  function sounds(m) {
    const v = m.view, eng = GAMES[m.room.game] && GAMES[m.room.game].engine;
    if (!v || !eng || !gameMod) return;
    const log = v.log || [], top = (log[0] && log[0].seq) || 0;
    let actor = null; try { actor = m.room.together ? (m.room.actors || []).join() : eng.actor(v); } catch { /* view without a turn */ }
    const myTurn = m.room.you >= 0 && (m.room.together ? onMove(m.room) : actor === m.room.you), turnPassed = actor !== lastActor; lastActor = actor;
    const waiting = waitingOn(m.room), pickedNow = !!waiting && wasMyTurn && !myTurn; // you just picked; others still picking
    const over = !!m.ranking, started = lastStatus !== null && lastStatus !== 'playing' && m.room.status === 'playing';
    lastStatus = m.room.status;
    if (lastSeq === null || top < lastSeq || started) { // first look at this game, or a rematch restarted the log
      lastSeq = top; wasMyTurn = myTurn; wasOver = over;
      if (started) { play('start'); if (myTurn) setTimeout(() => play('turn'), 700); }
      scores = null; scoreNews(m, eng); // the scores to compare the next ones with
      if (myTurn) announce(W.yourTurn);
      return;
    }
    let at = 0;
    const fresh = log.filter(e => e.seq > lastSeq).length, turnNow = myTurn && !wasMyTurn, endNow = over && !wasOver;
    log.filter(e => e.seq > lastSeq).reverse().slice(-3).forEach(e => {
      const s = gameMod.sfx ? gameMod.sfx(e) : null;
      if (s) { setTimeout(() => play(s[0], s[1]), at); at += 280; }
    });
    lastSeq = Math.max(lastSeq, top);
    if (over && !wasOver) {
      const me = m.ranking.find(r => r.seat === m.room.you);
      const won = me ? (me.won !== undefined ? me.won : me.points === m.ranking[0].points) : true;
      setTimeout(() => play(m.room.you < 0 ? 'bell' : won ? 'win' : 'lose'), at + 250);
    } else if (myTurn && !wasMyTurn) { setTimeout(() => play('turn'), at + 120); turnAlert.start(W.yourTurn); if (!isMuted() && navigator.vibrate) try { navigator.vibrate(35); } catch { /* not allowed */ } }
    if (!myTurn) turnAlert.stop();
    // read out the others' moves (the board's own log lines, in the look's words; your own move is on your screen already),
    // the scores that changed, then the turn or the result. Scores are told once a round, not after every step (a game
    // like Steamreach changes them with nearly every link and haul): a player hears them when their turn comes round,
    // a watcher when the turn passes to someone else. The results panel has the final scores.
    const moved = heard.slice(0, Math.min(fresh, 2)).reverse().map(wordedText).filter(Boolean);
    const scored = endNow ? [] : scoreNews(m, eng, m.room.you >= 0 ? turnNow : turnPassed);
    setTimeout(() => {
      const lines = [...moved, ...scored];
      if (endNow) lines.push(`${W.gameOver}: ${resultHead}`); else if (turnNow) lines.push(W.yourTurn); else if (pickedNow) lines.push(W.waitingFor(waiting));
      announce(lines.map(l => (/[.।!?:]$/.test(l) ? l : l + (/[\u0980-\u09ff]/.test(l) ? '।' : '.'))).join(' ')); // Bengali ends a sentence with ।
    }, 120);
    wasMyTurn = myTurn; wasOver = over;
  }
  /** Scores that changed since they were last told, as short lines to read out ("Asha: 12 pts"), when `tell` is set;
   *  otherwise they wait, to be told together next time. Quiet on the first look, in team games (no points) and when
   *  the scores can't be worked out from what this seat sees. */
  function scoreNews(m, eng, tell = false) {
    let now = null;
    try { const rk = eng.ranking(m.view); if (Array.isArray(rk) && rk.length && rk.every(x => Number.isFinite(x.points) && !x.role)) now = rk; } catch { /* a view without scores */ }
    if (!now || isTeam(now)) { scores = null; return []; }
    if (!scores) { scores = Object.fromEntries(now.map(x => [x.seat, x.points])); return []; }
    if (!tell) return [];
    const before = scores; scores = Object.fromEntries(now.map(x => [x.seat, x.points]));
    const seats = m.room.seats, name = i => (i === m.room.you ? W.you : seats[i] ? seats[i].name : '?');
    return now.filter(x => before[x.seat] !== undefined && before[x.seat] !== x.points).sort((a, b) => a.seat - b.seat).map(x => `${name(x.seat)}: ${W.pts(x.points)}`);
  }
  /** Text the app shows for the board (errors, suggested moves), in the board's language. */
  const say = t => (gameView && gameView.word ? gameView.word(t) : t);
  function renderHints() {
    const el = $('pf-hints'); if (!el) return;
    const h = snap.hints || [], r = snap.room;
    // while the others play (or answer your offer), the box keeps its place with its buttons off: the board below must not jump twice a turn
    if (!h.length && r.status === 'playing' && r.hints && el.innerHTML) { if (coach) coach.rest(); el.classList.add('wait'); el.querySelectorAll('[data-hint]').forEach(b => { b.disabled = true; }); return; }
    el.classList.remove('wait');
    el.classList.toggle('pf-coach', !!coach);
    if (coach && r.status === 'over') { el.style.minHeight = ''; el.hidden = false; el.innerHTML = coach.html([], snap.view, true); return; }
    if (!h.length) { el.hidden = true; el.innerHTML = ''; el.style.minHeight = ''; return; }
    if (!el.hidden) el.style.minHeight = `${Math.min(260, Math.max(parseFloat(el.style.minHeight) || 0, el.offsetHeight))}px`; // as tall as the tallest so far
    el.hidden = false;
    el.innerHTML = `${coach ? `${coach.html(h, snap.view, false, r.together && !(snap.view && snap.view.oneByOne))}<h3>${coach.words.tryIt}</h3>` : `<h2>${W.suggested}</h2>`}<ol>${h.map((x, i) => `<li><span>${esc(say(x.text))}</span><button class="pf-btn${i ? '' : ' primary'}" type="button" data-hint="${i}">${W.play}</button>${!i && h.length > 1 && !coach ? `<button class="pf-btn pf-allhints" type="button" data-act="allhints" aria-expanded="${el.classList.contains('all')}">${W.moreMoves}</button>` : ''}</li>`).join('')}</ol>`;
  }
  /** In a game, the header button (and the first game on a device) opens the short guide: the goal, your turn, the end.
   *  From there: the coach, one round playing itself, the pictures, or the rulebook. */
  let coach = null;
  const guideLook = () => { const s = snap.room.skin || ''; return s === 'bangla' && wantsEnglish() ? '' : s; };
  const guideName = () => bare(lookName(snap.room.game, snap.room.skin) || GAMES[snap.room.game].meta.name);
  const alone = () => snap.room.seats.every((s, i) => s.bot || i === snap.room.you);
  function gameTour() {
    if (mode !== 'game' || !snap) return false;
    const r = snap.room, id = r.game, learning = sessionStorage.getItem('osg-learn') === code;
    // the coach needs the suggested moves: they are on, or you are the host with only bots to play against
    const canTeach = r.you >= 0 && r.status === 'playing' && !r.weekly && (r.hints || (r.isHost && alone()));
    closeReveal(); hold('tour', true);
    import('./coach.js?v=mycy11ya').then(c => {
      if (!alive || mode !== 'game') return;
      c.shortGuide({ id, look: guideLook(), name: guideName(), teach: canTeach && !coach && !learning, done: key => {
        lsSet(`howto-${id}`, '1');
        if (key === 'watch') { watchRound(); return; }
        if (key === 'pics') { rulesTour(); return; }
        if (key === 'teach' || (learning && canTeach)) startCoach();
        hold('tour', false);
      } });
    }).catch(rulesTour);
    return true;
  }
  /** Turn the coach on at this table (kept if the page reloads). */
  function startCoach() {
    const r = snap.room, id = r.game, look = guideLook(), name = guideName();
    sessionStorage.setItem('osg-learn', code);
    if (r.isHost && alone()) { if (!r.hints) send({ t: 'hints', on: true }); } // the bots stay as good as you chose
    Promise.all([import('./coach.js?v=mycy11ya'), import(`./games/${id}/howto.js?v=mycy11ya`)]).then(([c, h]) => {
      if (!alive || mode !== 'game' || snap.room.game !== id) return;
      coach = c.makeCoach({ id, code, look, name, slides: look && h.skinned ? h.skinned(look) : h.slides }); renderHints(); seeCoach();
    }).catch(() => {}); // the suggested moves are still there
  }
  function seeCoach() {
    const el = $('pf-hints'), r = el && el.getBoundingClientRect();
    if (r && r.height && (r.top < 60 || r.top > innerHeight / 2)) el.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' });
  }
  function stopCoach() {
    coach = null; sessionStorage.removeItem('osg-learn'); const el = $('pf-hints'); el.innerHTML = ''; el.hidden = true;
    if (snap.room.isHost && alone()) send({ t: 'hints', on: false }); else renderHints();
  }
  function watchRound() {
    if (mode !== 'game' || !snap) return false;
    const id = snap.room.game, skin = snap.room.skin || '';
    if (!DEMOS[id]) return rulesTour();
    closeReveal(); hold('tour', true);
    import('./demo.js?v=mycy11ya').then(d => d.playDemo({ id, skin, english: wantsEnglish(), name: guideName(),
      onClose: () => { lsSet(`howto-${id}`, '1'); hold('tour', false); }, onRules: rulesTour })).catch(rulesTour);
    return true;
  }
  /** The illustrated How to play. */
  function rulesTour() {
    if (mode !== 'game' || !snap) return false;
    const id = snap.room.game, skin = snap.room.skin || '', name = lookName(id, skin) || (GAMES[id] && GAMES[id].meta.name) || id;
    closeReveal(); hold('tour', true);
    Promise.all([tourMod(), import(`./games/${id}/howto.js?v=mycy11ya`)])
      .then(([t, g]) => t.startTour({ steps: (skin && g.skinned ? g.skinned(skin) : g.slides).map(sl => ({ ...sl, html: true, pad: 6 })), key: `osg-howto-${id}`, onClose: () => hold('tour', false),
        artClass: { glasshouse: 'gh', tidemark: 'tm', fogbound: 'fb', emberdeep: 'ed', kitefall: 'kf', ironvale: 'iv', steamreach: 'sr', nightfeast: 'nf', loomhall: 'lh', footlight: 'fl', dawnchalk: 'dc', floodward: 'fw', glimpse: 'gl', hopnight: 'hn',
  shoalhold: 'sh',
  masterhall: 'mh',
  farholm: 'fh',
  railspan: 'rs',
  tilewick: 'tw',
  marchmoor: 'mm',
  deedham: 'dd',
  pollbury: 'pb' }[id] + (skin ? ' ' + skin : '') || '', kicker: bnOn() ? `${name.replace(/ \(.*\)$/, '')} কীভাবে খেলবে` : pageLook === 'desi' ? `${name.replace(/ \(.*\)$/, '')} kaise khelte hain` : `How to play ${name}`,
        firstLabel: bnOn() ? 'এগোও' : pageLook === 'desi' ? 'Aage' : 'Next', lastLabel: bnOn() ? 'চলো খেলি' : pageLook === 'desi' ? 'Chalo, khelte hain!' : "Let's play" }))
      .catch(() => { hold('tour', false); toast(W.howtoFail); });
    return true;
  }
  /** A few seconds of a look's music when the host picks it in the lobby (if music is on). */
  let tasteTimer = 0;
  function tasteMusic(theme) {
    if (!isMusicOn() || mode !== 'lobby') return;
    clearTimeout(tasteTimer); startMusic(theme);
    tasteTimer = setTimeout(() => { if (mode === 'lobby') stopMusic(); }, 3000);
  }
  function teardownGame() { coach = null; closeReplay(); past.clear(); if (phone) phone.destroy(); phone = null; if (dock) dock.stop(); dock = null; const gd = $('pf-guide'); if (gd) gd.remove(); closeReveal(); if (document.querySelector('.pf-review')) import('./review.js?v=mycy11ya').then(x => x.closeReview()).catch(() => {}); record = stats = null; asked = ''; hold('tour', false); main.classList.remove('pf-ingame'); stopMusic(); gameMod = null; lastSeq = null; setTourButton(false); tourMod().then(t => t.closeTour()).catch(() => {}); if (document.querySelector('.pf-demo')) import('./demo.js?v=mycy11ya').then(d => d.closeDemo()); toldTurns.clear(); moment = null; if (gameView) { gameView.destroy(); gameView = null; } gameEl = null; }

  function skinPicker(r, g) {
    const ks = g ? (g.meta.skins || []).filter(k => LOOKS[k] && LOOKS[k].games[r.game]) : [];
    if (!ks.length) return '';
    const opt = (v, label, sub) => `<button type="button" class="pf-chip pf-skinopt" data-skin="${v}" aria-pressed="${(r.skin || '') === v}" style="--a:${SWATCH[v][0]};--b:${SWATCH[v][1]}"><i class="pf-swatch" aria-hidden="true"></i><span>${langHTML(label)}<small>${langHTML(sub)}</small></span></button>`;
    return `<div class="pf-look" role="group" aria-label="${W.look}"><span class="pf-look-l">${W.look}</span>${opt('', W.classic, g.meta.name)}${ks.map(k => opt(k, LOOKS[k].label, LOOKS[k].games[r.game])).join('')}</div>
      <p class="pf-note">${lookName(r.game, r.skin) ? W.lookSame(LOOKS[r.skin].what, lookName(r.game, r.skin)) : W.lookOffer(ks.map(k => LOOKS[k].label).join(W.or), LOOKS[ks[0]].what)}</p>`;
  }

  /** WhatsApp and a QR code of the table link, so friends can join from a message or from across the room. */
  function inviteTools(r) {
    return `<div class="pf-invite">${sendBtn(inviteText(r, 'wa'), W.sendLink, 'data-sent')}
      <figure class="pf-qrbox">${qrSVG(r.night ? nightLink(r, 'qr') : tableLink(r.game, linkCode(r), 'qr'), W.scan)}<figcaption>${W.scan}</figcaption></figure></div>`;
  }
  /** The invitation with its link. */
  function inviteText(r, src) {
    if (r.night) return nightWords().invite(myName() || W.someone, code) + ' ' + nightLink(r, src);
    const g = GAMES[r.game], game = (lookName(r.game, r.skin) || (g ? g.meta.name : r.game)).replace(/ \(.*\)$/, '');
    return W.inviteFrom(myName() || W.someone, game, code) + ' ' + tableLink(r.game, linkCode(r), src);
  }
  /** An evening is several games, so its link is the site's own page, not one game's. */
  const nightLink = (r, src) => `${siteBase()}?s=${src}#${linkCode(r)}`;
  /** Tonight, in the waiting room: the games in order, the score so far, and the host's buttons. */
  function nightCard(r) {
    if (!r.night) return '';
    const L = nightWords(), v = r.night;
    return `<section class="pf-card pf-nightlobby"><h2 class="pf-h2">${L.tonight}</h2>${listHTML(v, r.game, false, r.skin)}
      ${r.isHost ? (plan ? planEditor(r) : `<div class="pf-row"><button class="pf-btn" type="button" data-act="planedit">${v.plan.length ? L.edit : L.add}</button>${v.plan.length ? `<button class="pf-linkbtn" type="button" data-act="nextgame">${langHTML(L.skip(nextName(v, r.skin)))}</button>` : ''}${v.done.length ? '' : `<button class="pf-linkbtn" type="button" data-act="nightoff">${L.stop}</button>`}</div>`) : ''}
      ${v.rows.length ? scoreHTML(v, r.you, r.skin) : `<p class="pf-note">${L.rule}</p>`}</section>`;
  }
  const tvLink = () => `<button class="pf-linkbtn pf-tvlink" type="button" data-act="bigscreen">📺 ${nightWords().tv}</button>`;
  const timerChips = r => seg(W.timerQ, 'data-tmr', [0, 30, 60, 120].map(t => [t, t ? W.tSec(t) : W.tOff]), r.timer || 0);
  const levelRow = r => levelChips(r.level || 'medium', 'data-blvl');
  /** Who can join, as the host sets it and everybody else reads it. (A private table of the server is the strict kind: link only.) */
  const whoOf = r => (r.listed ? 'public' : 'private');
  const whoRow = r => (r.weekly ? '' : seg(W.whoQ, 'data-who', [['private', `🔒 ${W.who.private}`], ['public', `🌍 ${W.who.public}`]], whoOf(r), W.whoSub[whoOf(r)]));
  const tableIs = r => `${r.listed ? '🌍' : '🔒'} ${W.who[whoOf(r)]} · ${W.hintsAre(r.hints)}`;
  const closeAsk = r => (confirmClose ? `<div class="pf-confirm"><span>${W.closeAsk(esc(r.code))}</span>
      <div class="pf-row"><button class="pf-btn danger" type="button" data-act="closeyes">${W.closeYes}</button><button class="pf-btn" type="button" data-act="closeno">${W.keepOpen}</button></div></div>`
    : `<button class="pf-linkbtn pf-quietdanger" type="button" data-act="close">${W.closeTable}</button>`);
  function renderLobby() {
    // keep what a guest is typing (and where) when someone joins and the lobby redraws
    const act = document.activeElement, keep = act && roomEl.contains(act) && act.id ? { id: act.id, sel: act.selectionStart, end: act.selectionEnd } : null;
    const typed = $('pf-name2') ? $('pf-name2').value : null;
    const r = snap.room, g = GAMES[r.game], n = r.seats.length, seated = r.you >= 0;
    const seats = r.seats.map((s, i) => `<div class="pf-seat s${i % 6}"><span class="pf-ava" aria-hidden="true">${s.bot ? '🤖' : esc([...s.name.trim()][0] || '?').toUpperCase()}</span><span class="pf-dot ${s.bot ? 'bot' : s.connected ? '' : 'off'}" title="${s.bot ? W.bot : s.connected ? W.online : W.offlineT}" aria-hidden="true"></span>${s.bot ? '' : `<span class="pf-sr">${s.connected ? W.online : W.offlineT}: </span>`}
        <span class="n">${esc(s.name)}</span>${i === r.you ? `<span class="pf-tag you">${W.you}</span>` : ''}${s.host ? `<span class="pf-tag">${W.host}</span>` : ''}${s.bot ? `<span class="pf-tag">${W.bot}</span>` : ''}${s.side && SIDES[r.game] ? `<span class="pf-tag">${esc(W.wants(W.sides[s.side]))}</span>` : ''}
        ${r.isHost && i !== r.you ? `<button class="pf-btn" type="button" data-kick="${i}" aria-label="${W.remove} ${esc(s.name)}">${W.remove}</button>` : ''}</div>`).join('')
      + Array.from({ length: Math.max(0, r.max - n) }, () => `<div class="pf-seat open"><span class="pf-ava" aria-hidden="true">+</span><span class="n">${W.openSeat}</span></div>`).join('');
    let actions, go = ''; // go: the host's Start and bots, right under the seats
    if (r.isHost) {
      go = `<div class="pf-row pf-go"><button class="pf-btn primary pf-startbig" type="button" data-act="start" ${n >= r.min ? '' : 'disabled'}>${W.startGame}</button>
          ${g && g.meta.bots ? `<button class="pf-btn" type="button" data-act="addbot" ${n < r.max ? '' : 'disabled'}>${W.addBot}</button>
          ${r.max - n > 1 ? `<button class="pf-btn" type="button" data-act="fillbots">${W.fillBots}</button>` : ''}` : ''}</div>
        <p class="pf-note">${n < r.min ? W.needMore(r.min, g && g.meta.bots) : W.nSeated(n)}</p>`;
      actions = `${tv ? whoRow(r) : ''}
        ${r.weekly ? '' : flip('data-hintson', r.hints, W.hintsT, W.hintsSub)}
        ${quickChip(r.game, r.quick, 'data-shortgame')}
        <details class="pf-settings" id="pf-settings" ${settingsOpen || tv ? 'open' : ''}><summary>${W.moreOpts}</summary>
          ${g && g.meta.bots && r.seats.some(x => x.bot) ? levelRow(r) : ''}
          ${timerChips(r)}
          ${r.weekly ? '' : `<label class="pf-check"><input type="checkbox" id="pf-private" ${r.private ? 'checked' : ''}> ${W.linkOnly}</label>`}
          ${skinPicker(r, g)}
          ${r.weekly || r.night ? '' : `<button class="pf-btn" type="button" data-act="nighton">${nightWords().make}</button>`}
          ${closeAsk(r)}</details>`;
    } else if (seated) {
      actions = `<p style="margin:0;font-weight:600">${r.tvHost ? esc(nightWords().runs) : W.seatedWait}</p><p class="pf-note">${r.quick ? `⚡ ${W.quickTag}: ${esc(W.quickWhat[r.game] || '')} ` : ''}${r.timer ? `${W.timerIs(W.tSec(r.timer))} ` : ''}${r.seats.some(x => x.bot) ? `${W.levelIs(W.lv[r.level || 'medium'])} ` : ''}${tableIs(r)}${lookName(r.game, r.skin) ? ` ${W.lookIs(LOOKS[r.skin].label, lookName(r.game, r.skin))}` : ''}</p><div class="pf-row"><button class="pf-btn" type="button" data-act="leave">${W.leave}</button></div>`;
    } else {
      actions = `<div class="pf-field"><label for="pf-name2">${W.yourName}</label><input class="pf-input" id="pf-name2" maxlength="20" placeholder="${W.namePh}" value="${esc(myName())}"></div>
        <div class="pf-row"><button class="pf-btn primary" type="button" data-act="sit" ${n < r.max ? '' : 'disabled'}>${W.sit}</button></div>
        ${n >= r.max ? `<p class="pf-note">${W.full}</p>` : ''}`;
    }
    if (tv) { // the big screen: who is here and how to join; its host's buttons when it runs the table
      const on = act && roomEl.contains(act) && act.closest('[data-act]');
      tv.lobby(roomEl, snap, r.isHost ? { go, tools: tvOpen ? actions : '', send: sendBtn(inviteText(r, 'wa'), W.sendLink, 'data-sent') } : null);
      const b = on && main.querySelector(`[data-act="${on.dataset.act}"]:not([disabled])`) || (r.isHost && !tvOpen && main.querySelector('[data-act="start"]:not([disabled])')); if (b) b.focus({ preventScroll: true });
      wireOptions(); return;
    }
    const about = g ? esc(lookName(r.game, r.skin).replace(/ \(.*\)$/, '') || g.meta.name) + ': ' + esc(blurbFor(r.game)) : '';
    // a friend who has just opened the link: the game, their name, the seat; everything else after that
    const guest = !seated && !r.isHost;
    roomEl.innerHTML = `<div class="pf-cols">
      ${guest ? `<section class="pf-card pf-ticket pf-guest"><h2 class="pf-h2">${W.tableCode} <b>${esc(r.code)}</b></h2>${actions}<p class="pf-note">${esc(tableIs(r))}${r.quick ? ` ⚡ ${W.quickQ}.` : ''}</p><p class="pf-note">${about}</p>${inviteTools(r)}${r.tv ? '' : tvLink()}</section>` : `<section class="pf-card pf-ticket">${seated && r.tvHost ? `<p class="pf-starts" role="status">📺 ${esc(nightWords().starts)}</p>` : ''}${r.private ? `<h2 class="pf-h2">🔒 ${W.linkOnlyH}</h2><p class="pf-note">${W.privateNote}</p>` : `<h2 class="pf-h2">${W.tableCode}</h2><div class="pf-bigcode" role="img" aria-label="${esc(r.code)}">${[...r.code].map(c => `<i>${esc(c)}</i>`).join('')}</div>`}${inviteTools(r)}${r.tv ? '' : tvLink()}
        ${r.isHost && !r.weekly ? whoRow(r) : `<p class="pf-note">${W.friends}</p>`}</section>`}
      <section class="pf-card pf-tablecard"><h2 class="pf-h2">${W.playersN(n, r.max)}</h2><div class="pf-seats">${seats}</div>${go}${giveTV(r)}
        ${seated && SIDES[r.game] ? `<div class="pf-botchips pf-sides" role="group" aria-label="${W.sideQ}">${sideChips(r.game, r.seats[r.you].side || '', 'data-myside')}</div>` : ''}
        <p class="pf-note">${esc(W.timeWith(timeFor(r.game, Math.max(n, r.min), r.quick), Math.max(n, r.min)))}</p>
        ${r.spectators ? `<p class="pf-note">${W.nWatching(r.spectators)}</p>` : ''}</section>${guest ? '' : `<section class="pf-card pf-tableopts">${r.isHost ? '' : `<p class="pf-note">${about}</p>`}${actions}</section>`}${nightCard(r)}</div>`;
    if (typed !== null && $('pf-name2')) $('pf-name2').value = typed;
    if (keep && $(keep.id)) { const e = $(keep.id); e.focus({ preventScroll: true }); try { if (keep.sel !== null && keep.sel !== undefined) e.setSelectionRange(keep.sel, keep.end); } catch { /* not a text box */ } }
    wireOptions();
  }
  function wireOptions() {
    const prv = $('pf-private'); if (prv) prv.addEventListener('change', () => send({ t: 'private', on: prv.checked }));
    const st = $('pf-settings'); if (st) st.addEventListener('toggle', () => { settingsOpen = st.open; });
  }

  function onClick(e) {
    const sentBy = e.target.closest('a[data-sent]'); if (sentBy && snap) track('invite', snap.room.game, sentBy.dataset.sent);
    const resBy = e.target.closest('a[data-resshare]'); if (resBy && snap) track('resultshare', snap.room.game, resBy.dataset.resshare);
    const t = e.target.closest('button'); if (!t) return;
    const a = t.dataset.act;
    if (t.dataset.shortgame !== undefined) { const on = t.getAttribute('aria-checked') !== 'true'; lsSet('quick-' + snap.room.game, on ? '1' : ''); send({ t: 'quick', on }); return; }
    if (t.dataset.who) { const on = t.dataset.who === 'public'; if (on && snap.room.private) send({ t: 'private', on: false }); send({ t: 'listed', on }); return; }
    if (t.dataset.hintson !== undefined) { send({ t: 'hints', on: t.getAttribute('aria-checked') !== 'true' }); return; }
    if (t.dataset.tmr !== undefined) { send({ t: 'timer', sec: +t.dataset.tmr }); return; }
    if (t.dataset.blvl) { if (t.dataset.blvl !== 'first') lsSet('level', t.dataset.blvl); send({ t: 'level', level: t.dataset.blvl }); return; }
    if (t.dataset.myside !== undefined) { lsSet('side-' + snap.room.game, t.dataset.myside); send({ t: 'side', side: t.dataset.myside }); return; }
    if (a === 'review') { showReview(); return; }
    if (a === 'nextgame') { plan = null; t.disabled = true; setTimeout(() => { t.disabled = false; }, 1500); send({ t: 'next' }); return; }
    if (a === 'planedit') { plan = [...snap.room.night.plan]; redraw(); return; }
    if (a === 'plandone') { const p = plan; plan = null; send({ t: 'night', plan: p }); redraw(); return; }
    if (t.dataset.plan && plan) { plan = togglePlan(plan, t.dataset.plan); redraw(); const b = main.querySelector(`[data-plan="${t.dataset.plan}"]`); if (b) b.focus({ preventScroll: true }); return; }
    if (a === 'nighton') { plan = []; send({ t: 'night', plan: [] }); return; }
    if (a === 'nightoff') { plan = null; send({ t: 'night', on: false }); return; }
    if (a === 'bigscreen') { askTV(linkCode(snap.room), c => { window.open(`${siteBase()}#${c}~TV`, '_blank'); return true; }); return; } // a window of its own: this one keeps your seat
    if (a === 'tvtools') { tvOpen = !tvOpen; if (!tvOpen) confirmClose = false; redraw(); return; }
    if (a === 'tvgive') { send({ t: 'tvhost' }); return; }
    if (a === 'home') { location.hash = ''; return; }
    if (a === 'trycode') { tryCode(); return; }
    if (a === 'newtable') { location.hash = ''; setTimeout(() => { const h = $('pf-games-h'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); return; }
    if (a === 'reactmenu') { const p = $('pf-reacts'); p.hidden = !p.hidden; t.setAttribute('aria-expanded', String(!p.hidden)); return; }
    if (t.dataset.react !== undefined) { send({ t: 'react', e: +t.dataset.react }); $('pf-reacts').hidden = true; $('pf-reactbtn').setAttribute('aria-expanded', 'false'); return; }
    if (a === 'fillbots') { const r = snap.room; for (let k = r.seats.length; k < r.max; k++) send({ t: 'addBot' }); return; }
    if (a === 'invite') {
      const gid = snap ? snap.room.game : '', night = !!(snap && snap.room.night), link = night ? nightLink(snap.room, canShare() ? 'share' : 'copy') : tableLink(gid, linkCode(snap && snap.room), canShare() ? 'share' : 'copy');
      track('invite', gid, canShare() ? 'share' : 'copy');
      const fallback = () => toast(W.inviteIs(link));
      const copy = () => { try { navigator.clipboard.writeText(link).then(() => toast(W.copied), fallback); } catch { fallback(); } };
      if (canShare()) {
        const game = snap && GAMES[snap.room.game] ? (lookName(snap.room.game, snap.room.skin).replace(/ \(.*\)$/, '') || GAMES[snap.room.game].meta.name) : W.aGame;
        navigator.share({ title: night ? nightWords().h : W.joinMy(game), text: night ? nightWords().invite(myName() || W.someone, code) : W.inviteFrom(myName() || W.someone, game, code), url: link })
          .catch(err => { if (!err || err.name !== 'AbortError') copy(); });
      } else copy();
      return;
    }
    if (a === 'sit') {
      const n2 = $('pf-name2'); const v = n2 ? n2.value.trim().slice(0, 20) : myName();
      if (!v) { toast(W.addName); if (n2) n2.focus(); return; }
      if (v !== myName()) { // reconnect so the server learns the name, then sit
        lsSet('name', v); autosit = true;
        try { ws.onclose = null; ws.close(1000); } catch {}
        retry = 0; connect(); return;
      }
      send({ t: 'sit' }); return;
    }
    if (a === 'leave') { send({ t: 'leave' }); return; }
    if (a === 'addbot') { send({ t: 'addBot' }); return; }
    if (a === 'retryload') { if (snap) onState(snap); return; }
    if (a === 'busyretry') { clearTimeout(retryTimer); busyChecked = 0; retry = 0; setConn(W.reconnecting); connect(); return; }
    if (a === 'replay') { showReplay(); return; }
    if (a === 'allhints') { $('pf-hints').classList.toggle('all'); t.setAttribute('aria-expanded', String($('pf-hints').classList.contains('all'))); return; }
    if (a === 'undo') { t.disabled = true; closeConfirm(false); send({ t: 'undo' }); setTimeout(() => { t.disabled = false; }, 3000); return; }
    if (a === 'report') { askReport(t); return; }
    if (a === 'rematch') { send({ t: 'rematch' }); return; }
    if (a === 'another') { pickOpen = !pickOpen; redraw(); return; }
    if (a === 'shareres') { shareResult(); return; }
    if (t.dataset.switch) { pickOpen = false; send({ t: 'switch', game: t.dataset.switch }); return; }
    if (a === 'start') { send({ t: 'start' }); return; }
    if (a === 'close') { confirmClose = true; redraw(); return; }
    if (a === 'closeno') { confirmClose = false; redraw(); return; }
    if (a === 'closeyes') { send({ t: 'close' }); return; }
    if (t.dataset.skin !== undefined) { send({ t: 'skin', skin: t.dataset.skin }); tasteMusic(t.dataset.skin ? t.dataset.skin : snap.room.game); return; }
    if (t.dataset.kick !== undefined) { send({ t: 'kick', i: +t.dataset.kick }); }
  }
  /** Bangla text switched to or from English: redraw the words, and remount the board in its new language. */
  function refreshText() {
    if (mode === 'game') { teardownGame(); mode = null; }
    showLook(pageLook); redrawBar();
    if (snap) onState(snap);
  }
  /** The table bar's buttons, in the look's words. */
  /** The board's move log (every board has one, newest entry first). */
  const logEl = () => gameEl && gameEl.querySelector('[data-r="log"]');
  const logTop = () => { const ol = logEl(); return ol && ol.firstElementChild ? ol.firstElementChild.textContent : null; };
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Highlight what the others did since your own last move: the new log lines and the mover's row. */
  function markLast(m, prevTop) {
    const L = m.room.last, ol = logEl();
    heard = [];
    if (L && L.n !== lastN) {
      if (L.seat === m.room.you) fresh.clear();
      else if (L.undo) fresh.clear(); // the log went back: nothing in it is new
      else if (lastN && ol && prevTop !== null) {
        for (const li of ol.children) { if (li.textContent === prevTop) break; fresh.add(li.textContent); heard.push(li.cloneNode(true)); }
        const row = gameEl.querySelector(`[data-seat="${L.seat}"]`);
        gameEl.querySelectorAll('.pf-moved').forEach(x => x.classList.remove('pf-moved'));
        if (row && calm()) row.classList.add('pf-moved');
        else if (row && row.animate) row.animate([{ boxShadow: '0 0 0 3px var(--pf-accent,#e8a33d)' }, { boxShadow: '0 0 0 3px var(--pf-accent,#e8a33d)', offset: 0.4 }, { boxShadow: '0 0 0 0 transparent' }], { duration: 1600, easing: 'ease-out' }); // (restarting a CSS animation here would make the phone lay out the whole board twice)
      }
      lastN = L.n;
    }
    if (ol) for (const li of ol.children) li.classList.toggle('pf-fresh', fresh.has(li.textContent));
  }
  /** A board element's HTML in the table's words (the board swaps its own text a moment after drawing). */
  function worded(el) {
    const c = el.cloneNode(true), tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) n.nodeValue = say(n.nodeValue);
    return c.innerHTML;
  }
  /** A board element's text in the table's words, each piece swapped as the board swaps it. */
  function wordedText(el) {
    const c = el.cloneNode(true), tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) n.nodeValue = say(n.nodeValue);
    return c.textContent.replace(/\s+/g, ' ').trim();
  }
  const clock = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  /** Are you on move? In a game where several seats pick at once (room.together), you may be one of many. */
  const onMove = r => r.you >= 0 && (r.together ? (r.actors || []).includes(r.you) : r.actor === r.you);
  /** How many seats you are waiting for after your pick in a together game (0 when you aren't waiting). */
  const waitingOn = r => (r.together && r.status === 'playing' && r.you >= 0 && !onMove(r) ? (r.actors || []).length : 0);
  /** The line above the board: the move clock, who has picked (together games), who a bot is standing in for, and the last move. */
  function renderTurn() {
    const el = $('pf-turnline'); if (!el || !snap) return;
    const r = snap.room, L = r.last, parts = [];
    { const ch = r.you >= 0 ? challengeFor(r.game) : null; if (ch && r.status === 'playing') parts.push(`<span class="pf-quicktag">🏆 ${esc(W.chBeat(ch.score))}</span>`); }
    if (r.weekly && r.status === 'playing') parts.push(`<span class="pf-quicktag">${r.weekly.week[0] === 'd' ? `☀️ ${W.dailyTag}` : `🗓 ${W.weeklyTag}`}</span>`);
    if (r.quick) parts.push(`<span class="pf-quicktag" title="${esc(W.quickWhat[r.game] || '')}">⚡ ${W.quickTag}</span>`);
    if (r.status === 'playing' && r.together && !(snap.view && snap.view.oneByOne) && (r.actors || []).length) { // everyone picks at once: who is done (never what they picked)
      const done = r.seats.map((s, i) => (i !== r.you && !r.actors.includes(i) ? s.name : null)).filter(Boolean);
      if (waitingOn(r)) parts.push(`<b>${esc(W.waitingFor(waitingOn(r)))}</b>`);
      if (done.length) parts.push(`<span>${esc(W.pickedBy(done.join(', ')))}</span>`);
    }
    if (r.status === 'playing' && r.due && r.actor !== null && r.seats[r.actor]) {
      const left = r.due - (Date.now() + clockOff), mine = onMove(r), t = clock(left);
      parts.push(`<b class="pf-clock${left <= 10e3 ? ' urgent' : ''}">⏱ ${mine ? W.yourClock(t) : r.together && !(snap.view && snap.view.oneByOne) ? W.pickClock(t) : W.theirClock(esc(r.seats[r.actor].name), t)}</b>`);
      if (mine && left <= 10e3 && warned !== r.due) { warned = r.due; announce(W.yourClock(t)); }
    }
    r.seats.forEach((s, i) => { if (s.away && i !== r.you) parts.push(`<span>${esc(W.standIn(s.name))}</span>`); });
    const ol = logEl();
    if (r.status === 'playing' && L && L.undo && r.seats[L.seat]) { if (L.seat !== r.you) parts.push(`<span>${esc(W.undoneBy(r.seats[L.seat].name))}</span>`); }
    else if (r.status === 'playing' && L && (L.seat !== r.you || L.auto || r.together) && r.seats[L.seat] && ol && ol.firstElementChild) {
      parts.push(`<span class="pf-lastmove"><b>${W.lastMove}:</b> ${worded(ol.firstElementChild)}${L.auto ? ` ${esc(W.botFor(r.seats[L.seat].name))}` : ''}</span>`);
    }
    if (!parts.length && r.status === 'playing' && onMove(r)) parts.push(`<b>${W.yourTurn}</b>`);
    if (tv) tv.clock(r.status === 'playing' && r.due ? `⏱ ${clock(r.due - (Date.now() + clockOff))}` : '');
    const html = parts.join('');
    if (el.innerHTML !== html) el.innerHTML = html;
    // while a game is on, the line keeps its place even when it has nothing to say: the board below must not jump
    el.classList.toggle('two', !!r.together); el.hidden = !parts.length && r.status !== 'playing';
  }
  function redrawBar() {
    const bar = main.querySelector('.pf-tablebar'); if (!bar) return;
    bar.querySelector('[data-act="invite"]').innerHTML = barLabel('invite');
    bar.querySelector('[data-act="home"]').innerHTML = barLabel('home');
    $('pf-reactbtn').setAttribute('aria-label', W.react); $('pf-reacts').setAttribute('aria-label', W.react);
    $('pf-reacts').querySelectorAll('[data-react]').forEach(b => b.setAttribute('aria-label', W.reactNames[+b.dataset.react]));
    const w = $('pf-watch'); if (w) w.textContent = W.watching;
    document.title = W.docTable(code);
  }
  main.addEventListener('click', onClick);
  const closeReacts = e => { const p = $('pf-reacts'); if (p && !p.hidden && !e.target.closest('#pf-reactwrap')) { p.hidden = true; $('pf-reactbtn').setAttribute('aria-expanded', 'false'); } };
  document.addEventListener('pointerdown', closeReacts);
  connect();
  return {
    kind: 'room',
    tour: gameTour,
    inGame: () => mode === 'game',
    /** The header picker at a table: the host in the lobby changes the table's look; anyone else just sets their site look. */
    onLook(look) {
      const r = snap && snap.room, g = r && GAMES[r.game];
      if (r && r.isHost && mode === 'lobby' && (!look || (g.meta.skins || []).includes(look))) send({ t: 'skin', skin: look });
      else toast(W.lookNote);
    },
    onText: refreshText,
    destroy() {
      closeConfirm(false); closeReport();
      alive = false; clearTimeout(retryTimer); clearInterval(pingTimer); clearInterval(clockTimer);
      tourMod().then(t => t.closeTour()).catch(() => {});
      try { ws && ws.close(1000); } catch {}
      teardownGame(); if (tv) tv.destroy(); mode = null; keepAwake(); document.removeEventListener('visibilitychange', keepAwake); main.removeEventListener('click', onClick); turnAlert.stop(); document.removeEventListener('pointerdown', closeReacts); document.removeEventListener('keydown', trapTab); if (dialogMO) dialogMO.disconnect();
      window.removeEventListener('online', wake); window.removeEventListener('pageshow', wake); document.removeEventListener('visibilitychange', wake);
      showLook(siteLook());
    },
  };
}
