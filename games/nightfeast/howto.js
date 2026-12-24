// Illustrated How to play slides for Nightfeast (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Pictures use the board's
// colours and icon sprites (the board, or pagetour.js on the How to play pages, puts them on the page).
import { START_COINS, START_HAND, PRICES, HAND, REST, SERVE_PAY, MAX_COINS, CRAVING_PTS, LEFTOVER, CRAVINGS, feastBonus, samplerBonus } from './engine.js?v=my17vzbl';

const ico = g => `<svg class="ht-ico"><use href="#nf-i-${g}"/></svg>`;
const coin = (n, lg) => `<span class="ht-coin${lg ? ' lg' : ''}">${n}</span>`;
/** A small dish card: cuisine, value, dish name. */
const dish = (cu, v, name, ghost) => `<div class="ht-card${ghost ? ' ghost' : ''}" style="--c:var(--${cu});width:74px;height:96px;align-items:center;justify-content:center;gap:2px">
  <span class="pts" style="position:absolute;left:6px;top:4px;font-size:18px;color:var(--c)">${v}</span><span style="font-size:28px;color:var(--c);display:flex;margin-top:8px">${ico(cu)}</span><span class="nm" style="margin:0;text-align:center">${name}</span></div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const row = (inner, gap = 6) => `<div class="ht-row" style="gap:${gap}px;flex-wrap:nowrap">${inner}</div>`;

export const slides = [
  {
    page: '#how + p',
    sel: '#pf-game [data-r="players"]', up: '.nf-pane',
    title: 'Most points wins',
    text: `Everyone starts with <b>${START_HAND} dishes</b> and <b>${START_COINS} lanterns</b> at a night market. Collect dishes and serve them as platters for points. Most points when the market closes wins.`,
    art: `<div class="ht-row">${col(row(dish('sweet', 1, 'Mochi') + dish('spicy', 2, 'Mapo Tofu')), 'Collect dishes')}<span class="ht-op">→</span>${col('<span class="ht-badge big" style="--c:var(--gold)">★ 18</span>', 'Serve platters')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(1)',
    sel: '#pf-game [data-r="market"]', up: '.nf-pane',
    title: 'Take a dish',
    text: `On your turn, do <b>one</b> thing. Take any dish from the market and pay its stall: <b>${PRICES.join(', ')}</b> lanterns from left to right. The row slides left and a new dish arrives on the right. You can carry ${HAND}.`,
    art: `<div class="ht-row" style="gap:6px;flex-wrap:nowrap;align-items:flex-start">${[['sour', 1, 'Pickles'], ['drink', 2, 'Horchata'], ['savoury', 3, 'Shawarma'], ['sweet', 1, 'Churros'], ['spicy', 2, 'Mapo Tofu']].map(([cu, v, n], i) => col(dish(cu, v, n), PRICES[i] ? coin(PRICES[i]) : 'Free')).join('')}</div>
      <span class="ht-cap" style="max-width:none">← the left stalls are cheaper</span>`,
  },
  {
    page: '#how ~ ol > li:nth-child(2)',
    sel: '#pf-game [data-r="status"]', up: '.nf-pane',
    title: 'Serve a feast',
    text: `Lay down 3 or more dishes of <b>one cuisine</b>. Score their values plus a bonus: <b>+${feastBonus(3)}</b> for 3, <b>+${feastBonus(4)}</b> for 4, <b>+${feastBonus(5)}</b> for 5 or more. Serving also earns ${SERVE_PAY} lanterns.`,
    art: `<div class="ht-row">${row(dish('spicy', 1, 'Chilli Corn') + dish('spicy', 2, 'Mapo Tofu') + dish('spicy', 3, 'Jerk Chicken') + dish('spicy', 1, 'Tteokbokki'), 4)}<span class="ht-op">→</span>${col(`<span class="ht-badge big" style="--c:var(--spicy)">7 + ${feastBonus(4)}</span>`, 'Feast of 4')}</div>`,
  },
  {
    page: '#how ~ ol + p',
    sel: '#pf-game [data-r="status"]', up: '.nf-pane',
    title: 'Or a sampler',
    text: `Or lay down 3 or more dishes that are <b>all different</b> cuisines. Bonus: <b>+${samplerBonus(3)}</b> for 3, <b>+${samplerBonus(4)}</b> for 4, <b>+${samplerBonus(5)}</b> for all five. Mixed platters, like two sweets and a sour, don’t count.`,
    art: `<div class="ht-row">${row(dish('sweet', 2, 'Baklava') + dish('sour', 1, 'Pickles') + dish('savoury', 1, 'Dumplings') + dish('drink', 3, 'Bubble Tea'), 4)}<span class="ht-op">→</span>${col(`<span class="ht-badge big" style="--c:var(--drink)">7 + ${samplerBonus(4)}</span>`, 'Sampler of 4')}</div>`,
  },
  {
    page: '#how ~ ol + p + p',
    sel: '#pf-game [data-r="cravings"]', up: '.nf-pane',
    title: 'Cravings',
    text: `Three hungry customers are on show. The <b>first</b> platter that matches a craving wins it, worth <b>+${CRAVING_PTS}</b>. After that, it’s gone.`,
    art: `<div class="ht-row"><div class="ht-order"><span class="nm" style="font-weight:800">${CRAVINGS.hot[0]}</span><span>wants ${CRAVINGS.hot[1]}</span></div><span class="ht-op">→</span>${col(`<span class="ht-badge big" style="--c:var(--accent)">+${CRAVING_PTS}</span>`, 'First to serve it')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(3)',
    sel: '#pf-game [data-r="status"]', up: '.nf-pane',
    title: 'Out of lanterns?',
    text: `<b>Rest</b> instead: take ${REST} lanterns and pass. You can hold up to ${MAX_COINS}. Taking from the two free stalls costs nothing at all.`,
    art: `<div class="ht-row">${col('<span class="ht-badge big">Rest</span>', 'Your turn')}<span class="ht-op">→</span>${col(coin('+' + REST, true), 'Lanterns')}</div>`,
  },
  {
    page: '#how ~ ol + p + p + p',
    sel: '#pf-game [data-r="market"]', up: '.nf-pane',
    title: 'Dishes go cold',
    text: `At the end of each round the leftmost dish goes cold and leaves, and the next round opens one seat further on. When the kitchens run out, the round plays out and the market closes. Each dish still in your hand costs <b>${LEFTOVER} point</b>.`,
    art: `<div class="ht-row" style="gap:6px;flex-wrap:nowrap;align-items:center"><div style="opacity:.4">${col(dish('sour', 1, 'Pickles', true), 'goes cold')}</div><span class="ht-op">←</span>${dish('drink', 2, 'Horchata')}${dish('savoury', 3, 'Shawarma')}<span class="ht-op">←</span>${col(dish('sweet', 1, 'Mochi'), 'arrives')}</div>
      <div class="ht-row"><span class="ht-badge" style="--c:var(--accent)">Round ends</span><span class="ht-op">→</span><span class="ht-badge" style="--c:var(--gold)">Next seat opens</span></div>`,
  },
];

import { swapper, wantsEnglish } from '../reword.js?v=my17vzbl';
import { DESI, SLIDES_DESI, CAPS_DESI } from './desi.js?v=my17vzbl';
import { BANGLA } from './bangla.js?v=my17vzbl';

// The Bangla look's slides, written in Bengali, in the same order as `slides`.
const SLIDES_BN = [
  {
    title: 'যার পয়েন্ট বেশি, জিত তার',
    text: `খাবারের গলিতে সবাই শুরু করে <b>${START_HAND}টা পদ</b> আর <b>${START_COINS} টাকা</b> নিয়ে। পদ জোগাড় করো, থালা সাজাও, পয়েন্ট কামাও। গলির ঝাঁপ বন্ধ হওয়ার সময় যার পয়েন্ট সবচেয়ে বেশি, সে-ই জেতে।`,
  },
  {
    title: 'পদ নাও',
    text: `নিজের দানে <b>একটাই</b> কাজ। দোকানের যে-কোনো পদ নাও, দাম দাও সেই দোকানের: বাঁদিক থেকে ডানদিকে <b>${PRICES.join(', ')}</b> টাকা। সারিটা বাঁদিকে সরে, ডানদিকে নতুন পদ আসে। হাতে বড়জোর ${HAND}টা পদ।`,
  },
  {
    title: 'ভোজ সাজাও',
    text: `<b>একই স্বাদের</b> 3টে বা বেশি পদ নামাও। পদের মান যোগ করো, সঙ্গে বোনাস: 3টেয় <b>+${feastBonus(3)}</b>, 4টেয় <b>+${feastBonus(4)}</b>, 5টা বা বেশিতে <b>+${feastBonus(5)}</b>। থালা সাজালে ${SERVE_PAY} টাকাও মেলে।`,
  },
  {
    title: 'নয়তো পাঁচমিশালি',
    text: `নয়তো 3টে বা বেশি পদ নামাও, যাদের <b>সবার স্বাদ আলাদা</b>। বোনাস: 3টেয় <b>+${samplerBonus(3)}</b>, 4টেয় <b>+${samplerBonus(4)}</b>, পাঁচ স্বাদের পাঁচটায় <b>+${samplerBonus(5)}</b>। দুটো মিষ্টি আর একটা টক, এমন মেশানো থালা চলবে না।`,
  },
  {
    title: 'আবদার',
    text: `তিনজন খিদে-পাওয়া খদ্দেরের আবদার সবার সামনে থাকে। যার থালা <b>প্রথম</b> কোনো আবদারের সঙ্গে মেলে, আবদারটা তার, সঙ্গে <b>+${CRAVING_PTS}</b> পয়েন্ট। তারপর সেটা আর পাওয়া যায় না।`,
  },
  {
    title: 'টাকায় টান?',
    text: `তাহলে <b>জিরিয়ে নাও</b>: ${REST} টাকা নাও, দান শেষ। হাতে বড়জোর ${MAX_COINS} টাকা থাকে। আর বাঁদিকের দুটো দোকানের পদ তো একেবারে ফ্রি।`,
  },
  {
    title: 'পদ জুড়িয়ে যায়',
    text: `প্রতি রাউন্ডের শেষে সবচেয়ে বাঁদিকের পদ জুড়িয়ে দোকান থেকে বাদ যায়, আর পরের রাউন্ড শুরু করে পরের জন। হেঁশেলের পদ ফুরোলে সেই রাউন্ড শেষ করে গলির ঝাঁপ বন্ধ। হাতে থেকে যাওয়া প্রতিটা পদে <b>${LEFTOVER} পয়েন্ট</b> কাটা।`,
  },
];

const CAPS_BN = {
  'Collect dishes': 'পদ জোগাড় করো',
  'Serve platters': 'থালা সাজাও',
  'Free': 'ফ্রি',
  '← the left stalls are cheaper': '← বাঁদিকের দোকান সস্তা',
  'Feast of 4': '4 পদের ভোজ',
  'Sampler of 4': '4 পদের পাঁচমিশালি',
  'First to serve it': 'যে আগে সাজাবে',
  'Rest': 'জিরোও',
  'Your turn': 'তোমার দান',
  'Lanterns': 'টাকা',
  'goes cold': 'জুড়িয়ে যায়',
  'arrives': 'নতুন আসে',
  'Round ends': 'রাউন্ড শেষ',
  'Next seat opens': 'পরের জন শুরু করে',
};

/** The slides in a table's look: the Bangla and Desi looks show their own slides and captions (drawings unchanged). */
export function skinned(skin) {
  if (skin === 'desi') {
    const sw = swapper(DESI);
    const capD = art => art.replace(/>([^<>]+)</g, (m, t) => { const k = t.trim(); if (!k) return m; return `>${CAPS_DESI[k] || sw(k)}<`; });
    return slides.map((sl, i) => ({ ...sl, ...SLIDES_DESI[i], art: capD(sl.art) }));
  }
  if (skin !== 'bangla' || wantsEnglish()) return slides;
  const sw = swapper(BANGLA);
  const capBn = s => s.replace(/>([^<>]+)</g, (m, t) => { const k = t.trim(); if (!k) return m; return `>${CAPS_BN[k] || sw(k)}<`; });
  return slides.map((sl, i) => ({ ...sl, ...SLIDES_BN[i], art: capBn(sl.art) }));
}
