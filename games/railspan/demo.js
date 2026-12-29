// Railspan's "Watch a round" (played by web/demo.js on the real board, through the real engine): choose tickets, collect, claim two routes, join a ticket.
import { setup, TICKETS, ROUTES, LONGEST, LOW_TRAINS, routePoints } from './engine.js?v=my8gij7c';
import { skinOf } from './view.js?v=my8gij7c';
import { seeded, others } from '../demokit.js?v=my8gij7c';

const SAY = {
  '': {
    map: 'Lay train routes across this map. Longer routes pay more.',
    pick: (a, b, n) => `A ticket names two cities. Join ${a} and ${b} with your own routes and it pays ${n}. Keep the ones you like.`,
    cards: c => `On your turn, take two cards: open ones, or from the deck. You are collecting ${c}.`,
    claim: (a, b, n, c) => `Four ${c} cards! ${a} to ${b} is 4 long and takes any one colour. Claim it: ${n} points.`,
    join: (a, b) => `Next turn, two more cards claim ${a} to ${b}.`,
    done: (a, b) => `${a} and ${b} are joined, so your ticket is safe. A ticket not joined at the end costs its points.`,
    wild: 'Wild cards count as any colour. An open one uses up both your picks.',
    end: `When someone has ${LOW_TRAINS} trains or fewer, everyone gets one last turn. The longest line earns ${LONGEST} more.`,
  },
  desi: {
    map: 'Is naqshe pe apni rail line bichhao. Jitni lambi line, utne zyada points.',
    pick: (a, b, n) => `Ticket pe do sheher hote hain. ${a} se ${b} apni line se jodo toh ${n} points. Jo pasand aaye, rakh lo.`,
    cards: c => `Apni baari mein do patte lo, khule hue ya gaddi se. Tum ${c} jama kar rahe ho.`,
    claim: (a, b, n, c) => `Chaar ${c} patte! ${a} se ${b} 4 dabbe lambi hai, koi bhi ek rang chalega. Bichha do: ${n} points.`,
    join: (a, b) => `Agli baari, do patte aur: ${a} se ${b}.`,
    done: (a, b) => `${a} aur ${b} jud gaye, ticket pakka. End tak jo ticket nahi juda, uske points kat jaate hain.`,
    wild: 'Joker kisi bhi rang ki jagah chalta hai. Khula joker uthaya toh dono patte usi mein gaye.',
    end: `Kisi ke paas ${LOW_TRAINS} ya usse kam dabbe bache toh sabki ek aakhri baari. Sabse lambi line ke ${LONGEST} extra.`,
  },
  bangla: {
    map: 'এই মানচিত্রে নিজের রেললাইন পাতো। লাইন যত লম্বা, পয়েন্ট তত বেশি।',
    pick: (a, b, n) => `টিকিটে দুটো শহরের নাম। ${a} আর ${b} নিজের লাইনে জুড়লে ${n} পয়েন্ট। যেগুলো পছন্দ, রেখে দাও।`,
    cards: c => `তোমার দানে দুটো তাস তোলো, খোলা থেকে বা গোছা থেকে। তুমি ${c} জমাচ্ছ।`,
    claim: (a, b, n, c) => `চারটে ${c} তাস! ${a} থেকে ${b} 4 কামরা লম্বা, যে কোনো এক রঙে চলে। পেতে দাও: ${n} পয়েন্ট।`,
    join: (a, b) => `পরের দানে আর দুটো তাসে ${a} থেকে ${b}।`,
    done: (a, b) => `${a} আর ${b} জুড়ে গেছে, টিকিট পাকা। শেষ পর্যন্ত না জুড়লে টিকিটের পয়েন্ট কাটা যায়।`,
    wild: 'জোকার সব রঙের বদলে চলে। তবে খোলা জোকার তুললে দুটো তাসের পালা ওতেই শেষ।',
    end: `কারও ${LOW_TRAINS} বা তার কম কামরা থাকলে সবাই আর একটা করে দান পায়। সবচেয়ে লম্বা লাইনে আরও ${LONGEST} পয়েন্ট।`,
  },
};
const find = (a, b) => ROUTES.find(r => r.a === a && r.b === b).id, ticket = (a, b) => TICKETS.find(t => t.a === a && t.b === b).id;

export function script(look) {
  const T = SAY[look] || SAY[''], S = skinOf(look), C = S.city, s = setup([{}, {}, {}], seeded()), me = s.players[0];
  const mine = ticket(0, 3), other = ticket(3, 7), first = find(0, 2), second = find(2, 3), offers = [[mine, other, ticket(6, 17), ticket(1, 20)], [ticket(8, 13), ticket(4, 16), ticket(10, 12), ticket(5, 15)], [ticket(9, 22), ticket(16, 21), ticket(14, 19), ticket(2, 13)]];
  s.players.forEach((p, i) => { p.offer = offers[i]; }); s.pile = TICKETS.map(t => t.id).filter(t => !offers.flat().includes(t));
  Object.assign(me.hand, { r: 3, b: 2, g: 0, y: 0, v: 0, k: 0, w: 0 }); s.open = ['r', 'y', 'k', 'g', 'v']; s.deck.splice(-8, 8, 'g', 'k', 'y', 'b', 'v', 'k', 'y', 'w');
  const map = '[data-r="map"]', cards = '[data-r="cards"]', draw = seat => [[seat, { k: 'deck' }, 500], [seat, { k: 'deck' }, 500]];
  const lay = (r, c, w = 0) => ({ taps: [`[data-r="can"] [data-track="${r}"]`, `[data-pay="${r}"][data-c="${c}"]`], sends: [{ k: 'claim', r, c, w }], see: map, rest: 1500 });
  return { state: s, steps: [
    { say: T.map, look: map },
    { say: T.pick(C[0], C[3], TICKETS[mine].points), look: '[data-r="status"]', taps: [`[data-offer="${mine}"]`, `[data-offer="${other}"]`, '[data-a="keep"]'], sends: [{ k: 'keep', t: [mine, other] }], then: others([1, { k: 'keep', t: offers[1].slice(0, 2) }, 300], [2, { k: 'keep', t: offers[2].slice(0, 2) }, 300]) },
    { say: T.cards(S.color.r), look: cards, taps: ['[data-open="0"]', '[data-a="deck"]'], sends: [{ k: 'open', i: 0 }, { k: 'deck' }], then: others(...draw(1), ...draw(2)) },
    { say: T.claim(C[0], C[2], routePoints(4), S.color.r), look: '[data-r="can"]', ...lay(first, 'r'), then: others(...draw(1), ...draw(2)) },
    { say: T.join(C[2], C[3]), look: '[data-r="can"]', ...lay(second, 'b') },
    { say: T.done(C[0], C[3]), look: '[data-r="tickets"]', mark: `[data-ticket="${mine}"]` },
    { say: T.wild, look: cards, mark: '.rs-card.k-w' },
    { say: T.end, look: '[data-r="players"]' },
  ] };
}
