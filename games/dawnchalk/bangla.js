// Bangla look for Dawnchalk: "আলপনা", the morning of Kojagari Lakshmi Puja in a para, when every house draws
// alpona in its uthon with rice paste before sunrise. Same rules and numbers; the board is reworded into Bengali by
// ../reword.js (whole texts, then sentence patterns, then words). চলিত Bengali: টান = a stroke, আয়না = the mirror,
// ধ্যাবড়া = a smudge, নকশা = a shape. In this look the fourth chalk is green (শিমপাতা), not blue (see dawnchalk.css).
import { PROLOGUE, COLOUR_LORE, MIRROR_LORE } from './lore.js?v=my17vzbl';
import { SIZE, SMUDGE, MIN_SHAPE, BIG_SHAPE } from './engine.js?v=my17vzbl';

const COLOUR = { // classic → [name, where from, a true fact]
  white: ['সাদা', 'ভেজানো আতপ চাল বাটা পিটুলি, ন্যাকড়ায় ভিজিয়ে আঙুলে টানা।', 'আলপনার আসল রং পিটুলির সাদা: আতপ চাল ভিজিয়ে বেটে জলে গুলে নেওয়া। শুকোলে মাটির মেঝেতে সাদা নকশা অনেক দিন থাকে।'],
  rose: ['লাল', 'সিঁদুর আর আলতার বাটি থেকে, পদ্মের পাপড়ির কিনারে।', 'আলতা পরার চল বাংলায় বহু পুরোনো। আগে আলতা তৈরি হত লাক্ষা থেকে: এক রকম ছোট পোকার নিঃসরণ।'],
  ochre: ['হলুদ', 'কাঁচা হলুদ বাটা, রান্নাঘরের শিলনোড়া থেকে।', 'হলুদের রং আসে কারকিউমিন থেকে। তাই হলুদের দাগ কাপড় থেকে সহজে ওঠে না।'],
  blue: ['সবুজ', 'শিমপাতা বাটা, উঠোনের মাচা থেকে তোলা।', 'পুরোনো আলপনায় রং আসত ঘর থেকেই: চালের সাদা, হলুদের হলুদ, সিঁদুরের লাল, আর শিমপাতা বেটে সবুজ।'],
};
const MIRROR = { // classic → [name, story]
  lr: ['বাঁ-ডান', 'আয়নাটা যখন রাস্তার দিকে মুখ করে থাকে, বাঁ দিক হয়ে যায় ডান, ঠিক যেমন আয়নায় নিজেকে দেখো। পাড়ার ছোটরা একে বলে সোজা আয়না।'],
  tb: ['ওপর-নিচ', 'হাওয়ায় আয়না পেছনে হেলে পড়লে আকাশ দেখায় মাটির নিচে, আর টানের ছাপ পড়ে ওপর-নিচ উল্টে। বড়রা বলেন, এটাই সবচেয়ে কঠিন।'],
  diag: ['কোনাকুনি', 'কখনও আয়নাটা পেরেকে বেঁকে ঝোলে, তখন ছাপ পড়ে উঠোনের এক কোণ থেকে আরেক কোণে কোনাকুনি। সারি হয়ে যায় কলাম।'],
  turn: ['আধপাক', 'আয়না পুরো ঘুরে গেলে সব উল্টো, ওপর নিচে, বাঁ ডানে, যেন উঠোনটাই আধপাক ঘুরে গেছে। মিষ্টির দোকানের কাকু বলেন, এটা পয়মন্ত।'],
};
const MIRROR_EN = { lr: 'Left–right', tb: 'Top–bottom', diag: 'Diagonal', turn: 'Half turn' };
const CN_EN = { white: 'White', rose: 'Rose', ochre: 'Ochre', blue: 'Blue' };

const BOARD = [ // whole text nodes
  ['This stroke', 'এই টান'], ['Your doorstep', 'তোমার উঠোন'], ['Doorsteps', 'পাড়ার উঠোন'], ['Dawn log', 'ভোরের খবর'],
  ['Chalk and mirrors, tap for a story', 'রং আর আয়না, ছুঁলেই গল্প'], ['The story', 'গল্পটা'], ['Close', 'বন্ধ করো'],
  ['Draw', 'আঁকো'], ['Clear', 'মুছে দাও'], ['⇄ Flip', '⇄ উল্টে দাও'], ['Let it go', 'ছেড়ে দাও'],
  ['Now', 'এখন'], ['Next', 'পরে'], ['Then', 'তারপর'],
  ['You', 'তুমি'], ['Bot', 'বট'], ['Offline', 'অফলাইন'], ['Drawn', 'আঁকা হয়ে গেছে'], ['Placing…', 'ভাবছে…'],
  ['points', 'পয়েন্ট'], ['Total', 'মোট'], ['No shapes yet', 'এখনও কোনো নকশা নেই'],
  ['Sunrise', 'সূর্য উঠল'], ['Last stroke.', 'শেষ টান।'], ['Place the stroke', 'টানটা বসাও'],
  ['Drawing your stroke…', 'তোমার টান আঁকছি…'], ['One moment.', 'একটু দাঁড়াও।'],
  ['Check where the copy lands, then press Draw.', 'দেখো ছাপ কোথায় পড়ছে, তারপর \'আঁকো\' টেপো।'],
  ['Now tap a cell next to it.', 'এবার তার পাশের একটা ঘর ছোঁও।'],
  ['Tap an empty cell for the stroke, then one next to it.', 'টানের জন্য একটা ফাঁকা ঘর ছোঁও, তারপর তার পাশেরটা।'],
  ['Your stroke is in', 'তোমার টান পড়ে গেছে'], ['Waiting for 1 more doorstep.', 'আর একটা উঠোন বাকি।'],
  ['The street is drawing', 'গোটা পাড়া আলপনা দিচ্ছে'], ['You are watching this game.', 'তুমি খেলাটা দেখছ।'],
  ['Your doorstep is the finest on the street', 'পাড়ার সেরা উঠোন তোমার'],
  ['No two empty cells side by side are left.', 'পাশাপাশি দুটো ফাঁকা ঘর আর নেই।'],
  ['The street is still dark. The first stroke is out.', 'পাড়া এখনও অন্ধকার। প্রথম টান এসে গেছে।'],
  ['The sun is up. The doorsteps are done.', 'রোদ উঠে গেছে। সব উঠোনে আলপনা পড়ে গেছে।'],
  ['let the stroke go.', 'টানটা ছেড়ে দিল।'], ['Let the last stroke go', 'আগের টান ছেড়ে দিয়েছে'],
  ['Flip the stroke: swap its colours', 'টানটা উল্টে দাও: দুটো রং জায়গা বদলাবে'], ['Dawn', 'ভোর'],
  [`a shape of ${MIN_SHAPE}+ ·`, `${MIN_SHAPE}+ ঘরের নকশা ·`],
  [`a shape of ${BIG_SHAPE}+ (double) · the dashed line is this step's mirror`, `${BIG_SHAPE}+ ঘরের নকশা (দ্বিগুণ) · ফুটকি দাগটা এবারের আয়না`],
  ['Start a rematch with the same players, or close the table.', 'একই খেলোয়াড়দের নিয়ে আরেকবার হোক, নয়তো টেবিল বন্ধ করো।'],
  ['Waiting for the host to start a rematch.', 'হোস্ট আরেকবার শুরু করলেই খেলা শুরু।'],
  ['See results', 'ফল দেখো'], ['Rematch', 'আরেকবার হোক'],
  // errors from the server
  ['The drawing is over.', 'আলপনা দেওয়া শেষ।'], ["It isn't your turn.", 'এখন তোমার দান নয়।'], ['Unknown move.', 'এই চাল চলে না।'],
  ['There is still room for this stroke.', 'এই টানের জায়গা এখনও আছে।'], ['Choose two cells for the stroke.', 'টানের জন্য দুটো ঘর বাছো।'],
  ['The two cells must be side by side.', 'ঘর দুটো পাশাপাশি হতে হবে।'], ['A stroke only goes on empty cells.', 'টান শুধু ফাঁকা ঘরেই বসে।'],
];

export const BANGLA = {
  title: 'আলপনা',
  rules: `<details class="rules" data-keep><summary>আলপনা কীভাবে খেলবে</summary><ul>
  <li><b>লক্ষ্য:</b> শেষ টানের পরে পাড়ার সেরা উঠোন। যার পয়েন্ট সবচেয়ে বেশি, জিত তার; সমান হলে যার ধ্যাবড়া কম।</li>
  <li>প্রত্যেকের নিজের ${SIZE}×${SIZE} উঠোন, আর সবাই পায় <b>একই টান</b>, একই ক্রমে। সবাই একসঙ্গে টান দেয়, কাউকে দানের জন্য বসে থাকতে হয় না।</li>
  <li><b>টান</b> মানে পাশাপাশি দুটো রঙিন ঘর। পাশাপাশি যেকোনো দুটো ফাঁকা ঘরে বসাও। উল্টে দিলে রং দুটো জায়গা বদলায়।</li>
  <li>তারপর <b>আয়না</b> দুটো ঘরেরই ছাপ ফেলে: বাঁ-ডান, ওপর-নিচ, কোনাকুনি, নয়তো আধপাক। এবারের আয়না আর পরের দুটো আগে থেকেই দেখা যায়।</li>
  <li>ছাপ ফাঁকা ঘরে পড়লে সেখানে রং বসে। একই রঙে পড়লে কিছু হয় না। অন্য রঙে পড়লে <b>ধ্যাবড়া: −${SMUDGE}</b>।</li>
  <li><b>নকশা:</b> একই রঙের ঘর, পাশাপাশি জোড়া। ${MIN_SHAPE} বা তার বেশি ঘর হলে প্রতি ঘরে 1 পয়েন্ট; ${BIG_SHAPE} বা তার বেশি হলে প্রতি ঘরে 2।</li>
  <li>পাশাপাশি দুটো ফাঁকা ঘর না থাকলে টানটা ছেড়ে দাও। সে টানে কোনো পয়েন্ট নেই।</li></ul></details>`,
  exact: [
    [PROLOGUE, 'কোজাগরী লক্ষ্মীপুজোর ভোরে পাড়ার প্রতিটা বাড়ি সূর্য ওঠার আগেই উঠোনে আলপনা দেয়। কবে থেকে এই চল, কেউ জানে না। নিয়ম পুরোনো, আর খুব সোজা: ঠাকুমার আলপনার খাতা থেকে একটা একটা করে টান পড়ে শোনানো হয়, সব বাড়িতে একই টান, আর যে যার উঠোনে যেখানে খুশি বসায়। কিন্তু মোড়ের পুরোনো আয়নাটা হাওয়ায় ঘোরে, আর প্রতিটা টান আরেকবার আঁকা হয়ে যায়, আয়না যেমন দেখায় তেমন। ছাদের ওপর রোদ উঠলেই পাড়া বাড়ি বাড়ি ঘুরে দেখে, কার উঠোনের আলপনা সবচেয়ে সুন্দর।'],
    ...Object.keys(COLOUR).flatMap(c => [[COLOUR_LORE[c][0], COLOUR[c][1]], [COLOUR_LORE[c][1], COLOUR[c][2]]]),
    ...Object.keys(MIRROR).map(m => [MIRROR_LORE[m], MIRROR[m][1]]),
    ...BOARD,
  ],
  patterns: [
    ['^Stroke (\\d+) of (\\d+)$', 'টান $1 / $2'],
    ['^Your doorstep · (-?\\d+) points$', 'তোমার উঠোন · $1 পয়েন্ট'],
    ['^Waiting for (\\d+) more doorsteps\\.$', 'আরও $1টা উঠোন বাকি।'],
    ["^(.+)'s doorstep is the finest on the street$", 'পাড়ার সেরা উঠোন $1-এর'],
    ["^Look at (.+)'s doorstep$", '$1-এর উঠোন দেখো'],
    ["^(.+)'s doorstep$", '$1-এর উঠোন'],
    ['^This stroke: ([+−]\\d+) now\\.$', 'এই টানে এখনই $1।'],
    ['^This stroke: ([+−]\\d+) now, with 1 smudge\\.$', 'এই টানে এখনই $1, তবে একটা ধ্যাবড়া।'],
    ['^This stroke: ([+−]\\d+) now, with (\\d+) smudges\\.$', 'এই টানে এখনই $1, তবে $2টা ধ্যাবড়া।'],
    ['^Your stroke: ([+−]\\d+) once everyone has drawn\\.$', 'তোমার টান: সবাই আঁকলেই $1।'],
    ['^This stroke: (.+) and (.+)$', 'এই টান: $1 আর $2'],
    ['^Stroke (\\d+): (.+) and (.+), mirror (.+)\\.$', 'টান $1: $2 আর $3, আয়না $4।'],
    ['^scored ([+−]\\d+)\\.$', 'পেল $1।'], ['^scored ([+−]\\d+) with 1 smudge\\.$', 'পেল $1, সঙ্গে একটা ধ্যাবড়া।'], ['^scored ([+−]\\d+) with (\\d+) smudges\\.$', 'পেল $1, সঙ্গে $2টা ধ্যাবড়া।'],
    ['^Last stroke ([+−]\\d+)$', 'আগের টানে $1'],
    ['^(\\d+) smudges$', '$1টা ধ্যাবড়া'], ['^1 smudge$', 'একটা ধ্যাবড়া'],
    ['^(\\d+) strokes let go$', '$1টা টান ছেড়ে দেওয়া'], ['^1 stroke let go$', 'একটা টান ছেড়ে দেওয়া'],
    [`^(${Object.values(CN_EN).join('|')}) shape of (\\d+)$`, '$2 ঘরের $1 নকশা'],
    ['^Mirror now: (.+)\\. Read its story$', 'এখনকার আয়না: $1। ছুঁলেই গল্প'],
    ['^Mirror next: (.+)\\. Read its story$', 'পরের আয়না: $1। ছুঁলেই গল্প'],
    ['^Mirror then: (.+)\\. Read its story$', 'তার পরের আয়না: $1। ছুঁলেই গল্প'],
    ['^(.+): read its story$', '$1: ছুঁলেই গল্প'],
    ['^Row (\\d), column (\\d): ', 'সারি $1, কলাম $2: '],
    // results
    ['^(.+) wins$', '$1 জিতল'],
    ['^The doorsteps after (\\d+) strokes\\.$', '$1টা টানের পরে পাড়ার উঠোনগুলো।'],
    // suggested moves
    ['^(.+) at row (\\d), column (\\d), (.+) at row (\\d), column (\\d): ([+−]\\d+) now$', '$1 সারি $2 কলাম $3-এ, $4 সারি $5 কলাম $6-এ: এখনই $7 পয়েন্ট'],
    ['^No room: let this stroke go$', 'জায়গা নেই: টানটা ছেড়ে দাও'],
  ],
  words: [
    ['Dawnchalk', 'আলপনা'],
    ...Object.keys(COLOUR).map(c => [CN_EN[c], COLOUR[c][0]]),
    ...Object.keys(MIRROR).map(m => [MIRROR_EN[m], MIRROR[m][0]]),
    // the end of a cell's label
    ['empty, tap to start the stroke here instead', 'ফাঁকা, ছুঁলে টান এখান থেকে নতুন করে শুরু'],
    ['empty, tap to start the stroke here', 'ফাঁকা, ছুঁলে টান এখান থেকে শুরু'],
    ['empty, the stroke starts here', 'ফাঁকা, টান এখান থেকে শুরু'],
    ['empty, tap to end the stroke here', 'ফাঁকা, ছুঁলে টান এখানে শেষ'],
    ['the stroke starts here, tap to take it back', 'টান এখান থেকে শুরু, ছুঁলে ফিরিয়ে নেবে'],
    ['this stroke, tap to take it back', 'এই টান, ছুঁলে ফিরিয়ে নেবে'],
    ['chalk, smudged by the copy', 'রং, ছাপ পড়ে ধ্যাবড়া'],
    ['this stroke', 'এই টান'], ['mirror copy', 'আয়নার ছাপ'], ['chalk', 'রং'], ['empty', 'ফাঁকা'],
    ['points', 'পয়েন্ট'], ['point', 'পয়েন্ট'], ['and', 'আর'],
  ],
};
