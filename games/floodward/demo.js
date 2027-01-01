// Floodward's "Watch a round" (played by web/demo.js on the real board, through the real engine): one tide.
import { setup, KEEP, VILLAGES, TIDES } from './engine.js?v=myctotmw';
import { seeded, others, NAMES, ta } from '../demokit.js?v=myctotmw';

const SAY = {
  '': {
    open: 'You are all one team. The river is rising at two villages, and each one needs a kind of help.',
    need: n => `This one needs ${n} sandbags in all. You hold a 3, but you may not tell anyone!`,
    lamp: 'So light a lamp there. A high flame means you hold a 3 or a 4 of that kind.',
    see: n => `Everyone lit theirs. ${n} has some sandbags too, only a few. Together that could be enough.`,
    send: 'Now everyone sends one card, in secret. Send your sandbags.',
    held: (a, b) => `${a} came and ${b} were needed: the village holds!`,
    lost: s => `The other village got too little. It floods for good, and the missing ${s} spills on downstream.`,
    end: `Keep ${KEEP} of the ${VILLAGES} villages dry for ${TIDES} tides, and you all win together.`,
  },
  desi: {
    open: 'Tum sab ek toli ho. Do gaon mein paani chadh raha hai, aur har gaon ko ek cheez chahiye.',
    need: n => `Yahan kul ${n} bori chahiye. Tumhare paas 3 ki bori hai, par yeh bolna mana hai!`,
    lamp: 'Toh wahan laltain jalao. Tez lau matlab us cheez ka 3 ya 4 haath mein hai.',
    see: n => `Sabki laltain jal gayi. ${n} ke paas bhi thodi bori hai. Milke kaam ban sakta hai.`,
    send: 'Ab sab chupke se ek-ek patta bhejte hain. Tum bori bhejo.',
    held: (a, b) => `${a} pahunchi, ${b} chahiye thi: gaon bach gaya!`,
    lost: s => `Doosre gaon tak madad kam pahunchi. Woh hamesha ke liye dooba, aur bacha ${s} paani neeche ke gaon pe.`,
    end: `${VILLAGES} mein se ${KEEP} gaon ${TIDES} lehar tak sookhe rakho, toh sab saath jeetoge.`,
  },
  bangla: {
    open: 'তোমরা সবাই এক দল। দুটো গ্রামে জল উঠছে, দুটোরই আলাদা সাহায্য চাই।',
    need: n => `এখানে মোট ${ta(n)} বস্তা চাই। তোমার হাতে 3-এর বস্তা আছে, কিন্তু মুখে বলা মানা!`,
    lamp: 'তাই সেখানে হ্যারিকেন জ্বালাও। উঁচু শিখা মানে সেই জিনিসের 3 বা 4 তোমার হাতে আছে।',
    see: n => `সবার হ্যারিকেন জ্বলেছে। ${n}ও অল্প বস্তা আছে বলছে। দুজনে মিলে হয়ে যেতে পারে।`,
    send: 'এবার সবাই চুপিচুপি একটা করে তাস পাঠায়। তুমি বস্তা পাঠাও।',
    held: (a, b) => `দরকার ছিল ${b}, পৌঁছোল ${a}: গ্রাম বেঁচে গেল!`,
    lost: s => `অন্য গ্রামে সাহায্য কম পড়ল। সেটা চিরকালের মতো ডুবল, আর বাকি ${s} জল গড়াবে ভাটির গ্রামে।`,
    end: `${VILLAGES} গ্রামের ${ta(KEEP)} শুকনো রাখো ${ta(TIDES)} জোয়ার পর্যন্ত, তাহলে সবাই একসঙ্গে জিতবে।`,
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], who = (NAMES[look] || NAMES[''])[0], state = setup([{}, {}, {}], seeded());
  const hands = [['s3', 'g1', 'm2'], ['s2', 'm4', 'g1'], ['b2', 'g3', 'm1']], size = state.hands[0].length;
  state.hands = hands.map((h, i) => [...h, ...['m1', 'g2', 'b1', 's1'].slice(i)].slice(0, size));
  state.threats = [{ v: 2, kind: 'sand', need: 5, spill: false }, { v: 5, kind: 'boat', need: 4, spill: false }];
  state.log = [];
  const river = '[data-r="river"]', at = (n, more = '') => `.fw-villages > li:nth-child(${n + 1})${more}`, res = v => s => s.shown.results.find(r => r.v === v);
  return { state, together: true, steps: [
    { say: T.open, look: river, mark: '.fw-v.risk' },
    { say: T.need(5), look: at(2), mark: at(2, ' .fw-threat') },
    { say: T.lamp, look: '[data-r="hand"]', taps: ['.fw-card[data-card="s3"]', '[data-to="2"]', '[data-a="light"]'], sends: [{ k: 'lamp', v: 2, kind: 'sand', high: true }], see: river,
      then: others([1, { k: 'lamp', v: 2, kind: 'sand', high: false }, 350], [2, { k: 'lamp', v: 5, kind: 'boat', high: false }, 350]) },
    { say: T.see(who), look: at(2), mark: '.fw-lamps' },
    { say: T.send, look: '[data-r="hand"]', taps: ['[data-a="send"]'], sends: [{ k: 'send', c: 's3', v: 2 }], see: river,
      then: others([1, { k: 'send', c: 's2', v: 2 }, 350], [2, { k: 'send', c: 'b2', v: 5 }, 350]) },
    { say: s => T.held(res(2)(s).total, res(2)(s).need), look: at(2), mark: at(2, ' .fw-res') },
    { say: s => T.lost(res(5)(s).spill), look: at(5), mark: at(5) },
    { say: T.end, look: '[data-r="status"]', mark: '.fw-meter' },
  ] };
}
