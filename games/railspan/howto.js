// Illustrated How to play slides for Railspan (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Each look has its own titles and texts; the pictures
// use the board's own cards and marks.
import { LOW_TRAINS, LONGEST, DRAW, START_TICKETS, START_KEEP, QUICK_TICKETS, QUICK_KEEP, DOUBLES_FROM, TICKETS, routePoints } from './engine.js?v=my17s681';
import { skinOf, markSVG, ico } from './view.js?v=my17s681';
import { wantsEnglish } from '../reword.js?v=my17s681';

const row = (inner, gap = 8) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const badge = (t, big = false) => `<span class="ht-badge${big ? ' big' : ''}">${t}</span>`;
const op = t => `<span class="ht-op">${t}</span>`;
const chip = (c, n = 1) => `<span class="rs-slots">${`<span class="rs-chip big ${c ? `k-${c}` : 'any'}">${markSVG(c)}</span>`.repeat(n)}</span>`;
const dot = name => col('<span style="width:18px;height:18px;border-radius:50%;background:var(--panel);border:4px solid var(--ink)"></span>', name);
const line = (w, n) => `<span class="rs-slots">${`<span class="rs-chip big c${w}" style="background:var(--w)">${ico('train')}</span>`.repeat(n)}</span>`;

// Titles and texts per look, in the same order as the pictures.
const WORDS = {
  '': [
    ['Join your cities', 'Each ticket names two cities. Join them with your own routes before the game ends and you score the ticket. If you don\'t, the same points are taken away.'],
    ['Choose your tickets', `You get ${START_TICKETS} and keep at least ${START_KEEP} (quick game: ${QUICK_TICKETS}, keep ${QUICK_KEEP}). Nobody else sees them. Tap a ticket to find its cities on the map.`],
    ['Take two cards', 'From the open row, from the deck, or one of each. An open wild card counts as two, so it is the only one you take.'],
    ['Claim a route', 'Tap a route and pay one card for each space, all in its colour. A white route takes any one colour. Wild cards fill any gap.'],
    ['Long routes pay more', `The first train on a route gives 1 point, the second 2, the third 3, and so on. One route of 6 beats three routes of 2.`],
    ['Two tracks side by side', `With 2 or 3 players only one of them can be used. From ${DOUBLES_FROM} players both can, by different players.`],
    ['Draw more tickets', `Instead of cards or a route, take ${DRAW} new tickets and keep at least one. Good when your tickets are done, risky near the end.`],
    ['The last round', `When someone ends a turn with ${LOW_TRAINS} or fewer trains, everyone has one last turn. Then tickets count, and the longest unbroken line gives ${LONGEST} points.`],
  ],
  desi: [
    ['Apne station jodo', 'Har ticket pe do station hote hain. Game khatam hone se pehle unhe apni lines se jod do toh points tumhare. Nahi jode toh utne hi points kat jaate hain.'],
    ['Tickets chuno', `${START_TICKETS} milte hain, kam se kam ${START_KEEP} rakho (quick game: ${QUICK_TICKETS} mein se ${QUICK_KEEP}). Yeh sirf tumhe dikhte hain. Ticket dabao, station map pe chamkenge.`],
    ['Do patte uthao', 'Saamne se, gaddi se, ya ek-ek dono se. Saamne pada joker do ke barabar hai, isliye use uthaya toh bas wahi ek.'],
    ['Line bichhao', 'Line dabao aur har khaane ka ek patta do, sab usi rang ke. Safed line pe koi bhi ek rang chalega. Joker kahin bhi lag jaata hai.'],
    ['Lambi line, zyada points', 'Pehle dibbe ka 1 point, doosre ke 2, teesre ke 3, aise hi aage. 6 ki ek line, 2-2 ki teen lines se kahin behtar hai.'],
    ['Do patriyan saath-saath', `2 ya 3 khiladi hon toh sirf ek patri chalti hai. ${DOUBLES_FROM} ya zyada hon toh dono, par alag-alag khiladiyon ki.`],
    ['Naye tickets lo', `Patte ya line ki jagah ${DRAW} naye tickets uthao, kam se kam ek rakho. Purane tickets jud gaye ho toh badhiya; game khatam hone wala ho toh khatra.`],
    ['Aakhri round', `Baari ke baad kisi ke paas ${LOW_TRAINS} ya kam dibbe bache, toh sabki ek-ek aakhri baari. Phir tickets ka hisaab, aur sabse lambi line ke ${LONGEST} points.`],
  ],
  bangla: [
    ['স্টেশন জোড়ো', 'প্রতিটা টিকিটে দুটো স্টেশনের নাম। খেলা শেষ হওয়ার আগে নিজের লাইনে জুড়তে পারলে টিকিটের পয়েন্ট তোমার। না পারলে ততটাই কাটা যাবে।'],
    ['টিকিট বাছো', `${START_TICKETS}টে পাবে, অন্তত ${START_KEEP}টো রাখবে (ঝটপট খেলায় ${QUICK_TICKETS}টে থেকে ${QUICK_KEEP}টা)। আর কেউ দেখতে পায় না। টিকিট ছুঁলেই ম্যাপে স্টেশন দুটো জ্বলে উঠবে।`],
    ['দুটো তাস তোলো', 'সামনে থেকে, গাদা থেকে, বা দু-জায়গা থেকে একটা করে। সামনের জোকার দুটোর সমান, ওটা নিলে আর তাস নেই।'],
    ['লাইন পাতো', 'লাইন ছুঁয়ে প্রতি ঘরে একটা করে তাস দাও, সব সেই রঙের। সাদা লাইনে যে-কোনো এক রঙ চলে। কম পড়লে জোকার আছে।'],
    ['লম্বা লাইনে বেশি লাভ', 'প্রথম বগিতে 1 পয়েন্ট, দ্বিতীয়টায় 2, তৃতীয়টায় 3, এভাবে বাড়ে। 2 বগির তিনটে লাইনের চেয়ে 6 বগির একটা লাইন অনেক ভালো।'],
    ['পাশাপাশি দুটো লাইন', `2 বা 3 জনের খেলায় একটাই চলে। ${DOUBLES_FROM} জন বা বেশি হলে দুটোই চলে, তবে আলাদা দুজনের।`],
    ['নতুন টিকিট', `তাস বা লাইনের বদলে ${DRAW}টে নতুন টিকিট তোলো, অন্তত একটা রাখো। হাতের টিকিট জুড়ে গেলে লাভ, খেলা শেষের মুখে হলে ঝুঁকি।`],
    ['শেষ রাউন্ড', `দানের শেষে কারও হাতে ${LOW_TRAINS}টো বা কম বগি থাকলে সবার একটা করে শেষ দান। তারপর টিকিটের হিসেব, আর সবচেয়ে লম্বা টানা লাইনে ${LONGEST} পয়েন্ট।`],
  ],
};

function build(skin) {
  const look = skin === 'desi' || skin === 'bangla' ? skin : '', S = skinOf(look), W = WORDS[look];
  const t = TICKETS[7], a = S.city[t.a], b = S.city[t.b], pts = n => S.pts(routePoints(n));
  const arts = [
    row(`${dot(a)}${line(0, 4)}${dot(b)}`, 6) + row(badge(`+${t.points}`, true)),
    row(`${ico('ticket')}${badge(`${S.ticketTo(a, b)} · ${t.points}`)}`),
    row(`${chip('b')}${op('+')}${chip('g')}`) + row(col(chip('w'), S.twoFor)),
    row(`${chip('r', 3)}${op('→')}${line(1, 3)}`, 10) + row(`${chip('r', 2)}${op('+')}${chip('w')}${op('→')}${line(1, 3)}`, 10),
    [2, 4, 6].map(n => row(`${line(0, n)}${badge(pts(n))}`)).join(''),
    row(line(0, 4)) + row(line(2, 4)) + row(badge(`${DOUBLES_FROM}+`)),
    row(`${ico('ticket')}${ico('ticket')}${ico('ticket')}${op('→')}${ico('ticket')}`),
    row(`${line(3, LOW_TRAINS)}${op('→')}${badge(S.lastH)}`) + row(badge(`+${LONGEST}`, true)),
  ];
  const at = k => `#pf-game [data-r="${k}"]`, where = ['map', 'status', 'cards', 'map', 'can', 'map', 'cards', 'players'].map(at);
  return arts.map((art, i) => ({ title: W[i][0], text: W[i][1], art, sel: where[i], up: '.rs-pane', page: `#how ~ ol > li:nth-child(${i + 1})` }));
}

/** The slides in a table's look ('' classic, 'desi' Musafir, 'bangla' দূরপাল্লা): same rules, that look's words. */
export const skinned = skin => build(skin === 'bangla' && wantsEnglish() ? '' : skin);
export const slides = build('');
