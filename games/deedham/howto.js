// Illustrated How to play slides for Deedham (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Each look has its own titles and texts; the pictures
// are drawn by the board itself.
import { DEEDS, SPACES, GROUPS, ROUNDS, QUICK_ROUNDS, WAGE, START, FIRST, OFFERS, TOP, LOAN } from './engine.js?v=my18135g';
import { skinOf, spaceHTML, icon, die } from './view.js?v=my18135g';
import { wantsEnglish } from '../reword.js?v=my18135g';

const row = (inner, gap = 10) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const badge = t => `<span class="ht-badge">${t}</span>`, op = t => `<span class="ht-op">${t}</span>`;
const big = (g, n = 38) => `<span style="display:inline-flex;font-size:${n}px">${icon(g)}</span>`;
const dice = (a, b) => `<span style="display:inline-flex;gap:5px">${die(a)}${die(b)}</span>`;
const coins = t => badge(`${icon('coin')} ${t}`);

/** Some spaces of a small made-up town. own: { deed: seat }, floors: { deed: n }, at: where the players stand. */
function pic(S, spaces, { own = {}, floors = {}, pledged = [], at = [] } = {}) {
  const v = { owner: DEEDS.map((_, d) => own[d] ?? null), floors: DEEDS.map((_, d) => floors[d] || 0), pledged: DEEDS.map((_, d) => pledged.includes(d)), players: [0, 1].map(k => ({ at: at[k] ?? -1 })) };
  return `<span class="dd-pic">${spaces.map(i => spaceHTML(v, i, { S, names: ['A', 'B'], still: true, you: -1 })).join('')}</span>`;
}
const street = g => GROUPS[g].deeds.map(d => DEEDS[d].at);

// Titles and texts per look, in the same order as the pictures.
const WORDS = {
  '': [
    ['The richest neighbour', `When the rounds run out, whoever is worth the most wins: coins, deeds at their price and floors at what they cost. Four players play ${ROUNDS[4]} rounds, ${QUICK_ROUNDS[4]} in a quick game. Everyone starts with ${START} coins’ worth, ${FIRST} streets included.`],
    ['Roll and walk', `First do your business, then roll. Whatever waits where you land happens at once, and the turn passes on. Passing the Market Cross pays ${WAGE} coins.`],
    ['Buy it or bid for it', 'Nobody owns it? Pay the price, or send it to auction. Then everyone makes one secret bid at the same time, and the highest wins and pays.'],
    ['Rent', 'On somebody else’s street you pay rent, straight away. The number on the space is what it costs now, and the letter shows whose it is.'],
    ['Complete a district, build up', `Streets with the same picture are one district. Own them all and the rent doubles, and you can add up to ${TOP} floors to each, evenly.`],
    ['Trade for the last piece', `Before you roll, offer deeds and coins, up to ${OFFERS} times a turn. The owner says yes, no, or makes a counter-offer.`],
    ['Short of coins?', `Sell floors or pledge deeds for half. If that isn’t enough, everything goes to whoever you owe and you start afresh with ${LOAN} coins on loan. Nobody is ever out.`],
  ],
  desi: [
    ['Sabse ameer kaun', `Round khatam hone pe jiski daulat sabse zyada, uski jeet: sikke, kaagaz apne daam pe, manzil apni laagat pe. Chaar players mein ${ROUNDS[4]} round, quick game mein ${QUICK_ROUNDS[4]}. Shuru mein sabke paas ${START} sikkon ka maal, ${FIRST} galiyan milake.`],
    ['Paase phenko, chalo', `Pehle apna kaam nipta lo, phir paase phenko. Jahan ruke, wahan ka kaam turant hota hai aur baari aage badhti hai. Bada Chowk paar karne pe ${WAGE} sikke.`],
    ['Khareedo ya boli lagao', 'Kisi ka nahi hai? Daam deke le lo, ya neelami karwao. Neelami mein sab ek saath chhupi boli lagate hain, aur sabse badi boli jeetti hai.'],
    ['Kiraya', 'Kisi aur ki gali mein ruke toh kiraya turant. Ghar pe likha number abhi ka kiraya hai, aur akshar batata hai maalik kaun.'],
    ['Mohalla poora, manzil chalu', `Ek jaisi tasveer wali galiyan ek mohalla hain. Saari tumhari ho gayin toh kiraya dugna, aur har gali pe ${TOP} manzil tak, barabar badhate hue.`],
    ['Aakhri gali ka sauda', `Paase phenkne se pehle kaagaz aur sikkon ka sauda rakho, ek baari mein ${OFFERS} baar tak. Maalik haan bole, na bole, ya apni shart rakhe.`],
    ['Sikke kam pad gaye?', `Aadhe daam pe manzil becho ya kaagaz girvi rakho. Phir bhi na ho toh sab kuch use, jiska dena tha, aur tumhari nayi shuruaat ${LOAN} sikke udhaar se. Bahar koi nahi hota.`],
  ],
  bangla: [
    ['সবচেয়ে বড়লোক কে?', `রাউন্ড ফুরোলে যার সম্পত্তি সবচেয়ে বেশি, সে জেতে: মোহর, দলিলের দাম আর তলা তোলার খরচ মিলিয়ে। চারজনে ${ROUNDS[4]} রাউন্ড, ঝটপট খেলায় ${QUICK_ROUNDS[4]}। শুরুতে সবার ${START} মোহরের সম্পত্তি, ${FIRST}টা গলি সমেত।`],
    ['ছক্কা চেলে হাঁটো', `আগে নিজের কাজ সেরে নাও, তারপর ছক্কা চালো। যেখানে থামলে, সেখানকার কাজ সঙ্গে সঙ্গে হয়, আর দান এগোয়। চৌমাথা পেরোলে ${WAGE} মোহর।`],
    ['কেনো, নয়তো দর দাও', 'কারও নয়? দাম দিয়ে নিয়ে নাও, নয়তো নিলামে তোলো। নিলামে সবাই একসঙ্গে গোপন দর দেয়, সবচেয়ে বড় দর জেতে।'],
    ['ভাড়া', 'অন্যের গলিতে থামলে তক্ষুনি ভাড়া। ঘরের সংখ্যাটা এখনকার ভাড়া, আর অক্ষরটা বলে দেয় মালিক কে।'],
    ['গোটা পাড়া, উঁচু বাড়ি', `একই ছবির গলিগুলো মিলে একটা পাড়া। সবকটা তোমার হলে ভাড়া দ্বিগুণ, আর প্রতিটা গলিতে ${TOP} তলা পর্যন্ত তোলা যায়, সমান তালে।`],
    ['শেষ গলিটার জন্য', `ছক্কা চালার আগে দলিল আর মোহরের প্রস্তাব দাও, এক দানে ${OFFERS} বার পর্যন্ত। মালিক রাজি হয়, না বলে, নয়তো পাল্টা প্রস্তাব দেয়।`],
    ['মোহর কম পড়ল?', `আধা দামে তলা বেচো, নয়তো দলিল বন্ধক রাখো। তাতেও না হলে সব যায় পাওনাদারের কাছে, আর তুমি ${LOAN} মোহর ধার নিয়ে নতুন করে শুরু করো। কেউ বাদ পড়ে না।`],
  ],
};

function build(skin) {
  const look = skin === 'desi' || skin === 'bangla' ? skin : '';
  const S = skinOf(look), T = WORDS[look], loom = street(3), D = loom.map(i => SPACES[i].d), pots = street(1), P = pots.map(i => SPACES[i].d);
  const arts = [
    row(`${col(big('coin', 44), S.money)}${op('+')}${pic(S, [P.length ? pots[0] : 1], { own: { [P[0]]: 0 } })}${op('+')}${col(big('build', 44), S.floors(1))}`),
    row(`${dice(2, 3)}${op('→')}${pic(S, [0, 1, 2], { at: [2, 0] })}`),
    row(`${pic(S, [pots[1]], { at: [pots[1]] })}<div class="ht-col">${coins('A 11')}${coins('B 14 ✓')}</div>`),
    row(`${pic(S, [pots[0], pots[1]], { own: { [P[0]]: 1, [P[1]]: 1 }, at: [pots[1]] })}${op('→')}${coins('A → B')}`),
    pic(S, loom, { own: Object.fromEntries(D.map(d => [d, 0])), floors: { [D[0]]: 2, [D[1]]: 1, [D[2]]: 1 } }),
    row(`${pic(S, [pots[0]], { own: { [P[0]]: 0 } })}<div class="ht-col">${big('trade', 34)}${coins('+12')}</div>${pic(S, [loom[2]], { own: { [D[2]]: 1 } })}`),
    row(`${pic(S, [pots[2]], { own: { [P[2]]: 0 }, pledged: [P[2]] })}${op('→')}${coins(`+${DEEDS[P[2]].pledge}`)}`),
  ];
  const where = ['status', 'town', 'mid', 'town', 'mine', 'mine', 'players'];
  return arts.map((art, i) => ({ title: T[i][0], text: T[i][1], art, sel: `#pf-game [data-r="${where[i]}"]`, up: '.dd-pane', page: `#how ~ ol > li:nth-child(${i + 1})` }));
}

/** The slides in a table's look ('' classic, 'desi' Nukkad, 'bangla' পাড়া): same rules, that look's words. */
export const skinned = skin => build(skin === 'bangla' && wantsEnglish() ? '' : skin);
export const slides = build('');
