// Pollbury's "Watch a round" (played by web/demo.js on the real board, through the real engine): answer the town, win voters, hold a district, buy a favour.
import { setup, DISTRICTS, HAND, STEP1 } from './engine.js?v=my8gij7c';
import { skinOf } from './view.js?v=my8gij7c';
import { seeded, others } from '../demokit.js?v=my8gij7c';

const SAY = {
  '': {
    map: 'Win the town! Fill its doors with your voters. The most votes on the last day win.',
    ask: 'Every turn starts with a question. Pick the answer you like: neither is wrong. It brings 3 goods.',
    style: st => `It also takes you a step in a style. This is your second step in ${st}, so you gain a skill.`,
    win: (d, a, b) => `Now win voters. People in ${d} like ${a} and ${b}, so one of each wins 1 voter.`,
    hold: d => `In ${d} you have 3 voters. Two more make more than half of the doors...`,
    held: 'So the district is yours for good! You get all of its votes, and a small extra every turn.',
    pass: 'End your turn. The other candidates answer their questions and win voters too.',
    favour: `A new day, a new question. This time, spend 2 goods on a favour card. You can hold ${HAND}, and only you see them.`,
    end: 'On the last day, a district gives all its votes to its holder. Your voters anywhere else count 1 each.',
  },
  desi: {
    map: 'Mohalla jeeto! Ghar ghar mein apne voter basao. Aakhri din jiske sabse zyada vote, uski jeet.',
    ask: 'Har baari ek sawaal se shuru. Jo jawab pasand aaye, chuno: galat koi nahi. Badle mein 3 cheezein.',
    style: st => `Saath mein kisi andaaz mein ek kadam bhi. ${st} mein yeh doosra kadam hai, toh ek hunar mil gaya.`,
    win: (d, a, b) => `Ab voter jeeto. ${d} ke logon ko ${a} aur ${b} pasand hai. Ek ek do, 1 voter tumhara.`,
    hold: d => `${d} mein tumhare 3 voter hain. Do aur aaye toh aadhe se zyada ghar tumhare...`,
    held: 'Aur ilaaka hamesha ke liye tumhara! Uske saare vote, aur har baari ek chhota faayda bhi.',
    pass: 'Baari khatam karo. Ab baaki log apne sawaal ka jawab denge aur voter jeetenge.',
    favour: `Naya din, naya sawaal. Is baar 2 cheezein dekar ek ehsaan card lo. Haath mein ${HAND} tak, aur sirf tumhe dikhte hain.`,
    end: 'Aakhri din, ilaaka jiska, uske saare vote usi ke. Baaki jagah tumhara har voter 1 vote.',
  },
  bangla: {
    map: 'পাড়া জেতো! বাড়ি বাড়ি নিজের ভোটার বসাও। শেষ দিনে যার ভোট সবচেয়ে বেশি, সে-ই জেতে।',
    ask: 'প্রতি দান শুরু হয় একটা প্রশ্ন দিয়ে। যে উত্তর ভালো লাগে, বাছো: ভুল কোনোটাই নয়। বদলে 3টে জিনিস পাবে।',
    style: st => `সঙ্গে কোনো একটা ধরনে এক ধাপ। ${st}য় এটা তোমার দ্বিতীয় ধাপ, তাই একটা গুণ পেলে।`,
    win: (d, a, b) => `এবার ভোটার টানো। ${d}র লোকের পছন্দ ${a} আর ${b}। একটা করে দিলেই 1 জন ভোটার তোমার।`,
    hold: d => `${d}ে তোমার 3 জন ভোটার। আর দুজন এলেই অর্ধেকের বেশি বাড়ি তোমার...`,
    held: 'ব্যস, এলাকা পাকাপাকি তোমার! সব ভোট তোমার, সঙ্গে প্রতি দানে ছোট একটা লাভ।',
    pass: 'দান শেষ করো। এবার বাকিরা নিজের প্রশ্নের উত্তর দেয়, ভোটারও টানে।',
    favour: `নতুন দিন, নতুন প্রশ্ন। এবার 2টো জিনিস দিয়ে একটা খাতির তাস নাও। হাতে থাকে ${HAND}টে অবধি, দেখতে পাও শুধু তুমি।`,
    end: 'শেষ দিনে এলাকা যার দখলে, সব ভোট তার। বাকি জায়গায় তোমার ভোটার পিছু 1 ভোট।',
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], S = skinOf(look), s = setup([{}, {}, {}], seeded()), P = s.players, HARBOUR = 3, MARKET = 4, D = DISTRICTS[MARKET];
  // day 4; you are two voters short of Harbour Row
  Object.assign(s, { first: 0, turn: 0, day: 4 });
  s.voters = [[0, 1, 2], [1, 3, 0], [0, 0, 1], [3, 2, 0], [1, 1, 2], [0, 2, 1], [1, 0, 3]];
  P[0].goods = { pie: 2, poster: 0, tea: 1, tune: 0 }; P[1].goods = { pie: 1, poster: 0, tea: 1, tune: 1 }; P[2].goods = { pie: 0, poster: 1, tea: 1, tune: 0 };
  P[0].lean.host = STEP1 - 1; P[0].lean.story = 1; P[1].lean.clipboard = 1; P[2].lean.tinker = 1;
  const asked = [5, 9, 24, 13, 7, 20]; [P[0].q, P[1].q, P[2].q] = asked; s.questions = [...s.questions.filter(q => !asked.includes(q)), 20, 7, 13];
  const map = '.p-map', answer = a => ({ taps: [`[data-answer="${a}"]`], sends: [{ k: 'answer', a }] }), win = (d, n) => ({ look: map, taps: [`.pb-map [data-d="${d}"]`, `[data-win="${n}"][data-at="${d}"]`], sends: [{ k: 'win', d, n }], see: map });
  return { state: s, steps: [
    { say: T.map, look: map },
    { say: T.ask, look: '.p-status', ...answer(0), see: '.p-act' },
    { say: T.style(S.style.host), look: '[data-r="players"]', mark: '[data-seat="0"]' },
    { say: T.win(S.district[MARKET], S.good[D.a], S.good[D.b]), ...win(MARKET, 1) },
    { say: T.hold(S.district[HARBOUR]), ...win(HARBOUR, 2) },
    { say: T.held, look: map, mark: `.pb-map [data-d="${HARBOUR}"]` },
    { say: T.pass, look: '.p-act', taps: ['[data-a="end"]'], sends: [{ k: 'end' }], see: map, then: others([1, { k: 'answer', a: 0 }], [1, { k: 'win', d: 5, n: 1 }], [1, { k: 'end' }, 500], [2, { k: 'answer', a: 0 }], [2, { k: 'win', d: 0, n: 1 }], [2, { k: 'end' }, 500]) },
    { say: T.favour, look: '.p-status', taps: ['[data-answer="1"]', '[data-a="favour"]'], sends: [{ k: 'answer', a: 1 }, { k: 'favour' }], see: '.p-act', rest: 1500 },
    { say: T.end, look: '[data-r="players"]' },
  ] };
}
