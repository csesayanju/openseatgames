// Hopnight's "Watch a round" (played by web/demo.js on the real board, through the real engine). Every number in the text comes from the state.
import { setup, LONE, FIRST } from './engine.js?v=mycy11ya';
import { skinOf } from './view.js?v=mycy11ya';

const SAY = {
  '': {
    open: 'Four stalls are open this hour. The number on each is what it pays.',
    pick: 'You pick one in secret. Everyone else picks at the same time.',
    alone: (v, n) => `Nobody else came! You get all ${v}, +${LONE} for being alone and +${FIRST} for a first visit: ${n} points.`,
    crowd: (stall, v, k, each) => `The other ${k} all went to ${stall}. Its ${v} points were split: only ${each} each.`,
    sign: stall => `Next hour. Put up a sign: "heading to ${stall}". Everyone sees it…`,
    bluff: '…and it can be a bluff. Go somewhere else!',
    short: "Once a game, take the shortcut: you pick after everyone else's picks are shown.",
    late: 'Now you can see who went where. Take the empty stall.',
    win: 'Most points when the fair closes wins. Go where the crowd isn’t!',
  },
  desi: {
    open: 'Is ghante chaar stall khule hain. Jo number likha hai, stall utne points deta hai.',
    pick: 'Tum chupke se ek chunte ho. Baaki sab bhi usi waqt chunte hain.',
    alone: (v, n) => `Wahan aur koi nahi aaya! Poore ${v} tumhare, akele pahunche toh +${LONE}, pehli baar gaye toh +${FIRST}: kul ${n} points.`,
    crowd: (stall, v, k, each) => `Baaki ${k} log ${stall} pahunch gaye. ${v} points bant gaye: sabko sirf ${each}.`,
    sign: stall => `Agla ghanta. Group pe message daalo: "${stall} chalo!" Sab dekhenge…`,
    bluff: '…aur yeh jhooth bhi ho sakta hai. Tum kahin aur nikal lo!',
    short: 'Poore game mein ek baar shortcut lo: sabke stop dikhne ke baad chuno.',
    late: 'Ab dikh raha hai kaun kahan gaya. Khaali stall pakdo.',
    win: 'Mela band hone tak sabse zyada points, uski jeet. Jahan bheed nahi, wahan jao!',
  },
  bangla: {
    open: 'এই ঘণ্টায় চারটে প্যান্ডেল খোলা। গায়ে যে সংখ্যা, সেটাই তার পয়েন্ট।',
    pick: 'তুমি লুকিয়ে একটা বাছো। বাকিরাও ঠিক তখনই বাছে।',
    alone: (v, n) => `আর কেউ আসেনি! পুরো ${v} তোমার, একা বলে +${LONE}, প্রথম দর্শনে +${FIRST}: মোট ${n} পয়েন্ট।`,
    crowd: (stall, v, k, each) => `বাকি ${k} জনেরই বাছাই ${stall}। ${v} পয়েন্ট ভাগ হয়ে গেল: মাথাপিছু মোটে ${each}।`,
    sign: stall => `পরের ঘণ্টা। খবর দাও: "চললাম ${stall}!" সবাই দেখবে…`,
    bluff: '…আর সেটা ধাপ্পাও হতে পারে। তুমি চলো অন্য কোথাও!',
    short: 'গোটা খেলায় একবার চোরাগলি ধরো: সবার বাছাই দেখে তারপর বাছবে।',
    late: 'কে কোথায় গেছে, এবার দেখা যাচ্ছে। ফাঁকা প্যান্ডেলটা ধরো।',
    win: 'রাত ফুরোলে যার পয়েন্ট বেশি, জিত তার। ভিড় যেখানে নেই, সেখানেই চলো!',
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], S = skinOf(look);
  let n = 7; const state = setup([{}, {}, {}, {}], () => (n = (n * 16807) % 2147483647) / 2147483647);
  state.night[0] = { open: [0, 2, 3, 5], val: { 0: 9, 2: 12, 3: 6, 5: 8 } };
  state.night[1] = { open: [1, 2, 3, 5], val: { 1: 10, 2: 7, 3: 9, 5: 12 } };
  state.night[2] = { open: [0, 2, 4, 5], val: { 0: 8, 2: 9, 4: 11, 5: 6 } };
  const others = (...ps) => async (s, k) => { for (let i = 0; i < ps.length; i++) { await k.wait(260); if (k.dead()) return; k.move(i + 1, { k: 'pick', n: ps[i] }); } await k.wait(2000); };
  const map = '.hn-mapbox', last = s => s.history[s.history.length - 1];
  return { state, together: true, steps: [
    { say: T.open, look: map, mark: '.hn-stall .hn-spts' },
    { say: T.pick, look: map, taps: ['.hn-stall[data-n="0"]'], then: others(2, 2, 2) },
    { say: s => T.alone(last(s).val[0], s.shown.gain[0].pts), look: '[data-r="reveal"]', mark: '.hn-reveal li:nth-child(1)' },
    { say: s => T.crowd(S.stall[2], last(s).val[2], s.shown.crowd[2], Math.floor(last(s).val[2] / s.shown.crowd[2])), look: '[data-r="reveal"]', mark: '.hn-reveal li:nth-child(2)' },
    { say: T.sign(S.stall[5]), look: '[data-r="act"]', taps: ['[data-a="sign"]', '.hn-stall[data-n="5"]'], rest: 900 },
    { say: T.bluff, look: map, taps: ['.hn-stall[data-n="1"]'], then: others(3, 2, 3) },
    { say: T.short, look: '[data-r="act"]', taps: ['[data-a="shortcut"]'], then: others(0, 2, 0) },
    { say: T.late, look: map, taps: ['.hn-stall[data-n="4"]'], rest: 2000 },
    { say: T.win, look: '[data-r="status"]' },
  ] };
}
