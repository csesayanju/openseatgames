// Bangla look for Tidemark: "নদীর হাট", a river market at dawn in Bengal. Same rules and numbers; the board
// is reworded into Bengali by ../reword.js (whole texts, then sentence patterns, then words). Written to
// docs/WORDS.md: দান = a turn, চাল = a move, রাউন্ড = a round, 0-9 digits. Goods: ধান, আম, ইলিশ, চা, রেশম,
// counted in ঝুড়ি (baskets: "3 ঝুড়ি ইলিশ"); মাল = goods, দর = a price, ফরমাশ = an order, টাকা = coins.
// Rice is ধান (paddy, as sold at a হাট), so চাল always means a move.
import { GOOD_LORE, ORDER_LORE } from './lore.js?v=my15km15';
import { START_COINS, DOCK_PAY, DISCOUNT, HAND, LEFTOVER, setBonus } from './engine.js?v=my15km15';

const GOOD = { // classic → [name, where from (replaces "From …"), a true fact]
  rice: ['ধান', 'বর্ধমানের ধানখেত থেকে, যেখানে সুগন্ধি গোবিন্দভোগ ফলে।', 'গোবিন্দভোগের চাল ছোট দানার, মিষ্টি গন্ধের। বাংলার বহু মন্দিরের ভোগে, আর দুর্গাপুজোর খিচুড়িতে এই চালই চাই।'],
  mango: ['আম', 'মালদা আর মুর্শিদাবাদের আমবাগান থেকে।', 'মালদার ফজলি আর ল্যাংড়া, মুর্শিদাবাদের হিমসাগর: বাংলার আম নিয়ে গর্বের শেষ নেই। একশো বছরের পুরোনো গাছেও দিব্যি আম ধরে।'],
  fish: ['ইলিশ', 'পদ্মা আর গঙ্গার নৌকা থেকে, বর্ষার বৃষ্টি মাথায় নিয়ে।', 'ইলিশ থাকে সমুদ্রে, ডিম পাড়তে উজান বেয়ে নদীতে আসে। ইলিশ বাংলাদেশের জাতীয় মাছ। পদ্মার ইলিশ সেরা না গঙ্গার, এ নিয়ে বাঙাল-ঘটির তর্ক আজও মেটেনি।'],
  tea: ['চা', 'দার্জিলিংয়ের পাহাড়ি বাগান থেকে, যেখানে দুটি পাতা একটি কুঁড়ি করে তোলা হয়।', 'দার্জিলিং চাকে অনেকে বলেন চায়ের শ্যাম্পেন। বসন্তে তোলা ফার্স্ট ফ্লাশের কদরই সবচেয়ে বেশি।'],
  silk: ['রেশম', 'মুর্শিদাবাদ আর বিষ্ণুপুরের তাঁত থেকে।', 'বালুচরী শাড়ির নাম এসেছে মুর্শিদাবাদের বালুচর গ্রাম থেকে। আজ এই শাড়ি বোনা হয় বিষ্ণুপুরে, আর তার আঁচলে রেশমি সুতোয় ফুটে ওঠে রামায়ণ-মহাভারতের গোটা দৃশ্য।'],
};
const ORDERS = { // classic name → [Bengali name, who is buying]
  'Harvest Feast': ['নবান্ন', 'নবান্ন নতুন ধানের উৎসব। নতুন চালে পায়েস আর পিঠে হয়, সবাই মিলে খায়। পাতে মাছ না থাকলে চলে?'],
  'Temple Offering': ['পুজোর জোগাড়', 'ঠাকুরের নৈবেদ্যর জন্য ঝুড়িভরা আম, আর সারারাত ঢাক বাজানো ঢাকিদের জন্য ভাঁড়ে চা।'],
  "Tailor's Bolt": ['দর্জির থান', 'মোড়ের দর্জি বিয়ের পাঞ্জাবি সেলাই করছেন। সন্ধের আগে রেশমের থান চাই, আর রাত জাগতে এক ভাঁড় চা।'],
  "Fisher's Supper": ['জেলেদের ভাত', 'সারারাত নদীতে কাটিয়ে জেলেরা নিজেদের ধরা মাছ দিয়েই পাহাড়প্রমাণ ভাত খায়।'],
  "Monk's Pantry": ['আশ্রমের ভাঁড়ার', 'নদীর ধারের আশ্রমে যে আসে, সে-ই খেতে পায়। কীর্তনের আসরে সারারাত চা ফোটে।'],
  'Village Wedding': ['বিয়েবাড়ি', 'বিয়েবাড়িতে সবকিছুই একটু করে লাগে: মঙ্গলের ধান, আম, মাছ, গুরুজনদের চা আর কনের রেশমি শাড়ি।'],
  "Merchant's Chest": ['সওদাগরের সিন্দুক', 'নদী বেয়ে কলকাতা যাবেন সওদাগর। সিন্দুকে চা আর এক থান রেশম।'],
  'River Picnic': ['চড়ুইভাতি', 'শীতের দুপুরে নদীর চরে চড়ুইভাতি: কলাপাতায় মাছভাজা, আর শেষপাতে আমসত্ত্ব।'],
  "Governor's Banquet": ['জমিদারবাড়ির ভোজ', 'জমিদারবাড়ির রাঁধুনিদের চাই সেরা ইলিশ, দামি চা, আর ঠাকুরদালান সাজাতে রেশম।'],
  'Lantern Festival': ['আকাশপ্রদীপ', 'কার্তিক মাসে লম্বা বাঁশের ডগায় আকাশপ্রদীপ জ্বলে, পূর্বপুরুষদের পথ দেখাতে। নিচে উঠোনে চা আর আমসত্ত্ব নিয়ে আড্ডা।'],
  "Sailor's Rations": ['মাঝির রসদ', 'লম্বা পাড়ি দেবে মাঝি। নৌকায় উঠছে বস্তা বস্তা চাল আর শুঁটকি মাছ।'],
  'Tea Caravan': ['চায়ের চালান', 'দার্জিলিংয়ের চা নামছে কলকাতার নিলামঘরে, সঙ্গে পথের জন্য আমসত্ত্ব। কলকাতায় চায়ের নিলাম চলছে 1861 সাল থেকে।'],
  'Dowry Gift': ['তত্ত্ব', 'বিয়েতে দুই বাড়ি সাজিয়ে-গুছিয়ে তত্ত্ব পাঠায়: রেশমি শাড়ি, মিষ্টি আর বছরের সেরা আম।'],
  'Night Kitchen': ['পাইস হোটেল', 'কলকাতার পাইস হোটেলে একশো বছরেরও বেশি ধরে সস্তায় ঘরোয়া মাছ-ভাত মেলে।'],
  'Rice Barge': ['ধানের নৌকা', 'বড় কাঠের নৌকা বস্তা বস্তা ধান কিনছে, ভাটির গঞ্জে বেচবে।'],
  'Pearl Diver Party': ['জামাইষষ্ঠী', 'জামাইষষ্ঠীতে শাশুড়িরা জামাইকে পেট পুরে খাওয়ান: মাছের নানা পদ, আর জ্যৈষ্ঠ মাস বলে থালাভরা আম।'],
};
const NEWS = {
  'Monsoon floods the paddies': 'বর্ষার জলে ধানখেত ডুবল',
  'A royal wedding is announced': 'জমিদারবাড়িতে বিয়ের সানাই',
  'Blight in the upriver orchards': 'কালবৈশাখীতে মালদার আমবাগান তছনছ',
  'Record catch at the reef': 'ডায়মন্ড হারবারে জাল-ভরা ইলিশ',
  'Tea clippers held up by storms': 'ধসে আটকে গেল দার্জিলিংয়ের টয়ট্রেন',
  'The silk road reopens': 'মুর্শিদাবাদের তাঁতে আবার ব্যস্ততা',
  'Temple festival week': 'পুজোর বাজার জমে উঠেছে',
  'Drought in the lowlands': 'বাঁকুড়ায় খরা, আকাশে মেঘ নেই',
  'Fishing ban for the spawning season': 'ডিম পাড়ার মরসুমে ইলিশ ধরা বন্ধ',
  'Bumper tea harvest': 'দার্জিলিংয়ে চায়ের ঢালাও ফলন',
  'A merchant fleet drops anchor': 'কলকাতা বন্দরে সওদাগরি জাহাজ',
  'Mango season peaks': 'হিমসাগরের ভরা মরসুম',
  'Calm waters, a quiet market': 'শান্ত নদী, হাট ঝিমোচ্ছে',
  'Spice traders buy up the tea': 'বড়বাজারের মহাজনরা সব চা কিনে নিল',
};
const from = s => 'From ' + s.charAt(0).toLowerCase() + s.slice(1);
const G = 'rice|mangoes|mango|fish|tea|silk|Rice|Mangoes|Fish|Tea|Silk';

const BOARD = [ // whole text nodes
  ['Pier prices', 'ঘাটের দর'], ['· tap a good for its story', '· মাল ছুঁলেই তার গল্প'], ['The river', 'নদী'],
  ['Orders', 'ফরমাশ'], ["· tap one to see who's buying", '· ছুঁয়ে দেখো কে কিনছে'], ['Traders', 'ব্যাপারী'], ['Market log', 'হাটের খাতা'],
  ['This round', 'এই রাউন্ডে'], ['Next round', 'পরের রাউন্ডে'], ['No price change', 'দর যেমন ছিল'], ['rises next', 'এরপর চড়বে'],
  ['Unsold the longest, so it rises first after the next sale', 'সবচেয়ে বেশিক্ষণ বিকোয়নি, তাই পরের বিক্রির পর এর দরই আগে চড়বে'],
  ['drifts next', 'ভেসে যাবে'], ['The river is empty.', 'নদী ফাঁকা।'], ['← downstream boats are cheaper', '← ভাটির নৌকা সস্তা'],
  ['Buy', 'কেনো'], ['Clear', 'বাদ দাও'], ['Last round', 'শেষ রাউন্ড'], ['Last round.', 'শেষ রাউন্ড!'], ['Market closed', 'হাট ভাঙল'],
  ['You made the most coins', 'সবচেয়ে বেশি টাকা তোমার!'],
  ['Start a rematch with the same players, or close the table.', 'একই দল নিয়ে আরেকবার খেলো, নয়তো টেবিল বন্ধ করো।'],
  ['Waiting for the host to start a rematch.', 'হোস্ট আবার শুরু করলেই খেলা শুরু।'],
  ['Sending your move…', 'তোমার চাল পাঠাচ্ছি…'], ['Sending…', 'পাঠাচ্ছি…'], ['One moment.', 'একটু দাঁড়াও।'], ['Your turn', 'তোমার দান'],
  ['Buy from the river, tap a good in your hand to sell it, tap an order to fill it, or work the docks.', 'নদী থেকে কেনো, হাতের মাল ছুঁয়ে বেচো, ফরমাশ ছুঁয়ে মেটাও, নয়তো ঘাটে মুটে খাটো।'],
  ['You are watching this game.', 'তুমি খেলাটা দেখছ।'],
  ['They seem to be offline. The game waits for them to come back.', 'মনে হচ্ছে ওর নেট গেছে। ও ফিরলে আবার খেলা চলবে।'],
  ['Their move appears as soon as they make it.', 'ও চাল দিলেই এখানে দেখতে পাবে।'],
  ['Your purse', 'তোমার থলি'], ['You', 'তুমি'], ['Bot', 'বট'], ['Offline', 'অফলাইন'], ['No goods', 'হাত খালি'],
  ['See results', 'ফল দেখো'], ['Rematch', 'আরেকবার'], ['Fill order', 'ফরমাশ মেটাও'], ['Cancel', 'থাক'], ['Close', 'বন্ধ করো'],
  ['Pays', 'পাবে'], ['One fewer', 'এক ঝুড়ি কম'], ['One more', 'এক ঝুড়ি বেশি'],
  ['The market opens at dawn.', 'ভোরে হাট বসল।'], ['goes first.', 'শুরু করবে।'], ['filled', 'ফরমাশ মেটাল:'], ['News:', 'খবর:'],
  ['The river is running dry. This is the last round.', 'নদীতে নৌকা ফুরিয়ে আসছে। এটাই শেষ রাউন্ড!'], ['The market has closed.', 'হাট ভাঙল।'],
  ['had no move and passed.', 'চাল দেওয়ার মতো কিছু পেল না, দান ছেড়ে দিল।'],
  // engine error messages without numbers
  ['Pick one boat, or two boats with the same good.', 'একটা নৌকা বাছো, নয়তো একই মালের দুটো নৌকা।'],
  ['Two boats must carry the same good.', 'দুটো নৌকায় একই মাল থাকতে হবে।'],
  ['Choose a good and how many to sell.', 'কোন মাল কত ঝুড়ি বেচবে, বাছো।'],
  ['That order is no longer open.', 'এই ফরমাশ আর নেই।'], ['Unknown move.', 'এই চাল চলবে না।'],
  ["It isn't your turn.", 'এখন তোমার দান নয়।'],
];

export const BANGLA = {
  title: 'নদীর হাট',
  rules: `<details class="rules" data-keep><summary>নদীর হাট কীভাবে খেলবে</summary><ul>
  <li>খেলা শেষে যার টাকা সবচেয়ে বেশি, সে-ই জেতে। সবাই শুরু করে ${START_COINS} টাকা নিয়ে।</li>
  <li>নিজের দানে একটাই কাজ: নদী থেকে <b>কেনো</b>, ঘাটে <b>বেচো</b>, <b>ফরমাশ মেটাও</b>, নয়তো <b>ঘাটে মুটে খাটো</b>, মজুরি ${DOCK_PAY} টাকা।</li>
  <li><b>কেনো:</b> একটা নৌকা, নয়তো একই মালের দুটো নৌকা। দাম সেই মালের ঘাটের দর, তবে ভাটির দিকের নৌকায় ছাড়: ${DISCOUNT.filter(d => d).join(' আর ')} টাকা (দাম কখনও 1 টাকার কম নয়)। হাতে বড়জোর ${HAND} ঝুড়ি মাল।</li>
  <li><b>বেচো:</b> একরকম মাল যত ঝুড়ি খুশি, প্রতিটা চলতি দরে। একসঙ্গে 3 ঝুড়ি বা বেশি বেচলে বোনাস: 3-তে +${setBonus(3)}, 4-এ +${setBonus(4)}, 5 বা বেশিতে +${setBonus(5)}।</li>
  <li><b>দর ওঠানামা:</b> যে মাল বেচলে, প্রতি ঝুড়িতে তার দর এক ধাপ নামে। বাকি মালের দর মোট ততটাই চড়ে, আগে চড়ে যেটা সবচেয়ে বেশিক্ষণ বিকোয়নি।</li>
  <li><b>হাটের খবর:</b> প্রতি রাউন্ডের শুরুতে খবর আসে, কিছু দর বদলে যায়। পরের খবর সবাই আগেই দেখতে পায়।</li>
  <li><b>ফরমাশ মেটাও:</b> ঠিক যে মাল চাওয়া আছে সেটাই জমা দাও, বাঁধা টাকা নাও।</li>
  <li><b>নদী বয়ে চলে:</b> প্রতি রাউন্ডের শেষে ভাটির নৌকাটা ভেসে যায়, উজানে নতুন নৌকা আসে, আর পরের রাউন্ড শুরু করে পাশের জন।</li>
  <li>নদীতে নতুন নৌকা আসা বন্ধ হলে, বা ফরমাশ ফুরোলে, সেই রাউন্ড শেষ হয়েই হাট ভাঙে। না-বিকোনো প্রতি ঝুড়ি মাল তখন ${LEFTOVER} টাকা।</li></ul></details>`,
  exact: [
    ...Object.keys(GOOD).flatMap(g => [[from(GOOD_LORE[g][0]), GOOD[g][1]], [GOOD_LORE[g][1], GOOD[g][2]]]),
    ...Object.keys(ORDERS).map(k => [ORDER_LORE[k], ORDERS[k][1]]),
    ...BOARD,
  ],
  patterns: [
    // score lines in the shared results panel
    ['^(\\d+) orders?$', '$1টা ফরমাশ'],
    ['^After (\\d+) rounds, counting (\\d+) coin for each unsold good\\.$', '$1 রাউন্ড শেষে কার কত টাকা; না-বিকোনো প্রতি ঝুড়ি মাল $2 টাকা ধরে।'],
    ['^Final coins after (\\d+) rounds, including (\\d+) coin for each unsold good\\.$', '$1 রাউন্ড শেষে কার কত টাকা; না-বিকোনো প্রতি ঝুড়ি মাল $2 টাকা ধরে।'],
    ['^(\\d+) coins · (\\d+) orders?$', '$1 টাকা · $2টা ফরমাশ'],
    // screen-reader labels
    ['^(\\w+): read its story$', '$1: গল্প পড়ো'],
    ['^(\\w+) sells for (\\d+)$', '$1, দর $2 টাকা'],
    [`^(\\d+) (${G}), tap to sell$`, '$1 ঝুড়ি $2, ছুঁলে বেচবে'],
    ['^Boat with (\\w+), costs (\\d+), selected$', '$1-বোঝাই নৌকা, দাম $2 টাকা, বাছা হয়েছে'],
    ['^Boat with (\\w+), costs (\\d+)$', '$1-বোঝাই নৌকা, দাম $2 টাকা'],
    // engine error messages and suggested moves (shown outside the board)
    ['^You can hold (\\d+) goods\\. Sell or fill an order first\\.$', 'হাতে $1 ঝুড়ির বেশি মাল ধরে না। আগে কিছু বেচো, নয়তো ফরমাশ মেটাও।'],
    ['^That costs (\\d+) coins and you have (\\d+)\\.$', 'দাম $1 টাকা, তোমার কাছে আছে $2 টাকা।'],
    ['^You only have (\\d+) (\\w+)\\.$', 'তোমার কাছে মাত্র $1 ঝুড়ি $2।'],
    ['^Buy (\\d+) (\\w+) \\(boats? .+?\\) for (\\d+) coins?$', '$3 টাকায় $1 ঝুড়ি $2 কেনো'],
    ['^Sell (\\d+) (\\w+) for (\\d+) coins$', '$3 টাকায় $1 ঝুড়ি $2 বেচো'],
    ['^Fill (.+) for (\\d+) coins$', '$1 ফরমাশ মেটাও, $2 টাকা'],
    ['^Work the docks for (\\d+) coins$', 'ঘাটে মুটে খাটো, $1 টাকা'],
    // headers and status
    ['^The river · (\\d+) boats upstream$', 'নদী · উজানে আরও $1টা নৌকা'],
    ['^Round (\\d+)\\.$', 'রাউন্ড $1।'],
    ['^Round (\\d+)$', 'রাউন্ড $1'],
    ['^(.+) made the most coins$', '$1 সবচেয়ে বেশি টাকা কামাল'],
    ['^(.+) is haggling…$', '$1 দরদাম করছে…'],
    ["^(.+)'s turn$", '$1-এর দান'],
    ['^(.+) wins$', '$1 জিতল'],
    ['^Work the docks \\+(\\d+)$', 'ঘাটে মুটে খাটো +$1'],
    ['^Your goods · (\\d+)/(\\d+)$', 'তোমার মাল · $1/$2'],
    ['^(\\d+) goods? in hand$', 'হাতে $1 ঝুড়ি মাল'],
    ['^(\\d+) orders? filled$', '$1টা ফরমাশ মিটেছে'],
    ['^(\\d+) more orders to come\\.', 'আরও $1টা ফরমাশ আসবে।'],
    [' Outlined orders are ones you can fill now\\.', ' দাগ দেওয়া ফরমাশগুলো এখনই মেটাতে পারো।'],
    // buying
    ['^Buy both for (\\d+)$', 'দুটোই $1 টাকায় কেনো'],
    ['^Buy for (\\d+)$', '$1 টাকায় কেনো'],
    ['^You can hold (\\d+)\\. Sell something first\\.$', 'হাতে $1 ঝুড়ির বেশি মাল ধরে না। আগে কিছু বেচো।'],
    ['^You have (\\d+) coins\\.$', 'তোমার কাছে আছে $1 টাকা।'],
    ['^Tap another (\\w+) boat to buy two\\.$', 'আরেকটা $1-বোঝাই নৌকা ছুঁলে দুটোই কিনবে।'],
    // selling sheet
    ['^Sell (\\d+)$', '$1 ঝুড়ি বেচো'],
    ['^Sell (\\w+)$', '$1 বেচো'],
    ['^of (\\d+)$', '$1 ঝুড়ির মধ্যে'],
    ['^: (\\d+) × (\\d+) \\+ (\\d+) bonus for selling \\d+\\.$', ': $1 × $2, সঙ্গে $3 টাকা বোনাস।'],
    ['^: (\\d+) × (\\d+)\\.$', ': $1 × $2।'],
    ['(\\w+) drops to (\\d+)\\.', '$1 নেমে হবে $2।'],
    [' Sell 3 or more at once for a bonus\\.', ' একসঙ্গে 3 ঝুড়ি বা বেশি বেচলে বোনাস।'],
    // orders
    ["^\\. Selling the same goods at today's prices would bring about (\\d+), and orders don't move prices\\.$", '। আজকের দরে এই মাল বেচলে মোটামুটি $1 টাকা পেতে। ফরমাশ মেটালে দর নড়ে না।'],
    ['^You still need (.+)\\.$', 'এখনও লাগবে: $1।'],
    ['^(.+), pays (\\d+) coins$', '$1, পাবে $2 টাকা'],
    ['^Pays (\\d+) coins to whoever brings these goods\\. You could fill it on your turn\\.$', 'এই মাল যে আনবে, সে পাবে $1 টাকা। নিজের দানে তুমিও এটা মেটাতে পারো।'],
    ['^Pays (\\d+) coins to whoever brings these goods\\.$', 'এই মাল যে আনবে, সে পাবে $1 টাকা।'],
    ['^Sells at the pier for (\\d+) coins? right now\\.$', 'এখন ঘাটে দর $1 টাকা।'],
    // log lines (the part after the bold name)
    ['^bought a boat of (\\w+) for (\\d+) coins?\\.$', '$2 টাকায় এক নৌকা $1 কিনল।'],
    ['^bought two boats of (\\w+) for (\\d+) coins?\\.$', '$2 টাকায় দু-নৌকা $1 কিনল।'],
    ['^bought a boat of (\\w+)\\.$', 'এক নৌকা $1 কিনল।'],
    ['^bought two boats of (\\w+)\\.$', 'দু-নৌকা $1 কিনল।'],
    ['^worked the docks for (\\d+) coins\\.$', 'ঘাটে মুটে খেটে $1 টাকা পেল।'],
    ['^A boat of (\\w+) drifted away downstream\\.$', 'এক নৌকা $1 ভাটিতে ভেসে গেল।'],
    ['^sold (\\d+) (\\w+) for (\\d+) coins\\. ', '$3 টাকায় $1 ঝুড়ি $2 বেচল। '],
    ['; (.+) rose\\.$', '; দর চড়ল: $1।'],
    ['^for (\\d+) coins\\.$', '($1 টাকা)।'],
    ['(\\d+→\\d+)\\.', '$1।'],
    ['^\\. (.+\\d)\\.$', '। $1।'], // after the news headline: ". Rice +2, Fish -2."
    // any other count of goods ("2 rice" in tooltips and lists), then any leftover coins
    [`\\b(\\d+) (${G})\\b`, '$1 ঝুড়ি $2'],
    ['\\b(\\d+) coins?\\b', '$1 টাকা'],
  ],
  words: [
    ['Tidemark', 'নদীর হাট'],
    ...Object.keys(GOOD).flatMap(g => [[g, GOOD[g][0]], [g[0].toUpperCase() + g.slice(1), GOOD[g][0]]]),
    ['Mangoes', 'আম'], ['mangoes', 'আম'],
    ...Object.entries(ORDERS).map(([k, [b]]) => [k, b]),
    ...Object.entries(NEWS),
  ],
};

/** How to play slides in Bengali, same order as `slides` in howto.js. */
export const SLIDES_BN = [
  {
    title: 'যার টাকা বেশি, জিত তার',
    text: `নদীর হাটে সবাই শুরু করে <b>${START_COINS} টাকা</b> নিয়ে। নৌকা থেকে সস্তায় মাল কেনো, ঘাটে চড়া দরে বেচো। খেলা শেষে যার টাকা সবচেয়ে বেশি, সে-ই জেতে।`,
  },
  {
    title: 'নদী থেকে কেনো',
    text: `নিজের দানে <b>একটাই</b> কাজ। একটা নৌকা কেনো, নয়তো <b>একই মালের দুটো নৌকা</b>। দাম সেই মালের ঘাটের দর, তবে সামনের দুটো নৌকায় <b>${DISCOUNT[0]} আর ${DISCOUNT[1]} টাকা ছাড়</b>। হাতে বড়জোর ${HAND} ঝুড়ি মাল।`,
  },
  {
    title: 'ঘাটে বেচো',
    text: `একরকম মাল যত ঝুড়ি খুশি বেচো, প্রতিটা চলতি দরে। একসঙ্গে 3 ঝুড়ি বা বেশি বেচলে বোনাস: 3-তে <b>+${setBonus(3)}</b>, 4-এ <b>+${setBonus(4)}</b>, 5 বা বেশিতে <b>+${setBonus(5)}</b>।`,
  },
  {
    title: 'দর ওঠে, দর নামে',
    text: 'যত ঝুড়ি বেচবে, <b>সেই মালের দর</b> তত ধাপ <b>নামবে</b>। যে মাল অনেকক্ষণ কেউ বেচেনি, তার দর <b>চড়ে</b>। প্রতি রাউন্ডের <b>হাটের খবর</b> দর আবার নাড়িয়ে দেয়, আর পরের রাউন্ডের খবর আগেই দেখা যায়।',
  },
  {
    title: 'ফরমাশ মেটাও',
    text: 'খদ্দেররা ফরমাশ দেয়। ঠিক যে মাল চাওয়া আছে সেটাই জমা দাও: দর যা-ই হোক, পাবে <b>বাঁধা টাকা</b>। তার জায়গায় নতুন ফরমাশ আসে।',
  },
  {
    title: 'টাকায় টান?',
    text: `তাহলে <b>ঘাটে মুটে খাটো</b>: ${DOCK_PAY} টাকা নাও, দান শেষ। নদীর কোনো নৌকাই কেনার টাকা না থাকলে কাজে লাগে।`,
  },
  {
    title: 'নদী বয়ে চলে',
    text: `প্রতি রাউন্ডে সামনের নৌকা ভেসে যায়, নতুন নৌকা আসে, আর পরের রাউন্ড শুরু করে পাশের জন। নৌকা বা ফরমাশ ফুরোলেই হাট ভাঙে। তখন না-বিকোনো প্রতি ঝুড়ি মালের দাম মাত্র <b>${LEFTOVER} টাকা</b>, তাই আগেভাগে বেচে দাও।`,
  },
];

/** Captions in the slide pictures. */
export const CAPS_BN = {
  'You start with': 'শুরুতে হাতে',
  'Buy low': 'সস্তায় কেনো',
  'Sell high': 'চড়া দরে বেচো',
  '← front of the river: cheaper, and drifts away next': '← নদীর সামনের দিক: সস্তা, আর এরপরই ভেসে যাবে',
  '3 silk at 6 each': '3 ঝুড়ি রেশম, ঝুড়ি 6 টাকা',
  'plus the set bonus': 'সঙ্গে বোনাস',
  'After selling 3 silk': '3 ঝুড়ি রেশম বেচার পর',
  'Harvest Feast': 'নবান্ন', // feast.name in the order picture
  'Fixed payout': 'বাঁধা টাকা',
  'Work the docks': 'ঘাটে মুটে খাটো',
  'Your turn': 'তোমার দান',
  'Coins': 'টাকা',
  'drifts away': 'ভেসে যায়',
  'arrives': 'আসে',
  'Round ends': 'রাউন্ড শেষ',
  'First player rotates': 'এবার শুরু পাশের জনের',
};
