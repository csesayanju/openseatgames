// Walkthrough for the How to play pages (glasshouse/, tidemark/, fogbound/). It shows the game's
// illustrated How to play slides (games/<id>/howto.js, the same ones players see on the board),
// each one beside the rule on this page that it pictures. Opens by itself the first time a device
// visits one of these pages; the header Tour button replays it.
import { startTour, tourSeen } from './tour.js?v=mycvrs1n';
import { wordsIn } from './coach.js?v=mycvrs1n';
import { DEMOS } from './games/demos.js?v=mycvrs1n';
import { cover } from './covers.js?v=mycvrs1n';
import { trackVisit } from './stats.js?v=mycvrs1n';
import { siteLook, setSiteLook, applyLook, mountLookPicker } from './looks.js?v=mycvrs1n';
trackVisit('/' + (location.pathname.split('/').filter(p => p && p !== 'index.html').pop() || '') + '/');

// the site's look colours this page too, and can be changed from the header
applyLook(siteLook());
mountLookPicker({ current: siteLook, onPick: look => { setSiteLook(look); applyLook(look); }, onText: () => applyLook(siteLook()) });

const KEY = 'osg-tour-howto-pics';
const ROOT = { glasshouse: 'gh', tidemark: 'tm', fogbound: 'fb', emberdeep: 'ed', kitefall: 'kf', ironvale: 'iv', steamreach: 'sr', nightfeast: 'nf', loomhall: 'lh', footlight: 'fl', dawnchalk: 'dc', floodward: 'fw', glimpse: 'gl', hopnight: 'hn',
  shoalhold: 'sh',
  masterhall: 'mh',
  farholm: 'fh',
  railspan: 'rs',
  tilewick: 'tw',
  marchmoor: 'mm',
  deedham: 'dd',
  pollbury: 'pb' };
const cta = document.querySelector('.pf-cta');
const id = cta ? new URL(cta.href, location.href).searchParams.get('create') : null;
const name = (document.querySelector('.pf-banner h1') || {}).textContent || 'this game';
// the frame's words in the site look on screen (the slides come in that look too)
const lookNow = () => (document.documentElement.lang === 'bn' ? 'bangla' : document.documentElement.dataset.look === 'desi' ? 'desi' : '');
const T = {
  '': { intro: n => `Learn ${n} in pictures`, introText: 'A quick picture walk through the rules on this page. Each picture sits next to the rule it shows.', ready: 'Ready to play?', readyText: 'Start a table here and send the code to friends, or add bots. Tap Tour at the top to see this again.', kicker: n => `How to play ${n}`, first: 'Show me', last: 'Done', beat: (n, b) => ['🏆 A friend scored ', b, ` in ${n}. Can you beat it? Play vs bots now, or start a table and bring friends.`] },
  desi: { intro: n => `${n} tasveeron mein seekho`, introText: 'Is page ke rules, tasveeron mein, jhatpat. Har tasveer apne rule ke bagal mein.', ready: 'Khelna hai?', readyText: 'Yahan table lagao aur code doston ko bhejo, ya bots bulao. Dobara dekhna ho toh upar "Tour" dabao.', kicker: n => `${n} kaise khelte hain`, first: 'Dikhao', last: 'Ho gaya', beat: (n, b) => [`🏆 Ek dost ne ${n} mein `, b, ' score kiya. Tum aage ja sakte ho? Abhi bots ke saath khelo, ya table lagao aur doston ko bulao.'] },
  bangla: { intro: n => `${n}, ছবিতে ছবিতে`, introText: 'এই পাতার নিয়মগুলো ছবিতে, ঝটপট। প্রতিটা ছবি যে নিয়মের, তার পাশেই বসে।', ready: 'খেলবে নাকি?', readyText: 'এখান থেকে টেবিল খোলো আর কোডটা বন্ধুদের পাঠাও, নয়তো বট ডাকো। আবার দেখতে চাইলে ওপরের "ঘুরে দেখো" ছোঁও।', kicker: n => `${n} কীভাবে খেলবে`, first: 'দেখাও', last: 'হয়ে গেছে', beat: (n, b) => [`🏆 এক বন্ধু ${n} খেলে `, b, ' পেয়েছে। টপকাতে পারবে? এখনই বটের সঙ্গে খেলো, নয়তো টেবিল খুলে বন্ধুদের ডাকো।'] },
};

let ready = null;
/** Load the game's colours, icons and slides once. */
function load() {
  if (ready) return ready;
  if (!ROOT[id]) return (ready = Promise.resolve({ slides: [] }));
  if (!document.querySelector(`link[data-game="${id}"]`)) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `../games/${id}/${id}.css?v=mycvrs1n`; l.dataset.game = id;
    document.head.appendChild(l);
  }
  ready = Promise.all([import(`./games/${id}/howto.js?v=mycvrs1n`), import(`./games/${id}/view.js?v=mycvrs1n`)]).then(([h, v]) => {
    if (v.ICONS && !document.getElementById('pf-howto-icons')) {
      const d = document.createElement('div'); d.id = 'pf-howto-icons'; d.innerHTML = v.ICONS; document.body.appendChild(d);
    }
    return h;
  }).catch(() => ({ slides: [] }));
  return ready;
}

async function go() {
  const h = await load(), look = lookNow(), t = T[look];
  const slides = (look && h.skinned ? h.skinned(look) : h.slides) || [];
  const steps = [
    { title: t.intro(name), text: t.introText },
    ...slides.map(sl => ({ title: sl.title, text: sl.text, art: sl.art, html: true, sel: sl.page, pad: 8 })),
    { sel: '.pf-cta', pad: 6, title: t.ready, text: t.readyText },
  ];
  startTour({ steps, key: KEY, artClass: ROOT[id] || '', kicker: t.kicker(name), firstLabel: t.first, lastLabel: t.last });
}

// the game's scene illustration in the page banner
const banner = document.querySelector('.pf-banner');
// A friend's challenge (?beat=42, from a shared result): say so, and carry it to the table they start
{
  const beat = new URLSearchParams(location.search).get('beat'), row = document.querySelector('.pf-ctarow');
  if (id && row && /^\d{1,4}$/.test(beat || '')) {
    document.querySelectorAll('.pf-cta, .pf-cta-bots').forEach(a => { a.href += `&beat=${beat}`; });
    const p = document.createElement('p'); p.className = 'pf-challenge-banner';
    p.append(...T[lookNow()].beat(name.trim(), Object.assign(document.createElement('b'), { textContent: beat })));
    row.before(p);
  }
}
if (banner && cover(id)) { banner.insertAdjacentHTML('afterbegin', `<span class="pf-stand">${cover(id, document.documentElement.dataset.look || '', 'play')}</span>`); banner.classList.add('has-art'); }

// "Watch a round": the game plays itself on its real board (demo.js), here before anyone starts a table
{
  const row = document.querySelector('.pf-ctarow');
  if (id && DEMOS[id] && row) {
    const b = document.createElement('button'), label = () => { b.textContent = `▶ ${{ '': 'Watch a round', desi: 'Ek round dekho', bangla: 'এক রাউন্ড দেখো' }[lookNow()]}`; };
    b.type = 'button'; b.className = 'pf-btn'; b.id = 'pf-watchdemo'; label();
    new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-look'] });
    b.addEventListener('click', () => import('./demo.js?v=mycvrs1n').then(d => d.playDemo({ id, skin: lookNow(), name: name.trim(), onRules: go,
      onPlay: () => { const a = document.querySelector('.pf-cta-bots') || cta; if (a) location.href = a.href; } })).catch(go));
    const learn = document.createElement('a'), book = document.createElement('a'), words = () => { const w = wordsIn(lookNow()); learn.textContent = `🎓 ${w.learn}`; book.textContent = w.book; };
    learn.className = book.className = 'pf-btn'; learn.href = `../?learn=${id}`; book.href = `../rules/?game=${id}`; words();
    new MutationObserver(words).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-look'] });
    row.append(learn, b, book);
  }
}
document.getElementById('pf-tour').addEventListener('click', go);
if (!tourSeen(KEY)) setTimeout(go, 400);

// Installable app and a friendly offline page (see sw.js).
if ('serviceWorker' in navigator) { const sw = () => { navigator.serviceWorker.register(new URL('./sw.js?v=mycvrs1n', import.meta.url)).catch(() => {}); }; if (document.readyState === 'complete') sw(); else addEventListener('load', sw); }
