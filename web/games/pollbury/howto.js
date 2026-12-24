// Illustrated How to play slides for Pollbury (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Each look has its own titles and texts; the pictures
// use the board's own goods, voters and styles.
import { HAND, FAVOUR, STEP1, STEP2, QUICK_STEP1, QUICK_STEP2, VOTES, price } from './engine.js?v=my15km15';
import { skinOf, ico, seatMark, goodIcons } from './view.js?v=my15km15';
import { wantsEnglish } from '../reword.js?v=my15km15';

const row = (inner, gap = 10) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const badge = (t, big = false) => `<span class="ht-badge${big ? ' big' : ''}">${t}</span>`;
const op = t => `<span class="ht-op">${t}</span>`;
const goods = g => `<span class="pb-gs big">${goodIcons({ pie: 0, poster: 0, tea: 0, tune: 0, ...g })}</span>`;
const men = (i, n) => `<span class="pb-gs big">${seatMark(i).repeat(n)}</span>`;

// Titles and texts per look, in the same order as the pictures.
const WORDS = {
  '': [
    ['Win the town', 'The most votes on the last day wins. A district gives all its votes to whoever holds it. Your voters anywhere else are worth 1 each.'],
    ['Answer the town', 'Every turn starts with a question. Pick one of two stands. Each gives 3 goods and one step in a style. Neither is wrong.'],
    ['Win voters', 'Tap a district and pay with the goods its people like: 2 goods for 1 voter, 3 for 2, 4 for 3.'],
    ['Hold a district', 'Voters behind more than half of the doors make it yours for good. You get its votes and a small perk.'],
    ['Styles bring skills', `${STEP1} steps in a style bring its first skill, ${STEP2} the second (quick game: ${QUICK_STEP1} and ${QUICK_STEP2}). Tap “Styles and skills” to read them all.`],
    ['Swap and move', 'Swap 2 goods of one kind for 1 of another. Once a turn, move a voter next door: yours, or a rival’s for a little more.'],
    ['Favour cards', `Buy one a turn for ${FAVOUR} goods and play one a turn. Only you see yours, and you can hold ${HAND}.`],
    ['No ganging up', 'Rivals can move or win over a candidate’s voters only once between two of their turns. A shield shows who is left alone.'],
  ],
  desi: [
    ['Mohalla jeeto', 'Aakhri din jiske sabse zyada vote, wahi jeeta. Jiska ilaaka, usi ke saare vote. Baaki jagah tumhara har voter 1 vote.'],
    ['Sawaal ka jawab do', 'Har baari sawaal se shuru hoti hai. Do mein se ek jawab chuno: 3 cheezein milengi aur kisi andaaz mein ek kadam. Galat koi nahi.'],
    ['Voter jeeto', 'Ilaaka dabao aur wahan ki pasand ki cheezein do: 2 pe 1 voter, 3 pe 2, 4 pe 3.'],
    ['Ilaaka jeeto', 'Aadhe se zyada gharon mein tumhare voter, toh ilaaka hamesha ke liye tumhara. Saare vote aur ek chhota faayda bhi.'],
    ['Andaaz se hunar', `Kisi andaaz mein ${STEP1} kadam pe pehla hunar, ${STEP2} pe doosra (quick game: ${QUICK_STEP1} aur ${QUICK_STEP2}). “Andaaz aur hunar” dabake sab padho.`],
    ['Adla-badli aur shifting', 'Ek hi tarah ki 2 cheezein dekar doosri 1 lo. Baari mein ek baar voter bagal ke ilaake mein bhejo: apna, ya thoda zyada dekar kisi aur ka.'],
    ['Ehsaan card', `Ek baari mein ${FAVOUR} cheezein dekar ek lo aur ek chalo. Sirf tumhe dikhte hain, haath mein ${HAND} tak.`],
    ['Ek pe sab nahi', 'Kisi ke voter ko uski do baariyon ke beech sirf ek baar hilaya ya manaya ja sakta hai. Dhaal dikhe toh use rehne do.'],
  ],
  bangla: [
    ['পাড়া জেতো', 'শেষ দিনে যার ভোট সবচেয়ে বেশি, সে-ই জেতে। এলাকা যার দখলে, সব ভোট তার। বাকি জায়গায় তোমার ভোটার পিছু 1 ভোট।'],
    ['প্রশ্নের উত্তর দাও', 'দান শুরু হয় প্রশ্ন দিয়ে। দুটো উত্তরের একটা বাছো: 3টে জিনিস পাবে, আর কোনো একটা ধরনে এক ধাপ। ভুল উত্তর নেই।'],
    ['ভোটার জেতো', 'এলাকা ছুঁয়ে সেখানকার লোকের পছন্দের জিনিস দাও: 2টোয় 1 জন, 3টেয় 2 জন, 4টেয় 3 জন ভোটার।'],
    ['এলাকা দখল', 'অর্ধেকের বেশি বাড়িতে তোমার ভোটার থাকলে এলাকা পাকাপাকি তোমার। সব ভোট, সঙ্গে ছোট একটা লাভ।'],
    ['ধরন থেকে গুণ', `কোনো ধরনে ${STEP1} ধাপে প্রথম গুণ, ${STEP2} ধাপে দ্বিতীয়টা (ঝটপট খেলায় ${QUICK_STEP1} আর ${QUICK_STEP2})। “ধরন আর গুণ” ছুঁয়ে সব পড়ে নাও।`],
    ['অদলবদল আর সরানো', 'একই জিনিস 2টো দিয়ে অন্য 1টা নাও। দানে একবার একজন ভোটারকে পাশের এলাকায় সরাও: নিজের, বা একটু বেশি দিয়ে অন্যের।'],
    ['খাতির তাস', `এক দানে ${FAVOUR}টো জিনিস দিয়ে একটা নাও, একটা খেলো। শুধু তুমিই দেখতে পাও, হাতে থাকে ${HAND}টে অবধি।`],
    ['একজনের পিছনে সবাই নয়', 'কারও দুটো দানের মাঝে তার ভোটারকে অন্যেরা একবারই সরাতে বা ভাঙাতে পারে। ঢাল দেখলে ওকে ছেড়ে দাও।'],
  ],
};

function build(skin) {
  const look = skin === 'desi' || skin === 'bangla' ? skin : '', S = skinOf(look), W = WORDS[look], D = 5;
  const arts = [
    row(`${ico('vote')}${badge(S.dVotes(VOTES[11]))}`) + row(`${men(0, 2)}${op('=')}${badge(S.dVotes(2))}`),
    row(`${goods({ pie: 2, tune: 1 })}${op('+')}${col(ico('host'), S.style.host)}`) + row(`${goods({ poster: 1, tea: 1, tune: 1 })}${op('+')}${col(ico('tinker'), S.style.tinker)}`),
    [1, 2, 3].map(n => row(`${goods(price(D, n))}${op('→')}${men(0, n)}`)).join(''),
    row(`${men(0, 5)}${men(1, 3)}`, 4) + row(`${op('→')}${badge(S.district[D], true)}`),
    row(['host', 'tinker', 'gardener', 'clipboard', 'story'].map(st => col(ico(st), S.style[st])).join(''), 8),
    row(`${goods({ tea: 2 })}${op('→')}${goods({ tune: 1 })}`) + row(`${badge(S.district[0])}${op('→')}${men(2, 1)}${op('→')}${badge(S.district[1])}`, 6),
    row(`${ico('card')}${badge(S.favour.gossip)}`) + row(`${ico('card')}${badge(S.favour.walk)}`),
    row(`${men(1, 1)}${ico('calm')}`),
  ];
  const at = k => `#pf-game [data-r="${k}"]`, where = ['map', 'status', 'map', 'map', 'players', 'act', 'act', 'players'].map(at);
  return arts.map((art, i) => ({ title: W[i][0], text: W[i][1], art, sel: where[i], up: '.pb-pane', page: `#how ~ ol > li:nth-child(${i + 1})` }));
}

/** The slides in a table's look ('' classic, 'desi' Mohalla, 'bangla' পাড়ার ভোট): same rules, that look's words. */
export const skinned = skin => build(skin === 'bangla' && wantsEnglish() ? '' : skin);
export const slides = build('');
