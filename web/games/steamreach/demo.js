// Steamreach's "Watch a round" (played by web/demo.js on the real board, through the real engine): lay track, issue a share, haul cloth, get a bigger engine.
import { setup, EDGES, SHARE_CASH, SHARE_POINTS, INCOME_POINTS } from './engine.js?v=mycy11ya';
import { skinOf } from './view.js?v=mycy11ya';
import { seeded, others } from '../demokit.js?v=mycy11ya';

const SAY = {
  '': {
    map: 'Build a railway and haul goods. Every cube wants to reach a city of its own colour.',
    lay: (a, b) => `First, lay track, up to 3 links. There is blue cloth in ${a}, and ${b} is a blue city. Join them!`,
    share: `Out of money? Issue a share for £${SHARE_CASH}. It costs £1 every round and ${SHARE_POINTS} points at the end, so don't overdo it.`,
    third: b => `One more link, towards ${b}. Everyone else builds too.`,
    haul: b => `Now haul. Tap the blue cube, then ${b}. Each link it uses gives its owner +1 income. Both are yours!`,
    engine: 'Each round has 2 hauls. This time, get a bigger engine instead: it can haul one link further.',
    bills: 'At the end of the round you collect your income, then pay for your shares and your engine. New goods arrive.',
    end: `At the end, income counts ×${INCOME_POINTS}, plus 1 for each link you built. Shares take points away.`,
  },
  desi: {
    map: 'Apni railway banao aur maal pahunchao. Har maal ko apne hi rang ke shehar jaana hai.',
    lay: (a, b) => `Pehle line bichhao, max 3. ${a} mein neela maal hai, aur ${b} neela shehar hai. Jod do!`,
    share: `Paise khatam? ₹${SHARE_CASH} ke liye ek share becho. Har round ₹1 kharcha aur end mein −${SHARE_POINTS} point, toh soch samajh ke.`,
    third: b => `Ek aur line, ${b} ki taraf. Baaki log bhi apni line bichhate hain.`,
    haul: b => `Ab trip. Neela maal dabao, phir ${b}. Jiski line use hui, uski kamai +1. Yahan dono line tumhari!`,
    engine: 'Har round mein 2 trip. Is baar trip ki jagah engine bada karo: maal ek line aur door jaayega.',
    bills: 'Round ke end mein kamai milti hai, phir share aur engine ka kharcha jaata hai. Naya maal bhi aata hai.',
    end: `Aakhir mein kamai ×${INCOME_POINTS}, aur bichhayi hui har line ka 1 point. Share se point katte hain.`,
  },
  bangla: {
    map: 'নিজের রেল কোম্পানি গড়ো, মাল পৌঁছে দাও। প্রতিটা মাল যেতে চায় নিজের রঙের শহরে।',
    lay: (a, b) => `আগে লাইন পাতো, বড়জোর 3টে। ${a}য় নীল মাল আছে, আর ${b} নীল শহর। জুড়ে দাও!`,
    share: `টাকা শেষ? ৳${SHARE_CASH}-এর বদলে একটা শেয়ার ছাড়ো। প্রতি রাউন্ডে ৳1 খরচ, আর শেষে −${SHARE_POINTS} পয়েন্ট। তাই বুঝেশুনে।`,
    third: b => `আর একটা লাইন, ${b}ের দিকে। বাকিরাও লাইন পাতে।`,
    haul: b => `এবার খেপ। নীল মালটা ছোঁও, তারপর ${b}। যার লাইন দিয়ে যায়, তার আয় +1। এখানে দুটোই তোমার!`,
    engine: 'প্রতি রাউন্ডে 2টো খেপ। এবার খেপের বদলে ইঞ্জিন বড় করো: মাল আরও এক লাইন দূরে যাবে।',
    bills: 'রাউন্ড শেষে আয় আসে, তারপর শেয়ার আর ইঞ্জিনের খরচ মেটাতে হয়। শহরে নতুন মালও আসে।',
    end: `খেলা শেষে আয় ×${INCOME_POINTS}, সঙ্গে নিজের পাতা প্রতি লাইনে 1 পয়েন্ট। শেয়ার থাকলে পয়েন্ট কাটে।`,
  },
};
const link = (a, b) => EDGES.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a));

export function script(look) {
  const T = SAY[look] || SAY[''], N = i => skinOf(look).nodes[i].name, s = setup([{}, {}, {}], seeded(11));
  Object.assign(s, { order: [0, 1, 2], oi: 0 }); s.players[0].loco = 2; s.players[0].money = 5;
  s.cubes[0] = ['b', 'y']; s.cubes[1] = ['r', 'k']; s.cubes[2] = ['p', 'r']; s.cubes[8] = ['b', 'y'];
  const map = '[data-r="map"]', lay = (a, b) => ({ taps: [`[data-edge="${link(a, b)}"]`, '[data-s="link"]'], sends: [{ k: 'link', e: link(a, b) }] });
  const two = [lay(0, 10), lay(10, 1)];
  return { state: s, steps: [
    { say: T.map, look: map },
    { say: T.lay(N(0), N(1)), look: map, taps: two.flatMap(x => x.taps), sends: two.flatMap(x => x.sends), see: map },
    { say: T.share, look: '[data-r="status"]', taps: ['[data-a="share"]', '[data-s="share"]'], sends: [{ k: 'share' }] },
    { say: T.third(N(5)), look: map, ...lay(10, 5), see: map, then: others([1, { k: 'link', e: link(2, 3) }], [1, { k: 'done' }, 400], [2, { k: 'link', e: link(8, 15) }], [2, { k: 'link', e: link(15, 7) }], [2, { k: 'done' }, 400]) },
    { say: T.haul(N(1)), look: map, taps: ['.sr-gcube[data-cube="0:b"]', '.sr-city[data-town="1"]', '[data-s="haul"]'], sends: [{ k: 'deliver', node: 0, color: 'b', path: [0, 10, 1] }], see: map, then: others([1, { k: 'deliver', node: 2, color: 'p', path: [2, 3] }], [2, { k: 'upgrade' }]) },
    { say: T.engine, look: '[data-r="status"]', taps: ['[data-a="upgrade"]', '[data-s="upgrade"]'], sends: [{ k: 'upgrade' }], then: others([1, { k: 'upgrade' }], [2, { k: 'deliver', node: 8, color: 'b', path: [8, 15, 7] }]) },
    { say: T.bills, look: '[data-r="status"]', mark: '.sr-purse' },
    { say: T.end, look: '[data-r="players"]' },
  ] };
}
