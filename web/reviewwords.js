// The game review's words in the three looks (docs/WORDS.md). Desi is Hinglish in Roman script; Bangla is চলিত, digits 0-9.
const EN = {
  btn: 'Review the game', btnSub: 'Your win chance move by move, and where it slipped', wait: 'Fetching the game…', shared: 'No review here: other players are still playing this deal.',
  title: n => `${n}: game review`, close: 'Close', whose: 'Whose game?', thinking: p => `Playing the game on from every point… ${p}%`, ready: 'Review ready', partly: (a, b) => `${a} of ${b} choices checked so far`, deeper: 'Look deeper', checkedAll: 'Every choice checked',
  accuracy: 'Accuracy', accNone: 'No free choices to judge', past: l => `Your last reviews here: ${l}`,
  grades: { great: 'Great find', best: 'Best', good: 'Good', slip: 'Slip', mistake: 'Mistake', blunder: 'Blunder' },
  chart: 'Win chance', points: 'Points', chartHint: 'Tap the graph to go to that moment', move: (a, b) => `Move ${a} of ${b}`, start: 'Start', end: 'End',
  played: n => `${n} played`, youPlayed: 'You played', better: 'Better was', alsoGood: 'The other idea was', chance: (a, b) => `Win chance about ${a} with this, ${b} with the better one`, now: a => `Win chance about ${a} here`,
  why: { great: 'Better than anything the bots thought of.', best: 'As good as it gets here.', good: 'Nearly as good as the best.', slip: 'A little was lost.', mistake: 'This cost a good part of your chances.', blunder: 'This cost a lot.' },
  unchecked: 'Not checked yet. “Look deeper” gives it more time.', more: n => `It is worth about ${n} more points by the end.`,
  prev: 'Back', next: 'Next', key: 'Next key moment', noKey: 'No slips found. Well played!', boardAt: 'The table just before this move',
  stats: 'The story of the game', st: {
    turn: 'Turning point', turnV: (n, a, b) => `${n}: ${a} to ${b}`, lead: 'Lead changes', held: 'Time in the lead', haul: 'Biggest single gain', haulV: (n, p) => `${n}, +${p}`, think: 'Usual thinking time', long: 'Longest think', sec: s => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`),
    luck: 'Luck and rivals', luckUp: x => `gave you ${x}`, luckDown: x => `took ${x}`, luckEven: 'about even', low: 'Lowest win chance', high: 'Highest win chance' },
  awards: { comeback: x => `Comeback: won from ${x}`, wire: 'In front nearly all the way', heart: x => `So close: once at ${x}`, sharp: 'Sharp play all through', nail: 'A real nail-biter', quick: 'Quick hands', deep: 'Deep thinker' }, awardsH: 'Badges',
  table: 'All choices as a list', tMove: 'Move', tWhat: 'What was played', tBetter: 'Better was', tGrade: 'Rating', tLost: 'Chance lost',
  how: 'How is this worked out?', howText: 'Your browser plays the game on from each point many times, with the site’s own bots in every seat. The share of those games you win is your win chance. A move is compared with the bots’ best ideas, and cards you couldn’t see are dealt differently each time, so you aren’t blamed for what you couldn’t know. It is a good guide, not the last word.',
  share: 'Share my review', shareText: (a, g) => `I played ${g} with ${a}% accuracy. Can you do better?`, copied: 'Copied. Paste it anywhere.', fail: 'This game can’t be reviewed. Its rules have changed since it was played.', you: 'you',
};
const DESI = {
  btn: 'Game ka post-mortem', btnSub: 'Har chaal par jeet ka chance, aur kahan phisla', wait: 'Game la rahe hain…', shared: 'Iska review nahi: baaki log abhi yahi baazi khel rahe hain.',
  title: n => `${n}: post-mortem`, close: 'Band karo', whose: 'Kiska game?', thinking: p => `Har mod se game aage khel kar dekh rahe hain… ${p}%`, ready: 'Review taiyaar', partly: (a, b) => `${b} mein se ${a} faisle dekhe`, deeper: 'Aur gehra dekho', checkedAll: 'Har faisla dekh liya',
  accuracy: 'Kitna sahi khela', accNone: 'Chunne ko kuch tha hi nahi', past: l => `Yahan tumhare pichhle review: ${l}`,
  grades: { great: 'Kamaal', best: 'Sabse sahi', good: 'Achhi', slip: 'Chhoti chook', mistake: 'Galti', blunder: 'Badi galti' },
  chart: 'Jeet ka chance', points: 'Points', chartHint: 'Graph par tap karo, us pal par pahuncho', move: (a, b) => `Chaal ${a}, kul ${b}`, start: 'Shuru', end: 'Ant',
  played: n => `${n} ki chaal`, youPlayed: 'Tumhari chaal', better: 'Behtar tha', alsoGood: 'Doosra rasta tha', chance: (a, b) => `Is chaal se chance kareeb ${a}, behtar wali se ${b}`, now: a => `Yahan jeet ka chance kareeb ${a}`,
  why: { great: 'Bots ko bhi yeh nahi soojha.', best: 'Yahan isse achha kuch nahi tha.', good: 'Sabse sahi ke bilkul paas.', slip: 'Thoda sa haath se gaya.', mistake: 'Isse chance kaafi gira.', blunder: 'Yeh bahut mehenga pada.' },
  unchecked: 'Abhi dekha nahi. “Aur gehra dekho” dabao.', more: n => `Ant tak kareeb ${n} points zyada milte.`,
  prev: 'Peeche', next: 'Aage', key: 'Agla bada pal', noKey: 'Koi chook nahi mili. Kya khele ho!', boardAt: 'Is chaal se theek pehle ki table',
  stats: 'Game ki kahani', st: {
    turn: 'Game yahan palta', turnV: (n, a, b) => `${n}: ${a} se ${b}`, lead: 'Kitni baar aage-peeche', held: 'Kitni der aage rahe', haul: 'Ek chaal ki sabse badi kamai', haulV: (n, p) => `${n}, +${p}`, think: 'Aam taur par sochne ka samay', long: 'Sabse lambi soch', sec: s => (s < 60 ? `${s} sec` : `${Math.floor(s / 60)} min ${s % 60} sec`),
    luck: 'Kismat aur saamne wale', luckUp: x => `${x} de gaye`, luckDown: x => `${x} le gaye`, luckEven: 'barabar', low: 'Sabse kam chance', high: 'Sabse zyada chance' },
  awards: { comeback: x => `${x} se wapsi, aur jeet!`, wire: 'Shuru se ant tak aage', heart: x => `Haath aaya, par: ${x} tak pahunche the`, sharp: 'Ekdum tez dimaag', nail: 'Saans rokne wala game', quick: 'Phurteela haath', deep: 'Gehri soch' }, awardsH: 'Tamge',
  table: 'Saare faisle ek list mein', tMove: 'Chaal', tWhat: 'Kya khela', tBetter: 'Behtar tha', tGrade: 'Rating', tLost: 'Kitna chance gaya',
  how: 'Yeh nikalta kaise hai?', howText: 'Tumhara browser har mod se game ko kai baar aage khelta hai, har seat par site ke apne bots ke saath. Jitne game tum jeete, utna jeet ka chance. Tumhari chaal bots ki sabse achhi chaal se milayi jaati hai. Jo patte tumhe dikhe nahi, woh har baar alag baante jaate hain, taaki andekhi cheez ka ilzaam tum par na aaye. Yeh achha andaaza hai, aakhri faisla nahi.',
  share: 'Mera review bhejo', shareText: (a, g) => `${g} mein maine ${a}% sahi khela. Tum isse achha karoge?`, copied: 'Copy ho gaya. Kahin bhi paste karo.', fail: 'Is game ka review nahi ho sakta. Tab se iske rules badal gaye hain.', you: 'tum',
};
const BANGLA = {
  btn: 'খেলার কাটাছেঁড়া', btnSub: 'চালে চালে জেতার সুযোগ, আর কোথায় ফসকাল', wait: 'খেলাটা আনছি…', shared: 'এটার কাটাছেঁড়া হবে না: বাকিরা এখনও এই একই দান খেলছে।',
  title: n => `${n}: খেলার কাটাছেঁড়া`, close: 'বন্ধ করো', whose: 'কার খেলা দেখবে?', thinking: p => `প্রতিটা মোড় থেকে খেলাটা আবার খেলে দেখছি… ${p}%`, ready: 'কাটাছেঁড়া তৈরি', partly: (a, b) => `${b}টা চালের ${a}টা দেখা হয়েছে`, deeper: 'আরও তলিয়ে দেখো', checkedAll: 'সব চাল দেখা শেষ',
  accuracy: 'কতটা ঠিক খেললে', accNone: 'বাছার মতো কিছু ছিল না', past: l => `এখানে তোমার আগের নম্বর: ${l}`,
  grades: { great: 'দারুণ চাল', best: 'সেরা চাল', good: 'ভালো চাল', slip: 'একটু ফসকাল', mistake: 'ভুল চাল', blunder: 'বড় ভুল' },
  chart: 'জেতার সুযোগ', points: 'পয়েন্ট', chartHint: 'রেখার গায়ে ছুঁলেই সেই মুহূর্তে চলে যাবে', move: (a, b) => `${b} চালের ${a} নম্বর`, start: 'শুরু', end: 'শেষ',
  played: n => `${n} খেলেছে`, youPlayed: 'তুমি খেলেছ', better: 'এর চেয়ে ভালো ছিল', alsoGood: 'আরেকটা পথ ছিল', chance: (a, b) => `এই চালে সুযোগ প্রায় ${a}, ভালোটায় ${b}`, now: a => `এখানে জেতার সুযোগ প্রায় ${a}`,
  why: { great: 'বটদের মাথাতেও এটা আসেনি।', best: 'এখানে এর চেয়ে ভালো কিছু ছিল না।', good: 'সেরার একেবারে কাছাকাছি।', slip: 'অল্প একটু হাতছাড়া হলো।', mistake: 'সুযোগ অনেকটাই কমে গেল।', blunder: 'এর দাম দিতে হলো চড়া।' },
  unchecked: 'এখনও দেখা হয়নি। “আরও তলিয়ে দেখো” টিপলে আরও সময় পাবে।', more: n => `শেষে প্রায় ${n} পয়েন্ট বেশি আসত।`,
  prev: 'পিছনে', next: 'সামনে', key: 'পরের বড় মুহূর্ত', noKey: 'কোথাও ফসকায়নি। দারুণ খেলেছ!', boardAt: 'এই চালের ঠিক আগের টেবিল',
  stats: 'খেলাটার গল্প', st: {
    turn: 'যেখানে মোড় ঘুরল', turnV: (n, a, b) => `${n}: ${a} থেকে ${b}`, lead: 'কতবার এগোনো-পিছোনো', held: 'কতক্ষণ এগিয়ে ছিলে', haul: 'এক চালে সবচেয়ে বেশি', haulV: (n, p) => `${n}, +${p}`, think: 'সাধারণত ভাবতে সময়', long: 'সবচেয়ে লম্বা ভাবনা', sec: s => (s < 60 ? `${s} সেকেন্ড` : `${Math.floor(s / 60)} মিনিট ${s % 60} সেকেন্ড`),
    luck: 'কপাল আর বাকিরা', luckUp: x => `দিয়েছে ${x}`, luckDown: x => `কেড়েছে ${x}`, luckEven: 'সমান সমান', low: 'সবচেয়ে কম সুযোগ', high: 'সবচেয়ে বেশি সুযোগ' },
  awards: { comeback: x => `${x} থেকে ঘুরে দাঁড়িয়ে জয়`, wire: 'গোড়া থেকেই এগিয়ে', heart: x => `হাতের মুঠোয় ছিল: ${x} অবধি উঠেছিলে`, sharp: 'আগাগোড়া পাকা খেলা', nail: 'দমবন্ধ করা লড়াই', quick: 'চটপটে হাত', deep: 'গভীর ভাবনা' }, awardsH: 'পদক',
  table: 'সব চালের তালিকা', tMove: 'চাল', tWhat: 'কী খেলা হলো', tBetter: 'ভালো ছিল', tGrade: 'কেমন', tLost: 'সুযোগ কমল',
  how: 'হিসেবটা হয় কীভাবে?', howText: 'তোমার ব্রাউজার প্রতিটা মোড় থেকে খেলাটা অনেকবার শেষ অবধি খেলে, সব আসনে সাইটের নিজের বট বসিয়ে। তার যতগুলোয় তুমি জেতো, সেটাই তোমার জেতার সুযোগ। তোমার চাল মেলানো হয় বটদের সেরা চালের সঙ্গে। যে তাস তুমি দেখতে পাওনি, তা প্রতিবার নতুন করে বাঁটা হয়, তাই না-জানা জিনিসের দোষ তোমার ঘাড়ে পড়ে না। এটা ভালো আন্দাজ, শেষ কথা নয়।',
  share: 'আমার নম্বর পাঠাও', shareText: (a, g) => `${g} খেলায় আমি ${a}% ঠিক খেলেছি। তুমি এর চেয়ে ভালো পারবে?`, copied: 'কপি হয়েছে। যেখানে খুশি পেস্ট করো।', fail: 'এই খেলার কাটাছেঁড়া হবে না। তারপর এর নিয়ম বদলেছে।', you: 'তুমি',
};
export const reviewWords = look => (look === 'bangla' ? BANGLA : look === 'desi' ? DESI : EN);
