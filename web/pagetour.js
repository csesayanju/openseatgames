// Walkthrough for the How to play pages (glasshouse/, tidemark/, fogbound/). It shows the game's
// illustrated How to play slides (games/<id>/howto.js, the same ones players see on the board),
// each one beside the rule on this page that it pictures. Opens by itself the first time a device
// visits one of these pages; the header Tour button replays it.
import { startTour, tourSeen } from './tour.js?v=mxyyipqo';
import { ART } from './art.js?v=mxyyipqo';
import { trackVisit } from './stats.js?v=mxyyipqo';
import { siteLook, setSiteLook, applyLook, mountLookPicker } from './looks.js?v=mxyyipqo';
trackVisit('/' + (location.pathname.split('/').filter(p => p && p !== 'index.html').pop() || '') + '/');

// the site's look colours this page too, and can be changed from the header
applyLook(siteLook());
mountLookPicker({ current: siteLook, onPick: look => { setSiteLook(look); applyLook(look); }, onText: () => applyLook(siteLook()) });

const KEY = 'osg-tour-howto-pics';
const ROOT = { glasshouse: 'gh', tidemark: 'tm', fogbound: 'fb', emberdeep: 'ed', kitefall: 'kf', ironvale: 'iv', steamreach: 'sr', nightfeast: 'nf', loomhall: 'lh', footlight: 'fl', dawnchalk: 'dc', floodward: 'fw', glimpse: 'gl', hopnight: 'hn' };
const cta = document.querySelector('.pf-cta');
const id = cta ? new URL(cta.href, location.href).searchParams.get('create') : null;
const name = (document.querySelector('.pf-banner h1') || {}).textContent || 'this game';

let ready = null;
/** Load the game's colours, icons and slides once. */
function load() {
  if (ready) return ready;
  if (!ROOT[id]) return (ready = Promise.resolve([]));
  if (!document.querySelector(`link[data-game="${id}"]`)) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `../games/${id}/${id}.css?v=mxyyipqo`; l.dataset.game = id;
    document.head.appendChild(l);
  }
  ready = Promise.all([import(`./games/${id}/howto.js?v=mxyyipqo`), import(`./games/${id}/view.js?v=mxyyipqo`)]).then(([h, v]) => {
    if (v.ICONS && !document.getElementById('pf-howto-icons')) {
      const d = document.createElement('div'); d.id = 'pf-howto-icons'; d.innerHTML = v.ICONS; document.body.appendChild(d);
    }
    return h.slides;
  }).catch(() => []);
  return ready;
}

async function go() {
  const slides = await load();
  const steps = [
    { title: `Learn ${name} in pictures`, text: `A quick picture walk through the rules on this page. Each picture sits next to the rule it shows.` },
    ...slides.map(sl => ({ title: sl.title, text: sl.text, art: sl.art, html: true, sel: sl.page, pad: 8 })),
    { sel: '.pf-cta', pad: 6, title: 'Ready to play?', text: 'Start a table here and send the code to friends, or add bots. Tap Tour at the top to see this again.' },
  ];
  startTour({ steps, key: KEY, artClass: ROOT[id] || '', kicker: `How to play ${name}`, firstLabel: 'Show me', lastLabel: 'Done' });
}

// the game's scene illustration in the page banner
const banner = document.querySelector('.pf-banner');
// A friend's challenge (?beat=42, from a shared result): say so, and carry it to the table they start
{
  const beat = new URLSearchParams(location.search).get('beat'), row = document.querySelector('.pf-ctarow');
  if (id && row && /^\d{1,4}$/.test(beat || '')) {
    document.querySelectorAll('.pf-cta, .pf-cta-bots').forEach(a => { a.href += `&beat=${beat}`; });
    const p = document.createElement('p'); p.className = 'pf-challenge-banner';
    p.append('🏆 A friend scored ', Object.assign(document.createElement('b'), { textContent: beat }), ` in ${name.trim()}. Can you beat it? Play vs bots now, or start a table and bring friends.`);
    row.before(p);
  }
}
if (banner && ART[id]) { banner.insertAdjacentHTML('afterbegin', ART[id]); banner.classList.add('has-art'); }

document.getElementById('pf-tour').addEventListener('click', go);
if (!tourSeen(KEY)) setTimeout(go, 400);

// Installable app and a friendly offline page (see sw.js).
if ('serviceWorker' in navigator) { const sw = () => { navigator.serviceWorker.register(new URL('./sw.js?v=mxyyipqo', import.meta.url)).catch(() => {}); }; if (document.readyState === 'complete') sw(); else addEventListener('load', sw); }
