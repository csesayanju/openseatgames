// The river of Floodward as a drawn map: eight villages on alternate banks, in order from the hills to the sea. Drawn once for each of
// two shapes of board (wide: the river runs left to right; tall, for phones: top to bottom) and for each look.
// The signs with what each village needs are HTML on top (view.js); floodSVG adds the water that has come in.
import { put, puts, curve, line, river, waves, field, scatter, near } from '../scenery.js?v=my18135g';

const eight = f => Array.from({ length: 8 }, (_, i) => f(i, i % 2));
/** sign: the top middle of each village's sign (the bottom middle on the far bank of the wide map); art: where its houses stand; k: their size. */
export const SHAPES = {
  wide: { W: 800, H: 440, sw: 170, k: 1.05, rw: 26,
    sign: eight((i, low) => [92 + i * 88, low ? 306 : 128]), art: eight((i, low) => [92 + i * 88, low ? 294 : 180]),
    flow: [[-10, 236], [40, 214], ...eight((i, low) => [92 + i * 88, low ? 240 : 206]), [790, 222], [830, 222]], sea: [812, 222, 62, 150], hills: [[24, 200, 1.1], [60, 178, 0.8], [6, 262, 0.7]] },
  tall: { W: 336, H: 672, sw: 148, k: 0.78, rw: 18,
    sign: eight((i, right) => [right ? 261 : 75, 58 + i * 71]), art: eight((i, right) => [right ? 268 : 66, 52 + i * 71]),
    flow: [[170, -10], [176, 20], ...eight((i, right) => [right ? 176 : 160, 60 + i * 71]), [168, 620], [168, 660]], sea: [168, 652, 200, 42], hills: [[128, 26, 0.6], [214, 30, 0.75]] },
};
const VILLAGES = {
  classic: [['house', 'windmill'], ['tree', 'house'], ['church'], ['house', 'tree'], ['hut', 'house'], ['house', 'boat'], ['tall', 'house'], ['light', 'house']],
  desi: [['hut', 'hay'], ['temple', 'hut'], ['hut', 'boat'], ['hut', 'palm'], ['flat', 'hut'], ['tree', 'hut'], ['temple', 'flat'], ['hut', 'hay']],
  bangla: [['hut', 'palm'], ['chala', 'hut'], ['hut', 'nouka'], ['palm', 'hut'], ['hut', 'banana'], ['hut', 'hay'], ['chala', 'palm'], ['light', 'hut']],
};
const GROW = { classic: ['tree', 'bush', 'pine', 'bush', 'cow'], desi: ['bush', 'palm', 'hay', 'tree', 'cow'], bangla: ['palm', 'bush', 'tree', 'bush', 'banana'] };
const HILL = { classic: 'hill', desi: 'peak', bangla: 'tree' };

export function landSVG(name, look) {
  const s = SHAPES[name], { W, H, k, rw, art } = s, flow = curve(s.flow), [sx, sy, sa, sb] = s.sea, big = name === 'wide' ? 1 : 0.7;
  const inSea = (x, y, by) => ((x - sx) / (sa + by)) ** 2 + ((y - sy) / (sb + by)) ** 2 < 1;
  const free = (x, y) => y > 26 && y < H - 6 && x > 14 && x < W - 14 && !inSea(x, y, 14) && near(flow, x, y - 3) > rw / 2 + 13
    && !art.some(([a, b]) => Math.abs(x - a) < 50 * k && y > b - 36 && y < b + 18) && !s.sign.some(([a, b]) => Math.abs(x - a) < s.sw / 2 - 8 && y > b - (name === 'wide' && b < 200 ? 74 : 0) && y < b + (name === 'wide' && b < 200 ? 0 : 74));
  const fields = art.map(([x, y], i) => field(x + (i % 3 - 1) * 40 * k, y + (i % 2 ? 74 : 6) * k, 104 * k, 46 * k, i + 3, i % 2 ? 'sc-field' : 'sc-field2')).join('');
  const arrows = flow.filter((_, i) => i % 32 === 22).slice(0, -1).map(p => { const j = flow.indexOf(p), q = flow[j + 1]; return `<path class="fw-way" d="M-5-5 3 0-5 5" transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${(Math.atan2(q[1] - p[1], q[0] - p[0]) * 57.3).toFixed(0)})"/>`; }).join('');
  const ripples = []; for (let y = 8; y < H; y += 16) for (let x = 10; x < W; x += 34) if (inSea(x + (y % 3) * 9, y, -12)) ripples.push([x + (y % 3) * 9, y]);
  const houses = art.flatMap(([x, y], i) => VILLAGES[look][i].map((p, j, all) => [p, x + (all.length > 1 ? (j ? 24 : -20) : 0) * k, y + j * 2, k]));
  return `<svg class="fw-land ${name}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect class="sc-land" width="${W}" height="${H}"/>${fields}${s.hills.map(([x, y, z]) => put(HILL[look], x, y, z)).join('')}
    <ellipse class="sc-shore" cx="${sx}" cy="${sy}" rx="${sa}" ry="${sb}"/><path class="fw-bund" d="${line(flow)}" stroke-width="${rw + 13}"/>${river(flow, rw)}<ellipse class="sc-water" cx="${sx}" cy="${sy}" rx="${sa}" ry="${sb}"/>${waves(ripples)}${arrows}
    ${puts([...scatter(W, H, name === 'wide' ? 36 : 25, GROW[look], free, 5).map(p => [p[0], p[1], p[2], p[3] * big]), ...houses])}</svg>`;
}
/** The water over the villages: rising at the bank of a village in danger, all over one that has flooded. */
export function floodSVG(name, wet, risk) {
  const s = SHAPES[name], { k } = s;
  const pool = ([x, y], full) => `<g class="fw-pool ${full ? 'full' : ''}" transform="translate(${x} ${y}) scale(${k})">${full ? '<path class="w" d="M-60-6q10-7 20 0t20 0 20 0 20 0 20 0 20 0V8Q0 22-60 8z"/><path class="sc-wave" d="M-44 3q4.500-4 9 0t9 0M-6 5q4.500-4 9 0t9 0M28 2q4.500-4 9 0t9 0"/>'
    : '<path class="w" d="M-46 3q8-6 16 0t16 0 16 0 16 0 16 0 12 0Q28 13 0 13T-46 3z"/>'}</g>`;
  return `<svg class="fw-flood ${name}" viewBox="0 0 ${s.W} ${s.H}" aria-hidden="true">${s.art.map((a, i) => (wet.has(i) ? pool(a, true) : risk.has(i) ? pool(a, false) : '')).join('')}</svg>`;
}
