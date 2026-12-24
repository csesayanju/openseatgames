// Desi Tadka look for Emberdeep: "Golconda", the diamond pits of the Krishna valley. Same rules and cards; names,
// stories and colours change (see view.js), and ../reword.js rewords the rest of the English board into Hinglish
// (Roman script, Hindi sentence flow; see docs/WORDS.md). Stories are true history, told simply.
// Words: baari = a turn, chaal = a move, khadaan = the cave (the deck), khudaai = a dig, patta = a card,
// ratan = gems, tokri = the cart, daraar = a crack, balli = timber, lalten = a lantern, dhasaan = a cave-in,
// tokri upar = haul out, jama = banked, jhaanko = peek, gehri tah = the deep seam.
import { GOAL, CAVE_IN, DEEP, DEEP_BONUS, LANTERNS, TIMBER } from './engine.js?v=my17s681';

/** Whole texts (trimmed text nodes, aria-labels and the server's error messages). */
const EXACT = [
  // headings, labels and buttons
  ['· tap a card for its story', '· patta dabao, kahaani padho'], ['Face-down card', 'Ulta patta'],
  ['next', 'agla'], ['peeked', 'dekh liya'], ['Dig', 'Khodo'], ['Haul out', 'Tokri upar'], ['Haul out!', 'Tokri upar karo!'],
  ['Next card:', 'Agla patta:'], ['Last round', 'Last round'], ['Last round.', 'Last round!'], ["You've banked", 'Tumhara jama'],
  ['See results', 'Result dekho'], ['Rematch', 'Ek aur baazi'], ['Close', 'Band karo'], ['You', 'Tum'], ['Bot', 'Bot'], ['Offline', 'Offline'],
  // status
  ['Start a rematch with the same players, or close the table.', 'Wahi players, ek aur baazi? Ya table band karo.'],
  ['Waiting for the host to start a rematch.', 'Host ke rematch shuru karne ka intezaar.'],
  ['Sending…', 'Ja raha hai…'], ['One moment.', 'Bas ek second.'], ['Your turn to dig', 'Tumhari baari, khodo'], ['Flip your first card.', 'Pehla patta palto.'],
  ['You are watching this game.', 'Tum yeh game dekh rahe ho.'],
  ['They seem to be offline. The game waits for them to come back.', 'Lagta hai unka net chala gaya. Wapas aane tak game ruka hai.'],
  // log lines (the part after the bold name)
  ['digs first.', 'ki baari pehle.'], ['passed.', 'ne baari skip ki.'],
  ['shored up the pit with a balli.', 'ne balli laga ke khadaan sambhaal li.'],
  // error messages from the server
  ['The mine has closed.', 'Khadaan band ho chuki hai.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalegi.'],
  ['Your lantern is out of oil.', 'Lalten mein tel khatam.'], ['You can already see the next card.', 'Agla patta toh dikh hi raha hai.'],
  ['Dig at least once before hauling out.', 'Tokri upar karne se pehle kam se kam ek baar khodo.'],
  // suggested moves without numbers
  ['Dig on (the next card caves the tunnel in!)', 'Aur khodo (agle patte pe dhasaan!)'], ['Dig on (the next card is safe)', 'Aur khodo (agla patta safe)'],
];

const PATTERNS = [
  // cards, meters and screen-reader labels
  ['^(.+), worth (\\d+) plus (\\d+)$', '$1, keemat $2 + $3'],
  ['^(.+), worth (\\d+)$', '$1, keemat $2'],
  ['^(.+), removes (\\d+) cracks$', '$1, $2 daraarein bharti hai'],
  ['^(\\d+) of (\\d+) cracks$', '$2 mein se $1 daraarein'],
  ['^1 crack$', '1 daraar'],
  ['^(\\d+) cracks$', '$1 daraarein'],
  ['^(\\d+) lanterns left$', '$1 lalten baaki'],
  // tunnel and cave
  ['^Your dig · 1 card$', 'Tumhari khudaai · 1 patta'],
  ['^Your dig · (\\d+) cards$', 'Tumhari khudaai · $1 patte'],
  ["^(.+)'s dig · 1 card$", '$1 ki khudaai · 1 patta'],
  ["^(.+)'s dig · (\\d+) cards$", '$1 ki khudaai · $2 patte'],
  ['^Left in (.+?) · 1 card$', 'Khadaan mein baaki · 1 patta'],
  ['^Left in (.+?) · (\\d+) cards$', 'Khadaan mein baaki · $2 patte'],
  ['^Left in (.+)$', 'Khadaan mein baaki'],
  ['^(.+): from card (\\d+) on, gems are worth \\+(\\d+)\\.$', '$1: patta $2 se har ratan +$3.'],
  ["^You're in the (.+): every gem is worth \\+(\\d+)\\.$", 'Ab tum $1 mein ho: har ratan +$2.'],
  ['^Haul out · bank (\\d+)$', 'Tokri upar · $1 jama'],
  ['^Peek \\((\\d+) left\\)$', 'Jhaanko ($1 baaki)'],
  ['^Your (.+) shows the next card means a (.+)\\.$', 'Lalten ki roshni mein dikha: agle patte pe dhasaan!'],
  ['^Your (.+) shows the next card is safe\\.$', 'Lalten ki roshni mein dikha: agla patta safe hai.'],
  ['^chance of a (.+)\\.$', '$1 ka chance.'],
  ['^Odds for you on the next card:$', 'Agle patte pe tumhara risk:'],
  ['^Odds for (.+) on the next card:$', 'Agle patte pe $1 ka risk:'],
  ['^(.+), about \\+([\\d.]+) gems\\.$', '$1, lagbhag +$2 ratan.'],
  // status and players
  ['^(.+) is digging…$', '$1 ki khudaai chal rahi hai…'],
  ['^(.+) is digging$', '$1 ki khudaai chal rahi hai'],
  ['^Round (\\d+)\\.$', 'Round $1.'],
  ['^Dig deeper, haul out to bank your (.+), or peek with your (.+)\\.$', 'Aur gehra khodo, $1 upar karke jama karo, ya $2 se jhaanko.'],
  ['^Watch their (.+), and hope for a (.+)\\.$', 'Unki $1 pe nazar rakho, aur dua karo ki $2 ho jaaye.'],
  ['^(.+) · first to (\\d+)$', '$1 · $2 ki race'],
  ['^best haul (\\d+)$', 'best tokri $1'],
  // results
  ['^(.+) wins$', '$1 ki jeet'],
  ['^Gems banked after (\\d+) rounds?\\.$', '$1 round ke baad kiske kitne ratan jama.'],
  ['^(\\d+) gems · best haul (\\d+)$', '$1 ratan · best tokri $2'],
  // log lines (the part after the bold name)
  ['^found (.+) \\((\\d+) \\+(\\d+) deep\\)\\.$', 'ko $1 mila ($2, gehraai ka +$3).'],
  ['^found (.+) \\((\\d+)\\)\\.$', 'ko $1 mila ($2).'],
  ['^hit (\\d+) cracks: (\\d+) of (\\d+)\\.$', 'ko $1 daraarein mili: ab $2/$3.'],
  ['^hit a crack: (\\d+) of (\\d+)\\.$', 'ko ek daraar mili: ab $1/$2.'],
  ['^lit a (.+) to peek at the next card\\.$', 'ne $1 jalaake agle patte mein jhaanka.'],
  ['^hauled out 1 card and banked$', 'ne 1 patte ki tokri upar kheenchi, jama kiye'],
  ['^hauled out (\\d+) cards and banked$', 'ne $1 patton ki tokri upar kheenchi, jama kiye'],
  ['^\\(now (\\d+)\\)\\.$', '(ab kul $1).'],
  ['^lost an empty (.+)\\.$', 'ka kuch nahi gaya, $1 khaali thi.'],
  ['^lost a (.+) worth (\\d+)\\.$', 'ki $1 gayi, $2 ke ratan samet.'],
  ['^(.+) ran dry, so the spoil heap was shuffled back in \\((\\d+) cards\\)\\.$', '$1 khaali ho gayi, toh mitti ka dher phir se feta gaya ($2 patte).'],
  ['^reached (\\d+)! The round is finished, then the (?:mine closes|pits close)\\.$', 'ne $1 chhoo liya! Yeh round poora hote hi khadaan band.'],
  // suggested moves
  ['^Haul out and bank (\\d+) \\(total (\\d+)\\)$', 'Tokri upar karo, $1 jama (kul $2)'],
  ['^Light your lantern and peek at the next card \\((\\d+) left\\)$', 'Lalten jalaao, agle patte mein jhaanko ($1 baaki)'],
  ['^Dig on \\(the next card is safe: \\+(\\d+)\\)$', 'Aur khodo (agla patta safe: +$1)'],
  ['^Dig on \\((\\d+)% chance of a cave-in, gems \\+(\\d+)\\)$', 'Aur khodo ($1% dhasaan ka chance, ratan +$2)'],
  ['^Dig on \\((\\d+)% chance of a cave-in\\)$', 'Aur khodo ($1% dhasaan ka chance)'],
];

export const DESI = {
  // the look's words (every key of view.js CLASSIC)
  title: 'Golconda',
  gem: { 1: 'Sphatik', 2: 'Pukhraj', 3: 'Panna', 4: 'Neelam', 5: 'Heera' },
  crack: 'Daraar', cracks: 'Daraar', timber: 'Balli', lantern: 'Lalten',
  tunnel: 'Gaddha', tunnelOf: 'khudaai', cave: 'khadaan', cart: 'tokri', inCart: 'tokri mein',
  caveIn: 'Mitti dhans gayi!', caveIns: ['dhasaan', 'dhasaan'], miners: 'Khudaai wale', log: 'Khadaan diary',
  open: 'Kollur ki khadaan khul gayi.', closed: 'Suraj dhala: khadaan band.', closedTitle: 'Khadaan band',
  most: 'ne sabse zyada ratan nikaale', mostYou: 'Sabse zyada ratan tumne nikaale!', deep: 'Gehri tah',
  prologue: 'Sainkdon saal tak duniya ki sabse ameer heere ki khadaanein Krishna nadi ke kinare bajri mein khodi gayin, aur heere Golconda qile ke neeche ke bazaaron mein bikte the. Lagbhag 1645 mein French yatri Tavernier Kollur ki khadaan dekhne aaya aur likha ki wahan dasiyon hazaar log kaam karte the. Telugu khudaai wale heere ko vajram kehte the. Har baari tum tokri aur lalten leke gaddhe mein utarte ho. Gehra khodo, par nadi ka kinara ek hadd tak hi deta hai, phir khisak jaata hai.',
  lore: {
    g1: ['Sphatik', 'Sphatik saaf pathar-crystal ka Sanskrit naam hai, ek tarah ka quartz. Poore India mein isse japmala ke daane aur chhoti moortiyan banti hain.', 'Keemat 1.'],
    g2: ['Pukhraj', 'Pukhraj peela sapphire hai. Navratna, yaani nau ratnon wale gehne mein, yeh Brihaspati, yaani Jupiter, ka ratan hai.', 'Keemat 2.'],
    g3: ['Panna', 'Panna emerald hai. Jaipur sadiyon se duniya ke bade emerald-cutting shehron mein hai, aur Mughal badshah duaaon aur phoolon se tarashe panne pehente the.', 'Keemat 3.'],
    g4: ['Neelam', 'Neelam neela sapphire hai. Lagbhag 1881 mein Kashmir ki Padar ghaati mein ek landslide se halke neele neelam nikle, jo aaj bhi duniya ke sabse keemti neelamon mein gine jaate hain.', 'Keemat 4.'],
    g5: ['Heera', 'Golconda ke heere lagbhag poori tarah saaf hone ke liye famous the. Maana jaata hai ki Koh-i-Noor, Hope diamond aur gulaabi Darya-i-Noor, teeno inhi khadaanon se nikle.', 'Keemat 5, aur poori khadaan mein sirf do.'],
    crack: ['Daraar', 'Golconda ke heere nadi ki purani bajri mein the, jo khule gaddhon se khodi jaati thi. Baarish ka mausam gaddhe ki deewar naram kar deta tha, isliye khudaai wale kinare ki har daraar pe nazar rakhte the.', 'Ek khudaai mein chaar daraarein, aur khadaan dhans jaati hai.'],
    timber: ['Balli', 'Balli lakdi ka khamba hai (baans alag cheez hai). Halki, mazboot aur sasti, isliye aaj bhi poore India mein scaffolding aur gaddhon ki deewarein balliyon pe tiki hain.', 'Khadaan sambhaalti hai, 2 daraarein bhar deti hai.'],
    lantern: ['Lalten', 'Lalten English ke lantern se hi bana Hindi shabd hai. Bijli se pehle kerosene ki lalten lagbhag har gaon ke ghar aur raat ke bazaar ko roshan karti thi.', 'Agle patte mein jhaanko. Poore game mein 3 baar.'],
  },
  // the rules block, already in Hinglish (data-keep: reword leaves it alone)
  rules: `<details class="rules" data-keep><summary>Golconda kaise khelte hain</summary><ul>
  <li><b>Goal:</b> ${GOAL} ratan jama karne ki race. Kisi ne ${GOAL} chhua toh woh round poora hota hai, taaki sabki baari barabar ho. Phir jiske sabse zyada ratan, jeet uski.</li>
  <li>Apni baari mein <b>khodo</b>: khadaan se agla patta palto. Ratan tumhari tokri mein jaate hain, daraarein judti jaati hain. Balli ${TIMBER} daraarein bhar deti hai.</li>
  <li>Ek khudaai mein <b>${CAVE_IN} daraarein</b> hui toh dhasaan: is baari tokri mein jo tha, sab gaya.</li>
  <li>Pehle patte ke baad kabhi bhi <b>tokri upar</b> karo: ratan jama, baari khatam.</li>
  <li><b>Gehri tah:</b> ek khudaai ke patta ${DEEP} se har ratan ${DEEP_BONUS} zyada ka.</li>
  <li><b>Lalten:</b> poore game mein ${LANTERNS} baar, faisla karne se pehle agle patte mein jhaanko. Sirf tumhe dikhega.</li>
  <li>Khadaan khaali hone tak patte phir se nahi fete jaate, isliye panel mein bilkul sahi dikhta hai kya bacha hai.</li></ul></details>`,
  // rewording of the board's remaining English (see ../reword.js)
  exact: EXACT,
  patterns: PATTERNS,
  words: [
    ['Emberdeep', 'Golconda'], ['Quartz', 'Sphatik'], ['Amber', 'Pukhraj'], ['Jade', 'Panna'], ['Sapphire', 'Neelam'], ['Ruby', 'Heera'],
    ['gems', 'ratan'], ['gem', 'ratan'], ['cards', 'patte'], ['card', 'patta'],
  ],
};

/** How to play slides in Hinglish, in the same order as howto.js build(). */
export const SLIDES_DESI = [
  {
    title: `${GOAL} ratan ki race`,
    text: `Sab ek hi khadaan mein khodte hain. Ratan upar laao, tabhi jama hote hain. Jo pehle <b>${GOAL}</b> jama kare, uska round poora hote hi game khatam, aur jiske sabse zyada ratan, jeet uski.`,
  },
  {
    title: 'Ek-ek patta khodo',
    text: `Apni baari mein khadaan se ek-ek patta palto. <b>Ratan</b> tumhari tokri mein jaate hain, keemat 1 se 5. <b>Daraarein</b> khadaan ko kamzor karti hain. <b>Balli</b> sahaara deti hai aur ${TIMBER} daraarein bhar deti hai.`,
  },
  {
    title: `${CAVE_IN} daraarein, phir dhasaan`,
    text: `Ek khudaai ki saari daraarein judti hain. <b>${CAVE_IN}</b> hui toh khadaan dhans jaati hai: is baari tokri mein jo tha, sab gaya.`,
  },
  {
    title: 'Waqt pe tokri upar',
    text: 'Pehle patte ke baad jab chaho <b>tokri upar</b> karo: tokri jama, aur agla khiladi khodne utarta hai. Laalach ya safety? Poora game isi ka hai.',
  },
  {
    title: 'Lalten se jhaanko',
    text: `Poore game mein ${LANTERNS} baar lalten jalaake agla patta <b>faisle se pehle</b> dekh lo. Sirf tumhe dikhega. Inhe tab ke liye bachaao jab tokri bachaane layak bhari ho.`,
  },
  {
    title: 'Gehri tah',
    text: `Himmat karo: ek khudaai ke <b>patta ${DEEP}</b> se har ratan <b>${DEEP_BONUS} zyada</b> ka.`,
  },
  {
    title: 'Khadaan ka hisaab',
    text: 'Khadaan khaali hone tak patte dobara nahi fete jaate, isliye sabko dikhta hai bilkul kya bacha hai. Agle patte pe dhasaan ka kitna chance hai, board khud bata deta hai.',
  },
];

// Captions inside the Desi slides' pictures (as build('desi') writes them) → Hinglish.
export const CAPS_DESI = {
  [`34 banked + 10 in the ${DESI.cart}, racing to ${GOAL}`]: `34 jama + 10 tokri mein, race ${GOAL} tak`,
  'Gem': 'Ratan', 'Cracks': 'Daraarein',
  [`${DESI.caveIn} Tokri lost`]: `${DESI.caveIn} Tokri gayi`,
  [`${LANTERNS - 1} left`]: `${LANTERNS - 1} baaki`,
  [`Next card: a ${DESI.caveIns[0]}!`]: 'Agle patte pe dhasaan!',
  'Bank it safely': 'Safe jama karo',
  [`Cards ${DEEP} and 6 glow: 3 + ${DEEP_BONUS} and 4 + ${DEEP_BONUS}`]: `Patta ${DEEP} aur 6 chamke: 3 + ${DEEP_BONUS} aur 4 + ${DEEP_BONUS}`,
  '2 cracks so far': 'Ab tak 2 daraarein',
  [`Next card: 12% ${DESI.caveIns[0]}`]: 'Agle patte pe 12% dhasaan',
};
