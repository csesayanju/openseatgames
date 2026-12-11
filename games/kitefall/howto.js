// Illustrated How to play slides for Kitefall (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Pictures use the board's own kite cards.
import { HANDS, EXACT_BASE, PER_TRICK, MISS, roundPoints } from './engine.js?v=mxji26ke';
import { cardHTML, skinOf } from './view.js?v=mxji26ke';

const row = (inner, gap = 8) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const cap = t => t[0].toUpperCase() + t.slice(1);

/** The slides in a table's look ('' classic, 'desi' Patang Baazi): same rules, that look's words. */
export function skinned(skin) {
  const S = skinOf(skin), N = S.cn;
  const c = (id, o) => cardHTML(id, { size: 'sm', S, ...o });
  const gustName = cap(S.gust.replace(/^the /, ''));
  return [
    {
      page: '#how + p',
      sel: '#pf-game [data-r="hand"]', up: '.kf-pane',
      title: `${cap(S.kites)} in four colours`,
      text: `Forty ${S.kite} cards: <b>${N.r}, ${N.b}, ${N.y} and ${N.g}</b>, numbered 1 to 10. Over five rounds you’re dealt ${HANDS.join(', ').replace(/, (\d+)$/, ' and then $1')} cards.`,
      art: row(`${c('r10')}${c('b7')}${c('y3')}${c('g8')}${c('b1')}`, 6),
    },
    {
      page: '#how ~ ol > li:nth-child(1)',
      sel: '#pf-game .kf-sky',
      title: S.gustTitle,
      text: `Each round a card for <b>${S.gust}</b> is turned up. ${cap(S.kites)} of its colour ${S.ride}: they beat every other colour, even a 10.`,
      art: row(`${col(cardHTML('g4', { gust: true, S }), `${S.gustTitle}: ${N.g}`)}<span class="ht-op">→</span>${col(row(`${c('g2', { gust: true })}<span class="ht-op" style="font-size:18px">beats</span>${c('r10')}`, 6), `${N.g} 2 beats ${N.r} 10`)}`, 14),
    },
    {
      page: '#how ~ ol > li:nth-child(2)',
      sel: '#pf-game [data-r="players"]', up: '.kf-pane',
      title: 'Bid in secret',
      text: `Look at your hand and bid how many ${S.tricks} you’ll win, from zero up. Bids stay <b>sealed</b> until everyone has bid, then they’re all shown together.`,
      art: `${row('<span class="ht-badge">Ana: sealed</span><span class="ht-badge">Bo: sealed</span><span class="ht-badge">You: 2</span>', 6)}<span class="ht-op">↓</span>${row('<span class="ht-badge" style="--c:var(--accent)">Ana 1</span><span class="ht-badge" style="--c:var(--accent)">Bo 0</span><span class="ht-badge" style="--c:var(--accent)">You 2</span>', 6)}`,
    },
    {
      page: '#how ~ ol > li:nth-child(3)',
      sel: '#pf-game .kf-sky',
      title: 'Follow the colour',
      text: `The first card of a ${S.trick} sets the colour. If you have that colour you <b>must</b> play it. If you don’t, play anything, including one that can ${S.ride}.`,
      art: row(`${col(c('b6'), `Led: ${N.b}`)}<span class="ht-op">→</span>${col(row(`${c('b2')}${c('b9')}`, 4), `You must play ${N.b}`)}<span class="ht-or">or, with no ${N.b}</span>${col(c('g3', { gust: true }), 'Play anything')}`, 10),
    },
    {
      page: '#how ~ ol > li:nth-child(4)',
      sel: '#pf-game .kf-sky',
      title: `Winning a ${S.trick}`,
      text: `The highest ${S.kite} <b>${S.riding}</b> wins the ${S.trick}. If none is, the highest ${S.kite} of the <b>led colour</b> wins. The winner leads the next ${S.trick}.`,
      art: row(`${col(c('r9'), 'Led')}${col(c('r4'), '')}${col(c('y10'), 'Off colour')}${col(cardHTML('g2', { size: 'sm', gust: true, win: true, S }), `${gustName} wins!`)}`, 10),
    },
    {
      page: '#how ~ ol + p',
      sel: '#pf-game [data-r="scores"]', up: '.kf-pane',
      title: 'Hit your bid exactly',
      text: `Win exactly what you bid for <b>${EXACT_BASE} + ${PER_TRICK} per ${S.trick}</b>. Miss, over or under, and lose <b>${MISS} per ${S.trick}</b> you were off.`,
      art: row(`${col(`<span class="ht-badge big" style="--c:var(--g)">+${roundPoints(2, 2)}</span>`, 'Bid 2, won 2')}${col(`<span class="ht-badge big" style="--c:var(--g)">+${roundPoints(0, 0)}</span>`, 'Bid 0, won 0')}${col(`<span class="ht-badge big" style="--c:var(--r)">${roundPoints(3, 1)}</span>`, 'Bid 3, won 1')}`, 12),
    },
    {
      page: '#how ~ ol + p + p',
      sel: '#pf-game [data-r="status"]', up: '.kf-pane',
      title: 'Five rounds, growing hands',
      text: `Every round deals one more card, the dealer moves on, and ${S.gust} changes colour. After five rounds, the most points ${skin === 'desi' ? 'is the Uttarayan champion' : 'wins the festival'}.`,
      art: row(HANDS.map((n, i) => col(`<span class="ht-badge${i === HANDS.length - 1 ? ' big' : ''}">${n}</span>`, `Round ${i + 1}`)).join(''), 10),
    },
  ];
}
export const slides = skinned('');
