// Glasshouse's "Watch a round" (played by web/demo.js on the real board, through the real engine): gather, grow, take a cutting.
import { setup, WIN, HAND_LIMIT } from './engine.js?v=my8of0dn';
import { DESI } from './desi.js?v=my8of0dn';
import { BANGLA } from './bangla.js?v=my8of0dn';
import { swapper } from '../reword.js?v=my8of0dn';
import { seeded, others } from '../demokit.js?v=my8of0dn';

const SAY = {
  '': {
    goal: 'Every plant here has a price in elements. Grow plants, gather bloom.',
    take: (a, b, c) => `On your turn, take three different elements. Say ${a}, ${b} and ${c}.`,
    buy: n => `Next turn you can pay for a plant with a glowing edge. Grow the ${n}.`,
    gift: e => `It gives you 1 ${e} for good. Every plant after this that needs ${e} costs you one less.`,
    cut: h => `Want a plant you can't pay for yet? Take a cutting. It is kept for you, and you get 1 ${h}, which stands in for any element.`,
    guest: 'Grow the right colours and a naturalist moves in. That is 3 bloom more.',
    end: `You can hold ${HAND_LIMIT} elements at most. When someone reaches ${WIN} bloom, the round is played out and most bloom wins.`,
  },
  desi: {
    goal: 'Yahan har paudhe ki ek keemat hai. Keemat do, paudha ugao, points kamao.',
    take: (a, b, c) => `Apni baari mein teen alag cheezein uthao. Jaise ${a}, ${b} aur ${c}.`,
    buy: n => `Agli baari mein chamakte kinare wala paudha le sakte ho. ${n} ugao.`,
    gift: e => `Isse hamesha ke liye 1 ${e} mila. Aage jis paudhe mein ${e} lagega, woh ek sasta.`,
    cut: h => `Paudha pasand hai par keemat poori nahi? Kalam le lo. Woh tumhara, saath mein 1 ${h}, jo kisi bhi cheez ki jagah chalta hai.`,
    guest: 'Sahi rang ke paudhe ugao toh khaas mehmaan aa jaate hain. 3 points aur.',
    end: `Haath mein zyada se zyada ${HAND_LIMIT} cheezein. Koi ${WIN} points tak pahuncha toh round poora hota hai, phir sabse zyada points ki jeet.`,
  },
  bangla: {
    goal: 'প্রতিটা গাছের একটা দাম আছে। দাম দিয়ে গাছ ফলাও, পয়েন্ট জমাও।',
    take: (a, b, c) => `তোমার দানে তিনটে আলাদা জিনিস তোলো। যেমন ${a}, ${b} আর ${c}।`,
    buy: n => `পরের দানে যে গাছের ধার জ্বলছে, তার দাম তোমার আছে। ${n} ফলাও।`,
    gift: e => `এতে 1 ${e} চিরকালের জন্য তোমার। এর পরে যে গাছে ${e} লাগবে, তার দাম একটা কম।`,
    cut: h => `গাছ পছন্দ, কিন্তু দাম কুলোচ্ছে না? কলম কেটে রাখো। সঙ্গে 1 ${h}, যা সব কিছুর বদলে চলে।`,
    guest: 'ঠিক রঙের গাছ ফলালে একজন অতিথি এসে থাকেন। আরও 3 পয়েন্ট।',
    end: `হাতে সবচেয়ে বেশি ${HAND_LIMIT}টা জিনিস থাকে। কারও ${WIN} পয়েন্ট হলে রাউন্ডটা শেষ হয়, তারপর যার পয়েন্ট বেশি, জিত তার।`,
  },
};
/** Put this plant in the nursery at a place, swapping it with what was there. */
function deal(s, id, t, i) {
  const old = s.market[t][i]; if (old === id) return;
  const j = s.market[t].indexOf(id), d = s.decks[t].indexOf(id);
  if (j >= 0) s.market[t][j] = old; else s.decks[t][d] = old;
  s.market[t][i] = id;
}

export function script(look) {
  const T = SAY[look] || SAY[''], to = look === 'desi' ? swapper(DESI) : look === 'bangla' ? swapper(BANGLA) : x => (/^(Rain|Moonlight|Wind|Sun|Honey)$/.test(x) ? x.toLowerCase() : x);
  const state = setup([{}, {}, {}], seeded(11)), me = state.players[0];
  deal(state, '0-sun-2', 0, 0); deal(state, '1-rain-1', 1, 0); // 2 rain and 2 moonlight; 3 sun, 2 wind, 3 moonlight
  me.tokens.rain = me.tokens.moon = 1; state.bank.rain--; state.bank.moon--;
  const take = (seat, ...els) => [seat, { k: 'take', els }, 700], mk = (t, i) => `[data-mk="${t},${i}"]`, tok = e => `[data-tok="${e}"]`, supply = '#supply-pane';
  return { state, steps: [
    { say: T.goal, look: '[data-r="market"]', mark: mk(1, 0) },
    { say: T.take(to('Rain'), to('Moonlight'), to('Wind')), look: supply, taps: [tok('rain'), tok('moon'), tok('wind'), '[data-a="collect"]'], sends: [{ k: 'take', els: ['rain', 'moon', 'wind'] }], then: others(take(1, 'sun', 'soil', 'wind'), take(2, 'sun', 'soil', 'rain')) },
    { say: T.buy(to('Poppy')), look: mk(0, 0), taps: [mk(0, 0), '[data-s="buy"]'], sends: [{ k: 'buy', from: { type: 'market', tier: 0, idx: 0 } }], see: '[data-r="players"]' },
    { say: T.gift(to('Sun')), look: '[data-seat="0"]', mark: '[data-seat="0"]', then: others(take(1, 'rain', 'moon', 'wind'), take(2, 'moon', 'soil', 'wind')) },
    { say: T.cut(to('Honey')), look: mk(1, 0), taps: [mk(1, 0), '[data-s="reserve"]'], sends: [{ k: 'reserve', from: { type: 'market', tier: 1, idx: 0 } }], see: '[data-r="players"]', rest: 1300 },
    { say: T.guest, look: '[data-r="nats"]', mark: '.nat' },
    { say: T.end, look: supply },
  ] };
}
