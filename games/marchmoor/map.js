// The map of Marchmoor: 34 regions in 6 provinces round two lochs, drawn for this game. Pure data, shared by the server
// (who borders whom) and the browser (where things are; the shapes come from draw.js).
// The land is a grid of 7 rows and 6 columns, every second row half a step to the right. A letter is a province, "." is water.
const PLAN = [
  'AA.BBB',
  'AA.BBB',
  '.CCDD.',
  'CCDDD.',
  'CC.DEE',
  '.FFFEE',
  'FFFF.E',
];
export const COLS = 6, ROWS = PLAN.length;
/** Region names, in reading order: row by row, left to right. */
const NAMES = ['Gorsey', 'Larkstep', 'Ottermere', 'Millrace', 'Swanny', 'Windle', 'Hob End', 'Pikewell', 'Eelbeck', 'Dabchick', 'Turfgate', 'Bogle', 'Cairnie', 'Ravenry', 'Kettle', 'Sedgely', 'Stonelap', 'Crownhow', 'Thunder',
  'Fenwash', 'Mossbar', 'Goatstep', 'Saltrigg', 'Gullpost', 'Heatherby', 'Bramble', 'Foxlea', 'Cockle', 'Shingle', 'Barrow', 'Beeside', 'Thistle', 'Wetherly', 'Lamphead'];
/** Every region: { name, p: province, row, col }. */
export const REGIONS = [];
PLAN.forEach((line, row) => [...line].forEach((c, col) => { if (c !== '.') REGIONS.push({ name: NAMES[REGIONS.length], p: 'ABCDEF'.indexOf(c), row, col }); }));
/** The region on a place of the grid, or -1 (water, or off the map). */
export const at = (row, col) => REGIONS.findIndex(r => r.row === row && r.col === col);
/** The six places round a place of the grid. */
export const around = (row, col) => { const k = row % 2 ? 0 : -1; return [[row, col - 1], [row, col + 1], [row - 1, col + k], [row - 1, col + k + 1], [row + 1, col + k], [row + 1, col + k + 1]]; };
const R = name => NAMES.indexOf(name), pairs = xs => xs.map(([a, b]) => [R(a), R(b)]);
/** Crags: regions side by side with no way between them. */
export const CRAGS = pairs([['Windle', 'Turfgate'], ['Pikewell', 'Cairnie'], ['Bogle', 'Cairnie'], ['Crownhow', 'Saltrigg'], ['Goatstep', 'Bramble']]);
/** Ferries: ways across the water. */
export const FERRIES = pairs([['Larkstep', 'Ottermere'], ['Dabchick', 'Gullpost'], ['Fenwash', 'Barrow'], ['Wetherly', 'Lamphead']]);
const has = (list, a, b) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
/** For every region, the regions it can march to. */
export const NEXT = REGIONS.map((r, i) => {
  const land = around(r.row, r.col).map(([y, x]) => at(y, x)).filter(j => j >= 0 && !has(CRAGS, i, j));
  return [...land, ...FERRIES.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : []))].sort((a, b) => a - b);
});
/** The provinces: name, what holding all of it is worth, its regions, and which of them touch another province. */
export const PROVINCES = [['Gorsehead', 2], ['Merefold', 4], ['Peatside', 4], ['Stonecrown', 4], ['Saltmarch', 3], ['Heatherlow', 5]].map(([name, bonus], p) => {
  const land = REGIONS.flatMap((r, i) => (r.p === p ? [i] : []));
  return { name, bonus, land, edge: land.filter(i => NEXT[i].some(j => REGIONS[j].p !== p)) };
});
