// Bangla look for Deedham: "পাড়া", an old Kolkata neighbourhood where the lane comes back to the same corner. Same rules
// and numbers; BANGLA has every word of view.js CLASSIC, and its exact/patterns/words turn the app's pop-ups and
// suggested moves into Bengali through ../reword.js. চলিত বাংলা, digits 0-9, টা not টি (docs/WORDS.md).
// coins = মোহর, deed = দলিল, district = পাড়া, floor = তলা, rent = ভাড়া, pledge = বন্ধক, redeem = ছাড়ানো, auction = নিলাম,
// bid = দর, letter = চিঠি, fresh start = নতুন শুরু, worth = সম্পত্তি.
import { START, FIRST, WAGE, LOAN, OFFERS, TOP, TOLL, FAVOUR, STROLL, ROUNDS, QUICK_ROUNDS, POST, DEED_NAME, KEPT } from './engine.js?v=my17vzbl';

const aar = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} আর ${xs[xs.length - 1]}`);
const mohor = n => `${n} মোহর`;
const DEED = ['মাঝিঘাট', 'জোড়াঘাট', 'কাঠের পোল', 'চাকা গলি', 'সরা গলি', 'প্রতিমা লেন', 'হিমসাগর গলি', 'আচার গলি', 'মাকু গলি', 'নকশা গলি', 'জামদানি লেন', 'লোহার পোল',
  'ঘুঙুর গলি', 'কাঁসর গলি', 'ঘণ্টাঘর মোড়', 'সলতে গলি', 'পিদিম গলি', 'লণ্ঠন বাজার', 'ঝোলা পোল', 'সিংদরজা', 'নহবত রোড'];
const SPACE = { cross: 'চৌমাথা', post: 'চিঠি', coach: 'গাড়ির আড্ডা', ford: 'হাঁটুজল', rates: 'পুরসভা' };
const SPACE_TEXT = { cross: `এখান দিয়ে গেলে বা এখানে থামলে ${WAGE} মোহর পাও।`, post: 'একটা চিঠি খোলো। যা লেখা আছে, তাই হবে।', coach: 'ঘোড়ার গাড়ি তোমাকে যে-কোনো দলিলের জায়গায় নিয়ে যায়। সেটা কারও না হলে কিনতেও পারো। পথে চৌমাথা পড়লে তার মোহর মেলে না।',
  ford: 'জমা জলে আটকে গেলে: পরের দানে একটাই ছক্কা।', rates: 'হাতের প্রতি 10 মোহরে 1 মোহর কর।' };
const CARD = { stroll: 'চোরাগলি', favour: 'পুরোনো উপকার' };
const CARD_TEXT = { stroll: `ছক্কা না চেলে নিজের ইচ্ছেমতো 1 থেকে ${STROLL} ঘর হাঁটো।`, favour: `পরের যে ভাড়া ${FAVOUR} বা তার বেশি, সেটা নিজে থেকেই মাফ।` };
/** Name + ending, joined the Bengali way for Bengali names (view text does not pass through reword.js). */
const join = (n, f) => { const t = n.replace(/<[^>]+>/g, ''), end = f(t); return n.endsWith('</b>') ? `${n.slice(0, -4)}${end}</b>` : n + end; };
const er = n => join(n, t => (/[\u09be\u09bf\u09c0\u09c1\u09c2\u0985-\u0994]$/.test(t) ? 'র' : /[\u09c7\u09cb\u09cc\u0982]$/.test(t) ? 'য়ের' : /[\u0980-\u09ff]$/.test(t) ? 'ের' : '-এর'));
const ke = n => join(n, t => (/[\u0980-\u09ff]$/.test(t) ? 'কে' : '-কে'));

export const BANGLA = {
  title: 'পাড়া', list: aar, amount: mohor, deed: DEED,
  group: ['ঘাটপাড়া', 'কুমোরপাড়া', 'আমবাগান', 'তাঁতিপাড়া', 'কাঁসারিপাড়া', 'আলোপট্টি', 'রাজবাড়িপাড়া', 'তিন পোল'],
  space: SPACE, spaceText: SPACE_TEXT,
  round: (a, b) => `রাউন্ড ${a} / ${b}`, yourTurn: 'তোমার দান', turnOf: n => `${er(n)} দান`, watching: 'তুমি খেলাটা দেখছ।', sending: 'পাঠানো হচ্ছে…', over: n => `সবচেয়ে বড়লোক এখন ${n}`,
  rollHint: 'আগে চাইলে তলা তোলো, লেনদেন করো, দলিল ছাড়াও। ছক্কা চাললে দান অন্যের কাছে যায়।', mudHint: 'জমা জলে আটকে আছ: এই দানে একটাই ছক্কা।', waitHint: 'যে-কোনো ঘর ছুঁয়ে তার দলিল পড়ে নাও।',
  roll: 'ছক্কা চালো', rollOne: 'একটা ছক্কা চালো', dice: (a, b) => (b ? `ছক্কায় ${a} আর ${b}: মোট ${a + b}` : `ছক্কায় ${a}`),
  buyYou: d => `${d} বিক্রি আছে`, buyHint: 'দাম দিয়ে কিনে নাও, নয়তো সবাই চুপিচুপি দর দিক।', buyOf: (n, d) => `${n} দেখছে: ${d}`, buy: n => `${n} দিয়ে কেনো`, auction: 'নিলাম', buyShort: 'মোহর কম পড়ছে। তলা বেচো, দলিল বন্ধক রাখো, নয়তো নিলামে দাও।',
  bidYou: d => `নিলাম: ${d}`, bidHint: 'সবার একটা করে গোপন দর। সবচেয়ে বড় দর জেতে, আর সেটাই দিতে হয়।', bidWait: 'তোমার দর জমা পড়েছে', bidWaitHint: 'বাকিদের দরের অপেক্ষা।', bidOk: n => `দর দাও ${n}`, bidNone: 'দর দেব না', bidSum: 'তোমার দর', bidStep: n => `${Math.abs(n)} ${n > 0 ? 'বাড়াও' : 'কমাও'}`, bidPrice: n => `দাম ${n}`, purse: n => `তোমার আছে ${n}`,
  rideYou: 'গাড়ি কোথায় যাবে?', rideHint: 'যে দলিলের জায়গায় যাবে, সেটা ছোঁও।', rideOf: n => `${n} গাড়িতে, জায়গা বাছছে`, rideStay: 'এখানেই থাকি', rideHere: 'এখানে চলো',
  debtYou: n => `${mohor(n)} দিতে হবে`, debtOf: n => `${n} মোহর জোগাড় করছে`, debtTo: (n, q, have) => `${q ? ke(q) : 'পুরসভাকে'} ${n} দিতে হবে, হাতে আছে ${have}। আরও ${n - have} চাই।`, debtHint: 'তলা বেচলে আধা দাম, দলিল বন্ধক রাখলেও আধা দাম। দলিল পরে ছাড়িয়ে নেওয়া যায়।', raise: 'তোমরাই জোগাড় করো', debtH: 'মোহর জোগাড় করো',
  offerYou: 'তোমার জন্য একটা প্রস্তাব', offerWait: 'একটা প্রস্তাব চলছে', offerMine: 'তোমার প্রস্তাব সবার সামনে',
  townH: 'পাড়ার রাস্তা', deedLabel: (d, g) => `${d}, ${g}`, forSale: n => `বিক্রি আছে, দাম ${mohor(n)}`, owned: n => `মালিক ${n}`, yours: 'তোমার', rentNow: n => `ভাড়া ${n}`, floors: n => `${n} তলা`, pledged: 'বন্ধক', here: xs => `এখানে আছে: ${xs}`,
  price: 'দাম', rentH: 'ভাড়া', bare: 'ফাঁকা গলি', wholeRow: 'গোটা পাড়া', floorRow: n => `${n} তলা`, tollRow: n => `${n}টা পোল থাকলে`, floorCost: n => `একটা তলা তুলতে ${mohor(n)}।`, pledgeLine: (a, b) => `বন্ধক রাখলে ${a} পাবে, ছাড়াতে লাগবে ${b}। বন্ধকি দলিলে ভাড়া মেলে না।`, district: 'এই পাড়ায়', nobody: 'বিক্রি আছে',
  act: { build: 'তলা তোলো', sell: 'তলা বেচো', pledge: 'বন্ধক রাখো', redeem: 'ছাড়িয়ে নাও' }, pays: n => `−${n}`, brings: n => `+${n}`, askFor: 'এটার জন্য প্রস্তাব দাও',
  youH: n => `তোমার থলি: ${mohor(n)}`, worthNow: n => `মোট সম্পত্তি ${n}`, deedsH: 'তোমার দলিল', noDeeds: 'এখনও কোনো দলিল নেই।', complete: 'গোটা', cardsH: 'কাছে রাখা চিঠি', card: CARD, cardText: CARD_TEXT, strollPick: 'কত ঘর হাঁটবে?', walkN: n => `${n} ঘর হাঁটো`, cancel: 'থাক', play: 'খেলো',
  trade: 'লেনদেন', tradeH: 'লেনদেন', players: 'খেলোয়াড়', bot: 'বট', you: 'তুমি', offline: 'অফলাইন', acting: 'দান চলছে', thinking: 'ভাবছে', bidding: 'দর ভাবছে', points: 'সম্পত্তি', purseOf: mohor, keptOf: n => `কাছে ${n}টা চিঠি`, loanOf: n => `${n} বার নতুন শুরু`, groupOf: (g, a, b) => `${g}: ${b}টার মধ্যে ${a}টা`,
  logH: 'পাড়ার খবর', newsH: 'এইমাত্র', mineH: 'তোমার আগের দান', storiesH: 'পুরোনো পাড়ার গল্প', close: 'বন্ধ করো', lastRound: 'শেষ রাউন্ড!',
  post: { prize: n => `পাড়ার আলপনা প্রতিযোগিতায় তুমি ফার্স্ট: ${n} মোহর।`, debt: n => `পুরোনো বন্ধু ধার শোধ করল: ${n} মোহর।`, goose: n => `তোমার ছাগল পড়শির ছাতা খেয়ে ফেলেছে। নতুন ছাতার ${n} মোহর দাও।`, pies: n => `গোটা গলিকে রসগোল্লা খাওয়ানোর কথা ছিল: ${n} মোহর দাও।`, roofs: () => `বর্ষায় ছাদ চুঁইয়ে জল: প্রতি তলায় ${POST.roofs.n} মোহর দাও।`,
    fiddle: () => `জলসায় তোমার গান শুনে সবাই মুগ্ধ: প্রত্যেকে তোমাকে ${POST.fiddle.n} মোহর পর্যন্ত দেয়।`, review: () => `পাড়ার উন্নতিতে মালিকদের ধন্যবাদ: প্রতি দলিলে ${POST.review.n} মোহর।`, lamps: () => `রাস্তায় নতুন আলো চাই: যার মোহর সবচেয়ে বেশি, সে দেবে ${POST.lamps.n}।`, relief: () => `পাড়ার লোকে চাঁদা তুলেছে: যার মোহর সবচেয়ে কম, সে পাবে ${POST.relief.n}।`,
    band: () => 'চৌমাথায় যাত্রা বসেছে। সোজা সেখানে চলো।', bridge: () => 'খালের জল বেড়েছে। পরের পোল পর্যন্ত হাঁটো।', wheel: () => 'রিকশার চাকা খুলে গেছে। সোজা হাঁটুজলে।', dog: () => `গলির কুকুর তাড়া করেছে: ${POST.dog.n} ঘর এগিয়ে দৌড় দাও।`, seat: () => 'গাড়িতে বিনা ভাড়ার সিট: যে দলিলের জায়গায় খুশি চলো।',
    stroll: () => 'চোরাগলি। যখন দরকার তখন খেলবে, ততদিন কাছে রাখো।', favour: () => 'পুরোনো উপকার। কাছে রাখো, একটা ভাড়া মাফ হবে।' },
  log: {
    begin: n => `ঘণ্টা বাজল। আগে ${er(n)} দান।`, roll: (n, k, one) => `${er(n)} ছক্কায় ${k}${one ? ', একটাই ছক্কা' : ''}।`, stroll: (n, k) => `${n} চোরাগলি ধরল: ${k} ঘর।`, wage: (n, k) => `চৌমাথা পেরিয়ে ${n} পেল +${k}।`, mud: n => `${n} হাঁটুজলে আটকে গেল।`, rates: (n, k) => `${n} পুরসভায় ${k} কর দিল।`, coach: n => `${n} গাড়ির আড্ডায়।`,
    free: (n, d) => `${n} এল এখানে: ${d}। এটা কারও নয়।`, home: (n, d) => `${n} নিজের জায়গাতেই: ${d}।`, norent: (n, d) => `${d} বন্ধক আছে: ${er(n)} ভাড়া লাগল না।`, favour: (n, q, d, k) => `পুরোনো উপকার কাজে দিল: ${er(n)} ${k} ভাড়া মাফ (${d})।`, buy: (n, d, k) => `${n} ${k} দিয়ে ${d} কিনল।`, auction: (n, d) => `${n} নিলামে দিল: ${d}।`,
    won: (n, d, k, all) => `নিলামে ${d} পেল ${n}, ${k} দিয়ে। দর: ${all}।`, nobid: d => `${d}: কেউ দর দিল না।`, whole: (n, g) => `গোটা ${g} এখন ${er(n)}!`, build: (n, d, f) => `${n} তলা তুলল: ${d}, এখন ${f} তলা।`, sell: (n, d, k) => `${n} একটা তলা বেচল: ${d}, পেল ${k}।`, pledge: (n, d, k) => `${n} বন্ধক রাখল: ${d}, পেল ${k}।`, redeem: (n, d, k) => `${n} ${k} দিয়ে ছাড়াল: ${d}।`,
    rent: (n, q, k, d) => `${n} ${ke(q)} ${k} ভাড়া দিল (${d})।`, paid: (n, k) => `${n} পুরসভায় ${k} দিল।`, short: (n, q, k) => `${n} ${q ? ke(q) : 'পুরসভাকে'} ${k} দেবে, মোহর জোগাড় করতে হবে।`, broke: (n, q, k) => `${n} আর পারল না, সব গেল ${q ? er(q) : 'পুরসভার'} কাছে। নতুন শুরু: ${k} মোহর ধার।`, stay: n => `${n} গাড়িতে উঠল না।`, ride: (n, d) => `${n} গাড়িতে গেল: ${d}।`,
    post: (n, t) => `${er(n)} চিঠি: ${t}`, kept: n => `${n} একটা চিঠি পেয়ে কাছে রেখে দিল।`, lampsPaid: (n, k) => `${n} দিল ${k}।`, reliefPaid: (n, k) => `${n} পেল ${k}।`, gained: k => `+${k}।`, cost: k => `−${k}।`,
    offer: (n, a, b) => `${er(n)} প্রস্তাব: ${a} দেবে, ${b} চায়।`, yes: n => `${n} রাজি।`, no: n => `${n} রাজি নয়।`, counter: (n, a, b) => `${er(n)} পাল্টা প্রস্তাব: ${a} দেবে, ${b} চায়।`, deal: (n, q, a, b) => `${n} ${ke(q)} ${a} দিয়ে ${b} নিল।`, last: 'শেষ রাউন্ডের ঘণ্টা বাজল।', over: (n, k) => `জিতল ${n}, সম্পত্তি ${k}!`,
  },
  detail: (c, d, f, l) => [mohor(c), `${d}টা দলিল`, f ? `${f}টা তলা` : '', l ? `${l} বার নতুন শুরু` : ''].filter(Boolean).join(' · '), note: n => `${n} রাউন্ড শেষে যার সম্পত্তি সবচেয়ে বেশি।`,
  money: 'মোহর',
  trades: {
    give: 'তুমি দেবে', get: 'তুমি চাও', offer: 'প্রস্তাব দাও', bank: 'ব্যাংকে বদলাও', clear: 'মুছে দাও', cancel: 'ফিরে যাও',
    hint: 'দুদিকের দলিল আর মোহর বেছে প্রস্তাব দাও। যার দলিল চাইছ, জবাব শুধু সে-ই দেবে।',
    left: n => (n ? `এই দানে আর ${n}টা প্রস্তাব দিতে পারো।` : 'এই দানের সব প্রস্তাব শেষ।'),
    add: (side, name, n) => `${side}: 1 ${name} বাড়াও, এখন ${n}`, less: (side, name, n) => `${side}: 1 ${name} কমাও, এখন ${n}`,
    rate: n => `ব্যাংক ${n}:1`, list: aar, some: (n, name) => `${n} ${name}`, nothing: 'এখনও কিছু নয়',
    offerFrom: name => `${er(name)} প্রস্তাব`, yours: 'তোমার প্রস্তাব', between: 'একটা প্রস্তাব চলছে',
    youGet: 'পাবে', youGive: 'দেবে', theyGive: 'দেবে', theyGet: 'চায়',
    yes: 'রাজি', no: 'না, থাক', counter: 'পাল্টা বলো', sendCounter: 'পাল্টা প্রস্তাব পাঠাও', counterHint: 'তুমি কী দেবে আর কী চাও, সেটা বলো।',
    cant: 'যা চাইছে, তার সবটা তোমার কাছে নেই।', waiting: 'ভাবছে…', saidYes: 'রাজি', saidNo: 'রাজি নয়', saidCounter: 'বলছে, বরং:',
    deal: name => `${er(name)} সঙ্গে বদলাও`, close: 'প্রস্তাব তুলে নাও', nobody: 'কেউ রাজি হল না।', wait: 'জবাবের অপেক্ষা।', cantPay: 'এর জন্য যা লাগে, তোমার কাছে নেই।',
    step: (side, name, by, n) => `${side}: ${Math.abs(by)} ${name} ${by > 0 ? 'বাড়াও' : 'কমাও'}, এখন ${n}`, pick: (side, name, note) => `${side}: ${name}${note ? `, ${note}` : ''}`,
    noneGive: 'দেওয়ার মতো আর কিছু নেই।', noneGet: 'আর কারও কাছে দেওয়ার মতো কিছু নেই।',
  },
  prologue: 'এ পাড়ার গলি ঘুরে ঘুরে সেই একই মোড়ে এসে মেশে। সকালের আড্ডায় কাউকে পেলে না? হাঁটতে থাকো, পরের চক্করে দেখা হবেই। গলির একটা টুকরো নিজের করে নেওয়ার কথা প্রথম কে ভেবেছিল, কেউ জানে না। এখন ঘাট থেকে রাজবাড়ি পর্যন্ত প্রতিটা দরজার একটা দলিল আছে, আর প্রতিটা দলিলের মালিক চায় তুমি তার দরজাতেই থামো। ঘণ্টাঘরের ঘড়িতে গোনাগুনতি দম দেওয়া। ভালো জুতো, মিষ্টি কথা আর থলিতে কিছু মোহর: এই নিয়ে বেরিয়ে পড়ো।',
  stories: [
    ['পেশার নামে পাড়া', 'কুমোরটুলিতে কুমোর, দর্জিপাড়ায় দর্জি, শাঁখারিটোলায় শাঁখারি: পুরোনো কলকাতার অনেক পাড়ার নাম এসেছে সেখানকার মানুষের কাজ থেকে।'],
    ['রকের আড্ডা', 'উত্তর কলকাতার পুরোনো বাড়ির সামনে থাকে রক, মানে রোয়াক। সন্ধে হলে সেখানেই জমত খেলা, রাজনীতি আর পরনিন্দার আড্ডা।'],
    ['গ্যাসের আলো', '1857 সালে কলকাতার রাস্তায় গ্যাসের বাতি জ্বলে। সন্ধেবেলা মই কাঁধে লোক এসে একটা একটা করে আলো জ্বালাত, ভোরে এসে নেভাত।'],
    ['ভাসা পোল', 'আজকের হাওড়া ব্রিজের আগে গঙ্গায় ছিল ভাসমান পোল, চালু হয়েছিল 1874 সালে। জাহাজ এলে মাঝখানটা খুলে দেওয়া হত, আর লোকে দাঁড়িয়ে থাকত।'],
  ],
  rules: `<details class="rules" data-keep><summary>পাড়া কীভাবে খেলবে</summary><ul>
  <li><b>লক্ষ্য:</b> সব রাউন্ড শেষে যার সম্পত্তি সবচেয়ে বেশি, সে জেতে (চারজনে ${ROUNDS[4]} রাউন্ড, ঝটপট খেলায় ${QUICK_ROUNDS[4]})। মোহর ধরা হয়, দলিল ধরা হয় তার দামে, আর তলা যত খরচে উঠেছে তত। বন্ধকি দলিলের অর্ধেক।</li>
  <li><b>শুরু:</b> সবার ${START} মোহর, তার থেকেই ${FIRST}টা গলি আগেভাগে কেনা। যারা পরে দান পায়, তারা অল্প কিছু মোহর বেশি পায়।</li>
  <li><b>তোমার দান:</b> আগে যা করার করো: তলা তোলা, বন্ধক, ছাড়ানো, লেনদেন। তারপর দুটো ছক্কা চেলে হাঁটো। যেখানে থামলে, সেখানকার কাজ সঙ্গে সঙ্গে হয়, আর দান এগোয়। ${SPACE.cross} পেরোলে ${WAGE} মোহর।</li>
  <li><b>দলিল কারও নয়?</b> দাম দিয়ে কেনো, নয়তো নিলামে দাও। নিলামে সবাই একসঙ্গে একটা করে গোপন দর দেয়। সবচেয়ে বড় দর জেতে, আর সেটাই দিতে হয়। দর সমান হলে আগে যার দান, তারপর তার পরের জন।</li>
  <li><b>দলিল অন্য কারও?</b> ভাড়া তক্ষুনি কাটা যায়। গোটা পাড়া একজনের হলে ফাঁকা গলির ভাড়া দ্বিগুণ। পোলের ভাড়া ${TOLL.join(', ')}: মালিকের যত পোল, তত বেশি।</li>
  <li><b>তলা তোলা:</b> গোটা পাড়া তোমার হলে প্রতিটা গলিতে ${TOP} তলা পর্যন্ত, সব সমান তালে। পাড়ার কোনো দলিল বন্ধক থাকলে তোলা যায় না। তলা বেচলে আধা দাম ফেরত।</li>
  <li><b>লেনদেন:</b> ছক্কা চালার আগে, এক দানে ${OFFERS}টা পর্যন্ত প্রস্তাব। দলিল আর মোহর যেমন খুশি মেলাও। যার দলিল চাইছ, সে-ই জবাব দেয়: রাজি, রাজি নয়, নয়তো পাল্টা প্রস্তাব। যে পাড়ায় তলা উঠেছে, সেখানকার দলিল হাতবদল হয় না।</li>
  <li><b>বন্ধক:</b> দলিল বন্ধক রাখলে আধা দাম পাও, কিন্তু ভাড়া বন্ধ। ছাড়াতে লাগে তার চেয়ে দশ ভাগের এক ভাগ বেশি।</li>
  <li><b>মোহর কম পড়ল?</b> তলা বেচার আর দলিল বন্ধক রাখার একটা পাতা খোলে। তাতেও না হলে সব যায় পাওনাদারের কাছে (নয়তো পুরসভায়), আর তুমি ${LOAN} মোহর ধার নিয়ে নতুন করে শুরু করো। ধারটা শেষে সম্পত্তি থেকে বাদ যায়। খেলা থেকে কেউ বাদ পড়ে না। একজন ছাড়া সবার নতুন শুরু হয়ে গেলে খেলা সেখানেই শেষ।</li>
  <li><b>বাকি ঘর:</b> ${SPACE.post}: ${SPACE_TEXT.post} ${SPACE.coach}: ${SPACE_TEXT.coach} ${SPACE.ford}: ${SPACE_TEXT.ford} ${SPACE.rates}: ${SPACE_TEXT.rates}</li>
  <li><b>কাছে রাখার চিঠি:</b> ${KEPT.map(c => `<i>${CARD[c]}</i>: ${CARD_TEXT[c]}`).join(' ')}</li></ul></details>`,
  // the app's pop-ups (server errors) and suggested moves
  exact: [
    ['The game is over.', 'খেলা শেষ হয়ে গেছে।'], ["It isn't your turn.", 'এখন তোমার দান নয়।'], ['Unknown move.', 'এই চাল চলে না।'], ['You can’t do that now.', 'এটা এখন করা যাবে না।'],
    ['Answer the offer first.', 'আগে প্রস্তাবের জবাব দাও।'], ['Settle your offer or call it off first.', 'আগে নিজের প্রস্তাবটা মেটাও, নয়তো তুলে নাও।'], ['First raise the coins you owe.', 'আগে পাওনার মোহর জোগাড় করো।'], ['Buy it or send it to auction first.', 'আগে কেনো, নয়তো নিলামে দাও।'],
    ['You don’t have the coins for that.', 'অত মোহর তোমার কাছে নেই।'], ['Choose where the coach takes you first.', 'আগে বলো গাড়ি কোথায় যাবে।'], ['The coach only stops at deeds.', 'গাড়ি শুধু দলিলের জায়গায় থামে।'], ['You don’t have that card.', 'ওই চিঠি তোমার কাছে নেই।'],
    [`A Short Cut is 1 to ${STROLL} spaces.`, `চোরাগলিতে 1 থেকে ${STROLL} ঘর হাঁটা যায়।`], [`You can make at most ${OFFERS} offers in one turn.`, `এক দানে বড়জোর ${OFFERS}টা প্রস্তাব।`], ['You can’t give what isn’t yours, or a deed in a built-up district.', 'যা তোমার নয়, বা যে পাড়ায় তলা উঠেছে, সেই দলিল দেওয়া যায় না।'], ['Nobody can give you all of that.', 'এত সব কারও একার কাছে নেই।'],
    ['That isn’t your deed.', 'এই দলিল তোমার নয়।'], ['Nobody builds on a bridge.', 'পোলের ওপর তলা ওঠে না।'], ['You need every street in the district to build.', 'তলা তুলতে গোটা পাড়াটা চাই।'], ['Redeem every deed in the district before you build.', 'আগে এই পাড়ার সব বন্ধকি দলিল ছাড়াও।'],
    ['That street is as tall as it gets.', 'এর চেয়ে উঁচু তলা ওঠে না।'], ['Build evenly: the lower streets of the district come first.', 'সমান তালে তোলো: আগে পাড়ার নিচু বাড়িগুলো।'], ['There are no floors to sell there.', 'ওখানে বেচার মতো তলা নেই।'], ['Sell evenly: the taller streets of the district come first.', 'সমান তালে বেচো: আগে পাড়ার উঁচু বাড়িগুলো।'],
    ['That deed is pledged already.', 'এই দলিল তো বন্ধক আছেই।'], ['Sell the floors in the district first.', 'আগে এই পাড়ার তলাগুলো বেচো।'], ['That deed isn’t pledged.', 'এই দলিল বন্ধক নেই।'], ['Make your bid first.', 'আগে তোমার দর দাও।'], ['A bid is a whole number of coins.', 'দর দিতে হয় গোটা মোহরে।'],
    ['You can’t bid more coins than you have.', 'হাতে যত মোহর, তার বেশি দর দেওয়া যায় না।'], ['They can’t give you that.', 'অতটা ওর কাছে নেই।'], ['That player hasn’t agreed to a trade.', 'ও তো রাজি হয়নি।'], ['You don’t have what that trade needs.', 'এর জন্য যা লাগে, তোমার কাছে নেই।'], ['They no longer have what that trade needs.', 'ওর কাছে সেটা আর নেই।'],
    ['An offer needs something on both sides.', 'প্রস্তাবে দুদিকেই কিছু থাকা চাই।'], ['You can’t offer and ask for the same thing.', 'যা দিচ্ছ, সেটাই আবার চাওয়া যায় না।'], ['You have already answered this offer.', 'এই প্রস্তাবের জবাব তো দিয়েই ফেলেছ।'], ['You don’t have what they are asking for.', 'যা চাইছে, তা তোমার কাছে নেই।'], ['You don’t have the goods you are offering.', 'যা দিতে চাইছ, তা তোমার কাছে নেই।'],
    ['Roll and walk', 'ছক্কা চেলে হাঁটো'], ['Stay where you are', 'এখানেই থাকো'], ['Let the town raise the coins for you', 'পাড়ার লোককেই জোগাড় করতে দাও'], ['Accept the trade', 'রাজি হয়ে যাও'], ['Say no to the trade', 'না বলে দাও'], ['Call off the offer', 'প্রস্তাব তুলে নাও'], ['Trade', 'বদলাও'],
  ],
  patterns: [
    ['^Play Short Cut: walk (\\d+)$', 'চোরাগলি ধরে $1 ঘর হাঁটো'], ['^Buy (.+) for (\\d+) coins$', '$2 মোহরে $1 কেনো'], ['^Send (.+) to auction$', 'নিলামে দাও: $1'], ['^Bid (\\d+) coins for (.+)$', '$1 মোহর দর দাও: $2'], ['^Don’t bid for (.+)$', 'দর দিও না: $1'], ['^Ride to (.+)$', 'গাড়িতে চলো: $1'],
    ['^Build a floor on (.+) for (\\d+) coins$', '$2 মোহরে একটা তলা তোলো: $1'], ['^Sell a floor of (.+) for (\\d+) coins$', '$2 মোহরে একটা তলা বেচো: $1'], ['^Pledge (.+) for (\\d+) coins$', '$2 মোহরে বন্ধক রাখো: $1'], ['^Redeem (.+) for (\\d+) coins$', '$2 মোহরে ছাড়িয়ে নাও: $1'],
    ['^Offer (.+) for (.+)$', 'প্রস্তাব দাও: $1 দেবে, $2 চাও'], ['^Counter: (.+) for (.+)$', 'পাল্টা প্রস্তাব: $1 দেবে, $2 চাও'], ['^Trade (.+) for (.+)$', '$1 দিয়ে $2 নাও'],
  ],
  words: [...DEED_NAME.map((n, i) => [n, DEED[i]]), ['coins', 'মোহর']],
};
