// Bangla look for Loomhall: "তাঁতঘর", a loom house in Bishnupur where Baluchari, jamdani, Shantipur tant and
// nakshi kantha are all spoken of. Same rules and numbers; the board is reworded into Bengali by ../reword.js
// (whole texts, then sentence patterns, then words). Words (docs/WORDS.md): দান = a turn, চাল = a move, রাউন্ড = a round, মাকু = the shuttle, ঘর = a space or a cell.
import { PROLOGUE, COLOUR_LORE, MOTIF_LORE, PATTERN_LORE } from './lore.js?v=my183q87';
import { PATTERNS, FREE_STEPS, START_SILK, COLOUR_LINE, MOTIF_LINE, PAIR, FIRST, LATER, DISCARD, REFILL_AT, SPACES } from './engine.js?v=my183q87';

const COLOUR = { // classic → [name, where from, a true fact]
  indigo: ['নীল', 'নদিয়া আর যশোরের পুরোনো নীলকুঠি থেকে, যেখানে একদিন চাষিরা নীল বুনতে অস্বীকার করেছিলেন।', '1859-60 সালে বাংলার চাষিরা জোর করে নীল চাষ করানোর বিরুদ্ধে রুখে দাঁড়ান। এই নীল বিদ্রোহ নিয়েই দীনবন্ধু মিত্র লেখেন \'নীল দর্পণ\' নাটক (1860)।'],
  madder: ['লাল', 'লাক্ষার গামলা থেকে, যে রঙে আলতাও হয়।', 'বাংলার পুরোনো লাল রঙের একটা বড় উৎস লাক্ষা: এক রকম ছোট পোকার নিঃসরণ। তা থেকেই রং, গালা আর আলতা তৈরি হত।'],
  saffron: ['জাফরানি', 'কাঁচা হলুদ বাটা আর জাফরানের কৌটো থেকে।', 'গায়ে হলুদের দিনে কনেকে হলুদ মাখানো হয়, হলুদ শাড়িও পরানো হয়। কাপড়ে হলুদ রং ধরাতে বাংলায় বহুকাল কাঁচা হলুদ চলেছে, যদিও রোদে সে রং তাড়াতাড়ি ফিকে হয়।'],
  green: ['সবুজ', 'দুটো গামলা থেকে: আগে হলুদ, তারপর নীলে এক ডুব।', 'প্রকৃতিতে পাকা সবুজ রং প্রায় মেলে না। তাই রংরেজরা আগে সুতো হলুদ করে নিতেন, তারপর নীলে ডুবিয়ে সবুজ বানাতেন।'],
  ivory: ['ঘিয়ে', 'মুর্শিদাবাদের গরদ থেকে, যে রেশম রং না করেই বোনা হয়।', 'গরদ হল না-রাঙানো রেশমের শাড়ি: ঘিয়ে জমিন, লাল পাড়। পুজোর দিনে গরদ পরার চল বহু পুরোনো।'],
};
const MOTIF = { // classic → [name, story]
  leaf: ['পাতা', 'নকশিকাঁথায় পাতা, লতা আর ফুলই সবচেয়ে চেনা নকশা। পুরোনো শাড়ির কয়েক পরত একসঙ্গে রেখে ছোট ছোট ফোঁড়ে সেলাই করে কাঁথা হয়। জসীমউদ্দীনের কাব্য \'নকশী কাঁথার মাঠ\' বেরিয়েছিল 1929 সালে।'],
  star: ['তারা', 'জামদানির তাঁতি বোনার সময় হাতে ছোট ছোট সুতো গুঁজে গুঁজে তারা আর ফুল ফোটান। 2013 সালে ইউনেস্কো জামদানি বয়নকে মানবজাতির অধরা সাংস্কৃতিক ঐতিহ্যের তালিকায় তোলে।'],
  wave: ['ঢেউ', 'শান্তিপুর ভাগীরথীর পাড়ের তাঁতের শহর। সেখানকার হালকা সুতির শাড়ি নদীর হাওয়ায় ঢেউয়ের মতোই দোলে।'],
  diamond: ['বরফি', 'বরফি মিষ্টির মতো কোনাকুনি চৌকো বলে এই নকশার নাম বরফি। শাড়ির জমিনে আর কাঁথার কোণে এমন নকশা খুব চেনা।'],
};
const PATTERN = { // classic name → [Bengali name, rule text, story]
  'Corner Knots': ['চার কোণের গিঁট', 'চার কোণ একই রঙের', 'পুরোনো তাঁতিরা কাপড় শেষ হলে চার কোণে একই সুতোর গিঁট দিতেন, যাতে সবাই বোঝে কাজ শেষ।'],
  'Dye Pool': ['রঙের গামলা', 'একই রঙের একটা 2×2 চৌকো', 'রঙের গামলা থেকে চুঁইয়ে পড়া রঙে উঠোনে যে চৌকো দাগ পড়ে, তারই নামে এই নকশা।'],
  'Rainbow Thread': ['রামধনু সুতো', 'কোনাকুনি চারটে আলাদা রং', 'চার রকম বেঁচে যাওয়া সুতো দিয়ে কোনাকুনি বোনা, ঠিক নকশিকাঁথার মতো: পুরোনো জিনিসে নতুন সাজ।'],
  'Heart of the Cloth': ['কাপড়ের মাঝখান', 'মাঝের 2×2-তে চারটে আলাদা নকশা', 'খদ্দের কাপড় ভাঁজ করে আগে মাঝখানটা দেখে। তাই মাঝের চার ঘরে চার নকশা থাকলে তাঁতঘর পুরস্কার দেয়।'],
  'Warp of Many Dyes': ['টানায় নানা রং', 'একটা কলামে চারটে আলাদা রং', 'তাঁতে লম্বালম্বি টান করা সুতোকে বলে টানা, আর মাকু যে সুতো আড়াআড়ি বয়ে নিয়ে যায় তা পোড়েন। টানায় চার রং মানে চারটে গামলা একসঙ্গে সামলানো।'],
  'Weft of Many Dyes': ['পোড়েনে নানা রং', 'একটা সারিতে চারটে আলাদা রং', 'বালুচরীর আঁচলে রেশমি সুতোয় রামায়ণ-মহাভারতের দৃশ্য ফুটে ওঠে। নামটা এসেছে মুর্শিদাবাদের বালুচর গ্রাম থেকে; আজ এই শাড়ি বোনা হয় বিষ্ণুপুরে।'],
  'Four Winds': ['চার দিক', 'চার কোণে চারটে আলাদা নকশা', 'চার কোণে চার নকশা মানে কাপড় যাবে দূরদেশে। বাংলার মসলিন একসময় সত্যিই পাড়ি দিত বহু দূরের দেশে।'],
  'Ladder Stitch': ['সিঁড়ি', 'কোনাকুনি একই নকশা', 'বিষ্ণুপুরের পোড়ামাটির মন্দিরের গায়ে নকশা যেমন ধাপে ধাপে ওঠে, এই নকশাও তেমন এক কোণ থেকে আরেক কোণে চড়ে।'],
  'Border Band': ['পাড়', 'একটা সারিতে একই নকশা', 'বাঙালি শাড়ির অর্ধেক পরিচয় তার পাড়ে। লালপাড় সাদা শাড়ি দেখলেই পুজোর কথা মনে পড়ে।'],
  'Pillar': ['থাম', 'একটা কলামে একই নকশা', 'চণ্ডীমণ্ডপের চার থামের নামে এই নকশা: ওপর থেকে নিচে একই নকশার খাড়া সারি।'],
};
const PT = Object.values(PATTERNS);
const ptBn = name => PATTERN[name];

const BOARD = [ // whole text nodes
  ['The wheel', 'চাকা'], ['Your cloth', 'তোমার কাপড়'], ['Guild patterns', 'তাঁতঘরের নকশা'], ['· tap one for its story', '· ছুঁলেই তার গল্প'], ['Weavers', 'তাঁতিরা'], ['Hall log', 'তাঁতঘরের খবর'],
  ['in the bag', 'থলিতে'], ['Dyes and motifs, tap for a story:', 'রং আর নকশা, ছুঁলেই গল্প:'], ['The story', 'গল্পটা'], ['free', 'বিনা খরচে'],
  ['Weave', 'বোনো'], ['Undo', 'ফেরাও'], ['Pick another space', 'অন্য ঘর বাছো'],
  [`Tap a space on the wheel. Up to ${FREE_STEPS} steps is free; each step beyond costs 1 silk.`, `চাকার একটা ঘর ছোঁও। ${FREE_STEPS} ঘর পর্যন্ত বিনা খরচে; তার পরে প্রতি ঘরে 1 রেশম।`],
  ['Last round', 'শেষ রাউন্ড'], ['Last round.', 'শেষ রাউন্ড।'], ['Cloths judged', 'কাপড়ের বিচার হল'], ['Your turn', 'তোমার দান'],
  ['Your cloth wins the guild prize', 'হাতের কাজ বটে! তোমার কাপড়ই তাঁতঘরের সেরা'],
  ['Start a rematch with the same players, or close the table.', 'একই দল নিয়ে আরেকবার খেলো, নয়তো টেবিল বন্ধ করো।'],
  ['Waiting for the host to start a rematch.', 'হোস্ট আবার শুরু করলেই খেলা শুরু।'],
  ['Sending your weave…', 'তোমার বুনন পাঠাচ্ছি…'], ['One moment.', 'একটু দাঁড়াও।'],
  ['Weave each tile into an empty cell, then press Weave.', 'প্রতিটা টুকরো একটা ফাঁকা ঘরে বসাও, তারপর \'বোনো\' টেপো।'],
  ['Move the shuttle: tap a space with tiles on the wheel.', 'মাকু চালাও: চাকার যে ঘরে টুকরো আছে, সেটা ছোঁও।'],
  ['You are watching this game.', 'তুমি খেলাটা দেখছ।'],
  ['They seem to be offline. The game waits for them to come back.', 'মনে হচ্ছে ওর নেট গেছে। ও ফিরলে আবার খেলা চলবে।'],
  ['Their weave appears as soon as they make it.', 'ওর তাঁত চলছে, খটাখট শুনছ? বোনা হলেই দেখবে।'],
  ['You', 'তুমি'], ['Bot', 'বট'], ['Offline', 'অফলাইন'], ['See results', 'ফল দেখো'], ['Rematch', 'আরেকবার'], ['Close', 'বন্ধ করো'],
  ['Rows and columns of one colour', 'এক রঙের সারি আর কলাম'], ['Rows and columns of four motifs', 'চার নকশার সারি আর কলাম'],
  ['Matching side-by-side pairs', 'পাশাপাশি মিলের জোড়া'], ['Guild patterns', 'তাঁতঘরের নকশা'], ['Silk left', 'হাতে থাকা রেশম'], ['Tiles cut away', 'বাদ যাওয়া টুকরো'], ['Total', 'মোট'],
  ['Your score:', 'তোমার পয়েন্ট:'],
  ['The guild hall opens.', 'তাঁতঘর খুলল, চাকায় সুতো উঠল।'], ['weaves first.', 'আগে বুনবে।'], ['The guild has judged the cloths.', 'তাঁতঘরে কাপড়ের বিচার শেষ।'],
  ['had no move and passed.', 'বোনার মতো কিছু পেল না, দান ছেড়ে দিল।'],
  ['Finished a line: +1 silk.', 'একটা সারি বা কলাম পুরো হল: +1 রেশম।'],
  [`No room for 1 tile: −${DISCARD}.`, `একটা টুকরোর জায়গা নেই: −${DISCARD}।`],
  ["'s cloth is full. This is the last round.", '-এর কাপড় ভরে গেছে। এটাই শেষ রাউন্ড।'],
  ['Silk', 'রেশম'],
  // errors from the server
  ['The weaving is over.', 'বোনা শেষ।'], ["It isn't your turn.", 'এখন তোমার দান নয়।'], ['Unknown move.', 'এই চাল চলবে না।'],
  ['Pick a space on the wheel.', 'চাকার একটা ঘর বাছো।'], ['The shuttle has to move at least one space.', 'মাকুকে অন্তত এক ঘর এগোতে হবে।'],
  ['That space is empty.', 'ওই ঘর ফাঁকা।'], ['Choose 1 empty cell for the tile.', 'টুকরোর জন্য একটা ফাঁকা ঘর বাছো।'],
  ['Tiles can only go into empty cells of your cloth.', 'টুকরো শুধু তোমার কাপড়ের ফাঁকা ঘরেই বসে।'], ['Each tile needs its own cell.', 'প্রতিটা টুকরোর আলাদা ঘর চাই।'],
];

export const BANGLA = {
  title: 'তাঁতঘর',
  rules: `<details class="rules" data-keep><summary>তাঁতঘর কীভাবে খেলবে</summary><ul>
  <li><b>লক্ষ্য:</b> সবচেয়ে সরেস কাপড় বোনা, মানে সবচেয়ে বেশি পয়েন্ট। প্রত্যেকে নিজের 4×4 কাপড় বোনে। চাকায় ${SPACES}টা ঘর, প্রতিটায় দুটো করে সুতোর টুকরো, আর একটা মাকু।</li>
  <li><b>নিজের দানে</b> মাকু ঘড়ির কাঁটার দিকে এগিয়ে দাও। ${FREE_STEPS} ঘর পর্যন্ত বিনা খরচে; তার পরে প্রতি ঘরে 1 রেশম। মাকু যেখানে থামে সেখানকার <b>দুটো টুকরোই</b> নাও, আর কাপড়ের ফাঁকা ঘরে বুনে দাও। বোনা টুকরো আর সরানো যায় না।</li>
  <li>সামনের ${FREE_STEPS}টে ঘরই ফাঁকা হলে, টুকরো-থাকা প্রথম ঘরে যাওয়া বিনা খরচে। কাপড়ে জায়গা না থাকলে টুকরো বাদ যায়, প্রতিটায় −${DISCARD} পয়েন্ট।</li>
  <li>${REFILL_AT}টে বা তার বেশি ঘর ফাঁকা হলে, প্রতিটা ফাঁকা ঘরে থলি থেকে দুটো করে নতুন টুকরো আসে।</li>
  <li><b>রেশম:</b> প্রথম তাঁতি শুরু করে ${START_SILK} রেশম নিয়ে, তার পরের প্রত্যেকে আগের জনের চেয়ে 1 বেশি পায় (দুজনের খেলায় 2 বেশি)। একটা সারি বা কলাম পুরো করলে 1 রেশম। শেষে প্রতিটা না-খরচ রেশম 1 পয়েন্ট।</li>
  <li><b>পয়েন্ট:</b> একই রঙের পুরো সারি বা কলাম ${COLOUR_LINE}; চারটে আলাদা নকশার পুরো সারি বা কলাম ${MOTIF_LINE}; পাশাপাশি একই নকশার প্রতিটা জোড়া ${PAIR}।</li>
  <li><b>তাঁতঘরের নকশা:</b> তিনটে খোলা থাকে। যে প্রথম কোনোটা পুরো করে সে পায় ${FIRST}, পরে যারা করে তারা ${LATER}।</li>
  <li>কারও কাপড় ভরে গেলে রাউন্ডটা শেষ অবধি চলে, তারপর কাপড়ের বিচার। যার পয়েন্ট সবচেয়ে বেশি, জিত তার। সমান হলে যার মাকু কম চলেছে, সে এগিয়ে; তাতেও সমান হলে যার রেশম বেশি।</li></ul></details>`,
  exact: [
    [PROLOGUE, 'বসন্ত এলেই বিষ্ণুপুরের তাঁতঘরে তাঁতিরা জড়ো হয়। শীত ফুরোতেই রংরেজরা গামলায় রং গুলেছেন, আর রোদে শুকোনো সুতো উঠেছে দরজার পাশের বড় চাকায়। চাকা ঘিরে মাকু ঘোরে, যেখানে থামে সেখানকার সুতো যার দান তার। একবার বোনা হলে আর খোলা যায় না। চৈত্রের শেষে তাঁতঘরে সব কাপড় টাঙানো হয়, আর সেরা কাপড়ের তাঁতি পান পুরস্কার।'],
    ...Object.keys(COLOUR).flatMap(c => [[COLOUR_LORE[c][0], COLOUR[c][1]], [COLOUR_LORE[c][1], COLOUR[c][2]]]),
    ...Object.keys(MOTIF).map(m => [MOTIF_LORE[m], MOTIF[m][1]]),
    ...Object.keys(PATTERN).map(k => [PATTERN_LORE[k], PATTERN[k][2]]),
    // pattern rule texts, as the cards and the story sheet show them
    ...PT.flatMap(p => [[`${p.text}, anywhere`, `${ptBn(p.name)[1]}, যেকোনো জায়গায়`], [`${p.text}, anywhere in the cloth.`, `${ptBn(p.name)[1]}, কাপড়ের যেকোনো জায়গায়।`], [`${p.text}.`, `${ptBn(p.name)[1]}।`]]),
    ...BOARD,
  ],
  patterns: [
    // score lines in the shared results panel
    ['^(\\d+) steps?$', 'মাকু চলেছে $1 ঘর'],
    // error pop-ups and suggested moves (shown outside the board)
    ['^That costs (\\d+) silk and you have (\\d+)\\.$', 'খরচ $1 রেশম, তোমার আছে $2।'],
    ['^Choose (\\d+) empty cells, one for each tile\\.$', 'প্রতিটা টুকরোর জন্য একটা করে, মোট $1টা ফাঁকা ঘর বাছো।'],
    ['^Take (.+) from space (\\d+) \\(free\\), weave at (.+)$', '$2 নম্বর ঘর থেকে $1 নাও (বিনা খরচে), বসাও: $3'],
    ['^Take (.+) from space (\\d+) \\((\\d+) silk\\), weave at (.+)$', '$2 নম্বর ঘর থেকে $1 নাও ($3 রেশম), বসাও: $4'],
    // the wheel
    ['^The wheel · (\\d+) tiles in the bag$', 'চাকা · থলিতে আরও $1টা টুকরো'],
    ['^Space (\\d+): ', '$1 নম্বর ঘর: '],
    [', the shuttle is here', ', মাকু এখানে'],
    [', (\\d+) steps?', ', $1 ঘর দূরে'],
    [', free', ', বিনা খরচে'],
    [", you can't afford it", ', রেশমে কুলোবে না'],
    [', chosen', ', বাছা হয়েছে'],
    ['^(\\w+): read its story$', '$1: গল্প পড়ো'],
    // the tray and the cloth
    ['row (\\d+), column (\\d+)', 'সারি $1, কলাম $2'],
    [', woven at ', ', বসেছে: '],
    [', no room: cut away', ', জায়গা নেই: বাদ যাবে'],
    [', weaving next', ', এবার এটা বসবে'],
    [', placed this turn', ', এই দানে বসানো'],
    [', tap to weave here', ', ছুঁলে এখানে বুনবে'],
    [': empty', ': ফাঁকা'],
    ['^This weave: ([+−-]?\\d+) points now, after (\\d+) silk\\.$', 'এই বুননে এখনই $1 পয়েন্ট, $2 রেশম খরচ ধরে।'],
    ['^This weave: ([+−-]?\\d+) points now\\.$', 'এই বুননে এখনই $1 পয়েন্ট।'],
    ['^Tap an empty cell of your cloth for the (.+)\\.$', 'কাপড়ের একটা ফাঁকা ঘর ছোঁও, সেখানে $1 বসবে।'],
    ['^Your cloth · (-?\\d+) points$', 'তোমার কাপড় · $1 পয়েন্ট'],
    ['^Row (\\d+): ', 'সারি $1: '],
    ['^Column (\\d+): ', 'কলাম $1: '],
    [': scores nothing$', ': কোনো পয়েন্ট নেই'],
    [': scores (\\d+)$', ': $1 পয়েন্ট'],
    ['one colour so far', 'এখনও অবধি এক রং'],
    ['all different motifs so far', 'এখনও অবধি সব নকশা আলাদা'],
    ["\\+N a finished line's points", '+N মানে পুরো সারির পয়েন্ট'],
    // patterns
    ['^Open · first \\+(\\d+), later \\+(\\d+)$', 'খোলা · প্রথমে +$1, পরে +$2'],
    ['\\. Read its story$', '। গল্প পড়ো'],
    ['^(\\d+) points for every full row or column of this one colour\\.$', 'শুধু এই রঙের প্রতিটা পুরো সারি বা কলামে $1 পয়েন্ট।'],
    ['^(\\d+) point for every pair of side-by-side tiles with the same motif\\.$', 'একই নকশার প্রতিটা পাশাপাশি জোড়ায় $1 পয়েন্ট।'],
    ['^First completed by (.+) for (\\d+)\\. Anyone else who completes it scores (\\d+)\\.$', '$1 প্রথম পুরো করে $2 পেয়েছে। পরে যে পুরো করবে, সে পাবে $3।'],
    ['^Not yet completed\\. The first weaver to complete it scores (\\d+), anyone later (\\d+)\\.$', 'এখনও কেউ পুরো করেনি। প্রথম যে করবে সে পাবে $1, পরে যারা করবে তারা $2।'],
    // status and weavers
    ["^(.+)'s cloth wins the guild prize$", '$1-এর কাপড়ই তাঁতঘরের সেরা'],
    ['^(.+) is weaving…$', '$1 বুনছে…'],
    ['^Round (\\d+)\\.$', 'রাউন্ড $1।'],
    ['^Round (\\d+)$', 'রাউন্ড $1'],
    ["^(.+)'s turn$", '$1-এর দান'],
    ["^Look at (.+)'s cloth$", '$1-এর কাপড় দেখো'],
    ["^(.+)'s cloth$", '$1-এর কাপড়'],
    ['^(\\d+) tiles? woven$', '$1টা টুকরো বোনা'],
    ['^(\\d+) steps? of shuttle$', 'মাকু চলেছে $1 ঘর'],
    // results
    ['^(.+) wins$', '$1 জিতল!'],
    ["^The guild's judging after (\\d+) rounds\\.$", '$1 রাউন্ড শেষে তাঁতঘরের বিচার।'],
    ['^(-?\\d+) points · (\\d+) steps?$', '$1 পয়েন্ট · মাকু চলেছে $2 ঘর'],
    // log lines (the part after the bold name)
    ['^moved the shuttle (\\d+) spaces? and wove nothing\\.$', 'মাকু $1 ঘর এগোল, কিছুই বোনা হল না।'],
    ['^moved the shuttle (\\d+) spaces? for (\\d+) silk and wove (.+) and (.+)\\.$', '$2 রেশম খরচ করে মাকু $1 ঘর এগিয়ে $3 আর $4 বুনল।'],
    ['^moved the shuttle (\\d+) spaces? for (\\d+) silk and wove (.+)\\.$', '$2 রেশম খরচ করে মাকু $1 ঘর এগিয়ে $3 বুনল।'],
    ['^moved the shuttle (\\d+) spaces? and wove (.+) and (.+)\\.$', 'মাকু $1 ঘর এগিয়ে $2 আর $3 বুনল।'],
    ['^moved the shuttle (\\d+) spaces? and wove (.+)\\.$', 'মাকু $1 ঘর এগিয়ে $2 বুনল।'],
    ['^Finished (\\d+) lines: \\+(\\d+) silk\\.$', '$1টা সারি-কলাম পুরো হল: +$2 রেশম।'],
    ['^Completed (.+) first: \\+(\\d+)\\.$', 'সবার আগে $1 পুরো করল: +$2।'],
    ['^Completed (.+): \\+(\\d+)\\.$', '$1 পুরো করল: +$2।'],
    ['^No room for (\\d+) tiles: −(\\d+)\\.$', '$1টা টুকরোর জায়গা নেই: −$2।'],
    ['^The wheel is refilled with (\\d+) new tiles\\.$', 'চাকায় নতুন $1টা টুকরো এল।'],
  ],
  words: [
    ['Loomhall', 'তাঁতঘর'],
    ...Object.keys(COLOUR).map(c => [c[0].toUpperCase() + c.slice(1), COLOUR[c][0]]),
    ...Object.keys(MOTIF).map(m => [m[0].toUpperCase() + m.slice(1), MOTIF[m][0]]),
    ...Object.entries(PATTERN).flatMap(([k, [b]]) => [[k, b]]),
    ...PT.map(p => [p.text, ptBn(p.name)[1]]),
    ['silk', 'রেশম'], ['Silk', 'রেশম'], ['points', 'পয়েন্ট'], ['point', 'পয়েন্ট'], ['and', 'আর'], ['empty', 'ফাঁকা'],
  ],
};
