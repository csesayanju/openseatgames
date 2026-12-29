// Dawnchalk's "Watch a round" (played by web/demo.js on the real board, through the real engine): three strokes.
import { setup, CELLS, SMUDGE, MIN_SHAPE, BIG_SHAPE, STEPS, sideBySide } from './engine.js?v=my93iful';
import { seeded, others } from '../demokit.js?v=my93iful';

const SAY = {
  '': {
    open: 'Everyone gets the same two dabs of chalk, and draws them on their own doorstep at the same time.',
    put: 'Tap an empty cell, then the one beside it.',
    copy: 'The mirror draws both again on the other side! Happy with that? Draw.',
    shape: 'The next stroke is all one colour. Put it where it joins up with what you have.',
    pts: (n, p) => `${n} cells of one colour joined together: ${p} points. From ${BIG_SHAPE} cells on, each one counts double!`,
    bad: `Careful. Here the copies would land on other colours: a smudge, −${SMUDGE} each.`,
    good: 'So put it somewhere else, and draw.',
    end: `You can see the next mirrors, so plan ahead. After ${STEPS} strokes the best doorstep wins.`,
  },
  desi: {
    open: 'Sabko do rang ki wahi lakeer milti hai, aur sab ek saath apne-apne aangan mein lagate hain.',
    put: 'Ek khaali khana dabao, phir uske bagal wala.',
    copy: 'Aaina doosri taraf bhi wahi chhaap deta hai! Theek lag raha hai? Banao.',
    shape: 'Agli lakeer ek hi rang ki hai. Wahan lagao jahan purane rang se jud jaaye.',
    pts: (n, p) => `Ek rang ke ${n} khane jude hue: ${p} points. ${BIG_SHAPE} khane se har khana double!`,
    bad: `Sambhal ke! Yahan chhaap doosre rang pe giregi: dhabba, har ek pe −${SMUDGE}.`,
    good: 'Toh kahin aur lagao, phir Banao dabao.',
    end: `Agle aaine pehle se dikhte hain, toh aage ka socho. ${STEPS} lakeeron ke baad sabse sundar aangan jeeta.`,
  },
  bangla: {
    open: 'সবাই পায় দুটো রঙের একই টান, আর সবাই একসঙ্গে আঁকে যার যার উঠোনে।',
    put: 'একটা ফাঁকা ঘর ছোঁও, তারপর তার পাশেরটা।',
    copy: 'আয়না উল্টো দিকেও একই ছাপ ফেলে! পছন্দ হয়েছে? আঁকো।',
    shape: 'পরের টানের দুটোই এক রং। এমন জায়গায় দাও, যাতে আগের রঙের সঙ্গে জোড়া লাগে।',
    pts: (n, p) => `এক রঙের ${n} ঘর জোড়া লেগেছে: ${p} পয়েন্ট। ${BIG_SHAPE} ঘর হলে প্রতি ঘরে দ্বিগুণ!`,
    bad: `সাবধান! এখানে ছাপ পড়বে অন্য রঙের ওপর: ধ্যাবড়া, প্রতিটায় −${SMUDGE}।`,
    good: 'তাহলে অন্য কোথাও বসাও, তারপর আঁকো।',
    end: `পরের আয়নাগুলো আগেই দেখা যায়, তাই ভেবে এগোও। ${STEPS} টানের পরে সেরা উঠোনটাই জেতে।`,
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], state = setup([{}, {}, {}], seeded());
  state.strokes.splice(0, 3, [1, 0], [1, 1], [3, 2]); state.mirrors.splice(0, 3, 'lr', 'tb', 'lr');
  const spot = (seat, skip) => s => { // the others: the first free pair after `skip` tries
    const g = s.players[seat].grid; let n = 0;
    for (let a = 0; a < CELLS; a++) for (const b of [a + 1, a + 6]) if (b < CELLS && sideBySide(a, b) && g[a] === null && g[b] === null && n++ >= skip) return { cells: [a, b] };
  };
  const rest = (a, b) => others([1, spot(1, a), 350], [2, spot(2, b), 350]);
  const mine = '[data-r="mine"]', tap = (a, b) => [`.dc-grid.own [data-cell="${a}"]`, `.dc-grid.own [data-cell="${b}"]`], drawIt = '[data-a="draw"]';
  const gain = s => s.shown.picks[0].gain;
  return { state, together: true, steps: [
    { say: T.open, look: '[data-r="strokepane"]', mark: '.dc-stroke' },
    { say: T.put, look: mine, taps: tap(7, 8), rest: 900 },
    { say: T.copy, look: mine, mark: '.dc-grid.own .copy', taps: [drawIt], sends: [{ cells: [7, 8] }], see: mine, then: rest(3, 9) },
    { say: T.shape, look: mine, taps: [...tap(13, 14), drawIt], sends: [{ cells: [13, 14] }], see: mine, then: rest(5, 12) },
    { say: s => T.pts(5, gain(s)), look: mine, mark: '.dc-grid.own .k-rose' },
    { say: T.bad, look: mine, taps: tap(15, 16), rest: 2200 },
    { say: T.good, look: mine, taps: ['[data-a="clear"]', ...tap(30, 31), drawIt], sends: [{ cells: [30, 31] }], see: mine, then: rest(4, 7) },
    { say: T.end, look: '[data-r="strokepane"]', mark: '.dc-mirrors' },
  ] };
}
