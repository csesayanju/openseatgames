// Illustrated How to play slides for Loomhall (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Pictures use the board's
// colours and icon sprites (the board, or pagetour.js on the How to play pages, puts them on the page).
import { FREE_STEPS, START_SILK, COLOUR_LINE, MOTIF_LINE, PAIR, FIRST, LATER, REFILL_AT, PATTERNS } from './engine.js?v=mxmz1wxy';
import { swapper, wantsEnglish } from '../reword.js?v=mxmz1wxy';
import { DESI } from './desi.js?v=mxmz1wxy';

const ico = g => `<svg class="ht-ico"><use href="#lh-i-${g}"/></svg>`;
const C = ['indigo', 'madder', 'saffron', 'green', 'ivory'], M = ['leaf', 'star', 'wave', 'diamond'];
const tile = (c, m, sz = 30) => `<span class="lh-tile c-${C[c]}" style="--sz:${sz}px">${ico(M[m])}</span>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const silk = n => `<span class="ht-badge" style="--c:var(--gold)">${ico('silk')} ${n}</span>`;
/** A small cloth: cells is a map of index → [colour, motif]; hot marks cells to ring. */
const cloth = (cells, hot = []) => `<span class="lh-mini" style="grid-template-columns:repeat(4,22px)">${Array.from({ length: 16 }, (_, i) => cells[i]
  ? `<span class="lh-cell" style="width:22px;height:22px;border:0${hot.includes(i) ? ';box-shadow:0 0 0 2px var(--accent);border-radius:3px' : ''}">${tile(cells[i][0], cells[i][1], 22)}</span>`
  : '<span class="lh-cell" style="width:22px;height:22px"></span>').join('')}</span>`;
const space = (inner, cap, hot) => `<div class="ht-col"><span style="width:58px;height:58px;border-radius:50%;border:2px solid ${hot ? 'var(--accent)' : 'var(--line)'};background:var(--panel);display:grid;place-items:center">${inner}</span><span class="ht-cap">${cap}</span></div>`;
const pair = (a, b) => `<span style="display:flex;gap:2px">${tile(...a, 22)}${tile(...b, 22)}</span>`;
const pat = PATTERNS.p0;

export const slides = [
  {
    page: '#how + p',
    sel: '#pf-game [data-r="players"]', up: '.lh-pane',
    title: 'Weave the best cloth',
    text: 'Each weaver fills a <b>4×4 cloth</b> with thread tiles. Every tile has a <b>colour</b> and a <b>motif</b>. The guild pays points for good rows and columns, matching neighbours and its prize patterns.',
    art: `<div class="ht-row">${col(`<span style="display:flex;gap:4px">${tile(0, 0)}${tile(1, 1)}${tile(2, 2)}${tile(4, 3)}</span>`, 'Thread tiles')}<span class="ht-op">→</span>${col(cloth({ 0: [0, 0], 1: [0, 1], 2: [0, 2], 3: [0, 3], 5: [1, 1], 6: [2, 1], 10: [3, 2], 12: [4, 3] }), 'Your cloth')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(1)',
    sel: '#pf-game [data-r="wheel"]', up: '.lh-pane',
    title: 'Move the shuttle',
    text: `The wheel has eight spaces with two tiles on each. On your turn move the shuttle clockwise: up to <b>${FREE_STEPS} spaces is free</b>, and each space further costs <b>1 silk</b>.`,
    art: `<div class="ht-row" style="gap:6px">${space(`<span style="font-size:28px;color:var(--wood)">${ico('shuttle')}</span>`, 'Shuttle')}<span class="ht-op">→</span>
      ${space(`<span style="display:flex;gap:2px">${tile(0, 1, 20)}${tile(2, 3, 20)}</span>`, 'free')}${space(`<span style="display:flex;gap:2px">${tile(1, 0, 20)}${tile(3, 2, 20)}</span>`, 'free')}${space(`<span style="display:flex;gap:2px">${tile(4, 1, 20)}${tile(1, 1, 20)}</span>`, 'free')}${space(`<span style="display:flex;gap:2px">${tile(0, 2, 20)}${tile(0, 0, 20)}</span>`, '1 silk', true)}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(2)',
    sel: '#pf-game [data-r="cloth"]', up: '.lh-pane',
    title: 'Take both, weave both',
    text: 'Take <b>both tiles</b> where the shuttle stops and weave each into any empty cell of your cloth. Tap a tile, tap a cell; you can undo until you press Weave. <b>Woven tiles never move.</b>',
    art: `<div class="ht-row">${col(`<span style="display:flex;gap:4px">${tile(0, 2)}${tile(0, 0)}</span>`, 'From the wheel')}<span class="ht-op">→</span>${col(cloth({ 0: [0, 3], 1: [0, 1], 4: [2, 2], 2: [0, 2], 3: [0, 0] }, [2, 3]), 'Into empty cells')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(4)',
    sel: '#pf-game [data-r="status"]', up: '.lh-pane',
    title: 'Silk',
    text: `You start with ${START_SILK} silk; later seats start with more. Every row or column you finish earns <b>1 silk</b>. Spend it to reach a better space, or keep it: each silk left at the end is <b>1 point</b>.`,
    art: `<div class="ht-row">${col(cloth({ 0: [1, 0], 1: [2, 1], 2: [3, 2], 3: [4, 3] }, [0, 1, 2, 3]), 'A row finished')}<span class="ht-op">→</span>${col(silk('+1'), 'Silk')}<span class="ht-op">=</span>${col('<span class="ht-badge big">1 point</span>', 'if unspent')}</div>`,
  },
  {
    page: '#scoring + ul > li:nth-child(1)',
    sel: '#pf-game [data-r="cloth"]', up: '.lh-pane',
    title: 'Rows and columns',
    text: `A full row or column of <b>one colour</b> scores <b>${COLOUR_LINE}</b>. A full row or column with <b>four different motifs</b> scores <b>${MOTIF_LINE}</b>. One line can score both.`,
    art: `<div class="ht-col" style="gap:10px">${col(`<span style="display:flex;gap:3px">${tile(0, 0)}${tile(0, 1)}${tile(0, 2)}${tile(0, 3)}</span>`, `One colour ${COLOUR_LINE} + four motifs ${MOTIF_LINE} = ${COLOUR_LINE + MOTIF_LINE}`)}
      ${col(`<span style="display:flex;gap:3px">${tile(1, 1)}${tile(2, 0)}${tile(3, 3)}${tile(4, 2)}</span>`, `Four motifs: ${MOTIF_LINE}`)}</div>`,
  },
  {
    page: '#scoring + ul > li:nth-child(2)',
    sel: '#pf-game [data-r="cloth"]', up: '.lh-pane',
    title: 'Matching neighbours',
    text: `Every pair of tiles <b>side by side</b> (across or up and down) with the <b>same motif</b> scores ${PAIR}. Colours don't matter here.`,
    art: `<div class="ht-row">${col(pair([0, 1], [2, 1]), `Two stars: +${PAIR}`)}${col(pair([3, 2], [3, 0]), 'Wave and leaf: 0')}</div>`,
  },
  {
    page: '#scoring + ul > li:nth-child(3)',
    sel: '#pf-game [data-r="patterns"]', up: '.lh-pane',
    title: 'Guild patterns',
    text: `Three guild patterns are on show each game. The <b>first</b> weaver to complete one scores <b>${FIRST}</b>; anyone who completes it later scores ${LATER}.`,
    art: `<div class="ht-row">${col(cloth({ 0: [2, 0], 3: [2, 3], 12: [2, 1], 15: [2, 2], 5: [0, 2] }, [0, 3, 12, 15]), pat.name)}<span class="ht-op">→</span>
      ${col(`<span class="ht-badge big" style="--c:var(--gold)">+${FIRST}</span>`, 'First')}${col(`<span class="ht-badge" style="--c:var(--gold)">+${LATER}</span>`, 'Later')}</div>`,
  },
  {
    page: '#end',
    sel: '#pf-game [data-r="log"]', up: '.lh-pane',
    title: 'The cloths are judged',
    text: `When ${REFILL_AT} spaces stand empty the wheel is refilled. When anyone's cloth is full, the round plays out so everyone weaves the same number of tiles, and the guild judges. Most points wins.`,
    art: `<div class="ht-row">${col(cloth(Object.fromEntries(Array.from({ length: 16 }, (_, i) => [i, [(i * 7) % 5, (i * 3) % 4]]))), 'Cloth full')}<span class="ht-op">→</span>${col('<span class="ht-badge" style="--c:var(--accent)">Round plays out</span>', '')}<span class="ht-op">→</span>${col(`<span style="font-size:34px;color:var(--gold)">${ico('star')}</span>`, 'Most points wins')}</div>`,
  },
];

// The Bangla look's slides, written in Bengali, in the same order as `slides`.
const SLIDES_BN = [
  {
    title: 'সেরা কাপড়টা বোনো',
    text: 'প্রত্যেক তাঁতি সুতোর টুকরো দিয়ে নিজের <b>৪×৪ কাপড়</b> ভরায়। প্রতিটা টুকরোর একটা <b>রং</b> আর একটা <b>নকশা</b> আছে। ভালো সারি আর কলাম, পাশাপাশি মিল আর তাঁতঘরের পুরস্কারের নকশা, সবেতেই পয়েন্ট।',
  },
  {
    title: 'মাকু চালাও',
    text: `চাকায় আটটা ঘর, প্রতিটায় দুটো করে টুকরো। নিজের দানে মাকু ঘড়ির কাঁটার দিকে এগিয়ে দাও: <b>${FREE_STEPS} ঘর পর্যন্ত বিনা খরচে</b>, তার পরে প্রতি ঘরে <b>1 রেশম</b>।`,
  },
  {
    title: 'দুটোই নাও, দুটোই বোনো',
    text: 'মাকু যেখানে থামে, সেখানকার <b>দুটো টুকরোই</b> নাও, আর কাপড়ের যেকোনো ফাঁকা ঘরে বুনে দাও। টুকরো ছোঁও, তারপর ঘর ছোঁও; \'বোনো\' টেপার আগে পর্যন্ত ফেরানো যায়। <b>একবার বোনা টুকরো আর সরে না।</b>',
  },
  {
    title: 'রেশম',
    text: `শুরুতে হাতে ${START_SILK} রেশম; পরের আসনগুলো একটু বেশি পায়। প্রতিটা সারি বা কলাম পুরো করলে <b>1 রেশম</b>। ভালো ঘরে পৌঁছতে খরচ করো, নয়তো জমিয়ে রাখো: খেলার শেষে প্রতিটা রেশম <b>1 পয়েন্ট</b>।`,
  },
  {
    title: 'সারি আর কলাম',
    text: `<b>একই রঙের</b> পুরো সারি বা কলামে <b>${COLOUR_LINE}</b>। <b>চারটে আলাদা নকশার</b> পুরো সারি বা কলামে <b>${MOTIF_LINE}</b>। একটা সারি দুটোই পেতে পারে।`,
  },
  {
    title: 'পাশাপাশি মিল',
    text: `<b>পাশাপাশি</b> (আড়াআড়ি বা ওপর-নিচে) দুটো টুকরোর <b>নকশা এক</b> হলে ${PAIR} পয়েন্ট। এখানে রং ধরা হয় না।`,
  },
  {
    title: 'তাঁতঘরের নকশা',
    text: `প্রতি খেলায় তাঁতঘরের তিনটে নকশা খোলা থাকে। যে <b>প্রথম</b> কোনোটা পুরো করে, সে পায় <b>${FIRST}</b>; পরে যারা করে, তারা ${LATER}।`,
  },
  {
    title: 'কাপড়ের বিচার',
    text: `${REFILL_AT}টে ঘর ফাঁকা হলে চাকা আবার ভরে ওঠে। কারও কাপড় ভরে গেলে দফাটা শেষ অবধি চলে, যাতে সবাই সমান টুকরো বোনে; তারপর বিচার। যার পয়েন্ট সবচেয়ে বেশি, জিত তার।`,
  },
];

const CAPS_BN = {
  'Thread tiles': 'সুতোর টুকরো',
  'Your cloth': 'তোমার কাপড়',
  'Shuttle': 'মাকু',
  'free': 'বিনা খরচে',
  '1 silk': '1 রেশম',
  'From the wheel': 'চাকা থেকে',
  'Into empty cells': 'ফাঁকা ঘরে',
  'A row finished': 'একটা সারি পুরো',
  'Silk': 'রেশম',
  '1 point': '1 পয়েন্ট',
  'if unspent': 'খরচ না করলে',
  [`One colour ${COLOUR_LINE} + four motifs ${MOTIF_LINE} = ${COLOUR_LINE + MOTIF_LINE}`]: `এক রং ${COLOUR_LINE} + চার নকশা ${MOTIF_LINE} = ${COLOUR_LINE + MOTIF_LINE}`,
  [`Four motifs: ${MOTIF_LINE}`]: `চার নকশা: ${MOTIF_LINE}`,
  [`Two stars: +${PAIR}`]: `দুটো তারা: +${PAIR}`,
  'Wave and leaf: 0': 'ঢেউ আর পাতা: 0',
  [pat.name]: 'চার কোণের গিঁট',
  'First': 'প্রথম',
  'Later': 'পরে',
  'Cloth full': 'কাপড় ভরা',
  'Round plays out': 'দফা শেষ অবধি',
  'Most points wins': 'বেশি পয়েন্টে জিত',
};

/** The slides in a table's look: the Bangla look shows Bengali slides and captions (drawings unchanged). */
export function skinned(skin) {
  if (skin === 'desi') { const sw = swapper(DESI); return slides.map(sl => ({ ...sl, title: sw(sl.title), text: sw(sl.text), art: typeof sl.art === 'string' ? sl.art.replace(/>([^<>]+)</g, (m, t) => (t.trim() ? `>${sw(t)}<` : m)) : sl.art })); }
  if (skin !== 'bangla' || wantsEnglish()) return slides;
  const capBn = s => s.replace(/>([^<>]+)</g, (m, t) => (CAPS_BN[t.trim()] ? `>${CAPS_BN[t.trim()]}<` : m));
  return slides.map((sl, i) => ({ ...sl, ...SLIDES_BN[i], art: typeof sl.art === 'string' ? capBn(sl.art) : sl.art }));
}
