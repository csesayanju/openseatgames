// Illustrated How to play slides for Kitefall (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Pictures use the board's own kite cards.
import { HANDS, EXACT_BASE, PER_TRICK, MISS, roundPoints } from './engine.js?v=mxjfye51';
import { cardHTML } from './view.js?v=mxjfye51';

const row = (inner, gap = 8) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const c = (id, o) => cardHTML(id, { size: 'sm', ...o });

export const slides = [
  {
    page: '#how + p',
    sel: '#pf-game [data-r="hand"]', up: '.kf-pane',
    title: 'Kites in four colours',
    text: 'Forty kite cards: <b>Crimson, Azure, Saffron and Jade</b>, numbered 1 to 10. Over five rounds you’re dealt ' + HANDS.join(', ').replace(/, (\d+)$/, ' and then $1') + ' cards.',
    art: row(`${c('r10')}${c('b7')}${c('y3')}${c('g8')}${c('b1')}`, 6),
  },
  {
    page: '#how ~ ol > li:nth-child(1)',
    sel: '#pf-game .kf-sky',
    title: 'The gust',
    text: 'Each round a <b>gust card</b> is turned up. Kites of its colour ride the wind: they beat every other colour, even a 10.',
    art: row(`${col(cardHTML('g4', { gust: true }), 'The gust: Jade')}<span class="ht-op">→</span>${col(row(`${c('g2', { gust: true })}<span class="ht-op" style="font-size:18px">beats</span>${c('r10')}`, 6), 'Jade 2 beats Crimson 10')}`, 14),
  },
  {
    page: '#how ~ ol > li:nth-child(2)',
    sel: '#pf-game [data-r="players"]', up: '.kf-pane',
    title: 'Bid in secret',
    text: 'Look at your hand and bid how many tricks you’ll win, from zero up. Bids stay <b>sealed</b> until everyone has bid, then they’re all shown together.',
    art: `${row('<span class="ht-badge">Ana: sealed</span><span class="ht-badge">Bo: sealed</span><span class="ht-badge">You: 2</span>', 6)}<span class="ht-op">↓</span>${row('<span class="ht-badge" style="--c:var(--accent)">Ana 1</span><span class="ht-badge" style="--c:var(--accent)">Bo 0</span><span class="ht-badge" style="--c:var(--accent)">You 2</span>', 6)}`,
  },
  {
    page: '#how ~ ol > li:nth-child(3)',
    sel: '#pf-game .kf-sky',
    title: 'Follow the colour',
    text: 'The first card of a trick sets the colour. If you have that colour you <b>must</b> play it. If you don’t, play anything, including a gust kite.',
    art: row(`${col(c('b6'), 'Led: Azure')}<span class="ht-op">→</span>${col(row(`${c('b2')}${c('b9')}`, 4), 'You must play Azure')}<span class="ht-or">or, with no Azure</span>${col(c('g3', { gust: true }), 'Play anything')}`, 10),
  },
  {
    page: '#how ~ ol > li:nth-child(4)',
    sel: '#pf-game .kf-sky',
    title: 'Winning a trick',
    text: 'The highest <b>gust</b> kite wins the trick. With no gust kites, the highest kite of the <b>led colour</b> wins. The winner leads the next trick.',
    art: row(`${col(c('r9'), 'Led')}${col(c('r4'), '')}${col(c('y10'), 'Off colour')}${col(cardHTML('g2', { size: 'sm', gust: true, win: true }), 'Gust wins!')}`, 10),
  },
  {
    page: '#how ~ ol + p',
    sel: '#pf-game [data-r="scores"]', up: '.kf-pane',
    title: 'Hit your bid exactly',
    text: `Win exactly what you bid for <b>${EXACT_BASE} + ${PER_TRICK} per trick</b>. Miss, over or under, and lose <b>${MISS} per trick</b> you were off.`,
    art: row(`${col(`<span class="ht-badge big" style="--c:var(--g)">+${roundPoints(2, 2)}</span>`, 'Bid 2, won 2')}${col(`<span class="ht-badge big" style="--c:var(--g)">+${roundPoints(0, 0)}</span>`, 'Bid 0, won 0')}${col(`<span class="ht-badge big" style="--c:var(--r)">${roundPoints(3, 1)}</span>`, 'Bid 3, won 1')}`, 12),
  },
  {
    page: '#how ~ ol + p + p',
    sel: '#pf-game [data-r="status"]', up: '.kf-pane',
    title: 'Five rounds, growing hands',
    text: 'Every round deals one more card, the dealer moves on, and a new gust blows. After five rounds, the most points wins the festival.',
    art: row(HANDS.map((n, i) => col(`<span class="ht-badge${i === HANDS.length - 1 ? ' big' : ''}">${n}</span>`, `Round ${i + 1}`)).join(''), 10),
  },
];
