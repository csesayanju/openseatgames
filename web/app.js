// Open Seat Games website: start-up and routing (home page or a table room). The parts live in core.js, home.js and room.js.
import { META } from './games/meta.js?v=mxyyipqo'; // names, players, time and blurbs only: each game's rules load when it is opened
import { play, isMuted, setMuted, getVolume, setVolume } from './sfx.js?v=mxyyipqo';
import { ART } from './art.js?v=mxyyipqo';
import { trackVisit, deviceId } from './stats.js?v=mxyyipqo';
import { qrSVG } from './qr.js?v=mxyyipqo';
import { siteLook, setSiteLook, applyLook, wordsFor, mountLookPicker, SWATCH } from './looks.js?v=mxyyipqo';
import { startMusic, stopMusic, isMusicOn, setMusicOn, getMusicVolume, setMusicVolume, previewMusic } from './music.js?v=mxyyipqo';
import { pageLook, W, showLook, API, $, toast, setConn, tourMod, soundCheck, setPendingTour, setPicker , current, setCurrent } from './core.js?v=mxyyipqo';
import { homeView } from './home.js?v=mxyyipqo';
import { roomView } from './room.js?v=mxyyipqo';

/* ================= routing ================= */
// current (the page part on screen) lives in core.js, so the look switcher can see it
function route() {
  // #ABCD is a table; #ABCD-K3X9Q2 is a private table's invite (the code, then its key)
  const m = (location.hash || '').replace('#', '').toUpperCase().match(/^([A-Z]{4})(?:-([A-Z0-9]{6}))?$/);
  if (current) { current.destroy(); setCurrent(null); }
  setConn('');
  trackVisit(m ? '/table' : '/');
  setCurrent(m ? roomView(m[1], m[2] || '') : homeView());
}
window.addEventListener('hashchange', route);

function launchTour() {
  const go = () => tourMod().then(t => t.startTour()).catch(() => toast("Couldn't load the tour. Check your connection."));
  if (current && current.kind === 'home') { go(); return; }
  if (current && current.tour && current.tour()) return; // a game is on screen: tour its board
  setPendingTour(true); location.hash = ''; // back to the home page, where the tour points at things
}
document.addEventListener('click', e => { if (e.target.closest('#pf-tour, [data-tour]')) launchTour(); });
// Arriving from a Bengali or Hindi game page (?look=bangla or desi): show the site in that look
{ const q = new URLSearchParams(location.search), l = q.get('look');
  if (l === 'bangla' || l === 'desi') { setSiteLook(l); showLook(l); q.delete('look'); try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } catch { /* ignore */ } } }
if (!API) {
  $('main').innerHTML = `<div class="pf-card"><p style="margin:0;font-weight:600">${W.noServer}</p></div>`; // config.js has no server address
} else {
  showLook(pageLook);
  setPicker(mountLookPicker({
    current: () => pageLook,
    onPick: look => { setSiteLook(look); if (current && current.onLook) current.onLook(look); else { showLook(look); route(); } },
    onText: () => { if (current && current.onText) current.onText(); else { showLook(pageLook); route(); } },
    extra: soundCheck, // on phones the look menu also holds sound and music, so the header needs one button
  }));
  route();
}

// Installable app and a friendly offline page (see sw.js). Register now if the page has already loaded.
if ('serviceWorker' in navigator) {
  const sw = () => navigator.serviceWorker.register(new URL('./sw.js?v=mxyyipqo', import.meta.url)).catch(() => {});
  if (document.readyState === 'complete') sw(); else addEventListener('load', sw);
}
