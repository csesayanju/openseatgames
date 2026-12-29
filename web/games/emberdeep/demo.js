// Emberdeep's "Watch a round" (played by web/demo.js on the real board, through the real engine).
import { setup, FULL, GOAL, CAVE_IN, cartValue, cracksOf } from './engine.js?v=my8zxf3m';
import { seeded, others, NAMES, ta } from '../demokit.js?v=my8zxf3m';

const SAY = {
  '': {
    open: `Everyone digs in the same cave. Bring ${GOAL} gems out before anyone else.`,
    gem: v => `A gem worth ${v}! It goes in your cart. Dig on?`,
    crack: `A crack. ${CAVE_IN} cracks in one dig and the tunnel caves in.`,
    haul: v => `Enough! Haul out, and the ${v} in your cart are yours for good.`,
    next: n => `Now ${n} digs. Watch the cracks…`,
    fall: (n, lost) => `Cave-in! ${n} dug one card too far and lost all ${lost} in the cart.`,
    big: 'Your turn again. Dig!',
    more: v => `${v} already. One more?`,
    peek: n => `${n} cracks! Light a lantern: only you see the next card.`,
    out: 'The next card would bring it all down. Get out!',
  },
  desi: {
    open: `Sab ek hi khadaan khodte hain. Sabse pehle ${GOAL} ratan upar laao.`,
    gem: v => `${v} ka ratan! Seedha tokri mein. Aur khodo?`,
    crack: `Daraar aa gayi. Ek khudaai mein ${CAVE_IN} daraar, aur khadaan dhans jaati hai.`,
    haul: v => `Bas! Tokri upar karo, yeh ${v} ab pakke tumhare.`,
    next: n => `Ab ${n} ki baari. Daraarein dekhte raho…`,
    fall: (n, lost) => `Dhasaan! Ek patta zyada khod liya, aur ${n} ki tokri ke ${lost} ratan gaye.`,
    big: 'Phir tumhari baari. Khodo!',
    more: v => `${v} ho gaye. Ek aur?`,
    peek: n => `${n} daraar! Lalten jalao: agla patta sirf tumhe dikhega.`,
    out: 'Agle patte pe sab dhans jaata. Tokri upar, jaldi!',
  },
  bangla: {
    open: `সবাই একই খাদে খোঁড়ে। সবার আগে ${GOAL} ধন ওপরে তুলতে হবে।`,
    gem: v => `${v} দামের ধন! সোজা তোমার ঝুড়িতে। আরও খুঁড়বে?`,
    crack: `ফাটল ধরেছে। এক দানে ${ta(CAVE_IN)} ফাটল হলেই সুড়ঙ্গ ধসে পড়ে।`,
    haul: v => `ব্যস! ঝুড়ি তোলো, এই ${v} এবার পাকাপাকি তোমার।`,
    next: n => `এবার খুঁড়ছে ${n}। ফাটলগুলোর দিকে নজর রাখো…`,
    fall: (n, lost) => `ধস! ${n} একটা তাস বেশি খুঁড়ে ফেলেছে, ঝুড়ির ${lost} ধনই গেল।`,
    big: 'আবার তোমার দান। খোঁড়ো!',
    more: v => `${v} উঠে গেছে। আর একটা?`,
    peek: n => `${ta(n)} ফাটল! লণ্ঠন জ্বালাও: পরের তাসটা শুধু তুমিই দেখবে।`,
    out: 'পরের তাসেই সব ধসে পড়ত। ঝুড়ি তোলো, এখনই!',
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], who = (NAMES[look] || NAMES[''])[0];
  const state = setup([{}, {}], seeded());
  const order = ['g3', 'c1', 'g4', 'g4', 'c2', 'c2', 'g5', 'c3', 'c1'], rest = FULL.slice(); // the cards as they will come up
  order.forEach(c => rest.splice(rest.indexOf(c), 1));
  state.first = state.turn = 0; state.log = [{ k: 'start', p: 0 }]; state.deck = [...rest, ...order.slice().reverse()];
  const dig = ['[data-a="dig"]'], sends = [{ k: 'dig' }], tunnel = '[data-r="tunnel"]';
  return { state, steps: [
    { say: T.open, look: tunnel, taps: dig, sends, rest: 900 },
    { say: s => T.gem(cartValue(s.cart)), look: tunnel, taps: dig, sends, rest: 900 },
    { say: T.crack, look: tunnel, mark: '.ed-crk', taps: dig, sends, rest: 900 },
    { say: s => T.haul(cartValue(s.cart)), look: tunnel, taps: ['[data-a="haul"]'], sends: [{ k: 'haul' }], rest: 1500 },
    { say: T.next(who), look: tunnel, then: others([1, { k: 'dig' }], [1, { k: 'dig' }, 1100], [1, { k: 'dig' }, 1100]) },
    { say: s => T.fall(who, s.log.find(e => e.k === 'cavein').lost), look: tunnel },
    { say: T.big, look: tunnel, taps: dig, sends, rest: 900 },
    { say: s => T.more(cartValue(s.cart)), look: tunnel, taps: dig, sends, rest: 900 },
    { say: s => T.peek(cracksOf(s.cart)), look: tunnel, mark: '.ed-crk', taps: ['[data-a="peek"]'], sends: [{ k: 'peek' }], rest: 1500 },
    { say: T.out, look: tunnel, mark: '.ed-slot.next', taps: ['[data-a="haul"]'], sends: [{ k: 'haul' }], rest: 2000 },
  ] };
}
