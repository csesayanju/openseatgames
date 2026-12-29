// Pollbury board for the Open Seat Games website. Draws the server's view and sends moves; the server decides what is
// legal. Winning voters is two taps: a district on the map, then how many. Moves and favour cards that need a place or
// a rival ask one question at a time, answered on the map or with the buttons.
import { panes } from '../panes.js?v=my8zxf3m';
import {
  GOODS, STYLES, DISTRICTS, HOLD, HAND, FAVOUR, MOVE_OWN, MOVE_OTHER, CHARM, STEP1, STEP2, QUICK_STEP1, QUICK_STEP2, VOTES, DAYS, QUICK_DAYS,
  step1, step2, skill, free, open, price, covers, brings, favourPrice, majority, movePrice, spare, swapRate, answerGain, tally, sizeOf,
  cardPlays, voterMoves, winMoves, canBuy, growMoves, charmMoves, swapMoves,
} from './engine.js?v=my8zxf3m';
import { QUESTIONS } from './questions.js?v=my8zxf3m';
import { mapSVG, seatMark, ico } from './map.js?v=my8zxf3m';
import { SCENE_DEFS } from '../scenery.js?v=my8zxf3m';
import { PROLOGUE, DISTRICT_LORE } from './lore.js?v=my8zxf3m';
import { DESI } from './desi.js?v=my8zxf3m';
import { BANGLA } from './bangla.js?v=my8zxf3m';
import { swapper, wantsEnglish } from '../reword.js?v=my8zxf3m';
import { keyboard } from '../keys.js?v=my8zxf3m';
import { mover, turnOf } from '../moves.js?v=my8zxf3m';

const s1 = n => (n === 1 ? '' : 's');
const GOOD = { pie: 'Pie', poster: 'Poster', tea: 'Tea', tune: 'Tune' };

/** Every word on the board. Desi Tadka (Mohalla) lives in desi.js, Bangla (পাড়ার ভোট) in bangla.js, with the same keys;
 *  the rules never change. */
const CLASSIC = {
  title: 'Pollbury', about: 'Pollbury · the story', district: DISTRICTS.map(d => d.name), good: GOOD, amount: (n, g) => `${n} ${GOOD[g]}`, plus: ' + ',
  style: { host: 'Host', tinker: 'Tinker', gardener: 'Gardener', clipboard: 'Clipboard', story: 'Storyteller' },
  styleSay: { host: 'There is always room for one more.', tinker: 'Hand me the spanner.', gardener: 'Give it time.', clipboard: 'Let us write that down.', story: 'You will never guess what happened.' },
  skills: {
    host: ['When you win 3 voters at once, a 4th comes along (once a turn).', 'Any win brings one extra voter (once a turn).'],
    tinker: ['Once a turn, swap 1 good for 1 of another kind.', 'That swap brings 2 goods instead of 1.'],
    gardener: ['Moving your own voters is free.', 'Once a turn, 1 free voter in a district where you have 2 or more.'],
    clipboard: ['Every answer brings 1 more of its first good.', 'Nobody can move your voters or win them over.'],
    story: ['Favour cards cost 1 good less.', `Once a turn, pay ${CHARM} goods to win over a rival's voter where you have one.`],
  },
  perk: { pie: '+1 Pie with every answer', poster: '+1 Poster with every answer', tea: '+1 Tea with every answer', tune: '+1 Tune with every answer', least: '+1 of the good you have least of, with every answer', favour: 'Favour cards cost 1 good less', move: 'Move 2 voters a turn instead of 1' },
  favour: { cousins: 'Cousins in Town', market: 'Bumper Hamper', mixup: 'Address Mix-up', gossip: 'Good Gossip', works: 'Road Works', walk: 'Long Dog Walk', photo: 'Front Page Photo' },
  favourText: {
    cousins: 'One voter for you in each of two neighbouring districts.', market: 'Take one of every good.', mixup: "Swap one of your voters with a rival's voter next door.",
    gossip: "Win over a rival's voter in a district where you have one.", works: 'Close a district until your next turn: nobody can do anything there.',
    walk: 'Move up to 2 of your voters from one district to any other.', photo: 'One step more in a style you choose.',
  },
  overH: 'The votes are in', dayH: (d, n) => `Day ${d} of ${n}`, yourTurn: 'Your turn', sending: 'Sending your move…', watching: 'You are watching this game.',
  theirTurn: name => `${name}'s turn`, thinking: name => `${name} is thinking…`, offlineHint: 'They seem to be offline. The game waits for them.', waitHint: 'Their move shows as soon as they make it.',
  asks: 'The town asks', nextAsk: 'Your next question', nextAskHint: 'Only you can see it. Time to think.', theyAsk: name => `The town asks ${name}`,
  gives: 'Gives', stepTo: (st, n) => `${st} ${n}`, unlock: 'new skill!', full: `You can carry ${HOLD} goods. The rest stays behind.`,
  actH: 'What now?', actHint: 'Tap a district to win voters there.', goodsH: n => `Your goods · ${n} of ${HOLD}`,
  swapBtn: 'Swap goods', moveBtn: 'Move a voter', favourBtn: n => (n ? `Buy a favour · ${n}` : 'Take a favour · free'), growBtn: 'Free voter', charmBtn: 'Win over a rival voter', endBtn: 'End turn', cardsH: 'Your favour cards', cardsHint: 'Only you can see these. Play one a turn.',
  playBtn: 'Play it', back: 'Back', close: 'Close', cantPlay: 'You can’t use it right now.',
  askWho: 'Whose voter?', askFrom: 'From which district?', askTo: 'To which district?', askD: 'Which district?', askD2: 'And which one next door?', askMine: 'Your voter in…', askTheirs: 'Their voter in…', askStyle: 'Which style?', yours: 'Yours', paysWith: list => `You pay ${list}.`, isFree: 'Free.', troubled: 'A rival’s voters can only be troubled once between two of their turns.',
  swapH: 'Swap goods', swapGive: n => `Give ${n} of one kind`, swapGet: n => `Get ${n} of another`,
  mapH: 'The town', mapTip: '· tap a district', holdIt: 'holds it', roadWorks: 'Road works',
  dVotes: n => `${n} votes`, dNeed: n => `${n} voters hold it`, dFree: n => `${n} free door${s1(n)}`, dPerk: 'Whoever holds it', dHeld: name => `Decided: ${name} holds it.`, dShut: 'Road works: closed for now.', dWinH: 'Win voters here', dWin: n => `${n} voter${s1(n)}`, dBonus: 'one extra comes along', dNoGoods: 'not enough goods', dNoDoors: 'not enough free doors', dNone: 'Nobody yet', notNow: 'You can win voters here on your turn.', answerFirst: 'Answer your question first.',
  playersH: 'Candidates', votesNow: n => `${n} vote${s1(n)}`, you: 'You', bot: 'Bot', offline: 'Offline', cardsN: n => `${n} favour card${s1(n)}`, calm: 'Left alone until their next turn', stylesBtn: 'Styles and skills', stylesH: 'Styles and their skills', stylesHint: (a, b) => `Every answer is one step in a style. The first skill comes at ${a} step${s1(a)}, the second at ${b}.`, stepsN: n => `${n} step${s1(n)}`, atSteps: n => `${n} step${s1(n)}`, have: 'yours',
  resD: n => `${n} district${s1(n)}`, resL: n => `${n} voter${s1(n)} elsewhere`, logH: 'The Pollbury Post',
  // screen-reader labels
  districtLabel: (name, votes, who, freeN, need, state) => `${name}, ${votes} votes. ${who}. ${freeN} free doors, ${need} voters hold it. ${state}`, whoOne: (name, n) => `${name} ${n}`, stateOpen: 'Open.', stateHeld: name => `Held by ${name}.`, stateShut: 'Closed for road works.',
  answerLabel: (text, st, list) => `${text}. Gives ${list} and a step in ${st}`, goodsLabel: list => `Goods: ${list || 'none'}`, winLabel: (n, name, list) => `Win ${n} voter${s1(n)} in ${name} for ${list}`, stepLabel: list => `Styles: ${list || 'no steps yet'}`,
  // the log
  log: {
    begin: name => `The race for mayor is on. ${name} knocks on the first door.`, day: n => `Day ${n}.`, answer: (name, text, list) => `${name}: “${text}” ${list}.`, nothing: 'No room for more goods', skill: (name, st, n) => `${name} has the ${n === 2 ? 'second' : 'first'} ${st} skill.`,
    win: (name, n, d) => `${name} won ${n} voter${s1(n)} in ${d}.`, swap: (name, a, b) => `${name} swapped ${a} for ${b}.`, move: (name, d, e) => `${name} moved a voter from ${d} to ${e}.`, moveO: (name, o, d, e) => `${name} moved ${o}'s voter from ${d} to ${e}.`,
    favour: name => `${name} took a favour card.`, grow: (name, d) => `A free voter for ${name} in ${d}.`, charm: (name, o, d) => `${name} won over ${o}'s voter in ${d}.`, hold: (name, d, n) => `${name} holds ${d}: ${n} votes!`, over: name => `${name} is the new mayor of Pollbury!`,
    cousins: (name, d, e) => `${name}'s cousins moved in: a voter each in ${d} and ${e}.`, market: name => `${name} opened a bumper hamper: one of every good.`, mixup: (name, o, d, e) => `Address mix-up: ${name}'s voter in ${d} and ${o}'s in ${e} changed places.`,
    gossip: (name, o, d) => `Good gossip: ${o}'s voter in ${d} is ${name}'s now.`, works: (name, d) => `${name} ordered road works in ${d}.`, walk: (name, n, d, e) => `${name} walked ${n} voter${s1(n)} from ${d} to ${e}.`, photo: (name, st) => `${name} made the front page: one step more in ${st}.`,
  },
  note: 'Votes of the districts held, and 1 for every voter elsewhere.', detail: (d, l) => `${d} district${s1(d)} · ${l} voter${s1(l)} elsewhere`,
  prologue: PROLOGUE, lore: DISTRICT_LORE, questions: QUESTIONS.map(q => [q.q, ...q.ways.map(w => w.text)]),
};
export const skinOf = skin => (skin === 'desi' ? DESI : skin === 'bangla' ? BANGLA : CLASSIC);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export { ico, seatMark };
/** Goods as small pictures, one each; the words go in the label of whatever holds them. */
export const goodIcons = g => GOODS.map(k => `<i class="pb-g g-${k}">${ico(k)}</i>`.repeat(g[k])).join('');

const RULES = `<details class="rules"><summary>How to play Pollbury</summary><ul>
  <li><b>Goal:</b> the most votes on the last day. A district gives its votes to whoever holds it; each of your voters anywhere else is 1 vote.</li>
  <li><b>Answer first:</b> on your turn the town asks you something. Pick one of two stands. Each gives 3 goods and one step in a style. There is no wrong answer.</li>
  <li><b>Win voters:</b> pay with the goods a district likes: 2 goods for 1 voter, 3 for 2 voters, 4 for 3. As often as you can pay.</li>
  <li><b>Hold a district:</b> with voters behind more than half of its doors it is yours for good, votes and all. Nobody can change it any more, and it gives you a small perk.</li>
  <li><b>Skills:</b> ${STEP1} steps in a style bring its first skill, ${STEP2} the second (quick game: ${QUICK_STEP1} and ${QUICK_STEP2}).</li>
  <li><b>Also on your turn:</b> swap 2 goods of one kind for 1 of another; move one voter to a district next door (your own for ${MOVE_OWN} good, a rival's for ${MOVE_OTHER}); buy one favour card for ${FAVOUR} goods and play one. You pay with whatever you have most of.</li>
  <li><b>Leave them be:</b> a candidate's voters can be moved or won over by rivals only once between two of their turns.</li>
  <li><b>Limits:</b> ${HOLD} goods and ${HAND} favour cards.</li>
  <li><b>The end:</b> when all seven districts are held, or after the last day: day ${DAYS[2]}, ${DAYS[3]}, ${DAYS[4]} or ${DAYS[5]} with 2, 3, 4 or 5 players (quick: ${QUICK_DAYS[2]}, ${QUICK_DAYS[3]}, ${QUICK_DAYS[4]} or ${QUICK_DAYS[5]}).</li>
  <li><b>A tie</b> goes to more districts, then more voters in town, then whoever plays later in the day.</li></ul></details>`;

// What each kind of move asks, in order: [field, key of the question in the words]
const ASK = {
  move: [['p', 'askWho'], ['d', 'askFrom'], ['e', 'askTo']], cousins: [['d', 'askD'], ['e', 'askD2']], mixup: [['p', 'askWho'], ['d', 'askMine'], ['e', 'askTheirs']], gossip: [['p', 'askWho'], ['d', 'askD']], charm: [['p', 'askWho'], ['d', 'askD']],
  works: [['d', 'askD']], walk: [['d', 'askFrom'], ['e', 'askTo']], photo: [['s', 'askStyle']], grow: [['d', 'askD']], market: [],
};

export function mount(el, ctx) {
  el.classList.add('pb'); if (ctx.skin) el.classList.add(ctx.skin);
  // Bangla: the Bengali board, unless this player chose English (then the classic board in the Bangla colours)
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null;
  const S = LOOK || CLASSIC, say = LOOK ? swapper(LOOK) : t => t;
  el.innerHTML = `<div class="pb-board">
    <div class="pb-side">
      <section class="pb-pane p-status" data-r="status"></section>
      <section class="pb-pane p-act" data-r="act"></section>
      <section class="pb-pane p-players"><div class="pb-label"><h2>${S.playersH}</h2><button type="button" class="pb-link" data-a="styles">${S.stylesBtn}</button></div><div data-r="players"></div></section>
      <section class="pb-pane p-log"><h2 class="pb-label">${S.logH}</h2><ol class="pb-log" data-r="log"></ol></section>
    </div>
    <div class="pb-main">
      <section class="pb-pane p-map"><div class="pb-label"><h2>${S.mapH}</h2><span class="lore-tip"> ${S.mapTip}</span></div>${SCENE_DEFS}<div class="pb-mapbox" data-r="map"></div></section>
      ${S.rules || RULES}
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  let snap = null, busy = false, sheet = null, back = null, pick = null, turnKey = '';

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `${i + 1}`);
  const you = () => (R().you >= 0 ? R().you : -1);
  const me = () => (you() >= 0 ? V().players[you()] : null);
  const mine = () => !V().over && V().turn === you() && !busy;
  const canAct = () => mine() && V().phase === 'act';
  const send = move => { busy = true; sheet = null; pick = null; ctx.send(move); render(); };
  const list = g => GOODS.filter(k => g[k]).map(k => S.amount(g[k], k)).join(S.plus);

  /** A question with its two stands: real buttons when it is this player's to answer, else to read. */
  function questionBox(q, live, seat) {
    const v = V(), T = S.questions[q];
    return `<p class="pb-q">${esc(T[0])}</p><div class="pb-ways">${QUESTIONS[q].ways.map((w, a) => {
      const g = seat >= 0 ? answerGain(v, seat, q, a) : { style: w.style, goods: null }, had = seat >= 0 ? v.players[seat].lean[w.style] : 0, up = had + 1 === step1(v) || had + 1 === step2(v);
      const goods = g.goods || GOODS.reduce((o, k) => ({ ...o, [k]: w.goods.filter(x => x === k).length }), {});
      const body = `<span class="pb-wt">${esc(T[a + 1])}</span><span class="pb-wg">${goodIcons(goods)}<span class="pb-st s-${w.style}">${ico(w.style)}${esc(seat >= 0 ? S.stepTo(S.style[w.style], had + 1) : S.style[w.style])}${up && seat >= 0 ? `<em>${S.unlock}</em>` : ''}</span></span>`;
      return live ? `<button type="button" class="pb-way" data-answer="${a}" aria-label="${esc(S.answerLabel(T[a + 1], S.style[w.style], list(goods)))}">${body}</button>` : `<div class="pb-way off">${body}</div>`;
    }).join('')}</div>`;
  }

  function logText(e) {
    const b = i => `<b>${esc(nameOf(i))}</b>`, L = S.log, D = d => esc(S.district[d]);
    switch (e.k) {
      case 'begin': case 'favour': case 'over': return L[e.k](b(e.p));
      case 'day': return L.day(e.n);
      case 'answer': return L.answer(b(e.p), esc(S.questions[e.q][e.a + 1]), esc(list(e.g) ? `+${list(e.g)}` : L.nothing));
      case 'skill': return L.skill(b(e.p), esc(S.style[e.s]), e.n);
      case 'win': return L.win(b(e.p), e.n, D(e.d));
      case 'swap': return L.swap(b(e.p), esc(S.amount(e.n, e.g)), esc(S.amount(e.m, e.to)));
      case 'move': return e.o === e.p ? L.move(b(e.p), D(e.d), D(e.e)) : L.moveO(b(e.p), b(e.o), D(e.d), D(e.e));
      case 'grow': return L.grow(b(e.p), D(e.d));
      case 'charm': return L.charm(b(e.p), b(e.o), D(e.d));
      case 'hold': return L.hold(b(e.p), D(e.d), e.n);
      case 'play': return e.c === 'cousins' ? L.cousins(b(e.p), D(e.d), D(e.e)) : e.c === 'mixup' ? L.mixup(b(e.p), b(e.o), D(e.d), D(e.e)) : e.c === 'gossip' ? L.gossip(b(e.p), b(e.o), D(e.d))
        : e.c === 'works' ? L.works(b(e.p), D(e.d)) : e.c === 'walk' ? L.walk(b(e.p), e.n, D(e.d), D(e.e)) : e.c === 'photo' ? L.photo(b(e.p), esc(S.style[e.s])) : L.market(b(e.p));
    }
    return '';
  }

  // ---- choosing step by step: pick = { kind, card, moves (all legal ones), got: { field: value } }
  function startPick(kind, moves, card = null) {
    // two districts side by side can be named in either order
    if (kind === 'cousins') moves = [...moves, ...moves.map(m => ({ ...m, d: m.e, e: m.d }))];
    pick = { kind, card, moves, got: {} }; render(); const f = $('act').querySelector('[data-opt],[data-a="play"],[data-a="back"]'); if (f) f.focus();
  }
  const fitting = () => pick.moves.filter(m => Object.keys(pick.got).every(k => m[k] === pick.got[k]));
  const asking = () => ASK[pick.kind].find(([f]) => !(f in pick.got)) || null;
  function choose(value) {
    const ask = asking(); if (!ask) return;
    if (!fitting().some(m => m[ask[0]] === value)) return;
    pick.got[ask[0]] = value;
    if (!asking()) { send(fitting()[0]); return; }
    render(); const f = $('act').querySelector('[data-opt]'); if (f) f.focus();
  }
  function pickBox() {
    const ask = asking(), title = pick.card ? S.favour[pick.card] : pick.kind === 'move' ? S.moveBtn : pick.kind === 'grow' ? S.growBtn : S.charmBtn;
    const text = pick.card ? S.favourText[pick.card] : pick.kind === 'grow' ? S.skills.gardener[1] : pick.kind === 'charm' ? S.skills.story[1] : '';
    let cost = ''; const p = me();
    if (pick.kind === 'move' && 'p' in pick.got) { const n = movePrice(V(), you(), pick.got.p); cost = n ? S.paysWith(list(spare(p.goods, n))) : S.isFree; }
    if (pick.kind === 'charm') cost = S.paysWith(list(spare(p.goods, CHARM)));
    const opts = ask ? [...new Set(fitting().map(m => m[ask[0]]))] : [];
    const opt = x => (ask[0] === 'p' ? `${seatMark(x)}${esc(x === you() ? S.yours : nameOf(x))}` : ask[0] === 's' ? `${ico(x)}${esc(S.style[x])}` : esc(S.district[x]));
    return `<h2 class="pb-h">${esc(title)}</h2>${text ? `<p class="pb-hint">${esc(text)}</p>` : ''}${cost ? `<p class="pb-hint">${esc(cost)}</p>` : ''}
      ${ask && opts.length ? `<h3 class="pb-sub">${S[ask[1]]}</h3><div class="pb-row">${opts.map(x => `<button type="button" class="pb-btn" data-opt="${x}">${opt(x)}</button>`).join('')}</div>` : ''}
      ${pick.moves.length ? '' : `<p class="pb-hint">${S.cantPlay}</p>`}
      <div class="pb-row end">${!ask && pick.moves.length ? `<button type="button" class="pb-btn primary" data-a="play">${S.playBtn}</button>` : ''}<button type="button" class="pb-btn" data-a="back">${S.back}</button></div>
      ${ask && ask[0] === 'p' ? `<p class="pb-hint">${S.troubled}</p>` : ''}`;
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), i0 = you(), p = me(), key = `${v.turn}.${v.day}.${v.phase}.${v.logSeq}`;
    if (key !== turnKey) { turnKey = key; pick = null; }
    if (pick && !canAct()) pick = null;

    // status: whose turn it is, and the question
    let status, hint = '', body = '';
    if (v.over) status = S.overH;
    else if (busy) status = S.sending;
    else if (v.turn === i0) { status = S.yourTurn; if (v.phase === 'act') hint = S.actHint; else body = `<h3 class="pb-sub">${S.asks}</h3>${questionBox(p.q, true, i0)}${sizeOf(p.goods) > HOLD - 3 ? `<p class="pb-hint">${S.full}</p>` : ''}`; }
    else {
      const seat = room.seats[v.turn] || {}, nm = esc(nameOf(v.turn));
      status = (seat.bot ? S.thinking : S.theirTurn)(nm); hint = i0 < 0 ? S.watching : !seat.bot && seat.connected === false ? S.offlineHint : '';
      if (Number.isInteger(v.players[v.turn].q) && v.phase === 'answer' && i0 < 0) body = `<h3 class="pb-sub">${S.theyAsk(nm)}</h3>${questionBox(v.players[v.turn].q, false, v.turn)}`;
      else if (p && Number.isInteger(p.q)) body = `<h3 class="pb-sub">${S.nextAsk}</h3>${questionBox(p.q, false, i0)}<p class="pb-hint">${S.nextAskHint}</p>`;
    }
    $('status').innerHTML = `<h2 class="pb-label"><button type="button" class="lore-btn" data-a="story">${v.over ? S.about : S.dayH(v.day, v.days)}</button></h2><p class="pb-status">${status}</p>${hint ? `<p class="pb-hint">${hint}</p>` : ''}${body}`;

    // your goods, cards and what else you can do
    $('act').hidden = !p || v.over;
    if (p && !v.over) {
      const act = canAct();
      if (pick) $('act').innerHTML = pickBox();
      else {
        const n = favourPrice(v, i0), btn = (a, text, on, icon = '') => `<button type="button" class="pb-btn" data-a="${a}" ${on ? '' : 'disabled'}>${icon}${esc(text)}</button>`;
        $('act').innerHTML = `<h2 class="pb-label">${S.goodsH(sizeOf(p.goods))}</h2><div class="pb-purse" role="img" aria-label="${esc(S.goodsLabel(list(p.goods)))}">${GOODS.map(g => `<span class="pb-pg g-${g} ${p.goods[g] ? '' : 'zero'}">${ico(g)}<b>${p.goods[g]}</b><small>${esc(S.good[g])}</small></span>`).join('')}</div>
          ${act ? `<div class="pb-row">${btn('swap', S.swapBtn, swapMoves(v, i0).length)}${btn('move', S.moveBtn, voterMoves(v, i0).length)}${btn('favour', S.favourBtn(n), canBuy(v, i0))}
          ${skill(v, i0, 'gardener') === 2 ? btn('grow', S.growBtn, growMoves(v, i0).length, ico('gardener')) : ''}${skill(v, i0, 'story') === 2 ? btn('charm', S.charmBtn, charmMoves(v, i0).length, ico('story')) : ''}</div>` : ''}
          ${p.cards.length ? `<h3 class="pb-sub">${S.cardsH}</h3><div class="pb-cards">${p.cards.map(c => `<button type="button" class="pb-card" data-card="${c}">${ico('card')}<span><b>${esc(S.favour[c])}</b><small>${esc(S.favourText[c])}</small></span></button>`).join('')}</div><p class="pb-hint">${S.cardsHint}</p>` : ''}
          ${act ? `<div class="pb-row end"><button type="button" class="pb-btn primary" data-a="end">${S.endBtn}</button></div>` : ''}`;
      }
    }

    // the map
    const ask = pick && asking(), can = new Set();
    if (ask && (ask[0] === 'd' || ask[0] === 'e')) fitting().forEach(m => can.add(m[ask[0]])); else if (canAct() && !pick) winMoves(v, i0).forEach(m => can.add(m.d));
    const last = v.log.find(e => e.k === 'win' || e.k === 'grow' || e.k === 'charm');
    $('map').innerHTML = mapSVG(v, { land: ctx.skin, names: S.district.map(esc), title: esc(S.mapH), held: i => esc(cut(nameOf(i), 8)), shutTag: esc(S.roadWorks), can, fresh: last && last === v.log[0] ? last.d : null, label: d => esc(districtLabel(d)) });

    // the candidates
    $('players').innerHTML = v.players.map((q, i) => {
      const seat = room.seats[i] || {}, on = !v.over && i === v.turn, t = tally(v, i), steps = STYLES.filter(st => q.lean[st]);
      return `<div data-seat="${i}" class="pb-pl c${i} ${on ? 'cur' : ''}"><div class="pb-plh">${seatMark(i, 'av')}<span class="pb-pln">${esc(nameOf(i))}</span>${i === i0 ? `<span class="pb-tag">${S.you}</span>` : ''}${seat.bot ? `<span class="pb-tag">${S.bot}</span>` : ''}${!seat.bot && seat.connected === false ? `<span class="pb-tag">${S.offline}</span>` : ''}${q.calm ? `<span class="pb-calm" role="img" aria-label="${esc(S.calm)}" title="${esc(S.calm)}">${ico('calm')}</span>` : ''}<span class="pb-plp">${S.votesNow(t.total)}</span></div>
        <div class="pb-plf"><span class="pb-gs" role="img" aria-label="${esc(S.goodsLabel(list(q.goods)))}">${goodIcons(q.goods)}</span><span role="img" aria-label="${esc(S.cardsN(q.cardCount))}" title="${esc(S.cardsN(q.cardCount))}">${ico('card')}${q.cardCount}</span></div>
        ${steps.length ? `<div class="pb-plf" role="img" aria-label="${esc(S.stepLabel(steps.map(st => `${S.style[st]} ${q.lean[st]}`).join(', ')))}">${steps.map(st => { const k = skill(v, i, st); return `<span class="pb-st k${k}">${ico(st)}${esc(S.style[st])} ${q.lean[st]}${k ? `<em>${'★'.repeat(k)}</em>` : ''}</span>`; }).join('')}</div>` : ''}
        ${v.over ? `<p class="pb-hint">${S.resD(t.districts)} (${t.votes}) · ${S.resL(t.loose)}</p>` : ''}</div>`;
    }).join('');
    $('log').innerHTML = v.log.slice(0, 18).map(e => `<li class="${e.k === 'day' ? 'day' : ''}">${e.k === 'answer' ? `<span class="pb-lq">${esc(S.questions[e.q][0])}</span>` : ''}${logText(e)}</li>`).join('');
    renderSheet();
  }
  const cut = (n, most = 11) => ([...n].length > most ? `${[...n].slice(0, most - 1).join('')}…` : n);
  function districtLabel(d) {
    const v = V(), who = v.voters[d].map((n, i) => (n ? S.whoOne(nameOf(i), n) : '')).filter(Boolean).join(', ') || S.dNone;
    return S.districtLabel(S.district[d], VOTES[v.doors[d]], who, free(v, d), majority(v.doors[d]), v.held[d] !== null ? S.stateHeld(nameOf(v.held[d])) : v.shut[d] !== null ? S.stateShut : S.stateOpen);
  }

  const closeBtn = () => `<button type="button" class="pb-btn" data-s="close">${S.close}</button>`;
  function sheetBody() {
    const v = V(), i0 = you(), p = me();
    if (sheet.kind === 'story') return [S.title, `<h2>${esc(S.title)}</h2><div class="lore-box"><p>${esc(S.prologue)}</p></div><div class="pb-row end">${closeBtn()}</div>`];
    if (sheet.kind === 'styles') return [S.stylesH, `<h2>${S.stylesH}</h2><p class="pb-hint">${S.stylesHint(step1(v), step2(v))}</p>${STYLES.map(st => { const k = p ? skill(v, i0, st) : 0;
      return `<div class="pb-sk"><h3>${ico(st)}${esc(S.style[st])}${p ? `<span class="pb-tag">${S.stepsN(p.lean[st])}</span>` : ''}</h3><p class="pb-hint"><i>${esc(S.styleSay[st])}</i></p><ul>${[0, 1].map(j => `<li class="${k > j ? 'on' : ''}"><b>${S.atSteps(j ? step2(v) : step1(v))}${k > j ? ` · ${S.have}` : ''}:</b> ${esc(S.skills[st][j])}</li>`).join('')}</ul></div>`; }).join('')}<div class="pb-row end">${closeBtn()}</div>`];
    if (sheet.kind === 'swap') {
      if (!canAct()) return null;
      const r = swapRate(v, i0), ok = g => p.goods[g] >= r.give;
      const b = (k, g, on, sel) => `<button type="button" class="pb-btn g-${g} ${sel ? 'on' : ''}" data-${k}="${g}" ${on ? '' : 'disabled'} ${k === 'give' ? `aria-pressed="${sel}"` : ''}>${ico(g)}${esc(S.good[g])}${k === 'give' ? ` · ${p.goods[g]}` : ''}</button>`;
      return [S.swapH, `<h2>${S.swapH}</h2><h3 class="pb-sub">${S.swapGive(r.give)}</h3><div class="pb-row">${GOODS.map(g => b('give', g, ok(g), sheet.g === g)).join('')}</div><h3 class="pb-sub">${S.swapGet(r.get)}</h3><div class="pb-row">${GOODS.map(g => b('get', g, sheet.g && g !== sheet.g, false)).join('')}</div><div class="pb-row end">${closeBtn()}</div>`];
    }
    if (sheet.kind === 'district') {
      const d = sheet.d, D = DISTRICTS[d], who = v.voters[d].map((n, i) => (n ? [i, n] : null)).filter(Boolean).sort((a, b) => b[1] - a[1]), isOpen = open(v, d);
      const wins = [1, 2, 3].map(n => { const c = price(d, n), room = free(v, d) >= n, pays = p && covers(p.goods, c), on = canAct() && room && pays, got = p && room ? brings(v, i0, d, n) : n;
        return `<button type="button" class="pb-win" data-win="${n}" data-at="${d}" ${on ? '' : 'disabled'} aria-label="${esc(S.winLabel(got, S.district[d], list(c)))}"><b>${esc(S.dWin(got))}</b><span class="pb-gs">${goodIcons(c)}</span>${got > n ? `<small>${S.dBonus}</small>` : !room ? `<small>${S.dNoDoors}</small>` : canAct() && !pays ? `<small>${S.dNoGoods}</small>` : ''}</button>`; }).join('');
      return [S.district[d], `<h2>${esc(S.district[d])}</h2><p class="pb-facts"><span>${ico('vote')}${S.dVotes(VOTES[v.doors[d]])}</span><span>${S.dNeed(majority(v.doors[d]))}</span><span>${S.dFree(free(v, d))}</span></p>
        <p>${who.length ? who.map(([i, n]) => `<span class="pb-who">${seatMark(i)}${esc(nameOf(i))} <b>${n}</b></span>`).join('') : S.dNone}</p>
        ${v.held[d] !== null ? `<p class="pb-hint"><b>${S.dHeld(esc(nameOf(v.held[d])))}</b></p>` : v.shut[d] !== null ? `<p class="pb-hint"><b>${S.dShut}</b></p>` : ''}
        <p class="pb-hint"><b>${S.dPerk}:</b> ${esc(S.perk[D.perk])}.</p>
        ${isOpen && p && !v.over ? `<h3 class="pb-sub">${S.dWinH}</h3><div class="pb-wins">${wins}</div>${canAct() ? '' : `<p class="pb-hint">${mine() ? S.answerFirst : S.notNow}</p>`}` : ''}
        <div class="lore-box"><p>${esc(S.lore[d])}</p></div><div class="pb-row end">${closeBtn()}</div>`];
    }
    return null;
  }
  function renderSheet() {
    const root = $('overlay'), b = sheet && snap && snap.view ? sheetBody() : null;
    if (!b) { sheet = null; root.innerHTML = ''; return; }
    const had = root.querySelector('.pb-sheet');
    root.innerHTML = `<div class="pb-overlay" data-s="backdrop"><div class="pb-sheet" role="dialog" aria-modal="true" aria-label="${esc(b[0])}" tabindex="-1">${b[1]}</div></div>`;
    if (!had) { const f = root.querySelector('.pb-sheet'); if (f) f.focus(); }
  }
  function closeSheet() { sheet = null; renderSheet(); if (back && back.isConnected) back.focus(); back = null; }
  function openSheet(s, from) { if (from && !sheet) back = from; sheet = s; $('overlay').innerHTML = ''; renderSheet(); }

  // what just happened: goods come in, voters move into their doors, and a district says whose it is
  const moves = mover(el, { you, show(e, k) {
    const own = e.p === you(), me = own ? 'me' : '', home = i => k.seat(i, '.pb-purse'), at = d => k.one(`.pb-map [data-d="${d}"]`);
    if (e.k === 'answer') GOODS.filter(g => e.g[g]).forEach((g, i) => k.fly(k.one('.p-status'), (own && k.one(`.pb-pg.g-${g}`)) || home(e.p), k.bit(ico(g), `+${e.g[g]}`), { delay: i * 150 }));
    else if (e.k === 'win' || e.k === 'grow' || e.k === 'charm') { k.fly(home(e.p), at(e.d), k.bit(seatMark(e.p))); k.float(at(e.d), `+${e.n || 1}`, { delay: 600, cls: me }); }
    else if (e.k === 'move') k.fly(at(e.d), at(e.e), k.bit(seatMark(e.o)));
    else if (e.k === 'hold') k.fly(at(e.d), k.seat(e.p), k.bit(ico('vote'), `+${e.n}`), { delay: 700 });
    else if (e.k === 'favour') k.fly(k.one('.p-status'), home(e.p), k.bit(ico('card')));
  } });
  const TAPS = 'button,[data-d],[data-s]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap || !snap.view) return;
    const d = t.dataset, v = V(), i0 = you();
    if (d.answer !== undefined) { if (mine() && v.phase === 'answer') send({ k: 'answer', a: +d.answer }); return; }
    if (d.win !== undefined) { if (canAct()) send({ k: 'win', d: +d.at, n: +d.win }); return; }
    if (d.give !== undefined) { if (sheet && sheet.kind === 'swap') { sheet.g = d.give; renderSheet(); } return; }
    if (d.get !== undefined) { if (canAct() && sheet && sheet.g) send({ k: 'swap', g: sheet.g, to: d.get }); return; }
    if (d.opt !== undefined) { if (pick && canAct()) choose(/^\d+$/.test(d.opt) ? +d.opt : d.opt); return; }
    if (d.card !== undefined) { if (canAct()) startPick(d.card, v.did.played ? [] : cardPlays(v, i0, d.card), d.card); return; }
    if (d.d !== undefined) { const ask = pick && asking(); if (ask && (ask[0] === 'd' || ask[0] === 'e')) choose(+d.d); else openSheet({ kind: 'district', d: +d.d }, t); return; }
    if (d.s) { if (d.s === 'backdrop' && e.target !== t) return; closeSheet(); return; }
    if (d.a === 'story' || d.a === 'styles') { openSheet({ kind: d.a }, t); return; }
    if (d.a === 'back') { pick = null; render(); return; }
    if (!canAct()) return;
    if (d.a === 'play') { if (pick && pick.moves.length) send(pick.moves[0]); }
    else if (d.a === 'swap') openSheet({ kind: 'swap', g: null }, t);
    else if (d.a === 'move') startPick('move', voterMoves(v, i0));
    else if (d.a === 'grow') startPick('grow', growMoves(v, i0));
    else if (d.a === 'charm') startPick('charm', charmMoves(v, i0));
    else if (d.a === 'favour' || d.a === 'end') send({ k: d.a });
  }
  function onKey(e) { if (e.key !== 'Escape') return; if (sheet) closeSheet(); else if (pick) { pick = null; render(); } }
  el.addEventListener('click', onClick);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    update(s) { const was = snap && snap.view; moves.before(); snap = s; busy = false; render(); moves.after(was, s.view); },
    turn: () => turnOf(snap && snap.view && mine(), V().day, S.yourTurn, $('status')), // the turn moment (see room.js)
    error() { busy = false; render(); },
    detail: r => S.detail(r.districts, r.loose), // one line under each name in the results panel
    note: () => S.note,
    word: LOOK ? say : null, // for error pop-ups and suggested moves, which the app draws
    destroy() { unkeys(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('pb'); },
  };
}

/** Sound for a new log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  return { begin: ['bell'], answer: ['tap'], win: ['coin1'], hold: ['score'], swap: ['collect', 2], move: ['card'], favour: ['deal'], play: ['card'], charm: ['seal'], grow: ['seal'], over: ['score'] }[e.k] || null;
}
