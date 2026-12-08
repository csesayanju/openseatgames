// Illustrated How to play slides for Emberdeep (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Pictures use the board's own cards and colours.
import { GOAL, CAVE_IN, DEEP, DEEP_BONUS, LANTERNS, TIMBER } from './engine.js?v=mxem38h6';
import { cardHTML, meterHTML } from './view.js?v=mxem38h6';

const row = (inner, gap = 8) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const cards = (ids, o = {}) => ids.map((id, i) => cardHTML(id, { size: 'sm', deep: o.deepFrom && i + 1 >= o.deepFrom && id[0] === 'g' })).join('');
const bar = (v, pend) => `<div class="ed-bar" style="width:min(260px,100%)"><i style="width:${v / GOAL * 100}%"></i>${pend ? `<i class="pend" style="width:${pend / GOAL * 100}%"></i>` : ''}</div>`;
const lamp = n => `<span class="ed-lamps" style="margin:0">${Array.from({ length: LANTERNS }, (_, i) => `<span class="${i < n ? '' : 'out'}"><svg class="ico"><use href="#ed-i-lantern"/></svg></span>`).join('')}</span>`;

export const slides = [
  {
    page: '#how + p',
    sel: '#pf-game [data-r="players"]', up: '.ed-pane',
    title: `Bank ${GOAL} gems`,
    text: `Everyone digs into the same cave. Bring gems back to the surface to bank them. The first miner to bank <b>${GOAL}</b> ends the game at the end of that round, and the most gems wins.`,
    art: `${row(cards(['g3', 'g5', 'g2']))}<span class="ht-op">↓</span>${col(bar(34, 10), `34 banked + 10 in the cart, racing to ${GOAL}`)}`,
  },
  {
    page: '#how ~ ol > li:nth-child(1)',
    sel: '#pf-game .ed-mine',
    title: 'Dig, one card at a time',
    text: `On your turn, flip cave cards one by one. <b>Gems</b> go in your cart, worth 1 to 5. <b>Cracks</b> weaken the tunnel. <b>Timber</b> shores it up, removing ${TIMBER} cracks.`,
    art: row(`${col(cardHTML('g4'), 'Gem')}${col(cardHTML('c2'), 'Cracks')}${col(cardHTML('t0'), 'Timber')}`, 14),
  },
  {
    page: '#how ~ ol > li:nth-child(4)',
    sel: '#pf-game .ed-mine',
    title: `${CAVE_IN} cracks and it caves in`,
    text: `Cracks add up across your dig. Reach <b>${CAVE_IN}</b> and the tunnel collapses: everything in your cart this turn is lost.`,
    art: `${row(cards(['g3', 'c1', 'g4', 'c1', 'c2']))}${row(`${meterHTML(4, true)}<span class="ht-badge" style="--c:var(--danger)">Cave-in! Cart lost</span>`)}`,
  },
  {
    page: '#how ~ ol > li:nth-child(2)',
    sel: '#pf-game [data-r="status"]', up: '.ed-pane',
    title: 'Haul out in time',
    text: 'After your first card you can <b>haul out</b> whenever you like: your cart is banked and the next miner digs. Greedy or safe? That’s the whole game.',
    art: `${row(`${cards(['g2', 'c2', 'g5'])}${meterHTML(2)}`)}<span class="ht-op">↓</span>${row('<span class="ht-badge big">Haul out · bank 7</span>')}`,
  },
  {
    page: '#how ~ ol > li:nth-child(3)',
    sel: '#pf-game [data-r="status"]', up: '.ed-pane',
    title: 'Peek with your lantern',
    text: `${LANTERNS} times a game, light your lantern to see the next card <b>before</b> you decide. Only you see it. Save them for when your cart is worth protecting.`,
    art: row(`${col(lamp(2), `${LANTERNS - 1} left`)}<span class="ht-op">→</span>${col(cardHTML('c3', { ghost: true }), 'Next card: a cave-in!')}<span class="ht-op">→</span>${col('<span class="ht-badge">Haul out</span>', 'Bank it safely')}`, 12),
  },
  {
    page: '#how ~ ol + p',
    sel: '#pf-game .ed-mine',
    title: 'The deep seam',
    text: `Brave the depths: from the <b>${DEEP}th card</b> of a dig on, every gem is worth <b>${DEEP_BONUS} more</b>.`,
    art: `${row(cards(['g2', 'c1', 'g1', 't0', 'g3', 'g4'], { deepFrom: DEEP }), 6)}<span class="ht-cap" style="max-width:none">Cards ${DEEP} and 6 glow: 3 + ${DEEP_BONUS} and 4 + ${DEEP_BONUS}</span>`,
  },
  {
    page: '#how ~ ol + p + p',
    sel: '#pf-game [data-r="cave"]', up: '.ed-pane',
    title: 'Count the cave',
    text: 'The cave is only reshuffled when it runs dry, so everyone can see exactly what’s left. The board works out your odds of a cave-in on the next card.',
    art: `${row(`${col(cardHTML('c1', { size: 'sm' }), '×2')}${col(cardHTML('c2', { size: 'sm' }), '×1')}${col(cardHTML('c3', { size: 'sm' }), '×0')}${col(cardHTML('t0', { size: 'sm' }), '×2')}`)}
      ${row('<span class="ht-badge">2 cracks so far</span><span class="ht-op">→</span><span class="ht-badge" style="--c:var(--danger)">Next card: 12% cave-in</span>')}`,
  },
];
