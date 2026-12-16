// Bangla look for Steamreach: "কু ঝিক ঝিক", the first railways of Bengal, from the Howrah–Hooghly train of
// 15 August 1854 to the Darjeeling toy train. Same map, rules and numbers. Two parts: BANGLA is the word
// dictionary the board reads (every key the classic look has: names, goods, lore), and BANGLA_RW rewords the
// rest of the board with ../reword.js (status lines, buttons, log, sheets, error pop-ups, suggested moves).
// Content in চলিত Bengali: দান = a turn, দফা = a round, খেপ = one haul (a goods run), লাইন = a link of track.
import { NODES, BUILDS, SHARE_CASH, SHARE_POINTS, INCOME_POINTS, MAX_LOCO } from './engine.js?v=mxq69p8b';

// Same order and positions as NODES in engine.js: 10 cities, then 7 towns. North is at the top of the map.
const TOWNS = [
  ['মালদা', 'মালদার ফজলি আর ল্যাংড়া আমের নাম সারা দেশে। কাছেই গৌড় আর পাণ্ডুয়া, বাংলার পুরোনো রাজধানী, যার মসজিদ আর তোরণ আজও দাঁড়িয়ে আছে।'],
  ['দার্জিলিং', 'দার্জিলিং হিমালয়ান রেলের টয়ট্রেন মাত্র দু-ফুট চওড়া লাইনে পাহাড় বেয়ে ওঠে। ১৯৯৯ সালে ইউনেস্কো একে বিশ্ব ঐতিহ্যের তালিকায় তোলে। পথে পড়ে ঘুম, এই লাইনের সবচেয়ে উঁচু স্টেশন।'],
  ['কোচবিহার', 'কোচবিহার ছিল রাজাদের দেশ। ১৮৮৭ সালে তৈরি রাজবাড়িটা নাকি লন্ডনের বাকিংহাম প্রাসাদের আদলে গড়া। ১৯৪৯ সালে কোচবিহার ভারতের সঙ্গে যুক্ত হয়।'],
  ['ঢাকা', 'বুড়িগঙ্গার তীরে ঢাকা। এখানকার মসলিন এত মিহি ছিল যে, লোকে বলে, গোটা একটা থান আংটির ভেতর দিয়ে গলে যেত।'],
  ['আসানসোল', 'রানিগঞ্জ কয়লাখনির কিনারে আসানসোল রেলেরই শহর: ইঞ্জিনশেড, কারখানা, আর লাইনের ধারে রেল কলোনি।'],
  ['মুর্শিদাবাদ', 'নবাবি আমলে বাংলার রাজধানী ছিল মুর্শিদাবাদ। হাজারদুয়ারি প্রাসাদে এক হাজার দরজা, তবে তার বেশ কিছু নকল, শত্রুকে ধোঁকা দিতে।'],
  ['রাজশাহী', 'পদ্মার পাড়ে রাজশাহী, রেশম আর আমের শহর। রাজশাহী সিল্কের কদর আজও গোটা বাংলাদেশে।'],
  ['খুলনা', 'খুলনা সুন্দরবনের দরজা। রূপসা নদীর ধারের এই বন্দর-শহর থেকে নৌকা ভেসে যায় বাদাবনের দিকে।'],
  ['কলকাতা', '১৯১১ সাল পর্যন্ত কলকাতা ছিল ব্রিটিশ ভারতের রাজধানী। পূর্ববঙ্গের গাড়ি ছাড়ত শিয়ালদহ থেকে, আর গঙ্গার ওপারে হাওড়া থেকে ছাড়ত পশ্চিমের গাড়ি।'],
  ['খড়্গপুর', 'খড়্গপুর স্টেশনের প্ল্যাটফর্ম এক কিলোমিটারেরও বেশি লম্বা; একসময় এটাই ছিল দুনিয়ার দীর্ঘতম প্ল্যাটফর্ম। ভারতের প্রথম আইআইটি খোলে এখানেই, ১৯৫১ সালে।'],
  ['শিলিগুড়ি', 'শিলিগুড়ি পাহাড়ের দোরগোড়া। ১৮৮১ সালে এখান থেকে দার্জিলিং পর্যন্ত টয়ট্রেন চলা শুরু হয়।'],
  ['জলপাইগুড়ি', 'তিস্তার ধারে জলপাইগুড়ি, ডুয়ার্সের চা-বাগানে ঢোকার পথ। ছোট স্টেশনের চারপাশে শুধু সবুজ চায়ের ঝোপ।'],
  ['গোয়ালন্দ', 'পদ্মার ঘাট গোয়ালন্দ। কলকাতা থেকে রেলে এসে যাত্রীরা এখানে স্টিমারে চাপতেন ঢাকা-নারায়ণগঞ্জের পথে। স্টিমারের রান্নাঘরের মুরগির ঝোল আজও কিংবদন্তি।'],
  ['বর্ধমান', 'বর্ধমান মানেই সীতাভোগ আর মিহিদানা। ১৮৫৫ সালেই হাওড়ার রেললাইন বর্ধমান ছুঁয়ে রানিগঞ্জের কয়লাখনিতে পৌঁছায়।'],
  ['কৃষ্ণনগর', 'কৃষ্ণনগরের ঘূর্ণির কারিগরদের মাটির পুতুল দেখলে মনে হয় জ্যান্ত। রাজা কৃষ্ণচন্দ্রের সভায় নাকি থাকতেন রসিক গোপাল ভাঁড়।'],
  ['কুষ্টিয়া', '১৮৬২ সালে কলকাতা থেকে রেল এসে পৌঁছায় কুষ্টিয়ায়, আজকের বাংলাদেশে সেটাই প্রথম রেলপথ। কাছেই ছেঁউড়িয়ায় লালন ফকিরের আখড়া, আর শিলাইদহে রবীন্দ্রনাথের কুঠিবাড়ি।'],
  ['হাওড়া', '১৮৫৪ সালের ১৫ আগস্ট পূর্ব ভারতের প্রথম রেলগাড়ি হাওড়া থেকে হুগলি গিয়েছিল, পথ মোটামুটি ২৪ মাইল। আজকের লাল ইটের হাওড়া স্টেশন বাড়িটা তৈরি হয় ১৯০৫ সালে।'],
];

const CN = { r: 'লাল', b: 'নীল', y: 'হলুদ', p: 'বেগুনি', k: 'কালো' };
const GOOD = { r: 'চা', b: 'নীল', y: 'পাট', p: 'রেশম', k: 'কয়লা' };

/** The word dictionary for the board: every key of CLASSIC in view.js. */
export const BANGLA = {
  title: 'কু ঝিক ঝিক', cur: '৳', companies: 'রেল কোম্পানি', log: 'রেলের খবর', goods: 'মাল',
  cn: CN, good: GOOD,
  land: 'বাংলা', opens: 'লাইন খুলল, কু ঝিক ঝিক!',
  nodes: NODES.map((N, i) => ({ ...N, name: TOWNS[i][0] })),
  prologue: 'রেল আসার আগে বাংলায় মাল যেত নৌকায় আর গোরুর গাড়িতে, সময় লাগত সপ্তাহের পর সপ্তাহ। ১৮৫৪ সালের ১৫ আগস্ট ইস্ট ইন্ডিয়ান রেলওয়ের প্রথম যাত্রীগাড়ি হাওড়া থেকে হুগলি গেল, পূর্ব ভারতে সেই প্রথম রেল। দেখতে দেখতে প্রতিটি গঞ্জ, প্রতিটি বন্দর রেললাইন চাইল। তুমি এক নতুন রেল কোম্পানির কর্তা: লাইন পাতো, মাল টানো, আর শেয়ারের মালিকদের খুশি রাখো।',
  goodLore: {
    r: ['দার্জিলিং চা', 'পাহাড়ি বাগান থেকে কাঠের পেটি-ভরা চা, যাবে কলকাতার নিলামঘরে আর বন্দরে।', '১৮৪১ সালে দার্জিলিংয়ের সুপারিনটেনডেন্ট ডাক্তার আর্চিবল্ড ক্যাম্পবেল নিজের বাগানে চায়ের চারা লাগান। ১৮৫০-এর দশকে পাহাড়ে একের পর এক চা-বাগান গড়ে ওঠে।'],
    b: ['নীল', 'নীলকুঠি থেকে নীলের চাকতি, কাপড় রাঙাতে যাবে বিলেতের কলে।', '১৮৫৯–৬০ সালে বাংলার চাষিরা জোর করে নীল চাষ করানোর বিরুদ্ধে রুখে দাঁড়ান। এই নীলবিদ্রোহ নিয়েই ১৮৬০ সালে দীনবন্ধু মিত্র লেখেন নাটক "নীলদর্পণ"।'],
    y: ['পাট', 'সোনালি আঁশ পাটের গাঁট, চটকলে গিয়ে হবে বস্তা, দড়ি আর চট।', '১৮৫৫ সালে হুগলি নদীর ধারে রিষড়ায় প্রথম চটকল বসে। তারপর নদীর দুই পাড়ে সারি সারি চটকল, আর দুনিয়ার বেশিরভাগ চটের বস্তা তৈরি হত বাংলাতেই।'],
    p: ['রেশম', 'মুর্শিদাবাদ আর মালদার রেশম, তাঁতিদের হাতে হবে শাড়ি আর থান।', 'বালুচরী শাড়ির নাম এসেছে মুর্শিদাবাদের বালুচর গ্রাম থেকে। আজ এই শাড়ি বোনা হয় বিষ্ণুপুরে, আঁচলে রেশমি সুতোয় ফুটে ওঠে রামায়ণ-মহাভারতের ছবি।'],
    k: ['কয়লা', 'রানিগঞ্জের খাদান থেকে কয়লা, কলকারখানার চুল্লি আর রেলের ইঞ্জিনের খোরাক।', 'ভারতে বাণিজ্যিকভাবে কয়লা তোলা শুরু হয় ১৭৭৪ সালে, রানিগঞ্জে। ১৮৫৫ সালে ইস্ট ইন্ডিয়ান রেলওয়ের লাইন রানিগঞ্জে পৌঁছালে কয়লা সোজা রেলে চেপে কলকাতায় আসতে থাকে।'],
  },
  locoLore: 'ইঞ্জিন যত বড়, এক খেপে তত দূর মাল টানে, তবে কয়লাও খায় তত বেশি। ১৮৫৫ সালে ইস্ট ইন্ডিয়ান রেলওয়ের জন্য তৈরি "ফেয়ারি কুইন" আজও দুনিয়ার সবচেয়ে পুরোনো চালু বাষ্পীয় ইঞ্জিনগুলোর একটি। আর ১৯৫০ সালে চিত্তরঞ্জনের কারখানায় তৈরি প্রথম দেশি বাষ্পীয় ইঞ্জিনের নাম রাখা হয় "দেশবন্ধু"।',
  shareLore: 'ইস্ট ইন্ডিয়ান রেলওয়ের মতো প্রথম দিকের রেল কোম্পানিগুলো টাকা তুলেছিল লন্ডনে শেয়ার বেচে, আর সরকার শেয়ারের মালিকদের বছরে ৫ শতাংশ সুদের গ্যারান্টি দিয়েছিল। শেয়ার মানে আজ হাতে নগদ, কিন্তু প্রতি দফায় তার খেসারত গুনতে হয়।',
  townLore: TOWNS.map(t => t[1]),
};

/* ---------- rewording the rest of the board ---------- */
const C = '[£৳]'; // the engine writes £ (errors, suggested moves); the board writes ৳

const BOARD = [ // whole text nodes and labels
  ['· tap a cube for its story', '· মাল ছুঁলেই তার গল্প'],
  ['Building', 'লাইন পাতা'], ['First haul', 'প্রথম খেপ'], ['Second haul', 'দ্বিতীয় খেপ'],
  ['Building phase.', 'এখন লাইন পাতার পালা।'], ['First haul phase.', 'এখন প্রথম খেপের পালা।'], ['Second haul phase.', 'এখন দ্বিতীয় খেপের পালা।'],
  ['Start a rematch with the same players, or close the table.', 'একই খেলোয়াড়দের নিয়ে আবার খেলো, নয়তো টেবিল বন্ধ করো।'],
  ['Waiting for the host to start a rematch.', 'হোস্ট আবার খেলা শুরু করলেই শুরু হবে।'],
  ['See results', 'ফলাফল দেখো'], ['Rematch', 'আবার খেলো'], ['Sending…', 'পাঠানো হচ্ছে…'], ['One moment.', 'এক মুহূর্ত।'],
  ['Tap a glowing route to lay track. The number on a route is its cost.', 'জ্বলজ্বলে কোনো পথ ছুঁয়ে লাইন পাতো। পথের ওপরের সংখ্যাটা তার দাম।'],
  ['No route you can afford. Issue a share, or finish building.', 'কেনার মতো কোনো পথ নেই। শেয়ার ছাড়ো, নয়তো লাইন পাতা শেষ করো।'],
  ['Finish building', 'লাইন পাতা শেষ'], ['Build nothing', 'এবার লাইন পাতব না'],
  ['Your turn · first haul', 'তোমার দান · প্রথম খেপ'], ['Your turn · second haul', 'তোমার দান · দ্বিতীয় খেপ'],
  ['Tap a ringed city to send the cube there, or pick another cube.', 'গোল দাগ দেওয়া কোনো শহর ছুঁলে মাল সেখানে যাবে, নয়তো অন্য মাল বাছো।'],
  ['Tap a glowing cube on the map to haul it, or choose below.', 'মানচিত্রে জ্বলজ্বলে কোনো মাল ছুঁয়ে পাঠাও, নয়তো নিচ থেকে বাছো।'],
  ['No cube can reach a city of its colour on built track. Upgrade your locomotive or pass.', 'পাতা লাইন ধরে কোনো মালই নিজের রঙের শহরে পৌঁছাতে পারছে না। ইঞ্জিন বড় করো, নয়তো দান ছাড়ো।'],
  ['Pass', 'দান ছাড়ো'],
  ['You are watching this game.', 'তুমি খেলাটা দেখছ।'],
  ['They seem to be offline. The game waits for them to come back.', 'মনে হচ্ছে উনি অফলাইন। ফিরে না আসা পর্যন্ত খেলা থেমে থাকবে।'],
  ['Their move appears as soon as they make it.', 'উনি দান দিলেই এখানে দেখা যাবে।'],
  ['income', 'আয়'], ['shares', 'শেয়ার'], ['bills', 'খরচ'], ['Bills at the end of the round', 'দফার শেষে যা খরচ মেটাতে হবে'],
  ['You', 'তুমি'], ['Bot', 'বট'], ['Offline', 'অফলাইন'], ['Score if the game ended now', 'খেলা এখনই শেষ হলে পয়েন্ট'],
  ['builds first.', 'প্রথমে লাইন পাতবে।'], ['built nothing this round.', 'এই দফায় কোনো লাইন পাতল না।'], ['passed.', 'দান ছেড়ে দিল।'],
  ['The last train has run. Final scores are in.', 'শেষ গাড়ি ছেড়ে গেছে। চূড়ান্ত হিসেব তৈরি।'],
  ['Lay this track for', 'এই লাইন পাততে লাগবে'],
  ['Whenever anyone hauls goods over it, your income rises by 1. It also scores 1 point at the end.', 'যে-ই এর ওপর দিয়ে মাল টানুক, তোমার আয় বাড়বে 1। খেলা শেষে এর জন্য 1 পয়েন্টও পাবে।'],
  ['Cancel', 'থাক'], ['Close', 'বন্ধ করো'],
  ['Issue a share', 'শেয়ার ছাড়ো'], ['Get', 'এখনই পাবে'],
  ['Upgrade your locomotive', 'ইঞ্জিন বড় করো'], ['Haul up to', 'প্রতি খেপে মাল টানতে পারবে'],
  ['Waiting here:', 'এখানে অপেক্ষায় আছে:'],
  ['A town: track can pass through, but it takes no deliveries, and new track can only start here if it joins your own.', 'ছোট স্টেশন: এর ভেতর দিয়ে লাইন যেতে পারে, কিন্তু এখানে মাল নামে না। আর এখান থেকে নতুন লাইন শুরু করা যায় কেবল তখনই, যদি তা তোমার নিজের লাইনের সঙ্গে জোড়া থাকে।'],
  ['Shares', 'শেয়ার'], ['Locomotives', 'ইঞ্জিন'],
  // engine errors (pop-ups) and suggested moves
  ['You can only build track in the building phase.', 'লাইন পাতা যায় কেবল লাইন পাতার পালায়।'],
  ['Unknown route.', 'এমন কোনো পথ নেই।'], ['That route already has track.', 'এই পথে লাইন আগেই পাতা হয়ে গেছে।'],
  ['Track must start at a city or join your own track.', 'লাইন শুরু করতে হবে কোনো শহর থেকে, নয়তো তোমার নিজের লাইনের সঙ্গে জুড়ে।'],
  ['There is no such cube there.', 'ওখানে এমন কোনো মাল নেই।'], ['Choose where the cube goes.', 'মাল কোথায় যাবে, বাছো।'],
  ['A delivery cannot visit the same place twice.', 'এক খেপে একই জায়গায় দুবার যাওয়া যায় না।'],
  ['There is no track along that route.', 'ওই পথে লাইন পাতা নেই।'],
  ['The game is over.', 'খেলা শেষ।'], ["It isn't your turn.", 'এখন তোমার দান নয়।'], ['Unknown move.', 'এই দান চলে না।'],
  ['In the building phase you can build track, issue a share, or finish.', 'লাইন পাতার পালায় লাইন পাততে পারো, শেয়ার ছাড়তে পারো, নয়তো শেষ করতে পারো।'],
  ['Your locomotive is already the biggest.', 'তোমার ইঞ্জিন আগে থেকেই সবচেয়ে বড়।'],
  ['In a moving phase you can deliver a cube, upgrade your locomotive, or pass.', 'খেপের পালায় মাল পৌঁছাতে পারো, ইঞ্জিন বড় করতে পারো, নয়তো দান ছাড়তে পারো।'],
];

const linkN = n => `${n}টি লাইন`;
const noPlayer = s => s.replace(/\bPlayer (\d+)/g, (m, n) => `খেলোয়াড় ${n}`); // seats without a name

/** The rewording look for ../reword.js (board) and swapper (pop-ups, suggested moves). */
export const BANGLA_RW = {
  title: BANGLA.title,
  rules: `<details class="rules" data-keep><summary>কু ঝিক ঝিক কীভাবে খেলবে</summary><ul>
  <li>প্রতি দফায় (round) তিনটে পালা: আগে <b>লাইন পাতা</b>, তারপর <b>দুটো খেপ</b> (haul)। যার আয় সবচেয়ে কম, সে-ই প্রথম দান দেয়।</li>
  <li><b>লাইন পাতা</b>: এক দফায় বড়জোর ${BUILDS}টি লাইন। লাইন শুরু করতে হবে কোনো শহর থেকে, নয়তো নিজের লাইনের সঙ্গে জুড়ে। পাহাড়ি পথে খরচ বেশি (৳2, ৳3 বা ৳4)। টাকায় টান? ৳${SHARE_CASH}-এর বদলে একটা <b>শেয়ার</b> ছাড়ো।</li>
  <li><b>খেপ</b>: যে-কারও পাতা লাইন ধরে একটা মাল তার নিজের রঙের শহরে পৌঁছে দাও, তোমার ইঞ্জিন যতটা লাইন টানতে পারে ততদূর। মাল তার রঙের প্রথম শহরেই থেমে যায়। যে লাইন দিয়ে মাল গেল, তার মালিকের আয় বাড়ে 1।</li>
  <li>খেপের বদলে <b>ইঞ্জিন বড় করতে</b> পারো, তাতে আরও এক লাইন দূরে মাল টানা যায় (বড়জোর ${MAX_LOCO})।</li>
  <li>দফার শেষে আয় তোলো, তারপর প্রতি শেয়ারে ৳1 আর ইঞ্জিনের প্রতি মাপে ৳1 খরচ মেটাও। মেটাতে না পারলে আয় কমে যায়। আয় খুব বেশি হলে প্রতি দফায় একটু করে কমে। শহরে শহরে নতুন মাল আসে।</li>
  <li>খেলা শেষে: আয় ×${INCOME_POINTS}, সঙ্গে নিজের পাতা প্রতি লাইনে 1, আর প্রতি শেয়ারে −${SHARE_POINTS}। সবচেয়ে বেশি পয়েন্ট যার, সে-ই জেতে।</li></ul></details>`,
  exact: BOARD,
  patterns: [
    // score lines in the shared results panel
    ['^Income (-?\\d+)×(\\d+) \\+ (\\d+) links − (\\d+)×(\\d+) shares$', 'আয় $1×$2 + $3টি লাইন − $4×$5 শেয়ার'],
    // screen-reader labels on the map
    ['^Map of (.+)$', '$1-এর মানচিত্র'],
    [`^Lay track from (.+) to (.+) for ${C}(\\d+)$`, '$1 থেকে $2 পর্যন্ত লাইন পাতো, ৳$3'],
    ['^(.+), a town$', '$1, ছোট স্টেশন'],
    ['^(.+?), a (\\S+) city that takes (\\S+)(?:, holding (.+))?$', (m, n, c, g, h) => `${n}, ${c} শহর, এখানে ${g} নামে${h ? `; অপেক্ষায় আছে ${h}` : ''}`],
    ['^([\\u0980-\\u09ff]+) in (.+)$', '$2-এ $1'],
    // status
    ['^Your railway rules (.+)$', '$1 জুড়ে এখন তোমার রেলের রাজত্ব'],
    ["^(.+)'s railway rules (.+)$", '$2 জুড়ে এখন $1-এর রেলের রাজত্ব'],
    ['^Your turn to build · (\\d+) links? left$', (m, n) => `তোমার দান: লাইন পাতো · আর ${linkN(n)} বাকি`],
    [`^You need cash\\. Issue a share for ${C}(\\d+), or finish\\.$`, 'হাতে টাকা চাই। ৳$1-এর বদলে শেয়ার ছাড়ো, নয়তো শেষ করো।'],
    [`^Issue a share \\(\\+${C}(\\d+)\\)$`, 'শেয়ার ছাড়ো (+৳$1)'],
    ['^Best haul: \\+(\\d+) income$', 'সেরা খেপ: আয় +$1'],
    ['^Upgrade locomotive to (\\d+)$', 'ইঞ্জিন বড় করো: $1'],
    ['^(.+) is planning a route…$', '$1 পথের হিসেব কষছে…'],
    ["^(.+)'s turn$", '$1-এর দান'],
    ['^Round (\\d+) of (\\d+)$', 'দফা $1 / $2'],
    ['^income ([+-]?\\d+)$', 'আয় $1'],
    ['^(\\d+) shares?$', '$1টি শেয়ার'],
    ['^(\\d+) links?$', (m, n) => linkN(n)],
    ['^to (\\S+) cities · (\\d+) still to come$', '$1 শহরে যায় · আরও $2টি আসবে'],
    ['^Player (\\d+)$', 'খেলোয়াড় $1'],
    // log (the part after the bold name)
    [`^laid track from (.+) to (.+) for ${C}(\\d+)\\.$`, '৳$3 খরচে $1 থেকে $2 পর্যন্ত লাইন পাতল।'],
    ['^issued a share \\((\\d+) now\\)\\.$', 'একটা শেয়ার ছাড়ল (এখন $1টি)।'],
    ['^hauled (\\S+) from (.+?) to (.+?) \\((\\d+) links?: (.+) income\\)\\.$', (m, g, a, b, n, pay) => `${a} থেকে ${b}-এ ${g} পৌঁছে দিল (${linkN(n)}; আয়: ${noPlayer(pay)})।`],
    ['^upgraded to a (\\d+)-link locomotive\\.$', 'ইঞ্জিন বড় করল: এখন এক খেপে $1টি লাইন।'],
    ["^couldn't pay their bills and lost (\\d+) income\\.$", 'খরচ মেটাতে পারল না, আয় কমল $1।'],
    ['^Round (\\d+)\\. (\\d+) new goods arrived\\. (.+) has the lowest income, so builds first\\.$', 'দফা $1। নতুন মাল এল $2টি। $3-এর আয় সবচেয়ে কম, তাই প্রথমে লাইন পাতবে সে-ই।'],
    // sheets
    [`^\\. You'll have ${C}(\\d+) left\\.$`, '। হাতে থাকবে ৳$1।'],
    [`^Lay track for ${C}(\\d+)$`, '৳$1 দিয়ে লাইন পাতো'],
    ['^(\\d+) links? · income: (.+)$', (m, n, pay) => `${linkN(n)} · আয়: ${noPlayer(pay.replace(/\byou \+/g, 'তুমি +'))}`],
    ['^Haul it \\(\\+(\\d+) income for you\\)$', 'পৌঁছে দাও (তোমার আয় +$1)'],
    ['^Haul (\\S+)$', '$1 পৌঁছে দাও'],
    [`^now\\. From now on you pay ${C}1 more every round, and the share costs you (\\d+) points at the end\\.$`, '। তবে এখন থেকে প্রতি দফায় খরচ ৳1 বেশি, আর খেলা শেষে এই শেয়ারের জন্য $1 পয়েন্ট কাটা যাবে।'],
    ['^You have (\\d+) shares?\\.$', 'তোমার এখন $1টি শেয়ার।'],
    [`^Issue for ${C}(\\d+)$`, '৳$1 নিয়ে শেয়ার ছাড়ো'],
    [`^per delivery\\. Your bills rise by ${C}1 a round\\. This uses your haul\\.$`, 'পর্যন্ত। প্রতি দফায় খরচ বাড়বে ৳1। এতে তোমার এই খেপটা খরচ হয়ে যাবে।'],
    ['^Upgrade to (\\d+)$', 'ইঞ্জিন বড় করো: $1'],
    ['^A (\\S+) city: it takes deliveries of (\\S+)\\. ?', '$1 শহর: এখানে $2 নামে। '],
    ['Waiting here:$', 'অপেক্ষায় আছে:'],
    ['No goods waiting here\\.', 'এখানে কোনো মাল অপেক্ষায় নেই।'],
    [' ?Holds up to (\\d+)\\.$', ' বড়জোর $1টি মাল রাখা যায়।'],
    ['^Deliver to a (\\S+) city: (.+)\\.$', (m, c, list) => `${c} শহরে পৌঁছে দাও: ${list.split(' or ').join(' বা ')}।`],
    [`^Each share gave ${C}(\\d+), costs ${C}1 every round, and −(\\d+) points at the end\\. Everyone starts with (\\d+)\\.$`, 'প্রতিটা শেয়ারে হাতে এসেছে ৳$1, তার জন্য প্রতি দফায় খরচ ৳1, আর খেলা শেষে −$2 পয়েন্ট। সবাই শুরু করে $3টি শেয়ার নিয়ে।'],
    [`^A locomotive of size N hauls goods up to N links\\. Each size costs ${C}1 a round\\. The biggest is (\\d+)\\.$`, 'N মাপের ইঞ্জিন এক খেপে Nটি লাইন পর্যন্ত মাল টানে। প্রতিটা মাপের জন্য প্রতি দফায় খরচ ৳1। সবচেয়ে বড় ইঞ্জিনের মাপ $1।'],
    ['^(.+) wins$', '$1 জিতল'],
    ['^Income ×(\\d+) \\+ links built − (\\d+) per share\\.$', 'আয় ×$1 + পাতা লাইন − প্রতি শেয়ারে $2।'],
    // engine errors with numbers, and suggested moves (shown outside the board)
    ['^You can build (\\d+) links a round\\.$', 'এক দফায় বড়জোর $1টি লাইন পাতা যায়।'],
    [`^That costs ${C}(\\d+) and you have ${C}(\\d+)\\. You can issue a share for ${C}(\\d+)\\.$`, 'দাম ৳$1, তোমার কাছে আছে ৳$2। ৳$3-এর বদলে একটা শেয়ার ছাড়তে পারো।'],
    ['^Your locomotive can haul (\\d+) links?\\. Upgrade it to go further\\.$', 'তোমার ইঞ্জিন $1টি লাইন পর্যন্ত টানতে পারে। আরও দূরে যেতে ইঞ্জিন বড় করো।'],
    ['^The cube must stop at the first (\\w+) city\\.$', 'মালটাকে পথের প্রথম $1 শহরেই থামতে হবে।'],
    ['^This cube must go to a (\\w+) city\\.$', 'এই মাল যাবে কেবল $1 শহরে।'],
    ['^You can issue at most (\\d+) shares\\.$', 'বড়জোর $1টি শেয়ার ছাড়া যায়।'],
    [`^Build track from (.+) to (.+) for ${C}(\\d+)$`, '$1 থেকে $2 পর্যন্ত লাইন পাতো, ৳$3'],
    [`^Issue a share for ${C}(\\d+) \\(−${C}1 a round, −(\\d+) points at the end\\)$`, '৳$1 নিয়ে শেয়ার ছাড়ো (প্রতি দফায় −৳1, খেলা শেষে −$2 পয়েন্ট)'],
    ['^Haul (\\w+) from (.+) to (.+) \\(\\+(\\d+) income for you\\)$', '$2 থেকে $3-এ $1 পৌঁছে দাও (তোমার আয় +$4)'],
    ['^Upgrade your locomotive to (\\d+) links$', 'ইঞ্জিন বড় করো: এক খেপে $1টি লাইন'],
  ],
  words: [
    ['Steamreach', BANGLA.title],
    // the engine's own names (errors and suggested moves use them)
    ...NODES.map((N, i) => [N.name, TOWNS[i][0]]),
    ['bricks', GOOD.r], ['cloth', GOOD.b], ['grain', GOOD.y], ['dye', GOOD.p], ['coal', GOOD.k],
    ['red', CN.r], ['blue', CN.b], ['yellow', CN.y], ['purple', CN.p], ['black', CN.k],
  ],
};
