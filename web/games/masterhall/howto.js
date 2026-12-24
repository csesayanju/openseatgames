// Illustrated How to play slides for Masterhall (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Each look has its own titles and texts; the pictures
// use the board's own icons.
import { ROUNDS, QUICK_ROUNDS, TOP, SEATS, SQUEEZE, HIRE_COST, START_WORKERS, MIN_WORKERS, ORDERS } from './engine.js?v=my15j0yv';
import { skinOf } from './view.js?v=my15j0yv';
import { wantsEnglish } from '../reword.js?v=my15j0yv';

const row = (inner, gap = 8) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const ico = (g, c = 'currentColor') => `<svg class="ico" aria-hidden="true" style="width:28px;height:28px;fill:currentColor;color:${c}"><use href="#mh-i-${g}"/></svg>`;
const badge = (t, big = false) => `<span class="ht-badge${big ? ' big' : ''}">${t}</span>`;
const op = t => `<span class="ht-op">${t}</span>`;
const tok = (n, c = '#B23A2E') => `<span style="display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:${c};color:#fff;font-weight:800">${n}</span>`;

// Titles and texts per look, in the same order as the pictures.
const WORDS = {
  '': [
    ['Most points wins', `You run a craft house for ${ROUNDS} rounds, or ${QUICK_ROUNDS} in a quick game. Commissions, seats in the halls and a bonus at the end all give points.`],
    ['Send one worker', `On your turn, pick a worker and tap a workshop. Turns go round until everyone's workers are out. You start with ${START_WORKERS} apprentices.`],
    ['Every job teaches', 'The higher the skill, the more a job gives. And after every job that worker\'s skill goes up by 1.'],
    ['Then they retire', `After a job at skill ${TOP} a worker leaves as a master and joins a hall. The first seat gives ${SEATS[0]} points, later ones less. Each hall also helps you for the rest of the game.`],
    ['Squeeze in', `Workshop full? A worker more skilled than everyone inside can still go in, for <b>${SQUEEZE} coin</b>. It goes to the last player who went there.`],
    ['Finish commissions', 'Take a commission, collect what it needs, deliver it. 1 clay and 1 timber make a piece. The worker\'s skill is added to the points.'],
    ['Hire the next ones', `An apprentice costs ${HIRE_COST} coins less the skill of the worker you send. Down to fewer than ${MIN_WORKERS} workers? New ones join you for free.`],
  ],
  desi: [
    ['Sabse zyada points ki jeet', `Tum ek kaarigar ghar chalate ho, ${ROUNDS} round tak (quick game mein ${QUICK_ROUNDS}). Points farmaish se, gharane ki gaddi se aur end ke bonus se.`],
    ['Ek kaarigar bhejo', `Apni baari pe ek kaarigar chuno, phir ek jagah dabao. Baari ghoomti rehti hai jab tak sab kaam pe na lag jaayein. Shuru mein ${START_WORKERS} shagird.`],
    ['Har kaam se hunar', 'Jitna zyada hunar, utna zyada fayda. Aur har kaam ke baad us kaarigar ka hunar 1 badh jaata hai.'],
    ['Phir ustad ban jaate hain', `Hunar ${TOP} pe ek kaam, aur kaarigar ustad ban ke gharane mein chala jaata hai. Pehli gaddi ke ${SEATS[0]} points, baad wali ke kam. Gharane ka fayda poore game chalta hai.`],
    ['Jagah nahi? Ghus jao', `Andar walon se zyada hunar hai toh bhari jagah mein bhi ghus sakte ho, <b>${SQUEEZE} sikke</b> mein. Sikka usko, jo wahan sabse aakhir mein gaya.`],
    ['Farmaish poori karo', 'Farmaish lo, saamaan jodo, pahuncha do. 1 mitti aur 1 lakdi se 1 piece. Kaarigar ka hunar bhi points mein judta hai.'],
    ['Naye shagird rakho', `Kharcha ${HIRE_COST} sikke, usme se bhejne wale kaarigar ka hunar kam. ${MIN_WORKERS} se kam kaarigar bache toh naye muft mein aa jaate hain.`],
  ],
  bangla: [
    ['সবচেয়ে বেশি পয়েন্টের জিত', `একটা কুমোরঘর চালাও ${ROUNDS} রাউন্ড (ঝটপট খেলায় ${QUICK_ROUNDS})। পয়েন্ট আসে বায়না মিটিয়ে, দালানে গদি পেয়ে, আর শেষে বোনাসে।`],
    ['একজন কারিগর পাঠাও', `তোমার দানে একজন কারিগর বাছো, তারপর কাজের জায়গা ছোঁও। সবার সব কারিগর কাজে না যাওয়া পর্যন্ত দান ঘোরে। শুরুতে ${START_WORKERS}জন শাগরেদ।`],
    ['কাজেই হাতযশ', 'হাতযশ যত বেশি, কাজে লাভ তত বেশি। আর প্রতিটা কাজের পরে সেই কারিগরের হাতযশ 1 বাড়ে।'],
    ['তারপর ওস্তাদ', `হাতযশ ${TOP} নিয়ে একটা কাজ সারলেই কারিগর ওস্তাদ হয়ে দালানে চলে যায়। প্রথম গদিতে ${SEATS[0]} পয়েন্ট, পরেরগুলোয় কম। দালানের সুবিধে চলে বাকি খেলা জুড়ে।`],
    ['ঠেলে ঢোকো', `জায়গা নেই? ভেতরের সবার চেয়ে হাতযশ বেশি হলে তবু ঢোকা যায়, <b>${SQUEEZE} টাকায়</b>। টাকাটা পায় সেখানে যে শেষে গেছে।`],
    ['বায়না মেটাও', 'বায়না নাও, জিনিস জোগাড় করো, পৌঁছে দাও। 1 মাটি আর 1 কাঠে একটা মূর্তি। কারিগরের হাতযশও পয়েন্টে জোড়ে।'],
    ['নতুন শাগরেদ নাও', `খরচ ${HIRE_COST} টাকা, তার থেকে বাদ যাকে পাঠালে তার হাতযশ। ঘরে ${MIN_WORKERS}জনের কম থাকলে নতুন শাগরেদ আসে বিনা পয়সায়।`],
  ],
};
// Captions inside the pictures, per look.
const CAPS = {
  '': { win: 'rounds', up: 'one job, +1 skill', last: 'last job', seat: `first seat: ${SEATS[0]}`, in: 'inside', fee: `${SQUEEZE} coin` },
  desi: { win: 'round', up: 'ek kaam, hunar +1', last: 'aakhri kaam', seat: `pehli gaddi: ${SEATS[0]}`, in: 'andar', fee: `${SQUEEZE} sikka` },
  bangla: { win: 'রাউন্ড', up: 'একটা কাজ, হাতযশ +1', last: 'শেষ কাজ', seat: `প্রথম গদি: ${SEATS[0]}`, in: 'ভেতরে', fee: `${SQUEEZE} টাকা` },
};

function build(skin) {
  const look = skin === 'desi' || skin === 'bangla' ? skin : '';
  const S = skinOf(look), C = CAPS[look], W = WORDS[look], piece = look === 'bangla' ? 'doll' : 'p', gold = '#C98A1B';
  const o = Object.keys(ORDERS)[4], need = ORDERS[o];
  const arts = [
    row(`${ico('star', gold)}${badge(`${ROUNDS} ${C.win}`, true)}`),
    row(`${tok(1)}${op('→')}${['clay', 'wood', 'market'].map(k => col(ico(k), S.shop[k])).join('')}`, 14),
    row(`${col(row(`${tok(1)}${op('→')}${tok(2)}${op('→')}${tok(3)}${op('→')}${tok(4)}`), C.up)}`),
    row(`${col(tok(TOP), C.last)}${op('→')}${col(ico('makers', gold), C.seat)}`, 14),
    row(`${col(tok(2, '#24679A'), C.in)}${op('<')}${tok(3)}${op('+')}${badge(C.fee)}`, 12),
    row(`${ico('clay')}${op('+')}${ico('wood')}${op('=')}${ico(piece, gold)}${op('→')}${col(ico('deliver'), `${S.ord[o]}: ${need.points}`)}`),
    row(`${tok(3)}${op('→')}${ico('hire')}${badge(`${HIRE_COST} − 3 = ${HIRE_COST - 3}`)}`),
  ];
  const where = ['#pf-game [data-r="status"]', '#pf-game [data-r="house"]', '#pf-game [data-r="house"]', '#pf-game [data-r="halls"]', '#pf-game [data-r="shops"]', '#pf-game [data-r="board"]', '#pf-game [data-r="shops"]'];
  return arts.map((art, i) => ({ title: W[i][0], text: W[i][1], art, sel: where[i], up: '.mh-pane', page: `#how ~ ol > li:nth-child(${i + 1})` }));
}

/** The slides in a table's look ('' classic, 'desi' Ustad, 'bangla' কুমারটুলি): same rules, that look's words. */
export const skinned = skin => build(skin === 'bangla' && wantsEnglish() ? '' : skin);
export const slides = build('');
