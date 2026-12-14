// Open Seat Games website: home (catalog, open tables, join) and table rooms over WebSocket.
import { META } from './games/meta.js?v=mxmwvysj'; // names, players, time and blurbs only: each game's rules load when it is opened
import { play, isMuted, setMuted, getVolume, setVolume } from './sfx.js?v=mxmwvysj';
import { ART } from './art.js?v=mxmwvysj';
import { trackVisit, deviceId } from './stats.js?v=mxmwvysj';
import { qrSVG } from './qr.js?v=mxmwvysj';
import { siteLook, setSiteLook, applyLook, wordsFor, mountLookPicker, SWATCH } from './looks.js?v=mxmwvysj';
import { startMusic, stopMusic, isMusicOn, setMusicOn, getMusicVolume, setMusicVolume, previewMusic } from './music.js?v=mxmwvysj';

/** Load a game's stylesheet once, then its board module. */
function loadGame(id) {
  const href = `games/${id}/${id}.css?v=mxmwvysj`;
  if (![...document.styleSheets].some(s => (s.href || '').endsWith(href)) && !document.querySelector(`link[data-game="${id}"]`)) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.dataset.game = id;
    document.head.appendChild(l);
  }
  // the rules come with the board; keep them for working out whose turn it is
  return Promise.all([import(`./games/${id}/view.js?v=mxmwvysj`), import(`./games/${id}/engine.js?v=mxmwvysj`)])
    .then(([view, engine]) => { GAMES[id].engine = engine; return view; });
}

const GAMES = {
  glasshouse: { meta: META.glasshouse, engine: null, art: 'linear-gradient(135deg,#2E6B48,#22897F 55%,#C99312)', load: () => loadGame('glasshouse') },
  tidemark: { meta: META.tidemark, engine: null, art: 'linear-gradient(135deg,#2E5E86,#C2502A 60%,#E0A23A)', load: () => loadGame('tidemark') },
  fogbound: { meta: META.fogbound, engine: null, art: 'linear-gradient(135deg,#0F2230,#1F6F8B 60%,#A9C4D6)', load: () => loadGame('fogbound') },
  emberdeep: { meta: META.emberdeep, engine: null, art: 'linear-gradient(135deg,#2B1D16,#8A3A16 55%,#E39A2D)', load: () => loadGame('emberdeep') },
  kitefall: { meta: META.kitefall, engine: null, art: 'linear-gradient(135deg,#4655D4,#2D7FD3 50%,#F2C04A)', load: () => loadGame('kitefall') },
  ironvale: { meta: META.ironvale, engine: null, art: 'linear-gradient(135deg,#3B2A22,#A8432A 55%,#D9A441)', load: () => loadGame('ironvale') },
  steamreach: { meta: META.steamreach, engine: null, art: 'linear-gradient(135deg,#1F3A2E,#2F6F5E 50%,#C9A227)', load: () => loadGame('steamreach') },
  nightfeast: { meta: META.nightfeast, engine: null, art: 'linear-gradient(135deg,#2B2350,#B8432A 58%,#F0A936)', load: () => loadGame('nightfeast') },
  loomhall: { meta: META.loomhall, engine: null, art: 'linear-gradient(135deg,#2F4A8A,#7A2E4F 55%,#E0A021)', load: () => loadGame('loomhall') },
  footlight: { meta: META.footlight, engine: null, art: 'linear-gradient(135deg,#3A1020,#A3242F 55%,#E0A23A)', load: () => loadGame('footlight') },
};

/** What the game list can be searched and filtered by. Level: how much there is to learn and plan. */
const FIND = {
  glasshouse: { themes: ['Nature', 'Cards'], style: 'Engine building', level: 'Medium', words: 'plants garden greenhouse flowers resources set collection' },
  tidemark: { themes: ['Sea & rivers', 'Trading'], style: 'Market trading', level: 'Easy', words: 'river boats pier prices buy sell market economy' },
  fogbound: { themes: ['Sea & rivers', 'Mystery'], style: 'Hidden movement', level: 'Medium', words: 'smuggler patrol islands fog deduction one versus many hide seek' },
  emberdeep: { themes: ['Adventure', 'Mining'], style: 'Push your luck', level: 'Easy', words: 'gems cave mine dig tunnel lantern risk golconda diamonds india desi' },
  kitefall: { themes: ['Festival', 'Cards'], style: 'Trick-taking', level: 'Easy', words: 'kites tricks bidding wind card game patang uttarayan india desi' },
  ironvale: { themes: ['Industry & trains', 'Trading', 'History'], style: 'Network building', level: 'Hard', words: 'industrial revolution canals railways coal iron factories mills economic strategy' },
  steamreach: { themes: ['Industry & trains', 'Trading', 'History'], style: 'Pick up and deliver', level: 'Hard', words: 'railway train track locomotive freight goods shares economic strategy rail gaadi india desi' },
  nightfeast: { themes: ['Food', 'Cards'], style: 'Set collection', level: 'Easy', words: 'food street food night market dishes feast cards collect kolkata fuchka chaat india desi' },
  loomhall: { themes: ['Crafts', 'Puzzle'], style: 'Tile drafting', level: 'Medium', words: 'weaving loom textiles tiles pattern colours motifs drafting silk sari banarasi india desi' },
  footlight: { themes: ['Festival', 'Cards', 'History'], style: 'Deck building', level: 'Hard', words: 'theatre theater drama actors touring company stage plays wagon circuit deck building victorian jatra nautanki parsi theatre india desi bangla' },
};
let wantPlayers = '', wantQuick = false, wantEasy = false; // the home page's filters
/** Short games (25 minutes or less) and easy ones go in "Quick & light"; the rest are "Strategy nights". */
const maxMinutes = g => Math.max(...(String(GAMES[g].meta.time).match(/\d+/g) || [99]).map(Number));
const isQuick = g => maxMinutes(g) <= 25, isEasy = g => FIND[g].level === 'Easy', isLight = g => isQuick(g) || isEasy(g);
const LEVELS = ['Easy', 'Medium', 'Hard'];
/** Looks: the same rules with another story, colours and music, picked per table by the host. */
const LOOKS = {
  desi: { label: 'Desi Tadka', what: 'an Indian', games: { kitefall: 'Patangbaazi (पतंगबाज़ी)', emberdeep: 'Golconda (गोलकुंडा)', steamreach: 'Rail Gaadi (रेलगाड़ी)', glasshouse: 'Lalbagh (लालबाग)', tidemark: 'Kochi Bazaar (कोच्चि बाज़ार)', fogbound: 'Andaman (अंडमान)', ironvale: 'Karkhana (कारख़ाना)', nightfeast: 'Khau Galli (खाऊ गली)', loomhall: 'Banarasi (बनारसी)', footlight: 'Natak Company (नाटक कंपनी)' } },
  bangla: { label: 'বাংলা (Bangla)', what: 'a Bengali', games: { tidemark: 'নদীর হাট (Nodir Haat)', fogbound: 'সুন্দরবন (Sundarban)', glasshouse: 'বাগানবাড়ি (Bagan Bari)', emberdeep: 'রানিগঞ্জ (Raniganj)', steamreach: 'কু ঝিক ঝিক (Ku Jhik Jhik)', kitefall: 'ভোকাট্টা (Bhokatta)', ironvale: 'চিমনির দেশ (Chimnir Desh)', nightfeast: 'খাই খাই (Khai Khai)', loomhall: 'তাঁতঘর (Tantghor)', footlight: 'যাত্রাদল (Jatra Dol)' } },
};
/** "Playing as Priya ✎": the name, editable, once the player has one. */
const meHTML = () => (myName() ? `${W.playingAs(esc(myName()))} <button type="button" class="pf-linkbtn" data-act="rename" aria-label="${W.editName}">✎</button>` : '');
/** Play vs bots: how many bots suit each game best (long economic games play best head to head; Fogbound wants a full patrol). */
const BEST_BOTS = { ironvale: 1, steamreach: 1, footlight: 1, fogbound: 3 };
const bestBots = id => { const m = GAMES[id].meta; return Math.min(m.maxPlayers - 1, Math.max(m.minPlayers - 1, BEST_BOTS[id] || 2)); };
/** Quick reactions at the table (the server knows only their number). */
/** Drop an English gloss like " (Bagan Bari)" when the page itself is in Bangla or Desi words. */
const bare = s => (pageLook && W !== wordsFor('') ? String(s).replace(/ \(.*\)$/, '') : s);
/* An "Install the app" button: Chrome and Edge say when the site can be installed (beforeinstallprompt);
   iPhones and iPads can't be asked, so they get a line on how to add it from the Share menu. */
let installEvt = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function installHTML() {
  if (standalone()) return '';
  if (installEvt) return `<p class="pf-install"><button class="pf-btn" type="button" data-act="install">📲 ${W.install}</button></p>`;
  if (isIOS()) return `<p class="pf-install pf-note">📲 ${W.iosInstall}</p>`;
  return '<p class="pf-install" hidden></p>';
}
const redrawInstall = () => document.querySelectorAll('.pf-install').forEach(p => { p.outerHTML = installHTML(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; redrawInstall(); });
addEventListener('appinstalled', () => { installEvt = null; redrawInstall(); });
document.addEventListener('click', async e => {
  if (!e.target.closest('[data-act="install"]') || !installEvt) return;
  const ev = installEvt; installEvt = null; ev.prompt();
  try { await ev.userChoice; } catch { /* closed */ }
  redrawInstall();
});
const REACT = ['😂', '😮', '👏', '😤', '🔥'];
/** Bengali card blurbs for the home page in the বাংলা look. */
const BLURB_BN = {
  glasshouse: 'রোদ, বৃষ্টি, মাটি, হাওয়া আর জ্যোৎস্না জোগাড় করো। এমন গাছ লাগাও যাতে পরের গাছ সস্তা পড়ে, আর বাগান দেখতে আসা অতিথিদের মন জেতো।',
  tidemark: 'নৌকা থেকে সস্তায় কেনো, ঘাটে চড়া দামে বেচো। যা বেচবে তার দাম পড়বে, আর হাটের খবরে দাম আবার নড়বে।',
  fogbound: 'একজন কুয়াশায় লুকোনো চোরাকারবারি, বাকিরা টহলদার। ভোরের আগে চারটে চালান নামাতে পারবে, না তার আগেই ধরা পড়বে?',
  emberdeep: 'যত গভীরে খুঁড়বে তত দামি রত্ন, কিন্তু চারটে ফাটল ধরলেই সুড়ঙ্গ ধসে পড়বে। ঠিক সময়ে উঠে এসো, আর ৬০-এ পৌঁছোও সবার আগে।',
  kitefall: 'ঘুড়ির মেলায় তাসের খেলা। গোপনে বলে দাও কটা দান জিতবে, হাওয়ার রং বুঝে খেলো, আর ঠিক ততগুলোই জেতো।',
  ironvale: 'নদীর উপত্যকা জুড়ে কল, খনি আর লোহার কারখানা গড়ো। খাল আর পরে রেলে শহর জোড়ো, বন্দরে মাল বেচো। বাজার আর দানের ক্রম, দুটোই সব মনে রাখে।',
  steamreach: 'পাহাড় পেরিয়ে রেললাইন পাতো, যে শহর যে মাল চায় সেখানে পৌঁছে দাও, আর তোমার লাইনে কেউ চড়লেই আয়। শেয়ার বেচে ধার নাও, কিন্তু শেষে প্রতিটা শেয়ারের দাম দিতে হবে।',
  nightfeast: 'লণ্ঠন-জ্বলা রাতের বাজারে হাত ভরে খাবার তোলো, তারপর থালা সাজাও: এক রান্নার ভোজ, নয়তো পাঁচ রকমের চাখনা। সস্তার দোকান ধরো, শখ মেটাও, আর ঠান্ডা খাবার হাতে নিয়ে বসে থেকো না।',
  loomhall: 'চাকা ঘিরে মাকু চালাও, যেখানে থামে সেখানকার সুতো তুলে নিজের ৪×৪ কাপড়ে বোনো। এক রঙের সারি, চার নকশার সারি আর তাঁতঘরের নকশায় পয়েন্ট।',
  footlight: 'দল গড়ো তাসে তাসে: অভিনেতা, বাজিয়ে, নর্তকী। গাড়ি নিয়ে শহরে শহরে ঘোরো, আর অন্য দলের আগে ঠিক শহরে ঠিক পালা নামাও।',
};
const TIME_BN = t => t.replace(/min/, 'মিনিট');
/** How long a game takes with n players (falls back to the overall range), in the page's words. */
const timeFor = (id, n) => { const m = GAMES[id].meta, t = (m.times && m.times[n]) || m.time; return bnOn() ? TIME_BN(t) : t; };
/** Games with sides a player can ask for (the engine reads seat.side). */
const SIDES = { fogbound: ['smuggler', 'patrol'] };
const sideChips = (id, cur, attr) => `<span class="pf-note" style="width:100%">${W.sideQ}</span>${['', ...SIDES[id]].map(s => `<button type="button" class="pf-chip" ${attr}="${s}" aria-pressed="${s === cur}">${s ? W.sides[s] : W.sideAny}</button>`).join('')}`;
/** The look on screen: the player's site look, or at a table the table's own. W holds the app's words in that look. */
let pageLook = siteLook(), W = wordsFor(pageLook);
function showLook(look) {
  pageLook = look || ''; W = wordsFor(pageLook); applyLook(pageLook);
  drawSoundButton(); setTourButton(!!(current && current.kind === 'room' && current.inGame && current.inGame()));
  if (picker) picker.draw();
}
let picker = null;
/** Is the page showing Bengali text right now? */
const bnOn = () => pageLook === 'bangla' && W !== wordsFor('');
const lookName = (game, skin) => (LOOKS[skin] && LOOKS[skin].games[game]) || '';
const looksOf = game => Object.keys(LOOKS).filter(k => LOOKS[k].games[game]);

const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const API = LOCAL ? `http://${location.hostname}:8787` : ((window.OSG_CONFIG && window.OSG_CONFIG.api) || '').replace(/\/$/, '');
const WS_API = API.replace(/^http/, 'ws');
const PROFILE = new URLSearchParams(location.search).get('profile') || ''; // lets one browser hold several test players
const K = k => `osg-${k}${PROFILE ? '-' + PROFILE : ''}`;

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Escape text and mark its Hindi (Devanagari) and Bengali runs with their language, so screen readers switch voice. */
const langHTML = t => esc(t)
  .replace(/[\u0900-\u097F](?:[\u0900-\u097F\u200C\u200D ]*[\u0900-\u097F])?/g, m => `<span lang="hi">${m}</span>`)
  .replace(/[\u0980-\u09FF](?:[\u0980-\u09FF\u200C\u200D ]*[\u0980-\u09FF])?/g, m => `<span lang="bn">${m}</span>`);
function lsGet(k) { try { return localStorage.getItem(K(k)) || ''; } catch { return ''; } }
function lsSet(k, v) { try { localStorage.setItem(K(k), v); } catch { /* private mode */ } }
function newPid() { const a = new Uint8Array(18); crypto.getRandomValues(a); return Array.from(a, b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join(''); }
let PID = lsGet('pid'); if (!/^[a-z0-9]{16,64}$/.test(PID)) { PID = newPid(); lsSet('pid', PID); }
const myName = () => lsGet('name').trim();
/** Phones and tablets get the system share menu for invites; computers copy the link. */
const canShare = () => !!navigator.share && !!window.matchMedia && matchMedia('(pointer: coarse)').matches;

function toast(msg) {
  const t = $('toast'); t.innerHTML = `<div>${esc(msg)}</div>`;
  clearTimeout(toast.h); toast.h = setTimeout(() => { t.innerHTML = ''; }, 3800);
}
/* ---------- tables you were at, for "Continue where you left off" ---------- */
const RECENT_MAX = 3, RECENT_DAYS = 3;
function recentTables() {
  let l = []; try { l = JSON.parse(lsGet('recent') || '[]'); } catch { /* bad json */ }
  return l.filter(t => t && /^[A-Z]{4}$/.test(t.code) && GAMES[t.game] && Date.now() - t.at < RECENT_DAYS * 864e5);
}
function rememberTable(t) { lsSet('recent', JSON.stringify([{ ...t, at: Date.now() }, ...recentTables().filter(x => x.code !== t.code)].slice(0, RECENT_MAX))); }
function forgetTable(code) { lsSet('recent', JSON.stringify(recentTables().filter(x => x.code !== code))); }

/* ---------- "your turn" while the tab is in the background: title flash, a dot on the icon, a buzz ---------- */
const turnAlert = (() => {
  let timer = 0, title = '', iconEl = null, iconHref = '';
  const dot = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#3B47B8"/><circle cx="24" cy="8" r="7" fill="#F03E3E" stroke="#fff" stroke-width="2"/></svg>');
  function stop() {
    if (!timer) return; clearInterval(timer); timer = 0; document.title = title;
    if (iconEl) iconEl.href = iconHref;
  }
  function start(text) {
    if (!document.hidden || timer) return;
    title = document.title; iconEl = document.querySelector('link[rel="icon"]'); iconHref = iconEl ? iconEl.href : '';
    if (iconEl) iconEl.href = dot;
    let on = false; timer = setInterval(() => { on = !on; document.title = on ? `● ${text}` : title; }, 1000);
    try { if (navigator.vibrate) navigator.vibrate([120, 80, 120]); } catch { /* not allowed */ }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) stop(); });
  return { start, stop };
})();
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
const tourMod = () => import('./tour.js?v=mxmwvysj');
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
  b.innerHTML = `${SPEAKER(on)}<span class="pf-sndtxt">${on ? W.soundOn : W.muted}</span>`;
  b.removeAttribute('aria-pressed'); b.title = W.soundTitle;
}
// Two channels, each with an on/off tick box and a volume slider: sound effects and music.
const CH = {
  sfx: { label: () => W.sfx, on: () => !isMuted(), setOn: on => setMuted(!on), vol: getVolume, setVol: setVolume, sample: () => play('coin1') },
  music: { label: () => W.music, on: isMusicOn, setOn: setMusicOn, vol: getMusicVolume, setVol: setMusicVolume, sample: previewMusic },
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
const channelRow = k => { const c = CH[k]; return `<div class="pf-sfxrow"><label class="pf-check"><input type="checkbox" data-on="${k}" ${c.on() ? 'checked' : ''}> ${c.label()}</label>
  <label class="pf-vol"><span>${W.volume}</span><input type="range" min="0" max="100" step="5" data-vol="${k}" value="${c.vol()}" aria-label="${c.label()} ${W.volume}"
  aria-valuetext="${c.vol()} percent" ${c.on() ? '' : 'disabled'}><output data-volout="${k}">${c.vol()}%</output></label></div>`; };
/** Sound effects and music, each with a tick box and volume slider: for the home card, the lobby and the header panel. */
const soundCheck = () => `<div class="pf-sound2">${channelRow('sfx')}${channelRow('music')}</div>`;
if ($('pf-sound')) {
  drawSoundButton();
  // the header button opens a small panel: sound effects and music, each on/off with a volume, reachable during a game too
  const btn = $('pf-sound'), pop = document.createElement('div');
  pop.className = 'pf-soundpop'; pop.id = 'pf-soundpop'; pop.hidden = true;
  pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', W.soundTitle);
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
  b.textContent = game ? W.howto : W.tour;
  b.setAttribute('aria-label', game ? W.howAria : W.tourAria);
}
document.addEventListener('click', e => { if (e.target.closest('#pf-tour, [data-tour]')) launchTour(); });
if (!API) {
  $('main').innerHTML = `<div class="pf-card"><p style="margin:0;font-weight:600">${W.noServer}</p></div>`; // config.js has no server address
} else {
  showLook(pageLook);
  picker = mountLookPicker({
    current: () => pageLook,
    onPick: look => { setSiteLook(look); if (current && current.onLook) current.onLook(look); else { showLook(look); route(); } },
    onText: () => { if (current && current.onText) current.onText(); else { showLook(pageLook); route(); } },
    extra: soundCheck, // on phones the look menu also holds sound and music, so the header needs one button
  });
  route();
}

/* ================= players picker (the one filter on the home page) ================= */
function finderHTML() {
  return `<div class="pf-finder"><div class="pf-pick" role="group" aria-label="${W.howMany}"><span>${W.howMany}</span>
    ${['', '2', '3', '4', '5'].map(n => `<button type="button" class="pf-chip" data-n="${n}" aria-pressed="${wantPlayers === n}">${n || W.any}</button>`).join('')}</div>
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
  const g = GAMES[id], m = g.meta, best = bestBots(id), lo = Math.max(1, m.minPlayers - 1), hi = m.maxPlayers - 1;
  // start from the players filter if it fits this game, else the last pick for this game, else the best number
  const fromFilter = wantPlayers && +wantPlayers - 1 >= lo && +wantPlayers - 1 <= hi ? +wantPlayers - 1 : 0;
  const last = +lsGet('bots-' + id);
  let pick = fromFilter || (last >= lo && last <= hi ? last : best);
  let side = SIDES[id] ? lsGet('side-' + id) || '' : '';
  const name = (lookName(id, pageLook) || m.name).replace(/ \(.*\)$/, ''), time = bnOn() ? TIME_BN(m.time) : m.time;
  const box = document.createElement('div');
  box.id = 'pf-ask'; box.className = 'pf-ask';
  const chips = () => Array.from({ length: hi - lo + 1 }, (_, k) => lo + k).map(b => `<button type="button" class="pf-chip pf-botchip" role="radio" aria-checked="${b === pick}" data-bots="${b}" tabindex="${b === pick ? 0 : -1}">
      <b>${W.botsOpt(b, b + 1)}</b>${b === best ? `<small>★ ${W.recommended}</small>` : ''}</button>`).join('');
  box.innerHTML = `<form class="pf-ask-card" role="dialog" aria-modal="true" aria-labelledby="pf-ask-h">
    <h2 id="pf-ask-h">${langHTML(W.botsH(name))}</h2>
    <div class="pf-botchips" role="radiogroup" aria-label="${W.botsQ}"><span class="pf-note" style="width:100%">${W.botsQ}</span>${chips()}</div>
    ${SIDES[id] ? `<div class="pf-botchips pf-sides" role="group" aria-label="${W.sideQ}">${sideChips(id, side, 'data-side')}</div>` : ''}
    <p class="pf-note" style="margin:0" id="pf-asktime">${esc(W.timeWith(timeFor(id, pick + 1), pick + 1))}</p>
    <div class="pf-row"><button class="pf-btn primary" type="submit">${W.play}</button><button class="pf-btn" type="button" data-ask="cancel">${W.cancel}</button></div></form>`;
  document.body.appendChild(box);
  const back = document.activeElement, group = box.querySelector('.pf-botchips');
  const redraw = focus => { group.querySelectorAll('[data-bots]').forEach(c => { const on = +c.dataset.bots === pick; c.setAttribute('aria-checked', String(on)); c.tabIndex = on ? 0 : -1; if (on && focus) c.focus(); }); $('pf-asktime').textContent = W.timeWith(timeFor(id, pick + 1), pick + 1); };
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
    const sd = e.target.closest('[data-side]'); if (sd) { side = sd.dataset.side; box.querySelectorAll('[data-side]').forEach(b => b.setAttribute('aria-pressed', String(b === sd))); }
  });
  box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); lsSet('bots-' + id, String(pick)); if (SIDES[id]) lsSet('side-' + id, side); close(); done(pick, side); });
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
    lsSet('name', v); close(); done(v);
  });
  input.value = prefill;
  setTimeout(() => { input.focus(); input.select(); }, 30);
}

/* ================= home ================= */
/** Up to 3 tables this player was at lately, to jump back in. */
function continueHTML() {
  const l = recentTables(); if (!l.length) return '';
  return `<section class="pf-continue" aria-labelledby="pf-cont-h"><h2 class="pf-h2" id="pf-cont-h">${W.continueH}</h2><div class="pf-row">${l.map(t =>
    `<button class="pf-btn pf-contbtn" type="button" data-join="${t.code}"><b>${t.code}</b><span>${langHTML((lookName(t.game, t.skin) || GAMES[t.game].meta.name).replace(/ \(.*\)$/, ''))} · ${W.status[t.status] || ''}</span></button>`).join('')}</div></section>`;
}
function homeView() {
  const main = $('main');
  const bn = bnOn();
  const card = ([id, g]) => {
    const own = lookName(id, pageLook), title = own ? own.replace(/ \(.*\)$/, '') : g.meta.name, li = LEVELS.indexOf(FIND[id].level);
    return `
    <article class="pf-game" data-game="${id}">
      <div class="pf-game-art" style="background:${g.art}">${ART[id] || ''}<b>${langHTML(title)}${own ? `<small>${esc(g.meta.name)}</small>` : ''}</b></div>
      <div class="pf-game-body">
        <p class="pf-meta">${W.players(g.meta.minPlayers, g.meta.maxPlayers)} · <span data-time="${id}">${esc(bn ? TIME_BN(g.meta.time) : g.meta.time)}</span> · <span class="pf-lvl l${li}">${W.levels[li]}</span></p>
        <p>${esc(bn && BLURB_BN[id] ? BLURB_BN[id] : g.meta.blurb)}</p>
        <div class="pf-row"><button class="pf-btn primary" type="button" data-create="${id}">${W.start}</button><button class="pf-btn" type="button" data-quick="${id}">${W.playBots}</button><a class="pf-link" href="${id}/">${W.howto}</a></div>
      </div>
    </article>`; };
  const group = (light, h) => `<section class="pf-group" aria-labelledby="pf-g-${light ? 'l' : 'd'}"><h3 class="pf-grouph" id="pf-g-${light ? 'l' : 'd'}">${h}</h3>
    <div class="pf-games">${Object.entries(GAMES).filter(([id]) => isLight(id) === light).map(card).join('')}</div></section>`;
  const gameCards = group(true, W.groupLight) + group(false, W.groupDeep);
  main.innerHTML = `
    <section class="pf-hero">
      <div><h1>${W.h1}</h1>
        <p>${W.hero}</p></div>
      <div class="pf-card pf-joinbar">
        <div class="pf-field"><label for="pf-code">${W.codeLabel}</label>
          <div class="pf-row"><input class="pf-input code" id="pf-code" maxlength="4" autocomplete="off" placeholder="${W.codePh}" aria-label="${W.codeAria}"><button class="pf-btn" type="button" data-act="join">${W.join}</button></div></div>
        <p class="pf-me" id="pf-me">${meHTML()}</p>
        ${installHTML()}
      </div>
    </section>
    <p class="pf-down" id="pf-down" role="status" hidden>${W.serverDown}</p>
    ${continueHTML()}
    <div class="pf-cols solo" id="pf-cols">
      <section class="pf-card pf-tables" id="pf-tables" hidden><h2 class="pf-h2">${W.waiting}</h2><div class="pf-list" id="pf-open"></div></section>
      <section class="pf-card" style="background:transparent;border:none;padding:0"><h2 class="pf-h2" id="pf-games-h">${W.games}</h2>
        ${finderHTML()}
        <div id="pf-games">${gameCards}</div></section>
    </div>`;
  wireFinder();
  $('pf-code').addEventListener('keydown', e => { if (e.key === 'Enter') join(); });

  /** No name yet? Ask in a small pop-up, then carry on with what the player tapped. */
  function needName(then) {
    if (myName()) return false;
    askName(v => { $('pf-me').innerHTML = meHTML(); then(); });
    return true;
  }
  async function create(game, quick = false, side = '') {
    if (needName(() => create(game, quick))) return;
    try {
      const r = await fetch(`${API}/api/rooms`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game, hints: lsGet('hints') === '1', skin: looksOf(game).includes(pageLook) ? pageLook : '' }) });
      const b = await r.json();
      if (!r.ok) throw new Error(b.error || 'failed');
      sessionStorage.setItem('osg-autosit', b.code);
      if (quick) { sessionStorage.setItem('osg-quick', b.code); sessionStorage.setItem('osg-quickn', String(+quick || 2)); sessionStorage.setItem('osg-quickside', side || ''); }
      location.hash = b.code;
    } catch { toast(W.createFail); }
  }
  function join(code) {
    code = (code || $('pf-code').value || '').trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(code)) { toast(W.codeBad); return; }
    if (needName(() => join(code))) return;
    sessionStorage.setItem('osg-autosit', code);
    location.hash = code;
  }
  function onClick(e) {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.create) create(t.dataset.create);
    else if (t.dataset.quick) askBots(t.dataset.quick, (n, side) => create(t.dataset.quick, n, side));
    else if (t.dataset.act === 'join') join();
    else if (t.dataset.act === 'rename') askName(() => { $('pf-me').innerHTML = meHTML(); }, myName());
    else if (t.dataset.join) join(t.dataset.join);
  }
  main.addEventListener('click', onClick);
  document.title = W.docHome;

  // Arriving from a game page's "Start a table" link (?create=<game>)
  const params = new URLSearchParams(location.search);
  const wanted = params.get('create');
  if (wanted && GAMES[wanted]) {
    params.delete('create');
    try { history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '') + location.hash); } catch { /* ignore */ }
    create(wanted); // asks for a name first if there isn't one
  }

  let alive = true, timer = null, fails = 0;
  async function poll() {
    if (document.hidden) { if (alive) timer = setTimeout(poll, 5000); return; } // no polling from a background tab
    try {
      const r = await fetch(`${API}/api/rooms`); const b = await r.json(); fails = 0; $('pf-down').hidden = true;
      if (!alive) return;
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
    if (alive) timer = setTimeout(poll, 5000);
  }
  poll();
  // The tour no longer opens by itself; it runs when asked for (the header Tour button).
  if (pendingTour) { pendingTour = false; setTimeout(() => { if (alive) tourMod().then(t => t.startTour()).catch(() => {}); }, 300); }
  return { kind: 'home', destroy() { alive = false; clearTimeout(timer); main.removeEventListener('click', onClick); tourMod().then(t => t.closeTour()).catch(() => {}); } };
}

/* ================= room ================= */
function roomView(code) {
  const main = $('main');
  main.innerHTML = `<div class="pf-tablebar"><span class="code">${esc(code)}</span><span class="game" id="pf-gname"></span><span class="sp"></span>
      <span class="pf-reactwrap" id="pf-reactwrap" hidden><button class="pf-btn pf-iconbtn" type="button" data-act="reactmenu" id="pf-reactbtn" aria-expanded="false" aria-controls="pf-reacts" aria-label="${W.react}">😊</button>
        <span class="pf-reacts" id="pf-reacts" role="group" aria-label="${W.react}" hidden>${REACT.map((e, i) => `<button type="button" data-react="${i}" aria-label="${W.reactNames[i]}">${e}</button>`).join('')}</span></span><button class="pf-btn" type="button" data-act="invite">${canShare() ? W.share : W.copy}</button><button class="pf-btn" type="button" data-act="home">${W.allGames}</button></div>
    <div id="pf-room"><p class="pf-note">${W.joining(esc(code))}</p></div><p class="pf-sr" id="pf-reactlive" aria-live="polite"></p><p class="pf-sr" id="pf-announce" role="status" aria-live="polite"></p>`;
  const roomEl = $('pf-room');
  document.title = W.docTable(code);
  let ws = null, alive = true, snap = null, retry = 0, retryTimer = null, pingTimer = null;
  let gameView = null, gameMod = null, gameEl = null, mode = null, confirmClose = false;
  // sound bookkeeping: newest log entry heard, and what the last snapshot looked like
  let lastSeq = null, wasMyTurn = false, wasOver = false, lastStatus = null;
  let autosit = sessionStorage.getItem('osg-autosit') === code;
  sessionStorage.removeItem('osg-autosit');
  let quick = sessionStorage.getItem('osg-quick') === code, quickSent = -1; // Play vs bots: add the chosen number of bots and start
  const quickBots = +sessionStorage.getItem('osg-quickn') || 2, quickSide = sessionStorage.getItem('osg-quickside') || ''; sessionStorage.removeItem('osg-quickn'); sessionStorage.removeItem('osg-quickside');
  sessionStorage.removeItem('osg-quick');
  let shownResults = '', pickOpen = false, settingsOpen = false, resultHead = '';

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
      else if (m.t === 'error') { play('error'); toast(say(m.msg)); if (gameView) gameView.error(); if (mode === 'game' && snap) renderHints(); }
      else if (m.t === 'react') showReaction(m);
      else if (m.t === 'missing') { alive = false; forgetTable(code); showMissing(); }
      else if (m.t === 'closed') { alive = false; forgetTable(code); toast(W.closed(code)); location.hash = ''; }
    };
    ws.onclose = ev => {
      clearInterval(pingTimer);
      if (!alive || ev.code === 4404 || ev.code === 4410) return;
      scheduleRetry();
    };
  }
  function scheduleRetry() {
    setConn(W.reconnecting);
    const d = Math.min(10000, 800 * 2 ** retry++);
    clearTimeout(retryTimer); retryTimer = setTimeout(connect, d);
  }
  /** Back online, or the tab is shown again (a phone waking up): reconnect now, not after the backoff. */
  function wake() {
    if (!alive || document.hidden) return;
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
  let announceTimer = 0;
  function announce(text) {
    const el = $('pf-announce'); if (!el || !text) return;
    clearTimeout(announceTimer); el.textContent = '';
    announceTimer = setTimeout(() => { el.textContent = text; }, 60); // clear first, so the same words are read again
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

  /** A code with no table: try another code right here, or start a new table. */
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
    sessionStorage.setItem('osg-autosit', c); location.hash = c;
  }

  async function onState(m) {
    snap = m;
    const g = GAMES[m.room.game];
    if ((m.room.skin || '') !== pageLook) { showLook(m.room.skin || ''); redrawBar(); }
    $('pf-gname').innerHTML = langHTML(lookName(m.room.game, m.room.skin) && W !== wordsFor('') ? lookName(m.room.game, m.room.skin).replace(/ \(.*\)$/, '') : (g ? g.meta.name : m.room.game) + (lookName(m.room.game, m.room.skin) ? ` · ${lookName(m.room.game, m.room.skin)}` : ''));
    $('pf-reactwrap').hidden = m.room.you < 0; // reactions are for the people at the table
    if (autosit && m.room.status === 'lobby' && m.room.you < 0 && m.room.seats.length < m.room.max && myName()) { autosit = false; send({ t: 'sit' }); }
    if (m.room.you >= 0) rememberTable({ code, game: m.room.game, skin: m.room.skin || '', status: m.room.status });
    if (quick && m.room.status === 'lobby' && m.room.isHost) {
      const n = m.room.seats.length, target = Math.max(m.room.min, Math.min(1 + quickBots, m.room.max));
      if (n < target && quickSent !== n) { quickSent = n; send({ t: 'addBot' }); }
      else if (n >= target) { quick = false; if (quickSide && SIDES[m.room.game]) send({ t: 'side', side: quickSide }); send({ t: 'start' }); }
    }
    if (m.room.status === 'lobby' || !m.view) { if (mode !== 'lobby') teardownGame(); mode = 'lobby'; lastStatus = m.room.status; renderLobby(); return; }
    if (mode !== 'game') {
      mode = 'game';
      roomEl.innerHTML = `<p class="pf-note" id="pf-watch" hidden>${W.watching}</p><section class="pf-results" id="pf-results" hidden aria-live="polite"></section><section class="pf-hints" id="pf-hints" hidden aria-live="polite"></section><div id="pf-game" class="pf-gamewrap"></div>`;
      $('pf-hints').addEventListener('click', e => {
        const b = e.target.closest('button[data-hint]'); if (!b || !snap || !snap.hints) return;
        const h = snap.hints[+b.dataset.hint]; if (!h) return;
        $('pf-hints').querySelectorAll('button').forEach(x => { x.disabled = true; });
        play('hint');
        send({ t: 'move', move: h.move });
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
      startMusic(lookName(m.room.game, m.room.skin) ? m.room.skin : m.room.game);
      gameView = mod.mount(gameEl, { send: move => send({ t: 'move', move }), command: send, toast, skin: m.room.skin || '' });
      setTourButton(true);
      // First time this device plays this game: show the illustrated How to play once the board has drawn.
      tourMod().then(t => { if (!t.tourSeen(`osg-howto-${m.room.game}`)) setTimeout(() => { if (alive && mode === 'game') gameTour(); }, 600); }).catch(() => {});
    }
    const w = $('pf-watch'); if (w) w.hidden = m.room.you >= 0;
    renderHints();
    if (gameView) keepFocus(() => gameView.update(snap));
    renderResults(); // after the board has this state: it supplies the score details
    sounds(m);
  }
  /** Run a board update without losing keyboard focus: find the same control again by its data-* attributes. */
  function keepFocus(update) {
    const a = document.activeElement, inBoard = a && gameEl && gameEl.contains(a) && a !== gameEl;
    let sel = null;
    if (inBoard) {
      if (a.id) sel = '#' + CSS.escape(a.id);
      else { const d = [...a.attributes].filter(x => x.name.startsWith('data-') || x.name === 'aria-label'); if (d.length) sel = a.tagName.toLowerCase() + d.map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join(''); }
    }
    update();
    if (sel && !gameEl.contains(document.activeElement)) { const b = gameEl.querySelector(sel); if (b && !b.disabled) b.focus({ preventScroll: true }); }
  }
  /** The shared end-of-game panel: who won, a rematch anyone seated can call, another game with the same friends, and sharing. */
  function renderResults() {
    const el = $('pf-results'); if (!el) return;
    const r = snap.room, rk = snap.ranking;
    if (!rk || !rk.length) { el.hidden = true; el.innerHTML = ''; shownResults = ''; pickOpen = false; return; }
    const name = i => (r.seats[i] ? r.seats[i].name : '?'), top = rk[0].points;
    // the engine's order already applies its tie-breaks; only games that mark winners (shared wins, teams) can have several
    const winners = rk.some(x => x.won !== undefined) ? rk.filter(x => x.won) : [rk[0]];
    const roles = rk.some(x => x.role); // team games (Fogbound): won or lost, not points
    const iWon = winners.some(x => x.seat === r.you);
    const head = roles ? (iWon ? W.youWin : W.wins(winners.map(x => name(x.seat)).join(' & '))) : winners.length > 1 ? W.tie(winners.map(x => name(x.seat)).join(', ')) : iWon ? W.youWin : W.wins(name(winners[0].seat));
    // the board's own score details, in the table's words
    const said = f => { try { const t = gameView && gameView[f[0]] ? gameView[f[0]](...f.slice(1)) : ''; return t && gameView.word ? gameView.word(t) : t || ''; } catch { return ''; } };
    const note = said(['note']), dets = rk.map(x => said(['detail', x]));
    const key = JSON.stringify([head, rk.map(x => [x.seat, x.points]), dets, note, r.isHost, r.you, pickOpen]);
    resultHead = head;
    if (key === shownResults) return; shownResults = key;
    const seated = r.you >= 0, n = r.seats.length;
    const fits = Object.entries(GAMES).filter(([id, g]) => n <= g.meta.maxPlayers);
    el.hidden = false;
    el.innerHTML = `<div class="pf-res-head"><span class="pf-res-k">${W.gameOver}</span><h2>${esc(head)}</h2>${note ? `<p class="pf-res-note">${langHTML(note)}</p>` : ''}</div>
      <ol class="pf-podium">${rk.map((x, i) => `<li class="${winners.includes(x) ? 'win' : ''}"><span class="pl">${i + 1}</span><span class="nm">${esc(name(x.seat))}${x.seat === r.you ? ` <span class="pf-tag you">${W.you}</span>` : ''}${dets[i] ? `<span class="dt">${langHTML(dets[i])}</span>` : ''}</span><b>${roles ? (x.won ? W.won : W.lost) : W.pts(x.points)}</b></li>`).join('')}</ol>
      <div class="pf-row">${seated ? `<button class="pf-btn primary" type="button" data-act="rematch">${W.rematch}</button>` : ''}
        ${r.isHost ? `<button class="pf-btn" type="button" data-act="another" aria-expanded="${pickOpen}">${W.another}</button>` : ''}
        <button class="pf-btn" type="button" data-act="shareres">${W.shareResult}</button></div>
      ${r.isHost && pickOpen ? `<div class="pf-pickgame" role="group" aria-label="${W.pick}">${fits.map(([id, g]) => `<button type="button" class="pf-chip" data-switch="${id}" ${id === r.game ? 'aria-pressed="true"' : ''}>${langHTML((lookName(id, r.skin) || g.meta.name).replace(/ \(.*\)$/, ''))}</button>`).join('')}</div>` : ''}`;
  }
  function shareResult() {
    const r = snap.room, rk = snap.ranking; if (!rk) return;
    const g = GAMES[r.game], game = (lookName(r.game, r.skin) || g.meta.name).replace(/ \(.*\)$/, '');
    const text = rk.some(x => x.role) ? `${W.wins(r.seats[rk[0].seat] ? r.seats[rk[0].seat].name : '?')} · ${game} · Open Seat Games` : W.resultText(r.seats[rk[0].seat] ? r.seats[rk[0].seat].name : '?', game, rk[0].points), url = `${location.origin}${location.pathname}`;
    if (canShare()) navigator.share({ text, url }).catch(() => {});
    else { try { navigator.clipboard.writeText(`${text} ${url}`).then(() => toast(W.resultCopied), () => toast(text)); } catch { toast(text); } }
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
    } else if (myTurn && !wasMyTurn) { setTimeout(() => play('turn'), at + 120); turnAlert.start(W.yourTurn); }
    if (!myTurn) turnAlert.stop();
    // read the newest lines from the board's own log (already in the board's language), then the turn or the result
    setTimeout(() => {
      const lines = gameEl ? [...gameEl.querySelectorAll('[data-r="log"] li')].slice(0, Math.min(fresh, 2)).map(li => li.textContent.trim()).filter(Boolean).reverse() : [];
      if (endNow) lines.push(`${W.gameOver}: ${resultHead}`); else if (turnNow) lines.push(W.yourTurn);
      announce(lines.map(l => (/[.।!?:]$/.test(l) ? l : l + '.')).join(' '));
    }, 120);
    wasMyTurn = myTurn; wasOver = over;
  }
  /** Text the app shows for the board (errors, suggested moves), in the board's language. */
  const say = t => (gameView && gameView.word ? gameView.word(t) : t);
  function renderHints() {
    const el = $('pf-hints'); if (!el) return;
    const h = snap.hints || [];
    if (!h.length) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.innerHTML = `<h2>${W.suggested}</h2><ol>${h.map((x, i) => `<li><span>${esc(say(x.text))}</span><button class="pf-btn${i ? '' : ' primary'}" type="button" data-hint="${i}">${W.play}</button></li>`).join('')}</ol>`;
  }
  /** In a game, the header button opens that game's illustrated How to play. */
  function gameTour() {
    if (mode !== 'game' || !snap) return false;
    const id = snap.room.game, skin = snap.room.skin || '', name = lookName(id, skin) || (GAMES[id] && GAMES[id].meta.name) || id;
    Promise.all([tourMod(), import(`./games/${id}/howto.js?v=mxmwvysj`)])
      .then(([t, g]) => t.startTour({ steps: (skin && g.skinned ? g.skinned(skin) : g.slides).map(sl => ({ ...sl, html: true, pad: 6 })), key: `osg-howto-${id}`,
        artClass: { glasshouse: 'gh', tidemark: 'tm', fogbound: 'fb', emberdeep: 'ed', kitefall: 'kf', ironvale: 'iv', steamreach: 'sr', nightfeast: 'nf', loomhall: 'lh', footlight: 'fl' }[id] + (skin ? ' ' + skin : '') || '', kicker: bnOn() ? `${name.replace(/ \(.*\)$/, '')} কীভাবে খেলবে` : `How to play ${name}`,
        firstLabel: bnOn() ? 'এগোও' : 'Next', lastLabel: bnOn() ? 'চলো খেলি' : pageLook === 'desi' ? 'Chalo khelein!' : "Let's play" }))
      .catch(() => toast("Couldn't load How to play. Check your connection."));
    return true;
  }
  /** A few seconds of a look's music when the host picks it in the lobby (if music is on). */
  let tasteTimer = 0;
  function tasteMusic(theme) {
    if (!isMusicOn() || mode !== 'lobby') return;
    clearTimeout(tasteTimer); startMusic(theme);
    tasteTimer = setTimeout(() => { if (mode === 'lobby') stopMusic(); }, 3000);
  }
  function teardownGame() { stopMusic(); gameMod = null; lastSeq = null; setTourButton(false); tourMod().then(t => t.closeTour()).catch(() => {}); if (gameView) { gameView.destroy(); gameView = null; } gameEl = null; }

  function skinPicker(r, g) {
    const ks = g ? (g.meta.skins || []).filter(k => LOOKS[k] && LOOKS[k].games[r.game]) : [];
    if (!ks.length) return '';
    const opt = (v, label, sub) => `<button type="button" class="pf-chip pf-skinopt" data-skin="${v}" aria-pressed="${(r.skin || '') === v}" style="--a:${SWATCH[v][0]};--b:${SWATCH[v][1]}"><i class="pf-swatch" aria-hidden="true"></i><span>${langHTML(label)}<small>${langHTML(sub)}</small></span></button>`;
    return `<div class="pf-look" role="group" aria-label="${W.look}"><span class="pf-look-l">${W.look}</span>${opt('', W.classic, g.meta.name)}${ks.map(k => opt(k, LOOKS[k].label, LOOKS[k].games[r.game])).join('')}</div>
      <p class="pf-note">${lookName(r.game, r.skin) ? W.lookSame(LOOKS[r.skin].what, lookName(r.game, r.skin)) : W.lookOffer(ks.map(k => LOOKS[k].label).join(W.or), LOOKS[ks[0]].what)}</p>`;
  }

  /** WhatsApp and a QR code of the table link, so friends can join from a message or from across the room. */
  function inviteTools(r) {
    const link = `${location.origin}${location.pathname}#${code}`, g = GAMES[r.game];
    const game = (lookName(r.game, r.skin) || (g ? g.meta.name : r.game)).replace(/ \(.*\)$/, '');
    const text = W.inviteFrom(myName() || W.someone, game, code) + ' ' + link;
    return `<div class="pf-invite"><a class="pf-btn pf-wa" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${W.whatsapp}</a>
      <figure class="pf-qrbox">${qrSVG(link, W.scan)}<figcaption>${W.scan}</figcaption></figure></div>`;
  }
  function renderLobby() {
    // keep what a guest is typing (and where) when someone joins and the lobby redraws
    const act = document.activeElement, keep = act && roomEl.contains(act) && act.id ? { id: act.id, sel: act.selectionStart, end: act.selectionEnd } : null;
    const typed = $('pf-name2') ? $('pf-name2').value : null;
    const r = snap.room, g = GAMES[r.game], n = r.seats.length, seated = r.you >= 0;
    const seats = r.seats.map((s, i) => `<div class="pf-seat"><span class="pf-dot ${s.bot ? 'bot' : s.connected ? '' : 'off'}" title="${s.bot ? W.bot : s.connected ? W.online : W.offlineT}" aria-hidden="true"></span>${s.bot ? '' : `<span class="pf-sr">${s.connected ? W.online : W.offlineT}: </span>`}
        <span class="n">${esc(s.name)}</span>${i === r.you ? `<span class="pf-tag you">${W.you}</span>` : ''}${s.host ? `<span class="pf-tag">${W.host}</span>` : ''}${s.bot ? `<span class="pf-tag">${W.bot}</span>` : ''}${s.side && SIDES[r.game] ? `<span class="pf-tag">${esc(W.wants(W.sides[s.side]))}</span>` : ''}
        ${r.isHost && i !== r.you ? `<button class="pf-btn" type="button" data-kick="${i}" aria-label="${W.remove} ${esc(s.name)}">${W.remove}</button>` : ''}</div>`).join('')
      + Array.from({ length: Math.max(0, r.max - n) }, () => `<div class="pf-seat open"><span class="n">${W.openSeat}</span></div>`).join('');
    let actions;
    if (r.isHost) {
      actions = `<div class="pf-row"><button class="pf-btn primary pf-startbig" type="button" data-act="start" ${n >= r.min ? '' : 'disabled'}>${W.startGame}</button>
          ${g && g.meta.bots ? `<button class="pf-btn" type="button" data-act="addbot" ${n < r.max ? '' : 'disabled'}>${W.addBot}</button>
          ${r.max - n > 1 ? `<button class="pf-btn" type="button" data-act="fillbots">${W.fillBots}</button>` : ''}` : ''}</div>
        <p class="pf-note">${n < r.min ? W.needMore(r.min, g && g.meta.bots) : W.nSeated(n)}</p>
        <details class="pf-settings" id="pf-settings" ${settingsOpen ? 'open' : ''}><summary>${W.settings}</summary>
          ${skinPicker(r, g)}
          <label class="pf-check"><input type="checkbox" id="pf-listed" ${r.listed ? 'checked' : ''}> ${W.listed}</label>
          <label class="pf-check"><input type="checkbox" id="pf-hintsopt" ${r.hints ? 'checked' : ''}> ${W.hintsOpt}</label>
          ${confirmClose ? `<div class="pf-confirm"><span>${W.closeAsk(esc(r.code))}</span>
              <div class="pf-row"><button class="pf-btn danger" type="button" data-act="closeyes">${W.closeYes}</button><button class="pf-btn" type="button" data-act="closeno">${W.keepOpen}</button></div></div>`
            : `<button class="pf-linkbtn pf-quietdanger" type="button" data-act="close">${W.closeTable}</button>`}</details>`;
    } else if (seated) {
      actions = `<p style="margin:0;font-weight:600">${W.seatedWait}</p><p class="pf-note">${W.hintsAre(r.hints)}${lookName(r.game, r.skin) ? ` ${W.lookIs(LOOKS[r.skin].label, lookName(r.game, r.skin))}` : ''}</p><div class="pf-row"><button class="pf-btn" type="button" data-act="leave">${W.leave}</button></div>`;
    } else {
      actions = `<div class="pf-field"><label for="pf-name2">${W.yourName}</label><input class="pf-input" id="pf-name2" maxlength="20" placeholder="${W.namePh}" value="${esc(myName())}"></div>
        <div class="pf-row"><button class="pf-btn primary" type="button" data-act="sit" ${n < r.max ? '' : 'disabled'}>${W.sit}</button></div>
        ${n >= r.max ? `<p class="pf-note">${W.full}</p>` : ''}`;
    }
    roomEl.innerHTML = `<div class="pf-cols">
      <section class="pf-card"><h2 class="pf-h2">${W.tableCode}</h2><div class="pf-bigcode">${esc(r.code)}</div>${inviteTools(r)}
        <p class="pf-note">${W.friends} ${g ? esc(lookName(r.game, r.skin).replace(/ \(.*\)$/, '') || g.meta.name) + ': ' + esc(bnOn() && BLURB_BN[r.game] ? BLURB_BN[r.game] : g.meta.blurb) : ''}</p>${actions}</section>
      <section class="pf-card"><h2 class="pf-h2">${W.playersN(n, r.max)}</h2><div class="pf-seats">${seats}</div>
        ${seated && SIDES[r.game] ? `<div class="pf-botchips pf-sides" role="group" aria-label="${W.sideQ}">${sideChips(r.game, r.seats[r.you].side || '', 'data-myside')}</div>` : ''}
        <p class="pf-note">${esc(W.timeWith(timeFor(r.game, Math.max(n, r.min)), Math.max(n, r.min)))}</p>
        ${r.spectators ? `<p class="pf-note">${W.nWatching(r.spectators)}</p>` : ''}${soundCheck()}</section></div>`;
    if (typed !== null && $('pf-name2')) $('pf-name2').value = typed;
    if (keep && $(keep.id)) { const e = $(keep.id); e.focus({ preventScroll: true }); try { if (keep.sel !== null && keep.sel !== undefined) e.setSelectionRange(keep.sel, keep.end); } catch { /* not a text box */ } }
    const lst = $('pf-listed'); if (lst) lst.addEventListener('change', () => send({ t: 'listed', on: lst.checked }));
    const hn = $('pf-hintsopt'); if (hn) hn.addEventListener('change', () => send({ t: 'hints', on: hn.checked }));
    const st = $('pf-settings'); if (st) st.addEventListener('toggle', () => { settingsOpen = st.open; });
  }

  function onClick(e) {
    const t = e.target.closest('button'); if (!t) return;
    const a = t.dataset.act;
    if (t.dataset.myside !== undefined) { lsSet('side-' + snap.room.game, t.dataset.myside); send({ t: 'side', side: t.dataset.myside }); return; }
    if (a === 'home') { location.hash = ''; return; }
    if (a === 'trycode') { tryCode(); return; }
    if (a === 'newtable') { location.hash = ''; setTimeout(() => { const h = $('pf-games-h'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); return; }
    if (a === 'reactmenu') { const p = $('pf-reacts'); p.hidden = !p.hidden; t.setAttribute('aria-expanded', String(!p.hidden)); return; }
    if (t.dataset.react !== undefined) { send({ t: 'react', e: +t.dataset.react }); $('pf-reacts').hidden = true; $('pf-reactbtn').setAttribute('aria-expanded', 'false'); return; }
    if (a === 'fillbots') { const r = snap.room; for (let k = r.seats.length; k < r.max; k++) send({ t: 'addBot' }); return; }
    if (a === 'invite') {
      const link = `${location.origin}${location.pathname}#${code}`;
      const fallback = () => toast(W.inviteIs(link));
      const copy = () => { try { navigator.clipboard.writeText(link).then(() => toast(W.copied), fallback); } catch { fallback(); } };
      if (canShare()) {
        const game = snap && GAMES[snap.room.game] ? (lookName(snap.room.game, snap.room.skin).replace(/ \(.*\)$/, '') || GAMES[snap.room.game].meta.name) : W.aGame;
        navigator.share({ title: W.joinMy(game), text: W.inviteFrom(myName() || W.someone, game, code), url: link })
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
    if (a === 'rematch') { send({ t: 'rematch' }); return; }
    if (a === 'another') { pickOpen = !pickOpen; renderResults(); return; }
    if (a === 'shareres') { shareResult(); return; }
    if (t.dataset.switch) { pickOpen = false; send({ t: 'switch', game: t.dataset.switch }); return; }
    if (a === 'start') { send({ t: 'start' }); return; }
    if (a === 'close') { confirmClose = true; renderLobby(); return; }
    if (a === 'closeno') { confirmClose = false; renderLobby(); return; }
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
  function redrawBar() {
    const bar = main.querySelector('.pf-tablebar'); if (!bar) return;
    bar.querySelector('[data-act="invite"]').textContent = canShare() ? W.share : W.copy;
    bar.querySelector('[data-act="home"]').textContent = W.allGames;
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
      alive = false; clearTimeout(retryTimer); clearInterval(pingTimer);
      tourMod().then(t => t.closeTour()).catch(() => {});
      try { ws && ws.close(1000); } catch {}
      teardownGame(); main.removeEventListener('click', onClick); turnAlert.stop(); document.removeEventListener('pointerdown', closeReacts); document.removeEventListener('keydown', trapTab); if (dialogMO) dialogMO.disconnect();
      window.removeEventListener('online', wake); window.removeEventListener('pageshow', wake); document.removeEventListener('visibilitychange', wake);
      showLook(siteLook());
    },
  };
}

// Installable app and a friendly offline page (see sw.js). Register now if the page has already loaded.
if ('serviceWorker' in navigator) {
  const sw = () => navigator.serviceWorker.register(new URL('./sw.js?v=mxmwvysj', import.meta.url)).catch(() => {});
  if (document.readyState === 'complete') sw(); else addEventListener('load', sw);
}
