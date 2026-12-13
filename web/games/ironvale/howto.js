// Illustrated How to play slides for Ironvale (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). The pictures are small made-up stretches of the Vale.
import { TILES, ROMAN, LOAN, LOAN_INCOME, CANAL_COST, RAIL_COST, FIRST_SALE_BONUS, PORT_LINK } from './engine.js?v=mxm01uc5';
import { ICONS, PCOL } from './view.js?v=mxm01uc5';

/** Inline copy of an icon from the board's sprite, so each picture stands on its own. */
const glyph = name => (ICONS.match(new RegExp(`id="iv-i-${name}" viewBox="0 0 24 24">([\\s\\S]*?)</symbol>`)) || [, ''])[1];
const icon = (name, x, y, size, fill) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" style="fill:${fill}">${glyph(name)}</svg>`;
const OWN = PCOL[0], RIVAL = PCOL[1];

/** A tile on the little map: [type, level, colour, flipped]. */
function tile(x, y, [type, lvl, col, flipped]) {
  return `<rect x="${x}" y="${y}" width="34" height="34" rx="6" style="fill:${flipped ? col : 'var(--panel,#fff)'};stroke:${col}" stroke-width="2.5"/>
    ${icon(type, x + 6, y + 3, 22, flipped ? '#fff' : col)}<text x="${x + 17}" y="${y + 32}" text-anchor="middle" font-size="9.5" font-weight="800" style="fill:${flipped ? '#fff' : col}">${ROMAN[lvl]}</text>`;
}
const empty = (x, y, type) => `<rect x="${x}" y="${y}" width="34" height="34" rx="6" style="fill:var(--panel,#fff);stroke:var(--muted)" stroke-width="1.5" stroke-dasharray="3 3"/>${icon(type, x + 8, y + 8, 18, 'var(--muted)')}`;
/** Little map: towns {x, y, name, slots:[tile|type]}, ports {x, y, name}, links [[x1,y1,x2,y2,colour,value]], routes (unbuilt). */
function map({ towns = [], ports = [], links = [], routes = [], h = 170 } = {}) {
  let s = `<svg class="ht-map" viewBox="0 0 435 ${h}" xmlns="http://www.w3.org/2000/svg"><rect width="435" height="${h}" rx="10" style="fill:var(--map,#EFE6D3)"/>`;
  routes.forEach(([a, b, c, d, glow]) => { s += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" style="stroke:${glow ? 'var(--accent)' : 'var(--muted)'}" stroke-width="${glow ? 5 : 3}" stroke-dasharray="${glow ? '10 6' : '2 7'}" stroke-linecap="round"/>`; });
  links.forEach(([a, b, c, d, col, v]) => {
    s += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" style="stroke:${col}" stroke-width="8" stroke-linecap="round"/>`;
    if (v !== undefined) s += `<circle cx="${(a + c) / 2}" cy="${(b + d) / 2}" r="11" style="fill:var(--panel,#fff);stroke:${col}" stroke-width="2.5"/><text x="${(a + c) / 2}" y="${(b + d) / 2 + 4.5}" text-anchor="middle" font-size="12" font-weight="800" style="fill:var(--ink)">${v}</text>`;
  });
  towns.forEach(({ x, y, name, slots }) => {
    const w = slots.length * 38 - 4;
    s += `<rect x="${x - w / 2 - 7}" y="${y - 30}" width="${w + 14}" height="72" rx="10" style="fill:var(--panel,#fff);stroke:var(--line)" stroke-width="1.5"/>
      <text x="${x}" y="${y - 12}" text-anchor="middle" font-size="13" font-weight="700" style="fill:var(--ink)">${name}</text>`;
    slots.forEach((t, i) => { const sx = x - w / 2 + i * 38; s += Array.isArray(t) ? tile(sx, y - 4, t) : empty(sx, y - 4, t); });
  });
  ports.forEach(({ x, y, name }) => { s += `<circle cx="${x}" cy="${y}" r="22" style="fill:var(--panel,#fff);stroke:var(--accent)" stroke-width="3"/>${icon('port', x - 12, y - 12, 24, 'var(--accent)')}<text x="${x}" y="${y + 38}" text-anchor="middle" font-size="12" font-weight="700" style="fill:var(--ink)">${name}</text>`; });
  return s + '</svg>';
}
const badge = (t, c = 'var(--accent)', big = '') => `<span class="ht-badge ${big}" style="--c:${c}">${t}</span>`;

export const slides = [
  {
    page: '#how + p',
    sel: '#pf-game [data-r="status"]', up: '.iv-pane',
    title: 'Two ages of industry',
    text: 'Ironvale is played over the <b>canal age</b> and then the <b>rail age</b>. Each round, everyone takes <b>2 actions</b> (just 1 in the first round). Whoever spent least goes first next round. Most points after both ages wins.',
    art: `<div class="ht-row">${badge('Canal age', 'var(--accent)', 'big')}<span class="ht-op">→</span>${badge('Rail age', 'var(--accent)', 'big')}<span class="ht-op">→</span>${badge('Most points wins', 'var(--gold,#B8860B)')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(1)',
    sel: '#pf-game .iv-mapwrap',
    title: 'Build industries',
    text: 'Pay to build your next industry tile in a town with a matching spot. After your first one, build only in <b>your network</b>: towns with your industries or links. Always use your lowest level of a type first.',
    art: map({ towns: [{ x: 120, y: 80, name: 'Lowmoor', slots: [['coal', 0, OWN], 'pottery'] }, { x: 315, y: 80, name: 'Marrow', slots: [['mill', 0, RIVAL], 'mill', 'coal'] }], links: [[160, 90, 260, 90, OWN]] }),
  },
  {
    page: '#how ~ ol > li:nth-child(2)',
    sel: '#pf-game [data-r="markets"]', up: '.iv-pane',
    title: 'Coal travels, iron doesn’t need to',
    text: 'Coal must reach a build along built links (anyone’s), from the nearest colliery or the market via a port. Iron can come from any ironworks, or the market. Prices rise as the market empties.',
    art: map({ towns: [{ x: 95, y: 80, name: 'Lowmoor', slots: [['coal', 0, RIVAL]] }, { x: 230, y: 80, name: 'Marrow', slots: ['pottery'] }], ports: [{ x: 375, y: 70, name: 'Saltquay' }], links: [[115, 90, 210, 90, RIVAL], [252, 90, 355, 72, OWN]] })
      + `<div class="ht-row">${badge('Coal: by link only', 'var(--coal,#2E2A28)')}${badge('Iron: from anywhere', 'var(--iron,#7C8A96)')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(2)',
    sel: '#pf-game [data-r="stacks"]', up: '.iv-pane',
    title: 'Use it up to score it',
    text: 'Collieries and ironworks hold cubes. When the <b>last cube</b> is used (by anyone), the tile flips and scores for its owner, and raises their income. New ironworks, and collieries linked to a port, sell cubes to the market for cash.',
    art: `<div class="ht-row"><div class="ht-col">${map({ towns: [{ x: 60, y: 45, name: '2 left', slots: [['iron', 0, OWN]] }], h: 90 }).replace('viewBox="0 0 435 90"', 'viewBox="0 0 120 90" style="max-width:120px"')}</div><span class="ht-op">→</span>
      <div class="ht-col">${map({ towns: [{ x: 60, y: 45, name: 'Scored', slots: [['iron', 0, OWN, true]] }], h: 90 }).replace('viewBox="0 0 435 90"', 'viewBox="0 0 120 90" style="max-width:120px"')}</div>${badge(`+${TILES.iron[0].inc} income`, 'var(--gold,#B8860B)')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(3)',
    sel: '#pf-game .iv-mapwrap',
    title: 'Link the towns',
    text: `A <b>canal</b> costs £${CANAL_COST}. In the rail age a <b>railway</b> costs £${RAIL_COST} and 1 coal. Links grow your network, carry coal, and connect mills and potteries to the ports.`,
    art: map({ towns: [{ x: 95, y: 80, name: 'Granby', slots: [['mill', 0, OWN]] }, { x: 250, y: 80, name: 'Hollins', slots: ['coal', 'pottery'] }], ports: [{ x: 390, y: 70, name: 'Port' }], links: [[115, 90, 210, 90, OWN]], routes: [[290, 90, 370, 72, true]] }),
  },
  {
    page: '#how ~ ol > li:nth-child(4)',
    sel: '#pf-game [data-r="markets"]', up: '.iv-pane',
    title: 'Sell to the ports',
    text: `Mills and potteries score when you <b>sell</b> them to a linked port that wants their goods. Each port buys a few each age, and the first sale at each port each age earns <b>£${FIRST_SALE_BONUS}</b>.`,
    art: map({ towns: [{ x: 120, y: 80, name: 'Granby', slots: [['mill', 1, OWN, true]] }], ports: [{ x: 330, y: 70, name: 'Westmouth' }], links: [[140, 90, 310, 72, OWN]] })
      + `<div class="ht-row">${badge('Cloth sold', OWN)}${badge(`+£${FIRST_SALE_BONUS} first sale`, 'var(--gold,#B8860B)')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(5)',
    sel: '#pf-game [data-r="players"]', up: '.iv-pane',
    title: 'Income and loans',
    text: `Everyone collects their <b>income</b> at the end of each round. Short of money? Take a <b>loan</b>: £${LOAN} now, but income drops by ${LOAN_INCOME} for good.`,
    art: `<div class="ht-row">${badge(`Loan +£${LOAN}`, 'var(--accent)', 'big')}<span class="ht-op">→</span>${badge(`income −${LOAN_INCOME}`, 'var(--danger,#C2412D)')}</div>`,
  },
  {
    page: '#how ~ ol + p',
    sel: '#pf-game .iv-mapwrap',
    title: 'Scoring each age',
    text: `At the end of each age, flipped industries score their points. Each link scores the <b>link values</b> of flipped industries at both ends (ports add ${PORT_LINK}). Then canals and level I industries are cleared for the rail age.`,
    art: map({ towns: [{ x: 95, y: 80, name: 'Granby', slots: [['mill', 0, OWN, true], ['coal', 0, RIVAL, true]] }], ports: [{ x: 360, y: 70, name: 'Port' }], links: [[135, 90, 340, 72, OWN, TILES.mill[0].link + TILES.coal[0].link + PORT_LINK]] }),
  },
];

import { DESI } from './desi.js?v=mxm01uc5';
import { BANGLA, TOWN_BN } from './bangla.js?v=mxm01uc5';
import { swapper, wantsEnglish } from '../reword.js?v=mxm01uc5';

// The Bangla look's slides, written in Bengali, in the same order as `slides`.
const SLIDES_BN = [
  {
    title: 'কলকারখানার দুই যুগ',
    text: `${BANGLA.title} খেলা চলে আগে <b>খালের যুগে</b>, তারপর <b>রেলের যুগে</b>। প্রতি দফায় সবাই <b>2টি কাজ</b> করে (প্রথম দফায় শুধু 1টি)। যে সবচেয়ে কম খরচ করে, পরের দফায় প্রথম দান তার। দুই যুগ শেষে যার পয়েন্ট সবচেয়ে বেশি, সে-ই জেতে।`,
  },
  {
    title: 'কারখানা গড়ো',
    text: 'টাকা দিয়ে তোমার পরের কারখানা বসাও এমন শহরে, যেখানে ওই ধরনের জায়গা খালি আছে। প্রথমটার পর শুধু <b>তোমার এলাকায়</b>: যে শহরে তোমার কারখানা বা পথ আছে। প্রতিটি ধরনের সবচেয়ে নিচের স্তর আগে।',
  },
  {
    title: 'কয়লা চলে পথ ধরে, লোহা যেকোনো জায়গায়',
    text: 'কয়লাকে তৈরি পথ (যে কারও) ধরে পৌঁছোতে হয়, কাছের কয়লাখনি থেকে, নয়তো বন্দর হয়ে বাজার থেকে। লোহা আসতে পারে যেকোনো লোহার কারখানা বা বাজার থেকে। বাজার যত খালি হয়, দাম তত চড়ে।',
  },
  {
    title: 'খরচ হলেই পয়েন্ট',
    text: 'কয়লাখনি আর লোহার কারখানায় ঘুঁটি থাকে। <b>শেষ ঘুঁটিটা</b> খরচ হলে (যে-ই খরচ করুক) টালিটা উল্টে যায়: মালিক পয়েন্ট পায়, তার আয়ও বাড়ে। নতুন লোহার কারখানা, আর বন্দরের সঙ্গে যুক্ত নতুন কয়লাখনি, ঘুঁটি বাজারে বেচে নগদ টাকা পায়।',
  },
  {
    title: 'শহর জোড়ো',
    text: `<b>খাল</b> কাটতে ₹${CANAL_COST}। রেলের যুগে <b>রেললাইন</b> পাততে ₹${RAIL_COST} আর 1 কয়লা। পথ তোমার এলাকা বাড়ায়, কয়লা বয়ে আনে, আর চটকল ও চিনেমাটির কারখানাকে বন্দরের সঙ্গে জোড়ে।`,
  },
  {
    title: 'বন্দরে বেচো',
    text: `চটকল আর চিনেমাটির কারখানা পয়েন্ট পায় যখন তুমি সেগুলো পথে-যুক্ত এমন বন্দরে <b>বেচো</b>, যে ওই মাল চায়। প্রতিটি বন্দর প্রতি যুগে অল্প কয়েকটাই কেনে, আর প্রতি যুগে প্রতিটি বন্দরে প্রথম বিক্রিতে বাড়তি <b>₹${FIRST_SALE_BONUS}</b>।`,
  },
  {
    title: 'আয় আর ধার',
    text: `প্রতি দফার শেষে সবাই নিজের <b>আয়</b> পায়। টাকায় টান? <b>ধার</b> নাও: এখনই ₹${LOAN}, কিন্তু আয় চিরকালের মতো ${LOAN_INCOME} কমে যায়।`,
  },
  {
    title: 'প্রতি যুগের হিসেব',
    text: `প্রতি যুগের শেষে উল্টে-যাওয়া কারখানাগুলো পয়েন্ট দেয়। প্রতিটি পথ পায় দুই মাথার উল্টে-যাওয়া কারখানাগুলোর <b>পথ-মূল্য</b> (বন্দর হলে +${PORT_LINK})। তারপর রেলের যুগের জন্য সব খাল আর প্রথম স্তরের কারখানা সরিয়ে ফেলা হয়।`,
  },
];

// Captions inside the slide pictures (town names come from the Bangla map).
const CAPS_BN = {
  ...TOWN_BN,
  'Port': 'বন্দর',
  'Canal age': 'খালের যুগ',
  'Rail age': 'রেলের যুগ',
  'Most points wins': 'সবচেয়ে বেশি পয়েন্টে জিত',
  'Coal: by link only': 'কয়লা: শুধু পথ ধরে',
  'Iron: from anywhere': 'লোহা: যেকোনো জায়গা থেকে',
  '2 left': 'আরও 2টি',
  'Scored': 'পয়েন্ট পেয়েছে',
  [`+${TILES.iron[0].inc} income`]: `আয় +${TILES.iron[0].inc}`,
  'Cloth sold': 'চট বিকোল',
  [`+£${FIRST_SALE_BONUS} first sale`]: `প্রথম বিক্রি +₹${FIRST_SALE_BONUS}`,
  [`Loan +£${LOAN}`]: `ধার +₹${LOAN}`,
  [`income −${LOAN_INCOME}`]: `আয় −${LOAN_INCOME}`,
};

/** The slides in a table's look: Desi rewords titles and text; Bangla shows Bengali slides and captions (drawings unchanged). */
export function skinned(skin) {
  if (skin === 'desi') { const sw = swapper(DESI); return slides.map(sl => ({ ...sl, title: sw(sl.title), text: sw(sl.text) })); }
  if (skin !== 'bangla' || wantsEnglish()) return slides;
  const capBn = s => s.replace(/>([^<>]+)</g, (m, t) => (CAPS_BN[t.trim()] ? `>${CAPS_BN[t.trim()]}<` : m));
  return slides.map((sl, i) => ({ ...sl, ...SLIDES_BN[i], art: typeof sl.art === 'string' ? capBn(sl.art) : sl.art }));
}
