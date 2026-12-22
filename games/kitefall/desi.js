// Kitefall · Desi Tadka: "Patangbaazi" (पतंगबाज़ी). The same rules, told as a rooftop kite fight at Uttarayan.
// Only words, stories, colours and pictures change; the engine and bots are untouched. DESI is the word dictionary
// (every key the classic board has, see view.js skinOf); DESI_RW rewords the English sentences the board still
// writes (see ../reword.js). Hinglish as friends talk (docs/WORDS.md): baari = a turn, chaal = a move, boli = a bid,
// pech = one kite fight (a trick), hawa ka rukh = the gust, patte = cards.
import { HANDS, EXACT_BASE, PER_TRICK, MISS } from './engine.js?v=mxyyipqo';

const CN = { r: 'Laal', b: 'Neela', y: 'Kesariya', g: 'Hara' };
const EN = { Crimson: 'Laal', Azure: 'Neela', Saffron: 'Kesariya', Jade: 'Hara' }; // the engine's own colour names
const listDesi = a => (a.length > 1 ? `${a.slice(0, -1).join(', ')} aur ${a[a.length - 1]}` : String(a[0]));

export const DESI = {
  title: 'Patangbaazi',
  cn: CN,
  kite: 'patang', kites: 'patang', // Hindi plural is the same word
  gust: 'hawa', gustTitle: 'Hawa ka rukh',
  ride: 'hawa pe sawaar', riding: 'hawa pe sawaar',
  trick: 'pech', tricks: 'pech', // पेच, the same word for one or many
  flyers: 'Patangbaaz', log: 'Chhat ki khabar',
  won: 'ne Uttarayan jeet liya', youWon: 'Uttarayan tumhara!', over: 'Uttarayan khatam',
  end: 'Suraj dhal gaya, Uttarayan khatam. Ab charkhi lapeto!',
  took: 'pech jeeta', // reworded into Hindi order by DESI_RW
  cries: ['Kai po che!', 'Kai po che!', 'Bo kaata!'], // Gujarat's cry, and Delhi and Lucknow's
  icon: 'patang',
  prologue: 'Gujarat mein Makar Sankranti ko Uttarayan kehte hain, aur purane Ahmedabad mein subah hote hi har chhat pe parivaar, gaane aur patang. Chaar mohallon ki chaar teams aasmaan mein ladti hain: Laal, Neela, Kesariya aur Hara. Har round mein bade-buzurg hawa ka rukh padhte hain, yaani hawa kis rang ke saath hai, aur har patangbaaz chupke se boli lagata hai ki kitne pech jeetne hain. Jaise hi kisi ki dor kati, poori pol chillaati hai: "Kai po che!"',
  clubLore: {
    r: 'Laal team purane shehar ki polon se udaati hai. Galiyaan itni tang hain ki ghar ek-doosre pe jhuke hain, aur ek chhat se doosri chhat pe seedha kadam rakh do.',
    b: 'Neela team Sabarmati kinare ki chhaton se udaati hai. Wahan nadi ki hawa kabhi nahi rukti, isliye inki patang sabse tez chadhti hai.',
    y: 'Kesariya team chhaton ki sabse purani team hai. Inki daadi-naani bhi inhi chhaton se patang udaati thi, aur aaj bhi neeche se salah chillaati hain.',
    g: 'Hara team har patang haath se banaati hai, baans aur tissue paper se, aur kismat ke liye charkhi pe genda baandhti hai.',
  },
  /** Card value → [title, a true story from Indian kite flying]. */
  kiteLore: {
    1: ['Chhoti guddi', 'Bachche ki pehli patang: kaagaz ka ek chaukor tukda aur do patli tiliyan. Chhat ke har patangbaaz ki shuruaat yahin se hui.'],
    2: ['Patang', 'Indian fighter patang ki lambi poonchh nahi hoti, bas neeche kaagaz ka chhota sa tikona. Ustaad patangbaaz dor ke halke jhatkon se use daudaata, girata aur ghumaata hai.'],
    3: ['Manjha', 'Ladne wali dor pe gond aur kaanch ka choora chadhaya jaata hai, taaki doosre ki dor kat jaaye. UP ka Bareilly apne manjhe ke liye mashhoor hai. Tez manjha pakshiyon ko bhi zakhmi karta hai, isliye nylon wali dor ab poore India mein banned hai, aur sooti dor use karne ko kaha jaata hai.'],
    4: ['Firki', 'Lakdi ki woh reel jis pe dor lipti hoti hai: Delhi aur Lucknow mein charkhi, Gujarat mein firki. Firki pakadne wala achha saathi bilkul sahi waqt pe dheel deta hai.'],
    5: ['Tukkal', 'Uttarayan ki raat patangbaaz tukkal udaate hain: ek hi dor pe kaagaz ki kandeelon ki ladi, aur poora aasmaan jagmaga uthta hai.'],
    6: ['Lucknow patang', 'Lucknow mein Nawabon ke zamaane se patang ki ladaai hoti aayi hai, aur wahan ke patang banane wale aaj bhi purane design hi banaate hain.'],
    7: ['Jaipur Sankranti', 'Makar Sankranti pe Jaipur ka aasmaan subah se patangon se bhar jaata hai, aur shehar apna kite festival bhi manaata hai.'],
    8: ['Pandrah August', 'Purani Dilli mein Independence Day pe patang udaana purana riwaaz hai. 15 August ko chhatein tirange patangon se bhari hoti hain.'],
    9: ['Basant Panchami', 'Punjab mein Basant Panchami pe basant ka swaagat hota hai: peele kapde, peeli mithai aur patangon se bhara aasmaan.'],
    10: ['Kai po che!', 'Doosre ki patang kaatne pe Gujarati mein yahi chillaate hain. Uttarayan ke aas-paas Ahmedabad ka International Kite Festival duniya bhar se patangbaaz bulaata hai.'],
  },
  rules: `<details class="rules" data-keep><summary>Patangbaazi kaise khelte hain</summary><ul>
  <li><b>Goal:</b> paanch round ke baad sabse zyada points. Points tabhi milte hain jab boli bilkul theek baithe.</li>
  <li>Kul 40 patang ke patte: ${listDesi(Object.values(CN))}, har rang mein 1 se 10. Round-dar-round haath mein ${listDesi(HANDS)} patte aate hain.</li>
  <li>Har round ek patta ulta jaata hai: wahi <b>hawa ka rukh</b> hai. Us rang ki patang hawa pe sawaar, baaki sab rangon ko harati hai.</li>
  <li><b>Chupke se boli lagao</b>: kitne pech jeetoge. Sabki boli lagne ke baad hi sab ek saath khulti hain.</li>
  <li>Dealer ke baad wala pehla pech shuru karta hai. Pehle patte ka rang haath mein ho toh <b>wahi rang dena padega</b>; na ho toh kuch bhi do.</li>
  <li>Hawa wale rang ki sabse badi patang pech jeetti hai; woh na ho toh pehle rang ki sabse badi. Jo jeete, agla pech wahi shuru kare.</li>
  <li>Boli theek baithi toh <b>${EXACT_BASE} + har boli wale pech pe ${PER_TRICK}</b> points. Nahi baithi toh jitne pech ka farak, har ek pe <b>−${MISS}</b>.</li></ul></details>`,
};

const D = DESI, COL = '(Laal|Neela|Kesariya|Hara|Crimson|Azure|Saffron|Jade)', dn = c => EN[c] || c;
const WHY = {
  'takes this trick': 'yeh pech pakka jeetegi',
  'likely takes this trick': 'shayad yeh pech jeet legi',
  'might take this trick': 'yeh pech jeet bhi sakti hai',
  'saves your winners for later': 'jeetne wale patte baad ke liye bachenge',
  'stays out of this trick': 'is pech se door rahegi',
  'probably loses this trick': 'shayad yeh pech haaregi',
  "risks taking a trick you don't need": 'bina zaroorat pech jeetne ka khatra',
};

/** The board's remaining English, reworded into Hinglish (see ../reword.js: exact, then patterns, then words). */
export const DESI_RW = {
  rules: D.rules,
  exact: [
    ['Your hand', 'Tumhare patte'], ['Hands', 'Patte'], ['Scores', 'Score'],
    [`· tap a ${D.kite} for its story`, '· patang dabao, kahaani padho'],
    ['Bidding: everyone bids in secret', 'Boli lag rahi hai: sab chupke se'],
    ['You', 'Tum'],
    ['No cards left.', 'Haath mein patte khatam.'], ['Choose a card', 'Patta chuno'], ['You lead: play any card.', 'Pech tumse shuru: koi bhi patta do.'],
    ['You are watching. Hands are hidden.', 'Tum dekh rahe ho. Kisi ke patte nahi dikhenge.'],
    [`How many ${D.tricks} will you win?`, 'Kitne pech jeetoge?'], ['Choose a bid', 'Boli chuno'], ['Exact bids score.', 'Boli bilkul theek baithi, tabhi points.'],
    ['Start a rematch with the same players, or close the table.', 'Wahi players, ek aur baazi? Ya table band karo.'],
    ['Waiting for the host to start a rematch.', 'Host ke rematch shuru karne ka intezaar.'],
    ['Sending…', 'Bhej rahe hain…'], ['One moment.', 'Bas ek second.'],
    ['Your bid', 'Tumhari boli'], ['Your play', 'Tumhari baari'], ['Your lead', 'Pech tumse shuru'],
    [`Pick the number of ${D.tricks} you expect to win. Nobody sees it until all bids are in.`, 'Jitne pech jeetne ki ummeed hai, utni boli lagao. Sabki boli aane tak koi nahi dekhega.'],
    [`You have your bid. Try not to win any more ${D.tricks}.`, 'Boli poori! Ab ek bhi pech aur nahi aana chahiye.'],
    ['You are watching this game.', 'Tum yeh game dekh rahe ho.'],
    ['They seem to be offline. The game waits for them to come back.', 'Lagta hai unka net chala gaya. Wapas aane tak game ruka hai.'],
    ['Their move appears as soon as they make it.', 'Unki chaal aate hi yahan dikhegi.'],
    ['See results', 'Result dekho'], ['Rematch', 'Ek aur baazi'], ['Close', 'Band karo'],
    ['bid sealed', 'boli lag gayi'], ['bidding…', 'boli baaki…'],
    ['Scores appear after each round.', 'Har round ke baad score yahan aayega.'],
    // engine messages (error pop-ups)
    ['The festival is over.', 'Uttarayan khatam ho chuka hai.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalegi.'],
    ['Choose how many tricks you will win.', 'Boli lagao: kitne pech jeetoge.'], ['Play a card.', 'Ek patta do.'],
    ["That card isn't in your hand.", 'Yeh patta tumhare haath mein nahi hai.'],
  ],
  patterns: [
    // the log (the part after a bold name, where there is one)
    [`^Round (\\d+): (\\d+) cards each\\. ${D.gustTitle} is$`, `Round $1: sabko $2-$2 patte. ${D.gustTitle}`],
    ['^placed a sealed bid\\.$', 'ne chupke se boli lagayi.'],
    ['^Bids revealed: (.+)\\.$', 'Boliyaan khulin: $1.'],
    [`^led ${COL} (\\d+)\\.$`, 'ne $1 $2 se pech shuru kiya.'],
    [`^played ${COL} (\\d+)\\.$`, 'ne $1 $2 udaayi.'],
    [`^${D.took} ${COL} (\\d+)(, ${D.riding})?\\.(.*)$`, 'ne $1 $2 se pech jeeta$3.$4'],
    ['^Round (\\d+) scored: (.+)\\.$', 'Round $1 ka score: $2.'],
    // the sky
    ['^(.+): read its story$', '$1: kahaani padho'],
    ['^(.+) · round (\\d+) of (\\d+)$', '$1 · round $2/$3'],
    [`^You took the last ${D.trick}$`, 'Pichhla pech tumne jeeta'],
    [`^(.+) took the last ${D.trick}$`, 'Pichhla pech $1 ne jeeta'],
    ['^Pech (\\d+): follow (\\S+)$', 'Pech $1: $2 dena hai'],
    ['^Pech (\\d+): you lead$', 'Pech $1: tumse shuru'],
    ['^Pech (\\d+): (.+) leads$', 'Pech $1: $2 se shuru'],
    // your hand and bidding
    ['^Your hand · (\\d+) cards?$', 'Tumhare patte · $1'],
    ['^(.+), selected: tap again to play$', '$1, chuna hua: phir dabao toh chal jaayega'],
    ['^(.+), tap to choose$', '$1, dabao aur chuno'],
    ['^You must follow (\\S+)\\.$', 'Haath mein $1 hai, toh $1 hi dena padega.'],
    [`^No (\\S+): play anything\\. An? (\\S+) ${D.kite} would .+\\.$`, 'Haath mein $1 nahi: kuch bhi do. $2 patang hawa pe sawaar hogi.'],
    ['^Bid (\\d+)$', 'Boli $1'],
    ['^Hit it exactly for (\\d+) points\\.$', 'Bilkul itne jeete toh $1 points.'],
    // status
    ['^Round (\\d+) of (\\d+)\\.$', 'Round $1/$2.'],
    ['^Round (\\d+) of (\\d+)$', 'Round $1/$2'],
    [`^You need (\\d+) more ${D.trick}\\.$`, 'Abhi $1 pech aur chahiye.'],
    ["^You're (\\d+) over your bid\\.$", 'Boli se $1 pech zyada ho gaye.'],
    ['^(.+) is bidding…$', '$1 boli soch raha hai…'],
    ['^(.+) is choosing a card…$', '$1 patta chun raha hai…'],
    ["^(.+)'s bid$", '$1 ki boli'],
    ["^(.+)'s turn$", '$1 ki baari'],
    // flyers and scores
    ['^bid (\\d+), won (\\d+)$', 'boli $1, jeete $2'],
    ['^bid (\\d+)$', 'boli $1'],
    [`^(\\d+) of (\\d+) ${D.tricks}$`, 'boli $2, jeete $1'],
    ['^(\\d+) exact bids?$', '$1 baar boli theek'],
    ['^(\\d+) cards?$', '$1 patte'],
    // story sheets and results
    [`^${COL} ${D.kites} ${D.ride} this round and beat every other colour\\.$`, 'Is round $1 patang hawa pe sawaar hai, baaki sab rangon ko harati hai.'],
    [`^Beats lower ${COL} ${D.kites} when ${COL} is led\\.$`, '$2 se shuru hue pech mein apne se chhoti $1 patang ko harati hai.'],
    ['^Points after (\\d+) rounds\\.$', '$1 round ke baad points.'],
    ['^(-?\\d+) points · (\\d+) exact bids?$', '$1 points · $2 baar boli theek'],
    ['^(.+) wins$', '$1 ki jeet'],
    // engine errors and suggested moves (the engine names colours in English)
    ['^Bid from 0 to (\\d+) tricks\\.$', '0 se $1 pech tak boli lagao.'],
    [`^Follow the led colour: play an? ${COL} kite\\.$`, (m, c) => `Pehle patte ka rang dena hai: ${dn(c)} patang do.`],
    ['^Bid (\\d+) tricks? \\(your hand looks good for about ([\\d.]+)\\)$', (m, n, e) => `${n} pech ki boli lagao (patte dekh ke andaaza: lagbhag ${e})`],
    [`^Play ${COL} (\\d+) \\((.+)\\)$`, (m, c, v, why) => `${dn(c)} ${v} do (${WHY[why] || why})`],
    [`^Play ${COL} (\\d+)$`, (m, c, v) => `${dn(c)} ${v} do`],
  ],
  words: [['Kitefall', 'Patangbaazi']],
};

/** How to play slides in Hinglish, in the same order as howto.js. */
export const SLIDES_DESI = [
  {
    title: 'Chaar rang ki patang',
    text: `Kul 40 patang ke patte: <b>Laal, Neela, Kesariya aur Hara</b>, har rang mein 1 se 10. Paanch round mein haath mein ${listDesi(HANDS)} patte aate hain.`,
  },
  {
    title: 'Hawa ka rukh',
    text: 'Har round ek patta ulta jaata hai, wahi <b>hawa ka rukh</b> hai. Us rang ki patang hawa pe sawaar: baaki har rang ko harati hai, 10 ko bhi.',
  },
  {
    title: 'Chupke se boli',
    text: 'Patte dekho aur boli lagao: kitne pech jeetoge, zero se shuru. Sabki boli lagne tak boli <b>band</b> rehti hai, phir sab ek saath khulti hain.',
  },
  {
    title: 'Rang milao',
    text: 'Pech ka pehla patta rang tay karta hai. Woh rang haath mein hai toh <b>wahi dena padega</b>. Nahi hai toh kuch bhi do, hawa wale rang ki patang bhi.',
  },
  {
    title: 'Pech kaun jeeta?',
    text: '<b>Hawa wale rang</b> ki sabse badi patang pech jeetti hai. Woh na ho toh <b>pehle patte ke rang</b> ki sabse badi. Jo jeete, agla pech wahi shuru kare.',
  },
  {
    title: 'Boli bilkul theek',
    text: `Jitni boli, utne hi pech jeete toh <b>${EXACT_BASE} + har pech pe ${PER_TRICK}</b> points. Zyada ho ya kam, boli chooki toh jitne pech ka farak, har ek pe <b>${MISS} points kat</b>.`,
  },
  {
    title: 'Paanch round, badhte patte',
    text: 'Har round ek patta zyada aata hai, dealer badalta hai, aur hawa ka rukh bhi. Paanch round ke baad jiske sabse zyada points, Uttarayan uska.',
  },
];
/** Captions inside the pictures, as drawn with the Desi colour names → Hinglish. */
export const CAPS_DESI = (N, gust) => ({
  'beats': 'harati hai',
  [`${N.g} 2 beats ${N.r} 10`]: `${N.g} 2 ne ${N.r} 10 ko haraya`,
  'Ana: sealed': 'Meher: band', 'Bo: sealed': 'Kabir: band', 'You: 2': 'Tum: 2', 'Ana 1': 'Meher 1', 'Bo 0': 'Kabir 0', 'You 2': 'Tum 2',
  [`Led: ${N.b}`]: `Pehla patta: ${N.b}`, [`You must play ${N.b}`]: `${N.b} hi dena hai`, [`or, with no ${N.b}`]: `${N.b} na ho toh`,
  'Play anything': 'Kuch bhi do', 'Led': 'Pehla', 'Off colour': 'Doosra rang', [`${gust} wins!`]: `${gust} jeeti!`,
  ...Object.fromEntries([[2, 2], [0, 0], [3, 1]].map(([b, w]) => [`Bid ${b}, won ${w}`, `Boli ${b}, jeete ${w}`])),
});
