// Open Seat Games website: shared data, words, helpers, sound controls and dialogs used by every page part.
import { META } from './games/meta.js?v=mycy11ya'; // names, players, time and blurbs only: each game's rules load when it is opened
import { play, isMuted, setMuted, getVolume, setVolume } from './sfx.js?v=mycy11ya';
import { siteLook, applyLook, wordsFor } from './looks.js?v=mycy11ya';
import { isMusicOn, setMusicOn, getMusicVolume, setMusicVolume, previewMusic } from './music.js?v=mycy11ya';
import { busyTime } from './busy.js?v=mycy11ya';
import { DEMOS } from './games/demos.js?v=mycy11ya';
import { pageOf } from './games/pages.js?v=mycy11ya';
export { pageOf };

const styled = {};
/** Load a game's stylesheet once, then its board module. */
export function loadGame(id) {
  const href = `games/${id}/${id}.css?v=mycy11ya`;
  if (![...document.styleSheets].some(s => (s.href || '').endsWith(href)) && !document.querySelector(`link[data-game="${id}"]`)) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.dataset.game = id;
    styled[id] = new Promise(r => { l.onload = l.onerror = r; setTimeout(r, 4000); }); // the board waits for its styles, so it never shows undressed
    document.head.appendChild(l);
  }
  // the rules come with the board; keep them for working out whose turn it is
  return Promise.all([import(`./games/${id}/view.js?v=mycy11ya`), import(`./games/${id}/engine.js?v=mycy11ya`), styled[id]])
    .then(([view, engine]) => { GAMES[id].engine = engine; return view; });
}

/** Start fetching a game (board, rules, guide) as soon as it is likely to be played, so the table opens at once. */
export function warmGame(id) {
  if (!GAMES[id]) return;
  GAMES[id].load().catch(() => {});
  if (lsGet('howto-' + id) !== '1') { tourMod().catch(() => {}); import('./coach.js?v=mycy11ya').catch(() => {}); import(`./games/${id}/howto.js?v=mycy11ya`).catch(() => {}); }
}

export const GAMES = {
  glasshouse: { meta: META.glasshouse, engine: null, art: 'linear-gradient(135deg,#2E6B48,#22897F 55%,#C99312)', load: () => loadGame('glasshouse') },
  tidemark: { meta: META.tidemark, engine: null, art: 'linear-gradient(135deg,#2E5E86,#C2502A 60%,#E0A23A)', load: () => loadGame('tidemark') },
  fogbound: { meta: META.fogbound, engine: null, art: 'linear-gradient(135deg,#0F2230,#1F6F8B 60%,#A9C4D6)', load: () => loadGame('fogbound') },
  emberdeep: { meta: META.emberdeep, engine: null, art: 'linear-gradient(135deg,#2B1D16,#8A3A16 55%,#E39A2D)', load: () => loadGame('emberdeep') },
  kitefall: { meta: META.kitefall, engine: null, art: 'linear-gradient(135deg,#4655D4,#2D7FD3 50%,#F2C04A)', load: () => loadGame('kitefall') },
  ironvale: { meta: META.ironvale, engine: null, art: 'linear-gradient(135deg,#3B2A22,#A8432A 55%,#D9A441)', load: () => loadGame('ironvale') },
  steamreach: { meta: META.steamreach, engine: null, art: 'linear-gradient(135deg,#1F3A2E,#2F6F5E 50%,#C9A227)', load: () => loadGame('steamreach') },
  nightfeast: { meta: META.nightfeast, engine: null, art: 'linear-gradient(135deg,#2B2350,#B8432A 58%,#F0A936)', load: () => loadGame('nightfeast') },
  loomhall: { meta: META.loomhall, engine: null, art: 'linear-gradient(135deg,#2F4A8A,#7A2E4F 55%,#E0A021)', load: () => loadGame('loomhall') },
  footlight: { meta: META.footlight, engine: null, art: 'linear-gradient(135deg,#3A1020,#A3242F 55%,#E0A23A)', load: () => loadGame('footlight') },
  dawnchalk: { meta: META.dawnchalk, engine: null, art: 'linear-gradient(135deg,#1E2A44,#3F4A86 45%,#C9502E 80%,#F6C25B)', load: () => loadGame('dawnchalk') },
  floodward: { meta: META.floodward, engine: null, art: 'linear-gradient(135deg,#173F5C,#2C6E96 55%,#C9973F)', load: () => loadGame('floodward') },
  glimpse: { meta: META.glimpse, engine: null, art: 'linear-gradient(135deg,#2A1D14,#6B3F1F 50%,#C9962E)', load: () => loadGame('glimpse') },
  hopnight: { meta: META.hopnight, engine: null, art: 'linear-gradient(135deg,#141228,#7A2E8A 55%,#FFB347)', load: () => loadGame('hopnight') },
  shoalhold: { meta: META.shoalhold, engine: null, art: 'linear-gradient(135deg,#1D4756,#4F8494 55%,#E2C98C)', load: () => loadGame('shoalhold') },
  masterhall: { meta: META.masterhall, engine: null, art: 'linear-gradient(135deg,#2B1A10,#8A4B14 55%,#E0A04A)', load: () => loadGame('masterhall') },
  farholm: { meta: META.farholm, engine: null, art: 'linear-gradient(135deg,#1C3A4A,#4F8C8A 55%,#CDB9E0)', load: () => loadGame('farholm') },
  railspan: { meta: META.railspan, engine: null, art: 'linear-gradient(135deg,#0E2F3C,#0B6E69 55%,#EDB924)', load: () => loadGame('railspan') },
  tilewick: { meta: META.tilewick, engine: null, art: 'linear-gradient(135deg,#40365A,#7A3E73 52%,#E7D9A8)', load: () => loadGame('tilewick') },
  marchmoor: { meta: META.marchmoor, engine: null, art: 'linear-gradient(135deg,#2E1736,#7B3F86 52%,#D9A95B)', load: () => loadGame('marchmoor') },
  deedham: { meta: META.deedham, engine: null, art: 'linear-gradient(135deg,#5A231B,#A9512B 52%,#EBD9B4)', load: () => loadGame('deedham') },
  pollbury: { meta: META.pollbury, engine: null, art: 'linear-gradient(135deg,#3A2147,#7A3E8E 55%,#E8A33D)', load: () => loadGame('pollbury') },
};

/** What the game list can be searched and filtered by. Level: how much there is to learn and plan. */
export const FIND = {
  glasshouse: { themes: ['Nature', 'Cards'], style: 'Engine building', level: 'Medium', words: 'plants garden greenhouse flowers resources set collection' },
  tidemark: { themes: ['Sea & rivers', 'Trading'], style: 'Market trading', level: 'Easy', words: 'river boats pier prices buy sell market economy' },
  fogbound: { themes: ['Sea & rivers', 'Mystery'], style: 'Hidden movement', level: 'Medium', words: 'smuggler patrol islands fog deduction one versus many hide seek' },
  emberdeep: { themes: ['Adventure', 'Mining'], style: 'Push your luck', level: 'Easy', words: 'gems cave mine dig tunnel lantern risk golconda diamonds india desi' },
  kitefall: { themes: ['Festival', 'Cards'], style: 'Trick-taking', level: 'Easy', words: 'kites tricks bidding wind card game patang uttarayan india desi' },
  ironvale: { themes: ['Industry & trains', 'Trading', 'History'], style: 'Network building', level: 'Hard', words: 'industrial revolution canals railways coal iron factories mills economic strategy ironvale' },
  steamreach: { themes: ['Industry & trains', 'Trading', 'History'], style: 'Pick up and deliver', level: 'Hard', words: 'railway train track locomotive freight goods shares economic strategy rail gaadi india desi' },
  nightfeast: { themes: ['Food', 'Cards'], style: 'Set collection', level: 'Easy', words: 'food street food night market dishes feast cards collect kolkata fuchka chaat india desi' },
  loomhall: { themes: ['Crafts', 'Puzzle'], style: 'Tile drafting', level: 'Medium', words: 'weaving loom textiles tiles pattern colours motifs drafting silk sari banarasi india desi' },
  footlight: { themes: ['Festival', 'Cards', 'History'], style: 'Deck building', level: 'Hard', words: 'theatre theater drama actors touring company stage plays wagon circuit deck building victorian jatra nautanki parsi theatre india desi bangla' },
  dawnchalk: { themes: ['Festival', 'Puzzle'], style: 'Puzzle race', level: 'Easy', words: 'chalk drawing doorstep mirror symmetry puzzle race solo daily same deal simultaneous rangoli kolam alpona diwali lakshmi puja india desi bangla' },
  floodward: { themes: ['Sea & rivers', 'Cards'], style: 'Cooperative', level: 'Medium', words: 'co-op cooperative team together river flood monsoon embankment villages signals lamps hidden hands kosi bihar sundarbans india desi bangla' },
  glimpse: { themes: ['Mystery', 'Trading'], style: 'Auction and bluffing', level: 'Medium', words: 'auction bidding bluff sealed bids trunks antiques hidden information party 6 players chor bazaar nilam kolkata mumbai india desi bangla' },
  hopnight: { themes: ['Festival', 'Party'], style: 'Secret picks', level: 'Easy', words: 'party fair festival night stalls crowd guess bluff simultaneous 6 players quick mela dussehra navratri garba pandal hopping durga puja india desi bangla' },
  shoalhold: { themes: ['Sea & rivers', 'Nature'], style: 'Area control', level: 'Hard', words: 'area control majority territory islands river current erosion settlers farming reeds huts hex map drift simultaneous strategy char padma majuli brahmaputra assam bengal india desi bangla' },
  masterhall: { themes: ['Crafts', 'Town'], style: 'Worker placement', level: 'Hard', words: 'worker placement craft guild workshop apprentice master hall bell glass wood commission strategy heavy kumartuli kumortuli durga puja idol potter ustad shagird karigar bazaar india desi bangla' },
  farholm: { popular: true, themes: ['Nature', 'Trading', 'Sea & rivers'], style: 'Trade and build', level: 'Medium', words: 'popular classic trade trading build island hex dice roads villages towns harbour goods bank offer negotiate family strategy konkan malvan sagardwip sagar island gangasagar india desi bangla' },
  railspan: { themes: ['Industry & trains', 'Cards'], style: 'Route building', level: 'Medium', popular: true, words: 'train trains railway railroad route routes tracks tickets destinations cities map set collection family classic easy to learn musafir safar rail india durpalla bengal desi bangla' },
  tilewick: { themes: ['Town', 'Nature'], style: 'Tile laying', level: 'Easy', popular: true, words: 'tile laying tile placement map building roads towns fields shrine medieval countryside classic popular family helpers majority landscape lalmati lal mati birbhum bankura pagdandi rajasthan india desi bangla' },
  marchmoor: { themes: ['Adventure', 'Nature'], style: 'Conquest with dice', level: 'Medium', popular: true, words: 'popular classic conquest territory area control map regions provinces troops armies dice attack defend cards banners drums moor family strategy world domination nagada tepantar tepantor india desi bangla' },
  deedham: { popular: true, themes: ['Town', 'Trading'], style: 'Buy and build', level: 'Easy', words: 'popular classic property buying streets rent auction bid deeds town houses dice roll money trade trading negotiate mortgage family economic rich para kolkata nukkad old city india desi bangla' },
  pollbury: { themes: ['Town', 'Party'], style: 'Area control', level: 'Medium', popular: true, words: 'election vote votes voters mayor campaign town questions answers majority area control districts funny strategy family popular mohalla chunav samiti india desi parar bhot para committee bengal bangla' },
};
/** Short games (25 minutes or less) and easy ones go in "Quick & light"; the rest are "Strategy nights". */
export const maxMinutes = g => Math.max(...(String(GAMES[g].meta.time).match(/\d+/g) || [99]).map(Number));
export const isQuick = g => maxMinutes(g) <= 25, isEasy = g => FIND[g].level === 'Easy', isLight = g => isQuick(g) || isEasy(g);
export const LEVELS = ['Easy', 'Medium', 'Hard'];
/** Looks: the same rules with another story, colours and music, picked per table by the host. */
export const LOOKS = {
  desi: { label: 'Desi Tadka', what: 'an Indian', games: { kitefall: 'Patangbaazi (पतंगबाज़ी)', emberdeep: 'Golconda (गोलकुंडा)', steamreach: 'Rail Gaadi (रेलगाड़ी)', glasshouse: 'Lalbagh (लालबाग)', tidemark: 'Kochi Bazaar (कोच्चि बाज़ार)', fogbound: 'Andaman (अंडमान)', ironvale: 'Karkhana (कारख़ाना)', nightfeast: 'Khau Galli (खाऊ गली)', loomhall: 'Banarasi (बनारसी)', footlight: 'Natak Company (नाटक कंपनी)', dawnchalk: 'Rangoli (रंगोली)', floodward: 'Baandh (बांध)', glimpse: 'Chor Bazaar (चोर बाज़ार)', hopnight: 'Dussehra Mela (दशहरा मेला)',
    shoalhold: 'Majuli (माजुली)',
    masterhall: 'Ustad (उस्ताद)',
    farholm: 'Konkan (कोंकण)',
    railspan: 'Musafir (मुसाफ़िर)',
    tilewick: 'Pagdandi (पगडंडी)',
    marchmoor: 'Nagada (नगाड़ा)',
    deedham: 'Nukkad (नुक्कड़)',
    pollbury: 'Mohalla (मोहल्ला)' } },
  bangla: { label: 'বাংলা (Bangla)', what: 'a Bengali', games: { tidemark: 'নদীর হাট (Nodir Haat)', fogbound: 'সুন্দরবন (Sundarban)', glasshouse: 'বাগানবাড়ি (Bagan Bari)', emberdeep: 'রানিগঞ্জ (Raniganj)', steamreach: 'কু ঝিক ঝিক (Ku Jhik Jhik)', kitefall: 'ভোকাট্টা (Bhokatta)', ironvale: 'চিমনির দেশ (Chimnir Desh)', nightfeast: 'খাই খাই (Khai Khai)', loomhall: 'তাঁতঘর (Tantghor)', footlight: 'যাত্রাদল (Jatra Dol)', dawnchalk: 'আলপনা (Alpona)', floodward: 'বাদাবন (Badabon)', glimpse: 'নিলামঘর (Nilam Ghar)', hopnight: 'ঠাকুর দেখা (Thakur Dekha)',
    shoalhold: 'চর দখল (Char Dokhol)',
    masterhall: 'কুমারটুলি (Kumartuli)',
    farholm: 'সাগরদ্বীপ (Sagardwip)',
    railspan: 'দূরপাল্লা (Durpalla)',
    tilewick: 'লালমাটি (Lalmati)',
    marchmoor: 'তেপান্তর (Tepantor)',
    deedham: 'পাড়া (Para)',
    pollbury: 'পাড়ার ভোট (Parar Bhot)' } },
};
/** "Playing as Priya ✎": the name, editable, once the player has one. */
export const meHTML = () => (myName() ? `${W.playingAs(esc(myName()))} <button type="button" class="pf-linkbtn" data-act="rename" aria-label="${W.editName}">✎</button>` : '');
/** Play vs bots: how many bots suit each game best (long economic games play best head to head; Fogbound wants a full patrol). */
export const BEST_BOTS = { ironvale: 1, steamreach: 1, footlight: 1, fogbound: 3, glimpse: 4, hopnight: 4 };
export const bestBots = id => { const m = GAMES[id].meta; return Math.min(m.maxPlayers - 1, Math.max(m.minPlayers - 1, BEST_BOTS[id] || 2)); };
/** Quick reactions at the table (the server knows only their number). */
/** Drop an English gloss like " (Bagan Bari)" when the page itself is in Bangla or Desi words. */
export const bare = s => (pageLook && W !== wordsFor('') ? String(s).replace(/ \(.*\)$/, '') : s);
/* An "Install the app" button: Chrome and Edge say when the site can be installed (beforeinstallprompt);
   iPhones and iPads can't be asked, so they get a line on how to add it from the Share menu. */
export let installEvt = null;
export const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export function installHTML() {
  if (standalone()) return '';
  if (installEvt) return `<p class="pf-install"><button class="pf-btn" type="button" data-act="install">📲 ${W.install}</button></p>`;
  if (isIOS()) return `<p class="pf-install pf-note">📲 ${W.iosInstall}</p>`;
  return '<p class="pf-install" hidden></p>';
}
export const redrawInstall = () => document.querySelectorAll('.pf-install').forEach(p => { p.outerHTML = installHTML(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; redrawInstall(); });
addEventListener('appinstalled', () => { installEvt = null; redrawInstall(); });
document.addEventListener('click', async e => {
  if (!e.target.closest('[data-act="install"]') || !installEvt) return;
  const ev = installEvt; installEvt = null; ev.prompt();
  try { await ev.userChoice; } catch { /* closed */ }
  redrawInstall();
});
export const REACT = ['😂', '😮', '👏', '😤', '🔥'];
/** Bengali card blurbs for the home page in the বাংলা look. */
export const BLURB_BN = {
  glasshouse: 'রোদ, বৃষ্টি, মাটি, হাওয়া আর জ্যোৎস্না জমাও। এমন গাছ লাগাও যাতে পরেরটা সস্তা পড়ে, আর বাগান দেখতে আসা অতিথিদের মন জিতে নাও।',
  tidemark: 'নৌকা থেকে সস্তায় কেনো, ঘাটে চড়া দামে বেচো। যা বেচবে তার দর পড়বে, আর হাটের খবরে দর আবার উঠবে-নামবে।',
  fogbound: 'একজন কুয়াশায় লুকোনো চোরাকারবারি, বাকিরা বনরক্ষী। ভোরের আগে চারটে চালান নামিয়ে সে পালাবে, না বাদাবনের খাঁড়িতেই ধরা পড়বে?',
  emberdeep: 'যত গভীরে খুঁড়বে তত দামি রত্ন, কিন্তু চারটে ফাটল ধরলেই সুড়ঙ্গ ধসে পড়বে। ঠিক সময়ে উঠে এসো, আর সবার আগে 60-এ পৌঁছোও।',
  kitefall: 'বিশ্বকর্মা পুজোর ছাদ, আকাশ-ভরা ঘুড়ি। লুকিয়ে ডাক দাও কটা প্যাঁচ জিতবে, হাওয়ার রং বুঝে তাস খেলো, আর ঠিক ততগুলোই জেতো। ভোকাট্টা!',
  ironvale: 'হুগলির পাড়ে চটকল, রানিগঞ্জে কয়লাখনি। কারখানা গড়ো, আগে খাল, পরে রেল দিয়ে শহর জোড়ো, বন্দরে মাল বেচো। এক রাউন্ডে যে কম খরচ করে, পরের রাউন্ডে আগে দান তার।',
  steamreach: 'পাহাড় পেরিয়ে রেললাইন পাতো, যে শহর যে মাল চায় সেখানে পৌঁছে দাও, আর তোমার লাইনে যে-ই মাল টানুক, আয় তোমার। টাকায় টান পড়লে শেয়ার ছাড়ো, তবে শেষে প্রতিটা শেয়ারে পয়েন্ট কাটা।',
  nightfeast: 'ফুচকা, বেগুনি, রসগোল্লা, ভাঁড়ের চা: সন্ধের খাবারের গলিতে পদ জোগাড় করো, তারপর থালা সাজাও। একই স্বাদের ভোজ, নয়তো পাঁচমিশালি। খদ্দেরের আবদার মেটাও, আর তাড়াতাড়ি করো, খাবার জুড়িয়ে যাচ্ছে।',
  loomhall: 'চাকা ঘিরে মাকু চালাও, যেখানে থামে সেখানকার সুতো তুলে নিজের 4×4 কাপড়ে বোনো। এক রঙের সারি, চার নকশার সারি আর তাঁতঘরের নকশায় পয়েন্ট।',
  floodward: 'সবাই মিলে এক দল, সামনে ফুঁসে ওঠা নদী। হ্যারিকেন জ্বেলে জানাও হাতে কী আছে, তারপর চুপিচুপি একটা তাস পাঠাও। যে গ্রাম ডোবে, তার জল গড়ায় পাশের গ্রামে।',
  footlight: 'দল গড়ো তাসে তাসে: অভিনেতা, বাজিয়ে, নর্তকী। গাড়ি নিয়ে শহরে শহরে ঘোরো, আর অন্য দলের আগে ঠিক শহরে ঠিক পালা নামাও।',
  dawnchalk: 'পিটুলি গোলা তৈরি, উঠোন নিকোনো। সবাই পায় একই টান, একের পর এক; নিজের উঠোনে বসাও, আর ঘুরন্ত আয়না প্রতিটা টানের ছাপ ফেলে। ধ্যাবড়া বাঁচিয়ে বড় নকশা গড়ো; কাউকে দানের জন্য বসে থাকতে হয় না।', glimpse: 'তালা-দেওয়া তোরঙ্গের নিলাম। প্রতিটা তোরঙ্গের এক কোণে তুমি উঁকি দিয়েছ, বাকিরা দেখেছে অন্য কোণ। সবাই একসঙ্গে লুকিয়ে ডাকে, আর প্রতিটা ডাকেই ফাঁস হয় কে কী দেখেছে। নাকি ধাপ্পা?', hopnight: 'অষ্টমীর রাতে ঠাকুর দেখা, দলবল মিলে। সবাই লুকিয়ে একটা প্যান্ডেল বাছে, আর যত ভিড় তত কম ভাগ। ফাঁকা প্যান্ডেল খোঁজো, 6 জন পর্যন্ত।',
  shoalhold: 'পদ্মার বুকে চর জাগে, ভাঙে, আবার জোড়া লাগে। চাষি নামাও, কাশ লাগাও, কুঁড়ে তোলো। তারপর সবাই লুকিয়ে স্রোত টানে, আর গোটা চর সরে যায়। যে চরে তোমার লোক বেশি, পয়েন্ট তোমার।',
  masterhall: 'পুজোর আগে একটা কুমোরঘর চালাও। প্রতিটা কাজে কারিগরের হাতযশ বাড়ে, আর চার নম্বর কাজের পরে সে ওস্তাদ হয়ে দালানে গদি নেয়। সবচেয়ে পাকা কারিগরটাই সবার আগে বিদায় নেবে, তাই তার শেষ কাজটা ভেবে দিও।',
  farholm: 'গঙ্গা যেখানে সাগরে মেশে, সেই দ্বীপে ঘর বাঁধো। কাঠ, মাটি, মাছ, ধান আর নুন জোগাড় করো, পড়শির সঙ্গে লেনদেন করো, গ্রাম বাড়িয়ে গঞ্জ বানাও। আর ঝড়ের দিকে নজর রেখো।',
  railspan: 'রঙিন তাস জমিয়ে শহর থেকে শহরে লাইন পাতো, আর পকেটের লুকোনো টিকিটের স্টেশনগুলো জুড়ে ফেলো। দার্জিলিং থেকে কক্সবাজার, লম্বা লাইনেই বেশি লাভ। তবে ওই লাইনে আরও কারও চোখ আছে।',
  tilewick: 'লালমাটির দেশের একটাই মানচিত্র, সবাই মিলে পাতে, এক দানে একটা টালি। পথ, গঞ্জ আর থান শেষ হলেই পয়েন্ট, আর তোমার সাতজন লোক সেগুলোর দখল নেয়। মানচিত্র সবার, পয়েন্ট নয়।',
  marchmoor: 'রূপকথার সেই ধু-ধু মাঠ। ঢাক বাজিয়ে, নিশান উড়িয়ে পড়শির এলাকায় চড়াও হও, ছক্কায় ঠিক হবে কে থাকবে। গোটা মহল দখলে রাখলে বাড়তি পয়েন্ট। আর কেউ কখনও পুরোপুরি বাদ পড়ে না।',
  deedham: 'পাড়ার গলি ঘুরে সেই একই মোড়ে ফেরে। ছক্কা চেলে হাঁটো, গলি কেনো, নিলামে চুপিচুপি দর দাও, লেনদেন করে গোটা পাড়াটা নিজের করো, তারপর তলার পর তলা তোলো। শেষে যার সম্পত্তি বেশি, সে জেতে।',
  pollbury: 'পাড়া কমিটির সেক্রেটারি হতে চাও? আগে ছাগল, ঘড়ি আর বিস্কুট নিয়ে পাড়ার প্রশ্নের উত্তর দাও। তারপর বাড়ি বাড়ি ঘুরে ভোটার টানো। অর্ধেকের বেশি বাড়ি পেলেই এলাকা তোমার, সব ভোট সমেত।',
};
/** Desi Tadka card blurbs for the home page and the lobby (Hinglish, tum). */
export const BLURB_DESI = {
  glasshouse: 'Dhoop, Baarish, Mitti, Hawa aur Chandni jama karo. Aise paudhe lagao jo agle paudhe saste kar dein, aur mehmaanon ka dil jeeto.',
  tidemark: 'Naav se sasta khareedo, ghaat pe mehenga becho. Har bikri se us maal ka bhaav girta hai, aur bazaar ki khabar use phir hila deti hai. Chawal, aam, machhli, chai aur resham ka dhandha.',
  fogbound: 'Ek khiladi kohre mein chhupa smuggler, baaki sab Coast Guard. Subah se pehle 4 maal utaar do, ya usse pehle smuggler ko pakad lo.',
  emberdeep: 'Jitna gehra khodoge, utne chamkile ratn, par chaar daraarein aur surang dhans jaati hai. Sahi waqt pe bahar niklo, laaltein se jhaanko, aur sabse pehle 60 jama karo.',
  kitefall: 'Patang utsav mein taash ka khel. Chupke se bolo kitne haath jeetoge, hawa ka rukh pakdo, aur theek utne hi jeeto.',
  ironvale: 'Nadi ki ghaati mein mill, khadaan aur loha karkhane lagao. Pehle nahar, phir rail se shehar jodo, aur bandargah pe maal becho. Soch ke kharcha karo: bazaar aur baari ka kram, dono sab yaad rakhte hain.',
  steamreach: 'Pahadon ke paar patri bichhao, jis shehar ko jo maal chahiye wahan pahunchao, aur jab bhi koi tumhari patri pe chale, kamaai tumhari. Shares bech ke udhaar lo, par aakhir mein har share ka hisaab dena padega.',
  nightfeast: 'Laaltein wale raat ke bazaar mein haath bhar ke khaana uthao, phir thaali sajao: ek hi rasoi ki daawat, ya kai swaad ki mili-juli thaali. Saste stall pakdo, craving poori karo, aur thanda khaana haath mein mat rakho.',
  loomhall: 'Ghoomte chakke se dhaage ki tiles chuno aur apna 4×4 kapda buno. Ek rang ki line, chaar design ki line aur karigaron ke naqshon pe points.',
  floodward: 'Sab milke ek toli, saamne ufanti nadi. Laaltein jalake batao haath mein kya madad hai, phir chupke se ek patta bhejo. Jo gaon dooba, uska paani agle gaon mein.',
  footlight: 'Apni natak company leke shehar-shehar ghoomo. Kalakaar, saazinde aur nartak jodo, aur doosri company se pehle sahi shehar mein sahi natak karo.',
  dawnchalk: 'Sabko ek jaisi lakeerein milti hain. Har lakeer apne aangan mein lagao, aur ghoomta aaina uski chhaap banata hai. Kisi ko baari ka intezaar nahi.',
  glimpse: 'Band petiyon ki neelami, chhupi boli. Har peti ka ek kona tumne jhaank ke dekha hai, baakiyon ne koi aur. Har boli bata deti hai ki kisne kya dekha. Ya sirf bluff hai?',
  hopnight: 'Mele ki raat: sab chupke se ek stall chunte hain, aur stall ke points wahan pahunche sab logon mein bant jaate hain. Jahan bheed nahi, wahan jao. 5 ya 6 khiladiyon mein sabse mazedaar.',
  shoalhold: 'Brahmaputra ke taapu ek jagah nahi tikte. Kisaan utaaro, kaans lagao, chang ghar banao. Phir sab chupke se bahaav ko dhakka dete hain aur zameen khisak jaati hai. Jis taapu pe tumhare log zyada, points tumhare.',
  masterhall: 'Purane bazaar mein kaarigar ghar chalao. Har kaam se hunar badhta hai, aur chauthe kaam ke baad kaarigar ustad ban ke gharane mein gaddi leta hai. Sabse achha kaarigar hi sabse pehle jaata hai, isliye uska aakhri kaam soch ke do.',
  farholm: 'Konkan ke kinare ek khaali taapu. Lakdi, mitti, machhli, chawal aur patthar jodo, sabse len-den karo, gaon ko shehar banao. Bas 7 aaya toh toofan aata hai.',
  railspan: 'Rang-birange patte jodo, shehar se shehar line bichhao, aur apne chhupe tickets ke station jod do. Lambi line ke points kahin zyada. Bas jaldi karo, usi patri pe kisi aur ki bhi nazar hai.',
  tilewick: 'Sab milke ek hi naksha banate hain, ek baari mein ek tile. Raaste, kasbe aur chabutre poore hote hi points dete hain, aur tumhare saat saathi un pe haq jamate hain. Naksha sabka, points apne apne.',
  marchmoor: 'Nagada bajao, jhanda uthao, padosi ke ilaake pe dhaava bolo. Faisla paase karenge. Poora pargana tumhara toh extra points, aur haar ke bhi koi game se baahar nahi hota.',
  deedham: 'Purane shehar ki ek hi gali, jo ghoom ke wahin aa jaati hai. Paase phenko, galiyan khareedo, chupke se boli lagao, saude karke poora mohalla apna karo aur manzil pe manzil banao. Aakhir mein jiski daulat zyada, uski jeet.',
  pollbury: 'Mohalla samiti ka chunav hai. Pehle bakri, ghadi aur biscuit wale sawaalon ka jawab do, phir ghar-ghar jaake voter jeeto. Ilaake ke aadhe se zyada ghar tumhare, toh poora ilaaka tumhara, saare vote ke saath.',
};
/** A game's card blurb in the page's look: Bangla, Desi or the English one from the game's meta. */
export const blurbFor = id => (bnOn() && BLURB_BN[id]) || (pageLook === 'desi' && BLURB_DESI[id]) || (GAMES[id] ? GAMES[id].meta.blurb : '');
export const TIME_BN = t => t.replace(/min/, 'মিনিট');
/** How long a game takes with n players (falls back to the overall range), in the page's words. */
export const timeFor = (id, n, quick = false) => { const m = GAMES[id].meta, t = (quick && m.quick && m.quick[n]) || (m.times && m.times[n]) || m.time; return bnOn() ? TIME_BN(t) : t; };
/** Games with sides a player can ask for (the engine reads seat.side). */
export const SIDES = { fogbound: ['smuggler', 'patrol'] };
/** One choice out of a few, side by side: [[value, label]]. Helper text goes under it (sub). */
export const seg = (q, attr, opts, cur, sub = '') => `<div class="pf-opt"><p class="pf-optq">${q}</p><div class="pf-seg" role="group" aria-label="${esc(q)}">${opts.map(([v, l]) => `<button type="button" ${attr}="${v}" aria-pressed="${v === cur}">${l}</button>`).join('')}</div>${sub ? `<p class="pf-optsub">${sub}</p>` : ''}</div>`;
/** An on/off switch with a title and one line about it. */
export const flip = (attr, on, title, sub = '') => `<button type="button" class="pf-flip" role="switch" aria-checked="${!!on}" ${attr}><span><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span><i aria-hidden="true"></i></button>`;
/** The "Quick game" switch for long games that have a shorter version (meta.quick), with what changes. */
export const quickChip = (id, on, attr) => (GAMES[id].meta.quick ? flip(attr, on, `⚡ ${W.quickQ}`, esc(W.quickWhat[id] || '')) : '');
/** Links the site hands out. They open the game's own page (so chat apps show that game's picture), which
 *  forwards a table code to the table. s= says how the link was sent, for the admin page. */
export const siteBase = () => new URL('./', location.href.split('#')[0].split('?')[0]).href;
export const gameLink = (game, src) => `${siteBase()}${pageOf(game)}/?s=${src}`;
export const tableLink = (game, code, src) => `${gameLink(game, src)}#${code}`;
/** A friend's challenge ("beat 42"), from a shared result link; kept for this tab. */
export function setChallenge(game, score) { try { sessionStorage.setItem('osg-beat', JSON.stringify({ game, score })); } catch { /* private mode */ } }
export function challengeFor(game) { try { const c = JSON.parse(sessionStorage.getItem('osg-beat') || 'null'); return c && c.game === game ? c : null; } catch { return null; } }
/* ---------- your crews: people you finished a game with, kept on this device only ---------- */
const CREWS_MAX = 6, CREW_DAYS = 60;
export function crews() {
  try { return JSON.parse(lsGet('crews') || '[]').filter(c => c && Array.isArray(c.names) && Date.now() - c.at < CREW_DAYS * 86400e3); } catch { return []; }
}
/** Remember the people at a finished table (not you, not bots). The same group is updated, not added again. */
export function rememberCrew(names, game, code) {
  const key = names.map(n => n.trim().toLowerCase()).sort().join('|'); if (!key) return;
  const rest = crews().filter(c => c.key !== key && c.code !== code);
  lsSet('crews', JSON.stringify([{ key, names, game, code, at: Date.now() }, ...rest].slice(0, CREWS_MAX)));
}
export function forgetCrew(key) { lsSet('crews', JSON.stringify(crews().filter(c => c.key !== key))); }
/** Bot levels: Easy (the default), Medium or Hard; the last pick is remembered. 'first' is the gentle one for a first game (levels.js). */
export const LEVELS_BOT = ['easy', 'medium', 'hard'];
export const botLevel = () => (LEVELS_BOT.includes(lsGet('level')) ? lsGet('level') : 'easy');
/** Your first game of a title, on this device: never finished, and never set up by yourself (a player who always picks the strongest bots gets those). */
export const newTo = id => lsGet('done-' + id) !== '1' && !lsGet('bots-' + id) && lsGet('level') !== 'hard';
export const levelChips = (cur, attr, fresh) => seg(W.levelQ, attr, [...(fresh || cur === 'first' ? ['first'] : []), ...LEVELS_BOT].map(l => [l, W.lv[l]]), cur);
/** Help against bots: 'off', 'moves' (the 3 best each turn) or 'coach' (lessons too). The last pick is kept; until there is one, a first game has the coach. */
export const HELP = ['off', 'moves', 'coach'];
export const helpFor = id => (HELP.includes(lsGet('help')) ? lsGet('help') : lsGet('hints') === '1' ? 'moves' : newTo(id) ? 'coach' : 'off');
export const sideChips = (id, cur, attr) => `<span class="pf-note" style="width:100%;max-width:none">${W.sideQ}</span>${['', ...SIDES[id]].map(s => `<button type="button" class="pf-chip" ${attr}="${s}" aria-pressed="${s === cur}">${s ? W.sides[s] : W.sideAny}</button>`).join('')}`;
/** The look on screen: the player's site look, or at a table the table's own. W holds the app's words in that look. */
/** The static home-page footer (English in the HTML, for search engines) in the look's words, and back to English for
 *  Classic. Each tagged element keeps its English in data-en; game links show the look's game names. */
function drawFooter() {
  const f = W.foot, foot = document.querySelector('.pf-foot'); if (!foot) return;
  foot.querySelectorAll('[data-foot]').forEach(e => {
    if (e.dataset.en === undefined) e.dataset.en = e.dataset.foot === 'about' ? e.innerHTML : e.textContent;
    const v = f && f[e.dataset.foot];
    if (e.dataset.foot === 'about') e.innerHTML = v ? esc(v).replace('Open Seat Games', '<b>Open Seat Games</b>') : e.dataset.en;
    else e.textContent = v || e.dataset.en;
  });
  foot.querySelectorAll('[data-foot-nav] a[href]').forEach(a => {
    if (a.dataset.en === undefined) a.dataset.en = a.textContent;
    const id = a.getAttribute('href').replace(/\/$/, ''), n = f && lookName(id, pageLook);
    a.textContent = n ? n.replace(/ \(.*\)$/, '') : a.dataset.en;
  });
}
export let pageLook = siteLook(), W = wordsFor(pageLook);
export function showLook(look) {
  pageLook = look || ''; W = wordsFor(pageLook); applyLook(pageLook); drawFooter();
  drawSoundButton(); setTourButton(!!(current && current.kind === 'room' && current.inGame && current.inGame()));
  if (picker) picker.draw();
}
export let picker = null;
/** Is the page showing Bengali text right now? */
export const bnOn = () => pageLook === 'bangla' && W !== wordsFor('');
export const lookName = (game, skin) => (LOOKS[skin] && LOOKS[skin].games[game]) || '';
export const looksOf = game => Object.keys(LOOKS).filter(k => LOOKS[k].games[game]);

export const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
export const API = LOCAL ? `http://${location.hostname}:8787` : ((window.OSG_CONFIG && window.OSG_CONFIG.api) || '').replace(/\/$/, '');
export const WS_API = API.replace(/^http/, 'ws');
export const PROFILE = new URLSearchParams(location.search).get('profile') || ''; // lets one browser hold several test players
export const K = k => `osg-${k}${PROFILE ? '-' + PROFILE : ''}`;

export const $ = id => document.getElementById(id);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Escape text and mark its Hindi (Devanagari) and Bengali runs with their language, so screen readers switch voice. */
export const langHTML = t => esc(t)
  .replace(/[\u0900-\u097F](?:[\u0900-\u097F\u200C\u200D ]*[\u0900-\u097F])?/g, m => `<span lang="hi">${m}</span>`)
  .replace(/[\u0980-\u09FF](?:[\u0980-\u09FF\u200C\u200D ]*[\u0980-\u09FF])?/g, m => `<span lang="bn">${m}</span>`);
export function lsGet(k) { try { return localStorage.getItem(K(k)) || ''; } catch { return ''; } }
export function lsSet(k, v) { try { localStorage.setItem(K(k), v); } catch { /* private mode */ } }
export function newPid() { const a = new Uint8Array(18); crypto.getRandomValues(a); return Array.from(a, b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join(''); }
export let PID = lsGet('pid'); if (!/^[a-z0-9]{16,64}$/.test(PID)) { PID = newPid(); lsSet('pid', PID); }
export const myName = () => lsGet('name').trim();
/** Phones and tablets get the system share menu for invites; computers copy the link. */
export const canShare = () => !!navigator.share && !!window.matchMedia && matchMedia('(pointer: coarse)').matches;

export function toast(msg) {
  const t = $('toast'); t.innerHTML = `<div>${esc(msg)}</div>`;
  clearTimeout(toast.h); toast.h = setTimeout(() => { t.innerHTML = ''; }, 3800);
}
/* ---------- tables you were at, for "Continue where you left off" ---------- */
export const RECENT_MAX = 3, RECENT_DAYS = 3;
export function recentTables() {
  let l = []; try { l = JSON.parse(lsGet('recent') || '[]'); } catch { /* bad json */ }
  return l.filter(t => t && /^[A-Z]{4}$/.test(t.code) && GAMES[t.game] && Date.now() - t.at < RECENT_DAYS * 864e5);
}
export function rememberTable(t) { lsSet('recent', JSON.stringify([{ ...t, at: Date.now() }, ...recentTables().filter(x => x.code !== t.code)].slice(0, RECENT_MAX))); }
export function forgetTable(code) { lsSet('recent', JSON.stringify(recentTables().filter(x => x.code !== code))); }

/* ---------- "your turn" while the tab is in the background: title flash, a dot on the icon, a buzz ---------- */
export const turnAlert = (() => {
  let timer = 0, title = '', iconEl = null, iconHref = '';
  const dot = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#3B47B8"/><circle cx="24" cy="8" r="7" fill="#F03E3E" stroke="#fff" stroke-width="2"/></svg>');
  function stop() {
    if (!timer) return; clearInterval(timer); timer = 0; document.title = title;
    if (iconEl) iconEl.href = iconHref;
  }
  function start(text) {
    if (!document.hidden || timer) return;
    title = document.title; iconEl = document.querySelector('link[rel="icon"]'); iconHref = iconEl ? iconEl.href : '';
    if (iconEl) iconEl.href = dot;
    let on = false; timer = setInterval(() => { on = !on; document.title = on ? `● ${text}` : title; }, 1000);
    try { if (navigator.vibrate) navigator.vibrate([120, 80, 120]); } catch { /* not allowed */ }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) stop(); });
  return { start, stop };
})();
/** "Busy today" panel: the free game server is full until retryAt (shown in the player's own time); `more` adds buttons. */
export const busyHTML = (retryAt, more = '') => `<div class="pf-card pf-busy" role="status"><h2 class="pf-h2" tabindex="-1">⏳ ${W.busyH}</h2><p>${esc(W.busyText(busyTime(retryAt, { look: pageLook, lang: navigator.language })))}</p><p class="pf-note">${W.busyWhy}</p>${more}</div>`;
export function setConn(text) { const c = $('conn'); document.documentElement.classList.toggle('pf-offline', !!text); if (text) { c.textContent = text; c.hidden = false; } else c.hidden = true; }

/* ================= site tour ================= */
export const tourMod = () => import('./tour.js?v=mycy11ya');

/* ================= sound ================= */
export const SPEAKER = on => `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d="M4 9h4l5-4v14l-5-4H4z"/>${on
  ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  : '<path d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
export function drawSoundButton() {
  const b = $('pf-sound'); if (!b) return;
  const on = !isMuted() || isMusicOn();
  b.innerHTML = `${SPEAKER(on)}<span class="pf-sndtxt">${on ? W.soundOn : W.muted}</span>`;
  b.removeAttribute('aria-pressed'); b.title = W.soundTitle;
}
// Two channels, each with an on/off tick box and a volume slider: sound effects and music.
export const CH = {
  sfx: { label: () => W.sfx, on: () => !isMuted(), setOn: on => setMuted(!on), vol: getVolume, setVol: setVolume, sample: () => play('coin1') },
  music: { label: () => W.music, on: isMusicOn, setOn: setMusicOn, vol: getMusicVolume, setVol: setMusicVolume, sample: previewMusic },
};
/** Turn a channel on or off, and update every control that shows it. */
export function setChannel(k, on) {
  CH[k].setOn(on); drawSoundButton();
  document.querySelectorAll(`input[data-on="${k}"]`).forEach(x => { x.checked = on; });
  document.querySelectorAll(`input[data-vol="${k}"]`).forEach(x => { x.disabled = !on; });
  if (on) CH[k].sample();
}
export let volPreview = 0;
/** Set a channel's volume from a slider, update the others, and play a short sample so you can hear the level. */
export function setVol(k, v) {
  const c = CH[k]; c.setVol(v);
  document.querySelectorAll(`input[data-vol="${k}"]`).forEach(x => { x.value = c.vol(); x.setAttribute('aria-valuetext', `${c.vol()} percent`); });
  document.querySelectorAll(`[data-volout="${k}"]`).forEach(x => { x.textContent = `${c.vol()}%`; });
  clearTimeout(volPreview); volPreview = setTimeout(c.sample, 120);
}
export const channelRow = k => { const c = CH[k]; return `<div class="pf-sfxrow"><label class="pf-check"><input type="checkbox" data-on="${k}" ${c.on() ? 'checked' : ''}> ${c.label()}</label>
  <label class="pf-vol"><span>${W.volume}</span><input type="range" min="0" max="100" step="5" data-vol="${k}" value="${c.vol()}" aria-label="${c.label()} ${W.volume}"
  aria-valuetext="${c.vol()} percent" ${c.on() ? '' : 'disabled'}><output data-volout="${k}">${c.vol()}%</output></label></div>`; };
/** Sound effects and music, each with a tick box and volume slider: for the home card, the lobby and the header panel. */
export const soundCheck = () => `<div class="pf-sound2">${channelRow('sfx')}${channelRow('music')}<label class="pf-check"><input type="checkbox" data-confirmopt ${lsGet('confirm') === '1' ? 'checked' : ''}> ${W.confirmOpt}</label></div>`;
// "Confirm each move" lives with the sound settings, so it can be changed during a game too
document.addEventListener('change', e => { if (e.target.matches && e.target.matches('[data-confirmopt]')) { lsSet('confirm', e.target.checked ? '1' : ''); document.querySelectorAll('[data-confirmopt]').forEach(x => { x.checked = e.target.checked; }); } });
if ($('pf-sound')) {
  drawSoundButton();
  // the header button opens a small panel: sound effects and music, each on/off with a volume, reachable during a game too
  const btn = $('pf-sound'), pop = document.createElement('div');
  pop.className = 'pf-soundpop'; pop.id = 'pf-soundpop'; pop.hidden = true;
  pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', W.soundTitle);
  btn.after(pop); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'pf-soundpop');
  const close = () => { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => {
    if (!pop.hidden) { close(); return; }
    pop.innerHTML = soundCheck(); pop.hidden = false; btn.setAttribute('aria-expanded', 'true');
    pop.querySelector('input').focus();
  });
  document.addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { close(); btn.focus(); } });
}
document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.on; if (CH[k] && e.target.type === 'checkbox') setChannel(k, e.target.checked); });
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.vol; if (CH[k]) setVol(k, e.target.value); });
/** The header button reads "How to play" during a game and "Tour" everywhere else. */
export function setTourButton(game) {
  const b = $('pf-tour'); if (!b) return;
  b.textContent = game ? W.howto : W.tour;
  b.setAttribute('aria-label', game ? W.howAria : W.tourAria);
}

/* setters for state other modules change (an imported binding is read-only there) */
export let pendingTour = false;
export const setPendingTour = v => { pendingTour = v; };
export const takePendingTour = () => { const p = pendingTour; pendingTour = false; return p; };
export const setPicker = p => { picker = p; };
export let current = null; // the page part on screen: {kind:'home'|'room', destroy(), ...}
export const setCurrent = v => { current = v; };
