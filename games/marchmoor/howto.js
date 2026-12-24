// Illustrated How to play slides for Marchmoor (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Each look has its own titles and texts; the pictures
// are drawn by the board itself.
import { REGIONS, PROVINCES, FOLK, LAND, CROWN, ROUNDS, QUICK_ROUNDS, PER_TROOP, MIN_TROOPS, SAME, MIXED, HAND_MAX, BACK_TROOPS } from './engine.js?v=my183q87';
import { skinOf, cardPic, die } from './view.js?v=my183q87';
import { moorSVG } from './draw.js?v=my183q87';
import { wantsEnglish } from '../reword.js?v=my183q87';

const row = (inner, gap = 10) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const badge = t => `<span class="ht-badge">${t}</span>`, op = t => `<span class="ht-op">${t}</span>`;
const dice = (xs, cls) => `<span style="white-space:nowrap">${xs.map(n => die(n, cls)).join('')}</span>`;
const pics = (xs, n = 40) => `<span style="font-size:${n}px;white-space:nowrap">${xs.map(c => cardPic(c)).join('')}</span>`;
const at = name => REGIONS.findIndex(r => r.name === name);
/** A corner of the moor: land { region: [seat, troops] }, everything else of the box belongs to the moorfolk. */
function pic(S, land, box, { sel = -1, to = -1, width = 230, only = null } = {}) {
  const own = Array(LAND).fill(FOLK), n = Array(LAND).fill(2);
  for (const k in land) { own[at(k)] = land[k][0]; n[at(k)] = land[k][1]; }
  return `<span style="display:block;width:${width}px;max-width:100%">${moorSVG({ own, n }, { S, names: ['A', 'B', 'C'], still: true, plain: true, box, sel: sel < 0 ? -1 : at(sel), to: to < 0 ? -1 : at(to), only })}</span>`;
}
const list = (R, and) => { const x = Object.values(R).map(String); return `${x.slice(0, -1).join(', ')} ${and} ${x[x.length - 1]}`; };

// Titles and texts per look, in the same order as the pictures.
const WORDS = {
  '': [
    ['The most points win', `At the start of each turn, from round 2 on, every region you hold is 1 point, and a whole province adds its extra. The game lasts ${list(ROUNDS, 'or')} rounds with 2, 3, 4 or 5 players (${list(QUICK_ROUNDS, 'or')} in a quick game), and then everybody is counted once more.`],
    ['New troops', `You get 1 troop for every ${PER_TROOP} regions, at least ${MIN_TROOPS}, plus the extra of your whole provinces. Tap a region of yours, set how many, and tap again.`],
    ['Attack a neighbour', 'Tap a region that touches yours, or lies across a ferry. Roll once, or roll until it is decided. One troop always stays at home, and nobody climbs the crags.'],
    ['Compare the dice', 'You roll up to 3 dice, the defender up to 2. Highest against highest, then the next two: the lower die loses a troop, and ties go to the defender.'],
    ['Cards for more troops', `Take at least one region in a turn and you get a card. Before placing troops, trade three alike for ${SAME} or one of each for ${MIXED}. A goose goes with anything. With ${HAND_MAX} cards you must trade.`],
    ['One last march', 'At the end of your turn you may move troops once, between two regions joined by your own land. Then the turn is over.'],
    ['Nobody is ever out', `Take a player’s last region and you get their cards. On their next turn they come back with ${BACK_TROOPS} troops, where the fewest troops stand.`],
    ['Winning at once', `Start your turn with ${CROWN} of the ${LAND} regions and the moor is yours, whatever the round. The same goes if nobody else has any land.`],
  ],
  desi: [
    ['Jiske points zyada, uski jeet', `Round 2 se, apni har baari ke shuru mein, har ilaake ka 1 point, aur poore pargane ka extra. 2, 3, 4 ya 5 players mein ${list(ROUNDS, 'ya')} round (quick game mein ${list(QUICK_ROUNDS, 'ya')}). Ant mein sabki ek ginti aur.`],
    ['Naye saathi', `Har ${PER_TROOP} ilaakon pe 1 saathi, kam se kam ${MIN_TROOPS}, aur poore pargane ka extra. Apna ilaaka dabao, kitne utaarne hain chuno, phir se dabao.`],
    ['Padosi pe dhaava', 'Bagal wala ilaaka dabao, ya naav ke raaste us paar wala. Ek baar paasa phenko, ya faisla hone tak. Ek saathi hamesha ghar pe, aur chattaan koi paar nahi karta.'],
    ['Paase milaao', 'Tumhare 3 paase tak, saamne wale ke 2 tak. Bade se bada milaao, phir agle do: chhote wale ka ek saathi gaya. Barabari pe bachaane wala jeeta.'],
    ['Card do, saathi lo', `Baari mein ek bhi ilaaka jeeta toh ek card. Saathi utaarne se pehle teen ek jaise do toh ${SAME} saathi, teeno alag toh ${MIXED}. Mor sabke saath chalta hai. ${HAND_MAX} card pe set dena zaroori.`],
    ['Ek aakhri kooch', 'Baari ke ant mein ek baar saathi bhej sakte ho, apni hi zameen se jude do ilaakon ke beech. Phir baari khatam.'],
    ['Koi baahar nahi hota', `Kisi ka aakhri ilaaka jeeta toh uske card tumhare. Agli baari mein woh ${BACK_TROOPS} saathi leke lautta hai, jahan sabse kam saathi hain.`],
    ['Seedhi jeet', `Baari shuru hote waqt ${LAND} mein se ${CROWN} ilaake tumhare, toh pathaar tumhara, round koi bhi ho. Baaki kisi ke paas zameen na bache, tab bhi.`],
  ],
  bangla: [
    ['পয়েন্ট যার বেশি, জিত তার', `রাউন্ড 2 থেকে, নিজের প্রতিটা দানের শুরুতে, এলাকা পিছু 1 পয়েন্ট, আর পুরো মহলের বাড়তি। 2, 3, 4 বা 5 জনে খেলা ${list(ROUNDS, 'বা')} রাউন্ডের (ঝটপট খেলায় ${list(QUICK_ROUNDS, 'বা')})। শেষে সবার আর একবার গোনা।`],
    ['নতুন সেপাই', `প্রতি ${PER_TROOP}টে এলাকায় 1 জন সেপাই, অন্তত ${MIN_TROOPS} জন, সঙ্গে পুরো মহলের বাড়তি। নিজের এলাকা ছোঁও, কজন নামবে ঠিক করো, আবার ছোঁও।`],
    ['পড়শির ওপর চড়াও', 'গায়ে লাগা এলাকা ছোঁও, নয়তো খেয়ার ওপারের। একবার ছক্কা চালো, নয়তো এক টানে এসপার-ওসপার। একজন সব সময় ঘরে থাকে, আর পাথরের দেওয়াল কেউ পেরোয় না।'],
    ['ছক্কা মেলাও', 'তোমার 3টে পর্যন্ত ছক্কা, ওপক্ষের 2টো পর্যন্ত। বড়টার সঙ্গে বড়টা মেলাও, তারপর পরের দুটো: যারটা ছোট, তার একজন গেল। সমান হলে জিত যার এলাকা তার।'],
    ['তাস দিয়ে সেপাই', `দানে একটা এলাকা জিতলেই একটা তাস। সেপাই নামানোর আগে তিনটে একরকম দিলে ${SAME} জন, তিনটে তিনরকম দিলে ${MIXED} জন। ব্যাঙ্গমা সবার সঙ্গে চলে। হাতে ${HAND_MAX}টা হলে ভাঙাতেই হবে।`],
    ['একবার রদবদল', 'দানের শেষে একবার এক এলাকার সেপাই আর এক এলাকায় পাঠাতে পারো। দুটো জোড়া থাকা চাই নিজের জমি দিয়ে। তারপর দান শেষ।'],
    ['কেউ বাদ পড়ে না', `কারও শেষ এলাকাটা জিতলে তার তাস তোমার। পরের দানেই সে ${BACK_TROOPS} জন সেপাই নিয়ে ফেরে, যেখানে সেপাই সবচেয়ে কম।`],
    ['বাজিমাত', `দানের শুরুতে ${LAND}টার মধ্যে ${CROWN}টা এলাকা তোমার হলেই মাঠ তোমার, যে রাউন্ডই হোক। আর কারও জমি না থাকলেও তাই।`],
  ],
};

function build(skin) {
  const look = skin === 'desi' || skin === 'bangla' ? skin : '';
  const S = skinOf(look), T = WORDS[look];
  const NW = '2 2 330 290', A = PROVINCES[0].land, near = [...A, ...PROVINCES[2].land];
  const arts = [
    row(`${pic(S, { Gorsey: [0, 2], Larkstep: [0, 3], Windle: [0, 2], 'Hob End': [0, 4] }, '2 2 240 190', { width: 170, only: A })}<div class="ht-col">${badge(S.land(4))}${badge(`${S.prov[0]} +${PROVINCES[0].bonus}`)}${badge(`= 6 ${S.points}`)}</div>`),
    row(`${op('+3')}${pic(S, { Gorsey: [0, 2], Larkstep: [0, 2], Windle: [0, 2], 'Hob End': [0, 5], Turfgate: [1, 2], Bogle: [1, 3] }, NW, { sel: 'Hob End', width: 210, only: near })}`),
    pic(S, { Gorsey: [0, 2], Larkstep: [0, 2], Windle: [0, 2], 'Hob End': [0, 6], Turfgate: [1, 2], Bogle: [1, 3] }, NW, { sel: 'Hob End', to: 'Bogle', only: near }),
    row(`${col(dice([6, 4, 2], 'att'), S.troops(4))}${op('↔')}${col(dice([5, 4], 'def'), S.troops(3))}`, 16) + row(`${badge('6 > 5')}${badge('4 = 4')}`),
    row(`${pics(['drum', 'drum', 'drum'])}${op('→')}${badge(S.troops(SAME))}`) + row(`${pics(['drum', 'pipe', 'flag'])}${op('→')}${badge(S.troops(MIXED))}`) + row(`${pics(['pipe', 'pipe', 'goose'])}${op('→')}${badge(S.troops(SAME))}`),
    pic(S, { Gorsey: [0, 6], Larkstep: [0, 1], Windle: [0, 1], 'Hob End': [0, 2], Turfgate: [1, 2], Bogle: [1, 3] }, NW, { sel: 'Gorsey', to: 'Hob End', only: near }),
    row(`${pic(S, { Gorsey: [1, 3], Larkstep: [1, 2], Windle: [2, BACK_TROOPS], 'Hob End': [1, 4] }, '2 2 240 190', { width: 170, sel: 'Windle', only: A })}<div class="ht-col">${badge('C')}${badge(S.troops(BACK_TROOPS))}</div>`),
    row(`${op('★')}${badge(`${CROWN} / ${LAND}`)}`, 14),
  ];
  const where = ['players', 'map', 'map', 'status', 'cards', 'map', 'map', 'provs'];
  return arts.map((art, i) => ({ title: T[i][0], text: T[i][1], art, sel: `#pf-game [data-r="${where[i]}"]`, up: '.mm-pane', page: `#how ~ ol > li:nth-child(${i + 1})` }));
}

/** The slides in a table's look ('' classic, 'desi' Nagada, 'bangla' তেপান্তর): same rules, that look's words. */
export const skinned = skin => build(skin === 'bangla' && wantsEnglish() ? '' : skin);
export const slides = build('');
