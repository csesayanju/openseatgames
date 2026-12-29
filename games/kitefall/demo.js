// Kitefall's "Watch a round" (played by web/demo.js on the real board, through the real engine): a round of two tricks.
import { setup, EXACT_BASE, PER_TRICK, MISS, HANDS, valueOf } from './engine.js?v=my8zxf3m';
import { skinOf } from './view.js?v=my8zxf3m';
import { seeded, others, NAMES, ta } from '../demokit.js?v=my8zxf3m';

const SAY = {
  '': {
    gust: c => `This round the wind is with ${c}: those kites beat every other colour.`,
    bid: c => `First bid in secret: exactly how many tricks will you win? You hold one high ${c}. Say 1.`,
    lead: 'Now all the bids are open. You go first: send up your low kite.',
    took: (n, c, v) => `Everyone follows your colour if they can. The highest wins: ${n}, with ${c} ${v}.`,
    ride: (c, g) => `${c} was led and you have none, so play what you like. Ride the wind with your ${g}!`,
    hit: (b, p) => `Bid ${b}, won ${b}: exactly right! ${EXACT_BASE} + ${PER_TRICK} for each trick = ${p} points.`,
    miss: `Win more or fewer than you bid, and you lose ${MISS} for each one you were off.`,
    end: `The next round has a card more. After ${HANDS.length} rounds, most points wins.`,
  },
  desi: {
    gust: c => `Is round hawa ${c} ke saath hai: is rang ki patang baaki sab ko kaat deti hai.`,
    bid: c => `Pehle chupke se boli: theek kitne pech jeetoge? Tumhare paas ek badi ${c} patang hai. 1 bolo.`,
    lead: 'Sabki boli khul gayi. Shuru tum karo: apni chhoti patang udao.',
    took: (n, c, v) => `Wahi rang haath mein ho toh dena padta hai. Sabse badi patang ${n} ki: ${c} ${v}.`,
    ride: (c, g) => `Ab ${c} chala hai, aur woh tumhare paas hai hi nahi. Toh ${g} udao, hawa tumhare saath!`,
    hit: (b, p) => `Boli ${b}, jeete ${b}: bilkul theek! ${EXACT_BASE} + har pech ke ${PER_TRICK} = ${p} points.`,
    miss: `Boli se zyada ya kam jeete toh jitna farak, har ek pe ${MISS} points kat.`,
    end: `Agle round mein ek patta zyada. ${HANDS.length} round ke baad jiske sabse zyada points, jeet uski.`,
  },
  bangla: {
    gust: c => `এই রাউন্ডে হাওয়া ${c} ঘুড়ির দিকে: বাকি সব রংকে সে কেটে দেয়।`,
    bid: c => `আগে গোপনে ডাক: ঠিক কটা প্যাঁচ জিতবে? হাতে একটা বড় ${c} ঘুড়ি আছে। 1 ডাকো।`,
    lead: 'সবার ডাক খুলে গেছে। শুরু তোমার: ছোট ঘুড়িটা ওড়াও।',
    took: (n, c, v) => `হাতে সেই রং থাকলে সেটাই দিতে হয়। সবচেয়ে বড়টা জেতে: ${n}, ${c} ${v}।`,
    ride: (c, g) => `এবার ${c} চলেছে, তোমার হাতে সেটা নেই। তাহলে ${g} ওড়াও, হাওয়া তোমার দিকে!`,
    hit: (b, p) => `ডাক ${b}, জিত ${b}: একদম ঠিক! ${EXACT_BASE} + প্যাঁচ পিছু ${PER_TRICK} = ${p} পয়েন্ট।`,
    miss: `ডাকের চেয়ে বেশি বা কম জিতলে, যতগুলোর হেরফের, প্রতিটায় ${MISS} পয়েন্ট কাটা।`,
    end: `পরের রাউন্ডে একটা তাস বেশি। ${ta(HANDS.length)} রাউন্ডের শেষে যার পয়েন্ট বেশি, জিত তার।`,
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], C = skinOf(look).cn, who = (NAMES[look] || NAMES[''])[0];
  const state = setup([{}, {}, {}], seeded()), hands = [['r8', 'b2'], ['b9', 'g5'], ['b4', 'y10']];
  state.first = state.dealer = 2; state.turn = state.leader = 0; state.gust = 'r3'; state.players.forEach((p, i) => { p.hand = hands[i]; });
  state.log = [];
  const sky = '.kf-sky', play = c => ({ taps: [`.kf-hcard[data-card="${c}"]`, '[data-a="play"]'], sends: [{ k: 'play', card: c }] }), put = (i, card) => [i, { k: 'play', card }, 900];
  return { state, steps: [
    { say: T.gust(C.r), look: sky, mark: '[data-r="gust"]' },
    { say: T.bid(C.r), look: '[data-r="bid"]', taps: ['[data-bid="1"]', '[data-a="bid"]'], sends: [{ k: 'bid', n: 1 }], then: others([1, { k: 'bid', n: 1 }, 400], [2, { k: 'bid', n: 1 }, 400]) },
    { say: T.lead, look: '[data-r="hand"]', ...play('b2'), see: sky, then: others(put(1, 'b9'), put(2, 'b4')) },
    { say: s => T.took(who, C.b, valueOf(s.lastTrick.cards[1].c)), look: sky, mark: '.kf-play.won', then: others(put(1, 'g5'), put(2, 'y10')) },
    { say: T.ride(C.g, `${C.r} 8`), look: '[data-r="hand"]', ...play('r8'), see: sky, rest: 1800 },
    { say: s => T.hit(s.players[0].history[0].won, s.players[0].history[0].pts), look: '[data-r="scores"]', mark: '[data-r="scores"] .hit' },
    { say: T.miss, look: '[data-r="scores"]' },
    { say: T.end, look: '[data-r="hand"]' },
  ] };
}
