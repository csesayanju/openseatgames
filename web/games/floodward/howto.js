// Illustrated How to play slides for Floodward (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Pictures use the board's own cards, lamps and colours.
// Each look has its own words for the slides (Classic here, Desi and Bangla below); the pictures are the same.
import { KEEP, QUICK_KEEP, VILLAGES, HIGH, DRY_POINTS } from './engine.js?v=mycy11ya';
import { cardHTML, lampHTML, skinOf } from './view.js?v=mycy11ya';
import { wantsEnglish } from '../reword.js?v=mycy11ya';

const row = (inner, gap = 8) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const ico = g => `<svg class="ico" aria-hidden="true" style="width:1.4em;height:1.4em;fill:currentColor"><use href="#fw-i-${g}"/></svg>`;
const village = (name, inner, wet = false) => `<span class="fw-v ${wet ? 'wet' : 'risk'}" style="min-height:0;width:132px"><span class="fw-vn">${ico(wet ? 'wave' : 'hut')}<span>${name}</span></span>${inner}</span>`;
const threat = (kind, n, label) => `<span class="fw-threat k-${kind}">${ico(kind)}<b>${n}</b><span>${label}</span></span>`;

/** The words of each look's slides: [title, text] in the same order as the pictures. */
const WORDS = {
  '': S => [
    [`Keep ${KEEP} villages dry`, `Everyone is one team. ${VILLAGES} villages stand along the river. Keep at least <b>${KEEP}</b> of them dry until the last tide, and you all win together. In a quick game, keep <b>${QUICK_KEEP}</b>.`],
    ['The river rises', 'Each tide the river rises at a few villages. Each one needs one kind of help, <b>sandbags, boats, medicine or grain</b>, and a strength: the number.'],
    ['Light your lamp', `Your hand is secret. Instead of telling, light a <b>lamp</b> on a village in the kind of a card you hold: a <b>high flame</b> for ${HIGH} or 4, a <b>low flame</b> for 1 or 2. Everyone lights at once. A lamp can't lie, but it doesn't bind you.`],
    ['Then send one card', 'Read the lamps, then everyone sends one card in secret to a village, or puts it in the <b>granary</b>. All the cards are shown together.'],
    ['Hold, or flood', 'A village holds if the help reaches its need. A card of the <b>wrong kind counts half</b>, rounded up. Miss, and the village floods for good.'],
    ['Floods spill downstream', 'The water a flooded village was short by spills into the <b>next dry village downstream</b> on the next tide, on top of anything else. One miss can cost two villages.'],
    ['Team score', `Each dry village is worth <b>${DRY_POINTS}</b>, each card in the ${S.granary.toLowerCase()} 1. A card that helps nowhere is better stored than wasted.`],
  ],
  desi: () => [
    [`${KEEP} gaon sookhe rakho`, `Tum sab ek hi toli ho. Kosi ke kinare ${VILLAGES} gaon hain. Aakhri lehar tak kam se kam <b>${KEEP}</b> gaon sookhe rakho, toh sab saath mein jeetoge. Quick game mein <b>${QUICK_KEEP}</b>.`],
    ['Kosi chadh rahi hai', 'Har lehar mein paani kuch gaon pe chadhta hai. Har gaon ko ek cheez chahiye, <b>bori, naav, dawai ya anaaj</b>, aur utni taakat: yeh number.'],
    ['Laltain jalao', `Tumhare patte chhupe hain. Bolne ki jagah kisi gaon pe <b>laltain</b> jalao, apne kisi patte ki cheez mein: <b>tez lau</b> ${HIGH} ya 4 ke liye, <b>dheemi lau</b> 1 ya 2 ke liye. Sab ek saath jalate hain. Laltain jhooth nahi bolti, par tumhe baandhti bhi nahi.`],
    ['Phir ek patta bhejo', 'Laltainein dekho, phir sab chupke se ek patta kisi gaon ko bhejo, ya <b>kothi</b> mein daalo. Saare patte ek saath khulte hain.'],
    ['Bacha ya dooba', 'Madad zaroorat tak pahunchi toh gaon bach gaya. <b>Galat cheez ka patta aadha</b> ginta hai, aur aadhe ko poora maano: 3 ka aadha 2. Chook gaye toh gaon hamesha ke liye doob gaya.'],
    ['Paani neeche badhta hai', 'Jitna paani kam pada, woh agli lehar mein <b>neeche ke agle sookhe gaon</b> pe chadhta hai, baaki sab ke upar. Ek chook do gaon le doobti hai.'],
    ['Toli ka score', `Har sookhe gaon ke <b>${DRY_POINTS}</b>, kothi ke har patte ka 1. Jo patta kahin kaam ka nahi, use barbaad karne se achha kothi mein rakho.`],
  ],
  bangla: () => [
    [`${KEEP}টা গ্রাম শুকনো রাখো`, `সবাই এক দল। নদীর ধারে ${VILLAGES}টা গ্রাম। শেষ জোয়ার পর্যন্ত অন্তত <b>${KEEP}টা</b> শুকনো রাখতে পারলে সবাই একসঙ্গে জিতবে। ঝটপট খেলায় <b>${QUICK_KEEP}টা</b>।`],
    ['নদী ফুঁসছে', 'প্রতি জোয়ারে কয়েকটা গ্রামে জল ওঠে। প্রতিটা গ্রামের চাই এক রকম সাহায্য, <b>বস্তা, নৌকা, ওষুধ বা চিঁড়ে</b>, আর কতটা চাই: এই সংখ্যা।'],
    ['হ্যারিকেন জ্বালাও', `তোমার হাতের তাস কেউ দেখতে পায় না। মুখে না বলে কোনো গ্রামে <b>হ্যারিকেন</b> জ্বালাও, হাতের কোনো একটা তাসের সাহায্য দেখিয়ে: ${HIGH} বা 4 হলে <b>উঁচু শিখা</b>, 1 বা 2 হলে <b>নিচু শিখা</b>। সবাই একসঙ্গে জ্বালায়। হ্যারিকেন মিথ্যে বলে না, তবে বেঁধেও রাখে না।`],
    ['তারপর একটা তাস', 'হ্যারিকেনগুলো দেখে নাও, তারপর সবাই চুপিচুপি একটা তাস কোনো গ্রামে পাঠাও, নয়তো <b>গোলায়</b> রাখো। সব তাস একসঙ্গে খোলে।'],
    ['টিকল, না ডুবল', 'যতটা চাই ততটা পৌঁছোলে গ্রাম টিকে যায়। <b>অন্য রকমের তাস অর্ধেক</b> ধরা হয়, ভাঙা হলে পুরো: 3-এর অর্ধেক 2। না পৌঁছোলে গ্রাম চিরকালের মতো ডোবে।'],
    ['জল গড়ায় ভাটিতে', 'যতটা কম পড়েছিল, সেই জল পরের জোয়ারে গড়ায় <b>ভাটির পরের শুকনো গ্রামে</b>, বাকি সব জলের ওপরে। একটা ভুলে দুটো গ্রাম যেতে পারে।'],
    ['দলের পয়েন্ট', `প্রতিটা শুকনো গ্রাম <b>${DRY_POINTS}</b>, গোলার প্রতিটা তাস 1। যে তাস কোথাও কাজে লাগবে না, নষ্ট না করে গোলায় রাখো।`],
  ],
};
/** Captions inside the pictures, per look. */
const CAPS = {
  '': { need: 'needs', held: 'Held', flood: 'Flooded', spill: 'Spill', you: 'You', granary: 'Granary', dry: 'dry', keep: 'keep' },
  desi: { need: 'chahiye', held: 'Bach gaya', flood: 'Doob gaya', spill: 'Upar ka paani', you: 'Tum', granary: 'Kothi', dry: 'sookhe', keep: 'bachane' },
  bangla: { need: 'চাই', held: 'টিকে গেল', flood: 'ডুবে গেল', spill: 'উজানের জল', you: 'তুমি', granary: 'গোলা', dry: 'শুকনো', keep: 'বাঁচাতে' },
};

function build(skin) {
  const S = skinOf(skin), C = CAPS[skin] || CAPS[''], W = (WORDS[skin] || WORDS[''])(S), V = S.villages, K = S.kinds;
  const card = (id, o = {}) => cardHTML(id, { ...o, S });
  const lamp = (kind, high, who) => lampHTML({ kind, high }, S, who);
  const meter = `<div class="fw-meter" style="width:min(240px,100%)">${Array.from({ length: VILLAGES }, (_, i) => `<i class="${i === 2 || i === 5 ? 'wet' : 'dry'} ${i === KEEP - 1 ? 'mark' : ''}"></i>`).join('')}</div>`;
  const arts = [
    `${meter}<span class="ht-cap" style="max-width:none">6 ${C.dry} · ${KEEP} ${C.keep}</span>`,
    row(`${village(V[0], threat('boat', 3, C.need))}${village(V[3], threat('grain', 2, C.need))}`),
    row(`${col(card('b4', { size: 'sm' }), K.boat + ' 4')}<span class="ht-op">→</span>${col(lamp('boat', true), S.high)}<span class="ht-op">·</span>${col(card('s1', { size: 'sm' }), K.sand + ' 1')}<span class="ht-op">→</span>${col(lamp('sand', false), S.low)}`, 10),
    row(`${col(card('b4', { size: 'sm' }), C.you)}<span class="ht-op">→</span>${village(V[0], `${threat('boat', 3, C.need)}<span class="fw-res ok">${C.held} · 4 / 3</span>`)}`, 10),
    row(`${col(`${card('m4', { size: 'sm' })}<b>+2</b>`, K.medic + ' → ' + K.boat)}${village(V[0], `${threat('boat', 3, C.need)}<span class="fw-res bad">${C.flood} · 2 / 3</span>`)}`, 10),
    row(`${village(V[0], `<span class="fw-res bad">${C.flood}</span>`, true)}<span class="ht-op">→</span>${village(V[1], `${threat('boat', 1, C.need)}<span class="fw-threat"><em>${C.spill}</em></span>`)}`, 8),
    row(`${col(`<span class="fw-card back">${ico('granary')}</span>`, `${C.granary}: 1`)}${col(`<span class="fw-card back">${ico('hut')}</span>`, `${DRY_POINTS}`)}`, 14),
  ];
  const at = [
    { page: '#how + p', sel: '#pf-game [data-r="status"]' },
    { page: '#how ~ ol > li:nth-child(1)', sel: '#pf-game .fw-river' },
    { page: '#how ~ ol > li:nth-child(2)', sel: '#pf-game .fw-river' },
    { page: '#how ~ ol > li:nth-child(3)', sel: '#pf-game [data-r="hand"]', up: '.fw-pane' },
    { page: '#how ~ ol > li:nth-child(4)', sel: '#pf-game .fw-river' },
    { page: '#how ~ ol > li:nth-child(5)', sel: '#pf-game .fw-river' },
    { page: '#how ~ ol + p', sel: '#pf-game [data-r="crew"]', up: '.fw-pane' },
  ];
  return W.map(([title, text], i) => ({ ...at[i], title, text, art: arts[i] }));
}

/** The slides in a table's look ('' classic, 'desi' Baandh, 'bangla' বাদাবন): same rules, that look's words. */
export function skinned(skin) { return build(skin === 'bangla' && wantsEnglish() ? '' : skin || ''); }
export const slides = skinned('');
