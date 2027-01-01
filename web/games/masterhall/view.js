// Masterhall board for the Open Seat Games website. Draws the server's view and sends moves; the server decides
// what is legal. A turn: pick one of your workers, then a workshop (and a commission, to take or deliver one).
// After a job at the top skill, pick the hall your new master joins.
import { panes } from '../panes.js?v=myctotmw';
import {
  SHOPS, SHOP_NAME, HALLS, HALL_NAME, GOODS, TOP, SEATS, SQUEEZE, HIRE_COST, UNFINISHED, COINS_PER, ORDER_LIMIT, MAX_WORKERS, MIN_WORKERS, START_WORKERS, NO_SEAT,
  STORES_MORE, SCHOOL_START, PURSE_COINS, MAKERS_FREE, PATRON_POINTS, BONUS_MAX, STORES_PER, SCHOOL_PER, PURSE_PER, MAKERS_PER, PATRONS_PER,
  ORDERS, ORDER_NAME, kindOf, order, placesAt, seatsIn, idle, yieldOf, hireCost, entry, missing, blocked, hasHall, bonusEach, total,
} from './engine.js?v=myctotmw';
import { PROLOGUE, SHOP_LORE, HALL_LORE, ORDER_LORE, WORKERS } from './lore.js?v=myctotmw';
import { DESI } from './desi.js?v=myctotmw';
import { BANGLA } from './bangla.js?v=myctotmw';
import { swapper, wantsEnglish } from '../reword.js?v=myctotmw';
import { keyboard } from '../keys.js?v=myctotmw';
import { sceneDefs, traveller } from '../scenery.js?v=myctotmw';
import { SHAPES, CRAFT, landSVG, workersSVG, spot, walk } from './map.js?v=myctotmw';
import { mover, turnOf } from '../moves.js?v=myctotmw';

const s1 = n => (n === 1 ? '' : 's');
const pc = n => `${n} piece${s1(n)}`, cn = n => `${n} coin${s1(n)}`;

/** Every word on the board. Desi Tadka (Ustad) lives in desi.js, Bangla (কুমারটুলি) in bangla.js, with the same keys;
 *  the rules never change. */
const CLASSIC = {
  title: 'Masterhall', shop: SHOP_NAME, hall: HALL_NAME, ord: ORDER_NAME, worker: WORKERS,
  good: { clay: 'clay', wood: 'timber', pig: 'pigment', p: 'pieces' },
  goods: (k, n) => (k === 'p' ? pc(n) : `${n} ${CLASSIC.good[k]}`),
  round: (r, n) => `Round ${r} of ${n}`, lastRound: 'Last round', overH: 'The guild year is over',
  shopsH: 'The workshops', shopsTip: '· pick a worker, then a workshop', houseH: 'Your house', boardH: n => `Commissions · ${n} more to come`, hallsH: 'The five halls',
  tapTip: '· tap one for its story', playersH: 'Craft houses', logH: 'Town news', mineH: 'Your open commissions', workersH: 'Your workers',
  yourTurn: 'Your turn', pickWorker: 'Pick a worker, then send them to a workshop.', sendWho: (name, sk) => `${name} (skill ${sk}) is ready. Tap a workshop.`,
  lastJob: name => `This is ${name}'s last job before they retire.`,
  retireNow: 'A new master!', retireHint: name => `${name} has done four jobs' worth of learning. Choose a hall for them.`, retireBtn: 'Choose a hall',
  theirTurn: name => `${name}'s turn`, thinking: name => `${name} is thinking…`, theirRetire: name => `${name} is choosing a hall for a new master.`,
  waitHint: 'Their move shows as soon as they make it.', offlineHint: 'They seem to be offline. The game waits for them.', watching: 'You are watching this game.', sending: 'Sending your move…',
  restBtn: 'Rest the others this round', restHint: 'They stay home and keep their skill.',
  skill: n => `skill ${n}`, atWork: 'at work', starts: 'starts next round', retires: 'last job', resting: 'resting',
  noOrders: 'None yet. Take one at the Order Desk.', noneLeft: 'No commissions left.',
  // what a workshop gives the chosen worker
  gives: (shop, n) => ({ clay: `+${n} clay`, wood: `+${n} timber`, pig: `+${n} pigment`, craft: `make ${n}`, take: n ? `take one, +${cn(n)}` : 'take one', deliver: `points +${n}`, market: `+${cn(n)}`, hire: `hire for ${n}` })[shop],
  givesAny: { clay: 'clay', wood: 'timber', pig: 'pigment', craft: '1 clay + 1 timber each', take: 'take a commission', deliver: 'finish a commission', market: 'coins', hire: 'a new apprentice' },
  squeeze: n => `squeeze in: ${cn(n)}`, full: 'full', notNow: 'not now', always: 'always open', places: n => `${n} place${s1(n)}`,
  points: 'points', pts: n => `${n} pts`, needs: 'Needs', minSkill: n => `skill ${n}+`, ready: 'ready to deliver', missing: list => `Still needs ${list}.`, coins: 'coins', and: 'and',
  power: {
    stores: `Clay, timber and pigment jobs give ${STORES_MORE} more.`, school: `New apprentices start at skill ${SCHOOL_START}.`, purse: `${PURSE_COINS} coins at the start of every round.`,
    makers: `Each crafting job makes ${pc(MAKERS_FREE)} more, for nothing.`, patrons: `Each commission you deliver gives ${PATRON_POINTS} point more.`,
  },
  bonus: {
    stores: `1 point for every ${STORES_PER} goods left`, school: `${SCHOOL_PER} point for each of your masters`, purse: `1 point for every ${PURSE_PER} coins left`,
    makers: `1 point for every ${MAKERS_PER} pieces you delivered`, patrons: `${PATRONS_PER} point for each commission you delivered`,
  },
  atEnd: 'At the end:', perMaster: `for each of your masters here, ${BONUS_MAX} at most`, seatGives: n => `Next seat: ${n} points`, hallFull: 'No seats left', seatBtn: n => `Take a seat: ${n} points`,
  nowWorth: n => `That would be ${n} for you now.`, youHave: 'You have this power.', hallShort: { stores: '+1 when gathering', school: 'start at skill 2', purse: '+2 coins a round', makers: '+1 piece', patrons: '+1 a delivery' },
  chooseHall: name => `A hall for ${name}`, chooseHallHint: `Each seat gives points now, a power for the rest of the game, and a bonus at the end (${BONUS_MAX} at most). The power counts once; the points and the bonus count for every master.`,
  chooseTake: 'Take which commission?', chooseDeliver: 'Deliver which commission?', takeBtn: name => `Take it with ${name}`, deliverBtn: (name, n) => `Deliver with ${name}: ${n} points`,
  orderRule: (n, sk) => `${n} points${sk > 1 ? `, and only a worker of skill ${sk} or more can deliver it` : ''}. The worker's own skill is added to the points. Still open at the end: minus ${UNFINISHED}.`,
  shopRule: {
    clay: 'Gives clay: the worker\'s skill plus 1.', wood: 'Gives timber: the worker\'s skill plus 1.', pig: 'Gives pigment: the worker\'s skill plus 1.',
    craft: 'Turns 1 clay and 1 timber into a piece, up to as many pieces as the worker\'s skill.', take: `Take one commission from the board (${ORDER_LIMIT} open at most). Skill 2, 3 and 4 also bring 1, 2 and 3 coins in advance.`,
    deliver: 'Hand over a finished commission for its points, plus the worker\'s skill.', market: 'Gives coins: the worker\'s skill plus 1. Never full.', hire: `Hire an apprentice for ${HIRE_COST} coins less the worker's skill. They start next round. A house has room for ${MAX_WORKERS}.`,
  },
  close: 'Close', notYet: 'Look at the board first', you: 'You', bot: 'Bot', offline: 'Offline',
  masters: n => `${n} master${s1(n)}`, delivered: n => `${n} delivered`, openN: n => `${n} open`, points2: n => `${n} points so far`,
  // screen-reader labels
  workerLabel: (name, sk, state) => `${name}, skill ${sk}${state ? `, ${state}` : ''}`, chosen: 'chosen',
  shopLabel: (name, gives, here, note) => `${name}: ${gives}.${here ? ` Inside: ${here}.` : ' Empty.'}${note ? ` ${note}` : ''}`, insideOne: (house, sk) => `${house}, skill ${sk}`,
  about: name => `About ${name}`, orderLabel: (name, need, sk, pts, note) => `${name}: needs ${need}${sk > 1 ? `, skill ${sk}` : ''}. ${pts} points.${note ? ` ${note}.` : ''}`,
  hallLabel: (name, power, who, next) => `${name}. ${power}${who ? ` Seated: ${who}.` : ''} ${next}.`, stockLabel: list => `You have ${list}`, houseLabel: (name, list) => `${name} has ${list}`,
  // the log
  log: {
    start: name => `The guild year opens. ${name} goes first.`, round: (r, name) => `Round ${r}. ${name} goes first.`, rest: name => `${name} rested the others.`,
    gather: (name, w, shop, n, good) => `${name} sent ${w} to the ${shop}: ${n} ${good}.`, craft: (name, w, n) => `${name}'s ${w} made ${pc(n)}.`, market: (name, w, n) => `${name}'s ${w} earned ${cn(n)}.`,
    take: (name, w, o) => `${name}'s ${w} took ${o}.`, deliver: (name, w, o, n) => `${name}'s ${w} delivered ${o}: ${n} points.`, hire: (name, nw, n) => `${name} hired ${nw} for ${cn(n)}.`,
    fee: (n, to) => ` Squeezed in, ${cn(n)} to ${to}.`, feeBank: n => ` Squeezed in for ${cn(n)}.`,
    retire: (name, w, hall, n) => `${name}'s ${w} is a master now, in the ${hall}: ${n} points.`, noSeat: (name, w, n) => `${name}'s ${w} retired. Every hall is full: ${n} point.`, over: name => `The guild year is over. ${name} wins.`,
  },
  note: 'Commissions, seats, hall bonuses and coins, all counted.', detail: (o, m) => `${o} commission${s1(o)} · ${m} master${s1(m)}`,
  prologue: PROLOGUE, shopLore: SHOP_LORE, hallLore: HALL_LORE, ordLore: ORDER_LORE,
};
export const skinOf = skin => (skin === 'desi' ? DESI : skin === 'bangla' ? BANGLA : CLASSIC);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = g => `<svg class="ico" aria-hidden="true"><use href="#mh-i-${g}"/></svg>`;

/** Icon sprite; also used by the How to play pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="mh-i-clay" viewBox="0 0 24 24"><path d="M4 18c-1.6-3 .2-6 3-6.6C7.4 8 10 6 13 6.6c2.6-1.2 5.4.4 5.8 3.2 2.4 1 3.2 4.8 1.6 8.2z"/><path d="M2 20h20v2H2z" opacity=".5"/></symbol>
  <symbol id="mh-i-wood" viewBox="0 0 24 24"><path d="M6 4h13a3 3 0 0 1 0 6H6z" opacity=".7"/><circle cx="6" cy="7" r="3"/><path d="M5 13h13a3.5 3.5 0 0 1 0 7H5z"/><circle cx="5.5" cy="16.5" r="3.5"/><circle cx="5.5" cy="16.5" r="1.5" style="fill:var(--mh-cut,#fff)"/></symbol>
  <symbol id="mh-i-pig" viewBox="0 0 24 24"><path d="M4 10h13v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/><path d="M4 10c1-2 12-2 13 0-1 1.6-12 1.6-13 0z" opacity=".6"/><path d="m14 9 6-7 2 1.6-5.6 6.8z"/></symbol>
  <symbol id="mh-i-p" viewBox="0 0 24 24"><path d="M10.5 3.5a1.5 1.5 0 1 1 3 0V5c3 .8 4.5 3.4 4.5 7 0 2.6.8 4 2 5H4c1.2-1 2-2.4 2-5 0-3.6 1.5-6.2 4.5-7z"/><path d="M9.5 18.5h5a2.5 2.5 0 0 1-5 0z"/></symbol>
  <symbol id="mh-i-doll" viewBox="0 0 24 24"><circle cx="12" cy="6" r="3.6"/><path d="M8 3.5 12 .8l4 2.7z"/><path d="M12 10c4 0 5.5 2.6 6.5 11h-13C6.5 12.6 8 10 12 10z"/><path d="M7.5 21h9v2h-9z" opacity=".6"/></symbol>
  <symbol id="mh-i-craft" viewBox="0 0 24 24"><path d="M3 5h9l3 2.5L12 10H3z"/><path d="m11 9 9.5 9.5-2 2L9 11z" opacity=".75"/><path d="M2 21h11v2H2z" opacity=".5"/></symbol>
  <symbol id="mh-i-take" viewBox="0 0 24 24"><path d="M6 2h11v17a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-1h2z"/><path d="M8.5 6.5h6M8.5 10h6M8.5 13.5h4" style="stroke:var(--mh-cut,#fff)" stroke-width="1.5"/></symbol>
  <symbol id="mh-i-deliver" viewBox="0 0 24 24"><path d="M2 5h12v10H2z"/><path d="M15 8h4l3 4v3h-7z" opacity=".75"/><circle cx="6.5" cy="17.5" r="2.7"/><circle cx="17.5" cy="17.5" r="2.7"/></symbol>
  <symbol id="mh-i-market" viewBox="0 0 24 24"><path d="M3 3h18l1.5 6h-21z"/><path d="M4 10.5h16V13H4zM5 13h2v8H5zM17 13h2v8h-2z" opacity=".7"/><path d="M4 19h16v2H4z"/></symbol>
  <symbol id="mh-i-hire" viewBox="0 0 24 24"><circle cx="9" cy="7" r="4"/><path d="M1.5 21c0-5 3-8 7.5-8s7.5 3 7.5 8z"/><path d="M19 8v8M15 12h8" stroke="currentColor" stroke-width="2.2"/></symbol>
  <symbol id="mh-i-coin" viewBox="0 0 24 24"><circle cx="12" cy="13.6" r="9.2" opacity=".5"/><circle cx="12" cy="11" r="9.2"/><circle cx="12" cy="11" r="6.4" fill="none" style="stroke:var(--mh-cut,#fff)" stroke-width="1.3" stroke-dasharray="1.6 1.2"/><path d="M12 7.2 13.3 9.8 16 11 13.3 12.2 12 14.8 10.7 12.2 8 11 10.7 9.800z" style="fill:var(--mh-cut,#fff)"/></symbol>
  <symbol id="mh-i-star" viewBox="0 0 24 24"><path d="m12 2 2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 16.9l-6.1 3.5 1.5-6.8L2.2 9l6.9-.7z"/></symbol>
  <symbol id="mh-i-stores" viewBox="0 0 24 24"><path d="M12 2 2 8v14h20V8z" opacity=".45"/><path d="M6 11h12v3H6zM6 15.5h12v3H6zM6 20h12v2H6z"/></symbol>
  <symbol id="mh-i-school" viewBox="0 0 24 24"><path d="M12 3 1 8l11 5 11-5z"/><path d="M5 11.5V17c2 2.7 12 2.7 14 0v-5.5l-7 3.2z" opacity=".7"/><path d="M21 9v7h1.5V9z"/></symbol>
  <symbol id="mh-i-purse" viewBox="0 0 24 24"><path d="M8 2h8l-2 4h-4z"/><path d="M9.5 7h5c4 2.5 6.5 6 6.5 9.5 0 3.5-3 5.5-9 5.5s-9-2-9-5.5C3 13 5.5 9.5 9.5 7z"/><circle cx="12" cy="15" r="3" style="fill:var(--mh-cut,#fff)" opacity=".85"/></symbol>
  <symbol id="mh-i-makers" viewBox="0 0 24 24"><path d="M2 8h15c1.5 0 4 .5 5 3-3 .5-5 1.5-6 4v2H8v-2c-1-2.5-3-4-6-4z"/><path d="M6 18h12v3H6z" opacity=".7"/></symbol>
  <symbol id="mh-i-patrons" viewBox="0 0 24 24"><path d="M3 18 2 7l5 4 5-7 5 7 5-4-1 11z"/><path d="M3 19.5h18V22H3z" opacity=".7"/></symbol>
</svg>`;

/** A house's round token: its colour and first letter; or a worker's: the colour and the skill. */
const avatar = (name, seat, cls = '') => `<span class="mh-av c${seat} ${cls}" aria-hidden="true">${esc((String(name).trim()[0] || '?').toUpperCase())}</span>`;
const pips = sk => `<span class="mh-pips" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i class="${i <= sk ? 'on' : ''}"></i>`).join('')}</span>`;
export const nameIndex = (nm, seat, id) => (nm + seat * 9 + id) % 36;

const RULES = `<details class="rules"><summary>How to play Masterhall</summary><ul>
  <li><b>Goal:</b> the most points after 8 rounds (5 in a quick game). Points come from commissions, seats in the five halls, and what your masters' halls pay at the end.</li>
  <li><b>Your turn:</b> send one worker to a workshop. Turns go round until every worker has worked. You start with ${START_WORKERS} apprentices at skill 1 and a few coins; later seats may get a little more, to make up for going later.</li>
  <li><b>Skill:</b> a job gives more the higher the worker's skill, and every job raises that worker's skill by 1.</li>
  <li><b>Retiring:</b> after a job at skill ${TOP}, a worker retires as a master. Choose one of five halls: a seat gives points (${SEATS.join(', ')}: the earlier the better), a power for the rest of the game, and a bonus at the end. A hall has as many seats as there are players. If every hall is full, a master gives ${NO_SEAT} point.</li>
  <li><b>Full workshops:</b> the gathering workshops, the Long Bench and the Order Desk have 1 place with 2 players, 2 places with 3 or 4. When one is full, a worker more skilled than everyone inside can squeeze in for ${cn(SQUEEZE)}, paid to the last player who went there. The other workshops are never full.</li>
  <li><b>Commissions:</b> take one at the Order Desk, gather and craft what it needs (1 clay and 1 timber make a piece), then deliver it for its points plus the worker's skill. Some need a skilled worker.</li>
  <li><b>Hiring:</b> ${HIRE_COST} coins less the skill of the worker you send. If you have fewer than ${MIN_WORKERS} workers when a round starts, new apprentices join you for free.</li>
  <li><b>At the end:</b> each master scores their hall's bonus (${BONUS_MAX} at most), every ${COINS_PER} coins give 1 point, and each open commission costs ${UNFINISHED}. A tie goes to more commissions delivered, then more coins.</li></ul></details>`;

export function mount(el, ctx) {
  el.classList.add('mh'); if (ctx.skin) el.classList.add(ctx.skin);
  // Bangla: the Bengali board, unless this player chose English (then the classic board in the Bangla colours)
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null;
  const S = LOOK || CLASSIC, say = LOOK ? swapper(LOOK) : t => t, PIECE = ctx.skin === 'bangla' ? 'doll' : 'p';
  const land = ctx.skin === 'desi' || ctx.skin === 'bangla' ? ctx.skin : 'classic';
  el.innerHTML = `${ICONS}<div class="mh-board">
    <div class="mh-left">
      <section class="mh-pane" data-r="status"></section>
      <section class="mh-pane" data-r="house"></section>
      <section class="mh-pane"><h2 class="mh-label"><span>${S.shopsH}</span><span class="lore-tip"> ${S.shopsTip}</span></h2><div class="mh-mapbox"><div class="mh-map">${sceneDefs(CRAFT)}${landSVG('wide', land)}${landSVG('tall', land)}<div data-r="shops"></div></div></div></section>
      <section class="mh-pane"><h2 class="mh-label"><span data-r="boardlabel"></span></h2><div class="mh-orders" data-r="board"></div></section>
      <section class="mh-pane"><h2 class="mh-label"><span>${S.hallsH}</span><span class="lore-tip"> ${S.tapTip}</span></h2><div class="mh-halls" data-r="halls"></div></section>
      ${S.rules || RULES}
    </div>
    <div class="mh-right">
      <section class="mh-pane"><h2 class="mh-label">${S.playersH}</h2><div data-r="players"></div></section>
      <section class="mh-pane"><h2 class="mh-label">${S.logH}</h2><ol class="mh-log" data-r="log"></ol></section>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  const sites = SHOPS.map((_, i) => Object.entries(SHAPES).map(([k, m]) => `--${k}x:${(m.at[i][0] / m.W * 100).toFixed(2)}%;--${k}y:${((m.at[i][1] + 10) / m.H * 100).toFixed(2)}%`).join(';'));
  let out = {}; // the workers at each workshop, as they stand on the map
  const errand = traveller({ // a worker walks from the square to the workshop
    find: key => Object.keys(SHAPES).map(k => [el.querySelector(`.mh-ground.top.${k} [data-man="${key}"]`), k]),
    route: (k, a, b, key) => { const here = out[SHOPS[b]]; if (!here) return [[0, 0]]; const [x, y] = spot(k, b, here.findIndex(w => w.key === key), here.length); return walk(k, b, [x, y]).map(p => [p[0] - x, p[1] - y]); },
  });
  let snap = null, busy = false, sel = null, sheet = null, back = null, asked = 0;

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `${S.playersH} ${i + 1}`);
  const you = () => (R().you >= 0 ? R().you : -1);
  const mine = () => { const v = V(); return !!v && !v.over && v.turn === you(); };
  const canAct = () => mine() && !busy;
  const canSend = () => canAct() && !V().retiring;
  const me = () => (you() >= 0 ? V().players[you()] : null);
  const send = move => { busy = true; sheet = null; sel = null; ctx.send(move); render(); };
  const workerName = (seat, id) => S.worker[nameIndex(V().nm || 0, seat, id)];
  const chosen = () => (canSend() ? idle(me()).find(w => w.id === sel) : null) || null;
  const list = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${S.and} ${xs[xs.length - 1]}`);
  const needList = need => Object.keys(need).filter(k => need[k]).map(k => S.goods(k, need[k]));
  const gico = k => ico(k === 'p' ? PIECE : k);

  const need = (o, p) => ['p', ...GOODS].filter(k => o.need[k]).map(k => {
    const have = p ? (k === 'p' ? p.pieces : p[k]) : 0, ok = p && have >= o.need[k];
    return `<span class="mh-need g-${k}${ok ? ' ok' : ''}">${gico(k)}<b>${o.need[k]}</b></span>`;
  }).join('');
  function orderCard(c, where, i) {
    const o = order(c), k = kindOf(c), p = me(), miss = p && missing(p, o.need), note = where === 'mine' && p ? (miss ? '' : S.ready) : '';
    return `<button type="button" class="mh-order ${where} ${note ? 'ready' : ''}" data-order="${esc(c)}" data-where="${where}" aria-label="${esc(S.orderLabel(S.ord[k], list(needList(o.need)), o.skill, o.points, note))}">
      <span class="mh-on">${esc(S.ord[k])}</span><b class="mh-op">${o.points}</b>
      <span class="mh-needs">${need(o, where === 'mine' ? p : null)}${o.skill > 1 ? `<span class="mh-min">${esc(S.minSkill(o.skill))}</span>` : ''}</span>
      ${note ? `<span class="mh-ready">${esc(note)}</span>` : ''}</button>`;
  }
  const stock = p => [['clay', p.clay], ['wood', p.wood], ['pig', p.pig], ['p', p.pieces]];
  const stockHTML = p => `${stock(p).map(([k, n]) => `<span class="mh-g g-${k}" title="${esc(S.good[k])}">${gico(k)}<b>${n}</b></span>`).join('')}<span class="mh-g g-coin" title="${esc(S.coins)}">${ico('coin')}<b>${p.coins}</b></span>`;
  const stockWords = p => list([...stock(p).map(([k, n]) => S.goods(k, n)), S.coinsN ? S.coinsN(p.coins) : cn(p.coins)]);

  function logText(e) {
    const b = i => `<b>${esc(nameOf(i))}</b>`, L = S.log, w = e.w !== undefined ? esc(workerName(e.p, e.w)) : '';
    switch (e.k) {
      case 'start': return L.start(b(e.p));
      case 'round': return L.round(e.r, b(e.p));
      case 'rest': return L.rest(b(e.p));
      case 'over': return L.over(b(e.p));
      case 'retire': return e.h ? L.retire(b(e.p), w, esc(S.hall[e.h]), e.n) : L.noSeat(b(e.p), w, e.n);
      case 'work': {
        const o = e.c ? esc(S.ord[kindOf(e.c)]) : '';
        const t = GOODS.includes(e.s) ? L.gather(b(e.p), w, esc(S.shop[e.s]), e.n, S.good[e.s]) : e.s === 'craft' ? L.craft(b(e.p), w, e.n) : e.s === 'market' ? L.market(b(e.p), w, e.n)
          : e.s === 'take' ? L.take(b(e.p), w, o) : e.s === 'deliver' ? L.deliver(b(e.p), w, o, e.n) : L.hire(b(e.p), esc(workerName(e.p, e.nw)), e.n);
        return t + (e.fee ? (e.to === e.p ? L.feeBank(e.fee) : L.fee(e.fee, b(e.to))) : '');
      }
    }
    return '';
  }
  /** What a workshop gives this worker, in words. */
  function givesText(p, shop, sk) {
    if (shop === 'hire') return S.gives('hire', hireCost(sk));
    if (shop === 'craft') { const n = yieldOf(p, 'craft', sk) + (hasHall(p, 'makers') ? MAKERS_FREE : 0); return n ? S.gives('craft', n) : S.givesAny.craft; }
    return S.gives(shop, yieldOf(p, shop, sk));
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), meI = you(), p = me();
    if (canSend()) { const w = idle(p); if (!w.some(x => x.id === sel)) sel = w.length ? w[0].id : null; } else if (!busy) sel = null;
    const w = chosen(), rw = v.retiring ? workerName(v.turn, v.retiring.w) : '';

    // status
    let status, hint;
    const seatOn = room.seats[v.turn] || {};
    if (v.over) { status = S.overH; hint = ''; }
    else if (busy) { status = S.sending; hint = ''; }
    else if (mine() && v.retiring) { status = S.retireNow; hint = S.retireHint(esc(rw)); }
    else if (mine()) { status = S.yourTurn; hint = w ? (w.sk >= TOP ? S.lastJob(esc(workerName(meI, w.id))) : S.sendWho(esc(workerName(meI, w.id)), w.sk)) : S.pickWorker; }
    else { status = (seatOn.bot ? S.thinking : S.theirTurn)(esc(nameOf(v.turn))); hint = v.retiring ? S.theirRetire(esc(nameOf(v.turn))) : meI < 0 ? S.watching : !seatOn.bot && seatOn.connected === false ? S.offlineHint : S.waitHint; }
    const r = Math.min(v.round, v.rounds - 1) + 1, idles = canSend() ? idle(p) : [];
    $('status').innerHTML = `<h2 class="mh-label"><button type="button" class="lore-btn" data-a="story">${v.over ? S.title : r === v.rounds ? S.lastRound : S.round(r, v.rounds)}</button></h2>
      <p class="mh-status">${status}</p>${hint ? `<p class="mh-hint">${hint}</p>` : ''}
      ${canAct() && v.retiring ? `<div class="mh-actrow"><button type="button" class="mh-btn primary" data-a="halls">${S.retireBtn}</button></div>` : ''}`;

    // your house: workers, goods, open commissions
    $('house').hidden = !p;
    if (p) {
      const pts = v.over ? p.final : total(p);
      $('house').innerHTML = `<h2 class="mh-label"><span>${S.houseH}</span><span class="mh-mypts" title="${esc(S.points2(pts))}">${ico('star')}${pts}</span></h2>
        <div class="mh-workers">${p.workers.map(x => {
          const free = !p.out && x.at === null && !x.new, on = free && canSend() && x.id === sel;
          const state = x.at !== null ? S.shop[x.at] : x.new ? S.starts : p.out ? S.resting : x.sk >= TOP ? S.retires : '';
          return `<button type="button" class="mh-worker ${on ? 'on' : ''} ${free ? '' : 'busy'} ${x.sk >= TOP && free ? 'top' : ''}" data-w="${x.id}" ${free && canSend() ? '' : 'disabled'} aria-pressed="${on}"
            aria-label="${esc(S.workerLabel(workerName(meI, x.id), x.sk, [state, on ? S.chosen : ''].filter(Boolean).join(', ')))}">
            <span class="mh-wn">${esc(workerName(meI, x.id))}</span><span class="mh-wsk">${pips(x.sk)}<b>${x.sk}</b></span>${state ? `<span class="mh-wst">${esc(state)}</span>` : ''}</button>`;
        }).join('')}</div>
        <div class="mh-stock" role="img" aria-label="${esc(S.stockLabel(stockWords(p)))}">${stockHTML(p)}</div>
        ${v.over && !p.orders.length ? '' : `<h3 class="mh-sub">${S.mineH} · ${p.orders.length}/${ORDER_LIMIT}</h3>
        <div class="mh-orders">${p.orders.map(c => orderCard(c, 'mine')).join('') || `<p class="mh-hint">${S.noOrders}</p>`}</div>`}
        ${idles.length ? `<div class="mh-actrow"><button type="button" class="mh-btn" data-a="rest">${S.restBtn}</button><span class="mh-hint">${S.restHint}</span></div>` : ''}`;
    }

    // the workshops
    out = Object.fromEntries(SHOPS.map(k => [k, v.shops[k].map(x => ({ key: `${x.p}-${x.w}`, p: x.p }))]));
    const names = v.players.map((_, i) => esc(nameOf(i)));
    $('shops').innerHTML = Object.keys(SHAPES).map(k => workersSVG(k, out, names)).join('') + SHOPS.map((k, n) => {
      const here = v.shops[k], cap = placesAt(v, k), fee = w ? entry(v, k, w.sk) : 0;
      const err = w ? blocked(v, meI, w, k) : null, ok = !!w && !err;
      const gives = w ? givesText(p, k, w.sk) : S.givesAny[k];
      const note = w ? (fee === null ? S.full : err ? S.notNow : fee ? S.squeeze(fee) : '') : here.length >= cap ? S.full : '';
      const spots = [...here.map(x => `<span class="mh-tok c${x.p}">${x.sk}</span>`), ...Array(cap === Infinity ? 0 : Math.max(0, cap - here.length)).fill('<span class="mh-tok free"></span>')].join('');
      return `<div class="mh-shop k-${k} ${ok ? 'can' : ''} ${w && !ok ? 'no' : ''}" style="${sites[n]}">
        <button type="button" class="mh-go" data-shop="${k}" aria-label="${esc(S.shopLabel(S.shop[k], gives, here.map(x => S.insideOne(nameOf(x.p), x.sk)).join('; '), note ? `${note[0].toUpperCase()}${note.slice(1)}.` : ''))}">
          <span class="mh-si">${ico(k)}</span><span class="mh-sn">${esc(S.shop[k])}</span>
          <span class="mh-sg">${esc(gives)}</span>
          <span class="mh-spots" aria-hidden="true">${spots || (cap === Infinity ? `<span class="mh-open">${S.always}</span>` : '')}</span>
          ${note ? `<span class="mh-snote">${esc(note)}</span>` : ''}</button>
        <button type="button" class="mh-info" data-about="${k}" aria-label="${esc(S.about(S.shop[k]))}">i</button></div>`;
    }).join('');
    errand({ ...Object.fromEntries(v.players.flatMap((q, i) => q.workers.map(x => [`${i}-${x.id}`, -1]))), ...Object.fromEntries(SHOPS.flatMap((k, n) => out[k].map(x => [x.key, n]))) });

    // the commission board
    $('boardlabel').textContent = S.boardH(v.deckCount);
    $('board').innerHTML = v.display.map(c => orderCard(c, 'board')).join('') || `<p class="mh-hint">${S.noneLeft}</p>`;

    // the halls
    $('halls').innerHTML = HALLS.map(h => {
      const ss = v.halls[h], n = seatsIn(v), open = ss.length < n, yours = p && hasHall(p, h);
      return `<button type="button" class="mh-hall ${yours ? 'mine' : ''} ${open ? '' : 'full'} ${canAct() && v.retiring && open ? 'pick' : ''}" data-hall="${h}" aria-label="${esc(S.hallLabel(S.hall[h], S.power[h], ss.map(x => nameOf(x.p)).join(', '), open ? S.seatGives(SEATS[ss.length]) : S.hallFull))}">
        <span class="mh-hh"><span class="mh-hi">${ico(h)}</span><span class="mh-hn">${esc(S.hall[h])}</span></span><span class="mh-hp">${esc(S.hallShort[h])}</span>
        <span class="mh-seats" aria-hidden="true">${Array.from({ length: n }, (_, i) => (ss[i] ? avatar(nameOf(ss[i].p), ss[i].p, 'sm') : `<span class="mh-seat ${i === ss.length ? 'next' : ''}">${SEATS[i]}</span>`)).join('')}</span></button>`;
    }).join('');

    // the craft houses
    $('players').innerHTML = v.players.map((q, i) => {
      const seat = room.seats[i] || {}, on = i === v.turn && !v.over;
      return `<div data-seat="${i}" class="mh-pl c${i} ${on ? 'cur' : ''}"><div class="mh-plh">${avatar(nameOf(i), i)}<span class="mh-pln">${esc(nameOf(i))}</span>${i === meI ? `<span class="mh-tag">${S.you}</span>` : ''}${seat.bot ? `<span class="mh-tag">${S.bot}</span>` : ''}${!seat.bot && seat.connected === false ? `<span class="mh-tag">${S.offline}</span>` : ''}
        <span class="mh-plp">${ico('star')}${v.over ? q.final : total(q)}</span></div>
        <div class="mh-stock sm" role="img" aria-label="${esc(S.houseLabel(nameOf(i), stockWords(q)))}">${stockHTML(q)}</div>
        <div class="mh-plw">${q.workers.map(x => `<span class="mh-tok c${i} ${x.at !== null || x.new || q.out ? 'done' : ''}" title="${esc(S.workerLabel(workerName(i, x.id), x.sk, ''))}">${x.sk}</span>`).join('')}
          ${q.masters.length ? `<span class="mh-plm">${q.masters.map(m => (m.h ? `<span title="${esc(S.hall[m.h])}">${ico(m.h)}</span>` : '')).join('')}</span>` : ''}</div>
        <div class="mh-plf"><span>${S.delivered(q.done.length)}</span>${q.orders.length ? `<span>${S.openN(q.orders.length)}: ${q.orders.map(c => esc(S.ord[kindOf(c)])).join(', ')}</span>` : ''}</div></div>`;
    }).join('');

    $('log').innerHTML = v.log.slice(0, 16).map(e => `<li>${logText(e)}</li>`).join('');
    // a new master: open the halls once by itself
    if (canAct() && v.retiring && asked !== v.logSeq) { asked = v.logSeq; sheet = { kind: 'retire' }; }
    renderSheet();
  }

  const head = (icon, title) => `<div class="lore-head"><span class="mh-big">${icon}</span><h2>${esc(title)}</h2></div>`;
  const closeBtn = (t = S.close) => `<button type="button" class="mh-btn" data-s="close">${t}</button>`;
  function hallText(h, p, joining) { // joining: the new master would sit here, so the school's bonus counts them too
    const now = p ? Math.min(BONUS_MAX, bonusEach(p, h) + (joining && h === 'school' ? SCHOOL_PER : 0)) : 0;
    return `<p class="mh-power"><b>${esc(S.power[h])}</b></p><p class="lore-rule">${S.atEnd} ${esc(S.bonus[h])}${joining ? '' : ` (${esc(S.perMaster)})`}.${p ? ` ${esc(S.nowWorth(now))}` : ''}</p>`;
  }
  function sheetBody() {
    const v = V(), p = me(), w = chosen();
    if (sheet.kind === 'story') return [S.title, `<h2>${esc(S.title)}</h2><div class="lore-box"><p>${esc(S.prologue)}</p></div><div class="mh-actrow">${closeBtn()}</div>`];
    if (sheet.kind === 'shop') {
      const k = sheet.k, err = w ? blocked(v, you(), w, k) : null;
      return [S.shop[k], `${head(ico(k), S.shop[k])}<div class="lore-box"><p>${esc(S.shopLore[k])}</p></div><p class="lore-rule">${esc(S.shopRule[k])}</p>
        <p class="lore-rule">${placesAt(v, k) === Infinity ? S.always : S.places(placesAt(v, k))}</p>
        ${err ? `<p class="mh-miss">${esc(say(err))}</p>` : ''}<div class="mh-actrow">${w && !err ? `<button type="button" class="mh-btn primary" data-shop="${k}">${esc(workerName(you(), w.id))}: ${esc(givesText(p, k, w.sk))}</button>` : ''}${closeBtn()}</div>`];
    }
    if (sheet.kind === 'hall') {
      const h = sheet.h, ss = v.halls[h];
      if (canAct() && v.retiring) { sheet = { kind: 'retire' }; return sheetBody(); }
      return [S.hall[h], `${head(ico(h), S.hall[h])}<div class="lore-box"><p>${esc(S.hallLore[h])}</p></div>${hallText(h, p)}
        <p class="lore-rule">${ss.length < seatsIn(v) ? S.seatGives(SEATS[ss.length]) : S.hallFull}.${p && hasHall(p, h) ? ` ${S.youHave}` : ''}</p><div class="mh-actrow">${closeBtn()}</div>`];
    }
    if (sheet.kind === 'retire') {
      if (!canAct() || !v.retiring) return null;
      const t = S.chooseHall(workerName(you(), v.retiring.w));
      return [t, `<h2>${esc(t)}</h2><p class="mh-hint">${S.chooseHallHint}</p><div class="mh-pick">${HALLS.map(h => {
        const ss = v.halls[h], open = ss.length < seatsIn(v);
        return `<div class="mh-hpick"><div class="mh-hh"><span class="mh-hi">${ico(h)}</span><b>${esc(S.hall[h])}</b></div>${hallText(h, p, true)}${hasHall(p, h) ? `<p class="mh-ready">${S.youHave}</p>` : ''}
          <button type="button" class="mh-btn primary" data-seatat="${h}" ${open ? '' : 'disabled'}>${open ? S.seatBtn(SEATS[ss.length]) : S.hallFull}</button></div>`;
      }).join('')}</div><div class="mh-actrow">${closeBtn(S.notYet)}</div>`];
    }
    if (sheet.kind === 'choose') {
      if (!w) return null;
      const ids = (sheet.k === 'take' ? v.display : p.orders).filter(c => !blocked(v, you(), w, sheet.k, c)), t = sheet.k === 'take' ? S.chooseTake : S.chooseDeliver;
      if (!ids.length) return null;
      return [t, `<h2>${esc(t)}</h2><div class="mh-orders">${ids.map(c => orderCard(c, sheet.k)).join('')}</div><div class="mh-actrow">${closeBtn()}</div>`];
    }
    if (sheet.kind === 'order') {
      const c = sheet.c, o = order(c), k = kindOf(c), own = !!p && p.orders.includes(c), shop = own ? 'deliver' : 'take';
      if (!own && !v.display.includes(c)) return null;
      const err = w ? blocked(v, you(), w, shop, c) : null, miss = p ? missing(p, o.need) : null;
      const btn = w && !err ? `<button type="button" class="mh-btn primary" data-do="${shop}" data-c="${esc(c)}">${esc(own ? S.deliverBtn(workerName(you(), w.id), o.points + yieldOf(p, 'deliver', w.sk)) : S.takeBtn(workerName(you(), w.id)))}</button>` : '';
      return [S.ord[k], `${head(ico('take'), S.ord[k])}<div class="lore-box"><p>${esc(S.ordLore[k])}</p></div>
        <div class="mh-needs big">${need(o, p)}${o.skill > 1 ? `<span class="mh-min">${esc(S.minSkill(o.skill))}</span>` : ''}</div>
        <p class="lore-rule">${esc(S.orderRule(o.points, o.skill))}</p>${p && miss ? `<p class="mh-hint">${esc(S.missing(list(needList(miss))))}</p>` : ''}
        ${err && !(own && miss) ? `<p class="mh-miss">${esc(say(err))}</p>` : ''}<div class="mh-actrow">${btn}${closeBtn()}</div>`];
    }
    return null;
  }
  function renderSheet() {
    const root = $('overlay'), b = sheet && snap && snap.view ? sheetBody() : null;
    if (!b) { sheet = null; root.innerHTML = ''; return; }
    const had = root.querySelector('.mh-sheet');
    root.innerHTML = `<div class="mh-overlay" data-s="backdrop"><div class="mh-sheet" role="dialog" aria-modal="true" aria-label="${esc(b[0])}" tabindex="-1">${b[1]}</div></div>`;
    if (!had) { const f = root.querySelector('.mh-sheet'); if (f) f.focus(); }
  }
  function closeSheet() { sheet = null; renderSheet(); if (back && back.isConnected) back.focus(); back = null; }
  function openSheet(s, from) { back = from || null; sheet = s; renderSheet(); }
  /** Send the chosen worker to a workshop; to take or deliver, choose the commission first (unless only one fits). */
  function go(shop, from) {
    const w = chosen(), p = me();
    if (!w || blocked(V(), you(), w, shop)) { openSheet({ kind: 'shop', k: shop }, from); return; }
    if (shop === 'take') { openSheet({ kind: 'choose', k: 'take' }, from); return; }
    if (shop === 'deliver') {
      const ids = p.orders.filter(c => !blocked(V(), you(), w, shop, c));
      if (ids.length > 1) { openSheet({ kind: 'choose', k: 'deliver' }, from); return; }
      send({ k: 'work', w: w.id, s: shop, c: ids[0] }); return;
    }
    send({ k: 'work', w: w.id, s: shop });
  }

  // what just happened (the workers walk by themselves, see errand): what the work gave, once they get there
  const moves = mover(el, { you, keep: ['[data-order]', '.mh-worker'], show(e, k, a) {
    const home = k.seat(e.p, '.mh-stock'), me = e.p === you() ? 'me' : '', late = 550;
    if (e.k === 'work') {
      const shop = k.one(`.mh-go[data-shop="${e.s}"]`), n = e.s === 'take' ? a.display.indexOf(e.c) : -1;
      if (e.s === 'deliver') { k.fly(home, shop, k.bit(ico('deliver')), { delay: 200 }); k.float(k.seat(e.p, '.mh-mypts'), `+${e.n}`, { delay: 900, cls: me }); }
      else if (e.s === 'take') { const i = [...el.querySelectorAll('[data-r="house"] [data-order]')].length ? n + a.players[Math.max(0, you())].orders.length : n; k.fly(k.was('[data-order]', i) || shop, home, k.bit(ico('take')), { delay: late }); }
      else if (e.s !== 'hire') k.fly(shop, home, k.bit(ico(e.s === 'market' ? 'coin' : e.s), e.n), { delay: late, onLand: () => k.bump(home) });
      if (e.fee && e.to !== e.p) k.fly(home, k.seat(e.to, '.mh-stock'), k.bit(ico('coin'), e.fee), { delay: late });
    } else if (e.k === 'retire' && e.h) { const to = k.one(`[data-hall="${e.h}"]`); k.fly(k.seat(e.p, '.mh-workers'), to, `<span class="mh-tok c${e.p}">${TOP}</span>`, { ms: 850, onLand: () => k.bump(to) }); k.float(k.seat(e.p, '.mh-mypts'), `+${e.n}`, { delay: 800, cls: me }); }
  } });

  const TAPS = 'button,[data-s]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap || !snap.view) return;
    const d = t.dataset;
    if (d.w !== undefined) { if (canSend()) { sel = +d.w; render(); } return; }
    if (d.shop) { go(d.shop, t); return; }
    if (d.about) { openSheet({ kind: 'shop', k: d.about }, t); return; }
    if (d.seatat) { if (canAct()) send({ k: 'retire', h: d.seatat }); return; }
    if (d.hall) { openSheet({ kind: 'hall', h: d.hall }, t); return; }
    if (d.do) { const w = chosen(); if (w) send({ k: 'work', w: w.id, s: d.do, c: d.c }); return; }
    if (d.order) {
      const w = chosen();
      if ((d.where === 'take' || d.where === 'deliver') && w) { send({ k: 'work', w: w.id, s: d.where, c: d.order }); return; }
      openSheet({ kind: 'order', c: d.order }, t); return;
    }
    if (d.a === 'halls') { openSheet({ kind: 'retire' }, t); return; }
    if (d.a === 'rest') { if (canSend()) send({ k: 'rest' }); return; }
    if (d.a === 'story') { openSheet({ kind: 'story' }, t); return; }
    if (d.s) { if (d.s === 'backdrop' && e.target !== t) return; closeSheet(); }
  }
  function onKey(e) { if (e.key === 'Escape' && sheet) closeSheet(); }
  el.addEventListener('click', onClick);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    update(s) { const was = snap && snap.view; moves.before(); snap = s; busy = false; render(); moves.after(was, s.view); },
    turn: () => turnOf(snap && snap.view && mine(), V().logSeq - (V().retiring ? 1 : 0), S.yourTurn, $('house')), // the turn moment (see room.js)
    error() { busy = false; render(); },
    detail: r => S.detail(r.orders, r.masters), // one line under each name in the results panel
    note: () => S.note,
    word: LOOK ? say : null, // for error pop-ups and suggested moves, which the app draws
    destroy() { unkeys(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('mh'); },
  };
}

/** Sound for a new log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  if (e.k === 'retire') return ['naturalist'];
  if (e.k === 'round') return ['bell'];
  if (e.k === 'over') return ['score'];
  if (e.k === 'rest') return ['card'];
  if (e.k !== 'work') return null;
  return { clay: ['timber'], wood: ['timber'], pig: ['collect', 2], craft: ['forge'], take: ['card'], deliver: ['score'], market: ['sell', 2], hire: ['buy'] }[e.s];
}
