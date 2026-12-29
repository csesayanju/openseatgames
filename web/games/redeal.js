// "What a player could not know": deal the hidden parts of a position again, the way they might just as well have been. A
// review judges a move over many such deals, so nobody is told off for a card they had no way of seeing.
//   redeal(id, state, seat, rnd) changes `state`. seat: whose knowledge to keep (null: everyone keeps their hand and only the
//   decks, bags and dice to come change). Counts, public cards and that seat's own cards stay as they are.

function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** Put everything in these lists together, shuffle, and hand it out again in the same sizes. */
function mix(rnd, ...lists) { const all = shuffle(lists.flat(), rnd); for (const l of lists) for (let i = 0; i < l.length; i++) l[i] = all.pop(); }
/** The same for piles kept as counts ({ tea: 2, silk: 1 }), and optionally one list (a deck) with them. */
function mixCounts(rnd, piles, deck = []) {
  const lists = piles.map(p => Object.keys(p).flatMap(k => Array(p[k]).fill(k)));
  mix(rnd, ...lists, deck);
  piles.forEach((p, i) => { for (const k in p) p[k] = 0; lists[i].forEach(k => { p[k]++; }); });
}
const tail = (list, from, rnd) => { const t = shuffle(list.slice(from), rnd); list.splice(from, t.length, ...t); };
const seed = rnd => Math.floor(rnd() * 4294967296) | 0;

const RULES = {
  emberdeep: (s, me, rnd) => { const top = s.peek ? s.deck.pop() : null; shuffle(s.deck, rnd); if (top !== null) s.deck.push(top); },
  dawnchalk: (s, me, rnd) => { tail(s.strokes, s.step + 1, rnd); },
  deedham: (s, me, rnd, others) => { mix(rnd, s.deck, ...others.map(p => p.held)); s.seed = seed(rnd); },
  farholm: (s, me, rnd, others) => {
    const cards = others.flatMap(p => p.cards), kinds = cards.map(c => c.c);
    mix(rnd, s.deck, kinds); cards.forEach((c, i) => { c.c = kinds[i]; });
    mixCounts(rnd, others.map(p => p.goods)); s.seed = seed(rnd);
  },
  floodward: (s, me, rnd) => { mix(rnd, s.deck, ...(me === null ? [] : s.hands.filter((_, i) => i !== me))); s.rng = seed(rnd); },
  fogbound: (s, me, rnd) => { // the patrol knows only the fog: every place the smuggler may be
    if (me === null || me === s.smuggler.seat || !s.fog.length) return;
    s.smuggler.at = s.fog[Math.floor(rnd() * s.fog.length)]; s.smuggler.path[s.smuggler.path.length - 1] = s.smuggler.at;
  },
  footlight: (s, me, rnd, others) => { s.players.forEach(p => { if (others.includes(p)) mix(rnd, p.deck, p.hand); else shuffle(p.deck, rnd); }); shuffle(s.troupe, rnd); shuffle(s.showDeck, rnd); },
  glasshouse: (s, me, rnd) => { s.decks.forEach(d => shuffle(d, rnd)); },
  glimpse: (s, me, rnd) => { // each player saw one item of each trunk; the other items could be in any unopened trunk
    const spots = s.trunks.flatMap((t, i) => (t.open ? [] : t.items.map((_, k) => [i, k]).filter(([, k]) => (me === null ? !t.seen.includes(k) : t.seen[me] !== k))));
    const items = shuffle(spots.map(([i, k]) => s.trunks[i].items[k]), rnd); spots.forEach(([i, k], j) => { s.trunks[i].items[k] = items[j]; });
  },
  hopnight: () => {}, // the whole night's programme is up from the start
  kitefall: (s, me, rnd, others) => { mix(rnd, ...others.map(p => p.hand)); },
  loomhall: (s, me, rnd) => { shuffle(s.bag, rnd); },
  marchmoor: (s, me, rnd, others) => { mix(rnd, s.deck, ...others.map(p => p.cards)); s.seed = seed(rnd); },
  masterhall: (s, me, rnd) => { shuffle(s.deck, rnd); },
  nightfeast: (s, me, rnd, others) => { mix(rnd, s.deck, ...others.map(p => p.hand)); },
  pollbury: (s, me, rnd, others) => { shuffle(s.questions, rnd); mix(rnd, s.favours, ...others.map(p => p.cards)); s.seed = seed(rnd); },
  railspan: (s, me, rnd, others) => { mixCounts(rnd, others.map(p => p.hand), s.deck); shuffle(s.pile, rnd); s.rs = seed(rnd); },
  shoalhold: (s, me, rnd, others) => { s.players.forEach(p => { if (others.includes(p)) mix(rnd, p.deck, p.hand); else shuffle(p.deck, rnd); }); tail(s.river, s.round + 1, rnd); },
  tidemark: (s, me, rnd, others) => { mixCounts(rnd, others.map(p => p.hand), s.deck); shuffle(s.orderDeck, rnd); const next = s.newsDeck.pop(); shuffle(s.newsDeck, rnd); if (next !== undefined) s.newsDeck.push(next); },
  tilewick: (s, me, rnd) => { shuffle(s.deck, rnd); },
  ironvale: () => {}, // everything is on the table
  steamreach: () => {}, // only the dice to come, which every playout rolls afresh
};
export const REDEALS = Object.keys(RULES);

export function redeal(id, s, seat, rnd) {
  if (typeof s.rng === 'number') s.rng = seed(rnd);
  if (RULES[id]) RULES[id](s, seat, rnd, seat === null || !s.players ? [] : s.players.filter((_, i) => i !== seat));
  return s;
}
