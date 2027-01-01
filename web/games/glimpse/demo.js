// Glimpse's "Watch a round" (played by web/demo.js on the real board, through the real engine): one trunk, two calls.
import { setup, COINS, FEE, valueOf } from './engine.js?v=myctotmw';
import { seeded, others, NAMES } from '../demokit.js?v=myctotmw';

const SAY = {
  '': {
    open: v => `Four things in a locked trunk. You peeked at just one of them: a ruby ring worth ${v}!`,
    first: 'Everyone bids in secret, then all the bids open together. Show some interest: 6.',
    calls: (n, b) => `${n} said ${b}. Did ${n} see something good too, or is it a bluff?`,
    last: 'One last secret bid, never lower than your first. The highest gets the trunk. Go to 9!',
    won: 'It is yours! Now everyone sees what was inside.',
    sum: (p, v) => `You paid ${p}, and the things in it are worth ${v}. The cursed mirror takes points away.`,
    fee: n => `${n} made the highest first call but didn't get the trunk: ${FEE} coin for the trouble. So bluffing can pay.`,
    end: `Coins you keep count too, and matching things earn more together. Best total after the last trunk wins.`,
  },
  desi: {
    open: v => `Band peti mein chaar cheezein. Tumne sirf ek pe nazar daali hai: Nawabi angoothi, ${v} ki!`,
    first: 'Sab chupke se boli lagate hain, phir saari boliyan ek saath khulti hain. Thoda interest dikhao: 6.',
    calls: (n, b) => `${n} ki boli ${b}. Kuch achha dekha hai, ya bluff hai?`,
    last: 'Ab aakhri chupi boli, pehli se kam nahi. Sabse oonchi boli peti le jaati hai. 9 lagao!',
    won: 'Peti tumhari! Ab sabko dikhega andar kya tha.',
    sum: (p, v) => `Diye ${p}, aur maal nikla ${v} ka. Panauti ne points kaat liye.`,
    fee: n => `Pehli boli sabse oonchi ${n} ki thi, par peti nahi mili: ${FEE} sikka dalaali. Yaani bluff ka bhi faayda hai.`,
    end: 'Bache sikke bhi ginte hain, aur ek jaisi cheezein saath mein zyada ki. Aakhri peti ke baad sabse zyada score jeeta.',
  },
  bangla: {
    open: v => `বন্ধ তোরঙ্গে চারটে জিনিস। তুমি উঁকি দিয়েছ মোটে একটায়: চুনির আংটি, দাম ${v}!`,
    first: 'সবাই লুকিয়ে ডাকে, তারপর সব ডাক একসঙ্গে খোলে। একটু আগ্রহ দেখাও: 6।',
    calls: (n, b) => `${n} ডেকেছে ${b}। ভালো কিছু দেখেছে, নাকি ধাপ্পা?`,
    last: 'এবার শেষ ডাক, আগেরটার চেয়ে কম নয়। সবচেয়ে বড় ডাক যার, তোরঙ্গ তার। 9 ডাকো!',
    won: 'তোরঙ্গ তোমার! ভেতরে কী ছিল, এবার সবাই দেখবে।',
    sum: (p, v) => `দিলে ${p}, জিনিসের দাম ${v}। অপয়া আয়নাটা খানিক পয়েন্ট কেটে নিল।`,
    fee: n => `সবচেয়ে বড় প্রথম ডাক ছিল ${n}র, তবু তোরঙ্গ জোটেনি: দালালি ${FEE} টাকা। ধাপ্পাতেও লাভ আছে!`,
    end: 'হাতের টাকাও গোনা হয়, আর একরকম জিনিস একসঙ্গে বেশি দামি। শেষ তোরঙ্গের পরে যার মোট বেশি, জিত তার।',
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], who = (NAMES[look] || NAMES[''])[0];
  const state = setup([{}, {}, {}, {}], seeded(), {});
  state.trunks[0] = { items: ['g9', 'c3', 'x5', 'l4'], seen: [0, 1, 2, 3], open: false }; state.gavel = 0; state.coins.fill(COINS);
  const bid = n => ({ taps: [`[data-bid="${n}"]`, '[data-a="send"]'], sends: [{ bid: n }] }), all = (...b) => others(...b.map((n, i) => [i + 1, { bid: n }, 300]));
  const sold = s => s.log.find(e => e.k === 'sold');
  return { state, together: true, steps: [
    { say: T.open(valueOf('g9')), look: '[data-r="trunk"]', mark: '[data-r="trunk"]' },
    { say: T.first, look: '[data-r="act"]', ...bid(6), see: '[data-r="bids"]', then: all(8, 0, 3) },
    { say: s => T.calls(who, s.first[1]), look: '[data-r="bids"]', mark: '.gl-call1.top' },
    { say: T.last, look: '[data-r="act"]', ...bid(9), then: all(8, 0, 4) },
    { say: T.won, look: '[data-r="last"]', mark: '.gl-open' },
    { say: s => T.sum(sold(s).price, sold(s).value), look: '[data-r="last"]', mark: '.gl-res' },
    { say: T.fee(who), look: '.gl-tab', mark: '.gl-tab tbody tr:nth-child(2)' },
    { say: T.end, look: '[data-r="players"]', mark: '[data-seat="0"]' },
  ] };
}
