// Desi Tadka look for Steamreach: "Rail Gaadi", the first railways across India. Same map, rules and numbers;
// only names, stories and colours change (see view.js). Facts are true history, told simply. Two parts: DESI is the
// word dictionary the board reads, and DESI_RW rewords the rest of the board into Hinglish with ../reword.js.
// Words (docs/WORDS.md): baari = a turn, chaal = a move, line = a link of track, trip = one haul,
// maal = goods, kamai = income, kharcha = bills, share becho = issue a share, chhota station = a town.
import { NODES, BUILDS, SHARE_CASH, SHARE_POINTS, INCOME_POINTS, MAX_LOCO } from './engine.js?v=my05ilqi';

const CN = { r: 'Laal', b: 'Neela', y: 'Peela', p: 'Baingani', k: 'Kaala' };
const GOOD = { r: 'Masala', b: 'Neel', y: 'Patsan', p: 'Chai', k: 'Koyla' };
// same order and positions as NODES in engine.js: 10 cities, then 7 towns
const TOWNS = ['Amritsar', 'Delhi', 'Patna', 'Guwahati', 'Ahmedabad', 'Kanpur', 'Varanasi', 'Kolkata', 'Nagpur', 'Mumbai',
  'Jaipur', 'Lucknow', 'Asansol', 'Vadodara', 'Jabalpur', 'Ranchi', 'Indore'];

export const DESI = {
  title: 'Rail Gaadi', cur: '₹', companies: 'Railway companiyan', log: 'Rail Samachar', goods: 'Maal',
  land: 'India', opens: 'Line khul gayi: chhuk chhuk!',
  cn: CN, good: GOOD, towns: TOWNS,
  prologue: '16 April 1853 ko India ki pehli passenger train Bombay (aaj ka Mumbai) ke Bori Bunder se 34 km door Thane ke liye chali. Use teen engine kheench rahe the: Sahib, Sindh aur Sultan. Kuch hi saalon mein har vyapaari shehar ko apni line chahiye thi. Tum ek nayi railway company chalate ho: poore desh mein line bichhao, maal pahunchao, aur share walon ko khush rakho.',
  goodLore: {
    r: ['Masala', 'Bazaar ke liye kaali mirch, elaichi, haldi aur sookhi laal mirch ki boriyan.', 'Mirchi India ki apni nahi hai: 1500s mein Portuguese vyapaari ise America se laaye. Aaj duniya mein sabse zyada mirchi India ugaata hai.'],
    b: ['Neel', 'Neel ke paudhe se bani gehre neele rang ki tikiyan.', 'Angrezi ka "indigo" Greek ke "India se" se bana hai. 1917 mein Gandhi ka India mein pehla satyagraha Bihar ke Champaran ke neel kisaanon ke liye tha.'],
    y: ['Patsan', 'Patsan ki gaanthein, jise "sunehra resha" kehte hain: boriyon, rassiyon aur chataiyon ke liye.', 'India ki pehli jute mill 1855 mein Kolkata ke paas Rishra mein khuli. Aage chalke duniya ki zyaadatar jute ki boriyan Bengal mein banne lagin.'],
    p: ['Chai', 'Assam chai ki petiyan, shehron aur bandargaahon ki taraf.', '1820s mein Assam ke jungle mein chai ke paudhe khud ugte mile, jahan Singpho log pehle se unki chai banaate the. Aaj India ki lagbhag aadhi chai Assam ugaata hai.'],
    k: ['Koyla', 'Bengal aur Bihar ki khadaanon ka koyla, millon ki bhatti aur engine ke liye.', 'India mein koyle ki commercial khudaai 1774 mein Bengal ke Raniganj mein shuru hui. Indian Railways ne apni aakhri regular broad gauge steam train 1995 mein chalayi.'],
  },
  locoLore: 'Engine jitna bada, maal utna door, par koyla bhi utna hi zyada khaata hai. 1855 mein East Indian Railway ke liye bana Fairy Queen duniya ke sabse purane chaalu steam engine mein se hai; 1998 mein Guinness ne ise regular service mein sabse purana engine maana.',
  shareLore: 'India ki pehli railways private companiyon ne share walon ke paise se banayi, aur unse har saal pakke munaafe ka vaada kiya gaya. Share se aaj haath mein paisa aata hai, par uska hissa har round chukana padta hai.',
  townLore: [
    'Amritsar ke Golden Temple ka langar, yaani sabki saanjhi rasoi, roz dasiyon hazaar logon ko khaana khilaata hai.',
    'Purani Dilli ki Khari Baoli ko Asia ki sabse badi thok masala mandi kaha jaata hai.',
    'Patna hi Pataliputra tha, 2,000 saal se bhi pehle Maurya saamrajya ki rajdhani.',
    'Guwahati Brahmaputra ke kinare hai, Assam ke chai bagaanon ka darwaaza.',
    'Cotton millon ki wajah se Ahmedabad ko "Manchester of the East" kaha gaya. Gandhi ka Sabarmati Ashram bhi yahin hai.',
    'Ganga kinare Kanpur, leather aur kapde ka bada centre ban gaya.',
    'Varanasi duniya ke sabse purane base hue shehron mein se hai. Pathar ke ghaat seedhiyon ki tarah Ganga tak utarte hain.',
    'Purvi India ki pehli train 15 August 1854 ko Kolkata ke saamne, nadi paar Howrah se chali.',
    'Nagpur apne santron ke liye mashhoor hai. Yahan ka Zero Mile Stone British India ke survey ka purana centre tha.',
    'India ki pehli passenger train Bombay ke Bori Bunder se chali thi. Wahan aaj Chhatrapati Shivaji Maharaj Terminus khada hai, jo kabhi Victoria Terminus tha.',
    'Pink City Jaipur ko 1876 mein Prince of Wales ke swaagat mein gulaabi rang diya gaya tha.',
    'Lucknow ka Charbagh station gumbadon aur chhote minaaron ke saath kisi mahal jaisa dikhta hai.',
    'Asansol Raniganj ki koyla khadaanon ke kinare basa railway ka shehar hai.',
    'Vadodara ke Laxmi Vilas Palace ko aksar Buckingham Palace se chaar guna bada bataaya jaata hai.',
    'Jabalpur ke paas Bhedaghat mein Narmada safed sangmarmar ki chattaanon ke beech se behti hai.',
    'Ranchi ko jharnon ka shehar kehte hain. Hundru Falls lagbhag 100 metre neeche girta hai.',
    'Indore ka Sarafa Bazaar din mein sunaaron ki gali hai aur raat mein khaane ka bazaar.',
  ],
};

/* ---------- rewording the rest of the board ---------- */
const C = '[£₹]'; // the engine writes £ (errors, suggested moves); the board writes ₹
const GOODS_RE = Object.values(GOOD).join('|');

const BOARD = [ // whole text nodes and labels
  ['· tap a cube for its story', '· maal dabao, kahaani padho'],
  ['Building', 'Line bichhao'], ['First haul', 'Pehli trip'], ['Second haul', 'Doosri trip'],
  ['Building phase.', 'Abhi line bichhane ka time hai.'], ['First haul phase.', 'Abhi pehli trip ka time hai.'], ['Second haul phase.', 'Abhi doosri trip ka time hai.'],
  ['Start a rematch with the same players, or close the table.', 'Wahi players, ek aur baazi? Ya table band karo.'],
  ['Waiting for the host to start a rematch.', 'Host ke rematch shuru karne ka intezaar.'],
  ['See results', 'Result dekho'], ['Rematch', 'Ek aur baazi'], ['Sending…', 'Ja raha hai…'], ['One moment.', 'Bas ek second.'],
  ['Tap a glowing route to lay track. The number on a route is its cost.', 'Chamakta route dabao aur line bichhao. Route pe likha number uska daam hai.'],
  ['No route you can afford. Issue a share, or finish building.', 'Koi route budget mein nahi. Share becho, ya line ka kaam khatam karo.'],
  ['Finish building', 'Line ka kaam khatam'], ['Build nothing', 'Is baar line nahi'],
  ['Your turn · first haul', 'Tumhari baari · pehli trip'], ['Your turn · second haul', 'Tumhari baari · doosri trip'],
  ['Tap a ringed city to send the cube there, or pick another cube.', 'Gol ghere wala shehar dabao, maal wahan jaayega. Ya koi aur maal chuno.'],
  ['Tap a glowing cube on the map to haul it, or choose below.', 'Map pe chamakta maal dabao aur bhejo, ya neeche se chuno.'],
  ['No cube can reach a city of its colour on built track. Upgrade your locomotive or pass.', 'Bichhi line pe koi maal apne rang ke shehar tak nahi pahunch sakta. Engine bada karo ya baari chhodo.'],
  ['Pass', 'Baari chhodo'],
  ['You are watching this game.', 'Tum yeh game dekh rahe ho.'],
  ['They seem to be offline. The game waits for them to come back.', 'Lagta hai unka net chala gaya. Wapas aane tak game ruka hai.'],
  ['Their move appears as soon as they make it.', 'Unki chaal aate hi yahan dikhegi.'],
  ['income', 'kamai'], ['shares', 'share'], ['bills', 'kharcha'], ['Bills at the end of the round', 'Round ke end mein itna kharcha'],
  ['You', 'Tum'], ['Bot', 'Bot'], ['Offline', 'Offline'], ['Score if the game ended now', 'Game abhi khatam ho toh score'],
  ['builds first.', 'ki baari pehle.'], ['built nothing this round.', 'ne is round koi line nahi bichhayi.'], ['passed.', 'ne baari chhod di.'],
  ['The last train has run. Final scores are in.', 'Aakhri train chali gayi. Final score aa gaya.'],
  ['Lay this track for', 'Yeh line bichhane ka daam'],
  ['Whenever anyone hauls goods over it, your income rises by 1. It also scores 1 point at the end.', 'Jo bhi is line pe maal le jaaye, tumhari kamai 1 badhegi. Aakhir mein yeh line 1 point bhi degi.'],
  ['Cancel', 'Rehne do'], ['Close', 'Band karo'],
  ['Issue a share', 'Share becho'], ['Get', 'Abhi milenge'],
  ['Upgrade your locomotive', 'Engine bada karo'], ['Haul up to', 'Har trip mein maal jaayega'],
  ['Waiting here:', 'Yahan intezaar mein:'],
  ['A town: track can pass through, but it takes no deliveries, and new track can only start here if it joins your own.', 'Chhota station: line yahan se guzar sakti hai, par yahan maal nahi utarta. Yahan se nayi line tabhi shuru hogi jab woh tumhari apni line se judi ho.'],
  ['Shares', 'Share'], ['Locomotives', 'Engine'],
  // engine errors (pop-ups) and suggested moves
  ['You can only build track in the building phase.', 'Line sirf line bichhane ke time pe bichhti hai.'],
  ['Unknown route.', 'Aisa koi route nahi.'], ['That route already has track.', 'Is route pe line pehle se hai.'],
  ['Track must start at a city or join your own track.', 'Line kisi shehar se shuru karo, ya apni line se jodo.'],
  ['There is no such cube there.', 'Wahan aisa koi maal nahi.'], ['Choose where the cube goes.', 'Chuno, maal kahan jaayega.'],
  ['A delivery cannot visit the same place twice.', 'Ek trip mein ek jagah do baar nahi ja sakte.'],
  ['There is no track along that route.', 'Us route pe line nahi bichhi.'],
  ['The game is over.', 'Game khatam ho chuka hai.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalegi.'],
  ['In the building phase you can build track, issue a share, or finish.', 'Abhi line bichhao, share becho, ya line ka kaam khatam karo.'],
  ['Your locomotive is already the biggest.', 'Tumhara engine pehle se sabse bada hai.'],
  ['In a moving phase you can deliver a cube, upgrade your locomotive, or pass.', 'Trip ke time maal pahunchao, engine bada karo, ya baari chhodo.'],
];

const noPlayer = s => s.replace(/\byou \+/g, 'tum +');

/** The rewording look for ../reword.js (board) and swapper (pop-ups, suggested moves). */
export const DESI_RW = {
  title: DESI.title,
  rules: `<details class="rules" data-keep><summary>Rail Gaadi kaise khelte hain</summary><ul>
  <li><b>Goal:</b> aakhri round ke baad sabse zyada points. Points = kamai ×${INCOME_POINTS}, plus har bichhayi line pe 1, minus har share pe ${SHARE_POINTS}.</li>
  <li>Har round mein teen hisse: pehle <b>line bichhao</b>, phir <b>do trip</b>. Jiski kamai sabse kam, pehli baari uski.</li>
  <li><b>Line bichhao:</b> ek round mein max ${BUILDS} line. Line kisi shehar se shuru karo, ya apni line se jodo. Pahaad pe mehengi padti hai (₹2, ₹3 ya ₹4). Paise kam? ₹${SHARE_CASH} ke liye ek <b>share</b> becho.</li>
  <li><b>Trip:</b> kisi ki bhi bichhayi line pe ek maal apne rang ke shehar tak bhejo, jitni line tumhara engine kheench sake. Maal apne rang ke pehle shehar pe ruk jaata hai. Jiski line use hui, uski kamai 1 badhti hai.</li>
  <li>Trip ki jagah <b>engine bada</b> kar sakte ho: maal ek line aur aage jaayega (max ${MAX_LOCO}).</li>
  <li>Round ke end mein kamai lo, phir har share pe ₹1 aur engine ke har size pe ₹1 kharcha bharo. Na bhar sako toh kamai ghat jaati hai. Bahut zyada kamai har round thodi ghatti hai. Shehron mein naya maal aata hai.</li></ul></details>`,
  exact: BOARD,
  patterns: [
    // score lines in the shared results panel (income can be negative: "Income -10×3 …")
    ['^Income (-?\\d+)×(\\d+) \\+ (\\d+) links − (\\d+)×(\\d+) shares$', 'Kamai $1×$2 + $3 line − $4×$5 share'],
    // screen-reader labels on the map
    ['^Map of (.+)$', '$1 ka map'],
    [`^Lay track from (.+) to (.+) for ${C}(\\d+)$`, '$1 se $2 tak line bichhao, ₹$3'],
    ['^(.+), a town$', '$1, chhota station'],
    ['^(.+?), a (\\S+) city that takes (\\S+)(?:, holding (.+))?$', (m, n, c, g, h) => `${n}, ${c} shehar, yahan ${g} utarta hai${h ? `; intezaar mein: ${h}` : ''}`],
    [`^(${GOODS_RE}) in (.+)$`, '$2 mein $1'],
    // status
    ['^Your railway rules (.+)$', 'Poore $1 pe ab tumhari railway ka raaj!'],
    ["^(.+)'s railway rules (.+)$", 'Poore $2 pe ab $1 ki railway ka raaj!'],
    ['^Your turn to build · (\\d+) links? left$', 'Tumhari baari: line bichhao · $1 line baaki'],
    [`^You need cash\\. Issue a share for ${C}(\\d+), or finish\\.$`, 'Paise chahiye. ₹$1 ke liye share becho, ya line ka kaam khatam karo.'],
    [`^Issue a share \\(\\+${C}(\\d+)\\)$`, 'Share becho (+₹$1)'],
    ['^Best haul: \\+(\\d+) income$', 'Best trip: +$1 kamai'],
    ['^Upgrade locomotive to (\\d+)$', 'Engine bada karo: $1'],
    ['^(.+) is planning a route…$', '$1 route ka hisaab laga raha hai…'],
    ["^(.+)'s turn$", '$1 ki baari'],
    ['^Round (\\d+) of (\\d+)$', 'Round $1 / $2'],
    ['^income ([+-]?\\d+)$', 'kamai $1'],
    ['^(\\d+) shares?$', '$1 share'],
    ['^(\\d+) links?$', '$1 line'],
    ['^to (\\S+) cities · (\\d+) still to come$', '$1 shehron ko · $2 aur aayenge'],
    // log (the part after the bold name)
    [`^laid track from (.+) to (.+) for ${C}(\\d+)\\.$`, 'ne $1 se $2 tak ₹$3 mein line bichhayi.'],
    ['^issued a share \\((\\d+) now\\)\\.$', 'ne ek share becha (ab $1).'],
    ['^hauled (\\S+) from (.+?) to (.+?) \\((\\d+) links?: (.+) income\\)\\.$', 'ne $1 $2 se $3 pahunchaya ($4 line; kamai: $5).'],
    ['^upgraded to a (\\d+)-link locomotive\\.$', 'ne engine bada kiya: ab ek trip mein $1 line.'],
    ["^couldn't pay their bills and lost (\\d+) income\\.$", 'se kharcha nahi bhara gaya, kamai $1 ghat gayi.'],
    ['^Round (\\d+)\\. (\\d+) new goods arrived\\. (.+) has the lowest income, so builds first\\.$', 'Round $1. $2 naya maal aaya. Sabse kam kamai $3 ki, isliye pehli baari bhi.'],
    // sheets
    [`^\\. You'll have ${C}(\\d+) left\\.$`, '. Baaki bachenge ₹$1.'],
    [`^Lay track for ${C}(\\d+)$`, '₹$1 mein line bichhao'],
    ['^(\\d+) links? · income: (.+)$', (m, n, pay) => `${n} line · kamai: ${noPlayer(pay)}`],
    ['^Haul it \\(\\+(\\d+) income for you\\)$', 'Bhejo (tumhari kamai +$1)'],
    ['^Haul (\\S+)$', '$1 bhejo'],
    [`^now\\. From now on you pay ${C}1 more every round, and the share costs you (\\d+) points at the end\\.$`, '. Par ab se har round ₹1 zyada kharcha, aur aakhir mein yeh share $1 point kaatega.'],
    ['^You have (\\d+) shares?\\.$', 'Tumhare paas $1 share hain.'],
    [`^Issue for ${C}(\\d+)$`, '₹$1 mein becho'],
    [`^per delivery\\. Your bills rise by ${C}1 a round\\. This uses your haul\\.$`, 'tak. Har round kharcha ₹1 badhega. Is baar ki trip isi mein jaayegi.'],
    ['^Upgrade to (\\d+)$', 'Bada karo: $1'],
    ['^A (\\S+) city: it takes deliveries of (\\S+)\\. ?', '$1 shehar: yahan $2 utarta hai. '],
    ['Waiting here:$', 'Intezaar mein:'],
    ['No goods waiting here\\.', 'Yahan koi maal intezaar mein nahi.'],
    [' ?Holds up to (\\d+)\\.$', ' Max $1 maal reh sakta hai.'],
    ['^Deliver to a (\\S+) city: (.+)\\.$', (m, c, list) => `${c} shehar mein pahunchao: ${list.split(' or ').join(' ya ')}.`],
    [`^Each share gave ${C}(\\d+), costs ${C}1 every round, and −(\\d+) points at the end\\. Everyone starts with (\\d+)\\.$`, 'Har share se ₹$1 mile. Uska kharcha har round ₹1, aur aakhir mein −$2 point. Shuru mein sabke paas $3 share.'],
    [`^A locomotive of size N hauls goods up to N links\\. Each size costs ${C}1 a round\\. The biggest is (\\d+)\\.$`, 'Engine ka size jitna, maal utni line jaata hai. Har size ka kharcha har round ₹1. Sabse bada size: $1.'],
    ['^(.+) wins$', '$1 ki jeet'],
    ['^Income ×(\\d+) \\+ links built − (\\d+) per share\\.$', 'Kamai ×$1 + bichhayi line − har share pe $2.'],
    // engine errors with numbers, and suggested moves (shown outside the board)
    ['^You can build (\\d+) links a round\\.$', 'Ek round mein max $1 line.'],
    [`^That costs ${C}(\\d+) and you have ${C}(\\d+)\\. You can issue a share for ${C}(\\d+)\\.$`, 'Daam ₹$1, tumhare paas ₹$2. ₹$3 ke liye share bech sakte ho.'],
    ['^Your locomotive can haul (\\d+) links?\\. Upgrade it to go further\\.$', 'Tumhara engine $1 line tak jaata hai. Aage jaana hai toh engine bada karo.'],
    ['^The cube must stop at the first (\\w+) city\\.$', 'Maal ko pehle $1 shehar pe hi rukna hai.'],
    ['^This cube must go to a (\\w+) city\\.$', 'Yeh maal sirf $1 shehar jaayega.'],
    ['^You can issue at most (\\d+) shares\\.$', 'Max $1 share bech sakte ho.'],
    [`^Build track from (.+) to (.+) for ${C}(\\d+)$`, '$1 se $2 tak line bichhao, ₹$3'],
    [`^Issue a share for ${C}(\\d+) \\(−${C}1 a round, −(\\d+) points at the end\\)$`, '₹$1 ke liye share becho (har round −₹1, aakhir mein −$2 point)'],
    ['^Haul (\\w+) from (.+) to (.+) \\(\\+(\\d+) income for you\\)$', '$2 se $3 tak $1 bhejo (tumhari kamai +$4)'],
    ['^Upgrade your locomotive to (\\d+) links$', 'Engine bada karo: ek trip mein $1 line'],
  ],
  words: [
    ['Steamreach', DESI.title],
    // the engine's own names (errors and suggested moves use them)
    ...NODES.map((N, i) => [N.name, TOWNS[i]]),
    ['bricks', GOOD.r], ['cloth', GOOD.b], ['grain', GOOD.y], ['dye', GOOD.p], ['coal', GOOD.k],
    ['red', 'laal'], ['blue', 'neela'], ['yellow', 'peela'], ['purple', 'baingani'], ['black', 'kaala'],
  ],
};

/** How to play slides in Hinglish, in the same order as `slides` in howto.js. Grain becomes Patsan (jute). */
export const SLIDES_DESI = [
  {
    title: 'Pehle line, phir do trip',
    text: 'Har round mein teen hisse: sab pehle <b>line bichhate</b> hain, phir sab <b>pehli trip</b> aur <b>doosri trip</b> lagaate hain. Jis railway ki kamai sabse kam, pehli baari uski.',
  },
  {
    title: 'Line bichhao',
    text: `Ek round mein max <b>${BUILDS} line</b>. Line kisi shehar se shuru karo, ya apni line se jodo. Khula maidaan ₹2, pahaad ₹3, nadi aur lambi chadhaai ₹4.`,
  },
  {
    title: 'Share se line ka paisa',
    text: `Paise kam? ₹${SHARE_CASH} ke liye ek <b>share</b> becho. Har share ka kharcha har round ₹1, aur aakhir mein <b>−${SHARE_POINTS} point</b>. Toh soch samajh ke.`,
  },
  {
    title: 'Maal apne rang ke shehar',
    text: 'Pehle maal dabao, phir gol ghere wala shehar. Maal <b>kisi ki bhi bichhayi line</b> pe chalta hai aur apne rang ke pehle shehar pe ruk jaata hai. Jiski line use hui, use <b>+1 kamai</b>.',
  },
  {
    title: 'Bada engine',
    text: `Engine ka size jitna, ek trip mein maal utni line jaata hai. Trip ki jagah engine <b>bada</b> kar sakte ho (max ${MAX_LOCO}). Har size ka kharcha har round ₹1.`,
  },
  {
    title: 'Final score',
    text: `Har round ke end mein kamai lo, phir har share pe ₹1 aur engine ke har size pe ₹1 bharo. Aakhri round ke baad score: <b>kamai ×${INCOME_POINTS}</b>, plus har bichhayi line pe 1, minus har share pe ${SHARE_POINTS}.`,
  },
];

export const CAPS_DESI = { // captions inside the slide pictures
  'Build': 'Line', 'Haul': 'Trip',
  [`Share +£${SHARE_CASH}`]: `Share +₹${SHARE_CASH}`, '−£1 every round': 'har round −₹1', [`−${SHARE_POINTS} points at the end`]: `aakhir mein −${SHARE_POINTS} point`,
  'grain here': 'patsan yahan', 'grain city': 'patsan ka shehar', 'You +1 income': 'Tum +1 kamai', 'Rival +1 income': 'Doosra +1 kamai',
  'grain': 'patsan', '4 links away': '4 line door',
  [`income ×${INCOME_POINTS}`]: `kamai ×${INCOME_POINTS}`, 'links': 'line', [`shares ×${SHARE_POINTS}`]: `share ×${SHARE_POINTS}`,
};
