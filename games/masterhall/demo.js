// Masterhall's "Watch a round" (played by web/demo.js on the real board, through the real engine): work, deliver, retire a master.
import { setup, ROUNDS, TOP, SEATS, SQUEEZE, order } from './engine.js?v=my8ayq0v';
import { skinOf } from './view.js?v=my8ayq0v';
import { seeded, others } from '../demokit.js?v=my8ayq0v';

const SAY = {
  '': {
    house: `You run a house of craft for ${ROUNDS} rounds. Points come from finished commissions and from your masters.`,
    work: (s, g) => `Pick a worker, then a workshop. A beginner at the ${s} brings 2 ${g}.`,
    learn: 'Every job teaches: that worker is now skill 2, and will bring more next time.',
    deliver: o => `You have everything for ${o}. Send someone to deliver the commission.`,
    got: (o, n) => `${n} points, and 1 more for the worker's skill. Take new commissions at the ${o}.`,
    top: `This one has skill ${TOP}, the highest. The next job is the last one.`,
    hall: (h, p) => `A new master! Choose a hall. The first seat gives ${SEATS[0]} points, and the ${h} helps all game: ${p}`,
    squeeze: `Workshop full? Someone with more skill than everyone inside can squeeze in for ${SQUEEZE} coin.`,
    end: 'When all workers have been out, the round ends and everyone comes home. Most points at the end wins.',
  },
  desi: {
    house: `Tumhara apna kaarkhana, ${ROUNDS} round. Points milte hain farmaish poori karne se aur ustaadon se.`,
    work: (s, g) => `Ek kaarigar chuno, phir kaam ki jagah. ${s} se naya shagird 2 ${g} laata hai.`,
    learn: 'Har kaam se hunar badhta hai. Ab iska hunar 2, agli baar zyada laayega.',
    deliver: o => `${o} ka poora saamaan ghar mein hai. Kisi ko pahunchane bhejo.`,
    got: (o, n) => `${n} points, aur kaarigar ke hunar ka 1 extra. Nayi farmaish milti hai yahan: ${o}.`,
    top: `Iska hunar ${TOP} hai, sabse upar. Agla kaam iska aakhri kaam.`,
    hall: (h, p) => `Naya ustaad! Gharana chuno. Pehli gaddi ke ${SEATS[0]} points, aur ${h} ka fayda poore game: ${p}`,
    squeeze: `Jagah bhar gayi? Andar ke sab logon se hunar zyada ho toh ${SQUEEZE} sikka deke ghus jao.`,
    end: 'Sab kaarigar kaam kar lein toh round khatam, sab ghar wapas. End mein sabse zyada points ki jeet.',
  },
  bangla: {
    house: `তোমার নিজের কুমোরঘর, ${ROUNDS} রাউন্ড। পয়েন্ট আসে বায়না মিটিয়ে আর ওস্তাদ বানিয়ে।`,
    work: (s, g) => `একজন কারিগর বাছো, তারপর কাজের জায়গা। ${s} থেকে নতুন শাগরেদ আনে 2 ${g}।`,
    learn: 'প্রতিটা কাজে হাতযশ বাড়ে। এর এখন 2, পরের বার বেশি আনবে।',
    deliver: o => `${o} গড়তে যা লাগে সব ঘরে আছে। কাউকে দিয়ে পাঠিয়ে দাও।`,
    got: (o, n) => `${n} পয়েন্ট, কারিগরের হাতযশের জন্য আরও 1। নতুন বায়না মেলে এখানে: ${o}।`,
    top: `এর হাতযশ ${TOP}, এর ওপরে আর নেই। পরের কাজটাই এর শেষ কাজ।`,
    hall: (h, p) => `নতুন ওস্তাদ! দালান বাছো। প্রথম গদিতে ${SEATS[0]} পয়েন্ট। ${h} সারা খেলায় দেয়: ${p}`,
    squeeze: `জায়গা নেই? ভেতরের সবার চেয়ে হাতযশ বেশি হলে ${SQUEEZE} টাকা দিয়ে ঠেলে ঢোকো।`,
    end: 'সবাই কাজ সেরে ফেললে রাউন্ড শেষ, সবাই ঘরে ফেরে। শেষে যার পয়েন্ট বেশি, জিত তার।',
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], S = skinOf(look), s = setup([{}, {}, {}], seeded()), me = s.players[0], mine = 'tiles#1';
  s.display = s.display.map(c => (c === mine ? 'toys#2' : c)); s.deck = s.deck.filter(c => c !== mine && !s.display.includes(c));
  me.orders = [mine]; me.pig = 1; me.workers[2].sk = TOP;
  const w = id => `[data-w="${id}"]`, shop = k => `.mh-go[data-shop="${k}"]`, house = '[data-r="house"]', map = '.mh-mapbox', job = (id, k, c) => ({ taps: [w(id), shop(k)], sends: [c ? { k: 'work', w: id, s: k, c } : { k: 'work', w: id, s: k }] });
  const send = (seat, id, k, c) => [seat, { k: 'work', w: id, s: k, ...(c ? { c } : {}) }, 900];
  return { state: s, steps: [
    { say: T.house, look: house },
    { say: T.work(S.shop.clay, S.good.clay.toLowerCase()), look: house, ...job(0, 'clay'), see: map, rest: 1300 },
    { say: T.learn, look: house, mark: w(0), then: others(send(1, 0, 'wood'), send(2, 0, 'take', s.display[0])) },
    { say: T.deliver(S.ord.tiles), look: house, ...job(1, 'deliver', mine), see: map, rest: 1300 },
    { say: T.got(S.shop.take, order(mine).points), look: '[data-r="board"]', then: others(send(1, 1, 'market'), send(2, 1, 'pig')) },
    { say: T.top, look: house, ...job(2, 'market'), rest: 700 },
    { say: T.hall(S.hall.stores, S.power.stores), look: '[data-seatat="stores"]', taps: ['[data-seatat="stores"]'], sends: [{ k: 'retire', h: 'stores' }], see: '[data-r="halls"]', rest: 1300 },
    { say: T.squeeze, look: map },
    { say: T.end, look: '[data-r="players"]' },
  ] };
}
