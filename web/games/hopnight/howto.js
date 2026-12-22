// Illustrated How to play slides for Hopnight (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Each look has its own titles and texts; the pictures
// use the board's own icons and the look's stall names.
import { FIRST, LONE, ROUNDS, QUICK_ROUNDS } from './engine.js?v=mxyyipqo';
import { skinOf } from './view.js?v=mxyyipqo';
import { wantsEnglish } from '../reword.js?v=mxyyipqo';

const row = (inner, gap = 8) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const ico = g => `<svg class="ico" aria-hidden="true" style="width:28px;height:28px;fill:currentColor"><use href="#hn-i-${g}"/></svg>`;
const badge = (t, big = false) => `<span class="ht-badge${big ? ' big' : ''}">${t}</span>`;
const dot = (l, c) => `<span style="display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:${c};color:#1A1430;font-weight:800">${l}</span>`;
const DOTS = [['A', '#FF6B6B'], ['B', '#4DABF7'], ['C', '#FFD43B'], ['D', '#69DB7C']];

// Titles and texts per look, in the same order as the pictures.
const WORDS = {
  '': [
    ['Most points wins', `The fair runs one round an hour: ${ROUNDS} hours, or ${QUICK_ROUNDS} in a quick game. Score the most points by the time it closes.`],
    ['Everyone picks at once', 'Each hour four stalls open, each with its points. Everyone taps one stall in secret, then all the picks are shown together.'],
    ['Crowds split the points', `A stall's points are split evenly among everyone who went (rounded down). Alone? You get it all, plus <b>${LONE}</b>.`],
    ['Collect stamps', `Your first visit to each stall gets <b>+${FIRST}</b> and a stamp. A tie at the end goes to whoever has more stamps.`],
    ['Signs and bluffs', 'Once an hour, before you pick, you may put up a sign: "heading to…". Everyone sees it. It can be a bluff.'],
    ['One shortcut', "Once a game, take the shortcut: wait until everyone else's picks are shown, then pick. Keep it for a big hour."],
  ],
  desi: [
    ['Sabse zyada points jeette hain', `Mela har ghante ek round chalta hai: ${ROUNDS} ghante, ya quick game mein ${QUICK_ROUNDS}. Mela band hone tak sabse zyada points jodo.`],
    ['Sab ek saath chunte hain', 'Har ghante chaar stall khulte hain, har ek pe points. Sab chupke se ek stall dabate hain, phir sabke stop ek saath dikhte hain.'],
    ['Bheed mein points bantte hain', `Stall ke points wahan pahunche sab logon mein baraabar bantte hain. Akele pahunche? Poore points, upar se <b>+${LONE}</b>.`],
    ['Diary mein stamp', `Har stall pe pehli baar jaane pe <b>+${FIRST}</b> aur ek stamp. Aakhir mein barabari ho toh jiske zyada stamp.`],
    ['Message aur jhooth', 'Har ghante ek baar, chunne se pehle, group pe message bhej sakte ho: "Jhoola chalo!" Sab dekhenge. Jhooth bhi chalega.'],
    ['Ek shortcut', 'Poore game mein ek baar shortcut lo: sabke stop dikhne tak ruko, phir chuno. Bade ghante ke liye bacha ke rakho.'],
  ],
  bangla: [
    ['সবচেয়ে বেশি পয়েন্ট জেতে', `প্রতি ঘণ্টায় এক রাউন্ড: ${ROUNDS} ঘণ্টা, ঝটপট খেলায় ${QUICK_ROUNDS}। রাত ফুরোনোর আগে সবচেয়ে বেশি পয়েন্ট জোগাড় করো।`],
    ['সবাই একসঙ্গে বাছে', 'প্রতি ঘণ্টায় চারটে প্যান্ডেল খোলা, প্রত্যেকটার গায়ে পয়েন্ট। সবাই লুকিয়ে একটা প্যান্ডেল ছোঁয়, তারপর সবার বাছাই একসঙ্গে দেখা যায়।'],
    ['ভিড়ে পয়েন্ট ভাগ', `প্যান্ডেলের পয়েন্ট সেখানে যারা গেছে তাদের মধ্যে সমান ভাগ হয়। একা গেলে? পুরোটাই তোমার, সঙ্গে আরও <b>${LONE}</b>।`],
    ['প্রথম দর্শন', `প্রতিটা প্যান্ডেলে প্রথমবার গেলে <b>+${FIRST}</b>, আর খাতায় একটা ছাপ। শেষে পয়েন্ট সমান হলে যে বেশি জায়গা দেখেছে, সে জেতে।`],
    ['খবর আর ধাপ্পা', 'প্রতি ঘণ্টায় একবার, বাছার আগে, খবর দিতে পারো: "চললাম বাগবাজার!" সবাই দেখবে। ধাপ্পাও চলে।'],
    ['একটাই চোরাগলি', 'গোটা খেলায় একবার চোরাগলি ধরো: সবার বাছাই দেখা পর্যন্ত দাঁড়াও, তারপর বাছো। বড় ঘণ্টার জন্য তুলে রাখো।'],
  ],
};
// Captions inside the pictures, per look.
const CAPS = {
  '': { sec: 'in secret', alone: `alone: 9 + ${LONE}`, split: '3 visitors: 4 each', stamp: `first visit +${FIRST}`, sign: 'heading to…', wait: 'pick last' },
  desi: { sec: 'chupke se', alone: `akele: 9 + ${LONE}`, split: '3 log: 4-4', stamp: `pehli baar +${FIRST}`, sign: '"…chalo!"', wait: 'sabse aakhir mein' },
  bangla: { sec: 'লুকিয়ে', alone: `একা: 9 + ${LONE}`, split: '3 জন: 4 করে', stamp: `প্রথম দর্শন +${FIRST}`, sign: '"চললাম…"', wait: 'সবার শেষে' },
};

function build(skin) {
  const look = skin === 'desi' || skin === 'bangla' ? skin : '';
  const S = skinOf(look), C = CAPS[look], W = WORDS[look];
  const stall = (n, pts) => col(`<span style="display:inline-flex;align-items:center;gap:6px">${ico(S.icon[n])}<b style="font-size:22px">${pts}</b></span>`, S.stall[n]);
  const arts = [
    row(`${badge(`${S.hour(19)} → ${S.hour(2)}`, true)}`),
    `${row(`${stall(0, 9)}${stall(2, 12)}${stall(3, 6)}${stall(5, 8)}`, 12)}${row(`${DOTS.map(([l, c]) => dot(l, c)).join('')}<span class="ht-cap">${C.sec}</span>`)}`,
    row(`${col(`${stall(0, 9)}${row(dot('A', '#FF6B6B'))}`, C.alone)}<span class="ht-op">·</span>${col(`${stall(2, 12)}${row(DOTS.slice(1).map(([l, c]) => dot(l, c)).join(''))}`, C.split)}`, 14),
    row(`${ico('stamp')}${badge(C.stamp)}`),
    row(`${ico('sign')}${badge(C.sign)}`),
    row(`${ico('shortcut')}${badge(C.wait)}`),
  ];
  const where = ['#pf-game [data-r="status"]', '#pf-game [data-r="stalls"]', '#pf-game [data-r="reveal"]', '#pf-game [data-r="stamps"]', '#pf-game [data-r="act"]', '#pf-game [data-r="act"]'];
  return arts.map((art, i) => ({ title: W[i][0], text: W[i][1], art, sel: where[i], up: '.hn-pane', page: `#how ~ ol > li:nth-child(${i + 1})` }));
}

/** The slides in a table's look ('' classic, 'desi' Dussehra Mela, 'bangla' ঠাকুর দেখা): same rules, that look's words. */
export const skinned = skin => build(skin === 'bangla' && wantsEnglish() ? '' : skin);
export const slides = build('');
