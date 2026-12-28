// Glimpse: rules, auction resolution and ties, the opener's fee, seeding, hidden glimpses and picks in view(), and
// bots of every level playing whole games without a refused bid.
import * as G from '../web/games/glimpse/engine.js';

let fails = 0;
const check = (ok, what) => { if (!ok) { fails++; console.log('FAIL ' + what); } };
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const seats = n => Array.from({ length: n }, () => ({ bot: true }));
/** Everyone bids in one call (seat → bid). */
const call = (s, bids) => { let err = null; bids.forEach((b, i) => { if (s.picks[i] === null && !err) err = G.applyMove(s, i, { bid: b }); }); return err; };

// ---- setup
{
  const s = G.setup(seats(4));
  check(s.trunks.length === G.TRUNKS && s.trunks.every(t => t.items.length === G.SLOTS), 'a game has 8 trunks of 4 items');
  check(s.trunks.every(t => new Set(t.seen).size === 4), 'with 4 players everyone glimpses a different item');
  check(s.coins.every(c => c === G.COINS), 'everyone starts with 20 coins');
  const all = s.trunks.flatMap(t => t.items), bag = {}; G.FULL.forEach(id => { bag[id] = (bag[id] || 0) + 1; });
  check(all.every(id => (bag[id] -= 1) >= 0), 'the trunks hold only items from the bag');
  const q = G.setup(seats(3), Math.random, { quick: true });
  check(q.trunks.length === G.QUICK_TRUNKS && q.quick, 'a quick game has 5 trunks');
  const six = G.setup(seats(6));
  check(six.trunks.every(t => t.seen.length === 6 && new Set(t.seen).size === 4), 'with 6 players every item is glimpsed and two overlap');
  // with 5 or 6, who shares a glimpse changes from trunk to trunk: a fixed pair would have nothing of its own and win less
  for (const n of [5, 6]) {
    const pairs = {}, T = 600; let trunks = 0;
    for (let k = 0; k < T; k++) for (const t of G.setup(seats(n)).trunks) { trunks++; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (t.seen[a] === t.seen[b]) pairs[a + '-' + b] = (pairs[a + '-' + b] || 0) + 1; }
    const all = n * (n - 1) / 2, each = trunks * (n - 4) / all;
    check(Object.keys(pairs).length === all && Object.values(pairs).every(x => Math.abs(x - each) < each * 0.3), `with ${n} players every pair of seats shares a glimpse equally often`);
  }
  check(G.actors(s).length === 4 && G.actor(s) === 0, 'everyone picks at once; actor() is the first of them');
}

// ---- seeding: the same seed deals the same game
{
  const a = G.setup(seats(5), seeded(42)), b = G.setup(seats(5), seeded(42)), c = G.setup(seats(5), seeded(43));
  check(JSON.stringify(a) === JSON.stringify(b), 'the same seed gives the same deal');
  check(JSON.stringify(a.trunks) !== JSON.stringify(c.trunks), 'another seed gives another deal');
}

// ---- bids: who may bid, and how much
{
  const s = G.setup(seats(3));
  check(G.applyMove(s, 0, { bid: 21 }) === "You don't have that many coins.", 'no bid above your coins');
  check(G.applyMove(s, 0, { bid: -1 }) !== null, 'no negative bid');
  check(G.applyMove(s, 0, { bid: 2.5 }) === 'Choose a bid.', 'whole coins only');
  check(G.applyMove(s, 0, {}) === 'Choose a bid.', 'a move needs a bid');
  check(G.applyMove(s, 0, { bid: 4 }) === null, 'a first call is taken');
  check(G.applyMove(s, 0, { bid: 5 }) === "It isn't your turn.", 'one first call per seat');
  check(G.actors(s).join() === '1,2', 'a seat that has bid leaves actors()');
  call(s, [4, 0, 2]);
  check(s.call === 2 && s.first.join() === '4,0,2', 'when the last first call is in, the first calls are shown');
  check(G.applyMove(s, 0, { bid: 3 }) === 'Your last call cannot be lower than your first call.', 'a last call is at least your first call');
  check(G.applyMove(s, 1, { bid: 0 }) === null, 'a 0 first call may stay at 0');
}

// ---- resolution: the highest last call buys and pays; the opener's fee
{
  const s = G.setup(seats(3)); s.gavel = 0;
  const items = s.trunks[0].items.slice(), worth = items.reduce((a, id) => a + G.valueOf(id), 0);
  call(s, [5, 1, 0]); call(s, [5, 7, 2]);
  check(s.trunks[0].open && s.trunks[0].winner === 1 && s.trunks[0].price === 7, 'the highest last call wins');
  check(s.coins[1] === 13 && s.owned[1].join() === items.join(), 'the winner pays and takes every item');
  check(s.coins[0] === 20 + G.FEE && s.trunks[0].opener === 0, 'the one top first call earns the fee when outbid');
  check(s.coins[2] === 20, 'others keep their coins');
  check(s.t === 1 && s.call === 1 && s.gavel === 1, 'the next trunk comes up and the gavel moves on');
  check(G.scoreOf(s, 1).total === 13 + worth + G.scoreOf(s, 1).sets, 'score is coins + items + sets');
}
{ // the top opener who wins gets no fee; tied first calls earn no fee
  const s = G.setup(seats(3));
  call(s, [6, 1, 0]); call(s, [6, 1, 0]);
  check(s.trunks[0].winner === 0 && s.coins[0] === 14 && s.trunks[0].opener === null, 'no fee for the opener who buys');
  call(s, [3, 3, 0]); call(s, [3, 5, 0]);
  check(s.trunks[1].opener === null && s.coins[0] === 14, 'no fee when the top first call is shared');
}
{ // ties: the higher first call, then the gavel
  const s = G.setup(seats(4)); s.gavel = 2;
  call(s, [2, 4, 0, 0]); call(s, [6, 6, 0, 0]);
  check(s.trunks[0].winner === 1, 'a tie goes to the higher first call');
  const t = G.setup(seats(4)); t.gavel = 2;
  check(!call(t, [3, 3, 0, 3]) && !call(t, [5, 5, 0, 5]), 'tie bids are taken');
  check(t.trunks[0].winner === 3, 'a full tie goes to the seat nearest the gavel (from the gavel on)');
  const u = G.setup(seats(4)); u.gavel = 1;
  call(u, [3, 3, 0, 3]); call(u, [5, 5, 0, 5]);
  check(u.trunks[0].winner === 1, 'the gavel holder wins its own tie');
  const w = G.setup(seats(4)); w.gavel = 1;
  call(w, [2, 0, 2, 0]); call(w, [4, 0, 4, 0]);
  check(w.trunks[0].winner === 2, 'the gavel order wraps round the table');
  check(w.log.some(e => e.k === 'sold' && e.tie), 'a settled tie is logged');
}
{ // nobody bids: unsold, items stay out of everyone's hands
  const s = G.setup(seats(3));
  call(s, [0, 0, 0]); call(s, [0, 0, 0]);
  check(s.trunks[0].open && s.trunks[0].winner === null && s.owned.every(o => !o.length), 'all zeros: the trunk goes unsold');
  check(s.coins.every(c => c === 20), 'nobody pays for an unsold trunk');
}
{ // a seat with one possible bid bids it at once
  const s = G.setup(seats(3)); s.coins[2] = 0;
  check(s.picks[2] === null, 'setup leaves picks open');
  const s2 = G.setup(seats(3)); s2.coins[2] = 0; call(s2, [1, 1, 0]); call(s2, [1, 2, 0]);
  check(s2.picks[2] === 0 && G.actors(s2).join() === '0,1', 'a seat with no coins is filled in for the next trunk');
  const s3 = G.setup(seats(3)); call(s3, [20, 0, 0]);
  check(s3.picks[0] === 20 && !G.actors(s3).includes(0), 'an all-in first call has only one last call, filled in');
  const s4 = G.setup(seats(3)); s4.coins = [0, 0, 0]; s4.picks = [null, null, null]; G.pass(s4);
  check(true, 'pass never throws');
}
{ // the game ends after the last trunk
  const s = G.setup(seats(3), Math.random, { quick: true });
  for (let i = 0; i < G.QUICK_TRUNKS; i++) { call(s, [0, 0, 0]); call(s, [0, 0, 1]); }
  check(G.isOver(s) && G.actors(s).length === 0 && G.actor(s) === null, 'the auction ends after the last trunk');
  check(G.applyMove(s, 0, { bid: 0 }) === 'The auction is over.', 'no bids after the end');
  const r = G.ranking(s);
  check(r.length === 3 && r[0].points >= r[1].points, 'ranking is sorted by score');
}

// ---- hidden information in view()
{
  const s = G.setup(seats(4), seeded(7));
  G.applyMove(s, 2, { bid: 6 });
  for (const you of [0, 1, 2, 3]) {
    const v = G.view(s, you), str = JSON.stringify(v);
    check(v.trunks.every(t => !t.open && !('items' in t) && !('seen' in t)), `seat ${you}: no unopened trunk's items or glimpse map`);
    check(v.trunks.every((t, i) => t.mine.id === s.trunks[i].items[s.trunks[i].seen[you]] && t.mine.slot === s.trunks[i].seen[you]), `seat ${you}: sees its own glimpse in every trunk`);
    check(v.picks[2] === (you === 2 ? 6 : true) && v.picks[0] === null, `seat ${you}: another seat's bid shows only as "in"`);
    // every item the seat did not glimpse is absent from what it receives (ids are short, so check the trunk objects)
    check(!str.includes('"items"'), `seat ${you}: the view carries no item lists before a trunk opens`);
  }
  const w = G.view(s, null);
  check(w.trunks.every(t => t.mine === null) && w.picks.every(p => p === null || p === true) && w.picks[2] === true, 'a watcher sees no glimpse and no bid amount');
  check(G.view(s, -1).trunks.every(t => t.mine === null), 'a seatless viewer sees no glimpse');
  // after a trunk is sold it is opened for everyone, with who saw what
  call(s, [1, 1, 6, 1]); call(s, [1, 2, 6, 1]);
  const v = G.view(s, 0);
  check(v.trunks[0].open && v.trunks[0].items.length === 4 && v.trunks[0].seen.length === 4 && v.trunks[0].last.join() === '1,2,6,1', 'a sold trunk is shown to all, with glimpses and bids');
  check(!v.trunks[1].items, 'the next trunk stays locked');
}

// ---- bots read only what their seat may see
{
  const s = G.setup(seats(5), seeded(11)); call(s, [3, 0, 5, 1, 2]);
  const a = G.suggest(s, 0), t = JSON.parse(JSON.stringify(s));
  // change everything seat 0 cannot see: others' glimpses and the hidden items
  t.trunks.forEach((tr, i) => { tr.items = tr.items.map((id, k) => (k === tr.seen[0] ? id : 'x5')); });
  const b = G.suggest(t, 0);
  check(JSON.stringify(a) === JSON.stringify(b), 'suggestions do not depend on hidden items');
  check(a.length >= 1 && a.every(x => x.move.bid >= 3 && x.move.bid <= 20 && /^Bid \d+/.test(x.text)), 'suggestions are legal last calls with a text');
  let same = true; for (let k = 0; k < 20; k++) { const r = seeded(k); const r2 = seeded(k); if (JSON.stringify(G.botMove(s, 0, r, 'hard')) !== JSON.stringify(G.botMove(t, 0, r2, 'hard'))) same = false; }
  check(same, 'a Hard bot bids the same whatever it cannot see');
  check(G.suggest(s, 2).length === 0 || G.actors(s).includes(2), 'no suggestions for a seat that has bid');
}

// ---- bots of every level play whole games, every size, and are never refused
{
  let games = 0, refused = 0, first = '';
  for (const quick of [false, true]) for (let n = 3; n <= 6; n++) for (let k = 0; k < 30; k++) {
    const lv = Array.from({ length: n }, (_, i) => ['easy', 'medium', 'hard'][(i + k) % 3]);
    const s = G.setup(seats(n), Math.random, { quick });
    let steps = 0;
    while (!G.isOver(s) && steps++ < 400) {
      for (const a of G.actors(s)) {
        const m = G.botMove(s, a, Math.random, lv[a]), err = G.applyMove(s, a, m);
        if (err) { refused++; if (!first) first = `${lv[a]} ${JSON.stringify(m)}: ${err}`; G.pass(s); }
        if (G.isOver(s)) break;
      }
    }
    check(G.isOver(s), `a ${n}-player game finishes`);
    check(s.coins.every(c => c >= 0), 'coins never go below 0');
    const sold = s.trunks.filter(t => t.winner !== null).length, held = s.owned.reduce((a, o) => a + o.length, 0);
    check(held === sold * G.SLOTS, 'every sold item has one owner');
    games++;
  }
  check(!refused, `bots were refused ${refused} times (${first})`);
  console.log(`${games} bot games played`);
}

if (fails) { console.log(`${fails} check(s) failed`); process.exit(1); }
console.log('glimpse ok');
