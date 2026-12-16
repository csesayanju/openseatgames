// Bangla look for Ironvale: "চিমনির দেশ", industrial Bengal along the Hooghly and the Damodar: Raniganj coal,
// Kulti and Burnpur iron, the jute mills from Rishra to Budge Budge, Bankura's potters, canals and then the East
// Indian Railway, and the ports of Kidderpore, Diamond Harbour and Narayanganj. Same map, rules and numbers; the
// board is reworded into Bengali by ../reword.js (whole texts, then sentence patterns, then words). The map is a
// game map, not a geographic one. Money is shown in rupees (₹). দান = a turn, দফা = a round, never চাল for a move.
import { NODES, LOAN, LOAN_INCOME, CANAL_COST, RAIL_COST, FIRST_SALE_BONUS, PORT_LINK } from './engine.js?v=mxqazwll';
import { PROLOGUE, TYPE_LORE, ERA_LORE, NODE_LORE } from './lore.js?v=mxqazwll';

// Same order as NODES in engine.js: 15 towns (matched loosely to their industry slots), then the ports
// (15 west, 16 north, 17 the busy river-mouth port).
const TOWNS = [
  ['আসানসোল', 'ইস্ট ইন্ডিয়ান রেলওয়ের লাইন আসার পর ছোট্ট গ্রাম আসানসোল দেখতে দেখতে রেলের শহর হয়ে ওঠে। চারপাশে কয়লাখনির ধোঁয়া আর মালগাড়ির হুইসল।'],
  ['বার্নপুর', 'দামোদরের ধারের ইস্পাতের শহর। ১৯১৮ সালে ইন্ডিয়ান আয়রন অ্যান্ড স্টিল কোম্পানি তৈরি হয়, আর শহরের নাম হয় বার্ন কোম্পানির নামে।'],
  ['বরাকর', 'বরাকর নদীর ধারের শহর, নদী পেরোলেই তখনকার মানভূম। এখানকার বেগুনিয়ার পাথরের মন্দিরগুলো বহু শতাব্দীর পুরোনো।'],
  ['শ্রীরামপুর', '১৮৪৫ সাল পর্যন্ত শ্রীরামপুর ছিল ডেনমার্কের উপনিবেশ। এখানকার মিশন প্রেস থেকে ১৮১৮ সালে বেরোয় প্রথম দিকের বাংলা খবরের কাগজ "সমাচার দর্পণ"।'],
  ['অণ্ডাল', 'কয়লাখনির মাঝখানে রেলের বড় জংশন। কয়লা-বোঝাই মালগাড়ি এখান থেকেই নানা দিকে ভাগ হয়ে যায়।'],
  ['হাওড়া', 'গঙ্গার পশ্চিম পাড়ে কলকাতার যমজ শহর। ১৮৫৪ সালে এখান থেকেই বাংলার প্রথম ট্রেন ছাড়ে, আর নদীর ধার জুড়ে ওঠে চটকল আর লোহার ঢালাইখানা।'],
  ['বর্ধমান', 'বর্ধমানের মহারাজাদের রাজধানী। রানীগঞ্জের কয়লাখনিগুলো ছিল এই জেলাতেই, আর এখানকার সীতাভোগ-মিহিদানার নাম কে না জানে।'],
  ['কাশীপুর', 'কলকাতার উত্তরে গঙ্গার ধারে। এখানকার গান অ্যান্ড শেল ফ্যাক্টরি দেশের সবচেয়ে পুরোনো অস্ত্র কারখানাগুলোর একটি। ১৮৮৬ সালে কাশীপুরের এক বাগানবাড়িতেই শ্রীরামকৃষ্ণ শেষ নিঃশ্বাস ফেলেন।'],
  ['নৈহাটি', 'হুগলির পূর্ব পাড়ে রেলের জংশন, চারপাশে চটকলের চিমনি। পাশের কাঁঠালপাড়ায় ১৮৩৮ সালে জন্মেছিলেন বঙ্কিমচন্দ্র চট্টোপাধ্যায়।'],
  ['বাঁকুড়া', 'লাল মাটির জেলা। কাছের পাঁচমুড়া গ্রামের কুমোরদের গড়া পোড়ামাটির ঘোড়া গোটা দেশ চেনে "বাঁকুড়ার ঘোড়া" নামে। জেলার মেজিয়ায় মাটির নিচে কয়লাও আছে।'],
  ['টিটাগড়', 'হুগলির ধারে চটকলের শহর। ১৮৮২ সালে এখানে কাগজের কলও চালু হয়, টিটাগড় পেপার মিল।'],
  ['রানীগঞ্জ', 'ভারতে বাণিজ্যিকভাবে কয়লা তোলা শুরু এখানেই, ১৭৭৪ সালে। কয়লার স্তরের ওপরের মাটি দিয়ে এখানে আগুনে-ইট আর মাটির পাইপও তৈরি হত।'],
  ['বজবজ', 'হুগলির ধারে চটকল আর তেলের ডিপোর শহর। ১৯১৪ সালে কোমাগাতা মারু জাহাজের যাত্রীরা দেশে ফিরলে এখানকার ঘাটেই তাঁদের ওপর গুলি চলে।'],
  ['কুলটি', '১৮৭৫ সালে বেঙ্গল আয়রন ওয়ার্কস এখানে লোহা গলানো শুরু করে, পাশের খনির কয়লা পুড়িয়ে। দেশে আধুনিক লোহাশিল্পের গোড়ার কথা এই কুলটি।'],
  ['রিষড়া', '১৮৫৫ সালে জর্জ অকল্যান্ড এখানে বাংলার প্রথম চটকল বসান। তারপর হুগলির দুই পাড়ে একের পর এক চিমনি উঠতে থাকে।'],
  ['ডায়মন্ড হারবার', 'হুগলি যেখানে চওড়া হয়ে সাগরের দিকে বাঁক নেয়। কোম্পানির আমলে বড় জাহাজ কলকাতা পর্যন্ত না উঠে অনেক সময় এখানেই নোঙর ফেলত।'],
  ['নারায়ণগঞ্জ', 'শীতলক্ষ্যার ধারে পূর্ববঙ্গের পাটের সবচেয়ে বড় গঞ্জ। পাটের কারবারের জন্য লোকে একে বলত "প্রাচ্যের ডান্ডি"।'],
  ['খিদিরপুর', 'কলকাতার খিদিরপুর ডক খোলে ১৮৯২ সালে। চট, চা আর কয়লা এখান থেকেই জাহাজে উঠে সাগরে পাড়ি দিত।'],
];
/** English town name → Bengali (also used by the How to play captions). */
export const TOWN_BN = Object.fromEntries(NODES.map((N, i) => [N.name, TOWNS[i][0]]));

const TYPES_BN = { // classic → [name, story, a true fact]
  coal: ['কয়লাখনি', 'কয়লাখনি মাটির নিচের স্তর থেকে কয়লা তোলে। বাকি সব কারখানার আগুন জ্বলে এই কয়লায়, আর কয়লা যেতে পারে শুধু খাল আর রেলপথ ধরে।',
    '১৭৭৪ সালে জন সামনার আর সুয়েটোনিয়াস গ্রান্ট হিটলি রানীগঞ্জে কয়লা তোলার অনুমতি পান; ভারতে বাণিজ্যিক কয়লাখনির সেটাই শুরু। পরে দ্বারকানাথ ঠাকুরের কার, টেগোর অ্যান্ড কোম্পানিও রানীগঞ্জের খনি কেনে।'],
  iron: ['লোহার কারখানা', 'লোহার কারখানা কয়লা পুড়িয়ে পাহাড়ের আকরিক গলায়। লোহা গরুর গাড়িতেও দিব্যি যায়, তাই যেকোনো জায়গায় কাজে লাগানো যায়।',
    '১৮৭৫ সালে কুলটিতে বেঙ্গল আয়রন ওয়ার্কসের চুল্লি জ্বলে ওঠে। পরে, ১৯১৮ সালে, কাছেই বার্নপুরে তৈরি হয় ইন্ডিয়ান আয়রন অ্যান্ড স্টিল কোম্পানি।'],
  mill: ['চটকল', 'চটকলে দিনরাত পাট থেকে সুতো কাটা হয়, চট আর বস্তা বোনা হয়। খাল বা রেল সেই চট বন্দরে না পৌঁছোনো পর্যন্ত তার কোনো দাম নেই।',
    '১৮৫৫ সালে রিষড়ায় বাংলার প্রথম চটকল বসে। বিশ শতকের গোড়ায় হুগলির দুই পাড়ে চটকলের সারি, আর স্কটল্যান্ডের ডান্ডিকে পেছনে ফেলে কলকাতা হয়ে ওঠে দুনিয়ার চটশিল্পের সবচেয়ে বড় কেন্দ্র।'],
  pottery: ['চিনেমাটির কারখানা', 'চিনেমাটির কারখানার ভাটি গড়তে লাগে লোহা, জ্বালাতে লাগে কয়লা। এখানকার বাসন বন্দর থেকে জাহাজে চড়ে দূরদেশে যায়।',
    'বাঁকুড়ার পাঁচমুড়া গ্রামের কুমোরদের গড়া পোড়ামাটির ঘোড়া আজ বাংলার লোকশিল্পের প্রতীক। বিষ্ণুপুরের মল্লরাজাদের পোড়ামাটির মন্দিরও এই মাটিরই গল্প বলে।'],
};
const ERAS_BN = {
  1: ['খালের যুগ', 'কলকাতার দক্ষিণে আদিগঙ্গার মজে যাওয়া খাত কেটে মেজর উইলিয়াম টলি ১৭৭৭ সালে নৌকা চলার খাল খোলেন, আর তাতে টোল বসান। লোকের মুখে খালটার নাম হয়ে যায় টালির নালা, আর পাশের এলাকা টালিগঞ্জ।'],
  2: ['রেলের যুগ', '১৮৫৪ সালের ১৫ আগস্ট হাওড়া থেকে হুগলি পর্যন্ত ইস্ট ইন্ডিয়ান রেলওয়ের প্রথম যাত্রীবাহী ট্রেন চলে। পরের বছরই লাইন পৌঁছোয় রানীগঞ্জের কয়লাখনিতে।'],
};
const PROLOGUE_BN = 'হাজার বছর ধরে এ দেশ ছিল ধানখেত, তাঁত আর হাটবারের। তারপর রানীগঞ্জে কয়লা উঠল, কুলটির চুল্লি জ্বলল, রিষড়ায় বসল প্রথম চটকল, আর এক মানুষের জীবদ্দশাতেই হুগলির দুই পাড় ভরে গেল চিমনিতে। আগে এল খাল, তারপর রেল। যাঁরা এই কলকারখানা গড়েছিলেন আর যে মজুররা তা চালাতেন, তাঁদের নিয়ে তর্ক আজও চায়ের দোকানে থামেনি।';

const ERRORS = [ // the server's messages (engine.js), shown in pop-ups
  ['No coal is linked to that town, and it has no link to a port to buy from the market.', 'ওই শহরে পথ ধরে কোনো কয়লা পৌঁছোয় না, আর বাজার থেকে কেনার জন্য কোনো বন্দরের সঙ্গেও যোগ নেই।'],
  ['Unknown industry.', 'এমন কোনো কারখানা নেই।'],
  ['There is no building spot there.', 'ওখানে গড়ার জায়গা নেই।'],
  ['That spot is taken.', 'ওই জায়গা আগেই নেওয়া হয়ে গেছে।'],
  ['In the canal age you may have only one industry in each town.', 'খালের যুগে এক শহরে তোমার একটাই কারখানা থাকতে পারে।'],
  ['Unknown route.', 'এমন কোনো পথ নেই।'],
  ['That route is already built.', 'এই পথ আগেই তৈরি হয়ে গেছে।'],
  ['A new link must touch your network.', 'নতুন পথকে তোমার এলাকা ছুঁয়ে যেতে হবে।'],
  ['A railway needs 1 coal, linked to either end or bought through a port.', 'রেললাইন পাততে 1 কয়লা লাগে: যেকোনো এক মাথা থেকে পথ ধরে আসা, নয়তো বন্দর দিয়ে কেনা।'],
  ['The game is over.', 'খেলা শেষ।'],
  ["It isn't your turn.", 'এখন তোমার দান নয়।'],
  ['Unknown move.', 'এই দান চলে না।'],
  ['Choose a mill or pottery to sell.', 'কোন চটকল বা চিনেমাটির কারখানা বেচবে, বাছো।'],
  ['You can only sell your own unsold mills and potteries.', 'শুধু নিজের না-বেচা চটকল আর চিনেমাটির কারখানাই বেচা যায়।'],
  ['Your income is too low to borrow more.', 'তোমার আয় এত কম যে আর ধার মিলবে না।'],
];

const BOARD = [ // whole text nodes
  ['Map of the Vale', 'শিল্পাঞ্চলের মানচিত্র'], ['Your industries', 'তোমার কারখানা'], ['· tap one for its story', '· ছুঁলেই তার গল্প'],
  ['Markets and ports', 'বাজার আর বন্দর'], ['Industrialists', 'শিল্পপতিরা'], ['The Vale gazette', 'চিমনির সমাচার'],
  ['The canal age begins.', 'খালের যুগ শুরু হল।'], ['goes first.', 'প্রথম দান দেবে।'], ['passed.', 'দান ছেড়ে দিল।'],
  ['The canals are drained and the rail age begins.', 'খালের দিন ফুরোল, শুরু হল রেলের যুগ।'], ['The age of industry is over.', 'কলকারখানার যুগ শেষ।'],
  ['You built the greatest empire', 'তোমার কারবারই সবচেয়ে বড়'],
  ['Start a rematch with the same players, or close the table.', 'একই খেলোয়াড়দের নিয়ে আবার খেলো, নয়তো টেবিল বন্ধ করো।'],
  ['Waiting for the host to start a rematch.', 'হোস্ট আবার খেলা শুরু করলেই শুরু হবে।'],
  ['See results', 'ফলাফল দেখো'], ['Rematch', 'আবার খেলো'], ['Sending…', 'পাঠানো হচ্ছে…'], ['One moment.', 'এক মুহূর্ত।'], ['Your turn', 'তোমার দান'],
  ['Choose what to build.', 'কী গড়বে, বাছো।'], ['none left', 'আর নেই'], ['Back', 'ফিরে যাও'],
  ["There's no route you can build right now.", 'এই মুহূর্তে তৈরি করার মতো কোনো পথ নেই।'],
  ['Your first industry or link can go anywhere on the map.', 'তোমার প্রথম কারখানা বা পথ মানচিত্রের যেকোনো জায়গায় বসানো যায়।'],
  ['Nowhere to build yet (one of your industries per town in the canal age). Build a canal to reach a new town.', 'এখনও গড়ার জায়গা নেই (খালের যুগে এক শহরে তোমার একটাই কারখানা)। নতুন শহরে পৌঁছোতে খাল কাটো।'],
  ['Nowhere to build yet. Build a railway to reach a new town.', 'এখনও গড়ার জায়গা নেই। নতুন শহরে পৌঁছোতে রেললাইন পাতো।'],
  ['Build, link, sell, borrow, or pass.', 'গড়ো, জোড়ো, বেচো, ধার নাও, নয়তো দান ছাড়ো।'],
  ['Build', 'গড়ো'], ['Canal', 'খাল কাটো'], ['Railway', 'রেললাইন পাতো'], ['Sell', 'বেচো'], ['Pass', 'দান ছাড়ো'],
  ['You are watching this game.', 'তুমি খেলাটা দেখছ।'],
  ['They seem to be offline. The game waits for them to come back.', 'মনে হচ্ছে উনি অফলাইন। ফিরে না আসা পর্যন্ত খেলা থেমে থাকবে।'],
  ['Their move appears as soon as they make it.', 'উনি দান দিলেই এখানে দেখা যাবে।'],
  ['Money', 'টাকা'], ['Income each round', 'প্রতি দফার আয়'], ['Points banked', 'জমা পয়েন্ট'], ['If the age ended now', 'যুগ এখনই শেষ হলে'],
  ['income', 'আয়'], ['points', 'পয়েন্ট'], ['this age', 'এই যুগে'],
  ['You', 'তুমি'], ['Bot', 'বট'], ['Offline', 'অফলাইন'], ['Close', 'বন্ধ করো'], ['Cancel', 'থাক'], ['Costs', 'খরচ'], ['.', '।'],
  ['Ship goods to port', 'বন্দরে মাল পাঠাও'],
  ['Selling scores each industry and raises your income. Choose which to sell:', 'বেচলে প্রতিটি কারখানা পয়েন্ট পায়, আর তোমার আয় বাড়ে। কোনগুলো বেচবে, বাছো:'],
  ['Take a loan', 'ধার নাও'], ['Get', 'এখনই পাবে'],
  ['Level', 'স্তর'], ['Cost', 'খরচ'], ['Makes', 'উৎপাদন'], ['Points', 'পয়েন্ট'], ['Link', 'পথ'], ['Income', 'আয়'], ['sell', 'বিক্রি'],
  ['Points from the canal age and the rail age (links + industries).', 'খালের যুগ আর রেলের যুগের পয়েন্ট (পথ + কারখানা)।'],
  ['Canal age', 'খালের যুগ'], ['Rail age', 'রেলের যুগ'],
];

const goodsBn = s => s.replace(/cloth from cotton mills/g, 'চটকলের চট').replace(/china from potteries/g, 'চিনেমাটির কারখানার বাসন').replace(/ and /g, ' আর ');
const IND = '(Colliery|Ironworks|Cotton mill|Pottery)';

export const BANGLA = {
  title: 'চিমনির দেশ',
  wordmark: 'চিমনির দেশ',
  rules: `<details class="rules" data-keep><summary>চিমনির দেশ কীভাবে খেলবে</summary><ul>
  <li>খেলা চলে দুই যুগে: আগে <b>খালের যুগ</b>, তারপর <b>রেলের যুগ</b>। প্রতি দফায় সবাই <b>2টি কাজ</b> করে (একেবারে প্রথম দফায় শুধু 1টি)। এই দফায় যে সবচেয়ে কম খরচ করেছে, পরের দফায় প্রথম দান তার।</li>
  <li>নিজের এলাকায় <b>কারখানা গড়ো</b>: যে শহরে তোমার কারখানা বা পথ আছে। প্রথম কারখানা যেকোনো জায়গায় বসানো যায়। প্রতিটি ধরনের সবচেয়ে নিচের স্তর আগে গড়তে হয়। খালের যুগে এক শহরে তোমার একটাই কারখানা।</li>
  <li><b>কয়লা</b> আসতে হবে তৈরি পথ ধরে (যে কারও পথ), নয়তো কোনো বন্দরের সঙ্গে যোগ থাকলে বাজার থেকে কেনা যায়। <b>লোহা</b> আসতে পারে যেকোনো জায়গা থেকে। কয়লাখনি বা লোহার কারখানার শেষ ঘুঁটিটা খরচ হলে মালিক পয়েন্ট পায়।</li>
  <li>বন্দরের সঙ্গে যুক্ত নতুন কয়লাখনি, আর প্রতিটি নতুন লোহার কারখানা, সঙ্গে সঙ্গে ঘুঁটি বাজারে বেচে নগদ টাকা পায়।</li>
  <li>দুই শহর <b>জোড়ো</b>: খাল কাটতে ₹${CANAL_COST}; রেললাইন পাততে ₹${RAIL_COST} আর 1 কয়লা।</li>
  <li>চটকল আর চিনেমাটির কারখানা <b>বেচো</b> এমন বন্দরে, যার সঙ্গে পথ আছে আর যে ওই মাল কেনে। বেচলেই পয়েন্ট। প্রতি যুগে প্রতিটি বন্দরে প্রথম বিক্রিতে বাড়তি ₹${FIRST_SALE_BONUS}।</li>
  <li><b>ধার</b>: এখনই ₹${LOAN}, বদলে আয় −${LOAN_INCOME}। প্রতি দফার শেষে সবাই নিজের আয় পায়।</li>
  <li>পয়েন্ট পাওয়া কারখানা তোমার আয় বাড়ায়। প্রতি যুগের শেষে সেগুলো পয়েন্ট দেয়, আর প্রতিটি পথ পায় তার দুই মাথার পয়েন্ট-পাওয়া কারখানাগুলোর পথ-মূল্য (বন্দর হলে +${PORT_LINK})। খালের যুগ শেষ হলে সব খাল আর প্রথম স্তরের (I) কারখানা উঠে যায়।</li></ul></details>`,
  exact: [
    [PROLOGUE, PROLOGUE_BN],
    ...Object.keys(TYPES_BN).flatMap(t => [[TYPE_LORE[t][0], TYPES_BN[t][1]], [TYPE_LORE[t][1], TYPES_BN[t][2]]]),
    ...[1, 2].flatMap(e => [[ERA_LORE[e][0], ERAS_BN[e][0]], [ERA_LORE[e][1], ERAS_BN[e][1]]]),
    ...NODE_LORE.map((t, i) => [t, TOWNS[i][1]]),
    ...ERRORS,
    ...BOARD,
  ],
  patterns: [
    // log lines (the part after the bold name)
    ['^built an? (.+?) (I{1,3}) in (.+?) for £(\\d+)(?:, selling (\\d+) (iron|coal) to the market for £(\\d+))?\\.$',
      (m, t, l, town, c, n, g, e) => `${town}-এ ₹${c} খরচে ${t} ${l} গড়ল${n ? `, বাজারে ${n}টি ${g} বেচে পেল ₹${e}` : ''}।`],
    ['^built a (canal|railway) from (.+) to (.+)\\.$', (m, k, a, b) => `${a} থেকে ${b} পর্যন্ত ${k === 'canal' ? 'খাল কাটল' : 'রেললাইন পাতল'}।`],
    ['^shipped (.+)\\.$', (m, list) => list.split(', ').map(x => x.replace(/^(cloth|china) from (.+) to (.+?)(?: \(\+£(\d+)\))?$/,
      (q, g, a, b, bn) => `${a} থেকে ${b}-এ ${g}${bn ? ` (+₹${bn})` : ''}`)).join(', ') + ' পাঠাল।'],
    ["^'s (.+) in (.+) scored\\.$", '-এর $2-এর $1 পয়েন্ট পেল।'],
    ['^took a £(\\d+) loan\\.$', '₹$1 ধার নিল।'],
    ['^Round (\\d+)\\. (.+) spent least, so goes first\\.$', 'দফা $1। সবচেয়ে কম খরচ করেছে $2, তাই প্রথম দান তার।'],
    ["^couldn't pay and lost (\\d+) points?\\.$", 'টাকা মেটাতে না পেরে $1 পয়েন্ট খোয়াল।'],
    ['^The (canal|rail) age is scored: (.+)\\.$', (m, k, l) => `${k === 'canal' ? 'খালের' : 'রেলের'} যুগের হিসেব: ${l}।`],
    // turn box
    ['^Your turn · (\\d+) actions? left$', 'তোমার দান · আরও $1টি কাজ'],
    ['^(.+) is scheming…$', '$1 ফন্দি আঁটছে…'],
    ['^(\\d+) actions? left in their turn\\.$', 'এই দানে আরও $1টি কাজ বাকি।'],
    ["^(.+)'s turn$", '$1-এর দান'],
    ['^(.+) built the greatest empire$', '$1-এর কারবারই সবচেয়ে বড়'],
    ['^· round (\\d+) of (\\d+)$', '· দফা $1 (মোট $2)'],
    ['^Tap a glowing spot to build your (.+) (I{1,3})\\.$', 'জ্বলজ্বলে কোনো জায়গা ছুঁয়ে তোমার $1 $2 গড়ো।'],
    ['^Tap a glowing route to build a canal \\(£(\\d+)\\)\\.$', 'জ্বলজ্বলে কোনো পথ ছুঁয়ে খাল কাটো (₹$1)।'],
    ['^Tap a glowing route to build a railway \\(£(\\d+) \\+ 1 coal\\)\\.$', 'জ্বলজ্বলে কোনো পথ ছুঁয়ে রেললাইন পাতো (₹$1 + 1 কয়লা)।'],
    ['^Sell \\((\\d+)\\)$', 'বেচো ($1)'],
    ['^Loan £(\\d+)$', '₹$1 ধার'],
    ['^income ([+-]?\\d+)$', 'আয় $1'],
    ['^(\\d+) loans?$', '$1টি ধার'],
    ['^spent £(\\d+)$', 'খরচ ₹$1'],
    ['^(\\d+) left(?: · \\+£(\\d+))?$', (m, n, b) => `আরও ${n}টি${b ? ` · +₹${b}` : ''}`],
    ['^(Coal|Iron) · buy at$', '$1 · কেনার দর'],
    [' · no spot$', ' · জায়গা নেই'],
    ['(\\d+) spots?$', '$1টি জায়গা'],
    // the map (screen-reader labels)
    ['^Link (.+) and (.+)$', '$1 আর $2 জোড়ো'],
    ['^(.+), port, buys (.+), (\\d+) more this age$', (m, n, g, k) => `${n}, বন্দর, কেনে ${goodsBn(g)}, এই যুগে আরও ${k}টি`],
    [`^(.+)'s ${IND} (I{1,3})(, scored)?$`, (m, n, t, l, f) => `${n}-এর ${t} ${l}${f ? ', পয়েন্ট পেয়েছে' : ''}`],
    [`^${IND} (I{1,3}), scored$`, '$1 $2, পয়েন্ট পেয়েছে'],
    ['^Build in (.+)$', '$1-এ গড়ো'],
    // sheets
    ['^in (.+)$', '$1-এ'],
    ['^\\(£(\\d+) to build, plus £(\\d+) for market cubes\\)\\.$', '(গড়তে ₹$1, সঙ্গে বাজারের ঘুঁটির জন্য ₹$2)।'],
    ['^(Coal|Iron): (.+)\\.$', (m, k, list) => `${k}: ${list.split('; ').map(part => part.split(', ').map(x => x
      .replace(/^(\d+) from your (.+) in (.+)$/, (q, n, t, town) => `তোমার ${town}-এর ${t} থেকে ${n}টি`)
      .replace(/^(\d+) from (.+)'s (.+) in (.+)$/, (q, n, who, t, town) => `${who}-এর ${town}-এর ${t} থেকে ${n}টি`)
      .replace(/^(\d+) bought from the market for £(\d+)$/, (q, n, c) => `বাজার থেকে ${n}টি কেনা, ₹${c}`)).join(', ')).join('; ')}।`],
    ['^Scores (\\d+) points? and \\+(\\d+) income once (?:its (\\d+) cubes are used|it is sold to a port)\\. Each link beside it gets \\+(\\d+)\\.$',
      (m, vp, inc, cubes, link) => `${cubes ? `${cubes}টি ঘুঁটিই খরচ হয়ে গেলে` : 'বন্দরে বেচলে'} মিলবে ${vp} পয়েন্ট আর আয় +${inc}। পাশের প্রতিটি পথ পাবে +${link}।`],
    ['^Build for £(\\d+)$', '₹$1 দিয়ে গড়ো'],
    ['^If the age ended now this link would score (\\d+) points?\\. It grows as industries at either end are scored\\.$',
      'যুগ এখনই শেষ হলে এই পথ পেত $1 পয়েন্ট। দুই মাথার কারখানাগুলো পয়েন্ট পেলে এর দামও বাড়বে।'],
    [`^${IND} in (.+) → (.+)$`, '$2-এর $1 → $3'],
    ["^\\+(\\d+) points at the age's end, \\+(\\d+) income$", 'যুগের শেষে +$1 পয়েন্ট, আয় +$2'],
    ['^Sell (\\d+)$', '$1টি বেচো'],
    ['^now\\. Your income drops from (-?\\d+) to (-?\\d+) for the rest of the game\\.$', '। বদলে বাকি খেলায় তোমার আয় $1 থেকে কমে $2 হবে।'],
    ['^Borrow £(\\d+)$', '₹$1 ধার নাও'],
    ['^A port\\. Buys (.+): (\\d+) more this age(?:, and the first sale earns £(\\d+))?\\. Links here score \\+(\\d+)\\.$',
      (m, g, n, b, l) => `বন্দর। কেনে ${goodsBn(g)}: এই যুগে আরও ${n}টি${b ? `, আর প্রথম বিক্রিতে বাড়তি ₹${b}` : ''}। এখানে আসা প্রতিটি পথ পায় +${l}।`],
    ['^Spots for: (.+)\\.$', (m, l) => `বসানোর জায়গা: ${l.replace(/ or /g, ' বা ')}।`],
    ['^(.+) · scored$', '$1 · পয়েন্ট পেয়েছে'],
    ['^(.+) · (\\d+) left$', '$1 · আরও $2টি ঘুঁটি'],
    ['^(.+) · not sold yet$', '$1 · এখনও বিকোয়নি'],
    ['^£(\\d+)((?:\\+\\d+[ci])+)$', (m, c, rest) => `₹${c}${rest.replace(/\+(\d+)c/g, (q, n) => ` + ${n} কয়লা`).replace(/\+(\d+)i/g, (q, n) => ` + ${n} লোহা`)}`],
    ['^Canals cost £(\\d+)\\. When this age ends, canals and level I industries are removed\\.$', 'খাল কাটতে ₹$1। এই যুগ শেষ হলে সব খাল আর প্রথম স্তরের (I) কারখানা সরিয়ে ফেলা হয়।'],
    ['^Railways cost £(\\d+) and 1 coal\\. This is the last age\\.$', 'রেললাইন পাততে ₹$1 আর 1 কয়লা। এটাই শেষ যুগ।'],
    ['^(.+) wins$', '$1 জিতল'],
    ['^Canal (\\d+)', 'খালের যুগ $1'], ['^Rail (\\d+)', 'রেলের যুগ $1'], [' · Rail (\\d+)', ' · রেলের যুগ $1'], [' · total$', ' · মোট'],
    // the server's messages with names or numbers in them
    ['^You have no (.+) tiles left\\.$', 'তোমার হাতে আর কোনো $1 নেই।'],
    ["^That spot can't hold an? (.+)\\.$", 'ওই জায়গায় $1 বসানো যায় না।'],
    ["^(.+) isn't in your network\\. Build where you already have an industry or a link\\.$", '$1 তোমার এলাকার মধ্যে নেই। যেখানে তোমার কারখানা বা পথ আছে, সেখানেই গড়ো।'],
    ['^That costs £(\\d+) and you have £(\\d+)\\.$', 'খরচ ₹$1, তোমার কাছে আছে ₹$2।'],
    ['^No linked port will buy from (.+) right now\\.$', '$1 থেকে এখন কোনো যুক্ত বন্দর মাল কিনবে না।'],
    // suggested moves
    ['^Build an? (.+?) (I{1,3}) in (.+) for £(\\d+)$', '₹$4 দিয়ে $3-এ $1 $2 গড়ো'],
    ['^Build a (canal|railway) from (.+) to (.+) for £(\\d+)$', (m, k, a, b, c) => `₹${c} দিয়ে ${a} থেকে ${b} পর্যন্ত ${k === 'canal' ? 'খাল কাটো' : 'রেললাইন পাতো'}`],
    ['^Sell (?:your|\\d+) (.+ in .+)$', (m, l) => l.split(', ').map(x => x.replace(/^(.+) in (.+)$/, (q, t, town) => `${town}-এর ${t}`)).join(', ') + ' বেচো'],
    ['^Take a £(\\d+) loan \\(income −(\\d+)\\)$', '₹$1 ধার নাও (আয় −$2)'],
    // any money left
    ['£(\\d+)', '₹$1'], ['£', '₹'],
  ],
  words: [
    ['Ironvale', 'চিমনির দেশ'],
    ...Object.entries(TOWN_BN),
    ...Object.entries({ Colliery: 'coal', Ironworks: 'iron', 'Cotton mill': 'mill', Pottery: 'pottery' })
      .flatMap(([en, t]) => [[en, TYPES_BN[t][0]], [en.toLowerCase(), TYPES_BN[t][0]]]),
    ['mills', 'চটকল'], ['potteries', 'চিনেমাটির কারখানা'],
    ['coal', 'কয়লা'], ['Coal', 'কয়লা'], ['iron', 'লোহা'], ['Iron', 'লোহা'], ['cloth', 'চট'], ['china', 'চিনেমাটির বাসন'],
    ['Canal', 'খাল'], ['canal', 'খাল'], ['Railway', 'রেলপথ'], ['railway', 'রেলপথ'],
    ['Player', 'খেলোয়াড়'], ['income', 'আয়'], ['points', 'পয়েন্ট'], ['point', 'পয়েন্ট'],
  ],
};
