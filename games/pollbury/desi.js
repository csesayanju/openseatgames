// Desi Tadka look for Pollbury: "Mohalla (मोहल्ला)", the race to run the neighbourhood committee of Gulmohar Nagar, in
// Hinglish. The rules never change. Same keys as CLASSIC in view.js. The 60 questions are this look's own, in the same
// order as questions.js: each one still pits the same two styles against each other.
import { DISTRICTS, FAVOURS, FAVOUR_NAME, GOODS, GOOD_NAME, STYLES, STYLE_NAME, HOLD, HAND, FAVOUR, MOVE_OWN, MOVE_OTHER, CHARM, STEP1, STEP2, QUICK_STEP1, QUICK_STEP2, DAYS, QUICK_DAYS } from './engine.js?v=my183q87';
import { QUESTIONS } from './questions.js?v=my183q87';

const PLACE = ['Station Road', 'Cinema Gali', 'Ghanta Ghar', 'Nadi Ghat', 'Sabzi Bazaar', 'Talab Kinara', 'Aam Bagh'];
const GOOD = { pie: 'Samosa', poster: 'Poster', tea: 'Chai', tune: 'Dhol' };
const STYLE = { host: 'Mehfil', tinker: 'Pechkas', gardener: 'Hariyali', clipboard: 'Register', story: 'Kissa' };
const CARD = { cousins: 'Mama ke Bachche', market: 'Bhara Tiffin', mixup: 'Galat Address', gossip: 'Mithi Gupshup', works: 'Sadak Khudi Hai', walk: 'Lambi Sair', photo: 'Akhbaar mein Photo' };

/** [question, first stand, second stand]: 6 for every two styles, in the order of PAIRS in questions.js. */
const ASKED = [
  // Mehfil ya Pechkas
  ['Ghanta Ghar ki ghadi saat minute aage chal rahi hai. Ab?', 'Lunch bhi saat minute pehle khilao', 'Seedhi aur paana do, abhi theek'],
  ['Sardi mein samiti ka hall barf ban jaata hai.', 'Roz raat garam soup, sab saath', 'Purane tandoor ka heater banao'],
  ['Park ke jhoole pe ab koi nahi aata.', 'Har Shukravaar muft samosa', 'Jhoole mein gaana bajne wali ghanti'],
  ['Subah ki bus roz late hoti hai.', 'Stop pe hi nashte ki mehfil', 'Bus mein doosra engine laga do'],
  ['Halwai ki line chowk tak pahunch gayi hai.', 'Line ko hi mela bana do', 'Jalebi ke liye seedhi pipeline'],
  ['Naye padosi ne abhi tak namaste nahi kiya.', 'Kheer leke unke ghar chalo', 'Unhe shaandaar doorbell laga do'],
  // Mehfil ya Hariyali
  ['Ek bakri bus stop pe rehne lagi hai.', 'Use mele mein mehmaan bana lo', 'Rehne do, mausam badlega toh chali jaayegi'],
  ['Talab mein ab paani kam, batakhein zyada hain.', 'Batakh Diwas manao, jhandiyon ke saath', 'Kinare pe ghaas ugao, sab theek hoga'],
  ['Station ke peeche khaali zameen padi hai.', 'Lambi mez, har hafte dawat', 'Aam ke ped, bas nau saal ruko'],
  ['Neem ka ped picnic pe nimboli girata hai.', 'Sabko picnic topi baanto', 'Ped pehle aaya tha. Picnic hatao'],
  ['Mohalle ka birthday hai. Kya karein?', 'Ek cake, itna bada ki sab khaayein', 'Har saal ke naam ek ped'],
  ['Kitchen garden wale aapas mein baat nahi kar rahe.', 'Sabko ek hi thaali pe bithao', 'Sabko ek hi kyaari do'],
  // Mehfil ya Register
  ['Peeche wali gali kehti hai mela zyada shor karta hai.', 'DJ unhi ko bana do', 'Nau baje tak shor, phir shaanti, sabke sign'],
  ['Meeting mein koi har baar do biscuit uthata hai.', 'Aur biscuit mangao', 'Biscuit ka register, tick ke saath'],
  ['Chhe log sardi ke mele mein Bhaalu banna chahte hain.', 'Chhe Bhaalu! Aur maza aayega', 'Baari-baari, bees minute har ek'],
  ['Khoye saamaan ki almaari band hi nahi hoti.', 'Adla-badli party, sab topi leke jaao', 'Sab pe parchi, A se Z tak'],
  ['Hall ek hi raat gaane walon aur dhol walon ne book kiya.', 'Ek hi bahut bada concert', 'Booking register, dhaage se bandha'],
  ['Baahar wale park mein gaadi khadi kar dete hain.', 'Aane do, chai pilao', 'Safed line aur pyaara sa board'],
  // Mehfil ya Kissa
  ['Hamare mohalle ki koi mashhoor dish nahi hai.', 'Chowk mein cooking muqabla, sab judge', 'Bolo hamari kachori 400 saal purani hai'],
  ['Nau saal se picnic pe baarish hoti hai.', 'Picnic mere aangan mein', 'Naam rakho Baarish Mahotsav'],
  ['Mohalle ki sabse buzurg daadi sau saal ki ho gayin.', 'Battiyan bujhne tak naacho', 'Unke saare kisse likh lo'],
  ['Raat ke chowkidaar ko akelapan lagta hai.', 'Ek flask chai aur do kursiyan', 'Har chakkar pe ek kahani'],
  ['Ghanta Ghar ka bhootiya ghar kiraye pe hai.', 'Bhoot ke liye welcome party', 'Aadhi raat ka tour, mombatti apni laana'],
  ['Kisi ne chowk ko bahut ajeeb murti gift ki hai.', 'Parda uthao, laddoo baanto', 'Uski naak ka raaz, ek nayi dantkatha'],
  // Pechkas ya Hariyali
  ['Choohon ne cricket pitch khod daali.', 'Har ghante chalne wala roller', 'Ab yeh nature park hai'],
  ['Pahaadi wali gali doodh ke thele ke liye bahut khadi hai.', 'Gharari, rassi aur thodi himmat', 'Lamba par aaram wala raasta'],
  ['Station ki chhat pe kabootaron ka raaj hai.', 'Chaabi wala ullu', 'Bagal ke khet mein bajra bo do, khud chale jaayenge'],
  ['Aandhi mein sabke dustbin ud jaate hain.', 'Dustbin mein spring lagao', 'Jhaadiyan lagao, thoda waqt do'],
  ['Har baarish mein ghat ka raasta doob jaata hai.', 'Tairne wala raasta', 'Kinare pe pyaase ped lagao'],
  ['Chhat pe lauki itni badi ho gayi ki rasta band hai.', 'Khokhli karo, naav banegi', 'Badhne do. Dekhte hain kahan tak'],
  // Pechkas ya Register
  ['Traffic light sirf peeli jal rahi hai.', 'Ek hairpin do, theek kar dein', 'Ghar number se baari-baari niklo'],
  ['Library ki kitaabein geeli wapas aati hain.', 'Chaalis clip wali sukhane ki machine', 'Form bharo: baarish, baalti ya daal?'],
  ['Dukaan khulti hai tab aadha mohalla sota hai.', 'Lambi rassi pe ek hi ghanti', 'Doodh ke packet pe timing chhapo'],
  ['Chhat ka hawa-murga hamesha halwai ki taraf dekhta hai.', 'Tel daalo, chhoti motor lagao', 'Roz subah hawa se milaan karo'],
  ['Moti pukaro toh teen kutte aate hain.', 'Teen sur wali seeti', 'Kutton ke naam ka register'],
  ['School ki ghanti itni dheemi hai ki koi ghar nahi jaata.', 'Scooter ka horn jod do', 'Sabko time table baant do'],
  // Pechkas ya Kissa
  ['Wish maangne wala kuan sookh gaya.', 'Pipe ka mamla hai, do din do', 'Kuan sau saal mein ek baar aaram karta hai'],
  ['Talab mein kuch bahut bada dikha hai.', 'Pandubbi banate hain', 'Pyaara naam do, postcard becho'],
  ['Ghat ki batti itni kam hai ki naav wale bhatakte hain.', 'Aur sheeshe lagao!', 'Naav walon ko gaana gaake bulao'],
  ['Delivery wale ko hamara mohalla milta hi nahi.', 'Haath hilane wala, chamakta board', 'Bolo yeh jaan-boojh ke chhupa hai'],
  ['Hamare museum mein sirf ek chammach hai.', 'Use ghoomne wali machine pe rakho', 'Chammach yahan aayi kaise, asli baat yeh hai'],
  ['Bachche kehte hain slide boring hai.', 'Dugni lambi, beech mein mod', 'Yeh slide nahi, ajgar hai'],
  // Hariyali ya Register
  ['Bagh ki bhool-bhulaiya mein phir dakiya kho gaya.', 'Raaste bharne do, seedhi baad bachegi', 'Gate pe map, entry aur exit ka sign'],
  ['Samiti ke office mein madhumakkhiyan aa gayin.', 'Khidki pe phool lagao', 'Unhe kamra 4 do, ghante ke hisaab se'],
  ['Sabko ek hi kyaari mein paani dena hai.', 'Nau aur kyaariyan khodo', 'Din baant do, ghar number se'],
  ['Aam ka ped school ki deewar pe jhuka hai.', 'Badhiya. Muft ke aam', 'Har ek ko ek aam. Ginti hogi'],
  ['Sair wale aur daud wale ek hi raaste pe takraate hain.', 'Bench lagao, jaldi kise hai', 'Baayein chalo, daayein tehlo'],
  ['Sabzi pradarshani mein ghonghe jeet rahe hain.', 'Ghonghon ko apni kyaari do', 'Ghonghon ki alag category banao'],
  // Hariyali ya Kissa
  ['Maidan mein khudai se ek purana joota nikla.', 'Usmein genda laga do', 'Yahan ek daanav rehta tha, bada saaf-suthra'],
  ['Pul pe chalo toh charr-charr karta hai.', 'Buddha ho raha hai. Hum bhi', 'Bata raha hai pehle kaun guzra'],
  ['Mohalle ko naya jhanda chahiye.', 'Is hafte jo phool khile, wahi', 'Batakh, toofan aur bahadur halwai'],
  ['Mendhakon ke shor se neend nahi aati.', 'Unka season hai. Hamara sardi mein', 'Suno toh, keh kya rahe hain'],
  ['Subah gyarah baje tak dhundh rehti hai.', 'Paudhon ke liye badhiya', 'Rahasya ke liye badhiya'],
  ['Nayi gali ka naam rakhna hai.', 'Us ped ke naam pe jo wahan hai', 'Us aadmi ke naam pe jo wahan kho gaya tha'],
  // Register ya Kissa
  ['Do parivaar kehte hain, sabse achhi bench hamari hai.', 'Even din, odd din', 'Sunao, bench ne mohalla kaise chuna'],
  ['Ailaan karne wale ka gala baith gaya.', 'Notice board, teen rang ki pin', 'Kaan mein bolo, khabar tez bhaagegi'],
  ['Kisi ne letter box jaamuni rang diya.', 'Laal rang ke teen quotation', 'Sharma gaya. Kisi ne love letter daala tha'],
  ['Band-baaja hamesha galat gali mein mud jaata hai.', 'Teer ke nishaan, number wale baajewale', 'Ab galat gali hi parampara hai'],
  ['Baarish aane wali hai aur mohalle mein ek hi chhaata.', 'Chhaate ki baari, ghar number 1 se', 'Ek Chhaate ki Kahani, aaj raat aath baje'],
  ['Mangalwar ko ghanti kyun bajti hai, kisi ko yaad nahi.', 'Dhoondo, aur is baar likh lo', 'Mangalwar wale Bhaalu ki wajah se, aur kya'],
];

export const DESI = {
  title: 'Mohalla (मोहल्ला)', about: 'Mohalla · kahani', district: PLACE, good: GOOD, amount: (n, g) => `${n} ${GOOD[g]}`, plus: ' + ',
  style: STYLE,
  styleSay: { host: 'Aao na, jagah ban jaayegi.', tinker: 'Paana idhar do zara.', gardener: 'Thoda waqt do, sab ugega.', clipboard: 'Ek minute, likh lete hain.', story: 'Suno, kal kya hua pata hai?' },
  skills: {
    host: ['Ek saath 3 voter jeeto toh chautha saath chala aata hai (baari mein ek baar).', 'Koi bhi jeet ek extra voter laati hai (baari mein ek baar).'],
    tinker: ['Baari mein ek baar, 1 cheez dekar doosri 1 cheez lo.', 'Us adla-badli mein 1 ki jagah 2 cheezein milti hain.'],
    gardener: ['Apne voter muft mein shift karo.', 'Baari mein ek baar, jahan tumhare 2 ya zyada voter hain, wahan 1 voter muft.'],
    clipboard: ['Har jawab pe uski pehli cheez 1 zyada.', 'Tumhare voter ko koi hila ya mana nahi sakta.'],
    story: ['Ehsaan card 1 cheez sasta.', `Baari mein ek baar, ${CHARM} cheezein dekar kisi aur ka voter manao, jahan tumhara bhi voter ho.`],
  },
  perk: { pie: 'har jawab pe +1 Samosa', poster: 'har jawab pe +1 Poster', tea: 'har jawab pe +1 Chai', tune: 'har jawab pe +1 Dhol', least: 'har jawab pe +1 wahi cheez jo sabse kam hai', favour: 'ehsaan card 1 cheez sasta', move: 'ek baari mein 1 nahi, 2 voter shift karo' },
  favour: CARD,
  favourText: {
    cousins: 'Paas-paas ke do ilaakon mein ek-ek voter tumhara.', market: 'Har cheez ek-ek lo.', mixup: 'Apna ek voter aur bagal ke ilaake se kisi aur ka ek voter, aapas mein badlo.',
    gossip: 'Jahan tumhara voter hai, wahan kisi aur ka ek voter apna bana lo.', works: 'Ek ilaaka apni agli baari tak band: wahan koi kuch nahi kar sakta.',
    walk: 'Apne 2 tak voter ek ilaake se kisi bhi doosre ilaake mein le jao.', photo: 'Apni pasand ke andaaz mein ek kadam aage.',
  },
  overH: 'Ginti ho gayi', dayH: (d, n) => `Din ${d} / ${n}`, yourTurn: 'Tumhari baari', sending: 'Chaal bhej rahe hain…', watching: 'Tum yeh game dekh rahe ho.',
  theirTurn: name => `${name} ki baari`, thinking: name => `${name} soch mein hai…`, offlineHint: 'Lagta hai net chala gaya. Game unka intezaar karega.', waitHint: 'Chaal chalte hi yahan dikhegi.',
  asks: 'Mohalla poochhta hai', nextAsk: 'Tumhara agla sawaal', nextAskHint: 'Yeh sirf tumhe dikhta hai. Aaraam se socho.', theyAsk: name => `${name} se sawaal`,
  gives: 'Milega', stepTo: (st, n) => `${st} ${n}`, unlock: 'naya hunar!', full: `Tum ${HOLD} cheezein hi utha sakte ho. Baaki yahin reh jaayengi.`,
  actH: 'Ab kya?', actHint: 'Ilaaka dabao aur wahan voter jeeto.', goodsH: n => `Tumhara saamaan · ${n} / ${HOLD}`,
  swapBtn: 'Adla-badli', moveBtn: 'Voter shift karo', favourBtn: n => (n ? `Ehsaan card lo · ${n}` : 'Ehsaan card lo · muft'), growBtn: 'Muft voter', charmBtn: 'Voter manao', endBtn: 'Baari khatam', cardsH: 'Tumhare ehsaan card', cardsHint: 'Yeh sirf tumhe dikhte hain. Ek baari mein ek chalo.',
  playBtn: 'Chalo', back: 'Wapas', close: 'Band karo', cantPlay: 'Abhi yeh nahi chalega.',
  askWho: 'Kiska voter?', askFrom: 'Kis ilaake se?', askTo: 'Kis ilaake mein?', askD: 'Kaunsa ilaaka?', askD2: 'Aur bagal wala kaunsa?', askMine: 'Tumhara voter kahan ka?', askTheirs: 'Unka voter kahan ka?', askStyle: 'Kaunsa andaaz?', yours: 'Tumhara', paysWith: list => `Tum doge ${list}.`, isFree: 'Muft.', troubled: 'Kisi ke voter ko uski do baariyon ke beech sirf ek hi baar chhed sakte ho.',
  swapH: 'Adla-badli', swapGive: n => `Ek hi cheez ${n} do`, swapGet: n => `Doosri cheez ${n} lo`,
  mapH: 'Gulmohar Nagar', mapTip: '· ilaaka dabao', holdIt: 'ka ilaaka', roadWorks: 'Sadak khudi',
  dVotes: n => `${n} vote`, dNeed: n => `${n} voter se ilaaka tumhara`, dFree: n => `${n} ghar khaali`, dPerk: 'Jiska ilaaka, uska faayda', dHeld: name => `Faisla ho gaya: yeh ${name} ka ilaaka hai.`, dShut: 'Sadak khudi hai: abhi band.', dWinH: 'Yahan voter jeeto', dWin: n => `${n} voter`, dBonus: 'ek extra saath aayega', dNoGoods: 'saamaan kam hai', dNoDoors: 'itne ghar khaali nahi', dNone: 'Abhi koi nahi', notNow: 'Apni baari pe yahan voter jeet sakte ho.', answerFirst: 'Pehle sawaal ka jawab do.',
  playersH: 'Ummeedwar', votesNow: n => `${n} vote`, you: 'Tum', bot: 'Bot', offline: 'Offline', cardsN: n => `${n} ehsaan card`, calm: 'Agli baari tak inhe koi nahi chhedega', stylesBtn: 'Andaaz aur hunar', stylesH: 'Andaaz aur unke hunar', stylesHint: (a, b) => `Har jawab kisi andaaz mein ek kadam hai. Pehla hunar ${a} kadam pe, doosra ${b} pe.`, stepsN: n => `${n} kadam`, atSteps: n => `${n} kadam`, have: 'mil gaya',
  resD: n => `${n} ilaake`, resL: n => `baaki jagah ${n} voter`, logH: 'Mohalla Samachar',
  districtLabel: (name, votes, who, freeN, need, state) => `${name}, ${votes} vote. ${who}. ${freeN} ghar khaali, ${need} voter se ilaaka milta hai. ${state}`, whoOne: (name, n) => `${name} ${n}`, stateOpen: 'Khula hai.', stateHeld: name => `${name} ka ilaaka.`, stateShut: 'Sadak khudi hai, band.',
  answerLabel: (text, st, list) => `${text}. Milega ${list} aur ${st} mein ek kadam`, goodsLabel: list => `Saamaan: ${list || 'kuch nahi'}`, winLabel: (n, name, list) => `${name} mein ${n} voter jeeto, ${list} dekar`, stepLabel: list => `Andaaz: ${list || 'abhi koi kadam nahi'}`,
  log: {
    begin: name => `Chunav shuru! Pehla darwaza ${name} ne khatkhataya.`, day: n => `Din ${n}.`, answer: (name, text, list) => `${name}: “${text}” ${list}.`, nothing: 'Aur saamaan ki jagah nahi', skill: (name, st, n) => `${name} ko ${st} ka ${n === 2 ? 'doosra' : 'pehla'} hunar mila.`,
    win: (name, n, d) => `${name} ne ${d} mein ${n} voter jeete.`, swap: (name, a, b) => `${name} ne ${a} dekar ${b} liya.`, move: (name, d, e) => `${name} ne apna voter ${d} se ${e} bheja.`, moveO: (name, o, d, e) => `${name} ne ${o} ka voter ${d} se ${e} bhej diya.`,
    favour: name => `${name} ne ehsaan card liya.`, grow: (name, d) => `${d} mein ${name} ko ek voter muft mila.`, charm: (name, o, d) => `${name} ne ${d} mein ${o} ka voter mana liya.`, hold: (name, d, n) => `${d} ab ${name} ka ilaaka: ${n} vote!`, over: name => `Mohalle ki kursi ab ${name} ki!`,
    cousins: (name, d, e) => `${name} ke mama ke bachche aa gaye: ${d} aur ${e} mein ek-ek voter.`, market: name => `${name} ne bhara tiffin khola: har cheez ek-ek.`, mixup: (name, o, d, e) => `Galat address: ${d} se ${name} ka aur ${e} se ${o} ka voter aapas mein badal gaye.`,
    gossip: (name, o, d) => `Mithi gupshup: ${d} mein ${o} ka voter ab ${name} ka.`, works: (name, d) => `${name} ne ${d} ki sadak khudwa di.`, walk: (name, n, d, e) => `${name} ne sair karte-karte ${n} voter ${d} se ${e} pahuncha diye.`, photo: (name, st) => `${name} ki photo akhbaar mein: ${st} mein ek kadam aage.`,
  },
  note: 'Jeete hue ilaakon ke vote, aur baaki har voter ka 1.', detail: (d, l) => `${d} ilaake · baaki jagah ${l} voter`,
  prologue: 'Ikattees saal baad Gulmohar Nagar ki samiti ki kursi khaali hui hai. Purane adhyaksh ab sirf apni madhumakkhiyan paalenge. Mohalle ko naya mukhiya chahiye, aur mohalle ke paas sawaal hain. Bade nahi. Ghadi ka, bakri ka, bench ka, aur us insaan ka jo har meeting mein do biscuit uthata hai. Toh ghar-ghar jao, dil ki baat bolo, samose saath rakho. Jis ilaake mein aadhe se ek ghar zyada tumhara, woh poora ilaaka tumhara.',
  lore: [
    'Din mein do train, aur waiting room mein itni aaraam kursi ki log sirf baithne aate hain.',
    'Purana cinema band hai, par interval ka popcorn aaj bhi garam milta hai.',
    'Yahan ki ghadi hamesha sahi hoti hai. Bazaar ki ghadi yeh nahi maanti.',
    'Chhoti naavein, bade pakshi, aur ek mallah jise sabki khabar sabse pehle hoti hai.',
    'Har raasta yahin aake rukta hai. Aksar halwai ke saamne.',
    'Kaagaz pe talab mohalle ka hai. Batakhon ko kisi ne bataya nahi.',
    'Chaalis tarah ke aam, untaalis khatte. Meetha ped kaunsa hai, koi nahi batata.',
  ],
  questions: ASKED,
  rules: `<details class="rules" data-keep><summary>Mohalla kaise khelte hain</summary><ul>
  <li><b>Jeet:</b> aakhri din jiske sabse zyada vote. Jiska ilaaka, usi ke saare vote; baaki jagah tumhara har voter 1 vote.</li>
  <li><b>Pehle jawab:</b> apni baari pe mohalla ek sawaal poochhta hai. Do mein se ek jawab chuno. Har jawab 3 cheezein deta hai aur kisi andaaz mein ek kadam. Galat jawab koi nahi.</li>
  <li><b>Voter jeeto:</b> ilaake ki pasand ki cheezein do: 2 cheezein pe 1 voter, 3 pe 2 voter, 4 pe 3. Jitni baar de sako, utni baar.</li>
  <li><b>Ilaaka jeeto:</b> aadhe se zyada gharon mein tumhare voter, toh ilaaka hamesha ke liye tumhara, saare vote ke saath. Phir use koi nahi badal sakta, aur ek chhota faayda bhi milta hai.</li>
  <li><b>Hunar:</b> kisi andaaz mein ${STEP1} kadam pe pehla hunar, ${STEP2} pe doosra (quick game: ${QUICK_STEP1} aur ${QUICK_STEP2}).</li>
  <li><b>Baari mein yeh bhi:</b> ek hi tarah ki 2 cheezein dekar doosri 1 lo; ek voter bagal ke ilaake mein bhejo (apna ${MOVE_OWN} cheez mein, kisi aur ka ${MOVE_OTHER} mein); ${FAVOUR} cheezein dekar ek ehsaan card lo, aur ek chalo. Jo cheez sabse zyada hai, wahi kat jaati hai.</li>
  <li><b>Zyada mat chhedo:</b> kisi ke voter ko uski do baariyon ke beech sirf ek baar hilaya ya manaya ja sakta hai.</li>
  <li><b>Hadd:</b> ${HOLD} cheezein aur ${HAND} ehsaan card.</li>
  <li><b>Khatam kab:</b> saaton ilaake jeet liye gaye, ya aakhri din nikal gaya: 2, 3, 4 ya 5 khiladi hon toh din ${DAYS[2]}, ${DAYS[3]}, ${DAYS[4]} ya ${DAYS[5]} (quick: ${QUICK_DAYS[2]}, ${QUICK_DAYS[3]}, ${QUICK_DAYS[4]} ya ${QUICK_DAYS[5]}).</li>
  <li><b>Vote barabar:</b> jiske zyada ilaake, phir jiske zyada voter, phir jo din mein baad mein khelta hai.</li></ul></details>`,
  // the app's pop-ups (server errors) and suggested moves
  exact: [
    ...QUESTIONS.flatMap((q, i) => q.ways.map((w, a) => [`Answer: ${w.text}`, `Jawab: ${ASKED[i][a + 1]}`])),
    ['The game is over.', 'Game khatam ho chuka hai.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalti.'],
    ['Answer your question first.', 'Pehle sawaal ka jawab do.'], ['Pick one of the two stands.', 'Do mein se ek jawab chuno.'], ['You have already answered today.', 'Aaj ka jawab de chuke ho.'],
    ['Pick a district and how many voters to win.', 'Ilaaka chuno aur kitne voter jeetne hain.'], ['That district is already decided.', 'Us ilaake ka faisla ho chuka hai.'], ['Road works: nobody can do anything there right now.', 'Sadak khudi hai: wahan abhi koi kuch nahi kar sakta.'],
    ['There are not enough free doors there.', 'Wahan itne ghar khaali nahi hain.'], ["You don't have the goods for that.", 'Iske liye saamaan kam hai.'], ['Pick two different goods to swap.', 'Do alag cheezein chuno.'],
    ['Pick a voter and a neighbouring district.', 'Voter chuno aur bagal ka ilaaka.'], ['Voters only move to a district next door.', 'Voter sirf bagal ke ilaake mein jaate hain.'], ['You have no moves left this turn.', 'Is baari mein aur voter shift nahi kar sakte.'],
    ['There is no such voter there.', 'Wahan aisa koi voter nahi hai.'], ['That candidate was already troubled since their last turn. Leave them be for now.', 'Unhe ek baar chheda ja chuka hai. Unki baari tak rehne do.'],
    ["A full Clipboard keeps its voters: they can't be moved or won over.", 'Unka Register poora hai: unke voter hil nahi sakte.'], ['One favour card a turn.', 'Ek baari mein ek hi ehsaan card.'], [`You can hold ${HAND} favour cards at most.`, `Haath mein ${HAND} se zyada ehsaan card nahi.`],
    ['There are no favour cards left.', 'Ehsaan card khatam ho gaye.'], ["You can't do that now.", 'Abhi yeh nahi ho sakta.'], ['Pick a district.', 'Ek ilaaka chuno.'], ['You need two voters there first.', 'Pehle wahan tumhare do voter chahiye.'],
    ["Pick another candidate's voter.", 'Kisi aur ka voter chuno.'], ['You need a voter of your own there first.', 'Pehle wahan tumhara apna voter chahiye.'], ["You don't have that card.", 'Yeh tumhare paas nahi hai.'],
    ['One favour card played a turn.', 'Ek baari mein ek hi ehsaan card chalta hai.'], ['Pick two districts.', 'Do ilaake chuno.'], ['Those two are not next to each other.', 'Yeh dono ilaake paas-paas nahi hain.'], ['You have no room for more goods.', 'Aur saamaan ki jagah nahi hai.'], ['Pick a style.', 'Ek andaaz chuno.'],
    ['Buy a favour card', 'Ehsaan card lo'], ['End your turn', 'Baari khatam karo'],
  ],
  patterns: [
    ['^Win (\\d+) voters? in (.+)$', '$2 mein $1 voter jeeto'], ['^Swap (\\d+) (\\w+) for (\\d+) (\\w+)$', '$1 $2 dekar $3 $4 lo'], ['^Move your voter from (.+) to (.+)$', 'Apna voter $1 se $2 bhejo'], ['^Move a rival voter from (.+) to (.+)$', 'Doosre ka voter $1 se $2 bhejo'],
    ['^Grow one voter in (.+)$', '$1 mein ek voter muft'], ['^Win over a rival voter in (.+)$', '$1 mein doosre ka voter manao'], ['^Play (.+)$', 'Chalo $1'],
  ],
  words: [...DISTRICTS.map((d, i) => [d.name, PLACE[i]]), ...FAVOURS.map(f => [FAVOUR_NAME[f], CARD[f]]), ...GOODS.map(g => [GOOD_NAME[g], GOOD[g]]), ...STYLES.map(s => [STYLE_NAME[s], STYLE[s]])],
};
