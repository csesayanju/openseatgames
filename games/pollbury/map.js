// Pollbury's town map as one SVG: seven districts between the streets, each with its landmark, and a house for every voter still to win.
// The town is a small English one, a mohalla or a para by the river, depending on the look.
// Voters have a shape as well as a colour for each seat, so nobody has to tell colours apart.
import { DISTRICTS, VOTES, free } from './engine.js?v=my93iful';
import { put, waves, sheet, far } from '../scenery.js?v=my93iful';

/** A seat's voter, drawn around 0,0: circle, square, triangle, diamond, star. */
export const SHAPE = [
  '<circle r="12.5"/>', '<rect x="-11.5" y="-11.5" width="23" height="23" rx="3"/>', '<path d="M0-14 14 11.5H-14z"/>', '<path d="M0-15 14 0 0 15-14 0z"/>',
  '<path d="M0-15 4.4-5.2 15-4.4 7 2.8 9.4 13.4 0 7.7-9.4 13.4-7 2.8-15-4.4-4.4-5.2z"/>',
];
/** The seat's shape as a small picture, for lists and buttons. */
export const seatMark = (i, cls = '') => `<svg class="pb-sm c${i} ${cls}" viewBox="-17 -17 34 34" aria-hidden="true">${SHAPE[i]}</svg>`;
/** The four goods and other small pictures, 24 by 24. */
const ICON = {
  pie: '<path d="M12 3.2c.9 0 1.6.5 2.2 1.4L21.4 17c.9 1.7 0 3.6-1.9 3.6H4.5c-1.9 0-2.8-1.9-1.9-3.6L9.8 4.6C10.4 3.7 11.1 3.2 12 3.2z"/><path d="M12 8.5v3M8.7 14.2v2.6M15.3 14.2v2.6" stroke="var(--cut,#fff)" stroke-width="2" stroke-linecap="round"/>',
  poster: '<path d="M5 2.5h14v19H5z"/><path d="M8 7h8M8 11h8M8 15h4.5" stroke="var(--cut,#fff)" stroke-width="2" stroke-linecap="round"/>',
  tea: '<path d="M3 9h14v5.5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 10.5h1.8a2.7 2.7 0 0 1 0 5.5H17" /><path d="M17 11.5h1.6a1.7 1.7 0 0 1 0 3.4H17z" fill="var(--cut,#fff)"/><path d="M7.5 2.5c1.5 1.6-1.2 2.7.2 4.4M12.5 2.5c1.5 1.6-1.2 2.7.2 4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  tune: '<path d="M9 4.5 20 2v13.5a3.3 3.3 0 1 1-2.3-3.1V6.8L11.3 8.3v9.9A3.3 3.3 0 1 1 9 15z"/>',
  vote: '<path d="M7 2.5h10v8H7zM2.5 12h3.2v-1.5h12.6V12h3.2v9.5h-19z" fill-rule="evenodd"/><path d="m9.5 6.5 2 1.8 3.2-3.5" fill="none" stroke="var(--cut,#fff)" stroke-width="1.8" stroke-linecap="round"/>',
  card: '<path d="M4 5h16v14H4z" opacity=".35"/><path d="M4 5h16l-8 7.5zM4 7.8V19h16V7.8l-8 7.4z"/>',
  calm: '<path d="M12 2 4 5v6.5c0 5 3.4 8.3 8 10.5 4.6-2.2 8-5.5 8-10.5V5z"/><path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="var(--cut,#fff)" stroke-width="2.2" stroke-linecap="round"/>',
  host: '<path d="M12 2.5 13 5h-2zM11.2 5h1.6v3h-1.6zM5 8.5h14V13H5zM3 14.5h18V21H3z"/>',
  tinker: '<path d="M20.8 6.8a5.3 5.3 0 0 1-7 6L7 19.7a2.2 2.2 0 0 1-3.2-3.1l6.9-6.8a5.3 5.3 0 0 1 6.1-7l-3 3.1.5 3 3 .5z"/>',
  gardener: '<path d="M11 21.5v-7C5.5 14.5 3 11 3 6c5 0 8 2 9 6 .8-5 3.6-8 9-8 0 6.2-2.8 9.5-8 9.8v7.7z"/>',
  clipboard: '<path d="M9 2.5h6V4h4v17.5H5V4h4z"/><path d="m8 10 1.2 1.3L11.5 9M8 15.5l1.2 1.3 2.3-2.3M13.5 10.3H16M13.5 15.8H16" fill="none" stroke="var(--cut,#fff)" stroke-width="1.7" stroke-linecap="round"/>',
  story: '<path d="M3 3.5h18v13H12l-5.5 5v-5H3z"/><path d="M7 8h10M7 12h6.5" stroke="var(--cut,#fff)" stroke-width="2" stroke-linecap="round"/>',
  cone: '<path d="M10.3 3h3.4l4.6 14.5H5.7zM3 18.5h18v3H3z"/><path d="M8.8 9.5h6.4M7.5 13.5h9" stroke="var(--cut,#fff)" stroke-width="2"/>',
};
export const ico = (g, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[g]}</svg>`;

const AREA = {
  station: ['M20 8H214Q228 8 229 22L236 150 223 318Q222 331 208 331L20 323Q8 322 8 310V20Q8 8 20 8z', 20, 14],
  lantern: ['M256 8H464Q479 8 478 22L473 202Q472 215 458 215H262Q248 215 247 202L242 22Q241 8 256 8z', 257, 14],
  clock: ['M506 8H700Q712 8 712 20V310Q712 322 700 323L512 331Q498 331 497 318L484 150 491 22Q492 8 506 8z', 502, 14],
  harbour: ['M20 336 208 344Q222 345 223 358L236 500 229 646Q228 660 214 660H20Q8 660 8 648V348Q8 336 20 336z', 20, 343],
  market: ['M264 228H456Q468 228 470 240L484 330 470 432Q468 446 454 446H266Q252 446 250 432L236 330 250 240Q252 228 264 228z', 257, 232],
  duck: ['M264 459H456Q470 459 471 472L479 646Q479 660 465 660H255Q241 660 241 646L249 472Q250 459 264 459z', 257, 464],
  orchard: ['M512 344 700 336Q712 336 712 348V648Q712 660 700 660H506Q492 660 491 646L484 500 497 358Q498 345 512 344z', 502, 343],
};
// the streets between the districts, with a dashed line down the middle, and where each district's road-works board stands
const STREETS = 'M235 0 242 150 240 222 230 330 242 452 240 500 235 668M485 0 478 150 480 222 490 330 478 452 480 500 485 668M240 222H480M242 452H478M0 329 226 338M494 338 720 329';
const BOARD = { station: [118, 226], lantern: [360, 188], clock: [602, 304], harbour: [118, 556], market: [360, 418], duck: [360, 630], orchard: [602, 552] };

/** This game's own drawings: a train, a clock tower, a cinema, a fruit tree and a duck. */
const cinema = (x, y) => `<g class="sc" transform="translate(${x} ${y})"><path class="w" d="M-46 0v-30h92V0z"/><path class="r2" d="M-34-30v-14h68v14z"/><path class="s" d="M-28-41h56v8h-56z"/><path class="d" d="M-10 0v-15h20V0z"/><path class="r" d="M-40-22h20v15h-20zM20-22h20v15H20z"/><path class="g" d="m-30-19 2 3h3l-2 3 1 3-4-2-4 2 1-3-2-3h3zM30-19l2 3h3l-2 3 1 3-4-2-4 2 1-3-2-3h3z"/></g>`;
const fruit = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><use href="#sc-tree"/><g fill="${c}"><circle cx="-5" cy="-14" r="1.600"/><circle cx="1" cy="-19" r="1.600"/><circle cx="6" cy="-13" r="1.600"/><circle cx="0" cy="-11" r="1.600"/></g></g>`;
const duck = (x, y, k) => `<g class="sc" transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})"><path class="s" d="M-11-5q-3 0-4-4 6 1 10 0 1-7 6-7t6 6q-1 10-10 10-7 0-8-5z"/><path class="g" d="M6-12l6 2-6 1.500z"/></g>`;
const lamps = (x, y, w) => `<path class="wire" d="M${x} ${y}q${w / 4} 16 ${w / 2} 4t${w / 2} 0"/>${[0.08, 0.24, 0.4, 0.56, 0.72, 0.88].map((t, i) => `<circle class="lamp l${i % 3}" cx="${x + w * t}" cy="${y + (i % 5 === 0 ? 7 : i < 3 ? 11 : 6)}" r="5"/>`).join('')}`;
const sea = (y, H, x0, x1) => `<path class="sc-land shore" d="M0 ${y - 9}Q70 ${y - 22} 130 ${y - 6}T250 ${y - 10}V${H}H0z"/><path class="sc-water" d="M0 ${y}Q70 ${y - 13} 130 ${y + 3}T250 ${y - 2}V${H}H0z"/>${waves([[x0, y + 22], [x1, y + 14], [x0 + 90, y + 34]])}`;
const pond = '<ellipse class="shore" cx="350" cy="638" rx="86" ry="21"/><ellipse class="sc-deep" cx="350" cy="637" rx="78" ry="17"/><ellipse class="sc-water" cx="351" cy="640" rx="76" ry="14"/>', hill = sheet('M480 330V246q56-48 118-26t132 0v110z', 'hill0', 0, -2) + sheet('M480 330V270q50-46 110-30t140 4v94z', 'hill2', 0, -2) + sheet('M480 330v-30q60-50 130-28t120-4v62z', 'hill1', 0, -2);
const rails = '<path class="tie" d="M0 306h240" stroke-dasharray="4 9"/><path class="rail" d="M0 302h240M0 309h240"/>';
const row = list => list.map(a => put(...a)).join('');
const at = (x, y, k, d) => `<g class="sc" transform="translate(${x} ${y}) scale(${k})">${d}</g>`;
/** Behind a district: a paper sun, the far roofs and a low rise, from x0 to x1, standing on y. */
const back = (x0, x1, y, kinds, sun, gap = 34) => `${sun ? `<circle class="sun" cx="${sun}" cy="${y - 34}" r="30" opacity=".3"/><circle class="sun" cx="${sun}" cy="${y - 34}" r="19"/>` : ''}<g transform="translate(${x0} 0)">${far(x1 - x0, y + 2, kinds, { gap, s: 1.15, k: x0 + 3, dy: 4 })}</g>${sheet(`M${x0 - 9} ${y}q${(x1 - x0) / 4}-13 ${(x1 - x0) / 2 + 9}-3t${(x1 - x0) / 2 + 9}-2v300H${x0 - 9}z`, 'hill2', 0, -2)}`;
/** A town clock of its own for each look. */
const CLOCK = {
  classic: '<path class="s" d="M-24 0v-7h48v7z"/><path class="w" d="M-19-7v-82h38v82z"/><path class="w2" d="M7-7v-82h12v82z"/><path class="s" d="M-23-89v-6h46v6zM-21-50v-4h42v4z"/><path class="r" d="M-20-95 0-128l20 33z"/><path class="n k" d="M0-128v-11"/><path class="g" d="M0-139l10 3-10 4z"/><circle class="s" cy="-71" r="13"/><path class="k n" d="M0-80v9l7 4" stroke-width="2.200"/><path class="d" d="M-7-7v-18a7 7 0 0 1 14 0v18z"/><path class="a" d="M-4-46h8v12h-8z"/>',
  desi: '<path class="s" d="M-30 0v-7h60v7z"/><path class="w" d="M-24-7v-30h48v30zM-16-37v-48h32v48z"/><path class="w2" d="M8-7v-30h16v30zM6-37v-48H16v48z"/><path class="s" d="M-27-37v-5h54v5zM-20-85v-5h40v5z"/><path class="r2" d="M-14-90q-2-18 14-26 16 8 14 26zM-26-42q0-8 5-10 5 2 5 10zM16-42q0-8 5-10 5 2 5 10z"/><path class="n k" d="M0-116v-10M-21-52v-5M21-52v-5"/><circle class="s" cy="-66" r="13"/><path class="k n" d="M0-75v9l7 4" stroke-width="2.200"/><path class="d" d="M-9-7v-13q9-12 18 0v13z"/><path class="g" d="M-20-10v-10q4-5 8 0v10zM12-10v-10q4-5 8 0v10z"/>',
  bangla: '<path class="s" d="M-22 0v-7h44v7z"/><path class="r" d="M-16-7v-88h32v88z"/><path class="n" style="fill:#000;opacity:.16" d="M6-7v-88h10v88z"/><path class="w" d="M-20-95v-6h40v6zM-18-44v-5h36v5zM-18-26v-4h36v4z"/><path class="w" d="M-13-101v-15h26v15z"/><path class="d" d="M-8-101v-8q8-8 16 0v8z"/><path class="r2" d="M-16-116Q0-124 16-116 6-124 0-136-6-124-16-116z"/><path class="n k" d="M0-136v-9"/><circle class="s" cy="-70" r="13"/><path class="k n" d="M0-79v9l7 4" stroke-width="2.200"/><path class="d" d="M-6-7v-13a6 6 0 0 1 12 0v13z"/>',
};
/** What runs on the rails: a steam engine, an electric one and a tram. */
const loco = `<g transform="translate(-22 0)">${at(146, 297, 1.1, '<path class="a" d="M44-70q-10-8 0-15t-2-15 14-9q10 5 2 13t1 14-9 12z" style="fill:#fff;opacity:.8"/><path style="fill:#A8483A" d="M-66-6v-32h36v32z"/><path class="a" d="M-60-33h11v12h-11zM-46-33h11v12h-11z"/><path style="fill:#2F5D50" d="M-24-6v-44h26v14h42q14 2 14 18v12z"/><path class="s" d="M-28-54h34v6h-34z"/><path class="a" d="M-19-44h16v13h-16z"/><path class="k" style="fill:#33302E" d="M38-36l-3-22h15l-3 22z"/><path class="g" d="M14-36q7-13 14 0zM8-24h48v4H8z"/><path class="d" d="M56-10l14 10H52z"/>' + [-56, -40, -16, 4, 22, 40].map((x, i) => `<circle class="r" cx="${x}" cy="-4" r="${i > 2 ? 8 : 6.5}"/><circle class="s" cx="${x}" cy="-4" r="2.500"/>`).join(''))}</g>`;
const electric = at(136, 297, 1.1, '<path class="n k" d="M-120-66H120" stroke-width="1.200"/><path class="n k" d="M-14-50 0-65 14-50" stroke-width="2"/><path style="fill:#2F5FA3" d="M-62-6v-38q0-6 6-6H44q14 0 18 26v18z"/><path class="n" style="fill:#F2B233" d="M-62-22H61l1 6H-62z"/><path class="a" d="M-54-43h15v14h-15zM-33-43h15v14h-15zM-12-43H3v14h-15zM9-43h15v14H9zM32-43h12q9 1 12 14H32z"/>' + [-48, -30, 10, 28, 46].map(x => `<circle class="d" cx="${x}" cy="-4" r="7"/><circle class="s" cx="${x}" cy="-4" r="2.500"/>`).join(''));
const tram = at(120, 297, 1.15, '<path class="n k" d="M-120-78H120" stroke-width="1.200"/><path class="n k" d="M0-58 26-77" stroke-width="2"/><path class="s" d="M-58-58q0-6 8-6H50q8 0 8 6z"/><path style="fill:#F0E2BE" d="M-60-58H60v26H-60z"/><path style="fill:#2E7A55" d="M-60-32H60v26H-60z"/><path class="n" style="fill:#C9302C" d="M-60-34H60v4H-60z"/><path class="a" d="M-54-54h13v18h-13zM-37-54h13v18h-13zM-20-54H-7v18h-13zM8-54h13v18H8zM25-54h13v18H25zM42-54h13v18H42z"/><path class="d" d="M-5-54H6v44H-5z"/><circle class="g" cx="55" cy="-20" r="4"/>' + [-40, -24, 24, 40].map(x => `<circle class="d" cx="${x}" cy="-3" r="6.500"/><circle class="s" cx="${x}" cy="-3" r="2.300"/>`).join(''));
const HERO = {
  cross: '<path class="s" d="M-20 0v-6h40v6zM-14-6v-6h28v6z"/><path class="w" d="M-5-12v-26H5v26z"/><path class="r" d="M-13-38 0-54l13 16z"/><circle class="g" cy="-56" r="3.500"/>',
  bandstand: '<path class="s" d="M-28 0v-7h56v7z"/><path class="n k" d="M-23-7v-24M-8-7v-24M8-7v-24M23-7v-24" stroke-width="2"/><path class="r" d="M-31-29 0-50l31 21z"/><path class="w" d="M-10-29 0-50l10 21z"/><path class="n k" d="M0-50v-7"/><circle class="g" cy="-58" r="2.500"/>',
  chhatri: '<path class="s" d="M-28 0v-7h56v7z"/><path class="w" d="M-22-7v-20h6v20zM-7-7v-20h5v20zM2-7v-20h5v20zM16-7v-20h6v20z"/><path class="s" d="M-28-27h56v-5h-56z"/><path class="r2" d="M-20-32q-1-17 20-22 21 5 20 22z"/><path class="n k" d="M0-54v-8"/>',
  bazaar: '<path class="w" d="M-30 0v-36h16V0zM14 0v-36h16V0z"/><path class="w2" d="M-14-20v-20h28v20z"/><path class="s" d="M-33-36h66v-6h-66z"/><path class="r2" d="M-10-42q0-11 10-15 10 4 10 15zM-30-42q0-7 6-9 6 2 6 9zM18-42q0-7 6-9 6 2 6 9z"/><path class="r" d="M-14-20q14-18 28 0z"/>',
  banyan: '<path class="t" d="M-5 0v-22H5V0zM-24 0v-20h3V0zM-14 0v-18h2V0zM13 0v-18h2V0zM22 0v-20h3V0z"/><path class="l2" d="M-36-22q-6-14 8-18 4-14 20-12 8-7 18 0 16-1 18 12 14 5 7 18-34 7-71 0z"/><path class="l" d="M-30-26q-3-9 7-12 5-10 16-8 8-5 15 1 12 0 14 9 6 5 2 10-28 4-54 0z"/>',
  ghat: '<path class="s" d="M-58 0h92v-7h-92zM-50-7h76v-7h-76zM-42-14h60v-7h-60z"/><use href="#sc-temple" transform="translate(-14 -20) scale(1.250)"/><path class="r" d="M20-14v-14h16l-8-7-8 0z"/><path class="n k" d="M28-14v-22"/>',
  span: '<path class="n k" d="M-120-12H120M-78-12-50-56-18-24H18L50-56 78-12M-50-56v44M50-56v44M-34-40v28M34-40v28M-64-34v22M64-34v22M-18-24v12M18-24v12M0-24v12" stroke-width="3" style="stroke:var(--sc-far2)"/>',
  sanko: '<path class="n k" d="M-60-6Q0-30 60-6M-60-16Q0-40 60-16M-44 6-36-24M-20 6-16-30M16 6 20-30M36 6 44-22" stroke-width="2.600" style="stroke:var(--sc-trunk)"/>',
};
const hero = (k, x, y, s = 1) => at(x, y, s, HERO[k]);
const reeds = '<path class="reed" d="M262 656q-2-14-8-20M266 656q0-16 2-24M270 656q3-12 9-17M440 656q-2-12-7-17M444 656q1-13 5-19"/>';
const grove = (c, k = 1.7) => [[528, 556], [576, 550], [624, 556], [672, 550], [544, 600], [596, 606], [648, 600], [698, 604], [522, 650], [572, 652], [676, 650]].map(([x, y]) => fruit(x, y, k, c)).join('');

/** What stands in each district, drawn over its land and cut to its edges. The middle of a district stays clear for the voters. */
const LAND = {
  classic: {
    station: `${back(0, 244, 246, ['tall', 'church', 'house', 'house', 'tall'], 196)}${row([['pine', 18, 262, 1.5], ['hall', 62, 262, 1.7], ['house', 136, 258, 1.5], ['tree', 214, 262, 1.7]])}${rails}${loco}`,
    lantern: `${back(240, 482, 196, ['tall', 'house', 'tall', 'church'], 0)}${row([['tall', 272, 214, 1.5], ['house', 312, 214, 1.5], ['stage', 364, 214, 1.35], ['tall', 414, 214, 1.5], ['house', 454, 214, 1.4]])}${lamps(250, 160, 222)}`,
    clock: `${hill}${at(600, 286, 0.9, CLOCK.classic)}${row([['house', 544, 292, 1.5], ['tree', 654, 284, 1.9], ['house', 690, 304, 1.5], ['pine', 512, 310, 1.6], ['bush', 636, 316, 1.5]])}`,
    harbour: `${back(0, 240, 578, ['house', 'tall', 'house', 'pine'], 130)}${sea(606, 668, 24, 150)}${row([['light', 202, 604, 2], ['hut', 34, 590, 1.6], ['house', 92, 588, 1.6], ['boat', 82, 648, 2.3], ['boat', 166, 646, 1.5]])}`,
    market: `${back(246, 482, 424, ['tall', 'house', 'church', 'house'], 0)}${row([['stall', 280, 442, 1.6], ['stall', 322, 444, 1.4], ['stall', 398, 444, 1.4], ['stall', 440, 442, 1.6]])}${hero('cross', 360, 444, 1.05)}`,
    duck: `${pond}${reeds}${row([['tree', 268, 646, 1.7]])}${hero('bandstand', 432, 636, 0.95)}${duck(330, 642, 1.4)}${duck(372, 636, -1.3)}${duck(300, 645, 0.9)}`,
    orchard: `${grove('#C8402E')}${put('house', 624, 652, 1.7)}`,
  },
  desi: {
    station: `${back(0, 244, 246, ['flat', 'dome', 'flat', 'temple'], 196)}${row([['palm', 18, 262, 1.7], ['dome', 66, 262, 1.5], ['flat', 136, 258, 1.5], ['palm', 216, 262, 1.6]])}${rails}${electric}`,
    lantern: `${back(240, 482, 196, ['flat', 'dome', 'flat', 'tall'], 0)}${row([['flat', 266, 214, 1.4], ['flat', 452, 214, 1.4]])}${cinema(360, 214)}${lamps(250, 158, 222)}`,
    clock: `${hill}${at(600, 286, 0.9, CLOCK.desi)}${row([['flat', 540, 292, 1.5], ['tree', 654, 284, 1.8], ['temple', 692, 308, 1.2], ['palm', 512, 312, 1.6], ['bush', 640, 316, 1.5]])}`,
    harbour: `${back(0, 240, 578, ['flat', 'temple', 'flat', 'palm'], 140)}${sea(606, 668, 24, 150)}${hero('ghat', 64, 612, 1.05)}${row([['palm', 206, 604, 2], ['flat', 160, 588, 1.3], ['nouka', 92, 650, 2.1], ['nouka', 176, 648, 1.5]])}`,
    market: `${back(246, 482, 424, ['flat', 'dome', 'flat'], 0)}${row([['stall', 278, 442, 1.6], ['stall', 442, 442, 1.6]])}${hero('bazaar', 360, 444, 1)}`,
    duck: `${pond}${reeds}${row([['palm', 268, 652, 1.5]])}${hero('chhatri', 432, 636, 0.95)}${duck(330, 642, 1.4)}${duck(372, 636, -1.3)}${duck(300, 645, 0.9)}`,
    orchard: `${grove('#F0A81E')}${put('hut', 622, 652, 1.6)}${put('cow', 648, 654, 1.5)}`,
  },
  bangla: {
    station: `${back(0, 244, 246, ['flat', 'chala', 'flat', 'palm'], 196)}${hero('span', 96, 250, 1)}${row([['banana', 16, 262, 1.5], ['palm', 214, 264, 1.8]])}${rails}${tram}`,
    lantern: `${back(240, 482, 196, ['flat', 'house', 'flat', 'palm'], 0)}${row([['house', 268, 214, 1.4], ['flat', 452, 214, 1.4]])}${cinema(360, 214)}${lamps(250, 158, 222)}`,
    clock: `${hill}${at(600, 286, 0.9, CLOCK.bangla)}${row([['flat', 540, 292, 1.5], ['tree', 654, 284, 1.8], ['chala', 690, 308, 1.4], ['palm', 512, 312, 1.6], ['banana', 638, 318, 1.4]])}`,
    harbour: `${back(0, 240, 578, ['palm', 'hut', 'palm', 'banana'], 140)}${sea(606, 668, 24, 150)}${row([['palm', 206, 604, 2], ['hut', 36, 592, 1.7], ['hut', 98, 590, 1.5], ['hay', 134, 592, 1.4], ['nouka', 84, 650, 2.3], ['nouka', 176, 648, 1.5]])}`,
    market: `${back(246, 482, 424, ['palm', 'hut', 'palm', 'chala'], 0)}${hero('banyan', 360, 444, 1)}${row([['stall', 278, 442, 1.6], ['stall', 442, 442, 1.6]])}`,
    duck: `${pond}${hero('sanko', 372, 636, 0.8)}${reeds}${row([['banana', 266, 652, 1.5], ['hut', 446, 648, 1.5]])}${duck(322, 645, 1.4)}${duck(372, 648, -1.2)}`,
    orchard: `${grove('#D9433B')}${put('hut', 616, 652, 1.6)}${put('hay', 646, 654, 1.2)}`,
  },
};

/** The map. Its houses and trees are pieces of ../scenery.js, so the page needs SCENE_DEFS once. look: { names, held(seat) → text, shutTag, label(d) → text, title, land: 'desi' or 'bangla', can: Set of districts to light up, fresh: a district that just changed } */
export function mapSVG(v, look) {
  const land = LAND[look.land] || LAND.classic;
  const one = (D, d) => {
    const [path, x, y] = AREA[D.id], own = v.held[d], shut = v.shut[d], spots = [];
    v.voters[d].forEach((n, i) => { for (let k = 0; k < n; k++) spots.push(i); });
    const taken = spots.length; for (let k = free(v, d); k > 0; k--) spots.push(null);
    const doors = spots.map((p, k) => { const cx = x + 15 + (k % 6) * 34.5, cy = y + 92 + Math.floor(k / 6) * 34;
      return p === null ? `<g class="dr" transform="translate(${cx} ${cy})"><path d="M-11.5 13v-15h23v15z"/><path class="rf" d="M-15-1 0-14 15-1z"/><path class="do" d="M-4 13V4h8v9z"/></g>` : `<g class="vt c${p}${look.fresh === d && k === taken - 1 ? ' new' : ''}" transform="translate(${cx} ${cy})">${SHAPE[p]}</g>`; }).join('');
    const icon = (g, ix) => `<svg class="gd g-${g}" x="${ix}" y="${y + 38}" width="27" height="27" viewBox="0 0 24 24">${ICON[g]}</svg>`;
    const line = own !== null ? `<g class="flag c${own}"><g transform="translate(${x + 80} ${y + 52}) scale(.85)">${SHAPE[own]}</g><text x="${x + 96}" y="${y + 60}">${look.held(own)}</text></g>`
      : shut !== null ? `<g class="cone"><svg x="${x + 84}" y="${y + 36}" width="28" height="28" viewBox="0 0 24 24">${ICON.cone}</svg></g>`
        : icon(D.a, x + 84) + icon(D.a, x + 109) + icon(D.b, x + 145);
    return `<g class="ds ${D.id}${own !== null ? ` held c${own}` : ''}${shut !== null ? ' shut' : ''}${look.can && look.can.has(d) ? ' can' : ''}" data-d="${d}" role="button" tabindex="0" aria-label="${look.label(d)}">
      <clipPath id="pb-${D.id}"><path d="${path}"/></clipPath><path class="cast" d="${path}" transform="translate(2.500 5)"/><path class="gr" d="${path}"/><g class="pic" clip-path="url(#pb-${D.id})">${land[D.id]}</g><path class="ed" d="${path}"/>
      <text class="nm" x="${x}" y="${y + 26}">${look.names[d]}</text>
      <svg class="vo" x="${x - 2}" y="${y + 37}" width="29" height="29" viewBox="0 0 24 24">${ICON.vote}</svg><text class="vn" x="${x + 31}" y="${y + 61}">${VOTES[v.doors[d]]}</text>${line}${doors}<path class="gn" d="${path}"/>${shut !== null ? `<g class="board" transform="translate(${BOARD[D.id].join(' ')})"><path d="M-70 16v16M70 16v16"/><rect x="-88" y="-18" width="176" height="36" rx="5"/><text y="9">${look.shutTag}</text></g>` : ''}</g>`;
  };
  return `<svg class="pb-map" viewBox="0 0 720 668" role="group" aria-label="${look.title}"><path class="street" d="${STREETS}"/>${DISTRICTS.map(one).join('')}</svg>`;
}
