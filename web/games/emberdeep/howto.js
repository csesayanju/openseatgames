// Illustrated How to play slides for Emberdeep (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Pictures use the board's own cards and colours.
import { GOAL, CAVE_IN, DEEP, DEEP_BONUS, LANTERNS, TIMBER } from './engine.js?v=my18135g';
import { cardHTML as baseCard, meterHTML, skinOf } from './view.js?v=my18135g';
import { BANGLA } from './bangla.js?v=my18135g';
import { DESI, SLIDES_DESI, CAPS_DESI } from './desi.js?v=my18135g';
import { swapper, wantsEnglish } from '../reword.js?v=my18135g';

const row = (inner, gap = 8) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const cap = t => t[0].toUpperCase() + t.slice(1);

/** The slides in a table's look ('' classic, 'desi' Golconda, 'bangla' Raniganj): same rules, that look's words. */
export function skinned(skin) {
  if (skin !== 'bangla' && skin !== 'desi') return build(skin);
  if (skin === 'bangla' && wantsEnglish()) return build('');
  // Bangla or Desi: that look's titles and texts, and the pictures' captions and labels reworded
  const [LOOK, SL, CAPS] = skin === 'desi' ? [DESI, SLIDES_DESI, CAPS_DESI] : [BANGLA, SLIDES_BN, CAPS_BN];
  const sw = swapper({ ...LOOK, exact: [...LOOK.exact, ...Object.entries(CAPS)] });
  const look = html => html.replace(/>([^<>]+)</g, (m, t) => `>${sw(t)}<`).replace(/aria-label="([^"]*)"/g, (m, t) => `aria-label="${sw(t)}"`);
  return build(skin).map((sl, i) => ({ ...sl, ...SL[i], art: typeof sl.art === 'string' ? look(sl.art) : sl.art }));
}

// The Bangla look's slides, written in Bengali, in the same order as build()'s.
const SLIDES_BN = [
  {
    title: `${GOAL} ধন জমাও`,
    text: `সবাই একই খাদে খোঁড়ে। ধন ওপরে তুলে আনলে তবেই জমা হয়। প্রথম যে <b>${GOAL}</b> জমাবে, সেই রাউন্ড শেষ হলেই খেলা শেষ। যার ধন সবচেয়ে বেশি, সে-ই জেতে।`,
  },
  {
    title: 'এক এক করে তাস খোঁড়ো',
    text: `নিজের দানে খাদ থেকে একটা একটা করে তাস ওলটাও। <b>ধন</b> যায় তোমার ঝুড়িতে, দাম 1 থেকে 5। <b>ফাটল</b> সুড়ঙ্গকে দুর্বল করে। <b>শালের খুঁটি</b> সুড়ঙ্গ ঠেকায়, ${TIMBER}টো ফাটল সারিয়ে দেয়।`,
  },
  {
    title: `${CAVE_IN}টে ফাটল মানেই ধস`,
    text: `এক দানে যত ফাটল ওঠে, সব যোগ হয়। <b>${CAVE_IN}</b>টে হলেই সুড়ঙ্গ ধসে পড়ে: এই দানে ঝুড়িতে যা উঠেছিল, সব যায়।`,
  },
  {
    title: 'সময় থাকতে ঝুড়ি তোলো',
    text: 'প্রথম তাসের পর যখন খুশি <b>ঝুড়ি তুলতে</b> পারো: ঝুড়ির ধন জমা হয়, আর পরের জন খুঁড়তে নামে। লোভ করবে, না সামলে খেলবে? অতি লোভে তাঁতি নষ্ট, খেলাটা এই নিয়েই।',
  },
  {
    title: 'লণ্ঠনে উঁকি দাও',
    text: `গোটা খেলায় ${LANTERNS} বার লণ্ঠন জ্বেলে পরের তাসটা ঠিক করার <b>আগেই</b> দেখে নিতে পারো। সেটা শুধু তুমিই দেখবে। ঝুড়ি যখন বাঁচানোর মতো ভারী, তখনকার জন্য রেখে দাও।`,
  },
  {
    title: 'গভীর স্তর',
    text: `সাহস করে নামো: এক দানের <b>${DEEP} নম্বর তাস</b> থেকে প্রতিটা ধনের দাম <b>${DEEP_BONUS} বেশি</b>।`,
  },
  {
    title: 'খাদের হিসেব রাখো',
    text: 'খাদের তাস না ফুরোনো পর্যন্ত আর ঘাঁটা হয় না, তাই কী কী বাকি, সবাই ঠিকঠাক দেখতে পায়। পরের তাসে ধসের ভয় কতটা, বোর্ড নিজেই হিসেব করে দেয়।',
  },
];

// Captions inside the Bangla slides' pictures (as build('bangla') writes them) → Bengali.
const CAPS_BN = {
  [`34 banked + 10 in the ${BANGLA.cart}, racing to ${GOAL}`]: `34 জমা + 10 ঝুড়িতে, লক্ষ্য ${GOAL}`,
  'Gem': 'ধন', 'Cracks': 'ফাটল',
  [`${BANGLA.caveIn} ${BANGLA.cart} lost`]: `${BANGLA.caveIn} ঝুড়ি গেল`,
  [`${LANTERNS - 1} left`]: `${LANTERNS - 1}টে বাকি`,
  [`Next card: a ${BANGLA.caveIns[0]}!`]: 'পরের তাসেই ধস!',
  'Bank it safely': 'নিরাপদে জমা করো',
  [`Cards ${DEEP} and 6 glow: 3 + ${DEEP_BONUS} and 4 + ${DEEP_BONUS}`]: `${DEEP} আর 6 নম্বর তাস জ্বলজ্বল করছে: 3 + ${DEEP_BONUS} আর 4 + ${DEEP_BONUS}`,
  '2 cracks so far': 'এ পর্যন্ত 2টো ফাটল',
  [`Next card: 12% ${BANGLA.caveIns[0]}`]: 'পরের তাসে 12% ধসের ভয়',
};

function build(skin) {
  const S = skinOf(skin), cave = S.cave, cart = S.cart, ci = S.caveIns[0], pit = S === skinOf('') ? 'tunnel' : 'pit';
  const cardHTML = (id, o = {}) => baseCard(id, { ...o, S });
  const cards = (ids, o = {}) => ids.map((id, i) => cardHTML(id, { size: 'sm', deep: o.deepFrom && i + 1 >= o.deepFrom && id[0] === 'g' })).join('');
const bar = (v, pend) => `<div class="ed-bar" style="width:min(260px,100%)"><i style="width:${v / GOAL * 100}%"></i>${pend ? `<i class="pend" style="width:${pend / GOAL * 100}%"></i>` : ''}</div>`;
const lamp = n => `<span class="ed-lamps" style="margin:0">${Array.from({ length: LANTERNS }, (_, i) => `<span class="${i < n ? '' : 'out'}"><svg class="ico"><use href="#ed-i-lantern"/></svg></span>`).join('')}</span>`;

  return [
  {
    page: '#how + p',
    sel: '#pf-game [data-r="players"]', up: '.ed-pane',
    title: `Bank ${GOAL} gems`,
    text: `Everyone digs into ${cave === 'the cave' ? 'the same cave' : 'the same ' + cave.replace('the ', '')}. Bring gems back to the surface to bank them. The first miner to bank <b>${GOAL}</b> ends the game at the end of that round, and the most gems wins.`,
    art: `${row(cards(['g3', 'g5', 'g2']))}<span class="ht-op">↓</span>${col(bar(34, 10), `34 banked + 10 in the ${cart}, racing to ${GOAL}`)}`,
  },
  {
    page: '#how ~ ol > li:nth-child(1)',
    sel: '#pf-game .ed-mine',
    title: 'Dig, one card at a time',
    text: `On your turn, flip cards from ${cave} one by one. <b>Gems</b> go in your ${cart}, worth 1 to 5. <b>Cracks</b> weaken the ${pit}. <b>${S.timber}</b> shores it up, removing ${TIMBER} cracks.`,
    art: row(`${col(cardHTML('g4'), 'Gem')}${col(cardHTML('c2'), 'Cracks')}${col(cardHTML('t0'), S.timber)}`, 14),
  },
  {
    page: '#how ~ ol > li:nth-child(4)',
    sel: '#pf-game .ed-mine',
    title: `${CAVE_IN} cracks and it's a ${ci}`,
    text: `Cracks add up across your dig. Reach <b>${CAVE_IN}</b> and the ${pit} collapses: everything in your ${cart} this turn is lost.`,
    art: `${row(cards(['g3', 'c1', 'g4', 'c1', 'c2']))}${row(`${meterHTML(4, true)}<span class="ht-badge" style="--c:var(--danger)">${S.caveIn} ${cap(cart)} lost</span>`)}`,
  },
  {
    page: '#how ~ ol > li:nth-child(2)',
    sel: '#pf-game [data-r="status"]', up: '.ed-pane',
    title: 'Haul out in time',
    text: `After your first card you can <b>haul out</b> whenever you like: your ${cart} is banked and the next miner digs. Greedy or safe? That’s the whole game.`,
    art: `${row(`${cards(['g2', 'c2', 'g5'])}${meterHTML(2)}`)}<span class="ht-op">↓</span>${row('<span class="ht-badge big">Haul out · bank 7</span>')}`,
  },
  {
    page: '#how ~ ol > li:nth-child(3)',
    sel: '#pf-game [data-r="status"]', up: '.ed-pane',
    title: `Peek with your ${S.lantern.toLowerCase()}`,
    text: `${LANTERNS} times a game, light your ${S.lantern.toLowerCase()} to see the next card <b>before</b> you decide. Only you see it. Save them for when your ${cart} is worth protecting.`,
    art: row(`${col(lamp(2), `${LANTERNS - 1} left`)}<span class="ht-op">→</span>${col(cardHTML('c3', { ghost: true }), `Next card: a ${ci}!`)}<span class="ht-op">→</span>${col('<span class="ht-badge">Haul out</span>', 'Bank it safely')}`, 12),
  },
  {
    page: '#how ~ ol + p',
    sel: '#pf-game .ed-mine',
    title: S === skinOf('') ? 'The deep seam' : S.deep,
    text: `Brave the depths: from the <b>${DEEP}th card</b> of a dig on, every gem is worth <b>${DEEP_BONUS} more</b>.`,
    art: `${row(cards(['g2', 'c1', 'g1', 't0', 'g3', 'g4'], { deepFrom: DEEP }), 6)}<span class="ht-cap" style="max-width:none">Cards ${DEEP} and 6 glow: 3 + ${DEEP_BONUS} and 4 + ${DEEP_BONUS}</span>`,
  },
  {
    page: '#how ~ ol + p + p',
    sel: '#pf-game [data-r="cave"]', up: '.ed-pane',
    title: `Count ${cave}`,
    text: `${cap(cave)} is only reshuffled when it runs dry, so everyone can see exactly what’s left. The board works out your odds of a ${ci} on the next card.`,
    art: `${row(`${col(cardHTML('c1', { size: 'sm' }), '×2')}${col(cardHTML('c2', { size: 'sm' }), '×1')}${col(cardHTML('c3', { size: 'sm' }), '×0')}${col(cardHTML('t0', { size: 'sm' }), '×2')}`)}
      ${row(`<span class="ht-badge">2 cracks so far</span><span class="ht-op">→</span><span class="ht-badge" style="--c:var(--danger)">Next card: 12% ${ci}</span>`)}`,
  },
  ];
}
export const slides = skinned('');
