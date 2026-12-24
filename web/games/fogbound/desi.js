// Desi Tadka look for Fogbound: "Andaman", a monsoon night among the Andaman islands. Same map, rules and numbers;
// ../reword.js rewords the English board into Hinglish (Roman script, Hindi sentence flow; see docs/WORDS.md).
// A smuggler's dinghy runs between the islands; the Coast Guard hunts it. Places are real islands, jetties and bays
// of the Andaman and Nicobar Islands; every story is true. Words: baari = a turn, chaal = a move, smuggler,
// Coast Guard = the patrol, naav = a boat, jetty = a harbour, raasta = a lane, dhundh = the fog,
// full speed = a fast sail, maal utaaro = land cargo. The smuggler's lines speak of "smuggler ki naav" so no
// sentence has to guess whether the player is a man or a woman.
import { NAMES, SAIL, FAST_SAILS, DROPS_TO_WIN, NIGHT_LENGTH } from './engine.js?v=my18135g';
import { PROLOGUE, ROLE_LORE, ISLE_LORE } from './lore.js?v=my18135g';

// Same order as NAMES in engine.js. Jetties (harbours): 0, 3, 6, 13, 19, 26, 29, 32. Coast Guard posts: 9, 15, 16, 22.
const ISLES = [
  ['Sri Vijaya Puram', 'Islands ki capital, 2024 tak naam tha Port Blair. Harbour ke upar Cellular Jail khadi hai, 1906 mein bani, jahan freedom fighters ko Kaala Paani ki saza mili.'],
  ['Chatham Island', 'Capital se bas ek pul door. Chatham ki saw mill 1883 mein khuli aur Asia ki sabse purani mills mein se hai. Iski aariyan aaj bhi din bhar chalti hain.'],
  ['Viper Island', 'Naam Viper naam ke jahaz se pada. Angrezon ne islands ki pehli jail yahin banaayi, aur uska phaansi ghar aaj bhi pedon ke beech khada hai.'],
  ['Swaraj Dweep', 'Pehle naam tha Havelock. 2004 mein Time magazine ne iske Radhanagar beach ko Asia ka best beach kaha. Andhera hone tak jetty pe ferry ki bheed rehti hai.'],
  ['Shaheed Dweep', 'Pehle naam tha Neil Island. Bhaata ho toh paidal ek natural rock bridge tak jaa sakte ho, jise samundar ne coral kaat ke banaaya hai.'],
  ['Ross Island', 'Angrezon ka headquarter, 1941 ke bhookamp aur Japanese kabze tak. 2018 mein naam hua Netaji Subhas Chandra Bose Dweep. Ab toote ballroom aur church mein hiran aur mor ghoomte hain.'],
  ['Mayabunder', 'North Andaman ka jetty town. 1920s mein Angrez Burma se Karen parivaaron ko yahan laaye, aur unka gaon aaj bhi apna church aur apni bhasha sambhaale hue hai.'],
  ['Baratang', 'Yahan naav mangrove ki khaadiyon se hote hue limestone caves tak jaati hai, aur jungle mein ek chhota sa mud volcano bulbule chhodta hai.'],
  ['Long Island', 'Jungle wala shaant island. Doosri taraf Lalaji Bay hai, jahan sirf naav se ya lambi paidal yatra se pahunch sakte ho.'],
  ['Rangat', 'Dhani Nallah mein mangroves ke beech ek lamba boardwalk hai, aur paas ki Cuthbert Bay pe kachhue ande dete hain. Coast Guard ki ek naav yahin rehti hai.'],
  ['Saddle Peak', '732 metre, Andaman ki sabse oonchi choti. Iski jungle wali dhalaan seedhe samundar mein utarti hai.'],
  ['Smith Island', 'Door north mein, Diglipur ke paas. Bhaate mein ek sandbar ubharta hai jo ise padosi Ross Island se jod deta hai, jo ek aur Ross Island hai.'],
  ['Interview Island', 'Wildlife sanctuary, jahan jungli haathi ghoomte hain. Yeh un kaam wale haathiyon ki aulaad hain jo ek logging company band hone pe peeche chhoot gaye.'],
  ['Hut Bay', 'Little Andaman ki jetty, jahan capital se aane wali har ferry lagti hai. Peeche jungle mein White Surf aur Whisper Wave naam ke jharne hain.'],
  ['Rutland Island', 'Shaant khaadiyan, saamne Macpherson Strait. Raat ko yahan kam hi naav rukti hai.'],
  ['Wandoor', 'Mahatma Gandhi Marine National Park ka headquarter, 1983 mein reefs bachaane ke liye bana. Coast Guard yahin se park ke raaston pe nazar rakhta hai.'],
  ['Jolly Buoy', 'Marine park ka island jahan plastic ban hai, aur glass-bottom boats coral ke upar tairti hain. Paas mein hamesha ek patrol boat rehti hai.'],
  ['Red Skin Island', 'Marine park ka ek aur island, chaaron taraf coral aur saaf paani.'],
  ['Cinque Island', 'Door south mein do sune islands, beech mein sandbar se jude hue.'],
  ['Aerial Bay', 'Door north mein Diglipur ki jetty, jahan se Ross aur Smith islands ki naav jaati hai. Raat ko dinghies koi nahi ginta.'],
  ['Narcondam', 'Akela jwalamukhi island, aur poori duniya mein Narcondam hornbill ka iklauta ghar.'],
  ['Barren Island', 'India ka iklauta pakka active volcano. Aaj bhi beech-beech mein dhuaan aur raakh chhodta hai.'],
  ['Chidiya Tapu', 'South Andaman ka aakhri kona, pakshiyon aur sunset dekhne waalon se bhara. Coast Guard yahin se strait pe nazar rakhta hai.'],
  ['Mount Harriet', '2021 mein naam hua Mount Manipur, un Manipuri qaidiyon ki yaad mein jinhe 1891 mein yahan bheja gaya. Kehte hain purane ₹20 ke note pe North Bay ka yahi nazaara hai.'],
  ['North Bay', 'Iska laal-safed lighthouse harbour ke muhaane pe khada hai, aur snorkelling wale coral dekhne aate hain.'],
  ['Corbyn\'s Cove', 'Capital ke paas nariyal ke pedon wala beach. Chattaanon mein aaj bhi Second World War ke Japanese bunkers hain.'],
  ['Bambooflat', 'Harbour ke us paar, capital ke saamne ki ferry jetty. Din bhar naav aati-jaati rehti hai.'],
  ['Middle Button', 'Teen chhote Button islands mein se ek, aur har ek apne aap mein national park hai.'],
  ['South Button', 'India ke sabse chhote national parks mein se ek, bas kuch hectare chattaan aur jungle.'],
  ['Kadamtala', 'Middle Andaman ki jetty, jahan khaadi samundar se milti hai. Har jwaar ke saath maal aata-jaata hai.'],
  ['Parrot Island', 'Har shaam hazaaron tote iske mangroves mein basera karne aate hain, aur aasmaan shor se bhar jaata hai.'],
  ['Tarmugli', 'Marine park ka island, shaant beach, aur kinare ke paas hi gehra paani.'],
  ['Campbell Bay', 'Sabse door ki jetty, Great Nicobar pe. India ke sabse dakshini kone Indira Point ke paas 2004 ki tsunami mein zameen dhans gayi aur samundar lighthouse tak aa pahuncha.'],
];

const BOARD = [ // whole text nodes
  ['The night', 'Raat'], ['· tap any island for its story', '· koi bhi island dabao, kahaani padho'], ["Ship's log", 'Raat ki logbook'],
  ['Archipelago map', 'Andaman ka naksha'], ['You', 'Tum'], ['The smuggler', 'Smuggler'], ['The Harbour Patrol', 'Coast Guard'],
  ['Night falls over the islands.', 'Islands pe raat utar aayi.'], ['is the smuggler, hidden in the fog.', 'smuggler hai. Uski naav dhundh mein chhupi hai.'],
  ['Cargo landed at', 'Maal utra:'], ['! The smuggler was seen there.', '! Smuggler ki naav wahin dikhi.'],
  ['! The smuggler was seen there after a fast sail.', '! Full speed ke baad smuggler ki naav wahin dikhi.'],
  ['The last cargo is ashore. The smuggler wins!', 'Aakhri maal bhi utar gaya. Smuggler ki jeet!'],
  ['The patrol caught the smuggler at', 'Coast Guard ne smuggler ko pakad liya:'], ['The smuggler is boxed in at', 'Smuggler ki naav ghir gayi:'],
  ['. The patrol wins!', '. Coast Guard ki jeet!'], ['You win', 'Tum jeet gaye!'], ['You lose', 'Is baar haar gaye'],
  ['The smuggler wins', 'Smuggler ki jeet'], ['The patrol wins', 'Coast Guard ki jeet'],
  ['Sending your move…', 'Tumhari chaal ja rahi hai…'], ['Sending…', 'Ja raha hai…'], ['One moment.', 'Bas ek second.'],
  ['Your move, smuggler', 'Tumhari baari, smuggler'], ['Land cargo here. Everyone will see where you are.', 'Yahan maal utaaro. Sabko pata chal jaayega tum kahaan ho.'],
  ['Choose an island', 'Island chuno'], ['Sail and land cargo', 'Chalo, maal utaaro'], ['Sail', 'Chalo'], ['Reset', 'Hatao'],
  ['Your patrol', 'Coast Guard, tumhari baari'], ['Tap where your boat goes, or tap its own island to hold position.', 'Dabao naav kahaan jaaye. Uska apna island dabao toh wahin rukegi.'],
  ['Move boats', 'Naav chalao'], ['Move boat', 'Naav chalao'], ['Stay out of reach of the boats.', 'Coast Guard ki naav se door raho.'],
  ['The smuggler is moving in secret.', 'Smuggler ki naav chupke se chal rahi hai.'], ['You are watching this game.', 'Tum yeh game dekh rahe ho.'],
  ['They seem to be offline. The game waits for them to come back.', 'Lagta hai unka net chala gaya. Wapas aane tak game ruka hai.'],
  ['Their move appears as soon as they make it.', 'Unki chaal aate hi yahan dikhegi.'],
  ['You are the', 'Tum ho'], ['You crew the', 'Tum ho'], ['Your story', 'Tumhari kahaani'], ['Smuggler', 'Smuggler'], ['Patrol', 'Coast Guard'],
  ['Move', 'Chaal'], ['Cargo landed', 'Maal utra'], ['Fast sails', 'Full speed'], ['Could be on', 'Shayad yahan'],
  ['Harbour: cargo has already landed here.', 'Jetty: yahan maal utar chuka hai.'], ['Harbour: the smuggler can land cargo here.', 'Jetty: yahan maal utar sakta hai.'],
  ['No harbour, so no cargo can land here.', 'Jetty nahi, toh yahan maal nahi utar sakta.'], ['The smuggler could be here.', 'Smuggler ki naav yahan ho sakti hai.'],
  ['See results', 'Result dekho'], ['Rematch', 'Ek aur baazi'], ['Close', 'Band karo'], ['Bot', 'Bot'], ['Offline', 'Offline'],
  // engine error messages without numbers
  ['The night is over.', 'Raat khatam ho chuki hai.'], ['Choose where to sail.', 'Chuno kahaan jaana hai.'], ['You have no fast sails left.', 'Full speed ab baaki nahi.'],
  ['You can only land cargo at a harbour that has not been used.', 'Maal sirf aisi jetty pe utrega jahan pehle nahi utra.'],
  ['Choose where each of your boats goes.', 'Har naav ke liye chuno kahaan jaaye.'], ['Give a destination for each of your boats.', 'Har naav ke liye chuno kahaan jaaye.'],
  ['Each boat moves one lane or stays put.', 'Har naav ek raasta chalti hai, ya wahin rukti hai.'],
  ['Two boats cannot share an island.', 'Ek island pe do naav nahi ruk sakti.'], ['Unknown move.', 'Yeh chaal nahi chalegi.'],
  ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'],
];

export const DESI = {
  title: 'Andaman',
  wordmark: 'अंडमान',
  rules: `<details class="rules" data-keep><summary>Andaman kaise khelte hain</summary><ul>
  <li>Ek player <b>smuggler</b> hai. Baaki sab milke <b>Coast Guard</b> ki chaar naav chalaate hain, naav sabmein baanti hui.</li>
  <li><b>Smuggler:</b> har baari max ${SAIL} raaste chalo, Coast Guard ki naav ke beech se kabhi nahi. Raat mein do baar <b>full speed</b> pe ${SAIL + 1} raaste. ${DROPS_TO_WIN} alag jetty (⚓ anchor wali) pe maal utaara, toh jeet. Par maal utaarte hi sabko pata chal jaata hai tum kahaan ho.</li>
  <li><b>Coast Guard:</b> apni baari mein har naav ek raasta chalao, ya wahin rehne do. Smuggler ke island pe pahunche, toh pakad liya. Smuggler ke paas jaane ki jagah nahi bachi, toh naav ghir gayi.</li>
  <li>Coast Guard ki naav chalne ke baad agar smuggler ek raasta door hai, toh us naav ko <b>chappu ki awaaz</b> sunti hai.</li>
  <li>Dhundh wale islands mein se kisi pe bhi smuggler ki naav ho sakti hai. Jo dikha aur suna, usi se hisaab.</li>
  <li>Smuggler ki ${NIGHT_LENGTH} chaalon mein kaam poora nahi hua, toh subah ho jaati hai aur Coast Guard jeet jaata hai.</li></ul></details>`,
  exact: [
    [PROLOGUE, 'Bay of Bengal mein Andaman ke saikdon islands bikhre pade hain, monsoon ki baarish ke neeche. Indian Coast Guard 1978 se in paaniyon pe nazar rakhta aaya hai, aur koi na koi hamesha bachke nikalne ki koshish karta hai. Aaj raat ek smuggler paani pe hai, aur subah se pehle maal utaarna hai.'],
    ...ISLE_LORE.map((t, i) => [t, ISLES[i][1]]),
    [ROLE_LORE.smuggler, 'Tum smuggler ho. Monsoon ki baarish mein bina light ke dinghy chalaate ho. Har jetty pe koi na koi tumhare maal ka intezaar kar raha hai, par maal utaarte hi poore Coast Guard ko pata chal jaayega ki tum kahaan ho.'],
    [ROLE_LORE.patrol, 'Coast Guard do-do naav ki jodi mein chalta hai, aur dekhne se zyada sunta hai. Itni tez baarish mein engine ya chappu ki awaaz kisi bhi searchlight se door tak jaati hai.'],
    ...BOARD,
  ],
  patterns: [
    ['^boat (\\d+)\\. Catch the smuggler \\((.+)\\)\\.$', 'naav $1. Smuggler ($2) ko pakdo.'],
    ['^(.+) \\(you\\)$', '$1 (tum)'],
    // screen-reader labels on the map
    [', harbour, cargo landed', ', jetty, maal utar chuka'],
    [', harbour', ', jetty'],
    [', the smuggler could be here', ', smuggler ki naav yahan ho sakti hai'],
    // engine error messages and suggested moves (shown outside the board)
    ['^Sail up to (\\d+) lanes to an island without a patrol boat, never passing a boat\\.$', 'Max $1 raaste chalo, aise island tak jahan Coast Guard ki naav na ho, aur raaste mein koi naav na pade.'],
    ['^Fast sail to (.+) and land cargo$', 'Full speed se $1 jaao aur maal utaaro'],
    ['^Sail to (.+) and land cargo$', '$1 jaao aur maal utaaro'],
    ['^Fast sail to ([^.]+)$', 'Full speed se $1 jaao'],
    ['^Sail to ([^.]+)$', '$1 jaao'],
    ['[Bb]oat (\\d+) holds', 'Naav $1 wahin'],
    ['[Bb]oat (\\d+) to ([^,]+)', 'Naav $1 → $2'],
    // log lines
    ['^The smuggler slipped through the fog on a fast sail\\. \\(Move (\\d+)\\)$', 'Full speed pe smuggler ki naav dhundh mein gum ho gayi. (Chaal $1)'],
    ['^The smuggler slipped through the fog\\. \\(Move (\\d+)\\)$', 'Smuggler ki naav dhundh mein chupke se nikal gayi. (Chaal $1)'],
    ['^moved their boats?\\. ', 'ne naav chalaayi. '],
    ['^moved their boats?\\.$', 'ne naav chalaayi.'],
    ['Boat (.+?) heard oars nearby!', 'Naav $1 ne paas mein chappu ki awaaz suni!'],
    ['No oars heard\\.', 'Koi awaaz nahi.'],
    ['^passed\\.$', 'ne baari skip ki.'],
    ['^Dawn breaks over (.+)\\. The patrol wins!$', '$1 pe subah ho gayi. Coast Guard ki jeet!'],
    // status, end of game
    ['^(.+) landed (\\d+) cargoes\\.', '$1 ne $2 jetty pe maal utaar diya.'],
    ['^The patrol caught (.+?)\\.', 'Coast Guard ne $1 ko pakad liya.'],
    ['^(.+) was trapped\\.', '$1 ki naav ghir gayi.'],
    ['^Dawn broke before (.+) landed (\\d+) cargoes\\.', '$1 ke $2 jetty pe maal utaarne se pehle hi subah ho gayi.'],
    [" The dotted line shows the smuggler's route\\.", ' Bindiyon wali line smuggler ka raasta hai.'],
    ['^Tap a glowing island to sail there \\(up to (\\d+) lanes\\)\\. Harbours with an anchor take your cargo\\.$', 'Chamakta island dabao aur wahan chalo (max $1 raaste). Anchor wali jetty pe maal utar sakta hai.'],
    ['^Sail to (.+)\\.$', '$1 ki taraf chalo.'],
    ['^Fast sail · (\\d+) left$', 'Full speed · $1 baaki'],
    ['^Pick a boat, then tap where it goes \\(or tap its own island to hold\\)\\. Boat (\\d+) is selected\\.$', 'Naav chuno, phir dabao kahaan jaaye (wahin rokna ho toh uska apna island dabao). Abhi naav $1 chuni hai.'],
    ['^Boat (\\d+): hold$', 'Naav $1: wahin'],
    ['^Boat (\\d+): to (.+)$', 'Naav $1 → $2'],
    ['^(.+) is slipping through the fog…$', '$1 ki naav dhundh mein sarak rahi hai…'],
    ['^(.+) is steering the patrol…$', '$1 Coast Guard ki naav chala raha hai…'],
    ['^The smuggler could be on 1 island\\.$', 'Smuggler ki naav ab sirf ek island pe ho sakti hai.'],
    ['^The smuggler could be on (\\d+) islands?\\.$', 'Smuggler ki naav $1 island mein se kisi pe bhi ho sakti hai.'],
    ["^(.+)'s turn$", '$1 ki baari'],
    ['^\\. Land (\\d+) cargoes before dawn without being caught\\.$', '. Subah se pehle, bina pakde gaye, $1 jetty pe maal utaaro.'],
    ['^\\. Catch the smuggler \\((.+)\\)\\.$', '. Smuggler ($1) ko pakdo.'],
    ['^boat (\\d+)$', 'naav $1'],
    ['^Your boat (\\d+)$', 'Tumhari naav $1'],
    ['^Patrol boat (\\d+)$', 'Coast Guard naav $1'],
    ['^Patrol boat (.+) is here\\.$', 'Coast Guard naav $1 yahan hai.'],
    ['^islands?$', 'island'],
    ['^Landed at: (.+)\\.$', 'Maal utra: $1.'],
    ['^\\(you\\)$', '(tum)'],
    // results
    ['^(\\d+) of (\\d+) cargoes landed in (\\d+) moves\\.$', '$3 chaal mein $2 mein se $1 jetty pe maal utra.'],
    ['^Smuggler · won$', 'Smuggler · jeete'], ['^Smuggler · lost$', 'Smuggler · haare'],
    ['^Patrol · won$', 'Coast Guard · jeete'], ['^Patrol · lost$', 'Coast Guard · haare'],
    [' and ', ' aur '],
  ],
  words: [
    ['Fogbound', 'Andaman'], ['Harbour Patrol', 'Coast Guard'], ['patrol', 'Coast Guard'], ['Patrol', 'Coast Guard'],
    ['Harbours', 'Jetty'], ['harbours', 'jetty'], ['Harbour', 'Jetty'], ['harbour', 'jetty'],
    ['boats', 'naav'], ['boat', 'naav'], ['Boat', 'Naav'], ['fog', 'dhundh'], ['Fog', 'Dhundh'],
    ...NAMES.map((n, i) => [n, ISLES[i][0]]),
  ],
};

/** How to play slides in Hinglish, same order as `slides` in howto.js. */
export const SLIDES_DESI = [
  {
    title: 'Chor-police, paani pe',
    text: 'Ek player <b>smuggler</b> hai, dhundh mein chhupa. Baaki sab milke <b>Coast Guard</b> ki chaar naav chalaate hain. Smuggler ko maal utaarna hai; Coast Guard ko smuggler pakadna hai.',
  },
  {
    title: 'Island, raaste aur jetty',
    text: 'Islands samundari raaston se jude hain (bindiyon wali lines). Jis island pe <b>anchor</b> bana hai, woh jetty hai: wahan maal utar sakta hai.',
  },
  {
    title: 'Chupke-chupke chaal',
    text: `Har baari smuggler ki naav max <b>${SAIL} raaste</b> chalti hai, Coast Guard ki naav ke beech se kabhi nahi. Poore game mein ${FAST_SAILS === 2 ? 'do' : FAST_SAILS} baar <b>full speed</b> pe ${SAIL + 1} raaste. Naav kahaan hai, yeh sirf smuggler ko pata hai.`,
  },
  {
    title: `${DROPS_TO_WIN} jetty, phir jeet`,
    text: `Khuli jetty pe pahuncho aur maal utaaro. <b>${DROPS_TO_WIN} alag jetty</b> pe maal utra, toh smuggler ki jeet. Par maal utaarte hi sabko pata chal jaata hai tum kahaan ho.`,
  },
  {
    title: 'Coast Guard gherta hai',
    text: 'Coast Guard ki baari mein apni har naav <b>ek raasta</b> chalao, ya wahin rehne do. Smuggler ke island pe pahunche toh <b>pakad liya</b>. Smuggler ke paas jaane ki jagah nahi bachi, toh naav ghir gayi.',
  },
  {
    title: 'Dhundh aur awaaz',
    text: 'Jahan-jahan smuggler ki naav ho sakti hai, woh islands <b>halki dhundh</b> mein dikhte hain. Coast Guard ki naav chalne ke baad agar smuggler ek raasta door hai, toh naav ko <b>chappu ki awaaz</b> sunti hai, aur dhundh simat jaati hai.',
  },
  {
    title: 'Subah se race',
    text: `Raat chalti hai smuggler ki <b>${NIGHT_LENGTH} chaalon</b> tak. Maal utarne se pehle subah ho gayi, toh Coast Guard ki jeet.`,
  },
];

/** Captions in the slide pictures. */
export const CAPS_DESI = {
  'Smuggler': 'Smuggler',
  'Harbour': 'Jetty',
  'from': 'yahan se',
  '2 lanes': '2 raaste',
  'landed': 'utra',
  'Caught!': 'Pakad liya!',
  'Oars heard!': 'Chappu ki awaaz!',
  [`12 of ${NIGHT_LENGTH} moves gone`]: `${NIGHT_LENGTH} mein se 12 chaal gayi`,
  'Dawn: Patrol wins': 'Subah: Coast Guard ki jeet',
};
