// Farholm board for the Open Seat Games website. Draws the server's view and sends moves; the server decides what is
// legal. The island is one SVG; places are picked by tap and confirmed with a second tap or the button under the map.
// Trading is the shared panel in ../tradeview.js.
import { panes } from '../panes.js?v=my93iful';
import { HEXES, VERTS, EDGES, GOODS, COST, CARDS, PIECES, OFFERS, HAND_SAFE, ROAD_MIN, GUARD_MIN, TITLE_POINTS, RATE, HARBOUR_RATE, GOOD_RATE, DUEL_RATE, WIN, QUICK_WIN, BANK_SHOWN,
  actors, spots, victims, playable, points, openPoints, rates, roadLength, roadsOf, count, badBank, pips } from './engine.js?v=my93iful';
import { PROLOGUE, STORIES } from './lore.js?v=my93iful';
import { DESI } from './desi.js?v=my93iful';
import { BANGLA } from './bangla.js?v=my93iful';
import { covers, sizeOf } from '../trade.js?v=my93iful';
import { tradeDesk, TRADE_CSS, TRADE_WORDS } from '../tradeview.js?v=my93iful';
import { swapper, wantsEnglish } from '../reword.js?v=my93iful';
import { keyboard } from '../keys.js?v=my93iful';
import { still, fly, bump, tumble } from '../motion.js?v=my93iful';
import { tableView } from '../tableview.js?v=my93iful';

const s1 = n => (n === 1 ? '' : 's');
const andList = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

/** Every word on the board. Desi Tadka (Konkan) lives in desi.js and Bangla (সাগরদ্বীপ) in bangla.js, with the same keys;
 *  the rules never change. */
const CLASSIC = {
  title: 'Farholm', good: { wood: 'Timber', turf: 'Turf', fish: 'Fish', grain: 'Barley', stone: 'Stone' },
  land: { wood: 'pine wood', turf: 'turf bog', fish: 'fishing loch', grain: 'barley field', stone: 'quarry', bare: 'bare rock' },
  list: andList, amount: (n, g) => `${n} ${g}`,
  goal: n => `first to ${n} points`, yourTurn: 'Your turn', turnOf: n => `${n}’s turn`, watching: 'You are watching this game.', sending: 'Sending…', over: n => `${n} wins the island`,
  startYou: 'Choose where to settle', startHint: 'Tap a corner for a village, then an edge beside it for a road.', startHint2: 'Your second village also gives you one card from each hex it touches.', startOf: n => `${n} is choosing a place`, startEdge: 'Now tap an edge beside it for your road.',
  rollYou: 'Roll the dice', rollHint: 'Every hex with that number pays the villages and towns around it.', roll: 'Roll the dice', dice: (a, b) => `The dice show ${a} and ${b}: ${a + b}`,
  mainHint: 'Build, trade, play a card, or end your turn.', waitHint: 'You can plan ahead while you wait.',
  loseYou: n => `The gale takes ${n} of your cards`, loseHint: n => `Tap the cards you give up. ${n} to go.`, loseOk: 'Give these up', loseWait: 'Waiting for others to lose cards', loseWaitHint: `A 7 was rolled: everyone with more than ${HAND_SAFE} cards loses half.`,
  galeYou: 'Move the gale', galeHint: 'Tap a hex. It pays nothing while the gale is there, and you take a card from one player on it.', galeOf: n => `${n} is moving the gale`, galeWho: 'Take a card from', galeOk: 'Send the gale here', galeCard: 'Storm Watch: where does the gale go?',
  offerYou: 'You have an offer to answer', offerWait: 'An offer is on the table', offerMine: 'Your offer is on the table',
  got: (n, what) => `${n} +${what}`, noGains: 'This roll paid nobody.',
  points: 'points', of: (a, b) => `${a} of ${b}`,
  mapH: 'The island', hexLabel: (land, n, gale) => `${land}${n ? `, number ${n}` : ''}${gale ? ', the gale is here' : ''}`, harbourAny: `Harbour: any ${HARBOUR_RATE} the same for 1`, harbourGood: g => `Harbour: ${GOOD_RATE} ${g} for 1`,
  place: xs => andList(xs), sea: 'the sea', bareAt: 'the bare rock',
  cornerLabel: at => `Village here, by ${at}`, townLabel: at => `Make a town here, by ${at}`, edgeLabel: at => `Road here, between ${at}`, hexPick: (land, n, who) => `Gale to the ${land}${n ? ` ${n}` : ''}${who ? `: ${who}` : ''}`,
  hasVillage: (n, at) => `${n}’s village, by ${at}`, hasTown: (n, at) => `${n}’s town, by ${at}`, hasRoad: n => `${n}’s road`,
  confirm: { road: 'Build the road', village: 'Build the village', town: 'Build the town', start: 'Settle here' }, confirmHint: 'Tap the same place again, or use the button.', cancel: 'Cancel',
  pick: { road: 'Tap an edge for the road.', village: 'Tap a corner for the village.', town: 'Tap the village that grows into a town.' },
  handH: n => `Your goods: ${n} card${s1(n)}`, risk: `More than ${HAND_SAFE} cards: a 7 would cost you half.`,
  build: { road: 'Road', village: 'Village', town: 'Town', card: 'Action card' }, buildH: 'Build', left: n => `${n} left`, costs: xs => `costs ${xs}`, free: n => `${n} free road${s1(n)} to build`,
  trade: 'Trade', tradeH: 'Trade', end: 'End turn', noSpot: { road: 'No room for a road.', village: 'Your roads need to reach a free corner first.', town: 'You have no village to turn into a town.' },
  cardsH: 'Your action cards', card: { watch: 'Storm Watch', mark: 'Landmark', crew: 'Road Crew', wreck: 'Washed Ashore', levy: 'Island Levy' },
  cardText: { watch: 'Move the gale and take a card. Counts toward the Great Watch.', mark: 'A hidden point. Nothing to play.', crew: 'Build 2 roads for free.', wreck: 'Take any 2 goods from the bank.', levy: 'Name a good: everyone gives you all they have of it.' },
  play: 'Play', newCard: 'playable next turn', onePlayed: 'You have played a card this turn.', wreckPick: 'Choose 2 goods from the bank', wreckOk: 'Take them', levyPick: 'Which good do you call in?', noCards: 'You have none. They cost Fish, Barley and Stone.',
  players: 'Players', bot: 'Bot', you: 'You', offline: 'Offline', acting: 'on turn', thinking: 'answering', losing: 'losing cards',
  cards: n => `${n} card${s1(n)}`, actionCards: n => `${n} action`, longH: 'The Long Road', guardH: 'The Great Watch', roadLen: n => `longest road ${n}`, watchN: n => `${n} on watch`,
  bankLow: xs => `The bank is running low: ${xs}.`, bankOut: g => `${g} none`, deck: n => `${n} action card${s1(n)} left to buy.`,
  logH: 'Island news', storiesH: 'Island stories', close: 'Close',
  log: {
    begin: n => `The island is empty. ${n} settles first.`, start: (n, xs) => `${n} settled a village${xs ? ` and got ${xs}` : ''}.`, turn: n => `${n}’s turn.`, roll: (n, k) => `${n} rolled ${k}.`, seven: n => `${n} rolled 7: the gale is up!`,
    short: xs => `The bank ran out of ${xs}.`, lose: (n, k) => `${n} lost ${k} cards to the gale.`, gale: (n, h) => `${n} sent the gale to the ${h}.`, watch: (n, h) => `${n} played Storm Watch and sent the gale to the ${h}.`, took: (q, g) => `It blew ${g || 'a card'} away from ${q}.`,
    road: n => `${n} built a road.`, village: n => `${n} built a village.`, town: n => `${n} built a town.`, buy: (n, c) => `${n} bought an action card${c ? `: ${c}` : ''}.`, crew: n => `${n} played Road Crew: 2 free roads.`, wreck: (n, xs) => `${n} played Washed Ashore and took ${xs}.`, levy: (n, g, k) => `${n} called in all ${g}: ${k} card${s1(k)}.`,
    bank: (n, a, b) => `${n} traded ${a} for ${b} at the bank.`, offer: (n, a, b) => `${n} offers ${a} for ${b}.`, yes: n => `${n} agrees.`, no: n => `${n} says no.`, counter: (n, a, b) => `${n} would give ${a} for ${b}.`, deal: (n, q, a, b) => `${n} gave ${q} ${a} for ${b}.`,
    longest: (n, k) => `${n} holds the Long Road with ${k}.`, noroad: 'Nobody holds the Long Road now.', guard: (n, k) => `${n} holds the Great Watch with ${k}.`, over: (n, k) => `${n} wins with ${k} points!`,
  },
  detail: (v, t, m, road, guard) => [`${v} village${s1(v)}`, `${t} town${s1(t)}`, m ? `${m} landmark${s1(m)}` : '', road ? 'the Long Road' : '', guard ? 'the Great Watch' : ''].filter(Boolean).join(' · '), note: n => `First to ${n} points.`,
  bankWhy: (r, g) => `The bank asks ${r} ${g} for each card you want.`, bankCount: n => `For that the bank gives you ${n} card${s1(n)}.`, bankEmpty: 'The bank doesn’t have those goods.',
  trades: TRADE_WORDS, prologue: PROLOGUE, stories: STORIES,
};
export const skinOf = skin => (skin === 'desi' ? DESI : skin === 'bangla' ? BANGLA : CLASSIC);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (g, cls = '') => `<svg class="ico ${cls}" aria-hidden="true"><use href="#fh-i-${g}"/></svg>`;

/** Icon sprite (the Bangla look shows stone as salt, through --rock and --salt); also used by the How to play pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="fh-i-wood" viewBox="0 0 24 24"><g transform="rotate(-24 12 12)"><rect x="3" y="5.2" width="17" height="6" rx="3" fill="#A8713A"/><rect x="4" y="12.6" width="17" height="6" rx="3" fill="#8A5829"/><circle cx="17.2" cy="8.2" r="2.3" fill="#F0D3A4"/><circle cx="18.2" cy="15.6" r="2.3" fill="#F0D3A4"/><path d="M6 8.2h6M7 15.6h6" stroke="#5E3A17" stroke-width="1" stroke-linecap="round"/></g></symbol>
  <symbol id="fh-i-turf" viewBox="0 0 24 24"><path d="M3 10.5h18v8.7q-4.5 2-9 0t-9 0z" fill="#7A4A32"/><path d="M3 12.6V9l1.5-4 1.6 3.3L7.8 4l1.7 4.2L11.6 3.6l1.8 4.6 2-4.2 1.6 4.2L19 4.8 21 9v3.6q-2.2 1.7-4.5 0t-4.5 0-4.5 0-4.5 0z" fill="#6F9A3C"/><path d="M6 16.5h3M13 17.5h4" stroke="#4E2C1B" stroke-width="1.2" stroke-linecap="round"/></symbol>
  <symbol id="fh-i-fish" viewBox="0 0 24 24"><path d="M2 12q6-7.5 13.3-3.6L21.5 5q-1.4 3.6-1.4 7t1.4 7l-6.2-3.4Q8 19.5 2 12z" fill="#4C93C4"/><path d="M4 13.200q5.6 4 10.6 1.7" fill="none" stroke="#DCEEF8" stroke-width="1.7" stroke-linecap="round"/><circle cx="7" cy="11" r="1.3" fill="#0E2B40"/></symbol>
  <symbol id="fh-i-grain" viewBox="0 0 24 24"><path d="M12 22V8" stroke="#A87713" stroke-width="1.8"/><g fill="#CF9216"><ellipse cx="12" cy="5" rx="2" ry="3.4"/><ellipse cx="8.3" cy="9" rx="1.9" ry="3.2" transform="rotate(-32 8.3 9)"/><ellipse cx="15.7" cy="9" rx="1.9" ry="3.2" transform="rotate(32 15.7 9)"/><ellipse cx="8.3" cy="14" rx="1.9" ry="3.2" transform="rotate(-32 8.3 14)"/><ellipse cx="15.7" cy="14" rx="1.9" ry="3.2" transform="rotate(32 15.7 14)"/></g></symbol>
  <symbol id="fh-i-stone" viewBox="0 0 24 24"><g style="opacity:var(--rock,1)"><path d="M2.5 19.5 5 11.5l5-2 3.5 4 .5 6z" fill="#8F98A3"/><path d="M11 19.5l1.5-10 5-4 4 6 .5 8z" fill="#69727E"/><path d="M12.5 9.5l5-4 4 6-4.5 1.5z" fill="#B4BCC6"/><path d="M5 11.5l5-2 3.5 4-5 1z" fill="#C3CAD2"/></g><g style="opacity:var(--salt,0)"><path d="M3.5 14.5Q8 3 12 3t8.5 11.5z" fill="#fff" stroke="#6F8DA0" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 10l1.5-2M12 8.5l1-1.5M14.5 11.5l1.5-1M10.5 12.5h1" stroke="#8FB0C4" stroke-width="1.3" stroke-linecap="round"/><path d="M2 14.5h20l-3 7H5z" fill="#B07B3E"/><path d="M4 17.5h16M8 14.5l1 7M16 14.5l-1 7M12 14.5v7" stroke="#7A5122" stroke-width="1.1"/></g></symbol>
  <symbol id="fh-i-gale" viewBox="0 0 24 24"><path d="M2 9h12.500a3.3 3.3 0 1 0-3-4.600M2 13.500h17a3 3 0 1 1-2.7 4.300M2 18h8.500a2.2 2.2 0 1 1-2 3" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></symbol>
  <symbol id="fh-i-road" viewBox="0 0 24 24"><path d="M8.5 2h7L21 22H3z" fill="currentColor"/><path d="M12 4v3M12 10v4M12 17v4" stroke="var(--panel,#fff)" stroke-width="1.8"/></symbol>
  <symbol id="fh-i-village" viewBox="0 0 24 24"><path d="M12 3 2 12h2.500v9h15v-9H22z" fill="currentColor"/><path d="M10 21v-6h4v6z" fill="var(--panel,#fff)"/></symbol>
  <symbol id="fh-i-town" viewBox="0 0 24 24"><path d="M2 21V11h9V6l4.5-5L20 6v5h2v10z" fill="currentColor"/><path d="M5 14h3v3H5zM14 8h3v3h-3zM13.5 21v-5h4v5z" fill="var(--panel,#fff)"/></symbol>
  <symbol id="fh-i-card" viewBox="0 0 24 24"><rect x="4.5" y="2" width="15" height="20" rx="2.5" fill="currentColor"/><path d="M12 6.500l1.7 3.5 3.8.5-2.8 2.7.7 3.8-3.4-1.800L8.6 17l.7-3.8-2.8-2.7 3.8-.5z" fill="var(--panel,#fff)"/></symbol>
  <symbol id="fh-i-watch" viewBox="0 0 24 24"><path d="M9 22l1-12h4l1 12z" fill="currentColor"/><path d="M8.5 9.500V5L12 2l3.5 3v4.500z" fill="currentColor"/><circle cx="12" cy="6.5" r="1.5" fill="var(--panel,#fff)"/><path d="M6 5.5 1.5 4M6 8l-4.5 1.500M18 5.5 22.5 4M18 8l4.5 1.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="fh-i-mark" viewBox="0 0 24 24"><path d="M7 22 8.5 9h7L17 22z" fill="currentColor"/><path d="M6.5 9h11L12 2z" fill="currentColor"/><path d="M8 14h8M7.5 18h9" stroke="var(--panel,#fff)" stroke-width="1.5"/></symbol>
  <symbol id="fh-i-crew" viewBox="0 0 24 24"><path d="M4 20 14 9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M10 3.500q7-1 10.5 8.5-4-4.5-8-4.500z" fill="currentColor"/></symbol>
  <symbol id="fh-i-wreck" viewBox="0 0 24 24"><path d="M5 7h14v9H5z" fill="currentColor"/><path d="M9 7v9M15 7v9" stroke="var(--panel,#fff)" stroke-width="1.5"/><path d="M1 20c2.8 0 2.8-2 5.5-2s2.8 2 5.5 2 2.8-2 5.5-2 2.8 2 5.5 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="fh-i-levy" viewBox="0 0 24 24"><path d="M8 3h8l-2 4.500q6 3 6 8.5 0 6-8 6t-8-6q0-5.5 6-8.500z" fill="currentColor"/><path d="M8.5 15.500h7M12 12v7" stroke="var(--panel,#fff)" stroke-width="1.8" stroke-linecap="round"/></symbol>
  <symbol id="fh-i-trade" viewBox="0 0 24 24"><path d="M3 8h13V4l6 5.5-6 5V11H3zM21 14v3H8v4l-6-5 6-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="fh-i-end" viewBox="0 0 24 24"><path d="M4 12.5 9.5 18 20 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</svg>`;

/** The mark on a player's token and buildings: the first letter of the name, or the seat's number when two start alike. */
const markOf = (names, i) => { const L = names.map(n => ([...String(n).trim()][0] || '?').toUpperCase()); return L.filter(x => x === L[i]).length > 1 ? String(i + 1) : L[i]; };

/* ---------- the island as an SVG ---------- */
const X3 = x => (x - 3) * 4.33, Z3 = y => (y - 7.5) * 2.5; // the same places on the 3D table (table.js)
const X = x => +(x * 43.3).toFixed(1), Y = y => y * 25; // engine places to picture units: an edge is 50 long
const PT = VERTS.map(v => [X(v.x), Y(v.y)]), MID = EDGES.map(e => [(PT[e.a][0] + PT[e.b][0]) / 2, (PT[e.a][1] + PT[e.b][1]) / 2]);
const HEX = '0,-50 43.3,-25 43.3,25 0,50 -43.3,25 -43.3,-25';
/* The land of each hex as cut layers: l lighter, s shaded, e a lit edge. Quiet in the middle, where the number stands. */
const RISE = (d, k = 's') => `<path class="s2" d="${d}" transform="translate(0 -2.500)"/><path class="${k} e" d="${d}"/>`, PINE = (x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})"><path class="s2" d="M2-28 13 2H-9z"/><path class="tr" d="M0-16 11 0H-11z"/><path class="tr2 e" d="M0-24 9-8H-9z"/><path class="tr e" d="M0-31 6-17H-6z"/></g>`;
const LAND_ART = {
  wood: RISE('M-44 22Q-24 12-4 30T44 20V52H-44z') + PINE(-31, 20, 0.95) + PINE(-24, 40, 0.6) + PINE(30, 14, 0.8) + PINE(35, 34, 0.75),
  turf: RISE('M-44-2-26-6-24 2-6-1-4 6 18 1 20 8 44 2V52H-44z') + RISE('M-44 18-30 16-28 25-10 22-8 30 16 25 18 33 44 26V52H-44z') + '<path class="e2" d="M-38 10h7M32 14h7M-36 34h6M29 40h6"/>',
  fish: RISE('M-44-6Q-33-16-22-6T0-6 22-6 44-6V52H-44z') + RISE('M-44 16Q-33 6-22 16T0 16 22 16 44 16V52H-44z') + RISE('M-44 36Q-33 26-22 36T0 36 22 36 44 36V52H-44z'),
  grain: RISE('M-44 0Q-10-16 44 6V52H-44z', 'l') + RISE('M-44 26Q0 4 44 30V52H-44z') + '<path class="e2" d="M-40 18Q-32 8-24 2M-30 38Q-26 24-20 20M38 20Q32 10 24 5M31 40Q27 28 22 22M-8 48V38M8 48V38"/>',
  stone: '<path class="s2" d="M-46 34-33-8-24 4-16 34zM46 32 34-12 24 2 15 32z" transform="translate(2 3)"/><path class="s e" d="M-46 34-33-8-24 4-16 34zM46 32 34-12 24 2 15 32z"/><path class="l" d="M-33-8-24 4-29 12-36 6zM34-12 24 2 30 10 38 4z"/>' + RISE('M-44 32-20 27 0 38 22 28 44 34V52H-44z'),
  bare: RISE('M-44 8Q-10-6 14 10T44 6V52H-44z', 'l') + RISE('M-44 28Q-16 14 10 30T44 24V52H-44z'),
};
const SHAPE = { 1: '<path d="M0-21-19-4h4V15h30V-4h4z"/>', 2: '<path d="M-22 16V-5H-4V-16L6.5-27 17-16V-5h5V16z"/>' };
/** Where the harbour's sign stands: out to sea from its edge. */
const seaSide = e => { const h = HEXES[EDGES[e].h[0]], [mx, my] = MID[e], dx = mx - X(h.x), dy = my - Y(h.y), l = Math.hypot(dx, dy); return [mx + dx / l * 27, my + dy / l * 27]; };
const DICE = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
export const die = n => `<svg class="fh-die" viewBox="-12 -12 24 24" aria-hidden="true"><rect x="-11" y="-11" width="22" height="22" rx="5"/>${DICE[n].map(([x, y]) => `<circle cx="${x * 5.5}" cy="${y * 5.5}" r="2.1"/>`).join('')}</svg>`;

/** The place a corner or edge has, by the land around it. */
const at = (S, v, hs, sea) => S.place([...hs.map(h => (v.num[h] ? `${S.good[v.land[h]]} ${v.num[h]}` : S.bareAt)), ...(sea ? [S.sea] : [])]);
export const cornerAt = (S, v, c) => at(S, v, VERTS[c].h, VERTS[c].h.length < 3), edgeAt = (S, v, e) => at(S, v, EDGES[e].h, EDGES[e].h.length < 2);

/** The beach the island stands on: two sheets, one lying on the other. */
const COAST = [[1.3, 'c2', 6], [1.17, 'c1', 5]].map(([k, c, d]) => ['fh-cast', c].map(q => `<g class="fh-coast ${q}" ${q === c ? '' : `transform="translate(1 ${d})"`}>${HEXES.map(h => `<polygon points="${HEX}" transform="translate(${X(h.x)} ${Y(h.y)}) scale(${k})"/>`).join('')}</g>`).join('')).join('');

/** The island as an SVG. `o`: names, S, tv / te / th (lists of corners, edges and hexes a tap can pick), sel ({ v, e, h }), verb
 *  ('village' or 'town' for the corners' labels), you, dim (numbers that paid stand out: the last roll), still (no taps: How to play), box. */
export function islandSVG(v, o = {}) {
  const S = o.S || CLASSIC, names = o.names || v.players.map((_, i) => `${i + 1}`), sel = o.sel || {}, tv = o.tv || [], te = o.te || [], th = o.th || [];
  const hexes = HEXES.map((h, i) => {
    const l = v.land[i], n = v.num[i], gale = v.gale === i, can = th.includes(i), hot = n === 6 || n === 8;
    const who = can ? [...new Set(h.v.flatMap(c => (v.corners[c] && v.corners[c][0] !== o.you ? [v.corners[c][0]] : [])))].map(q => names[q]).join(', ') : '';
    const label = can ? S.hexPick(S.land[l], n, who) : S.hexLabel(S.land[l], n, gale);
    return `<g class="fh-hex l-${l} ${gale ? 'gale' : ''} ${can ? 'can' : ''} ${sel.h === i ? 'sel' : ''} ${o.paid && o.paid === n && !gale ? 'paid' : ''}" transform="translate(${X(h.x)} ${Y(h.y)})" ${o.still ? '' : can ? `data-h="${i}" aria-label="${esc(label)}"` : `role="img" aria-label="${esc(label)}"`}>
      <polygon class="g" points="${HEX}"/><g class="fh-art" clip-path="url(#fh-clip)">${LAND_ART[l]}</g>${l === 'bare' ? '<path class="fh-rock" d="M-22 14l8-16 9 6 6-12 12 9 7 13z"/>' : `<svg class="fh-glyph" x="-14" y="-35" width="28" height="28"><use href="#fh-i-${l}"/></svg>`}
      ${n ? `<g class="fh-num ${hot ? 'hot' : ''}" transform="translate(0 13)"><path class="cast" d="M-17-13h37v35h-37z"/><rect x="-18" y="-16" width="36" height="35" rx="6"/><text y="7">${n}</text><path d="M${-2.5 * (pips(n) - 1)} 13.500h${5 * (pips(n) - 1) + 0.4}" stroke-dasharray="0.01 5"/></g>` : ''}
      ${gale ? `<g class="fh-gale"><circle r="21" cy="8"/><svg x="-15" y="-7" width="30" height="30"><use href="#fh-i-gale"/></svg></g>` : ''}${can ? `<polygon class="fh-ring" points="${HEX}" transform="scale(.9)"/>` : ''}</g>`;
  }).join('');
  const ports = (v.harbours || []).map(h => {
    const [x, y] = seaSide(h.e), e = EDGES[h.e];
    return `<g class="fh-port" ${o.still ? '' : `role="img" aria-label="${esc(h.k === 'any' ? S.harbourAny : S.harbourGood(S.good[h.k]))}"`}><path d="M${PT[e.a]}L${x.toFixed(1)} ${y.toFixed(1)}L${PT[e.b]}"/><rect x="${(x - 20).toFixed(1)}" y="${(y - 17).toFixed(1)}" width="40" height="34" rx="8"/>
      ${h.k === 'any' ? `<text x="${x.toFixed(1)}" y="${(y + 6).toFixed(1)}">${HARBOUR_RATE}:1</text>` : `<svg x="${(x - 9).toFixed(1)}" y="${(y - 16.5).toFixed(1)}" width="18" height="18"><use href="#fh-i-${h.k}"/></svg><text x="${x.toFixed(1)}" y="${(y + 14).toFixed(1)}">${GOOD_RATE}:1</text>`}</g>`;
  }).join('');
  const seg = (e, k = 0.13) => { const [a, b] = [PT[EDGES[e].a], PT[EDGES[e].b]], p = (i, t) => (a[i] + (b[i] - a[i]) * t).toFixed(1); return `M${p(0, k)} ${p(1, k)}L${p(0, 1 - k)} ${p(1, 1 - k)}`; };
  const roads = v.roads.map((r, e) => (r === null ? '' : `<g class="fh-road c${r} ${o.fresh && o.fresh.has('e' + e) ? 'fresh' : ''}" ${o.still ? '' : `role="img" aria-label="${esc(S.hasRoad(names[r]))}"`}><path class="o" d="${seg(e)}"/><path class="f" d="${seg(e)}"/><path class="p p${r}" d="${seg(e, 0.2)}"/></g>`)).join('');
  const homes = v.corners.map((c, i) => (!c || tv.includes(i) ? '' : home(c, i))).join('');
  function home(c, i, pick = '') {
    const label = (c[1] === 2 ? S.hasTown : S.hasVillage)(names[c[0]], cornerAt(S, v, i));
    return `<g class="fh-home c${c[0]} k${c[1]} ${o.fresh && o.fresh.has('v' + i) ? 'fresh' : ''}" transform="translate(${PT[i]})" ${o.still || pick ? pick : `role="img" aria-label="${esc(label)}"`}>${SHAPE[c[1]].replace('<path', '<path class="cast" transform="translate(2 4)"')}${SHAPE[c[1]]}<text y="${c[1] === 2 ? 11.5 : 11}">${esc(markOf(names, c[0]))}</text></g>`;
  }
  const edges = te.map(e => `<g class="fh-edge ${sel.e === e ? 'sel' : ''}" data-e="${e}" aria-label="${esc(S.edgeLabel(edgeAt(S, v, e)))}"><path class="hit" d="${seg(e, 0.1)}"/><path class="s" d="${seg(e, 0.2)}"/></g>`).join('');
  const corners = tv.map(i => `<g class="fh-spot ${sel.v === i ? 'sel' : ''}" data-v="${i}" aria-label="${esc((v.corners[i] ? S.townLabel : S.cornerLabel)(cornerAt(S, v, i)))}">${v.corners[i] ? home(v.corners[i], i, 'aria-hidden="true"') : ''}<circle class="hit" cx="${PT[i][0]}" cy="${PT[i][1]}" r="20"/><circle class="s" cx="${PT[i][0]}" cy="${PT[i][1]}" r="${v.corners[i] ? 30 : sel.v === i ? 15 : 9}"/></g>`).join('');
  return `<svg class="fh-svg" viewBox="${o.box || '-91 -99 442 568'}" ${o.still ? 'aria-hidden="true"' : `role="group" aria-label="${esc(S.mapH)}"`}><clipPath id="fh-clip"><polygon points="${HEX}"/></clipPath>${o.box ? '' : COAST}${ports}${hexes}${roads}${edges}${homes}${corners}</svg>`;
}

/** What a thing costs, as small pictures. */
export const costChips = c => Object.keys(c).map(g => Array(c[g]).fill(ico(g)).join('')).join('');

const rules = S => `<details class="rules"><summary>How to play ${S.title}</summary><ul>
  <li><b>Goal:</b> be the first with ${WIN} points on your own turn (${QUICK_WIN} in a quick game). A village is 1 point, a town 2.</li>
  <li><b>Settling:</b> in turn order, then back again, everyone places two villages, each with a road. The second village gives one card from each hex it touches. Buildings are always at least two edges apart.</li>
  <li><b>Your turn:</b> roll the dice. Every hex with that number gives its good to the buildings on its corners: 1 card for a village, 2 for a town. Then trade, build and play as much as you like. If the bank can’t pay everyone a good, nobody gets it, unless only one player is owed.</li>
  <li><b>Build:</b> a road costs Timber and Turf. A village costs Timber, Turf, Fish and Barley, and stands on your own road. A town replaces a village for 2 Barley and 3 Stone. An action card costs Fish, Barley and Stone. You have ${PIECES.road} roads, ${PIECES.village} villages and ${PIECES.town} towns.</li>
  <li><b>Trade</b> with the bank at ${RATE} the same for 1. A building at a harbour makes that ${HARBOUR_RATE} for 1, or ${GOOD_RATE} for 1 for the good on its sign. Or make up to ${OFFERS} offers a turn to the other players: everyone answers at once, with yes, no or a counter-offer, and you choose whom to trade with.</li>
  <li><b>A 7</b> brings the gale. Everyone with more than ${HAND_SAFE} cards loses half, rounded down. The roller moves the gale to another hex, which pays nothing while it is there, and takes a random card from one player with a building on it.</li>
  <li><b>Action cards:</b> play one a turn, not on the turn you bought it. ${Object.keys(CARDS).map(c => `<i>${S.card[c]}</i> (${CARDS[c]}): ${S.cardText[c]}`).join(' ')} Storm Watch may also be played before you roll.</li>
  <li><b>The Long Road:</b> the longest unbroken road of ${ROAD_MIN} or more is worth ${TITLE_POINTS} points. Another player’s building breaks a road. <b>The Great Watch:</b> the most Storm Watch cards played, ${GUARD_MIN} or more, is worth ${TITLE_POINTS} points. To take either one you must beat its holder, not just match them.</li>
  <li><b>With two players</b> there is hardly anyone to trade with, so the bank takes ${DUEL_RATE} for 1 from both of you all game. Everything else is the same.</li></ul></details>`;

export function mount(el, ctx) {
  el.classList.add('fh'); if (ctx.skin) el.classList.add(ctx.skin);
  // Bangla: the Bengali board, unless this player chose English (then the classic board in the Bangla colours)
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null;
  const S = LOOK || CLASSIC;
  el.innerHTML = `<style>${TRADE_CSS}</style>${ICONS}<div class="fh-board">
    <div class="fh-left">
      <section class="fh-pane" data-r="status"></section>
      <section class="fh-pane fh-offer" data-r="offer" hidden></section>
      <section class="fh-pane fh-island"><div data-r="map"></div><div data-r="act" class="fh-act"></div></section>
      <section class="fh-pane" data-r="hand"></section>
      <section class="fh-pane" data-r="desk" hidden></section>
      <section class="fh-pane" data-r="cards" hidden></section>
    </div>
    <div class="fh-right">
      <section class="fh-pane"><h2 class="fh-label">${S.players}</h2><div data-r="players"></div><p class="fh-hint" data-r="bank"></p></section>
      <section class="fh-pane"><h2 class="fh-label">${S.logH}</h2><ol class="fh-log" data-r="log"></ol></section>
      <section class="fh-pane"><h2 class="fh-label">${S.storiesH}</h2><div data-r="stories"></div></section>
      ${S.rules || rules(S)}
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  // mode: what a tap on the island picks ('road', 'village', 'town', 'watch' for the Storm Watch card, or null); sel: the place picked
  let snap = null, busy = false, mode = null, sel = {}, q = null, picks = {}, ask = null, lore = null, seen = null, seenOffer = '', onTable = null, table = null, desk = tradeDesk({ kinds: GOODS.map(g => ({ id: g, name: S.good[g], icon: ico(g) })), words: S.trades });

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `${i + 1}`), names = () => V().players.map((_, i) => nameOf(i));
  const you = () => (R().you >= 0 ? R().you : -1), me = () => (you() >= 0 ? V().players[you()] : null);
  const onMove = () => { const v = V(); return !!v && !v.over && you() >= 0 && actors(v).includes(you()); };
  const can = phase => onMove() && !busy && V().phase === phase && !V().offer;
  const reset = () => { mode = null; sel = {}; q = null; picks = {}; ask = null; };
  const send = move => { busy = true; reset(); ctx.send(move); render(); };
  const token = (i, cls = '') => `<span class="fh-tok c${i} ${cls}" aria-hidden="true">${esc(markOf(names(), i))}</span>`;
  const say = b => S.list(GOODS.filter(g => b[g]).map(g => S.amount(b[g], S.good[g])));
  const galeMode = () => can('gale') || (mode === 'watch' && onMove() && !busy);
  const hexName = h => `${S.land[V().land[h]]}${V().num[h] ? ` ${V().num[h]}` : ''}`;

  function logText(e) {
    const b = i => `<b>${esc(nameOf(i))}</b>`, L = S.log;
    switch (e.k) {
      case 'begin': return L.begin(b(e.p));
      case 'start': return L.start(b(e.p), e.get && sizeOf(e.get) ? say(e.get) : '');
      case 'turn': return L.turn(b(e.p));
      case 'roll': return e.n === 7 ? L.seven(b(e.p)) : [L.roll(b(e.p), e.n), gainText(e.due, b), e.short ? L.short(S.list(e.short.map(g => S.good[g]))) : ''].filter(Boolean).join(' ');
      case 'lose': return L.lose(b(e.p), e.n);
      case 'gale': return `${(e.card ? L.watch : L.gale)(b(e.p), hexName(e.h))}${e.q === null ? '' : ` ${L.took(b(e.q), e.g ? S.good[e.g] : '')}`}`;
      case 'buy': return L.buy(b(e.p), e.g ? S.card[e.g] : '');
      case 'play': return e.c === 'crew' ? L.crew(b(e.p)) : e.c === 'wreck' ? L.wreck(b(e.p), say(e.get)) : L.levy(b(e.p), S.good[e.good], e.n);
      case 'bank': case 'offer': case 'counter': return L[e.k](b(e.p), say(e.give), say(e.get));
      case 'deal': return L.deal(b(e.p), b(e.q), say(e.give), say(e.get));
      case 'noroad': return L.noroad;
      case 'longest': case 'guard': case 'over': return L[e.k](b(e.p), e.n);
    }
    return L[e.k] ? L[e.k](b(e.p)) : '';
  }
  const gainText = (due, b) => (due || []).map((d, i) => (sizeOf(d) ? `${S.got(b(i), say(d))}${S.stop || '.'}` : '')).filter(Boolean).join(' ');

  /** The places a tap can pick now. */
  function targets() {
    const v = V(), i = you(), none = { tv: [], te: [], th: [] };
    if (!onMove() || busy) return none;
    if (galeMode()) return { ...none, th: HEXES.flatMap((_, h) => (h === v.gale ? [] : [h])) };
    if (can('start')) return { ...none, tv: spots(v, i, 'village'), te: sel.v === undefined ? [] : VERTS[sel.v].e.filter(e => v.roads[e] === null) };
    if (!can('main') || !mode) return none;
    return mode === 'road' ? { ...none, te: spots(v, i, 'road') } : { ...none, tv: spots(v, i, mode) };
  }
  /** The move the picked place would make, or null while something is still missing. */
  function chosen() {
    const v = V(), i = you();
    if (galeMode()) {
      if (sel.h === undefined) return null;
      const who = victims(v, i, sel.h), t = who.length === 1 ? who[0] : who.includes(q) ? q : null;
      if (who.length && t === null) return null;
      return mode === 'watch' ? { k: 'play', c: 'watch', h: sel.h, q: t } : { k: 'gale', h: sel.h, q: t };
    }
    if (can('start')) return sel.v !== undefined && sel.e !== undefined ? { k: 'start', v: sel.v, e: sel.e } : null;
    if (mode === 'road') return sel.e !== undefined ? { k: 'road', e: sel.e } : null;
    return sel.v !== undefined ? { k: mode, v: sel.v } : null;
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), i = you(), p = me(), mine = onMove(), room = R(), on = actors(v);
    if (can('main') && v.free && !mode) mode = 'road';
    const T = targets();
    if (sel.v !== undefined && !T.tv.includes(sel.v)) sel = {}; if (sel.e !== undefined && !T.te.includes(sel.e)) delete sel.e;

    // status
    let status, hint = '';
    if (v.over) status = S.over(esc(nameOf(v.winner)));
    else if (busy) status = S.sending;
    else if (v.phase === 'start') { status = mine ? S.startYou : S.startOf(esc(nameOf(v.turn))); hint = mine ? (sel.v !== undefined ? S.startEdge : `${S.startHint}${v.start.length <= v.players.length ? ` ${S.startHint2}` : ''}`) : ''; }
    else if (v.phase === 'lose') { status = mine ? S.loseYou(v.lose[i]) : S.loseWait; hint = mine ? '' : S.loseWaitHint; }
    else if (v.phase === 'gale') { status = mine ? S.galeYou : S.galeOf(esc(nameOf(v.turn))); hint = mine ? S.galeHint : ''; }
    else if (v.offer) { status = v.offer.from === i ? S.offerMine : mine ? S.offerYou : S.offerWait; }
    else if (mode === 'watch') { status = S.galeCard; hint = S.galeHint; }
    else if (mine) { status = v.phase === 'roll' ? S.rollYou : S.yourTurn; hint = v.phase === 'roll' ? S.rollHint : S.mainHint; }
    else { status = S.turnOf(esc(nameOf(v.turn))); hint = i < 0 ? S.watching : S.waitHint; }
    $('status').innerHTML = `<h2 class="fh-label"><button type="button" class="lore-btn" data-lore="p">${esc(S.title)}</button> · ${S.goal(v.win)}</h2>
      <div class="fh-top"><div><p class="fh-status">${status}</p>${hint ? `<p class="fh-hint">${hint}</p>` : ''}</div>
      ${v.dice ? `<span class="fh-dice" role="img" aria-label="${esc(S.dice(...v.dice))}">${v.dice.map(die).join('')}</span>` : ''}</div>
      ${v.gains ? `<p class="fh-gains">${v.gains.some(sizeOf) ? v.gains.map((d, k) => (sizeOf(d) ? `<span>${token(k)}<span class="vh">${esc(nameOf(k))}</span>${desk.chips(d)}</span>` : '')).join('') : S.noGains}</p>` : ''}`;

    // the offer on the table
    $('offer').hidden = !v.offer || v.over;
    $('offer').innerHTML = v.offer && !v.over ? desk.offerBox({ offer: v.offer, you: i, name: nameOf, token, have: p ? p.goods : {}, busy }) : '';
    // a new offer that is yours, or that waits for your answer, comes into view: it sits above the island, the trade desk below it
    const offerKey = v.offer && !v.over ? JSON.stringify([v.offer.from, v.offer.give, v.offer.get]) : '';
    if (offerKey && offerKey !== seenOffer && i >= 0 && (v.offer.from === i || v.offer.answers[i] === null)) {
      const r = $('offer').getBoundingClientRect();
      if (r.top < 60 || r.bottom > innerHeight) $('offer').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    seenOffer = offerKey;

    // the island
    const now = new Set([...v.roads.flatMap((r, e) => (r === null ? [] : ['e' + e])), ...v.corners.flatMap((c, k) => (c ? ['v' + k + (c[1] === 2 ? 't' : '')] : []))]);
    const fresh = seen ? new Set([...now].filter(x => !seen.has(x)).map(x => x.replace('t', ''))) : null; seen = now;
    $('map').innerHTML = `<div class="fh-map">${islandSVG(v, { S, names: names(), ...T, sel, you: i, fresh, paid: v.phase === 'main' && v.dice ? v.dice[0] + v.dice[1] : 0 })}</div>`;
    onTable = { v, names: names(), marks: names().map((_, k) => markOf(names(), k)), me: i, ...T, sel, mode, paid: v.phase === 'main' && v.dice ? v.dice[0] + v.dice[1] : 0 }; if (table) table.draw();
    renderAct(T);

    // your goods and what they build
    $('hand').hidden = !p || v.over;
    if (p && !v.over) {
      const n = sizeOf(p.goods), main = can('main'), lose = can('lose'), need = lose ? v.lose[i] : 0, done = sizeOf(picks);
      const tile = g => (lose
        ? `<div class="fh-lose"><button type="button" class="fh-good ${picks[g] ? 'on' : ''}" data-drop="${g}" aria-label="${esc(`${S.good[g]}: ${S.of(picks[g] || 0, p.goods[g])}`)}" ${(picks[g] || 0) >= p.goods[g] || done >= need ? 'disabled' : ''}>${ico(g)}<b>${picks[g] || 0}/${p.goods[g]}</b><span>${S.good[g]}</span></button><button type="button" class="fh-btn min" data-keep-one="${g}" aria-label="${esc(`${S.good[g]} −1`)}" ${picks[g] ? '' : 'disabled'}>−</button></div>`
        : `<div class="fh-good ${p.goods[g] ? '' : 'zero'}">${ico(g)}<b>${p.goods[g]}</b><span>${S.good[g]}</span></div>`);
      $('hand').innerHTML = `<h2 class="fh-label">${S.handH(n)}</h2><div class="fh-goods ${done ? '' : 'none'}">${GOODS.map(tile).join('')}</div>
        ${lose ? `<p class="fh-hint" aria-live="polite">${S.loseHint(need - done)}</p><button type="button" class="fh-btn go" data-a="lose" ${done === need ? '' : 'disabled'}>${S.loseOk}</button>` : n > HAND_SAFE ? `<p class="fh-hint warn">${S.risk}</p>` : ''}
        ${v.phase === 'start' || lose ? '' : `<div class="fh-build" role="group" aria-label="${esc(S.buildH)}">${['road', 'village', 'town', 'card'].map(k => {
          const free = k === 'road' && v.free, left = k === 'card' ? v.deckCount : PIECES[k] - (k === 'road' ? roadsOf(v, i) : count(v, i, k === 'town' ? 2 : 1));
          const ok = main && left > 0 && (free || covers(p.goods, COST[k])) && (!v.free || free);
          return `<button type="button" class="fh-btn fh-b ${mode === k ? 'on' : ''}" data-build="${k}" ${k === 'card' ? '' : `aria-pressed="${mode === k}"`} aria-label="${esc(`${S.build[k]}: ${free ? S.free(v.free) : S.costs(say(COST[k]))}. ${S.left(left)}`)}" ${ok ? '' : 'disabled'}><span class="t">${ico(k)} ${S.build[k]}</span><span class="c">${free ? S.free(v.free) : costChips(COST[k])}</span></button>`; }).join('')}</div>
        <div class="fh-row"><button type="button" class="fh-btn grow ${desk.open === 'make' ? 'on' : ''}" data-a="trade" aria-expanded="${desk.open === 'make'}" ${main && !v.free ? '' : 'disabled'}>${ico('trade')} ${S.trade}</button><button type="button" class="fh-btn grow" data-a="end" ${main ? '' : 'disabled'}>${ico('end')} ${S.end}</button></div>`}`;
    }
    // the trade desk
    const deskOn = desk.open === 'make' && can('main') && !v.free; if (desk.open === 'make' && !deskOn && !busy) desk.open = null;
    $('desk').hidden = !deskOn;
    if (deskOn) {
      const r = rates(v, i);
      const why = (give, get) => { if (!badBank(v, i, give, get)) return GOODS.some(g => (get[g] || 0) > v.bank[g] && v.bank[g] < BANK_SHOWN) ? S.bankEmpty : null; const g = Object.keys(give).find(x => give[x] % r[x]); return g ? S.bankWhy(r[g], S.good[g]) : S.bankCount(Object.keys(give).reduce((a, x) => a + give[x] / r[x], 0)); };
      $('desk').innerHTML = `<h2 class="fh-label">${S.tradeH}</h2>${desk.composer({ have: p.goods, rates: r, offersLeft: OFFERS - v.offers, bankWhy: why, busy })}`;
    } else $('desk').innerHTML = '';
    renderCards();

    // the players
    const order = v.players.map((_, k) => (v.first + k) % v.players.length);
    $('players').innerHTML = order.map(k => {
      const x = v.players[k], seat = room.seats[k] || {}, st = v.over || !on.includes(k) ? '' : v.phase === 'lose' ? S.losing : v.offer && k !== v.offer.from ? S.thinking : S.acting;
      return `<div data-seat="${k}" class="fh-pl ${on.includes(k) ? 'cur' : ''}">${token(k, 'big')}
        <div class="fh-plm"><div class="fh-plh"><span class="fh-pln">${esc(nameOf(k))}</span>${k === i ? `<span class="fh-tag">${S.you}</span>` : ''}${seat.bot ? `<span class="fh-tag">${S.bot}</span>` : ''}${!seat.bot && seat.connected === false ? `<span class="fh-tag">${S.offline}</span>` : ''}${st ? `<span class="st">${st}</span>` : ''}</div>
        <div class="fh-plf"><span>${S.cards(x.hand)}</span><span>${S.actionCards(x.cardCount)}</span><span>${S.roadLen(roadLength(v, k))}</span><span>${S.watchN(x.watch)}</span></div>
        ${v.longest === k || v.guard === k ? `<div class="fh-titles">${v.longest === k ? `<span>${ico('road')} ${S.longH} +${TITLE_POINTS}</span>` : ''}${v.guard === k ? `<span>${ico('watch')} ${S.guardH} +${TITLE_POINTS}</span>` : ''}</div>` : ''}</div>
        <span class="fh-plb"><b>${k === i || v.over ? points(v, k) : openPoints(v, k)}</b><small>${S.points}</small></span></div>`;
    }).join('');
    const low = GOODS.filter(g => v.bank[g] < BANK_SHOWN);
    $('bank').textContent = `${low.length ? `${S.bankLow(S.list(low.map(g => (v.bank[g] ? S.amount(v.bank[g], S.good[g]) : S.bankOut(S.good[g])))))} ` : ''}${S.deck(v.deckCount)}`;
    $('stories').innerHTML = `<div class="fh-row">${S.stories.map((x, k) => `<button type="button" class="fh-btn" data-lore="${k}">${ico(['turf', 'grain', 'watch', 'wood'][k])}<span>${esc(x[0])}</span></button>`).join('')}</div>`;
    $('log').innerHTML = v.log.slice(0, 24).map(e => `<li>${logText(e)}</li>`).join('');
    renderSheet();
  }

  /** Under the map: roll, or what the picked place does with its button. */
  function renderAct(T) {
    const v = V(), i = you(); let h = '';
    if (can('roll') && mode !== 'watch') h = `<button type="button" class="fh-btn go" data-a="roll">${die(3)}${die(4)} ${S.roll}</button>`;
    else if (galeMode()) {
      const who = sel.h === undefined ? [] : victims(v, i, sel.h);
      h = `${who.length > 1 ? `<div class="fh-row" role="group" aria-label="${esc(S.galeWho)}"><span class="fh-hint">${S.galeWho}</span>${who.map(k => `<button type="button" class="fh-btn ${q === k ? 'on' : ''}" data-q="${k}" aria-pressed="${q === k}">${token(k)} ${esc(nameOf(k))}</button>`).join('')}</div>` : ''}
        ${bar(sel.h === undefined ? '' : `${hexName(sel.h)}${who.length === 1 ? ` · ${S.galeWho} ${esc(nameOf(who[0]))}` : ''}`, S.galeOk, mode === 'watch')}`;
    } else if (can('start')) h = sel.v === undefined ? '' : bar(cornerAt(S, v, sel.v), S.confirm.start, true);
    else if (can('main') && mode) {
      const any = T.tv.length + T.te.length;
      h = any ? bar(sel.v !== undefined ? cornerAt(S, v, sel.v) : sel.e !== undefined ? edgeAt(S, v, sel.e) : '', S.confirm[mode], !v.free, S.pick[mode]) : `<p class="fh-hint">${S.noSpot[mode]}</p>`;
    }
    $('act').innerHTML = h;
  }
  const bar = (what, label, back, hint = '') => `<p class="fh-hint" aria-live="polite">${what ? `<b>${esc(what)}</b>${chosen() ? ` · ${S.confirmHint}` : ''}` : hint}</p>
    <div class="fh-row"><button type="button" class="fh-btn go grow" data-a="ok" ${chosen() ? '' : 'disabled'}>${label}</button>${back ? `<button type="button" class="fh-btn" data-a="cancel">${S.cancel}</button>` : ''}</div>`;

  /** Your action cards, grouped, with a play button each. */
  function renderCards() {
    const v = V(), i = you(), p = me(), box = $('cards');
    box.hidden = !p || v.phase === 'start' || (v.over && !p.cards.length);
    if (box.hidden) { box.innerHTML = ''; return; }
    const kinds = Object.keys(CARDS).filter(c => p.cards.some(x => x.c === c)), n = sizeOf(picks);
    const row = c => {
      const all = p.cards.filter(x => x.c === c), ok = playable(v, i, c) && (can('main') || (c === 'watch' && can('roll'))) && !v.free;
      return `<li><span class="fh-cn">${ico(c)}<b>${S.card[c]}${all.length > 1 ? ` ×${all.length}` : ''}</b></span><span class="fh-hint">${S.cardText[c]}${c !== 'mark' && all.every(x => x.t >= v.turns) ? ` <b>(${S.newCard})</b>` : ''}</span>
        ${c === 'mark' ? '' : `<button type="button" class="fh-btn ${mode === c || ask === c ? 'on' : ''}" data-play="${c}" aria-label="${esc(`${S.play}: ${S.card[c]}`)}" ${ok ? '' : 'disabled'}>${S.play}</button>`}</li>`; };
    let more = '';
    if (ask === 'levy' && can('main')) more = `<p class="fh-hint">${S.levyPick}</p><div class="fh-goods">${GOODS.map(g => `<button type="button" class="fh-good" data-levy="${g}">${ico(g)}<span>${S.good[g]}</span></button>`).join('')}</div>`;
    if (ask === 'wreck' && can('main')) more = `<p class="fh-hint">${S.wreckPick}</p><div class="fh-goods">${GOODS.map(g => `<button type="button" class="fh-good ${picks[g] ? 'on' : ''}" data-want="${g}" aria-label="${esc(`${S.good[g]}: ${picks[g] || 0}`)}" ${n >= 2 || (picks[g] || 0) >= v.bank[g] ? 'disabled' : ''}>${ico(g)}<b>${picks[g] || 0}</b><span>${S.good[g]}</span></button>`).join('')}</div>
      <div class="fh-row"><button type="button" class="fh-btn go grow" data-a="wreck" ${n === 2 ? '' : 'disabled'}>${S.wreckOk}</button><button type="button" class="fh-btn" data-a="cancel">${S.cancel}</button></div>`;
    box.innerHTML = `<h2 class="fh-label">${S.cardsH}</h2>${kinds.length ? `<ul class="fh-cards">${kinds.map(row).join('')}</ul>${v.played && can('main') ? `<p class="fh-hint">${S.onePlayed}</p>` : ''}` : `<p class="fh-hint">${S.noCards}</p>`}${more}`;
  }

  /* What just happened, shown on the board: the dice tumble, goods fly from the hexes that pay to whoever gets them, what you
     build with leaves your hand, another player's token flies to what they built, and the gale crosses the island. */
  const tile = g => $('hand').querySelectorAll('.fh-goods>*')[GOODS.indexOf(g)];
  const seatOf = i => el.querySelector(`[data-seat="${i}"] .fh-tok`);
  const onBoard = (x, y, other) => (table && table.on && table.box(X3(x), 2.5, Z3(y))) || other; // on the 3D table things fly to where they stand there
  const hexAt = h => onBoard(HEXES[h].x, HEXES[h].y, $('map').querySelectorAll('.fh-hex')[h]);
  function happened(a, b) {
    const news = b.log.filter(e => e.seq > (a.log[0] ? a.log[0].seq : 0)).reverse(), i = you();
    if (still() || !news.length || news.length > 6) return;
    const give = (g, from, q, delay) => { const to = q === i ? tile(g) : seatOf(q); fly(el, from, to, ico(g), { delay, onLand: () => bump(q === i ? tile(g) : seatOf(q)) }); };
    const hand = (goods, from, to, delay = 0) => GOODS.forEach(g => { for (let k = 0; k < (goods[g] || 0); k++) give(g, from === i ? tile(g) : seatOf(from), to, delay + k * 90); });
    for (const e of news) {
      if (e.k === 'roll') {
        tumble([...$('status').querySelectorAll('.fh-die')], die);
        let k = 0;
        if (e.due) HEXES.forEach((h, x) => { if (b.num[x] !== e.n || b.gale === x) return;
          h.v.forEach(c => { const o = b.corners[c]; if (o && e.due[o[0]][b.land[x]]) for (let z = 0; z < o[1]; z++) give(b.land[x], hexAt(x), o[0], 620 + 80 * k++); }); });
      } else if (e.k === 'start' && e.get) VERTS[e.v].h.forEach((h, k) => { if (b.land[h] !== 'bare') give(b.land[h], hexAt(h), e.p, 400 + k * 90); });
      else if (e.k === 'deal') { hand(e.give, e.p, e.q); hand(e.get, e.q, e.p, 200); }
      else if (e.k === 'gale') {
        const g = $('map').querySelector('.fh-gale');
        if (g && a.gale !== b.gale) g.animate([{ transform: `translate(${X(HEXES[a.gale].x) - X(HEXES[b.gale].x)}px,${Y(HEXES[a.gale].y) - Y(HEXES[b.gale].y)}px)` }, { transform: 'none' }], { duration: 800, easing: 'ease-in-out' });
        if (e.q !== null) { const to = e.p === i ? (e.g ? tile(e.g) : $('hand')) : seatOf(e.p); fly(el, e.q === i ? (e.g ? tile(e.g) : $('hand')) : seatOf(e.q), to, ico(e.g || 'card'), { delay: 750 }); }
      } else if (e.k === 'road' || e.k === 'village' || e.k === 'town') {
        const el3 = $('map').querySelector(e.k === 'road' ? '.fh-road.fresh' : '.fh-home.fresh'); if (!el3) continue; if (table && table.on && e.p !== i) continue; // the piece itself moves there
        const laid = EDGES[b.roads.findIndex((r, k) => r !== null && a.roads[k] === null)], q3 = e.k !== 'road' ? VERTS[e.v] : laid && { x: (VERTS[laid.a].x + VERTS[laid.b].x) / 2, y: (VERTS[laid.a].y + VERTS[laid.b].y) / 2 }, spot = q3 ? onBoard(q3.x, q3.y, el3) : el3;
        if (e.p !== i) fly(el, seatOf(e.p), spot, token(e.p));
        else if (!(e.k === 'road' && a.free)) Object.keys(COST[e.k]).forEach((g, k) => fly(el, tile(g), spot, ico(g), { delay: k * 60, ms: 520 }));
      }
    }
  }

  function renderSheet() {
    const root = $('overlay');
    if (lore === null) { root.innerHTML = ''; return; }
    const [title, tale] = lore === 'p' ? [S.title, S.prologue] : S.stories[lore];
    root.innerHTML = `<div class="fh-overlay" data-s="backdrop"><div class="fh-sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2>
      <div class="lore-box"><p>${esc(tale)}</p></div><div class="fh-row"><button type="button" class="fh-btn" data-s="close">${S.close}</button></div></div></div>`;
  }

  /** A tap on a place: pick it, or play it when it was picked already. */
  function pick(kind, n) {
    if (sel[kind] === n) { const m = chosen(); if (m) { send(m); return; } if (kind === 'v' && can('start')) sel = {}; render(); return; }
    if (kind === 'v') sel = { v: n }; else sel[kind] = n;
    if (kind === 'h') q = null;
    render();
  }
  /** Fingers are bigger than corners: a tap on the map picks the nearest place that can be picked. */
  function nearest(e) {
    const svg = $('map').querySelector('svg'), T = targets(); if (!svg || !(T.tv.length + T.te.length)) return false;
    const box = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; if (!box.width) return false;
    const x = vb.x + (e.clientX - box.left) * vb.width / box.width, y = vb.y + (e.clientY - box.top) * vb.height / box.height;
    let best = null; const look = (k, n, [a, b], pull = 1) => { const d = Math.hypot(a - x, b - y) * pull; if (d <= 34 && (!best || d < best.d)) best = { k, n, d }; };
    T.tv.forEach(n => look('v', n, PT[n])); T.te.forEach(n => look('e', n, MID[n]));
    if (!best) return false;
    pick(best.k, best.n); return true;
  }
  const TAPS = 'button,[data-s],[data-v],[data-e],[data-h],[data-lore]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    if (e.detail > 0 && snap && $('map').contains(e.target) && nearest(e)) return; // a real tap; Enter and Space go by the element
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset;
    if (d.lore !== undefined) { lore = d.lore === 'p' ? 'p' : +d.lore; renderSheet(); const b = $('overlay').querySelector('button'); if (b) b.focus(); return; }
    if (d.s) { if (d.s === 'close' || e.target === t) { lore = null; renderSheet(); } return; }
    if (d.t) { if (busy) return; const x = desk.tap(d); if (x && x.move) send(x.move); else if (x) render(); return; }
    if (d.v !== undefined) { pick('v', +d.v); return; }
    if (d.e !== undefined) { pick('e', +d.e); return; }
    if (d.h !== undefined) { pick('h', +d.h); return; }
    if (d.q !== undefined) { q = +d.q; render(); return; }
    if (d.drop) { picks[d.drop] = (picks[d.drop] || 0) + 1; render(); return; }
    if (d.keepOne) { picks[d.keepOne] = Math.max(0, (picks[d.keepOne] || 0) - 1); render(); return; }
    if (d.want) { picks[d.want] = (picks[d.want] || 0) + 1; render(); return; }
    if (d.levy) { send({ k: 'play', c: 'levy', g: d.levy }); return; }
    if (d.build) { if (d.build === 'card') { send({ k: 'buy' }); return; } const same = mode === d.build; reset(); desk.open = null; mode = same ? null : d.build; render(); return; }
    if (d.play) { const c = d.play, same = mode === c || ask === c; reset(); desk.open = null; if (c === 'crew') { send({ k: 'play', c }); return; } if (!same) { if (c === 'watch') mode = c; else ask = c; } render(); return; }
    switch (d.a) {
      case 'roll': case 'end': send({ k: d.a }); return;
      case 'ok': { const m = chosen(); if (m) send(m); return; }
      case 'lose': case 'wreck': { const g = Object.fromEntries(Object.entries(picks).filter(([, n]) => n)); send(d.a === 'lose' ? { k: 'lose', g } : { k: 'play', c: 'wreck', get: g }); return; }
      case 'cancel': reset(); render(); return;
      case 'trade': { const open = desk.open === 'make'; reset(); desk.open = open ? null : 'make'; render(); }
    }
  }
  const onKey = e => { if (e.key !== 'Escape') return; if (lore !== null) { lore = null; renderSheet(); } else if (mode || ask || sel.v !== undefined || sel.h !== undefined) { reset(); render(); } };
  el.addEventListener('click', onClick);
  if (ctx.table) table = tableView(el, { pane: '.fh-island', skin: ctx.skin || '', load: () => import('./table.js?v=my93iful'), state: () => { const d = el.querySelector('.fh-map :focus-visible')?.dataset; return onTable && { ...onTable, focus: d ? (d.v !== undefined ? `v${d.v}` : d.e !== undefined ? `e${d.e}` : d.h !== undefined ? `h${d.h}` : '') : '' }; }, tap: k => pick(k[0], +k.slice(1)) });
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    update(s) {
      const a = snap && snap.view, b = s.view, moved = !a || !b || a.turns !== b.turns || a.phase !== b.phase || a.over !== b.over;
      snap = s; busy = false; if (moved || !onMove()) reset();
      if (b && b.free === 0 && a && a.free) mode = null;
      render();
      if (a && b && b.log[0] && a.log[0] && b.log[0].seq >= a.log[0].seq) happened(a, b);
    },
    error() { busy = false; render(); },
    turn() { // the turn moment (see room.js)
      if (!snap || !snap.view || !onMove()) return null;
      const v = V(), i = you(), p = v.phase;
      if (v.offer && v.turn !== i) return { id: `offer${v.turns}`, text: '', el: $('offer') };
      if (p === 'start') return { id: `start${v.start.length}`, text: S.startYou, el: $('map') };
      if (p === 'lose') return { id: `lose${v.turns}`, text: S.loseYou(v.lose[i]), el: $('hand') };
      if (p === 'gale') return { id: `gale${v.turns}`, text: S.galeYou, el: $('map') };
      return { id: `turn${v.turns}`, text: S.yourTurn, el: $('act') };
    },
    detail: r => S.detail(r.villages, r.towns, r.marks, r.road, r.guard), // one line under each name in the results panel
    note: () => S.note(V().win),
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    destroy() { if (table) table.destroy(); unkeys(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('fh'); },
  };
}

/** Sound for a new log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'roll': return ['deal'];
    case 'road': return ['timber'];
    case 'village': return ['work'];
    case 'town': return ['forge'];
    case 'gale': return ['gust'];
    case 'buy': case 'play': return ['card'];
    case 'bank': case 'deal': return ['buy'];
    case 'offer': return ['seal'];
    case 'longest': case 'guard': return ['score'];
  }
  return null;
}
