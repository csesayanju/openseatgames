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
  1: { in: 'M-50-50L-34-31Q0-15 34-31L50-50Z', wall: 'M-50-50L-34-31Q0-15 34-31L50-50', post: [[-34, -31], [34, -31]], homes: [[-25, -41], [-6, -38], [11, -41], [28, -39]] },
  2: { in: 'M-50-50L-32-27Q14-14 27 32L50 50V-50Z', wall: 'M-50-50L-32-27Q14-14 27 32L50 50', post: [[-32, -27], [27, 32]], homes: [[-18, -41], [0, -36], [39, 16], [38, -2], [19, -40], [40, -39], [20, -18]] },
  o: { in: 'M-50-50L-28-31Q-20 0-28 31L-50 50H50L28 31Q20 0 28-31L50-50Z', wall: 'M-50-50L-28-31Q-20 0-28 31L-50 50M50-50L28-31Q20 0 28 31L50 50', post: [[-28, -31], [28, -31], [-28, 31], [28, 31]], homes: [[-18, -41], [2, -37], [20, -41], [-9, -16], [9, 4], [-9, 21], [-19, 41], [1, 38], [21, 40]] },
  3: { in: 'M-50-50H50V50L31 29Q0 15-31 29L-50 50Z', wall: 'M50 50L31 29Q0 15-31 29L-50 50', post: [[31, 29], [-31, 29]], great: [0, -13], homes: [[-39, -38], [-21, -41], [21, -41], [39, -38], [-39, -14], [39, -14], [-39, 10], [39, 10], [-25, 14], [25, 14]] },
  4: { in: 'M-50-50H50V50H-50Z', wall: '', post: [], great: [0, -4], homes: [[-39, -38], [-20, -41], [20, -41], [39, -38], [-39, -12], [39, -12], [-39, 12], [39, 12], [-22, 26], [0, 38], [22, 26], [-40, 38], [40, 38]] },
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

/** The things that stand upright, per look: small houses, and one great building for a town of three or four sides. */
const HOME = {
  '': ['<path class="tw-hw" d="M-6 7V-1L0-7 6-1V7Z"/><path class="tw-hw2" d="M0 7V-7L6-1V7Z"/><path class="tw-hr" d="M-8.5 0L0-9 8.5 0 6 1.4 0-5-6 1.4Z"/><path class="tw-hd" d="M-3.8 7V2.5h2.8V7ZM2 2h2v2.4H2Z"/>',
    '<path class="tw-hw" d="M-5 7V-4H5V7Z"/><path class="tw-hw2" d="M1 7V-4H5V7Z"/><path class="tw-hr2" d="M-7-3L0-13 7-3Z"/><path class="tw-hd" d="M-3 1h3v3.4h-3z"/><path class="tw-lamp" d="M2-1h1.8v2.4H2z"/>',
    '<path class="tw-hw" d="M-9 7V0H9V7Z"/><path class="tw-hw2" d="M3 7V0H9V7Z"/><path class="tw-hr" d="M-11 .6-7.5-7H7.5L11 .6Z"/><path class="tw-hd" d="M-6 7V3h3v4ZM0 2.5h2v2H0ZM5 2.5h2v2H5Z"/><path class="tw-hw" d="M4-6v-5h3v5Z"/>'],
  bangla: ['<path class="tw-hw" d="M-6.5 7V0h13v7Z"/><path class="tw-hw2" d="M2.5 7V0h4v7Z"/><path class="tw-hr" d="M-10 2Q-7-8 0-8T10 2Q5-2.4 0-2.4T-10 2Z"/><path class="tw-hd" d="M-1.8 7V1.8h3.6V7Z"/>',
    '<path class="tw-hw" d="M-5 7V-2H5V7Z"/><path class="tw-hr2" d="M-9 0Q-6-6.5 0-6.5T9 0Q4-3 0-3T-9 0Z"/><path class="tw-hr2" d="M-5-5.5Q-3-11 0-11T5-5.5Q2.5-7.5 0-7.5T-5-5.5Z"/><path class="tw-hd" d="M-1.5 7V2h3v5Z"/>',
    '<path class="tw-hw" d="M-9 7V1H9V7Z"/><path class="tw-hr" d="M-12 2.5Q-9-6 0-6T12 2.5Q6-1 0-1T-12 2.5Z"/><path class="tw-hd" d="M-6 7V3h3v4ZM3 7V3h3v4Z"/><path class="tw-ghat" d="M-1 7V2M1.5 7V2"/>'],
  desi: ['<path class="tw-hw" d="M-7 7V-5H7V7Z"/><path class="tw-hw2" d="M2.5 7V-5H7V7Z"/><path class="tw-hr" d="M-8-5v-3h2.6v1.4h2.2V-8h2.6v1.4H1.6V-8h2.6v1.4h1.6V-8H8v3Z"/><path class="tw-hd" d="M-4 7V2.6a2 2 0 0 1 4 0V7ZM3.5-1h2v3h-2Z"/>',
    '<path class="tw-hw" d="M-5 7V-6H5V7Z"/><path class="tw-hw2" d="M1 7V-6H5V7Z"/><path class="tw-hr2" d="M-5.6-6Q-5-12 0-13.5 5-12 5.6-6Z"/><path class="tw-hd" d="M-1.7 1.4a1.7 1.7 0 0 1 3.4 0V7h-3.4z"/>',
    '<path class="tw-hw" d="M-9 7V-1H9V7Z"/><path class="tw-hr" d="M-10-1v-2.5H10V-1Z"/><path class="tw-hw" d="M2-3.5V-9H8v5.5Z"/><path class="tw-hr2" d="M1.5-9Q5-14 8.5-9Z"/><path class="tw-hd" d="M-7 7V3a1.5 1.5 0 0 1 3 0v4ZM-1.5 7V3a1.5 1.5 0 0 1 3 0v4ZM4 7V3a1.5 1.5 0 0 1 3 0v4Z"/>'],
};
const GREAT = {
  // a guildhall with a clock and flags; a white temple of nine spires; a palace with a dome and kiosks
  '': '<path class="tw-hw" d="M-19 12V-5H19V12Z"/><path class="tw-hw2" d="M7 12V-5H19V12Z"/><path class="tw-hr" d="M-22-4-16-14H16L22-4Z"/><path class="tw-hw" d="M-7 12V-21H7V12Z"/><path class="tw-hw2" d="M2 12V-21H7V12Z"/><path class="tw-hr2" d="M-9-20 0-36 9-20Z"/><circle class="tw-lamp" cy="-12" r="3.6"/><path class="tw-ms" d="M0-12V-14.5M0-12H1.8"/><path class="tw-hd" d="M-3 12V4a3 3 0 0 1 6 0v8ZM-16 0h3v4h-3ZM-11.5 0h3v4h-3ZM9.5 0h3v4h-3ZM14 0h3v4h-3Z"/><path class="tw-ma2" d="M0-36v-8l9 3-9 3Z"/>',
  bangla: '<path class="tw-sb" d="M-22 13V8H22v5Z"/><path class="tw-hw" d="M-18 8V-7H18V8Z"/><path class="tw-hr3" d="M-21-5Q0-13 21-5 13-14 0-16-13-14-21-5Z"/><path class="tw-hw" d="M-10-13v-7H10v7Z"/><path class="tw-hr3" d="M-13-18Q0-25 13-18 8-28 0-34-8-28-13-18Z"/><path class="tw-hr3" d="M-17-10l3-12 3 12ZM11-10l3-12 3 12Z"/><path class="tw-hd" d="M-3 8V0q3-5 6 0V8ZM-13 8V1q2-3 4 0V8ZM9 8V1q2-3 4 0V8Z"/><path class="tw-ms" d="M0-34v-7"/><circle class="tw-lamp" cy="-36" r="2.2"/>',
  desi: '<path class="tw-hw" d="M-21 12V-6H21V12Z"/><path class="tw-hw2" d="M10 12V-6H21V12Z"/><path class="tw-hr" d="M-23-6v-3H23v3Z"/><path class="tw-hr2" d="M-10-9q-5-9 2-15 5-3 8-9 3 6 8 9 7 6 2 15Z"/><path class="tw-hw" d="M-21-9v-7h8v7ZM13-9v-7h8v7Z"/><path class="tw-hr2" d="M-22-16q5-8 10 0ZM12-16q5-8 10 0Z"/><path class="tw-ms" d="M0-33v-6"/><path class="tw-hd" d="M-4 12V3q4-6 8 0v9ZM-17 12V4q2.5-4 5 0v8ZM12 12V4q2.5-4 5 0v8ZM-18-11v-3h2v3ZM16-11v-3h2v3Z"/>',
};
/** Each house casts a small shadow, like a piece of card standing on the tile. */
const HOUSE = Object.fromEntries(Object.entries(HOME).map(([k, v]) => [k, v.map(h => `<g transform="scale(1.18)"><path class="tw-sd" d="M-5 7 9 9.5 14 2 7-3Z"/>${h}</g>`)]));
/** What grows and lives on the open fields: [size it needs, drawing]. The first is the big plot, the rest smaller. */
const ROWS = '<path class="tw-row" d="M-12 5 9-6M-9 7.5 13-4M-14 1 4-8M-3 8 14-1"/>';
const PLOT = 'M-16 0Q-14-7-5-9L9-9.5Q16-6 16 1 13 8 5 9.5L-9 9Q-16 7-16 0Z';
const LIFE = {
  '': [[16, `<path class="tw-sd" d="${PLOT}" transform="translate(1.5 2)"/><path class="tw-crop" d="${PLOT}"/>${ROWS}`],
    [9, '<path class="tw-sd" d="M-6 7 9 9 12 3Z"/><path class="tw-tk" d="M-1.3 7V0h2.6v7Z"/><path class="tw-lf2" d="M-8 0q-2-6 3-8 1-5 6-4 5-1 6 4 4 3 1 8-4 3-8 2-5 1-8-2Z"/><path class="tw-lf" d="M-6-3q0-5 4-6 4-3 7 1 0 4-4 5-4 2-7 0Z"/>'],
    [8, '<path class="tw-wool" d="M-6 3q-3-1-2-4 1-3 4-2 2-3 5-1 4-1 5 2 1 4-3 5Z"/><path class="tw-ink" d="M5-2l4-1 1 3-3 1.5ZM-4 3v3.5M3 3v3.5" />'],
    [9, '<path class="tw-sd" d="M-5 6 9 8 11 3Z"/><path class="tw-hay" d="M-7 6q-1-9 7-13 8 4 7 13Z"/><path class="tw-row" d="M-3 5-1.5-3M1 5V-4M4 5 3-2"/>'],
    [7, '<path class="tw-lf2" d="M-7 4q-1-5 3-5 1-4 5-2 5-1 5 3 3 1 1 4Z"/><path class="tw-bl" d="M-4 1h.1M0-1h.1M4 1h.1"/>']],
  bangla: [[16, `<path class="tw-sd" d="${PLOT}" transform="translate(1.5 2)"/><path class="tw-crop" d="${PLOT}"/><path class="tw-shoot" d="M-10 4v-5M-6 0v-5M-4 6V1M0-1v-5M2 5V0M6 2v-5M10 4v-5M9-2v-4M-11-2v-3"/>`],
    [10, '<path class="tw-sd" d="M-2 9 12 10 14 5Z"/><path class="tw-tkl" d="M0 9Q2-2-2-8"/><path class="tw-lf2" d="M-2-8Q-9-12-12-5-7-7-2-8ZM-2-8Q-5-15-11-14-6-11-2-8ZM-2-8Q2-16 8-13 2-11-2-8ZM-2-8Q6-11 9-3 4-7-2-8Z"/><path class="tw-lf" d="M-2-8Q-6-6-7 0-3-4-2-8ZM-2-8Q3-6 4-1-1-4-2-8Z"/>'],
    [9, '<path class="tw-ink" d="M-7-2q0-3 4-3h7l2-3 3 3-1.5 3L6 5H4V1H-3V5H-5V1q-2-1-2-3Z"/><path class="tw-wt" d="M6-8q3-3 4 0"/>'],
    [12, '<path class="tw-pond" d="M-11 0Q-10-7 0-7T11 0Q9 7 0 7T-11 0Z"/><path class="tw-lf" d="M-5 1a3 1.8 0 1 0 5-1l-2 .6ZM3-2a2.6 1.5 0 1 0 4-1l-2 .6Z"/><path class="tw-bl" d="M-3-2h.1M5 2h.1"/>'],
    [8, '<path class="tw-lf" d="M0 7q-3-9-9-10 0-3 9 3-1-8-5-11 7 1 6 9 2-6 8-6-6 3-7 15Z"/>']],
  desi: [[16, `<path class="tw-sd" d="${PLOT}" transform="translate(1.5 2)"/><path class="tw-crop" d="${PLOT}"/>${ROWS}<path class="tw-bl" d="M-9 1h.1M-4-4h.1M1 0h.1M6-5h.1M9 1h.1M-3 5h.1M4 5h.1"/>`],
    [9, '<path class="tw-sd" d="M-6 8 9 9 12 3Z"/><path class="tw-tkl" d="M0 8V0M0 3-4-3M0 2 5-4"/><path class="tw-lf2" d="M-11-2Q-10-8-4-9 2-13 7-8 12-7 11-2 5 0 0-2-6 1-11-2Z"/><path class="tw-lf" d="M-7-5Q-4-10 1-9 6-9 7-5 1-3-7-5Z"/>'],
    [9, '<path class="tw-wool" d="M-7-2q0-3 4-3l2-2 2 2h3l3-2 2 3-1.5 2L6 5H4V1H-3V5H-5V1q-2-1-2-3Z"/><path class="tw-wt" d="M6-7q2-3 4-1"/>'],
    [9, '<path class="tw-sd" d="M-5 6 9 8 11 3Z"/><path class="tw-hay" d="M-7 6V0Q0-10 7 0V6Z"/><path class="tw-row" d="M-6 1Q0-2 6 1M-6 4Q0 1 6 4"/>'],
    [7, '<path class="tw-lf2" d="M-1.6 7V-7q1.6-3 3.2 0V7ZM-6 1v-5h2v3.5h3V1ZM5 3v-6H7V5H1V3Z"/><path class="tw-bl" d="M0-8.5h.1"/>']],
};
const SHRINE = {
  // a stone lantern under a small roof
  '': '<path class="tw-sb" d="M-15 15h30l-3-5h-24Z"/><path class="tw-sw" d="M-9 10V-4H9V10Z"/><path class="tw-sr" d="M-16-3Q-8-6 0-19 8-6 16-3Z"/><circle class="tw-sl" cy="3" r="4.6"/><path class="tw-sr" d="M-1-19h2v-5h-2Z"/>',
  // an old banyan on a round platform, with clay horses at its foot
  bangla: '<path class="tw-sb" d="M-17 15q17 6 34 0l-3-6h-28Z"/><path class="tw-st" d="M-3 10q1-9-3-14h12q-4 5-3 14ZM-9 9V-4M9 9V-4"/><path class="tw-sg" d="M-18-4q-3-9 6-11 3-8 12-6 9-2 11 6 9 2 7 11-5 5-10 1-4 5-9 1-5 4-9-1-5 3-8-1Z"/><path class="tw-sl" d="M-13 13v-4l1-3 2 1-.6 2h3V13h-1.4v-2h-2.4v2ZM8 13v-4l1-3 2 1-.6 2h3V13H12v-2H9.6v2Z"/>',
  // a raised platform round a neem tree, with a lamp in its niche
  desi: '<path class="tw-sb" d="M-17 16V7h34v9Z"/><path class="tw-sw" d="M-17 7h34v2.6h-34Z"/><path class="tw-st" d="M-2.6 7q.8-6-2-11H5Q2 1 2.6 7Z"/><path class="tw-sg" d="M-14-5q-4-8 4-11 3-7 10-6 8-1 10 6 8 3 4 11-6 5-14 3-8 2-14-3Z"/><path class="tw-sl" d="M-3 14.6h6q-.6-3-3-5.6-2.4 2.6-3 5.6Z"/>',
};
const LANE_END = {
  '': '<path class="tw-hw" d="M-5 9-3.4-5h6.8L5 9Z"/><path class="tw-hr" d="M-4.6-5 0-10l4.6 5Z"/><path class="tw-ms" d="M-11-14 11 4M11-14-11 4"/><path class="tw-sail" d="M-11-14-9-16.500-1.500-10.500-3.500-8ZM11-14 13-11.500 5-5.500 3-8ZM11 4 9 6.500 1.500.5 3.500-2ZM-11 4-13 1.500-5-4.500-3-2Z"/>', // a windmill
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
/** Points along a drawn way (M L H V Q C, absolute), to find the open land beside it. */
function walk(d) {
  const out = []; let x = 0, y = 0;
  for (const [, c, n] of d.matchAll(/([MLHVQC])([^MLHVQCZ]*)/g)) {
    const v = (n.match(/-?\d*\.?\d+/g) || []).map(Number), a = c === 'H' ? [v[0], y] : c === 'V' ? [x, v[0]] : v;
    if (c === 'M') { [x, y] = a; out.push([x, y]); continue; }
    const p = [[x, y]]; for (let i = 0; i < a.length; i += 2) p.push([a[i], a[i + 1]]);
    for (let i = 1; i <= 8; i++) { let q = p; while (q.length > 1) q = q.slice(1).map((b, j) => [q[j][0] + (b[0] - q[j][0]) * i / 8, q[j][1] + (b[1] - q[j][1]) * i / 8]); out.push(q[0]); }
    [x, y] = p[p.length - 1];
  }
  return out;
}
const inside = (P, x, y) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on; };
/** The fields of a tile, planted: plots, trees and animals wherever no road, wall or building is. Always the same for the same tile. */
function planted(t, look) {
  const K = TILES[t], ways = (LANE[K.id] || []).flatMap(walk), towns = K.segs.filter(g => g.kind === 't').map(g => walk(TOWN[shapeOf(g.sides)].in).map(p => turned(p, firstOf(g.sides))));
  const put = [], mid = K.segs.some(g => g.kind === 's') ? 29 : K.id === 'mill' ? 21 : 0, kinds = LIFE[look];
  const room = (x, y, r) => Math.abs(x) + r < 50 && Math.abs(y) + r * 0.8 < 50 && Math.hypot(x, y) > mid + r * 0.6 && ways.every(p => Math.hypot(p[0] - x, p[1] - y) > r * 0.92 + 7)
    && towns.every(T => !inside(T, x, y) && T.every(p => Math.hypot(p[0] - x, p[1] - y) > r * 0.8 + 3)) && put.every(q => Math.hypot(q[0] - x, q[1] - y) > (q[2] + r) * 0.88);
  for (const [k, most] of [[0, 3], [1, 3], [3, 1], [2, 2], [4, 3]]) {
    let n = 0; const r = kinds[k][0];
    for (let i = 0; i < 40 && n < most; i++) { const x = ((t * 37 + i * 61 + k * 23) % 89) - 44, y = ((t * 53 + i * 29 + k * 41) % 87) - 43; if (room(x, y, r)) { put.push([x, y, r, k]); n++; } }
  }
  return put;
}
const LOOK = look => (look === 'bangla' || look === 'desi' ? look : '');

const made = new Map();
/** One tile, drawn around 0,0. Kept once made: a map redraws all its tiles at every tap. */
export function tileArt(t, r, look = '') { const k = `${t}/${r}/${look}`; if (!made.has(k)) made.set(k, drawn(t, r, look)); return made.get(k); }
function drawn(t, r, look) {
  const K = TILES[t], L = LOOK(look), up = (p, art, k = 1) => { const [x, y] = turned(p, r); return [y, `<g transform="translate(${x} ${y})${k === 1 ? '' : ` scale(${k})`}">${art}</g>`]; };
  let land = '', grow = ''; const stand = [];
  const towns = K.segs.filter(g => g.kind === 't');
  for (const [x, y, , k] of planted(t, L)) { const q = up([x, y], LIFE[L][k][1]); if (k) stand.push(q); else grow += q[1]; }
  for (const g of towns) {
    const W = TOWN[shapeOf(g.sides)], q = firstOf(g.sides), rot = q ? ` transform="rotate(${q * 90})"` : '';
    land += `<g${rot}><path class="tw-in" d="${W.in}"/>${W.wall ? `<path class="tw-cast" d="${W.wall}"/><path class="tw-wall" d="${W.wall}"/><path class="tw-bat" d="${W.wall}"/>` : ''}${W.post.map(([x, y]) => `<circle class="tw-post" cx="${x}" cy="${y}" r="5"/><circle class="tw-post2" cx="${x}" cy="${y}" r="2.4"/>`).join('')}</g>`;
    const m = K.market && MARKET_AT[K.id], big = W.great && !(m && Math.hypot(W.great[0] - m[0], W.great[1] - m[1]) < 24 && K.id !== 'heart'), G = K.id === 'heart' ? [-20, -8] : W.great;
    const gates = (GATE[K.id] || []).map(q => [q[0], q[1]]);
    W.homes.filter(p => { const [x, y] = turned(p, q); return !(m && Math.hypot(x - m[0], y - m[1]) < 17) && !(big && Math.hypot(p[0] - G[0], p[1] - G[1]) < 19) && gates.every(a => Math.hypot(x - a[0], y - a[1]) > 13); })
      .forEach((p, i) => stand.push(up(turned(p, q), HOUSE[L][(i * 2 + g.sides.length + q + t) % 3], 0.92)));
    if (big) stand.push(up(turned(G, q), `<path class="tw-sd" d="M-19 12 25 16 32 4 18-6Z"/>${GREAT[L]}`, W.great[1] === -4 ? 1.05 : 0.95));
  }
  const lanes = LANE[K.id] || [], lane = d => `<path class="tw-rb" d="${d}"/><path class="tw-r" d="${d}"/><path class="tw-rd" d="${d}"/>`;
  land += K.id === 'bridge' ? `${lane(lanes[0])}<path class="tw-under" d="M-9.5-13V13M9.5-13V13"/>${lane(lanes[1])}<path class="tw-rail" d="M-13-18Q-7-14-7 0T-13 18M13-18Q7-14 7 0T13 18"/>`
    : `${lanes.map(d => `<path class="tw-cast ln" d="${d}"/>`).join('')}${lanes.map(d => `<path class="tw-rb" d="${d}"/>`).join('')}${lanes.map(d => `<path class="tw-r" d="${d}"/><path class="tw-rd" d="${d}"/>`).join('')}`;
  if (MEET[K.id]) { const [x, y] = MEET[K.id]; land += `<circle class="tw-meet" cx="${x}" cy="${y}" r="10"/><path class="tw-lf" d="M${x - 5} ${y}a5 5 0 1 0 10 0a5 5 0 1 0-10 0z"/><circle class="tw-meet2" cx="${x}" cy="${y}" r="2.6"/>`; }
  for (const [x, y, side] of GATE[K.id] || []) land += `<rect class="tw-gate" x="${x - (side ? 5 : 10)}" y="${y - (side ? 10 : 5)}" width="${side ? 10 : 20}" height="${side ? 20 : 10}" rx="2"/><rect class="tw-arch" x="${x - (side ? 5 : 4)}" y="${y - (side ? 4 : 5)}" width="${side ? 10 : 8}" height="${side ? 8 : 10}"/>`;
  if (K.market) stand.push(up(MARKET_AT[K.id], STALL, 1.3));
  if (K.segs.some(g => g.kind === 's')) { land += '<circle class="tw-close" r="27"/><circle class="tw-close2" r="27"/>'; stand.push(up([0, 1], `<path class="tw-sd" d="M-15 15 22 20 30 8 14 2Z"/>${SHRINE[L]}`, 1.35)); }
  if (K.id === 'mill') stand.push(up([0, -3], LANE_END[L], 1.35));
  return `<rect class="tw-land" x="-50" y="-50" width="100" height="100"/>${LAND[L]}${grow}${r ? `<g transform="rotate(${r * 90})">${land}</g>` : land}${stand.sort((a, b) => a[0] - b[0]).map(a => a[1]).join('')}<rect class="tw-edge" x="-50" y="-50" width="100" height="100"/>`;
}
/** A helper: a round peg under a wide hat, in the player's colour with their mark. */
export const helperArt = (seat, mark, cls = '') => `<g class="tw-man c${seat} ${cls}"><circle class="tw-mh" r="15.6" cy="1"/><circle class="tw-mb" r="12.5" cy="1"/><path class="tw-hat" d="M-14-7.5Q0-12.5 14-7.5 9-11 7.5-12 6-19 0-19T-7.5-12Q-9-11-14-7.5Z"/><text y="6.5">${mark}</text></g>`;
/** A tile on its own, for the tile in hand and the How to play pictures. */
export const tileSVG = (t, r, look = '', over = '', cls = '') => `<svg class="tw-svg tw-one ${cls}" viewBox="-52 -52 104 104" aria-hidden="true">${tileArt(t, r, look)}${over}</svg>`;
