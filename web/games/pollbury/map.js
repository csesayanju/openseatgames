// Pollbury's town map as one SVG: seven districts, their doors, who has won whom, and small pictures.
// Voters have a shape as well as a colour for each seat, so nobody has to tell colours apart.
import { DISTRICTS, VOTES, free } from './engine.js?v=my0g8dt7';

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
// little pictures, faint, at the foot of each district
const PIC = {
  station: '<path d="M14 306h200M14 296h200M30 290v20M60 290v20M90 290v20M120 290v20M150 290v20M180 290v20M206 290v20" class="l"/><path d="M96 284v-34a10 10 0 0 1 10-10h54a16 16 0 0 1 16 16v28z"/><circle cx="116" cy="288" r="7"/><circle cx="156" cy="288" r="7"/><path d="M106 250h22v14h-22zM138 250h20v14h-20z" class="w"/>',
  clock: '<path d="M588 312v-68h38v68zM582 244l25-24 25 24z"/><circle cx="607" cy="259" r="12" class="w"/><path d="M607 259v-8M607 259l6 3" class="l"/><path d="M500 318q50-34 106-12t104-8" class="l"/>',
  harbour: '<path d="M22 640q18-12 36 0t36 0 36 0 36 0 36 0" class="l"/><path d="M58 622h104l-16 20H76zM108 616v-52l38 46z"/><path d="M102 616v-38l-28 34z"/>',
  orchard: '<path d="M538 640v-26M607 648v-32M672 638v-26" class="l"/><circle cx="538" cy="598" r="21"/><circle cx="607" cy="594" r="25"/><circle cx="672" cy="596" r="21"/><g class="w"><circle cx="530" cy="594" r="4"/><circle cx="546" cy="604" r="4"/><circle cx="598" cy="586" r="4"/><circle cx="616" cy="598" r="4"/><circle cx="604" cy="606" r="4"/><circle cx="666" cy="590" r="4"/><circle cx="680" cy="602" r="4"/></g>',
  lantern: '<path d="M248 192q56 22 112 4t112-6" class="l"/><circle cx="284" cy="203" r="7"/><circle cx="324" cy="205" r="7"/><circle cx="364" cy="198" r="7"/><circle cx="404" cy="193" r="7"/><circle cx="444" cy="194" r="7"/>',
  market: '<path d="M250 432h220M262 424h28v12h-28zM430 424h28v12h-28z" class="l"/>',
  duck: '<ellipse cx="420" cy="642" rx="46" ry="10"/><path d="M286 640q-14-2-14-14h14q2-8 9-8 8 0 8 8 14 0 24-4-2 18-18 18z"/>',
};

/** The map. look: { names, held(seat) → text, shutTag, label(d) → text, title, can: Set of districts to light up, fresh: a district that just changed } */
export function mapSVG(v, look) {
  const one = (D, d) => {
    const [path, x, y] = AREA[D.id], own = v.held[d], shut = v.shut[d], spots = [];
    v.voters[d].forEach((n, i) => { for (let k = 0; k < n; k++) spots.push(i); });
    const taken = spots.length; for (let k = free(v, d); k > 0; k--) spots.push(null);
    const doors = spots.map((p, k) => { const cx = x + 15 + (k % 6) * 34.5, cy = y + 92 + Math.floor(k / 6) * 34;
      return p === null ? `<path class="dr" d="M${cx - 9} ${cy + 12}v-16a9 9 0 0 1 18 0v16z"/>` : `<g class="vt c${p}${look.fresh === d && k === taken - 1 ? ' new' : ''}" transform="translate(${cx} ${cy})">${SHAPE[p]}</g>`; }).join('');
    const icon = (g, ix) => `<svg class="gd g-${g}" x="${ix}" y="${y + 38}" width="27" height="27" viewBox="0 0 24 24">${ICON[g]}</svg>`;
    const line = own !== null ? `<g class="flag c${own}"><g transform="translate(${x + 80} ${y + 52}) scale(.85)">${SHAPE[own]}</g><text x="${x + 98}" y="${y + 60}">${look.held(own)}</text></g>`
      : shut !== null ? `<g class="cone"><svg x="${x + 68}" y="${y + 36}" width="28" height="28" viewBox="0 0 24 24">${ICON.cone}</svg><text x="${x + 101}" y="${y + 60}">${look.shutTag}</text></g>`
        : icon(D.a, x + 84) + icon(D.a, x + 109) + icon(D.b, x + 145);
    return `<g class="ds ${D.id}${own !== null ? ` held c${own}` : ''}${shut !== null ? ' shut' : ''}${look.can && look.can.has(d) ? ' can' : ''}" data-d="${d}" role="button" tabindex="0" aria-label="${look.label(d)}">
      <path class="gr" d="${path}"/><g class="pic">${PIC[D.id]}</g><path class="ed" d="${path}"/>
      <text class="nm" x="${x}" y="${y + 26}">${look.names[d]}</text>
      <svg class="vo" x="${x - 2}" y="${y + 37}" width="29" height="29" viewBox="0 0 24 24">${ICON.vote}</svg><text class="vn" x="${x + 31}" y="${y + 61}">${VOTES[v.doors[d]]}</text>${line}${doors}</g>`;
  };
  return `<svg class="pb-map" viewBox="0 0 720 668" role="group" aria-label="${look.title}">${DISTRICTS.map(one).join('')}</svg>`;
}
