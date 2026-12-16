import * as G from '../web/games/footlight/engine.js';

let seed = 7;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const fail = msg => { throw new Error(msg); };
const allCards = s => [...s.troupe, ...s.market, ...s.trash, ...s.players.flatMap(p => [...p.deck, ...p.hand, ...p.discard, ...p.play])];
const TOTAL = G.MARKET_KINDS.reduce((a, k) => a + G.CARDS[k].n, 0);

const stats = {};
for (const n of [2, 3, 4]) {
  const st = stats[n] = { games: 0, rounds: 0, wins: Array(n).fill(0), fame: 0, ends: {}, turns: 0, moves: 0 };
  for (let g = 0; g < 60; g++) {
    const s = G.setup(Array.from({ length: n }, () => ({ bot: true })), rnd);
    const cardTotal = TOTAL + n * 10, showTotal = Object.keys(G.SHOWS).length;
    let steps = 0, lastTurn = -1, inTurn = 0;
    while (!G.isOver(s)) {
      if (++steps > 20000) fail('game did not finish');
      const seat = G.actor(s);
      if (seat !== lastTurn) { lastTurn = seat; inTurn = 0; st.turns++; }
      if (++inTurn > 40) fail('bot stuck in a turn');
      const m = G.botMove(s, seat);
      const before = JSON.stringify(s);
      const err = G.applyMove(s, seat, m, rnd);
      if (err) fail(`illegal bot move ${JSON.stringify(m)}: ${err}`);
      if (JSON.stringify(s) === before) fail('move changed nothing');
      st.moves++;
      const cs = allCards(s);
      if (cs.length !== cardTotal || new Set(cs).size !== cardTotal) fail('cards created or lost');
      const shows = s.showDeck.length + s.towns.filter(Boolean).length + s.players.reduce((a, p) => a + p.shows.length, 0);
      if (shows !== showTotal) fail('plays created or lost');
      if (s.t.coin < 0) fail('negative coins');
      s.players.forEach(p => {
        if (G.cardsOwned(p) < G.MIN_DECK) fail('company too small');
      });
      // hidden information: another seat's view never holds my hand, discard or deck
      const v = G.view(s, (seat + 1) % n);
      if (v.players[seat].hand !== null || v.players[seat].discard !== null || 'deck' in v.players[seat] || 'troupe' in v || 'showDeck' in v) fail('hidden info leaked');
      if (v.players[seat].handCount !== s.players[seat].hand.length) fail('hand count wrong');
    }
    // fame equals the plays staged (plus Matinee Idol bonuses, which only add)
    s.players.forEach(p => { const base = p.shows.reduce((a, id) => a + G.SHOWS[id].fame, 0); if (p.fame < base) fail('fame lower than plays'); });
    const r = G.ranking(s);
    for (let i = 1; i < r.length; i++) if (r[i].points > r[i - 1].points) fail('ranking out of order');
    st.games++; st.rounds += s.round; st.wins[r[0].seat]++; st.fame += r[0].points;
    const why = (s.log.find(e => e.k === 'last') || {}).why || 'none'; st.ends[why] = (st.ends[why] || 0) + 1;
  }
}

/* ---------- rules edge cases ---------- */
const mk = (n = 2) => G.setup(Array.from({ length: n }, () => ({})), rnd);
{ // out of turn, junk moves
  const s = mk();
  if (!G.applyMove(s, 1, { k: 'end' })) fail('out-of-turn move accepted');
  for (const m of [null, 5, {}, { k: 'fly' }, { k: 'play', id: 'idol#0' }, { k: 'move', to: 9 }, { k: 'move', to: 1.5 }, { k: 'buy', id: 'nope' }, { k: 'retire', id: s.players[0].hand[0] }])
    if (!G.applyMove(s, 0, m)) fail('bad move accepted ' + JSON.stringify(m));
  if (!G.applyMove(s, 0, { k: 'move', to: s.players[0].town })) fail('move to same town accepted');
}
{ // movement: first step free, then 2 coins a step; can't overspend
  const s = mk(); const p = s.players[0]; p.town = 0;
  if (G.moveCost(s, 1) !== 0 || G.moveCost(s, 2) !== 2 || G.moveCost(s, 4) !== 6 || G.moveCost(s, 7) !== 0) fail('move costs wrong');
  if (!G.applyMove(s, 0, { k: 'move', to: 2 })) fail('drove without coins');
  if (G.applyMove(s, 0, { k: 'move', to: 1 }) || p.town !== 1) fail('free step failed');
  if (G.moveCost(s, 2) !== 2) fail('second step should cost');
  s.t.coin = 2;
  if (G.applyMove(s, 0, { k: 'move', to: 2 }) || s.t.coin !== 0) fail('paid step failed');
}
{ // staging: talent check, competition fee, one play per turn, reward
  const s = mk(); const p = s.players[0]; p.town = 3; s.players[1].town = 5;
  s.towns[3] = 's0'; s.showDeck = s.showDeck.filter(id => id !== 's0'); // Box and Cox: Drama 2, 3 fame, +2 coins (and not next in the deck)
  p.hand = ['actor#x1', 'hopeful#x2']; p.deck = []; p.discard = []; // test cards (not counted for conservation here)
  G.applyMove(s, 0, { k: 'playall' });
  if (!G.applyMove(s, 0, { k: 'stage' }).includes('need 1 more Drama')) fail('staged without talent');
  p.play.push('tragedian#x3');
  if (G.applyMove(s, 0, { k: 'stage' }) || p.fame !== 3 || s.t.coin !== 1 + G.REWARD_COIN) fail('stage failed ' + p.fame + ' ' + s.t.coin);
  if (s.towns[3] === 's0') fail('play not replaced');
  if (!G.applyMove(s, 0, { k: 'stage' })) fail('two plays in one turn');
  // rival in town: fee
  const u = mk(); u.players[0].town = 2; u.players[1].town = 2; u.towns[2] = 's2'; // Trial by Jury: Music 2
  u.players[0].play = ['cornet#x']; u.players[0].hand = [];
  if (!G.applyMove(u, 0, { k: 'stage' }).includes('rival')) fail('competition fee not charged');
  u.t.coin = 1;
  if (G.applyMove(u, 0, { k: 'stage' }) || u.t.coin !== 0 || u.t.retire !== 1) fail('staging with fee / retire reward failed');
}
{ // talents: dancer bonus and understudy copy
  const t = G.talents(['dancer#0', 'costumer#0', 'understudy#0', 'tragedian#0']);
  if (t.dance !== 2 + 1 + 1 + 2 || t.drama !== 2 || t.music !== 0) fail('talent maths wrong ' + JSON.stringify(t)); // understudy copies the dancer (Dance 2)
  const u = G.talents(['dancer#0', 'actor#0']);
  if (u.dance !== 2) fail('dancer bonus without another dance card');
  if (G.talents(['understudy#0']).drama !== 0) fail('understudy alone should add nothing');
}
{ // buying: cost, free card reward, refill; retire keeps a minimum company
  const s = mk(); const id = s.market.find(x => G.card(x).cost <= 4) || s.market[0];
  if (!G.applyMove(s, 0, { k: 'buy', id })) fail('bought without coins');
  s.t.freeCard = true; const cheap = s.market.find(x => G.card(x).cost <= 4);
  if (cheap) {
    if (G.applyMove(s, 0, { k: 'buy', id: cheap }) || !s.players[0].discard.includes(cheap) || s.t.freeCard) fail('free card failed');
    if (s.market.length !== G.MARKET) fail('market not refilled');
  }
  const r = mk(); const p = r.players[0]; r.t.retire = 9;
  for (const id of [...p.hand]) G.applyMove(r, 0, { k: 'retire', id });
  const disc = p.deck.splice(0, 4); p.discard.push(...disc);
  for (const id of disc) G.applyMove(r, 0, { k: 'retire', id });
  if (G.cardsOwned(p) !== G.MIN_DECK) fail('retire limit wrong ' + G.cardsOwned(p));
}
{ // end of turn: discard, draw 5, next seat; round end rotates the market; 30 fame triggers the last round
  const s = mk(2); G.applyMove(s, 0, { k: 'playall' }); G.applyMove(s, 0, { k: 'end' });
  if (s.turn !== 1 || s.players[0].hand.length !== 5 || s.players[0].play.length) fail('end turn wrong');
  const m0 = s.market[0]; G.applyMove(s, 1, { k: 'end' });
  if (s.round !== 2 || s.market.includes(m0) || s.troupe[0] !== m0) fail('market did not rotate');
  s.players[0].fame = 29; s.towns[s.players[0].town] = 's1'; s.players[0].play = ['actor#y', 'fiddler#y'];
  s.players[1].town = (s.players[0].town + 3) % 8;
  G.applyMove(s, 0, { k: 'stage' });
  if (!s.last || s.over) fail('fame goal did not start the last round');
  G.applyMove(s, 0, { k: 'end' }); if (s.over) fail('ended before the round finished');
  G.applyMove(s, 1, { k: 'end' }); if (!s.over) fail('game did not end');
  if (!G.applyMove(s, 0, { k: 'end' })) fail('move after the end accepted');
}
{ // head start for later seats, and an old play fading off the bill
  const s = mk(3); G.applyMove(s, 0, { k: 'end' });
  if (s.t.coin !== G.HEAD_START[3][1]) fail('head start missing');
  const t = mk(2); t.posted = t.posted.map(() => 1); t.round = G.FADE; const before = t.towns.slice(), deck = t.showDeck.length;
  G.applyMove(t, 0, { k: 'end' }); G.applyMove(t, 1, { k: 'end' });
  const changed = t.towns.filter((id, i) => id !== before[i]).length;
  if (changed !== 1 || t.showDeck.length !== deck || t.showDeck[0] !== before.find((id, i) => id !== t.towns[i])) fail('fade wrong');
}
{ // ranking ties: more plays, then fewer cards
  const s = mk(3);
  s.players.forEach(p => { p.fame = 10; });
  s.players[1].shows = ['s0', 's1']; s.players[2].shows = ['s0', 's1']; s.players[2].discard.push('x#1');
  const r = G.ranking(s);
  if (r[0].seat !== 1 || r[1].seat !== 2 || r[2].seat !== 0) fail('tie-break wrong ' + JSON.stringify(r));
}
{ // suggestions are legal and describe the turn
  for (let i = 0; i < 40; i++) {
    const s = mk(3);
    for (let k = 0; k < i * 3; k++) { const a = G.actor(s); G.applyMove(s, a, G.botMove(s, a), rnd); if (G.isOver(s)) break; }
    if (G.isOver(s)) continue;
    const a = G.actor(s), sg = G.suggest(s, a);
    if (!sg.length || sg.length > 3) fail('no suggestions');
    for (const h of sg) { const c = JSON.parse(JSON.stringify(s)); const e = G.applyMove(c, a, h.move, rnd); if (e) fail(`suggested move illegal: ${h.text}: ${e}`); if (!h.text) fail('empty text'); }
  }
}

for (const n of [2, 3, 4]) {
  const st = stats[n];
  console.log(`  ${n}p: ${st.games} games, avg ${(st.rounds / st.games).toFixed(1)} rounds, ${(st.moves / st.turns).toFixed(1)} steps/turn, winner fame ${(st.fame / st.games).toFixed(1)}, wins by seat ${st.wins.join('/')}, ends ${JSON.stringify(st.ends)}`);
}
// seeded play (the weekly challenge): the same seed and the same moves give the same state at every step, another
// seed can give another game, the draws during play come from the seed kept in the state (s.rng),
// unseeded games carry no seed, and no player's view shows it
{
  const { seeded } = await import('../server/src/weekly.js');
  const runSeeded = seed => {
    const st = G.setup([{ bot: true }, { bot: true }], seeded(seed), { quick: !!G.meta.quick }), mv = seeded('moves'), steps = [JSON.stringify(st)];
    for (let k = 0; !G.isOver(st) && k < 3000; k++) { const a = G.actor(st); if (G.applyMove(st, a, G.botMove(st, a, mv)) && G.pass) G.pass(st); steps.push(JSON.stringify(st)); }
    if (!G.isOver(st)) throw new Error('seeded game did not finish');
    return steps;
  };
  const one = runSeeded('w1:footlight'), two = runSeeded('w1:footlight'), other = runSeeded('w2:footlight');
  one.forEach((x, i) => { if (x !== two[i]) throw new Error(`seeded game went another way at step ${i}`); });
  if (one.length !== two.length) throw new Error('seeded game lasted another length');
  if (one.join() === other.join()) throw new Error('two seeds gave the same game');
  if (typeof JSON.parse(one[0]).rng !== 'number' || JSON.parse(one[0]).rng === JSON.parse(one.at(-1)).rng) throw new Error('seeded game did not draw from its seed');
  if ('rng' in G.setup([{}, {}])) throw new Error('unseeded game carries a seed');
  if ([0, 1].some(seat => 'rng' in G.view(JSON.parse(one[1]), seat))) throw new Error('a view shows the seed');
}
console.log('OK footlight: bot games at 2-4 players, card/play conservation, hidden info, movement, staging, buying, retiring, ending, ties and suggestions checked');
