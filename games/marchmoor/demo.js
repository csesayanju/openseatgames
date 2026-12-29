// Marchmoor's "Watch a round" (played by web/demo.js on the real board, through the real engine): place troops, take a region, complete a province, trade a set of cards.
import { setup, income, FOLK, LAND, MIXED, SAME, PER_TROOP } from './engine.js?v=my8gij7c';
import { skinOf } from './view.js?v=my8gij7c';
import { seeded, others } from '../demokit.js?v=my8gij7c';

const SAY = {
  '': {
    map: 'Hold as much of the moor as you can. Every turn, your regions bring you points.',
    place: r => `First, new troops: 1 for every ${PER_TROOP} regions, and at least 3. Put them on ${r}, next to a neighbour.`,
    fight: r => `Now attack ${r}: 7 troops against 2. The highest dice are compared, and the lower one loses a troop. Ties defend.`,
    follow: (r, p) => `${r} is yours, and so is all of ${p}! March more troops in, so that it is well guarded.`,
    end: 'You may attack again, or stop. You took a region, so ending your turn brings a card.',
    points: (n, p) => `Your turn again, and ${n} points: 1 for each region, plus the extra for holding all of ${p}.`,
    set: `Your three cards are all different: trade them for ${MIXED} more troops. Three alike bring ${SAME}.`,
    last: 'Nobody is ever out: a player with no land comes back next turn. The most points after the last round win.',
  },
  desi: {
    map: 'Pathaar ka jitna hissa ho sake, apne naam karo. Har baari tumhare ilaake tumhe points dete hain.',
    place: r => `Pehle naye saathi: har ${PER_TROOP} ilaakon pe 1, kam se kam 3. Inhe ${r} mein utaaro, padosi ke bagal mein.`,
    fight: r => `Ab ${r} pe dhaava: 7 saathi, saamne 2. Bade se bada paasa milta hai, chhote wale ka saathi gaya. Barabari pe bachaane wala jeeta.`,
    follow: (r, p) => `${r} tumhara, aur poora ${p} bhi! Aur saathi andar bhejo, taaki pakad mazboot rahe.`,
    end: 'Chaaho toh aur dhaava karo, ya ruk jao. Ek ilaaka jeeta hai, toh baari khatam karte hi ek card.',
    points: (n, p) => `Phir tumhari baari, aur ${n} points: har ilaake ka 1, aur poore ${p} ka extra.`,
    set: `Teeno card alag hain: inhe do aur ${MIXED} saathi lo. Teen ek jaise hon toh ${SAME}.`,
    last: 'Koi baahar nahi hota: zameen khatam ho toh agli baari mein wapsi. Aakhri round ke baad sabse zyada points wale ki jeet.',
  },
  bangla: {
    map: 'তেপান্তরের যতটা পারো দখলে রাখো। প্রতি দানে তোমার এলাকাগুলো তোমাকে পয়েন্ট দেয়।',
    place: r => `আগে নতুন সেপাই: প্রতি ${PER_TROOP}টে এলাকায় 1 জন, অন্তত 3 জন। এদের নামাও ${r}য়, পড়শির ঠিক পাশে।`,
    fight: r => `এবার ${r}য় চড়াও: 7 জন, ওদিকে 2 জন। বড় ছক্কায় বড় ছক্কায় তুলনা, যারটা ছোট তার একজন যায়। সমান হলে রক্ষা পায় ওরা।`,
    follow: (r, p) => `${r} তোমার, গোটা ${p}ও! আরও সেপাই ভেতরে পাঠাও, যাতে পাহারা জোরদার থাকে।`,
    end: 'চাইলে আরও চড়াও হও, নয়তো থামো। একটা এলাকা জিতেছ, তাই দান শেষ করলেই একটা তাস।',
    points: (n, p) => `আবার তোমার দান, সঙ্গে ${n} পয়েন্ট: এলাকা পিছু 1, আর গোটা ${p}ের বাড়তি।`,
    set: `তিনটে তাস তিনরকম: দিয়ে দাও, ${MIXED} জন সেপাই নাও। তিনটে একরকম হলে ${SAME} জন।`,
    last: 'কেউ বাদ পড়ে না: জমি ফুরোলেও পরের দানে ফেরা যায়। শেষ রাউন্ডের পর যার পয়েন্ট বেশি, তার জিত।',
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], S = skinOf(look), s = setup([{}, {}, {}], seeded()), FROM = 1, GOAL = 6, PROV = 0;
  // round 2: one region short of a province; the seed decides the three fights below
  s.own = Array(LAND).fill(FOLK); s.n = Array(LAND).fill(2);
  [[0, 1, 5, 2, 3, 15, 16, 28, 33], [6, 10, 11, 14, 19, 20, 29, 30, 24], [4, 8, 9, 13, 18, 23, 22, 27, 12]].forEach((land, p) => land.forEach(r => { s.own[r] = p; }));
  s.n[FROM] = 4; s.n[24] = 3; s.n[22] = 3;
  Object.assign(s, { first: 0, turn: 0, round: 2, turns: 4, seed: 71, phase: 'place', took: false, fight: null, follow: null }); s.gain = income(s, 0); s.left = s.gain.troops;
  s.players[0].cards = ['drum', 'pipe']; s.players.forEach((p, i) => { p.points = 9 + i; }); s.deck.push('pipe', 'drum', 'flag');
  const map = '[data-r="map"]', raid = (p, from, to) => [[p, { k: 'place', r: from, n: 3 }], [p, { k: 'attack', from, to, all: true }], [p, { k: 'follow', n: 0 }, 900], [p, { k: 'end' }, 400]];
  return { state: s, steps: [
    { say: T.map, look: map },
    { say: T.place(S.region[FROM]), look: map, taps: [`${map} [data-g="${FROM}"]`, '[data-a="ok"]'], sends: [{ k: 'place', r: FROM, n: 3 }], see: map },
    { say: T.fight(S.region[GOAL]), look: map, taps: [`${map} [data-g="${GOAL}"]`, '[data-a="all"]'], sends: [{ k: 'attack', from: FROM, to: GOAL, all: true }], see: '[data-r="fight"]', rest: 1800 },
    { say: T.follow(S.region[GOAL], S.prov[PROV]), look: map, taps: ['[data-a="ok"]'], sends: [{ k: 'follow', n: 2 }], see: map },
    { say: T.end, look: map, taps: ['[data-a="end"]'], sends: [{ k: 'end' }], see: map, then: others(...raid(1, 24, 25), ...raid(2, 22, 26)) },
    { say: T.points(12, S.prov[PROV]), look: '[data-r="players"]', mark: '[data-seat="0"]' },
    { say: T.set, look: '[data-r="cards"]', taps: ['[data-set="drum,flag,pipe"]'], sends: [{ k: 'set', c: ['drum', 'flag', 'pipe'] }], see: '[data-r="status"]' },
    { say: T.last, look: map },
  ] };
}
