// Deedham rules: the lane, first streets, walking, rent, building, pledging, secret auctions, letters, debts and fresh
// starts, trading deeds and coins, hidden bids and letters, every refusal worded in both looks, and bots of every level
// never refused, never stuck and quick.
import * as G from '../web/games/deedham/engine.js';
import * as T from '../web/games/trade.js';
import { levelMove } from '../web/games/levels.js';
import { swapper } from '../web/games/reword.js';
import { DESI } from '../web/games/deedham/desi.js';
import { BANGLA } from '../web/games/deedham/bangla.js';
import { skinOf } from '../web/games/deedham/view.js';
import { skinned } from '../web/games/deedham/howto.js';

let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.log('FAIL ' + what); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const seats = (n, bot = true) => Array.from({ length: n }, () => ({ bot }));
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const errors = new Set(), said = new Set();
/** Make a move and remember its refusal, to check that both looks have words for it. */
const go = (s, seat, m) => { const e = G.applyMove(s, seat, m); if (e) errors.add(e); return e; };
const no = (s, seat, m, re, what) => { const b = JSON.stringify(s), e = go(s, seat, m); check(re.test(e || ''), `${what}: got ${e}`); check(JSON.stringify(s) === b, `${what}: a refused move changes nothing`); };
/** An empty town with every purse at 100, seat 0 to roll. */
function town(n = 3, seed = 5, opts = {}, bot = false) {
  const s = G.setup(seats(n, bot), seeded(seed), opts);
  s.owner.fill(null); s.turn = s.first = 0; s.players.forEach(p => { p.coins = 100; }); return s;
}
const own = (s, i, ...ds) => ds.forEach(d => { s.owner[d] = i; });
const at = d => G.DEEDS[d].at;
/** Seat 0 walks onto a space with a Short Cut, so the test knows where it lands. */
const stepTo = (s, to, i = s.turn) => { const p = s.players[i]; p.at = (to + G.N - 1) % G.N; p.held = ['stroll']; return go(s, i, { k: 'stroll', n: 1 }); };
const letter = (s, c) => { s.deck = [c]; return stepTo(s, 2); };
const coins = s => s.players.map(p => p.coins);

// ---- the town
{
  check(G.N === 28 && G.DEEDS.length === 21 && G.GROUPS.every(g => g.deeds.length >= 2) && G.GROUPS[G.BRIDGES].deeds.length === 3, '28 spaces, 21 deeds, 7 districts and 3 bridges');
  check(G.DEEDS.every(x => G.SPACES[x.at].d === x.d && x.pledge * 2 === x.price && x.redeem > x.pledge && x.rent.every((r, i) => !i || r > x.rent[i - 1])), 'every deed has its place, and rents that climb');
  const a = G.setup(seats(4), seeded(3)), b = G.setup(seats(4), seeded(3)), c = G.setup(seats(4), seeded(4));
  check(same(a, b) && !same(a.owner, c.owner), 'the same seed deals the same town');
  const firsts = new Set();
  for (let k = 0; k < 200; k++) {
    const n = 2 + k % 5, s = G.setup(seats(n), seeded(k), { quick: k % 2 === 1 }); firsts.add(s.first);
    s.players.forEach((p, i) => {
      const ds = G.deedsOf(s, i), edge = (k % 2 ? G.QUICK_EDGE : G.EDGE)[n][(i - s.first + n) % n];
      if (ds.length !== G.FIRST || new Set(ds.map(d => G.DEEDS[d].g)).size !== ds.length || ds.some(d => G.DEEDS[d].g === G.BRIDGES)) check(false, 'two streets each, of different districts');
      if (G.worth(s, i) !== G.START + edge) check(false, 'bought out of the same purse');
    });
    if (s.turn !== s.first || s.rounds !== (k % 2 ? G.QUICK_ROUNDS : G.ROUNDS)[n]) check(false, 'the first player and the rounds');
  }
  check(firsts.size === 6, 'who goes first is drawn by lot');
}

// ---- rolling, the Market Cross and the corners
{
  const s = town(3); s.players[0].at = 26; const b = s.players[0].coins; no(s, 1, { k: 'roll' }, /isn't your turn/, 'out of turn'); no(s, 0, null, /Unknown/, 'nothing'); no(s, 0, { k: 'fly' }, /Unknown/, 'no such move'); no(s, 0, { k: 'buy' }, /can’t do that now/, 'nothing to buy');
  check(!go(s, 0, { k: 'roll' }) && s.log.some(e => e.k === 'wage' && e.p === 0) && s.log.some(e => e.k === 'roll' && e.n >= 2 && e.n <= 12) && s.players[0].at < 13 && b === 100, 'over the Market Cross: a wage');
  const t = town(3); t.players[0].coins = 57; stepTo(t, G.spaceOf('rates')); check(t.players[0].coins === 52 && t.turn === 1, 'the Rates Office: one in ten, and the turn passes');
  const u = town(2); stepTo(u, G.spaceOf('ford')); check(u.players[0].mud && u.turn === 1, 'the Muddy Ford'); u.turn = 0; go(u, 0, { k: 'roll' }); check(u.log.find(e => e.k === 'roll').one && !u.players[0].mud, 'one die, once');
  const v = town(3); stepTo(v, G.spaceOf('coach')); check(v.phase === 'ride', 'the Coach Yard'); no(v, 0, { k: 'roll' }, /where the coach/, 'choose first'); no(v, 0, { k: 'ride', d: 99 }, /only stops at deeds/, 'deeds only');
  go(v, 0, { k: 'ride', d: 20 }); check(v.players[0].at === at(20) && v.phase === 'buy' && v.players[0].coins === 100, 'a ride pays no wage'); const w = town(3); stepTo(w, G.spaceOf('coach')); go(w, 0, { k: 'ride', d: null }); check(w.turn === 1 && w.players[0].at === 6, 'or stay');
}

// ---- buying and rent
{
  const s = town(3); stepTo(s, at(3)); check(s.phase === 'buy', 'nobody owns it'); no(s, 0, { k: 'roll' }, /Buy it or send/, 'decide first');
  s.players[0].coins = 13; no(s, 0, { k: 'buy' }, /coins for that/, 'too poor'); s.players[0].coins = 100; go(s, 0, { k: 'buy' }); check(s.owner[3] === 0 && s.players[0].coins === 86 && s.turn === 1, 'bought, and the turn passes');
  const r = G.DEEDS[3].rent[0]; stepTo(s, at(3)); check(same(coins(s), [86 + r, 100 - r, 100]) && s.turn === 2, 'rent goes to the owner');
  own(s, 0, 4, 5); check(G.holder(s, 1) === 0 && G.rentOf(s, 3) === r * 2, 'a whole district doubles the bare rent'); s.floors[3] = 2; check(G.rentOf(s, 3) === G.DEEDS[3].rent[2], 'floors count instead'); s.floors[3] = 0;
  s.pledged[3] = true; const c = coins(s); stepTo(s, at(3)); check(same(coins(s), c), 'a pledged deed earns nothing');
  const b = G.GROUPS[G.BRIDGES].deeds, u = town(2); b.forEach((d, i) => { own(u, 1, d); check(G.rentOf(u, d) === G.TOLL[i], `${i + 1} bridges`); }); own(u, 0, 0); const k = coins(u); stepTo(u, at(0)); check(same(coins(u), k) && u.turn === 1, 'at home');
}

// ---- building up
{
  const s = town(3); own(s, 0, 3, 4); no(s, 0, { k: 'build', d: 3 }, /every street in the district/, 'the whole district first'); own(s, 0, 5, 2); no(s, 0, { k: 'build', d: 2 }, /on a bridge/, 'not on bridges'); no(s, 0, { k: 'build', d: 9 }, /isn’t your deed/, 'not yours'); no(s, 0, { k: 'build', d: 77 }, /Unknown/, 'no such deed');
  s.pledged[4] = true; no(s, 0, { k: 'build', d: 3 }, /Redeem every deed/, 'nothing pledged'); s.pledged[4] = false;
  check(!go(s, 0, { k: 'build', d: 3 }) && s.floors[3] === 1 && s.players[0].coins === 91 && s.turn === 0, 'a floor, and still your turn'); no(s, 0, { k: 'build', d: 3 }, /Build evenly/, 'evenly');
  no(s, 0, { k: 'pledge', d: 5 }, /Sell the floors/, 'no pledging a built-up district'); no(s, 0, { k: 'offer', give: { d5: 1 }, get: { cash: 5 } }, /isn’t yours, or a deed in a built-up/, 'nor trading it');
  go(s, 0, { k: 'build', d: 4 }); go(s, 0, { k: 'build', d: 5 }); go(s, 0, { k: 'build', d: 3 }); no(s, 0, { k: 'sell', d: 4 }, /Sell evenly/, 'sold evenly too');
  const w = G.worth(s, 0); check(w === 100 + 14 + 14 + 16 + 20, 'floors count at what they cost'); go(s, 0, { k: 'sell', d: 3 }); check(s.players[0].coins === 100 - 36 + 4 && s.floors[3] === 1, 'half back');
  no(s, 0, { k: 'sell', d: 2 }, /no floors/, 'none there'); s.floors[3] = s.floors[4] = s.floors[5] = G.TOP; no(s, 0, { k: 'build', d: 3 }, /as tall as/, 'four at most'); s.floors[3] = s.floors[4] = s.floors[5] = 0; s.players[0].coins = 5; no(s, 0, { k: 'build', d: 3 }, /coins for that/, 'it costs coins');
}

// ---- pledging
{
  const s = town(3); own(s, 0, 20); const w = G.worth(s, 0); go(s, 0, { k: 'pledge', d: 20 }); check(s.players[0].coins === 120 && s.pledged[20] && G.worth(s, 0) === w, 'half the price, worth the same');
  no(s, 0, { k: 'pledge', d: 20 }, /pledged already/, 'once'); no(s, 0, { k: 'redeem', d: 9 }, /isn’t your/, 'yours only'); go(s, 0, { k: 'redeem', d: 20 }); check(s.players[0].coins === 98 && !s.pledged[20], 'bought back for a little more'); no(s, 0, { k: 'redeem', d: 20 }, /isn’t pledged/, 'not pledged');
  go(s, 0, { k: 'pledge', d: 20 }); s.players[0].coins = 3; no(s, 0, { k: 'redeem', d: 20 }, /coins for that/, 'needs coins');
}

// ---- auctions: one secret bid each, all at once
{
  const s = town(4); s.turn = 1; stepTo(s, at(12)); no(s, 1, { k: 'close' }, /Buy it or send/, 'not that'); go(s, 1, { k: 'auction' }); check(same(G.actors(s), [0, 1, 2, 3]) && !G.view(s, 0).oneByOne, 'everyone at once');
  no(s, 0, { k: 'roll' }, /Make your bid/, 'bid first'); no(s, 0, { k: 'bid', n: 1.5 }, /whole number/, 'whole coins'); no(s, 0, { k: 'bid', n: -1 }, /whole number/, 'not below nothing'); no(s, 0, { k: 'bid', n: 101 }, /more coins than you have/, 'what you hold');
  go(s, 0, { k: 'bid', n: 31 }); check(same(G.actors(s), [1, 2, 3]), 'one in');
  for (const you of [0, 1, null]) { const v = G.view(s, you); check(v.bids[0] === (you === 0 ? 31 : true) && v.bids[1] === null, `seat ${you} sees who has bid, never how much`); check(!/31/.test(JSON.stringify(v).replace(/"seq":\d+/g, '')) || you === 0, 'no other trace of a bid'); }
  go(s, 2, { k: 'bid', n: 31 }); go(s, 1, { k: 'bid', n: 0 }); go(s, 3, { k: 'bid', n: 30 });
  check(s.owner[12] === 2 && s.players[2].coins === 69 && s.players[0].coins === 100 && s.turn === 2 && s.phase === 'roll' && same(s.shown.bids, [31, 0, 31, 30]), 'highest wins; a tie goes to the first from the player on turn');
  const t = town(2); stepTo(t, at(12)); go(t, 0, { k: 'auction' }); go(t, 0, { k: 'bid', n: 0 }); go(t, 1, { k: 'bid', n: 0 }); check(t.owner[12] === null && t.turn === 1, 'nobody wants it');
  const u = town(3); u.players[0].coins = 4; stepTo(u, at(20)); check(u.phase === 'bid', 'far too poor to buy: straight to auction'); u.players[0].coins = 0; const w = town(3); w.players[0].coins = 0; stepTo(w, at(20)); check(same(G.actors(w), [1, 2]), 'an empty purse has nothing to bid');
}

// ---- owing more than you have
{
  const s = town(3); own(s, 1, 18, 19, 20); own(s, 1, 14); s.owner[18] = null; own(s, 0, 3, 4, 5, 9); s.floors[3] = 1; own(s, 1, 19, 20); s.players[0].coins = 1; s.floors[19] = 0;
  check(G.holder(s, 6) === 1, 'the castle district is whole'); const n = G.rentOf(s, 20); stepTo(s, at(20)); check(s.phase === 'debt' && s.debt.n === n && s.debt.to === 1, 'raise the coins'); no(s, 0, { k: 'roll' }, /raise the coins/, 'nothing else'); no(s, 0, { k: 'build', d: 3 }, /raise the coins/, 'no building'); no(s, 0, { k: 'pledge', d: 4 }, /Sell the floors/, 'floors first');
  go(s, 0, { k: 'sell', d: 3 }); check(s.phase === 'debt', 'still short'); go(s, 0, { k: 'pledge', d: 9 }); check(s.phase === 'roll' && s.turn === 1 && s.players[1].coins === 100 + n && s.players[0].coins === 1 + 4 + G.DEEDS[9].pledge - n, 'paid as soon as there is enough');
  const t = town(3); own(t, 1, 19, 20); own(t, 0, 3, 9, 16); t.players[0].coins = 0; stepTo(t, at(20)); go(t, 0, { k: 'raise' }); check(t.phase === 'roll' && t.players[1].coins > 100 && t.players[0].coins >= 0, 'or let the town do it');
  // a fresh start: everything to the creditor
  const u = town(3); own(u, 1, 19, 20); own(u, 0, 0); u.floors[19] = u.floors[20] = 4; u.players[0].coins = 10; stepTo(u, at(20));
  check(u.owner[0] === 1 && u.players[1].coins === 110 && u.players[0].coins === G.LOAN && u.players[0].loans === 1 && G.worth(u, 0) === 0 && u.turn === 1 && !u.over, 'a fresh start on a loan, never out');
  u.turn = 2; u.players[2].coins = 0; stepTo(u, at(20)); check(u.over && u.winner === 1 && u.phase === 'over', 'all but one have had one: the game is over'); no(u, 1, { k: 'roll' }, /game is over/, 'over is over'); check(!G.actors(u).length && G.ranking(u)[0].seat === 1, 'ranked by worth');
  const v = town(3); own(v, 0, 0); v.pledged[0] = true; v.players[0].coins = 2; letter(v, 'goose'); check(v.owner[0] === null && !v.pledged[0] && v.players[0].loans === 1, 'owed to the town: the deeds are for sale again');
}

// ---- letters in the post
{
  const l = (c, f = () => {}, n = 3) => { const s = town(n); f(s); letter(s, c); return s; };
  check(l('prize').players[0].coins === 100 + G.POST.prize.n && l('debt').players[0].coins === 100 + G.POST.debt.n && l('goose').players[0].coins === 100 - G.POST.goose.n && l('pies').players[0].coins === 100 - G.POST.pies.n, 'coins in, coins out');
  check(l('review', s => own(s, 0, 1, 2)).players[0].coins === 104 && l('roofs', s => { own(s, 0, 0, 1); s.floors[0] = 2; }).players[0].coins === 94 && l('roofs').players[0].coins === 100, 'by deeds and by floors');
  check(same(coins(l('fiddle', s => { s.players[2].coins = 1; })), [105, 96, 0]), 'everyone gives what they can'); check(same(coins(l('lamps', s => { s.players[1].coins = 120; })), [100, 108, 100]) && same(coins(l('relief', s => { s.players[2].coins = 7; })), [100, 100, 19]), 'the most and the least');
  { const s = l('band'); check(s.players[0].at === 0 && s.players[0].coins === 120 && s.turn === 1, 'to the Market Cross'); } check(l('wheel').players[0].at === G.spaceOf('ford') && l('wheel').players[0].mud, 'the ford'); check(l('bridge').phase === 'buy' && l('bridge').sale.d === 2, 'the next bridge'); check(l('dog').players[0].at === 6 && l('dog').phase === 'ride', 'four on, and that space counts'); check(l('seat').phase === 'ride', 'a free ride');
  const s = l('favour'); check(same(s.players[0].held, ['favour']) && s.turn === 1, 'kept');
  for (const you of [1, null]) { const v = G.view(s, you), e = v.log.find(x => x.k === 'post'); check(!v.players[0].held && v.players[0].kept === 1 && e && e.kept && !e.c && !e.only, 'others see only that a letter was kept'); } check(G.view(s, 0).log.find(x => x.k === 'post').c === 'favour', 'the holder knows');
  s.turn = 0; own(s, 1, 19, 20); s.players[0].at = at(20) - 1; s.players[0].held.push('stroll'); go(s, 0, { k: 'stroll', n: 1 }); check(s.players[0].coins === 100 && !s.players[0].held.length, 'a Good Turn pays one big rent');
  const t = town(3); no(t, 0, { k: 'stroll', n: 2 }, /don’t have that card/, 'no card'); t.players[0].held = ['stroll']; no(t, 0, { k: 'stroll', n: 9 }, /1 to 6 spaces/, 'not that far');
  const w = town(3); w.used = ['prize', 'prize']; w.deck = []; stepTo(w, 2); check(w.players[0].coins === 112 && w.deck.length >= 1, 'a new pile when the old one is empty');
}

// ---- trading deeds and coins
{
  const s = town(4), O = (give, get) => ({ k: 'offer', give, get }); own(s, 0, 3, 4, 9); own(s, 1, 5); own(s, 2, 0, 1);
  no(s, 0, O({ cash: 10 }, {}), /both sides/, 'no gifts'); no(s, 0, O({ cash: 10 }, { cash: 5 }), /same thing/, 'coins for coins'); no(s, 0, O({ d5: 1 }, { cash: 5 }), /isn’t yours/, 'what you own'); no(s, 0, O({ cash: 500 }, { d5: 1 }), /isn’t yours/, 'what you hold'); no(s, 0, O({ cash: 5 }, { d5: 1, d0: 1 }), /Nobody can give/, 'two owners'); no(s, 0, O({ cash: 5 }, { d3: 1 }), /Nobody can give/, 'your own'); no(s, 0, { k: 'deal', q: 1 }, /can’t do that now/, 'no offer yet'); no(s, 0, O({ d9: 2 }, { d5: 1 }), /isn’t yours/, 'one of each');
  go(s, 0, O({ cash: 20 }, { d5: 1 })); check(same(G.actors(s), [1, 0]) && s.offer.answers[2] === 'no', 'only the owner is asked'); check(G.view(s, 1).oneByOne, 'still one player’s turn'); no(s, 0, { k: 'roll' }, /Settle your offer/, 'settle it first'); no(s, 1, { k: 'roll' }, /Answer the offer/, 'answer it'); no(s, 0, { k: 'deal', q: 1 }, /hasn’t agreed/, 'no answer yet');
  no(s, 1, { k: 'answer', a: 'counter', give: { d0: 1 }, get: { cash: 5 } }, /goods you are offering/, 'a counter with what you own'); no(s, 1, { k: 'answer', a: 'counter', give: { d5: 1 }, get: { cash: 400 } }, /can’t give you that/, 'and what they have');
  go(s, 1, { k: 'answer', a: 'counter', give: { d5: 1 }, get: { cash: 30, d9: 1 } }); check(same(G.actors(s), [0]) && T.deals(s.offer)[0].counter, 'a counter-offer'); s.players[0].coins = 10; no(s, 0, { k: 'deal', q: 1 }, /what that trade needs/, 'coins gone'); s.players[0].coins = 100; s.owner[5] = 2; no(s, 0, { k: 'deal', q: 1 }, /no longer have/, 'the deed gone'); s.owner[5] = 1;
  go(s, 0, { k: 'deal', q: 1 }); check(s.owner[5] === 0 && s.owner[9] === 1 && same(coins(s), [70, 130, 100, 100]) && !s.offer && G.holder(s, 1) === 0 && s.log.some(e => e.k === 'whole'), 'the deal, on its own terms');
  s.pledged[1] = true; go(s, 0, O({ cash: 4 }, { d1: 1 })); go(s, 2, { k: 'answer', a: 'yes' }); go(s, 0, { k: 'deal', q: 2 }); check(s.owner[1] === 0 && s.pledged[1], 'a pledged deed stays pledged'); no(s, 0, O({ cash: 4 }, { d0: 1 }), /at most 2 offers/, 'two offers a turn');
  s.floors[3] = 1; check(!G.stockOf(s, 0).d3 && !G.stockOf(s, 0).d4 && G.stockOf(s, 0).d1, 'a built-up district stays put'); s.floors[3] = 0; go(s, 0, { k: 'roll' }); s.phase = 'roll'; s.turn = 1; s.offers = 0; go(s, 1, O({ d9: 1 }, { cash: 12 })); check(same(G.actors(s).sort(), [0, 1, 2, 3]), 'a deed for coins goes to everyone');
  no(s, 2, { k: 'answer', a: 'maybe' }, /Unknown/, 'yes, no or a counter'); go(s, 2, { k: 'answer', a: 'no' }); s.players[3].coins = 5; no(s, 3, { k: 'answer', a: 'yes' }, /what they are asking/, 'coins you lack'); go(s, 1, { k: 'close' }); check(!s.offer && s.turn === 1, 'called off');
  // nobody can stall it, and nobody trades for a person who is away
  const t = town(3); own(t, 0, 3, 4); own(t, 1, 5); go(t, 0, O({ cash: 90 }, { d5: 1 })); check(same(G.botMove(t, 1), { k: 'answer', a: 'no' }) && G.botMove(t, 0).k === 'close', 'a stand-in says no, or calls it off');
  for (let k = 0; k < 40; k++) { const u = G.setup(seats(4, false), seeded(k)); let c = 0; while (!u.over && c++ < 90) { const i = G.actor(u), m = G.botMove(u, i); if (m.k === 'offer') { check(false, 'a stand-in makes no offers'); break; } G.applyMove(u, i, m); } }
  // bots know what the last street of a district is worth
  const b = town(3, 5, {}, true); own(b, 0, 3, 4); own(b, 1, 5); own(b, 2, 0, 9, 16); own(b, 1, 13, 19); go(b, 0, O({ cash: 17 }, { d5: 1 })); const m = G.botMove(b, 1, seeded(1)); check(m.a !== 'yes', 'no giving away the winning street at its price'); check(m.a !== 'counter' || m.get.cash > 17 || Object.keys(m.get).some(x => x !== 'cash'), 'a counter asks for more');
}

// ---- the end
{
  const s = town(3, 5, { quick: true }); s.round = s.rounds; s.turn = 2; s.players[1].coins = 150; own(s, 2, 20); s.players[2].coins = 100; stepTo(s, 14); check(s.over && s.winner === 1 && G.ranking(s)[0].points === 150, 'after the last round the most worth wins');
}

// ---- whole games at every level: no leaks, no refusals, coins accounted for
{
  const words = { desi: swapper(DESI), bangla: swapper(BANGLA) }; let slowest = 0, moves = 0, spent = 0, trades = 0, broke = 0;
  for (let g = 0; g < 60 || (!broke && g < 600); g++) { // fresh starts are rare: play on until one has been seen
    const n = 2 + g % 5, s = G.setup(seats(n), seeded(900 + g), { quick: g % 2 === 1 }), lv = i => ['hard', 'medium', 'easy'][(i + g) % 3]; let k = 0;
    while (!G.isOver(s) && k++ < 3000) {
      const as = G.actors(s), i = as[k % as.length];
      if (!as.length) { check(false, 'someone is always on move'); break; }
      const t0 = performance.now(), m = levelMove(G, s, i, lv(i)), dt = performance.now() - t0; spent += dt; moves++; slowest = Math.max(slowest, dt);
      if (k % 5 === 0) {
        for (const you of [i, null]) {
          const v = G.view(s, you), t = JSON.stringify(v);
          if (/"seed"|"deck":|"used"|"tried"|"moved"|"only"/.test(t)) check(false, 'the seed and the pile of letters stay on the server');
          v.players.forEach((p, q) => { if (q !== you && p.held) check(false, 'kept letters stay hidden'); });
          if (v.bids && v.bids.some((b, q) => q !== you && b !== null && b !== true)) check(false, 'bids stay hidden');
        }
        for (const x of G.suggest(s, i)) said.add(x.text);
      }
      const e = G.applyMove(s, i, m); if (e) { check(false, `bot move refused: ${e} ${JSON.stringify(m)}`); break; }
      if (m.k === 'deal') trades++;
      if (s.players.some(p => p.coins < 0 || !Number.isInteger(p.coins)) || s.floors.some((f, d) => f < 0 || f > G.TOP || (f && s.owner[d] === null)) || s.pledged.some((p, d) => p && s.owner[d] === null)) { check(false, `coins and floors stay sound: ${JSON.stringify(m)}`); break; }
    }
    check(G.isOver(s), `game ${g} ends`); check(s.winner === G.ranking(s)[0].seat, 'the richest wins'); broke += s.players.reduce((a, p) => a + p.loans, 0);
  }
  check(spent / moves < 10, `bots are quick: ${(spent / moves).toFixed(2)} ms a move, slowest ${slowest.toFixed(0)} ms`); check(trades > 5, `bots trade with each other (${trades})`); check(broke > 0, 'fresh starts happen');
  // both looks have words for every refusal and every suggested move
  check(errors.size > 35, `refusals tried: ${errors.size}`); check(said.size > 100, `suggestions seen: ${said.size}`);
  const english = /\b(the|your|you|for|between|by|deed|deeds|street|district|coins|floor|floors|offer|trade|roll|dice|walk|build|sell|buy|redeem|pledge|ride)\b/i;
  for (const look in words) for (const t of [...errors, ...said]) { const w = words[look](t); if (look === 'bangla' ? /[a-z]{3}/i.test(w) : w === t || english.test(w)) check(false, `${look} has no words for: ${t} → ${w}`); }
}

// ---- the looks say everything the classic board says
{
  const C = skinOf('');
  const walk = (a, b, at) => { for (const k in a) { if (b[k] === undefined) { check(false, `${at}.${k} is missing`); continue; } if (typeof a[k] !== typeof b[k]) check(false, `${at}.${k} is another kind of thing`); else if (a[k] && typeof a[k] === 'object') walk(a[k], b[k], `${at}.${k}`); } };
  walk(C, DESI, 'desi'); walk(C, BANGLA, 'bangla');
  for (const l of ['', 'desi', 'bangla']) { const s = skinned(l); check(s.length === 7 && s.every(x => x.title && x.text && x.art && !/undefined|NaN/.test(x.art + x.text)), `how to play slides (${l || 'classic'})`); }
}
if (failed) { console.log(`${failed} failed`); process.exit(1); }
console.log('Deedham: all good');
