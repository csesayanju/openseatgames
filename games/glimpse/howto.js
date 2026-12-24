// Illustrated How to play slides for Glimpse (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Pictures use the board's own items; every word comes
// from the look's table (HOWTO in words.js, desi.js, bangla.js), with the numbers from the engine.
import { COINS, FEE, SET } from './engine.js?v=my18135g';
import { itemHTML, wordsOf } from './view.js?v=my18135g';
import { EN } from './words.js?v=my18135g';
import { DESI } from './desi.js?v=my18135g';
import { BANGLA } from './bangla.js?v=my18135g';

const row = (inner, gap = 8) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const badge = (t, c = '') => `<span class="ht-badge"${c ? ` style="--c:${c}"` : ''}>${t}</span>`;

// Where each slide sits: on the board (sel) and on the game page (page)
const PLACES = [
  { page: '#how + p', sel: '#pf-game .gl-who', up: '.gl-pane' },
  { page: '#how ~ ol > li:nth-child(1)', sel: '#pf-game .gl-mine' },
  { page: '#how ~ ol > li:nth-child(2)', sel: '#pf-game .gl-stage' },
  { page: '#how ~ ol > li:nth-child(3)', sel: '#pf-game .gl-stage' },
  { page: '#how ~ ol > li:nth-child(4)', sel: '#pf-game .gl-stage' },
  { page: '#how ~ ol + p', sel: '#pf-game .gl-bag' },
];

/** The slides in a table's look ('' classic, 'desi', 'bangla'): same rules, that look's words. */
export function skinned(skin) {
  const T = wordsOf(skin), H = T.howto, it = (id, o = {}) => itemHTML(id, { ...o, T });
  const arts = [
    row(`${col(badge(`${COINS - 9}`, 'var(--brass)'), H.capCoins)}<span class="ht-op">+</span>${col(row(it('c4', { size: 'sm' }) + it('c6', { size: 'sm' }), 4), H.capItems)}<span class="ht-op">+</span>${col(badge(`+${SET[2]}`), H.capSet)}`, 6),
    row(`${it(null)}${it('g9', { seen: true })}${it(null)}${it(null)}`, 6) + `<span class="ht-cap" style="max-width:none">${H.capGlimpse}</span>`,
    row(`${col(badge('?'), 'A')}${col(badge('?'), 'B')}${col(badge('?'), 'C')}`, 10) + '<span class="ht-op">↓</span>' + row(`${col(badge('5'), 'A')}${col(badge('0'), 'B')}${col(badge('2'), 'C')}`, 10),
    row(`${col(badge('5 → 8'), 'A')}${col(badge('0 → 9'), 'B')}${col(badge('2 → 2'), 'C')}`, 10) + `<span class="ht-op">↓</span>${row(badge(H.capWins, 'var(--accent)'))}`,
    row(`${col(badge('5'), H.capTop)}<span class="ht-op">→</span>${col(badge(`+${FEE}`, 'var(--brass)'), H.capFee)}`, 10),
    row(`${it('r3', { size: 'sm' })}${it('r5', { size: 'sm' })}${it('r7', { size: 'sm' })}<span class="ht-op">=</span>${col(badge(`15 + ${SET[3]}`, 'var(--accent)'), H.capThree)}<span class="ht-op">·</span>${col(it('x5', { size: 'sm' }), H.capCurse)}`, 6),
  ];
  return H.slides.map(([title, text], i) => ({ ...PLACES[i], title, text, art: arts[i] }));
}
export const slides = skinned('');
// keep the tables in step: every look has the same number of slides
if (![EN, DESI, BANGLA].every(T => T.howto.slides.length === PLACES.length)) throw new Error('Glimpse: a look is missing How to play slides');
