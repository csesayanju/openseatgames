// Places to post, and ready-made drafts for the admin's social page. Pure data, so tests read it in Node.
// Every draft says who is writing (the maker of the site): a post that hides that is not one we help with.
// In the texts: {link} becomes the post's own link when it is copied, ___ is for the writer to fill in.

import { pageOf } from '../../games/pages.js?v=myctotmw';

/** Where a post can go. `rules`: the place's own rules page, always the last word. `tip`: what usually works there. */
export const PLACES = {
  rbangalore: { name: 'r/bangalore', reddit: 'bangalore', kind: 'gamenight', tip: 'Invite people to a real game night or a playtest. A bare link looks like an advert.' },
  webgames: { name: 'r/WebGames', reddit: 'WebGames', kind: 'feedback', tip: 'Link one game that starts at once in the browser. Put the game’s name in the title.' },
  playmygame: { name: 'r/playmygame', reddit: 'playmygame', kind: 'feedback', tip: 'Made for makers. Ask one clear question, and try other people’s games too.' },
  boardgames: { name: 'r/boardgames', reddit: 'boardgames', kind: 'feedback', tip: 'Strict about self-promotion. Take part first, and ask the moderators before you post.' },
  indiangaming: { name: 'r/IndianGaming', reddit: 'IndianGaming', kind: 'feedback', tip: 'The Desi and Bangla looks are the news here.' },
  organiser: { name: 'Board game café or organiser', kind: 'organiser', tip: 'Write to one person by name. Offer to come and run a table.' },
  whatsapp: { name: 'WhatsApp group', kind: 'friends', tip: 'Two or three lines. Post it when people are free to play, like a weekend evening.' },
  discord: { name: 'Discord server', kind: 'friends', tip: 'Look for a self-promo or looking-for-players channel.' },
  meetup: { name: 'Meetup', kind: 'gamenight', tip: 'Give the place, the time and how many seats there are.' },
  instagram: { name: 'Instagram', kind: 'daily', tip: 'Lead with the picture or a 15-second clip. Links only work in the bio or a story.' },
  other: { name: 'Somewhere else', kind: 'feedback', tip: '' },
};
export const KINDS = { feedback: 'Ask for feedback', gamenight: 'Invite to a game night', organiser: 'Message to an organiser', friends: 'Short message', daily: 'Today’s deal' };
export const LANGS = { en: 'English', desi: 'Hinglish', bn: 'বাংলা' };

const players = (g, to) => (g.min === g.max ? `${g.min}` : `${g.min}${to}${g.max}`);
/** DRAFTS[kind][language](game) → [title, text]; game: { name, blurb, min, max, time } in that language. */
export const DRAFTS = {
  feedback: {
    en: g => [`I made ${g.name}, a free board game you can play in your browser with friends or bots`,
      `${g.blurb}\n\n${players(g, ' to ')} players, about ${g.time}. No app, no sign-up, no ads: one person starts a table and the others join with a 4-letter code. There are bots if you’re on your own.\n\n{link}\n\nI’m the developer. What confused you on your first turn? That’s what I most want to fix.`],
    desi: g => [`Maine ${g.name} banaya hai: browser mein khelne wala free board game, doston ke saath ya bots ke saath`,
      `${g.blurb}\n\n${players(g, ' se ')} players, lagbhag ${g.time}. Na app, na sign-up, na ads: ek banda table kholta hai, baaki 4 letter ke code se aa jaate hain. Akele ho toh bots hain.\n\n{link}\n\nSite maine hi banayi hai. Pehli baari mein kya samajh nahi aaya? Bas wahi batao, wahi theek karna hai.`],
    bn: g => [`${g.name} বানিয়েছি: ব্রাউজারেই খেলা যায়, একদম ফ্রি বোর্ড গেম, বন্ধুদের সঙ্গে বা বটের সঙ্গে`,
      `${g.blurb}\n\n${g.min === g.max ? g.min : `${g.min} থেকে ${g.max}`} জন মিলে খেলা যায়, সময় লাগে মোটামুটি ${g.time}। অ্যাপ নামাতে হয় না, নাম লেখাতে হয় না, বিজ্ঞাপন নেই। একজন টেবিল খোলে, বাকিরা 4 অক্ষরের কোড দিয়ে বসে পড়ে। একা থাকলে বট আছে।\n\n{link}\n\nসাইটটা আমিই বানিয়েছি। প্রথম দানে কোথায় আটকালে? সেটাই জানতে চাই, সেটাই আগে ঠিক করব।`],
  },
  gamenight: {
    en: g => [`Free board game night in Bangalore: play on your phones, all you need is a table and friends`,
      `I made a free site for playing board games together, everyone on their own phone. I’d like to try it with real people, at a real table.\n\nWhen: ___\nWhere: ___\nSeats: ___\n\nWe’ll start with ${g.name} (${players(g, ' to ')} players, about ${g.time}). Beginners are welcome, it’s free, and nothing to install. Have a look first: {link}\n\nI’m the developer, so tell me everything that annoys you. Comment if you’d like a seat.`],
    desi: g => [`Bangalore mein free board game night: apne phone pe khelo, bas dost le aao`,
      `Maine ek free site banayi hai jahan sab apne apne phone se ek hi board game khelte hain. Ab asli logon ke saath, asli table pe khelke dekhna hai.\n\nKab: ___\nKahan: ___\nKitni seats: ___\n\nShuru karenge ${g.name} se (${players(g, ' se ')} players, lagbhag ${g.time}). Pehli baar khel rahe ho toh bhi aao. Free hai, kuch install nahi karna. Pehle dekh lo: {link}\n\nSite maine hi banayi hai, toh jo bhi khatke, khul ke batana. Seat chahiye toh comment karo.`],
    bn: g => [`বেঙ্গালুরুতে বোর্ড গেমের আড্ডা, একদম ফ্রি: যে যার ফোনে, এক টেবিলে`,
      `একটা ফ্রি সাইট বানিয়েছি, যেখানে সবাই যে যার ফোন থেকে একসঙ্গে বোর্ড গেম খেলে। এবার সত্যিকারের টেবিলে, সবাই মিলে খেলে দেখতে চাই।\n\nকবে: ___\nকোথায়: ___\nকটা সিট: ___\n\nশুরু হবে ${g.name} দিয়ে (${g.min === g.max ? g.min : `${g.min} থেকে ${g.max}`} জন, মোটামুটি ${g.time})। আগে না খেললেও চলে এসো। পয়সা লাগবে না, কিছু নামাতেও হবে না। আগে একবার দেখে নাও: {link}\n\nসাইটটা আমারই বানানো, তাই যা খারাপ লাগবে খোলাখুলি বোলো। সিট চাইলে কমেন্ট করো।`],
  },
  organiser: {
    en: g => ['Could I run a table at your next board game evening?',
      `Hi ___,\n\nI’m a developer in Bangalore. I’ve made Open Seat Games, a free site where a group plays board games together, each on their own phone. No app, no sign-up, no ads.\n\nCould I bring it to one of your evenings? I’d run one table with ${g.name} (${players(g, ' to ')} players, about ${g.time}). It’s useful while people wait for others, and it costs you nothing.\n\nYou can try it here in a minute, with bots: {link}\n\nIf it isn’t a fit, I’d still love to hear why.\n\nThanks,\n___`],
    desi: g => ['Aapki agli board game shaam mein ek table mil sakti hai kya?',
      `Hi ___,\n\nMain Bangalore mein developer hoon. Maine Open Seat Games banaya hai: ek free site jahan poora group apne apne phone se saath mein board games khelta hai. Na app, na sign-up, na ads.\n\nKya aapki kisi shaam mein ek table mil sakti hai? ${g.name} khelenge (${players(g, ' se ')} players, lagbhag ${g.time}). Jab tak baaki log aayein, tab tak ke liye bhi badhiya hai, aur aapka koi kharcha nahi.\n\nEk minute mein bots ke saath khelke dekh lijiye: {link}\n\nNa jame toh bhi bataiyega kyun, kaam aayega.\n\nShukriya,\n___`],
    bn: g => ['আপনাদের পরের বোর্ড গেমের আড্ডায় একটা টেবিল পাওয়া যাবে?',
      `নমস্কার ___,\n\nআমি বেঙ্গালুরুতে থাকি, সফটওয়্যার বানাই। Open Seat Games নামে একটা ফ্রি সাইট করেছি, যেখানে সবাই যে যার ফোন থেকে একসঙ্গে বোর্ড গেম খেলে। অ্যাপ লাগে না, নাম লেখাতে হয় না, বিজ্ঞাপনও নেই।\n\nআপনাদের কোনো এক আড্ডায় একটা টেবিল পেলে ${g.name} খেলাতাম (${g.min === g.max ? g.min : `${g.min} থেকে ${g.max}`} জন, মোটামুটি ${g.time})। সবাই এসে পৌঁছনোর আগের সময়টাও দিব্যি কেটে যাবে। আপনাদের কোনো খরচ নেই।\n\nবটের সঙ্গে এক মিনিটেই খেলে দেখতে পারেন: {link}\n\nপছন্দ না হলেও কেন হলো না, জানালে উপকার হয়।\n\nধন্যবাদ,\n___`],
  },
  friends: {
    en: g => ['', `Anyone up for a board game? I made this one: ${g.name}, ${players(g, ' to ')} players, about ${g.time}. Free, no app, just open it on your phone: {link}\nTell me what’s confusing and I’ll fix it.`],
    desi: g => ['', `Koi board game khelega? Yeh maine banaya hai: ${g.name}, ${players(g, ' se ')} players, lagbhag ${g.time}. Free hai, app nahi chahiye, phone pe seedha kholo: {link}\nJo samajh na aaye woh batana, theek ho jaayega.`],
    bn: g => ['', `কেউ বোর্ড গেম খেলবে? এটা আমার বানানো: ${g.name}, ${g.min === g.max ? g.min : `${g.min} থেকে ${g.max}`} জন, মোটামুটি ${g.time}। ফ্রি, অ্যাপ লাগে না, ফোনেই খুলে যায়: {link}\nকোথাও আটকালে বোলো, ঠিক করে দেব।`],
  },
  daily: {
    en: g => ['Today’s deal: can you beat ___?', `Every day the site I made deals one game, the same for everyone. Today it’s ${g.name}, and I scored ___. One opponent, about ${g.time}, free in your browser.\n\nBeat me: {link}`],
    desi: g => ['Aaj ki baazi: ___ se zyada bana paoge?', `Meri banayi site pe roz ek game hota hai, sabke liye bilkul same. Aaj hai ${g.name}, aur mere bane ___. Ek hi muqabla, lagbhag ${g.time}, free, browser mein.\n\nMujhe hara ke dikhao: {link}`],
    bn: g => ['আজকের খেলা: ___ টপকাতে পারবে?', `আমার বানানো সাইটে রোজ একটা খেলা, সবার জন্য হুবহু এক। আজ ${g.name}, আমি পেয়েছি ___। একজনই প্রতিপক্ষ, মোটামুটি ${g.time}, ফ্রি, ব্রাউজারেই।\n\nআমাকে হারিয়ে দেখাও: {link}`],
  },
};
/** Minutes in a language: "5–8 min" from the game list. */
export const timeIn = (t, lang) => (lang === 'bn' ? t.replace('–', ' থেকে ').replace(/ ?min/, ' মিনিট') : lang === 'desi' ? t.replace('–', ' se ').replace(/ ?min/, ' minute') : t.replace('–', ' to ').replace(/ ?min/, ' minutes'));
/** The page a post's link opens: the game's own page in that language (Hinglish: the site in the Desi look, ready to play). */
export function postLink(base, game, lang, tag) {
  if (!game) return `${base}${lang === 'bn' ? 'bn/' : ''}?${lang === 'desi' ? 'look=desi&' : ''}s=${tag}`;
  return lang === 'bn' ? `${base}bn/${pageOf(game)}/?s=${tag}` : lang === 'desi' ? `${base}?look=desi&bots=${game}&s=${tag}` : `${base}${pageOf(game)}/?s=${tag}`;
}
/** When a live post's comments should next be read: often on the first day, then daily for a week, then once more. */
export function nextCheck(p, now) {
  const H = 3600e3, age = now - p.posted; if (!p.posted || age > 21 * 24 * H) return null;
  return p.checked + (age < 6 * H ? H : age < 48 * H ? 6 * H : age < 7 * 24 * H ? 24 * H : 7 * 24 * H);
}
