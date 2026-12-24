// Bangla look for Farholm: "সাগরদ্বীপ", the island where the Ganga meets the sea. Same rules and numbers; BANGLA has
// every word of view.js CLASSIC, and its exact/patterns/words turn the app's pop-ups and suggested moves into Bengali
// through ../reword.js. চলিত বাংলা, digits 0-9, টা not টি (docs/WORDS.md).
// timber = কাঠ, turf = মাটি, fish = মাছ, barley = ধান, stone = নুন (the island's old salt pans); village = গ্রাম, town = গঞ্জ,
// gale = ঝড়, harbour = ঘাট, Storm Watch = পাহারাদার, Landmark = বাতিঘর, Road Crew = মজুরের দল, Washed Ashore = জোয়ারের দান, levy = খাজনা.
import { RATE, HARBOUR_RATE, GOOD_RATE, DUEL_RATE, OFFERS, HAND_SAFE, ROAD_MIN, GUARD_MIN, TITLE_POINTS, WIN, QUICK_WIN, PIECES, CARDS } from './engine.js?v=my183q87';

const aar = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} আর ${xs[xs.length - 1]}`);
const GOOD = { wood: 'কাঠ', turf: 'মাটি', fish: 'মাছ', grain: 'ধান', stone: 'নুন' };
const CARD = { watch: 'পাহারাদার', mark: 'বাতিঘর', crew: 'মজুরের দল', wreck: 'জোয়ারের দান', levy: 'খাজনা' };
const CARD_TEXT = { watch: 'ঝড় সরাও, একটা তাস নাও। বড় পাহারার হিসেবে ধরা হয়।', mark: 'লুকোনো 1 পয়েন্ট। খেলতে হয় না।', crew: 'বিনা খরচে 2টো রাস্তা গড়ো।', wreck: 'ব্যাংক থেকে যেকোনো 2টো জিনিস নাও।', levy: 'একটা জিনিসের নাম করো: যার কাছে যত আছে, সব তোমার।' };
/** Name + possessive, joined the Bengali way for Bengali names (view text does not pass through reword.js). */
const er = n => { const t = n.replace(/<[^>]+>/g, ''), l = t[t.length - 1], end = /[\u09be\u09bf\u09c0\u09c1\u09c2\u0985-\u0994]$/.test(t) ? 'র' : /[\u09c7\u09cb\u09cc\u0982]$/.test(t) ? 'য়ের' : /[\u0980-\u09ff]/.test(l) ? 'ের' : '-এর'; return n.endsWith('</b>') ? `${n.slice(0, -4)}${end}</b>` : n + end; };
const ke = n => { const t = n.replace(/<[^>]+>/g, ''), end = /[\u0980-\u09ff]$/.test(t) ? 'কে' : '-কে'; return n.endsWith('</b>') ? `${n.slice(0, -4)}${end}</b>` : n + end; };

export const BANGLA = {
  title: 'সাগরদ্বীপ', good: GOOD, stop: '।',
  land: { wood: 'গরান বন', turf: 'এঁটেল মাটি', fish: 'মাছের খাঁড়ি', grain: 'ধানখেত', stone: 'নুনের মাঠ', bare: 'বালিয়াড়ি' },
  list: aar, amount: (n, g) => `${n} ${g}`,
  goal: n => `আগে ${n} পয়েন্ট যার, জিত তার`, yourTurn: 'তোমার দান', turnOf: n => `${er(n)} দান`, watching: 'তুমি খেলাটা দেখছ।', sending: 'পাঠানো হচ্ছে…', over: n => `দ্বীপ এবার ${er(n)}`,
  startYou: 'কোথায় ঘর বাঁধবে?', startHint: 'গ্রামের জন্য একটা কোণ ছোঁও, তারপর রাস্তার জন্য তার পাশের একটা ধার।', startHint2: 'দ্বিতীয় গ্রামটা আশপাশের প্রতিটা খোপ থেকে একটা করে তাসও আনে।', startOf: n => `${n} জায়গা খুঁজছে`, startEdge: 'এবার তার পাশের একটা ধার ছোঁও, রাস্তা হবে।',
  rollYou: 'ছক্কা চালো', rollHint: 'যে খোপে সেই সংখ্যা, তার কোণের গ্রাম আর গঞ্জ জিনিস পায়।', roll: 'ছক্কা চালো', dice: (a, b) => `ছক্কায় ${a} আর ${b}: মোট ${a + b}`,
  mainHint: 'গড়ো, লেনদেন করো, তাস খেলো, নয়তো দান শেষ করো।', waitHint: 'ততক্ষণ নিজের পরের চালটা ভেঁজে রাখো।',
  loseYou: n => `ঝড়ে তোমার ${n}টা তাস যাবে`, loseHint: n => `যে তাসগুলো দেবে, সেগুলো ছোঁও। আর ${n}টা।`, loseOk: 'এগুলোই যাক', loseWait: 'বাকিরা তাস দিচ্ছে', loseWaitHint: `7 পড়েছে: যার হাতে ${HAND_SAFE}টার বেশি তাস, তার অর্ধেক যাবে।`,
  galeYou: 'ঝড়টা সরাও', galeHint: 'একটা খোপ ছোঁও। ঝড় যতক্ষণ সেখানে, ততক্ষণ সেই খোপ কিছু দেবে না। সেখানকার একজনের একটা তাসও তোমার।', galeOf: n => `${n} ঝড় সরাচ্ছে`, galeWho: 'কার তাস নেবে:', galeOk: 'ঝড় এখানে পাঠাও', galeCard: 'পাহারাদার: ঝড় কোথায় যাবে?',
  offerYou: 'তোমার জন্য একটা প্রস্তাব', offerWait: 'একটা প্রস্তাব চলছে', offerMine: 'তোমার প্রস্তাব এখন সবার সামনে',
  got: (n, what) => `${n} +${what}`, noGains: 'ধুস, এবার কেউ কিছু পেল না।',
  points: 'পয়েন্ট', of: (a, b) => `${b}টার মধ্যে ${a}টা`,
  mapH: 'দ্বীপ', hexLabel: (land, n, gale) => `${land}${n ? `, সংখ্যা ${n}` : ''}${gale ? ', এখানে ঝড়' : ''}`, harbourAny: `ঘাট: যেকোনো একরকম ${HARBOUR_RATE}টা দিলে 1টা`, harbourGood: g => `ঘাট: ${GOOD_RATE} ${g} দিলে 1টা`,
  place: aar, sea: 'সমুদ্র', bareAt: 'বালিয়াড়ি',
  cornerLabel: at => `এখানে গ্রাম, পাশে ${at}`, townLabel: at => `এখানে গঞ্জ গড়ো, পাশে ${at}`, edgeLabel: at => `এখানে রাস্তা, দুপাশে ${at}`, hexPick: (land, n, who) => `ঝড় এখানে: ${land}${n ? ` ${n}` : ''}${who ? `, আছে ${who}` : ''}`,
  hasVillage: (n, at) => `${er(n)} গ্রাম, পাশে ${at}`, hasTown: (n, at) => `${er(n)} গঞ্জ, পাশে ${at}`, hasRoad: n => `${er(n)} রাস্তা`,
  confirm: { road: 'রাস্তা গড়ো', village: 'গ্রাম বসাও', town: 'গঞ্জ গড়ো', start: 'এখানেই ঘর বাঁধি' }, confirmHint: 'পাকা করতে আবার সেখানেই ছোঁও, নয়তো বোতামটা টেপো।', cancel: 'থাক',
  pick: { road: 'রাস্তার জন্য একটা ধার ছোঁও।', village: 'গ্রামের জন্য একটা কোণ ছোঁও।', town: 'যে গ্রামটা গঞ্জ হবে, সেটা ছোঁও।' },
  handH: n => `তোমার জিনিস: ${n}টা তাস`, risk: `হাতে ${HAND_SAFE}টার বেশি তাস: 7 পড়লে অর্ধেক যাবে।`,
  build: { road: 'রাস্তা', village: 'গ্রাম', town: 'গঞ্জ', card: 'বিশেষ তাস' }, buildH: 'গড়ো', left: n => `${n}টা বাকি`, costs: xs => `লাগবে ${xs}`, free: n => `বিনা খরচে ${n}টা রাস্তা`,
  trade: 'লেনদেন', tradeH: 'লেনদেন', end: 'দান শেষ', noSpot: { road: 'রাস্তা গড়ার জায়গা নেই।', village: 'আগে রাস্তা টেনে একটা ফাঁকা কোণে পৌঁছোও।', town: 'গঞ্জ করার মতো গ্রাম নেই।' },
  cardsH: 'তোমার বিশেষ তাস', card: CARD, cardText: CARD_TEXT,
  play: 'খেলো', newCard: 'পরের দান থেকে চলবে', onePlayed: 'এই দানের তাস খেলা হয়ে গেছে।', wreckPick: 'ব্যাংক থেকে 2টো জিনিস বাছো', wreckOk: 'এগুলো নাও', levyPick: 'কোন জিনিসের খাজনা?', noCards: 'এখনও একটাও নেই। একটা তাস কিনতে লাগে মাছ, ধান আর নুন।',
  players: 'খেলোয়াড়', bot: 'বট', you: 'তুমি', offline: 'অফলাইন', acting: 'দান চলছে', thinking: 'ভাবছে', losing: 'তাস দিচ্ছে',
  cards: n => `${n}টা তাস`, actionCards: n => `বিশেষ ${n}টা`, longH: 'লম্বা রাস্তা', guardH: 'বড় পাহারা', roadLen: n => `রাস্তা ${n}`, watchN: n => `পাহারায় ${n}`,
  bankLow: xs => `ব্যাংকে কম পড়ে আসছে: ${xs}।`, bankOut: g => `${g} শেষ`, deck: n => `আর ${n}টা বিশেষ তাস কেনা যাবে।`,
  logH: 'দ্বীপের খবর', storiesH: 'সাগরের গল্প', close: 'বন্ধ করো',
  log: {
    begin: n => `ধু-ধু চর, একটাও ঘর নেই। আগে ঘর বাঁধবে ${n}।`, start: (n, xs) => `${n} একটা গ্রাম বসাল${xs ? `, পেল ${xs}` : ''}।`, turn: n => `এবার ${er(n)} দান।`, roll: (n, k) => `${er(n)} ছক্কায় ${k}।`, seven: n => `${er(n)} ছক্কায় 7। ওই ঝড় উঠল!`,
    short: xs => `ব্যাংকে ${xs} বাড়ন্ত, সবার কুলোল না।`, lose: (n, k) => `ঝড়ে ${er(n)} ${k}টা তাস গেল।`, gale: (n, h) => `${n} ঝড় পাঠাল এখানে: ${h}।`, watch: (n, h) => `${n} পাহারাদার খেলল, ঝড় গেল এখানে: ${h}।`, took: (q, g) => `ঝড়ে উড়ে এল ${er(q)} ${g || 'একটা তাস'}।`,
    road: n => `${n} রাস্তা গড়ল।`, village: n => `${n} গ্রাম বসাল।`, town: n => `${n} গঞ্জ গড়ল।`, buy: (n, c) => `${n} বিশেষ তাস কিনল${c ? `: ${c}` : ''}।`, crew: n => `${n} মজুরের দল ডাকল: 2টো রাস্তা বিনা খরচে।`, wreck: (n, xs) => `জোয়ারে ${er(n)} ঘাটে এল ${xs}।`, levy: (n, g, k) => `${n} ${er(g)} খাজনা তুলল: ${k}টা তাস।`,
    bank: (n, a, b) => `${n} ব্যাংকে ${a} দিয়ে ${b} নিল।`, offer: (n, a, b) => `${er(n)} প্রস্তাব: ${a} দেবে, ${b} চায়।`, yes: n => `${n} রাজি।`, no: n => `${n} রাজি নয়।`, counter: (n, a, b) => `${er(n)} পাল্টা প্রস্তাব: ${a} দেবে, ${b} চায়।`, deal: (n, q, a, b) => `${n} ${ke(q)} ${a} দিয়ে ${b} নিল।`,
    longest: (n, k) => `লম্বা রাস্তা এখন ${er(n)}: ${k}।`, noroad: 'লম্বা রাস্তা এখন কারও নয়।', guard: (n, k) => `বড় পাহারা এখন ${er(n)}: ${k}।`, over: (n, k) => `${k} পয়েন্টে জিতল ${n}!`,
  },
  detail: (v, t, m, road, guard) => [`${v}টা গ্রাম`, `${t}টা গঞ্জ`, m ? `${m}টা বাতিঘর` : '', road ? 'লম্বা রাস্তা' : '', guard ? 'বড় পাহারা' : ''].filter(Boolean).join(' · '), note: n => `আগে ${n} পয়েন্ট যার, জিত তার।`,
  bankWhy: (r, g) => `একটা তাসের জন্য ব্যাংক ${r} ${g} চায়।`, bankCount: n => `এতে ব্যাংক ${n}টা তাস দেবে।`, bankEmpty: 'ব্যাংকে অত জিনিস নেই।',
  trades: {
    give: 'তুমি দেবে', get: 'তুমি চাও', offer: 'সবাইকে বলো', bank: 'ব্যাংকে বদলাও', clear: 'মুছে দাও', cancel: 'ফিরে যাও',
    hint: 'দুদিকের জিনিস বেছে নাও। তারপর সবাইকে বলো, নয়তো ব্যাংকে বদলাও।',
    left: n => (n ? `এই দানে আর ${n}টা প্রস্তাব দিতে পারো।` : 'এই দানের সব প্রস্তাব শেষ।'),
    add: (side, name, n) => `${side}: 1 ${name} বাড়াও, এখন ${n}`, less: (side, name, n) => `${side}: 1 ${name} কমাও, এখন ${n}`,
    rate: n => `ব্যাংক ${n}:1`, list: aar, some: (n, name) => `${n} ${name}`, nothing: 'এখনও কিছু নয়',
    offerFrom: name => `${er(name)} প্রস্তাব`, yours: 'তোমার প্রস্তাব', between: 'একটা প্রস্তাব চলছে',
    youGet: 'পাবে', youGive: 'দেবে', theyGive: 'দেবে', theyGet: 'চায়',
    yes: 'রাজি', no: 'না, থাক', counter: 'দরাদরি করো', sendCounter: 'পাল্টা প্রস্তাব পাঠাও', counterHint: 'তুমি কী দেবে আর কী চাও, সেটা বলো।',
    cant: 'যা চাইছে, তা তোমার কাছে নেই।', waiting: 'ভাবছে…', saidYes: 'রাজি', saidNo: 'রাজি নয়', saidCounter: 'বলছে, বরং এটা:',
    deal: name => `${er(name)} সঙ্গে বদলাও`, close: 'প্রস্তাব তুলে নাও', nobody: 'কেউ রাজি হল না।', wait: 'দেখা যাক, বাকিরা কী বলে।', cantPay: 'এর জন্য যা লাগে, তোমার কাছে নেই।',
  },
  prologue: 'গঙ্গা যেখানে সাগরে মেশে, সেখানে একটা দ্বীপ। লোকে বলে, সব তীর্থ বারবার, গঙ্গাসাগর একবার। মেলার ভিড় ফিরে গেলে থাকে শুধু হাওয়া, জোয়ার আর ফাঁকা জমি। সেই জমিতে এবার ঘর বাঁধতে এসেছে কয়েকটা পরিবার। কেউ এনেছে কুড়ুল, কেউ জাল, কেউ বীজধান। কাঠ, মাটি, মাছ, ধান, নুন: সবই আছে, তবে এক জায়গায় নয়। তাই পড়শির সঙ্গে লেনদেন লাগবেই। কোণ বেছে ঘর বাঁধো, রাস্তা জোড়ো, আর চালটা শক্ত করে বেঁধে রেখো। ঝড় বলে-কয়ে আসে না।',
  stories: [
    ['সাগরমেলা', 'মকর সংক্রান্তিতে লাখ লাখ মানুষ আসে গঙ্গাসাগরে, ভোরের হিমজলে ডুব দেয়, তারপর যায় কপিলমুনির মন্দিরে। পৌষের ওই কটা দিন গোটা দ্বীপটাই একটা শহর।'],
    ['নোনা জমির ধান', 'সাগরের জল জমিতে ঢুকলে সাধারণ ধান বাঁচে না। তাই নোনা এলাকার চাষিরা এমন সব ধান বাঁচিয়ে রেখেছেন, যা খানিকটা নুন সয়ে নেয়।'],
    ['নবকুমারের কাঠ', 'বঙ্কিমচন্দ্রের "কপালকুণ্ডলা" শুরু হয় গঙ্গাসাগর থেকে ফেরার নৌকোয়। সঙ্গীদের জন্য কাঠ আনতে নেমে নবকুমার একা পড়ে থাকে অচেনা তীরে। তারপর সেই প্রশ্ন: "পথিক, তুমি পথ হারাইয়াছ?"'],
    ['মাটির বাঁধ', 'জোয়ারের জল অনেক সময় দ্বীপের জমির চেয়ে উঁচুতে ওঠে। তাই চারপাশে মাটির বাঁধ। বাঁধ ভাঙলে গোটা গ্রাম ঝুড়ি-কোদাল নিয়ে ছোটে।'],
  ],
  rules: `<details class="rules" data-keep><summary>সাগরদ্বীপ কীভাবে খেলবে</summary><ul>
  <li><b>লক্ষ্য:</b> নিজের দানে সবার আগে ${WIN} পয়েন্ট তোলো (ঝটপট খেলায় ${QUICK_WIN})। একটা গ্রামে 1 পয়েন্ট, গঞ্জে 2।</li>
  <li><b>ঘর বাঁধা:</b> আগে এক এক করে, তারপর উল্টো ক্রমে, সবাই দুটো গ্রাম বসায়, প্রতিটার সঙ্গে একটা রাস্তা। দ্বিতীয় গ্রামটা আশপাশের প্রতিটা খোপ থেকে একটা করে তাস আনে। দুটো বসতির মাঝে অন্তত দুটো ধারের ফাঁক চাই।</li>
  <li><b>তোমার দান:</b> ছক্কা চালো। যে খোপে সেই সংখ্যা, তার কোণের গ্রাম পায় 1টা তাস, গঞ্জ 2টো। তারপর যত খুশি গড়ো, লেনদেন করো, তাস খেলো। সবাইকে দেওয়ার মতো জিনিস ব্যাংকে না থাকলে সেটা কেউ পায় না। পাওনা শুধু একজনের হলে যা আছে সে-ই পায়।</li>
  <li><b>গড়া:</b> রাস্তায় লাগে কাঠ আর মাটি। গ্রামে কাঠ, মাটি, মাছ আর ধান, আর সেটা বসে নিজের রাস্তার গায়ে। গ্রামকে গঞ্জ করতে 2 ধান আর 3 নুন। বিশেষ তাসে মাছ, ধান আর নুন। তোমার আছে ${PIECES.road}টা রাস্তা, ${PIECES.village}টা গ্রাম আর ${PIECES.town}টা গঞ্জ।</li>
  <li><b>লেনদেন:</b> ব্যাংকে একরকম ${RATE}টা দিলে 1টা মেলে। ঘাটে বসতি থাকলে ${HARBOUR_RATE}টায় 1টা, আর যে ঘাটে জিনিসের ছবি, সেখানে ওই জিনিস ${GOOD_RATE}টোয় 1টা। নয়তো এক দানে ${OFFERS}টে পর্যন্ত প্রস্তাব রাখো সবার সামনে: সবাই একসঙ্গে জবাব দেয় (রাজি, রাজি নয়, নয়তো পাল্টা প্রস্তাব), আর কার সঙ্গে বদলাবে সেটা তুমি বাছো।</li>
  <li><b>7 পড়লে ঝড়:</b> যার হাতে ${HAND_SAFE}টার বেশি তাস, সে অর্ধেক দিয়ে দেয় (ভাঙা বাদ)। যার ছক্কা, সে ঝড়টাকে অন্য খোপে পাঠায়। ঝড় যতক্ষণ সেখানে, ততক্ষণ সেই খোপ কিছু দেয় না। সেখানে যাদের বসতি, তাদের একজনের একটা তাসও না দেখে তুলে নাও।</li>
  <li><b>বিশেষ তাস:</b> এক দানে একটা, আর যে দানে কিনলে সেই দানে নয়। ${Object.keys(CARDS).map(c => `<i>${CARD[c]}</i> (${CARDS[c]}টা): ${CARD_TEXT[c]}`).join(' ')} পাহারাদার ছক্কা চালার আগেও খেলা যায়।</li>
  <li><b>লম্বা রাস্তা:</b> একটানা ${ROAD_MIN} বা তার বেশি, আর সবার চেয়ে লম্বা হলে ${TITLE_POINTS} পয়েন্ট। মাঝখানে অন্য কারও বসতি পড়লে রাস্তা ভেঙে যায়। <b>বড় পাহারা:</b> সবচেয়ে বেশি পাহারাদার খেললে, অন্তত ${GUARD_MIN}টে, ${TITLE_POINTS} পয়েন্ট। কেড়ে নিতে হলে সমান হলে চলবে না, ছাড়িয়ে যেতে হবে।</li>
  <li><b>দুজনে খেললে</b> লেনদেনের লোক কম, তাই গোটা খেলায় ব্যাংক দুজনের কাছেই ${DUEL_RATE}টায় 1টা দেয়। বাকি সব এক।</li></ul></details>`,
  // the app's pop-ups (server errors) and suggested moves
  exact: [
    ['The game is over.', 'খেলা শেষ হয়ে গেছে।'], ["It isn't your turn.", 'এখন তোমার দান নয়।'], ['Unknown move.', 'এই চাল চলে না।'], ['You can’t do that now.', 'এটা এখন করা যাবে না।'],
    ['Choose a corner for your village and an edge for your road first.', 'আগে গ্রামের কোণ আর রাস্তার ধার বাছো।'], ['First choose which cards you lose.', 'আগে বাছো কোন তাসগুলো দেবে।'], ['Move the gale first.', 'আগে ঝড়টা সরাও।'],
    ['Answer the offer first.', 'আগে প্রস্তাবের জবাব দাও।'], ['Roll the dice first.', 'আগে ছক্কা চালো।'], ['There is a road there already.', 'ওখানে তো রাস্তা আছেই।'], ['A road has to join your own road or building.', 'রাস্তা তোমার নিজের রাস্তা বা বসতির সঙ্গে জোড়া চাই।'],
    ['You have built all your roads.', 'তোমার সব রাস্তা গড়া হয়ে গেছে।'], ['You don’t have the goods for a road.', 'রাস্তার জিনিস তোমার হাতে নেই।'], ['Buildings must be at least two edges apart.', 'দুটো বসতির মাঝে অন্তত দুটো ধারের ফাঁক চাই।'],
    ['A village has to stand on your own road.', 'গ্রাম বসে নিজের রাস্তার গায়ে।'], ['You have built all your villages. Turn one into a town first.', 'সব গ্রাম বসানো হয়ে গেছে। আগে একটাকে গঞ্জ করো।'], ['You don’t have the goods for a village.', 'গ্রামের জিনিস তোমার হাতে নেই।'],
    ['Only one of your own villages can become a town.', 'শুধু নিজের গ্রামকেই গঞ্জ করা যায়।'], ['You have built all your towns.', 'তোমার সব গঞ্জ গড়া হয়ে গেছে।'], ['You don’t have the goods for a town.', 'গঞ্জের জিনিস তোমার হাতে নেই।'],
    ['There are no action cards left.', 'বিশেষ তাস ফুরিয়ে গেছে।'], ['You don’t have the goods for an action card.', 'বিশেষ তাস কেনার জিনিস তোমার হাতে নেই।'], [`You can make at most ${OFFERS} offers in one turn.`, `এক দানে বড়জোর ${OFFERS}টে প্রস্তাব।`],
    ['You don’t have the goods you are offering.', 'যা দিতে চাইছ, তা তোমার হাতে নেই।'], ['Your first roads start at the village you just placed.', 'শুরুর রাস্তা ওই গ্রামের গা থেকেই বেরোবে।'], ['You don’t have those cards.', 'ওই তাসগুলো তোমার হাতে নেই।'],
    ['Choose a hex for the gale.', 'ঝড়ের জন্য একটা খোপ বাছো।'], ['The gale has to move to another hex.', 'ঝড়কে অন্য খোপে পাঠাতে হবে।'], ['Choose a player on that hex to take a card from.', 'ওই খোপের কার তাস নেবে, সেটা বাছো।'],
    ['That card can’t be played.', 'ওই তাস খেলতে হয় না।'], ['You don’t have that card.', 'ওই তাস তোমার হাতে নেই।'], ['You can play only one action card a turn.', 'এক দানে একটাই বিশেষ তাস।'], ['A card you bought this turn has to wait until your next turn.', 'এই দানে কেনা তাস পরের দান থেকে চলবে।'],
    ['You have nowhere to build a road.', 'রাস্তা গড়ার কোথাও জায়গা নেই।'], ['Choose exactly two goods.', 'ঠিক 2টো জিনিস বাছো।'], ['The bank doesn’t have those goods.', 'ব্যাংকে অত জিনিস নেই।'], ['Choose a good to call in.', 'কোন জিনিসের খাজনা, সেটা বাছো।'],
    ['That player hasn’t agreed to a trade.', 'ও তো রাজি হয়নি।'], ['You don’t have the goods for that trade.', 'এর জন্য যা লাগে, তোমার হাতে নেই।'], ['They no longer have the goods for that trade.', 'ওর কাছে সেই জিনিস আর নেই।'],
    ['An offer needs something on both sides.', 'প্রস্তাবে দুদিকেই কিছু থাকা চাই।'], ['You can’t offer and ask for the same thing.', 'যা দিচ্ছ, সেটাই আবার চাওয়া যায় না।'], ['You have already answered this offer.', 'এই প্রস্তাবের জবাব তো দিয়েই ফেলেছ।'], ['You don’t have what they are asking for.', 'যা চাইছে, তা তোমার হাতে নেই।'],
    ['Roll the dice', 'ছক্কা চালো'], ['Buy an action card', 'বিশেষ তাস কেনো'], ['Accept the trade', 'রাজি হয়ে যাও'], ['Say no to the trade', 'না বলে দাও'], ['Call off the offer', 'প্রস্তাব তুলে নাও'], ['End your turn', 'দান শেষ করো'], ['Trade', 'লেনদেন'],
  ],
  patterns: [
    ['^Choose exactly (\\d+) cards to lose\\.$', 'ঠিক $1টা তাস বাছো।'], ['^The bank asks you (\\d+) (\\w+) for one card\\.$', 'একটা তাসের জন্য ব্যাংক $1 $2 চায়।'], ['^For that the bank gives you (\\d+) cards?\\.$', 'এতে ব্যাংক $1টা তাস দেবে।'],
    ['^Settle by (.+)$', 'এখানে ঘর বাঁধো, পাশে $1'], ['^Give up (.+)$', '$1 দিয়ে দাও'], ['^Move the gale to (.+?) and take a card$', 'ঝড় পাঠাও এখানে: $1, একটা তাসও নাও'], ['^Move the gale to (.+)$', 'ঝড় পাঠাও এখানে: $1'],
    ['^Build a road between (.+)$', 'রাস্তা গড়ো, দুপাশে $1'], ['^Build a village by (.+)$', 'গ্রাম বসাও, পাশে $1'], ['^Turn your village by (.+) into a town$', 'গ্রামটাকে গঞ্জ করো, পাশে $1'],
    ['^Play Storm Watch: move the gale to (.+?) and take a card$', 'পাহারাদার খেলো: ঝড় যাক $1, একটা তাসও নাও'], ['^Play Storm Watch: move the gale to (.+)$', 'পাহারাদার খেলো: ঝড় যাক $1'], ['^Play Road Crew: 2 free roads$', 'মজুরের দল খেলো: 2টো রাস্তা বিনা খরচে'],
    ['^Play Washed Ashore: take (.+)$', 'জোয়ারের দান খেলো: $1 নাও'], ['^Play Island Levy: call in all (\\w+)$', 'খাজনা খেলো: সবার $1 চাও'],
    ['^At the bank: (.+) for (.+)$', 'ব্যাংকে $1 দিয়ে $2 নাও'], ['^Offer everyone (.+) for (.+)$', 'সবাইকে বলো: $1 দেবে, $2 চাও'], ['^Counter: (.+) for (.+)$', 'পাল্টা প্রস্তাব: $1 দেবে, $2 চাও'], ['^Trade (.+) for (.+)$', '$1 দিয়ে $2 নাও'],
  ],
  words: [['Timber', GOOD.wood], ['Turf', GOOD.turf], ['Fish', GOOD.fish], ['Barley', GOOD.grain], ['Stone', GOOD.stone], ['the bare rock', 'বালিয়াড়ি'], ['the sea', 'সমুদ্র'], ['and', 'আর']],
};
