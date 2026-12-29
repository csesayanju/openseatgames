// Footlight's "Watch a round" (played by web/demo.js on the real board, through the real engine): play the hand, drive, stage, hire.
import { setup, SHOWS, CARDS, HAND, FAME_GOAL, REWARD_COIN, TOWNS } from './engine.js?v=my8gij7c';
import { DESI } from './desi.js?v=my8gij7c';
import { BANGLA } from './bangla.js?v=my8gij7c';
import { swapper } from '../reword.js?v=my8gij7c';
import { seeded, others } from '../demokit.js?v=my8gij7c';

const SAY = {
  '': {
    road: 'You lead a small theatre troupe. Every town on the circuit waits for a play. Stage it and win fame.',
    hand: `Each turn you hold ${HAND} cards: your company. Play them all to add up their talent and coins.`,
    need: (t, a, b) => `The play in ${t} needs 1 ${a} and 1 ${b}. You have both, and the first town is a free drive.`,
    stage: n => `You are in town and have what it takes. Stage ${n}!`,
    fame: (f, c) => `${f} fame, and a reward of ${c} coins. A new play goes up in that town.`,
    hire: (n, c) => `Spend your coins on someone better. The ${n} costs ${c} and joins your discard pile.`,
    end: `End your turn, and draw ${HAND} new cards. Those you hired turn up in later hands, so your troupe keeps growing.`,
    win: `When someone has ${FAME_GOAL} fame or the plays run out, the round is played out. Most fame wins.`,
  },
  desi: {
    road: 'Tum ek nautanki company ke maalik ho. Raaste ke har sheher mein ek natak baaki hai. Karo aur naam kamao.',
    hand: `Har baari haath mein ${HAND} patte: yahi tumhari company. Sab chalo, unka hunar aur paisa judta jaayega.`,
    need: (t, a, b) => `${t} ke natak ko 1 ${a} aur 1 ${b} chahiye. Dono hain, aur pehla sheher muft.`,
    stage: n => `Sheher pahunch gaye, kalakaar bhi taiyaar. ${n} shuru karo!`,
    fame: (f, c) => `Naam ${f} badha, inaam mein ${c} sikke. Us sheher mein ab naya natak lagega.`,
    hire: (n, c) => `Paise se behtar kalakaar lo. ${n} ka daam ${c}. Woh pehle chale hue patton ki gaddi mein jaata hai.`,
    end: `Baari khatam karo, ${HAND} naye patte lo. Naye kalakaar aage haath mein aate hain, company badhti jaati hai.`,
    win: `Kisi ka naam ${FAME_GOAL} pahunche ya natak khatam ho jaayein, toh round poora karke game khatam. Sabse zyada naam, jeet uski.`,
  },
  bangla: {
    road: 'তুমি এক যাত্রাদলের অধিকারী। পথের প্রতিটা শহরে একটা পালা অপেক্ষায়। নামিয়ে খ্যাতি কুড়োও।',
    hand: `প্রতি দানে হাতে ${HAND}টা তাস, ওরাই তোমার দল। সবাইকে নামাও, ওদের গুণ আর টাকা যোগ হবে।`,
    need: (t, a, b) => `${t}ের পালায় চাই 1 ${a} আর 1 ${b}। দুটোই আছে, আর এক শহর যেতে খরচ নেই।`,
    stage: n => `শহরে পৌঁছেছ, দলও তৈরি। নামাও ${n}!`,
    fame: (f, c) => `খ্যাতি বাড়ল ${f}, পুরস্কার ${c} টাকা। ওই শহরে এবার নতুন পালা উঠল।`,
    hire: (n, c) => `টাকা দিয়ে আরও ভালো শিল্পী নাও। ${n}, দাম ${c}। আগে যায় বাতিলের গাদায়।`,
    end: `দান শেষ করো, ${HAND}টা নতুন তাস তোলো। নতুন শিল্পীরা পরে হাতে আসে, দল জোরদার হয়।`,
    win: `কারও খ্যাতি ${FAME_GOAL} হলে বা পালা ফুরোলে সেই রাউন্ডেই শেষ। খ্যাতি বেশি যার, জিত তার।`,
  },
};
const PLAY = 's1', STAR = 'tragedian#0'; // Black-Eyed Susan: 1 drama, 1 music, 2 coins

export function script(look) {
  const T = SAY[look] || SAY[''], to = look === 'desi' ? swapper(DESI) : look === 'bangla' ? swapper(BANGLA) : x => x;
  const s = setup([{}, {}, {}], seeded()), me = s.players[0], old = s.towns[1];
  if (old !== PLAY) { const i = s.towns.indexOf(PLAY), j = s.showDeck.indexOf(PLAY); if (i >= 0) s.towns[i] = old; else s.showDeck[j] = old; s.towns[1] = PLAY; }
  if (!s.market.includes(STAR)) { s.troupe[s.troupe.indexOf(STAR)] = s.market[0]; s.market[0] = STAR; }
  const company = [...me.hand, ...me.deck], hand = ['actor#p00', 'fiddler#p00', 'hopeful#p00', 'actor#p01', 'hopeful#p01'];
  me.hand = hand; me.deck = company.filter(c => !hand.includes(c)); s.log = [];
  const status = '[data-r="status"]', map = '.fl-mapbox', town = '[data-town="1"]', turn = seat => [[seat, { k: 'playall' }, 700], [seat, { k: 'end' }, 700]];
  const place = to(TOWNS[1]);
  return { state: s, steps: [
    { say: T.road, look: map },
    { say: T.hand, look: '[data-r="mine"]', taps: ['[data-a="playall"]'], sends: [{ k: 'playall' }], see: status, rest: 1200 },
    { say: T.need(place, to('Drama').toLowerCase(), to('Music').toLowerCase()), look: map, taps: [town, '[data-s="move"]'], sends: [{ k: 'move', to: 1 }], see: map, rest: 1300 },
    { say: T.stage(to(SHOWS[PLAY].name)), look: status, taps: ['[data-a="stage"]'], sends: [{ k: 'stage' }], see: map, rest: 1200 },
    { say: T.fame(SHOWS[PLAY].fame, REWARD_COIN), look: '[data-seat="0"]', mark: '[data-seat="0"] .fl-plf' },
    { say: T.hire(to(CARDS.tragedian.name), CARDS.tragedian.cost), look: '[data-r="market"]', taps: [`[data-card="${STAR}"]`, '[data-s="buy"]'], sends: [{ k: 'buy', id: STAR }], rest: 900 },
    { say: T.end, look: status, taps: ['[data-a="end"]'], sends: [{ k: 'end' }], see: '[data-r="mine"]', then: others(...turn(1), ...turn(2)) },
    { say: T.win, look: '[data-r="players"]' },
  ] };
}
