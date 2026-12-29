// Pollbury's town map as one SVG: seven districts between the streets, each with its landmark, and a house for every voter still to win.
// The town is a small English one, a mohalla or a para by the river, depending on the look.
// Voters have a shape as well as a colour for each seat, so nobody has to tell colours apart.
import { DISTRICTS, VOTES, free } from './engine.js?v=my93iful';
import { put, waves, sheet } from '../scenery.js?v=my93iful';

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
const train = c => `<g class="sc" transform="translate(140 296)"><path style="fill:${c}" d="M-52-6v-34q0-6 6-6h78q18 0 20 24v16z"/><path class="n" style="fill:#FFF3D6;opacity:.85" d="M-46-22h92v5h-92z"/><path class="a" d="M-44-40h16v13h-16zM-22-40h16v13h-16zM0-40h16v13H0zM24-40h8q9 1 11 13H24z"/><circle class="d" cx="-34" cy="-4" r="7"/><circle class="d" cx="-14" cy="-4" r="7"/><circle class="d" cx="12" cy="-4" r="7"/><circle class="d" cx="34" cy="-4" r="7"/></g>`;
const tower = (x, y) => `<g class="sc" transform="translate(${x} ${y})"><path class="w" d="M-17 0v-76h34V0z"/><path class="w2" d="M6 0v-76h11V0z"/><path class="r" d="M-22-76 0-102l22 26z"/><circle class="s" cy="-58" r="11"/><path class="k n" d="M0-66v8l6 3" stroke-width="2"/><path class="d" d="M-5 0v-14a5 5 0 0 1 10 0V0z"/><path class="a" d="M-4-38h8v11h-8z"/></g>`;
const cinema = (x, y) => `<g class="sc" transform="translate(${x} ${y})"><path class="w" d="M-46 0v-30h92V0z"/><path class="r2" d="M-34-30v-14h68v14z"/><path class="s" d="M-28-41h56v8h-56z"/><path class="d" d="M-10 0v-15h20V0z"/><path class="r" d="M-40-22h20v15h-20zM20-22h20v15H20z"/><path class="g" d="m-30-19 2 3h3l-2 3 1 3-4-2-4 2 1-3-2-3h3zM30-19l2 3h3l-2 3 1 3-4-2-4 2 1-3-2-3h3z"/></g>`;
const fruit = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><use href="#sc-tree"/><g fill="${c}"><circle cx="-5" cy="-14" r="1.600"/><circle cx="1" cy="-19" r="1.600"/><circle cx="6" cy="-13" r="1.600"/><circle cx="0" cy="-11" r="1.600"/></g></g>`;
const duck = (x, y, k) => `<g class="sc" transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})"><path class="s" d="M-11-5q-3 0-4-4 6 1 10 0 1-7 6-7t6 6q-1 10-10 10-7 0-8-5z"/><path class="g" d="M6-12l6 2-6 1.500z"/></g>`;
const lamps = (x, y, w) => `<path class="wire" d="M${x} ${y}q${w / 4} 16 ${w / 2} 4t${w / 2} 0"/>${[0.08, 0.24, 0.4, 0.56, 0.72, 0.88].map((t, i) => `<circle class="lamp l${i % 3}" cx="${x + w * t}" cy="${y + (i % 5 === 0 ? 7 : i < 3 ? 11 : 6)}" r="5"/>`).join('')}`;
const sea = (y, H, x0, x1) => `<path class="sc-land shore" d="M0 ${y - 9}Q70 ${y - 22} 130 ${y - 6}T250 ${y - 10}V${H}H0z"/><path class="sc-water" d="M0 ${y}Q70 ${y - 13} 130 ${y + 3}T250 ${y - 2}V${H}H0z"/>${waves([[x0, y + 22], [x1, y + 14], [x0 + 90, y + 34]])}`;
const pond = '<ellipse class="shore" cx="350" cy="638" rx="86" ry="21"/><ellipse class="sc-deep" cx="350" cy="637" rx="78" ry="17"/><ellipse class="sc-water" cx="351" cy="640" rx="76" ry="14"/>', hill = sheet('M480 330V246q56-48 118-26t132 0v110z', 'hill0', 0, -2) + sheet('M480 330V270q50-46 110-30t140 4v94z', 'hill2', 0, -2) + sheet('M480 330v-30q60-50 130-28t120-4v62z', 'hill1', 0, -2);
const rails = '<path class="tie" d="M0 306h240" stroke-dasharray="4 9"/><path class="rail" d="M0 302h240M0 309h240"/>';
const row = list => list.map(a => put(...a)).join('');

/** What stands in each district, drawn over its land and cut to its edges. The middle of a district stays clear for the voters. */
const LAND = {
  classic: {
    station: `${row([['pine', 20, 246, 1.4], ['hall', 58, 250, 1.6], ['house', 128, 246, 1.5], ['tree', 172, 248, 1.6], ['house', 208, 242, 1.3]])}${rails}${train('#A8483A')}`,
    lantern: `${row([['house', 284, 212, 1.3], ['tall', 330, 212, 1.2], ['house', 378, 212, 1.3], ['tree', 416, 211, 1.3], ['house', 448, 212, 1.2]])}${lamps(250, 160, 222)}`,
    clock: `${hill}${tower(600, 272)}${row([['house', 544, 288, 1.4], ['tree', 654, 280, 1.7], ['house', 690, 300, 1.4], ['pine', 512, 306, 1.4], ['bush', 636, 312, 1.4]])}`,
    harbour: `${sea(606, 668, 24, 150)}${row([['light', 200, 602, 1.7], ['hut', 38, 580, 1.5], ['house', 88, 580, 1.4], ['boat', 78, 642, 1.9], ['boat', 164, 644, 1.4]])}`,
    market: row([['stall', 288, 440, 1.3], ['stall', 336, 440, 1.3], ['stall', 384, 440, 1.3], ['stall', 432, 440, 1.3]]),
    duck: `${pond}${duck(330, 640, 1.2)}${duck(372, 634, -1.1)}${duck(300, 644, 0.8)}${row([['tree', 268, 650, 1.6], ['tree', 454, 648, 1.7], ['bush', 430, 656, 1.2]])}`,
    orchard: `${[[528, 556], [576, 550], [624, 556], [672, 550], [544, 600], [596, 606], [648, 600], [698, 604], [522, 650], [572, 652], [676, 650]].map(([x, y]) => fruit(x, y, 1.7, '#C8402E')).join('')}${put('hut', 624, 650, 1.6)}`,
  },
  desi: {
    station: `${row([['palm', 20, 248, 1.5], ['hall', 62, 250, 1.6], ['flat', 132, 246, 1.5], ['tree', 176, 248, 1.6], ['flat', 208, 242, 1.2]])}${rails}${train('#2F5FA3')}`,
    lantern: `${row([['flat', 272, 212, 1.2], ['flat', 446, 212, 1.3]])}${cinema(360, 212)}${lamps(250, 158, 222)}`,
    clock: `${hill}${tower(600, 272)}${row([['flat', 544, 288, 1.4], ['tree', 654, 280, 1.7], ['temple', 690, 304, 1.1], ['palm', 512, 308, 1.4], ['bush', 636, 312, 1.4]])}`,
    harbour: `${sea(606, 668, 24, 150)}${row([['palm', 204, 598, 1.8], ['flat', 38, 580, 1.4], ['flat', 92, 580, 1.3], ['nouka', 78, 642, 1.9], ['nouka', 170, 646, 1.4]])}`,
    market: row([['stall', 288, 440, 1.3], ['stall', 336, 440, 1.3], ['stall', 384, 440, 1.3], ['stall', 432, 440, 1.3]]),
    duck: `${pond}${duck(330, 640, 1.2)}${duck(372, 634, -1.1)}${duck(300, 644, 0.8)}${row([['palm', 268, 652, 1.4], ['tree', 454, 648, 1.7], ['bush', 430, 656, 1.2]])}`,
    orchard: `${[[528, 556], [576, 550], [624, 556], [672, 550], [544, 600], [596, 606], [648, 600], [698, 604], [522, 650], [572, 652], [676, 650]].map(([x, y]) => fruit(x, y, 1.7, '#F0A81E')).join('')}${put('cow', 624, 650, 1.6)}`,
  },
  bangla: {
    station: `${row([['banana', 20, 248, 1.5], ['hall', 62, 250, 1.6], ['house', 132, 246, 1.5], ['palm', 176, 250, 1.6], ['flat', 208, 242, 1.2]])}${rails}${train('#2E7A55')}`,
    lantern: `${row([['flat', 272, 212, 1.2], ['house', 446, 212, 1.3]])}${cinema(360, 212)}${lamps(250, 158, 222)}`,
    clock: `${hill}${tower(600, 272)}${row([['flat', 544, 288, 1.4], ['tree', 654, 280, 1.7], ['chala', 690, 304, 1.3], ['palm', 512, 308, 1.4], ['banana', 636, 314, 1.3]])}`,
    harbour: `${sea(606, 668, 24, 150)}${row([['palm', 204, 598, 1.8], ['hut', 40, 580, 1.6], ['hut', 96, 580, 1.4], ['nouka', 78, 642, 1.9], ['nouka', 170, 646, 1.4]])}`,
    market: row([['stall', 288, 440, 1.3], ['stall', 336, 440, 1.3], ['stall', 384, 440, 1.3], ['stall', 432, 440, 1.3]]),
    duck: `${pond}${duck(330, 640, 1.2)}${duck(372, 634, -1.1)}${duck(300, 644, 0.8)}${row([['banana', 268, 650, 1.5], ['hut', 446, 646, 1.4], ['bush', 418, 656, 1.2]])}`,
    orchard: `${[[528, 556], [576, 550], [624, 556], [672, 550], [544, 600], [596, 606], [648, 600], [698, 604], [522, 650], [572, 652], [676, 650]].map(([x, y]) => fruit(x, y, 1.7, '#F0B429')).join('')}${put('hut', 624, 650, 1.6)}`,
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
