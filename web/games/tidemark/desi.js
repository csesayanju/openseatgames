// Desi Tadka look for Tidemark: "Kochi Bazaar", the tidal backwater market of Kochi, where boats from all over
// India tie up at the jetties of Mattancherry. Same rules and numbers; ../reword.js rewords the English board into
// Hinglish (Roman script, Hindi sentence flow; see docs/WORDS.md). Every story is true; prices are shown in rupees.
// Words: baari = a turn, chaal = a move, maal = goods, naav = a boat, bhaav = a price, jetty = the pier,
// order = an order, backwaters = the river, mazdoori = working the docks, ₹ = coins. Goods have short real names that
// fit a boat at phone width: Matta (rice), Hapus (Alphonso mango), Meen (Malayalam for fish), Chai, Kanchi (silk).
import { PROLOGUE, GOOD_LORE, ORDER_LORE } from './lore.js?v=my05ilqi';
import { START_COINS, DOCK_PAY, DISCOUNT, HAND, LEFTOVER, setBonus } from './engine.js?v=my05ilqi';

const GOOD = { // classic → [name in sentences, name on labels, where from (replaces "From …"), a true fact]
  rice: ['Matta', 'Matta', 'Palakkad ke dhaan ke kheton se, jise Kerala ka rice bowl kehte hain.', 'Palakkadan Matta laal-bhoora chawal hai, aur iska GI tag hai. Kerala ise ubaal ke khaata hai, fish curry ke saath: subah, dopahar, raat.'],
  mango: ['Hapus', 'Hapus', 'Ratnagiri aur Devgad ke baagon se, Konkan coast ke raaste.', 'Hapus ko duniya Alphonso ke naam se jaanti hai, aur kehte hain yeh naam Portuguese general Afonso de Albuquerque pe pada. Ratnagiri Hapus ka GI tag hai.'],
  fish: ['Meen', 'Meen', 'Vembanad ki kayal se, subah-subah dongi se pakdi hui.', 'Malayalam mein machhli ko meen kehte hain. Kerala ki state fish hai karimeen, yaani pearl spot, aur karimeen pollichathu mein woh kele ke patte mein lapet ke bhooni jaati hai.'],
  tea: ['Chai', 'Chai', 'Munnar ke estates se, Western Ghats ki oonchaai pe.', 'Kabhi ek monorail, aur phir ek chhoti railway, Munnar ki chai pahaadon se neeche laati thi. Phir 1924 ki badi baadh poori line baha le gayi.'],
  silk: ['Kanchi', 'Kanchi', 'Tamil Nadu mein Kanchipuram ke karghon se.', 'Kanchi silk ki saree, yaani Kanjeevaram, ka border aksar alag buna jaata hai, aur body se itna pakka joda jaata hai ki saree phat jaaye par jod na khule.'],
};
const ORDERS = { // classic name → [Desi name, who is buying]
  'Harvest Feast': ['Bihu Uruka', 'Magh Bihu se pehle Uruka ki raat, Assam ke gaon khet ke paas baans ki jhopdiyon mein saath daawat karte hain: machhli, chawal, aur woh bhi bharpoor.'],
  'Temple Offering': ['Vishu Kani', 'Kerala mein Vishu ki subah sabse pehle kani dekhi jaati hai: diye ke saamne sajaaye sunehre phal, unmein aam bhi. Rishtedaaron ki chai uske baad.'],
  "Tailor's Bolt": ['Darzi ka Order', 'Chandni Chowk ka darzi shaadi ki sherwani sil raha hai. Silk aaj hi chahiye, aur kaam chalta rahe isliye ek cutting chai bhi.'],
  "Fisher's Supper": ['Toddy Shop Thali', 'Kerala ki sadak kinare wali toddy shops apni teekhi fish curry aur chawal ke dher ke liye famous hain.'],
  "Monk's Pantry": ['Golden Temple Langar', 'Amritsar ke Golden Temple ka langar roz dasiyon hazaar logon ko free khaana khilaata hai, sab zameen pe saath baithke. Chawal boriyon mein, aur chai din bhar ubalti rehti hai.'],
  'Village Wedding': ['Shaadi ki Daawat', 'Shaadi mein sab thoda-thoda chahiye: shagun ke chawal, aam, machhli, badon ke liye chai, aur dulhan ke liye silk.'],
  "Merchant's Chest": ['Seth ki Tijori', 'Calcutta ja rahe ek Marwari seth ne tin ke trunk mein chai aur ek thaan silk rakha hai, raste mein bechne ke liye.'],
  'River Picnic': ['Kayal pe Picnic', 'Backwaters pe houseboat ka ek din: deck pe tali hui karimeen aur kata hua aam.'],
  "Governor's Banquet": ['Maharaja ki Daawat', 'Mattancherry Palace Portuguese ne banwaaya aur 1555 mein Kochi ke Raja ko de diya. Uske murals aaj bhi hain. Shaahi rasoi ko chahiye sabse badhiya machhli, achhi chai aur silk.'],
  'Lantern Festival': ['Diwali ke Tohfe', 'Diwali pe har rishtedaar ke ghar dabba jaata hai: silk ki saree, achhi chai ka dibba aur aam papad ka packet.'],
  "Sailor's Rations": ['Khalasi ka Rashan', 'Arabian Sea paar karne wale dhow ke khalasiyon, yaani sailors, ke liye chawal aur sookhi machhli.'],
  'Tea Caravan': ['Highway Dhaba', 'Highway ke truck wale dhabe ko balti bhar kadak chai chahiye, aur dopahar ke liye mango lassi.'],
  'Dowry Gift': ['Godh Bharai', 'Godh bharai, yaani baby shower, mein hone wali maa ko silk ki sarees milti hain, aur uski godh phalon se bhari jaati hai.'],
  'Night Kitchen': ['Thattukada', 'Kerala ke thattukada, yaani raat ke street stalls, der raat tak machhli talte hain aur chawal parosate hain.'],
  'Rice Barge': ['Kettuvallam', 'Tourists se bahut pehle Kerala ke kettuvallam chawal dhone wali naav the. Inke takhte coir ki rassi se baandhe jaate the, ek bhi keel nahi.'],
  'Pearl Diver Party': ['Motiyon ki Daawat', 'Sadiyon tak Thoothukudi ke gotakhor Gulf of Mannar se moti nikaalte rahe. Achha season matlab poore gaon ke liye machhli ki daawat.'],
};
const NEWS = {
  'Monsoon floods the paddies': 'Kuttanad mein monsoon ki baadh',
  'A royal wedding is announced': 'Ek big fat shaadi ka elaan',
  'Blight in the upriver orchards': 'Ratnagiri ke baagon pe bemausam ole',
  'Record catch at the reef': 'Fort Kochi ke Chinese nets mein record catch',
  'Tea clippers held up by storms': 'Landslide se Munnar ghat road band',
  'The silk road reopens': 'Kanchipuram ke kargha phir chal pade',
  'Temple festival week': 'Thrissur Pooram ka hafta',
  'Drought in the lowlands': 'Is saal monsoon late hai',
  'Fishing ban for the spawning season': 'Kerala coast pe monsoon trawling ban',
  'Bumper tea harvest': 'Assam mein first flush ki bumper fasal',
  'A merchant fleet drops anchor': 'Willingdon Island pe cargo ships lagi',
  'Mango season peaks': 'Hapus ka season full on',
  'Calm waters, a quiet market': 'Kayal shaant, bazaar thanda',
  'Spice traders buy up the tea': 'Mattancherry ke masala vyapari saari chai le gaye',
};
const from = s => 'From ' + s.charAt(0).toLowerCase() + s.slice(1);
const G = 'rice|mangoes|mango|fish|tea|silk|Rice|Mangoes|Fish|Tea|Silk';

const BOARD = [ // whole text nodes
  ['Pier prices', 'Jetty ka bhaav'], ['· tap a good for its story', '· maal dabao, kahaani padho'], ['The river', 'Backwaters'],
  ['Orders', 'Orders'], ["· tap one to see who's buying", '· dabao, dekho kaun le raha hai'], ['Traders', 'Vyapari'], ['Market log', 'Bazaar diary'],
  ['This round', 'Is round'], ['Next round', 'Agle round'], ['No price change', 'Bhaav wahi'], ['rises next', 'ab badhega'],
  ['Unsold the longest, so it rises first after the next sale', 'Sabse der se nahi bika, isliye agli sale ke baad iska bhaav pehle badhega'],
  ['drifts next', 'ab behegi'], ['The river is empty.', 'Backwaters khaali hain.'], ['← downstream boats are cheaper', '← aage wali naav sasti'],
  ['Buy', 'Kharido'], ['Clear', 'Hatao'], ['Last round', 'Last round'], ['Last round.', 'Last round!'], ['Market closed', 'Bazaar band'],
  ['You made the most coins', 'Sabse zyada kamaai tumhari!'],
  ['Start a rematch with the same players, or close the table.', 'Wahi players, ek aur baazi? Ya table band karo.'],
  ['Waiting for the host to start a rematch.', 'Host ke rematch shuru karne ka intezaar.'],
  ['Sending your move…', 'Tumhari chaal ja rahi hai…'], ['Sending…', 'Ja raha hai…'], ['One moment.', 'Bas ek second.'], ['Your turn', 'Tumhari baari'],
  ['Buy from the river, tap a good in your hand to sell it, tap an order to fill it, or work the docks.', 'Naav se kharido, haath ka maal dabao aur becho, order dabao aur poora karo, ya jetty pe mazdoori karo.'],
  ['You are watching this game.', 'Tum yeh game dekh rahe ho.'],
  ['They seem to be offline. The game waits for them to come back.', 'Lagta hai unka net chala gaya. Wapas aane tak game ruka hai.'],
  ['Their move appears as soon as they make it.', 'Unki chaal aate hi yahan dikhegi.'],
  ['Your purse', 'Tumhara batua'], ['You', 'Tum'], ['Bot', 'Bot'], ['Offline', 'Offline'], ['No goods', 'Haath khaali'],
  ['See results', 'Result dekho'], ['Rematch', 'Ek aur baazi'], ['Fill order', 'Order poora karo'], ['Cancel', 'Rehne do'], ['Close', 'Band karo'],
  ['Pays', 'Milenge'], ['One fewer', 'Ek kam'], ['One more', 'Ek aur'],
  ['The market opens at dawn.', 'Subah hote hi bazaar khul gaya.'], ['goes first.', 'ki baari pehle.'], ['filled', 'ne order poora kiya:'], ['News:', 'Khabar:'],
  ['The river is running dry. This is the last round.', 'Naav khatam hone ko hain. Yeh last round hai!'], ['The market has closed.', 'Bazaar band ho gaya.'],
  ['had no move and passed.', 'ke paas koi chaal nahi thi, baari skip.'],
  // engine error messages without numbers
  ['Pick one boat, or two boats with the same good.', 'Ek naav chuno, ya ek hi maal wali do naav.'],
  ['Two boats must carry the same good.', 'Dono naav mein ek hi maal hona chahiye.'],
  ['Choose a good and how many to sell.', 'Kaunsa maal, kitna bechna hai, chuno.'],
  ['That order is no longer open.', 'Yeh order ab nahi raha.'], ['Unknown move.', 'Yeh chaal nahi chalegi.'],
  ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'],
];

export const DESI = {
  title: 'Kochi Bazaar',
  wordmark: 'कोच्चि बाज़ार',
  rules: `<details class="rules" data-keep><summary>Kochi Bazaar kaise khelte hain</summary><ul>
  <li><b>Goal:</b> game ke end mein sabse zyada ₹. Shuru mein sabke paas ₹${START_COINS}.</li>
  <li>Apni baari mein ek hi kaam: naav se <b>kharido</b>, jetty pe <b>becho</b>, <b>order poora karo</b>, ya <b>jetty pe mazdoori</b> karo (₹${DOCK_PAY}).</li>
  <li><b>Kharido:</b> ek naav, ya ek hi maal wali do naav. Daam = us maal ka jetty bhaav, par aage wali naav pe discount: ₹${DISCOUNT.filter(d => d).join(' aur ₹')} kam (₹1 se kam kabhi nahi). Haath mein max ${HAND} maal.</li>
  <li><b>Becho:</b> ek maal jitna chaho, har piece aaj ke bhaav pe. 3 ya zyada ek saath becho toh bonus: 3 pe +₹${setBonus(3)}, 4 pe +₹${setBonus(4)}, 5+ pe +₹${setBonus(5)}.</li>
  <li><b>Bhaav upar-neeche:</b> jo maal becha, har piece pe uska bhaav ek step girta hai. Baaki maal ka bhaav utna hi badhta hai, sabse pehle uska jo sabse der se nahi bika.</li>
  <li><b>Bazaar ki khabar:</b> har round ki shuruaat mein aati hai aur kuch bhaav hila deti hai. Agli khabar sabko pehle se dikhti hai.</li>
  <li><b>Order poora karo:</b> jo maal maanga hai bilkul wahi do, aur fixed ₹ lo.</li>
  <li>Har round ke end mein aage wali naav beh jaati hai, peeche se nayi aati hai, aur pehli baari ghoomti hai.</li>
  <li>Nayi naav aana band, ya orders khatam? Woh round poora hote hi bazaar band. Bacha hua har maal ₹${LEFTOVER} ka.</li></ul></details>`,
  exact: [
    [PROLOGUE, 'Suraj nariyal ke pedon se upar aaye, usse pehle hi Kochi ki kayal naavon se bhar jaati hai. Kisaan dhaan ke kheton se chappu chalaate aate hain, machhuare bade Chinese nets uthaate hain, aur Mattancherry ke vyapari paani ke us paar se bhaav chillaate hain. Jwaar palatne tak koi ek vyapari subah ka sabse zyada fayda utha chuka hoga.'],
    ...Object.keys(GOOD).flatMap(g => [[from(GOOD_LORE[g][0]), GOOD[g][2]], [GOOD_LORE[g][1], GOOD[g][3]]]),
    ...Object.keys(ORDERS).map(k => [ORDER_LORE[k], ORDERS[k][1]]),
    ...BOARD,
  ],
  patterns: [
    // score lines in the shared results panel
    ['^(\\d+) orders?$', '$1 order'],
    ['^After (\\d+) rounds, counting (\\d+) coin for each unsold good\\.$', '$1 round ke baad kiske paas kitne ₹; bacha hua har maal ₹$2 ka.'],
    ['^Final coins after (\\d+) rounds, including (\\d+) coin for each unsold good\\.$', '$1 round ke baad kiske paas kitne ₹; bacha hua har maal ₹$2 ka.'],
    ['^(\\d+) coins · (\\d+) orders?$', '₹$1 · $2 order'],
    // screen-reader labels
    ['^(\\w+): read its story$', '$1: kahaani padho'],
    ['^(\\w+) sells for (\\d+)$', '$1 ka bhaav ₹$2'],
    [`^(\\d+) (${G}), tap to sell$`, '$1 $2, dabao aur becho'],
    ['^Boat with (\\w+), costs (\\d+), selected$', '$1 ki naav, daam ₹$2, chuni hui'],
    ['^Boat with (\\w+), costs (\\d+)$', '$1 ki naav, daam ₹$2'],
    // engine error messages and suggested moves (shown outside the board)
    ['^You can hold (\\d+) goods\\. Sell or fill an order first\\.$', 'Haath mein max $1 maal. Pehle kuch becho ya order poora karo.'],
    ['^That costs (\\d+) coins and you have (\\d+)\\.$', 'Iska daam ₹$1 hai, tumhare paas ₹$2.'],
    ['^You only have (\\d+) (\\w+)\\.$', 'Tumhare paas sirf $1 $2 hai.'],
    ['^Buy (\\d+) (\\w+) \\(boats? .+?\\) for (\\d+) coins?$', '₹$3 mein $1 $2 kharido'],
    ['^Sell (\\d+) (\\w+) for (\\d+) coins$', '$1 $2 ₹$3 mein becho'],
    ['^Fill (.+) for (\\d+) coins$', 'Order poora karo: $1, ₹$2'],
    ['^Work the docks for (\\d+) coins$', 'Jetty pe mazdoori, ₹$1'],
    // headers and status
    ['^The river · (\\d+) boats upstream$', 'Backwaters · peeche $1 naav aur'],
    ['^Round (\\d+)\\.$', 'Round $1.'],
    ['^Round (\\d+)$', 'Round $1'],
    ['^(.+) made the most coins$', 'Sabse zyada kamaai $1 ki'],
    ['^(.+) is haggling…$', '$1 mol-bhaav kar raha hai…'],
    ["^(.+)'s turn$", '$1 ki baari'],
    ['^(.+) wins$', '$1 ki jeet'],
    ['^Work the docks \\+(\\d+)$', 'Mazdoori +₹$1'],
    ['^Your goods · (\\d+)/(\\d+)$', 'Tumhara maal · $1/$2'],
    ['^(\\d+) goods? in hand$', 'Haath mein $1 maal'],
    ['^(\\d+) orders? filled$', '$1 order poore'],
    ['^(\\d+) more orders to come\\.', '$1 orders aur aane baaki.'],
    [' Outlined orders are ones you can fill now\\.', ' Border wale order abhi poore ho sakte hain.'],
    // buying
    ['^Buy both for (\\d+)$', 'Dono ₹$1 mein lo'],
    ['^Buy for (\\d+)$', '₹$1 mein lo'],
    ['^You can hold (\\d+)\\. Sell something first\\.$', 'Haath mein max $1 maal. Pehle kuch becho.'],
    ['^You have (\\d+) coins\\.$', 'Tumhare paas bas ₹$1 hain.'],
    ['^Tap another (\\w+) boat to buy two\\.$', '$1 ki ek aur naav dabao, dono saath lo.'],
    // selling sheet
    ['^Sell (\\d+)$', '$1 becho'],
    ['^Sell (\\w+)$', '$1 becho'],
    ['^of (\\d+)$', '$1 mein se'],
    ['^: (\\d+) × (\\d+) \\+ (\\d+) bonus for selling (\\d+)\\.$', ': $1 × ₹$2, upar se ₹$3 bonus ($4 ek saath).'],
    ['^: (\\d+) × (\\d+)\\.$', ': $1 × ₹$2.'],
    ['(\\w+) drops to (\\d+)\\.', '$1 girke $2 pe aayega.'],
    [' Sell 3 or more at once for a bonus\\.', ' 3 ya zyada ek saath becho toh bonus.'],
    // orders
    ["^\\. Selling the same goods at today's prices would bring about (\\d+), and orders don't move prices\\.$", '. Aaj ke bhaav pe yahi maal bechoge toh lagbhag ₹$1 milenge, aur order se bhaav nahi hilta.'],
    ['^You still need (.+)\\.$', 'Abhi chahiye: $1.'],
    ['^(.+), pays (\\d+) coins$', '$1, milenge ₹$2'],
    ['^Pays (\\d+) coins to whoever brings these goods\\. You could fill it on your turn\\.$', 'Yeh maal jo laayega, use ₹$1 milenge. Apni baari mein tum yeh order poora kar sakte ho.'],
    ['^Pays (\\d+) coins to whoever brings these goods\\.$', 'Yeh maal jo laayega, use ₹$1 milenge.'],
    ['^Sells at the pier for (\\d+) coins? right now\\.$', 'Abhi jetty pe bhaav ₹$1.'],
    // log lines (the part after the bold name)
    ['^bought a boat of (\\w+) for (\\d+) coins?\\.$', 'ne ₹$2 mein $1 ki ek naav kharidi.'],
    ['^bought two boats of (\\w+) for (\\d+) coins?\\.$', 'ne ₹$2 mein $1 ki do naav kharidi.'],
    ['^bought a boat of (\\w+)\\.$', 'ne $1 ki ek naav kharidi.'],
    ['^bought two boats of (\\w+)\\.$', 'ne $1 ki do naav kharidi.'],
    ['^worked the docks for (\\d+) coins\\.$', 'ne jetty pe mazdoori karke ₹$1 kamaaye.'],
    ['^A boat of (\\w+) drifted away downstream\\.$', '$1 ki ek naav beh gayi.'],
    ['^sold (\\d+) (\\w+) for (\\d+) coins\\. ', 'ne $1 $2 ₹$3 mein beche. '],
    ['; (.+) rose\\.$', '; $1 ka bhaav badha.'],
    ['^for (\\d+) coins\\.$', '(₹$1).'],
    // any leftover coins
    ['\\b(\\d+) coins?\\b', '₹$1'],
  ],
  words: [
    ['Tidemark', 'Kochi Bazaar'],
    ...Object.keys(GOOD).flatMap(g => [[g, GOOD[g][0]], [g[0].toUpperCase() + g.slice(1), GOOD[g][1]]]),
    ['Mangoes', 'Hapus'], ['mangoes', 'Hapus'],
    ...Object.entries(ORDERS).map(([k, [b]]) => [k, b]),
    ...Object.entries(NEWS),
  ],
};

/** How to play slides in Hinglish, same order as `slides` in howto.js. */
export const SLIDES_DESI = [
  {
    title: 'Sabse zyada ₹, jeet tumhari',
    text: `Kochi ke tairte bazaar mein sab shuru karte hain <b>₹${START_COINS}</b> se. Naav se sasta maal kharido, jetty pe mehenga becho. End mein jiske paas sabse zyada ₹, jeet uski.`,
  },
  {
    title: 'Naav se kharido',
    text: `Apni baari mein <b>ek</b> hi kaam. Ek naav kharido, ya <b>ek hi maal wali do naav</b>. Daam us maal ka jetty bhaav hai, par aage wali do naav pe <b>₹${DISCOUNT[0]} aur ₹${DISCOUNT[1]} kam</b>. Haath mein max ${HAND} maal.`,
  },
  {
    title: 'Jetty pe becho',
    text: `Ek maal jitna chaho becho, har piece aaj ke bhaav pe. 3 ya zyada ek saath becho toh bonus: 3 pe <b>+₹${setBonus(3)}</b>, 4 pe <b>+₹${setBonus(4)}</b>, 5 ya zyada pe <b>+₹${setBonus(5)}</b>.`,
  },
  {
    title: 'Bhaav hilta hai',
    text: 'Har sale pe <b>us maal ka bhaav girta hai</b>, har piece pe ek step. Jo maal kaafi der se nahi bika, uska bhaav <b>badhta hai</b>. Har round ki <b>bazaar ki khabar</b> bhaav phir hilaati hai, aur agle round ki khabar pehle se dikhti hai.',
  },
  {
    title: 'Order poora karo',
    text: 'Kharidaar order dete hain. Jo maal maanga hai bilkul wahi do, aur pao <b>fixed ₹</b>, bhaav kuch bhi ho. Uski jagah naya order aa jaata hai.',
  },
  {
    title: 'Jeb khaali?',
    text: `Toh <b>jetty pe mazdoori</b> karo: ₹${DOCK_PAY} lo, baari khatam. Tab kaam aata hai jab koi naav afford na ho.`,
  },
  {
    title: 'Naav aage badhti hai',
    text: `Har round aage wali naav beh jaati hai, nayi aati hai, aur pehli baari ghoomti hai. Naav ya order khatam hote hi bazaar band. Bacha hua maal sirf <b>₹${LEFTOVER}</b> ka, toh pehle bech do.`,
  },
];

/** Captions in the slide pictures. */
export const CAPS_DESI = {
  'You start with': 'Shuru mein',
  'Buy low': 'Sasta lo',
  'Sell high': 'Mehenga becho',
  '← front of the river: cheaper, and drifts away next': '← aage wali naav: sasti, aur agli baari beh jaayegi',
  '3 silk at 6 each': '3 Kanchi, ₹6 ek',
  'plus the set bonus': 'upar se bonus',
  'After selling 3 silk': '3 Kanchi bechne ke baad',
  'Harvest Feast': 'Bihu Uruka', // feast.name in the order picture
  'Fixed payout': 'Fixed ₹',
  'Work the docks': 'Jetty pe mazdoori',
  'Your turn': 'Tumhari baari',
  'Coins': '₹',
  'drifts away': 'beh gayi',
  'arrives': 'aa gayi',
  'Round ends': 'Round khatam',
  'First player rotates': 'Pehli baari ghoomti hai',
};
