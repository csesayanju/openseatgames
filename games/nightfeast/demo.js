// Nightfeast's "Watch a round" (played by web/demo.js on the real board, through the real engine).
import { setup, ALL, CRAVING_PTS, LEFTOVER, feastBonus } from './engine.js?v=my8of0dn';
import { seeded, others } from '../demokit.js?v=my8of0dn';

const SAY = {
  '': {
    open: 'Collect dishes from the stalls, serve them as platters, score points. The two stalls on the left are free!',
    take: 'You hold two spicy dishes. Take a third.',
    cold: 'Everyone has had a turn, so the leftmost dish goes cold and the row slides along.',
    serve: 'Three dishes of one taste make a feast. Tap them and serve!',
    pts: (p, b) => `${p} points: what the dishes are worth, and ${b} extra for a feast of three. Bigger feasts pay a lot more.`,
    crave: `And a hungry customer wanted just that: +${CRAVING_PTS}. Only the first to serve it gets that!`,
    mix: 'Three or more dishes that are all different work too. That is a sampler.',
    end: `When the kitchens run out, the market closes. Each dish still in your hand costs you ${LEFTOVER}. Most points wins!`,
  },
  desi: {
    open: 'Thelon se dishes uthao, thali lagao, points kamao. Baayein ke do thele bilkul free!',
    take: 'Tumhare paas do teekhi dishes hain. Teesri bhi utha lo.',
    cold: 'Sabki ek-ek baari ho gayi. Sabse baayein wali dish thandi hoke gayi, aur line khisak gayi.',
    serve: 'Ek hi swaad ki teen dishes, matlab daawat. Teeno dabao aur thali lagao!',
    pts: (p, b) => `${p} points: dishes ki value, aur teen ki daawat pe +${b}. Daawat jitni badi, bonus utna zyada.`,
    crave: `Aur ek bhookhe customer ki yahi farmaish thi: +${CRAVING_PTS}. Jo pehle khilaye, usi ko milta hai!`,
    mix: 'Teen ya zyada dishes, sab alag swaad ki, woh bhi chalti hain. Usse kehte hain mix thali.',
    end: `Rasoi khaali, toh galli band. Haath mein bachi har dish pe ${LEFTOVER} point kat. Sabse zyada points, uski jeet!`,
  },
  bangla: {
    open: 'দোকান থেকে পদ নাও, থালা সাজাও, পয়েন্ট কামাও। বাঁদিকের দুটো দোকান একেবারে ফ্রি!',
    take: 'তোমার হাতে দুটো ঝাল পদ। আরেকটা তুলে নাও।',
    cold: 'সবার একটা করে দান হল। সবচেয়ে বাঁদিকের পদটা জুড়িয়ে বাদ গেল, সারিও সরে এল।',
    serve: 'এক স্বাদের তিনটে পদ মানেই ভোজ। তিনটেই ছোঁও, তারপর থালা সাজাও!',
    pts: (p, b) => `${p} পয়েন্ট: পদের মান, সঙ্গে তিন পদের ভোজে +${b}। ভোজ যত বড়, বোনাস তত বেশি।`,
    crave: `আর এক খদ্দেরের আবদারও ছিল ঠিক এটাই: +${CRAVING_PTS}। যে আগে খাওয়ায়, শুধু সে-ই পায়!`,
    mix: 'তিনটে বা বেশি পদ, সবার স্বাদ আলাদা, তাতেও থালা হয়। তার নাম পাঁচমিশালি।',
    end: `হেঁশেল খালি হলে গলির ঝাঁপ বন্ধ। হাতে পড়ে থাকা প্রতিটা পদে ${LEFTOVER} পয়েন্ট কাটা। যার পয়েন্ট বেশি, জিত তার!`,
  },
};

export function script(look) {
  const T = SAY[look] || SAY[''], state = setup([{}, {}], seeded());
  const mine = ['c12', 'c18', 'c0'], theirs = ['c24', 'c36', 'c6'], market = ['c37', 'c22', 'c25', 'c48', 'c7'], out = [...mine, ...theirs, ...market];
  state.deck = [...state.deck, ...state.market, ...state.players.flatMap(p => p.hand)].filter(c => !out.includes(c) && ALL.includes(c));
  state.players[0].hand = mine; state.players[1].hand = theirs; state.market = market;
  state.cravings = ['hot', 'wide', 'big'].map(id => ({ id, by: null }));
  const stalls = '[data-r="market"]', feast = ['c12', 'c18', 'c22'], served = s => s.log.find(e => e.k === 'serve');
  return { state, steps: [
    { say: T.open, look: stalls, mark: '[data-m="0"],[data-m="1"]' },
    { say: T.take, look: stalls, taps: ['[data-m="1"]', '[data-s="take"]'], sends: [{ k: 'take', slot: 1 }], see: '[data-r="status"]', then: others([1, { k: 'take', slot: 0 }, 1200]) },
    { say: T.cold, look: stalls, then: others([1, { k: 'rest' }]) },
    { say: T.serve, look: '.nf-hand', taps: [...feast.map(c => `[data-h="${c}"]`), '[data-a="serve"]'], sends: [{ k: 'serve', cards: feast }], rest: 1500 },
    { say: s => T.pts(served(s).pts, feastBonus(3)), look: '[data-r="players"]', mark: '[data-seat="0"]' },
    { say: T.crave, look: '[data-r="cravings"]', mark: '[data-crave="hot"]' },
    { say: T.mix, look: '[data-r="cravings"]', mark: '[data-crave="wide"]' },
    { say: T.end, look: stalls },
  ] };
}
