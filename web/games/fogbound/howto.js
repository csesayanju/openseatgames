// Illustrated How to play slides for Fogbound (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Each picture is a small made-up
// stretch of sea drawn with the board's colours.
import { SAIL, FAST_SAILS, DROPS_TO_WIN, NIGHT_LENGTH } from './engine.js?v=mxoca57a';

const BOAT_COLORS = ['#E4572E', '#2E86AB', '#D9A21B', '#8E5BC2'];
// A little archipelago: 9 islands, 3 of them harbours.
const P = [[40, 60], [130, 40], [225, 62], [320, 40], [395, 70], [70, 150], [170, 140], [270, 150], [360, 160]];
const LANES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [1, 6], [2, 6], [2, 7], [3, 7], [4, 8], [5, 6], [6, 7], [7, 8]];
const HARB = [0, 4, 6];

function boat(x, y, color, smug) {
  const f = smug ? 'var(--smug)' : color;
  return `<g transform="translate(${x} ${y - 6}) scale(.9)"><path d="M-17 -3h34l-6 11h-22z" fill="${f}"/><path d="M-1 -20v17h-11z" fill="${f}" opacity=".75"/><path d="M1 -22v19h10z" fill="${f}"/></g>`;
}
/** Draw the little map. o: { smug, boats:[node], fog:[node], used:[node], arrows:[[a,b,color]], heard:node, labels:{node:text} } */
function map(o = {}) {
  const fog = new Set(o.fog || []), used = new Set(o.used || []);
  let s = `<svg class="ht-map" viewBox="0 0 435 200" xmlns="http://www.w3.org/2000/svg">`;
  s += `<rect x="0" y="0" width="435" height="200" rx="10" style="fill:var(--sea)"/>`;
  LANES.forEach(([a, b]) => { s += `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" style="stroke:var(--lane)" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"/>`; });
  P.forEach(([x, y], i) => {
    if (fog.has(i)) s += `<circle cx="${x}" cy="${y}" r="24" style="fill:var(--mist)" opacity=".55"/>`;
    const h = HARB.includes(i);
    s += `<circle cx="${x}" cy="${y}" r="13" fill="${h ? (used.has(i) ? 'var(--gold)' : 'var(--panel)') : 'var(--isle)'}" stroke="${h ? 'var(--gold)' : 'var(--isle-line)'}" stroke-width="${h ? 3 : 2}"/>`;
    if (h) s += `<path d="M${x} ${y - 7}v13M${x - 5} ${y + 2}q5 6 10 0M${x - 4} ${y - 3}h8" stroke="${used.has(i) ? 'var(--panel)' : 'var(--gold)'}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  });
  (o.arrows || []).forEach(([a, b, c]) => {
    const [x1, y1] = P[a], [x2, y2] = P[b], d = Math.hypot(x2 - x1, y2 - y1), k = (d - 18) / d;
    s += `<line x1="${x1}" y1="${y1}" x2="${x1 + (x2 - x1) * k}" y2="${y1 + (y2 - y1) * k}" stroke="${c}" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round" marker-end="url(#ht-ah)" style="color:${c}"/>`;
  });
  if (o.heard !== undefined) s += `<circle cx="${P[o.heard][0]}" cy="${P[o.heard][1]}" r="22" fill="none" style="stroke:var(--danger)" stroke-width="3" stroke-dasharray="4 4"/>`;
  (o.boats || []).forEach((n, i) => { s += boat(P[n][0], P[n][1], BOAT_COLORS[i % BOAT_COLORS.length]); });
  if (o.smug !== undefined) s += boat(P[o.smug][0], P[o.smug][1], '', true);
  Object.entries(o.labels || {}).forEach(([n, t]) => { s += `<text x="${P[n][0]}" y="${P[n][1] + 32}" text-anchor="middle" font-size="12" font-weight="700" style="fill:var(--ink);stroke:var(--sea)" paint-order="stroke" stroke-width="4">${t}</text>`; });
  s += `<defs><marker id="ht-ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs></svg>`;
  return s;
}

export const slides = [
  {
    page: '#how ~ ol',
    sel: '#pf-game [data-r="status"]', up: '.fb-pane',
    title: 'One smuggler, one patrol',
    text: 'One player is the <b>Smuggler</b>, hidden in the fog. Everyone else shares the <b>Harbour Patrol</b>’s four boats. The Smuggler wants to land cargo; the Patrol wants to catch them.',
    art: map({ smug: 2, boats: [5, 6, 8, 4], labels: { 2: 'Smuggler' } }),
  },
  {
    page: '#how + p',
    sel: '#pf-game .fb-mapwrap',
    title: 'Islands, lanes and harbours',
    text: 'Islands are joined by sea lanes (the dotted lines). Islands with an <b>anchor</b> are harbours, where cargo can be landed.',
    art: map({ labels: { 0: 'Harbour', 4: 'Harbour', 6: 'Harbour' } }),
  },
  {
    page: '#how ~ ol > li:nth-child(1)',
    sel: '#pf-game .fb-mapwrap',
    title: 'The Smuggler sails in secret',
    text: `Each turn the Smuggler sails up to <b>${SAIL} lanes</b>, never through a patrol boat. ${FAST_SAILS === 2 ? 'Twice' : FAST_SAILS + ' times'} a game they can make a <b>fast sail</b> of ${SAIL + 1} lanes. Only the Smuggler sees where they are.`,
    art: map({ smug: 7, boats: [6], arrows: [[7, 3, 'var(--smug)'], [3, 4, 'var(--smug)']], labels: { 7: 'from', 4: '2 lanes' } }),
  },
  {
    page: '#how ~ ol > li:nth-child(1)',
    sel: '#pf-game [data-r="night"]', up: '.fb-pane',
    title: `Land cargo ${DROPS_TO_WIN} times to win`,
    text: `Sail into an open harbour to land cargo there. Land at <b>${DROPS_TO_WIN} different harbours</b> and the Smuggler wins. But landing shows everyone where you are.`,
    art: `${map({ smug: 4, used: [0, 4], boats: [7], labels: { 0: 'landed', 4: 'landed' } })}<div class="ht-row" style="gap:6px">${Array.from({ length: DROPS_TO_WIN }, (_, i) => `<span class="ht-badge" style="--c:var(--gold);${i < 2 ? 'background:var(--gold);color:#fff' : ''}">${i + 1}</span>`).join('')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(2)',
    sel: '#pf-game .fb-mapwrap',
    title: 'The Patrol closes in',
    text: 'On the Patrol’s turn, move each of your boats <b>one lane</b>, or leave it in place. Sail onto the Smuggler’s island to <b>catch</b> them. If the Smuggler has nowhere to go, they’re trapped.',
    art: map({ smug: 7, boats: [6, 8, 3], arrows: [[6, 7, BOAT_COLORS[0]]], labels: { 7: 'Caught!' } }),
  },
  {
    page: '#how ~ ol > li:nth-child(3)',
    sel: '#pf-game .fb-mapwrap',
    title: 'Fog and listening',
    text: 'The <b>pale fog</b> marks every island where the Smuggler could be. After a patrol boat moves, it <b>hears oars</b> if the Smuggler is one lane away, and the fog shrinks.',
    art: map({ boats: [6], fog: [2, 7, 5], heard: 6, labels: { 6: 'Oars heard!' } }),
  },
  {
    page: '#how ~ ol + p',
    sel: '#pf-game [data-r="night"]', up: '.fb-pane',
    title: 'Race to dawn',
    text: `The night lasts <b>${NIGHT_LENGTH} Smuggler moves</b>. If dawn breaks before the cargo is landed, the Patrol wins.`,
    art: `<div class="ht-row" style="gap:3px;max-width:360px">${Array.from({ length: NIGHT_LENGTH }, (_, i) => `<span style="width:14px;height:22px;border-radius:4px;background:${i < 12 ? 'var(--accent)' : 'var(--line)'}"></span>`).join('')}</div>
      <div class="ht-row"><span class="ht-badge" style="--c:var(--accent)">12 of ${NIGHT_LENGTH} moves gone</span><span class="ht-op">→</span><span class="ht-badge big" style="--c:var(--gold)">Dawn: Patrol wins</span></div>`,
  },
];

import { swapper, wantsEnglish } from '../reword.js?v=mxoca57a';
import { DESI } from './desi.js?v=mxoca57a';

// The Bangla look's slides, written in Bengali (reviewed), in the same order as `slides`.
const SLIDES_BN = [
  {
    title: 'এক চোরাকারবারি, এক দল বনরক্ষী',
    text: 'একজন খেলোয়াড় <b>চোরাকারবারি</b>, কুয়াশায় গা-ঢাকা দিয়ে আছে। বাকিরা মিলে <b>বনরক্ষী</b>দের চারটে নৌকা চালায়। চোরাকারবারি মাল নামাতে চায়; বনরক্ষীরা চায় তাকে ধরতে।',
  },
  {
    title: 'দ্বীপ, খাঁড়ি আর ঘাট',
    text: 'দ্বীপগুলো খাঁড়ি দিয়ে জোড়া (ফুটকি-দাগগুলো)। যে দ্বীপে <b>নোঙর ⚓</b> আঁকা, সেটা ঘাট; সেখানে মাল নামানো যায়।',
  },
  {
    title: 'চোরাকারবারি চলে গোপনে',
    text: `প্রতি দানে চোরাকারবারি বড়জোর <b>${SAIL}টি খাঁড়ি</b> পেরোয়, বনরক্ষীর নৌকার ভেতর দিয়ে কখনও নয়। গোটা খেলায় ${FAST_SAILS === 2 ? 'দুবার' : FAST_SAILS + ' বার'} সে <b>জোর-দাঁড়</b> টেনে ${SAIL + 1}টি খাঁড়ি যেতে পারে। সে কোথায় আছে, শুধু সে-ই জানে।`,
  },
  {
    title: `${DROPS_TO_WIN} বার মাল নামালেই জয়`,
    text: `খোলা ঘাটে ঢুকে মাল নামাও। <b>${DROPS_TO_WIN}টি আলাদা ঘাটে</b> মাল নামাতে পারলেই চোরাকারবারি জেতে। কিন্তু মাল নামালেই সবাই জেনে যায় তুমি কোথায়।`,
  },
  {
    title: 'বনরক্ষীরা ঘিরে ধরে',
    text: 'বনরক্ষীদের দানে তোমার প্রতিটি নৌকা <b>এক খাঁড়ি</b> সরাও, নয়তো যেখানে আছে রেখে দাও। চোরাকারবারির দ্বীপে পৌঁছলেই সে <b>ধরা</b>। চোরাকারবারির যাওয়ার জায়গা না থাকলে সে ঘেরাও।',
  },
  {
    title: 'কুয়াশা আর কান পাতা',
    text: 'যে যে দ্বীপে চোরাকারবারি থাকতে পারে, সেগুলো <b>হালকা কুয়াশায়</b> ঢাকা। বনরক্ষীর নৌকা সরার পর চোরাকারবারি এক খাঁড়ি দূরে থাকলে সেই নৌকা <b>দাঁড়ের শব্দ শোনে</b>, আর কুয়াশা কমে আসে।',
  },
  {
    title: 'ভোরের সঙ্গে দৌড়',
    text: `রাত চলে চোরাকারবারির <b>${NIGHT_LENGTH} দান</b> ধরে। মাল নামানোর আগেই ভোর হয়ে গেলে বনরক্ষীরা জেতে।`,
  },
];

const CAPS_BN = {
  'Smuggler': 'চোরাকারবারি',
  'Harbour': 'ঘাট',
  'from': 'এখান থেকে',
  '2 lanes': '2 খাঁড়ি',
  'landed': 'নেমেছে',
  'Caught!': 'ধরা পড়েছে!',
  'Oars heard!': 'দাঁড়ের শব্দ!',
  [`12 of ${NIGHT_LENGTH} moves gone`]: `${NIGHT_LENGTH} দানের 12টা শেষ`,
  'Dawn: Patrol wins': 'ভোর: বনরক্ষীরা জিতল',
};

/** The slides in a table's look: the Bangla look shows Bengali slides and captions (drawings unchanged). */
export function skinned(skin) {
  if (skin === 'desi') { const sw = swapper(DESI); return slides.map(sl => ({ ...sl, title: sw(sl.title), text: sw(sl.text) })); }
  if (skin !== 'bangla' || wantsEnglish()) return slides;
  const capBn = s => s.replace(/>([^<>]+)</g, (m, t) => (CAPS_BN[t.trim()] ? `>${CAPS_BN[t.trim()]}<` : m));
  return slides.map((sl, i) => ({ ...sl, ...SLIDES_BN[i], art: typeof sl.art === 'string' ? capBn(sl.art) : sl.art }));
}
