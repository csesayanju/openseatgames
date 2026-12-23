// Illustrated How to play slides for Shoalhold (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Each look has its own titles and texts; the pictures
// are drawn by the board itself, and the moving islands by the engine's own rules.
import { N, STEPS, CROWD, HUT_WORTH, ROUNDS, QUICK_ROUNDS, RIVER_PUSH, STEADY, STRONG, HEX_NAME, drift } from './engine.js?v=my0fq3y4';
import { skinOf, riverSVG, arrow, waves } from './view.js?v=my0fq3y4';
import { wantsEnglish } from '../reword.js?v=my0fq3y4';

const row = (inner, gap = 10) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const ico = g => `<svg class="ico" aria-hidden="true" style="width:30px;height:30px;fill:currentColor"><use href="#sh-i-${g}"/></svg>`;
const badge = t => `<span class="ht-badge">${t}</span>`, op = t => `<span class="ht-op">${t}</span>`;
const push = (d, n) => `<span style="display:inline-flex;align-items:center;gap:4px;font-size:30px;fill:currentColor">${arrow(d)}<b style="font-size:22px">${n}</b></span>`;

/** A small picture of the river around its middle. land: {hex name: 1 sand, 2 firm}; men: {hex name: [seat 0, seat 1]}. */
const at = n => HEX_NAME.indexOf(n);
function pic(land, men = {}, huts = {}, fc = null, width = 190, box = '-182 -131 364 260') {
  const v = { land: Array(N).fill(0), men: Array.from({ length: N }, () => [0, 0]), huts: Array(N).fill(null), players: [{}, {}] };
  for (const k in land) v.land[at(k)] = land[k]; for (const k in men) v.men[at(k)] = men[k]; for (const k in huts) v.huts[at(k)] = huts[k];
  if (fc) { const w = drift(v.land, fc.d, fc.s); fc = { ...w, d: fc.d, s: 0 }; }
  return `<span style="display:block;width:${width}px" class="${width < 140 && !Object.keys(men).length ? 'sh-mini' : ''}">${riverSVG(v, { still: true, names: ['A', 'B'], fc, box })}</span>`;
}
const ISLE = { C2: 1, C3: 1, C4: 1, D3: 1, D4: 1 };
const AFTER = (() => { const l = Array(N).fill(0); for (const k in ISLE) l[at(k)] = 1; const w = drift(l, 0, 2).land, o = {}; w.forEach((x, h) => { if (x) o[HEX_NAME[h]] = x; }); return o; })();

// Titles and texts per look, in the same order as the pictures.
const WORDS = {
  '': [
    ['Most points wins', `Have the most people on the islands when they score. That happens three times: after rounds 3, 6 and ${ROUNDS}, or 2, 4 and ${QUICK_ROUNDS} in a quick game.`],
    [`${STEPS} steps a turn`, `Land a settler on a shore, move a group across an island, plant reeds, or build a hut. Mix them as you like. A hex holds ${CROWD} settlers.`],
    ['Reeds, then a hut', `Reeds turn the sand under your settler into firm ground, which lasts one wash longer. On firm ground you can build a hut: it counts as <b>${HUT_WORTH}</b> people.`],
    ['Everyone pushes the current', `After all the turns, each player secretly plays one card: a direction and a push. The river adds its own push of ${RIVER_PUSH}, which you can see all round.`],
    ['Opposites cancel', `The strongest push left is the current. Up to ${STEADY - 1} is gentle, ${STEADY} or more is steady, ${STRONG} or more is strong.`],
    ['The islands move', 'Sand facing the current washes away, slides over the island and settles on the far side. Settlers on it go back to your supply. A hut there is lost.'],
    ['Score each island', 'The most people score the island\'s size in hexes, second place scores half. Tied for most? Each of them scores half.'],
    ['Look before you leap', 'Tap a direction and a strength in the forecast, or one of your cards. The river shows what would wash away and where new sand would rise.'],
  ],
  desi: [
    ['Sabse zyada points ki jeet', `Hisaab ke waqt taapuon pe sabse zyada log tumhare hon. Hisaab teen baar: round 3, 6 aur ${ROUNDS} ke baad. Quick game mein 2, 4 aur ${QUICK_ROUNDS}.`],
    [`Ek baari, ${STEPS} kaam`, `Kinare pe kisaan utaaro, usi taapu pe chalo, kaans lagao, ya chang ghar banao. Jaise chaaho milao. Ek tile pe ${CROWD} kisaan tak.`],
    ['Pehle kaans, phir ghar', `Kaans lagate hi tumhare kisaan ke neeche ki ret pakki zameen, jo ek kataav aur jhel leti hai. Uspe chang ghar banao: ek ghar <b>${HUT_WORTH}</b> logon ke barabar.`],
    ['Bahaav sab milke banate hain', `Sabki baari ke baad har koi chupke se ek card khelta hai: disha aur zor. Nadi apna zor ${RIVER_PUSH} jodti hai, jo poore round dikhta hai.`],
    ['Ulte zor kat jaate hain', `Jo sabse bada zor bacha, bahaav usi taraf. ${STEADY - 1} tak halka, ${STEADY} se medium, ${STRONG} se tez.`],
    ['Taapu khisakte hain', 'Bahaav ke saamne ki ret katti hai, taapu ke upar se behke us paar jam jaati hai. Uspe khade kisaan wapas naav mein, aur chang ghar gaya.'],
    ['Har taapu ka hisaab', 'Jiske sabse zyada log, use taapu ke jitne tile utne points. Doosre number ko aadhe. Pehle pe barabari? Sabko aadhe.'],
    ['Pehle dekho, phir khelo', 'Forecast mein disha aur zor dabao, ya apna koi card. Nadi pe dikh jaayega kya katega aur nayi ret kahan aayegi.'],
  ],
  bangla: [
    ['সবচেয়ে বেশি পয়েন্টের জিত', `হিসেবের সময় চরে চরে তোমার লোক যেন সবচেয়ে বেশি থাকে। হিসেব তিনবার: রাউন্ড 3, 6 আর ${ROUNDS}-এর শেষে। ঝটপট খেলায় 2, 4 আর ${QUICK_ROUNDS}।`],
    [`এক দানে ${STEPS}টা কাজ`, `পাড়ে চাষি নামাও, একই চরে সরাও, কাশ লাগাও, নয়তো কুঁড়ে তোলো। যেমন খুশি মেলাও। এক খোপে বড়জোর ${CROWD} জন চাষি।`],
    ['আগে কাশ, পরে কুঁড়ে', `কাশ লাগালে চাষির পায়ের তলার বালি শক্ত মাটি হয়, আরও একটা ভাঙন সামলে নেয়। শক্ত মাটিতে কুঁড়ে তোলো: একটা কুঁড়ে <b>${HUT_WORTH}</b> জন লোকের সমান।`],
    ['স্রোত টানে সবাই মিলে', `সবার দান হলে প্রত্যেকে লুকিয়ে একটা তাস খেলে: একটা দিক আর জোর। নদীও নিজের ${RIVER_PUSH} জোর জোড়ে, সেটা সারা রাউন্ড দেখা যায়।`],
    ['উল্টো টান কাটাকাটি', `যে জোর সবচেয়ে বেশি বাঁচে, স্রোত সেই দিকে। ${STEADY - 1} পর্যন্ত হালকা, ${STEADY} থেকে মাঝারি, ${STRONG} থেকে প্রবল।`],
    ['চর সরে যায়', 'স্রোতের মুখের বালি ভাঙে, চর পেরিয়ে ওপারে গিয়ে আবার জাগে। সেখানকার চাষিরা নৌকায় ফেরে, আর কুঁড়ে যায় জলে।'],
    ['চরের হিসেব', 'যার লোক সবচেয়ে বেশি, সে পায় চরের যত খোপ তত পয়েন্ট। দ্বিতীয় জন অর্ধেক। প্রথমে সমান সমান? তারা সবাই অর্ধেক।'],
    ['আগে দেখো, পরে খেলো', 'স্রোতের আন্দাজে একটা দিক আর জোর ছোঁও, নয়তো নিজের একটা তাস। কী ভাঙবে আর কোথায় নতুন বালি জাগবে, নদীতেই দেখা যাবে।'],
  ],
};

function build(skin) {
  const look = skin === 'desi' || skin === 'bangla' ? skin : '';
  const S = skinOf(look), T = WORDS[look];
  const arts = [
    pic({ ...ISLE, E2: 1 }, { C3: [2, 0], D3: [1, 0], C4: [0, 1], E2: [0, 2] }),
    row(['land', 'move', 'reeds', 'hut'].map(k => col(ico(k), S.act[k])).join(''), 18),
    row(`${pic({ C3: 1, D3: 1, C2: 1 }, { C3: [1, 0] }, {}, null, 130, '-180 -131 196 188')}${op('→')}${pic({ C3: 2, D3: 1, C2: 1 }, { C3: [1, 0] }, { C3: 0 }, null, 130, '-180 -131 196 188')}`),
    row(`${col(push(0, 3), 'A')}${col(push(3, 1), 'B')}${col(push(0, RIVER_PUSH), S.riverRow)}`, 24),
    `${row(`${push(0, `3 + ${RIVER_PUSH}`)}${op('−')}${push(3, 1)}${op('=')}${push(0, 3)}`)}${row([1, 2, 3].map(k => col(`<span style="font-size:26px">${waves(k)}</span>`, S.strength[k])).join(''), 22)}`,
    row(`${pic(ISLE, {}, {}, { d: 0, s: 2 }, 130)}${op('→')}${pic(AFTER, {}, {}, null, 130)}`),
    row(`${pic(ISLE, { C3: [2, 0], D3: [1, 1] }, {}, null, 170, '-180 -131 286 188')}<div class="ht-col">${badge('A 3 → +5')}${badge('B 1 → +2')}</div>`),
    pic({ ...ISLE, E2: 1 }, { C2: [1, 0] }, {}, { d: 0, s: 3 }),
  ];
  const where = ['status', 'act', 'river', 'hand', 'fc', 'river', 'isles', 'fc'];
  return arts.map((art, i) => ({ title: T[i][0], text: T[i][1], art, sel: `#pf-game [data-r="${where[i]}"]`, up: '.sh-pane', page: `#how ~ ol > li:nth-child(${i + 1})` }));
}

/** The slides in a table's look ('' classic, 'desi' Majuli, 'bangla' চর দখল): same rules, that look's words. */
export const skinned = skin => build(skin === 'bangla' && wantsEnglish() ? '' : skin);
export const slides = build('');
