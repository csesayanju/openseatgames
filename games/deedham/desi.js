// Desi Tadka look for Deedham: "Nukkad", ek purane shehar ki galiyan, jahan har mod pe koi milta hai. Same rules and
// numbers; only names, words, stories and colours change (see view.js). Hinglish in Roman script with a Hindi sentence
// flow (docs/WORDS.md): tum for the player, no gender guesses for other players.
// coins = sikke, deed = kaagaz, district = mohalla, floor = manzil, rent = kiraya, pledge = girvi, redeem = chhudana,
// auction = neelami, bid = boli, letter = chitthi, fresh start = nayi shuruaat, worth = daulat.
import { START, FIRST, WAGE, LOAN, OFFERS, TOP, TOLL, FAVOUR, STROLL, ROUNDS, QUICK_ROUNDS, POST, DEED_NAME, KEPT } from './engine.js?v=my17vzbl';

const aur = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} aur ${xs[xs.length - 1]}`);
const sikke = n => `${n} sikk${n === 1 ? 'a' : 'e'}`;
const DEED = ['Mallah Ghat', 'Seedhi Ghat', 'Purana Pul', 'Matka Gali', 'Surahi Gali', 'Diya Chowk', 'Kairi Gali', 'Dussehri Bagh', 'Charkha Gali', 'Resham Gali', 'Zari Katra', 'Naya Pul',
  'Ghungroo Gali', 'Pital Katra', 'Ghanta Ghar', 'Baati Gali', 'Kandeel Gali', 'Lalten Bazaar', 'Jhoola Pul', 'Burj Road', 'Haveli Road'];
const SPACE = { cross: 'Bada Chowk', post: 'Chitthi', coach: 'Tonga Stand', ford: 'Keechad', rates: 'Nagar Palika' };
const SPACE_TEXT = { cross: `Yahan se guzro ya yahan ruko, ${WAGE} sikke milte hain.`, post: 'Ek chitthi kholo. Jo likha hai, wahi hoga.', coach: 'Tonga tumhe kisi bhi kaagaz wali jagah le jaata hai. Woh kisi ki na ho toh khareed bhi sakte ho. Raaste mein Bada Chowk aaye toh uske paise nahi milte.',
  ford: 'Keechad mein phans gaye: agli baari mein ek hi paasa.', rates: 'Jeb ke har 10 sikkon pe 1 sikka tax.' };
const CARD = { stroll: 'Chor Gali', favour: 'Purana Ehsaan' };
const CARD_TEXT = { stroll: `Paase ke badle 1 se ${STROLL} ghar tak apni marzi se chalo.`, favour: `Agla kiraya ${FAVOUR} ya zyada ka ho toh apne aap maaf.` };

export const DESI = {
  title: 'Nukkad', list: aur, amount: sikke, deed: DEED,
  group: ['Ghat Kinara', 'Kumhar Tola', 'Aam Bagh', 'Bunkar Tola', 'Thathera Bazaar', 'Roshni Mohalla', 'Qila Ilaqa', 'Teeno Pul'],
  space: SPACE, spaceText: SPACE_TEXT,
  round: (a, b) => `Round ${a} / ${b}`, yourTurn: 'Tumhari baari', turnOf: n => `${n} ki baari`, watching: 'Tum yeh game dekh rahe ho.', sending: 'Bhej rahe hain…', over: n => `Shehar mein sabse ameer: ${n}`,
  rollHint: 'Pehle chaaho toh manzil banao, sauda karo, kaagaz chhudao. Paase phenkne ke baad baari aage badh jaati hai.', mudHint: 'Keechad mein phanse ho: is baari ek hi paasa.', waitHint: 'Kisi bhi ghar ko dabao, uska kaagaz padh lo.',
  roll: 'Paase phenko', rollOne: 'Ek paasa phenko', dice: (a, b) => (b ? `Paase pe ${a} aur ${b}: kul ${a + b}` : `Paase pe ${a}`),
  buyYou: d => `${d} bikau hai`, buyHint: 'Daam deke khareed lo, ya sabse chupke boli lagwao.', buyOf: (n, d) => `${n} ki nazar ${d} pe`, buy: n => `${n} mein khareedo`, auction: 'Neelami', buyShort: 'Sikke kam hain. Manzil becho, kaagaz girvi rakho, ya neelami karwa do.',
  bidYou: d => `Neelami: ${d}`, bidHint: 'Sabki ek-ek chhupi boli. Sabse badi boli jeetegi, aur utna hi degi.', bidWait: 'Tumhari boli lag gayi', bidWaitHint: 'Baaki logon ki boli ka intezaar.', bidOk: n => `${n} ki boli`, bidNone: 'Boli nahi lagani', bidSum: 'Tumhari boli', bidStep: n => `${Math.abs(n)} ${n > 0 ? 'badhao' : 'ghatao'}`, bidPrice: n => `Daam ${n}`, purse: n => `Tumhare paas ${n}`,
  rideYou: 'Tonga kahan le chale?', rideHint: 'Board pe koi kaagaz wali jagah dabao.', rideOf: n => `${n} tonge pe, jagah chun rahe hain`, rideStay: 'Yahin ruko', rideHere: 'Yahan chalo',
  debtYou: n => `${sikke(n)} dene hain`, debtOf: n => `${n} sikke jodne mein lage hain`, debtTo: (n, q, have) => `${q ? `${q} ko` : 'Shehar ko'} ${n} dene hain, paas mein ${have} hain. ${n - have} aur chahiye.`, debtHint: 'Manzil aadhe daam pe bikti hai, kaagaz aadhe daam pe girvi jaata hai. Kaagaz baad mein chhuda sakte ho.', raise: 'Tum hi jod do', debtH: 'Sikke jodo',
  offerYou: 'Tumhare liye ek sauda', offerWait: 'Table pe ek sauda hai', offerMine: 'Tumhara sauda table pe hai',
  townH: 'Shehar', deedLabel: (d, g) => `${d}, ${g}`, forSale: n => `bikau, daam ${sikke(n)}`, owned: n => `maalik ${n}`, yours: 'tumhara', rentNow: n => `kiraya ${n}`, floors: n => `${n} manzil`, pledged: 'girvi', here: xs => `Yahan khade hain: ${xs}`,
  price: 'Daam', rentH: 'Kiraya', bare: 'Khaali gali', wholeRow: 'Poora mohalla', floorRow: n => `${n} manzil`, tollRow: n => `${n} pul ho toh`, floorCost: n => `Ek manzil ${sikke(n)} ki.`, pledgeLine: (a, b) => `Girvi rakho toh ${a} milenge, chhudane mein ${b} lagenge. Girvi kaagaz pe kiraya nahi milta.`, district: 'Is mohalle mein', nobody: 'bikau',
  act: { build: 'Manzil banao', sell: 'Manzil becho', pledge: 'Girvi rakho', redeem: 'Chhudao' }, pays: n => `−${n}`, brings: n => `+${n}`, askFor: 'Iske liye sauda karo',
  youH: n => `Tumhari jeb: ${sikke(n)}`, worthNow: n => `kul daulat ${n}`, deedsH: 'Tumhare kaagaz', noDeeds: 'Abhi koi kaagaz nahi hai.', complete: 'poora', cardsH: 'Sambhaal ke rakhi chitthiyan', card: CARD, cardText: CARD_TEXT, strollPick: 'Kitne ghar chalna hai?', walkN: n => `${n} ghar chalo`, cancel: 'Rehne do', play: 'Khelo',
  trade: 'Sauda', tradeH: 'Sauda', players: 'Players', bot: 'Bot', you: 'Tum', offline: 'Offline', acting: 'baari chal rahi hai', thinking: 'soch rahe hain', bidding: 'boli laga rahe hain', points: 'daulat', purseOf: sikke, keptOf: n => `${n} chitthi paas mein`, loanOf: n => `${n} baar nayi shuruaat`, groupOf: (g, a, b) => `${g}: ${b} mein se ${a}`,
  logH: 'Mohalle ki khabar', newsH: 'Abhi abhi', mineH: 'Tumhari pichhli baari', storiesH: 'Purane shehar ke kisse', close: 'Band karo', lastRound: 'Last round!',
  post: { prize: n => `Pakode banane ke muqable mein pehla inaam: ${n} sikke.`, debt: n => `Purane dost ne udhaar lauta diya: ${n} sikke.`, goose: n => `Tumhari bakri padosi ki pagdi kha gayi. Nayi ke ${n} sikke do.`, pies: n => `Poori gali ko jalebi khilane ka vaada tha: ${n} sikke do.`, roofs: () => `Baarish mein chhat tapakne lagi: har manzil pe ${POST.roofs.n} sikke do.`,
    fiddle: () => `Shaadi mein tumhari dholak ne sama baandh diya: sab tumhe ${POST.fiddle.n} sikke tak dete hain.`, review: () => `Shehar maalikon ka shukriya karta hai: har kaagaz pe ${POST.review.n} sikke.`, lamps: () => `Gali mein nayi battiyan lagni hain: jiske paas sabse zyada sikke, woh ${POST.lamps.n} dega.`, relief: () => `Mohalle ne chanda jodaa: jiske paas sabse kam sikke, use ${POST.relief.n} milenge.`,
    band: () => 'Bade Chowk pe band baj raha hai. Seedhe wahin chalo.', bridge: () => 'Nadi chadh gayi hai. Agle pul tak chalo.', wheel: () => 'Thele ka pahiya nikal gaya. Seedhe Keechad mein.', dog: () => `Gali ka kutta peechhe pad gaya: ${POST.dog.n} ghar aage bhaago.`, seat: () => 'Tonge mein muft ki seat: jis kaagaz wali jagah jaana ho, chalo.',
    stroll: () => 'Chor Gali. Jab chaaho tab chalna, tab tak sambhaal ke rakho.', favour: () => 'Purana Ehsaan. Sambhaal ke rakho, ek kiraya maaf karayega.' },
  log: {
    begin: n => `Ghanta baja. Pehle ${n} ki baari.`, roll: (n, k, one) => `${n} ka paasa: ${k}${one ? ', ek hi paase se' : ''}.`, stroll: (n, k) => `${n} ne Chor Gali li: ${k} ghar.`, wage: (n, k) => `Bada Chowk paar, ${n} ko +${k}.`, mud: n => `Keechad ne ${n} ko pakad liya.`, rates: (n, k) => `${n} ne Nagar Palika ko ${k} diye.`, coach: n => `Tonga Stand pe ${n}.`,
    free: (n, d) => `${d} pe ${n}: yeh kisi ka nahi.`, home: (n, d) => `${d} pe ${n}, apne hi ghar.`, norent: (n, d) => `${d} girvi hai: ${n} ka kiraya nahi lagega.`, favour: (n, q, d, k) => `Purana Ehsaan kaam aaya: ${d} pe ${n} ka ${k} ka kiraya maaf.`, buy: (n, d, k) => `${n} ne ${d} khareeda, ${k} mein.`, auction: (n, d) => `${n} ne ${d} ki neelami karwayi.`,
    won: (n, d, k, all) => `Neelami mein ${d} mila ${n} ko, ${k} mein. Boliyan: ${all}.`, nobid: d => `${d} pe kisi ne boli nahi lagayi.`, whole: (n, g) => `${g} ab poora ${n} ka!`, build: (n, d, f) => `${n} ne ${d} pe manzil ${f} banayi.`, sell: (n, d, k) => `${n} ne ${d} ki ek manzil ${k} mein bechi.`, pledge: (n, d, k) => `${n} ne ${d} girvi rakha, ${k} mile.`, redeem: (n, d, k) => `${n} ne ${k} deke ${d} chhudaya.`,
    rent: (n, q, k, d) => `${d} ka kiraya: ${n} ne ${q} ko ${k} diye.`, paid: (n, k) => `${n} ne shehar ko ${k} diye.`, short: (n, q, k) => `${n} ko ${q ? `${q} ke` : 'shehar ke'} ${k} dene hain, sikke jodne padenge.`, broke: (n, q, k) => `${n} ke paas dene ko kuch nahi bacha, sab gaya ${q ? `${q} ke paas` : 'shehar ke paas'}. Nayi shuruaat: ${k} sikke udhaar.`, stay: n => `${n} ne tonga jaane diya.`, ride: (n, d) => `Tonge se ${n} pahunche ${d}.`,
    post: (n, t) => `${n} ki chitthi: ${t}`, kept: n => `${n} ko chitthi mili, sambhaal ke rakh li.`, lampsPaid: (n, k) => `${n} ne ${k} diye.`, reliefPaid: (n, k) => `${n} ko ${k} mile.`, gained: k => `+${k}.`, cost: k => `−${k}.`,
    offer: (n, a, b) => `${n} ka sauda: ${a} ke badle ${b}.`, yes: n => `${n} raazi.`, no: n => `${n} ne mana kiya.`, counter: (n, a, b) => `${n} ki shart: ${a} ke badle ${b}.`, deal: (n, q, a, b) => `${n} ne ${q} ko ${a} diya, ${b} liya.`, last: 'Ghanta aakhri round ka baj gaya.', over: (n, k) => `${n} ki jeet, daulat ${k}!`,
  },
  detail: (c, d, f, l) => [sikke(c), `${d} kaagaz`, f ? `${f} manzil` : '', l ? `${l} baar nayi shuruaat` : ''].filter(Boolean).join(' · '), note: n => `${n} round ke baad jiski daulat sabse zyada.`,
  money: 'sikke',
  trades: {
    give: 'Tum doge', get: 'Tum loge', offer: 'Sauda rakho', bank: 'Bank se badlo', clear: 'Saaf karo', cancel: 'Wapas',
    hint: 'Dono taraf ke kaagaz aur sikke chuno, phir sauda rakho. Jiska kaagaz maangoge, jawab wahi dega.',
    left: n => (n ? `Is baari mein ${n} saude aur.` : 'Is baari ke saude khatam.'),
    add: (side, name, n) => `${side}: 1 ${name} jodo, abhi ${n}`, less: (side, name, n) => `${side}: 1 ${name} hatao, abhi ${n}`,
    rate: n => `bank ${n}:1`, list: aur, some: (n, name) => `${n} ${name}`, nothing: 'abhi kuch nahi',
    offerFrom: name => `${name} ka sauda`, yours: 'Tumhara sauda', between: 'Ek sauda chal raha hai',
    youGet: 'Milega', youGive: 'Dena hoga', theyGive: 'Dega', theyGet: 'Lega',
    yes: 'Manzoor', no: 'Nahi', counter: 'Apni shart', sendCounter: 'Shart bhejo', counterHint: 'Batao, tum kya doge aur badle mein kya loge.',
    cant: 'Jo maanga hai, woh poora tumhare paas nahi hai.', waiting: 'soch rahe hain…', saidYes: 'raazi', saidNo: 'mana kiya', saidCounter: 'ki shart:',
    deal: name => `${name} se sauda pakka`, close: 'Sauda hatao', nobody: 'Koi raazi nahi hua.', wait: 'Jawab ka intezaar.', cantPay: 'Iske liye jo chahiye, woh tumhare paas nahi hai.',
    step: (side, name, by, n) => `${side}: ${Math.abs(by)} ${name} ${by > 0 ? 'jodo' : 'hatao'}, abhi ${n}`, pick: (side, name, note) => `${side}: ${name}${note ? `, ${note}` : ''}`,
    noneGive: 'Dene ke liye aur kuch nahi hai.', noneGet: 'Baaki kisi ke paas dene ko kuch nahi hai.',
  },
  prologue: 'Purane shehar mein ek hi gali hai jo ghoom ke wahin aa jaati hai jahan se chali thi. Chai pe kisi se milna reh gaya? Chalte raho, agle chakkar mein mil jaayenge. Pata nahi pehli baar kisne socha ki is gali ka ek tukda apna ho, par ab ghat se qile tak har dehleez ka ek kaagaz hai, aur har kaagaz wala chahta hai ki tum usi ke darwaze pe ruko. Ghanta Ghar ki ghadi mein gin ke chaabi bhari hai. Achhe joote, meethi zubaan aur jeb mein thode sikke: bas itna kaafi hai.',
  stories: [
    ['Gali ka naam, gali ka kaam', 'Purane shehron mein gali ka naam aksar wahan ke kaam se pada. Banaras ke Thatheri Bazaar mein bartan bante the, Jaipur ke Johri Bazaar mein gehne. Kaam badal gaye, naam reh gaye.'],
    ['Seedhiyon wala kuan', 'Baoli mein paani tak seedhiyan utarti hain. Rajasthan ke Abhaneri ki Chand Baori mein kareeb 3,500 seedhiyan hain, aur neeche hawa hamesha thandi rehti hai.'],
    ['Khidki pe khidki', 'Jaipur ke Hawa Mahal mein 953 chhote jharokhe hain. Andar se poora bazaar dikhta tha, bahar se koi nahi. Aur garmi mein hawa apne aap chalti rehti.'],
    ['Chidiyon ka chabutra', 'Ahmedabad ke purane mohallon ko pol kehte hain. Kai pol mein khambe pe bana ek chhota sa ghar milta hai, chabutro, jahan log chidiyon ke liye daana rakhte hain.'],
  ],
  rules: `<details class="rules" data-keep><summary>Nukkad kaise khelte hain</summary><ul>
  <li><b>Jeet:</b> saare round khatam hone pe jiski daulat sabse zyada, uski jeet (chaar players mein ${ROUNDS[4]} round, quick game mein ${QUICK_ROUNDS[4]}). Sikke ginte hain, kaagaz apne daam pe, aur manzil apni laagat pe. Girvi kaagaz aadha ginta hai.</li>
  <li><b>Shuruaat:</b> sabke paas ${START} sikke, aur usi mein se ${FIRST} galiyan pehle se khareedi hui. Baad mein khelne walon ko thode sikke zyada milte hain.</li>
  <li><b>Tumhari baari:</b> pehle jo karna ho karo: manzil, girvi, chhudana, sauda. Phir do paase phenko aur chalo. Jahan ruke, wahan ka kaam turant hota hai, aur baari aage. ${SPACE.cross} paar karne pe ${WAGE} sikke.</li>
  <li><b>Kaagaz kisi ka nahi?</b> Daam deke khareedo, ya neelami karwao. Neelami mein sab ek saath ek-ek chhupi boli lagate hain. Sabse badi boli jeetti hai aur utna hi deti hai. Barabari ho toh pehle jiski baari hai, phir uske baad wale.</li>
  <li><b>Kisi aur ka hai?</b> Kiraya turant kat jaata hai. Poora mohalla ek hi ka ho toh khaali galiyon ka kiraya dugna. Pul ka kiraya ${TOLL.join(', ')}, maalik ke paas jitne pul utna zyada.</li>
  <li><b>Manzil banana:</b> poora mohalla tumhara ho toh har gali pe ${TOP} manzil tak, sab barabar badhate hue. Mohalle ka koi kaagaz girvi ho toh nahi. Manzil aadhe daam pe wapas bikti hai.</li>
  <li><b>Sauda:</b> paase phenkne se pehle, ek baari mein ${OFFERS} saude tak. Kaagaz aur sikke jaise chaaho milao. Jiska kaagaz maanga, jawab wahi dega: haan, na, ya apni shart. Jis mohalle mein manzil bani ho, wahan ke kaagaz nahi badalte.</li>
  <li><b>Girvi:</b> kaagaz girvi rakho toh aadha daam milta hai, par kiraya band. Chhudane mein usse daswan hissa zyada lagta hai.</li>
  <li><b>Sikke kam pad gaye?</b> Manzil bechne aur kaagaz girvi rakhne ki screen khulti hai. Phir bhi na ho toh sab kuch use jaata hai jiska dena tha (ya shehar ko), aur tum ${LOAN} sikke udhaar leke nayi shuruaat karte ho. Yeh udhaar aakhir mein daulat se katega. Game se bahar koi nahi hota. Ek ko chhod ke sabki nayi shuruaat ho chuki ho, toh game wahin khatam.</li>
  <li><b>Baaki jagah:</b> ${SPACE.post}: ${SPACE_TEXT.post} ${SPACE.coach}: ${SPACE_TEXT.coach} ${SPACE.ford}: ${SPACE_TEXT.ford} ${SPACE.rates}: ${SPACE_TEXT.rates}</li>
  <li><b>Paas rakhne wali chitthiyan:</b> ${KEPT.map(c => `<i>${CARD[c]}</i>: ${CARD_TEXT[c]}`).join(' ')}</li></ul></details>`,
  // the app's pop-ups (server errors) and suggested moves
  exact: [
    ['The game is over.', 'Game khatam ho gaya.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalti.'], ['You can’t do that now.', 'Yeh abhi nahi ho sakta.'],
    ['Answer the offer first.', 'Pehle saude ka jawab do.'], ['Settle your offer or call it off first.', 'Pehle apna sauda pakka karo ya hatao.'], ['First raise the coins you owe.', 'Pehle dene wale sikke jodo.'], ['Buy it or send it to auction first.', 'Pehle khareedo ya neelami karwao.'],
    ['You don’t have the coins for that.', 'Itne sikke tumhare paas nahi hain.'], ['Choose where the coach takes you first.', 'Pehle batao tonga kahan jaaye.'], ['The coach only stops at deeds.', 'Tonga sirf kaagaz wali jagah rukta hai.'], ['You don’t have that card.', 'Yeh chitthi tumhare paas nahi hai.'],
    [`A Short Cut is 1 to ${STROLL} spaces.`, `Chor Gali mein 1 se ${STROLL} ghar chal sakte ho.`], [`You can make at most ${OFFERS} offers in one turn.`, `Ek baari mein max ${OFFERS} saude.`], ['You can’t give what isn’t yours, or a deed in a built-up district.', 'Jo tumhara nahi, ya jis mohalle mein manzil bani hai, uska kaagaz nahi de sakte.'], ['Nobody can give you all of that.', 'Itna sab kisi ek ke paas nahi hai.'],
    ['That isn’t your deed.', 'Yeh kaagaz tumhara nahi hai.'], ['Nobody builds on a bridge.', 'Pul pe manzil nahi banti.'], ['You need every street in the district to build.', 'Manzil ke liye poora mohalla chahiye.'], ['Redeem every deed in the district before you build.', 'Pehle is mohalle ke saare girvi kaagaz chhudao.'],
    ['That street is as tall as it gets.', 'Isse oonchi manzil nahi banti.'], ['Build evenly: the lower streets of the district come first.', 'Sab barabar badhao: pehle mohalle ki chhoti imaaratein.'], ['There are no floors to sell there.', 'Wahan bechne ko koi manzil nahi hai.'], ['Sell evenly: the taller streets of the district come first.', 'Sab barabar ghatao: pehle mohalle ki oonchi imaaratein.'],
    ['That deed is pledged already.', 'Yeh kaagaz pehle se girvi hai.'], ['Sell the floors in the district first.', 'Pehle is mohalle ki manzilein becho.'], ['That deed isn’t pledged.', 'Yeh kaagaz girvi nahi hai.'], ['Make your bid first.', 'Pehle apni boli lagao.'], ['A bid is a whole number of coins.', 'Boli poore sikkon mein lagti hai.'],
    ['You can’t bid more coins than you have.', 'Jitne sikke hain, usse badi boli nahi laga sakte.'], ['They can’t give you that.', 'Itna unke paas nahi hai.'], ['That player hasn’t agreed to a trade.', 'Woh abhi raazi nahi hain.'], ['You don’t have what that trade needs.', 'Is saude ke liye jo chahiye, tumhare paas nahi hai.'], ['They no longer have what that trade needs.', 'Is saude ki cheez ab unke paas nahi hai.'],
    ['An offer needs something on both sides.', 'Saude mein dono taraf kuch hona chahiye.'], ['You can’t offer and ask for the same thing.', 'Jo de rahe ho, wahi maang nahi sakte.'], ['You have already answered this offer.', 'Is saude ka jawab de chuke ho.'], ['You don’t have what they are asking for.', 'Jo maanga hai, woh tumhare paas nahi hai.'], ['You don’t have the goods you are offering.', 'Jo dena chaah rahe ho, woh tumhare paas nahi hai.'],
    ['Roll and walk', 'Paase phenko aur chalo'], ['Stay where you are', 'Yahin ruko'], ['Let the town raise the coins for you', 'Shehar ko sikke jodne do'], ['Accept the trade', 'Sauda manzoor karo'], ['Say no to the trade', 'Saude ko mana karo'], ['Call off the offer', 'Sauda hatao'], ['Trade', 'Sauda karo'],
  ],
  patterns: [
    ['^Play Short Cut: walk (\\d+)$', 'Chor Gali: $1 ghar chalo'], ['^Buy (.+) for (\\d+) coins$', '$1 khareedo, $2 sikke'], ['^Send (.+) to auction$', '$1 ki neelami karwao'], ['^Bid (\\d+) coins for (.+)$', '$2 pe $1 ki boli'], ['^Don’t bid for (.+)$', '$1 pe boli mat lagao'], ['^Ride to (.+)$', 'Tonge se chalo: $1'],
    ['^Build a floor on (.+) for (\\d+) coins$', '$1 pe manzil banao, $2 sikke'], ['^Sell a floor of (.+) for (\\d+) coins$', '$1 ki ek manzil becho, $2 sikke'], ['^Pledge (.+) for (\\d+) coins$', '$1 girvi rakho, $2 sikke'], ['^Redeem (.+) for (\\d+) coins$', '$1 chhudao, $2 sikke'],
    ['^Offer (.+) for (.+)$', 'Sauda rakho: $1 do, $2 lo'], ['^Counter: (.+) for (.+)$', 'Apni shart: $1 do, $2 lo'], ['^Trade (.+) for (.+)$', '$1 do, $2 lo'],
  ],
  words: [...DEED_NAME.map((n, i) => [n, DEED[i]]), ['coins', 'sikke']],
};
