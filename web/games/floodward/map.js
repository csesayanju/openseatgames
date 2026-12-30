// The river of Floodward as a drawn map: eight villages on alternate banks, in order from the hills to the sea. Drawn once for each of
// two shapes of board (wide: the river runs left to right; tall, for phones: top to bottom) and for each look.
// The signs with what each village needs are HTML on top (view.js); floodSVG adds the water that has come in.
import { put, puts, curve, line, river, waves, field, scatter, near, sea, contours, stage, grain, sheet } from '../scenery.js?v=my93iful';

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
/** This river's own pieces, beside the shared ones (view.js puts them in the page once). The feet are at 0,0. */
export const PIECES_FW = {
  stilt: '<path class="t" d="M-13 0v-9h2.5V0zM-1.5 0v-9h2.5V0zM10 0v-9h2.5V0z"/><path class="s" d="M-17-11h34v3h-34z"/><path class="w" d="M-12-11v-11h24v11z"/><path class="w2" d="M3-11v-11h9v11z"/><path class="d" d="M-6-11v-8h6v8z"/><path class="r2" d="M-17-20-9-32H9l8 12z"/><path class="n k" d="M-11-24H11M-7-28H7"/>',
  jetty: '<path class="t" d="M-17-3h34v3h-34zM-14 0h2.5v7H-14zM-2 0H.5v7H-2zM10 0h2.5v7H10z"/><path class="n k" d="M-6-3V0M5-3V0"/>',
  pump: '<path class="s" d="M-12 0v-13H8V0z"/><path class="r" d="M-14-13-2-22l12 9z"/><path class="d" d="M-7 0v-7h6v7z"/><path class="l3" d="M8-6h9v8h-4v-4H8z"/>',
  bags: '<path class="y" d="M-15 0q-2-6 3-6h7q4 0 3 6zM-1 0q-2-6 3-6h7q4 0 3 6zM-8-6q-2-6 3-6h7q4 0 3 6z"/>',
  shrine: '<path class="s" d="M-15 0h30l-3-5h-24z"/><path class="w" d="M-9-5v-11H9v11z"/><path class="d" d="M-3-5v-7h6v7z"/><path class="r" d="M-13-15Q-4-20 0-33 4-20 13-15z"/><path class="g" d="M-1.5-33h3v-6l5 2.5-5 2z"/>',
  net: '<path class="t" d="M-1.5 2-1-24h2.5L1.5 2z"/><path class="n k" d="M0-23-16-6M0-23 16-6M0-23V-4M-16-6Q0 4 16-6M-9-13q9 5 18 0" stroke-width="1.6"/>',
};
/* What stands in each village, from the hills to the sea, and what waits at its bank. */
const VILLAGES = {
  classic: [['house', 'windmill', 'hay'], ['tree', 'house', 'cow'], ['church', 'house'], ['pump', 'house', 'tree'], ['stilt', 'house', 'hay'], ['stilt', 'net', 'hut'], ['tall', 'house', 'stall'], ['light', 'stilt', 'net']],
  desi: [['hut', 'cow', 'hay'], ['temple', 'hut', 'palm'], ['hut', 'net', 'stilt'], ['hut', 'palm', 'stall'], ['flat', 'hut', 'pump'], ['shrine', 'hut', 'tree'], ['temple', 'flat', 'stall'], ['stilt', 'hut', 'net']],
  bangla: [['stilt', 'palm', 'hay'], ['chala', 'hut', 'banana'], ['stilt', 'net', 'hut'], ['shrine', 'stilt', 'palm'], ['hut', 'banana', 'stilt'], ['stilt', 'hay', 'cow'], ['chala', 'hut', 'palm'], ['light', 'stilt', 'net']],
};
const BANK = { classic: ['bags', 'boat'], desi: ['boat', 'bags'], bangla: ['nouka', 'bags'] };
const GROW = { classic: ['tree', 'bush', 'pine', 'bush', 'cow'], desi: ['bush', 'palm', 'hay', 'tree', 'cow'], bangla: ['palm', 'bush', 'tree', 'bush', 'banana'] };
const HILL = { classic: 'hill', desi: 'peak', bangla: 'tree' };

/* The storm: cut clouds pushed in from the top, with rain below them. */
const cloud = (x, y, k, c) => sheet(`M${(x - 46 * k).toFixed(1)} ${y}${[[13, -14, 11], [18, -12, 13], [22, 0, 13], [20, 8, 12], [16, 18, 10]].map(([a, b, r]) => `a${(r * k).toFixed(1)} ${(r * k).toFixed(1)} 0 0 1 ${(a * k).toFixed(1)} ${(b * k).toFixed(1)}`).join('')}z`, c, 2, 5) + `<path class="fw-rain" d="${[-34, -20, -6, 8, 22, 36].map((a, i) => `M${(x + a * k).toFixed(1)} ${(y + (5 + i % 2 * 5) * k).toFixed(1)}l${(-4 * k).toFixed(1)} ${(13 * k).toFixed(1)}`).join('')}"/>`;
/** Which way the river runs. */
const arrowsOf = flow => flow.filter((_, i) => i % 32 === 22).slice(0, -1).map(p => { const j = flow.indexOf(p), q = flow[j + 1]; return `<path class="fw-way" d="M-5-5 3 0-5 5" transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${(Math.atan2(q[1] - p[1], q[0] - p[0]) * 57.3).toFixed(0)})"/>`; }).join('');
export function landSVG(name, look) {
  const s = SHAPES[name], { W, H, k, rw, art } = s, flow = curve(s.flow), [sx, sy, sa, sb] = s.sea, big = name === 'wide' ? 1 : 0.7;
  const inSea = (x, y, by) => ((x - sx) / (sa + by)) ** 2 + ((y - sy) / (sb + by)) ** 2 < 1;
  const free = (x, y) => y > 26 && y < H - 6 && x > 14 && x < W - 14 && !inSea(x, y, 14) && near(flow, x, y - 3) > rw / 2 + 13
    && !art.some(([a, b]) => Math.abs(x - a) < 50 * k && y > b - 36 && y < b + 18) && !s.sign.some(([a, b]) => Math.abs(x - a) < s.sw / 2 - 8 && y > b - (name === 'wide' && b < 200 ? 74 : 0) && y < b + (name === 'wide' && b < 200 ? 0 : 74));
  const fields = art.map(([x, y], i) => field(x + (i % 3 - 1) * 40 * k, y + (i % 2 ? 74 : 6) * k, 104 * k, 46 * k, i + 3, i % 2 ? 'sc-field' : 'sc-field2')).join('');
  const ripples = []; for (let y = 8; y < H; y += 16) for (let x = 10; x < W; x += 34) if (inSea(x + (y % 3) * 9, y, -12)) ripples.push([x + (y % 3) * 9, y]);
  const houses = art.flatMap(([x, y], i) => VILLAGES[look][i].map((p, j, all) => [p, x + (all.length > 2 ? [-6, 26, -36][j] : [-12, 24][j]) * k, y + [0, 3, 2][j], k * [1.22, 0.95, 0.9][j]]));
  // at the water's edge of each village: a jetty, with a boat or a wall of bags
  const banks = art.flatMap(([x, y], i) => { const wide = name === 'wide', to = i % 2 ? 1 : -1, at = flow.reduce((m, p) => ((wide ? Math.abs(p[0] - x) < Math.abs(m[0] - x) : Math.abs(p[1] - y - 14) < Math.abs(m[1] - y - 14)) ? p : m)); const [bx, by] = wide ? [at[0] + 34, at[1] + to * (rw / 2 + 9)] : [at[0] + to * (rw / 2 + 12), at[1]]; return [['jetty', bx, by, k * 0.9], [BANK[look][i % 2], bx + (wide ? 14 : to * 5), by + (i % 2 ? -5 : 4), k * 0.7]]; });
  return `<svg class="fw-land ${name}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect class="sc-land" width="${W}" height="${H}"/>${contours([[0.2, 0.16, 0.15], [0.72, 0.86, 0.18], [0.5, 0.12, 0.13], [0.24, 0.88, 0.17], [0.88, 0.2, 0.12]].map(([x, y, r]) => [x * W, y * H, r * Math.min(W, H)]), 8)}${fields}${s.hills.map(([x, y, z]) => put(HILL[look], x, y, z)).join('')}
    <path class="sc-under ln" d="${line(flow)}" stroke-width="${rw + 13}" transform="translate(1.500 4)"/><path class="fw-bund" d="${line(flow)}" stroke-width="${rw + 13}"/>${river(flow, rw)}${sea(sx, sy, sa, sb, 6)}${waves(ripples)}${arrowsOf(flow)}
    ${puts([...scatter(W, H, name === 'wide' ? 36 : 25, GROW[look], free, 5).map(p => [p[0], p[1], p[2], p[3] * big]), ...houses, ...banks])}${stage(W, H, name === 'wide' ? 15 : 9, 7)}${(name === 'wide' ? [[96, 30, 1.1], [236, 20, 0.9], [420, 32, 1.25], [596, 20, 0.9], [716, 32, 1.1]] : [[52, 17, 0.7], [270, 18, 0.72]]).map((c, i) => cloud(...c, i % 2 ? 'fw-c2' : 'fw-c1')).join('')}${grain(W, H)}</svg>`;
}
/**
 * The water that has come in. up (0 to 1): how far the whole river has swollen; wet: villages under water, their roofs
 * just showing; risk: villages where it stands at the doors.
 */
export function floodSVG(name, wet, risk, up = 0) {
  const s = SHAPES[name], { k } = s, wide = name === 'wide', flow = curve(s.flow), d = line(flow), w = s.rw + up * (wide ? 34 : 24);
  const pool = ([x, y], full, i) => `<g class="fw-pool ${full ? 'full' : ''}" transform="translate(${x} ${y}) scale(${k})">${full ? `<path class="e" d="M-68-9q9-9 19-2 10-9 20-1 10-9 20 0 10-9 20 0 10-9 20 0 10-8 20 1 10-7 18 3 8 13-8 20-60 14-122 0-16-8-7-21z"/><path class="w" d="M-62-8q8-7 17 0 9-8 18 0 9-8 18 0 9-8 18 0 9-8 18 0 9-8 18 0 9-7 17 2 6 11-8 16-56 12-110 0-14-7-6-18z"/><path class="sc-wave" d="M-44 3q4.5-4 9 0t9 0M-6 5q4.5-4 9 0t9 0M28 2q4.5-4 9 0t9 0"/><g class="drift" transform="translate(${i % 2 ? -44 : 40} 2)"><path class="b" d="M-9-5h18l-3 6H-6z"/><path class="p" d="M-2.5-5v-6h5v6z"/><circle class="p" cy="-13" r="2.6"/></g>`
    : '<path class="e" d="M-52 0q9-8 18-1 9-8 18 0 9-8 18 0 9-8 18 0 9-8 18 0 9-6 14 2Q30 17 0 17T-52 0z"/><path class="w" d="M-46 3q8-7 16 0 8-7 16 0 8-7 16 0 8-7 16 0 8-7 16 0 7-5 12 0Q28 13 0 13T-46 3z"/><path class="sc-wave" d="M-28 6q4.500-4 9 0t9 0M8 7q4.500-4 9 0t9 0"/>'.replace(/4\.500/g, '4.5')}</g>`;
  return `<svg class="fw-flood ${name}" viewBox="0 0 ${s.W} ${s.H}" aria-hidden="true">${up > 0.04 ? `<path class="fw-swell e" d="${d}" stroke-width="${(w + 6).toFixed(1)}"/><path class="fw-swell" d="${d}" stroke-width="${w.toFixed(1)}"/><path class="fw-swell in" d="${d}" stroke-width="${(w * 0.55).toFixed(1)}"/>${arrowsOf(flow)}` : ''}${s.art.map((a, i) => (wet.has(i) ? pool(a, true, i) : risk.has(i) ? pool(a, false, i) : '')).join('')}</svg>`;
}
