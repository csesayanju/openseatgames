// Illustrated How to play slides for Footlight (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Pictures use the board's colours and icon sprites
// (the board, or pagetour.js on the How to play pages, puts them on the page).
import { HAND, MOVE_COST, COMPETE, REWARD_COIN, FREE_CARD_MAX, FAME_GOAL, CARDS, SHOWS } from './engine.js?v=mxr9iqsj';
import { swapper, wantsEnglish } from '../reword.js?v=mxr9iqsj';
import { DESI } from './desi.js?v=mxr9iqsj';

const ico = g => `<svg class="ht-ico"><use href="#fl-i-${g}"/></svg>`;
const tok = (t, n, sm) => `<span class="ht-tok${sm ? ' sm' : ''}" style="--c:var(--${t})">${ico(t)}${n !== undefined ? `<b>${n}</b>` : ''}</span>`;
const coin = (n, lg) => `<span class="ht-coin${lg ? ' lg' : ''}">${n}</span>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const cardPic = (k, extra = '') => { const c = CARDS[k], t = c.dance ? 'dance' : c.music ? 'music' : c.drama ? 'drama' : 'coin';
  return `<div class="ht-card" style="--c:var(--${t})"><div class="cost">${['drama', 'music', 'dance'].filter(x => c[x]).map(x => tok(x, c[x], true)).join('')}${c.coin ? tok('coin', c.coin, true) : ''}</div>${extra}<span class="nm">${c.name}</span></div>`; };
const town = (name, play, need, fame, wag) => `<div class="ht-order" style="min-width:120px"><span class="ht-cap" style="max-width:none">${name}</span><b>${play}</b>
  <div class="ht-row" style="gap:4px">${Object.entries(need).map(([t, n]) => tok(t, n, true)).join('')}<span class="ht-badge" style="--c:var(--gold);padding:2px 8px">${ico('fame')}${fame}</span></div>${wag || ''}</div>`;
const wagon = c => `<span style="color:var(${c});font-size:22px;display:inline-flex">${ico('wagon')}</span>`;
const bells = SHOWS.s0;

export const slides = [
  {
    page: '#how + p',
    sel: '#pf-game [data-r="players"]', up: '.fl-pane',
    title: 'Most fame wins',
    text: `You run a touring theatre company. Your <b>cards are your company</b>: actors, musicians, dancers and helpers. Stage plays in the towns of the circuit to win <b>fame</b>. Most fame at the end of the festival wins.`,
    art: `<div class="ht-row">${col(`<div class="ht-row" style="gap:4px">${cardPic('actor')}${cardPic('fiddler')}</div>`, 'Your company')}<span class="ht-op">→</span>${col(`<span class="ht-badge big" style="--c:var(--gold)">${ico('fame')}${FAME_GOAL}</span>`, 'Fame')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(1)',
    sel: '#pf-game [data-r="status"]', up: '.fl-pane',
    title: 'Play your cards',
    text: `Each turn you hold <b>${HAND} cards</b>. Play them to pool their <b>Drama</b>, <b>Music</b> and <b>Dance</b>, and their <b>coins</b>. Some cards draw more cards or let you retire a weak one.`,
    art: `<div class="ht-row">${cardPic('tragedian')}${cardPic('cornet')}${cardPic('hopeful')}<span class="ht-op">=</span>
      <div class="ht-col" style="gap:4px">${tok('drama', 2)}${tok('music', 2)}${tok('coin', 1)}</div></div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(2)',
    sel: '#pf-game [data-r="map"]', up: '.fl-pane',
    title: 'Drive the circuit',
    text: `Eight towns sit in a ring, each with a play waiting. Your wagon moves <b>one town free</b> each turn; every extra town costs <b>${MOVE_COST} coins</b>.`,
    art: `<div class="ht-row">${col(wagon('--s0'), 'Your wagon')}<span class="ht-op">→</span>${col(`<span class="ht-badge">1 town</span>`, 'Free')}<span class="ht-op">→</span>${col(`<span class="ht-badge">+1 town</span>`, `${MOVE_COST} coins`)}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(3)',
    sel: '#pf-game [data-r="market"]', up: '.fl-pane',
    title: 'Hire new talent',
    text: 'Spend coins on cards from the <b>market</b>. They go to your discard pile and join your hand in later turns, so your company grows stronger as the season goes on.',
    art: `<div class="ht-row">${col(coin(5, true), 'Coins')}<span class="ht-op">→</span>${col(cardPic('leading'), 'Costs 5')}<span class="ht-op">→</span>${col('<span class="ht-badge">Discard pile</span>', 'Drawn later')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(4)',
    sel: '#pf-game [data-r="map"]', up: '.fl-pane',
    title: 'Stage a play',
    text: `If the talent you played meets what the play in <b>your town</b> needs, stage it: take its <b>fame</b> and its reward. A new play goes up there. One play a turn.`,
    art: `<div class="ht-row">${town('Ashcombe', bells.name, bells.need, bells.fame, wagon('--s0'))}<span class="ht-op">→</span>${col(`<span class="ht-badge big" style="--c:var(--gold)">${ico('fame')}+${bells.fame}</span>`, 'Fame')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(5)',
    sel: '#pf-game [data-r="mine"]', up: '.fl-pane',
    title: 'End your turn',
    text: `Everything you played goes to your discard pile and you draw <b>${HAND} new cards</b>. When your deck runs out, your discard pile is shuffled into a new deck, new hires and all.`,
    art: `<div class="ht-row">${col('<span class="ht-badge">Discard pile</span>', 'Shuffle')}<span class="ht-op">→</span>${col('<span class="ht-badge">Deck</span>', `Draw ${HAND}`)}</div>`,
  },
  {
    page: '#how ~ ol + p',
    sel: '#pf-game [data-r="map"]', up: '.fl-pane',
    title: 'Rivals and rewards',
    text: `If a rival's wagon is in your town, staging costs <b>${COMPETE} coin</b> more. Plays may give a reward: <b>+${REWARD_COIN} coins</b>, <b>retire</b> a card, or a <b>free card</b> costing up to ${FREE_CARD_MAX}.`,
    art: `<div class="ht-row">${col(`<div class="ht-row" style="gap:2px">${wagon('--s0')}${wagon('--s1')}</div>`, 'Same town')}<span class="ht-op">→</span>${col(coin('+' + COMPETE, true), 'To stage')}</div>
      <div class="ht-row">${col(coin('+' + REWARD_COIN), 'Coins')}${col(tok('coin', undefined, true).replace('fl-i-coin', 'fl-i-retire'), 'Retire')}${col(tok('coin', undefined, true).replace('fl-i-coin', 'fl-i-gift'), 'Free card')}</div>`,
  },
  {
    page: '#how ~ ol + p + p',
    sel: '#pf-game [data-r="players"]', up: '.fl-pane',
    title: 'The festival ends',
    text: `When the play deck runs out, or someone reaches <b>${FAME_GOAL} fame</b>, the round plays out and the festival ends. Ties go to more plays staged, then fewer cards.`,
    art: `<div class="ht-row"><span class="ht-badge" style="--c:var(--gold)">${ico('fame')}${FAME_GOAL}</span><span class="ht-op">→</span><span class="ht-badge" style="--c:var(--accent)">Last round</span><span class="ht-op">→</span><span class="ht-badge big" style="--c:var(--gold)">Curtain</span></div>`,
  },
];

// The Bangla look's slides, written in Bengali, in the same order as `slides`.
const SLIDES_BN = [
  { title: 'যার খ্যাতি বেশি, জিত তার', text: `তুমি এক যাত্রাদলের অধিকারী। <b>তোমার তাসগুলোই তোমার দল</b>: অভিনেতা, বাজিয়ে, নর্তকী আর সাহায্যকারী। সফরের পথের শহরে শহরে পালা নামিয়ে <b>খ্যাতি</b> কুড়োও। উৎসব শেষে যার খ্যাতি সবচেয়ে বেশি, সে-ই জেতে।` },
  { title: 'তাস খেলো', text: `প্রতি দানে হাতে থাকে <b>${HAND}টি তাস</b>। সেগুলো খেলে তাদের <b>অভিনয়</b>, <b>গান</b>, <b>নাচ</b> আর <b>টাকা</b> জমাও। কোনো কোনো তাস আরও তাস তোলে, কেউ দুর্বল একজনকে বিদায় দেওয়ায়।` },
  { title: 'সফরের পথে গাড়ি', text: `আটটা শহর গোল করে সাজানো, প্রতিটায় একটা পালা অপেক্ষায়। প্রতি দানে তোমার গাড়ি <b>এক শহর বিনা খরচে</b> যায়; তার বেশি প্রতি শহরে <b>${MOVE_COST} টাকা</b>।` },
  { title: 'নতুন শিল্পী নাও', text: 'টাকা দিয়ে <b>শিল্পীর হাট</b> থেকে তাস নাও। সে যায় তোমার বাতিলের গাদায়, পরের দানগুলোতে হাতে আসে। মরসুম যত গড়ায়, দল তত জোরদার হয়।' },
  { title: 'পালা নামাও', text: 'যে তাস খেলেছ তার গুণ <b>তোমার শহরের</b> পালার চাহিদা মেটালে পালা নামাও: <b>খ্যাতি</b> আর পুরস্কার তোমার। সেখানে নতুন পালা ওঠে। এক দানে একটাই পালা।' },
  { title: 'দান শেষ করো', text: `খেলা সব তাস বাতিলের গাদায় যায়, তুমি <b>${HAND}টি নতুন তাস</b> তোলো। গোছা ফুরোলে বাতিলের গাদা ফেটিয়ে নতুন গোছা হয়, নতুন শিল্পীরাও তাতে থাকে।` },
  { title: 'অন্য দল আর পুরস্কার', text: `তোমার শহরে অন্য দলের গাড়ি থাকলে পালা নামাতে আরও <b>${COMPETE} টাকা</b> লাগে। পালার পুরস্কার হতে পারে <b>+${REWARD_COIN} টাকা</b>, একজনকে <b>বিদায়</b>, বা ${FREE_CARD_MAX} টাকা পর্যন্ত দামের একটা তাস <b>বিনা পয়সায়</b>।` },
  { title: 'উৎসব শেষ', text: `পালার গোছা ফুরোলে, বা কারও খ্যাতি <b>${FAME_GOAL}</b> ছুঁলে, সেই দফা শেষ হয়ে উৎসব শেষ। সমান হলে যে বেশি পালা নামিয়েছে, তারপর যার তাস কম, সে জেতে।` },
];
const CAPS_BN = {
  'Your company': 'তোমার দল', Fame: 'খ্যাতি', 'Your wagon': 'তোমার গাড়ি', '1 town': '১ শহর', Free: 'বিনা খরচে', '+1 town': '+১ শহর',
  [`${MOVE_COST} coins`]: `${MOVE_COST} টাকা`, Coins: 'টাকা', 'Costs 5': 'দাম 5', 'Discard pile': 'বাতিলের গাদা', 'Drawn later': 'পরে হাতে আসে',
  Shuffle: 'ফেটাও', Deck: 'গোছা', [`Draw ${HAND}`]: `${HAND}টি তোলো`, 'Same town': 'একই শহরে', 'To stage': 'পালা নামাতে', Retire: 'বিদায়', 'Free card': 'ফ্রি তাস',
  'Last round': 'শেষ দফা', Curtain: 'যবনিকা', Ashcombe: 'চিৎপুর', [bells.name]: 'নিমাই সন্ন্যাস',
  'Jobbing Actor': 'অভিনেতা', Fiddler: 'বেহালাবাদক', Tragedian: 'খলনায়ক', 'Cornet Player': 'ক্ল্যারিওনেট বাজিয়ে', Hopeful: 'শিক্ষানবিশ', 'Leading Lady': 'নায়িকা',
};

/** The slides in a table's look: the Bangla look shows Bengali slides and captions (drawings unchanged). */
export function skinned(skin) {
  if (skin === 'desi') { const sw = swapper(DESI); const capD = s => s.replace(/>([^<>]+)</g, (m, t) => `>${sw(t)}<`); return slides.map(sl => ({ ...sl, title: sw(sl.title), text: sw(sl.text), art: capD(sl.art) })); }
  if (skin !== 'bangla' || wantsEnglish()) return slides;
  const capBn = s => s.replace(/>([^<>]+)</g, (m, t) => (CAPS_BN[t.trim()] ? `>${CAPS_BN[t.trim()]}<` : m));
  return slides.map((sl, i) => ({ ...sl, ...SLIDES_BN[i], art: capBn(sl.art) }));
}
