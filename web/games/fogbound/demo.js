// Fogbound's "Watch a round" (played by web/demo.js on the real board, through the real engine), as the smuggler: land cargo, slip away, get heard, run.
import { setup, DROPS_TO_WIN, NIGHT_LENGTH, SAIL, FAST_SAILS } from './engine.js?v=my8zxf3m';
import { seeded, others, NAMES } from '../demokit.js?v=my8zxf3m';

const SAY = {
  '': {
    role: `One smuggler against the patrol. Tonight that is you: land ${DROPS_TO_WIN} cargoes at harbours before dawn.`,
    drop: `Sail up to ${SAIL} lanes. A harbour with an anchor is close: land your first cargo there.`,
    seen: 'Now everyone knows where you were. The patrol boats turn towards you.',
    fog: 'So slip away. The others see only fog, on every island where you could be.',
    heard: n => `${n} hears oars! A boat one lane from you knows you are near, but not on which side.`,
    fast: `Time to run. ${FAST_SAILS} times a night you may sail ${SAIL + 1} lanes, but never past a boat.`,
    lose: `A boat reaches your island, or dawn comes after ${NIGHT_LENGTH} sails: the patrol wins.`,
    other: 'Next game you may be in the patrol. Then you hunt together, and the fog is your best clue.',
  },
  desi: {
    role: `Ek smuggler, baaki sab Coast Guard. Aaj raat smuggler tum ho: subah se pehle ${DROPS_TO_WIN} baar maal utaaro.`,
    drop: `${SAIL} raaste tak jao. Langar wala bandargaah paas hi hai, pehla maal wahin utaaro.`,
    seen: 'Ab sabko pata hai tum kahan the. Boats tumhari taraf mud gayi.',
    fog: 'Toh chupke se nikal jao. Baaki logon ko sirf kohra dikhta hai, jahan jahan tum ho sakte ho.',
    heard: n => `${n} ko chappu ki awaaz aayi! Ek raasta door ki boat jaan jaati hai ki tum paas ho, par kidhar, yeh nahi.`,
    fast: `Ab bhaago. Raat mein ${FAST_SAILS} baar ${SAIL + 1} raaste ja sakte ho, par kisi boat ke paar nahi.`,
    lose: `Boat tumhare island pe aa gayi, ya ${NIGHT_LENGTH} chaal mein subah ho gayi, toh Coast Guard ki jeet.`,
    other: 'Agle game mein shayad tum Coast Guard mein ho. Tab sab milke dhoondho, kohra hi suraag hai.',
  },
  bangla: {
    role: `একজন চোরাকারবারি, বাকিরা টহলে। আজ রাতে চোরাকারবারি তুমি: ভোরের আগে ${DROPS_TO_WIN} বার মাল নামাও।`,
    drop: `${SAIL} পথ পর্যন্ত যেতে পারো। কাছেই নোঙর আঁকা ঘাট, প্রথম মাল নামাও সেখানে।`,
    seen: 'এবার সবাই জানে তুমি কোথায় ছিলে। টহলের নৌকো তোমার দিকে ঘুরল।',
    fog: 'তাই চুপিচুপি সরে পড়ো। বাকিরা দেখে শুধু কুয়াশা, যেখানে যেখানে তুমি থাকতে পারো।',
    heard: n => `${n} বৈঠার শব্দ পেল! এক পথ দূরের নৌকো টের পায় তুমি কাছেই, কিন্তু কোন দিকে তা নয়।`,
    fast: `এবার পালাও। রাতে ${FAST_SAILS} বার ${SAIL + 1} পথ যাওয়া যায়, তবে নৌকো পেরিয়ে নয়।`,
    lose: `নৌকো তোমার দ্বীপে পৌঁছলে, বা ${NIGHT_LENGTH} চালে ভোর হয়ে গেলে, জিত টহলের।`,
    other: 'পরের খেলায় হয়তো তুমি টহলে। তখন সবাই মিলে খোঁজো, কুয়াশাই তোমার সূত্র।',
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], [a] = NAMES[look] || NAMES[''], s = setup([{ side: 'smuggler' }, {}, {}], seeded());
  s.smuggler.at = 12; s.smuggler.path = [12]; // Asha has boats 1 and 3, Bilal 2 and 4
  const map = '[data-r="map"]', sail = (to, fast) => ({ taps: [...(fast ? ['[data-a="fast"]'] : []), `[data-node="${to}"]`, '[data-a="sail"]'], see: map }), go = (seat, ...to) => [seat, { k: 'patrol', to }, 900];
  return { state: s, steps: [
    { say: T.role, look: map, mark: '.fb-smug' },
    { say: T.drop, look: map, ...sail(6), sends: [{ k: 'sail', to: 6, fast: false, drop: true }], rest: 1100 },
    { say: T.seen, look: map, then: others(go(1, 10, 17), go(2, 16, 23)) },
    { say: T.fog, look: map, ...sail(5), sends: [{ k: 'sail', to: 5, fast: false, drop: false }], then: others(go(1, 11, 17)) },
    { say: T.heard(a), look: map, mark: '.fb-heard', then: others(go(2, 16, 23)) },
    { say: T.fast, look: map, ...sail(9, true), sends: [{ k: 'sail', to: 9, fast: true, drop: false }], rest: 1100 },
    { say: T.lose, look: '[data-r="night"]' },
    { say: T.other, look: map },
  ] };
}
