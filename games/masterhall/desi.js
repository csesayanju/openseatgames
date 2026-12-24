// Desi Tadka look for Masterhall: "Ustad", the karigars of an old craft bazaar. Same rules and numbers; only names,
// words, stories and colours change (see view.js). Hinglish in Roman script with a Hindi sentence flow
// (docs/WORDS.md): tum for the player, no gender guesses for players or workers.
// baari = a turn, chaal = a move, kaarigar = a worker, shagird = an apprentice, ustad = a master, hunar = skill,
// farmaish = a commission, gharana = a hall, gaddi = a seat in it, sikke = coins.
import {
  SHOP_NAME, HALL_NAME, ORDER_NAME, TOP, SEATS, SQUEEZE, HIRE_COST, UNFINISHED, COINS_PER, ORDER_LIMIT, MAX_WORKERS, MIN_WORKERS, START_WORKERS, NO_SEAT,
  STORES_MORE, SCHOOL_START, PURSE_COINS, MAKERS_FREE, PATRON_POINTS, BONUS_MAX, STORES_PER, SCHOOL_PER, PURSE_PER, MAKERS_PER, PATRONS_PER,
} from './engine.js?v=my15km15';

const SHOP = { clay: 'Mitti Maidan', wood: 'Lakdi Mandi', pig: 'Rang Gali', craft: 'Kaarkhana', take: 'Farmaish Khaata', deliver: 'Rawaangi', market: 'Chowk Bazaar', hire: 'Shagird Chaukhat' };
const HALL = { stores: 'Bhandaar Gharana', school: 'Taaleem Gharana', purse: 'Khazana Gharana', makers: 'Hunar Gharana', patrons: 'Raees Gharana' };
const ORD = {
  doorbell: 'Jaipuri Guldaan', tiles: 'Diwali ke Diye', toys: 'Channapatna Khilone', oven: 'Dhabe ka Tandoor', fiddle: 'Saharanpuri Jaali', jars: 'Khurja ki Barni',
  lantern: 'Moradabadi Lote', mirror: 'Meenakari Dibbi', clock: 'Kondapalli Khilone', fountain: 'Molela ki Takhti', stagefront: 'Haveli ka Darwaza', puppets: 'Kathputli Toli',
  chandelier: 'Bidri Surahi', organ: 'Tanjore Veena', window: 'Sheesh Mahal Khidki', carousel: 'Shaadi ka Mandap', belltower: 'Shaahi Haudaa', greatclock: 'Maharaja ka Singhasan',
};
const GOOD = { clay: 'mitti', wood: 'lakdi', pig: 'rang', p: 'piece' };
const goods = (k, n) => `${n} ${GOOD[k]}`;
const sk1 = n => (n === 1 ? '1 sikka' : `${n} sikke`);

export const DESI = {
  title: 'Ustad', shop: SHOP, hall: HALL, ord: ORD, good: GOOD, goods,
  worker: ['Salim', 'Kamla', 'Raju', 'Noor', 'Bansi', 'Farida', 'Mohan', 'Jyoti', 'Iqbal', 'Savitri', 'Deepak', 'Zoya', 'Harpreet', 'Lata', 'Murli', 'Shabnam', 'Gopal', 'Meena',
    'Yusuf', 'Radha', 'Kishan', 'Nasreen', 'Balbir', 'Tara', 'Imran', 'Phoolwati', 'Arjun', 'Rukhsana', 'Sohan', 'Chanda', 'Joseph', 'Geeta', 'Dinesh', 'Amina', 'Vasu', 'Pallavi'],
  round: (r, n) => `Round ${r}/${n}`, lastRound: 'Aakhri round', overH: 'Bazaar ka saal poora',
  shopsH: 'Bazaar ke thikaane', shopsTip: '· pehle kaarigar, phir jagah', houseH: 'Tumhara ghar', boardH: n => `Farmaishein · ${n} aur aayengi`, hallsH: 'Paanch gharane',
  tapTip: '· dabao, kahani padho', playersH: 'Kaarigar ghar', logH: 'Bazaar ki khabar', mineH: 'Tumhari farmaishein', workersH: 'Tumhare kaarigar',
  yourTurn: 'Tumhari baari', pickWorker: 'Ek kaarigar chuno, phir kaam pe bhejo.', sendWho: (name, sk) => `${name} taiyaar, hunar ${sk}. Kahan bhejna hai, dabao.`,
  lastJob: name => `${name} ka yeh aakhri kaam hai. Iske baad ustad!`,
  retireNow: 'Naya ustad!', retireHint: name => `${name} ne sab seekh liya. Ab ek gharane mein gaddi do.`, retireBtn: 'Gharana chuno',
  theirTurn: name => `${name} ki baari`, thinking: name => `${name} soch mein hai…`, theirRetire: name => `${name} ko naye ustad ke liye gharana chunna hai.`,
  waitHint: 'Chaal chalte hi yahan dikhegi.', offlineHint: 'Lagta hai net chala gaya. Wapas aate hi game chalega.', watching: 'Tum yeh game dekh rahe ho.', sending: 'Chaal bhej rahe hain…',
  restBtn: 'Baaki sabko chhutti do', restHint: 'Is round ghar pe rahenge, hunar bhi nahi badhega.',
  skill: n => `hunar ${n}`, atWork: 'kaam pe', starts: 'agle round se', retires: 'aakhri kaam', resting: 'chhutti pe',
  noOrders: 'Abhi koi farmaish nahi. Kisi ko Farmaish Khaate pe bhejo.', noneLeft: 'Ab koi farmaish nahi bachi.',
  gives: (shop, n) => ({ clay: `+${n} mitti`, wood: `+${n} lakdi`, pig: `+${n} rang`, craft: `${n} piece banao`, take: n ? `farmaish lo, +${sk1(n)}` : 'farmaish lo', deliver: `+${n} point${n === 1 ? '' : 's'} zyada`, market: `+${sk1(n)}`, hire: `shagird, ${sk1(n)}` })[shop],
  givesAny: { clay: 'mitti', wood: 'lakdi', pig: 'rang', craft: '1 mitti + 1 lakdi = 1 piece', take: 'farmaish lo', deliver: 'farmaish poori karo', market: 'sikke', hire: 'naya shagird' },
  squeeze: n => `ghus jao: ${sk1(n)}`, full: 'jagah nahi', notNow: 'abhi nahi', always: 'hamesha khula', places: n => `${n} ki jagah`,
  points: 'points', pts: n => `${n} points`, needs: 'Chahiye', minSkill: n => `hunar ${n}+`, ready: 'sab taiyaar', missing: list => `Abhi ${list} aur chahiye.`, coins: 'sikke', coinsN: sk1, and: 'aur',
  power: {
    stores: `Mitti, lakdi ya rang laane pe ${STORES_MORE} zyada.`, school: `Naye shagird hunar ${SCHOOL_START} ke saath aate hain.`, purse: `Har round ki shuruaat mein ${PURSE_COINS} sikke.`,
    makers: `Har baar piece banane pe ${MAKERS_FREE} piece extra, bilkul muft.`, patrons: `Har farmaish poori karne pe ${PATRON_POINTS} point zyada.`,
  },
  bonus: {
    stores: `ghar mein bache har ${STORES_PER} saamaan pe 1 point`, school: `tumhare har ustad pe ${SCHOOL_PER} point`, purse: `bache hue har ${PURSE_PER} sikkon pe 1 point`,
    makers: `rawaana kiye har ${MAKERS_PER} piece pe 1 point`, patrons: `har poori farmaish pe ${PATRONS_PER} point`,
  },
  atEnd: 'Game ke end mein:', perMaster: `yahan tumhare jitne ustad, utni baar; ek baar mein zyada se zyada ${BONUS_MAX}`, seatGives: n => `Agli gaddi: ${n} points`, hallFull: 'Koi gaddi khaali nahi', seatBtn: n => `Gaddi lo: ${n} points`,
  nowWorth: n => `Abhi ke hisaab se ${n}.`, youHave: 'Yeh fayda tumhare paas hai.', hallShort: { stores: 'laane pe +1', school: 'shuru hunar 2 se', purse: 'har round +2 sikke', makers: '+1 piece', patrons: 'har farmaish +1' },
  chooseHall: name => `${name} ka gharana kaunsa?`, chooseHallHint: `Gaddi milte hi points, poore game ke liye ek fayda, aur end mein bonus (zyada se zyada ${BONUS_MAX}). Fayda ek hi baar milta hai; points aur bonus har ustad pe.`,
  chooseTake: 'Kaunsi farmaish loge?', chooseDeliver: 'Kaunsi farmaish poori karoge?', takeBtn: name => `${name} ko lene bhejo`, deliverBtn: (name, n) => `${name} ke haath bhejo: ${n} points`,
  orderRule: (n, sk) => `${n} points${sk > 1 ? `, par pahunchane ke liye hunar ${sk} ya zyada chahiye` : ''}. Kaarigar ka hunar bhi points mein judta hai. End tak poori na hui toh ${UNFINISHED} points katenge.`,
  shopRule: {
    clay: 'Mitti milti hai: hunar se 1 zyada.', wood: 'Lakdi milti hai: hunar se 1 zyada.', pig: 'Rang milta hai: hunar se 1 zyada.',
    craft: '1 mitti aur 1 lakdi se 1 piece. Jitna hunar, ek baar mein utne piece.', take: `Khaate se ek farmaish lo (ek saath ${ORDER_LIMIT} se zyada nahi). Hunar 2, 3 ya 4 ho toh saath mein 1, 2 ya 3 sikke advance.`,
    deliver: 'Taiyaar farmaish pahuncha do. Uske points, aur kaarigar ka hunar bhi.', market: 'Sikke milte hain: hunar se 1 zyada. Yahan jagah ki kami nahi.', hire: `Naya shagird rakho. Kharcha ${HIRE_COST} sikke, usme se bhejne wale kaarigar ka hunar kam. Kaam agle round se. Ghar mein ${MAX_WORKERS} ki jagah hai.`,
  },
  close: 'Band karo', notYet: 'Pehle board dekh lein', you: 'Tum', bot: 'Bot', offline: 'Offline',
  masters: n => `${n} ustad`, delivered: n => (n ? `${n} farmaish poori` : 'farmaish baaki'), openN: n => `haath mein ${n}`, points2: n => `ab tak ${n} points`,
  workerLabel: (name, sk, state) => `${name}, hunar ${sk}${state ? `, ${state}` : ''}`, chosen: 'chuna hua',
  shopLabel: (name, gives, here, note) => `${name}: ${gives}.${here ? ` Andar: ${here}.` : ' Abhi khaali.'}${note ? ` ${note}` : ''}`, insideOne: (house, sk) => `${house}, hunar ${sk}`,
  about: name => `${name}: kahani aur rule`, orderLabel: (name, need, sk, pts, note) => `${name}: chahiye ${need}${sk > 1 ? `, hunar ${sk}` : ''}. ${pts} points.${note ? ` ${note}.` : ''}`,
  hallLabel: (name, power, who, next) => `${name}. ${power}${who ? ` Gaddi pe: ${who}.` : ''} ${next}.`, stockLabel: list => `Tumhare paas ${list}`, houseLabel: (name, list) => `${name} ke paas ${list}`,
  log: {
    start: name => `Bazaar khul gaya. Pehli baari ${name} ki.`, round: (r, name) => `Round ${r}. Pehli baari ${name} ki.`, rest: name => `${name} ne baaki sabko chhutti di.`,
    gather: (name, w, shop, n, good) => `${name} ne ${w} ko ${shop} bheja: ${n} ${good}.`, craft: (name, w, n) => `${name} ke ghar ${w} ne ${n} piece banaye.`, market: (name, w, n) => `${name} ke ghar ${w} ne ${sk1(n)} kamaye.`,
    take: (name, w, o) => `${name} ke ghar ${w} ne farmaish li: ${o}.`, deliver: (name, w, o, n) => `${name} ke ghar ${w} ne pahunchaya ${o}: ${n} points.`, hire: (name, nw, n) => `${name} ne naya shagird rakha: ${nw}, ${sk1(n)} mein.`,
    fee: (n, to) => ` Ghusne ke ${sk1(n)} ${to} ko mile.`, feeBank: n => ` Ghusne mein ${sk1(n)} lage.`,
    retire: (name, w, hall, n) => `${name} ke ghar se ${w} ab ustad, ${hall}: ${n} points.`, noSeat: (name, w, n) => `${name} ke ghar se ${w} ab ustad, par har gaddi bhari hai: ${n} point.`, over: name => `Bazaar ka saal poora. ${name} ki jeet!`,
  },
  note: 'Farmaish, gaddi, gharane ka bonus aur sikke, sab jod ke.', detail: (o, m) => `${o} farmaish · ${m} ustad`,
  prologue: 'Purane shehar ka bazaar. Ek gali mein hathaudi ki thak-thak, doosri mein lakdi ki khushboo, teesri mein deewaron pe rang ke chheente. Har dukaan ke kone mein ek shagird baitha hai: chai laata hai, auzaar pakdata hai, aur chupchaap ustad ke haath dekhta rehta hai. Phir ek din wahi haath sabse saaf kaam karte hain, aur usi din gharane se bulaava aa jaata hai. Ek kaarigar ghar ab tumhara hai. Sabse achha kaarigar hi sabse pehle jaayega. Uska aakhri kaam soch ke dena.',
  shopLore: {
    clay: 'Kumhaar mitti ko pehle paani mein bhigota hai, phir pairon se goondhta hai. Haath bata dete hain ki mitti taiyaar hai ya nahi.',
    wood: 'Sheesham bhaari aur gehri, aam ki lakdi halki aur sasti. Mandi mein log lakdi ko thapthapa ke uski awaaz sunte hain.',
    pig: 'Neel se neela, haldi se peela, geru se laal. Rang Gali se jo guzarta hai, thoda rang lagwa ke hi nikalta hai.',
    craft: 'Subah se shaam tak ek hi taal: thak, thak, ruko, phoonk maaro, phir thak. Radio bhi usi taal pe chalta hai.',
    take: 'Munshi ji farmaish zor se padhte hain. Jisne pehle haan kaha, kaam uska. Baad mein "socha nahi tha" nahi chalta.',
    deliver: 'Bhoosa, taat ki bori, rassi, aur upar bade akshar mein: "Sambhaal ke!" Phir bhi saath mein ek aadmi zaroor jaata hai.',
    market: 'Chammach, kangan, chaabi ke chhalle. Yahan naam nahi banta, par ghar ka chulha yahin se jalta hai.',
    hire: 'Naye shagird chaukhat pe khade rehte hain. Ustad sirf ek cheez poochte hain: "Haath dikhao."',
  },
  hallLore: {
    stores: 'Yahan ke ustad bori ko haath lagate hi bata dete hain ki maal asli hai ya sirf upar ki parat asli hai.',
    school: 'Ustad-shagird ka rishta yahin banta hai. Is gharane ka seekha hua pehle din se hi auzaar sahi pakadta hai.',
    purse: 'Laal bahi-khaata, lohe ki tijori aur ek munshi jo har sikke ka hisaab zubaani jaanta hai.',
    makers: 'Is gharane mein baatein kam, kaam zyada. Ustad ne gaddi le li, phir bhi roz subah auzaar chhoo ke hi chai peete hain.',
    patrons: 'Mulaayam gaddiyan, pudine ki chai, aur woh log jinke ek ishaare pe badi farmaish aa jaati hai.',
  },
  ordLore: {
    doorbell: 'Jaipur ki blue pottery mein aam mitti nahi lagti, quartz ka powder lagta hai. Neele phool, safed zameen.',
    tiles: 'Diwali ki raat chhat ki mundher pe ek line mein jalenge. Hazaar chahiye, aur ek bhi tedha nahi.',
    toys: 'Karnataka ka Channapatna "khilonon ka shehar" kehlata hai. Lakdi pe lac ka rang, kinaare gol, bachchon ke liye safe.',
    oven: 'Mitti ka tandoor, lakdi ka dhakkan. Dhabe wale ki ek hi shart hai: pehli roti ustad khaayenge.',
    fiddle: 'Uttar Pradesh ka Saharanpur lakdi ki nakkaashi ke liye mashhoor hai. Jaali aisi ki dhoop bhi design ban ke girti hai.',
    jars: 'Khurja ke bartan door door tak jaate hain. Yeh barni Nani ke achaar ke liye hai, isliye dhakkan pakka chahiye.',
    lantern: 'Moradabad ko "Peetal Nagri" kehte hain. In loton pe itni chamak chahiye ki chehra dikh jaaye.',
    mirror: 'Meenakari yaani dhaatu pe rang bharna. Har rang alag se bhatti mein pakta hai, isliye jaldi mat machao.',
    clock: 'Andhra Pradesh ke Kondapalli ke khilone halki lakdi ke bante hain. Is set mein poora gaon hai, bakri samet.',
    fountain: 'Rajasthan ke Molela mein mitti ki takhtiyon pe devi-devta aur kahaniyan ubhaari jaati hain, haath se, saanche ke bina.',
    stagefront: 'Do pallon ka darwaza, peetal ki keelein, upar mor. Itna bada ki chhota darwaza usi ke andar hai.',
    puppets: 'Rajasthan ki kathputli: ek raja, ek rani, ek saanp aur ek dholak wala. Dhaage kheechne wala dikhna nahi chahiye.',
    chandelier: 'Karnataka ke Bidar ka kaam: kaali dhaatu mein chaandi ke baareek phool. Kaala rang wahan ke qile ki mitti se aata hai.',
    organ: 'Thanjavur ki veena kathal ki lakdi se banti hai. Tumbe pe rang, gardan pe yaali ka sar, aur awaaz sabse aakhir mein.',
    window: 'Sheesh Mahal ka kaam: hazaaron chhote sheeshe. Ek diya jalao toh lagta hai poora aasmaan kamre mein aa gaya.',
    carousel: 'Phool, khambe, jhaalar aur bahut saara rang. Shaadi ki taareekh pakki hai, isliye "kal de denge" nahi chalega.',
    belltower: 'Haathi ki peeth pe rakha jaane wala haudaa. Raja ko shaan chahiye, haathi ko sirf halka wazan.',
    greatclock: 'Sher ke pair, mor ki peeth, upar chhatri. Is singhasan ko sirf sabse pakka haath hi pahunchayega.',
  },
  rules: `<details class="rules" data-keep><summary>Ustad kaise khelte hain</summary><ul>
  <li><b>Jeet:</b> 8 round ke baad (quick game mein 5) sabse zyada points. Points milte hain farmaish poori karke, paanch gharanon ki gaddi se, aur end mein gharane ke bonus se.</li>
  <li><b>Tumhari baari:</b> ek kaarigar ko ek jagah kaam pe bhejo. Jab tak sabke saare kaarigar kaam pe na lag jaayein, baari ghoomti rehti hai. Shuru mein tumhare ${START_WORKERS} shagird, hunar 1, aur kuch sikke; baad mein khelne walon ko thoda zyada mil sakta hai.</li>
  <li><b>Hunar:</b> jitna zyada hunar, kaam se utna zyada fayda. Aur har kaam ke baad hunar 1 badhta hai.</li>
  <li><b>Ustad banna:</b> hunar ${TOP} pe ek kaam kiya, aur kaarigar ustad ban gaya. Use paanch mein se ek gharane mein gaddi do. Gaddi ke points ${SEATS.join(', ')}: jo pehle aaya, use zyada. Saath mein baaki game ke liye ek fayda, aur end mein bonus. Har gharane mein utni gaddiyan jitne khiladi. Sab bhar gayin toh ustad pe ${NO_SEAT} point.</li>
  <li><b>Jagah bhar jaaye toh:</b> mitti, lakdi, rang, Kaarkhana aur Farmaish Khaata mein 2 khiladiyon ke game mein 1 ki jagah hai, 3 ya 4 mein 2 ki. Bhar jaane pe bhi andar walon se zyada hunar wala ghus sakta hai. Uske ${sk1(SQUEEZE)} us khiladi ko, jo wahan sabse aakhir mein gaya. Baaki jagahein hamesha khuli hain.</li>
  <li><b>Farmaish:</b> khaate se ek lo, jo chahiye woh jodo (1 mitti aur 1 lakdi se 1 piece), phir pahuncha do. Farmaish ke points, aur kaarigar ka hunar bhi. Kuch farmaishon ko pakka haath chahiye.</li>
  <li><b>Naya shagird:</b> kharcha ${HIRE_COST} sikke, usme se bhejne wale kaarigar ka hunar kam. Round ki shuruaat mein ${MIN_WORKERS} se kam kaarigar hon toh naye shagird muft aa jaate hain.</li>
  <li><b>Game ke end mein:</b> har ustad apne gharane ka bonus deta hai (zyada se zyada ${BONUS_MAX}), har ${COINS_PER} sikkon pe 1 point, aur har adhoori farmaish pe ${UNFINISHED} points kam. Barabari ho toh jiski farmaishein zyada poori, phir jiske sikke zyada.</li></ul></details>`,
  // the app's pop-ups (server errors) and suggested moves
  exact: [
    ['The game is over.', 'Game khatam ho gaya.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalti.'],
    ['Choose a hall for your new master first.', 'Pehle naye ustad ka gharana chuno.'], ['Choose one of the five halls.', 'Paanch gharanon mein se ek chuno.'], ['That hall is full.', 'Us gharane mein gaddi khaali nahi.'],
    ['That worker is not free.', 'Woh kaarigar abhi khaali nahi hai.'], ['Choose a commission.', 'Ek farmaish chuno.'],
    ['That workshop is full. Only a worker more skilled than everyone inside can squeeze in.', 'Yahan jagah nahi. Andar walon se zyada hunar ho, tabhi ghus sakte ho.'],
    ['You need at least 1 clay and 1 timber to craft a piece.', 'Piece banane ke liye kam se kam 1 mitti aur 1 lakdi chahiye.'], ['There are no commissions left.', 'Ab koi farmaish nahi bachi.'],
    ['That commission is no longer on the board.', 'Woh farmaish ab khaate mein nahi hai.'], ['You have no open commission to deliver.', 'Tumhare haath mein koi farmaish nahi.'],
    ['You have no commission this worker can deliver yet.', 'Yeh kaarigar abhi koi farmaish poori nahi kar sakta.'], ['That commission is not yours.', 'Woh farmaish tumhari nahi hai.'],
    ["You don't have everything that commission needs.", 'Is farmaish ka saara saamaan abhi nahi juda.'], ['Rest your workers this round', 'Is round baaki sabko chhutti do'],
  ],
  patterns: [
    ['^Squeezing in costs (\\d+) coin and you have (\\d+)\\.$', 'Ghusne ke liye $1 sikka chahiye, tumhare paas $2.'],
    ['^Your house has room for (\\d+) workers\\.$', 'Tumhare ghar mein $1 kaarigaron ki hi jagah hai.'],
    ['^Hiring costs (\\d+) coins here and you have (\\d+)\\.$', 'Shagird rakhne ke $1 sikke lagenge, tumhare paas $2.'],
    ['^You can have at most (\\d+) open commissions\\.$', 'Ek saath $1 se zyada farmaish nahi rakh sakte.'],
    ['^That commission needs a worker of skill (\\d+)\\.$', 'Is farmaish ke liye hunar $1 chahiye.'],
    ['^Seat your master in the (.+): (\\d+) points$', 'Naye ustad ki gaddi, $1: $2 points'],
    ['^Skill (\\d) to the (.+?): (\\d+) clay', 'Hunar $1 ke kaarigar ko $2 bhejo: $3 mitti'], ['^Skill (\\d) to the (.+?): (\\d+) timber', 'Hunar $1 ke kaarigar ko $2 bhejo: $3 lakdi'],
    ['^Skill (\\d) to the (.+?): (\\d+) pigment', 'Hunar $1 ke kaarigar ko $2 bhejo: $3 rang'], ['^Skill (\\d) to the (.+?): craft (\\d+) pieces?', 'Hunar $1 ke kaarigar ko $2 bhejo: $3 piece'],
    ['^Skill (\\d) to the (.+?): (\\d+) coins', 'Hunar $1 ke kaarigar ko $2 bhejo: $3 sikke'], ['^Skill (\\d) to the (.+?): hire for 1 coin\\b', 'Hunar $1 ke kaarigar se naya shagird rakho: 1 sikka'], ['^Skill (\\d) to the (.+?): hire for (\\d+) coins', 'Hunar $1 ke kaarigar se naya shagird rakho: $3 sikke'],
    ['^Skill (\\d) to the .+?: take (.+?)(?=, then retire$|$)', 'Hunar $1 ke kaarigar se farmaish lo: $2'], ['^Skill (\\d) to the .+?: deliver (.+) for (\\d+) points', 'Hunar $1 ke kaarigar ke haath bhejo $2: $3 points'],
    [', then retire$', ', phir ustad'],
  ],
  words: [...Object.keys(SHOP).map(k => [SHOP_NAME[k], SHOP[k]]), ...Object.keys(HALL).map(k => [HALL_NAME[k], HALL[k]]), ...Object.keys(ORD).map(k => [ORDER_NAME[k], ORD[k]])],
};
