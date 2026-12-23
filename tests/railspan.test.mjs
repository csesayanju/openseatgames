// Railspan rules: the map, the first pick made together, taking cards, wild cards, paying for routes, double routes,
// drawing tickets, the last round, the end count and its ties, hidden hands, tickets and deck, bots of every level
// never refused (2 to 5 seats, full and quick), and every error and suggested move worded in Desi and Bangla.
import * as G from '../web/games/railspan/engine.js';
import { levelMove } from '../web/games/levels.js';
import { skinOf } from '../web/games/railspan/view.js';
import { mapSVG } from '../web/games/railspan/map.js';
import { skinned } from '../web/games/railspan/howto.js';
import { swapper } from '../web/games/reword.js';

let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.log('FAIL ' + what); } };
const seats = n => Array.from({ length: n }, () => ({ bot: true }));
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const errors = new Set();
const no = (s, seat, m, what) => { const before = JSON.stringify(s), e = G.applyMove(s, seat, m); if (e) errors.add(e); check(!!e && JSON.stringify(s) === before, `refused and unchanged: ${what}`); return e; };
const yes = (s, seat, m, what) => { const e = G.applyMove(s, seat, m); check(e === null, `${what}: ${e}`); };
const clone = x => JSON.parse(JSON.stringify(x));
const deal = (n = 2, seed = 1, o) => G.setup(seats(n), seeded(seed), o);
/** A game past the first pick: everyone keeps their first tickets. */
const going = (n = 2, seed = 1, o) => { const s = deal(n, seed, o); s.players.forEach((p, i) => yes(s, i, { k: 'keep', t: p.offer.slice(0, 2) }, 'keep')); return s; };
const hand = o => ({ r: 0, b: 0, g: 0, y: 0, v: 0, k: 0, w: 0, ...o });
const cardsIn = s => s.deck.length + s.discard.length + s.open.length + s.players.reduce((a, p) => a + G.cardCount(p.hand), 0);
const ALL_CARDS = G.COLORS.length * G.PER_COLOR + G.WILDS;
const route = f => G.ROUTES.find(f).id;

// ---- the map: joined up, fair to each colour, every city with a ticket, tickets worth the shortest way
{
  check(G.CITY.length === 24 && G.ROUTES.length === 64 && G.LINKS.length === 48, 'map size');
  check(G.DIST.every(d => d.every(x => x < 40)), 'every city can be reached');
  for (const c of G.COLORS) check(G.ROUTES.filter(r => r.c === c).length === 7, `seven ${c} tracks`);
  check(G.TICKETS.every(t => t.points === G.DIST[t.a][t.b]) && G.CITY.every((_, i) => G.TICKETS.filter(t => t.a === i || t.b === i).length === 3), 'tickets');
  check([2, 3, 4, 5, 6].map(G.routePoints).join() === '3,6,10,15,21', 'route points');
}
// ---- setup and the first pick
{
  const a = deal(4, 9), b = deal(4, 9), c = deal(4, 10);
  check(JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(a.deck) !== JSON.stringify(c.deck), 'the seed decides the deal');
  check(cardsIn(a) === ALL_CARDS && a.open.length === G.OPEN, 'all cards are there');
  check(a.players.every(p => p.trains === 30 && p.offer.length === 4) && deal(3, 2, { quick: true }).players.every(p => p.trains === 18 && p.offer.length === 3), 'full and quick');
  check(a.players.map(p => G.cardCount(p.hand)).join() === G.EXTRA_CARDS[4].map(x => x + G.START_CARDS).join(), 'cards by seat');
  check(G.actors(a).join() === '0,1,2,3' && G.view(a, 0).oneByOne === false, 'all seats choose at once');
  const o = a.players[2].offer;
  no(a, 2, { k: 'keep', t: [o[0]] }, 'too few'); no(a, 2, { k: 'keep', t: [o[0], o[0]] }, 'the same ticket twice'); no(a, 2, { k: 'keep', t: [o[0], a.players[1].offer[0]] }, "someone else's ticket"); no(a, 2, { k: 'deck' }, 'cards before tickets'); no(a, 2, { k: 'keep' }, 'no list');
  yes(a, 2, { k: 'keep', t: o.slice(0, 3) }, 'keep 3'); no(a, 2, { k: 'keep', t: o.slice(0, 2) }, 'choosing twice');
  check(G.actors(a).join() === '0,1,3' && a.phase === 'start', 'waiting for the others');
  // hidden: what others kept and gave back while the rest are choosing
  for (const you of [0, null]) { const v = G.view(a, you), t = JSON.stringify(v); check(!('back' in v) && !/"tickets":/.test(JSON.stringify(v.players.filter((_, i) => i !== you))) && v.players[2].ticketCount === null && !t.includes('"offer"') === (you === null), 'the first pick stays secret'); }
  [0, 1, 3].forEach(i => yes(a, i, { k: 'keep', t: a.players[i].offer.slice(0, 2) }, 'keep'));
  check(a.phase === 'play' && a.pile.length + a.players.reduce((x, p) => x + p.tickets.length, 0) === 36 && new Set([...a.pile, ...a.players.flatMap(p => p.tickets)]).size === 36, 'returned tickets go back under the pile');
}
// ---- taking cards
{
  const s = going(2, 3), p = s.players[0]; s.turn = 0; s.open = ['r', 'b', 'w', 'g', 'y']; p.hand = hand({}); s.discard = []; 
  no(s, 1, { k: 'deck' }, 'not your turn'); no(s, 0, { k: 'open', i: 9 }, 'no such card'); no(s, 0, { k: 'open', i: 'x' }, 'nonsense');
  yes(s, 0, { k: 'open', i: 0 }, 'open'); check(p.hand.r === 1 && s.turn === 0 && s.open.length === 5, 'one card, still on turn, row refilled');
  s.open = ['r', 'b', 'w', 'g', 'y']; no(s, 0, { k: 'open', i: 2 }, 'a wild as the second card'); no(s, 0, { k: 'tickets' }, 'tickets after one card'); no(s, 0, { k: 'claim', r: 0, c: 'r', w: 0 }, 'a route after one card');
  yes(s, 0, { k: 'deck' }, 'deck'); check(G.cardCount(p.hand) === 2 && s.turn === 1, 'two cards end the turn');
  check(s.log[0].cs.join().startsWith('r,') && s.log[0].cs[1] === '?', 'the log never names a card from the deck');
  yes(s, 1, { k: 'open', i: 2 }, 'an open wild'); check(s.turn === 0, 'an open wild is the whole turn');
  // three open wilds: dealt again
  const t = going(2, 4); t.turn = 0; t.open = ['w', 'w', 'r', 'b', 'g']; t.deck.push('w'); const n = cardsIn(t); yes(t, 0, { k: 'open', i: 2 }, 'open');
  check(t.open.filter(c => c === 'w').length < G.SWEEP && cardsIn(t) === n, 'three wilds are swept away, no card lost');
  // the deck runs out and the played cards are shuffled in
  const u = going(2, 5); u.turn = 0; u.discard = u.deck.splice(0); yes(u, 0, { k: 'deck' }, 'deck after a reshuffle'); check(u.deck.length > 0 && u.discard.length === 0, 'reshuffled');
  u.deck = []; u.discard = []; no(u, 0, { k: 'deck' }, 'no cards at all');
}
// ---- claiming routes
{
  const s = going(2, 6), p = s.players[0]; s.turn = 0; const red = route(r => r.c === 'r' && r.twin === null), any = route(r => r.c === null && r.twin === null && r.len >= 2), R = G.ROUTES[red];
  p.hand = hand({ r: R.len - 1, w: 2, b: 8 }); const n = cardsIn(s);
  no(s, 0, { k: 'claim', r: red, c: 'r', w: 0 }, 'one card short'); no(s, 0, { k: 'claim', r: red, c: 'b', w: 0 }, 'the wrong colour'); no(s, 0, { k: 'claim', r: 999, c: 'r', w: 0 }, 'no such route'); no(s, 0, { k: 'claim', r: red, c: 'x', w: 0 }, 'no such colour'); no(s, 0, { k: 'claim', r: red, c: 'r', w: -1 }, 'less than no wilds');
  check(G.payments(p.hand, red).every(o => o.c === 'r' || o.c === null) && G.payments(p.hand, red).length >= 1, 'ways to pay');
  yes(s, 0, { k: 'claim', r: red, c: 'r', w: 1 }, 'claim'); check(s.owner[red] === 0 && p.points === G.routePoints(R.len) && p.trains === 30 - R.len && p.hand.w === 1 && p.hand.r === 0 && cardsIn(s) === n && s.turn === 1, 'paid, scored, trains placed, next seat');
  s.turn = 0; no(s, 0, { k: 'claim', r: red, c: 'b', w: 0 }, 'a taken route');
  yes(s, 0, { k: 'claim', r: any, c: 'b', w: 0 }, 'any one colour'); s.turn = 0;
  p.trains = 1; p.hand = hand({ w: 9 }); no(s, 0, { k: 'claim', r: route(r => s.owner[r.id] === null && r.twin === null), c: null, w: 9 }, 'too few trains');
  p.trains = 10; const x = G.ROUTES.find(r => s.owner[r.id] === null && r.twin === null); yes(s, 0, { k: 'claim', r: x.id, c: null, w: x.len }, 'wild cards only');
}
// ---- double routes
for (const n of [2, 3, 4, 5]) {
  const s = going(n, 7), a = G.ROUTES.find(r => r.twin !== null), b = G.ROUTES[a.twin]; s.turn = 0; s.players.forEach(p => { p.hand = hand({ w: 14 }); });
  yes(s, 0, { k: 'claim', r: a.id, c: null, w: a.len }, 'first track'); s.turn = 0; no(s, 0, { k: 'claim', r: b.id, c: null, w: b.len }, 'both tracks yourself');
  s.turn = 1; if (n < G.DOUBLES_FROM) no(s, 1, { k: 'claim', r: b.id, c: null, w: b.len }, `second track with ${n}`); else yes(s, 1, { k: 'claim', r: b.id, c: null, w: b.len }, `second track with ${n}`);
}
// ---- drawing tickets
{
  const s = going(2, 8), p = s.players[0]; s.turn = 0; const had = p.tickets.length, pile = s.pile.length;
  yes(s, 0, { k: 'tickets' }, 'draw'); check(p.offer.length === 3 && s.turn === 0 && G.view(s, 1).players[0].choosing && !G.view(s, 1).players[0].offer, 'still on turn, offer hidden');
  no(s, 0, { k: 'deck' }, 'cards while choosing'); no(s, 0, { k: 'keep', t: [] }, 'keeping none'); yes(s, 0, { k: 'keep', t: [p.offer[1]] }, 'keep one');
  check(p.tickets.length === had + 1 && s.pile.length === pile - 1 && s.turn === 1, 'two go back'); no(s, 1, { k: 'keep', t: [0] }, 'nothing to choose from');
  s.pile = []; no(s, 1, { k: 'tickets' }, 'no tickets left'); no(s, 1, { k: 'pass' }, 'passing with a move to make'); no(s, 1, { k: 'dance' }, 'an unknown move'); no(s, 1, null, 'nothing');
}
// ---- the last round: everyone, the one who started it too, has one more turn
{
  const s = going(3, 11); s.turn = 1; s.players[1].trains = 2; yes(s, 1, { k: 'deck' }, 'a'); check(s.last === null, 'not before the turn ends'); yes(s, 1, { k: 'deck' }, 'b'); check(s.last !== null, 'the last round starts');
  const order = []; while (!s.over) { order.push(s.turn); const e = G.applyMove(s, s.turn, { k: 'deck' }); if (e) { check(false, e); break; } }
  check(order.join() === '2,2,0,0,1,1', `one last turn each: ${order}`); no(s, 0, { k: 'deck' }, 'after the end');
}
// ---- the end count, longest line and ties
{
  const s = going(2, 12), [p, q] = s.players, own = (seat, ...links) => links.forEach(([a, b]) => { s.owner[route(r => (r.a === a && r.b === b) || (r.a === b && r.b === a))] = seat; });
  const t = G.TICKETS.findIndex(x => G.ADJ[x.a].some(e => { const r = G.ROUTES[e.r], c = r.a === x.a ? r.b : r.a; return G.ADJ[c].some(f => { const w = G.ROUTES[f.r]; return (w.a === c ? w.b : w.a) === x.b; }); })), T = G.TICKETS[t];
  const mid = G.CITY.findIndex((_, c) => G.ROUTES.some(l => (l.a === c && l.b === T.a) || (l.b === c && l.a === T.a)) && G.ROUTES.some(l => (l.a === c && l.b === T.b) || (l.b === c && l.a === T.b)));
  own(0, [T.a, mid]); check(!G.ticketDone(s, 0, t), 'half a way is not joined'); own(0, [mid, T.b]); check(G.ticketDone(s, 0, t) && !G.ticketDone(s, 1, t), 'joined by two routes');
  const len = G.ROUTES.filter(r => s.owner[r.id] === 0).reduce((a, r) => a + r.len, 0); check(G.longestLine(s, 0).len === len && G.longestLine(s, 1).len === 0, 'the line through both');
  const miss = G.TICKETS.findIndex((_, i) => i !== t && !G.ticketDone(s, 0, i)); p.tickets = [t, miss]; q.tickets = [miss]; p.points = 20; q.points = 50; p.trains = 1; s.turn = 0;
  while (!s.over) if (G.applyMove(s, s.turn, { k: 'deck' })) break;
  check(p.res.plus === T.points && p.res.minus === G.TICKETS[miss].points && p.res.bonus === G.LONGEST && p.res.total === 20 + T.points - G.TICKETS[miss].points + G.LONGEST && q.res.bonus === 0 && q.res.missed === 1, 'the count');
  const rank = f => { const z = clone(s); f(z.players); return G.ranking(z)[0].seat; };
  check(rank(ps => { ps[0].res.total = ps[1].res.total = 9; }) === 0, 'a tie goes to more tickets'); check(rank(ps => { ps[0].res.total = ps[1].res.total = 9; ps[0].res.done = 0; ps[1].res.line = 99; }) === 1, 'then the longer line');
  check(G.view(s, 1).players[0].tickets.length === 2, 'tickets are shown at the end');
}
// a loop: each route counts once
{
  const s = going(2, 13); G.ROUTES.filter(r => r.a === 0 || r.b === 0).forEach(r => { if (r.twin === null || r.id < r.twin) s.owner[r.id] = 0; });
  const two = G.ADJ[0].map(e => G.ROUTES[e.r]).filter(r => s.owner[r.id] === 0).map(r => r.len).sort((a, b) => b - a); check(G.longestLine(s, 0).len === two[0] + (two[1] || 0), 'a star of routes: the two longest');
}
// ---- hidden: hands, tickets, deck, pile and seed; and the bots don't read them
{
  const s = going(4, 14); for (const m of ['deck', 'deck', 'deck']) yes(s, s.turn, { k: m }, 'deck');
  for (const you of [0, 2, null, undefined, -1]) {
    const v = G.view(s, you), t = JSON.stringify(v);
    check(!/"(deck|discard|pile|rs|back)":/.test(t) && v.deckCount === s.deck.length + s.discard.length && v.pileCount === s.pile.length, 'deck, pile and seed are left out');
    v.players.forEach((p, i) => check((i === you) === ('hand' in p) && (i === you) === ('tickets' in p) && (i === you) === ('fresh' in p) && !(i !== you && 'offer' in p) && p.cards === G.cardCount(s.players[i].hand), `seat ${i} seen by ${you}`));
  }
  const t = clone(s); t.deck.reverse(); t.pile.reverse(); t.rs = 12345; t.players.forEach((p, i) => { if (i !== s.turn) { p.tickets = [0, 1, 2].slice(0, p.tickets.length); const n = G.cardCount(p.hand); p.hand = hand({ v: n }); } });
  for (const lv of ['easy', 'medium', 'hard']) check(JSON.stringify(G.rankMoves(s, s.turn, seeded(1), lv)) === JSON.stringify(G.rankMoves(t, t.turn, seeded(1), lv)), `the ${lv} bot reads nothing hidden`);
}
// ---- bots of every level play whole games, never refused; collect the suggested moves
let games = 0; const texts = new Set(G.ROUTES.map(r => G.describe(deal(), 0, { k: 'claim', r: r.id, c: r.c || 'b', w: 1 })));
G.TICKETS.forEach((_, i) => texts.add(G.describe(deal(), 0, { k: 'keep', t: [i, (i + 1) % 36] })));
for (const quick of [false, true]) for (let n = 2; n <= 5; n++) for (const level of ['easy', 'medium', 'hard']) {
  const s = deal(n, 100 * n + quick, { quick }), rnd = seeded(7 * n); let moves = 0;
  while (!G.isOver(s) && moves++ < 900) {
    const seat = G.actor(s);
    if (level === 'medium') { const tips = G.suggest(s, seat); check(tips.length > 0, 'a suggestion'); tips.forEach(t => { texts.add(t.text); check(G.applyMove(clone(s), seat, t.move) === null, `legal suggestion ${t.text}`); }); }
    const err = G.applyMove(s, seat, levelMove(G, s, seat, level, rnd)); if (err) { check(false, `${level} bot refused at ${n} seats: ${err}`); break; }
    if (cardsIn(s) !== ALL_CARDS) { check(false, 'a card was lost'); break; }
  }
  check(G.isOver(s) && s.players.every(p => p.trains >= 0 && Number.isInteger(p.res.total)), `${n} seats ${level}${quick ? ' quick' : ''} finished`); games++;
}
// ---- words: every key in every look, and no English left in an error or a suggested move
{
  const EN = skinOf(''), shape = (a, b, at, look) => { for (const k in a) { if (k === 'rules') continue; if (typeof a[k] !== typeof b[k]) check(false, `${look} has no ${at}${k}`); else if (a[k] && typeof a[k] === 'object') { if (Array.isArray(a[k])) check(b[k].length === a[k].length && b[k].every(Boolean), `${look} ${at}${k} length`); else shape(a[k], b[k], `${at}${k}.`, look); } } };
  check(errors.size >= 18, `errors met: ${errors.size}`);
  for (const look of ['desi', 'bangla']) {
    const W = skinOf(look), say = swapper(W); shape(EN, W, '', look);
    for (const t of [...errors, ...texts]) { const x = say(t); check(look === 'bangla' ? !/[A-Za-z]{2}/.test(x) : x !== t && !/\b(the|your|card|keep|claim|with|take|draw|route|colour|red|blue|green|yellow|violet|black|wild|and)\b/i.test(x), `${look}: "${t}" -> "${x}"`); }
    check(skinned(look).length === skinned('').length && skinned(look).every(x => x.title && x.text && x.art && !/undefined|NaN/.test(x.art + x.text)), `${look} slides`);
    check(new Set(W.city).size === 24, `${look} cities`);
  }
  const s = going(4, 15); s.owner[3] = 0; const v = G.view(s, 0);
  for (const look of ['', 'desi', 'bangla']) { const svg = mapSVG(v, { skin: look, city: skinOf(look).city, marks: ['1', '2', '3', '4'], hot: new Set(), can: new Set(), shut: new Set(), fresh: 3, title: 'x', label: i => skinOf(look).city[i] }); check(!/undefined|NaN|null/.test(svg) && (svg.match(/data-city=/g) || []).length === 24, `${look || 'classic'} map drawn`); }
}
if (failed) { console.log(`${failed} Railspan check(s) failed`); process.exit(1); }
console.log(`OK railspan: ${games} bot games; tickets, cards, routes, doubles, the last round, the count, hidden cards and ${errors.size} errors and ${texts.size} suggestions in both looks checked`);
