// Glimpse words for the Classic look. desi.js and bangla.js have the same keys in their own words; view.js and
// howto.js draw only from these tables. Numbers come from the engine's constants, never typed in by hand.
import { SLOTS, COINS, FEE, SET } from './engine.js?v=my0fq3y4';
import { PROLOGUE, LORE } from './lore.js?v=my0fq3y4';

const s = n => (n === 1 ? '' : 's');

export const EN = {
  title: 'Glimpse',
  item: { c: 'Clock', l: 'Lamp', r: 'Record', s: 'Trinket', j: 'Junk', x: 'Cursed mirror', g: 'Ruby ring' },
  col: { c: 'Clocks', l: 'Lamps', r: 'Records' },
  seatName: i => `Bidder ${i + 1}`,
  worth: (name, v) => `${name}, worth ${v}`,
  unseen: 'Unseen item',
  trunkOf: (i, n) => `Trunk ${i} of ${n}`,
  call: { 1: 'First call', 2: 'Last call' },
  // headings
  glimpsesH: 'Your glimpses', lastH: 'Last trunk opened', lastOf: i => `Trunk ${i}, opened`, rulesH: 'How to play Glimpse',
  bidders: 'Bidders', leftH: 'Still in the trunks', logH: 'Auction log', overH: 'Auction over',
  // the bid pad
  yourFirst: 'Your first call', yourLast: 'Your last call', less: 'One coin less', more: 'One coin more',
  bidIs: n => `Bid ${n}`, chipIs: n => `Set the bid to ${n}`, allInIs: n => `Set the bid to all you have: ${n}`, allIn: 'All in', coinWord: n => `coin${s(n)}`, bidBtn: n => `Bid ${n}`,
  hint1: 'Sealed. Nobody sees it until every first call is in.',
  hint2: lo => `At least ${lo}, your first call. The highest last call buys the trunk.`,
  // status
  statusFirst: 'Your first call', statusLast: 'Your last call', statusHint: 'Everyone bids at once.',
  sending: 'Sending…', youBid: n => `You bid ${n}`, waitOthers: 'Waiting for the other bids.',
  watchingH: 'Watching', watching: 'You are watching this auction.',
  endYou: 'You won the auction', endWho: n => `${n} won the auction`,
  youSaw: (name, v) => `Your glimpse in this trunk: ${name}, worth ${v}.`,
  firstCalls: 'First calls', whoBid: 'Who has bid',
  callLabel: (n, first, done) => `${n}${first !== null ? `, first call ${first}` : ''}, ${done ? 'bid in' : 'still thinking'}`,
  firstNote: fee => `The first calls are out. The one top first call earns ${fee} coin${s(fee)} if someone else buys the trunk.`,
  // glimpses strip
  noGlimpses: 'Watchers see no glimpses. Every trunk opens when it is sold.',
  boughtTag: 'Bought', unsoldTag: 'Unsold', goneTag: 'Sold', nowTag: 'Now',
  glimpsesNote: 'One item you saw in each trunk. Plan your coins for the good ones.',
  // last trunk
  noneYet: 'No trunk has been opened yet.',
  seenBy: names => `Seen by ${names}`, nobodySaw: 'Nobody saw it',
  resUnsold: 'Nobody bid. The trunk went unsold.',
  resSold: (n, price, total) => `${n} paid ${price} for items worth ${total}.`,
  colName: 'Bidder', colFirst: 'First', colLast: 'Last', colSaw: 'Saw', feeTag: fee => `Fee +${fee}`,
  // bidders
  you: 'You', bot: 'Bot', gavelIs: 'Holds the gavel: wins a tie the first calls cannot settle',
  coinsIs: n => `${n} coin${s(n)}`, ownIs: (col, k, b) => `${col}: ${k}, bonus ${b}`, scoreIs: n => `Score ${n}`,
  thinking: 'Thinking…', bidIn: 'Bid in',
  leftNote: (all, used) => `Items not yet seen opened. Only ${used} of the ${all} are in this auction's trunks.`,
  close: 'Close',
  // log
  logStart: n => `The auction opens. ${n} holds the gavel.`,
  logFirst: (t, list) => `Trunk ${t}, first calls: ${list}.`,
  logSold: (n, t, price, value) => `${n} bought trunk ${t} for ${price}. Items worth ${value}.`,
  logTie: '(a tie, settled)',
  logUnsold: t => `Nobody bid on trunk ${t}.`,
  logFee: (n, fee) => `${n} earns the opener's fee: +${fee}.`,
  logNext: (t, n) => `Trunk ${t} comes up. ${n} holds the gavel.`,
  logEnd: 'Sold out. The auction is over.',
  // results panel
  detail: (coins, items, sets) => `${coins} coin${s(coins)} + ${items} in items + ${sets} for collections`,
  note: 'Score: coins left, plus the items you bought, plus collection bonuses.',
  rules: [
    `<b>Goal:</b> the highest score at the end. Score = coins left + the items you bought + collection bonuses. Everyone starts with ${COINS} coins.`,
    `Every trunk holds <b>${SLOTS} items</b>. You have glimpsed <b>one</b> item in every trunk, and only you see it.`,
    '<b>First call:</b> everyone bids at the same time, in secret (0 is fine). The bids are shown together.',
    '<b>Last call:</b> bid again, never below your own first call. The highest last call buys the trunk and pays its bid.',
    'A tie goes to the higher first call, then to whoever holds the gavel. If everyone bids 0, nobody buys it.',
    `<b>Opener's fee:</b> the one top first call earns ${FEE} coin${s(FEE)} if someone else buys the trunk.`,
    'The trunk is opened for everyone: every item, and who glimpsed what.',
    `<b>Collections:</b> clocks, lamps and records. Hold 2 of one for +${SET[2]}, 3 for +${SET[3]}, 4 for +${SET[4]}, 5 for +${SET[5]}. A ruby ring is worth 9, junk 0, a cursed mirror −5.`,
  ],
  howto: {
    slides: [
      ['Score the most', `Everyone starts with ${COINS} coins. At the end your score is the coins you kept, plus every item you bought, plus a bonus for each collection.`],
      ['A glimpse in every trunk', `Each trunk holds ${SLOTS} items. You have peeked at <b>one</b> of them, in every trunk, and only you can see it. Others saw other corners.`],
      ['First call, all at once', 'Everyone bids in secret at the same time; 0 is fine. Then all the first calls are shown together. A big bid says "I saw something good". Or does it?'],
      ['Last call', 'Bid again, never below your own first call. The highest last call buys the trunk and pays it. Ties go to the higher first call, then to the gavel.'],
      ["The opener's fee", `The one top first call earns ${FEE} coin${s(FEE)} if someone else buys the trunk. Bid high to bluff, but if nobody outbids you, that trunk is yours.`],
      ['Collections and curses', `Clocks, lamps and records score more together: 2 of one for +${SET[2]}, 3 for +${SET[3]}, 4 for +${SET[4]}. A ruby ring is worth 9; a cursed mirror costs 5.`],
    ],
    capCoins: 'Coins kept', capItems: 'Items bought', capSet: 'A pair of clocks',
    capGlimpse: 'You glimpsed a ruby ring. The other three are hidden from you.',
    capWins: 'B buys it for 9', capTop: 'Top first call', capFee: 'If someone else buys it',
    capThree: 'Three records', capCurse: 'Cursed: −5',
  },
  prologue: PROLOGUE,
  lore: LORE,
};
