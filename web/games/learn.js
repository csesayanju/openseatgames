// The short guide of every game, and what the coach teaches (web/coach.js, web/rules.js).
// CARD: three lines in each look: the goal, your turn, how it ends. LESSON: which How to play slide (howto.js, by
// number) explains each kind of move. The coach shows it the first time the bot's advice contains that move; slides
// with no move of their own come up in between, one a turn. '*' stands for a game whose moves have no kind.
export const LESSON = {
  dawnchalk: { '*': 1 }, deedham: { roll: 1, buy: 2, auction: 2, bid: 2, build: 4, offer: 5, sell: 6, pledge: 6 }, emberdeep: { dig: 1, haul: 3, peek: 4 },
  farholm: { start: 1, roll: 2, road: 3, village: 3, town: 3, offer: 4, bank: 5, gale: 6, lose: 6, buy: 7, play: 7 }, floodward: { lamp: 2, dark: 2, send: 3, store: 3 }, fogbound: { sail: 2, patrol: 4 },
  footlight: { playall: 1, play: 1, move: 2, buy: 3, stage: 4, end: 5 }, glasshouse: { take: 1, buy: 2, reserve: 4 }, glimpse: { first: 2, last: 3 }, hopnight: { pick: 1, sign: 4, shortcut: 5 },
  ironvale: { build: 1, link: 4, sell: 5, loan: 6 }, kitefall: { bid: 2, play: 3 }, loomhall: { '*': 1 }, marchmoor: { place: 1, attack: 2, set: 4, move: 5 }, masterhall: { work: 1, retire: 3 },
  nightfeast: { take: 1, serve: 2, rest: 5 }, pollbury: { answer: 1, win: 2, swap: 5, move: 5, favour: 6, play: 6 }, railspan: { keep: 1, open: 2, deck: 2, claim: 3, tickets: 6 },
  shoalhold: { land: 1, move: 1, reeds: 2, hut: 2, card: 3 }, steamreach: { link: 1, share: 2, deliver: 3, upgrade: 4 }, tidemark: { take: 1, sell: 2, fill: 4, work: 5 }, tilewick: { put: 1 },
};
/** The kind of a move, as LESSON names it. */
export const kindOf = (id, move, view) => (move && move.k) || (id === 'glimpse' && view ? (view.call === 2 ? 'last' : 'first') : '*');

export const CARD = {
  dawnchalk: {
    '': ['Draw the best doorstep.', 'Place a two-cell stroke. The mirror copies it. Join cells of one colour into big shapes, and keep copies off other colours.', 'When the strokes run out, big shapes score and smudges cost points.'],
    desi: ['Sabse sundar aangan banao.', 'Do khano ki lakeer lagao, aaina uski chhaap dega. Ek rang ke khane jodo, aur chhaap doosre rang pe mat girne do.', 'Lakeerein khatam hote hi bade design ke points, aur har dhabbe pe points kat.'],
    bangla: ['সবচেয়ে সুন্দর উঠোন আঁকো।', 'দু-ঘরের একটা টান বসাও, আয়না তার ছাপ ফেলবে। এক রঙের ঘর জুড়ে বড় নকশা গড়ো, ছাপ যেন অন্য রঙে না পড়ে।', 'টান ফুরোলে বড় নকশায় পয়েন্ট, ধ্যাবড়ায় পয়েন্ট কাটা।'] },
  deedham: {
    '': ['Be the richest neighbour.', 'Roll and walk. Buy the street you land on, or pay its owner rent. Own a whole neighbourhood to build floors.', 'After the last round, whoever is worth the most wins. Nobody is ever out.'],
    desi: ['Mohalle ke sabse ameer bano.', 'Paase phenko aur chalo. Jis gali pe ruke, use khareedo ya kiraya do. Poora mohalla tumhara ho toh manzil banao.', 'Aakhri round ke baad jiski daulat sabse zyada, uski jeet. Bahar koi nahi hota.'],
    bangla: ['পাড়ার সবচেয়ে বড়লোক হও।', 'ছক্কা চেলে হাঁটো। যে গলিতে থামলে, সেটা কেনো, নয়তো ভাড়া দাও। গোটা পাড়া তোমার হলে তলা তোলো।', 'শেষ রাউন্ডের পরে যার সম্পত্তি সবচেয়ে বেশি, জিত তার। কেউ বাদ পড়ে না।'] },
  emberdeep: {
    '': ['Bank the most gems.', 'Flip cards one at a time to fill your cart. Haul out whenever you like. 4 cracks and the cart is lost.', 'Once someone banks 60, the round is played out and the most gems wins.'],
    desi: ['Sabse zyada ratan jama karo.', 'Ek-ek patta khodo aur tokri bharo. Jab chaho tokri upar karo. 4 daraarein hui toh tokri gayi.', 'Kisi ne 60 jama kiye toh woh round poora hota hai, aur jiske sabse zyada ratan, jeet uski.'],
    bangla: ['সবচেয়ে বেশি ধন জমাও।', 'একটা একটা করে তাস খুঁড়ে ঝুড়ি ভরো। যখন খুশি ঝুড়ি তোলো। 4টে ফাটল হলেই ঝুড়ির সব গেল।', 'কেউ 60 ধন জমালে সেই রাউন্ড শেষ হয়, তারপর যার ধন সবচেয়ে বেশি, জিত তার।'] },
  farholm: {
    '': ['Be first to 10 points, or 7 in a quick game.', 'Roll for goods, trade them, then build roads, villages and towns.', 'Reach the points on your own turn and you win at once.'],
    desi: ['Sabse pehle 10 points banao, quick game mein 7.', 'Paase phenko, maal lo, sauda karo, phir sadak, gaon aur shehar banao.', 'Apni baari mein utne points hue, toh jeet wahin ke wahin.'],
    bangla: ['সবার আগে 10 পয়েন্ট করো, ঝটপট খেলায় 7।', 'ছক্কা চেলে জিনিস নাও, লেনদেন করো, তারপর রাস্তা, গ্রাম আর গঞ্জ গড়ো।', 'নিজের দানে অত পয়েন্ট হলেই জিত, সঙ্গে সঙ্গে।'] },
  floodward: {
    '': ['Keep 5 of the 8 villages dry, all together (6 in a quick game).', 'Light a lamp to hint at a card you hold. Then everyone secretly sends one card to a village.', 'If that many are still dry after the last tide, you all win.'],
    desi: ['Sab milke 8 mein se 5 gaon sookhe rakho, quick game mein 6.', 'Laltain jalake apne ek patte ka ishaara do. Phir sab chupke se ek-ek patta kisi gaon ko bhejo.', 'Aakhri lehar ke baad utne gaon sookhe bache, toh sab jeete.'],
    bangla: ['সবাই মিলে 8টার মধ্যে 5টা গ্রাম শুকনো রাখো, ঝটপট খেলায় 6টা।', 'হ্যারিকেন জ্বেলে হাতের একটা তাসের ইশারা দাও। তারপর সবাই চুপিচুপি একটা করে তাস কোনো গ্রামে পাঠাও।', 'শেষ জোয়ারের পরে ততগুলো গ্রাম শুকনো থাকলে সবাই জিতলে।'] },
  fogbound: {
    '': ['The Smuggler lands cargo 4 times. The Patrol catches them first.', 'The Smuggler sails in secret. The Patrol moves its four boats, listens for oars and closes in.', 'It ends with a catch, a fourth landing, or dawn after 18 Smuggler moves, which the Patrol wins.'],
    desi: ['Smuggler 4 baar maal utaare. Coast Guard usse pehle pakde.', 'Smuggler chupke se chalta hai. Coast Guard chaar naav chalaati hai, chappu ki awaaz sunti hai aur gherti hai.', 'Smuggler pakda gaya, ya chautha maal utra, ya 18 chaalon baad subah hui: subah pe Coast Guard ki jeet.'],
    bangla: ['চোরাকারবারি 4 বার মাল নামাবে। বনরক্ষীরা তার আগেই ধরবে।', 'চোরাকারবারি চলে লুকিয়ে। বনরক্ষীরা চারটে নৌকা চালায়, দাঁড়ের শব্দ শোনে আর ঘিরে ধরে।', 'ধরা পড়লে, চতুর্থ মাল নামলে, নয়তো 18 চালের পরে ভোর হলে শেষ। ভোর হলে জিত বনরক্ষীদের।'] },
  footlight: {
    '': ['Win the most fame with your touring company.', 'Play your cards, drive to a town, stage its play if your talent is enough, and hire new people.', 'The festival ends when someone reaches 30 fame (16 in a quick game) or the plays run out.'],
    desi: ['Apni natak company se sabse zyada shohrat kamao.', 'Card chalo, kisi shehar jao, hunar poora ho toh wahan natak khelo, aur naye kalakar rakho.', 'Kisi ki shohrat 30 (quick game mein 16) tak pahunche, ya natak khatam ho jaayein, toh mela khatam.'],
    bangla: ['নিজের যাত্রাদল নিয়ে সবচেয়ে বেশি খ্যাতি কুড়োও।', 'তাস খেলো, কোনো শহরে যাও, গুণে কুলোলে সেখানে পালা নামাও, আর নতুন শিল্পী নাও।', 'কারও খ্যাতি 30 (ঝটপট খেলায় 16) ছুঁলে, নয়তো পালা ফুরোলে, উৎসব শেষ।'] },
  glasshouse: {
    '': ['Grow the most bloom.', 'Do one thing: collect elements, grow a plant, or take a cutting. Every plant makes later ones cheaper.', 'When someone reaches 15 bloom (8 in a quick game), the round is played out and the most bloom wins.'],
    desi: ['Sabse zyada pankhudi jodo.', 'Ek kaam karo: saamaan uthao, paudha lagao, ya cutting rakho. Har paudha agle paudhe saste karta hai.', 'Kisi ki 15 pankhudi hui (quick game mein 8) toh round poora hota hai, aur sabse zyada wale ki jeet.'],
    bangla: ['সবচেয়ে বেশি পাপড়ি জমাও।', 'একটাই কাজ: রসদ তোলো, গাছ লাগাও, নয়তো কলম নাও। প্রতিটা গাছ পরের গাছের দাম কমায়।', 'কারও পাপড়ি 15 (ঝটপট খেলায় 8) ছুঁলে রাউন্ডটা শেষ হয়, তারপর যার পাপড়ি সবচেয়ে বেশি, জিত তার।'] },
  glimpse: {
    '': ['Finish with the most: coins, items and collections.', 'You have seen one item in each trunk. Bid in secret, see the bids, then bid once more.', 'When every trunk has been sold, coins, items and collection bonuses are added up.'],
    desi: ['Sikke, maal aur set milake sabse zyada score karo.', 'Har peti mein tumne ek cheez dekhi hai. Chupke se boli lagao, sabki dekho, phir ek baar aur boli.', 'Saari petiyan nikal jaayein toh sikke, maal aur set ka bonus judta hai.'],
    bangla: ['টাকা, জিনিস আর সেট মিলিয়ে সবচেয়ে বেশি পয়েন্ট করো।', 'প্রতি তোরঙ্গে একটা জিনিস তোমার দেখা। লুকিয়ে ডাকো, সবার ডাক দেখো, তারপর আর একবার ডাকো।', 'সব তোরঙ্গ শেষ হলে টাকা, জিনিস আর সেটের বোনাস যোগ হয়।'] },
  hopnight: {
    '': ['Score the most before the fair closes.', 'Everyone picks a stall in secret. A crowd splits its points; go alone and you get them all, plus 3.', 'After the last hour, the most points wins.'],
    desi: ['Mela band hone tak sabse zyada points jodo.', 'Sab chupke se ek stall chunte hain. Bheed mein points bantte hain; akele gaye toh poore, upar se +3.', 'Aakhri ghante ke baad jiske sabse zyada points, uski jeet.'],
    bangla: ['রাত ফুরোনোর আগে সবচেয়ে বেশি পয়েন্ট জমাও।', 'সবাই লুকিয়ে একটা প্যান্ডেল বাছে। ভিড়ে পয়েন্ট ভাগ হয়; একা গেলে পুরোটা, সঙ্গে আরও 3।', 'শেষ ঘণ্টার পরে যার পয়েন্ট সবচেয়ে বেশি, জিত তার।'] },
  ironvale: {
    '': ['Build the most valuable industries and links.', 'Take 2 actions: build an industry, link towns, sell at a port, or take a loan.', 'Points are counted after the canal age and again after the rail age. The most points wins.'],
    desi: ['Sabse keemti karkhane aur raaste banao.', '2 kaam karo: karkhana banao, shehar jodo, port pe becho, ya loan lo.', 'Nahar ke daur ke baad ek hisaab, rail ke daur ke baad doosra. Sabse zyada points wale ki jeet.'],
    bangla: ['সবচেয়ে দামি কারখানা আর পথ গড়ো।', '2টা কাজ করো: কারখানা গড়ো, শহর জোড়ো, বন্দরে বেচো, নয়তো ধার নাও।', 'খালের যুগের পরে একবার হিসেব, রেলের যুগের পরে আর একবার। যার পয়েন্ট সবচেয়ে বেশি, জিত তার।'] },
  kitefall: {
    '': ['Win exactly as many tricks as you bid.', 'Bid in secret, then play one card to each trick. Follow its colour if you can; the gust’s colour beats the rest.', 'After five rounds, the most points wins.'],
    desi: ['Jitni boli, bilkul utne pech jeeto.', 'Chupke se boli lagao, phir har pech mein ek patta do. Rang ho toh wahi do; hawa wala rang sabko harata hai.', 'Paanch round ke baad jiske sabse zyada points, uski jeet.'],
    bangla: ['যত ডাকবে, ঠিক ততগুলো প্যাঁচ জেতো।', 'গোপনে ডাক দাও, তারপর প্রতি প্যাঁচে একটা করে তাস। রং থাকলে সেই রঙেরই দাও; হাওয়ার রং সবাইকে হারায়।', 'পাঁচ রাউন্ড শেষে যার পয়েন্ট সবচেয়ে বেশি, জিত তার।'] },
  loomhall: {
    '': ['Weave the best 4×4 cloth.', 'Move the shuttle, take both tiles where it stops, and weave them into your cloth.', 'When a cloth is full, the round is played out. Rows, columns, matching neighbours and guild patterns score.'],
    desi: ['Sabse badhiya 4×4 saree buno.', 'Shuttle chalao, jahan ruke wahan ke dono tukde lo aur saree mein buno.', 'Kisi ki saree bhar gayi toh round poora hota hai. Row, column, milti jodi aur gaddidar ke nakshon ke points.'],
    bangla: ['সেরা 4×4 কাপড়টা বোনো।', 'মাকু চালাও, যেখানে থামে সেখানকার দুটো টুকরোই নাও, আর কাপড়ে বুনে দাও।', 'কারও কাপড় ভরলে রাউন্ডটা শেষ হয়। সারি, কলাম, পাশাপাশি মিল আর তাঁতঘরের নকশায় পয়েন্ট।'] },
  marchmoor: {
    '': ['Hold the most of the moor, turn after turn.', 'Place new troops, attack your neighbours with dice, then move troops once.', 'After the last round the most points wins. Hold 23 regions as your turn starts and you win at once.'],
    desi: ['Har baari pathaar ka sabse zyada hissa apna rakho.', 'Naye saathi utaaro, paase se padosi pe dhaava bolo, phir ek baar saathi bhejo.', 'Aakhri round ke baad sabse zyada points wale ki jeet. Baari shuru hote 23 ilaake tumhare, toh jeet turant.'],
    bangla: ['দানের পর দান মাঠের সবচেয়ে বেশি এলাকা ধরে রাখো।', 'নতুন সেপাই নামাও, ছক্কা চেলে পড়শির ওপর চড়াও হও, তারপর একবার রদবদল।', 'শেষ রাউন্ডের পরে যার পয়েন্ট বেশি, জিত তার। দানের শুরুতে 23টা এলাকা তোমার হলেই বাজিমাত।'] },
  masterhall: {
    '': ['Run the best craft house.', 'Send one worker to a workshop. Every job raises their skill, until they retire as a master.', 'After the last round, commissions, hall seats and bonuses are added up.'],
    desi: ['Sabse badhiya kaarigar ghar chalao.', 'Ek kaarigar kaam pe bhejo. Har kaam se hunar badhta hai, phir woh ustad ban jaata hai.', 'Aakhri round ke baad farmaish, gharane ki gaddi aur bonus ke points judte hain.'],
    bangla: ['সেরা কুমোরঘরটা চালাও।', 'একজন কারিগরকে কাজে পাঠাও। প্রতি কাজে হাতযশ বাড়ে, শেষে সে ওস্তাদ হয়ে যায়।', 'শেষ রাউন্ডের পরে বায়না, দালানের গদি আর বোনাসের পয়েন্ট যোগ হয়।'] },
  nightfeast: {
    '': ['Serve the best platters.', 'Do one thing: take a dish, serve 3 or more as a feast or a sampler, or rest for 2 lanterns.', 'When the kitchens run out, the most points wins. Each dish still in hand costs 1.'],
    desi: ['Sabse badhiya thaliyan lagao.', 'Ek kaam karo: dish uthao, 3 ya zyada ki daawat ya mix thali lagao, ya aaram karke ₹2 lo.', 'Rasoi khaali hote hi sabse zyada points wale ki jeet. Haath mein bachi har dish pe 1 point kat.'],
    bangla: ['সেরা থালা সাজাও।', 'একটাই কাজ: পদ নাও, 3টে বা বেশি দিয়ে ভোজ বা পাঁচমিশালি সাজাও, নয়তো জিরিয়ে 2 টাকা নাও।', 'হেঁশেল ফুরোলে যার পয়েন্ট বেশি, জিত তার। হাতে থাকা প্রতিটা পদে 1 পয়েন্ট কাটা।'] },
  pollbury: {
    '': ['Have the most votes on the last day.', 'Answer a question to get goods, then spend them to win voters, district by district.', 'More than half of a district’s doors gives you all its votes. The most votes at the end wins.'],
    desi: ['Aakhri din sabse zyada vote tumhare hon.', 'Sawaal ka jawab dekar cheezein lo, phir unse ek-ek ilaake mein voter jeeto.', 'Ilaake ke aadhe se zyada ghar tumhare, toh saare vote tumhare. End mein sabse zyada vote wale ki jeet.'],
    bangla: ['শেষ দিনে সবচেয়ে বেশি ভোট পাও।', 'প্রশ্নের উত্তর দিয়ে জিনিস নাও, তারপর সেগুলো দিয়ে এলাকায় এলাকায় ভোটার টানো।', 'এলাকার অর্ধেকের বেশি বাড়ি তোমার হলে সব ভোট তোমার। শেষে যার ভোট বেশি, জিত তার।'] },
  railspan: {
    '': ['Join the cities on your secret tickets.', 'Do one thing: take two cards, claim a route with matching cards, or draw more tickets.', 'When someone is nearly out of trains, everyone gets one last turn. Unfinished tickets cost points.'],
    desi: ['Apne chhupe tickets ke station jodo.', 'Ek kaam karo: do patte uthao, ek rang ke patton se line bichhao, ya naye tickets lo.', 'Kisi ke dibbe khatam hone lage toh sabki ek aakhri baari. Adhoore ticket pe points kat.'],
    bangla: ['লুকোনো টিকিটের স্টেশনগুলো জোড়ো।', 'একটাই কাজ: দুটো তাস তোলো, এক রঙের তাস দিয়ে লাইন পাতো, নয়তো নতুন টিকিট নাও।', 'কারও বগি প্রায় ফুরোলে সবার একটা করে শেষ দান। অসমাপ্ত টিকিটে পয়েন্ট কাটা।'] },
  shoalhold: {
    '': ['Have the most people on the islands when they score.', 'Take 3 steps: land, move, plant reeds or build a hut. Then everyone secretly pushes the current.', 'The islands score three times. After the third, the most points wins.'],
    desi: ['Hisaab ke waqt taapuon pe sabse zyada log tumhare hon.', '3 kaam karo: kisaan utaaro, chalo, kaans lagao ya ghar banao. Phir sab chupke se bahaav ko dhakelte hain.', 'Hisaab teen baar hota hai. Teesre ke baad jiske sabse zyada points, uski jeet.'],
    bangla: ['হিসেবের সময় চরে চরে তোমার লোক সবচেয়ে বেশি রাখো।', '3টা কাজ করো: চাষি নামাও, সরাও, কাশ লাগাও বা কুঁড়ে তোলো। তারপর সবাই লুকিয়ে স্রোত ঠেলে।', 'হিসেব হয় তিনবার। তৃতীয়টার পরে যার পয়েন্ট সবচেয়ে বেশি, জিত তার।'] },
  steamreach: {
    '': ['Build the railway that earns the most.', 'Each round, everyone builds track, then hauls goods twice to cities of their colour.', 'After the last round, income counts three times. Track adds points and shares take them away.'],
    desi: ['Sabse zyada kamaane wali railway banao.', 'Har round sab pehle line bichhate hain, phir do baar maal uske rang ke shehar tak pahunchate hain.', 'Aakhri round ke baad kamai teen guna ginti hai. Line ke points judte hain, share ke kat-te hain.'],
    bangla: ['সবচেয়ে বেশি আয়ের রেল কোম্পানি গড়ো।', 'প্রতি রাউন্ডে সবাই আগে লাইন পাতে, তারপর দুবার মাল পৌঁছে দেয় তার রঙের শহরে।', 'শেষ রাউন্ডের পরে আয় ধরা হয় তিনগুণ। লাইনে পয়েন্ট বাড়ে, শেয়ারে কমে।'] },
  tidemark: {
    '': ['Finish with the most coins.', 'Do one thing: buy off the boats, sell at the pier, fill an order, or work the docks for 2 coins.', 'When the boats or the orders run out, the market closes. Unsold goods are worth 1 coin each.'],
    desi: ['End mein sabse zyada ₹ tumhare paas hon.', 'Ek kaam karo: naav se kharido, jetty pe becho, order poora karo, ya mazdoori karke ₹2 lo.', 'Naav ya order khatam, toh bazaar band. Bacha maal sirf ₹1 ka.'],
    bangla: ['শেষে সবচেয়ে বেশি টাকা হাতে রাখো।', 'একটাই কাজ: নৌকা থেকে কেনো, ঘাটে বেচো, ফরমাশ মেটাও, নয়তো মুটে খেটে 2 টাকা নাও।', 'নৌকা বা ফরমাশ ফুরোলে হাট ভাঙে। না-বিকোনো মালের দাম ঝুড়ি পিছু 1 টাকা।'] },
  tilewick: {
    '': ['Score the most from one shared map.', 'Place a tile so its sides match. Then, if you like, stand a helper on it to claim that place.', 'When the tiles run out, unfinished places score too. The most points wins.'],
    desi: ['Ek hi nakshe se sabse zyada points banao.', 'Tile aise lagao ki kinare milein. Phir chaaho toh us pe ek saathi khada karke jagah apni karo.', 'Tile khatam hone pe adhoori jagahon ke bhi points. Sabse zyada wale ki jeet.'],
    bangla: ['একটাই মানচিত্র থেকে সবচেয়ে বেশি পয়েন্ট তোলো।', 'ধারে ধার মিলিয়ে টালি বসাও। তারপর চাইলে তার ওপর একজন লোক রেখে জায়গাটা নিজের করো।', 'টালি ফুরোলে অসমাপ্ত জায়গাতেও পয়েন্ট। যার সবচেয়ে বেশি, জিত তার।'] },
};
