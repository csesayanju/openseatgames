// Tilewick's "Watch a round" (played by web/demo.js on the real board, through the real engine): a road from its first tile to its last.
import { setup, typeOf, HELPERS, TOWN, SHRINE, FIELD } from './engine.js?v=mycvrs1n';
import { seeded, others, NAMES } from '../demokit.js?v=mycvrs1n';

const SAY = {
  '': {
    map: 'Everyone builds one map together, a tile at a time. Roads meet roads, towns meet towns, fields meet fields.',
    road: 'Tap a marked place for your tile, then stand a helper on it. This one goes on the road.',
    town: (n, p) => `${n} closed the walls of a small town: ${TOWN} points for each tile, so ${p}. The helper goes home at once.`,
    shrine: n => `${n} put a helper on a shrine. It pays ${SHRINE} when all 8 places around it are filled.`,
    end: 'Your road needs an end, and here is one. Put it down.',
    done: 'Both ends are closed: 1 point for each tile, and your helper is back.',
    share: 'Two places can grow together. Then the one with the most helpers there takes all the points.',
    last: `You have ${HELPERS} helpers. One in a field stays to the end, for ${FIELD} points per finished town beside it. Most points wins.`,
  },
  desi: {
    map: 'Sab milke ek hi naksha banate hain, ek ek tile se. Raaste se raasta, kasbe se kasba, khet se khet.',
    road: 'Nishaan wali jagah dabao, tile wahan. Phir uspe ek saathi khada karo. Yeh wala raaste pe.',
    town: (n, p) => `${n} ne chhote kasbe ki deewar jod di: har tile ke ${TOWN}, yaani ${p} points. Saathi turant ghar.`,
    shrine: n => `${n} ka saathi chabutre pe. Aas paas ki 8 jagah bhar jaayein toh ${SHRINE} points.`,
    end: 'Tumhare raaste ko ek sira chahiye, aur woh aa gaya. Laga do.',
    done: 'Raasta dono taraf se band: har tile ka 1 point, aur saathi wapas.',
    share: 'Do jagah aapas mein jud sakti hain. Tab jiske zyada saathi, saare points uske.',
    last: `Tumhare paas ${HELPERS} saathi hain. Khet wala end tak rukta hai, sate har poore kasbe ke ${FIELD} points. Sabse zyada points, jeet uski.`,
  },
  bangla: {
    map: 'সবাই মিলে একটাই মানচিত্র, একটা একটা টালি দিয়ে। পথে পথ, গঞ্জে গঞ্জ, মাঠে মাঠ মেলে।',
    road: 'দাগ দেওয়া ঘর ছুঁয়ে টালি বসাও। তারপর একজন লোক দাঁড় করাও। এ যাবে পথে।',
    town: (n, p) => `${n} ছোট একটা গঞ্জের দেওয়াল জুড়ে দিল: টালি পিছু ${TOWN}, মোট ${p} পয়েন্ট। লোকও ঘরে ফিরল।`,
    shrine: n => `${n} থানে লোক বসাল। চারপাশের 8টা ঘর ভরলে ${SHRINE} পয়েন্ট।`,
    end: 'তোমার পথের একটা শেষ চাই, আর সেটাই হাতে এসেছে। বসিয়ে দাও।',
    done: 'পথের দু-মাথাই বন্ধ: টালি পিছু 1 পয়েন্ট, তোমার লোকও ফেরত।',
    share: 'দুটো জায়গা জুড়ে যেতে পারে। তখন যার লোক বেশি, সব পয়েন্ট তার।',
    last: `তোমার ${HELPERS} জন লোক। মাঠের লোক শেষ পর্যন্ত থাকে, পাশের প্রতিটা পুরো গঞ্জে ${FIELD} পয়েন্ট। পয়েন্ট বেশি যার, জিত তার।`,
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], [a, b] = NAMES[look] || NAMES[''], s = setup([{}, {}, {}], seeded());
  s.tile = typeOf('straight'); s.deck.splice(-4, 4, ...['bend', 'mill', 'shrine', 'hamlet'].map(typeOf)); s.log = [];
  const map = '[data-r="map"]', spot = (x, y) => `[data-spot="${x},${y}"]`, put = '[data-a="put"]';
  return { state: s, steps: [
    { say: T.map, look: map },
    { say: T.road, look: map, taps: [spot(0, 1), '.tw-chip[data-part="r0"]', put], sends: [{ k: 'put', x: 0, y: 1, r: 0, on: 'r0' }], see: map, then: others([1, { k: 'put', x: 0, y: -1, r: 2, on: 't0' }, 900]) },
    { say: T.town(a, 2 * TOWN), look: map, then: others([2, { k: 'put', x: 1, y: 0, r: 0, on: 's' }, 700]) },
    { say: T.shrine(b), look: map },
    { say: T.end, look: map, taps: [spot(0, 2), put], sends: [{ k: 'put', x: 0, y: 2, r: 2 }], see: map, rest: 1500 },
    { say: T.done, look: '[data-r="status"]', mark: '.tw-mine' },
    { say: T.share, look: map },
    { say: T.last, look: '[data-r="players"]' },
  ] };
}
