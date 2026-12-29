// The guild town of Masterhall as a drawn map: eight workshops along two streets round the square, with the river on the clay side.
// One town for each look (an old guild town, a craft bazaar, and Kumartuli by the Ganga), in two shapes: wide, and tall for phones.
// The signs with what a job gives are HTML on top (view.js); the workers stand in front of the workshop they were sent to.
import { SHOPS } from './engine.js?v=my93iful';
import { put, puts, curve, road, river, bridges, field, scatter, near, person, markOf, contours, stage, grain } from '../scenery.js?v=my93iful';

/** at: the foot of each workshop, in the order of SHOPS; its sign hangs just below. home: the square the workers come from. */
export const SHAPES = {
  wide: { W: 800, H: 490, k: 1, sw: 176, sh: 104, at: [104, 302, 498, 696].flatMap(x => [[x, 96]]).concat([104, 302, 498, 696].map(x => [x, 344])), home: [400, 246],
    main: [[-10, 252], [120, 244], [260, 250], [400, 244], [540, 250], [680, 244], [810, 252]], water: [[14, -10], [26, 70], [10, 150], [24, 240], [8, 330], [22, 400], [10, 504]] },
  tall: { W: 336, H: 790, k: 0.82, sw: 152, sh: 100, at: [0, 1, 2, 3].flatMap(r => [[86, 66 + r * 188], [252, 66 + r * 188]]), home: [169, 386],
    main: [[169, -10], [165, 100], [172, 230], [165, 386], [172, 510], [165, 640], [169, 800]], water: [[8, -10], [15, 90], [4, 200], [13, 330], [5, 460], [12, 620], [6, 800]] },
};
const pot = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0C-11-5-9-13-4-14v-3h8v3c5 1 7 9 2 14z" style="fill:var(--${c})"/></g>`;
const log = (x, y) => `<path class="t" d="M${x}-${y + 5}h26v10h-26z"/><circle class="y" cx="${x}" cy="-${y}" r="5"/><circle class="k n" cx="${x}" cy="-${y}" r="2.2"/>`;
/** This game's own drawings, added to the shared ones. */
export const CRAFT = {
  pit: '<ellipse class="t" cy="-7" rx="42" ry="13"/><path class="mh-clay" d="M-30-5q4-15 16-13 4-9 13-5 11-6 16 5 11 0 13 12-12 8-30 8T-30-5z"/><path class="k n" d="M22-12 38-40" stroke-width="2.400"/><path class="s" d="m20-6-3-11 8 3z"/><path class="t" d="M-46-2l2-13h16l2 13z"/><path class="mh-clay" d="M-45-14q8-9 18 0z"/>',
  ghat: '<path class="s" d="M-44 0h70v-5h-70zM-38-5h58v-5h-58zM-32-10h46v-5h-46z"/><path class="mh-clay" d="M-22-14q4-13 14-11 9-6 14 2 9 1 9 9z"/><use href="#sc-nouka" transform="translate(38 4) scale(1.100)"/><use href="#sc-palm" transform="translate(-42 -2) scale(1.300)"/>',
  logs: `<path class="r" d="M-6-34 14-50l32 16z"/><path class="k n" d="M0-34V0M40-34V0" stroke-width="2.400"/>${log(-40, 5)}${log(-10, 5)}${log(14, 5)}${log(-26, 14)}${log(4, 14)}${log(-12, 23)}`,
  colour: `<use href="#sc-house" transform="translate(6 -4) scale(2)"/>${pot(-30, 2, 'pig', 1.2)}${pot(-14, 4, 'gold')}${pot(30, 4, 'clay')}${pot(42, 1, 'good', 1.1)}`,
  rang: `<use href="#sc-flat" transform="translate(2 -4) scale(2.100)"/><path style="fill:var(--pig)" d="M-28-34h8v16h-8z"/><path style="fill:var(--gold)" d="M-18-34h8v13h-8z"/><path style="fill:var(--good)" d="M-8-34h8v17h-8z"/>${pot(-34, 3, 'pig', 1.2)}${pot(36, 3, 'gold', 1.2)}`,
  bench: '<path class="k n" d="M-38 0v-34M38 0v-34M0 0v-34" stroke-width="2.400"/><path class="r" d="M-46-32-30-52h60l16 20z"/><path class="t" d="M-34-14h68v5h-68zM-30-9h4v9h-4zM26-9h4v9h-4z"/><path class="g" d="M-24-14q0-10 6-10t6 10z"/><path class="g" d="M-4-14q0-12 7-12t7 12z"/><path class="s" d="M17-20h9v2h-3v4h-3v-4h-3z"/>',
  shola: '<path class="k n" d="M-38 0v-32M38 0v-32" stroke-width="2.600"/><path class="r2" d="M-48-28Q0-44 48-28L32-52Q0-62-32-52z"/><path class="t" d="M-34-4h68v4h-68z"/><path class="y" d="M-28-4l3-14h8l3 14zM12-4l3-14h8l3 14z"/><circle class="y" cx="-21" cy="-22" r="4.500"/><circle class="y" cx="19" cy="-22" r="4.500"/><path class="mh-clay" d="M-6-4l3-18h7l3 18z"/><circle class="mh-clay" cx=".5" cy="-26" r="5"/><path class="g" d="M-5-29 .5-38 6-29z"/>',
  desk: '<use href="#sc-tall" transform="translate(-6 0) scale(1.750)"/><path class="k n" d="M26 0v-40" stroke-width="2.400"/><path class="s" d="M14-46h26v24H14z"/><path class="k n" d="M18-40h18M18-35h18M18-30h11" stroke-width="1.400"/>',
  bahi: '<use href="#sc-flat" transform="translate(-4 0) scale(1.900)"/><path class="k n" d="M30 0v-40" stroke-width="2.400"/><path class="r" d="M18-46h26v24H18z"/><path class="s" d="M21-43h9v18h-9zM32-43h9v18h-9z"/><path class="k n" d="M23-38h5M23-34h5M34-38h5M34-34h5"/>',
  cart: '<use href="#sc-gate" transform="translate(-16 -2) scale(1.250)"/><path class="t" d="M4-14h34v6H4zM38-12l12-4"/><path class="y" d="M6-14q2-14 16-14t14 14z"/><circle class="s" cx="13" cy="-4" r="6"/><circle class="s" cx="31" cy="-4" r="6"/><path class="k n" d="M13-10V2M7-4h12M31-10V2M25-4h12"/>',
  idolcart: '<use href="#sc-chala" transform="translate(-26 -2) scale(1)"/><path class="t" d="M-2-14h44v6H-2z"/><path class="r" d="M4-14v-24q16-14 32 0v24z"/><path class="g" d="M15-14l2-14h7l2 14z"/><circle class="g" cx="20.5" cy="-31" r="4"/><circle class="s" cx="8" cy="-4" r="6"/><circle class="s" cx="32" cy="-4" r="6"/><path class="k n" d="M8-10V2M2-4h12M32-10V2M26-4h12"/>',
  row: '<use href="#sc-stall" transform="translate(-26 -8) scale(1.500)"/><use href="#sc-stall" transform="translate(28 -8) scale(1.500)"/><use href="#sc-stall" transform="translate(0 0) scale(1.700)"/>',
  door: '<use href="#sc-gate" transform="scale(1.600)"/>',
  lane: '<use href="#sc-hut" transform="translate(-30 -2) scale(1.300)"/><use href="#sc-flat" transform="translate(30 -2) scale(1.400)"/><path class="k n" d="M-12 0v-36M14 0v-36" stroke-width="2.400"/><path class="r" d="M-18-44h38v10h-38z"/>',
  well: '<ellipse class="s" rx="17" ry="6"/><path class="s" d="M-11-1v-7h22v7q-11 5-22 0z"/><ellipse class="sc-water" cy="-8" rx="11" ry="3.500"/><path class="w" d="M-2-8v-13h4v13z"/><circle class="g" cy="-23" r="3.500"/>',
};
const ART = { classic: ['pit', 'logs', 'colour', 'bench', 'desk', 'cart', 'row', 'door'], desi: ['pit', 'logs', 'rang', 'bench', 'bahi', 'cart', 'row', 'door'], bangla: ['ghat', 'logs', 'rang', 'shola', 'bahi', 'idolcart', 'row', 'lane'] };
const TOWN = { classic: ['house', 'tall', 'house', 'tree', 'tall', 'pine'], desi: ['flat', 'flat', 'tall', 'tree', 'flat', 'bush'], bangla: ['hut', 'flat', 'palm', 'house', 'hut', 'tree'] };

export function landSVG(name, look) {
  const { W, H, k, at, home, sw, sh } = SHAPES[name], wide = name === 'wide', main = curve(SHAPES[name].main), flow = curve(SHAPES[name].water);
  const lanes = at.map(([x, y], i) => { const side = x + (i % 2 ? -99 : 99); return curve(wide ? [[side, 248], [side, i < 4 ? y + 42 : y - 34], [x, y + 3]] : [[168, y + 12], [x, y + 3]]); }); // up between the signs to each door
  const free = (x, y) => y > 34 && y < H - 4 && x > 34 && x < W - 16 && near(main, x, y - 5) > (wide ? 18 : 26) && near(flow, x, y) > 20 && lanes.every(l => near(l, x, y - 4) > 13) && Math.hypot(x - home[0], y - home[1]) > 46 * k
    && !at.some(([a, b]) => Math.abs(x - a) < sw / 2 + 14 && y > b - 60 * k && y < b + sh + (wide ? 26 : 44));
  const yards = at.map(([x, y], i) => field(x, y - 6 * k, 170 * k, 44 * k, i + 11, i % 2 ? 'sc-field' : 'sc-field2')).join('');
  return `<svg class="mh-ground ${name}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect class="sc-land" width="${W}" height="${H}"/>${contours([[0.18, 0.5, 0.1], [0.62, 0.5, 0.12], [0.86, 0.93, 0.13], [0.4, 0.06, 0.12]].map(([x, y, r]) => [x * W, y * H, r * Math.min(W * 1.4, H)]), 6)}${yards}${river(flow, wide ? 30 : 20)}${stage(W, H, wide ? 15 : 8, 9)}${lanes.map(l => road(l, 7)).join('')}${road(main, wide ? 18 : 15)}
    ${wide ? bridges(main, flow, 18, 30) : ''}<ellipse class="mh-square" cx="${home[0]}" cy="${home[1]}" rx="${44 * k}" ry="${19 * k}"/>
    ${puts([...scatter(W, H, wide ? 32 : 22, TOWN[look], free, 4).map(p => [p[0], p[1], p[2], p[3] * (wide ? 1 : 0.72)]), ['well', home[0], home[1] + 4, k], ...at.map(([x, y], i) => [ART[look][i], x, y, k])])}${grain(W, H)}</svg>`;
}
/** Where the j-th of n workers stands at a workshop (or -1: at the square, on the way from home). */
export function spot(name, shop, j = 0, n = 1) {
  const { at, home, k } = SHAPES[name]; if (shop < 0) return home;
  return [at[shop][0] + (j - (n - 1) / 2) * Math.min(21, 150 / n) * k, at[shop][1] + 6];
}
/** The way from the square to a workshop: along the main street, up the lane between the signs, to the spot b. */
export function walk(name, shop, b) {
  const { at, home } = SHAPES[name], [x, y] = at[shop], side = x + (shop % 2 ? -99 : 99);
  return name === 'wide' ? [home, [side, home[1]], [side, shop < 4 ? y + 42 : y - 34], b] : [home, [168, y + 12], b];
}
/** The workers out on a job. at: { shop: [{ key, p, sk }] }; they carry their house's letter. */
export function workersSVG(name, at, names) {
  const { W, H } = SHAPES[name];
  return `<svg class="mh-ground top ${name}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${SHOPS.map((s, i) => at[s].map((w, j) => { const [x, y] = spot(name, i, j, at[s].length); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g data-man="${w.key}">${person(w.p, markOf(names, w.p))}</g></g>`; }).join('')).join('')}</svg>`;
}
