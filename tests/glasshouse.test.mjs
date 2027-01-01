// Glasshouse with nothing to do: no elements in the supply (honey can't be taken), three cuttings held and no plant
// affordable. The seat may pass, and only then; a whole round of passes ends the season. Checks the rule, the bots,
// the suggested move, the board's Pass button and its words in all three looks, then bot games with no refused move.
// Usage: node tests/glasshouse.test.mjs [games per player count] [first game number]
import { stub, tags, tap, page } from './board-page.mjs';
import * as G from '../web/games/glasshouse/engine.js';
import * as V from '../web/games/glasshouse/view.js';
import { levelMove, BOT_LEVELS } from '../web/games/levels.js';

let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.log('FAIL ' + what); } };
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clone = x => JSON.parse(JSON.stringify(x));
const PASS = JSON.stringify({ k: 'pass' });
const totals = s => G.ALL.map(e => s.bank[e] + s.players.reduce((a, p) => a + p.tokens[e], 0)).join();

/** Three seats, supply empty but for honey, everyone with three dear cuttings. Seat 0 can pay for nothing;
 *  nobody can when `all` is set (else the others hold enough of everything). */
function stuckGame(all) {
  const s = G.setup([{ bot: false }, { bot: true }, { bot: true }], seeded(1));
  const rare = s.decks[2].splice(0, 9);
  s.market = [0, 1, 2].map(() => s.decks[2].splice(0, 2).concat(null, null)); // only rare blooms on show
  s.players.forEach((p, i) => { p.reserved = rare.slice(i * 3, i * 3 + 3).map(id => ({ id, blind: false })); });
  G.EL.forEach(e => { s.bank[e] = 0; });
  const hands = all ? [2, 2, 1] : [1, 2, 2];
  s.players.forEach((p, i) => G.EL.forEach(e => { p.tokens[e] = hands[i]; }));
  return s;
}

// ---- the position: no legal move but a pass
{
  const s = stuckGame();
  check(s.bank.honey === 5 && G.EL.every(e => s.bank[e] === 0), 'only honey left in the supply');
  check(!G.canMove(s, 0), 'seat 0 has no move');
  const all = [{ k: 'take', els: [] }, ...G.ALL.map(e => ({ k: 'take', els: [e] })), { k: 'take', els: ['honey', 'honey'] }];
  for (let t = 0; t < 3; t++) { all.push({ k: 'reserve', from: { type: 'deck', tier: t } });
    for (let i = 0; i < 4; i++) for (const k of ['buy', 'reserve']) all.push({ k, from: { type: 'market', tier: t, idx: i } }); }
  for (let i = 0; i < 3; i++) all.push({ k: 'buy', from: { type: 'reserve', idx: i } });
  for (const m of all) check(G.applyMove(clone(s), 0, m) !== null, `refused: ${JSON.stringify(m)}`);
  for (const level of BOT_LEVELS) for (let i = 0; i < 20; i++) check(JSON.stringify(levelMove(G, s, 0, level, seeded(i))) === PASS, `${level} bot passes`);
  check(JSON.stringify(G.suggest(s, 0)) === JSON.stringify([{ move: { k: 'pass' }, text: 'Pass' }]), 'the suggested move is a pass');
  const n = clone(s);
  check(G.applyMove(n, 0, { k: 'pass' }) === null && n.turn === 1 && !n.over && n.log[0].k === 'pass', 'the pass hands over the turn');
  check(totals(n) === totals(s), 'a pass moves no elements');

  // any way out closes the pass
  const open = (what, f) => { const c = clone(s); f(c); const b = JSON.stringify(c);
    check(G.canMove(c, 0) && G.applyMove(c, 0, { k: 'pass' }) === 'You can still make a move.' && JSON.stringify(c) === b, `no pass with ${what}`);
    const m = G.botMove(c, 0, seeded(1)); check(m.k !== 'pass' && G.applyMove(c, 0, m) === null, `the bot finds its move with ${what}`); };
  open('one element left', c => { c.bank.moon = 1; });
  open('room for a cutting', c => { c.players[0].reserved.pop(); });
  open('a cutting it can afford', c => { Object.assign(c.players[0].tokens, G.CAT[c.players[0].reserved[1].id].cost); });
  open('a plant it can afford', c => { Object.assign(c.players[0].tokens, G.CAT[c.market[2][0]].cost); });
}

// ---- everyone stuck: the season ends after one pass each; a move in between starts the count again
{
  const s = stuckGame(true);
  for (let i = 0; i < 3; i++) { check(!s.over, `still open before pass ${i + 1}`); check(G.applyMove(s, i, G.botMove(s, i)) === null, `pass ${i + 1}`); }
  check(s.over && s.round === 1 && s.log[0].k === 'end' && s.log.filter(e => e.k === 'end').length === 1, 'all passed: the season is over');
  const c = stuckGame(true);
  G.applyMove(c, 0, { k: 'pass' }); G.applyMove(c, 1, { k: 'pass' });
  c.bank.sun = 1; check(G.applyMove(c, 2, { k: 'take', els: ['sun'] }) === null, 'seat 2 moves');
  check(G.applyMove(c, 0, { k: 'pass' }) === null && !c.over, 'a move in between: two passes, then one more, do not end it');
}

// ---- the board: a stuck player gets a Pass button that works, in every look
const WORDS = { '': ['Pass', 'All you can do is pass.'], desi: ['Baari chhodo', 'Is baar bas baari chhodo.'], bangla: ['দান ছাড়ো', 'এবার দান ছাড়তেই হবে।'] };
for (const [skin, [button, hint]] of Object.entries(WORDS)) {
  const draw = s => {
    page.written = [];
    const el = stub(), clicks = [], sent = [];
    el.addEventListener = (type, f) => { if (type === 'click') clicks.push(f); };
    const view = V.mount(el, { send: m => sent.push(m), command() {}, toast() {}, skin });
    page.written = [];
    view.update({ view: G.view(s, 0), room: { seats: ['Asha', 'Bilal', 'Chitra'].map((name, i) => ({ name, bot: i > 0 })), you: 0, status: 'playing', actor: 0, skin, game: 'glasshouse' } });
    return { say: view.word || (t => t), html: page.written.join('\n'), clicks, sent, buttons: tags(page.written).filter(t => t.attrs['data-a']) };
  };
  const look = skin || 'english', r = draw(stuckGame()), hintEn = (r.html.match(/<p class="hint">(No elements[^<]*)/) || [])[1] || '';
  check(r.buttons.length === 1 && r.buttons[0].attrs['data-a'] === 'pass' && r.html.includes('>Pass</button>'), `${look}: only a Pass button`);
  check(r.say('Pass') === button && r.say(hintEn).endsWith(hint), `${look}: button and hint worded: ${r.say('Pass')} / ${r.say(hintEn)}`);
  if (skin) check(r.say('You can still make a move.') !== 'You can still make a move.', `${look}: the refusal is worded`);
  if (r.buttons[0]) tap(r.clicks, r.buttons[0]);
  check(JSON.stringify(r.sent) === `[${PASS}]`, `${look}: tapping it sends the pass`);
  const free = stuckGame(); free.bank.sun = 1;
  check(!draw(free).buttons.some(t => t.attrs['data-a'] === 'pass'), `${look}: no Pass button while there is a move`);
}

// ---- bot games: no move is ever refused, a pass comes only when nothing else is legal, every game ends
const GAMES = +process.argv[2] || 200, FIRST = +process.argv[3] || 0;
let moves = 0, passes = 0, blocked = 0;
for (const n of [2, 3, 4]) for (let i = FIRST; i < FIRST + GAMES; i++) {
  const rnd = seeded(n * 1e6 + i), level = BOT_LEVELS[i % 12 === 0 ? 0 : i % 12 === 1 ? 1 : 2];
  const s = G.setup(Array.from({ length: n }, () => ({ bot: true })), rnd, { quick: i % 4 === 3 }), sum = totals(s);
  let t = 0;
  for (; !G.isOver(s) && t < 2000; t++) {
    const seat = G.actor(s), m = levelMove(G, s, seat, level, rnd), err = G.applyMove(s, seat, m);
    if (m.k === 'pass') passes++;
    if (err) { check(false, `${n} players, game ${i}: ${JSON.stringify(m)} refused: ${err}`); break; }
  }
  moves += t;
  if (s.passes >= n) blocked++;
  check(G.isOver(s), `${n} players, game ${i} finished`);
  check(totals(s) === sum, `${n} players, game ${i}: no element lost`);
}
{ // every visitor's portrait has all its parts
  const { natPortrait } = await import('../web/games/glasshouse/plants.js');
  Object.keys(G.NATS).forEach(id => check(!/undefined|NaN/.test(natPortrait(+id.slice(1))), `portrait ${id} is whole`));
}
if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log(`OK glasshouse: ${GAMES * 3} bot games, ${moves} moves, none refused, ${passes} passes, ${blocked} ended with everyone stuck`);
process.exit(0);
