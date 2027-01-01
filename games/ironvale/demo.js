// Sootwater's "Watch a round" (played by web/demo.js on the real board, through the real engine): a mill, a canal, a sale, then an ironworks on someone else's coal.
import { setup, NODES, EDGES, LOAN, LOAN_INCOME } from './engine.js?v=myctotmw';
import { BANGLA } from './bangla.js?v=myctotmw';
import { DESI } from './desi.js?v=myctotmw';
import { swapper } from '../reword.js?v=myctotmw';
import { NAMES, seeded, others } from '../demokit.js?v=myctotmw';

const SAY = {
  '': {
    map: 'Build an industrial empire: first in the canal age, then in the rail age. Most points after both wins.',
    mill: a => `You have 2 actions a turn. First, a cotton mill in ${a} for £10. Tap Build, the mill, then a glowing spot.`,
    canal: (a, b) => `A mill scores only when its cloth reaches a port. So dig a canal from ${a} to ${b}, for £3.`,
    first: 'You spent the least, so you go first this round. Spending big has a price!',
    sell: b => `Now sell the cloth at ${b}. The mill is finished: it will score, and your income goes up.`,
    reach: b => `You can build only where your network reaches. A canal to ${b} opens a new town.`,
    iron: n => `An ironworks needs coal. It comes along the canals from ${n}'s colliery. You may use anyone's!`,
    flip: n => `That was ${n}'s last coal, so their colliery scores too. Your iron went to the market for cash.`,
    end: `Short of money? A loan gives £${LOAN} now, but costs ${LOAN_INCOME} income for good. Finished industries and links score at the end of each age.`,
  },
  desi: {
    map: 'Karkhanon ka raaj khada karo: pehle nahar ka daur, phir rail ka. Dono ke baad sabse zyada points wale ki jeet.',
    mill: a => `Ek baari mein 2 kaam. Pehla: ${a} mein kapda mill, ₹10. Banao dabao, phir mill, phir chamakti jagah.`,
    canal: (a, b) => `Mill ko points tabhi, jab kapda port tak pahunche. Toh ${a} se ${b} tak nahar khodo, ₹3.`,
    first: 'Tumhara kharcha sabse kam, toh is round pehli baari tumhari. Zyada kharch karoge toh peeche!',
    sell: b => `Ab ${b} pe kapda becho. Mill ka kaam poora: points pakke, aur aamdani bhi badhi.`,
    reach: b => `Karkhana sirf apne ilaake mein banta hai. ${b} tak nahar khodo, naya shehar khul jaayega.`,
    iron: n => `Loha karkhane ko koyla chahiye. Woh nahar se ${n} ki khadaan se aayega. Kisi ka bhi koyla chalega!`,
    flip: n => `Woh ${n} ka aakhri koyla tha, toh unki khadaan ko bhi points. Tumhara loha mandi mein bika, nakad mila.`,
    end: `Paise kam? Loan se abhi ₹${LOAN}, par aamdani hamesha ke liye ${LOAN_INCOME} kam. Har daur ke end mein karkhanon aur raaston ke points.`,
  },
  bangla: {
    map: 'কলকারখানার রাজত্ব গড়ো: আগে খালের যুগ, পরে রেলের যুগ। দুই যুগ মিলিয়ে যার পয়েন্ট বেশি, তার জিত।',
    mill: a => `এক দানে 2টো কাজ। আগে ${a}ে একটা চটকল, ₹10। “গড়ো” ছোঁও, তারপর চটকল, তারপর জ্বলজ্বলে জায়গাটা।`,
    canal: (a, b) => `পাট বন্দরে পৌঁছোলে তবেই চটকলের পয়েন্ট। তাই ${a} থেকে ${b} পর্যন্ত খাল কাটো, ₹3।`,
    first: 'তোমার খরচ সবচেয়ে কম, তাই এই রাউন্ডে আগে তোমার দান। বেশি খরচ করলে পিছিয়ে পড়বে!',
    sell: b => `এবার ${b}ে মাল বেচো। চটকলের কাজ শেষ: পয়েন্ট পাকা, আয়ও বাড়ল।`,
    reach: b => `নিজের এলাকার বাইরে কারখানা বসে না। ${b} পর্যন্ত খাল কাটো, নতুন শহর খুলে যাবে।`,
    iron: n => `লোহার কারখানায় কয়লা লাগে। খাল বেয়ে আসবে ${n}র খনি থেকে। যে কারও কয়লা চলে!`,
    flip: n => `ওটাই ছিল ${n}র শেষ কয়লা, তাই ওর খনিও পয়েন্ট পাবে। তোমার লোহা বাজারে বিকোল, নগদ এল।`,
    end: `টাকায় টান? ধার নিলে এখনই ₹${LOAN}, কিন্তু আয় চিরকালের মতো ${LOAN_INCOME} কমে। যুগ শেষে কারখানা আর পথের পয়েন্ট।`,
  },
};
const link = (a, b) => EDGES.findIndex(e => e.includes(a) && e.includes(b));

export function script(look) {
  const T = SAY[look] || SAY[''], say = look ? swapper(look === 'bangla' ? BANGLA : DESI) : x => x, N = i => say(NODES[i].name), asha = (NAMES[look] || NAMES[''])[0];
  const s = setup([{}, {}, {}], seeded());
  // round 2, you are last; Asha already has a colliery with one coal left, and a canal to Ashford
  Object.assign(s, { round: 2, order: [1, 2, 0], oi: 2, actions: 2 });
  s.players[1].stacks.coal[0]--; s.players[1].spent = 15; s.players[2].spent = 16;
  s.tiles.push({ id: s.nextId++, owner: 1, type: 'coal', lvl: 0, node: 6, slot: 1, cubes: 1, flipped: false }); s.links.push({ e: link(6, 0), owner: 1 });
  const map = '[data-r="map"]', lay = e => ({ taps: ['[data-a="link"]', `.iv-hitline[data-edge="${e}"]`, '[data-s="link"]'], sends: [{ k: 'link', e }], see: map });
  const build = (type, spot, pick = true) => ({ taps: ['[data-a="build"]', ...(pick ? [`[data-bt="${type}"]`] : []), `.iv-slot[data-spot="${spot}"]`, '[data-s="build"]'], sends: [{ k: 'build', type, node: +spot.split(':')[0], slot: +spot.split(':')[1] }], see: map });
  return { state: s, steps: [
    { say: T.map, look: map },
    { say: T.mill(N(0)), look: '[data-r="status"]', ...build('mill', '0:1') },
    { say: T.canal(N(0), N(15)), look: '[data-r="status"]', ...lay(link(0, 15)) },
    { say: T.first, look: '[data-r="players"]', mark: '[data-seat="0"]' },
    { say: T.sell(N(15)), look: '[data-r="status"]', taps: ['[data-a="sell"]', '[data-s="sell"]'], sends: [{ k: 'sell', tiles: [2] }], see: map },
    { say: T.reach(N(1)), look: '[data-r="status"]', ...lay(link(0, 1)), then: others([1, { k: 'link', e: link(6, 11) }], [1, { k: 'build', type: 'coal', node: 11, slot: 0 }], [2, { k: 'build', type: 'mill', node: 3, slot: 0 }], [2, { k: 'link', e: link(16, 3) }]) },
    { say: T.iron(asha), look: '[data-r="status"]', ...build('iron', '1:0', false) },
    { say: T.flip(asha), look: map, mark: '[data-at="6:1"]' },
    { say: T.end, look: '[data-r="players"]' },
  ] };
}
