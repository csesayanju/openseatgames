// Open Seat Games website: home (catalog, open tables, join) and table rooms over WebSocket.
import * as glasshouse from './games/glasshouse/engine.js?v=mxjevcdv';
import * as tidemark from './games/tidemark/engine.js?v=mxjevcdv';
import * as fogbound from './games/fogbound/engine.js?v=mxjevcdv';
import * as emberdeep from './games/emberdeep/engine.js?v=mxjevcdv';
import * as kitefall from './games/kitefall/engine.js?v=mxjevcdv';
import * as ironvale from './games/ironvale/engine.js?v=mxjevcdv';
import * as steamreach from './games/steamreach/engine.js?v=mxjevcdv';
import { play, isMuted, setMuted, getVolume, setVolume } from './sfx.js?v=mxjevcdv';
import { ART } from './art.js?v=mxjevcdv';
import { trackVisit, deviceId } from './stats.js?v=mxjevcdv';
import { startMusic, stopMusic, isMusicOn, setMusicOn, getMusicVolume, setMusicVolume, previewMusic } from './music.js?v=mxjevcdv';

/** Load a game's stylesheet once, then its board module. */
function loadGame(id) {
  const href = `games/${id}/${id}.css?v=mxjevcdv`;
  if (![...document.styleSheets].some(s => (s.href || '').endsWith(href)) && !document.querySelector(`link[data-game="${id}"]`)) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.dataset.game = id;
    document.head.appendChild(l);
  }
  return import(`./games/${id}/view.js?v=mxjevcdv`);
}

const GAMES = {
  glasshouse: { meta: glasshouse.meta, engine: glasshouse, art: 'linear-gradient(135deg,#2E6B48,#22897F 55%,#C99312)', load: () => loadGame('glasshouse') },
  tidemark: { meta: tidemark.meta, engine: tidemark, art: 'linear-gradient(135deg,#2E5E86,#C2502A 60%,#E0A23A)', load: () => loadGame('tidemark') },
  fogbound: { meta: fogbound.meta, engine: fogbound, art: 'linear-gradient(135deg,#0F2230,#1F6F8B 60%,#A9C4D6)', load: () => loadGame('fogbound') },
  emberdeep: { meta: emberdeep.meta, engine: emberdeep, art: 'linear-gradient(135deg,#2B1D16,#8A3A16 55%,#E39A2D)', load: () => loadGame('emberdeep') },
  kitefall: { meta: kitefall.meta, engine: kitefall, art: 'linear-gradient(135deg,#4655D4,#2D7FD3 50%,#F2C04A)', load: () => loadGame('kitefall') },
  ironvale: { meta: ironvale.meta, engine: ironvale, art: 'linear-gradient(135deg,#3B2A22,#A8432A 55%,#D9A441)', load: () => loadGame('ironvale') },
  steamreach: { meta: steamreach.meta, engine: steamreach, art: 'linear-gradient(135deg,#1F3A2E,#2F6F5E 50%,#C9A227)', load: () => loadGame('steamreach') },
};

/** What the game list can be searched and filtered by. Level: how much there is to learn and plan. */
const FIND = {
  glasshouse: { themes: ['Nature', 'Cards'], style: 'Engine building', level: 'Medium', words: 'plants garden greenhouse flowers resources set collection' },
  tidemark: { themes: ['Sea & rivers', 'Trading'], style: 'Market trading', level: 'Easy', words: 'river boats pier prices buy sell market economy' },
  fogbound: { themes: ['Sea & rivers', 'Mystery'], style: 'Hidden movement', level: 'Medium', words: 'smuggler patrol islands fog deduction one versus many hide seek' },
  emberdeep: { themes: ['Adventure', 'Mining'], style: 'Push your luck', level: 'Easy', words: 'gems cave mine dig tunnel lantern risk' },
  kitefall: { themes: ['Festival', 'Cards'], style: 'Trick-taking', level: 'Easy', words: 'kites tricks bidding wind card game' },
  ironvale: { themes: ['Industry & trains', 'Trading', 'History'], style: 'Network building', level: 'Hard', words: 'industrial revolution canals railways coal iron factories mills economic strategy' },
  steamreach: { themes: ['Industry & trains', 'Trading', 'History'], style: 'Pick up and deliver', level: 'Hard', words: 'railway train track locomotive freight goods shares economic strategy' },
};
const LEVELS = ['Easy', 'Medium', 'Hard'];
const TIMES = [['quick', 'Under 30 min', m => m <= 25], ['mid', '30–45 min', m => m > 25 && m <= 45], ['long', 'Over 45 min', m => m > 45]];
const THEMES = [...new Set(Object.values(FIND).flatMap(f => f.themes))];
const finder = { q: '', themes: [], level: '', time: '', players: '' };
const maxMinutes = g => Math.max(...(g.meta.time.match(/\d+/g) || ['0']).map(Number));

const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const API = LOCAL ? `http://${location.hostname}:8787` : ((window.OSG_CONFIG && window.OSG_CONFIG.api) || '').replace(/\/$/, '');
const WS_API = API.replace(/^http/, 'ws');
const PROFILE = new URLSearchParams(location.search).get('profile') || ''; // lets one browser hold several test players
const K = k => `osg-${k}${PROFILE ? '-' + PROFILE : ''}`;

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function lsGet(k) { try { return localStorage.getItem(K(k)) || ''; } catch { return ''; } }
function lsSet(k, v) { try { localStorage.setItem(K(k), v); } catch { /* private mode */ } }
function newPid() { const a = new Uint8Array(18); crypto.getRandomValues(a); return Array.from(a, b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join(''); }
let PID = lsGet('pid'); if (!/^[a-z0-9]{16,64}$/.test(PID)) { PID = newPid(); lsSet('pid', PID); }
const myName = () => lsGet('name').trim();

function toast(msg) {
  const t = $('toast'); t.innerHTML = `<div>${esc(msg)}</div>`;
  clearTimeout(toast.h); toast.h = setTimeout(() => { t.innerHTML = ''; }, 3800);
}
function setConn(text) { const c = $('conn'); if (text) { c.textContent = text; c.hidden = false; } else c.hidden = true; }

/* ================= routing ================= */
let current = null; // {kind:'home'|'room', destroy()}
function route() {
  const code = (location.hash || '').replace('#', '').toUpperCase();
  if (current) { current.destroy(); current = null; }
  setConn('');
  const room = /^[A-Z]{4}$/.test(code);
  trackVisit(room ? '/table' : '/');
  current = room ? roomView(code) : homeView();
}
window.addEventListener('hashchange', route);

/* ================= site tour ================= */
const tourMod = () => import('./tour.js?v=mxjevcdv');
function launchTour() {
  const go = () => tourMod().then(t => t.startTour()).catch(() => toast("Couldn't load the tour. Check your connection."));
  if (current && current.kind === 'home') { go(); return; }
  if (current && current.tour && current.tour()) return; // a game is on screen: tour its board
  pendingTour = true; location.hash = ''; // back to the home page, where the tour points at things
}
let pendingTour = false;

/* ================= sound ================= */
const SPEAKER = on => `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d="M4 9h4l5-4v14l-5-4H4z"/>${on
  ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  : '<path d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
function drawSoundButton() {
  const b = $('pf-sound'); if (!b) return;
  const on = !isMuted() || isMusicOn();
  b.innerHTML = `${SPEAKER(on)}<span class="pf-sndtxt">${on ? 'Sound on' : 'Muted'}</span>`;
  b.removeAttribute('aria-pressed'); b.title = 'Sound and music settings';
}
// Two channels, each with an on/off tick box and a volume slider: sound effects and music.
const CH = {
  sfx: { label: 'Sound effects', on: () => !isMuted(), setOn: on => setMuted(!on), vol: getVolume, setVol: setVolume, sample: () => play('coin1') },
  music: { label: 'Music', on: isMusicOn, setOn: setMusicOn, vol: getMusicVolume, setVol: setMusicVolume, sample: previewMusic },
};
/** Turn a channel on or off, and update every control that shows it. */
function setChannel(k, on) {
  CH[k].setOn(on); drawSoundButton();
  document.querySelectorAll(`input[data-on="${k}"]`).forEach(x => { x.checked = on; });
  document.querySelectorAll(`input[data-vol="${k}"]`).forEach(x => { x.disabled = !on; });
  if (on) CH[k].sample();
}
let volPreview = 0;
/** Set a channel's volume from a slider, update the others, and play a short sample so you can hear the level. */
function setVol(k, v) {
  const c = CH[k]; c.setVol(v);
  document.querySelectorAll(`input[data-vol="${k}"]`).forEach(x => { x.value = c.vol(); x.setAttribute('aria-valuetext', `${c.vol()} percent`); });
  document.querySelectorAll(`[data-volout="${k}"]`).forEach(x => { x.textContent = `${c.vol()}%`; });
  clearTimeout(volPreview); volPreview = setTimeout(c.sample, 120);
}
const channelRow = k => { const c = CH[k]; return `<div class="pf-sfxrow"><label class="pf-check"><input type="checkbox" data-on="${k}" ${c.on() ? 'checked' : ''}> ${c.label}</label>
  <label class="pf-vol"><span>Volume</span><input type="range" min="0" max="100" step="5" data-vol="${k}" value="${c.vol()}" aria-label="${c.label} volume"
  aria-valuetext="${c.vol()} percent" ${c.on() ? '' : 'disabled'}><output data-volout="${k}">${c.vol()}%</output></label></div>`; };
/** Sound effects and music, each with a tick box and volume slider: for the home card, the lobby and the header panel. */
const soundCheck = () => `<div class="pf-sound2">${channelRow('sfx')}${channelRow('music')}</div>`;
if ($('pf-sound')) {
  drawSoundButton();
  // the header button opens a small panel: sound effects and music, each on/off with a volume, reachable during a game too
  const btn = $('pf-sound'), pop = document.createElement('div');
  pop.className = 'pf-soundpop'; pop.id = 'pf-soundpop'; pop.hidden = true;
  pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Sound and music settings');
  btn.after(pop); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'pf-soundpop');
  const close = () => { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => {
    if (!pop.hidden) { close(); return; }
    pop.innerHTML = soundCheck(); pop.hidden = false; btn.setAttribute('aria-expanded', 'true');
    pop.querySelector('input').focus();
  });
  document.addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { close(); btn.focus(); } });
}
document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.on; if (CH[k] && e.target.type === 'checkbox') setChannel(k, e.target.checked); });
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.vol; if (CH[k]) setVol(k, e.target.value); });
/** The header button reads "How to play" during a game and "Tour" everywhere else. */
function setTourButton(game) {
  const b = $('pf-tour'); if (!b) return;
  b.textContent = game ? 'How to play' : 'Tour';
  b.setAttribute('aria-label', game ? 'How to play this game' : 'Take the site tour');
}
document.addEventListener('click', e => { if (e.target.closest('#pf-tour, [data-tour]')) launchTour(); });
if (!API) {
  $('main').innerHTML = `<div class="pf-card"><p class="pf-note">The game server address isn't set yet. Add it to <code>config.js</code>.</p></div>`;
} else route();

/* ================= game finder (search and filters on the home page) ================= */
function chipGroup(key, label, opts, multi) {
  return `<div class="pf-fgroup" role="group" aria-label="${label}"><span class="pf-flabel">${label}</span><div class="pf-chips">
    ${multi ? '' : `<button type="button" class="pf-chip" data-f="${key}" data-v="" aria-pressed="true">Any</button>`}
    ${opts.map(([v, t]) => `<button type="button" class="pf-chip" data-f="${key}" data-v="${esc(v)}" aria-pressed="false">${esc(t)}</button>`).join('')}</div></div>`;
}
function finderHTML() {
  return `<div class="pf-finder">
    <div class="pf-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>
      <input class="pf-input" id="pf-q" type="search" autocomplete="off" placeholder="Search games: trains, cards, islands…" aria-label="Search games"></div>
    ${chipGroup('themes', 'Theme', THEMES.map(t => [t, t]), true)}
    ${chipGroup('level', 'Level', LEVELS.map(l => [l, l]))}
    ${chipGroup('time', 'Time', TIMES.map(([v, t]) => [v, t]))}
    ${chipGroup('players', 'Players', [2, 3, 4, 5].map(n => [String(n), n === 5 ? '5' : String(n)]))}
    <div class="pf-fstatus"><span id="pf-fcount" aria-live="polite"></span><button type="button" class="pf-link pf-fclear" id="pf-fclear" hidden>Clear filters</button></div>
  </div>`;
}
function gameMatches(id) {
  const g = GAMES[id], f = FIND[id], m = maxMinutes(g);
  if (finder.themes.length && !finder.themes.some(t => f.themes.includes(t))) return false;
  if (finder.level && f.level !== finder.level) return false;
  if (finder.time && !TIMES.find(([v]) => v === finder.time)[2](m)) return false;
  if (finder.players && (+finder.players < g.meta.minPlayers || +finder.players > g.meta.maxPlayers)) return false;
  const q = finder.q.trim().toLowerCase();
  if (q) {
    const hay = [g.meta.name, g.meta.blurb, f.style, f.level, f.words, ...f.themes].join(' ').toLowerCase();
    if (!q.split(/\s+/).every(w => hay.includes(w) || hay.includes(w.replace(/s$/, '')))) return false;
  }
  return true;
}
function applyFinder() {
  const ids = Object.keys(GAMES), shown = ids.filter(gameMatches), active = !!(finder.q.trim() || finder.themes.length || finder.level || finder.time || finder.players);
  document.querySelectorAll('#pf-games [data-game]').forEach(a => { a.hidden = !shown.includes(a.dataset.game); });
  const soon = document.querySelector('#pf-games .pf-soon'); if (soon) soon.hidden = active;
  let empty = $('pf-fempty');
  if (!shown.length && !empty) { $('pf-games').insertAdjacentHTML('beforeend', '<div class="pf-game pf-soon" id="pf-fempty"><p>No games match. Try fewer filters, or <button type="button" class="pf-link" data-fclear>clear them all</button>.</p></div>'); }
  else if (shown.length && empty) empty.remove();
  $('pf-fcount').textContent = active ? `${shown.length} of ${ids.length} games` : `${ids.length} games`;
  $('pf-fclear').hidden = !active;
  document.querySelectorAll('.pf-finder .pf-chip').forEach(c => {
    const k = c.dataset.f, v = c.dataset.v;
    c.setAttribute('aria-pressed', String(k === 'themes' ? finder.themes.includes(v) : finder[k] === v));
  });
  try { sessionStorage.setItem('osg-finder', JSON.stringify(finder)); } catch { /* private mode */ }
}
function wireFinder() {
  try { Object.assign(finder, JSON.parse(sessionStorage.getItem('osg-finder') || '{}')); } catch { /* ignore */ }
  const q = $('pf-q'); q.value = finder.q;
  q.addEventListener('input', () => { finder.q = q.value; applyFinder(); });
  const clear = () => { Object.assign(finder, { q: '', themes: [], level: '', time: '', players: '' }); q.value = ''; applyFinder(); };
  $('pf-fclear').addEventListener('click', clear);
  $('pf-games').addEventListener('click', e => { if (e.target.closest('[data-fclear]')) clear(); });
  document.querySelector('.pf-finder').addEventListener('click', e => {
    const c = e.target.closest('.pf-chip'); if (!c) return;
    const k = c.dataset.f, v = c.dataset.v;
    if (k === 'themes') finder.themes = finder.themes.includes(v) ? finder.themes.filter(t => t !== v) : [...finder.themes, v];
    else finder[k] = finder[k] === v ? '' : v;
    applyFinder();
  });
  applyFinder();
}

/* ================= home ================= */
function homeView() {
  const main = $('main');
  const gameCards = Object.entries(GAMES).map(([id, g]) => `
    <article class="pf-game" data-game="${id}">
      <div class="pf-game-art" style="background:${g.art}">${ART[id] || ''}<b>${esc(g.meta.name)}</b></div>
      <div class="pf-game-body">
        <div class="pf-box"><span>${g.meta.minPlayers}–${g.meta.maxPlayers} players</span><span>${esc(g.meta.time)}</span>${g.meta.bots ? '<span>Bots</span>' : ''}</div>
        <div class="pf-tags"><span class="pf-lvl l${LEVELS.indexOf(FIND[id].level)}">${FIND[id].level}</span><span>${esc(FIND[id].style)}</span>${FIND[id].themes.map(t => `<span>${esc(t)}</span>`).join('')}</div>
        <p>${esc(g.meta.blurb)}</p>
        <div class="pf-row"><button class="pf-btn primary" type="button" data-create="${id}">Start a table</button><a class="pf-link" href="${id}/">How to play</a></div>
      </div>
    </article>`).join('');
  main.innerHTML = `
    <section class="pf-hero">
      <div><h1>Free online board games with friends, right in your browser.</h1>
        <p>Start a table, send the 4-letter code, and everyone plays from their own phone or computer. No accounts, no downloads.</p></div>
      <div class="pf-card">
        <div class="pf-field"><label for="pf-name">Your name at the table</label>
          <input class="pf-input" id="pf-name" maxlength="20" autocomplete="nickname" placeholder="e.g. Priya" value="${esc(myName())}"></div>
        <div class="pf-field"><label for="pf-code">Joining a friend? Enter their code</label>
          <div class="pf-row"><input class="pf-input code" id="pf-code" maxlength="4" autocomplete="off" placeholder="CODE" aria-label="Table code"><button class="pf-btn" type="button" data-act="join">Join</button></div></div>
        <label class="pf-check"><input type="checkbox" id="pf-hints0" ${lsGet('hints') === '1' ? 'checked' : ''}> Suggested moves: show each player the 3 best moves on their turn (for tables you start)</label>
        ${soundCheck()}
      </div>
    </section>
    <div class="pf-cols">
      <section class="pf-card" style="background:transparent;border:none;padding:0"><h2 class="pf-h2" id="pf-games-h">Games</h2>
        ${finderHTML()}
        <div class="pf-games" id="pf-games">${gameCards}<div class="pf-game pf-soon"><p>More games are on the way: hidden roles, island trading, picture storytelling and more.</p></div></div></section>
      <section class="pf-card"><h2 class="pf-h2">Open tables</h2><div class="pf-list" id="pf-open"><div class="pf-empty">Looking for tables…</div></div></section>
    </div>`;
  wireFinder();
  const nameEl = $('pf-name');
  nameEl.addEventListener('input', () => lsSet('name', nameEl.value.trim().slice(0, 20)));
  $('pf-hints0').addEventListener('change', e => lsSet('hints', e.target.checked ? '1' : '0'));
  $('pf-code').addEventListener('keydown', e => { if (e.key === 'Enter') join(); });

  function needName() {
    if (myName()) return false;
    toast('Add your name first, so others know who you are.');
    nameEl.focus(); return true;
  }
  async function create(game) {
    if (needName()) return;
    try {
      const r = await fetch(`${API}/api/rooms`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game, hints: lsGet('hints') === '1' }) });
      const b = await r.json();
      if (!r.ok) throw new Error(b.error || 'failed');
      sessionStorage.setItem('osg-autosit', b.code);
      location.hash = b.code;
    } catch { toast("Couldn't start a table. Check your connection and try again."); }
  }
  function join(code) {
    code = (code || $('pf-code').value || '').trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(code)) { toast('Table codes are 4 letters.'); return; }
    if (needName()) return;
    sessionStorage.setItem('osg-autosit', code);
    location.hash = code;
  }
  function onClick(e) {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.create) create(t.dataset.create);
    else if (t.dataset.act === 'join') join();
    else if (t.dataset.join) join(t.dataset.join);
  }
  main.addEventListener('click', onClick);
  document.title = 'Open Seat Games: Free Online Board Games with Friends';

  // Arriving from a game page's "Start a table" link (?create=<game>)
  const params = new URLSearchParams(location.search);
  const wanted = params.get('create');
  if (wanted && GAMES[wanted]) {
    params.delete('create');
    try { history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '') + location.hash); } catch { /* ignore */ }
    if (myName()) create(wanted);
    else { toast(`Add your name, then tap Start a table on ${GAMES[wanted].meta.name}.`); nameEl.focus(); }
  }

  let alive = true, timer = null, fails = 0;
  async function poll() {
    try {
      const r = await fetch(`${API}/api/rooms`); const b = await r.json(); fails = 0;
      if (!alive) return;
      const rooms = b.rooms || [];
      $('pf-open').innerHTML = rooms.length ? rooms.map(t => `<div class="pf-trow"><span class="c">${esc(t.code)}</span>
          <span class="m"><b>${esc(t.hostName || 'Someone')}</b> · ${esc((GAMES[t.game] && GAMES[t.game].meta.name) || t.game)} · ${t.seats}/${t.max} seated${t.hints ? ' · suggested moves on' : ''}</span>
          <button class="pf-btn" type="button" data-join="${esc(t.code)}">Join</button></div>`).join('')
        : `<div class="pf-empty">No one is waiting right now. Start a table and send the code to a friend.</div>`;
    } catch {
      fails++;
      if (alive && fails >= 2) $('pf-open').innerHTML = `<div class="pf-empty">The game server isn't answering right now. Tables will show up here once it's back.</div>`;
    }
    if (alive) timer = setTimeout(poll, 5000);
  }
  poll();
  // First visit on this device (and not arriving to start a table): show the tour.
  let seenTour = true; try { seenTour = localStorage.getItem('osg-tour-done') === '1'; } catch { /* private mode */ }
  if (pendingTour || (!seenTour && !wanted)) { pendingTour = false; setTimeout(() => { if (alive) tourMod().then(t => t.startTour()).catch(() => {}); }, 300); }
  return { kind: 'home', destroy() { alive = false; clearTimeout(timer); main.removeEventListener('click', onClick); tourMod().then(t => t.closeTour()).catch(() => {}); } };
}

/* ================= room ================= */
function roomView(code) {
  const main = $('main');
  main.innerHTML = `<div class="pf-tablebar"><span class="code">${esc(code)}</span><span class="game" id="pf-gname"></span><span class="sp"></span>
      <button class="pf-btn" type="button" data-act="invite">Copy invite link</button><button class="pf-btn" type="button" data-act="home">All games</button></div>
    <div id="pf-room"><p class="pf-note">Joining table ${esc(code)}…</p></div>`;
  const roomEl = $('pf-room');
  document.title = `Table ${code} · Open Seat Games`;
  let ws = null, alive = true, snap = null, retry = 0, retryTimer = null, pingTimer = null;
  let gameView = null, gameMod = null, gameEl = null, mode = null, confirmClose = false;
  // sound bookkeeping: newest log entry heard, and what the last snapshot looked like
  let lastSeq = null, wasMyTurn = false, wasOver = false, lastStatus = null;
  let autosit = sessionStorage.getItem('osg-autosit') === code;
  sessionStorage.removeItem('osg-autosit');

  function connect() {
    if (!alive) return;
    const name = myName() || 'Guest';
    try { ws = new WebSocket(`${WS_API}/api/rooms/${code}/ws?pid=${PID}&name=${encodeURIComponent(name)}${deviceId() ? `&did=${deviceId()}` : ''}`); }
    catch { scheduleRetry(); return; }
    ws.onopen = () => {
      retry = 0; setConn('');
      clearInterval(pingTimer); pingTimer = setInterval(() => { try { ws.send('ping'); } catch {} }, 30000);
    };
    ws.onmessage = ev => {
      if (ev.data === 'pong') return;
      let m; try { m = JSON.parse(ev.data); } catch { return; }
      if (m.t === 'state') onState(m);
      else if (m.t === 'error') { play('error'); toast(m.msg); if (gameView) gameView.error(); if (mode === 'game' && snap) renderHints(); }
      else if (m.t === 'missing') { alive = false; showMissing(); }
      else if (m.t === 'closed') { alive = false; toast(`Table ${code} was closed.`); location.hash = ''; }
    };
    ws.onclose = ev => {
      clearInterval(pingTimer);
      if (!alive || ev.code === 4404 || ev.code === 4410) return;
      scheduleRetry();
    };
  }
  function scheduleRetry() {
    setConn('Reconnecting…');
    const d = Math.min(10000, 800 * 2 ** retry++);
    clearTimeout(retryTimer); retryTimer = setTimeout(connect, d);
  }
  const send = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); else toast("You're offline. Reconnecting…"); };

  function showMissing() {
    roomEl.innerHTML = `<div class="pf-card"><p style="margin:0;font-weight:600">There's no table with the code ${esc(code)}.</p>
      <p class="pf-note">It may have been closed, or the code has a typo.</p><div class="pf-row"><button class="pf-btn primary" type="button" data-act="home">Back to games</button></div></div>`;
  }

  async function onState(m) {
    snap = m;
    const g = GAMES[m.room.game];
    $('pf-gname').textContent = g ? g.meta.name : m.room.game;
    if (autosit && m.room.status === 'lobby' && m.room.you < 0 && m.room.seats.length < m.room.max && myName()) { autosit = false; send({ t: 'sit' }); }
    if (m.room.status === 'lobby' || !m.view) { if (mode !== 'lobby') teardownGame(); mode = 'lobby'; lastStatus = m.room.status; renderLobby(); return; }
    if (mode !== 'game') {
      mode = 'game';
      roomEl.innerHTML = `<p class="pf-note" id="pf-watch" hidden>You're watching this game.</p><section class="pf-hints" id="pf-hints" hidden aria-live="polite"></section><div id="pf-game" class="pf-gamewrap"></div>`;
      $('pf-hints').addEventListener('click', e => {
        const b = e.target.closest('button[data-hint]'); if (!b || !snap || !snap.hints) return;
        const h = snap.hints[+b.dataset.hint]; if (!h) return;
        $('pf-hints').querySelectorAll('button').forEach(x => { x.disabled = true; });
        play('hint');
        send({ t: 'move', move: h.move });
      });
      gameEl = $('pf-game');
      gameEl.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b && !b.disabled) play('tap'); });
      const mod = await g.load();
      if (!alive || mode !== 'game') return;
      gameMod = mod;
      startMusic(m.room.game);
      gameView = mod.mount(gameEl, { send: move => send({ t: 'move', move }), command: send, toast });
      setTourButton(true);
      // First time this device plays this game: show the illustrated How to play once the board has drawn.
      tourMod().then(t => { if (!t.tourSeen(`osg-howto-${m.room.game}`)) setTimeout(() => { if (alive && mode === 'game') gameTour(); }, 600); }).catch(() => {});
    }
    const w = $('pf-watch'); if (w) w.hidden = m.room.you >= 0;
    renderHints();
    if (gameView) gameView.update(snap);
    sounds(m);
  }
  /** Play sounds for what changed since the last snapshot: new log entries, your turn, the end. */
  function sounds(m) {
    const v = m.view, eng = GAMES[m.room.game] && GAMES[m.room.game].engine;
    if (!v || !eng || !gameMod) return;
    const log = v.log || [], top = (log[0] && log[0].seq) || 0;
    let myTurn = false; try { myTurn = m.room.you >= 0 && eng.actor(v) === m.room.you; } catch { /* view without a turn */ }
    const over = !!m.ranking, started = lastStatus !== null && lastStatus !== 'playing' && m.room.status === 'playing';
    lastStatus = m.room.status;
    if (lastSeq === null || top < lastSeq || started) { // first look at this game, or a rematch restarted the log
      lastSeq = top; wasMyTurn = myTurn; wasOver = over;
      if (started) { play('start'); if (myTurn) setTimeout(() => play('turn'), 700); }
      return;
    }
    let at = 0;
    log.filter(e => e.seq > lastSeq).reverse().slice(-3).forEach(e => {
      const s = gameMod.sfx ? gameMod.sfx(e) : null;
      if (s) { setTimeout(() => play(s[0], s[1]), at); at += 280; }
    });
    lastSeq = Math.max(lastSeq, top);
    if (over && !wasOver) {
      const me = m.ranking.find(r => r.seat === m.room.you);
      const won = me ? (me.won !== undefined ? me.won : me.points === m.ranking[0].points) : true;
      setTimeout(() => play(m.room.you < 0 ? 'bell' : won ? 'win' : 'lose'), at + 250);
    } else if (myTurn && !wasMyTurn) setTimeout(() => play('turn'), at + 120);
    wasMyTurn = myTurn; wasOver = over;
  }
  function renderHints() {
    const el = $('pf-hints'); if (!el) return;
    const h = snap.hints || [];
    if (!h.length) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.innerHTML = `<h2>Suggested moves</h2><ol>${h.map((x, i) => `<li><span>${esc(x.text)}</span><button class="pf-btn${i ? '' : ' primary'}" type="button" data-hint="${i}">Play</button></li>`).join('')}</ol>`;
  }
  /** In a game, the header button opens that game's illustrated How to play. */
  function gameTour() {
    if (mode !== 'game' || !snap) return false;
    const id = snap.room.game, name = (GAMES[id] && GAMES[id].meta.name) || id;
    Promise.all([tourMod(), import(`./games/${id}/howto.js?v=mxjevcdv`)])
      .then(([t, g]) => t.startTour({ steps: g.slides.map(sl => ({ ...sl, html: true, pad: 6 })), key: `osg-howto-${id}`,
        artClass: { glasshouse: 'gh', tidemark: 'tm', fogbound: 'fb', emberdeep: 'ed', kitefall: 'kf', ironvale: 'iv', steamreach: 'sr' }[id] || '', kicker: `How to play ${name}`, firstLabel: 'Next', lastLabel: "Let's play" }))
      .catch(() => toast("Couldn't load How to play. Check your connection."));
    return true;
  }
  function teardownGame() { stopMusic(); gameMod = null; lastSeq = null; setTourButton(false); tourMod().then(t => t.closeTour()).catch(() => {}); if (gameView) { gameView.destroy(); gameView = null; } gameEl = null; }

  function renderLobby() {
    const r = snap.room, g = GAMES[r.game], n = r.seats.length, seated = r.you >= 0;
    const seats = r.seats.map((s, i) => `<div class="pf-seat"><span class="pf-dot ${s.bot ? 'bot' : s.connected ? '' : 'off'}" title="${s.bot ? 'Bot' : s.connected ? 'Online' : 'Offline'}"></span>
        <span class="n">${esc(s.name)}</span>${i === r.you ? '<span class="pf-tag you">You</span>' : ''}${s.host ? '<span class="pf-tag">Host</span>' : ''}${s.bot ? '<span class="pf-tag">Bot</span>' : ''}
        ${r.isHost && i !== r.you ? `<button class="pf-btn" type="button" data-kick="${i}" aria-label="Remove ${esc(s.name)}">Remove</button>` : ''}</div>`).join('')
      + Array.from({ length: Math.max(0, r.max - n) }, () => `<div class="pf-seat open"><span class="n">Open seat</span></div>`).join('');
    let actions;
    if (r.isHost) {
      actions = `<div class="pf-row"><button class="pf-btn primary" type="button" data-act="start" ${n >= r.min ? '' : 'disabled'}>Start the game</button>
          ${g && g.meta.bots ? `<button class="pf-btn" type="button" data-act="addbot" ${n < r.max ? '' : 'disabled'}>Add a bot</button>` : ''}</div>
        <p class="pf-note">${n < r.min ? `You need at least ${r.min} players. Send the code to a friend${g && g.meta.bots ? ' or add a bot' : ''}.` : `${n} players seated. Start when everyone's here.`}</p>
        <label class="pf-check"><input type="checkbox" id="pf-listed" ${r.listed ? 'checked' : ''}> Show this table in the open tables list</label>
        <label class="pf-check"><input type="checkbox" id="pf-hintsopt" ${r.hints ? 'checked' : ''}> Suggested moves: show each player the 3 best moves on their turn</label>
        ${confirmClose ? `<div class="pf-confirm"><span>Close table ${esc(r.code)}? Everyone here is sent back to the games list.</span>
            <div class="pf-row"><button class="pf-btn danger" type="button" data-act="closeyes">Close table</button><button class="pf-btn" type="button" data-act="closeno">Keep it open</button></div></div>`
          : `<div class="pf-row"><button class="pf-btn danger" type="button" data-act="close">Close table</button></div>`}`;
    } else if (seated) {
      actions = `<p style="margin:0;font-weight:600">You're seated. Waiting for the host to start.</p><p class="pf-note">Suggested moves are ${r.hints ? 'on' : 'off'} at this table.</p><div class="pf-row"><button class="pf-btn" type="button" data-act="leave">Leave seat</button></div>`;
    } else {
      actions = `<div class="pf-field"><label for="pf-name2">Your name</label><input class="pf-input" id="pf-name2" maxlength="20" placeholder="e.g. Priya" value="${esc(myName())}"></div>
        <div class="pf-row"><button class="pf-btn primary" type="button" data-act="sit" ${n < r.max ? '' : 'disabled'}>Take a seat</button></div>
        ${n >= r.max ? '<p class="pf-note">This table is full. You can watch once the game starts.</p>' : ''}`;
    }
    roomEl.innerHTML = `<div class="pf-cols">
      <section class="pf-card"><h2 class="pf-h2">Table code</h2><div class="pf-bigcode">${esc(r.code)}</div>
        <p class="pf-note">Friends open this site and enter the code, or use your invite link. ${g ? esc(g.meta.name) + ': ' + esc(g.meta.blurb) : ''}</p>${actions}</section>
      <section class="pf-card"><h2 class="pf-h2">Players · ${n}/${r.max}</h2><div class="pf-seats">${seats}</div>
        ${r.spectators ? `<p class="pf-note">${r.spectators} watching</p>` : ''}${soundCheck()}</section></div>`;
    const lst = $('pf-listed'); if (lst) lst.addEventListener('change', () => send({ t: 'listed', on: lst.checked }));
    const hn = $('pf-hintsopt'); if (hn) hn.addEventListener('change', () => send({ t: 'hints', on: hn.checked }));
  }

  function onClick(e) {
    const t = e.target.closest('button'); if (!t) return;
    const a = t.dataset.act;
    if (a === 'home') { location.hash = ''; return; }
    if (a === 'invite') {
      const link = `${location.origin}${location.pathname}#${code}`;
      const fallback = () => toast(`Invite link: ${link}`);
      try { navigator.clipboard.writeText(link).then(() => toast('Invite link copied.'), fallback); } catch { fallback(); }
      return;
    }
    if (a === 'sit') {
      const n2 = $('pf-name2'); const v = n2 ? n2.value.trim().slice(0, 20) : myName();
      if (!v) { toast('Add your name first.'); if (n2) n2.focus(); return; }
      if (v !== myName()) { // reconnect so the server learns the name, then sit
        lsSet('name', v); autosit = true;
        try { ws.onclose = null; ws.close(1000); } catch {}
        retry = 0; connect(); return;
      }
      send({ t: 'sit' }); return;
    }
    if (a === 'leave') { send({ t: 'leave' }); return; }
    if (a === 'addbot') { send({ t: 'addBot' }); return; }
    if (a === 'start') { send({ t: 'start' }); return; }
    if (a === 'close') { confirmClose = true; renderLobby(); return; }
    if (a === 'closeno') { confirmClose = false; renderLobby(); return; }
    if (a === 'closeyes') { send({ t: 'close' }); return; }
    if (t.dataset.kick !== undefined) { send({ t: 'kick', i: +t.dataset.kick }); }
  }
  main.addEventListener('click', onClick);
  connect();
  return {
    kind: 'room',
    tour: gameTour,
    destroy() {
      alive = false; clearTimeout(retryTimer); clearInterval(pingTimer);
      tourMod().then(t => t.closeTour()).catch(() => {});
      try { ws && ws.close(1000); } catch {}
      teardownGame(); main.removeEventListener('click', onClick);
    },
  };
}
