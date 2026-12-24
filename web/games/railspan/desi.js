// Desi Tadka look for Railspan: "Musafir", a train journey across India. Same rules, routes and numbers; only names,
// words, stories, colours and the places on the paper change (see view.js, map.js). Hinglish in Roman script with a
// Hindi sentence flow (docs/WORDS.md): tum for the player, no gender guesses for players.
// baari = a turn, chaal = a move, patta = a card, dibbe = the trains a player has, line bichhana = to claim a route,
// joker = a wild card, gaddi = the deck, patri = one track of a double route. The stations are real cities.
import { OPEN, SWEEP, TRAINS, QUICK_TRAINS, LOW_TRAINS, LONGEST, DRAW, START_TICKETS, START_KEEP, QUICK_TICKETS, QUICK_KEEP, DOUBLES_FROM, CITY, routePoints } from './engine.js?v=my15km15';

const CITIES = ['Srinagar', 'Amritsar', 'Delhi', 'Jaipur', 'Jodhpur', 'Lucknow', 'Varanasi', 'Patna', 'Guwahati', 'Kolkata', 'Ranchi', 'Bhopal',
  'Ahmedabad', 'Mumbai', 'Nagpur', 'Raipur', 'Bhubaneswar', 'Vizag', 'Hyderabad', 'Goa', 'Bengaluru', 'Chennai', 'Kochi', 'Agartala'];
const COLOR = { r: 'laal', b: 'neela', g: 'hara', y: 'peela', v: 'jamuni', k: 'kaala', w: 'joker' };
const MANY = { r: 'laal', b: 'neele', g: 'hare', y: 'peele', v: 'jamuni', k: 'kaale', w: 'joker' };
const taken = cs => {
  const open = cs.filter(c => c !== '?').map(c => COLOR[c]), blind = cs.length - open.length;
  return [open.length ? `saamne se ${open.join(' aur ')}` : '', blind ? `gaddi se ${blind}` : ''].filter(Boolean).join(', ');
};
const pay = (n, c, w) => [n ? `${n} ${n === 1 ? COLOR[c] : MANY[c]}` : '', w ? `${w} joker` : ''].filter(Boolean).join(' + ');

export const DESI = {
  title: 'Musafir', about: 'Musafir ki kahani', city: CITIES, color: COLOR, wild: 'joker', any: 'koi bhi ek rang',
  startH: 'Pehli train se pehle', overH: 'Aakhri station aa gaya', lastH: 'Aakhri round',
  yourTurn: 'Tumhari baari', turnHint: 'Patte uthao, line bichhao ya naye tickets lo.', second: 'Ek patta aur', secondHint: 'Doosra patta saamne se uthao ya gaddi se.',
  lastTurn: 'Tumhari aakhri baari', lastHint: 'Iske baad seedha hisaab. Soch ke khelo.', lastSoon: name => `${name} ke dibbe khatam hone wale hain. Ab sabki ek-ek aakhri baari.`,
  pick: 'Apne tickets chuno', pickHint: n => `Kam se kam ${n} rakhna hai. Ticket dabao: chun bhi jaayega aur uske station map pe bhi dikhenge.`, keepBtn: n => (n ? `${n} ticket rakho` : 'Chune hue tickets rakho'),
  pickWait: 'Tickets chun liye', pickWaitHint: 'Sab chun lein, phir pehli train chalegi.',
  theirTurn: name => `${name} ki baari`, thinking: name => `${name} soch mein hai…`, theirTickets: name => `${name} ke haath mein naye tickets hain, chunna baaki hai.`,
  waitHint: 'Chaal chalte hi yahan dikhegi.', offlineHint: 'Lagta hai net chala gaya. Wapas aate hi game chalega.', watching: 'Tum yeh game dekh rahe ho.', sending: 'Chaal bhej rahe hain…',
  rowH: 'Rail ke patte', deck: 'Gaddi', deckLeft: n => `${n} baaki`, gone: 'khaali', twoFor: '2 ke barabar', handH: n => `Tumhare patte · ${n}`, gotCards: list => `Abhi mila: ${list}.`,
  drawBtn: 'Naye tickets lo', drawHint: n => `Isme poori baari lagti hai. ${DRAW} tak milenge, kam se kam 1 rakhna padega. ${n} bache hain.`, passBtn: 'Baari chhodo',
  mapH: 'Map', mapTip: '· station ya line dabao', zoomIn: 'Bada map', zoomOut: 'Poora map', canH: 'Yeh lines abhi bichha sakte ho', canTip: '· dabao aur chuno', canNone: 'Abhi koi nahi. Ek rang ke patte jodo.',
  ticketsH: 'Tumhare tickets', ticketsTip: '· dabao, map pe dekho', ticketsHidden: 'Yeh sirf tumhe dikhte hain.', ticketTo: (a, b) => `${a} – ${b}`, done: 'jud gaya', notDone: 'abhi nahi juda', missed: 'reh gaya',
  playersH: 'Musafir log', logH: 'Station ka board', trains: n => `${n} dibbe`, cards: n => `${n} patte`, tickets: n => `${n} ticket`, choosing: 'tickets chunna baaki',
  points: n => `${n} points`, pts: n => `${n} pts`, you: 'Tum', bot: 'Bot', offline: 'Offline', close: 'Band karo', and: 'aur',
  len: n => `${n} dibbe`, takes: what => `Chahiye: ${what}.`, takesColor: c => `${MANY[c]} patte`, payH: 'Kaise doge?', pay,
  first: 'Pehli patri', other: 'Doosri patri', takenBy: name => `${name} ki line`, shut: 'Band: 2 ya 3 khiladi hon toh ek hi patri chalti hai', twin: 'Doosri patri tumhari hi hai', fewTrains: 'Itne dibbe nahi bache', needCards: 'Patte kam hain', open: 'Khaali hai', claimNow: 'Yeh line tum le sakte ho', notNow: 'Apni baari pe lena.',
  routesFrom: name => `${name} se lines`, story: 'Kahani',
  resH: 'Points ka hisaab', resRoutes: 'Lines', resPlus: n => `Jude hue tickets (${n})`, resMinus: n => `Reh gaye tickets (${n})`, resLine: n => `Sabse lambi line (${n} dibbe)`, line: n => `line ${n}`,
  cityLabel: (name, n) => `${name}. Yahan se ${n} lines.`, routeLabel: (a, b, n, what, state) => `${a} se ${b}, ${n} dibbe, ${what}. ${state}.`,
  openLabel: (c, w) => (w ? 'Saamne wala joker uthao. Yeh do patton ke barabar hai' : `Saamne wala ${COLOR[c]} patta uthao`), openSeen: c => `Saamne pada patta: ${COLOR[c]}`, deckLabel: n => `Gaddi se patta uthao, ${n} baaki`,
  handLabel: list => `Tumhare patte: ${list || 'ek bhi nahi'}`, handOne: (n, c) => `${n} ${n === 1 ? COLOR[c] : MANY[c]}`, ticketLabel: (a, b, n, state) => `${a} se ${b}, ${n} points, ${state}`, chosen: 'chuna hua', notChosen: 'chuna nahi',
  canLabel: (a, b, n, p) => `${a} se ${b}: ${n} dibbe, ${p} points. Kaise doge, chuno`, payLabel: (how, a, b) => `${a} se ${b} ke liye ${how} do`, statLabel: (name, t, c, k) => `${name} ke paas ${t} dibbe, ${c} patte${k === null ? '' : ` aur ${k} ticket`}`,
  log: {
    deal: () => 'Tickets bant gaye. Sab apne-apne chun rahe hain.', start: (name, list) => `Chalo, seeti baj gayi! Pehli baari ${name} ki. Kisne kitne tickets rakhe: ${list}.`, kept: (name, n) => `${name} ${n}`,
    cards: (name, cs) => `${name} ne uthaye: ${taken(cs)}.`, claim: (name, a, b, how, n) => `${name} ne ${a} – ${b} line bichhayi, ${how} deke: ${n} points.`, tickets: (name, n) => `${name} ne naye tickets liye, ${n} rakhe.`,
    last: (name, n) => `${name} ke paas bas ${n} dibbe bache. Ab sabki ek-ek aakhri baari!`, pass: name => `${name} ke paas koi chaal nahi thi.`, over: name => `Aakhri station aa gaya. ${name} ki jeet!`,
  },
  note: 'Lines, jude aur reh gaye tickets, aur sabse lambi line, sab jod ke.', detail: (d, m, l) => `${d} ticket ${d === 1 ? 'juda' : 'jude'}${m ? `, ${m} reh ${m === 1 ? 'gaya' : 'gaye'}` : ''} · line ${l}`,
  prologue: 'Platform pe "chai, chai" ki awaaz, khidki waali seat ka jhagda, aur Mummy ka dabba jo ek ghante mein khul jaata hai. Is desh ko dekhna ho toh train se dekho: subah pahaad, dopahar mein khet, shaam tak samundar ki hawa. Tumhari jeb mein kuch tickets hain, aur unki khabar kisi ko nahi. Line bichhao, station jodo. Bas dhyaan rahe, usi patri pe kisi aur ki bhi nazar hai.',
  cityLore: [
    'Dal Lake pe subah-subah sabzi mandi lagti hai, aur dukaan bhi naav, graahak bhi naav.',
    'Golden Temple ke langar mein roz hazaaron log ek saath zameen pe baith ke khaate hain.',
    'Purani Dilli ki galiyon mein pehle parathe ki khushboo aati hai, raasta baad mein milta hai.',
    'Gulabi shehar. Hawa Mahal mein 953 chhoti khidkiyan hain, hawa ke liye bhi aur taak-jhaank ke liye bhi.',
    'Neele gharon ka shehar, aur upar pahadi pe Mehrangarh ka qila sab pe nazar rakhta hai.',
    'Galouti kebab, chikan ki kadhai aur "pehle aap". Bas train mein "pehle aap" mat karna.',
    'Subah ghaat pe suraj, shaam ko Ganga aarti, aur beech mein ek lassi.',
    'Purana naam Pataliputra. Maurya raajaon ka raaj yahin se chalta tha.',
    'Brahmaputra ke kinaare basa shehar. Neelachal pahadi pe Kamakhya ka mandir hai.',
    'Desh ki pehli metro 1984 mein yahin chali thi. Upar ab bhi poora shehar adda maar raha hai.',
    'Aas-paas itne jharne hain ki log ise "jharnon ka shehar" kehte hain.',
    'Jheelon ka shehar. Shaam ko Bade Talaab ke kinaare poora shehar hawa khaane aata hai.',
    'Sabarmati ka shehar. Uttarayan pe yahan aasmaan kam, patangein zyada dikhti hain.',
    'Desh ki pehli passenger train 1853 mein yahin se Thane gayi thi. Bheed tab bhi thi.',
    'Santron ka shehar. Zero Mile ka purana patthar bhi yahin khada hai.',
    'Chhattisgarh ko "dhaan ka katora" kehte hain, aur Raipur uski rajdhani hai.',
    'Mandiron ka shehar. Puri ka samundar bhi yahan se zyada door nahi.',
    'Yahan se Araku jaane wali train dher saari surangon se guzarti hai. Bachche har surang mein chillate hain.',
    'Charminar, biryani aur Irani chai. Order koi bhi ho, teeno zaroori hain.',
    'Goa ke raaste mein train Dudhsagar jharne ke bilkul saamne se nikalti hai. Khidki waali seat isi din ke liye hoti hai.',
    'Filter coffee, bageeche aur traffic. Isliye yahan sabko train achhi lagti hai.',
    'Marina Beach pe shaam ko garam sundal aur samundar ki hawa.',
    'Samundar kinaare bade-bade Cheenavala jaal, jinhe kai log mil ke kheenchte hain.',
    'Shehar ke beech mein safed Ujjayanta Mahal, aur uske aage do taalaab.',
  ],
  rules: `<details class="rules" data-keep><summary>Musafir kaise khelte hain</summary><ul>
  <li><b>Jeet:</b> jiske points sabse zyada. Line bichhate hi uske points mil jaate hain; chhupe tickets aur sabse lambi line ka hisaab end mein hota hai.</li>
  <li><b>Shuruaat:</b> sabko ${START_TICKETS} tickets milte hain, unme ek lamba safar. Kam se kam ${START_KEEP} rakho. Quick game mein ${QUICK_TICKETS} chhote tickets, aur kam se kam ${QUICK_KEEP} rakhna hai.</li>
  <li><b>Tumhari baari:</b> teen mein se ek kaam: patte uthao, line bichhao, ya naye tickets lo.</li>
  <li><b>Patte uthana:</b> do patte, chahe saamne se, chahe gaddi se. Saamne pada joker do ke barabar hai: use uthaya toh bas wahi ek. Saamne ke ${OPEN} mein se ${SWEEP} joker ho jaayein toh poori line nayi bichhti hai.</li>
  <li><b>Line bichhana:</b> line mein jitne khaane, us rang ke utne patte do. Safed line pe koi bhi ek rang chalta hai. Joker kisi bhi patte ki jagah lag jaata hai.</li>
  <li><b>Line ke points:</b> pehle dibbe ka 1 point, doosre ke 2, teesre ke 3, aise hi aage: ${[2, 3, 4, 5, 6].map(n => `${n} dibbe ${routePoints(n)}`).join(', ')}.</li>
  <li><b>Do patri wali lines:</b> 2 ya 3 khiladi hon toh sirf ek patri chalti hai. ${DOUBLES_FROM} ya zyada hon toh dono, par alag-alag khiladiyon ki.</li>
  <li><b>Naye tickets:</b> ${DRAW} uthao, kam se kam 1 rakho.</li>
  <li><b>End:</b> tumhare paas ${TRAINS} dibbe hain (quick game mein ${QUICK_TRAINS}). Baari ke baad kisi ke paas ${LOW_TRAINS} ya kam bache, toh sabki ek-ek aakhri baari, uski bhi. Jis ticket ke dono station tumhari lines se jud gaye, uske points judenge; jo reh gaya, uske katenge. Sabse lambi bina tooti line ke ${LONGEST} points; barabari ho toh sabko.</li>
  <li><b>Points barabar?</b> Jiske zyada tickets jude, phir jiski line lambi.</li></ul></details>`,
  // the app's pop-ups (server errors) and suggested moves
  exact: [
    ['The game is over.', 'Game khatam ho gaya.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalti.'],
    ['Choose which tickets to keep first.', 'Pehle chuno ki kaunse tickets rakhne hain.'], ['Choose from the tickets you were given.', 'Jo tickets mile hain, unhi mein se chuno.'], ['You have no tickets to choose from.', 'Abhi chunne ke liye koi ticket nahi hai.'],
    ['There is no card there.', 'Wahan koi patta nahi hai.'], ['An open wild card counts as two, so it can only be your first card.', 'Saamne wala joker do ke barabar hai, isliye use sirf pehle patte mein utha sakte ho.'], ['The deck is empty.', 'Gaddi khaali hai.'],
    ['Take your second card first.', 'Pehle doosra patta uthao.'], ['There is no such route.', 'Aisi koi line nahi hai.'], ['That route is already taken.', 'Yeh line ja chuki hai.'], ['You already have the other track of this route.', 'Is line ki doosri patri tumhari hi hai.'],
    ['With 2 or 3 players only one track of a double route can be used.', '2 ya 3 khiladi hon toh do patri wali line pe ek hi patri chalti hai.'], ['Pay with cards of one colour, and wild cards.', 'Ek hi rang ke patte do, aur chaho toh saath mein joker.'],
    ["You don't have the cards for that.", 'Iske liye patte poore nahi hain.'], ['There are no tickets left.', 'Ab koi ticket nahi bacha.'], ['You can still make a move.', 'Abhi tumhare paas chaal hai.'],
    ['Take the open wild card', 'Saamne wala joker uthao'], ['Take a card from the deck', 'Gaddi se patta uthao'], ['Draw new tickets', 'Naye tickets lo'], ['Pass', 'Baari chhodo'],
  ],
  patterns: [
    ['^Keep at least (\\d+) tickets?\\.$', 'Kam se kam $1 ticket rakhna hai.'], ['^That route needs (\\d+) trains and you have (\\d+)\\.$', 'Is line mein $1 dibbe lagenge, tumhare paas $2 hain.'],
    ['^That route takes (\\w+) cards\\.$', 'Is line pe $1 patte chalte hain.'], ['^Take the open (\\w+) card$', 'Saamne wala $1 patta uthao'],
    ['^Keep (.+)$', '$1 rakho'], ['^Claim (.+) – (.+) with (.+): (\\d+) points$', '$1 – $2 line bichhao, $3 deke: $4 points'],
  ],
  words: [...CITY.map((n, i) => [n, CITIES[i]]), ['red', 'laal'], ['blue', 'neela'], ['green', 'hara'], ['yellow', 'peela'], ['violet', 'jamuni'], ['black', 'kaala'], ['wild', 'joker'], ['and', 'aur']],
};
