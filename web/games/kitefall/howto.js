// Illustrated How to play slides for Kitefall (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Pictures use the board's own kite cards.
import { HANDS, EXACT_BASE, PER_TRICK, MISS, roundPoints } from './engine.js?v=my0g8dt7';
import { cardHTML, skinOf } from './view.js?v=my0g8dt7';
import { BANGLA } from './bangla.js?v=my0g8dt7';
import { DESI, SLIDES_DESI, CAPS_DESI } from './desi.js?v=my0g8dt7';

const row = (inner, gap = 8) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const cap = t => t[0].toUpperCase() + t.slice(1);

/** The slides in a table's look ('' classic, 'desi' Patangbaazi, 'bangla' ভোকাট্টা): same rules, that look's words.
    A player who switched a Bangla board to English gets the classic slides (skinOf handles that). */
export function skinned(skin) {
  const S = skinOf(skin), N = S.cn;
  const c = (id, o) => cardHTML(id, { size: 'sm', S, ...o });
  const gustName = cap(S.gust.replace(/^the /, ''));
  const out = [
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
  if (S !== BANGLA && S !== DESI) return out;
  // a look: its own slides, and the captions inside the pictures (drawn above with that look's colour names)
  const [SL, caps] = S === BANGLA ? [SLIDES_BN, CAPS_BN(N, gustName)] : [SLIDES_DESI, CAPS_DESI(N, gustName)];
  const capIn = h => h.replace(/>([^<>]+)</g, (m, t) => (caps[t.trim()] ? `>${caps[t.trim()]}<` : m));
  return out.map((sl, i) => ({ ...sl, ...SL[i], art: capIn(sl.art) }));
}

const listBn = a => `${a.slice(0, -1).join(', ')} আর ${a[a.length - 1]}`;
// The Bangla look's slides, written in Bengali, in the same order as above.
const SLIDES_BN = [
  {
    title: 'চার রঙের ঘুড়ি',
    text: `মোট 40টা ঘুড়ির তাস: <b>লাল, নীল, হলুদ আর সবুজ</b>, প্রতি রঙে 1 থেকে 10। পাঁচ রাউন্ডে হাতে আসবে ${listBn(HANDS)}টা তাস।`,
  },
  {
    title: 'হাওয়ার রং',
    text: 'প্রতি রাউন্ডে একটা তাস উল্টে দেখানো হয়, সেটাই <b>হাওয়ার রং</b>। ওই রঙের ঘুড়ি হাওয়ার জোর পায়: অন্য যে-কোনো রংকে হারায়, এমনকি 10-কেও।',
  },
  {
    title: 'গোপনে ডাক',
    text: 'হাত দেখে ডাক দাও, কটা প্যাঁচ জিতবে; শূন্যও ডাকা যায়। সবার ডাক না হওয়া পর্যন্ত ডাক থাকে <b>গোপন</b>, তারপর সবারটা একসঙ্গে খোলে।',
  },
  {
    title: 'রং মেলাও',
    text: 'প্যাঁচের প্রথম তাস রং ঠিক করে দেয়। সেই রঙের তাস হাতে থাকলে সেটাই <b>দিতে হবে</b>। না থাকলে যা খুশি দাও, হাওয়ার রঙের ঘুড়িও।',
  },
  {
    title: 'প্যাঁচ জেতা',
    text: '<b>হাওয়ার রঙের</b> সবচেয়ে বড় ঘুড়ি প্যাঁচ জেতে। তেমন ঘুড়ি না থাকলে জেতে <b>প্রথম তাসের রঙের</b> সবচেয়ে বড় ঘুড়ি। যে জেতে, পরের প্যাঁচ সে-ই শুরু করে।',
  },
  {
    title: 'যত ডাক, ঠিক তত জিত',
    text: `যত ডেকেছ ঠিক ততগুলো প্যাঁচ জিতলে পাবে <b>${EXACT_BASE} + প্রতি প্যাঁচে ${PER_TRICK}</b> পয়েন্ট। বেশি হোক বা কম, ডাক না মিললে যতগুলোর হেরফের, প্রতিটায় <b>${MISS} পয়েন্ট কাটা</b>।`,
  },
  {
    title: 'পাঁচ রাউন্ড, বাড়ন্ত হাত',
    text: 'প্রতি রাউন্ডে একটা করে তাস বেশি আসে, তাস বাঁটার পালা ঘোরে, হাওয়ার রংও বদলায়। পাঁচ রাউন্ড শেষে যার পয়েন্ট সবচেয়ে বেশি, সে-ই এবারের বিশ্বকর্মা পুজোর সেরা ঘুড়িবাজ।',
  },
];
/** Captions inside the pictures, as drawn with the Bangla colour names → Bengali. */
const CAPS_BN = (N, gust) => ({
  'beats': 'হারায়',
  [`${N.g} 2 beats ${N.r} 10`]: `${N.g} 2 হারায় ${N.r} 10-কে`,
  'Ana: sealed': 'রুমি: গোপন', 'Bo: sealed': 'বাপি: গোপন', 'You: 2': 'তুমি: 2', 'Ana 1': 'রুমি 1', 'Bo 0': 'বাপি 0', 'You 2': 'তুমি 2',
  [`Led: ${N.b}`]: `প্রথম তাস: ${N.b}`, [`You must play ${N.b}`]: `${N.b}ই দিতে হবে`, [`or, with no ${N.b}`]: `${N.b} না থাকলে`,
  'Play anything': 'যা খুশি দাও', 'Led': 'প্রথম তাস', 'Off colour': 'অন্য রং', [`${gust} wins!`]: 'হাওয়ার রং জিতল!',
  ...Object.fromEntries([[2, 2], [0, 0], [3, 1]].map(([b, w]) => [`Bid ${b}, won ${w}`, `ডাক ${b}, জিত ${w}`])),
  ...Object.fromEntries(HANDS.map((n, i) => [`Round ${i + 1}`, `রাউন্ড ${i + 1}`])),
});
export const slides = skinned('');
