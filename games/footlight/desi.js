// Desi Tadka look for Footlight: "Natak Company", a Parsi theatre company of the 1890s touring the towns of
// north and west India with painted curtains, harmoniums and a nagara drum. Same rules and numbers;
// ../reword.js rewords the English board into Hinglish (Roman script, Hindi sentence flow; see docs/WORDS.md).
// Facts are true; money is in rupees. Words: baari = a turn, chaal = a move, card chalo = play a card,
// natak khelo = stage a play, kalakar rakho = hire, chhutti do = retire, phenke card = the discard pile,
// gaddi = a deck, shohrat = fame, mandali = a troupe, mela = the festival, Abhinay / Sangeet / Naach = the talents.
import { CARD_LORE, TOWN_LORE, PLAY_LORE } from './lore.js?v=myctotmw';
import { CARDS as KINDS, HAND, MOVE_COST, COMPETE, REWARD_COIN, FREE_CARD_MAX, FADE, FAME_GOAL, QUICK_GOAL } from './engine.js?v=myctotmw';

const TOWNS = { // classic → [real town, a true line about it]
  Ashcombe: ['Bombay', '1853 mein Parsi Natak Mandali ne Bombay ke Grant Road Theatre mein "Rustam aur Sohrab" khela. Yahin se Parsi theatre shuru hua.'],
  Pellbury: ['Surat', 'Surat mein hi Angrezi East India Company ne 1613 mein India mein apni pehli kothi kholi.'],
  Saltmere: ['Ahmedabad', '2017 mein Ahmedabad ka purana shehar India ka pehla UNESCO World Heritage City bana.'],
  'Wexley Cross': ['Jaipur', 'Jaipur ko 1876 mein Prince of Wales ke swaagat mein gulaabi rang diya gaya, aur tab se woh gulaabi hi hai.'],
  Thornhallow: ['Agra', '1500s aur 1600s ke bade hisse mein Agra Mughalon ki rajdhani raha. Taj Mahal banne mein lagbhag bees saal lage.'],
  Marrowdene: ['Kanpur', 'Nautanki ki do badi shailiyon mein se ek, Kanpuri, Kanpur ke naam pe hai. Doosri hai Hathrasi.'],
  Gullwater: ['Lucknow', 'Agha Hasan Amanat ka "Inder Sabha", jo 1853 mein Lucknow mein likha gaya, aksar pehla Urdu natak kaha jaata hai.'],
  'Brindle Hill': ['Indore', 'Indore Holkar raajaon ki gaddi tha. Unka saat manzila Rajwada mahal aaj bhi purane shehar mein khada hai.'],
};
const PLAYS = { // classic → [Desi play, a true line]
  'Box and Cox': ['Gul Bakavali', 'Ek jaadui phool ki pariyon wali kahaani, jo andhapan door karta hai. Parsi stage ka favourite, aur kai baar film bhi bani.'],
  'Black-Eyed Susan': ['Laila Majnu', 'Yeh prem kahaani Farsi shayari se India aayi. Nizami ne apna mashhoor roop 1188 mein likha.'],
  'Trial by Jury': ['Inder Sabha', 'Lucknow darbaar ka Amanat ka 1853 ka sangeet natak, Sabz Pari aur ek shehzaade ki kahaani. Lagbhag poora gaakar khela jaata hai.'],
  'Maria Marten': ['Sultana Daku', 'Nautanki ka favourite: Sultana, United Provinces ka asli daaku, jise 1924 mein phaansi hui.'],
  Cinderella: ['Alibaba Chalis Chor', 'Alibaba ko French anuvaadak Antoine Galland ne 1700s ki shuruaat mein Arabian Nights mein joda.'],
  'East Lynne': ['Shirin Farhad', 'Farsi kahaani mein Farhad Shirin ke pyaar mein pahaad kaatkar raasta bana deta hai.'],
  "Uncle Tom's Cabin": ['Satya Harishchandra', 'Woh raja jo jhooth nahi bolta tha. India ki pehli poori feature film, Raja Harishchandra (1913), isi kahaani pe bani.'],
  'HMS Pinafore': ['Heer Ranjha', 'Waris Shah ne Heer ki Punjabi kavita 1766 mein likhi, aur woh aaj bhi gaayi jaati hai.'],
  'Our American Cousin': ['Amar Singh Rathore', 'Nautanki ka favourite: woh Rathore sardar jisne 1644 mein Shah Jahan ke darbaar mein talwaar kheench li.'],
  Giselle: ['Shakuntala', 'Kalidas ke Shakuntala ka William Jones ne 1789 mein English mein anuvaad kiya, aur Europe hairaan reh gaya.'],
  'The Pirates of Penzance': ['Hatim Tai', 'Hatim Tai, apni daryadili ke liye mashhoor ek asli Arab sardar, Parsi theatre ka pakka favourite tha.'],
  'The Lady of Lyons': ['Nal Damayanti', 'Mahabharat se: devta Nal ka roop dharkar aate hain, phir bhi Rajkumari Damayanti asli Nal ko pehchaan leti hai.'],
  'The Corsican Brothers': ['Raja Bharthari', 'Woh raja jisne yogi banne ke liye gaddi chhod di. Bhartrihari ke shlok Sanskrit kavita ke classic hain.'],
  "Lady Audley's Secret": ['Yahudi ki Ladki', 'Agha Hashr Kashmiri ka natak "Yahudi ki Ladki" (1915) 1933 mein film bana.'],
  'The Black Crook': ['Chandrakanta', 'Devaki Nandan Khatri ki 1888 ki jaadui bhool-bhulaiyon, yaani tilism, wali kahaani itni hit thi ki kehte hain log ise padhne ke liye Hindi seekhte the.'],
  'Sweeney Todd': ['Jahangir ka Insaaf', 'Badshah Jahangir ne saath ghantiyon wali sone ki insaaf ki zanjeer latkaayi, taaki koi bhi use bajaakar apni baat suna sake.'],
  'The Mikado': ['Rustam Sohrab', 'Firdausi ke Shahnameh se: mahaan yoddha Rustam ek jawan pehalwan se ladta hai, bina jaane ki woh uska apna beta hai.'],
  Aladdin: ['Aladdin aur Jadui Chirag', 'Galland ne Aladdin ki kahaani 1709 mein Paris mein ek Syrian kissago, Hanna Diyab, se suni.'],
  'The Bells': ['Veer Abhimanyu', 'Mahabharat kehta hai ki Abhimanyu ne chakravyuh todna maa ki kokh mein hi seekh liya tha.'],
  'Coppélia': ['Sohni Mahiwal', 'Sohni har raat mitti ke ghade ke sahaare Chenab tairkar Mahiwal se milne jaati thi, jab tak kisi ne use kachche ghade se badal nahi diya.'],
  'The Octoroon': ['Anarkali', 'Imtiaz Ali Taj ne 1922 mein natak "Anarkali" likha, us nartaki pe jise Shehzaada Salim chahta tha.'],
  Hamlet: ['Khoon ka Khoon', 'Mehdi Hasan Ahsan ka 1898 ka Urdu Hamlet, Parsi stage ke liye. Sohrab Modi ne 1935 mein is pe film banayi.'],
};
const CARDS = { // classic name → [Desi name, who, a true fact]
  Hopeful: ['Shagird', 'Naya shagird: manch pe jhaadu lagaata hai, intervals mein paan bechta hai, aur har gaana use zubaani yaad hai.', 'Shuru ke Parsi theatre mein auratein kam hi stage pe aati thi, isliye heroine ka role jawan ladke karte the.'],
  'Jobbing Actor': ['Abhineta', 'Somvaar ko raja, Mangalvaar ko munshi; chaalees role zubaani yaad.', 'Gujarati theatre ke Jayshankar Bhojak auraton ke role mein itne mashhoor the ki 1901 ke unke role ka naam, Sundari, zindagi bhar unke saath raha.'],
  Fiddler: ['Harmonium Master', 'Overture, toofaan aur villain ki entry, sab ek hi harmonium pe.', '1875 mein Calcutta ke Dwarkanath Ghose ne haath se chalne wala harmonium banaya, jise Indian musician zameen pe baithkar baja sakein.'],
  Stagehand: ['Parde-wala', 'Rangeen parde, mahal, jungle, swarg, sahi kram mein girata hai. Zyaadatar raaton ko.', 'Parsi theatre apne rangeen pardon aur stage ke jaadu ke liye mashhoor tha: udti pariyan, jalte mahal aur baadh.'],
  'Old Trouper': ['Ustad-ji', 'Chaalees saal se manch pe hain, aur jaante hain ki naye logon mein se kaun kabhi nahi chalega.', 'Nautanki ki do badi shailiyan hain, Hathrasi aur Kanpuri, un shehron ke naam pe jinhone unhe mashhoor kiya.'],
  Tragedian: ['Khalnayak', 'Moonchh pe taav, garajte dialogue, aur har raat hooting, bilkul plan ke mutaabik.', 'Parsi stage ka garajta villain seedha Hindi filmon mein pahunch gaya.'],
  'Cornet Player': ['Nagara-wala', 'Show se pehle itna nagara bajata hai ki poore shehar ko pata chal jaata hai: company aa gayi.', 'Nautanki show nagare se shuru hota hai: do nagaron ki jodi, jiski thaap kheton ke paar door tak jaati hai.'],
  Manager: ['Seth-ji', 'Hisaab rakhta hai, hall walon se mol-bhaav karta hai, aur jaise-taise Shanivaar ko sabki tankhwaah de deta hai.', 'Parsi theatre companiyan poore India mein ghoomti thi, aur kuch toh Rangoon aur Singapore tak gayi.'],
  'Costume Maker': ['Darzi Master', 'Bail gaadi mein laaltain ki roshni mein zari tankta hai, aur ek lehenge se teen bana deta hai.', 'Surat sadiyon se zari ka centre hai: baareek dhaatu ka dhaaga, haath se kheencha, chapta kiya aur lapeta hua.'],
  'Advance Agent': ['Munadi-wala', 'Company se ek din aage chalta hai, bazaar mein dhol peetta hai aur poster chipkaata hai.', 'Munadi yaani sabke liye elaan: munadi wala galiyon mein dhol peetkar khabar sunaata tha.'],
  Acrobat: ['Nat', 'Do baans ke beech rassi pe chalti hai, phir sar pe matka rakhkar dobaara.', 'North India ke Nat samudaay peedhiyon se rassi pe chalne wale aur kalabaaz rahe hain.'],
  Dancer: ['Nartaki', 'Uske ghungroo peechhli line tak sunaai dete hain, aur uske chakkar rukte hi nahi.', 'Kathak ka naam katha se aaya hai: iske pehle kalakar kissago the.'],
  Prompter: ['Prompter Babu', 'Parde ke peechhe script lekar baithta hai aur line bhoolne se pehle hi phusphusa deta hai.', 'Parsi companiyon ke liye likhne wale Agha Hashr Kashmiri ko India ka Shakespeare kaha jaata tha.'],
  Understudy: ['Badli Kalakar', 'Har role yaad hai, aur us raat ka intezaar hai jab hero ka gala baith jaaye.', 'Raja Harishchandra (1913) mein koi aurat rani ka role karne ko taiyaar nahi thi, isliye woh role ek jawan ladke, Anna Salunke, ko mila.'],
  'Leading Lady': ['Heroine', 'Poster pe sabse upar uska naam, foot bhar unche akshar mein.', '1913 mein Durgabai Kamat aur unki beti Kamlabai Gokhale ek Indian film, Mohini Bhasmasur, mein kaam karne wali pehli auratein bani.'],
  Soprano: ['Gayika', 'Aisi awaaz jo bina mic ke do hazaar logon ka tamboo bhar de.', 'Gauhar Jaan ne 1902 mein Calcutta mein India ke sabse pehle gramophone records mein se kuch banaaye.'],
  Bandmaster: ['Band Master', 'Chhe logon pe danda ghumaata hai aur unse shaadi ki baaraat jaisa baja deta hai.', 'India ke shaadi wale brass band Angrezi zamaane ke fauji bandon se nikle.'],
  'Matinee Idol': ['Superstar', 'Aadha shehar natak dekhne aata hai, aur baaki aadha use dekhne.', 'Marathi stage ke Bal Gandharva auraton ke role mein itne pasand kiye jaate the ki auratein unki tarah saree pehenne lagi.'],
};
const TAL = { Drama: 'Abhinay', Music: 'Sangeet', Dance: 'Naach' };

const BOARD = [ // whole text nodes
  ['The circuit', 'Tour ka raasta'], ['Market', 'Kalakar Bazaar'], ['· tap a town for its play and story', '· shehar dabao, natak aur kahaani dekho'],
  ['Troupes', 'Natak Mandaliyan'], ['Playbill', 'Ishtihaar'], ['No play', 'Natak nahi'], ['No play.', 'Natak nahi.'], ['fading', 'utarne wala'],
  ['Last round', 'Last round'], ['Last round.', 'Last round!'], ['Curtain', 'Parda girta hai'], ['The market is empty.', 'Kalakar Bazaar khaali hai.'],
  ['You won the festival', 'Mela tumhara!'],
  ['Start a rematch with the same players, or close the table.', 'Wahi players, ek aur baazi? Ya table band karo.'],
  ['Waiting for the host to start a rematch.', 'Host ke rematch shuru karne ka intezaar.'],
  ['Sending your move…', 'Tumhari chaal ja rahi hai…'], ['One moment.', 'Bas ek second.'], ['Your turn', 'Tumhari baari'],
  ['Play your cards to pool talent and coins, then drive, hire and stage.', 'Card chalo, hunar aur paise jodo. Phir gaadi chalao, kalakar rakho, natak khelo.'],
  ['Drive, hire from the market or stage the play in your town, then end your turn.', 'Gaadi chalao, bazaar se kalakar rakho ya apne shehar ka natak khelo, phir baari khatam karo.'],
  ['You are watching this game.', 'Tum yeh game dekh rahe ho.'],
  ['They seem to be offline. The game waits for them to come back.', 'Lagta hai unka net chala gaya. Wapas aane tak game ruka hai.'],
  ['Their move appears as soon as they make it.', 'Unki chaal aate hi yahan dikhegi.'],
  ['Coins', 'Paise'], ['Play staged', 'Natak ho gaya'],
  ['Play all', 'Saare chalo'], ['Stage', 'Natak khelo'], ['Stage it', 'Natak khelo'], ['Retire a card', 'Ek ko chhutti do'], ['End turn', 'Baari khatam'],
  ['See results', 'Result dekho'], ['Rematch', 'Ek aur baazi'], ['Close', 'Band karo'], ['Not now', 'Abhi nahi'],
  ['No cards in hand.', 'Haath mein koi card nahi.'], ['On stage this turn', 'Is baari manch pe'],
  ['You', 'Tum'], ['Bot', 'Bot'], ['Offline', 'Offline'],
  ['Hire free', 'Free mein rakho'], ['Play it', 'Chalo'], ['Copy', 'Nakal'], ['+1 with Dance', 'Naach ke saath +1'],
  ['Drive here free', 'Free mein yahan chalo'], ['No play is on the bill here.', 'Yahan abhi koi natak nahi lag raha.'],
  ['Choose a card from your hand or discard pile to leave your company for good. Weak cards retired means strong cards drawn more often.',
    'Haath ya phenke cardon se ek chuno; woh hamesha ke liye company chhod dega. Kamzor kalakar gaye, toh achhe wale zyada baar haath aate hain.'],
  ['No cards in your hand or discard pile.', 'Na haath mein card, na phenke cardon mein.'],
  ['Your discard pile', 'Tumhare phenke card'], ['These cards are shuffled into your deck when it runs out. Tap one for its story.', 'Gaddi khatam hote hi yeh card phentkar wapas gaddi mein jaate hain. Kisi ko dabao, kahaani padho.'],
  ['Your discard pile is empty.', 'Abhi koi phenka card nahi.'],
  ['The touring season opens.', 'Tour ka season shuru! Nagara bajao!'], ['sets out first.', 'ki baari pehle.'],
  ['The last play is on the bill. This is the last round.', 'Aakhri natak lag gaya. Yeh last round hai.'],
  ['The season is ending. This is the last round.', 'Season khatam hone ko hai. Yeh last round hai.'],
  ['The festival is over.', 'Mela khatam!'], ['wins.', 'ki jeet!'],
  // errors from the game server
  ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalegi.'], ["That card isn't in your hand.", 'Yeh card tumhare haath mein nahi hai.'],
  ['Your hand is empty.', 'Tumhara haath khaali hai.'], ['Choose a town on the circuit.', 'Tour ka koi shehar chuno.'], ['Your wagon is already there.', 'Tumhari gaadi wahin khadi hai.'],
  ['That card is no longer in the market.', 'Yeh kalakar ab bazaar mein nahi hai.'], ['You have already staged a play this turn.', 'Is baari ek natak ho chuka hai.'],
  ['There is no play waiting in this town.', 'Is shehar mein koi natak intezaar mein nahi.'], ['You have no card to retire this turn.', 'Is baari kisi ko chhutti dene ka mauka nahi.'],
  ['You can only retire a card from your hand or discard pile.', 'Chhutti sirf haath ya phenke cardon mein se kisi ko de sakte ho.'],
];

export const DESI = {
  title: 'Natak Company',
  wordmark: 'नाटक कंपनी',
  rules: `<details class="rules" data-keep><summary>Natak Company kaise khelte hain</summary><ul>
  <li><b>Goal:</b> sabse zyada <b>shohrat</b>. Tum ek ghoomti natak company ke seth ho, aur tumhare card hi tumhari company hain: shuru mein 10 card, har baari haath mein ${HAND}.</li>
  <li>Haath se <b>card chalo</b>: unka <b>Abhinay</b>, <b>Sangeet</b>, <b>Naach</b> aur paisa jud jaata hai. Kuch card aur card uthaate hain, kuch kamzor card ko chhutti dilwaate hain.</li>
  <li>Phir kisi bhi kram mein: tour pe <b>gaadi chalao</b> (har baari pehla kadam free, usse aage har shehar ₹${MOVE_COST}), paise dekar bazaar se <b>kalakar rakho</b> (woh phenke cardon mein jaata hai), aur apne shehar mein max ek <b>natak khelo</b>.</li>
  <li>Chale hue cardon ka hunar natak ki maang poori kare, toh <b>natak khelo</b>. Shohrat aur inaam tumhara, aur us shehar mein naya natak lagta hai. Usi shehar mein doosri mandali ki gaadi ho toh ₹${COMPETE} zyada lagta hai.</li>
  <li>Inaam: is baari +₹${REWARD_COIN}, ek card ko chhutti, ya ₹${FREE_CARD_MAX} tak ka ek card free.</li>
  <li>Baari khatam karte hi chale hue aur haath mein bache card phenke cardon mein jaate hain, aur tum ${HAND} naye card uthaate ho. Gaddi khatam ho toh phenke card phentkar nayi gaddi banti hai.</li>
  <li>Har round ke end mein bazaar ka sabse purana kalakar chala jaata hai, aur jo natak ${FADE} round se kisi ne nahi khela, woh utar jaata hai.</li>
  <li>Natakon ki gaddi khatam ho, ya kisi ki shohrat ${FAME_GOAL} (quick game mein ${QUICK_GOAL}) chhoo le, toh woh round poora hote hi mela khatam. Barabar? Toh jisne zyada natak khele, phir jiske kam card.</li></ul></details>`,
  exact: [
    ...Object.entries(TOWNS).map(([k, [, line]]) => [TOWN_LORE[k], line]),
    ...Object.entries(PLAYS).map(([k, [, line]]) => [PLAY_LORE[k], line]),
    ...Object.entries(CARDS).flatMap(([name, [, who, fact]]) => {
      const kind = Object.keys(KINDS).find(k => KINDS[k].name === name);
      return kind ? [[CARD_LORE[kind][0], who], [CARD_LORE[kind][1], fact]] : [];
    }),
    ...BOARD,
  ],
  patterns: [
    // score lines in the shared results panel
    ['^(\\d+) plays? · (\\d+) cards?$', '$1 natak · $2 card'],
    // suggested plans: steps joined by " · "
    ['Play all (\\d+) cards first: your (.+) will draw more, then plan the rest', 'Pehle saare $1 card chalo: tumhare $2 aur card laayenge, phir baaki socho'],
    ['Play all (\\d+) cards', 'Saare $1 card chalo'],
    ['Drive to ([^·(]+?) \\(free\\)', '$1 chalo (free)'],
    ['Drive to ([^·(]+?) \\((\\d+) coins\\)', '$1 chalo (₹$2)'],
    ['Stage ([^·]+?) for (\\d+) fame', '$1 khelo, $2 shohrat'],
    ['Hire ([^·(]+?) \\(free\\)', '$1 ko rakho (free)'],
    ['Hire ([^·(]+?) \\((\\d+) coins\\)', '$1 ko rakho (₹$2)'],
    [`Retire (${Object.values(KINDS).map(c => c.name).join('|')})(?= ·|$)`, '$1 ko chhutti do'],
    ['End your turn', 'Baari khatam karo'],
    // log lines (the part after the bold name)
    ['^played (.+)\\.$', 'ne $1 ko manch pe utaara.'],
    ['^drove to (.+) for (\\d+) coins\\.$', 'ne ₹$2 dekar gaadi $1 tak chalayi.'],
    ['^drove to (.+)\\.$', 'ne gaadi $1 tak chalayi.'],
    ['^hired (.+) for (\\d+) coins\\.$', 'ne ₹$2 mein $1 ko rakha.'],
    ['^hired (.+) free\\.$', 'ne $1 ko free mein rakha.'],
    ['^staged (.+?) in (.+), \\+(\\d+) fame\\.$', 'ne $2 mein $1 khela, +$3 shohrat.'],
    ['^retired (.+)\\.$', 'ne $1 ko chhutti di.'],
    ['^(.+) left the market\\.$', '$1 ne bazaar chhod diya.'],
    ['^(.+?) came off the bill in (.+)\\.$', '$2 mein $1 utar gaya.'],
    ['^has (\\d+) fame\\. This is the last round\\.$', 'ki shohrat $1 ho gayi. Yeh last round hai.'],
    // errors
    ['^Driving there costs (\\d+) coins and you have (\\d+)\\.$', 'Wahan jaane mein ₹$1 lagenge, tumhare paas ₹$2 hain.'],
    ['^That costs (\\d+) coins and you have (\\d+)\\.$', 'Daam ₹$1, tumhare paas ₹$2.'],
    ["^Your company can't stage (.+?) yet: need (.+)\\.$", 'Tumhari company abhi $1 nahi khel sakti: aur chahiye $2.'],
    ['^A rival troupe is in town: staging here costs (\\d+) coin and you have (\\d+)\\.$', 'Shehar mein doosri mandali hai: yahan natak ke ₹$1 lagenge, tumhare paas ₹$2 hain.'],
    ['Your company must keep at least (\\d+) cards\\.', 'Company mein kam se kam $1 card rehne chahiye.'],
    // status, pool and stage line
    ['^(.+) won the festival$', '$1 ne mela jeet liya!'],
    ['^(.+) is rehearsing…$', '$1 riyaaz kar raha hai…'],
    ["^(.+)'s turn$", '$1 ki baari'],
    ['^Your pool: ', 'Tumhara jama: '],
    ["^(.+)'s pool: ", '$1 ka jama: '],
    ['^(\\d+) plays? left in the deck$', 'Gaddi mein $1 natak baaki'],
    ['^Market · (\\d+) more in the troupe deck$', 'Kalakar Bazaar · $1 aur intezaar mein'],
    ['^(\\d+) free steps? left$', '$1 kadam aur free'],
    ['^Retire (\\d+)$', '$1 ko chhutti'],
    ['^Free card up to (\\d+)$', '₹$1 tak ka card free'],
    ['^\\+(\\d+) fame if you stage$', 'Natak khela toh +$1 shohrat'],
    ['^A rival is in (.+?): staging costs (\\d+) coin more\\.$', '$1 mein doosri mandali hai: natak ke ₹$2 zyada lagenge.'],
    ['^Ready to stage (.+)\\.$', '$1 khelne ko taiyaar.'],
    ['^(.+?) here: need (.+)\\.$', 'Yahan $1: aur chahiye $2.'],
    ['^Stage (.+)$', '$1 khelo'],
    ['^Your hand · (\\d+)$', 'Tumhare card · $1'],
    ['^(.+) has on stage$', '$1 ke manch pe'],
    ['^(\\d+) cards? in your deck$', 'Tumhari gaddi mein $1 card'],
    ['^Discard pile · (\\d+)$', 'Phenke card · $1'],
    ['^(\\d+) fame of (\\d+)$', '$2 mein se $1 shohrat'],
    ['^In (.+)$', '$1 mein'],
    ['^(\\d+) plays? staged$', '$1 natak khele'],
    ['^(\\d+) cards? in hand$', 'Haath mein $1 card'],
    ['^(\\d+) cards?$', '$1 card'],
    ['^Troupe (\\d+)$', 'Mandali $1'],
    // towns (screen-reader labels) and the town sheet
    ['Needs ([^.]+)\\.', 'Chahiye: $1.'],
    ['No play\\.', 'Natak nahi.'],
    ['(\\d+) fame\\. Reward: ', '$1 shohrat. Inaam: '],
    ['(\\d+) fame\\.', '$1 shohrat.'],
    [' Wagons: ([^.]+)\\.', ' Gaadiyan: $1.'],
    ['^Wagons here: (.+)\\.$', 'Yahan gaadiyan: $1.'],
    ['Your wagon is here\\.', 'Tumhari gaadi yahin hai.'],
    ['1 town from your wagon\\.', 'Tumhari gaadi se 1 shehar door.'],
    ['(\\d+) towns from your wagon\\.', 'Tumhari gaadi se $1 shehar door.'],
    ['Driving here costs (\\d+) coins\\.', 'Yahan aane mein ₹$1 lagenge.'],
    ['You can drive here free\\.', 'Yahan free mein aa sakte ho.'],
    ['A rival is here: staging costs (\\d+) coin more\\.', 'Yahan doosri mandali hai: natak ke ₹$1 zyada lagenge.'],
    ['Your cards on stage need (.+?)\\.', 'Manch ke cardon ko aur chahiye: $1.'],
    ['^Drive here for (\\d+) coins$', '₹$1 mein yahan chalo'],
    ['\\+(\\d+) coins this turn', 'is baari +₹$1'],
    ['A free card costing up to (\\d+)', '₹$1 tak ka ek card free'],
    ['No reward', 'Koi inaam nahi'],
    ['Retire a card', 'ek card ko chhutti'],
    // cards
    ['^Draw (\\d+)$', '$1 card uthao'],
    ['^\\+(\\d+) steps$', 'Gaadi +$1 kadam'],
    ['^\\+(\\d+) fame$', '+$1 shohrat'],
    ['^Hire for (\\d+) coins$', '₹$1 mein rakho'],
    ['^You have (\\d+) coins?\\.$', 'Tumhare paas ₹$1 hain.'],
    [', costs (\\d+): ', ', daam ₹$1: '],
    ['\\. Tap to play$', '. Dabao aur chalo'],
    [' Costs (\\d+) coins in the market\\.', ' Bazaar mein daam ₹$1.'],
    [' One of the cards every company starts with\\.', ' Har company ko shuru mein yeh card milta hai.'],
    ['\\+(\\d+) Dance if you play another Dance card', 'Ek aur Naach card chala toh Naach +$1'],
    ['copies the talent of your strongest other card in play', 'manch pe tumhare sabse tagde card ka hunar nakal karta hai'],
    ['retire a card from your hand or discard pile', 'haath ya phenke cardon se ek ko chhutti'],
    ['(\\d+) more free wagon steps', 'gaadi ke $1 kadam aur free'],
    ['\\+(\\d+) fame if you stage a play this turn', 'is baari natak khela toh +$1 shohrat'],
    ['draw (\\d+) cards?', '$1 card uthao'],
    ['\\+(\\d+) coins?', '+₹$1'],
    // results
    ['^(.+) wins$', '$1 ki jeet'],
    ['^Final fame after (\\d+) rounds?\\. Ties go to more plays staged, then fewer cards\\.$', '$1 round ke baad kiski kitni shohrat. Barabar? Toh jisne zyada natak khele, phir jiske kam card.'],
    ['^(\\d+) fame · (\\d+) plays? · (\\d+) cards?$', '$1 shohrat · $2 natak · $3 card'],
    // talent amounts: "2 more Drama" after "aur chahiye" reads "2 Abhinay"
    ['(\\d+) more (Drama|Music|Dance)\\b', '$1 $2'],
    ['^(\\d+) coins?$', '₹$1'],
  ],
  words: [
    ['Footlight', 'Natak Company'],
    ...Object.entries(TOWNS).map(([k, [v]]) => [k, v]),
    ...Object.entries(PLAYS).map(([k, [v]]) => [k, v]),
    ...Object.entries(CARDS).map(([k, [v]]) => [k, v]),
    ['Prompter Babu', 'Prompter Babu'], // already swapped: keep 'Prompter' inside it from matching again
    ...Object.entries(TAL),
    ['coins', 'paise'], ['coin', 'paisa'], ['fame', 'shohrat'], ['and', 'aur'],
  ],
};

/** How to play slides in Hinglish, in the same order as `slides` in howto.js. */
export const SLIDES_DESI = [
  { title: 'Sabse zyada shohrat', text: 'Tum ek ghoomti natak company chalate ho. <b>Tumhare card hi tumhari company</b> hain: abhineta, saazinde, nartakiyan aur madadgaar. Tour ke shehron mein natak khelo aur <b>shohrat</b> kamao. Mele ke end mein sabse zyada shohrat, jeet uski.' },
  { title: 'Card chalo', text: `Har baari haath mein <b>${HAND} card</b>. Unhe chalo aur unka <b>Abhinay</b>, <b>Sangeet</b>, <b>Naach</b> aur <b>paisa</b> jodo. Kuch card aur card uthaate hain, kuch kamzor card ko chhutti dilwaate hain.` },
  { title: 'Tour pe gaadi', text: `Aath shehar ek gol ghere mein, har ek mein ek natak intezaar mein. Har baari tumhari gaadi <b>ek shehar free</b> jaati hai; usse aage har shehar ke <b>₹${MOVE_COST}</b>.` },
  { title: 'Naye kalakar rakho', text: 'Paise dekar <b>Kalakar Bazaar</b> se card lo. Woh tumhare phenke cardon mein jaate hain aur aage ki baariyon mein haath aate hain, toh season ke saath company mazboot hoti jaati hai.' },
  { title: 'Natak khelo', text: 'Tumhare chale cardon ka hunar <b>tumhare shehar</b> ke natak ki maang poori kare, toh natak khelo: uski <b>shohrat</b> aur inaam tumhara. Wahan naya natak lag jaata hai. Ek baari mein ek hi natak.' },
  { title: 'Baari khatam', text: `Jo bhi chala, sab phenke cardon mein jaata hai, aur tum <b>${HAND} naye card</b> uthaate ho. Gaddi khatam hote hi phenke card phentkar nayi gaddi banti hai, naye kalakar bhi saath.` },
  { title: 'Doosri mandali, inaam', text: `Tumhare shehar mein doosri mandali ki gaadi ho toh natak ke <b>₹${COMPETE}</b> zyada lagte hain. Natak inaam de sakta hai: <b>+₹${REWARD_COIN}</b>, kisi card ko <b>chhutti</b>, ya ₹${FREE_CARD_MAX} tak ka ek card <b>free</b>.` },
  { title: 'Mela khatam', text: `Natakon ki gaddi khatam ho, ya kisi ki shohrat <b>${FAME_GOAL}</b> (quick game mein ${QUICK_GOAL}) chhoo le, toh woh round poora hota hai aur mela khatam. Barabar? Toh jisne zyada natak khele, phir jiske kam card.` },
];

export const CAPS_DESI = { // captions inside the slide pictures
  'Your company': 'Tumhari company', Fame: 'Shohrat', 'Your wagon': 'Tumhari gaadi', '1 town': '1 shehar', Free: 'Free', '+1 town': '+1 shehar',
  [`${MOVE_COST} coins`]: `₹${MOVE_COST}`, Coins: 'Paise', 'Costs 5': 'Daam ₹5', 'Discard pile': 'Phenke card', 'Drawn later': 'Baad mein haath aata',
  Shuffle: 'Phento', Deck: 'Gaddi', [`Draw ${HAND}`]: `${HAND} uthao`, 'Same town': 'Ek hi shehar', 'To stage': 'Natak ke liye', Retire: 'Chhutti', 'Free card': 'Free card',
  'Last round': 'Last round', Curtain: 'Parda', Ashcombe: TOWNS.Ashcombe[0], 'Box and Cox': PLAYS['Box and Cox'][0],
  ...Object.fromEntries(Object.entries(CARDS).map(([k, [v]]) => [k, v])),
};
