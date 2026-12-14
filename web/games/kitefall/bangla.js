// Kitefall · Bangla look: "ভোকাট্টা" (Bhokatta). The same rules, told as the kite fights over north Kolkata's
// rooftops on Vishwakarma Puja. BANGLA is the word dictionary (every key the classic board has, see view.js
// skinOf); BANGLA_RW rewords the English sentences the board still writes (see ../reword.js). Natural চলিত
// Bengali: দান = a turn, দফা = a round, ডাক = a bid (as in Bengali card games), প্যাঁচ = one kite fight (a trick).
import { HANDS, EXACT_BASE, PER_TRICK, MISS } from './engine.js?v=mxmwn813';

const CN = { r: 'লাল', b: 'নীল', y: 'হলুদ', g: 'সবুজ' };
const EN = { Crimson: 'লাল', Azure: 'নীল', Saffron: 'হলুদ', Jade: 'সবুজ' }; // the engine's own colour names
const listBn = a => (a.length > 1 ? `${a.slice(0, -1).join(', ')} আর ${a[a.length - 1]}` : String(a[0]));

export const BANGLA = {
  title: 'ভোকাট্টা',
  cn: CN,
  kite: 'ঘুড়ি', kites: 'ঘুড়ি', // Bengali uses the same word for one or many
  gust: 'হাওয়া', gustTitle: 'হাওয়ার রং',
  ride: 'হাওয়ার জোর পায়', riding: 'হাওয়ার জোরে',
  trick: 'প্যাঁচ', tricks: 'প্যাঁচ', // প্যাঁচ: two kite strings crossed in a fight
  flyers: 'ঘুড়িবাজ', log: 'ছাদের খবর',
  won: 'এবারের বিশ্বকর্মা পুজোর সেরা ঘুড়িবাজ', youWon: 'তুমিই এবারের সেরা ঘুড়িবাজ', over: 'ঘুড়ি ওড়ানো শেষ',
  end: 'সন্ধে নামল, এবার লাটাই গোটানোর পালা।',
  took: 'প্যাঁচ জিতল', // reworded into Bengali order by BANGLA_RW
  cries: ['ভোকাট্টা!', 'ভো-ও-ও কাট্টা!'],
  icon: 'patang',
  prologue: 'ভাদ্র মাসের শেষ দিনে বিশ্বকর্মা পুজো, আর সেদিন উত্তর কলকাতার আকাশ ঘুড়িতে ছেয়ে যায়। ভোর থেকেই ছাদে ছাদে লাটাই, মাঞ্জা-দেওয়া সুতো আর মাইকে গান। চার পাড়ার চার দল আকাশে লড়ে: লাল, নীল, হলুদ আর সবুজ। প্রতি দফায় পাড়ার বড়রা হাওয়া বুঝে বলে দেন আজ হাওয়া কোন রঙের দিকে, আর প্রত্যেক ঘুড়িবাজ চুপিচুপি ডাক দেয়, কটা প্যাঁচ সে জিতবে। কারও সুতো কাটলেই গোটা পাড়া চেঁচিয়ে ওঠে, "ভোকাট্টা!"',
  clubLore: {
    r: 'লাল দল ওড়ায় কুমোরটুলির ছাদ থেকে। নিচের গলিতে শিল্পীরা বিশ্বকর্মা আর দুর্গার প্রতিমা গড়েন, আর একটু ফাঁক পেলেই মাটির হাত ধুয়ে ছাদে উঠে লাটাই ধরেন।',
    b: 'নীল দলের ছাদ বাগবাজার ঘাটের ধারে। গঙ্গার হাওয়া সেখানে কখনও থামে না, তাই ওদের ঘুড়ি সবার আগে আকাশে ওঠে।',
    y: 'হলুদ দল ছাদের সবচেয়ে পুরোনো দল, শোভাবাজার রাজবাড়ির পাড়ার। এ পাড়ায় দুর্গাপুজো হয়ে আসছে 1757 সাল থেকে, আর ওদের ঠাকুমারাও এই ছাদ থেকেই ঘুড়ি ওড়াতেন।',
    g: 'সবুজ দল প্রতিটা ঘুড়ি নিজের হাতে বানায়, বাঁশের কাঠি আর পাতলা রঙিন কাগজে। পুজোর আগে গলির দু-মাথায় খুঁটি পুঁতে সুতো টানটান করে নিজেরাই মাঞ্জা দেয়।',
  },
  /** Card value → [kite, a true story from Bengal's kite flying]. */
  kiteLore: {
    1: ['কাগজের ঘুড়ি', 'পাড়ার ছোটদের প্রথম ঘুড়ি অনেক সময় খবরের কাগজ কেটে, ঝাঁটার কাঠি আর ভাতের আঠা দিয়ে বানানো। ছাদের প্রত্যেক ঘুড়িবাজের শুরু এভাবেই।'],
    2: ['চাঁদিয়াল', 'মাঝখানে গোল চাঁদের মতো অন্য রঙের কাগজ বসানো ঘুড়ি, নামটাও সেই চাঁদ থেকে। কলকাতার আকাশে সবচেয়ে চেনা নকশাগুলোর একটা।'],
    3: ['পেটকাটি', 'দুই রঙের কাগজ মাঝবরাবর জুড়ে বানানো ঘুড়ি, যেন পেট কেটে আবার জোড়া দেওয়া হয়েছে। চাঁদিয়ালের মতোই ছাদের পুরোনো, চেনা নকশা।'],
    4: ['লাটাই', 'সুতো জড়ানোর কাঠ বা বাঁশের চরকি। প্যাঁচের সময় লাটাই হাতে সঙ্গী ঠিক সময়ে সুতো ছাড়ে বা গোটায়; ভালো লাটাই-ধরা সঙ্গী ছাড়া প্যাঁচ জেতা শক্ত।'],
    5: ['মাঞ্জা', 'কাচের গুঁড়ো, সাবু আর আঠা জ্বাল দিয়ে সুতোয় মাখিয়ে রোদে শুকোলে মাঞ্জা তৈরি; এই ধারালো সুতোই অন্যের ঘুড়ি কাটে। ধারালো সুতোয় পাখি আর মানুষ জখম হয়, তাই 2017 সালে জাতীয় পরিবেশ আদালত (ন্যাশনাল গ্রিন ট্রাইব্যুনাল) নাইলন আর সিন্থেটিক সুতোর মাঞ্জা, যাকে লোকে চিনা মাঞ্জা বলে, সারা দেশে নিষিদ্ধ করেছে।'],
    6: ['গোঁত্তা', 'হঠাৎ মাথা নিচু করে ঘুড়ির ঝাঁপ। প্যাঁচের দুই কায়দা: টেনে খেলা আর ঢিল দিয়ে খেলা। পাকা ঘুড়িবাজ সুতোয় একটা টান দিয়ে গোঁত্তা খাইয়ে প্রতিপক্ষের সুতোর ওপর ঘুড়ি নামিয়ে আনে।'],
    7: ['ঢাউস', 'পেল্লায় বড় ঘুড়ি। ওড়াতে মোটা দড়ি আর দু-তিনজন লোক লাগে, আর একবার আকাশে উঠলে পাড়ার সব ছাদ থেকে দেখা যায়।'],
    8: ['শাকরাইন', 'পৌষ সংক্রান্তিতে পুরান ঢাকায় শাকরাইন উৎসব। সারাদিন ছাদে ছাদে ঘুড়ির লড়াই, সন্ধে নামলে আলো আর আতশবাজি।'],
    9: ['বিশ্বকর্মা পুজো', 'ভাদ্র সংক্রান্তিতে, সাধারণত 17 সেপ্টেম্বর, কারখানা, ছাপাখানা আর গ্যারেজে যন্ত্রের দেবতা বিশ্বকর্মার পুজো হয়। সেদিন কলকাতা আর হুগলির আকাশ ঘুড়িতে ভরে যায়।'],
    10: ['ভোকাট্টা!', 'কারও ঘুড়ি কেটে দিলে গোটা ছাদ একসঙ্গে চেঁচিয়ে ওঠে "ভোকাট্টা!"। কাটা ঘুড়ি হাওয়ায় দুলতে দুলতে ভেসে যায়, আর পাড়ার ছেলেরা লম্বা বাঁশ হাতে তার পেছনে ছোটে।'],
  },
  rules: `<details class="rules" data-keep><summary>ভোকাট্টা কীভাবে খেলবে</summary><ul>
  <li>পাঁচ দফা। দফায় দফায় সবাই পায় যথাক্রমে ${listBn(HANDS)}টি তাস। মোট 40টি ঘুড়ির তাস: ${listBn(Object.values(CN))}, প্রতিটি রঙে 1 থেকে 10।</li>
  <li>প্রতি দফায় একটা তাস উল্টে দেখানো হয়, সেটাই <b>হাওয়ার রং</b>। ওই রঙের ঘুড়ি হাওয়ার জোর পায়, অন্য সব রংকে হারায়।</li>
  <li><b>গোপনে ডাক দাও</b>, কটা প্যাঁচ জিতবে। সবার ডাক হয়ে গেলে তবেই ডাক খোলা হয়।</li>
  <li>যে তাস বাঁটে তার পরের জন প্রথম প্যাঁচ শুরু করে। <b>প্রথম তাসের রং মেলাতে হবে</b>, হাতে থাকলে; না থাকলে যা খুশি দাও। হাওয়ার রঙের সবচেয়ে বড় ঘুড়ি প্যাঁচ জেতে, তেমন না থাকলে প্রথম রঙের সবচেয়ে বড় ঘুড়ি। যে জেতে, পরের প্যাঁচ সে-ই শুরু করে।</li>
  <li>ডাক ঠিক ঠিক মিললে: <b>${EXACT_BASE} + প্রতি ডাকা প্যাঁচে ${PER_TRICK}</b> পয়েন্ট। না মিললে, যতগুলোর হেরফের, প্রতিটায় <b>−${MISS}</b>। পাঁচ দফা শেষে যার পয়েন্ট সবচেয়ে বেশি, সে-ই জেতে।</li></ul></details>`,
};

const B = BANGLA, COL = '(লাল|নীল|হলুদ|সবুজ|Crimson|Azure|Saffron|Jade)', bn = c => EN[c] || c;
const WHY = {
  'takes this trick': 'এই প্যাঁচ জিতবে',
  'likely takes this trick': 'সম্ভবত এই প্যাঁচ জিতবে',
  'might take this trick': 'এই প্যাঁচ জিতে যেতেও পারে',
  'saves your winners for later': 'জেতার তাস পরের জন্য তোলা থাকবে',
  'stays out of this trick': 'এই প্যাঁচে জড়াবে না',
  'probably loses this trick': 'সম্ভবত এই প্যাঁচ হারবে',
  "risks taking a trick you don't need": 'দরকার নেই এমন প্যাঁচ জিতে ফেলার ঝুঁকি',
};

/** The board's remaining English, reworded (see ../reword.js: exact, then patterns, then words). */
export const BANGLA_RW = {
  rules: B.rules,
  exact: [
    ['.', '।'], // the full stop after the gust colour in the log
    ['Your hand', 'তোমার হাত'], ['Hands', 'হাতের তাস'], ['Scores', 'পয়েন্টের হিসেব'],
    [`· tap a ${B.kite} for its story`, '· ঘুড়ি ছুঁলেই তার গল্প'],
    ['Bidding: everyone bids in secret', 'ডাক চলছে: সবাই গোপনে ডাকবে'],
    ['You', 'তুমি'], ['Bot', 'বট'], ['Dealer', 'তাস বাঁটছে'], ['Offline', 'অফলাইন'],
    ['No cards left.', 'হাতে আর তাস নেই।'], ['Choose a card', 'একটা তাস বাছো'], ['You lead: play any card.', 'তুমি শুরু করবে: যে-কোনো তাস দাও।'],
    ['You are watching. Hands are hidden.', 'তুমি দেখছ। কারও হাতের তাস দেখা যাবে না।'],
    [`How many ${B.tricks} will you win?`, 'কটা প্যাঁচ জিতবে?'], ['Choose a bid', 'ডাক বাছো'], ['Exact bids score.', 'ঠিক যত ডাকবে তত জিতলে তবেই পয়েন্ট।'],
    ['Start a rematch with the same players, or close the table.', 'একই খেলোয়াড়দের নিয়ে আবার খেলো, নয়তো টেবিল বন্ধ করো।'],
    ['Waiting for the host to start a rematch.', 'হোস্ট আবার খেলা শুরু করলেই শুরু হবে।'],
    ['Sending…', 'পাঠানো হচ্ছে…'], ['One moment.', 'এক মুহূর্ত।'],
    ['Your bid', 'তোমার ডাক'], ['Your play', 'তোমার দান'], ['Your lead', 'প্যাঁচ শুরু তোমার'],
    [`Pick the number of ${B.tricks} you expect to win. Nobody sees it until all bids are in.`, 'কটা প্যাঁচ জিতবে বলে মনে হয়, সেটাই ডাকো। সবার ডাক না হওয়া পর্যন্ত কেউ দেখতে পাবে না।'],
    [`You have your bid. Try not to win any more ${B.tricks}.`, 'ডাক মিলে গেছে। আর কোনো প্যাঁচ যেন না আসে, সেই চেষ্টা করো।'],
    ['You are watching this game.', 'তুমি খেলাটা দেখছ।'],
    ['They seem to be offline. The game waits for them to come back.', 'মনে হচ্ছে উনি অফলাইন। ফিরে না আসা পর্যন্ত খেলা থেমে থাকবে।'],
    ['Their move appears as soon as they make it.', 'উনি দান দিলেই এখানে দেখা যাবে।'],
    ['See results', 'ফলাফল দেখো'], ['Rematch', 'আবার খেলো'], ['Close', 'বন্ধ করো'],
    ['bid sealed', 'ডাক গোপন'], ['bidding…', 'ডাকছে…'], ['Round', 'দফা'], ['Total', 'মোট'],
    ['Scores appear after each round.', 'প্রতি দফা শেষে পয়েন্ট এখানে উঠবে।'],
    // engine messages (error pop-ups)
    ['The festival is over.', 'ঘুড়ি ওড়ানো শেষ।'], ["It isn't your turn.", 'এখন তোমার দান নয়।'], ['Unknown move.', 'এই দান চলে না।'],
    ['Choose how many tricks you will win.', 'কটা প্যাঁচ জিতবে, ডাক দাও।'], ['Play a card.', 'একটা তাস দাও।'],
    ["That card isn't in your hand.", 'এই তাস তোমার হাতে নেই।'],
  ],
  patterns: [
    // the log (the part after a bold name, where there is one)
    [`^Round (\\d+): (\\d+) cards each\\. ${B.gustTitle} is$`, `দফা $1: সবাই $2টি করে তাস পেল। ${B.gustTitle}`],
    ['^placed a sealed bid\\.$', 'গোপনে ডাক দিল।'],
    ['^Bids revealed: (.+)\\.$', 'ডাক খুলল: $1।'],
    [`^led ${COL} (\\d+)\\.$`, '$1 $2 দিয়ে প্যাঁচ শুরু করল।'],
    [`^played ${COL} (\\d+)\\.$`, '$1 $2 ওড়াল।'],
    [`^${B.took} ${COL} (\\d+)(, ${B.riding})?\\.(.*)$`, `$1 $2 দিয়ে ${B.took}$3।$4`],
    ['^Round (\\d+) scored: (.+)\\.$', 'দফা $1 শেষে পয়েন্ট: $2।'],
    // the sky
    ['^(.+): read its story$', '$1: গল্পটা পড়ো'],
    ['^(.+) · round (\\d+) of (\\d+)$', '$1 · দফা $2 (মোট $3)'],
    [`^You took the last ${B.trick}$`, `শেষ ${B.trick} তুমি জিতলে`],
    [`^(.+) took the last ${B.trick}$`, `শেষ ${B.trick} $1 জিতল`],
    [`^${B.trick} (\\d+): follow (\\S+)$`, `${B.trick} $1: $2 দিতে হবে`],
    [`^${B.trick} (\\d+): you lead$`, `${B.trick} $1: তুমি শুরু করবে`],
    [`^${B.trick} (\\d+): (.+) leads$`, `${B.trick} $1: $2 শুরু করবে`],
    // your hand and bidding
    ['^Your hand · (\\d+) cards?$', 'তোমার হাত · $1টি তাস'],
    ['^(.+), selected: tap again to play$', '$1, বাছা হয়েছে: আবার ছুঁলে খেলা হবে'],
    ['^(.+), tap to choose$', '$1, ছুঁয়ে বাছো'],
    ['^You must follow (\\S+)\\.$', 'হাতে $1 আছে, তাই $1ই দিতে হবে।'],
    [`^No (\\S+): play anything\\. An? (\\S+) ${B.kite} would .+\\.$`, `হাতে $1 নেই: যা খুশি দাও। $2 ${B.kite} দিলে হাওয়ার জোর পাবে।`],
    ['^Bid (\\d+)$', 'ডাক $1'],
    ['^Hit it exactly for (\\d+) points\\.$', 'ঠিক ততগুলো জিতলে $1 পয়েন্ট।'],
    // status
    ['^Round (\\d+) of (\\d+)\\.$', 'দফা $1 (মোট $2)।'],
    ['^Round (\\d+) of (\\d+)$', 'দফা $1 (মোট $2)'],
    [`^You need (\\d+) more ${B.trick}\\.$`, `আরও $1টি ${B.trick} জিততে হবে।`],
    ["^You're (\\d+) over your bid\\.$", 'ডাকের চেয়ে $1টি বেশি জিতে ফেলেছ।'],
    ['^(.+) is bidding…$', '$1 ডাক ভাবছে…'],
    ['^(.+) is choosing a card…$', '$1 তাস বাছছে…'],
    ["^(.+)'s bid$", '$1-এর ডাক'],
    ["^(.+)'s turn$", '$1-এর দান'],
    // flyers and scores
    ['^bid (\\d+), won (\\d+)$', 'ডাক $1, জিত $2'],
    ['^bid (\\d+)$', 'ডাক $1'],
    [`^(\\d+) of (\\d+) ${B.tricks}$`, 'ডাক $2, জিত $1'],
    ['^(\\d+) exact bids?$', 'ডাক মিলেছে $1 বার'],
    ['^(\\d+) cards?$', '$1টি তাস'],
    // story sheets and results
    [`^${COL} ${B.kites} ${B.ride} this round and beat every other colour\\.$`, `$1 ${B.kite} এই দফায় ${B.ride}, অন্য সব রংকে হারায়।`],
    [`^Beats lower ${COL} ${B.kites} when ${COL} is led\\.$`, 'যে প্যাঁচ $2 দিয়ে শুরু, তাতে নিজের চেয়ে ছোট $1 ঘুড়িকে হারায়।'],
    ['^Points after (\\d+) rounds\\.$', '$1 দফা শেষে পয়েন্ট।'],
    ['^(-?\\d+) points · (\\d+) exact bids?$', '$1 পয়েন্ট · ডাক মিলেছে $2 বার'],
    ['^(.+) wins$', '$1 জিতল'],
    // engine errors and suggested moves (the engine names colours in English)
    ['^Bid from 0 to (\\d+) tricks\\.$', '0 থেকে $1টি প্যাঁচের মধ্যে ডাক দাও।'],
    [`^Follow the led colour: play an? ${COL} kite\\.$`, (m, c) => `যে রঙে প্যাঁচ শুরু হয়েছে, হাতে থাকলে সেই রংই দিতে হবে: ${bn(c)} ঘুড়ি দাও।`],
    ['^Bid (\\d+) tricks? \\(your hand looks good for about ([\\d.]+)\\)$', (m, n, e) => `${n === '0' ? 'শূন্য' : `${n}টি প্যাঁচ`} ডাকো (হাতের তাস দেখে আন্দাজ: প্রায় ${e})`],
    [`^Play ${COL} (\\d+) \\((.+)\\)$`, (m, c, v, why) => `${bn(c)} ${v} দাও (${WHY[why] || why})`],
    [`^Play ${COL} (\\d+)$`, (m, c, v) => `${bn(c)} ${v} দাও`],
  ],
  words: [['Kitefall', 'ভোকাট্টা']],
};
