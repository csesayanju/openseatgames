// Illustrated How to play slides for Farholm (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Each look has its own titles and texts; the pictures
// are drawn by the board itself.
import { HEXES, VERTS, EDGES, COST, WIN, QUICK_WIN, RATE, HARBOUR_RATE, GOOD_RATE, HAND_SAFE, OFFERS, ROAD_MIN, GUARD_MIN, TITLE_POINTS } from './engine.js?v=my0fr5jo';
import { skinOf, islandSVG, costChips, die } from './view.js?v=my0fr5jo';
import { wantsEnglish } from '../reword.js?v=my0fr5jo';

const row = (inner, gap = 10) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const ico = (g, n = 30) => `<svg class="ico" aria-hidden="true" style="width:${n}px;height:${n}px"><use href="#fh-i-${g}"/></svg>`;
const badge = t => `<span class="ht-badge">${t}</span>`, op = t => `<span class="ht-op">${t}</span>`;
const goods = o => `<span style="display:inline-flex;font-size:26px">${costChips(o)}</span>`;
const dice = (a, b) => `<span style="display:inline-flex;gap:5px">${die(a)}${die(b)}</span>`;

// A small island for the pictures: the middle hexes, with the corners of the centre hex to build on.
const MID = 9, LAND = ['stone', 'fish', 'wood', 'grain', 'turf', 'fish', 'wood', 'stone', 'fish', 'grain', 'wood', 'turf', 'turf', 'stone', 'wood', 'grain', 'fish', 'grain', 'bare'];
const NUM = [5, 9, 4, 10, 6, 11, 3, 8, 5, 8, 4, 10, 3, 9, 6, 2, 11, 12, 0];
const C = HEXES[MID].v, between = (a, b) => EDGES.findIndex(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
/** homes: [[corner 0-5 of the centre hex, seat, 1 | 2]]; roads: [[corner, next corner, seat]]. */
function pic({ homes = [], roads = [], gale = -1, port = false, paid = 0, width = 180, spots = [] }) {
  const v = { land: LAND, num: NUM, gale, harbours: port ? [{ e: between(...PORT), k: 'any' }] : [], corners: VERTS.map(() => null), roads: EDGES.map(() => null), players: [{}, {}] };
  for (const [c, p, k] of homes) v.corners[port ? PORT[c] : C[c]] = [p, k];
  for (const [a, b, p] of roads) v.roads[between(C[a], C[b])] = p;
  const h = HEXES[port ? 0 : MID], x = h.x * 43.3, y = h.y * 25;
  return `<span style="display:block;width:${width}px">${islandSVG(v, { still: true, names: ['A', 'B'], paid, tv: spots.map(c => C[c]), box: `${(x - 96).toFixed(0)} ${(y - 78).toFixed(0)} 192 156` })}</span>`;
}
const PORT = (() => { const e = EDGES.find(x => x.h.length === 1 && x.h[0] === 0); return [e.a, e.b]; })();

// Titles and texts per look, in the same order as the pictures.
const WORDS = {
  '': [
    [`First to ${WIN} points`, `A village is worth 1 point and a town 2. Reach ${WIN} on your own turn and you win at once. A quick game goes to ${QUICK_WIN}.`],
    ['Two villages to begin', 'Take turns placing a village and a road, then once more in the opposite order. Your second village gives you a card from each hex around it. Buildings are always at least two edges apart.'],
    ['Roll and collect', 'Every hex with the number you rolled pays the buildings on its corners, whoever rolled: 1 card for a village, 2 for a town. Dark plates, 6 and 8, come up most.'],
    ['Build', 'Tap a thing to build, then a place on the island, then tap again to confirm. Roads lead to new corners, and a town replaces a village.'],
    ['Trade with everyone', `On your turn, offer goods to the whole table, up to ${OFFERS} times. Everyone answers at once: yes, no, or a counter-offer. You choose whom to trade with.`],
    ['The bank and the harbours', `The bank takes ${RATE} of one good for any 1 card. A building at a harbour makes it ${HARBOUR_RATE}, or ${GOOD_RATE} for the good on the harbour’s sign. With two players everyone starts at ${HARBOUR_RATE}.`],
    ['A 7 brings the gale', `Anyone with more than ${HAND_SAFE} cards loses half. Then the roller moves the gale to a hex, which pays nothing while it is there, and takes a card from a player beside it.`],
    ['Cards and titles', `Action cards move the gale, build roads or bring goods. The longest road, of ${ROAD_MIN} or more, and the biggest watch, of ${GUARD_MIN} or more, are worth ${TITLE_POINTS} points each.`],
  ],
  desi: [
    [`Pehle ${WIN} points, uski jeet`, `Gaon ka 1 point, shehar ke 2. Apni baari mein ${WIN} tak pahunche, aur game wahin khatam. Quick game ${QUICK_WIN} ka hai.`],
    ['Shuruaat do gaon se', 'Sab baari-baari ek gaon aur ek sadak rakhte hain, phir ulte kram mein dobara. Doosra gaon apne aas-paas ke har tile se ek card laata hai. Do gaon ke beech do kinaron ka faasla zaroori.'],
    ['Paase phenko, maal lo', 'Paasa kisi ka bhi ho, us number ke tile se sabko milta hai: gaon ko 1 card, shehar ko 2. Gehre rang wale 6 aur 8 sabse zyada aate hain.'],
    ['Ab banao', 'Pehle cheez dabao, phir taapu pe jagah, phir wahi jagah dobara, bas pakka. Sadak naye kone tak le jaati hai, aur gaon hi aage chalke shehar banta hai.'],
    ['Sabse len-den', `Apni baari mein poori table ke saamne sauda rakho, ${OFFERS} baar tak. Sab ek saath jawab dete hain: haan, na, ya apni shart. Kisse sauda karna hai, tum chuno.`],
    ['Bank aur bandargah', `Bank ${RATE} ek jaise card leke 1 deta hai. Bandargah pe gaon ho toh ${HARBOUR_RATE}, aur jis cheez ka nishaan laga hai uske liye ${GOOD_RATE}. Do hi players hon toh shuru se sabke liye ${HARBOUR_RATE}.`],
    ['7 aaya, toofan aaya', `${HAND_SAFE} se zyada card wale aadhe card dete hain. Phir paasa phenkne wala toofan ko ek tile pe bhejta hai: wahan se kisi ko kuch nahi milta, aur wahan ke ek player ka ek card uska.`],
    ['Khaas card aur khitaab', `Khaas card toofan hataate hain, sadak banaate hain, maal dilaate hain. Sabse lambi sadak (${ROAD_MIN} se) aur sabse bada pehra (${GUARD_MIN} se), dono ke ${TITLE_POINTS}-${TITLE_POINTS} points.`],
  ],
  bangla: [
    [`আগে ${WIN} পয়েন্ট যার, জিত তার`, `একটা গ্রামে 1 পয়েন্ট, গঞ্জে 2। নিজের দানে ${WIN} ছুঁলেই জিত, সঙ্গে সঙ্গে। ঝটপট খেলা ${QUICK_WIN} পয়েন্টের।`],
    ['শুরু দুটো গ্রাম দিয়ে', 'সবাই এক এক করে একটা গ্রাম আর একটা রাস্তা বসায়, তারপর উল্টো ক্রমে আর একবার। দ্বিতীয় গ্রামটা আশপাশের প্রতিটা খোপ থেকে একটা করে তাস আনে। দুটো বসতির মাঝে অন্তত দুটো ধারের ফাঁক চাই।'],
    ['ছক্কা চালো, জিনিস নাও', 'ছক্কা যারই হোক, সেই সংখ্যার খোপ থেকে সবাই পায়: গ্রামে 1টা তাস, গঞ্জে 2টো। গাঢ় রঙের 6 আর 8 পড়ে সবচেয়ে বেশি।'],
    ['এবার গড়ো', 'কী গড়বে সেটা ছোঁও, তারপর দ্বীপে একটা জায়গা, পাকা করতে আবার সেখানেই। রাস্তা নিয়ে যায় নতুন কোণে, আর গ্রাম বড় হয়ে গঞ্জ হয়।'],
    ['লেনদেন সবার সঙ্গে', `নিজের দানে সবার সামনে প্রস্তাব রাখো, ${OFFERS} বার পর্যন্ত। সবাই একসঙ্গে জবাব দেয়: রাজি, রাজি নয়, নয়তো পাল্টা প্রস্তাব। কার সঙ্গে বদলাবে, সেটা তুমি বাছো।`],
    ['ব্যাংক আর ঘাট', `ব্যাংক একরকম ${RATE}টা তাস নিয়ে 1টা দেয়। ঘাটে বসতি থাকলে ${HARBOUR_RATE}টা, আর ঘাটে যে জিনিসের ছবি, তার জন্য ${GOOD_RATE}টো। দুজনে খেললে শুরু থেকেই সবার জন্য ${HARBOUR_RATE}টা।`],
    ['7 পড়লে ঝড়', `যার হাতে ${HAND_SAFE}টার বেশি তাস, সে অর্ধেক হারায়। তারপর যার ছক্কা, সে ঝড়টাকে একটা খোপে পাঠায়: সেখান থেকে আর কিছু মেলে না, আর সেখানকার একজনের একটা তাস তার।`],
    ['বিশেষ তাস আর খেতাব', `বিশেষ তাসে ঝড় সরে, রাস্তা হয়, জিনিস আসে। সবচেয়ে লম্বা রাস্তা (অন্তত ${ROAD_MIN}) আর সবচেয়ে বড় পাহারা (অন্তত ${GUARD_MIN}), দুটোতেই ${TITLE_POINTS} পয়েন্ট।`],
  ],
};

function build(skin) {
  const look = skin === 'desi' || skin === 'bangla' ? skin : '';
  const S = skinOf(look), T = WORDS[look];
  const arts = [
    row(`${col(ico('village', 44), `${S.build.village} +1`)}${col(ico('town', 48), `${S.build.town} +2`)}${col(ico('mark', 40), `${S.card.mark} +1`)}`, 24),
    pic({ homes: [[0, 0, 1], [3, 1, 1]], roads: [[0, 1, 0], [3, 4, 1]], spots: [] }),
    row(`${dice(3, 5)}${op('→')}${pic({ homes: [[0, 0, 1], [2, 1, 2]], roads: [[0, 1, 0], [2, 3, 1]], paid: 8, width: 150 })}<div class="ht-col">${badge('A +1')}${badge('B +2')}</div>`),
    ['road', 'village', 'town', 'card'].map(k => `<div class="ht-row" style="gap:10px;justify-content:flex-start;width:270px">${ico(k, 24)}<b style="min-width:96px;text-align:left">${S.build[k]}</b>${goods(COST[k])}</div>`).join(''),
    row(`${goods({ wood: 1 })}${op('→')}${goods({ grain: 1 })}<div class="ht-col">${badge(`B: ${S.trades.saidYes}`)}${badge(`C: ${S.trades.saidNo}`)}</div>`, 14),
    row(`${pic({ homes: [[0, 0, 1]], port: true, width: 150 })}<div class="ht-col">${goods({ stone: HARBOUR_RATE })}${op('→')}${goods({ fish: 1 })}</div>`),
    row(`${dice(3, 4)}${op('→')}${pic({ homes: [[0, 1, 1], [2, 0, 1]], roads: [[0, 1, 1], [2, 3, 0]], gale: MID, width: 150 })}`),
    row(`${col(ico('watch', 38), S.card.watch)}${col(ico('road', 38), `${S.longH} +${TITLE_POINTS}`)}${col(ico('watch', 38), `${S.guardH} +${TITLE_POINTS}`)}`, 20),
  ];
  const where = ['status', 'map', 'map', 'hand', 'hand', 'map', 'map', 'players'];
  return arts.map((art, i) => ({ title: T[i][0], text: T[i][1], art, sel: `#pf-game [data-r="${where[i]}"]`, up: '.fh-pane', page: `#how ~ ol > li:nth-child(${i + 1})` }));
}

/** The slides in a table's look ('' classic, 'desi' Konkan, 'bangla' সাগরদ্বীপ): same rules, that look's words. */
export const skinned = skin => build(skin === 'bangla' && wantsEnglish() ? '' : skin);
export const slides = build('');
