// Deedham board for the Open Seat Games website. Draws the server's view and sends moves; the server decides what is
// legal. The lane is a ring of buttons, 7 across and 9 down, with the dice and the turn's choices in the middle, so a
// phone needs no scrolling to take a turn. Tap any space to read its deed. Trading is the shared panel in ../tradeview.js.
import { panes } from '../panes.js?v=mycvrs1n';
import { SPACES, DEEDS, GROUPS, BRIDGES, POST, KEPT, START, FIRST, WAGE, LOAN, OFFERS, TOP, TOLL, FAVOUR, STROLL, ROUNDS, QUICK_ROUNDS,
  actors, deedsOf, holder, rentOf, worth, whyNot, sellPrice, stockOf } from './engine.js?v=mycvrs1n';
import { PROLOGUE, STORIES } from './lore.js?v=mycvrs1n';
import { DESI } from './desi.js?v=mycvrs1n';
import { BANGLA } from './bangla.js?v=mycvrs1n';
import { tradeDesk, TRADE_CSS, TRADE_WORDS, ONE_WORDS } from '../tradeview.js?v=mycvrs1n';
import { swapper, wantsEnglish } from '../reword.js?v=mycvrs1n';
import { keyboard } from '../keys.js?v=mycvrs1n';
import { SCENE_DEFS, puts, sheet, blob, keep } from '../scenery.js?v=mycvrs1n';
import { mover, turnOf } from '../moves.js?v=mycvrs1n';
import { tableView } from '../tableview.js?v=mycvrs1n';

const s1 = n => (n === 1 ? '' : 's');
const andList = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const coins = n => `${n} coin${s1(n)}`;

/** Every word on the board. Desi Tadka (Nukkad) lives in desi.js and Bangla (পাড়া) in bangla.js, with the same keys;
 *  the rules never change. */
const CLASSIC = {
  title: 'Deedham', list: andList, amount: coins,
  deed: ['Eel Steps', 'Osier Walk', 'Swan Bridge', 'Kiln Row', 'Jug Alley', 'Glaze Court', 'Pippin Path', 'Cider Yard', 'Loom Street', 'Bobbin Lane', 'Madder Close', 'Cobble Bridge',
    'Ringers Row', 'Clapper Court', 'Steeple Hill', 'Wick Street', 'Tallow Place', 'Lantern Parade', 'Chain Bridge', 'Rook Terrace', 'Keep Crescent'],
  group: ['Riverside', 'Potters’ End', 'Orchard Hill', 'The Weavers', 'Bell Quarter', 'Lamplighters', 'Castle Side', 'The bridges'],
  space: { cross: 'Market Cross', post: 'Post Box', coach: 'Coach Yard', ford: 'Muddy Ford', rates: 'Rates Office' },
  spaceText: { cross: `Pass it or stop here and you are paid ${WAGE} coins.`, post: 'Open a letter. It says what happens next.', coach: 'Ride to any deed on the board. If nobody owns it, you may buy it. There is no pay for passing the Market Cross on the way.',
    ford: 'You are stuck in the mud: next turn you roll one die.', rates: 'Pay 1 coin for every 10 you have in hand.' },
  round: (a, b) => `Round ${a} of ${b}`, yourTurn: 'Your turn', turnOf: n => `${n}’s turn`, watching: 'You are watching this game.', sending: 'Sending…', over: n => `${n} is the richest in town`,
  rollHint: 'Build, trade or redeem first if you like. Rolling ends your turn, once you have settled where you land.', mudHint: 'You are stuck in the mud: you roll one die this turn.', waitHint: 'Tap any space to read its deed.',
  roll: 'Roll and walk', rollOne: 'Roll one die', dice: (a, b) => (b ? `The dice show ${a} and ${b}: ${a + b}` : `The die shows ${a}`),
  buyYou: d => `${d} is for sale`, buyHint: 'Buy it at the price, or let everyone bid for it in secret.', buyOf: (n, d) => `${n} is looking at ${d}`, buy: n => `Buy for ${n}`, auction: 'Auction', buyShort: 'You are short of coins. Sell a floor or pledge a deed first, or send it to auction.',
  bidYou: d => `Auction: ${d}`, bidHint: 'One secret bid each. The highest wins and is paid.', bidWait: 'Your bid is in', bidWaitHint: 'Waiting for the others to bid.', bidOk: n => `Bid ${n}`, bidNone: 'No bid', bidSum: 'Your bid', bidStep: n => `${n > 0 ? 'Add' : 'Take away'} ${Math.abs(n)}`, bidPrice: n => `Price ${n}`, purse: n => `You have ${n}`,
  rideYou: 'Where does the coach go?', rideHint: 'Tap a deed on the board.', rideOf: n => `${n} is choosing a coach ride`, rideStay: 'Stay here', rideHere: 'Ride here',
  debtYou: n => `You owe ${coins(n)}`, debtOf: n => `${n} is raising coins`, debtTo: (n, q, have) => `You owe ${q || 'the town'} ${n} and have ${have}. Raise ${n - have} more.`, debtHint: 'Sell floors for half of what they cost, or pledge deeds for half their price. You can redeem a deed later.', raise: 'Do it for me', debtH: 'Raise the coins',
  offerYou: 'You have an offer to answer', offerWait: 'An offer is on the table', offerMine: 'Your offer is on the table',
  townH: 'The town', deedLabel: (d, g) => `${d}, ${g}`, forSale: n => `for sale at ${coins(n)}`, owned: n => `owned by ${n}`, yours: 'yours', rentNow: n => `rent ${n}`, floors: n => `${n} floor${s1(n)}`, pledged: 'pledged', here: xs => `Here now: ${xs}`,
  price: 'Price', rentH: 'Rent', bare: 'Empty street', wholeRow: 'Whole district', floorRow: n => floorWord(n), tollRow: n => `${n} bridge${s1(n)} owned`, floorCost: n => `A floor costs ${coins(n)}.`, pledgeLine: (a, b) => `Pledge it for ${a}, redeem it for ${b}. A pledged deed earns no rent.`, district: 'In this district', nobody: 'for sale',
  act: { build: 'Build a floor', sell: 'Sell a floor', pledge: 'Pledge', redeem: 'Redeem' }, pays: n => `−${n}`, brings: n => `+${n}`, askFor: 'Ask for it in a trade',
  youH: n => `Your purse: ${coins(n)}`, worthNow: n => `worth ${n}`, deedsH: 'Your deeds', noDeeds: 'You have no deeds yet.', complete: 'complete', cardsH: 'Letters you kept', card: { stroll: 'Short Cut', favour: 'Good Turn' },
  cardText: { stroll: `Instead of rolling, walk 1 to ${STROLL} spaces.`, favour: `Pays your next rent of ${FAVOUR} or more, by itself.` }, strollPick: 'Walk how many spaces?', walkN: n => `Walk ${n}`, cancel: 'Cancel', play: 'Play',
  trade: 'Trade', tradeH: 'Trade', players: 'Players', bot: 'Bot', you: 'You', offline: 'Offline', acting: 'on turn', thinking: 'answering', bidding: 'bidding', points: 'worth', purseOf: n => coins(n), keptOf: n => `${n} letter${s1(n)} kept`, loanOf: n => `${n} fresh start${s1(n)}`, groupOf: (g, a, b) => `${g}: ${a} of ${b}`,
  logH: 'Town news', newsH: 'Just now', mineH: 'Your last turn', storiesH: 'Old town stories', close: 'Close', lastRound: 'Last round!',
  post: { prize: n => `Your marrow takes first prize at the show: ${n} coins.`, debt: n => `An old friend pays you back: ${n} coins.`, goose: n => `Your goose ate the mayor’s hat. A new one costs ${n} coins.`, pies: n => `You promised the whole street pies: pay ${n} coins.`, roofs: () => `Wind in the chimneys: pay ${POST.roofs.n} coins for every floor you own.`,
    fiddle: () => `You played the fiddle at the dance: everyone gives you up to ${POST.fiddle.n} coins.`, review: () => `The town thanks its landlords: ${POST.review.n} coins for every deed you own.`, lamps: () => `The lane needs new lamps: whoever has the most coins pays ${POST.lamps.n}.`, relief: () => `The harvest supper passes the hat round: whoever has the fewest coins gets ${POST.relief.n}.`,
    band: () => 'The band is playing at the Market Cross. Walk there now.', bridge: () => 'The stepping stones are under water. Walk on to the next bridge.', wheel: () => 'Your cart loses a wheel. You end up in the Muddy Ford.', dog: () => `A dog likes your sandwich: run ${POST.dog.n} spaces on.`, seat: () => 'A free seat on the coach: ride to any deed you like.',
    stroll: () => 'Short Cut. Keep this letter until you want it.', favour: () => 'Good Turn. Keep this letter: it pays a rent for you.' },
  log: {
    begin: n => `The bell rings. ${n} goes first.`, roll: (n, k, one) => `${n} rolled ${k}${one ? ' with one die' : ''}.`, stroll: (n, k) => `${n} took a Short Cut: ${k} spaces.`, wage: (n, k) => `${n} passed the Market Cross: +${k}.`, mud: n => `${n} is stuck in the Muddy Ford.`, rates: (n, k) => `${n} paid ${k} at the Rates Office.`, coach: n => `${n} stopped at the Coach Yard.`,
    free: (n, d) => `${n} came to ${d}: nobody owns it.`, home: (n, d) => `${n} is at home on ${d}.`, norent: (n, d) => `${d} is pledged: ${n} pays nothing.`, favour: (n, q, d, k) => `A Good Turn paid ${n}’s rent of ${k} on ${d}.`, buy: (n, d, k) => `${n} bought ${d} for ${k}.`, auction: (n, d) => `${n} sent ${d} to auction.`,
    won: (n, d, k, all) => `${n} won ${d} for ${k}. Bids: ${all}.`, nobid: d => `Nobody bid for ${d}.`, whole: (n, g) => `${g} is complete: ${n}!`, build: (n, d, f) => `${n} built floor ${f} on ${d}.`, sell: (n, d, k) => `${n} sold a floor of ${d} for ${k}.`, pledge: (n, d, k) => `${n} pledged ${d} for ${k}.`, redeem: (n, d, k) => `${n} redeemed ${d} for ${k}.`,
    rent: (n, q, k, d) => `${n} paid ${q} ${k} rent on ${d}.`, paid: (n, k) => `${n} paid the town ${k}.`, short: (n, q, k) => `${n} owes ${q || 'the town'} ${k} and has to raise it.`, broke: (n, q, k) => `${n} couldn’t pay and left everything to ${q || 'the town'}. A fresh start: ${k} coins on loan.`, stay: n => `${n} let the coach go.`, ride: (n, d) => `${n} rode to ${d}.`,
    post: (n, t) => `${n} got a letter. ${t}`, kept: n => `${n} got a letter and kept it.`, lampsPaid: (n, k) => `${n} pays ${k}.`, reliefPaid: (n, k) => `${n} gets ${k}.`, gained: k => `+${k}.`, cost: k => `−${k}.`,
    offer: (n, a, b) => `${n} offers ${a} for ${b}.`, yes: n => `${n} agrees.`, no: n => `${n} says no.`, counter: (n, a, b) => `${n} would give ${a} for ${b}.`, deal: (n, q, a, b) => `${n} gave ${q} ${a} for ${b}.`, last: 'The bell is wound for the last round.', over: (n, k) => `${n} wins, worth ${k}!`,
  },
  detail: (c, d, f, l) => [coins(c), `${d} deed${s1(d)}`, f ? `${f} floor${s1(f)}` : '', l ? `${l} fresh start${s1(l)}` : ''].filter(Boolean).join(' · '), note: n => `Worth the most after ${n} rounds.`,
  trades: { ...TRADE_WORDS, ...ONE_WORDS, hint: 'Choose deeds and coins for each side, then offer the trade. Only the owner of what you ask for can answer.', offer: 'Make the offer', yes: 'Accept', cantPay: 'You don’t have what this needs.', cant: 'You don’t have all of what they want.' }, money: 'coins',
  prologue: PROLOGUE, stories: STORIES,
};
function floorWord(n) { return `${n} floor${s1(n)}`; }
export const skinOf = skin => (skin === 'desi' ? DESI : skin === 'bangla' ? BANGLA : CLASSIC);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (g, cls = '') => `<svg class="ico ${cls}" aria-hidden="true"><use href="#dd-i-${g}"/></svg>`;
export const icon = ico;

/** Icon sprite: g0 to g6 are the districts, g7 the bridges; also used by the How to play pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="dd-i-g0" viewBox="0 0 24 24"><path d="M11 2v11H3.500Q5.500 6 11 2zM13 4.500q5 3 6.500 8.500H13zM2 15h20l-3.500 4.500H5.500z" fill="currentColor"/><path d="M1.500 22q2.600-2 5.200 0t5.300 0 5.300 0 5.200 0" fill="none" stroke="currentColor" stroke-width="1.700"/></symbol>
  <symbol id="dd-i-g1" viewBox="0 0 24 24"><path d="M8 2h8v2.500l-1.500 2.200Q20 9.500 20 14.500 20 19.500 16 22H8q-4-2.500-4-7.500Q4 9.500 9.500 6.700L8 4.500z" fill="currentColor"/><path d="M5 12.500l3.200 2.500 3.800-2.500 3.800 2.500 3.200-2.500" fill="none" stroke="var(--g)" stroke-width="1.800"/></symbol>
  <symbol id="dd-i-g2" viewBox="0 0 24 24"><path d="M12 7.500Q6.500 4.500 4 9q-2.200 5 1.500 10 2.800 3.500 6.500 1.800 3.700 1.700 6.500-1.800 3.700-5 1.500-10-2.500-4.500-8-1.500z" fill="currentColor"/><path d="M12 7.500Q12 4 10 1.500" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 5q1-4 6.500-3.500Q18.500 6 13 5z" fill="currentColor"/></symbol>
  <symbol id="dd-i-g3" viewBox="0 0 24 24"><path d="M4 2h16v4H4zM4 18h16v4H4z" fill="currentColor"/><path d="M6.500 7.500h11v9h-11z" fill="currentColor" opacity=".55"/><path d="M6 9.500l12-1.500M6 12.500l12-1.500M6 15.500l12-1.500" stroke="currentColor" stroke-width="1.700"/></symbol>
  <symbol id="dd-i-g4" viewBox="0 0 24 24"><path d="M12 1.500a2 2 0 0 1 2 2.300q4.500 1.500 4.500 7.200 0 4.500 2.500 7H3q2.500-2.500 2.500-7 0-5.700 4.500-7.200a2 2 0 0 1 2-2.300z" fill="currentColor"/><circle cx="12" cy="20.500" r="2.400" fill="currentColor"/></symbol>
  <symbol id="dd-i-g5" viewBox="0 0 24 24"><path d="M8 5.500a4 4 0 0 1 8 0" fill="none" stroke="currentColor" stroke-width="1.900"/><path d="M6.500 5.500h11L19 9H5zM6 19h12l1 3H5z" fill="currentColor"/><path d="M6.500 9.500h11V19h-11z" fill="none" stroke="currentColor" stroke-width="1.800"/><path d="M12 10.500q3 3 1.700 5.500-1.700 2-3.400 0-1.300-2.500 1.700-5.500z" fill="currentColor"/></symbol>
  <symbol id="dd-i-g6" viewBox="0 0 24 24"><path d="M5 2h3.500v2.500H10V2h4v2.500h1.500V2H19v6.500l-2 2V22h-3v-4.500a2 2 0 0 0-4 0V22H7V10.500l-2-2z" fill="currentColor"/></symbol>
  <symbol id="dd-i-g7" viewBox="0 0 24 24"><path d="M1 7.500Q12 1.500 23 7.500V19h-4q0-6-3.500-6T12 19q0-6-3.500-6T5 19H1z" fill="currentColor"/><path d="M1 22h22" stroke="currentColor" stroke-width="1.700"/></symbol>
  <symbol id="dd-i-cross" viewBox="0 0 24 24"><path d="M4 9 12 2l8 7v2H4zM10.500 11h3v7h-3zM7 18h10v2H7zM4 20h16v2H4z" fill="currentColor"/></symbol>
  <symbol id="dd-i-post" viewBox="0 0 24 24"><path d="M2 5h20v14H2z" fill="currentColor"/><path d="M2.500 6 12 13.500 21.500 6" fill="none" stroke="var(--cell,#fff)" stroke-width="1.900"/></symbol>
  <symbol id="dd-i-coach" viewBox="0 0 24 24"><path d="M4 5h14v3h4v7H2V8z" fill="currentColor"/><path d="M6 7.500h4v3.500H6zM12 7.500h4v3.500h-4z" fill="var(--cell,#fff)"/><circle cx="7" cy="17.500" r="3.500" fill="currentColor" stroke="var(--cell,#fff)" stroke-width="1.500"/><circle cx="17" cy="17.500" r="3.500" fill="currentColor" stroke="var(--cell,#fff)" stroke-width="1.500"/></symbol>
  <symbol id="dd-i-ford" viewBox="0 0 24 24"><path d="M8 2h5v9l6 2.500q1.500 1 1 3H8z" fill="currentColor"/><path d="M1.500 19q2.600-2 5.200 0t5.300 0 5.300 0 5.200 0M4 22.500q2-1.500 4 0t4 0 4 0 4 0" fill="none" stroke="currentColor" stroke-width="1.800"/></symbol>
  <symbol id="dd-i-rates" viewBox="0 0 24 24"><path d="M5 2h11l4 4v16H5z" fill="currentColor"/><path d="M8 9h9M8 13h9M8 17h5" stroke="var(--cell,#fff)" stroke-width="1.800"/></symbol>
  <symbol id="dd-i-coin" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#E9B93A" stroke="#7A5510" stroke-width="1.800"/><path d="M8 16.500v-6L12 7l4 3.500v6z" fill="#7A5510"/></symbol>
  <symbol id="dd-i-lock" viewBox="0 0 24 24"><path d="M7 11V7.500a5 5 0 0 1 10 0V11" fill="none" stroke="currentColor" stroke-width="2.600"/><path d="M4 10.500h16V22H4z" fill="currentColor"/></symbol>
  <symbol id="dd-i-stroll" viewBox="0 0 24 24"><path d="M4 21q0-8 7-8t7-7" fill="none" stroke="currentColor" stroke-width="2.600" stroke-dasharray="4 2.600"/><path d="M13 7.500 18.500 1 23 8z" fill="currentColor"/></symbol>
  <symbol id="dd-i-favour" viewBox="0 0 24 24"><path d="M12 21Q2 14 2 8.200A5 5 0 0 1 12 6a5 5 0 0 1 10 2.200Q22 14 12 21z" fill="currentColor"/></symbol>
  <symbol id="dd-i-trade" viewBox="0 0 24 24"><path d="M3 8h13V4l6 5.500-6 5V11H3zM21 14v3H8v4l-6-5 6-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="dd-i-build" viewBox="0 0 24 24"><path d="M12 2 2 10h3v12h14V10h3z" fill="currentColor"/><path d="M12 11v8M8 15h8" stroke="var(--panel,#fff)" stroke-width="2.200"/></symbol>
</svg>`;

/** The mark on a player's token and deeds: the first letter of the name, or the seat's number when two start alike. */
const markOf = (names, i) => { const L = names.map(n => ([...String(n).trim()][0] || '?').toUpperCase()); return L.filter(x => x === L[i]).length > 1 ? String(i + 1) : L[i]; };
const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
export const die = n => `<svg class="dd-die" viewBox="-12 -12 24 24" aria-hidden="true"><rect x="-11" y="-11" width="22" height="22" rx="5"/>${PIPS[n].map(([x, y]) => `<circle cx="${x * 5.5}" cy="${y * 5.5}" r="2.1"/>`).join('')}</svg>`;
/** Where a space stands in the ring: [column, row], clockwise from the top left. */
/** The same place on the 3D table (table.js): x, height, z. */
export const placeOf = i => { const [c, r] = spot(i); return [(c - 4) * 6.6, 1.2, (r - 5) * 5.7]; };
const spot = i => (i <= 6 ? [i + 1, 1] : i <= 14 ? [7, i - 5] : i <= 20 ? [21 - i, 9] : [1, 29 - i]);
const pips = n => `<span class="fl" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`;

/** The middle of the town: a paper street round a pond, behind the dice and the choices. */
const SQUARE = look => `<svg class="dd-square" viewBox="0 0 500 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <circle class="s0" cx="250" cy="560" r="330"/><circle class="s1" cx="250" cy="560" r="250"/>${sheet('M-20 520Q70 440 160 486T330 470 520 500V660H-20Z', 's2')}
  ${puts((look === 'desi' ? [['flat', 60], ['hall', 128], ['dome', 206], ['gate', 292], ['flat', 372], ['temple', 446]] : look === 'bangla' ? [['chala', 56], ['hut', 128], ['palm', 176], ['flat', 236], ['chala', 324], ['hut', 392], ['palm', 436], ['flat', 470]] : [['house', 40], ['tall', 92], ['church', 160], ['house', 226], ['tall', 280], ['flat', 338], ['mill', 410], ['house', 470]]).map(([k, x], n) => [k, x, 530 + (n % 2) * 8, 1.7]))}
  ${sheet('M-20 540Q120 516 250 536T520 530V660H-20Z', 's3')}${sheet(blob(250, 596, 128, 24, 5, 0.1, 12), 's4', 1.5, 2)}<path class="s5" d="${blob(252, 599, 112, 17, 5, 0.1, 12)}"/><path class="sc-wave" d="M190 596q8-5 16 0t16 0M270 602q8-5 16 0t16 0"/>
  ${puts([['tree', 60, 606, 1.8], ['bush', 104, 616, 1.4], ['tree', 440, 604, 1.7], ['bush', 396, 618, 1.4], ['bush', 18, 622, 1.6], ['bush', 480, 624, 1.6]])}</svg>`;

/** One space of the lane as it is drawn. `o`: S, names, tag ('button' or 'span' for pictures), extra (attributes and classes). */
export function spaceHTML(v, i, o = {}) {
  const S = o.S || CLASSIC, names = o.names || v.players.map((_, k) => `${k + 1}`), x = SPACES[i], [c, r] = spot(i), here = v.players.flatMap((p, k) => (p.at === i ? [k] : []));
  const who = here.length ? `<span class="wk n${here.length}">${here.map(k => `<span class="dd-man c${k} ${o.moved === k ? 'moved' : ''}">${esc(markOf(names, k))}</span>`).join('')}</span>` : '';
  const pos = o.still ? '' : `grid-column:${c};grid-row:${r}`, tag = o.still ? 'span' : 'button';
  const open = (cls, label) => `<${tag} ${o.still ? '' : 'type="button"'} class="dd-sp ${cls} ${o.cls || ''}" style="${pos}" ${o.still ? '' : `data-sp="${i}" aria-label="${esc(`${label}${here.length ? `. ${S.here(S.list(here.map(k => names[k])))}` : ''}`)}"`}>`;
  if (x.t !== 'deed') return `${open(`t-${x.t}`, S.space[x.t])}${ico(x.t, 'big')}<span class="nm">${esc(S.space[x.t])}</span>${x.t === 'cross' ? `<span class="pr">+${WAGE}</span>` : ''}${who}</${tag}>`;
  const d = x.d, D = DEEDS[d], own = v.owner[d], rent = rentOf(v, d), fl = v.floors[d];
  const label = [S.deedLabel(S.deed[d], S.group[D.g]), own === null ? S.forSale(D.price) : own === o.you ? S.yours : S.owned(names[own]), own !== null && !v.pledged[d] ? S.rentNow(rent) : '', fl ? S.floors(fl) : '', v.pledged[d] ? S.pledged : ''].filter(Boolean).join(', ');
  return `${open(`g${D.g} ${own === null ? 'free' : `own c${own}`} ${v.pledged[d] ? 'out' : ''} ${o.fresh ? 'fresh' : ''}`, label)}<span class="bd">${ico(`g${D.g}`)}${pips(fl)}</span><span class="nm">${esc(S.deed[d])}</span>
    <span class="ft">${own === null ? `<span class="pr">${ico('coin')}${D.price}</span>` : `<span class="mk">${esc(markOf(names, own))}</span>${v.pledged[d] ? ico('lock', 'lk') : `<b>${rent}</b>`}`}</span>${who}</${tag}>`;
}

const rules = S => `<details class="rules"><summary>How to play ${S.title}</summary><ul>
  <li><b>Goal:</b> be worth the most when the rounds run out (${ROUNDS[4]} rounds with four players, ${QUICK_ROUNDS[4]} in a quick game). Coins count, and so do deeds at their price and floors at what they cost. A pledged deed counts for half.</li>
  <li><b>The start:</b> everyone has ${START} coins, less the price of ${FIRST} streets they have already bought. Later players begin with a few coins more.</li>
  <li><b>Your turn:</b> first build, redeem, pledge or trade as you like. Then roll two dice and walk. Whatever waits there happens at once, and the turn passes on. Passing the ${S.space.cross} pays ${WAGE} coins.</li>
  <li><b>Nobody’s deed?</b> Buy it at its price, or send it to auction. In an auction everyone makes one secret bid at the same time. The highest wins and pays what it bid. If bids are equal, the player on turn comes first, then the next round the table.</li>
  <li><b>Somebody’s deed?</b> You pay the rent on it straight away. Own every street of a district and the rent on its empty streets doubles. A bridge costs ${TOLL.join(', ')} by how many bridges its owner has.</li>
  <li><b>Building:</b> when you own a whole district you can build up to ${TOP} floors on each street, evenly, and none while a deed there is pledged. Floors sell back for half.</li>
  <li><b>Trading:</b> up to ${OFFERS} offers a turn, before you roll. Swap deeds and coins in any mix. Only the owner of what you ask for can answer: yes, no or a counter-offer. Deeds can’t change hands while there are floors in their district.</li>
  <li><b>Pledging:</b> a pledged deed gives you half its price and earns no rent. Redeeming it costs a tenth more than you got, rounded up.</li>
  <li><b>Can’t pay?</b> You get a screen to sell floors and pledge deeds. If even that isn’t enough, everything goes to whoever you owe (or back to the town), and you start afresh with ${LOAN} coins on loan, which come off your worth at the end. Nobody is ever out. When everyone but one has had a fresh start, the game ends there.</li>
  <li><b>Other spaces:</b> ${S.space.post}: ${S.spaceText.post} ${S.space.coach}: ${S.spaceText.coach} ${S.space.ford}: ${S.spaceText.ford} ${S.space.rates}: ${S.spaceText.rates}</li>
  <li><b>Letters you keep:</b> ${KEPT.map(c => `<i>${S.card[c]}</i>: ${S.cardText[c]}`).join(' ')}</li></ul></details>`;

export function mount(el, ctx) {
  el.classList.add('dd'); if (ctx.skin) el.classList.add(ctx.skin); const skin = ctx.skin || '';
  // Bangla: the Bengali board, unless this player chose English (then the classic board in the Bangla colours)
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null;
  const S = LOOK || CLASSIC, say = LOOK ? swapper(LOOK) : t => t;
  el.innerHTML = `<style>${TRADE_CSS}</style>${ICONS}${SCENE_DEFS}<div class="dd-board">
    <div class="dd-left">
      <section class="dd-pane" data-r="status"></section>
      <section class="dd-pane dd-offer" data-r="offer" hidden></section>
      <section class="dd-pane dd-offer" data-r="debt" hidden></section>
      <section class="dd-pane dd-town" role="group" aria-label="${esc(S.townH)}"><div data-r="town"></div></section>
      <section class="dd-pane" data-r="mine"></section>
      <section class="dd-pane" data-r="desk" hidden></section>
    </div>
    <div class="dd-right">
      <section class="dd-pane"><h2 class="dd-label">${S.players}</h2><div data-r="players"></div></section>
      <section class="dd-pane"><h2 class="dd-label">${S.logH}</h2><ol class="dd-log" data-r="log"></ol></section>
      <section class="dd-pane"><h2 class="dd-label">${S.storiesH}</h2><div data-r="stories"></div></section>
      ${S.rules || rules(S)}
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  // sheet: a space whose deed is open, or a story ({ lore }); bid: the sum being chosen; stroll: choosing a Short Cut
  let snap = null, busy = false, sheet = null, bid = null, bidFor = '', stroll = false, seen = null, seenBox = '', onTable = null, table = null;
  const kinds = [{ id: 'cash', name: S.money, icon: ico('coin'), money: true }, ...DEEDS.map(x => ({ id: `d${x.d}`, name: S.deed[x.d], icon: `<span class="dd-gi g${x.g}">${ico(`g${x.g}`)}</span>`, one: true }))];
  const desk = tradeDesk({ kinds, words: S.trades, same: true });

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `${i + 1}`), names = () => V().players.map((_, i) => nameOf(i));
  const you = () => (R().you >= 0 ? R().you : -1), me = () => (you() >= 0 ? V().players[you()] : null);
  const onMove = () => { const v = V(); return !!v && !v.over && you() >= 0 && actors(v).includes(you()); };
  const can = phase => onMove() && !busy && V().phase === phase && !V().offer;
  /** May this seat build, sell, pledge or redeem now? */
  const canDo = (k, d) => (can('roll') || ((k === 'sell' || k === 'pledge') && (can('buy') || can('debt')))) && !whyNot(V(), you(), k, d);
  const send = move => { busy = true; stroll = false; sheet = null; ctx.send(move); render(); };
  const token = (i, cls = '') => `<span class="dd-tok c${i} ${cls}" aria-hidden="true">${esc(markOf(names(), i))}</span>`;
  const sayB = b => S.list(Object.keys(b).map(k => (k === 'cash' ? S.amount(b.cash) : S.deed[+k.slice(1)])));

  function logText(e) {
    const b = i => `<b>${esc(nameOf(i))}</b>`, L = S.log, D = S.deed[e.d], who = i => (i === null || i === undefined ? '' : b(i));
    switch (e.k) {
      case 'roll': return L.roll(b(e.p), e.n, e.one);
      case 'stroll': case 'wage': case 'rates': case 'paid': case 'over': return L[e.k](b(e.p), e.n);
      case 'free': case 'home': case 'norent': case 'auction': case 'ride': return L[e.k](b(e.p), D);
      case 'buy': case 'sell': case 'pledge': case 'redeem': return L[e.k](b(e.p), D, e.n);
      case 'build': return L.build(b(e.p), D, e.f);
      case 'favour': return L.favour(b(e.p), b(e.q), D, e.n);
      case 'won': return L.won(b(e.p), D, e.n, e.bids.map((n, i) => `${esc(nameOf(i))} ${n}`).join(', '));
      case 'nobid': return L.nobid(D);
      case 'whole': return L.whole(b(e.p), S.group[e.g]);
      case 'rent': return L.rent(b(e.p), b(e.q), e.n, D);
      case 'short': case 'broke': return L[e.k](b(e.p), who(e.q), e.n);
      case 'post': {
        if (e.kept && !e.c) return L.kept(b(e.p));
        const t = S.post[e.c](e.n);
        return [L.post(b(e.p), t), e.c === 'lamps' ? L.lampsPaid(b(e.q), e.n) : e.c === 'relief' ? L.reliefPaid(b(e.q), e.n) : ['fiddle', 'review'].includes(e.c) ? L.gained(e.n) : e.c === 'roofs' && e.n ? L.cost(e.n) : ''].filter(Boolean).join(' ');
      }
      case 'offer': case 'counter': return L[e.k](b(e.p), sayB(e.give), sayB(e.get));
      case 'deal': return L.deal(b(e.p), b(e.q), sayB(e.give), sayB(e.get));
      case 'last': return L.last;
    }
    return L[e.k] ? L[e.k](b(e.p)) : '';
  }
  /** The log lines of the latest walk (or, for `who`, of that seat's latest one), oldest first. */
  function walkOf(who) {
    const log = V().log, starts = e => e.k === 'roll' || e.k === 'stroll', from = log.findIndex(e => starts(e) && (who === undefined || e.p === who));
    if (from < 0) return null;
    let to = from; while (to > 0 && !starts(log[to - 1]) && !['build', 'offer', 'redeem', 'over', 'last'].includes(log[to - 1].k)) to--;
    return { seq: log[from].seq, p: log[from].p, lines: log.slice(to, from + 1).reverse() };
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), i = you(), p = me(), mine = onMove(), room = R(), on = actors(v), D = v.sale ? v.sale.d : -1;
    if (sheet && sheet.sp !== undefined && v.over) sheet = null;

    // status
    let status, hint = '';
    if (v.over) status = S.over(esc(nameOf(v.winner)));
    else if (busy) status = S.sending;
    else if (v.phase === 'bid') { status = mine ? S.bidYou(S.deed[D]) : i >= 0 ? S.bidWait : S.bidYou(S.deed[D]); hint = mine ? S.bidHint : S.bidWaitHint; }
    else if (v.offer) status = v.offer.from === i ? S.offerMine : mine ? S.offerYou : S.offerWait;
    else if (v.phase === 'debt') { status = mine ? S.debtYou(v.debt.n) : S.debtOf(esc(nameOf(v.turn))); }
    else if (v.phase === 'ride') { status = mine ? S.rideYou : S.rideOf(esc(nameOf(v.turn))); hint = mine ? S.rideHint : ''; }
    else if (v.phase === 'buy') { status = mine ? S.buyYou(S.deed[D]) : S.buyOf(esc(nameOf(v.turn)), S.deed[D]); hint = mine ? (p.coins < DEEDS[D].price ? S.buyShort : S.buyHint) : ''; }
    else { status = mine ? S.yourTurn : S.turnOf(esc(nameOf(v.turn))); hint = mine ? (p.mud ? S.mudHint : S.rollHint) : i < 0 ? S.watching : S.waitHint; }
    $('status').innerHTML = `<h2 class="dd-label"><button type="button" class="lore-btn" data-lore="p">${esc(S.title)}</button> · ${S.round(v.round, v.rounds)}${v.round === v.rounds && !v.over ? ` · <b class="warn">${S.lastRound}</b>` : ''}</h2>
      <p class="dd-status">${status}</p><p class="dd-hint">${hint || '&nbsp;'}</p>`;

    // the offer on the table, and raising coins: both come into view when they need this player
    const stock = i >= 0 ? stockOf(v, i) : {}, offerOn = !!v.offer && !v.over;
    $('offer').hidden = !offerOn;
    $('offer').innerHTML = offerOn ? desk.offerBox({ offer: v.offer, you: i, name: nameOf, token, have: stock, busy, ask: stockOf(v, v.offer.from), notes: notes(i), skip: k => Object.keys(v.offer.get).some(x => x !== 'cash' && v.owner[+x.slice(1)] !== k) }) : '';
    renderDebt();
    const box = offerOn && (v.offer.from === i || v.offer.answers[i] === null) ? JSON.stringify([v.offer.from, v.offer.give, v.offer.get]) : can('debt') ? `debt${v.turns}` : '';
    if (box && box !== seenBox) {
      const b = $(offerOn ? 'offer' : 'debt');
      setTimeout(() => { // once the panes below have their new height
        const r = b.getBoundingClientRect();
        if (r.top < 60 || r.bottom > innerHeight) b.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
    }
    seenBox = box;

    // the lane
    const now = v.owner.map((o, d) => `${o}|${v.floors[d]}`), at = v.players.map(x => x.at), walked = seen ? at.findIndex((x, k) => x !== seen.at[k]) : -1, ride = can('ride');
    $('town').innerHTML = `<div class="dd-ring ${ride ? 'ride' : ''}">${SPACES.map((x, k) => spaceHTML(v, k, { S, names: names(), you: i, moved: walked, fresh: seen && x.t === 'deed' && now[x.d] !== seen.now[x.d], cls: `${v.sale && x.d === D ? 'sel' : ''} ${ride && x.t === 'deed' ? 'can' : ''}` })).join('')}${keep(`dd-${skin}`, () => SQUARE(skin))}<div class="dd-mid" data-r="mid">${middle()}</div></div>`;
    seen = { now, at };
    onTable = { v, names: names(), marks: names().map((_, k) => markOf(names(), k)), me: i, deed: S.deed, space: S.space, sale: v.sale ? D : -1, ride }; if (table) table.draw();

    renderMine();
    // the trade desk
    const deskOn = desk.open === 'make' && can('roll'); if (desk.open === 'make' && !deskOn && !busy) desk.open = null;
    $('desk').hidden = !deskOn;
    if (deskOn) {
      const ask = { cash: 0 }; v.players.forEach((_, q) => { if (q !== i) { const x = stockOf(v, q); ask.cash = Math.max(ask.cash, x.cash); for (const k in x) if (k !== 'cash') ask[k] = 1; } });
      $('desk').innerHTML = `<h2 class="dd-label">${S.tradeH}</h2>${desk.composer({ have: stock, offersLeft: OFFERS - v.offers, busy, ask, notes: notes(i) })}`;
    } else $('desk').innerHTML = '';

    // the players, in turn order
    const order = v.players.map((_, k) => (v.first + k) % v.players.length);
    $('players').innerHTML = order.map(k => {
      const x = v.players[k], seat = room.seats[k] || {}, st = v.over || !on.includes(k) ? '' : v.phase === 'bid' ? S.bidding : v.offer && k !== v.offer.from ? S.thinking : S.acting;
      const own = GROUPS.map(g => [g.id, g.deeds.filter(d => v.owner[d] === k).length, g.deeds.length]).filter(g => g[1]);
      return `<div data-seat="${k}" class="dd-pl ${on.includes(k) ? 'cur' : ''}">${token(k, 'big')}
        <div class="dd-plm"><div class="dd-plh"><span class="dd-pln">${esc(nameOf(k))}</span>${k === i ? `<span class="dd-tag">${S.you}</span>` : ''}${seat.bot ? `<span class="dd-tag">${S.bot}</span>` : ''}${!seat.bot && seat.connected === false ? `<span class="dd-tag">${S.offline}</span>` : ''}${st ? `<span class="st">${st}</span>` : ''}</div>
        <div class="dd-plf"><span>${ico('coin')} ${S.purseOf(x.coins)}</span>${x.kept ? `<span>${S.keptOf(x.kept)}</span>` : ''}${x.loans ? `<span>${S.loanOf(x.loans)}</span>` : ''}</div>
        <div class="dd-own">${own.map(([g, a, b]) => `<span class="g${g} ${a === b ? 'all' : ''}" role="img" aria-label="${esc(S.groupOf(S.group[g], a, b))}">${ico(`g${g}`)}${a}/${b}</span>`).join('')}</div></div>
        <span class="dd-plb"><b>${worth(v, k)}</b><small>${S.points}</small></span></div>`;
    }).join('');
    $('stories').innerHTML = `<div class="dd-row">${S.stories.map((x, k) => `<button type="button" class="dd-btn" data-lore="${k}">${ico(['g7', 'build', 'g5', 'g1'][k])}<span>${esc(x[0])}</span></button>`).join('')}</div>`;
    $('log').innerHTML = v.log.slice(0, 30).map(e => `<li>${logText(e)}</li>`).join('');
    renderSheet();
  }
  /** Whose each deed is, and what it is part of, for the trade panel. */
  function notes(i) {
    const v = V(), out = {};
    DEEDS.forEach(x => { const o = v.owner[x.d]; if (o !== null) out[`d${x.d}`] = { html: `${v.pledged[x.d] ? ico('lock') : ''}${o === i ? '' : token(o)}`, text: [S.group[x.g], o === i ? '' : S.owned(nameOf(o)), v.pledged[x.d] ? S.pledged : ''].filter(Boolean).join(', ') }; });
    return out;
  }

  /** The middle of the ring: the dice and what this player can do now, or what just happened. */
  function middle() {
    const v = V(), i = you(), p = me(), d = v.sale ? v.sale.d : -1, last = walkOf(), own = i >= 0 ? walkOf(i) : null;
    const price = d >= 0 ? `<p class="dd-lot"><span class="dd-gi g${DEEDS[d].g}">${ico(`g${DEEDS[d].g}`)}</span><b>${esc(S.deed[d])}</b><small>${S.group[DEEDS[d].g]}</small></p>` : '';
    let act = '';
    if (can('roll')) {
      act = stroll ? `<p class="dd-hint">${S.strollPick}</p><div class="dd-six">${Array.from({ length: STROLL }, (_, k) => `<button type="button" class="dd-btn" data-walk="${k + 1}" aria-label="${esc(S.walkN(k + 1))}">${k + 1}</button>`).join('')}</div><button type="button" class="dd-btn" data-a="cancel">${S.cancel}</button>`
        : `<button type="button" class="dd-btn go" data-a="roll">${die(5)}${p.mud ? '' : die(3)} ${p.mud ? S.rollOne : S.roll}</button>${p.held.includes('stroll') ? `<button type="button" class="dd-btn" data-a="stroll">${ico('stroll')} ${S.card.stroll}</button>` : ''}`;
    } else if (can('buy')) act = `${price}<button type="button" class="dd-btn go" data-a="buy" ${p.coins >= DEEDS[d].price ? '' : 'disabled'}>${ico('coin')} ${S.buy(DEEDS[d].price)}</button><button type="button" class="dd-btn" data-a="auction">${S.auction}</button><p class="dd-hint">${S.purse(p.coins)}</p>`;
    else if (can('bid')) {
      const key = `${v.turns}:${d}`; if (bidFor !== key) { bidFor = key; bid = Math.min(p.coins, DEEDS[d].price); }
      bid = Math.max(0, Math.min(p.coins, bid));
      const step = n => `<button type="button" class="dd-btn" data-bid="${n}" aria-label="${esc(S.bidStep(n))}" ${n > 0 ? (bid >= p.coins ? 'disabled' : '') : bid ? '' : 'disabled'}>${n > 0 ? '+' : '−'}${Math.abs(n)}</button>`;
      act = `${price}<p class="dd-hint">${S.bidPrice(DEEDS[d].price)} · ${S.purse(p.coins)}</p><div class="dd-bid"><span class="sum" role="status" aria-label="${esc(`${S.bidSum}: ${bid}`)}">${ico('coin')}${bid}</span>${step(-5)}${step(-1)}${step(1)}${step(5)}</div>
        <button type="button" class="dd-btn go" data-a="bid" ${bid ? '' : 'disabled'}>${S.bidOk(bid)}</button><button type="button" class="dd-btn" data-a="nobid">${S.bidNone}</button>`;
    } else if (can('ride')) act = `<p class="dd-hint">${S.rideHint}</p><button type="button" class="dd-btn" data-a="stay">${S.rideStay}</button>`;
    else if (v.phase === 'bid') act = `${price}<p class="dd-hint">${S.bidWaitHint}</p>`;
    const small = act && (can('bid') || can('buy')); // little room then: the choice matters more than the news
    const news = last && !small ? `<div class="dd-news"><h3>${S.newsH}</h3>${last.lines.map(e => `<p>${logText(e)}</p>`).join('')}</div>` : '';
    const mineToo = own && last && own.seq !== last.seq && !act ? `<div class="dd-news me"><h3>${S.mineH}</h3>${own.lines.map(e => `<p>${logText(e)}</p>`).join('')}</div>` : '';
    return `<div class="dd-dice" ${v.dice ? `role="img" aria-label="${esc(S.dice(...v.dice))}"` : 'aria-hidden="true"'}>${v.dice ? v.dice.map(die).join('') : ''}</div>${act ? `<div class="dd-act">${act}</div>` : ''}${news}${mineToo}`;
  }

  /** A button that builds, sells, pledges or redeems, with what it costs or brings. */
  const doBtn = (k, d, text = '') => {
    const x = DEEDS[d], n = k === 'build' ? GROUPS[x.g].floor : k === 'sell' ? sellPrice(d) : k === 'pledge' ? x.pledge : x.redeem, out = k === 'build' || k === 'redeem';
    return `<button type="button" class="dd-btn" data-do="${k}" data-d="${d}" aria-label="${esc(`${S.act[k]}: ${S.deed[d]}, ${out ? S.pays(n) : S.brings(n)}`)}">${text || S.act[k]} <span class="amt">${out ? S.pays(n) : S.brings(n)}${ico('coin')}</span></button>`;
  };
  function renderDebt() {
    const v = V(), i = you(), box = $('debt'), on = !!v.debt && v.phase === 'debt' && v.debt.p === i && !v.over; box.hidden = !on;
    if (!on) { box.innerHTML = ''; return; }
    const p = me(), steps = deedsOf(v, i).flatMap(d => ['sell', 'pledge'].filter(k => !whyNot(v, i, k, d)).map(k => [k, d]));
    box.innerHTML = `<h2 class="dd-label">${S.debtH}</h2><p class="dd-status">${S.debtTo(v.debt.n, v.debt.to === null ? '' : esc(nameOf(v.debt.to)), p.coins)}</p>
      <div class="dd-bar" aria-hidden="true"><i style="width:${Math.min(100, Math.round(100 * p.coins / v.debt.n))}%"></i></div><p class="dd-hint">${S.debtHint}</p>
      <button type="button" class="dd-btn go" data-a="raise" ${busy ? 'disabled' : ''}>${S.raise}</button>
      <ul class="dd-deeds">${steps.map(([k, d]) => `<li><span class="dd-gi g${DEEDS[d].g}">${ico(`g${DEEDS[d].g}`)}</span><span class="t"><b>${esc(S.deed[d])}</b><small>${v.floors[d] ? S.floors(v.floors[d]) : S.rentNow(rentOf(v, d))}</small></span>${busy ? '' : doBtn(k, d)}</li>`).join('')}</ul>`;
  }

  /** Your purse, the letters you keep and your deeds by district. */
  function renderMine() {
    const v = V(), i = you(), p = me(), box = $('mine'); box.hidden = !p || v.over;
    if (box.hidden) { box.innerHTML = ''; return; }
    const row = d => {
      const x = DEEDS[d], k = v.pledged[d] ? 'redeem' : 'build', quick = canDo(k, d);
      return `<li><button type="button" class="dd-deed" data-sp="${x.at}" aria-label="${esc(`${S.deedLabel(S.deed[d], S.group[x.g])}, ${v.pledged[d] ? S.pledged : S.rentNow(rentOf(v, d))}${v.floors[d] ? `, ${S.floors(v.floors[d])}` : ''}`)}"><span class="dd-gi g${x.g}">${ico(`g${x.g}`)}</span><span class="t"><b>${esc(S.deed[d])}</b><small>${v.pledged[d] ? `${ico('lock')} ${S.pledged}` : S.rentNow(rentOf(v, d))}${v.floors[d] ? ` · ${S.floors(v.floors[d])}` : ''}${holder(v, x.g) === i ? ` · ${S.complete}` : ''}</small></span></button>${quick ? doBtn(k, d, k === 'build' ? `${ico('build')}` : '') : ''}</li>`; };
    const all = deedsOf(v, i).sort((a, b) => DEEDS[a].g - DEEDS[b].g || a - b), held = p.held || [];
    box.innerHTML = `<div class="dd-youh"><h2 class="dd-purse">${ico('coin')} ${S.youH(p.coins)}</h2><span class="dd-hint">${S.worthNow(worth(v, i))}</span><button type="button" class="dd-btn ${desk.open === 'make' ? 'on' : ''}" data-a="trade" aria-expanded="${desk.open === 'make'}" ${can('roll') && v.offers < OFFERS ? '' : 'disabled'}>${ico('trade')} ${S.trade}</button></div>
      ${held.length ? `<h3 class="dd-label">${S.cardsH}</h3><ul class="dd-cards">${held.map(c => `<li>${ico(c)}<span><b>${S.card[c]}</b> ${S.cardText[c]}</span>${c === 'stroll' ? `<button type="button" class="dd-btn" data-a="stroll" ${can('roll') ? '' : 'disabled'}>${S.play}</button>` : ''}</li>`).join('')}</ul>` : ''}
      <h3 class="dd-label">${S.deedsH}</h3>${all.length ? `<ul class="dd-deeds">${all.map(row).join('')}</ul>` : `<p class="dd-hint">${S.noDeeds}</p>`}`;
  }

  /** The sheet over the board: a deed with its rents and what you can do with it, another space, or a story. */
  function renderSheet() {
    const root = $('overlay'); if (!sheet) { root.innerHTML = ''; return; }
    let title, body = '', acts = '';
    if (sheet.lore !== undefined) { const [a, b] = sheet.lore === 'p' ? [S.title, S.prologue] : S.stories[sheet.lore]; title = a; body = `<p>${esc(b)}</p>`; }
    else {
      const v = V(), x = SPACES[sheet.sp], i = you();
      if (x.t !== 'deed') { title = S.space[x.t]; body = `<p>${S.spaceText[x.t]}</p>`; }
      else {
        const d = x.d, D = DEEDS[d], g = GROUPS[D.g], own = v.owner[d], fl = v.floors[d], w = own !== null && holder(v, D.g) === own;
        title = S.deed[d];
        const on = k => own !== null && !v.pledged[d] && (D.g === BRIDGES ? TOLL[k] === rentOf(v, d) : k === 'w' ? w && !fl : k === 0 ? !w && !fl : fl === k);
        const line = (k, name, n) => `<tr class="${on(k) ? 'now' : ''}"><th scope="row">${name}</th><td>${n}</td></tr>`;
        const rows = D.g === BRIDGES ? TOLL.map((n, k) => line(k, S.tollRow(k + 1), n)).join('') : [line(0, S.bare, D.rent[0]), line('w', S.wholeRow, D.rent[0] * 2), ...D.rent.slice(1).map((n, k) => line(k + 1, S.floorRow(k + 1), n))].join('');
        body = `<p class="dd-dist g${D.g}">${ico(`g${D.g}`)} <b>${S.group[D.g]}</b></p>
          <p>${own === null ? S.forSale(D.price) : `${token(own)} ${own === i ? S.yours : S.owned(esc(nameOf(own)))}${v.pledged[d] ? ` · ${S.pledged}` : ''} · ${S.price} ${D.price}`}</p>
          <table class="dd-rent"><caption>${S.rentH}</caption>${rows}</table>
          <p class="dd-hint">${g.floor ? `${S.floorCost(g.floor)} ` : ''}${S.pledgeLine(D.pledge, D.redeem)}</p>
          <p class="dd-hint">${S.district}: ${g.deeds.map(y => `${esc(S.deed[y])} (${v.owner[y] === null ? S.nobody : esc(nameOf(v.owner[y]))})`).join(', ')}</p>`;
        if (can('ride')) acts = `<button type="button" class="dd-btn go" data-ride="${d}">${S.rideHere}</button>`;
        else if (own === i && onMove()) {
          const ks = ['build', 'sell', 'pledge', 'redeem'].filter(k => canDo(k, d)), why = can('roll') && g.floor && !ks.includes('build') ? whyNot(v, i, 'build', d) : null;
          acts = `${ks.map(k => doBtn(k, d)).join('')}${why ? `<p class="dd-hint">${esc(say(why))}</p>` : ''}`;
        } else if (own !== null && can('roll') && v.offers < OFFERS && stockOf(v, own)[`d${d}`]) acts = `<button type="button" class="dd-btn go" data-ask="${d}">${ico('trade')} ${S.askFor}</button>`;
      }
    }
    root.innerHTML = `<div class="dd-overlay" data-s="backdrop"><div class="dd-sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2>
      <div class="lore-box">${body}</div><div class="dd-row">${acts}<button type="button" class="dd-btn" data-s="close">${S.close}</button></div></div></div>`;
  }
  const openSheet = x => { sheet = x; renderSheet(); const b = $('overlay').querySelector('[data-s="close"]'); if (b) b.focus({ preventScroll: true }); };
  const showDesk = () => { const d = $('desk'), r = d.getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * 0.6) d.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };

  // what just happened: the walker walks, coins change purses, and deeds and floors land in the town
  const moves = mover(el, { you, show(e, k, a, b) {
    const cls = i => (i === you() ? 'me' : ''), home = i => k.seat(i, '.dd-purse'), space = d => (table && table.on && table.box(...placeOf(DEEDS[d].at))) || k.one(`[data-sp="${DEEDS[d].at}"]`), pay = (i, n, delay = 600) => k.float(home(i), n > 0 ? `+${n}` : `−${-n}`, { delay, cls: cls(i) });
    if (['roll', 'stroll', 'ride'].includes(e.k)) { if (table && table.on) return; k.fly(k.one(`[data-sp="${a.players[e.p].at}"]`), k.one(`[data-sp="${b.players[e.p].at}"]`), token(e.p)); }
    else if (e.k === 'wage') pay(e.p, e.n);
    else if (e.k === 'buy' || e.k === 'won') k.fly(home(e.p), space(e.d), k.bit(ico('coin'), e.n), { onLand: () => k.bump(space(e.d)) });
    else if (e.k === 'rent') { k.fly(home(e.p), home(e.q), k.bit(ico('coin'), e.n), { delay: 700 }); k.float(space(e.d), `−${e.n}`, { delay: 500, cls: cls(e.p) }); }
    else if (e.k === 'build') k.fly(home(e.p), space(e.d), k.bit(ico('build')));
    else if (e.k === 'whole') k.bump(k.one(`[data-seat="${e.p}"] .dd-own .g${e.g}`));
  } });
  /** Which decision is waiting for you: one turn of your own is one, however many steps it has. */
  const asks = () => { const v = V(), own = v.turn === you(); return v.phase === 'bid' ? [`b${v.turns}`, S.bidYou(S.deed[v.sale.d])] : own ? [`t${v.turns}`, S.yourTurn] : [`o${v.turns}.${v.offers}`, S.offerYou]; };
  const TAPS = 'button,[data-s]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset;
    if (d.lore !== undefined) { openSheet({ lore: d.lore === 'p' ? 'p' : +d.lore }); return; }
    if (d.s) { if (d.s === 'close' || e.target === t) { sheet = null; renderSheet(); } return; }
    if (d.sp !== undefined) { openSheet({ sp: +d.sp }); return; }
    if (busy) return;
    if (d.t) { const x = desk.tap(d); if (x && x.move) send(x.move); else if (x) render(); return; }
    if (d.do) { const back = sheet; send({ k: d.do, d: +d.d }); if (back) { sheet = back; } return; } // the deed stays open to build again
    if (d.ride !== undefined) { send({ k: 'ride', d: +d.ride }); return; }
    if (d.walk) { send({ k: 'stroll', n: +d.walk }); return; }
    if (d.bid) { bid = Math.max(0, bid + +d.bid); render(); return; }
    if (d.ask !== undefined) { sheet = null; desk.open = 'make'; desk.pick({}, { [`d${d.ask}`]: 1 }); render(); showDesk(); return; }
    switch (d.a) {
      case 'roll': case 'buy': case 'auction': case 'raise': send({ k: d.a }); return;
      case 'bid': send({ k: 'bid', n: bid }); return;
      case 'nobid': send({ k: 'bid', n: 0 }); return;
      case 'stay': send({ k: 'ride', d: null }); return;
      case 'stroll': stroll = true; render(); return;
      case 'cancel': stroll = false; render(); return;
      case 'trade': desk.open = desk.open === 'make' ? null : 'make'; render(); if (desk.open) showDesk();
    }
  }
  const onKey = e => { if (e.key !== 'Escape') return; if (sheet) { sheet = null; renderSheet(); } else if (stroll) { stroll = false; render(); } };
  el.addEventListener('click', onClick);
  if (ctx.table) table = tableView(el, { pane: '.dd-town', skin: ctx.skin || '', load: () => import('./table.js?v=mycvrs1n'), state: () => onTable && { ...onTable, focus: +(el.querySelector('.dd-sp:focus-visible')?.dataset.sp ?? -1) }, tap: k => openSheet({ sp: k }) });
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    update(s) {
      const a = snap && snap.view, b = s.view; moves.before();
      snap = s; busy = false; if (!a || !b || a.turns !== b.turns || a.phase !== b.phase) { stroll = false; if (sheet && sheet.sp !== undefined && a && b && a.turns !== b.turns && you() === a.turn) sheet = null; }
      render(); moves.after(a, b);
    },
    turn: () => { const on = snap && snap.view && onMove(), [id, text] = on ? asks() : []; return turnOf(on, id, text, $(on && V().phase !== 'bid' && V().turn !== you() ? 'offer' : 'town')); }, // the turn moment (see room.js)
    error() { busy = false; render(); },
    detail: r => S.detail(r.coins, r.deeds, r.floors, r.loans), // one line under each name in the results panel
    note: () => S.note(V().rounds),
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    destroy() { if (table) table.destroy(); unkeys(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('dd'); },
  };
}

/** Sound for a new log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'roll': return ['deal'];
    case 'build': return ['work'];
    case 'buy': case 'won': case 'deal': case 'rent': return ['buy'];
    case 'auction': case 'offer': return ['seal'];
    case 'post': return ['card'];
    case 'whole': return ['score'];
    case 'broke': return ['gust'];
  }
  return null;
}
