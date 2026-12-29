// Shoalhold's "Watch a round" (played by web/demo.js on the real board, through the real engine): three steps, a secret current, and the islands score.
import { setup, HEXES, cardOf, SETTLERS, HUT_WORTH, STEPS } from './engine.js?v=my8tntzh';
import { seeded, others, NAMES } from '../demokit.js?v=my8tntzh';

const SAY = {
  '': {
    map: 'These islands move! Have the most people on them when they score, three times in the game.',
    land: `You get ${STEPS} steps a turn. First: tap a shore to land a settler.`,
    reeds: 'Second step: plant reeds. The sand under your settler becomes firm ground, which survives one wash.',
    hut: `Third step: build a hut on the firm ground. It counts as ${HUT_WORTH} people. Now the others take their steps.`,
    card: a => `Then everyone secretly plays a current card. Tap one to see what it does: this one washes ${a}'s settlers away. Play it!`,
    tide: 'All the pushes are added up, and opposite ones cancel. Here two players pushed east, so the river runs east.',
    drift: 'Sand facing the current washes away and settles on the far side. Settlers on it go back to their boats.',
    isles: 'Now the islands score. The most people get as many points as the island has hexes. Second place gets half.',
    end: 'Then a new round begins, with the river pushing a new way. After the third count, the most points win.',
  },
  desi: {
    map: 'Yeh taapu khisakte hain! Hisaab ke waqt inpe sabse zyada log tumhare hon. Hisaab game mein teen baar.',
    land: `Ek baari mein ${STEPS} kaam. Pehla: kinara dabao, ek kisaan utaaro.`,
    reeds: 'Doosra kaam: kaans lagao. Kisaan ke neeche ki ret pakki zameen ban jaati hai aur ek kataav jhel leti hai.',
    hut: `Teesra kaam: pakki zameen pe chang ghar. Woh ${HUT_WORTH} logon ke barabar. Ab baaki sab ki baari.`,
    card: a => `Phir sab chupke se bahaav ka ek card khelte hain. Card dabao, dekho kya hoga: isse ${a} ke kisaan beh jaayenge!`,
    tide: 'Saare zor judte hain, ulte zor kat jaate hain. Yahan do logon ne East dhakela, toh nadi East chali.',
    drift: 'Bahaav ke saamne ki ret katke us paar jam jaati hai. Uspe khade kisaan wapas naav mein.',
    isles: 'Ab taapuon ka hisaab. Jiske sabse zyada log, use jitne tile utne points. Doosre number ko aadhe.',
    end: 'Phir naya round, aur nadi ka zor nayi taraf. Teesre hisaab ke baad jiske sabse zyada points, uski jeet.',
  },
  bangla: {
    map: 'এই চরগুলো সরে সরে যায়! হিসেবের সময় চরে তোমার লোক যেন সবচেয়ে বেশি থাকে। হিসেব হয় তিনবার।',
    land: `এক দানে ${STEPS}টে কাজ। প্রথম কাজ: পাড় ছুঁয়ে একজন চাষি নামাও।`,
    reeds: 'দ্বিতীয় কাজ: কাশ লাগাও। চাষির পায়ের তলার বালি শক্ত মাটি হয়ে যায়, একটা ভাঙন সামলে নেয়।',
    hut: `তৃতীয় কাজ: শক্ত মাটিতে কুঁড়ে তোলো। একটা কুঁড়ে ${HUT_WORTH} জনের সমান। এবার বাকিদের দান।`,
    card: a => `তারপর সবাই লুকিয়ে স্রোতের একটা তাস খেলে। তাস ছুঁলেই দেখবে কী হবে: এটায় ${a}র চাষিরা ভেসে যাবে। খেলে দাও!`,
    tide: 'সব জোর যোগ হয়, উল্টো টান কাটাকাটি। এখানে দুজন পুবে ঠেলেছে, তাই স্রোত বইল পুবে।',
    drift: 'স্রোতের মুখের বালি ভেঙে ওপারে গিয়ে জাগে। সেখানে যে চাষিরা ছিল, তারা নৌকায় ফেরে।',
    isles: 'এবার চরের হিসেব। যার লোক সবচেয়ে বেশি, সে পায় চরের যত খোপ তত পয়েন্ট। দ্বিতীয় জন অর্ধেক।',
    end: 'তারপর নতুন রাউন্ড, নদীর টানও নতুন দিকে। তিন নম্বর হিসেবের পর যার পয়েন্ট সবচেয়ে বেশি, তার জিত।',
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], s = setup([{}, {}, {}], seeded()), HOME = 23, EDGE = 22;
  // round 3, just before the first count; a few settlers are out already
  Object.assign(s, { round: 2, order: [0, 1, 2], first: 0 }); s.river.splice(2, 1, 1);
  s.men = HEXES.map(() => [0, 0, 0]); for (const [h, p, n] of [[36, 0, 2], [3, 0, 1], [EDGE, 1, 1], [20, 1, 1], [8, 1, 1], [31, 2, 2], [21, 2, 1]]) { s.men[h][p] = n; }
  s.players.forEach((p, i) => { p.supply = SETTLERS - s.men.reduce((n, m) => n + m[i], 0); });
  [[cardOf(0, 3), cardOf(1, 2), cardOf(3, 2), cardOf(5, 1)], [cardOf(2, 2), cardOf(1, 1), cardOf(4, 3), cardOf(5, 2)], [cardOf(0, 1), cardOf(2, 3), cardOf(3, 1), cardOf(4, 2)]].forEach((hand, i) => { const p = s.players[i], all = [...p.hand, ...p.deck]; p.hand = hand.slice().sort((a, b) => a - b); p.deck = all.filter(c => !hand.includes(c)); });
  const river = '[data-r="river"]', hex = h => `.sh-hex[data-h="${h}"]`, put = (k, h) => ({ look: river, taps: [...(k === 'land' ? [] : [`[data-mode="${k}"]`]), hex(h)], sends: [{ k, h }], see: river });
  return { state: s, steps: [
    { say: T.map, look: river },
    { say: T.land, ...put('land', HOME) },
    { say: T.reeds, ...put('reeds', HOME) },
    { say: T.hut, ...put('hut', HOME), then: others([1, { k: 'land', h: EDGE }], [1, { k: 'reeds', h: 8 }], [1, { k: 'end' }, 400], [2, { k: 'land', h: 25 }], [2, { k: 'move', from: 21, to: 27, n: 1 }], [2, { k: 'reeds', h: 31 }]) },
    { say: T.card((NAMES[look] || NAMES[''])[0]), look: '[data-r="hand"]', taps: [`[data-c="${cardOf(0, 3)}"]`, '[data-a="play"]'], sends: [{ k: 'card', c: cardOf(0, 3) }], see: river, then: others([1, { k: 'card', c: cardOf(2, 2) }], [2, { k: 'card', c: cardOf(0, 1) }]) },
    { say: T.tide, look: '[data-r="tide"]' },
    { say: T.drift, look: river },
    { say: T.isles, look: '[data-r="players"]' },
    { say: T.end, look: '[data-r="status"]' },
  ] };
}
