// Desi Tadka look for Nightfeast: "Khau Galli", the late-night food lanes of Old Delhi's Chandni Chowk and
// Mumbai's khau gallis. Same rules and numbers; ../reword.js rewords the English board into Hinglish (Roman script,
// Hindi sentence flow; see docs/WORDS.md). Every story is true; money is shown in rupees.
// Words: baari = a turn, chaal = a move, thele = the market, thali = a platter, daawat = a feast (one taste),
// mix thali = a sampler (all different), farmaish = a craving, rasoi = the kitchens, aaram = rest.
import { PROLOGUE, DISH_LORE, CRAVING_LORE } from './lore.js?v=mxzqaekx';
import { CRAVINGS, START_HAND, START_COINS, PRICES, HAND, REST, SERVE_PAY, MAX_COINS, CRAVING_PTS, LEFTOVER, feastBonus, samplerBonus } from './engine.js?v=mxzqaekx';

const DISH = { // classic → [Desi name, where from, a true fact]
  Churros: ['Jalebi', 'Dariba Kalan ke kone pe garam ghee ki kadhai se.', 'Jalebi ka ghol seedha garam ghee mein gol-gol chhoda jaata hai, phir chashni mein dubaya jaata hai. Chandni Chowk ka Old Famous Jalebi Wala 1884 se jalebi tal raha hai.'],
  Mochi: ['Gulab Jamun', 'Halwai ki peetal ki thaal se, chashni mein tairte hue.', 'Naam Persian ke gul (gulaab) aur ab (paani) se aaya, yaani gulaab ki chashni, aur jamun se, kyunki tale hue gole us kaale-jamuni phal jaise dikhte hain.'],
  Baklava: ['Kulfi Falooda', 'Barf aur namak mein dabe kulfi ke matke se.', 'Kulfi doodh ko ghanton ubaal ke cone jaise saanchon mein jamaayi jaati hai. Ise ice cream ki tarah phenta nahi jaata, isliye yeh ghani hoti hai aur dheere pighalti hai. Falooda mein gulaab sharbat, sabja ke beej aur patli sevaiyaan padti hain.'],
  Kulfi: ['Daulat ki Chaat', 'Purani Dilli ki galiyon ka thela, sirf sardi ki subah.', 'Daulat ki chaat doodh ka jhaag hai: ghanton phenta jaata hai aur raat bhar sardi ki os mein rakha jaata hai. Zubaan pe rakhte hi ghul jaata hai, isliye sirf thand ke mahinon mein banta hai. Lucknow mein ise malai makhan kehte hain.'],
  'Chilli Corn': ['Mirchi Pakoda', 'Station ke paas wala thela, hari mirchon ka pahaad.', 'Moti hari mirchon mein masaledaar aloo bhar ke, besan mein lapet ke tala jaata hai. Jodhpur mein mirchi bada naashte ki shaan hai.'],
  Tteokbokki: ['Vada Pav', 'Dadar station ke bahar ka stall, line sadak tak.', 'Mumbai ka favourite snack: masaledaar aloo vada, naram pav mein, lehsun ki chutney ke saath. Kehte hain Ashok Vaidya ne 1966 mein Dadar station ke bahar pehla vada pav becha.'],
  'Mapo Tofu': ['Pav Bhaji', 'Juhu beach ka bada sa tava, makkhan se chhan-chhan.', 'Pav bhaji 1850s mein Mumbai ke textile mill workers ka jaldi aur sasta raat ka khaana bani: makkhan mein paki masli sabziyaan, makkhan wale pav ke saath.'],
  'Jerk Chicken': ['Chole Bhature', 'Paharganj ka dhaba, office time se pehle khul jaata hai.', 'Teekhe chhole aur phoole hue bhature Punjab ka favourite hain. 1947 ke Partition ke baad Punjabi parivaar apni rasoi saath laaye, aur Dilli ne inhe dil se apna liya.'],
  Dumplings: ['Samosa', 'Halwai ki badi kadhai, subah se chalu.', 'Samosa Central Asia ke vyapaariyon ke saath India aaya. 1300s mein musafir Ibn Battuta ne Muhammad bin Tughlaq ke darbaar mein keeme wale samose ka zikr kiya. Aloo bahut baad mein aaya.'],
  Empanadas: ['Aloo Tikki', 'Saalon ke ghee se kaala pada chauda tava.', 'Aloo India mein Portuguese ke saath lagbhag 1600s mein aaya, aur aaj India duniya mein sabse zyada aloo ugaane wale deshon mein hai.'],
  Takoyaki: ['Paratha', 'Parathe Wali Gali, Chandni Chowk.', 'Parathe Wali Gali ki dukaanein 1870s se ghee mein bhare parathe tal rahi hain, aur wahan pushton se wahi parivaar wahi dukaanein chala rahe hain.'],
  Shawarma: ['Seekh Kebab', 'Jama Masjid ke bahar ki galiyaan, koyle ke dhuein se bhari.', 'Jama Masjid ke paas Karim\'s 1913 mein khula. Iske founders kehte hain ki unka khaandaan kabhi Mughal darbaar mein khaana banaata tha.'],
  Pickles: ['Bhel Puri', 'Chowpatty beach ka thela, danday pe latakti laaltain.', 'Bhel mein murmure, sev, pyaaz, aloo, imli aur hari chutney mila ke uchhaali jaati hai. Mumbai ka Girgaon Chowpatty iska ghar hai.'],
  'Green Mango': ['Pani Puri', 'Masale paani ka matka aur puriyon ki tokri liye bhaiya.', 'Ek snack, kai naam: Dilli mein golgappa, Mumbai mein pani puri, Kolkata mein puchka, Lucknow mein pani ke batashe. Bhaiya ek-ek karke bharta hai, jitni tez tum kha sako.'],
  Ceviche: ['Dahi Bhalla', 'Chandni Chowk mein purane thaane ke paas ki dukaan.', 'Daal ke bade bhigo ke naram kiye jaate hain, phir thande dahi, meethi imli aur hari chutney mein duba diye jaate hain. Chandni Chowk ka Natraj Dahi Bhalla 1940 se yahi khila raha hai.'],
  'Tom Yum': ['Raj Kachori', 'Steel ki railing tak line wala chaat counter.', 'Raj yaani shaahi: chhoti katori jitni badi kachori, beech se tod ke aloo, ankurit moong, dahi aur teen chutneyon se bhari.'],
  'Mint Tea': ['Cutting Chai', 'Bus stop ki tapri, ketli kabhi chulhe se nahi utarti.', 'Cutting yaani aadha glass kadak meethi chai. Mumbai ki tapriyan chai aadhi kaat ke bechti hain, taaki paisa zyada chale.'],
  'Ginger Beer': ['Banta', 'Moti hari botlon ka thela, gardan mein kaanch ki goli.', 'Banta Codd-neck botal mein nimbu soda hai. Yeh botal England mein Hiram Codd ne 1872 mein banaayi. Gas kaanch ki goli ko upar dhakel ke botal band rakhti hai, aur tum use dhap se kholte ho.'],
  Horchata: ['Lassi', 'Amritsar ki dairy, glass tumhari baanh jitne lambe.', 'Punjabi lassi dahi aur cheeni ko matha ke banti hai, lambe steel ke glass mein, upar se malai ki moti parat.'],
  'Bubble Tea': ['Thandai', 'Holi pe mandir ke paas taambe ka bada bartan.', 'Thandai thanda doodh hai, jismein badaam, saunf, kaali mirch, gulaab ki pankhudiyaan aur kesar pees ke milaaye jaate hain. Holi aur Mahashivratri ki drink yahi hai.'],
};
const CUISINE = { Sweet: 'Meetha', Spicy: 'Teekha', Savoury: 'Namkeen', Sour: 'Khatta', Drinks: 'Sharbat' };
const CRAVE = { // id → [Desi patron, what they want, the story]
  hot: ['Mirchi Seth', 'Teekhe ki daawat', 'Khari Baoli ke masala vyapaari, shauk se bhut jolokia chabaate hain. Northeast ki is mirch ko 2007 mein Guinness World Records ne duniya ki sabse teekhi mirch maana tha.'],
  sugar: ['Bachcha Party', 'Meethe ki daawat', 'Colony ke bachchon ki toli, sabke paas dus-dus rupaye, Ramlila se laut rahe hain. Inhe meetha chahiye, sab ek jaisa, taaki koi ladaai na ho.'],
  all5: ['Food Blogger', 'paanchon swaad ki mix thali', 'Ek raat, ek phone, aur chaalees hazaar followers intezaar mein. Har cheez ka ek-ek bite, please, aur light achhi honi chahiye.'],
  wide: ['Dabbawale', '4 ya zyada ki mix thali', 'Mumbai ke dabbawale train aur cycle se poore shehar mein ghar ka khaana pahunchaate hain, roz lagbhag 2 lakh tiffin. Kaam ke baad team mein sabko kuch alag chahiye.'],
  big: ['Pehlwan ji', 'kul value 10 ya zyada', 'Akhaade ke pehlwan, kal kushti hai. Sabse mashhoor pehlwan Gama ke baare mein kehte hain ki woh roz litre-litre doodh peete aur badaam ka pahaad kha jaate the.'],
  twin3: ['Nawab Sahab', 'do 3 wali thali', 'Sherwani mein ek purane nawab, sirf sabse badhiya khaate hain aur zor se bataate bhi hain. Ek thali mein do sabse badhiya dishes milengi, tabhi chup honge.'],
  ones: ['Hostel wale', 'sirf 1 wali thali', 'Mahine ke aakhir mein North Campus ke students, aakhri sikke jod rahe hain. Sasta, simple aur pet bhar.'],
  feast5: ['Baraati', '5 ya zyada ki daawat', 'Baraat naachte-naachte shaadi se nikal ke galli mein aa gayi. Ek hi swaad, dher saara, abhi ke abhi.'],
};
const WANT = Object.fromEntries(Object.entries(CRAVE).map(([id, [, want]]) => [CRAVINGS[id][1], want]));

const BOARD = [ // whole text nodes
  ['The market', 'Thele'], ['Cravings', 'Farmaish'], ["· tap one to meet who's hungry", '· dabao, dekho kisko bhookh lagi hai'], ['Diners', 'Khaane wale'], ['Market log', 'Galli ki khabar'],
  ['goes cold next', 'agli thandi'], ['Free', 'Free'], ['The market is empty.', 'Thele khaali hain.'],
  ['Tap a dish to read about it and take it. Stalls on the left are cheaper.', 'Dish dabao, kahaani padho aur utha lo. Baayein wale thele saste hain.'],
  ['Tap a dish to read about it.', 'Dish dabao, kahaani padho.'],
  ['You won the night', 'Aaj ki raat tumhari!'],
  ['Start a rematch with the same players, or close the table.', 'Wahi players, ek aur baazi? Ya table band karo.'],
  ['Waiting for the host to start a rematch.', 'Host ke rematch shuru karne ka intezaar.'],
  ['Sending your move…', 'Tumhari chaal ja rahi hai…'], ['One moment.', 'Bas ek second.'], ['Your turn', 'Tumhari baari'],
  ['Take a dish from the market, pick 3 or more dishes in your hand to serve a platter, or rest.', 'Thele se dish uthao, haath ki 3 ya zyada dishes chun ke thali lagao, ya aaram karo.'],
  ['Last round.', 'Last round!'], ['You are watching this game.', 'Tum yeh game dekh rahe ho.'],
  ['They seem to be offline. The game waits for them to come back.', 'Lagta hai unka net chala gaya. Wapas aane tak game ruka hai.'],
  ['Their move appears as soon as they make it.', 'Unki chaal aate hi yahan dikhegi.'],
  ['Not a platter', 'Yeh thali nahi bani'], ['A platter is 3 or more dishes, all one cuisine or all different.', 'Thali matlab 3 ya zyada dishes: sab ek swaad ki, ya sab alag.'],
  ['Serve platter', 'Thali lagao'], ['Clear', 'Hatao'], ['Your lanterns', 'Tumhare paise'], ['Your hands are empty.', 'Haath khaali hain.'],
  ['Market closed', 'Galli band'], ['Last round', 'Last round'], ['See results', 'Result dekho'], ['Rematch', 'Ek aur baazi'],
  ['You', 'Tum'], ['Feast', 'Daawat'], ['Sampler', 'Mix thali'], ['Left in hand', 'Haath mein bachi'],
  ['The lanterns are lit.', 'Galli ki battiyan jal gayin.'], ['goes first.', 'se shuru.'], ['rested.', 'ne aaram kiya.'],
  ['The kitchens are empty. This is the last round.', 'Rasoi khaali! Yeh last round hai.'],
  ['The lanterns are out. The night market has closed.', 'Battiyan bujh gayin. Khau galli band.'],
  ['had no move and passed.', 'ke paas koi chaal nahi thi, baari skip.'],
  ['Your hands are full. Serve a platter first.', 'Haath bhare hain. Pehle thali lagao.'],
  ['Take it for free', 'Free mein lo'], ['Close', 'Band karo'],
  // engine errors (shown by the app in a pop-up)
  ['The night market has closed.', 'Khau galli band ho chuki hai.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalegi.'],
  ['Pick a dish from the market.', 'Thele se ek dish chuno.'], ['Pick 3 or more dishes from your hand.', 'Haath se 3 ya zyada dishes chuno.'],
  ['You can only serve dishes from your hand.', 'Sirf apne haath ki dishes ki thali lag sakti hai.'],
  ['A platter must be all one cuisine (a feast) or all different cuisines (a sampler).', 'Thali mein ya toh sab ek swaad ki dishes hon (daawat), ya sab alag swaad ki (mix thali).'],
];

export const DESI = {
  title: 'Khau Galli',
  wordmark: 'खाऊ गली',
  rules: `<details class="rules" data-keep><summary>Khau Galli kaise khelte hain</summary><ul>
  <li><b>Goal:</b> galli band hone tak sabse zyada points. Shuru mein sabke paas ${START_HAND} dishes aur ₹${START_COINS}.</li>
  <li>Apni baari mein ek hi kaam: dish <b>uthao</b>, thali <b>lagao</b>, ya <b>aaram karo</b>.</li>
  <li><b>Uthao:</b> thele se koi bhi dish lo aur us thele ka daam do: baayein se daayein ₹${PRICES.join(', ₹')}. Line baayein khisakti hai, daayein nayi dish aati hai. Haath mein max ${HAND} dishes.</li>
  <li><b>Thali lagao:</b> 3 ya zyada dishes, sab ek swaad ki (<b>daawat</b>) ya sab alag swaad ki (<b>mix thali</b>). Dishes ki value jodo, upar se bonus. Daawat: 3 pe +${feastBonus(3)}, 4 pe +${feastBonus(4)}, 5 ya zyada pe +${feastBonus(5)}. Mix thali: 3 pe +${samplerBonus(3)}, 4 pe +${samplerBonus(4)}, 5 pe +${samplerBonus(5)}. Thali lagane pe ₹${SERVE_PAY} bhi milte hain.</li>
  <li><b>Aaram:</b> ₹${REST} lo. Max ₹${MAX_COINS} rakh sakte ho.</li>
  <li><b>Farmaish:</b> jiski thali pehle kisi farmaish se match ho, farmaish uski, saath mein +${CRAVING_PTS}.</li>
  <li>Har round ke end mein sabse baayein wali dish thandi hokar hat jaati hai, aur agla round agle player se shuru hota hai.</li>
  <li>Rasoi khaali hone pe woh round poora hota hai aur galli band. Haath mein bachi har dish pe −${LEFTOVER}. Points barabar? Jiski farmaish zyada, phir jiske haath mein kam dishes.</li></ul></details>`,
  exact: [
    [PROLOGUE, 'Kapde ki dukaanon ke shutter girte hi khau galli jaag jaati hai. Kadhai mein chhan-chhan, tave pe dhuaan, aur halwai galli bhar mein daam chillaate hain. Chandni Chowk se Mumbai ki khau galliyon tak, badhiya dishes jaldi khatam hoti hain, aur jo der tak padi rahe, woh thandi ho jaati hai. Haath bharo, sabse badhiya thali lagao, aur bhookhon ko khush karo.'],
    ...Object.keys(DISH).flatMap(d => [[DISH_LORE[d][0], DISH[d][1]], [DISH_LORE[d][1], DISH[d][2]]]),
    ...Object.keys(CRAVE).map(id => [CRAVING_LORE[id], CRAVE[id][2]]),
    ...Object.entries(WANT),
    ...BOARD,
  ],
  patterns: [
    // score lines in the shared results panel
    ['^(\\d+) cravings? · (\\d+) left$', '$1 farmaish · $2 bachi'],
    // platter names inside longer lines (cravings like "a sampler of 4 or more" are whole words below)
    ['\\ba (Sweet|Spicy|Savoury|Sour|Drinks) feast of (\\d+)(?! or)', '$2 $1 dishes ki daawat'],
    ['\\ba sampler of (\\d+)(?! or)', '$1 dishes ki mix thali'],
    // screen-reader labels
    [', costs (\\d+) lanterns?$', ', daam ₹$1'],
    [', on your platter$', ', thali mein hai'],
    [', tap to add to your platter$', ', dabao aur thali mein daalo'],
    ['^(.+) wants (.+), won by (.+)$', '$1 ko chahiye $2; farmaish $3 ne poori ki'],
    ['^(.+) wants (.+)$', '$1 ko chahiye $2'],
    ['^[Ww]ants (.+)$', 'Chahiye: $1'],
    // engine errors and suggested moves (shown outside the board)
    ['^Your hands are full: you can carry (\\d+) dishes\\. Serve a platter first\\.$', 'Haath bhare hain: max $1 dishes. Pehle thali lagao.'],
    ['^That dish costs (\\d+) lanterns? and you have (\\d+)\\.$', 'Is dish ka daam ₹$1 hai, tumhare paas ₹$2.'],
    ['^Take (.+) \\((\\w+) (\\d)\\) for (\\d+) lanterns?$', '₹$4 mein $1 lo ($2 $3)'],
    ['^Take (.+) \\((\\w+) (\\d)\\) for free$', 'Free mein $1 lo ($2 $3)'],
    ['^Serve (.+) for (\\d+) points, plus a craving \\(\\+(\\d+)\\)$', '$1 lagao: $2 points, saath mein ek farmaish (+$3)'],
    ['^Serve (.+) for (\\d+) points, plus (\\d+) cravings \\(\\+(\\d+)\\)$', '$1 lagao: $2 points, saath mein $3 farmaish (+$4)'],
    ['^Serve (.+) for (\\d+) points$', '$1 lagao: $2 points'],
    ['^Rest and take (\\d+) lanterns$', 'Aaram karo, ₹$1 lo'],
    // headers and status
    ['^The market · (\\d+) (?:dish|dishes) still in the kitchens$', 'Thele · rasoi mein abhi $1 dishes'],
    ['^Your hands are full \\((\\d+) dishes\\)\\. Serve a platter or rest\\.$', 'Haath bhare hain ($1 dishes). Thali lagao ya aaram karo.'],
    ['^(.+) won the night$', 'Aaj ki raat $1 ki!'],
    ['^(.+) is choosing…$', '$1 soch raha hai…'],
    ["^(.+)'s turn$", '$1 ki baari'],
    ['^(.+) wins$', '$1 ki jeet'],
    // building a platter
    ['^Serve (.+): (\\d+) points$', '$1: $2 points'],
    ['^Wins a craving: (.+), \\+(\\d+)$', 'Farmaish poori: $1, +$2'],
    ['^Pick (\\d+) more$', '$1 aur chuno'],
    ['^Rest \\+(\\d+)$', 'Aaram +₹$1'],
    ['^Your dishes · (\\d+)/(\\d+)$', 'Tumhari dishes · $1/$2'],
    // diners
    ['^(\\d+) lanterns?$', '₹$1'],
    ['^1 dish in hand$', 'haath mein 1 dish'],
    ['^(\\d+) dishes in hand$', 'haath mein $1 dishes'],
    ['^(\\d+) cravings?$', '$1 farmaish'],
    // dish and craving sheets
    ['^(\\w+) · worth (\\d)$', '$1 · value $2'],
    ['^You need (\\d+) lanterns? and you have (\\d+)\\.$', '₹$1 chahiye, tumhare paas ₹$2 hain.'],
    ['^Take it for (\\d+) lanterns?$', '₹$1 mein lo'],
    ['^Won by (.+)\\.$', 'Farmaish $1 ne poori ki.'],
    ['^The first platter that matches wins \\+(\\d+) points\\.$', 'Jiski thali pehle match hui, use +$1 points.'],
    // results
    ['^Final points after (\\d+) rounds, minus (\\d+) for each dish left in hand\\.$', '$1 round ke baad points, haath mein bachi har dish pe $2 kat ke.'],
    ['^(-?\\d+) points · (\\d+) cravings? · (\\d+) left$', '$1 points · $2 farmaish · $3 bachi'],
    // log lines (the part after the bold name)
    ['^took (.+) for (\\d+) lanterns?\\.$', 'ne ₹$2 dekar $1 ki plate li.'],
    ['^took (.+) for free\\.$', 'ne free mein $1 ki plate li.'],
    ['^served (.+) for (\\d+) points\\.$', 'ne $1 lagayi, $2 points.'],
    ['^Craving won: (.+), \\+(\\d+)\\.$', 'Farmaish poori: $1, +$2.'],
    ['^rested and took (\\d+) lanterns?\\.$', 'ne aaram kiya aur ₹$1 liye.'],
    ['^(.+) went cold and left the market\\.$', 'Ek dish thandi ho gayi: $1, thele se bahar.'],
  ],
  words: [
    ['Nightfeast', 'Khau Galli'],
    ...Object.entries(DISH).map(([k, [d]]) => [k, d]),
    ...Object.entries(CUISINE),
    ...Object.entries(CRAVE).map(([id, [who]]) => [CRAVINGS[id][0], who]),
    ...Object.entries(WANT),
    ['lanterns', 'rupaye'], ['lantern', 'rupaya'], ['Lanterns', 'Rupaye'],
  ],
};

/** How to play slides in Hinglish, in the same order as `slides` in howto.js. */
export const SLIDES_DESI = [
  {
    title: 'Sabse zyada points jeete',
    text: `Khau galli mein sab shuru karte hain <b>${START_HAND} dishes</b> aur <b>₹${START_COINS}</b> ke saath. Dishes jodo, thali lagao, points kamao. Galli band hone pe jiske sabse zyada points, jeet uski.`,
  },
  {
    title: 'Dish uthao',
    text: `Apni baari mein <b>ek hi</b> kaam. Thele se koi bhi dish lo aur us thele ka daam do: baayein se daayein <b>₹${PRICES.join(', ₹')}</b>. Line baayein khisakti hai aur daayein nayi dish aa jaati hai. Haath mein max ${HAND}.`,
  },
  {
    title: 'Daawat lagao',
    text: `<b>Ek hi swaad</b> ki 3 ya zyada dishes rakho. Value jodo, upar se bonus: 3 pe <b>+${feastBonus(3)}</b>, 4 pe <b>+${feastBonus(4)}</b>, 5 ya zyada pe <b>+${feastBonus(5)}</b>. Thali lagane pe ₹${SERVE_PAY} bhi milte hain.`,
  },
  {
    title: 'Ya mix thali',
    text: `Ya 3 ya zyada dishes, <b>sab alag swaad</b> ki. Bonus: 3 pe <b>+${samplerBonus(3)}</b>, 4 pe <b>+${samplerBonus(4)}</b>, paanchon swaad pe <b>+${samplerBonus(5)}</b>. Do meethe aur ek khatta jaisi mili-juli thali nahi chalegi.`,
  },
  {
    title: 'Farmaish',
    text: `Teen bhookhe customers ki farmaish saamne rehti hai. Jiski thali <b>pehle</b> match ho, farmaish uski, saath mein <b>+${CRAVING_PTS}</b>. Uske baad woh farmaish gayi.`,
  },
  {
    title: 'Paise khatam?',
    text: `Toh <b>aaram karo</b>: ₹${REST} lo, baari khatam. Max ₹${MAX_COINS} rakh sakte ho. Aur baayein ke do thele toh bilkul free hain.`,
  },
  {
    title: 'Dish thandi ho jaati hai',
    text: `Har round ke end mein sabse baayein wali dish thandi hokar hat jaati hai, aur agla round agle player se shuru hota hai. Rasoi khaali hone pe woh round poora hota hai aur galli band. Haath mein bachi har dish pe <b>${LEFTOVER} point</b> kat.`,
  },
];
export const CAPS_DESI = {
  'Collect dishes': 'Dishes jodo', 'Serve platters': 'Thali lagao', 'Free': 'Free', '← the left stalls are cheaper': '← baayein wale thele saste',
  'Feast of 4': '4 ki daawat', 'Sampler of 4': '4 ki mix thali', 'First to serve it': 'Jo pehle laaye', 'Rest': 'Aaram', 'Your turn': 'Tumhari baari',
  'Lanterns': 'Rupaye', 'goes cold': 'thandi', 'arrives': 'nayi', 'Round ends': 'Round khatam', 'Next seat opens': 'Agla player shuru',
};
