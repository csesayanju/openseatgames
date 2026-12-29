// How a Tilewick tile looks: drawn in SVG from what is on it, so the same tiles serve every look (view.js, howto.js).
// A tile is 100 wide with its middle at 0,0. Land, walls and lanes turn with the tile; houses, shrines and helpers
// stand upright on their turned places. Colours come from tilewick.css.
import { TILES } from './engine.js?v=my93iful';

/** A point of the tile after r quarter turns clockwise. */
export const turned = ([x, y], r) => (r === 1 ? [-y, x] : r === 2 ? [-x, -y] : r === 3 ? [y, -x] : [x, y]);
/** Where a helper stands on part `key` of a tile. */
export const spotOf = (t, r, key) => turned(TILES[t].segs.find(g => g.key === key).at, r);

/* Towns by the sides they fill, drawn for sides starting at the top: the land inside, the walls, posts and houses. */
const TOWN = {
  1: { in: 'M-50-50L-34-31Q0-15 34-31L50-50Z', wall: 'M-50-50L-34-31Q0-15 34-31L50-50', post: [[-34, -31], [34, -31]], homes: [[-20, -39], [20, -39]] },
  2: { in: 'M-50-50L-32-27Q14-14 27 32L50 50V-50Z', wall: 'M-50-50L-32-27Q14-14 27 32L50 50', post: [[-32, -27], [27, 32]], homes: [[-10, -37], [38, 11], [38, -38], [13, -40]] },
  o: { in: 'M-50-50L-28-31Q-20 0-28 31L-50 50H50L28 31Q20 0 28-31L50-50Z', wall: 'M-50-50L-28-31Q-20 0-28 31L-50 50M50-50L28-31Q20 0 28 31L50 50', post: [[-28, -31], [28, -31], [-28, 31], [28, 31]], homes: [[-13, -36], [15, -39], [-15, 38], [14, 35]] },
  3: { in: 'M-50-50H50V50L31 29Q0 15-31 29L-50 50Z', wall: 'M50 50L31 29Q0 15-31 29L-50 50', post: [[31, 29], [-31, 29]], homes: [[-36, -35], [-13, -39], [13, -39], [37, -35], [-38, 5], [38, 6]] },
  4: { in: 'M-50-50H50V50H-50Z', wall: '', post: [], homes: [[-36, -36], [-12, -40], [13, -40], [37, -36], [-39, -3], [39, -3], [-34, 34], [35, 34]] },
};
const shapeOf = sides => (sides.length === 2 && sides[1] - sides[0] === 2 ? 'o' : sides.length);
const firstOf = sides => (sides.length === 3 ? 0 : sides[0]); // [0,1,3] is drawn open at the bottom as it stands
/* Lanes by tile kind. */
const LANE = {
  shrineroad: ['M0 50V14'], mill: ['M0 50Q5 28 0 8'], straight: ['M0-50C7-20-7 20 0 50'], bend: ['M0 50Q-4 4-50 0'],
  fork: ['M50 0H0', 'M0 50V0', 'M-50 0H0'], cross: ['M0-50V0', 'M50 0H0', 'M0 50V0', 'M-50 0H0'], bridge: ['M-50 0H50', 'M0-50V50'],
  gate: ['M0 50V-20'], lane: ['M50 0Q0 18-50 0'], laneright: ['M50 0Q4 4 0 50'], laneleft: ['M0 50Q-4 4-50 0'],
  townfork: ['M50 0L0 10', 'M0 50V10', 'M-50 0L0 10'], facinglane: ['M50 0H-50'], bandgates: ['M50 0H25', 'M-50 0H-25'],
  cornerlane: ['M0 50Q-4 4-50 0'], cornerlanemarket: ['M0 50Q-4 4-50 0'], cornergate: ['M0 50V-9'], cornergateleft: ['M-50 0H9'],
  widegate: ['M0 50V24'], widegatemarket: ['M0 50V24'],
};
const MEET = { fork: [0, 0], cross: [0, 0], townfork: [0, 10] };                     // where lanes meet and end
const GATE = { gate: [[0, -23, 0]], bandgates: [[24, 0, 1], [-24, 0, 1]], cornergate: [[0, -11, 0]], cornergateleft: [[11, 0, 1]], widegate: [[0, 22, 0]], widegatemarket: [[0, 22, 0]] };
const MARKET_AT = { bandmarket: [0, -15], cornermarket: [8, -27], cornerlanemarket: [8, -27], widemarket: [-8, -13], widegatemarket: [-8, -13], heart: [0, -12] };

/** The things that stand upright, per look: a house, the shrine, the end of a lane, a market. */
const HOME = {
  '': ['<path class="tw-hw" d="M-6 7V-1L0-7 6-1V7Z"/><path class="tw-hr" d="M-8.5 0L0-9 8.5 0 6 1.4 0-5-6 1.4Z"/><path class="tw-hd" d="M-1.8 7V2.5h3.6V7Z"/>',
    '<path class="tw-hw" d="M-5 7V-4H5V7Z"/><path class="tw-hr" d="M-7-3L0-13 7-3Z"/><path class="tw-hd" d="M-1.5 1h3v3.4h-3z"/>'],
  bangla: ['<path class="tw-hw" d="M-6.5 7V0h13v7Z"/><path class="tw-hr" d="M-10 2Q-7-8 0-8T10 2Q5-2.4 0-2.4T-10 2Z"/><path class="tw-hd" d="M-1.8 7V1.8h3.6V7Z"/>',
    '<path class="tw-hw" d="M-5 7V-2H5V7Z"/><path class="tw-hr" d="M-9 0Q-6-6.5 0-6.5T9 0Q4-3 0-3T-9 0Z"/><path class="tw-hr" d="M-5-5.5Q-3-11 0-11T5-5.5Q2.5-7.5 0-7.5T-5-5.5Z"/>'],
  desi: ['<path class="tw-hw" d="M-7 7V-5H7V7Z"/><path class="tw-hr" d="M-8-5v-3h2.6v1.4h2.2V-8h2.6v1.4H1.6V-8h2.6v1.4h1.6V-8H8v3Z"/><path class="tw-hd" d="M-2 7V2.6a2 2 0 0 1 4 0V7Z"/>',
    '<path class="tw-hw" d="M-5 7V-6H5V7Z"/><path class="tw-hr" d="M-5.6-6Q-5-12 0-13.5 5-12 5.6-6Z"/><path class="tw-hd" d="M-1.7 1.4a1.7 1.7 0 0 1 3.4 0V4h-3.4z"/>'],
};
/** Each house casts a small shadow, like a piece of card standing on the tile. */
const HOUSE = Object.fromEntries(Object.entries(HOME).map(([k, v]) => [k, v.map(h => `<g transform="scale(1.18)"><path class="tw-sd" d="M-5 7 9 9.500 13 2 6-1Z"/>${h}</g>`)]));
const SHRINE = {
  // a stone lantern under a small roof
  '': '<path class="tw-sb" d="M-15 15h30l-3-5h-24Z"/><path class="tw-sw" d="M-9 10V-4H9V10Z"/><path class="tw-sr" d="M-16-3Q-8-6 0-19 8-6 16-3Z"/><circle class="tw-sl" cy="3" r="4.6"/><path class="tw-sr" d="M-1-19h2v-5h-2Z"/>',
  // an old banyan on a round platform, with clay horses at its foot
  bangla: '<path class="tw-sb" d="M-17 15q17 6 34 0l-3-6h-28Z"/><path class="tw-st" d="M-3 10q1-9-3-14h12q-4 5-3 14ZM-9 9V-4M9 9V-4"/><path class="tw-sg" d="M-18-4q-3-9 6-11 3-8 12-6 9-2 11 6 9 2 7 11-5 5-10 1-4 5-9 1-5 4-9-1-5 3-8-1Z"/><path class="tw-sl" d="M-13 13v-4l1-3 2 1-.6 2h3V13h-1.4v-2h-2.4v2ZM8 13v-4l1-3 2 1-.6 2h3V13H12v-2H9.6v2Z"/>',
  // a raised platform round a neem tree, with a lamp in its niche
  desi: '<path class="tw-sb" d="M-17 16V7h34v9Z"/><path class="tw-sw" d="M-17 7h34v2.6h-34Z"/><path class="tw-st" d="M-2.6 7q.8-6-2-11H5Q2 1 2.6 7Z"/><path class="tw-sg" d="M-14-5q-4-8 4-11 3-7 10-6 8-1 10 6 8 3 4 11-6 5-14 3-8 2-14-3Z"/><path class="tw-sl" d="M-3 14.6h6q-.6-3-3-5.6-2.4 2.6-3 5.6Z"/>',
};
const LANE_END = {
  '': '<path class="tw-hw" d="M-5 9-3.4-5h6.8L5 9Z"/><path class="tw-hr" d="M-4.6-5 0-10l4.6 5Z"/><path class="tw-ms" d="M-11-14 11 4M11-14-11 4"/>', // a windmill
  bangla: '<ellipse class="tw-pond" cy="-2" rx="15" ry="9.5"/><path class="tw-ghat" d="M-6 7h12M-4.6 4.6h9.2M-3.4 2.2h6.8"/><path class="tw-lily" d="M-8-4h.1M7-5h.1M-2-7h.1"/>', // a pond with steps
  desi: '<path class="tw-ghat" d="M-9 7V-9M9 7V-9M-9-7H9"/><ellipse class="tw-sw" cy="6" rx="11" ry="5"/><ellipse class="tw-pond" cy="5" rx="7.5" ry="3"/><path class="tw-ms" d="M0-7V3"/>', // a well with a pulley
};
const STALL = '<path class="tw-mp" d="M-9 9V-2M9 9V-2"/><path class="tw-mt" d="M-9 9V4H9v5Z"/><path class="tw-ma" d="M-11-1l3-8H8l3 8q-2 3-4.4 0-2.2 3-4.4 0Q0 2-2.2-1q-2.2 3-4.4 0Q-9 2-11-1Z"/><path class="tw-ms2" d="M-6.6-1l1.6-8h2.6L-2.2-1zM2.2-1l.2-8H5l1.6 8z"/>';
/** Marks on the open land, behind everything else. */
const LAND = {
  '': '<path class="tw-h1" d="M-50-20Q-26-34 0-22T50-20V50H-50Z"/><path class="tw-h2" d="M-50 16Q-24 2 2 14T50 16V50H-50Z"/><path class="tw-tuft" d="M-40-33l-2-6M-39-33v-7M-38-33l2-6M36-6l-2-6M37-6v-7M38-6l2-6M-38 32l-2-6M-37 32v-7M-36 32l2-6M38 42l-2-6M39 42v-7M40 42l2-6"/>', // hills in cut layers, meeting at the edges
  bangla: '<path class="tw-h1" d="M-50-50H-25V-25H-50ZM0-50H25V-25H0ZM-25-25H0V0H-25ZM25-25H50V0H25ZM-50 0H-25V25H-50ZM0 0H25V25H0ZM-25 25H0V50H-25ZM25 25H50V50H25Z"/><path class="tw-c" d="M-50-25H50M-50 25H50M-25-50V50M25-50V50"/><path class="tw-tuft" d="M-40-36l-2-6M-39-36v-7M-38-36l2-6M36-8l-2-6M37-8v-7M38-8l2-6M-11 8l-2-6M-10 8V1M-9 8l2-6M8 41l-2-6M9 41v-7M10 41l2-6M-38 14l-2-6M-37 14V7M-36 14l2-6M12-34l-2-6M13-34v-7M14-34l2-6M38 40l-2-6M39 40v-7M40 40l2-6"/>', // paddy in its plots
  desi: '<path class="tw-h1" d="M-50-33Q-30-41-12-33T26-35 50-33V-1Q24-4-14-1T-50-1Z"/><path class="tw-h2" d="M-50 32Q-32 25-12 33T26 30 50 32V50H-50Z"/><path class="tw-c" d="M-50-34Q-30-41-12-33T26-35 50-32M-50-2Q-34-9-14-1T24-4 50-1M-50 32Q-32 25-12 33T26 30 50 33"/><path class="tw-tuft" d="M-38-24h.1M-30-17h.1M-18-23h.1M30-20h.1M40-14h.1M34 12h.1M42 20h.1M-40 12h.1M-31 20h.1M-22 12h.1M14 42h.1M24 44h.1M-12 44h.1M12-22h.1"/>', // furrows with mustard in flower
};
const LOOK = look => (look === 'bangla' || look === 'desi' ? look : '');

/** One tile, drawn around 0,0. */
export function tileArt(t, r, look = '') {
  const K = TILES[t], L = LOOK(look), up = (p, art, k = 1) => { const [x, y] = turned(p, r); return `<g transform="translate(${x} ${y})${k === 1 ? '' : ` scale(${k})`}">${art}</g>`; };
  let land = '', stand = '';
  const towns = K.segs.filter(g => g.kind === 't');
  for (const g of towns) {
    const W = TOWN[shapeOf(g.sides)], q = firstOf(g.sides), rot = q ? ` transform="rotate(${q * 90})"` : '';
    land += `<g${rot}><path class="tw-in" d="${W.in}"/>${W.wall ? `<path class="tw-cast" d="${W.wall}"/><path class="tw-wall" d="${W.wall}"/>` : ''}${W.post.map(([x, y]) => `<circle class="tw-post" cx="${x}" cy="${y}" r="4"/>`).join('')}</g>`;
    const homes = K.market ? W.homes.filter(([x, y]) => { const m = MARKET_AT[K.id]; return Math.hypot(x - m[0], y - m[1]) > 16; }) : W.homes;
    homes.forEach((p, i) => { stand += up(turned(p, q), HOUSE[L][(i + g.sides.length + q) % 2]); });
  }
  const lanes = LANE[K.id] || [], lane = d => `<path class="tw-rb" d="${d}"/><path class="tw-r" d="${d}"/><path class="tw-rd" d="${d}"/>`;
  land += K.id === 'bridge' ? `${lane(lanes[0])}<path class="tw-under" d="M-9.5-13V13M9.5-13V13"/>${lane(lanes[1])}<path class="tw-rail" d="M-13-18Q-7-14-7 0T-13 18M13-18Q7-14 7 0T13 18"/>`
    : `${lanes.map(d => `<path class="tw-cast ln" d="${d}"/>`).join('')}${lanes.map(d => `<path class="tw-rb" d="${d}"/>`).join('')}${lanes.map(d => `<path class="tw-r" d="${d}"/><path class="tw-rd" d="${d}"/>`).join('')}`;
  if (MEET[K.id]) { const [x, y] = MEET[K.id]; land += `<circle class="tw-meet" cx="${x}" cy="${y}" r="9"/><circle class="tw-meet2" cx="${x}" cy="${y}" r="3.6"/>`; }
  for (const [x, y, side] of GATE[K.id] || []) land += `<rect class="tw-gate" x="${x - (side ? 4 : 8)}" y="${y - (side ? 8 : 4)}" width="${side ? 8 : 16}" height="${side ? 16 : 8}" rx="2"/>`;
  if (K.market) stand += up(MARKET_AT[K.id], STALL, 1.15);
  if (K.segs.some(g => g.kind === 's')) stand += up([0, 0], `<path class="tw-sd" d="M-15 15 22 20 30 8 14 2Z"/>${SHRINE[L]}`, 1.2);
  if (K.id === 'mill') stand += up([0, -3], LANE_END[L], 1.2);
  return `<rect class="tw-land" x="-50" y="-50" width="100" height="100"/>${LAND[L]}${r ? `<g transform="rotate(${r * 90})">${land}</g>` : land}${stand}<rect class="tw-edge" x="-50" y="-50" width="100" height="100"/>`;
}
/** A helper: a round peg under a wide hat, in the player's colour with their mark. */
export const helperArt = (seat, mark, cls = '') => `<g class="tw-man c${seat} ${cls}"><circle class="tw-mb" r="12.5" cy="1"/><path class="tw-hat" d="M-14-7.500Q0-12.5 14-7.5 9-11 7.5-12 6-19 0-19T-7.5-12Q-9-11-14-7.500Z"/><text y="6.5">${mark}</text></g>`;
/** A tile on its own, for the tile in hand and the How to play pictures. */
export const tileSVG = (t, r, look = '', over = '', cls = '') => `<svg class="tw-svg tw-one ${cls}" viewBox="-52 -52 104 104" aria-hidden="true">${tileArt(t, r, look)}${over}</svg>`;
