// Illustrated How to play slides for Tidemark (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Pictures use the board's
// colours and icon sprites (the board, or pagetour.js on the How to play pages, puts them on the page).
import { START_COINS, START_PRICE, DISCOUNT, DOCK_PAY, LEFTOVER, HAND, setBonus, ORDERS } from './engine.js?v=my183q87';

const ico = g => `<svg class="ht-ico"><use href="#tm-i-${g}"/></svg>`;
const coin = (n, lg) => `<span class="ht-coin${lg ? ' lg' : ''}">${n}</span>`;
const good = (g, n, sm) => `<span class="ht-tok${sm ? ' sm' : ''}" style="--c:var(--${g})">${ico(g)}${n ? `<b>${n}</b>` : ''}</span>`;
const boat = (g, price, off, hot) => `<div class="ht-boat${hot ? ' hot' : ''}" style="--c:var(--${g})"><div class="hull">${ico(g)}</div>
  <span class="p">${off ? `<span class="ht-strike">${price}</span>` : ''}${coin(Math.max(1, price - off))}</span></div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const bar = (g, v, note) => `<div class="ht-bar" style="--c:var(--${g})"><span>${ico(g)}</span><i style="--v:${v * 10}%"></i><span>${v}${note || ''}</span></div>`;
const feast = ORDERS.o0;

export const slides = [
  {
    page: '#how + p',
    sel: '#pf-game [data-r="players"]', up: '.tm-pane',
    title: 'Most coins wins',
    text: `Everyone starts with <b>${START_COINS} coins</b> at a floating market. Buy goods off the boats cheaply, sell them at the pier for more, and finish with the most coins.`,
    art: `<div class="ht-row">${col(coin(START_COINS, true), 'You start with')}<span class="ht-op">→</span>
      ${col(`<div class="ht-row" style="gap:4px">${good('rice')}${good('fish')}${good('silk')}</div>`, 'Buy low')}<span class="ht-op">→</span>${col(coin('30+', true), 'Sell high')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(1)',
    sel: '#pf-game [data-r="river"]', up: '.tm-pane',
    title: 'Buy from the river',
    text: `On your turn, do <b>one</b> thing. Buy one boat, or <b>two boats with the same good</b>. A boat costs its good’s pier price, but the front two are <b>${DISCOUNT[0]} and ${DISCOUNT[1]} off</b>. You can hold ${HAND} goods.`,
    art: `<div class="ht-row ht-river">${boat('fish', START_PRICE.fish, DISCOUNT[0], true)}${boat('rice', START_PRICE.rice + 1, DISCOUNT[1], true)}${boat('silk', START_PRICE.silk, 0)}${boat('mango', START_PRICE.mango, 0)}${boat('tea', START_PRICE.tea, 0)}</div>
      <span class="ht-cap" style="max-width:none">← front of the river: cheaper, and drifts away next</span>`,
  },
  {
    page: '#how ~ ol > li:nth-child(2)',
    sel: '#pf-game [data-r="status"]', up: '.tm-pane',
    title: 'Sell at the pier',
    text: `Sell any number of one good at its current price each. Selling 3 or more at once earns a bonus: <b>+${setBonus(3)}</b> for 3, <b>+${setBonus(4)}</b> for 4, <b>+${setBonus(5)}</b> for 5 or more.`,
    art: `<div class="ht-row">${col(`<div class="ht-row" style="gap:4px">${good('silk')}${good('silk')}${good('silk')}</div>`, '3 silk at 6 each')}<span class="ht-op">→</span>
      ${col(`<div class="ht-row" style="gap:4px">${coin(18, true)}<span class="ht-op">+</span>${coin(setBonus(3), true)}</div>`, 'plus the set bonus')}</div>`,
  },
  {
    page: '#how ~ ol + p',
    sel: '#pf-game [data-r="prices"]', up: '.tm-pane',
    title: 'Prices move',
    text: 'Every sale <b>sinks that good’s price</b> one step per item, and the goods nobody has sold lately <b>rise</b>. Each round’s <b>market news</b> shifts prices again, and you can see next round’s news in advance.',
    art: `<div class="ht-col" style="gap:8px;width:100%;align-items:center">${bar('silk', 3, ' <span class="ht-down">▼3</span>')}${bar('tea', 6, ' <span class="ht-up">▲1</span>')}${bar('rice', 4, ' <span class="ht-up">▲2</span>')}</div>
      <span class="ht-cap" style="max-width:none">After selling 3 silk</span>`,
  },
  {
    page: '#how ~ ol > li:nth-child(3)',
    sel: '#pf-game [data-r="orders"]', up: '.tm-pane',
    title: 'Fill an order',
    text: 'Buyers post orders. Hand in exactly the goods they ask for and collect a <b>fixed payout</b>, whatever the prices are. A new order replaces it.',
    art: `<div class="ht-row"><div class="ht-order"><span class="nm">${feast.name}</span><div class="ht-row" style="gap:4px">${Object.entries(feast.need).map(([g, n]) => good(g, n)).join('')}</div></div>
      <span class="ht-op">→</span>${col(coin(feast.value, true), 'Fixed payout')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(4)',
    sel: '#pf-game [data-r="status"]', up: '.tm-pane',
    title: 'Short of coins?',
    text: `<b>Work the docks</b> instead: take ${DOCK_PAY} coins and pass. Handy when nothing on the river is affordable.`,
    art: `<div class="ht-row">${col('<span class="ht-badge big">Work the docks</span>', 'Your turn')}<span class="ht-op">→</span>${col(coin('+' + DOCK_PAY, true), 'Coins')}</div>`,
  },
  {
    page: '#how ~ ol + p + p',
    sel: '#pf-game [data-r="river"]', up: '.tm-pane',
    title: 'The river flows',
    text: `Each round the front boat drifts away, a new one arrives, and who goes first rotates. When the river or the orders run out, the market closes. Unsold goods are worth just <b>${LEFTOVER} coin</b> each, so sell first.`,
    art: `<div class="ht-row ht-river"><div class="ht-col" style="opacity:.4">${boat('fish', 4, 0)}<span class="ht-cap">drifts away</span></div><span class="ht-op">←</span>${boat('rice', 3, DISCOUNT[0])}${boat('silk', 6, DISCOUNT[1])}${boat('tea', 5, 0)}<span class="ht-op">←</span><div class="ht-col">${boat('mango', 3, 0)}<span class="ht-cap">arrives</span></div></div>
      <div class="ht-row"><span class="ht-badge" style="--c:var(--accent)">Round ends</span><span class="ht-op">→</span><span class="ht-badge" style="--c:var(--gold)">First player rotates</span></div>`,
  },
];

import { wantsEnglish } from '../reword.js?v=my183q87';
import { SLIDES_BN, CAPS_BN } from './bangla.js?v=my183q87';
import { SLIDES_DESI, CAPS_DESI } from './desi.js?v=my183q87';

/** The slides in a table's look: Bengali or Hinglish titles, texts and captions (drawings unchanged). */
export function skinned(skin) {
  const [SL, CAPS] = skin === 'desi' ? [SLIDES_DESI, CAPS_DESI] : skin === 'bangla' && !wantsEnglish() ? [SLIDES_BN, CAPS_BN] : [];
  if (!SL) return slides;
  const cap = s => s.replace(/>([^<>]+)</g, (m, t) => (CAPS[t.trim()] ? `>${CAPS[t.trim()]}<` : m));
  return slides.map((sl, i) => ({ ...sl, ...SL[i], art: typeof sl.art === 'string' ? cap(sl.art) : sl.art }));
}
