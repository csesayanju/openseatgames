// Desi Tadka look for Sootwater: "Karkhana", India's age of mills, mines and steel. Same map, rules and numbers;
// ../reword.js rewords the English board into Hinglish (Roman script, Hindi sentence flow; see docs/WORDS.md). The
// towns are real industrial towns from across India (the map is a game map, not a geographic one); the three ports
// are Bombay, Calcutta and Madras. Money is shown in rupees. Labour history is told plainly: the mills and mines were
// built by workers as much as by owners. Words: baari = a turn, chaal = a move, kaam = an action, daur = an age,
// nahar = a canal, rail line = a railway, raasta = a link, ilaaka = your network, goti = a cube, mandi = the market,
// aamdani = income, loan = a loan. Lines about an industry avoid ka/ki so they read right for every industry name.
import { NODES, TILES, LOAN, LOAN_INCOME, CANAL_COST, RAIL_COST, FIRST_SALE_BONUS, PORT_LINK } from './engine.js?v=my8tntzh';
import { PROLOGUE, TYPE_LORE, ERA_LORE, NODE_LORE } from './lore.js?v=my8tntzh';

// Same order as NODES in engine.js: 15 towns, then the ports (15 west, 16 north, 17 south-east).
const TOWNS = [ // matched to each town's industry slots
  ['Nagpur', 'Jamsetji Tata ne 1 January 1877 ko yahan Empress Mills kholi, usi din jab Queen Victoria ko Empress of India ka elaan hua. Paas hi Kamptee mein koyla nikalta tha.'],
  ['Jamshedpur', 'Pehle yeh Sakchi gaon tha. India ke pehle bade steel plant ke liye ise chuna gaya, kyunki kachcha loha, koyla, paani aur railway sab paas the. Jamsetji Tata ne chaudi sadkon aur chhaayadaar pedon wale shehar ka sapna dekha tha, par woh use dekhne ke liye zinda nahi rahe.'],
  ['Ghatsila', 'Ghatsila ki pahaadiyon mein puraane zamaane se taamba khoda jaata raha hai. 1930s mein Indian Copper Corporation ne Maubhandar mein ise pighlaana shuru kiya.'],
  ['Ahmedabad', 'Ranchhodlal Chhotalal ne 1861 mein Ahmedabad ki pehli cotton mill kholi. Pachaas saal mein shehar mein darjanon mills ho gayin, aur 1918 mein Gandhi ji ne mill workers ki behtar tankhwaah ki ladaai ki aguaai ki.'],
  ['Singareni', 'Geologist William King ko 1871 mein Yellandu ke paas koyla mila. Singareni Collieries aaj bhi Telangana bhar mein khadaanein chalaati hai.'],
  ['Bhadravati', 'Bhadra nadi kinare Sir M. Visvesvaraya ne 1923 mein Mysore Iron Works lagaaya, jo aas-paas ke jungle ki lakdi ka koyla jalaata tha.'],
  ['Sholapur', 'Sholapur ki mills ne yahan ki cotton chaddaron, yaani bedsheets, ko poore India mein mashhoor kar diya. Solapur chaddar ka GI tag hai.'],
  ['Jabalpur', 'Narmada kinare ek chauraahe ka shehar. 1904 mein yahan Gun Carriage Factory khuli, aur yahan ki potteries local fire-clay se pipe aur martaban banaati thin.'],
  ['Dhanbad', 'Jharia coalfield ka dil. 1926 mein mining engineers ki training ke liye yahan Indian School of Mines khula.'],
  ['Raniganj', 'India mein commercial koyla khudaai 1774 mein yahin shuru hui. Koyle ke upar wali mitti se shehar fire-bricks aur pottery bhi banaata tha.'],
  ['Coimbatore', 'Robert Stanes ne 1888 mein Coimbatore ki pehli cotton mill kholi. Shehar badhte-badhte South India ka Manchester ban gaya.'],
  ['Margherita', 'Assam ke door poorab mein Margherita aur Ledo mein 1880s se koyla nikla. Railway banaane wale Italian engineers ne shehar ka naam Italy ki Queen Margherita pe rakha.'],
  ['Kanpur', 'Kanpur ki Elgin Mills 1864 mein khuli, aur yahan ki tanneries fauj ke liye joote aur kaathiyan banaati thin. Shehar north ka sabse bada mill town ban gaya.'],
  ['Kulti', 'Kulti mein Bengal Iron Works ne 1875 mein pig iron banaana shuru kiya, paas ki khadaanon ke koyle se. India mein modern loha banaane ki shuruaat yahin se hui.'],
  ['Khurja', 'Western UP ka kumhaaron ka shehar, apni neeli glaze wali crockery ke liye mashhoor. Khurja pottery ka GI tag hai.'],
  ['Bombay', 'Deccan se cotton Bombay ke docks tak aata tha, aur Girangaon, yaani mill gaon, se kapda Arabian Sea ke paar jaata tha. 1982 ki mill workers ki hadtaal ek saal se bhi zyada chali.'],
  ['Calcutta', '1911 tak British India ki rajdhani. Jute, chai aur koyla 1892 mein khule Kidderpore docks se bahar jaata tha.'],
  ['Madras', '1644 mein shuru hua Fort St George East India Company ka India mein pehla qila tha. 1800s ke aakhir mein harbour banne tak jahaaz khule beach pe hi laade jaate the.'],
];
/** English town name → Desi (also used by the How to play captions). */
export const TOWN_DESI = Object.fromEntries(NODES.map((N, i) => [N.name, TOWNS[i][0]]));

const TN_DESI = { Colliery: 'Koyla khadaan', Ironworks: 'Loha karkhana', 'Cotton mill': 'Kapda mill', Pottery: 'Pottery' };
const TYPES_DESI = { // classic type → [story, a true fact]
  coal: ['Khadaanein koyle ki parton tak shaft khodti hain. Baaki har karkhane ki aag koyle se jalti hai, aur koyla sirf nahar aur rail ke raaste hi ja sakta hai.',
    'Jharia coalfield mein zameen ke neeche sau saal se zyada se aag jal rahi hai; pehli aag 1916 mein darj hui thi.'],
  iron: ['Loha karkhane koyla jala ke pahaadon ka kachcha loha pighlaate hain. Loha bailgaadi pe bhi aaraam se jaata hai, isliye kahin bhi kaam aa sakta hai.',
    'Tata Iron and Steel Company 1907 mein bani aur 1912 mein pehla steel banaya. 1919 mein Sakchi ka naam badal ke Jamsetji Tata ke naam pe Jamshedpur rakha gaya.'],
  mill: ['Kapda mills din-raat shifts mein soot kaatti aur kapda bunti hain. Jab tak nahar ya rail kapda port tak na pahunchaaye, uski koi keemat nahi.',
    'Cowasji Nanabhai Davar ne 1854 mein Bombay ki pehli cotton mill kholi. 1900 tak Girangaon ki mills mein hazaaron-hazaar mazdoor kaam karte the.'],
  pottery: ['Pottery ki bhatti ke liye loha chahiye aur jalaane ke liye koyla. Achhi crockery duniya bhar ke ports mein bikti hai.',
    'India ke kumhaar duniya ke sabse puraane kumhaaron mein hain: yahan sadiyon se glaze wali pottery banti aayi hai, aur Khurja jaise shehar aaj bhi bhattiyon mein ise pakaate hain.'],
};
const ERAS_DESI = {
  1: ['Nahar ka daur', '1854 mein khuli Ganges Canal, Proby Cautley ke survey ke baad, us waqt duniya ki sabse badi nahar thi. Coast ke saath Buckingham Canal naav se namak aur maal dhoti thi.'],
  2: ['Rail ka daur', '1863 mein Great Indian Peninsula Railway Bhor Ghat se Western Ghats chadhi, ek reversing station aur darjanon surangon ke saath. Ise banaate hue bahut se mazdoor maare gaye.'],
};
const PROLOGUE_DESI = 'Ek hi zindagi mein India ke kargha, kuein aur haftawaar haat wale gaon mein chimniyan uth gayin. Raniganj mein koyla khoda gaya, Bombay, Ahmedabad aur Coimbatore mein cotton mills khadi huin, aur 1907 mein Tatas ne Jharkhand ke jungle mein steel ka shehar shuru kiya. Pehle naharein aayin, phir railway. Yeh sab khada karne wale business houses aur ise chalaane wale mazdoor, dono pe bahas aaj bhi chai pe hoti hai.';

const ERRORS = [ // the server's messages (engine.js), shown in pop-ups
  ['No coal is linked to that town, and it has no link to a port to buy from the market.', 'Us shehar tak raaste se koyla nahi pahunchta, aur mandi se khareedne ke liye kisi port se bhi juda nahi hai.'],
  ['Unknown industry.', 'Aisa koi karkhana nahi hai.'],
  ['There is no building spot there.', 'Wahan banaane ki jagah nahi hai.'],
  ['That spot is taken.', 'Woh jagah pehle hi le li gayi hai.'],
  ['In the canal age you may have only one industry in each town.', 'Nahar ke daur mein har shehar mein tumhara ek hi karkhana ho sakta hai.'],
  ['Unknown route.', 'Aisa koi raasta nahi hai.'],
  ['That route is already built.', 'Yeh raasta pehle se bana hua hai.'],
  ['A new link must touch your network.', 'Naya raasta tumhare ilaake se juda hona chahiye.'],
  ['A railway needs 1 coal, linked to either end or bought through a port.', 'Rail line ke liye 1 koyla chahiye: kisi bhi sire se raaste ke zariye, ya port se khareeda hua.'],
  ['The game is over.', 'Game khatam ho chuka hai.'],
  ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'],
  ['Unknown move.', 'Yeh chaal nahi chalegi.'],
  ['Choose a mill or pottery to sell.', 'Bechne ke liye koi mill ya pottery chuno.'],
  ['You can only sell your own unsold mills and potteries.', 'Sirf apni bina biki mills aur potteries bech sakte ho.'],
  ['Your income is too low to borrow more.', 'Tumhari aamdani itni kam hai ki aur loan nahi milega.'],
];

const BOARD = [ // whole text nodes
  ['Map of the Vale', 'Mill towns ka naksha'], ['Your industries', 'Tumhare karkhane'], ['· tap one for its story', '· dabao, kahaani padho'],
  ['Markets and ports', 'Mandi aur ports'], ['Industrialists', 'Karkhanedaar'], ['The Sootwater gazette', 'Karkhana Samachar'],
  ['The canal age begins.', 'Nahar ka daur shuru.'], ['goes first.', 'se shuru.'], ['passed.', 'ne pass kiya.'],
  ['The canals are drained and the rail age begins.', 'Naharein sookh gayin, ab rail ka daur.'], ['The age of industry is over.', 'Karkhanon ka daur khatam.'],
  ['You built the greatest empire', 'Sabse bada business house tumhara!'],
  ['Start a rematch with the same players, or close the table.', 'Wahi players, ek aur baazi? Ya table band karo.'],
  ['Waiting for the host to start a rematch.', 'Host ke rematch shuru karne ka intezaar.'],
  ['See results', 'Result dekho'], ['Rematch', 'Ek aur baazi'], ['Sending…', 'Bhej rahe hain…'], ['One moment.', 'Bas ek second.'], ['Your turn', 'Tumhari baari'],
  ['Choose what to build.', 'Kya banaoge, chuno.'], ['none left', 'khatam'], ['Back', 'Wapas'],
  ["There's no route you can build right now.", 'Abhi koi raasta nahi ban sakta.'],
  ['Your first industry or link can go anywhere on the map.', 'Pehla karkhana ya raasta naqshe pe kahin bhi lag sakta hai.'],
  ['Nowhere to build yet (one of your industries per town in the canal age). Build a canal to reach a new town.', 'Abhi banaane ki jagah nahi (nahar ke daur mein har shehar mein tumhara ek hi karkhana). Naye shehar tak pahunchne ke liye nahar khudwao.'],
  ['Nowhere to build yet. Build a railway to reach a new town.', 'Abhi banaane ki jagah nahi. Naye shehar tak pahunchne ke liye rail line bichhao.'],
  ['Build, link, sell, borrow, or pass.', 'Banao, jodo, becho, loan lo, ya pass karo.'],
  ['Build', 'Banao'], ['Canal', 'Nahar'], ['Railway', 'Rail line'], ['Sell', 'Becho'], ['Pass', 'Pass'],
  ['You are watching this game.', 'Tum yeh game dekh rahe ho.'],
  ['They seem to be offline. The game waits for them to come back.', 'Lagta hai unka net chala gaya. Wapas aane tak game ruka hai.'],
  ['Their move appears as soon as they make it.', 'Unki chaal aate hi yahan dikhegi.'],
  ['Money', 'Paisa'], ['Income each round', 'Har round ki aamdani'], ['Points banked', 'Jama points'], ['If the age ended now', 'Daur abhi khatam ho toh'],
  ['income', 'aamdani'], ['this age', 'is daur'],
  ['You', 'Tum'], ['Close', 'Band karo'], ['Cancel', 'Rehne do'], ['Costs', 'Kharcha'],
  ['Ship goods to port', 'Maal port bhejo'],
  ['Selling scores each industry and raises your income. Choose which to sell:', 'Bechne pe har karkhane ko points milte hain aur aamdani badhti hai. Kya bechoge, chuno:'],
  ['Take a loan', 'Loan lo'], ['Get', 'Abhi milenge'],
  ['Cost', 'Daam'], ['Makes', 'Banata hai'], ['Link', 'Raasta'], ['Income', 'Aamdani'], ['sell', 'bikri'],
  ['Points from the canal age and the rail age (links + industries).', 'Nahar aur rail ke daur ke points (raaste + karkhane).'],
  ['Canal age', 'Nahar ka daur'], ['Rail age', 'Rail ka daur'],
];

const goodsD = s => s.replace(/cloth from cotton mills/g, 'kapda mills ka kapda').replace(/china from potteries/g, 'pottery ki crockery')
  .replace(/\bcloth\b/g, 'kapda').replace(/\bchina\b/g, 'crockery').replace(/ and /g, ' aur ');
const IND = '(Colliery|Ironworks|Cotton mill|Pottery)';

export const DESI = {
  title: 'Karkhana',
  wordmark: 'कारख़ाना',
  rules: `<details class="rules" data-keep><summary>Karkhana kaise khelte hain</summary><ul>
  <li>Do daur: pehle <b>nahar ka daur</b>, phir <b>rail ka daur</b>. Har round mein sab <b>2 kaam</b> karte hain (bilkul pehle round mein sirf 1). Is round sabse kam kharcha jiska, agle round pehli baari uski. Dono daur ke baad sabse zyada points wale ki jeet.</li>
  <li>Apne ilaake mein <b>karkhana banao</b>: jis shehar mein tumhara karkhana ya raasta ho. Pehla karkhana kahin bhi. Har type ka sabse neeche wala level pehle. Nahar ke daur mein har shehar mein tumhara ek hi karkhana.</li>
  <li><b>Koyla</b> bane hue raaston se aana chahiye (kisi ka bhi raasta), ya port se jude ho toh mandi se khareed lo. <b>Loha</b> kahin se bhi aa sakta hai. Koyla khadaan ya loha karkhane ki aakhri goti kharch hote hi maalik ko points.</li>
  <li>Port se judi nayi koyla khadaan, aur har naya loha karkhana, apni gotiyaan turant mandi mein bech ke nakad paate hain.</li>
  <li>Do shehar <b>jodo</b>: nahar ₹${CANAL_COST}; rail line ₹${RAIL_COST} aur 1 koyla.</li>
  <li>Kapda mill aur pottery aise port pe <b>becho</b> jo raaste se juda ho aur woh maal kharidta ho. Bechte hi points. Har daur mein har port pe pehli bikri pe ₹${FIRST_SALE_BONUS} extra.</li>
  <li><b>Loan</b>: abhi ₹${LOAN}, badle mein aamdani −${LOAN_INCOME}. Har round ke end mein sabko apni aamdani milti hai.</li>
  <li>Points wale karkhane aamdani badhaate hain. Har daur ke end mein woh points dete hain, aur har raasta apne dono siron ke points wale karkhanon ki raasta-value paata hai (port ho toh +${PORT_LINK}). Nahar ka daur khatam hote hi saari naharein aur level I ke karkhane hat jaate hain.</li></ul></details>`,
  exact: [
    [PROLOGUE, PROLOGUE_DESI],
    ...Object.keys(TYPES_DESI).flatMap(t => [[TYPE_LORE[t][0], TYPES_DESI[t][0]], [TYPE_LORE[t][1], TYPES_DESI[t][1]]]),
    ...[1, 2].flatMap(e => [[ERA_LORE[e][0], ERAS_DESI[e][0]], [ERA_LORE[e][1], ERAS_DESI[e][1]]]),
    ...NODE_LORE.map((t, i) => [t, TOWNS[i][1]]),
    ...ERRORS,
    ...BOARD,
  ],
  patterns: [
    // log lines (the part after the bold name)
    ['^built an? (.+?) (I{1,3}) in (.+?) for £(\\d+)(?:, selling (\\d+) (iron|coal) to the market for £(\\d+))?\\.$',
      (m, t, l, town, c, n, g, e) => `ne ${town} mein ${t} ${l} pe ₹${c} lagaaye${n ? `, aur ${n} ${g} mandi mein bech ke ₹${e} kamaaye` : ''}.`],
    ['^built a (canal|railway) from (.+) to (.+)\\.$', (m, k, a, b) => `ne ${a} se ${b} tak ${k === 'canal' ? 'nahar khudwaayi' : 'rail line bichhaayi'}.`],
    ['^shipped (.+)\\.$', (m, list) => 'ne ' + list.split(', ').map(x => x.replace(/^(cloth|china) from (.+) to (.+?)(?: \(\+£(\d+)\))?$/,
      (q, g, a, b, bn) => `${a} se ${goodsD(g)} ${b} tak${bn ? ` (+₹${bn})` : ''}`)).join(', ') + ' bheja.'],
    ["^'s (.+) in (.+) scored\\.$", ' ko points mile: $2 mein $1.'],
    ['^took a £(\\d+) loan\\.$', 'ne ₹$1 ka loan liya.'],
    ['^Round (\\d+)\\. (.+) spent least, so goes first\\.$', 'Round $1. Sabse kam kharcha $2 ka, toh pehli baari unki.'],
    ["^couldn't pay and lost (\\d+) points?\\.$", ' ke paas paise kam pade, $1 points kat gaye.'],
    ['^The (canal|rail) age is scored: (.+)\\.$', (m, k, l) => `${k === 'canal' ? 'Nahar' : 'Rail'} ke daur ka hisaab: ${l}.`],
    // turn box
    ['^Your turn · (\\d+) actions? left$', 'Tumhari baari · $1 kaam baaki'],
    ['^(.+) is scheming…$', '$1 hisaab laga raha hai…'],
    ['^(\\d+) actions? left in their turn\\.$', 'Is baari mein $1 kaam aur baaki.'],
    ["^(.+)'s turn$", '$1 ki baari'],
    ['^(.+) built the greatest empire$', 'Sabse bada business house $1 ka!'],
    ['^· round (\\d+) of (\\d+)$', '· round $1/$2'],
    ['^Tap a glowing spot to build your (.+) (I{1,3})\\.$', 'Chamakti jagah dabao aur apna $1 $2 banao.'],
    ['^Tap a glowing route to build a canal \\(£(\\d+)\\)\\.$', 'Chamakta raasta dabao aur nahar khudwao (₹$1).'],
    ['^Tap a glowing route to build a railway \\(£(\\d+) \\+ 1 coal\\)\\.$', 'Chamakta raasta dabao aur rail line bichhao (₹$1 + 1 koyla).'],
    ['^Sell \\((\\d+)\\)$', 'Becho ($1)'],
    ['^Loan £(\\d+)$', 'Loan ₹$1'],
    ['^income ([+-]?\\d+)$', 'aamdani $1'],
    ['^(\\d+) loans?$', '$1 loan'],
    ['^spent £(\\d+)$', 'kharcha ₹$1'],
    ['^(\\d+) left(?: · \\+£(\\d+))?$', (m, n, b) => `${n} baaki${b ? ` · +₹${b}` : ''}`],
    ['^(Coal|Iron) · buy at$', '$1 · bhaav'],
    [' · no spot$', ' · jagah nahi'],
    ['(\\d+) spots?$', '$1 jagah'],
    // the map (screen-reader labels)
    ['^Link (.+) and (.+)$', '$1 aur $2 ko jodo'],
    ['^(.+), port, buys (.+), (\\d+) more this age$', (m, n, g, k) => `${n}, port: ${goodsD(g)} kharidta hai, is daur mein aur ${k}`],
    [`^(.+)'s ${IND} (I{1,3})(, scored)?$`, (m, n, t, l, f) => `${n}: ${t} ${l}${f ? ', points mil chuke' : ''}`],
    [`^${IND} (I{1,3}), scored$`, '$1 $2, points mil chuke'],
    ['^Build in (.+)$', '$1 mein banao'],
    // sheets
    ['^in (.+)$', '$1 mein'],
    ['^\\(£(\\d+) to build, plus £(\\d+) for market cubes\\)\\.$', '(banaane ke ₹$1, aur mandi ki gotiyon ke ₹$2).'],
    ['^(Coal|Iron): (.+)\\.$', (m, k, list) => `${k}: ${list.split('; ').map(part => part.split(', ').map(x => x
      .replace(/^(\d+) from your (.+) in (.+)$/, (q, n, t, town) => `${n} ${town} se (tumhara maal)`)
      .replace(/^(\d+) from (.+)'s (.+) in (.+)$/, (q, n, who, t, town) => `${n} ${town} se (${who} ka maal)`)
      .replace(/^(\d+) bought from the market for £(\d+)$/, (q, n, c) => `${n} mandi se, ₹${c}`)).join(', ')).join('; ')}.`],
    ['^Scores (\\d+) points? and \\+(\\d+) income once (?:its (\\d+) cubes are used|it is sold to a port)\\. Each link beside it gets \\+(\\d+)\\.$',
      (m, vp, inc, cubes, link) => `${cubes ? `Saari ${cubes} gotiyaan kharch hote hi` : 'Port pe bikte hi'} ${vp} points aur aamdani +${inc}. Bagal ke har raaste ko +${link}.`],
    ['^Build for £(\\d+)$', '₹$1 mein banao'],
    ['^If the age ended now this link would score (\\d+) points?\\. It grows as industries at either end are scored\\.$',
      'Daur abhi khatam ho toh is raaste ko $1 points milenge. Dono siron ke karkhanon ko points milte hi yeh badhega.'],
    [`^${IND} in (.+) → (.+)$`, '$1 ($2) → $3'],
    ["^\\+(\\d+) points at the age's end, \\+(\\d+) income$", 'daur ke end mein +$1 points, aamdani +$2'],
    ['^Sell (\\d+)$', '$1 becho'],
    ['^now\\. Your income drops from (-?\\d+) to (-?\\d+) for the rest of the game\\.$', '. Badle mein baaki game tumhari aamdani $1 se ghat ke $2 ho jaayegi.'],
    ['^Borrow £(\\d+)$', '₹$1 ka loan lo'],
    ['^A port\\. Buys (.+): (\\d+) more this age(?:, and the first sale earns £(\\d+))?\\. Links here score \\+(\\d+)\\.$',
      (m, g, n, b, l) => `Yeh port ${goodsD(g)} kharidta hai: is daur mein aur ${n}${b ? `, aur pehli bikri pe ₹${b} extra` : ''}. Yahan aane wale har raaste ko +${l}.`],
    ['^Spots for: (.+)\\.$', (m, l) => `Jagah: ${l.replace(/ or /g, ' ya ')}.`],
    ['^(.+) · scored$', '$1 · points mil chuke'],
    ['^(.+) · (\\d+) left$', '$1 · $2 goti baaki'],
    ['^(.+) · not sold yet$', '$1 · abhi bika nahi'],
    ['^£(\\d+)((?:\\+\\d+[ci])+)$', (m, c, rest) => `₹${c}${rest.replace(/\+(\d+)c/g, (q, n) => ` + ${n} koyla`).replace(/\+(\d+)i/g, (q, n) => ` + ${n} loha`)}`],
    ['^Canals cost £(\\d+)\\. When this age ends, canals and level I industries are removed\\.$', 'Nahar ₹$1 ki. Yeh daur khatam hote hi saari naharein aur level I ke karkhane hat jaate hain.'],
    ['^Railways cost £(\\d+) and 1 coal\\. This is the last age\\.$', 'Rail line ₹$1 aur 1 koyla ki. Yeh aakhri daur hai.'],
    ['^(.+) wins$', '$1 ki jeet'],
    ['^Canal (\\d+)', 'Nahar $1'],
    // the server's messages with names or numbers in them
    ['^You have no (.+) tiles left\\.$', 'Tumhare paas $1 ki koi tile nahi bachi.'],
    ["^That spot can't hold an? (.+)\\.$", 'Us jagah pe $1 ki jagah nahi hai.'],
    ["^(.+) isn't in your network\\. Build where you already have an industry or a link\\.$", '$1 tumhare ilaake mein nahi hai. Wahin banao jahan tumhara karkhana ya raasta pehle se ho.'],
    ['^That costs £(\\d+) and you have £(\\d+)\\.$', 'Kharcha ₹$1, tumhare paas ₹$2.'],
    ['^No linked port will buy from (.+) right now\\.$', 'Abhi koi juda port $1 se maal nahi kharidega.'],
    // suggested moves
    ['^Build an? (.+?) (I{1,3}) in (.+) for £(\\d+)$', '$3 mein $1 $2 banao, ₹$4'],
    ['^Build a (canal|railway) from (.+) to (.+) for £(\\d+)$', (m, k, a, b, c) => `${a} se ${b} tak ${k === 'canal' ? 'nahar khudwao' : 'rail line bichhao'}, ₹${c}`],
    ['^Sell (?:your|\\d+) (.+ in .+)$', (m, l) => l.split(', ').map(x => x.replace(/^(.+) in (.+)$/, (q, t, town) => `${t} (${town})`)).join(', ') + ' becho'],
    ['^Take a £(\\d+) loan \\(income −(\\d+)\\)$', '₹$1 ka loan lo (aamdani −$2)'],
    // any money left
    ['£(\\d+)', '₹$1'], ['£', '₹'],
  ],
  words: [
    ['Sootwater', 'Karkhana'],
    ...Object.entries(TOWN_DESI),
    ...Object.entries(TN_DESI).flatMap(([en, d]) => [[en, d], [en.toLowerCase(), d.toLowerCase()]]),
    ['coal', 'koyla'], ['Coal', 'Koyla'], ['iron', 'loha'], ['Iron', 'Loha'], ['cloth', 'kapda'], ['china', 'crockery'],
    ['Canal', 'Nahar'], ['canal', 'nahar'], ['Railway', 'Rail line'], ['railway', 'rail line'],
    ['income', 'aamdani'],
  ],
};

/** How to play slides in Hinglish, in the same order as `slides` in howto.js. */
export const SLIDES_DESI = [
  {
    title: 'Karkhanon ke do daur',
    text: 'Karkhana do daur mein khelte hain: pehle <b>nahar ka daur</b>, phir <b>rail ka daur</b>. Har round mein sab <b>2 kaam</b> karte hain (pehle round mein sirf 1). Jiska kharcha sabse kam, agle round pehli baari uski. Dono daur ke baad sabse zyada points wale ki jeet.',
  },
  {
    title: 'Karkhana banao',
    text: 'Paise do aur apna agla karkhana aise shehar mein lagao jahan us type ki jagah khaali ho. Pehle ke baad sirf <b>apne ilaake</b> mein: jahan tumhara karkhana ya raasta ho. Har type ka sabse neeche wala level pehle.',
  },
  {
    title: 'Koyla raaste se, loha kahin se bhi',
    text: 'Koyla bane hue raaston (kisi ke bhi) se pahunchna chahiye: paas ki koyla khadaan se, ya port ke zariye mandi se. Loha kisi bhi loha karkhane ya mandi se aa sakta hai. Mandi jitni khaali, bhaav utna ooncha.',
  },
  {
    title: 'Kharch karo, points pao',
    text: 'Koyla khadaan aur loha karkhane mein gotiyaan hoti hain. <b>Aakhri goti</b> kharch hote hi (kisi ne bhi ki ho) tile palat jaati hai: maalik ko points, aur aamdani bhi badhti hai. Naya loha karkhana, aur port se judi nayi koyla khadaan, gotiyaan mandi mein bech ke nakad paate hain.',
  },
  {
    title: 'Shehar jodo',
    text: `<b>Nahar</b> ₹${CANAL_COST} ki. Rail ke daur mein <b>rail line</b> ₹${RAIL_COST} aur 1 koyla ki. Raaste tumhara ilaaka badhaate hain, koyla laate hain, aur mills aur potteries ko ports se jodte hain.`,
  },
  {
    title: 'Port pe becho',
    text: `Kapda mill aur pottery ko points tab milte hain jab tum unhe aise juday hue port pe <b>becho</b> jise woh maal chahiye. Har port ek daur mein thode hi khareedta hai, aur har daur mein har port pe pehli bikri pe <b>₹${FIRST_SALE_BONUS}</b> extra.`,
  },
  {
    title: 'Aamdani aur loan',
    text: `Har round ke end mein sabko apni <b>aamdani</b> milti hai. Paise kam pad gaye? <b>Loan</b> lo: abhi ₹${LOAN}, par aamdani hamesha ke liye ${LOAN_INCOME} ghat jaati hai.`,
  },
  {
    title: 'Har daur ka hisaab',
    text: `Har daur ke end mein palte hue karkhane points dete hain. Har raasta apne dono siron ke palte hue karkhanon ki <b>raasta-value</b> paata hai (port ho toh +${PORT_LINK}). Phir rail ke daur ke liye saari naharein aur level I ke karkhane hata diye jaate hain.`,
  },
];
// Captions inside the slide pictures (town names come from the Desi map).
export const CAPS_DESI = {
  ...TOWN_DESI,
  'Port': 'Port',
  'Canal age': 'Nahar ka daur',
  'Rail age': 'Rail ka daur',
  'Most points wins': 'Sabse zyada points jeete',
  'Coal: by link only': 'Koyla: sirf raaste se',
  'Iron: from anywhere': 'Loha: kahin se bhi',
  '2 left': '2 baaki',
  'Scored': 'Points mile',
  [`+${TILES.iron[0].inc} income`]: `aamdani +${TILES.iron[0].inc}`,
  'Cloth sold': 'Kapda bika',
  [`+£${FIRST_SALE_BONUS} first sale`]: `pehli bikri +₹${FIRST_SALE_BONUS}`,
  [`Loan +£${LOAN}`]: `Loan +₹${LOAN}`,
  [`income −${LOAN_INCOME}`]: `aamdani −${LOAN_INCOME}`,
};
