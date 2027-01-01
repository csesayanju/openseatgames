// The fairground of Hopnight as a drawn map at night: six stalls along a lit promenade, for each look (an English fair, a Dussehra
// mela, and Kolkata's pandals during Durga Puja). Two shapes of the same map: wide, and tall for phones. The signs with the points
// are HTML on top (view.js); the visitors walk about on the map.
import { put, puts, road, curve, field, scatter, near, person, markOf, contours, stage, grain, sheet, far, line as way } from '../scenery.js?v=myctotmw';

/** at: the foot of each stall; its sign hangs just below. gate: where everyone comes in. */
export const SHAPES = {
  wide: { W: 800, H: 452, k: 1, at: [[140, 126], [400, 126], [660, 126], [140, 350], [400, 350], [660, 350]], gate: [270, 240],
    walk: [[-10, 238], [130, 232], [270, 240], [400, 234], [530, 240], [670, 232], [810, 238]], side: [270, 530], sw: 178, sh: 86 },
  tall: { W: 336, H: 546, k: 0.8, at: [[84, 88], [252, 88], [84, 268], [252, 268], [84, 448], [252, 448]], gate: [168, 520],
    walk: [[168, -10], [164, 90], [172, 180], [164, 270], [172, 360], [164, 450], [168, 560]], side: [168], sw: 150, sh: 84 },
};
const bulbs = (n, f) => Array.from({ length: n }, (_, i) => { const [x, y] = f(i / (n - 1)); return `<circle class="hn-bulb hn-b${i % 3}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2"/>`; }).join('');
const burst = (x, y, r, c) => `<path class="hn-burst hn-b${c}" d="${Array.from({ length: 10 }, (_, i) => { const a = i * 0.628; return `M${(x + Math.cos(a) * r * 0.35).toFixed(1)} ${(y + Math.sin(a) * r * 0.35).toFixed(1)}L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`; }).join('')}"/>`;
const dancer = (x, y, c) => `<path class="hn-fig hn-b${c}" d="M${x - 5} ${y}l3-10h4l3 10z"/><circle class="hn-fig hn-b${c}" cx="${x}" cy="${y - 13}" r="2.600"/><path class="k n" d="M${x - 2} ${y - 9}l-5-5M${x + 2} ${y - 9}l5-5"/>`;
/** This game's own drawings, added to the shared ones. */
export const FAIR = {
  wheel: `<path class="k n" d="M-20 0 0-52 20 0M-12-20h24" stroke-width="3"/><circle class="k n" cy="-52" r="38" stroke-width="3"/><circle class="k n" cy="-52" r="31"/><path class="k n" d="${[0, 1, 2, 3].map(i => { const a = i * 0.785; return `M${(Math.cos(a) * 38).toFixed(1)} ${(-52 + Math.sin(a) * 38).toFixed(1)}L${(-Math.cos(a) * 38).toFixed(1)} ${(-52 - Math.sin(a) * 38).toFixed(1)}`; }).join('')}"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * 0.785; return `<path class="hn-fig hn-b${i % 3}" d="M${(Math.cos(a) * 38 - 6).toFixed(1)} ${(-52 + Math.sin(a) * 38).toFixed(1)}h12l-2 8h-8z"/>`; }).join('')}${bulbs(17, t => [Math.cos(t * 6.283) * 34, -52 + Math.sin(t * 6.283) * 34])}<circle class="g" cy="-52" r="4"/>`,
  carousel: `<path class="s" d="M-42-3h84v5h-84z"/><path class="k n" d="M-34-3v-38M-17-3v-38M0-3v-38M17-3v-38M34-3v-38" stroke-width="1.600"/>${[-26, -9, 9, 26].map((x, i) => `<path class="hn-fig hn-b${i % 3}" d="M${x - 8}-${14 + i % 2 * 6}q0-5 5-5h6l4-5 2 2-1 6q0 5-3 5l2 6h-2l-3-5h-6l-3 5h-2z"/>`).join('')}<path class="r" d="M-44-40 0-68l44 28z"/><path class="w" d="M-26-40 0-68l-8 28zM8-40 0-68l26 28z"/><path class="r2" d="M-44-40h88v5h-88z"/>${bulbs(11, t => [-40 + t * 80, -37])}<path class="n k" d="M0-68v-8"/><path class="r" d="M0-76l9 3-9 3z"/>`,
  fortune: `<path class="r2" d="M-36 0-28-32 0-70l28 38L36 0z"/><path class="w" d="M-14 0-10-32 0-70l10 38L14 0z"/><path class="d" d="M0-30Q-9-16-10 0h20Q9-16 0-30z"/><circle class="g" cy="-9" r="5"/><path class="r" d="M-31-34q7 7 14 0 8 7 17 0 9 7 17 0 7 7 14 0l-3-6h-56z"/><path class="g" d="M3-80a6 6 0 1 0 4 9 7 7 0 0 1-4-9z"/>`,
  sparks: `<path class="n h" d="M-64 0Q-44-6-24-24T14-34 64 0z"/><path class="n h2" d="M14-34Q0-22 18-14T30 0h34Q46-22 14-34z"/><path class="k n" d="M-6-30v-10M6-33v-12M-18-22v-8"/>${burst(-24, -62, 18, 0)}${burst(14, -76, 22, 1)}${burst(42, -50, 14, 2)}`,
  food: `<use href="#sc-stall" transform="translate(-30 -6) scale(1.500)"/><use href="#sc-stall" transform="translate(31 -6) scale(1.500)"/><use href="#sc-stall" transform="translate(0 0) scale(1.700)"/><path class="hn-steam" d="M-4-42q-5-5 0-10t0-10M6-42q5-5 0-10t0-10"/>`,
  show: `<use href="#sc-stage" transform="scale(1.750)"/>${bulbs(9, t => [-34 + t * 68, -33])}`,
  ravan: `<path class="r" d="M-22 0-14-34h28L22 0z"/><path class="g" d="M-18-14h36v5h-36zM-15-27h30v4h-30z"/><path class="r2" d="M-14-34-34-22l-3-4 20-14zM14-34l20 12 3-4-20-14z"/><path class="s" d="m36-26 9-22 2 1-7 23z"/>${[-4, -3, -2, -1, 1, 2, 3, 4, 0].map(i => `<circle class="${i ? 'w2' : 'w'}" cx="${i * 9}" cy="${i ? -45 : -47}" r="${i ? 5 : 8}"/><path class="g" d="M${i * 9 - (i ? 5 : 8)}-${i ? 49 : 53}l2-7 ${i ? 3 : 6} 3 ${i ? 3 : 6}-3 2 7z"/>`).join('')}<path class="k n" d="M-5-43q5 4 10 0" stroke-width="1.600"/>${burst(-42, -72, 13, 1)}${burst(40, -76, 15, 0)}`,
  garba: `<ellipse class="s" cy="-10" rx="46" ry="14"/>${[-34, -18, 0, 18, 34].map((x, i) => dancer(x, -14 - (i % 4 ? 6 : 0), i % 3)).join('')}<path class="r" d="M-6-6-4-16h8l2 10z"/><path class="g" d="M0-16q-4-6 0-12 4 6 0 12z"/>${[-26, -9, 9, 26].map((x, i) => dancer(x, 2, (i + 1) % 3)).join('')}${bulbs(13, t => [-46 + t * 92, -62 + Math.sin(t * 9.42) * -6 + 6])}<path class="k n" d="M-48 0v-60M48 0v-60"/>`,
  bangles: `<use href="#sc-stall" transform="translate(-22 0) scale(1.700)"/><use href="#sc-stall" transform="translate(24 0) scale(1.700)"/>${[-34, -22, -10, 12, 24, 36].map((x, i) => `<circle class="hn-ring hn-b${i % 3}" cx="${x}" cy="-18" r="4.500"/>`).join('')}${bulbs(12, t => [-46 + t * 92, -44 - Math.sin(t * 3.14) * 6])}`,
  pandal: `<use href="#sc-chala" transform="scale(1.900)"/>${bulbs(11, t => [-34 + t * 68, -24 - Math.sin(t * 3.14) * 4])}`,
  idols: `<use href="#sc-hut" transform="translate(-30 -2) scale(1.500)"/><use href="#sc-hut" transform="translate(30 -2) scale(1.500)"/><path class="y" d="M-10 0-7-20h14L10 0z"/><circle class="y" cy="-26" r="7"/><path class="g" d="M-8-31 0-44l8 13z"/><path class="k n" d="M-7-18-20-28M7-18 20-28M-8-12-22-14M8-12 22-14" stroke-width="2"/>`,
  lake: `<use href="#sc-hall" transform="translate(0 -12) scale(1.7)"/><ellipse class="sc-water" cy="-4" rx="52" ry="10"/><path class="sc-wave" d="M-30-4q4.500-4 9 0t9 0M8-1q4.500-4 9 0t9 0"/>${bulbs(13, t => [-50 + t * 100, -12 + Math.sin(t * 3.14) * -3])}`,
  palace: `<use href="#sc-gate" transform="scale(1.900)"/>${bulbs(11, t => [-40 + t * 80, -64])}`,
  drums: `<use href="#sc-temple" transform="translate(6 0) scale(1.450)"/><path class="r" d="M-44-20h20l4 10-4 10h-20l-4-10z"/><ellipse class="w" cx="-44" cy="-10" rx="4" ry="10"/><path class="k n" d="M-40-20-26 0M-40 0-26-20M-54-22l8 8M-52 4l8-8"/>${bulbs(9, t => [-26 + t * 66, -30 - t * 6])}`,
  tower: `<path class="w" d="M-34 0v-30h68V0z"/><path class="r" d="M-38-28-24-44h48l14 16z"/><path class="w2" d="M-20-44v-18h40v18z"/><path class="r2" d="M-24-60-12-74h24l12 14z"/><path class="g" d="M-4-74 0-90l4 16zM-28 0v-16q6-8 12 0V0zM16 0v-16q6-8 12 0V0zM-14-48v-6h6v6zM8-48v-6h6v6z"/><path class="d" d="M-10 0v-18q10-12 20 0V0z"/>${bulbs(11, t => [-34 + t * 68, -27])}`,
};
const ART = { classic: ['wheel', 'carousel', 'show', 'food', 'fortune', 'sparks'], desi: ['garba', 'ravan', 'wheel', 'food', 'show', 'bangles'], bangla: ['pandal', 'idols', 'lake', 'palace', 'drums', 'tower'] };
const GROW = { classic: ['tree', 'bush', 'pine', 'bush'], desi: ['bush', 'palm', 'tree', 'bush'], bangla: ['palm', 'tall', 'tree', 'flat', 'house'] };

/** Behind the fair: the town at night under a big paper moon. */
const FAR = { classic: ['tall', 'church', 'house', 'tall', 'pine'], desi: ['flat', 'dome', 'flat', 'tall', 'palm'], bangla: ['flat', 'temple', 'tall', 'flat', 'palm'] };
const night = (W, H, wide, look) => { const y = wide ? 74 : 50, mx = wide ? 530 : 168, r = wide ? 27 : 17;
  const ridge = (up, k, c) => sheet(`${way(curve(Array.from({ length: 8 }, (_, i) => [W * (i - 0.5) / 6, y + up + (i % 2 ? 7 : -7) + (i * k) % 5])))}V${H}H-99z`, c, 0, -2);
  return `<rect class="hn-sky" width="${W}" height="${y + 40}"/><circle class="hn-halo" cx="${mx}" cy="${y - 34}" r="${r * 2.3}"/><circle class="hn-halo" cx="${mx}" cy="${y - 34}" r="${r * 1.6}"/><circle class="hn-moon" cx="${mx}" cy="${y - 34}" r="${r}"/><path class="hn-stars" d="${Array.from({ length: wide ? 34 : 16 }, (_, i) => `M${((i * 97.3) % W).toFixed(0)} ${(i * 23.7 % (y - 14) + 9).toFixed(0)}h.01`).join('')}"/>${far(W, y + 4, FAR[look], { gap: wide ? 42 : 30, s: wide ? 1.3 : 0.9, k: 3 })}${ridge(4, 3, 'hn-ridge')}${ridge(17, 2, 'sc-land')}`; };
/** The pool of light an open stall throws on the grass. */
const pool = (x, y, k) => `<ellipse class="hn-pool" cx="${x}" cy="${y - 14 * k}" rx="${112 * k}" ry="${70 * k}"/>`;

export function landSVG(name, look) {
  const { W, H, k, at, side, sw, sh } = SHAPES[name], wide = name === 'wide', walk = curve(SHAPES[name].walk);
  const lawns = at.map(([x, y], i) => field(x, y - 6 * k, 190 * k, 60 * k, i + 5, i % 2 ? 'sc-field' : 'sc-field2')).join('');
  const steps = (wide ? side.flatMap(x => [[[x, 238], [x + (x < W / 2 ? -40 : 40), 130], [x < W / 2 ? 140 : 660, 130]], [[x, 238], [x + (x < W / 2 ? 34 : -34), 130], [400, 130]], [[x, 238], [x, 340], [x < W / 2 ? 140 : 660, 352]], [[x, 238], [x, 340], [400, 352]]])
    : at.map(([x, y]) => [[168, y + 8], [x, y + 2]])).map(p => curve(p)); // the side paths
  const free = (x, y) => y > (wide ? 112 : 78) && y < H - 4 && x > 14 && x < W - 14 && near(walk, x, y - 4) > (wide ? 24 : 26) && steps.every(p => near(p, x, y - 4) > (wide ? 17 : 12))
    && !at.some(([a, b]) => Math.abs(x - a) < sw / 2 && y > b - 84 * k && y < b + sh + 16);
  const lamps = (wide ? [60, 200, 340, 460, 600, 740].map(x => [x, 224]) : [24, 114, 204, 294, 384, 474].map((y, i) => [i % 2 ? 188 : 148, y])).map(([x, y]) => `<g class="sc" transform="translate(${x} ${y})"><path class="k n" d="M0 0v-20" stroke-width="2"/><circle class="hn-glow" cy="-22" r="14"/><circle class="g" cy="-22" r="4"/></g>`).join('');
  const line = (a, b, c) => `<path class="hn-wire" d="M${a} ${c}Q${(a + b) / 2} ${c + 26} ${b} ${c}"/>${bulbs(9, t => [a + (b - a) * t, c + 52 * t * (1 - t)])}`;
  return `<svg class="hn-ground ${name}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><radialGradient id="hn-light"><stop offset="0" stop-color="#FFE09A" stop-opacity=".62"/><stop offset=".55" stop-color="#FFC65E" stop-opacity=".22"/><stop offset="1" stop-color="#FFC65E" stop-opacity="0"/></radialGradient><rect class="sc-land" width="${W}" height="${H}"/>${night(W, H, wide, look)}${contours([[0.12, 0.72, 0.16], [0.88, 0.3, 0.14], [0.6, 0.86, 0.16]].map(([x, y, r]) => [x * W, y * H, r * Math.min(W, H)]), 4)}${stage(W, H, wide ? 17 : 9, 5)}${lawns}${steps.map(p => road(p, 8)).join('')}${road(walk, wide ? 22 : 18)}
    ${puts(scatter(W, H, wide ? 40 : 26, GROW[look], free, 9).map(p => [p[0], p[1], p[2], p[3] * (wide ? 1 : 0.75)]))}${lamps}${wide ? line(60, 340, 202) + line(340, 460, 202) + line(460, 740, 202) : line(148, 188, 90) + line(148, 188, 270) + line(148, 188, 450)}${grain(W, H)}</svg>`;
}
/** Where a visitor stands: by a stall (n), or at the gate (-1). `here`: everyone in the same place. */
export function spot(name, n, i, here) {
  const { at, gate, k } = SHAPES[name], [x, y] = n < 0 ? gate : at[n], dx = (here.indexOf(i) - (here.length - 1) / 2) * 22 * (k + 0.1);
  return [x + dx, y + 6];
}
/** What changes: the stalls (closed ones dark) and the visitors. where: the place of each seat. */
export function fairSVG(name, look, open, where, names) {
  const { W, H, k, at } = SHAPES[name];
  return `<svg class="hn-ground top ${name}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${at.map(([x, y], n) => (open.includes(n) ? pool(x, y, k) : '')).join('')}${at.map(([x, y], n) => `<g class="hn-art ${open.includes(n) ? '' : 'shut'}">${put(ART[look][n], x, y, k * (['wheel', 'sparks', 'tower'].includes(ART[look][n]) ? 1.15 : 1.3))}</g>`).join('')}
    ${where.map((n, i) => { const [x, y] = spot(name, n, i, where.flatMap((m, j) => (m === n ? [j] : []))); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g data-man="${i}">${person(i, markOf(names, i))}</g></g>`; }).join('')}</svg>`;
}
