// The Railspan map: one layout for each look (same cities by number, same routes; only the places on the paper differ),
// the scenery behind it, and the drawing itself. No borders are drawn on any map: only hills, rivers and the sea.
import { ROUTES, CITY } from './engine.js?v=my93iful';
import { blob, keep } from '../scenery.js?v=my93iful';

/** pos: where each city stands; lab: where its name goes; art: small scenery as "kind x y"; sea and river: paths. */
export const LAYOUT = {
  '': {
    pos: [[618,847],[631,753],[533,688],[605,618],[704,603],[424,628],[369,545],[285,591],[56,614],[193,483],[303,448],[530,528],[678,488],[703,344],[512,432],[415,412],[222,362],[330,299],[472,290],[645,215],[527,154],[430,131],[589,47],[56,496]],
    lab: 's w sw w n sw n s s sw e e nw sw e n nw nw nw s e w n n'.split(' '),
    art: 'pine 36 40,pine 96 40,pine 156 40,pine 276 40,pine 336 40,pine 396 40,pine 456 40,peak 636 60,pine 36 100,pine 96 100,pine 156 100,pine 696 100,pine 36 160,pine 96 160,pine 156 160,peak 276 180,peak 336 180,peak 696 200,pine 36 220,pine 156 220,pine 216 220,pine 36 280,pine 96 280,pine 36 340,pine 416 340,pine 96 380,pine 156 380,pine 136 440,peak 136 660,peak 196 660,peak 256 660,pine 616 680,peak 716 680,pine 316 700,pine 376 700,pine 156 720,pine 216 720,pine 36 740,pine 696 740,peak 336 760,peak 396 760,peak 456 760,pine 96 780,pine 216 780,pine 36 800,pine 516 800,pine 676 800,peak 336 820,peak 396 820,peak 456 820,pine 96 840,pine 216 840,pine 36 860',
    box: '0 0 760 900', river: ['M430 0C440 60 380 90 372 200C366 300 470 330 470 372C470 440 610 470 604 540C600 600 640 660 660 700C690 770 740 790 760 800'],
    sea: ['M585 250C560 236 556 268 580 276C600 284 622 278 616 262C612 250 598 256 585 250Z'],
  },
  desi: {
    pos: [[142,55],[130,148],[222,219],[164,296],[66,300],[327,280],[395,346],[485,319],[698,289],[586,442],[481,416],[218,399],[58,412],[66,553],[279,471],[374,460],[505,527],[409,595],[255,607],[116,680],[224,745],[320,758],[176,854],[705,399]],
    lab: 'n nw ne e s ne s n nw se s sw ne s w n se se se w w e s nw'.split(' '),
    art: 'peak 36 40,peak 236 40,peak 296 40,peak 356 40,peak 416 40,peak 476 40,peak 536 40,peak 596 40,peak 656 40,peak 716 40,peak 96 80,peak 216 100,peak 276 100,peak 336 100,peak 396 100,peak 456 100,peak 516 100,peak 576 100,peak 636 100,peak 696 100,peak 336 160,peak 396 160,peak 456 160,peak 516 160,peak 576 160,peak 636 160,peak 696 160,dune 36 220,dune 156 220,peak 476 220,peak 536 220,peak 596 220,peak 656 220,peak 716 220,boat 30 740,boat 540 690,boat 660 620,boat 440 810,boat 640 800',
    box: '-34 0 794 900', river: ['M206 60C250 170 290 210 340 320C420 385 520 350 600 470', 'M740 190C700 240 740 300 724 350C700 400 690 440 690 480', 'M330 515C240 520 150 505 40 508', 'M170 610C270 660 370 640 452 628'],
    sea: ['M-500 452H-34C0 462 6 440 22 460C40 482 26 520 30 556C40 624 72 664 84 700C100 762 128 830 142 900V960H-500Z', 'M206 900C250 880 316 846 348 790C362 742 384 676 446 622C492 590 524 574 546 544C562 510 588 492 622 484C664 478 706 482 760 536H1300V960H206Z'],
  },
  bangla: {
    pos: [[297,74],[432,152],[389,260],[533,315],[653,326],[250,325],[300,410],[226,464],[54,558],[231,604],[311,526],[423,350],[586,443],[659,564],[499,474],[422,558],[262,719],[378,689],[497,620],[705,694],[594,724],[518,813],[700,855],[151,719]],
    lab: 'n ne ne ne e w e nw s e ne n e e ne se s e w s w s sw s'.split(' '),
    art: 'pine 36 40,pine 96 40,pine 156 40,pine 216 40,peak 376 40,peak 436 40,peak 496 40,peak 556 40,peak 616 40,peak 676 40,pine 36 100,pine 96 100,pine 156 100,pine 216 100,pine 576 100,pine 636 100,pine 696 100,peak 276 120,pine 36 160,pine 96 160,pine 156 160,pine 216 160,pine 576 160,pine 636 160,pine 696 160,peak 276 180,palm 36 220,palm 96 220,palm 156 220,palm 216 220,palm 596 220,palm 656 220,palm 716 220,palm 276 240,palm 36 280,palm 96 280,palm 156 280,palm 216 280,palm 696 280,palm 36 340,palm 96 340,palm 156 380,palm 676 380,palm 36 400,palm 96 400,palm 36 460,palm 96 460,palm 356 460,palm 676 480,boat 70 890,boat 250 868,boat 600 880,boat 400 860',
    box: '0 0 760 900', river: ['M168 370C250 440 330 448 400 484C470 524 540 540 558 604C572 664 560 730 566 800', 'M476 110C446 200 480 290 462 360C456 420 476 480 520 548', 'M200 420C262 520 246 610 262 660C288 740 268 790 258 836', 'M716 350C640 380 610 500 560 610'],
    sea: ['M-500 852H0C80 846 140 826 200 830C280 818 340 786 400 792C440 800 470 852 524 858C566 850 572 806 604 782C640 766 664 776 672 806C682 852 690 880 716 900V960H-500Z'],
  },
};

const ART = {
  peak: '<path class="p1" d="M-22 14-4-16 6-2l5-7 13 23z"/><path class="p2" d="M-10-6-4-16 3-6l-4 3-4-3-3 4z"/>',
  pine: '<path class="p3" d="M-9 12h18L0-14zM3 14h16L11-6z"/><path class="p4" d="M-1 12h2v5h-2zM10 14h2v4h-2z"/>',
  palm: '<path class="p4" d="M-1.5 16C0 6-1 0-2-6l3-1c1 8 1.5 14 1.5 23z"/><path class="p3" d="M0-8C-6-15-13-13-15-7c5-3 10-2 15-1C4-16 12-15 15-9 9-11 5-9 0-8C6-6 9-2 8 4 5-1 3-5 0-8C-6-6-8-2-7 3-5-2-3-5 0-8z"/>',
  dune: '<path class="p5" d="M-24 10C-14-4-6-4 2 6 8-2 16-2 24 10z"/>',
  boat: '<path class="p6" d="M-16 4h32l-6 8h-20z"/><path class="p2" d="M-1-16v18h-11zM2-12v14h10z"/>',
};
/** The mark of each colour, so nobody has to tell colours apart: drawn on tracks, cards and in lists. */
export const MARK = {
  r: '<circle r="4.6"/>', b: '<path d="M0-6 6 0 0 6-6 0z"/>', g: '<path d="M0-5.5 5.8 4.500H-5.800z"/>', y: '<path d="m0-6.4 1.7 4.2 4.5.3-3.5 2.9 1.1 4.400L0 3 -3.8 5.400l1.1-4.4-3.5-2.9 4.5-.3z"/>',
  v: '<path d="M-2-5.600h4V-2h3.600v4H2v3.600h-4V2h-3.600v-4H-2z"/>', k: '<path d="M-4.6-4.600h9.200v9.200h-9.200z"/>',
  w: '<path d="M-1.3-6h2.600v3.600l3.1-1.8 1.3 2.300L2.6 0l3.1 1.9-1.3 2.3-3.1-1.800V6h-2.600V2.400l-3.1 1.8-1.3-2.300L-2.6 0l-3.1-1.9 1.3-2.3 3.1 1.800z"/>',
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** One piece of scenery, moved a little and sized a little differently each time so it doesn't stand in rows; some are left out. */
const scenery = (t, i) => {
  const [k, x, y] = t.split(' '), wob = n => ((i * 7919 + n * 104729) % 97) / 97; if (k !== 'boat' && wob(3) < 0.26) return '';
  return `<g transform="translate(${(+x + 30 * wob(1) - 15).toFixed(0)} ${(+y + 34 * wob(2) - 17).toFixed(0)}) scale(${(0.78 + 0.5 * wob(5)).toFixed(2)})"><g class="sh">${ART[k]}</g>${ART[k]}</g>`;
};
/** One sheet of cut paper made of many blobs: its shadow, its light edge, then the paper, so blobs that touch are one shape. */
const cut = (d, c) => (d ? `<path class="cast" d="${d}" transform="translate(3 5)"/><path class="rim" d="${d}"/><path class="${c}" d="${d}"/>` : '');
/** The high ground under the hills and the woods, in layers. */
const ground = M => {
  const at = M.art.split(',').map(t => t.split(' ')), of = (kinds, a, b, n) => at.map(([k, x, y], i) => (kinds.includes(k) ? blob(+x, +y + 6, a, b, i + n, 0.2, 9) : '')).join('');
  return cut(of(['pine', 'palm'], 52, 44, 1), 'wood') + cut(of(['peak', 'dune'], 66, 52, 40), 'hi1') + cut(of(['pine', 'palm'], 39, 34, 80), 'wood2') + cut(of(['peak'], 44, 33, 120), 'hi2');
};
/** Where a name is written, by its side of the city: x, y, anchor. */
const SIDE = { n: [0, -20, 'middle'], s: [0, 38, 'middle'], e: [19, 9, 'start'], w: [-19, 9, 'end'], ne: [9, -17, 'start'], nw: [-9, -17, 'end'], se: [9, 34, 'start'], sw: [-9, 34, 'end'] };

/**
 * The map as an SVG. v: the game (owner of each track); o: skin, city (names), marks (a letter for each seat),
 * label (city number → its spoken label), hot (Set of cities to ring), can (Set of tracks you can pay for),
 * fresh (the track just claimed), shut (Set of tracks nobody can use any more), still (a picture that takes no taps).
 */
export function mapSVG(v, o) {
  const M = LAYOUT[o.skin] || LAYOUT[''], P = M.pos, hot = o.hot || new Set(), can = o.can || new Set(), shut = o.shut || new Set();
  const track = R => {
    const [a, b] = [P[R.a], P[R.b]], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), turn = Math.atan2(dy, dx) * 180 / Math.PI;
    const off = R.twin === null ? 0 : R.twin > R.id ? -9.5 : 9.5, gap = 4, w = (d - 34 - gap * (R.len - 1)) / R.len, own = v.owner[R.id];
    let slots = '';
    for (let i = 0; i < R.len; i++) {
      const x = 17 + i * (w + gap);
      slots += own !== null
        ? `<path class="car" d="M${(x + 3).toFixed(1)} ${off - 8.5}h${(w - 6).toFixed(1)}a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3h${(6 - w).toFixed(1)}a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3z"/><path class="win" d="M${(x + w * 0.2).toFixed(1)} ${off - 3}h${(w * 0.24).toFixed(1)}v6h-${(w * 0.24).toFixed(1)}zM${(x + w * 0.56).toFixed(1)} ${off - 3}h${(w * 0.24).toFixed(1)}v6h-${(w * 0.24).toFixed(1)}z"/>`
        : `<rect class="slot" x="${x.toFixed(1)}" y="${off - 7.5}" width="${w.toFixed(1)}" height="15" rx="3"/>${R.c ? `<g class="mk" transform="translate(${(x + w / 2).toFixed(1)} ${off}) rotate(${(-turn).toFixed(1)})">${MARK[R.c]}</g>` : ''}`;
    }
    const mid = own === null ? '' : `<g class="tag" transform="translate(${(d * (R.twin === null ? 0.5 : off < 0 ? 0.36 : 0.64)).toFixed(1)} ${off}) rotate(${(-turn).toFixed(1)})"><circle r="11"/><text y="5.5">${esc(o.marks[own])}</text></g>`;
    return `<g class="rs-tr ${own !== null ? `own c${own}` : R.c ? `k-${R.c}` : 'any'} ${can.has(R.id) ? 'can' : ''} ${shut.has(R.id) ? 'shut' : ''} ${o.fresh === R.id ? 'fresh' : ''}" transform="translate(${a[0]} ${a[1]}) rotate(${turn.toFixed(1)})" ${o.still ? '' : `data-link="${R.link}" data-nokey`}>
      <path class="hit" d="M20 ${off * 1.6}H${(d - 20).toFixed(1)}" style="stroke-width:${off ? 24 : 42}"/><path class="bed" d="M15 ${off + 1.5}H${(d - 15).toFixed(1)}"/>${slots}${mid}</g>`;
  };
  const town = (n, i) => {
    const [x, y, anchor] = SIDE[M.lab[i]];
    return `<g class="rs-city ${hot.has(i) ? 'hot' : ''}" transform="translate(${P[i][0]} ${P[i][1]})" ${o.still ? '' : `data-city="${i}" aria-label="${esc(o.label(i))}"`}><circle class="hit" r="34"/>${hot.has(i) ? '<circle class="ring" r="23"/>' : ''}<circle class="cast" cx="1.5" cy="3.5" r="13.500"/><circle class="dot" r="12"/><circle class="pip" r="4.5"/><text x="${x}" y="${y}" text-anchor="${anchor}">${esc(n)}</text></g>`;
  };
  return `<svg class="rs-map" viewBox="${o.box || M.box}" ${o.still ? 'aria-hidden="true"' : `role="group" aria-label="${esc(o.title || '')}"`}>
    <g class="rs-land" aria-hidden="true">${keep(`rs-${o.skin || ''}`, () => ground(M) + M.river.map(d => `<path class="bank" d="${d}"/><path class="river" d="${d}"/>`).join('') + M.sea.map(d => `<path class="beach" d="${d}"/><path class="deep" d="${d}"/><path class="sea" d="${d}"/>`).join('') + M.art.split(',').map(scenery).join(''))}</g>
    <g>${ROUTES.map(track).join('')}</g><g>${CITY.map((_, i) => town(o.city[i], i)).join('')}</g></svg>`;
}
