// Marchmoor rules: the map (borders match the drawing, everything is reachable), the deal, counting and new troops, placing,
// attacks and their dice, marching in, cards and sets, the last march, coming back, winning at once, the last count, hidden
// cards, the odds, bots of every level never refused (2 to 5 seats, full and quick), and every text worded in Desi and Bangla.
import * as G from '../web/games/marchmoor/engine.js';
import { CRAGS, FERRIES } from '../web/games/marchmoor/map.js';
import { BORDERS, MID } from '../web/games/marchmoor/draw.js';
import { levelMove } from '../web/games/levels.js';
import { skinOf } from '../web/games/marchmoor/view.js';
import { skinned } from '../web/games/marchmoor/howto.js';
import { swapper } from '../web/games/reword.js';

let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.log('FAIL ' + what); } };
const seats = n => Array.from({ length: n }, () => ({ bot: true }));
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const errors = new Set(), said = new Set(); // every refusal and suggestion met below, checked for words at the end
const no = (s, seat, m, what, say) => { const was = JSON.stringify(s), e = G.applyMove(s, seat, m); if (e) errors.add(e); check(!!e && (!say || e === say), `refused: ${what} (${e})`); check(JSON.stringify(s) === was, `${what}: a refusal changes nothing`); };
const yes = (s, m, what) => { const e = G.applyMove(s, s.turn, m); check(e === null, `${what}: ${e}`); };
const R = name => G.REGIONS.findIndex(r => r.name === name);
/** A table with this land: { region: [seat, troops] }, everything else the moorfolk's. */
function table(land, { n = 2, phase = 'attack', turn = 0, round = 3, left = 0, cards = [], seed = 1 } = {}) {
  const s = G.setup(seats(n), seeded(seed)); s.own.fill(G.FOLK); s.n.fill(2);
  for (const k in land) { s.own[R(k)] = land[k][0]; s.n[R(k)] = land[k][1]; }
  Object.assign(s, { first: 0, turn, phase, round, left, took: false, follow: null, fight: null });
  s.players.forEach((p, i) => { p.points = 0; p.cards = cards[i] || []; }); return s;
}

// ---- the map
{
  const near = (list, a, b) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  check(G.LAND === 34 && G.PROVINCES.length === 6 && G.PROVINCES.reduce((a, p) => a + p.land.length, 0) === 34, '34 regions in 6 provinces');
  check(new Set(G.REGIONS.map(r => r.name)).size === 34 && G.REGIONS.every(r => r.name), 'every region has its own name');
  check(CRAGS.length === 5 && FERRIES.length === 4 && [...CRAGS, ...FERRIES].every(([a, b]) => a >= 0 && b >= 0), 'crags and ferries name real regions');
  G.NEXT.forEach((xs, i) => { check(xs.length >= 2 && new Set(xs).size === xs.length && !xs.includes(i), `${G.REGIONS[i].name} has ways out`); xs.forEach(j => check(G.NEXT[j].includes(i), 'ways go both ways')); });
  const seen = new Set([0]), q = [0]; while (q.length) for (const j of G.NEXT[q.pop()]) if (!seen.has(j)) { seen.add(j); q.push(j); }
  check(seen.size === 34, 'every region can be reached');
  // what is drawn side by side is a way or a crag, and every way by land is drawn wide enough to see
  for (const [a, b, len] of BORDERS) if (len > 14) check(G.NEXT[a].includes(b) || near(CRAGS, a, b), `${G.REGIONS[a].name} and ${G.REGIONS[b].name} touch in the drawing (${len.toFixed(0)})`);
  G.NEXT.forEach((xs, a) => xs.forEach(b => { if (a < b && !near(FERRIES, a, b)) check(BORDERS.some(([x, y, l]) => near([[x, y]], a, b) && l > 24), `${G.REGIONS[a].name} and ${G.REGIONS[b].name} share a clear border`); }));
  // banners are far enough apart to tap on a 360 px phone (the map is about 336 px wide there, 624 units)
  let close = 999; MID.forEach((p, i) => MID.forEach((o, j) => { if (i < j) close = Math.min(close, Math.hypot(p[0] - o[0], p[1] - o[1])); }));
  check(close * 336 / 624 >= 40, `the closest banners are ${(close * 336 / 624).toFixed(0)} px apart on a phone`);
}
// ---- the deal
for (let n = 2; n <= 5; n++) for (const quick of [false, true]) {
  const a = G.setup(seats(n), seeded(9), { quick }), b = G.setup(seats(n), seeded(9), { quick }); check(JSON.stringify(a) === JSON.stringify(b), 'the same seed deals the same game');
  for (let k = 0; k < 40; k++) {
    const s = G.setup(seats(n), seeded(k), { quick });
    check(s.players.every((_, i) => G.landOf(s, i).length === G.DEAL[n] && !G.provincesOf(s, i).length), `${n} seats: the same land each, no whole province`);
    check(s.players.every((_, k2) => G.troopsOf(s, (s.first + k2) % n) === G.DEAL[n] * G.START_TROOPS[n] + (quick ? G.LATE_QUICK : G.LATE)[n][k2]), `${n} seats: starting troops by turn order`);
    check(s.rounds === (quick ? G.QUICK_ROUNDS : G.ROUNDS)[n] && s.phase === 'place' && s.left === Math.max(3, Math.floor(G.DEAL[n] / 3)) && s.players.every(p => p.points === 0), 'the first turn starts, nothing counted yet');
  }
}
// ---- counting, new troops, placing
{
  const s = table({ Gorsey: [0, 2], Larkstep: [0, 2], Windle: [0, 2], 'Hob End': [0, 2], Bogle: [1, 3], Kettle: [1, 1] }, { turn: 1 });
  yes(s, { k: 'end' }, 'seat 1 ends'); check(s.turn === 0 && s.round === 4 && s.players[0].points === 6 && s.left === 5, `4 regions and Gorsehead: 6 points, 3 + 2 troops (${s.players[0].points}, ${s.left})`);
  no(s, 1, { k: 'end' }, 'out of turn', "It isn't your turn."); no(s, 0, null, 'nonsense'); no(s, 0, { k: 'dance' }, 'an unknown move', 'Unknown move.');
  no(s, 0, { k: 'end' }, 'ending with troops to place', 'Place all your troops first.'); no(s, 0, { k: 'attack', from: R('Hob End'), to: R('Bogle') }, 'attacking first', 'Place all your troops first.');
  no(s, 0, { k: 'place', r: R('Bogle'), n: 1 }, 'on their land', 'Place troops on your own regions.'); for (const n of [0, 6, 1.5, '2', -1]) no(s, 0, { k: 'place', r: R('Windle'), n }, `placing ${n}`, 'You don’t have that many troops to place.');
  no(s, 0, { k: 'follow', n: 1 }, 'marching in now', 'You can’t do that now.'); no(s, 0, { k: 'back', r: 1 }, 'coming back now', 'You can’t do that now.');
  yes(s, { k: 'place', r: R('Hob End'), n: 4 }, 'four'); check(s.phase === 'place' && s.left === 1, 'one left'); yes(s, { k: 'place', r: R('Windle'), n: 1 }, 'the last'); check(s.phase === 'attack' && s.n[R('Hob End')] === 6, 'on to attacking');
  no(s, 0, { k: 'place', r: R('Windle'), n: 1 }, 'placing again', 'You can’t do that now.');
}
// ---- attacks
{
  const s = table({ 'Hob End': [0, 9], Windle: [0, 1], Bogle: [1, 3], Turfgate: [1, 2], Swanny: [1, 5] });
  no(s, 0, { k: 'attack', from: R('Bogle'), to: R('Hob End') }, 'from their land', 'Attack from one of your own regions.'); no(s, 0, { k: 'attack', from: R('Hob End'), to: R('Windle') }, 'own land', 'Choose a region that isn’t yours.');
  no(s, 0, { k: 'attack', from: R('Hob End'), to: R('Swanny') }, 'far away', 'Those regions don’t touch.'); no(s, 0, { k: 'attack', from: R('Windle'), to: R('Turfgate') }, 'over the crag', 'Those regions don’t touch.');
  no(s, 0, { k: 'attack', from: R('Windle'), to: R('Gorsey') }, 'with one troop', 'You need at least 2 troops to attack: one stays behind.'); no(s, 0, { k: 'attack', from: 99, to: 0 }, 'off the map');
  // one roll: the dice shown give the losses shown
  for (let k = 0; k < 300; k++) {
    const t = table({ 'Hob End': [0, 2 + k % 5], Bogle: [1, 1 + k % 3], Kettle: [1, 1] }, { seed: k }), a = t.n[R('Hob End')], d = t.n[R('Bogle')];
    yes(t, { k: 'attack', from: R('Hob End'), to: R('Bogle') }, 'one roll'); const f = t.fight;
    check(f.a.length === Math.min(3, a - 1) && f.d.length === Math.min(2, d) && f.rolls === 1, 'the right number of dice');
    let la = 0, ld = 0; for (let i = 0; i < Math.min(f.a.length, f.d.length); i++) if (f.a[i] > f.d[i]) ld++; else la++;
    check(la === f.la && ld === f.ld && [f.a, f.d].every(x => x.every((v, i) => v >= 1 && v <= 6 && (!i || x[i - 1] >= v))), 'highest pairs, ties to the defender');
    check(f.won === (ld === d) && t.own[R('Bogle')] === (f.won ? 0 : 1) && t.n[R('Hob End')] + (f.won ? t.n[R('Bogle')] : 0) === a - la, 'troops add up');
    if (f.won) check(t.n[R('Bogle')] === Math.min(f.a.length, a - la - 1) && t.phase === (t.n[R('Hob End')] > 1 ? 'follow' : 'attack'), 'the dice that won it march in');
  }
  // until it is decided; how often that works matches the odds the board shows
  let won = 0; const N = 6000;
  for (let k = 0; k < N; k++) { const t = table({ 'Hob End': [0, 7], Bogle: [1, 5], Kettle: [1, 1] }, { seed: k }); G.applyMove(t, 0, { k: 'attack', from: R('Hob End'), to: R('Bogle'), all: true }); if (t.fight.won) won++; else if (t.n[R('Hob End')] !== 1) check(false, 'a lost attack ends with one troop at home'); }
  check(Math.abs(won / N - G.odds(6, 5).p) < 0.025, `6 against 5 works ${(100 * won / N).toFixed(1)}% of the time, the odds say ${(100 * G.odds(6, 5).p).toFixed(1)}%`);
  check(Math.abs(G.odds(1, 1).p - 15 / 36) < 1e-9 && G.odds(0, 3).p === 0 && G.odds(60, 3).p > 0.99, 'known odds');
}
// ---- marching in, the card, the last march
{
  let s, k = 0; do { s = table({ 'Hob End': [0, 12], Windle: [0, 1], Bogle: [1, 1], Kettle: [1, 1] }, { seed: ++k }); G.applyMove(s, 0, { k: 'attack', from: R('Hob End'), to: R('Bogle'), all: true }); } while (!s.fight.won || s.fight.la);
  check(s.phase === 'follow' && s.n[R('Bogle')] === 3 && s.n[R('Hob End')] === 9, 'three rolled, three march in'); no(s, 0, { k: 'end' }, 'ending before that', 'First choose how many troops march in.'); no(s, 0, { k: 'follow', n: 9 }, 'nobody at home', 'One troop has to stay behind.');
  yes(s, { k: 'follow', n: 5 }, 'five more'); check(s.n[R('Bogle')] === 8 && s.n[R('Hob End')] === 4 && s.phase === 'attack' && s.took, 'eight there, four stay');
  no(s, 0, { k: 'move', from: R('Bogle'), to: R('Kettle'), n: 1 }, 'marching onto their land', 'The last march goes between two of your own regions.'); no(s, 0, { k: 'move', from: R('Bogle'), to: R('Windle'), n: 8 }, 'everybody', 'One troop has to stay behind.');
  const cut = JSON.parse(JSON.stringify(s)); cut.own[R('Hob End')] = 1; no(cut, 0, { k: 'move', from: R('Bogle'), to: R('Windle'), n: 1 }, 'not joined', 'Those regions aren’t joined by your own land.');
  yes(s, { k: 'move', from: R('Bogle'), to: R('Windle'), n: 7 }, 'through Hob End'); check(s.n[R('Windle')] === 8 && s.turn === 1 && s.players[0].cards.length === 1, 'the turn is over and a card came');
  const t = table({ Gorsey: [0, 3], Kettle: [1, 1] }); yes(t, { k: 'end' }, 'nothing taken'); check(!t.players[0].cards.length, 'no region, no card');
}
// ---- cards
{
  const W = G.setWorth; check(W(['drum', 'drum', 'drum']) === G.SAME && W(['drum', 'pipe', 'flag']) === G.MIXED && W(['drum', 'drum', 'goose']) === G.SAME && W(['drum', 'pipe', 'goose']) === G.MIXED && W(['goose', 'goose', 'drum']) === G.MIXED && !W(['drum', 'drum', 'pipe']) && !W(['drum']) && !W(['drum', 'pipe', 'toString']) && !W(null), 'what a set is worth');
  for (const a of ['drum', 'pipe', 'flag', 'goose']) for (const b of ['drum', 'pipe', 'flag', 'goose']) for (const c of ['drum', 'pipe', 'flag']) check(G.bestSet([a, b, c, 'drum', 'pipe']), 'five cards always hold a set');
  const s = table({ Gorsey: [0, 3], Kettle: [1, 1] }, { phase: 'place', left: 3, cards: [['drum', 'pipe', 'flag', 'drum', 'goose']] });
  no(s, 0, { k: 'place', r: R('Gorsey'), n: 1 }, 'placing with five cards', 'With 5 cards you must trade a set first.'); no(s, 0, { k: 'set', c: ['drum', 'drum', 'pipe'] }, 'no set', 'Those three cards don’t make a set.'); no(s, 0, { k: 'set', c: ['flag', 'flag', 'flag'] }, 'cards not held', 'You don’t have those cards.');
  yes(s, { k: 'set', c: ['drum', 'pipe', 'flag'] }, 'one of each'); check(s.left === 11 && s.players[0].cards.join() === 'drum,goose', '8 more troops, two cards stay'); yes(s, { k: 'place', r: R('Gorsey'), n: 11 }, 'all of them'); no(s, 0, { k: 'set', c: ['drum', 'drum', 'drum'] }, 'too late', 'Cards are traded before you place your troops.');
}
// ---- the last region: cards change hands, coming back, winning at once
{
  let s, k = 0; const land = { 'Hob End': [0, 30], Bogle: [1, 1], Kettle: [2, 4], Sedgely: [2, 1], Swanny: [2, 1], Barrow: [-1, 1] };
  do { s = table(land, { n: 3, seed: ++k, cards: [['pipe'], ['drum', 'goose'], []] }); G.applyMove(s, 0, { k: 'attack', from: R('Hob End'), to: R('Bogle'), all: true }); } while (!s.fight.won);
  check(s.players[0].cards.join() === 'pipe,drum,goose' && !s.players[1].cards.length && !s.over, 'their cards are yours, the game goes on');
  yes(s, { k: 'follow', n: 0 }, 'stay'); yes(s, { k: 'end' }, 'end'); check(s.turn === 1 && s.phase === 'back' && s.players[1].points === 0, 'no land: coming back');
  no(s, 1, { k: 'place', r: 0, n: 1 }, 'placing first', 'First choose where you come back.'); no(s, 1, { k: 'back', r: R('Kettle') }, 'a strong region', 'Come back where the fewest troops are.');
  const ok = G.landings(s); check(ok.includes(R('Barrow')) && ok.includes(R('Swanny')) && ok.every(r => s.n[r] === 1), 'where the fewest troops are');
  yes(s, { k: 'back', r: R('Swanny') }, 'back on Swanny'); check(s.own[R('Swanny')] === 1 && s.n[R('Swanny')] === 1 && s.left === G.BACK_TROOPS - 1 && s.phase === 'place', 'with six troops to place');
  const last = table({ Kettle: [0, 1], Sedgely: [2, 2] }, { n: 3 }); last.n.fill(3); last.n[R('Kettle')] = 1; last.phase = 'back'; last.turn = 1; check(!G.landings(last).includes(R('Kettle')) && G.landings(last).length > 0, 'nobody loses their only region that way');
  // the only player with land
  k = 0; do { s = table({ 'Hob End': [0, 30], Bogle: [1, 1] }, { seed: ++k }); G.applyMove(s, 0, { k: 'attack', from: R('Hob End'), to: R('Bogle'), all: true }); } while (!s.fight.won);
  s.players[1].points = 50; check(s.over && s.how === 'all' && s.winner === 0 && G.ranking(s)[0].seat === 0 && G.ranking(s)[0].won && !G.ranking(s)[1].won, 'the only one with land wins at once'); no(s, 0, { k: 'end' }, 'after the end', 'The game is over.');
  // most of the moor at the start of a turn
  for (const n of [G.CROWN - 1, G.CROWN]) { const c = table({}, { n: 3, turn: 2 }); c.own = c.own.map((_, r) => (r < n ? 0 : r % 2 + 1)); yes(c, { k: 'end' }, 'on to seat 0'); check(c.over === (n === G.CROWN) && (!c.over || (c.how === 'crown' && c.winner === 0)), `${n} regions`); }
}
// ---- the last count
{
  const s = table({ Gorsey: [0, 2], Larkstep: [0, 2], Windle: [0, 2], 'Hob End': [0, 2], Bogle: [1, 3], Kettle: [1, 1] }, { turn: 1 }); s.round = s.rounds; s.players[1].points = 3; s.players[0].points = 1; yes(s, { k: 'end' }, 'the last turn');
  check(s.over && s.how === 'points' && s.round === s.rounds && s.players[0].points === 7 && s.players[1].points === 5 && s.winner === 0, 'everybody is counted once more');
  const t = table({ Gorsey: [0, 2], Larkstep: [0, 2], Kettle: [1, 9] }, { turn: 1 }); t.round = t.rounds; t.players[1].points = 1; yes(t, { k: 'end' }, 'a tie'); check(t.players[0].points === t.players[1].points && t.winner === 0, 'a tie goes to more regions');
}
// ---- hidden cards, dice and pack
{
  const s = table({ Gorsey: [0, 2], Kettle: [1, 1] }, { n: 3, cards: [['drum'], ['pipe', 'flag'], []] }); s.took = true; yes(s, { k: 'end' }, 'a card is drawn');
  const got = s.players[0].cards[1];
  for (const you of [0, 1, 2, null, undefined]) {
    const v = G.view(s, you); check(!('seed' in v) && !('deck' in v) && !('used' in v), 'no pack, no dice to come');
    v.players.forEach((p, i) => check(p.hand === s.players[i].cards.length && ('cards' in p) === (i === you), 'only your own cards'));
    const e = v.log.find(x => x.k === 'card'); check(e && (you === 0 ? e.c === got : !('c' in e)) && !('only' in e), 'the card drawn is only told to its owner');
  }
  const a = JSON.parse(JSON.stringify(s)); a.players[2].cards = ['drum', 'drum']; const b = JSON.parse(JSON.stringify(s)); b.players[2].cards = ['pipe', 'goose']; b.deck.reverse(); b.seed = 5;
  for (const level of ['easy', 'medium', 'hard']) check(JSON.stringify(G.rankMoves(a, 1, seeded(1), level)) === JSON.stringify(G.rankMoves(b, 1, seeded(1), level)), 'a bot never reads the others’ cards, the pack or the dice');
}
// ---- whole games: never refused, always over in time, cards never lost
const looks = ['', 'desi', 'bangla'].map(k => [k, skinOf(k)]);
for (let n = 2; n <= 5; n++) for (const quick of [false, true]) for (let g = 0; g < 12; g++) {
  const s = G.setup(seats(n), seeded(g * 31 + n), { quick }), rnd = seeded(g); let moves = 0;
  while (!G.isOver(s) && moves++ < 3000) {
    if (g < 3) for (const h of G.suggest(s, s.turn)) { said.add(h.text); const c = JSON.parse(JSON.stringify(s)); check(G.applyMove(c, c.turn, h.move) === null, `a suggested move is legal: ${h.text}`); }
    const m = levelMove(G, s, s.turn, ['easy', 'medium', 'hard'][(g + s.turn) % 3], rnd), e = G.applyMove(s, s.turn, m); check(e === null, `bot move ${JSON.stringify(m)}: ${e}`); if (e) G.pass(s);
    check(s.n.every(x => x >= 1) && s.own.every(o => o >= -1 && o < n), 'a troop in every region');
    if (moves % 20 === 0) check(s.deck.length + s.used.length + s.players.reduce((a, p) => a + p.cards.length, 0) === 36, '36 cards in all');
  }
  check(G.isOver(s) && s.turns <= s.rounds * n + 1 && G.actor(s) === null && G.ranking(s).length === n, `${n} seats end within the last round`);
  // the guards' plainest move also ends every game
  const p = G.setup(seats(n), seeded(g), { quick }); let k = 0; while (!G.isOver(p) && k++ < 3000) G.pass(p); check(G.isOver(p), 'passing ends the game');
}
// ---- the looks: the same words everywhere, and no English left in pop-ups and suggestions
{
  const keys = (o, at = '') => Object.keys(o).sort().flatMap(k => (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? keys(o[k], `${at}${k}.`) : [`${at}${k}`]));
  const base = keys(looks[0][1]);
  for (const [k, S] of looks.slice(1)) {
    const mine = keys(S); check(base.every(x => mine.includes(x)), `${k} has every word: ${base.filter(x => !mine.includes(x))}`);
    check(S.region.length === 34 && new Set(S.region).size === 34 && S.prov.length === 6 && new Set(S.prov).size === 6 && S.stories.length === 4, `${k}: 34 names, 6 provinces, 4 stories`);
    const say = swapper(S);
    for (const t of [...errors, ...said]) { const w = say(t); check(w !== t && (k === 'bangla' ? !/[A-Za-z]{2,}/.test(w) : !/\b(the|your|you|troops|march|attack|from|region|cards?)\b/i.test(w.replace(/\bcards?\b/gi, ''))), `${k}: "${t}" → "${w}"`); }
    check(skinned(k).length === skinned('').length && skinned(k).every(x => x.title && x.text && x.art && !/undefined|NaN/.test(x.title + x.text + x.art)), `${k}: the How to play slides`);
  }
  check(errors.size >= 20 && said.size > 60, `enough texts met: ${errors.size} refusals, ${said.size} suggestions`);
}
console.log(failed ? `${failed} check(s) failed` : 'ok   marchmoor: map, rules, cards, coming back, endings, hidden hands, bots and words');
process.exit(failed ? 1 : 0);
