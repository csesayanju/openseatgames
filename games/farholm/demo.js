// Farholm's "Watch a round" (played by web/demo.js on the real board, through the real engine). The island is dealt by
// the engine and settled by its bots; the script only looks for a deal that shows the rules well.
import { setup, applyMove, botMove, spots, victims, GOODS, COST, HEXES, VERTS, WIN } from './engine.js?v=my8ayq0v';
import { skinOf } from './view.js?v=my8ayq0v';

const SAY = {
  '': {
    land: 'Your villages stand where hexes meet. Each hex makes one good, on its number.',
    roll: 'Every turn starts with the dice.',
    paid: (n, got) => `You rolled ${n}! Every hex marked ${n} pays the villages on its corners. You get ${got}.`,
    road: list => `Now build. ${list}: that is a road.`,
    village: list => `${list}: a new village. That is another point, and more hexes that pay you.`,
    trade: 'Missing something? Swap with the bank, or make the others an offer.',
    end: 'Then the dice go to the next player.',
    gale: 'A 7 pays nobody. The gale moves, stops one hex and takes a card.',
    win: `First to ${WIN} points wins. Grab the good corners early!`,
  },
  desi: {
    land: 'Tumhare gaon wahan hain jahan tiles milti hain. Har tile apne number pe ek maal deti hai.',
    roll: 'Har baari paase se shuru hoti hai.',
    paid: (n, got) => `${n} aaya! Jis tile pe ${n} hai, uske kone ke gaon ko maal milta hai. Tumhe mila: ${got}.`,
    road: list => `Ab banao. ${list}: ban gayi sadak.`,
    village: list => `${list}: naya gaon. Ek point aur, aur maal dene wali tiles bhi zyada.`,
    trade: 'Kuch kam hai? Bank se badlo, ya baaki logon ko offer do.',
    end: 'Phir paase agle khiladi ke paas.',
    gale: '7 pe kisi ko kuch nahi. Toofan doosri tile pe jaata hai, use band karta hai aur ek card le jaata hai.',
    win: `Pehle ${WIN} points, uski jeet. Achhe kone jaldi pakdo!`,
  },
  bangla: {
    land: 'কয়েকটা খোপ যেখানে মেশে, তোমার গ্রাম সেখানে। প্রতিটা খোপ নিজের সংখ্যায় একটা করে জিনিস দেয়।',
    roll: 'প্রতিটা দান শুরু হয় ছক্কা চেলে।',
    paid: (n, got) => `${n} পড়েছে! যে খোপে ${n}, তার কোণের গ্রামগুলো জিনিস পায়। তুমি পেলে ${got}।`,
    road: list => `এবার বানাও। ${list} দিলেই রাস্তা।`,
    village: list => `${list} দিয়ে নতুন গ্রাম। আরও এক পয়েন্ট, আরও খোপের জিনিস।`,
    trade: 'কিছু কম পড়ছে? ব্যাঙ্কে বদলাও, নয়তো বাকিদের প্রস্তাব দাও।',
    end: 'তারপর ছক্কা যায় পরের জনের হাতে।',
    gale: '7 পড়লে কেউ কিছু পায় না। ঝড় সরে গিয়ে একটা খোপ আটকায়, একটা তাসও নেয়।',
    win: `আগে ${WIN} পয়েন্ট যার, জিত তার। ভালো কোণগুলো আগেভাগে ধরো!`,
  },
};
const copy = s => JSON.parse(JSON.stringify(s)), total = g => Object.values(g || {}).reduce((a, b) => a + b, 0);
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** Set the dice to come so that this roll passes `ok`. */
function load(s, seat, ok) {
  for (let k = 1; k < 4000; k++) { const t = copy(s); t.seed = k; if (applyMove(t, seat, { k: 'roll' }) === null && ok(t)) { s.seed = k; return true; } }
  return false;
}
/** A road that leads straight to a corner where a village may stand: [edge, corner]. */
function plan(s) {
  for (const e of spots(s, 0, 'road')) { const t = copy(s); t.roads[e] = 0; const v = spots(t, 0, 'village'); if (v.length) return [e, v.sort((a, b) => VERTS[b].h.length - VERTS[a].h.length)[0]]; }
  return null;
}
function table() {
  for (let seed = 1; seed < 400; seed++) {
    const r = rnd(seed * 7919), s = setup([{}, {}, {}], r);
    if (s.first !== 0) continue;
    while (s.phase === 'start') if (applyMove(s, s.turn, botMove(s, s.turn, r, 'medium'))) break;
    if (s.phase !== 'roll') continue;
    const p = plan(s); if (!p) continue;
    s.players[0].goods = Object.fromEntries(GOODS.map(g => [g, (COST.road[g] || 0) + (COST.village[g] || 0)]));
    if (load(s, 0, t => t.dice[0] + t.dice[1] !== 7 && total(t.gains[0]) === 1 && t.gains.some((d, i) => i && total(d)))) return [s, p];
  }
  throw new Error('no table for the demo');
}

export function script(look) {
  const T = SAY[look] || SAY[''], S = skinOf(look), [state, [e, v]] = table();
  const list = c => S.list(GOODS.filter(g => c[g]).map(g => S.good[g])), some = c => S.list(GOODS.filter(g => c[g]).map(g => S.amount(c[g], S.good[g])));
  const map = '[data-r="map"]', ok = '[data-a="ok"]';
  return { state, steps: [
    { say: T.land, look: map, mark: '.fh-home.c0' },
    { say: T.roll, look: '[data-r="act"]', taps: ['[data-a="roll"]'], rest: 700 },
    { say: s => T.paid(s.dice[0] + s.dice[1], some(s.gains[0])), look: map, mark: '.fh-hex.paid' },
    { say: T.road(list(COST.road)), look: '[data-r="hand"]', taps: ['[data-build="road"]', `[data-e="${e}"]`, ok], rest: 900 },
    { say: T.village(list(COST.village)), look: '[data-r="hand"]', taps: ['[data-build="village"]', `[data-v="${v}"]`, ok], rest: 1100 },
    { say: T.trade, look: '[data-r="hand"]', taps: ['[data-a="trade"]'], rest: 1600 },
    { say: T.end, look: '[data-r="hand"]', taps: ['[data-a="end"]'], see: '[data-r="status"]', then: async (s, k) => { load(s, 1, t => t.phase === 'gale'); await k.wait(600); if (!k.dead()) k.move(1, { k: 'roll' }); await k.wait(1000); } },
    { say: T.gale, look: map, then: async (s, k) => {
      const h = HEXES.findIndex((_, i) => i !== s.gale && s.land[i] !== 'bare' && victims(s, 1, i).includes(0));
      k.move(1, { k: 'gale', h, q: 0 }); await k.wait(1800); } },
    { say: T.win, look: '[data-r="status"]' },
  ] };
}
