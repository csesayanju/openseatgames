// Masterhall rules: yields by skill, growing and retiring, hall seats, powers and bonuses, squeezing in, commissions,
// hiring, rest, free new workers, the end and its ties, the hidden deck, bots of every level never refused
// (2 to 4 seats, full and quick), and every error and suggested move worded in Desi and Bangla.
import * as G from '../web/games/masterhall/engine.js';
import { levelMove } from '../web/games/levels.js';
import { skinOf } from '../web/games/masterhall/view.js';
import { skinned } from '../web/games/masterhall/howto.js';
import { swapper } from '../web/games/reword.js';

let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.log('FAIL ' + what); } };
const seats = n => Array.from({ length: n }, () => ({ bot: true }));
/** A small seeded random source. */
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const errors = new Set(); // every refusal met below, checked for words at the end
const no = (s, seat, m, what) => { const e = G.applyMove(s, seat, m); if (e) errors.add(e); check(!!e, `refused: ${what}`); return e; };
const yes = (s, seat, m, what) => { const e = G.applyMove(s, seat, m); check(e === null, `${what}: ${e}`); };
const job = (w, s, c) => (c ? { k: 'work', w, s, c } : { k: 'work', w, s });
const deal = (n = 2, seed = 1, o) => G.setup(seats(n), seeded(seed), o);
/** Seat `to` plays again: everybody else is at home. */
const only = (s, to) => { s.players.forEach((p, i) => { p.out = i !== to; }); s.turn = to; };

// ---- setup, seeded
{
  const a = deal(4, 9), b = deal(4, 9), c = deal(4, 10);
  check(JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(a.deck) !== JSON.stringify(c.deck), 'the seed decides the deck');
  check(a.rounds === 8 && deal(4, 9, { quick: true }).rounds === 5, 'full and quick lengths');
  check(a.display.length === G.DISPLAY && a.display.length + a.deck.length === 36 && new Set([...a.display, ...a.deck]).size === 36, '36 commissions, 5 shown');
  check(a.players.every(p => p.workers.length === 3 && p.workers.every(w => w.sk === 1)), 'three apprentices at skill 1');
  check(a.players.map(p => p.coins).join() === '3,5,4,3' && deal(3).players.map(p => p.coins).join() === '4,3,4' && deal(2).players.map(p => p.coins).join() === '4,3' && deal(3, 1, { quick: true }).players.map(p => p.coins).join() === '4,3,4', 'coins by seat');
  check(a.players.map(p => p.clay + p.wood).join() === '0,0,2,2', 'a small start for seats 3 and 4');
}

// ---- jobs: more skill gives more, and every job adds one skill
{
  const s = deal(), p = s.players[0]; p.workers.forEach((w, i) => { w.sk = i + 1; });
  yes(s, 0, job(0, 'clay'), 'clay'); only(s, 0);
  yes(s, 0, job(1, 'wood'), 'wood'); only(s, 0);
  check(p.clay === 2 && p.wood === 3 && p.workers[0].sk === 2 && p.workers[1].sk === 3, 'skill 1 gives 2, skill 2 gives 3, and both learn');
  no(s, 0, job(0, 'pig'), 'the same worker twice in a round');
  s.shops.craft = []; yes(s, 0, job(2, 'craft'), 'craft');
  check(p.pieces === 2 && p.clay === 0 && p.wood === 1, 'crafting stops when the clay runs out');
  check(s.round === 1 && s.turn === 1 && p.workers.every(w => w.at === null) && s.shops.clay.length === 0, 'the round ends, everyone comes home, the next player starts');
}
// ---- retiring, hall seats and powers
{
  const s = deal(2, 2), p = s.players[0]; p.workers[0].sk = 4;
  yes(s, 0, job(0, 'market'), 'market');
  check(p.coins === 9 && s.retiring && s.turn === 0 && p.workers.length === 2, 'the fourth job: leaves the house and must choose a hall');
  no(s, 0, job(1, 'clay'), 'a job before the hall'); no(s, 0, { k: 'retire', h: 'kitchen' }, 'an unknown hall'); no(s, 1, { k: 'retire', h: 'purse' }, 'not your turn');
  yes(s, 0, { k: 'retire', h: 'purse' }, 'retire');
  check(p.points === 6 && s.halls.purse.length === 1 && s.turn === 1, 'the first seat gives 6');
  s.players[1].workers[0].sk = 4; yes(s, 1, job(0, 'clay'), 'clay'); yes(s, 1, { k: 'retire', h: 'purse' }, 'second seat');
  check(s.players[1].points === 4, 'the second seat gives 4');
  only(s, 0); s.shops.wood = []; p.workers[0].sk = 4; yes(s, 0, job(1, 'wood'), 'wood');
  no(s, 0, { k: 'retire', h: 'purse' }, 'a hall with as many seats taken as players');
  yes(s, 0, { k: 'retire', h: 'school' }, 'school');
  only(s, 0); const coins = p.coins; yes(s, 0, { k: 'rest' }, 'rest');
  check(p.coins === coins + 2, 'the counting hall pays 2 coins a round');
  check(p.workers.length === 2 && p.workers[1].sk === 2 && p.workers[0].sk === 1, 'a new worker comes free, at skill 2 with the school; a rested one keeps their skill');
  // every hall full: a master still gives a point
  G.HALLS.forEach(h => { s.halls[h] = [{ p: 0, w: 90 }, { p: 1, w: 91 }]; }); only(s, 0); p.workers[0].sk = 4; const before = p.points;
  yes(s, 0, job(p.workers[0].id, 'market'), 'market'); check(p.points === before + G.NO_SEAT && !s.retiring, 'no seat left');
}
// ---- the powers
{
  const s = deal(2, 3), p = s.players[0]; p.masters = ['stores', 'makers', 'patrons'].map(h => ({ h, w: 50, pts: 0 }));
  check(G.yieldOf(p, 'clay', 1) === 3 && G.yieldOf(p, 'deliver', 2) === 3, 'stores +1, patrons +1');
  yes(s, 0, job(0, 'craft'), 'the makers can craft from nothing'); check(p.pieces === 1, 'makers +1 piece');
}
// ---- full workshops and squeezing in
{
  const s = deal(2, 4), [p, q] = s.players;
  yes(s, 0, job(0, 'clay'), 'clay'); no(s, 1, job(0, 'clay'), 'equal skill into a full workshop');
  q.workers[0].sk = 2; q.coins = 0; no(s, 1, job(0, 'clay'), 'no coin to squeeze in');
  q.coins = 1; yes(s, 1, job(0, 'clay'), 'squeeze in'); check(q.coins === 0 && p.coins === 5 && q.clay === 3 && s.log[0].fee === 1 && s.log[0].to === 0, 'the coin goes to the last player there');
  s.turn = 1; q.workers[1].sk = 3; q.coins = 2; yes(s, 1, job(1, 'clay'), 'squeeze past your own'); check(q.coins === 1 && p.coins === 5, 'your own place: the coin goes to the bank');
  s.turn = 0; yes(s, 0, job(1, 'market'), 'market'); s.turn = 1; yes(s, 1, job(2, 'market'), 'the market is never full');
  const t = deal(3, 4); yes(t, 0, job(0, 'pig'), 'a'); yes(t, 1, job(0, 'pig'), 'two places with three players'); no(t, 2, job(0, 'pig'), 'the third');
}
// ---- commissions
{
  const s = deal(2, 5), p = s.players[0]; const again = () => { only(s, 0); G.SHOPS.forEach(k => { s.shops[k] = []; }); p.workers.forEach(w => { w.at = null; }); };
  s.display = ['doorbell#1', 'tiles#1', 'toys#1', 'greatclock#1', 'oven#1'];
  no(s, 0, job(0, 'deliver', 'doorbell#1'), 'deliver with none open'); no(s, 0, job(0, 'take'), 'no commission named'); no(s, 0, job(0, 'take', 'nothing#1'), 'one not on the board');
  yes(s, 0, job(0, 'take', 'greatclock#1'), 'take'); check(p.orders.join() === 'greatclock#1' && s.display.length === 5 && p.coins === 4, 'taken and refilled; skill 1 brings no coins');
  again(); p.workers[1].sk = 4; yes(s, 0, job(1, 'take', 'doorbell#1'), 'take'); yes(s, 0, { k: 'retire', h: 'makers' }, 'retire'); check(p.coins === 7, 'skill 4 brings 3 coins in advance');
  const o = G.order('doorbell#1'), big = G.order('greatclock#1'), fresh = p.workers.find(w => w.id === 2);
  again(); no(s, 0, job(2, 'deliver', 'doorbell#1'), 'goods missing'); no(s, 0, job(2, 'deliver', 'tiles#1'), 'not yours');
  check(G.blocked(s, 0, fresh, 'deliver') === 'You have no commission this worker can deliver yet.', 'nothing deliverable'); errors.add(G.blocked(s, 0, fresh, 'deliver'));
  Object.assign(p, { clay: 20, wood: 20, pig: 20, pieces: 20 }); no(s, 0, job(2, 'deliver', 'greatclock#1'), 'too little skill');
  const pts = p.points; yes(s, 0, job(2, 'deliver', 'doorbell#1'), 'deliver');
  check(p.points === pts + o.points + 1 && p.pieces === 20 - (o.need.p || 0) && p.done.length === 1, 'points plus skill, goods paid');
  again(); p.workers[0].sk = big.skill; p.orders.push('a#1', 'b#1'); no(s, 0, job(0, 'take', s.display[0]), 'a fourth open commission'); p.orders.length = 1;
  s.display = []; no(s, 0, job(0, 'take', 'x#1'), 'an empty board');
}
// ---- hiring
{
  const s = deal(2, 6), p = s.players[0]; no(s, 0, job(0, 'hire'), 'too few coins'); no(s, 0, job(0, 'craft'), 'nothing to craft with');
  p.coins = 6; yes(s, 0, job(0, 'hire'), 'hire'); check(p.coins === 1 && p.workers.length === 4 && p.workers[3].new && G.idle(p).length === 2, '6 less the skill; starts next round');
  only(s, 0); p.coins = 9; no(s, 0, job(1, 'hire'), 'a fifth worker'); no(s, 0, job(3, 'clay'), 'working before the next round');
  no(s, 0, null, 'nonsense'); no(s, 0, { k: 'dance' }, 'an unknown move'); no(s, 0, job(1, 'moon'), 'an unknown workshop');
}
// ---- the end: bonuses, coins, open commissions, ties
{
  const s = deal(2, 7), [p, q] = s.players; s.round = 7;
  Object.assign(p, { coins: 7, clay: 3, wood: 2, pig: 0, pieces: 0, points: 10, orders: ['toys#1'], done: ['x#1'], sent: 5, masters: [{ h: 'stores', w: 9, pts: 0 }, { h: 'makers', w: 8, pts: 0 }] });
  // 10 + 2 (coins) + 2 (5 goods) + 2 (5 pieces) - 2 (one open) = 14
  check(G.total(p) === 14, `end count ${G.total(p)}`);
  p.clay = 99; check(G.bonusEach(p, 'stores') === G.BONUS_MAX, 'a bonus is 5 at most'); p.clay = 3;
  Object.assign(q, { points: 13, coins: 3, done: ['a#1', 'b#1'] }); q.out = true; yes(s, 0, { k: 'rest' }, 'the last rest');
  check(s.over && p.final === 14 && q.final === 14 && G.ranking(s)[0].seat === 1, 'a tie goes to more commissions');
  q.done.length = 1; check(G.ranking(s)[0].seat === 0, 'then to more coins'); no(s, 0, { k: 'rest' }, 'a move after the end');
}
// ---- the deck stays hidden, and the bots don't read it
{
  const s = deal(3, 8), v = G.view(s, 0); check(v.deck === undefined && v.deckCount === s.deck.length && !s.deck.some(c => JSON.stringify(v).includes(`"${c}"`)), 'the deck is not in the view');
  const t = JSON.parse(JSON.stringify(s)); t.deck.reverse();
  check(JSON.stringify(G.botMove(s, 0, seeded(1), 'hard')) === JSON.stringify(G.botMove(t, 0, seeded(1), 'hard')), 'a bot never reads the deck');
}

// ---- bots of every level play whole games, never refused; collect the suggested moves
let games = 0; const texts = new Set();
for (const quick of [false, true]) for (let n = 2; n <= 4; n++) for (const level of ['easy', 'medium', 'hard']) for (let k = 0; k < 2; k++) {
  const s = deal(n, 100 * n + k, { quick }), rnd = seeded(7 * n + k); let moves = 0;
  while (!G.isOver(s) && moves++ < 600) {
    const seat = G.actor(s);
    if (level === 'easy') { const tips = G.suggest(s, seat); check(tips.length > 0 && tips.every(t => t.text && G.legalMoves(s).some(m => JSON.stringify(m) === JSON.stringify(t.move))), 'suggestions are legal'); tips.forEach(t => texts.add(t.text)); G.legalMoves(s).forEach(m => texts.add(G.describe(s, seat, m))); }
    const err = G.applyMove(s, seat, levelMove(G, s, seat, level, rnd)); if (err) { check(false, `${level} bot refused at ${n} seats: ${err}`); break; }
  }
  check(G.isOver(s) && s.players.every(p => Number.isInteger(p.final) && p.workers.length <= G.MAX_WORKERS), `${n} seats ${level}${quick ? ' quick' : ''} finished`);
  games++;
}

// ---- words: every key in every look, and no English left in an error or a suggested move
{
  const EN = skinOf(''), shape = (a, b, at, look) => { for (const k in a) { if (k === 'coinsN' || k === 'rules') continue; if (typeof a[k] !== typeof b[k]) check(false, `${look} has no ${at}${k}`); else if (a[k] && typeof a[k] === 'object') { if (Array.isArray(a[k])) check(b[k].length === a[k].length && new Set(b[k]).size === b[k].length, `${look} ${at}${k}: as many, all different`); else shape(a[k], b[k], `${at}${k}.`, look); } } };
  for (const look of ['desi', 'bangla']) {
    const W = skinOf(look), say = swapper(W); shape(EN, W, '', look);
    for (const t of [...errors, ...texts]) { const x = say(t); check(look === 'bangla' ? !/[A-Za-z]{2}/.test(x) : x !== t && !/\b(the|your|worker|points? to|coin|hire|take|deliver|then|craft|clay|timber|pigment)\b/i.test(x), `${look}: "${t}" -> "${x}"`); }
    check(skinned(look).length === skinned('').length && skinned(look).every(x => x.title && x.text && x.art && !/undefined|NaN/.test(x.art + x.text)), `${look} slides`);
  }
}

if (failed) { console.log(`${failed} Masterhall check(s) failed`); process.exit(1); }
console.log(`OK masterhall: ${games} bot games; skill, retiring, halls, squeezing in, commissions, hiring, the end and ${errors.size} errors and ${texts.size} suggestions in both looks checked`);
