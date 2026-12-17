// Bangla look for Tidemark: "নদীর হাট", a river market at dawn in Bengal. Same rules and numbers; the board
// is reworded into Bengali by ../reword.js (whole texts, then sentence patterns, then words). Content
// reviewed for natural চলিত Bengali: দান = a turn, দফা = a round, never চাল for a move.
import { GOOD_LORE, ORDER_LORE } from './lore.js?v=mxrjam66';
import { START_COINS, DOCK_PAY, DISCOUNT, HAND, LEFTOVER } from './engine.js?v=mxrjam66';

const GOOD = { // classic → [name, where from (replaces "From …"), a true fact]
  rice: ['চাল', 'বর্ধমানের ধানখেত থেকে, যেখানে সুগন্ধি গোবিন্দভোগ ফলে।', 'গোবিন্দভোগ ছোট দানার, মিষ্টি গন্ধের চাল। বাংলার বহু মন্দিরে, আর দুর্গাপুজোর ভোগের খিচুড়িতে এই চালই রান্না হয়।'],
  mango: ['আম', 'মালদা আর মুর্শিদাবাদের আমবাগান থেকে।', 'মালদার ফজলি আর ল্যাংড়া, মুর্শিদাবাদের হিমসাগর: বাংলার আম নিয়ে গর্বের শেষ নেই। একশো বছরের পুরোনো আমগাছেও আজও আম ধরে।'],
  fish: ['ইলিশ', 'পদ্মা আর গঙ্গার নৌকা থেকে, বর্ষার বৃষ্টি মাথায় নিয়ে।', 'ইলিশ থাকে সমুদ্রে, কিন্তু ডিম পাড়তে উজান বেয়ে নদীতে আসে। ইলিশ বাংলাদেশের জাতীয় মাছ। পদ্মার ইলিশ সেরা না গঙ্গার, এ নিয়ে বাঙাল-ঘটির তর্ক আজও মেটেনি।'],
  tea: ['চা', 'দার্জিলিংয়ের পাহাড়ি বাগান থেকে, যেখানে দুটি পাতা একটি কুঁড়ি করে তোলা হয়।', 'দার্জিলিং চাকে অনেকে বলেন \'চায়ের শ্যাম্পেন\'। বসন্তে তোলা ফার্স্ট ফ্লাশের কদর সবচেয়ে বেশি।'],
  silk: ['রেশম', 'মুর্শিদাবাদ আর বিষ্ণুপুরের তাঁত থেকে।', 'বালুচরী শাড়ির নাম এসেছে মুর্শিদাবাদের বালুচর গ্রাম থেকে। আজ বিষ্ণুপুরে বোনা এই শাড়ির আঁচলে রেশমি সুতোয় রামায়ণ-মহাভারতের গোটা দৃশ্য ফুটে ওঠে।'],
};
const ORDERS = { // classic name → [Bengali name, who is buying]
  'Harvest Feast': ['নবান্ন', 'নবান্ন নতুন ধানের উৎসব। নতুন চালের প্রথম ভাগ দিয়ে পায়েস আর পিঠে হয়, সবাই মিলে খায়, পাতে মাছও চাই।'],
  'Temple Offering': ['পুজোর জোগাড়', 'ঠাকুরের নৈবেদ্যর জন্য ঝুড়িভরা আম, আর সারারাত ঢাক বাজানো ঢাকিদের জন্য ভাঁড়ে চা।'],
  "Tailor's Bolt": ['দর্জির থান', 'মোড়ের দর্জি বিয়ের পাঞ্জাবি সেলাই করছেন। সন্ধের আগে রেশমের থান চাই, আর রাত জাগতে এক ভাঁড় চা।'],
  "Fisher's Supper": ['জেলেদের ভাত', 'সারারাত নদীতে কাটিয়ে জেলেরা নিজেদের ধরা মাছ দিয়েই পাহাড়প্রমাণ ভাত খায়।'],
  "Monk's Pantry": ['আশ্রমের ভাঁড়ার', 'নদীর ধারের আশ্রমে যে আসে সে-ই খেতে পায়। কীর্তনের আসরে সারারাত চা ফোটে।'],
  'Village Wedding': ['বিয়েবাড়ি', 'বিয়েবাড়িতে সবকিছুই একটু করে লাগে: মঙ্গলের চাল, আম, মাছ, গুরুজনদের চা আর কনের রেশমি শাড়ি।'],
  "Merchant's Chest": ['সওদাগরের সিন্দুক', 'নদী বেয়ে কলকাতা যাবেন সওদাগর। সিন্দুকে চা আর এক থান রেশম।'],
  'River Picnic': ['চড়ুইভাতি', 'শীতের দুপুরে নদীর চরে চড়ুইভাতি: কলাপাতায় মাছভাজা, আর শেষপাতে আমসত্ত্ব।'],
  "Governor's Banquet": ['জমিদারবাড়ির ভোজ', 'জমিদারবাড়ির রাঁধুনিরা চায় সেরা ইলিশ, দামি চা, আর ঠাকুরদালান সাজাতে রেশম।'],
  'Lantern Festival': ['আকাশপ্রদীপ', 'কার্তিক মাসে লম্বা বাঁশের ডগায় আকাশপ্রদীপ জ্বলে, পূর্বপুরুষদের পথ দেখাতে। নিচে উঠোনে চা আর আমসত্ত্বের আড্ডা।'],
  "Sailor's Rations": ['মাঝির রসদ', 'লম্বা পাড়ি দেবে মাঝি। নৌকায় তুলছে বস্তা বস্তা চাল আর শুঁটকি মাছ।'],
  'Tea Caravan': ['চায়ের চালান', 'দার্জিলিংয়ের চা নামছে কলকাতার নিলামঘরে, সঙ্গে পথের জন্য আমসত্ত্ব। কলকাতায় চায়ের নিলাম চলছে ১৮৬১ সাল থেকে।'],
  'Dowry Gift': ['তত্ত্ব', 'বিয়েতে দুই বাড়ি একে অপরকে সাজিয়ে তত্ত্ব পাঠায়: রেশমি শাড়ি, মিষ্টি আর বছরের সেরা আম।'],
  'Night Kitchen': ['পাইস হোটেল', 'কলকাতার পাইস হোটেলে একশো বছরেরও বেশি ধরে সস্তায় ঘরোয়া মাছ-ভাত মেলে।'],
  'Rice Barge': ['চালের নৌকা', 'বড় কাঠের নৌকা বস্তা বস্তা চাল কিনছে, ভাটির গঞ্জে বেচবে।'],
  'Pearl Diver Party': ['জামাইষষ্ঠী', 'জামাইষষ্ঠীতে শাশুড়িরা জামাইকে পেট পুরে খাওয়ান: মাছের নানা পদ, আর জ্যৈষ্ঠ মাস বলে থালাভরা আম।'],
};
const NEWS = {
  'Monsoon floods the paddies': 'বর্ষার জলে ধানখেত ডুবল',
  'A royal wedding is announced': 'জমিদারবাড়িতে বিয়ের সানাই',
  'Blight in the upriver orchards': 'কালবৈশাখীতে মালদার আমবাগান তছনছ',
  'Record catch at the reef': 'ডায়মন্ড হারবারে রেকর্ড ইলিশ',
  'Tea clippers held up by storms': 'ধসে আটকে গেল দার্জিলিংয়ের টয়ট্রেন',
  'The silk road reopens': 'মুর্শিদাবাদের তাঁতে আবার ব্যস্ততা',
  'Temple festival week': 'পুজোর সপ্তাহ',
  'Drought in the lowlands': 'বাঁকুড়ায় বৃষ্টি নেই, খরা',
  'Fishing ban for the spawning season': 'ডিম পাড়ার মরসুমে ইলিশ ধরা বন্ধ',
  'Bumper tea harvest': 'দার্জিলিংয়ে ফার্স্ট ফ্লাশের বাম্পার ফলন',
  'A merchant fleet drops anchor': 'কলকাতা বন্দরে সওদাগরি জাহাজ',
  'Mango season peaks': 'হিমসাগরের ভরা মরসুম',
  'Calm waters, a quiet market': 'শান্ত নদী, হাট ঝিমোচ্ছে',
  'Spice traders buy up the tea': 'বড়বাজারের মহাজনরা সব চা কিনে নিল',
};
const from = s => 'From ' + s.charAt(0).toLowerCase() + s.slice(1);

const BOARD = [ // whole text nodes
  ['Pier prices', 'ঘাটের দর'], ['· tap a good for its story', '· মাল ছুঁলেই তার গল্প'], ['The river', 'নদী'],
  ['Orders', 'ফরমাশ'], ["· tap one to see who's buying", '· ছুঁলেই দেখবে কে কিনছে'], ['Traders', 'ব্যাপারী'], ['Market log', 'হাটের খবর'],
  ['This round', 'এই দফা'], ['Next round', 'পরের দফা'], ['No price change', 'দরে নড়চড় নেই'], ['rises next', 'এরপর বাড়বে'],
  ['Unsold the longest, so it rises first after the next sale', 'সবচেয়ে বেশিদিন বিকোয়নি, তাই পরের বিক্রিতে এর দরই আগে বাড়বে'],
  ['drifts next', 'এরপর ভেসে যাবে'], ['The river is empty.', 'নদী ফাঁকা।'], ['← downstream boats are cheaper', '← ভাটির দিকের নৌকা সস্তা'],
  ['Buy', 'কেনো'], ['Clear', 'বাদ দাও'], ['Last round', 'শেষ দফা'], ['Last round.', 'শেষ দফা।'], ['Market closed', 'হাট ভাঙল'],
  ['You made the most coins', 'তুমিই সবচেয়ে বেশি টাকা কামালে'],
  ['Start a rematch with the same players, or close the table.', 'একই খেলোয়াড়দের নিয়ে আবার খেলো, নয়তো টেবিল বন্ধ করো।'],
  ['Waiting for the host to start a rematch.', 'হোস্ট আবার খেলা শুরু করলেই শুরু হবে।'],
  ['Sending your move…', 'তোমার দান পাঠানো হচ্ছে…'], ['Sending…', 'পাঠানো হচ্ছে…'], ['One moment.', 'এক মুহূর্ত।'], ['Your turn', 'তোমার দান'],
  ['Buy from the river, tap a good in your hand to sell it, tap an order to fill it, or work the docks.', 'নদী থেকে কেনো, হাতের মাল ছুঁয়ে বেচো, ফরমাশ ছুঁয়ে মেটাও, নয়তো ঘাটে মুটে খাটো।'],
  ['You are watching this game.', 'তুমি খেলাটা দেখছ।'],
  ['They seem to be offline. The game waits for them to come back.', 'মনে হচ্ছে উনি অফলাইন। ফিরে না আসা পর্যন্ত খেলা থেমে থাকবে।'],
  ['Their move appears as soon as they make it.', 'উনি দান দিলেই এখানে দেখা যাবে।'],
  ['Your purse', 'তোমার থলি'], ['You', 'তুমি'], ['Bot', 'বট'], ['Offline', 'অফলাইন'], ['No goods', 'হাত খালি'],
  ['See results', 'ফলাফল দেখো'], ['Rematch', 'আবার খেলো'], ['Fill order', 'ফরমাশ মেটাও'], ['Cancel', 'থাক'], ['Close', 'বন্ধ করো'],
  ['Pays', 'দাম মিলবে'], ['One fewer', 'একটা কম'], ['One more', 'একটা বেশি'],
  ['The market opens at dawn.', 'ভোরে হাট বসল।'], ['goes first.', 'প্রথম দান দেবে।'], ['filled', 'মেটাল'], ['News:', 'খবর:'],
  ['The river is running dry. This is the last round.', 'নদীতে নৌকা ফুরিয়ে আসছে। এটাই শেষ দফা।'], ['The market has closed.', 'হাট ভাঙল।'],
  ['had no move and passed.', 'দেওয়ার মতো দান নেই, তাই ছেড়ে দিল।'],
];

export const BANGLA = {
  title: 'নদীর হাট',
  rules: `<details class="rules" data-keep><summary>নদীর হাট কীভাবে খেলবে</summary><ul>
  <li>সবাই শুরু করে ${START_COINS} টাকা নিয়ে। নিজের দানে (turn) একটা কাজ করো: নদী থেকে <b>কেনো</b>, ঘাটে <b>বেচো</b>, <b>ফরমাশ মেটাও</b> (order), নয়তো <b>ঘাটে মুটে খাটো</b>, মজুরি ${DOCK_PAY} টাকা।</li>
  <li><b>কেনা:</b> একটা নৌকা, নয়তো একই মাল-বোঝাই দুটো নৌকা। নৌকার দাম সেই মালের ঘাটের দর (price), তবে ভাটির দিকের নৌকায় ছাড় (${DISCOUNT.filter(d => d).join(' আর ')} টাকা, কখনও ১ টাকার কম নয়)। হাতে বড়জোর ${HAND}টি মাল রাখা যায়।</li>
  <li><b>বেচা:</b> একরকম মাল যতগুলো খুশি, প্রতিটা দর অনুযায়ী। ৩টি বা বেশি একসঙ্গে বেচলে বোনাস (3: +2, 4: +5, 5+: +8)।</li>
  <li><b>নদী বয়ে চলে:</b> প্রতি দফার (round) শেষে ভাটির নৌকাটা ভেসে যায়, উজানে নতুন নৌকা আসে।</li>
  <li><b>হাটের খবর</b> প্রতি দফার শুরুতে কিছু দর বদলে দেয়। পরের খবর সবাই আগেই দেখতে পায়।</li>
  <li><b>দর ওঠানামা:</b> যে মাল বেচলে, প্রতিটার জন্য তার দর এক ধাপ নামে; বাকি মালের দর মোট ততটাই বাড়ে, যেটা সবচেয়ে বেশিদিন বিকোয়নি সেটা আগে।</li>
  <li><b>ফরমাশ মেটানো:</b> ফরমাশে যা চাওয়া আছে সেই মাল জমা দিয়ে টাকা নাও।</li>
  <li>প্রতি দফায় প্রথম দান ঘোরে। নদীতে আর নৌকা না এলে, বা ফরমাশ ফুরোলে, সেই দফা শেষ হয়ে হাট ভাঙে। না-বিকোনো প্রতিটি মাল ${LEFTOVER} টাকা। যার টাকা সবচেয়ে বেশি, সে-ই জেতে।</li></ul></details>`,
  exact: [
    ...Object.keys(GOOD).flatMap(g => [[from(GOOD_LORE[g][0]), GOOD[g][1]], [GOOD_LORE[g][1], GOOD[g][2]]]),
    ...Object.keys(ORDERS).map(k => [ORDER_LORE[k], ORDERS[k][1]]),
    ...BOARD,
  ],
  patterns: [
    // score lines in the shared results panel
    ['^(\\d+) orders?$', '$1টি ফরমাশ'],
    ['^After (\\d+) rounds, counting (\\d+) coin for each unsold good\\.$', '$1 দফা শেষে মোট টাকা, না-বেচা প্রতিটি মালের জন্য $2 টাকা ধরে।'],
    // screen-reader labels
    ['^(\\w+): read its story$', '$1: গল্প পড়ো'],
    ['^(\\w+) sells for (\\d+)$', '$1-এর দর $2 টাকা'],
    ['^(\\d+) (\\w+), tap to sell$', '$1টি $2, ছুঁলে বেচবে'],
    ['^(\\d+) (rice|mangoes|mango|fish|tea|silk)$', '$1টি $2'],
    // error pop-ups and suggested moves (shown outside the board)
    ['^Pick one boat, or two boats with the same good\\.$', 'একটা নৌকা বাছো, নয়তো একই মালের দুটো নৌকা।'],
    ['^Two boats must carry the same good\\.$', 'দুটো নৌকায় একই মাল থাকতে হবে।'],
    ['^You can hold (\\d+) goods\\. Sell or fill an order first\\.$', 'হাতে $1টির বেশি মাল রাখা যায় না। আগে বেচো বা ফরমাশ মেটাও।'],
    ['^That costs (\\d+) coins and you have (\\d+)\\.$', 'দাম $1 টাকা, তোমার কাছে আছে $2 টাকা।'],
    ['^Choose a good and how many to sell\\.$', 'কোন মাল কটা বেচবে, বাছো।'],
    ['^You only have (\\d+) (\\w+)\\.$', 'তোমার কাছে মাত্র $1টি $2 আছে।'],
    ['^That order is no longer open\\.$', 'এই ফরমাশ আর নেই।'],
    ['^Unknown move\\.$', 'এই দান চলে না।'],
    ['^Buy (\\d+) (\\w+) \\(boats? .+?\\) for (\\d+) coins?$', '$3 টাকায় $1টি $2 কেনো'],
    ['^Sell (\\d+) (\\w+) for (\\d+) coins$', '$3 টাকায় $1টি $2 বেচো'],
    ['^Fill (.+) for (\\d+) coins$', '$1 ফরমাশ মেটাও, $2 টাকা'],
    ['^Work the docks for (\\d+) coins$', 'ঘাটে মুটে খাটো, $1 টাকা'],
    // headers and status
    ['^The river · (\\d+) boats upstream$', 'নদী · উজানে আরও $1টি নৌকা'],
    ['^Round (\\d+)\\.$', 'দফা $1।'],
    ['^Round (\\d+)$', 'দফা $1'],
    ['^(.+) made the most coins$', '$1 সবচেয়ে বেশি টাকা কামাল'],
    ['^(.+) is haggling…$', '$1 দরদাম করছে…'],
    ["^(.+)'s turn$", '$1-এর দান'],
    ['^(.+) wins$', '$1 জিতল'],
    ['^Work the docks \\+(\\d+)$', 'ঘাটে মুটে খাটো +$1'],
    ['^Your goods · (\\d+)/(\\d+)$', 'তোমার মাল · $1/$2'],
    ['^(\\d+) goods? in hand$', 'হাতে $1টি মাল'],
    ['^(\\d+) orders? filled$', '$1টি ফরমাশ মিটেছে'],
    ['^(\\d+) more orders to come\\.', 'আরও $1টি ফরমাশ আসবে।'],
    [' Outlined orders are ones you can fill now\\.', ' দাগ-টানা ফরমাশগুলো এখনই মেটাতে পারো।'],
    // buying
    ['^Buy both for (\\d+)$', 'দুটোই $1 টাকায় কেনো'],
    ['^Buy for (\\d+)$', '$1 টাকায় কেনো'],
    ['^You can hold (\\d+)\\. Sell something first\\.$', 'হাতে $1টির বেশি রাখা যায় না। আগে কিছু বেচো।'],
    ['^You have (\\d+) coins\\.$', 'তোমার কাছে $1 টাকা আছে।'],
    ['^Tap another (\\w+) boat to buy two\\.$', 'আরও একটা নৌকা ($1) ছুঁলে দুটো একসঙ্গে কিনবে।'],
    ['^Boat with (\\w+), costs (\\d+), selected$', 'নৌকা: $1, দাম $2, বাছা হয়েছে'],
    ['^Boat with (\\w+), costs (\\d+)$', 'নৌকা: $1, দাম $2'],
    // selling sheet
    ['^Sell (\\d+)$', '$1টি বেচো'],
    ['^Sell (\\w+)$', '$1 বেচো'],
    ['^of (\\d+)$', '$1টির মধ্যে'],
    ['^: (\\d+) × (\\d+) \\+ (\\d+) bonus for selling \\d+\\.$', ': $1 × $2, সঙ্গে $3 টাকা বোনাস।'],
    ['^: (\\d+) × (\\d+)\\.$', ': $1 × $2।'],
    ['(\\w+) drops to (\\d+)\\.', '$1-এর দর নেমে $2।'],
    [' Sell 3 or more at once for a bonus\\.', ' একসঙ্গে ৩টি বা বেশি বেচলে বোনাস।'],
    ['^(\\d+) coins?$', '$1 টাকা'],
    // orders
    ["^\\. Selling the same goods at today's prices would bring about (\\d+), and orders don't move prices\\.$", '। আজকের দরে এই মাল বেচলে মোটামুটি $1 টাকা পেতে; ফরমাশ মেটালে দর নড়ে না।'],
    ['^You still need (.+)\\.$', 'এখনও লাগবে: $1।'],
    ['^(.+), pays (\\d+) coins$', '$1, দাম $2 টাকা'],
    ['Pays (\\d+) coins to whoever brings these goods', 'এই মাল যে আনবে, সে পাবে $1 টাকা'],
    ['\\. You could fill it on your turn\\.', '। নিজের দানে তুমি এটা মেটাতে পারো।'],
    ['Sells at the pier for (\\d+) coins? right now\\.', 'এখন ঘাটে দর $1 টাকা।'],
    // results
    ['^Final coins after (\\d+) rounds, including (\\d+) coin for each unsold good\\.$', '$1 দফা শেষে মোট টাকা, না-বিকোনো প্রতিটি মালের জন্য $2 টাকা ধরে।'],
    ['^(\\d+) coins · (\\d+) orders?$', '$1 টাকা · $2টি ফরমাশ'],
    // log lines (the part after the bold name)
    ['^bought a boat of (\\w+) for (\\d+) coins?\\.$', '$2 টাকায় এক নৌকা $1 কিনল।'],
    ['^bought two boats of (\\w+) for (\\d+) coins?\\.$', '$2 টাকায় দু-নৌকা $1 কিনল।'],
    ['^bought a boat of (\\w+)\\.$', 'এক নৌকা $1 কিনল।'],
    ['^bought two boats of (\\w+)\\.$', 'দু-নৌকা $1 কিনল।'],
    ['^worked the docks for (\\d+) coins\\.$', 'ঘাটে মুটে খেটে $1 টাকা পেল।'],
    ['^A boat of (\\w+) drifted away downstream\\.$', 'এক নৌকা $1 ভাটিতে ভেসে গেল।'],
    ['^sold (\\d+) (\\w+) for (\\d+) coins\\. ', '$3 টাকায় $1টি $2 বেচল। '],
    ['; (.+) rose\\.$', '; $1-এর দর বাড়ল।'],
    ['^for (\\d+) coins\\.$', 'ফরমাশ, পেল $1 টাকা।'],
  ],
  words: [
    ['Tidemark', 'নদীর হাট'],
    ...Object.keys(GOOD).flatMap(g => [[g, GOOD[g][0]], [g[0].toUpperCase() + g.slice(1), GOOD[g][0]]]),
    ['Mangoes', 'আম'], ['mangoes', 'আম'],
    ...Object.entries(ORDERS).map(([k, [b]]) => [k, b]),
    ...Object.entries(NEWS),
    ['coins', 'টাকা'], ['coin', 'টাকা'],
  ],
};
