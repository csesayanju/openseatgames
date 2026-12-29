// Tidemark's "Watch a round" (played by web/demo.js on the real board, through the real engine).
import { setup, GOODS, ORDERS, setBonus, LEFTOVER } from './engine.js?v=my8zxf3m';
import { seeded, others, ta } from '../demokit.js?v=my8zxf3m';

const SAY = {
  '': {
    open: 'Buy goods cheaply off the boats, sell them for more at the pier. Most coins wins.',
    buy: 'You may take two boats at once if they carry the same good. Boats near the front cost less.',
    news: 'A round is over. The front boat drifts away, and news from the market moves the prices: fish is up!',
    sell: n => `Now sell all ${n} fish together. Selling three or more at once pays extra.`,
    got: (c, b) => `${c} coins, with ${b} extra. But every sale pushes that price down, so don't all sell the same thing.`,
    fill: 'Buyers put up orders too. Hand over exactly what one asks for…',
    paid: c => `…and collect ${c} coins, whatever the prices are today.`,
    end: `When the boats or the orders run out, the market closes. Goods you still hold are worth only ${LEFTOVER} each.`,
  },
  desi: {
    open: 'Naav se sasta maal kharido, jetty pe mehenga becho. Jiske paas sabse zyada ₹, jeet uski.',
    buy: 'Ek hi maal wali do naav ek saath le sakte ho. Aage wali naav sasti padti hai.',
    news: 'Round khatam. Aage wali naav beh gayi, aur bazaar ki khabar se bhaav hil gaye: Meen mehenga!',
    sell: n => `Ab ${n} Meen ek saath bech do. 3 ya zyada ek saath becho toh bonus milta hai.`,
    got: (c, b) => `₹${c} mile, bonus ₹${b} mila ke. Par har sale pe us maal ka bhaav girta hai, toh soch ke becho.`,
    fill: 'Kharidaar order bhi dete hain. Jo maanga hai, bilkul wahi do…',
    paid: c => `…aur pao ₹${c}, aaj ka bhaav kuch bhi ho.`,
    end: `Naav ya order khatam, toh bazaar band. Haath mein bacha maal sirf ₹${LEFTOVER} ka.`,
  },
  bangla: {
    open: 'নৌকা থেকে সস্তায় মাল কেনো, ঘাটে চড়া দরে বেচো। যার টাকা সবচেয়ে বেশি, জিত তার।',
    buy: 'একই মালের দুটো নৌকা একসঙ্গে কেনা যায়। সামনের নৌকাগুলো সস্তা।',
    news: 'এক রাউন্ড শেষ। সামনের নৌকা ভেসে গেল, আর হাটের খবরে দর নড়ল: ইলিশ চড়েছে!',
    sell: n => `এবার ${n} ঝুড়ি ইলিশ একসঙ্গে বেচে দাও। একসঙ্গে 3 ঝুড়ি বা বেশি বেচলে বোনাস।`,
    got: (c, b) => `${c} টাকা, তার মধ্যে ${b} বোনাস। তবে যত বেচবে, সেই মালের দর তত নামবে।`,
    fill: 'খদ্দেররা ফরমাশও দেয়। ঠিক যা চেয়েছে, সেটাই দাও…',
    paid: c => `…আর নাও ${c} টাকা, আজকের দর যা-ই হোক।`,
    end: `নৌকা বা ফরমাশ ফুরোলেই হাট ভাঙে। হাতে পড়ে থাকা মালের দাম ঝুড়ি পিছু মোটে ${LEFTOVER} টাকা।`,
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], state = setup([{}, {}], seeded());
  const hand = o => Object.fromEntries(GOODS.map(g => [g, o[g] || 0]));
  state.players[0].hand = hand({ mango: 2, tea: 1, fish: 1 }); state.players[1].hand = hand({ rice: 2, silk: 1 });
  state.river = ['silk', 'fish', 'tea', 'fish', 'rice'];
  const deal = ['o1', 'o6', 'o14']; state.orderDeck = Object.keys(ORDERS).filter(o => !deal.includes(o)); state.orders = deal;
  state.newsDeck = ['n0', 'n12', 'n12', 'n8'];
  const act = '[data-r="riveract"]', last = k => s => s.log.find(e => e.k === k && e.p === 0);
  return { state, steps: [
    { say: T.open, look: '[data-r="prices"]', mark: '[data-r="prices"]' },
    { say: T.buy, look: '[data-r="river"]', taps: ['[data-boat="1"]', '[data-boat="3"]', '[data-a="take"]'], sends: [{ k: 'take', idx: [1, 3] }], see: '[data-r="river"]', then: others([1, { k: 'work' }]) },
    { say: T.news, look: '[data-r="prices"]', mark: '[data-r="news"],[data-r="prices"]', then: others([1, { k: 'take', idx: [0] }]) },
    { say: s => T.sell(s.players[0].hand.fish), look: '[data-r="status"]', taps: ['[data-sell="fish"]', '[data-s="sell"]'], sends: [{ k: 'sell', good: 'fish', n: 3 }], see: '[data-r="prices"]', rest: 1800 },
    { say: s => T.got(last('sell')(s).c, setBonus(last('sell')(s).n)), look: '[data-r="prices"]', mark: '[data-r="prices"] .g-fish,[data-r="prices"] [data-lore="fish"]' },
    { say: T.fill, look: '[data-r="orders"]', taps: ['[data-order="o1"]', '[data-s="fill"]'], sends: [{ k: 'fill', order: 'o1' }], see: '[data-r="orders"]', rest: 1500 },
    { say: s => T.paid(last('fill')(s).c), look: '[data-r="status"]', mark: '.tm-purse' },
    { say: T.end, look: '[data-r="river"]' },
  ] };
}
