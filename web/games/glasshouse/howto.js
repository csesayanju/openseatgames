// Illustrated How to play slides for Glasshouse (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Pictures use the board's
// colours and icon sprites (the board, or pagetour.js on the How to play pages, puts them on the page).
import { WIN, QUICK_WIN, HAND_LIMIT, MAX_CUTTINGS } from './engine.js?v=mycvrs1n';
import { plantSVG } from './plants.js?v=mycvrs1n';

const ico = k => `<svg class="ht-ico"><use href="#gh-i-${k}"/></svg>`;
const tok = (k, n, sm) => `<span class="ht-tok${sm ? ' sm' : ''}" style="--c:var(--${k})">${ico(k)}${n ? `<b>${n}</b>` : ''}</span>`;
const card = (el, pts, cost, name, extra = '') => `<div class="ht-card ${extra}" style="--c:var(--${el})"><span class="pts">${pts || ''}</span><span class="gem">${tok(el, 0, true)}</span>
  <span class="nm">${name}</span><span class="cost">${Object.entries(cost).map(([k, n]) => tok(k, n, true)).join('')}</span>${name ? plantSVG(name, 'plant ht-plant') : ''}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;

export const slides = [
  {
    page: '#how + p',
    sel: '#pf-game .p-players',
    title: `Grow ${WIN} bloom`,
    text: `Everyone runs a glasshouse. Grow plants and attract naturalists to earn <b>bloom</b>. When someone reaches <b>${WIN} bloom</b> (${QUICK_WIN} in a quick game), the round plays out and the most bloom wins.`,
    art: `<div class="ht-row">${card('rain', 1, { rain: 2, soil: 1 }, 'Watercress')}${card('wind', 2, { wind: 3, sun: 2 }, 'Foxtail')}${card('moon', 4, { moon: 4, rain: 3 }, 'Moonflower')}</div>
      <div class="ht-row"><span class="ht-op">=</span><span class="ht-badge big" style="--c:var(--honey)">${WIN} bloom wins</span></div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(1)',
    sel: '#pf-game [data-r="supply"]',
    title: 'Collect elements',
    text: 'On your turn, do <b>one</b> thing. The simplest is to collect: take <b>3 different</b> elements, or <b>2 of the same</b> if the supply has at least 4 of it.',
    art: `<div class="ht-row">${col(`<div class="ht-row">${tok('sun')}${tok('rain')}${tok('wind')}</div>`, '3 different')}<span class="ht-or">or</span>
      ${col(`<div class="ht-row">${tok('soil')}${tok('soil')}</div>`, '2 the same (4+ left)')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(2)',
    sel: '#pf-game .p-market',
    title: 'Cultivate a plant',
    text: 'Pay a plant’s cost in elements to grow it. Its number is the bloom it’s worth. Tap a plant in the nursery to grow it.',
    art: `<div class="ht-row">${col(`<div class="ht-row">${tok('sun')}${tok('sun')}${tok('rain')}</div>`, 'Pay the cost')}<span class="ht-op">→</span>
      ${col(card('sun', 1, { sun: 2, rain: 1 }, 'Marigold'), 'Yours, 1 bloom')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(2)',
    sel: '#pf-game .p-players',
    title: 'Plants make plants cheaper',
    text: 'Every plant you own counts as <b>one free element of its colour</b>, forever. Grow a few of one colour and the big plants get cheap.',
    art: `<div class="ht-row">${col(`<div class="ht-row">${card('sun', 0, {}, 'Dandelion')}${card('sun', 1, {}, 'Marigold')}</div>`, 'You own 2 sun plants')}
      <span class="ht-op">+</span>${col(card('sun', 3, { sun: 3, rain: 2 }, 'Sunflower'), 'Costs 3 sun, 2 rain')}</div>
      <div class="ht-row"><span class="ht-cap" style="max-width:none">You pay only</span>${tok('sun')}${tok('rain')}${tok('rain')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(3)',
    sel: '#pf-game .p-market',
    title: 'Take a cutting',
    text: `Reserve a plant to grow later, or a blind one from a tray, and gain <b>1 honey</b>. Honey pays for any element. You can hold ${MAX_CUTTINGS} cuttings.`,
    art: `<div class="ht-row">${col(card('moon', 3, { moon: 3, wind: 3 }, 'Moonwort'), 'Saved for later')}<span class="ht-op">+</span>${col(tok('honey'), 'Honey: any element')}</div>`,
  },
  {
    page: '#how ~ ol + p',
    sel: '#pf-game .p-nats',
    title: 'Naturalists visit',
    text: 'Each naturalist wants plants of certain colours. Once your plants match, they visit you for <b>3 bloom</b>, automatically.',
    art: `<div class="ht-row">${col(`<div class="ht-card" style="--c:var(--honey);width:120px;justify-content:center;gap:8px;align-items:center"><span class="pts">3</span><span class="ht-row" style="gap:4px">${tok('rain', 4, true)}${tok('moon', 4, true)}</span></div>`, 'Wants 4 rain + 4 moon plants')}
      <span class="ht-op">→</span>${col(`<span class="ht-badge big" style="--c:var(--honey)">+3</span>`, 'Visits the first to match')}</div>`,
  },
  {
    page: '#how ~ ol + p',
    sel: '#pf-game .p-players',
    title: 'A few limits',
    text: `You can hold <b>${HAND_LIMIT} elements</b>; return extras at the end of your turn. Ties at the end go to whoever grew <b>fewer plants</b>.`,
    art: `<div class="ht-row">${['sun', 'rain', 'soil', 'wind', 'moon', 'sun', 'rain', 'soil', 'wind', 'moon'].map(k => tok(k, 0, true)).join('')}<span class="ht-op ht-x">+1 ✕</span></div>
      <span class="ht-badge" style="--c:var(--muted)">Max ${HAND_LIMIT} elements</span>`,
  },
];

import { SLIDES_BN, CAPS_BN } from './bangla.js?v=mycvrs1n';
import { wantsEnglish } from '../reword.js?v=mycvrs1n';
import { SLIDES_DESI, CAPS_DESI } from './desi.js?v=mycvrs1n';
/** The slides in a table's look: the Bangla and Desi looks show their own slides and captions (drawings unchanged). */
export function skinned(skin) {
  const [SL, CAPS] = skin === 'desi' ? [SLIDES_DESI, CAPS_DESI] : skin === 'bangla' && !wantsEnglish() ? [SLIDES_BN, CAPS_BN] : [];
  if (!SL) return slides;
  const cap = s => s.replace(/>([^<>]+)</g, (m, t) => (CAPS[t.trim()] ? `>${CAPS[t.trim()]}<` : m));
  return slides.map((sl, i) => ({ ...sl, ...SL[i], art: typeof sl.art === 'string' ? cap(sl.art) : sl.art }));
}
