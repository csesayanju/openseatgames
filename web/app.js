// Open Seat Games website: start-up and routing (home page or a table room). The parts live in core.js, home.js and room.js.
import { trackVisit } from './stats.js?v=my93iful';
import { setSiteLook, mountLookPicker } from './looks.js?v=my93iful';
import { pageLook, W, showLook, API, $, toast, setConn, tourMod, soundCheck, setPendingTour, setPicker, current, setCurrent } from './core.js?v=my93iful';
import { homeView } from './home.js?v=my93iful';

/* ================= routing ================= */
// current (the page part on screen) lives in core.js, so the look switcher can see it
const roomMod = () => import('./room.js?v=my93iful');
const later = f => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 800));
let asked = 0; // counts page changes, so a table page that arrives late doesn't replace a newer one
/** `moved`: the visitor went to another page (not the first load, not a change of look), which starts at its top. */
function route(moved = false) {
  const mine = ++asked, top = () => { if (moved) scrollTo(0, 0); };
  // #ABCD is a table; #ABCD-K3X9Q2 is a private table's invite (the code, then its key); ~TV after either is the big screen (tv.js)
  const m = (location.hash || '').replace('#', '').toUpperCase().match(/^([A-Z]{4})(?:-([A-Z0-9]{6}))?(~TV)?$/);
  if (current) { current.destroy(); setCurrent(null); }
  setConn('');
  later(() => trackVisit(m ? '/table' : '/'));
  if (!m) { setCurrent(homeView()); top(); later(() => roomMod().catch(() => {})); return; } // the table page comes next: have it ready
  roomMod().then(r => { if (mine === asked) { setCurrent(r.roomView(m[1], m[2] || '', !!m[3])); top(); } }).catch(() => {
    if (mine !== asked) return;
    $('main').innerHTML = `<div class="pf-card"><p style="margin:0;font-weight:600">${W.loadFail}</p><div class="pf-row"><button class="pf-btn primary" type="button">${W.retry}</button></div></div>`;
    $('main').querySelector('button').addEventListener('click', () => location.reload());
  });
}
window.addEventListener('hashchange', () => route(true));

function launchTour() {
  const go = () => tourMod().then(t => t.startTour()).catch(() => toast(W.tourFail));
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
  const sw = () => navigator.serviceWorker.register(new URL('./sw.js?v=my93iful', import.meta.url)).catch(() => {});
  if (document.readyState === 'complete') sw(); else addEventListener('load', sw);
}
