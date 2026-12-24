// Desi Tadka look for Farholm: "Konkan", parivaar basane nikle hain ek taapu pe, Konkan ke samundar mein. Same rules
// and numbers; only names, words, stories and colours change (see view.js). Hinglish in Roman script with a Hindi
// sentence flow (docs/WORDS.md): tum for the player, no gender guesses for other players.
// timber = lakdi, turf = mitti (laal jambha mitti), fish = machhli, barley = chawal, stone = patthar; village = gaon,
// town = shehar, gale = toofan, harbour = bandargah, Storm Watch = Pehredaar, Landmark = Purana Qila, levy = Lagaan.
import { RATE, HARBOUR_RATE, GOOD_RATE, DUEL_RATE, OFFERS, HAND_SAFE, ROAD_MIN, GUARD_MIN, TITLE_POINTS, WIN, QUICK_WIN, PIECES, CARDS } from './engine.js?v=my15km15';

const aur = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} aur ${xs[xs.length - 1]}`);
const GOOD = { wood: 'Lakdi', turf: 'Mitti', fish: 'Machhli', grain: 'Chawal', stone: 'Patthar' };
const CARD = { watch: 'Pehredaar', mark: 'Purana Qila', crew: 'Sadak Toli', wreck: 'Samundar ka Tohfa', levy: 'Lagaan' };
const CARD_TEXT = { watch: 'Toofan hatao aur ek card lo. Bade Pehre mein ginti hoti hai.', mark: 'Chhupa hua 1 point. Ise khelna nahi padta.', crew: '2 sadkein muft mein banao.', wreck: 'Bank se koi bhi 2 cheezein lo.', levy: 'Ek cheez ka naam lo: sabke paas jitni hai, sab tumhari.' };

export const DESI = {
  title: 'Konkan', good: GOOD, stop: '.',
  land: { wood: 'sagwan ka jungle', turf: 'laal mitti', fish: 'machhli ki khaadi', grain: 'dhaan ka khet', stone: 'patthar ki khadaan', bare: 'nangi chattan' },
  list: aur, amount: (n, g) => `${n} ${g}`,
  goal: n => `pehle ${n} points, uski jeet`, yourTurn: 'Tumhari baari', turnOf: n => `${n} ki baari`, watching: 'Tum yeh game dekh rahe ho.', sending: 'Bhej rahe hain…', over: n => `Taapu pe ${n} ki jeet`,
  startYou: 'Apna pehla thikana chuno', startHint: 'Gaon ke liye ek kona dabao, phir uske bagal ka kinara, sadak ke liye.', startHint2: 'Doosra gaon apne har tile se ek card bhi laata hai.', startOf: n => `${n} jagah dhoondh rahe hain`, startEdge: 'Ab uske bagal ka ek kinara dabao, sadak ke liye.',
  rollYou: 'Paase phenko', rollHint: 'Jis tile pe woh number hai, uske aas-paas ke gaon aur shehar ko maal milta hai.', roll: 'Paase phenko', dice: (a, b) => `Paase pe ${a} aur ${b}: kul ${a + b}`,
  mainHint: 'Banao, len-den karo, card khelo, ya baari khatam karo.', waitHint: 'Tab tak apni agli chaal soch lo.',
  loseYou: n => `Toofan tumhare ${n} card le jaayega`, loseHint: n => `Jo card dene hain, unhe dabao. ${n} aur.`, loseOk: 'Yeh de do', loseWait: 'Baaki log card de rahe hain', loseWaitHint: `7 aaya hai: jiske paas ${HAND_SAFE} se zyada card, uske aadhe gaye.`,
  galeYou: 'Toofan ko hatao', galeHint: 'Ek tile dabao. Jab tak toofan wahan hai, woh tile kuch nahi degi, aur wahan ke ek player ka ek card tumhara.', galeOf: n => `${n} toofan hata rahe hain`, galeWho: 'Kiska card loge', galeOk: 'Toofan yahan bhejo', galeCard: 'Pehredaar: toofan kahan jaaye?',
  offerYou: 'Tumhare liye ek sauda', offerWait: 'Table pe ek sauda hai', offerMine: 'Tumhara sauda table pe hai',
  got: (n, what) => `${n} +${what}`, noGains: 'Is baar kisi ko kuch nahi mila.',
  points: 'points', of: (a, b) => `${b} mein se ${a}`,
  mapH: 'Taapu', hexLabel: (land, n, gale) => `${land}${n ? `, number ${n}` : ''}${gale ? ', yahan toofan hai' : ''}`, harbourAny: `Bandargah: koi bhi ${HARBOUR_RATE} ek jaise do, 1 lo`, harbourGood: g => `Bandargah: ${GOOD_RATE} ${g} do, 1 lo`,
  place: aur, sea: 'samundar', bareAt: 'nangi chattan',
  cornerLabel: at => `Yahan gaon, ${at} ke paas`, townLabel: at => `Yahan shehar banao, ${at} ke paas`, edgeLabel: at => `Yahan sadak, ${at} ke beech`, hexPick: (land, n, who) => `Toofan yahan: ${land}${n ? ` ${n}` : ''}${who ? `, ${who}` : ''}`,
  hasVillage: (n, at) => `${n} ka gaon, ${at} ke paas`, hasTown: (n, at) => `${n} ka shehar, ${at} ke paas`, hasRoad: n => `${n} ki sadak`,
  confirm: { road: 'Sadak banao', village: 'Gaon basao', town: 'Shehar banao', start: 'Yahan bas jao' }, confirmHint: 'Pakka karne ke liye wahi jagah phir dabao, ya button.', cancel: 'Rehne do',
  pick: { road: 'Sadak ke liye ek kinara dabao.', village: 'Gaon ke liye ek kona dabao.', town: 'Kaunsa gaon shehar banega? Use dabao.' },
  handH: n => `Tumhara maal: ${n} card`, risk: `${HAND_SAFE} se zyada card: 7 aaya toh aadhe gaye.`,
  build: { road: 'Sadak', village: 'Gaon', town: 'Shehar', card: 'Khaas card' }, buildH: 'Banao', left: n => `${n} baaki`, costs: xs => `lagega ${xs}`, free: n => `${n} muft sadak`,
  trade: 'Len-den', tradeH: 'Len-den', end: 'Baari khatam', noSpot: { road: 'Sadak ke liye jagah nahi bachi.', village: 'Pehle sadak ko kisi khaali kone tak le jao.', town: 'Shehar banane ke liye koi gaon nahi hai.' },
  cardsH: 'Tumhare khaas card', card: CARD, cardText: CARD_TEXT,
  play: 'Khelo', newCard: 'agli baari se chalega', onePlayed: 'Is baari ka card khel chuke ho.', wreckPick: 'Bank se 2 cheezein chuno', wreckOk: 'Le lo', levyPick: 'Kis cheez ka lagaan?', noCards: 'Abhi koi nahi. Ek card ke liye Machhli, Chawal aur Patthar lagte hain.',
  players: 'Players', bot: 'Bot', you: 'Tum', offline: 'Offline', acting: 'baari chal rahi hai', thinking: 'soch rahe hain', losing: 'card de rahe hain',
  cards: n => `${n} card`, actionCards: n => `${n} khaas`, longH: 'Lambi Sadak', guardH: 'Bada Pehra', roadLen: n => `sadak ${n}`, watchN: n => `pehre pe ${n}`,
  bankLow: xs => `Bank mein kam bacha hai: ${xs}.`, bankOut: g => `${g} khatam`, deck: n => `${n} khaas card bik rahe hain.`,
  logH: 'Taapu ki khabar', storiesH: 'Konkan ke kisse', close: 'Band karo',
  log: {
    begin: n => `Taapu khaali hai. Pehle ${n} ki baari.`, start: (n, xs) => `${n} ne ek gaon basaya${xs ? ` aur ${xs} paaya` : ''}.`, turn: n => `Ab ${n} ki baari.`, roll: (n, k) => `${n} ka paasa: ${k}.`, seven: n => `${n} ka paasa 7: toofan aaya!`,
    short: xs => `Bank mein ${xs} khatam.`, lose: (n, k) => `Toofan ${n} ke ${k} card le gaya.`, gale: (n, h) => `${n} ne toofan yahan bheja: ${h}.`, watch: (n, h) => `${n} ne Pehredaar khela, toofan gaya: ${h}.`, took: (q, g) => `${q} ka ${g || 'ek card'} ud gaya.`,
    road: n => `${n} ne sadak banayi.`, village: n => `${n} ne gaon basaya.`, town: n => `${n} ne shehar banaya.`, buy: (n, c) => `${n} ne khaas card khareeda${c ? `: ${c}` : ''}.`, crew: n => `${n} ne Sadak Toli bulayi: 2 sadkein muft.`, wreck: (n, xs) => `Samundar ne ${n} ko diya: ${xs}.`, levy: (n, g, k) => `${n} ne ${g} ka lagaan liya: ${k} card.`,
    bank: (n, a, b) => `${n} ne bank ko ${a} diya, ${b} liya.`, offer: (n, a, b) => `${n} ka sauda: ${a} dega, ${b} lega.`, yes: n => `${n} raazi.`, no: n => `${n} ne mana kiya.`, counter: (n, a, b) => `${n} ki shart: ${a} ke badle ${b}.`, deal: (n, q, a, b) => `${n} ne ${q} ko ${a} diya, ${b} liya.`,
    longest: (n, k) => `Lambi Sadak ab ${n} ki: ${k}.`, noroad: 'Lambi Sadak ab kisi ki nahi.', guard: (n, k) => `Bada Pehra ab ${n} ka: ${k}.`, over: (n, k) => `${k} points ke saath ${n} ki jeet!`,
  },
  detail: (v, t, m, road, guard) => [`${v} gaon`, `${t} shehar`, m ? `${m} qila` : '', road ? 'Lambi Sadak' : '', guard ? 'Bada Pehra' : ''].filter(Boolean).join(' · '), note: n => `Pehle ${n} points wale ki jeet.`,
  bankWhy: (r, g) => `Ek card ke liye bank ${r} ${g} maangta hai.`, bankCount: n => `Itne mein bank ${n} card dega.`, bankEmpty: 'Bank ke paas itna maal nahi hai.',
  trades: {
    give: 'Tum doge', get: 'Tum loge', offer: 'Sabse poochho', bank: 'Bank se badlo', clear: 'Saaf karo', cancel: 'Wapas',
    hint: 'Dono taraf ka maal chuno. Phir sabse poochho, ya bank se badlo.',
    left: n => (n ? `Is baari mein ${n} saude aur.` : 'Is baari ke saude khatam.'),
    add: (side, name, n) => `${side}: 1 ${name} jodo, abhi ${n}`, less: (side, name, n) => `${side}: 1 ${name} hatao, abhi ${n}`,
    rate: n => `bank ${n}:1`, list: aur, some: (n, name) => `${n} ${name}`, nothing: 'abhi kuch nahi',
    offerFrom: name => `${name} ka sauda`, yours: 'Tumhara sauda', between: 'Ek sauda chal raha hai',
    youGet: 'Milega', youGive: 'Dena hoga', theyGive: 'Dega', theyGet: 'Lega',
    yes: 'Manzoor', no: 'Nahi', counter: 'Apni shart', sendCounter: 'Shart bhejo', counterHint: 'Batao, iske badle kya loge aur kya doge.',
    cant: 'Jo maanga hai, woh tumhare paas nahi hai.', waiting: 'soch rahe hain…', saidYes: 'raazi', saidNo: 'mana kiya', saidCounter: 'ki shart:',
    deal: name => `${name} se sauda pakka`, close: 'Sauda hatao', nobody: 'Koi raazi nahi hua.', wait: 'Baaki logon ke jawab ka intezaar.', cantPay: 'Iske liye tumhare paas maal nahi hai.',
  },
  prologue: 'Samundar ke kinare Konkan mein mitti laal hai, dhaan hara, aur June mein aasmaan kaala. Paas ke is taapu pe ab tak sirf hawa ka raaj tha. Ab kuch parivaar naav se utre hain, kulhaadi, jaal aur dhaan ke beej leke. Achhi zameen bahut hai, par sab ek jagah nahi, isliye padosi se len-den toh karna hi padega. Gaon sahi kone pe basao, sadak jodte jao, aur chhat ke kavelu kas ke baandhna: toofan poochh ke nahi aata.',
  stories: [
    ['Laal patthar', 'Konkan ke puraane ghar jambha patthar ke hain, yaani laterite. Zameen se nikalte waqt yeh itna naram hota hai ki kaat ke eent bana lo, aur hawa lagte lagte sakht ho jaata hai.'],
    ['Dhaan ki ropai', 'Pehli baarish ke baad Konkan mein dhaan ki ropai hoti hai. Ghutnon tak keechad, haath mein hare paudhe, aur poora gaon ek saath khet mein.'],
    ['Samundar mein qila', 'Malvan ke saamne, ek chattani taapu pe Sindhudurg khada hai. Shivaji Maharaj ne ise 1664 mein banwana shuru kiya tha. Charon taraf samundar, aur andar meethe paani ke kuen.'],
    ['Sagwan ki naav', 'Is kinare ki naavein sagwan ki lakdi se banti aayi hain. Sagwan mein apna tel hota hai, isliye khaara paani bhi use jaldi nahi sadaata.'],
  ],
  rules: `<details class="rules" data-keep><summary>Konkan kaise khelte hain</summary><ul>
  <li><b>Jeet:</b> apni baari pe sabse pehle ${WIN} points banao (quick game mein ${QUICK_WIN}). Gaon ka 1 point, shehar ke 2.</li>
  <li><b>Basna:</b> pehle baari-baari se, phir ulte kram mein, sab do gaon basate hain, har ek ke saath ek sadak. Doosra gaon apne har tile se ek card laata hai. Do gaon ke beech kam se kam do kinaron ka faasla rahega.</li>
  <li><b>Tumhari baari:</b> paase phenko. Jis tile pe woh number hai, uske konon ke gaon ko 1 card milta hai, shehar ko 2. Phir jitna chaaho banao, len-den karo, card khelo. Bank ke paas sabko dene layak maal na ho toh woh cheez kisi ko nahi milti. Sirf ek hi player ka haq ho, toh jo bacha hai use milega.</li>
  <li><b>Banana:</b> sadak mein Lakdi aur Mitti. Gaon mein Lakdi, Mitti, Machhli aur Chawal, aur woh apni hi sadak pe basta hai. Gaon ko shehar banane mein 2 Chawal aur 3 Patthar. Khaas card mein Machhli, Chawal aur Patthar. Tumhare paas ${PIECES.road} sadkein, ${PIECES.village} gaon aur ${PIECES.town} shehar hain.</li>
  <li><b>Len-den:</b> bank ${RATE} ek jaise card leke 1 deta hai. Bandargah pe gaon ho toh ${HARBOUR_RATE} mein 1, aur jis bandargah pe cheez bani hai wahan woh cheez ${GOOD_RATE} mein 1. Ya ek baari mein ${OFFERS} saude tak sabke saamne rakho: sab ek saath haan, na, ya apni shart bolte hain, aur tum chunte ho kisse sauda karna hai.</li>
  <li><b>7 aaya toh toofan:</b> jiske paas ${HAND_SAFE} se zyada card, woh aadhe de deta hai (neeche round). Paasa phenkne wala toofan ko doosre tile pe bhejta hai. Jab tak toofan wahan hai, woh tile kuch nahi deti. Aur wahan jiska gaon ya shehar hai, un mein se ek ka ek card bina dekhe le lo.</li>
  <li><b>Khaas card:</b> ek baari mein ek, aur jis baari khareeda usme nahi. ${Object.keys(CARDS).map(c => `<i>${CARD[c]}</i> (${CARDS[c]}): ${CARD_TEXT[c]}`).join(' ')} Pehredaar paase phenkne se pehle bhi khel sakte ho.</li>
  <li><b>Lambi Sadak:</b> ${ROAD_MIN} ya zyada ki sabse lambi judi hui sadak ke ${TITLE_POINTS} points. Beech mein kisi aur ka gaon aa jaaye toh sadak toot jaati hai. <b>Bada Pehra:</b> sabse zyada Pehredaar khelo, kam se kam ${GUARD_MIN}, toh ${TITLE_POINTS} points. Dono chheenne ke liye barabari kaafi nahi, aage nikalna padega.</li>
  <li><b>Do players ho toh</b> len-den ke liye log kam hain, isliye bank poore game mein dono se ${DUEL_RATE} mein 1 leta hai. Baaki sab wahi.</li></ul></details>`,
  // the app's pop-ups (server errors) and suggested moves
  exact: [
    ['The game is over.', 'Game khatam ho gaya.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalti.'], ['You can’t do that now.', 'Yeh abhi nahi ho sakta.'],
    ['Choose a corner for your village and an edge for your road first.', 'Pehle gaon ka kona aur sadak ka kinara chuno.'], ['First choose which cards you lose.', 'Pehle chuno kaunse card doge.'], ['Move the gale first.', 'Pehle toofan ko hatao.'],
    ['Answer the offer first.', 'Pehle saude ka jawab do.'], ['Roll the dice first.', 'Pehle paase phenko.'], ['There is a road there already.', 'Wahan pehle se sadak hai.'], ['A road has to join your own road or building.', 'Sadak tumhari apni sadak ya gaon se judni chahiye.'],
    ['You have built all your roads.', 'Tumhari saari sadkein ban chuki hain.'], ['You don’t have the goods for a road.', 'Sadak ke liye maal kam hai.'], ['Buildings must be at least two edges apart.', 'Do gaon ke beech kam se kam do kinaron ka faasla chahiye.'],
    ['A village has to stand on your own road.', 'Gaon tumhari apni sadak pe hi basega.'], ['You have built all your villages. Turn one into a town first.', 'Saare gaon bas chuke. Pehle ek ko shehar banao.'], ['You don’t have the goods for a village.', 'Gaon ke liye maal kam hai.'],
    ['Only one of your own villages can become a town.', 'Sirf tumhara apna gaon hi shehar ban sakta hai.'], ['You have built all your towns.', 'Tumhare saare shehar ban chuke hain.'], ['You don’t have the goods for a town.', 'Shehar ke liye maal kam hai.'],
    ['There are no action cards left.', 'Khaas card khatam ho gaye.'], ['You don’t have the goods for an action card.', 'Khaas card ke liye maal kam hai.'], [`You can make at most ${OFFERS} offers in one turn.`, `Ek baari mein ${OFFERS} saude hi ho sakte hain.`],
    ['You don’t have the goods you are offering.', 'Jo de rahe ho, woh tumhare paas nahi hai.'], ['Your first roads start at the village you just placed.', 'Shuru ki sadak usi gaon se nikalni chahiye.'], ['You don’t have those cards.', 'Yeh card tumhare paas nahi hain.'],
    ['Choose a hex for the gale.', 'Toofan ke liye ek tile chuno.'], ['The gale has to move to another hex.', 'Toofan ko kisi doosre tile pe bhejna hoga.'], ['Choose a player on that hex to take a card from.', 'Us tile pe kiska card loge, yeh chuno.'],
    ['That card can’t be played.', 'Yeh card khela nahi jaata.'], ['You don’t have that card.', 'Yeh card tumhare paas nahi hai.'], ['You can play only one action card a turn.', 'Ek baari mein ek hi khaas card.'], ['A card you bought this turn has to wait until your next turn.', 'Abhi khareeda card agli baari se chalega.'],
    ['You have nowhere to build a road.', 'Sadak ke liye kahin jagah nahi hai.'], ['Choose exactly two goods.', 'Poori 2 cheezein chuno.'], ['The bank doesn’t have those goods.', 'Bank ke paas itna maal nahi hai.'], ['Choose a good to call in.', 'Lagaan ke liye ek cheez chuno.'],
    ['That player hasn’t agreed to a trade.', 'Us player ne haan nahi kaha hai.'], ['You don’t have the goods for that trade.', 'Is saude ke liye tumhare paas maal nahi hai.'], ['They no longer have the goods for that trade.', 'Ab unke paas woh maal nahi hai.'],
    ['An offer needs something on both sides.', 'Saude mein dono taraf kuch hona chahiye.'], ['You can’t offer and ask for the same thing.', 'Jo de rahe ho, wahi maang nahi sakte.'], ['You have already answered this offer.', 'Is saude ka jawab de chuke ho.'], ['You don’t have what they are asking for.', 'Jo maanga hai, woh tumhare paas nahi hai.'],
    ['Roll the dice', 'Paase phenko'], ['Buy an action card', 'Khaas card khareedo'], ['Accept the trade', 'Sauda manzoor'], ['Say no to the trade', 'Saude ko na bolo'], ['Call off the offer', 'Sauda hatao'], ['End your turn', 'Baari khatam karo'], ['Trade', 'Sauda'],
  ],
  patterns: [
    ['^Choose exactly (\\d+) cards to lose\\.$', 'Poore $1 card chuno.'], ['^The bank asks you (\\d+) (\\w+) for one card\\.$', 'Ek card ke liye bank $1 $2 maangta hai.'], ['^For that the bank gives you (\\d+) cards?\\.$', 'Itne mein bank $1 card dega.'],
    ['^Settle by (.+)$', '$1 ke paas bas jao'], ['^Give up (.+)$', '$1 de do'], ['^Move the gale to (.+?) and take a card$', 'Toofan bhejo: $1, aur ek card lo'], ['^Move the gale to (.+)$', 'Toofan bhejo: $1'],
    ['^Build a road between (.+)$', '$1 ke beech sadak banao'], ['^Build a village by (.+)$', '$1 ke paas gaon basao'], ['^Turn your village by (.+) into a town$', '$1 ke paas wale gaon ko shehar banao'],
    ['^Play Storm Watch: move the gale to (.+?) and take a card$', 'Pehredaar khelo: toofan bhejo $1, aur ek card lo'], ['^Play Storm Watch: move the gale to (.+)$', 'Pehredaar khelo: toofan bhejo $1'], ['^Play Road Crew: 2 free roads$', 'Sadak Toli khelo: 2 muft sadkein'],
    ['^Play Washed Ashore: take (.+)$', 'Samundar ka Tohfa khelo: $1 lo'], ['^Play Island Levy: call in all (\\w+)$', 'Lagaan khelo: saara $1 maango'],
    ['^At the bank: (.+) for (.+)$', 'Bank se $1 ke badle $2'], ['^Offer everyone (.+) for (.+)$', 'Sabse poochho: $1 ke badle $2'], ['^Counter: (.+) for (.+)$', 'Apni shart: $1 ke badle $2'], ['^Trade (.+) for (.+)$', '$1 ke badle $2 ka sauda'],
  ],
  words: [['Timber', GOOD.wood], ['Turf', GOOD.turf], ['Fish', GOOD.fish], ['Barley', GOOD.grain], ['Stone', GOOD.stone], ['the bare rock', 'nangi chattan'], ['the sea', 'samundar'], ['and', 'aur']],
};
