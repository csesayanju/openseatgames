// Pollbury rules: the town and its questions, answering, prices, winning voters, holding districts, skills and perks,
// swaps, moves, favour cards, the shield against ganging up, the end and its ties, hidden cards, questions and decks,
// bots of every level never refused (2 to 5 seats, full and quick), and every error and suggested move worded in Desi
// and Bangla.
import * as G from '../web/games/pollbury/engine.js';
import { QUESTIONS, PAIRS } from '../web/games/pollbury/questions.js';
import { levelMove } from '../web/games/levels.js';
import { skinOf } from '../web/games/pollbury/view.js';
import { mapSVG } from '../web/games/pollbury/map.js';
import { skinned } from '../web/games/pollbury/howto.js';
import { swapper } from '../web/games/reword.js';

let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.log('FAIL ' + what); } };
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const errors = new Set(), clone = x => JSON.parse(JSON.stringify(x));
const no = (s, m, what, seat = s.turn) => { const before = JSON.stringify(s), e = G.applyMove(s, seat, m); if (e) errors.add(e); check(!!e && JSON.stringify(s) === before, `refused and unchanged: ${what} (${e})`); };
const yes = (s, m, what) => { const e = G.applyMove(s, s.turn, m); check(e === null, `${what}: ${e}`); };
const bag = o => ({ pie: 0, poster: 0, tea: 0, tune: 0, ...o });
const start = (n = 2, seed = 1, o) => G.setup(Array.from({ length: n }, () => ({ bot: true })), seeded(seed), o);
/** Seat 0 on turn, past its question, with nothing in hand and clean styles; extras set by the caller. */
const ready = (n = 3, goods = {}, o) => {
  const s = start(n, 1, o); s.first = s.turn = 0; yes(s, { k: 'answer', a: 0 }, 'answer');
  s.players.forEach(p => { p.goods = bag({}); p.cards = []; for (const k of G.STYLES) p.lean[k] = 0; }); s.players[0].goods = bag(goods); return s;
};

// ---- the town and the questions
G.DISTRICTS.forEach((d, i) => { check(d.a !== d.b && d.next.every(j => G.DISTRICTS[j].next.includes(i)) && !d.next.includes(i), `${d.name}: neighbours both ways`); });
check(new Set(G.DISTRICTS.map(d => d.perk)).size === G.ND, 'every district has its own perk');
for (const set of [G.DOORS, G.QUICK_DOORS]) for (const n of [2, 3, 4, 5]) check(set[n].length === G.ND && set[n].every(x => x % 2 === 1 && G.VOTES[x] > G.majority(x)), `doors for ${n}`);
check(QUESTIONS.length >= 60 && new Set(QUESTIONS.map(q => q.q)).size === QUESTIONS.length, 'at least 60 different questions');
check(QUESTIONS.every((q, i) => q.ways.length === 2 && q.ways.every((w, k) => w.text && w.goods.length === 3 && w.style === PAIRS[Math.floor(i / 6)][k])), 'two stands each, 3 goods, two styles');
for (const st of G.STYLES) check(QUESTIONS.flatMap(q => q.ways).filter(w => w.style === st).length === 24, `${st} comes up as often as the others`);
for (const n of [2, 3, 4, 5]) check(n * G.DAYS[n] <= QUESTIONS.length, `no question twice with ${n}`);

// ---- answering
{
  const s = start(3, 4), a = s.turn, p = s.players[a], q = p.q, had = G.sizeOf(p.goods), up = s.questions[s.questions.length - 1];
  no(s, { k: 'end' }, 'ending before answering'); no(s, { k: 'answer', a: 2 }, 'a third stand'); no(s, { k: 'answer', a: 0 }, 'out of turn', (a + 1) % 3); no(s, null, 'nothing'); 
  yes(s, { k: 'answer', a: 1 }, 'answer'); check(G.sizeOf(p.goods) === had + 3 && p.lean[QUESTIONS[q].ways[1].style] === 1 && s.phase === 'act' && p.q === up, 'goods, a step, and the next question');
  no(s, { k: 'answer', a: 0 }, 'a second answer'); no(s, { k: 'dance' }, 'unknown');
  const t = start(2, 5); t.players[t.turn].goods = bag({ pie: 9 }); yes(t, { k: 'answer', a: 0 }, 'answer'); check(G.sizeOf(t.players[t.log[0].p].goods) === G.HOLD || t.log[1].k === 'answer', 'no more than you can carry');
}
// ---- winning voters and holding a district
{
  check(JSON.stringify([1, 2, 3].map(n => G.sizeOf(G.price(0, n)))) === '[2,3,4]', 'prices');
  const s = ready(3, { poster: 4, tea: 4 }); // Station Road: posters and tea, 9 doors
  no(s, { k: 'win', d: 0, n: 4 }, 'four at once'); no(s, { k: 'win', d: 9, n: 1 }, 'no such district'); no(s, { k: 'win', d: 1, n: 1 }, 'wrong goods');
  yes(s, { k: 'win', d: 0, n: 3 }, 'three'); check(s.voters[0][0] === 3 && G.sizeOf(s.players[0].goods) === 4 && s.held[0] === null, 'three voters for four goods');
  s.players[0].goods = bag({ poster: 1, tea: 1 }); s.voters[0][0] = 4; yes(s, { k: 'win', d: 0, n: 1 }, 'the fifth'); check(s.held[0] === 0 && G.tally(s, 0).total === G.VOTES[9], 'more than half of nine holds it');
  s.players[0].goods = bag({ poster: 1, tea: 1 }); no(s, { k: 'win', d: 0, n: 1 }, 'a held district');
  s.voters[4] = [2, 1, 0]; check(G.tally(s, 0).total === G.VOTES[9] + 2 && G.tally(s, 1).total === 1, 'voters elsewhere are 1 each');
  s.voters[1] = [4, 5, 1]; s.doors[1] = 11; s.players[0].goods = bag({ tune: 2, poster: 1 }); no(s, { k: 'win', d: 1, n: 2 }, 'too few doors');
  s.voters[1] = [5, 5, 1]; check(s.held[1] === null, 'a full district without a majority stays undecided');
  const g = G.answerGain(s, 0, 0, 0); check(G.sizeOf(g.goods) === 4 && g.goods.poster === bag(Object.fromEntries(G.GOODS.map(x => [x, QUESTIONS[0].ways[0].goods.filter(y => y === x).length]))).poster + 1, 'the perk of Station Road');
}
// ---- swaps
{
  const s = ready(2, { pie: 3, tea: 1 }); no(s, { k: 'swap', g: 'pie', to: 'pie' }, 'the same'); no(s, { k: 'swap', g: 'tea', to: 'pie' }, 'only one');
  yes(s, { k: 'swap', g: 'pie', to: 'tune' }, 'two for one'); check(s.players[0].goods.pie === 1 && s.players[0].goods.tune === 1, 'swapped');
  s.players[0].lean.tinker = 2; yes(s, { k: 'swap', g: 'pie', to: 'tea' }, 'a Tinker swaps one for one'); no(s, { k: 'swap', g: 'tune', to: 'tea' }, 'once a turn');
  s.did.swap = false; s.players[0].lean.tinker = 4; yes(s, { k: 'swap', g: 'tune', to: 'pie' }, 'and one for two later'); check(s.players[0].goods.pie === 2, 'two goods');
}
// ---- moving voters, and leaving a rival alone
{
  const s = ready(3, { pie: 5 }); s.voters[0] = [2, 2, 0]; s.voters[3] = [0, 0, 1];
  no(s, { k: 'move', p: 0, d: 0, e: 6 }, 'not next door'); no(s, { k: 'move', p: 2, d: 0, e: 1 }, 'no such voter'); no(s, { k: 'move', p: 7, d: 0, e: 1 }, 'no such seat');
  yes(s, { k: 'move', p: 1, d: 0, e: 1 }, "a rival's voter"); check(s.players[0].goods.pie === 3 && s.players[1].calm && s.voters[1][1] === 1, 'two goods, and a shield');
  no(s, { k: 'move', p: 0, d: 0, e: 1 }, 'a second move'); s.held[6] = 0; yes(s, { k: 'move', p: 0, d: 0, e: 1 }, 'The Orchards: two moves'); check(s.players[0].goods.pie === 2, 'one good');
  yes(s, { k: 'end' }, 'end'); yes(s, { k: 'answer', a: 0 }, 'seat 1 answers'); check(!s.players[1].calm, 'the shield goes at your own turn'); s.players[1].calm = true;
  yes(s, { k: 'end' }, 'end'); yes(s, { k: 'answer', a: 0 }, 'seat 2'); s.players[2].goods = bag({ tea: 4 }); no(s, { k: 'move', p: 1, d: 1, e: 0 }, 'a shielded candidate');
  s.players[1].calm = false; s.players[1].lean.clipboard = 4; no(s, { k: 'move', p: 1, d: 1, e: 0 }, 'a full Clipboard'); s.players[1].lean.clipboard = 0;
  s.players[2].goods = bag({}); no(s, { k: 'move', p: 1, d: 1, e: 0 }, 'no goods'); s.players[0].lean.gardener = 2; check(G.movePrice(s, 0, 0) === 0 && G.movePrice(s, 0, 1) === 2, 'a Gardener moves own voters free');
  s.players[2].goods = bag({ tea: 4 }); s.voters[0] = [4, 4, 1]; s.doors[0] = 9; no(s, { k: 'move', p: 0, d: 1, e: 0 }, 'a full district');
}
// ---- favour cards
{
  const s = ready(3, { pie: 6, tea: 4 }), p = s.players[0]; yes(s, { k: 'favour' }, 'buy'); check(p.cards.length === 1 && G.sizeOf(p.goods) === 8, 'two goods a card'); no(s, { k: 'favour' }, 'two in one turn');
  s.did.bought = false; p.cards = ['walk', 'walk', 'walk']; no(s, { k: 'favour' }, 'a fourth card'); p.cards = []; const f = s.favours; const full = f.length; s.favours = []; s.used = []; no(s, { k: 'favour' }, 'an empty deck'); s.used = f; p.goods = bag({}); no(s, { k: 'favour' }, 'no goods for a card');
  p.lean.story = 2; s.held[2] = 0; yes(s, { k: 'favour' }, 'free with both discounts'); check(p.cards.length === 1 && s.used.length === 0 && s.favours.length === full - 1, 'played cards are shuffled back in'); s.held[2] = null; p.lean.story = 0;
  const play = (c, m, set) => { const t = clone(s); t.players[0].cards = [c]; t.did.played = false; t.voters = [[2, 1, 0], [1, 0, 1], [0, 0, 0], [0, 0, 0], [0, 3, 0], [0, 0, 0], [0, 0, 0]]; if (set) set(t); const e = G.applyMove(t, 0, { k: 'play', c, ...m }); if (e) errors.add(e); return [t, e]; };
  let [t, e] = play('cousins', { d: 0, e: 1 }); check(!e && t.voters[0][0] === 3 && t.voters[1][0] === 2 && !t.players[0].cards.length && t.used[0] === 'cousins', 'cousins'); check(play('cousins', { d: 0, e: 6 })[1] && play('cousins', { d: 0, e: 0 })[1], 'cousins next door only');
  [t, e] = play('market', {}); check(!e && G.sizeOf(t.players[0].goods) === 4, 'hamper'); check(play('market', {}, x => { x.players[0].goods = bag({ pie: 10 }); })[1], 'no room');
  [t, e] = play('mixup', { d: 0, e: 4, p: 1 }); check(!e && t.voters[0].join() === '1,2,0' && t.voters[4].join() === '1,2,0' && t.players[1].calm, 'mix-up'); check(play('mixup', { d: 0, e: 4, p: 0 })[1] && play('mixup', { d: 0, e: 4, p: 2 })[1], 'mix-up needs a rival there');
  [t, e] = play('gossip', { d: 0, p: 1 }); check(!e && t.voters[0].join() === '3,0,0' && t.players[1].calm, 'gossip'); check(play('gossip', { d: 4, p: 1 })[1] && play('gossip', { d: 0, p: 1 }, x => { x.players[1].calm = true; })[1], 'gossip: a voter there, and no shield');
  [t, e] = play('works', { d: 4 }); check(!e && t.shut[4] === 0, 'road works'); { t.players[0].goods = bag({ pie: 5, tea: 5 }); no(t, { k: 'win', d: 4, n: 1 }, 'closed to everyone'); yes(t, { k: 'end' }, 'end'); yes(t, { k: 'answer', a: 0 }, 'a'); t.players[1].goods = bag({ pie: 5, tea: 5 }); no(t, { k: 'move', p: 1, d: 4, e: 0 }, 'closed to movers'); yes(t, { k: 'end' }, 'e'); yes(t, { k: 'answer', a: 0 }, 'a'); yes(t, { k: 'end' }, 'e'); check(t.turn === 0 && t.shut[4] === null, 'open again at its turn'); }
  [t, e] = play('walk', { d: 0, e: 6 }); check(!e && t.voters[0][0] === 0 && t.voters[6][0] === 2, 'dog walk'); check(play('walk', { d: 2, e: 6 })[1], 'nobody to walk');
  [t, e] = play('photo', { s: 'host' }); check(!e && t.players[0].lean.host === 1, 'photo'); check(play('photo', { s: 'king' })[1] && play('works', { d: 12 })[1], 'photo and works need a target');
  s.players[0].cards = ['photo']; s.did.played = true; no(s, { k: 'play', c: 'photo', s: 'host' }, 'two cards in one turn'); no(s, { k: 'play', c: 'walk', d: 0, e: 1 }, 'a card not held');
}
// ---- skills
{
  const s = ready(3, { poster: 6, tea: 4 }), p = s.players[0]; p.lean.host = 2; check(G.brings(s, 0, 0, 1) === 1 && G.brings(s, 0, 0, 3) === 4, 'a Host: four for three'); yes(s, { k: 'win', d: 0, n: 3 }, 'host'); check(s.voters[0][0] === 4 && G.brings(s, 0, 0, 3) === 3, 'once a turn');
  p.lean.host = 4; s.did.extra = false; check(G.brings(s, 0, 0, 1) === 2, 'later with any win'); p.lean.host = 0;
  no(s, { k: 'grow', d: 0 }, 'no Gardener'); p.lean.gardener = 4; no(s, { k: 'grow', d: 1 }, 'two voters first'); no(s, { k: 'grow', d: 8 }, 'grow nowhere'); yes(s, { k: 'grow', d: 0 }, 'grow'); check(s.voters[0][0] === 5 && s.held[0] === 0, 'a free voter, and the district'); no(s, { k: 'grow', d: 0 }, 'grow once');
  no(s, { k: 'charm', d: 1, p: 1 }, 'no Storyteller'); p.lean.story = 4; p.goods = bag({ pie: 2 }); s.voters[1] = [0, 2, 0]; no(s, { k: 'charm', d: 1, p: 1 }, 'a voter of your own first'); s.voters[1] = [1, 2, 0]; no(s, { k: 'charm', d: 1, p: 0 }, 'yourself'); yes(s, { k: 'charm', d: 1, p: 1 }, 'charm'); check(s.voters[1].join() === '2,1,0' && G.sizeOf(p.goods) === 0 && s.players[1].calm, 'won over');
  p.lean.clipboard = 2; const way = QUESTIONS[3].ways[0], g = G.answerGain({ ...s, held: s.held.map(() => null) }, 0, 3, 0); check(G.sizeOf(g.goods) === 4 && g.goods[way.goods[0]] === way.goods.filter(x => x === way.goods[0]).length + 1, 'a Clipboard: one more of the first good');
  const k = ready(3, {}, { quick: true }); k.players[0].lean.host = 1; check(G.skill(k, 0, 'host') === 1 && (k.players[0].lean.host = 2, G.skill(k, 0, 'host') === 2), 'skills come sooner in a quick game');
}
// ---- the end and ties
{
  const s = ready(2, { pie: 2, tea: 1 }); s.held = [0, 0, 0, 1, null, 1, 1]; s.doors[4] = 11; s.voters[4] = [4, 0]; yes(s, { k: 'win', d: 4, n: 2 }, 'the last district'); check(s.over && G.isOver(s) && G.actor(s) === null && G.ranking(s)[0].seat === 0, 'over when every district is held'); no(s, { k: 'end' }, 'after the end', 0);
  const t = start(3, 9, { quick: true }); let turns = 0; while (!t.over && turns < 99) { yes(t, { k: 'answer', a: 0 }, 'a'); yes(t, { k: 'end' }, 'e'); turns++; } check(turns === 3 * G.QUICK_DAYS[3], 'or after the last day, with the same number of turns each');
  const r = ready(3); r.over = true; check(G.ranking(r)[0].seat === 2, 'all equal: the later seat'); r.voters[0] = [0, 1, 0]; check(G.ranking(r)[0].seat === 1, 'most votes');
  r.voters = r.voters.map(() => [0, 0, 0]); r.held[0] = 0; r.doors[0] = 3; r.voters[0] = [2, 0, 0]; r.voters[1] = [0, 5, 0]; check(G.ranking(r)[0].seat === 0 && G.tally(r, 0).total === G.tally(r, 1).total, 'a tie goes to more districts');
}
// ---- hidden: cards, next questions, decks and seed; and the bots don't read them
{
  const s = start(4, 14); for (let k = 0; k < 9; k++) { yes(s, { k: 'answer', a: k % 2 }, 'a'); G.applyMove(s, s.turn, { k: 'favour' }); yes(s, { k: 'end' }, 'e'); }
  check(s.players.some(p => p.cards.length), 'cards are held');
  for (const you of [0, 1, 2, 3, null, undefined, -1]) {
    const v = G.view(s, you);
    check(!('seed' in v || 'questions' in v || 'favours' in v || 'used' in v) && v.favourCount === s.favours.length + s.used.length, 'decks and seed are left out');
    v.players.forEach((p, i) => check((i === you) === ('cards' in p) && ('q' in p) === (i === you || i === s.turn) && p.cardCount === s.players[i].cards.length, `seat ${i} seen by ${you}`));
    check(!v.log.some(e => e.k === 'favour' && Object.keys(e).some(k => !['k', 'p', 'seq'].includes(k))), 'a bought card is not named');
  }
  yes(s, { k: 'answer', a: 0 }, 'answer'); check(!G.view(s, (s.turn + 1) % 4).players[s.turn].hasOwnProperty('q'), 'the question after next stays hidden');
  const t = clone(s); t.favours.reverse(); t.questions.reverse(); t.seed = 99; t.players.forEach((p, i) => { if (i !== s.turn) { p.cards = p.cards.map(() => 'photo'); p.q = 0; } });
  for (const lv of ['easy', 'medium', 'hard']) check(JSON.stringify(G.rankMoves(s, s.turn, seeded(1), lv)) === JSON.stringify(G.rankMoves(t, t.turn, seeded(1), lv)), `the ${lv} bot reads nothing hidden`);
}
// ---- bots of every level play whole games, never refused; collect the suggested moves
let games = 0; const texts = new Set(QUESTIONS.flatMap(q => q.ways.map(w => `Answer: ${w.text}`)));
for (const c of G.FAVOURS) texts.add(G.describe(start(), 0, { k: 'play', c, d: 0, e: 6 }));
for (const st of G.STYLES) texts.add(G.describe(start(), 0, { k: 'play', c: 'photo', s: st }));
for (const m of [{ k: 'grow', d: 4 }, { k: 'charm', d: 2, p: 1 }, { k: 'move', p: 0, d: 1, e: 0 }, { k: 'move', p: 1, d: 1, e: 0 }, { k: 'swap', g: 'pie', to: 'tune' }, { k: 'win', d: 3, n: 1 }, { k: 'favour' }, { k: 'end' }]) texts.add(G.describe(start(), 0, m));
for (const quick of [false, true]) for (let n = 2; n <= 5; n++) for (const level of ['easy', 'medium', 'hard']) {
  const s = start(n, 100 * n + quick, { quick }), rnd = seeded(7 * n); let moves = 0;
  while (!G.isOver(s) && moves++ < 1500) {
    const seat = G.actor(s);
    if (level === 'medium') { const tips = G.suggest(G.view(s, seat), seat); check(tips.length > 0, 'a suggestion'); tips.forEach(t => { texts.add(t.text); check(G.applyMove(clone(s), seat, t.move) === null, `legal suggestion ${t.text}`); }); }
    const m = levelMove(G, s, seat, level, rnd), err = G.applyMove(s, seat, m); if (err) { check(false, `${level} bot refused at ${n} seats: ${JSON.stringify(m)} ${err}`); break; }
    if (s.voters.some((row, d) => row.some(x => x < 0) || G.free(s, d) < 0) || s.players.some(p => G.sizeOf(p.goods) > G.HOLD || G.GOODS.some(g => p.goods[g] < 0) || p.cards.length > G.HAND)) { check(false, 'counts out of range'); break; }
    if (s.favours.length + s.used.length + s.players.reduce((a, p) => a + p.cards.length, 0) !== Object.values(G.COPIES).reduce((a, b) => a + b)) { check(false, 'a favour card was lost'); break; }
  }
  check(G.isOver(s), `${n} seats ${level}${quick ? ' quick' : ''} finished`); games++;
}
{ // a table of seats that only do the least always ends, and the guards' pass() moves it on
  const s = start(5, 3); let k = 0; while (!s.over && k++ < 500) G.pass(s); check(s.over && k <= 2 * 5 * G.DAYS[5] + 1, 'passing ends the game');
}
// ---- words: every key in every look, and no English left in an error or a suggested move
{
  const EN = skinOf(''), shape = (a, b, at, look) => { for (const k in a) { if (k === 'rules') continue; if (typeof a[k] !== typeof b[k]) check(false, `${look} has no ${at}${k}`); else if (a[k] && typeof a[k] === 'object') { if (Array.isArray(a[k])) check(b[k].length === a[k].length && b[k].every(Boolean), `${look} ${at}${k} length`); else shape(a[k], b[k], `${at}${k}.`, look); } } };
  check(errors.size >= 30, `errors met: ${errors.size}`);
  for (const look of ['desi', 'bangla']) {
    const W = skinOf(look), say = swapper(W); shape(EN, W, '', look);
    check(W.questions.length === QUESTIONS.length && W.questions.every(q => q.length === 3 && q.every(x => x && x.length < 80)) && new Set(W.questions.map(q => q[0])).size === QUESTIONS.length, `${look} has its own ${QUESTIONS.length} questions`);
    for (const t of [...errors, ...texts]) { const x = say(t); check(look === 'bangla' ? !/[A-Za-z]{2}/.test(x) : x !== t && !/\b(the|your|voter from|play|swap|win|answer|turn|district|goods|pie|tea|tune)\b/i.test(x.replace(/^Jawab: .*/, '')), `${look}: "${t}" -> "${x}"`); }
    check(skinned(look).length === skinned('').length && skinned(look).every(x => x.title && x.text && x.art && !/undefined|NaN/.test(x.art + x.text)), `${look} slides`);
  }
  const s = start(5, 15); s.voters[4] = [2, 1, 1, 1, 1]; s.held[0] = 3; s.shut[1] = 2; const v = G.view(s, 0);
  for (const look of ['', 'desi', 'bangla']) { const svg = mapSVG(v, { names: skinOf(look).district, title: 'x', held: i => `${i}`, shutTag: 'y', can: new Set([4]), fresh: 4, label: d => skinOf(look).district[d] }); check(!/undefined|NaN|null/.test(svg) && (svg.match(/data-d=/g) || []).length === G.ND, `${look || 'classic'} map drawn`); }
}
if (failed) { console.log(`${failed} Pollbury check(s) failed`); process.exit(1); }
console.log(`OK pollbury: ${games} bot games; questions, voters, districts, skills, favours, the shield, the end, hidden cards and ${errors.size} errors and ${texts.size} suggestions in both looks checked`);
