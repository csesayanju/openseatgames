// Loomhall's "Watch a round" (played by web/demo.js on the real board, through the real engine): finish a row, pay silk, make a pair.
import { setup, COLOUR_LINE, MOTIF_LINE, PAIR, FIRST, LATER, FREE_STEPS } from './engine.js?v=my8gvhfn';
import { seeded, others, NAMES, ta } from '../demokit.js?v=my8gvhfn';

const SAY = {
  '': {
    wheel: 'One shuttle goes round the wheel. You take both tiles where it stops and weave them into your own cloth.',
    go: `Up to ${FREE_STEPS} spaces is free. Two spaces on lie the two tiles your top row needs.`,
    row: `A full row! One colour is ${COLOUR_LINE} points, four different motifs ${MOTIF_LINE}. This row is both, and it earns 1 silk.`,
    rest: (a, b) => `${a} and ${b} move the same shuttle on. What they take, you can't have.`,
    pay: `Something good is ${FREE_STEPS + 1} spaces away? Pay 1 silk for the extra space.`,
    pair: `Two of the same motif side by side: ${PAIR} point for each pair, up and down too.`,
    pats: `Everyone can weave the three guild patterns. The first to finish one gets ${FIRST}, the others ${LATER}.`,
    end: 'When a cloth is full, the round plays out. Most points wins.',
  },
  desi: {
    wheel: 'Pahiye pe ek hi shuttle ghoomti hai. Jahan ruke, wahan ki dono tile tumhari. Unhe apni saree mein buno.',
    go: `${FREE_STEPS} khaane tak chalna muft. Do khaane aage wahi do tile hain jo upar wali line ko chahiye.`,
    row: `Line poori! Ek hi rang ke ${COLOUR_LINE} points, chaar alag buti ke ${MOTIF_LINE}. Yahan dono mile, aur 1 resham bhi.`,
    rest: (a, b) => `${a} aur ${b} wahi shuttle aage badhaate hain. Jo unhone uthaya, woh gaya.`,
    pay: `Achhi tile ${FREE_STEPS + 1} khaane door hai? Upar ke ek khaane ka 1 resham do.`,
    pair: `Ek jaisi buti saath saath aaye toh har jodi pe ${PAIR} point. Upar neeche bhi chalta hai.`,
    pats: `Teen khaas design sabke liye hain. Jo pehle poora kare use ${FIRST}, baaki ko ${LATER}.`,
    end: 'Kisi ki saree bhar gayi toh round poora hota hai. Phir sabse zyada points ki jeet.',
  },
  bangla: {
    wheel: 'চাকায় একটাই মাকু ঘোরে। যেখানে থামে, সেখানকার দুটো টালিই তোমার। নিজের কাপড়ে বুনে নাও।',
    go: `${FREE_STEPS} ঘর পর্যন্ত যেতে কিছু লাগে না। দু-ঘর পরেই আছে তোমার ওপরের সারির দুটো টালি।`,
    row: `সারি ভরে গেল! এক রঙে ${COLOUR_LINE} পয়েন্ট, চার রকম নকশায় ${MOTIF_LINE}। এখানে দুটোই হল, সঙ্গে 1 রেশম।`,
    rest: (a, b) => `${a} আর ${b} সেই একই মাকু এগিয়ে নেয়। ওরা যা তুলল, তা আর পাবে না।`,
    pay: `ভালো টালি ${FREE_STEPS + 1} ঘর দূরে? বাড়তি ঘরটার জন্য 1 রেশম দাও।`,
    pair: `একই নকশা পাশাপাশি বসলে জোড়া পিছু ${PAIR} পয়েন্ট। ওপর-নীচেও চলে।`,
    pats: `${ta(3)} বিশেষ নকশা সবার জন্য। আগে যে বোনে সে পায় ${FIRST}, বাকিরা ${LATER}।`,
    end: 'কারও কাপড় ভরে গেলে রাউন্ডটা শেষ হয়। তারপর যার পয়েন্ট বেশি, জিত তার।',
  },
};
// tiles: colour * 16 + motif * 4 + copy
const ROW = [0, 4, 8, 12], MINE = [20, 32], PAIRS = [16, 37]; // indigo leaf, star, wave, diamond

export function script(look) {
  const T = SAY[look] || SAY[''], [a, b] = NAMES[look] || NAMES[''], s = setup([{}, {}, {}], seeded());
  // a table a turn in: my top row half woven, the rest of it two spaces on
  const all = [...s.bag, ...s.wheel.flat()].filter(t => ![...ROW, ...MINE, ...PAIRS].includes(t));
  s.wheel = s.wheel.map((_, i) => (i === 2 ? [ROW[2], ROW[3]] : i === 1 ? PAIRS.slice() : all.splice(0, 2)));
  s.players.forEach((p, i) => { const own = i ? all.splice(0, 2) : ROW; p.loom[i ? 5 : 0] = own[0]; p.loom[i ? 6 : 1] = own[1]; });
  s.bag = all; s.patterns = ['p1', 'p5', 'p7']; s.claims = { p1: [], p5: [], p7: [] }; s.log = [];
  const sp = n => `[data-space="${n}"]`, cell = n => `[data-r="cloth"] [data-cell="${n}"]`, ok = '[data-a="weave"]', wheel = '[data-r="wheel"]', cloth = '[data-r="cloth"]';
  const go = (space, cells) => ({ taps: [sp(space), ...cells.map(cell), ok], sends: [{ space, cells }], see: cloth });
  return { state: s, steps: [
    { say: T.wheel, look: wheel, mark: '.lh-shuttle' },
    { say: T.go, look: wheel, ...go(2, [2, 3]), rest: 900 },
    { say: T.row, look: cloth, mark: '.lh-mark.win' },
    { say: T.rest(a, b), look: wheel, then: others([1, { space: 3, cells: [0, 1] }, 900], [2, { space: 5, cells: [9, 10] }, 900]) },
    { say: T.pay, look: wheel, ...go(1, [4, 5]), rest: 900 },
    { say: T.pair, look: cloth, mark: `${cell(0)},${cell(4)},${cell(1)},${cell(5)}` },
    { say: T.pats, look: '[data-r="patterns"]' },
    { say: T.end, look: cloth },
  ] };
}
