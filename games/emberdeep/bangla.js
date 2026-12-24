// Bangla look for Emberdeep: "রানিগঞ্জ", the Raniganj coalfield on the Damodar in western Bengal, where coal
// mining in India began in 1774. Same rules and cards. BANGLA has every word of view.js CLASSIC (names, lore,
// prologue), and its exact/patterns/words reword the board's remaining English through ../reword.js.
// Written to docs/WORDS.md: দান = a turn, চাল = a move, রাউন্ড = a round, 0-9 digits; ধন = gems, তাস = a card,
// ঝুড়ি = the cart, খাদ = the cave (the deck), ধস = a cave-in, ঝুড়ি তোলো = haul out, জমা = banked.
import { GOAL, CAVE_IN, DEEP, DEEP_BONUS, LANTERNS, TIMBER } from './engine.js?v=my183q87';

const PROLOGUE = 'ভারতে কয়লা তোলার শুরু বাংলায়। 1774 সালে ইস্ট ইন্ডিয়া কোম্পানির জন সামনার আর সুয়েটোনিয়াস গ্রান্ট হিটলি দামোদরের পাড়ে রানিগঞ্জে প্রথম কয়লা খোঁড়ার অনুমতি পান। পরে 1830-এর দশকে রবীন্দ্রনাথের ঠাকুরদা দ্বারকানাথ ঠাকুরও রানিগঞ্জের কয়লাখনির মালিক হন। খাদের লোকেরা বলে, মাটির যত গভীরে নামবে, তত দামি জিনিস উঠবে, আর গাঁয়ের বুড়োরা বলেন, মাটির নিচে পোঁতা যক্ষের ধনও মাঝেমধ্যে বেরিয়ে পড়ে। কিন্তু খাদ যতটা দেয়, তার বেশি চাইলেই ছাদ ধসে পড়ে। প্রতি দানে একজন করে ঝুড়ি আর লণ্ঠন নিয়ে সুড়ঙ্গে নামে।';

/** Cave card id → [title, true fact, what it does in the game]. */
const LORE = {
  g1: ['কয়লা', 'কয়লাকে লোকে আদর করে বলে কালো হীরে। হাওড়া থেকে আসানসোল হয়ে ধানবাদ যায় যে ট্রেন, তার নামও তাই ব্ল্যাক ডায়মন্ড এক্সপ্রেস। রানিগঞ্জ-আসানসোলের কয়লাতেই একসময় বাংলার রেলগাড়ি আর কলকারখানা চলত।', 'দাম 1।'],
  g2: ['কড়ি', 'একসময় বাংলার হাটবাজারে ছোটখাটো কেনাবেচা চলত সামুদ্রিক শামুকের খোল, কড়ি দিয়ে; উনিশ শতকের গোড়া পর্যন্তও। সেই দিনের স্মৃতি আজও কথায় টিকে আছে: টাকাকড়ি, কানাকড়ি।', 'দাম 2।'],
  g3: ['রুপোর টাকা', '"টাকা" কথাটা এসেছে সংস্কৃত "টঙ্ক" থেকে। বাংলার সুলতানরা রুপোর যে মুদ্রা ছাপতেন, তাকে বলা হত টঙ্কা। সেই নামই আজ বাংলাদেশের মুদ্রার নাম, আর পশ্চিমবঙ্গে রুপিকেও সবাই টাকাই বলে।', 'দাম 3।'],
  g4: ['সোনার মোহর', 'মোহর হল সোনার মুদ্রা। মোগল বাদশারা মোহর ছাপতেন, পরে ইস্ট ইন্ডিয়া কোম্পানিও কলকাতার টাঁকশালে মোহর তৈরি করত। বাংলার পুরোনো গল্পে জমিদারের সিন্দুক মানেই মোহরে ঠাসা।', 'দাম 4।'],
  g5: ['হীরে', 'হীরে আর কয়লা আসলে একই জিনিস, কার্বন; শুধু হীরের পরমাণুগুলো প্রচণ্ড চাপে আর তাপে আঁটসাঁট করে সাজানো। তাই বাংলায় খুব গুণী ছেলেকে বলে "হীরের টুকরো ছেলে"।', 'দাম 5; গোটা খাদে মাত্র দুটো।'],
  crack: ['ফাটল', 'রানিগঞ্জ-আসানসোলের কোনো কোনো জায়গায় পুরোনো খাদের ওপরে মাটি বসে যায়, বাড়ির দেয়ালে ফাটল ধরে। পুরোনো খনিতে ছাদ ধরে রাখার জন্য কয়লারই মোটা থাম রেখে দেওয়া হত, সেই থাম কেটে নিলেই বিপদ।', 'এক দানে 4টে ফাটল হলেই সুড়ঙ্গে ধস নামে।'],
  timber: ['শালের খুঁটি', 'শাল কাঠ খুব শক্ত আর টেকসই, সহজে পচে না। বাঁকুড়া, পুরুলিয়া, ঝাড়গ্রামের জঙ্গলমহলে শালের বন। রেললাইনের স্লিপার থেকে খাদের ছাদ ঠেকানোর খুঁটি, সবেতেই একসময় শাল কাঠ লাগত।', 'সুড়ঙ্গ ঠেকায়, 2টো ফাটল সারিয়ে দেয়।'],
  lantern: ['লণ্ঠন', 'বিদ্যুতের আলোর আগে খনিতে খোলা শিখার আলো ছিল বিপজ্জনক, কারণ খনির গ্যাসে আগুন ধরে যেত। 1815 সালে হামফ্রি ডেভি জালি-ঘেরা নিরাপদ বাতি বানান। কাছে গ্যাস থাকলে সেই বাতির শিখার মাথায় নীলচে টুপি দেখা দিত।', 'পরের তাসে উঁকি দাও। গোটা খেলায় 3 বার।'],
};

/** Whole texts (trimmed text nodes, aria-labels and the server's error messages). */
const EXACT = [
  // headings, labels and buttons
  ['· tap a card for its story', '· তাস ছুঁলেই তার গল্প'], ['Face-down card', 'উপুড় করা তাস'],
  ['next', 'পরের'], ['peeked', 'দেখা হল'], ['Dig', 'খোঁড়ো'], ['Haul out', 'ঝুড়ি তোলো'], ['Haul out!', 'ঝুড়ি তোলো!'],
  ['Next card:', 'পরের তাস:'], ['Last round', 'শেষ রাউন্ড'], ['Last round.', 'শেষ রাউন্ড!'], ["You've banked", 'তোমার জমা'],
  ['See results', 'ফল দেখো'], ['Rematch', 'আরেকবার'], ['Close', 'বন্ধ করো'], ['You', 'তুমি'], ['Bot', 'বট'], ['Offline', 'অফলাইন'],
  // status
  ['Start a rematch with the same players, or close the table.', 'একই দল নিয়ে আরেকবার খেলো, নয়তো টেবিল বন্ধ করো।'],
  ['Waiting for the host to start a rematch.', 'হোস্ট আবার শুরু করলেই খেলা শুরু।'],
  ['Sending…', 'পাঠাচ্ছি…'], ['One moment.', 'একটু দাঁড়াও।'], ['Your turn to dig', 'তোমার দান, খোঁড়ো'], ['Flip your first card.', 'প্রথম তাসটা ওলটাও।'],
  ['You are watching this game.', 'তুমি খেলাটা দেখছ।'],
  ['They seem to be offline. The game waits for them to come back.', 'মনে হচ্ছে ওর নেট গেছে। ও ফিরলে আবার খেলা চলবে।'],
  // log lines (the part after the bold name)
  ['digs first.', 'আগে খুঁড়তে নামবে।'], ['passed.', 'দান ছেড়ে দিল।'],
  ['shored up the pit with a balli.', 'শালের খুঁটি পুঁতে সুড়ঙ্গ ঠেকাল।'], ['shored up the tunnel with timber.', 'শালের খুঁটি পুঁতে সুড়ঙ্গ ঠেকাল।'],
  // error messages from the server
  ['The mine has closed.', 'খাদ বন্ধ হয়ে গেছে।'], ["It isn't your turn.", 'এখন তোমার দান নয়।'], ['Unknown move.', 'এই চাল চলবে না।'],
  ['Your lantern is out of oil.', 'তোমার লণ্ঠনে আর তেল নেই।'], ['You can already see the next card.', 'পরের তাস তো দেখাই যাচ্ছে।'],
  ['Dig at least once before hauling out.', 'ঝুড়ি তোলার আগে অন্তত একবার খোঁড়ো।'],
  // suggested moves without numbers
  ['Dig on (the next card caves the tunnel in!)', 'আরও খোঁড়ো (পরের তাসেই ধস নামবে!)'], ['Dig on (the next card is safe)', 'আরও খোঁড়ো (পরের তাস নিরাপদ)'],
];

const PATTERNS = [
  // cards, meters and screen-reader labels
  ['^(.+), worth (\\d+) plus (\\d+)$', '$1, দাম $2, সঙ্গে আরও $3'],
  ['^(.+), worth (\\d+)$', '$1, দাম $2'],
  ['^(.+), removes (\\d+) cracks$', '$1, $2টো ফাটল সারায়'],
  ['^(\\d+) of (\\d+) cracks$', '$2টার মধ্যে $1টা ফাটল'],
  ['^(\\d+) cracks?$', '$1টা ফাটল'],
  ['^(\\d+) lanterns left$', '$1টা লণ্ঠন বাকি'],
  // tunnel and cave
  ['^Your dig · (\\d+) cards?$', 'তোমার খোঁড়াখুঁড়ি · $1টা তাস'],
  ["^(.+)'s dig · (\\d+) cards?$", '$1-এর খোঁড়াখুঁড়ি · $2টা তাস'],
  ['^Left in (.+?) · (\\d+) cards?$', '$1-এ বাকি · $2টা তাস'],
  ['^Left in (.+)$', '$1-এ বাকি'],
  ['^(.+): from card (\\d+) on, gems are worth \\+(\\d+)\\.$', '$1: $2 নম্বর তাস থেকে প্রতিটা ধনের দাম +$3।'],
  ["^You're in the (.+): every gem is worth \\+(\\d+)\\.$", 'তুমি এখন $1-এ: প্রতিটা ধনের দাম +$2।'],
  ['^Haul out · bank (\\d+)$', 'ঝুড়ি তোলো · জমা $1'],
  ['^Peek \\((\\d+) left\\)$', 'উঁকি দাও ($1টা বাকি)'],
  ['^Your (.+) shows the next card means a (.+)\\.$', '$1-এর আলোয় দেখা যাচ্ছে, পরের তাসেই $2!'],
  ['^Your (.+) shows the next card is safe\\.$', '$1-এর আলোয় দেখা যাচ্ছে, পরের তাস নিরাপদ।'],
  ['^chance of a (.+)\\.$', '$1-এর ভয়।'],
  ['^Odds for you on the next card:$', 'পরের তাসে তোমার ঝুঁকি:'],
  ['^Odds for (.+) on the next card:$', 'পরের তাসে $1-এর ঝুঁকি:'],
  ['^(.+), about \\+([\\d.]+) gems\\.$', '$1-এর ভয়, গড়ে +$2 ধন।'],
  // status and players
  ['^(.+) is digging…$', '$1 খুঁড়ছে…'],
  ['^(.+) is digging$', '$1 খুঁড়ছে'],
  ['^Round (\\d+)\\.$', 'রাউন্ড $1।'],
  ['^Round (\\d+)$', 'রাউন্ড $1'],
  ['^Dig deeper, haul out to bank your (.+), or peek with your (.+)\\.$', 'আরও গভীরে খোঁড়ো, $1 তুলে জমা করো, নয়তো $2 জ্বেলে উঁকি দাও।'],
  ['^Watch their (.+), and hope for a (.+)\\.$', 'ওর $1-এর দিকে নজর রাখো, আর মনে মনে বলো: নামুক ধস!'],
  ['^(.+) · first to (\\d+)$', '$1 · লক্ষ্য $2'],
  ['^best haul (\\d+)$', 'সেরা ঝুড়ি $1'],
  ['^(\\d+) ধস$', '$1 বার ধস'],
  // results
  ['^(.+) wins$', '$1 জিতল'],
  ['^Gems banked after (\\d+) rounds?\\.$', '$1 রাউন্ড শেষে কার কত ধন জমা।'],
  ['^(\\d+) gems · best haul (\\d+)$', '$1 ধন · সেরা ঝুড়ি $2'],
  // log lines (the part after the bold name)
  ['^found (.+) \\((\\d+) \\+(\\d+) deep\\)\\.$', '$1 পেল ($2, গভীরে +$3)।'],
  ['^found (.+) \\((\\d+)\\)\\.$', '$1 পেল ($2)।'],
  ['^hit (\\d+) cracks: (\\d+) of (\\d+)\\.$', 'খুঁড়তেই $1টে ফাটল দেখা দিল: মোট $2/$3।'],
  ['^hit a crack: (\\d+) of (\\d+)\\.$', 'খুঁড়তেই একটা ফাটল দেখা দিল: মোট $1/$2।'],
  ['^lit a (.+) to peek at the next card\\.$', '$1 জ্বেলে পরের তাসে উঁকি দিল।'],
  ['^hauled out (\\d+) cards? and banked$', '$1টা তাসের ঝুড়ি তুলে জমা করল'],
  ['^\\(now (\\d+)\\)\\.$', '(এখন মোট $1)।'],
  ['^lost an empty (.+)\\.$', 'কিছু হারায়নি, $1 খালিই ছিল।'],
  ['^lost a (.+) worth (\\d+)\\.$', '$2 দামের ধনভরা $1 খোয়াল।'],
  ['^(.+) ran dry, so the spoil heap was shuffled back in \\((\\d+) cards\\)\\.$', '$1-এর তাস ফুরোল, তাই বাতিল স্তূপের $2টা তাস ঘেঁটে আবার খাদে ফেরানো হল।'],
  ['^reached (\\d+)! The round is finished, then the (?:mine closes|pits close)\\.$', '$1 ছুঁয়ে ফেলল! এই রাউন্ড শেষ হলেই খাদ বন্ধ।'],
  // suggested moves
  ['^Haul out and bank (\\d+) \\(total (\\d+)\\)$', 'ঝুড়ি তুলে $1 জমা করো (মোট হবে $2)'],
  ['^Light your lantern and peek at the next card \\((\\d+) left\\)$', 'লণ্ঠন জ্বেলে পরের তাসে উঁকি দাও ($1টা লণ্ঠন বাকি)'],
  ['^Dig on \\(the next card is safe: \\+(\\d+)\\)$', 'আরও খোঁড়ো (পরের তাস নিরাপদ: +$1)'],
  ['^Dig on \\((\\d+)% chance of a cave-in, gems \\+(\\d+)\\)$', 'আরও খোঁড়ো ($1% ধসের ভয়, প্রতিটা ধন +$2)'],
  ['^Dig on \\((\\d+)% chance of a cave-in\\)$', 'আরও খোঁড়ো ($1% ধসের ভয়)'],
];

export const BANGLA = {
  // the look's words (every key of view.js CLASSIC)
  title: 'রানিগঞ্জ',
  gem: { 1: 'কয়লা', 2: 'কড়ি', 3: 'রুপোর টাকা', 4: 'সোনার মোহর', 5: 'হীরে' },
  crack: 'ফাটল', cracks: 'ফাটল', timber: 'শালের খুঁটি', lantern: 'লণ্ঠন',
  tunnel: 'সুড়ঙ্গ', tunnelOf: 'খোঁড়াখুঁড়ি', cave: 'খাদ', cart: 'ঝুড়ি', inCart: 'ঝুড়িতে',
  caveIn: 'ধস নামল!', caveIns: ['ধস', 'ধস'], miners: 'খনির লোক', log: 'খাদের খবর',
  open: 'রানিগঞ্জের খাদে কাজ শুরু।', closed: 'ভোঁ বাজল: খাদ বন্ধ।', closedTitle: 'খাদ বন্ধ',
  most: 'সবচেয়ে বেশি ধন তুলল', mostYou: 'তুমিই সবচেয়ে বেশি ধন তুললে', deep: 'গভীর স্তর',
  prologue: PROLOGUE, lore: LORE,
  // the rules block, already in Bengali (data-keep: reword leaves it alone)
  rules: `<details class="rules" data-keep><summary>রানিগঞ্জ কীভাবে খেলবে</summary><ul>
  <li>সবার আগে ${GOAL} ধন জমানোর দৌড়। কেউ ${GOAL} ছুঁলে চলতি রাউন্ডটা শেষ করা হয়, যাতে সবাই সমান দান পায়। যার ধন সবচেয়ে বেশি, সে-ই জেতে।</li>
  <li>নিজের দানে <b>খোঁড়ো</b>: খাদ থেকে পরের তাসটা ওলটাও। ধন যায় তোমার ঝুড়িতে, ফাটল জমতে থাকে। শালের খুঁটি ${TIMBER}টো ফাটল সারিয়ে দেয়।</li>
  <li>এক দানে <b>${CAVE_IN}টে ফাটল</b> হলেই ধস: এই দানে ঝুড়িতে যা উঠেছিল, সব যায়।</li>
  <li>প্রথম তাসের পর যখন খুশি <b>ঝুড়ি তোলো</b>: ঝুড়ির ধন জমা হয়, তোমার দান শেষ।</li>
  <li><b>গভীর স্তর:</b> এক দানের ${DEEP} নম্বর তাস থেকে প্রতিটা ধনের দাম ${DEEP_BONUS} বেশি।</li>
  <li><b>লণ্ঠন:</b> গোটা খেলায় ${LANTERNS} বার, ঠিক করার আগে পরের তাসে উঁকি দিতে পারো। সেটা শুধু তুমিই দেখবে।</li>
  <li>খাদের তাস না ফুরোনো পর্যন্ত আর ঘাঁটা হয় না, তাই পাশের তালিকায় ঠিক কী কী বাকি, সবই দেখা যায়।</li></ul></details>`,
  // rewording of the board's remaining English (see ../reword.js)
  exact: EXACT,
  patterns: PATTERNS,
  words: [
    ['Emberdeep', 'রানিগঞ্জ'], ['Quartz', 'কয়লা'], ['Amber', 'কড়ি'], ['Jade', 'রুপোর টাকা'], ['Sapphire', 'সোনার মোহর'], ['Ruby', 'হীরে'],
    ['gems', 'ধন'], ['gem', 'ধন'], ['cards', 'তাস'], ['card', 'তাস'],
  ],
};
