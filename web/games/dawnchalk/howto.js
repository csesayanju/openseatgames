// Illustrated How to play slides for Dawnchalk (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Pictures use the board's chalk colours and mirror icons.
import { SIZE, SMUDGE, MIN_SHAPE, BIG_SHAPE, STEPS, QUICK_STEPS, mirror } from './engine.js?v=myctotmw';
import { mirrorIcon } from './view.js?v=myctotmw';
import { swapper, wantsEnglish } from '../reword.js?v=myctotmw';
import { DESI } from './desi.js?v=myctotmw';

const K = ['white', 'rose', 'ochre', 'blue'];
const chalk = (c, sz = 26) => `<span class="dc-chalk k-${K[c]}" style="--sz:${sz}px"></span>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
/** A small doorstep: cells maps index → colour; ring marks cells to circle; axis draws a mirror's fold line. */
const yard = (cells, { ring = [], bad = [], axis = '' } = {}) => `<span class="dc-gridwrap ht"${''}>${axis ? `<span class="dc-axis m-${axis}"></span>` : ''}<span class="dc-grid mini ht">${Array.from({ length: SIZE * SIZE }, (_, i) => {
  const c = cells[i];
  return `<span class="dc-cell ${c === undefined ? 'empty' : 'k-' + K[c]} ${ring.includes(i) ? 'pend' : ''} ${bad.includes(i) ? 'smudge' : ''}"></span>`;
}).join('')}</span></span>`;
const at = (r, c) => r * SIZE + c;
const stroke = { [at(1, 1)]: 0, [at(1, 2)]: 1 };
const copyLR = { ...stroke, [mirror('lr', at(1, 1))]: 0, [mirror('lr', at(1, 2))]: 1 };
const smudge = { [at(2, 0)]: 2, [at(2, 1)]: 0, [mirror('lr', at(2, 1))]: 3 };
const shape = { [at(0, 0)]: 3, [at(0, 1)]: 3, [at(1, 1)]: 3, [at(4, 3)]: 1, [at(4, 4)]: 1, [at(3, 4)]: 1, [at(5, 4)]: 1, [at(5, 5)]: 1, [at(3, 3)]: 1 };

export const slides = [
  {
    page: '#how + p',
    sel: '#pf-game [data-r="mypane"]', up: '.dc-pane',
    title: 'Same strokes, your doorstep',
    text: `Everyone gets the <b>same ${STEPS} chalk strokes</b> (${QUICK_STEPS} in a quick game) in the same order, and draws them on their own ${SIZE}×${SIZE} doorstep. Everyone places each stroke <b>at the same time</b>, so nobody waits. Best doorstep wins.`,
    art: `<div class="ht-row">${col(`<span style="display:flex;gap:3px">${chalk(0)}${chalk(1)}</span>`, 'One stroke')}<span class="ht-op">→</span>${col(yard(stroke, { ring: [at(1, 1), at(1, 2)] }), 'Your doorstep')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(1)',
    sel: '#pf-game [data-r="strokepane"]', up: '.dc-pane',
    title: 'Place the stroke',
    text: 'Tap an empty cell, then one <b>side by side</b> with it. Flip the stroke to swap its colours. Press Draw when you like it.',
    art: `<div class="ht-row">${col(`<span style="display:flex;gap:3px">${chalk(0)}${chalk(1)}</span>`, 'This stroke')}<span class="ht-op">⇄</span>${col(`<span style="display:flex;gap:3px">${chalk(1)}${chalk(0)}</span>`, 'Flipped')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(2)',
    sel: '#pf-game [data-r="mine"]', up: '.dc-pane',
    title: 'The mirror copies it',
    text: 'Then the step\'s <b>mirror</b> draws both cells again: left–right, top–bottom, across the diagonal, or a half turn. You see this step\'s mirror <b>and the next two</b>, so plan ahead.',
    art: `<div class="ht-row">${col(`<span class="dc-mirrors ht">${['lr', 'tb', 'diag', 'turn'].map(m => mirrorIcon(m)).join('')}</span>`, 'Four mirrors')}<span class="ht-op">→</span>${col(yard(copyLR, { ring: [mirror('lr', at(1, 1)), mirror('lr', at(1, 2))], axis: 'lr' }), 'Left–right copy')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(3)',
    sel: '#pf-game [data-r="mine"]', up: '.dc-pane',
    title: 'Watch for smudges',
    text: `A copy that lands on an empty cell draws there; on the same colour, nothing happens. On <b>another colour it smudges: −${SMUDGE}</b>.`,
    art: `<div class="ht-row">${col(yard(smudge, { bad: [mirror('lr', at(2, 1))], axis: 'lr' }), 'White copy on Blue')}<span class="ht-op">=</span>${col(`<span class="ht-badge big">−${SMUDGE}</span>`, 'Smudge')}</div>`,
  },
  {
    page: '#scoring + ul > li:nth-child(1)',
    sel: '#pf-game [data-r="players"]', up: '.dc-pane',
    title: 'Grow big shapes',
    text: `A <b>shape</b> is cells of one colour joined side by side. ${MIN_SHAPE} or more cells score <b>1 a cell</b>; ${BIG_SHAPE} or more score <b>2 a cell</b>. Most points after the last stroke wins; a tie goes to fewer smudges.`,
    art: `<div class="ht-row">${col(yard(shape), `Shape of 3: 3 · shape of 6: 12`)}</div>`,
  },
];

const SLIDES_DESI = [
  { title: 'Lakeer sabki ek, aangan apna', text: `Sabko <b>wahi ${STEPS} lakeerein</b> (quick game mein ${QUICK_STEPS}) usi order mein milti hain, aur har koi apne ${SIZE}×${SIZE} aangan mein lagata hai. Sab <b>ek saath</b> lagate hain, toh kisi ka intezaar nahi. Sabse sundar aangan jeeta.` },
  { title: 'Lakeer lagao', text: 'Ek khaali khana dabao, phir uske <b>bagal wala</b>. Palto toh dono rang jagah badal lete hain. Pasand aaye toh Banao dabao.' },
  { title: 'Aaina chhaap deta hai', text: 'Phir is baari ka <b>aaina</b> dono khane dobara chhaapta hai: daayein-baayein, upar-neeche, tirchha, ya aadha chakkar. Abhi ka aaina <b>aur agle do</b> pehle se dikhte hain, toh aage ka soch ke lagao.' },
  { title: 'Dhabbe se bacho', text: `Chhaap khaali khane pe giri toh rang lag jaata hai. Usi rang pe giri toh kuch nahi hota. <b>Doosre rang pe giri toh dhabba: −${SMUDGE}</b>.` },
  { title: 'Bade design banao', text: `<b>Design</b> matlab ek rang ke khane, bagal-bagal jude hue. ${MIN_SHAPE} ya zyada khane: <b>har khane ka 1</b>. ${BIG_SHAPE} ya zyada: <b>har khane ke 2</b>. Aakhri lakeer ke baad jiske sabse zyada points, jeet uski. Barabari ho toh jiske dhabbe kam.` },
];
const CAPS_DESI = {
  'One stroke': 'Ek lakeer', 'Your doorstep': 'Tumhara aangan', 'This stroke': 'Yeh lakeer', 'Flipped': 'Palti hui', 'Four mirrors': 'Chaar aaine',
  'Left–right copy': 'Daayein-baayein chhaap', 'White copy on Blue': 'Neel pe Safed chhaap', 'Smudge': 'Dhabba', 'Shape of 3: 3 · shape of 6: 12': '3 ka design: 3 · 6 ka design: 12',
};

const SLIDES_BN = [
  { title: 'একই টান, নিজের উঠোন', text: `সবাই পায় <b>একই ${STEPS}টা টান</b> (ঝটপট খেলায় ${QUICK_STEPS}টা), একই ক্রমে, আর আঁকে নিজের ${SIZE}×${SIZE} উঠোনে। প্রতিটা টান সবাই দেয় <b>একসঙ্গে</b>, তাই কাউকে বসে থাকতে হয় না। সেরা উঠোন জেতে।` },
  { title: 'টান বসাও', text: 'একটা ফাঁকা ঘর ছোঁও, তারপর তার <b>পাশের</b> একটা। উল্টে দিলে রং দুটো জায়গা বদলায়। পছন্দ হলে \'আঁকো\' টেপো।' },
  { title: 'আয়না ছাপ ফেলে', text: 'তারপর এবারের <b>আয়না</b> দুটো ঘরই আরেকবার আঁকে: বাঁ-ডান, ওপর-নিচ, কোনাকুনি, নয়তো আধপাক। এবারের আয়না <b>আর পরের দুটো</b> আগেই দেখা যায়, তাই ভেবেচিন্তে বসাও।' },
  { title: 'ধ্যাবড়া থেকে সাবধান', text: `ছাপ ফাঁকা ঘরে পড়লে সেখানে রং বসে। একই রঙে পড়লে কিছুই হয় না। <b>অন্য রঙে পড়লে ধ্যাবড়া: −${SMUDGE}</b>।` },
  { title: 'বড় নকশা গড়ো', text: `<b>নকশা</b> মানে একই রঙের ঘর, পাশাপাশি জোড়া। ${MIN_SHAPE} বা তার বেশি ঘরে <b>প্রতি ঘরে 1</b>; ${BIG_SHAPE} বা তার বেশি ঘরে <b>প্রতি ঘরে 2</b>। শেষ টানের পরে যার পয়েন্ট সবচেয়ে বেশি, জিত তার; সমান হলে যার ধ্যাবড়া কম।` },
];
const CAPS_BN = {
  'One stroke': 'একটা টান', 'Your doorstep': 'তোমার উঠোন', 'This stroke': 'এই টান', 'Flipped': 'উল্টে দেওয়া',
  'Four mirrors': 'চার রকম আয়না', 'Left–right copy': 'বাঁ-ডান ছাপ', 'White copy on Blue': 'সবুজের ওপর সাদা ছাপ', 'Smudge': 'ধ্যাবড়া',
  'Shape of 3: 3 · shape of 6: 12': '3 ঘরের নকশা: 3 · 6 ঘরের নকশা: 12',
};

/** The slides in a table's look: the Bangla look shows Bengali slides and captions (drawings unchanged). */
export function skinned(skin) {
  if (skin === 'desi') { const sw = swapper(DESI), cap = s => CAPS_DESI[s.trim()] || sw(s); return slides.map((sl, i) => ({ ...sl, ...SLIDES_DESI[i], art: sl.art.replace(/>([^<>]+)</g, (m, t) => (t.trim() ? `>${cap(t)}<` : m)) })); }
  if (skin !== 'bangla' || wantsEnglish()) return slides;
  const capBn = s => s.replace(/>([^<>]+)</g, (m, t) => (CAPS_BN[t.trim()] ? `>${CAPS_BN[t.trim()]}<` : m));
  return slides.map((sl, i) => ({ ...sl, ...SLIDES_BN[i], art: capBn(sl.art) }));
}
