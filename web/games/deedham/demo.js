// Deedham's "Watch a round" (played by web/demo.js on the real board, through the real engine): walk, complete a district, win an auction, build, pay rent.
import { setup, DEEDS, GROUPS, WAGE, TOP, OFFERS } from './engine.js?v=my8of0dn';
import { skinOf } from './view.js?v=my8of0dn';
import { seeded, others } from '../demokit.js?v=my8of0dn';

const SAY = {
  '': {
    town: 'Buy streets, collect rent, build upwards. Whoever is worth the most at the end wins.',
    roll: x => `Roll two dice and walk. You will pass the ${x} on the way, and that pays ${WAGE} coins.`,
    buy: (d, n) => `Nobody owns ${d}. Buy it for ${n} coins, or send it to auction.`,
    whole: g => `Now all of ${g} is yours, so its rent doubles. Asha stops there and pays at once!`,
    bid: d => `Bilal sent ${d} to auction. Everyone makes one secret bid. Bid one coin more than the price.`,
    build: `You won it! Before you roll, build on your complete district: up to ${TOP} floors a street, and rent jumps.`,
    trade: `You can also trade before you roll: ${OFFERS} offers a turn. That is how you get the last street of a district.`,
    rent: 'Now roll. Oh no, a street of Asha\'s with a floor on it. You pay the rent straight away.',
    end: 'At the end, coins, deeds and floors are added up. If you run out of coins, you get a fresh start: nobody is ever out.',
  },
  desi: {
    town: 'Galiyan khareedo, kiraya lo, manzil banao. Aakhir mein jiski daulat sabse zyada, uski jeet.',
    roll: x => `Do paase phenko aur chalo. Raaste mein ${x} aayega, wahan se guzarne pe ${WAGE} sikke.`,
    buy: (d, n) => `${d} kisi ki nahi hai. ${n} sikke deke le lo, ya neelami karwao.`,
    whole: g => `Ab poora ${g} tumhara, toh kiraya dugna. Asha wahin ruke, aur kiraya turant tumhe!`,
    bid: d => `Bilal ne ${d} neelami mein daal di. Sabki ek chhupi boli. Tum daam se ek sikka zyada bolo.`,
    build: `Jeet gaye! Paase se pehle apne poore mohalle pe manzil banao: har gali pe ${TOP} tak, aur kiraya seedha upar.`,
    trade: `Paase se pehle sauda bhi kar sakte ho, ek baari mein ${OFFERS} baar. Mohalle ki aakhri gali aise hi milti hai.`,
    rent: 'Ab paase. Arre, Asha ki gali, aur uspe manzil bhi! Kiraya turant dena padta hai.',
    end: 'Aakhir mein sikke, kaagaz aur manzil sab judte hain. Sikke khatam? Nayi shuruaat milti hai, bahar koi nahi hota.',
  },
  bangla: {
    town: 'গলি কেনো, ভাড়া নাও, তলা তোলো। শেষে যার সম্পত্তি সবচেয়ে বেশি, সে-ই জেতে।',
    roll: x => `দুটো ছক্কা চেলে হাঁটো। পথে পড়বে ${x}, পেরোলেই ${WAGE} মোহর।`,
    buy: (d, n) => `${d} এখনও কারও নয়। ${n} মোহরে কিনে নাও, নয়তো নিলামে তোলো।`,
    whole: g => `এবার গোটা ${g} তোমার, তাই ভাড়া দ্বিগুণ। আশা ওখানেই থামল, ভাড়া তক্ষুনি তোমার!`,
    bid: d => `বিলাল ${d} নিলামে তুলল। সবাই একটা করে গোপন দর দেয়। দামের চেয়ে এক মোহর বেশি হাঁকো।`,
    build: `তুমিই পেলে! ছক্কা চালার আগে নিজের গোটা পাড়ায় তলা তোলো: এক গলিতে ${TOP} তলা পর্যন্ত, ভাড়াও লাফিয়ে বাড়ে।`,
    trade: `ছক্কা চালার আগে লেনদেনও চলে, এক দানে ${OFFERS} বার। পাড়ার শেষ গলিটা এভাবেই হাতে আসে।`,
    rent: 'এবার ছক্কা। এই রে, আশার গলি, তাও আবার তলা তোলা! ভাড়া তক্ষুনি মেটাতে হয়।',
    end: 'শেষে মোহর, দলিল আর তলা সব যোগ হয়। মোহর ফুরোলে নতুন করে শুরু করা যায়, কেউ বাদ পড়ে না।',
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], S = skinOf(look), s = setup([{}, {}, {}], seeded()), [me, asha, bilal] = s.players;
  // round 4: you need one more street for your first district; the seed makes the dice show 7, 2, 4 and 8
  Object.assign(s, { first: 0, turn: 0, round: 4, seed: 539 });
  s.owner = DEEDS.map(() => null); for (const [d, p] of [[0, 0], [14, 0], [6, 1], [7, 1], [10, 1], [2, 2], [12, 2]]) s.owner[d] = p;
  s.floors[6] = s.floors[7] = 1;
  Object.assign(me, { at: 24, coins: 62 }); Object.assign(asha, { at: 1, coins: 58 }); Object.assign(bilal, { at: 1, coins: 66 });
  const NEW = 1, LOT = 3, town = '[data-r="town"]', mine = '[data-r="mine"]', roll = { look: town, taps: ['[data-a="roll"]'], sends: [{ k: 'roll' }], see: town }, floor = d => `${mine} [data-do="build"][data-d="${d}"]`;
  return { state: s, steps: [
    { say: T.town, look: town },
    { say: T.roll(S.space.cross), ...roll },
    { say: T.buy(S.deed[NEW], DEEDS[NEW].price), look: town, taps: ['[data-a="buy"]'], sends: [{ k: 'buy' }], see: town },
    { say: T.whole(S.group[GROUPS[0].id]), look: town, mark: `[data-sp="${DEEDS[NEW].at}"]`, then: others([1, { k: 'roll' }], [2, { k: 'roll' }, 1100], [2, { k: 'auction' }]) },
    { say: T.bid(S.deed[LOT]), look: town, taps: ['[data-bid="1"]', '[data-a="bid"]'], sends: [{ k: 'bid', n: DEEDS[LOT].price + 1 }], see: town, then: others([1, { k: 'bid', n: 11 }], [2, { k: 'bid', n: 14 }, 500]) },
    { say: T.build, look: mine, taps: [floor(0), floor(1)], sends: [{ k: 'build', d: 0 }, { k: 'build', d: 1 }], see: town, rest: 1500 },
    { say: T.trade, look: mine, mark: '[data-a="trade"]' },
    { say: T.rent, ...roll },
    { say: T.end, look: '[data-r="players"]' },
  ] };
}
