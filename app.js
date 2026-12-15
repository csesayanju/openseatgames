// Open Seat Games website: start-up and routing (home page or a table room). The parts live in core.js, home.js and room.js.
import { META } from './games/meta.js?v=mxoca57a'; // names, players, time and blurbs only: each game's rules load when it is opened
import { play, isMuted, setMuted, getVolume, setVolume } from './sfx.js?v=mxoca57a';
import { ART } from './art.js?v=mxoca57a';
import { trackVisit, deviceId } from './stats.js?v=mxoca57a';
import { qrSVG } from './qr.js?v=mxoca57a';
import { siteLook, setSiteLook, applyLook, wordsFor, mountLookPicker, SWATCH } from './looks.js?v=mxoca57a';
import { startMusic, stopMusic, isMusicOn, setMusicOn, getMusicVolume, setMusicVolume, previewMusic } from './music.js?v=mxoca57a';
import { pageLook, W, showLook, API, $, toast, setConn, tourMod, soundCheck, setPendingTour, setPicker , current, setCurrent } from './core.js?v=mxoca57a';
import { homeView } from './home.js?v=mxoca57a';
import { roomView } from './room.js?v=mxoca57a';

/* ================= routing ================= */
// current (the page part on screen) lives in core.js, so the look switcher can see it
function route() {
  const code = (location.hash || '').replace('#', '').toUpperCase();
  if (current) { current.destroy(); setCurrent(null); }
  setConn('');
  const room = /^[A-Z]{4}$/.test(code);
  trackVisit(room ? '/table' : '/');
  setCurrent(room ? roomView(code) : homeView());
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
  const sw = () => navigator.serviceWorker.register(new URL('./sw.js?v=mxoca57a', import.meta.url)).catch(() => {});
  if (document.readyState === 'complete') sw(); else addEventListener('load', sw);
}
