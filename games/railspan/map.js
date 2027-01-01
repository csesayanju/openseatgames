// The Railspan map: one layout for each look (same cities by number, same routes; only the places on the paper differ),
// the scenery behind it, and the drawing itself. No borders are drawn on any map: only hills, rivers and the sea.
import { ROUTES, CITY } from './engine.js?v=mycy11ya';
import { blob, keep, put, puts, beside, field, noise } from '../scenery.js?v=mycy11ya';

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

const ART = { dune: '<path class="p5" d="M-24 10C-14-4-6-4 2 6 8-2 16-2 24 10z"/>' };
/** This map's own pieces for its towns, beside the shared ones (view.js puts them all in the page once). The feet are at 0,0. */
export const PIECES_RS = {
  obs: '<path class="w" d="M-15 0v-13h30V0z"/><path class="w2" d="M4 0v-13h11V0z"/><path class="r2" d="M-14-13Q-13-30 0-30t14 17z"/><path class="g" d="M-3-29 9-37l4 6-9 8z"/><path class="d" d="M-9 0v-7h5v7z"/>',
  stones: '<path class="s" d="M-20 0l2-18 7 1 1 17zM-6 0v-21l8-1 1 22zM9 0l2-16 8 2-1 14zM-20-20l24-5 1 5-24 5z"/>',
  castle: '<path class="w" d="M-22 0v-22h3v4h4v-4h3v7h24v-7h3v4h4v-4h3V0z"/><path class="w2" d="M-8 0v-27h4v4h3v-4h4v4h3v-4h3V0z"/><path class="d" d="M-3 0v-7q3-5 6 0v7z"/><path class="r" d="M1-27v-13l11 4-11 4z"/>',
  span: '<path class="s" d="M-27-9h54v5h-54zM-23-4h6V6h-6zM17-4h6V6h-6z"/><path class="n k" d="M-26-9q26-26 52 0M-14-9v-9M0-9v-13M14-9v-9" stroke-width="2.4"/><path class="r" d="M-26-13h52v3h-52z"/>',
  crane: '<path class="s" d="M-20 0v-7h40v7z"/><path class="d" d="M-6-7v-28h5v28zM-15-34h36l-2 4h-34z"/><path class="n k" d="M-4-35 18-33M15-30v12"/><path class="r" d="M10-18h10v8H10zM-15-14h8v7h-8zM5-14h0"/>',
  facade: '<path class="r" d="M-22 0v-18h6v-7h7v-6h18v6h7v7h6V0z"/><path class="g" d="M-19-14h4v5h-4zM-11-14h4v5h-4zM-2-14h4v5h-4zM7-14h4v5H7zM15-14h4v5h-4zM-10-22h4v5h-4zM-2-24h4v5h-4zM6-22h4v5H6z"/><path class="s" d="M-22-7h44v3h-44z"/><path class="d" d="M-3 0v-4h6v4z"/>',
  stupa: '<path class="s" d="M-24 0v-5h48v5z"/><path class="w" d="M-19-5Q-18-25 0-25T19-5z"/><path class="w2" d="M5-5Q9-19 5-24.5 18-21 19-5z"/><path class="s" d="M-5-25h10v-6H-5z"/><path class="g" d="M-3-31h6l-3-9z"/>',
  tea: '<path class="l2" d="M-25 0q3-8 10-8t9 8zM-6 0q3-9 10-9T14 0zM11-1q3-7 8-7t7 7zM-17-9q3-7 9-7t8 7zM2-10q3-7 8-7t8 7z"/><path class="r" d="M-2-16q0-9 6-9 5 1 5 9l-2 8H0z"/><path class="w" d="M-1-22q5-7 10 0z"/>',
  minars: '<path class="w" d="M-18 0v-20h36V0z"/><path class="d" d="M-8 0v-9q8-9 16 0v9z"/><path class="w2" d="M-21 0v-37h6V0zM15 0v-37h6V0z"/><path class="r2" d="M-22-37q4-9 8 0zM14-37q4-9 8 0zM-9-20q9-11 18 0z"/><path class="g" d="M-15-18h30v3h-30z"/>',
  nets: '<path class="t" d="M-18 2-3-30l3 1L-14 2zM0-30 25-14l-1 3L-2-27z"/><path class="n k" d="M22-13 5 0M22-13 26 1M22-13 15 2"/><path class="g" d="M3-1q12 9 24 1l-3 5H6z"/>',
  orchard: '<path class="t" d="M-1.5 0v-10h3V0z"/><path class="l2" d="M-14-13q-1-13 11-14 13-2 17 9-1 9-13 9-11 2-15-4z"/><path class="y" d="M-8-17h.1M0-21h.1M7-16h.1M-1-13h.1" stroke="#F08C2E" stroke-width="5"/>',
  shikara: '<path class="t" d="M-24-5Q0 7 24-5 17 6 0 6T-24-5z"/><path class="w" d="M-13-2v-10h24v10z"/><path class="r" d="M-17-12q15-8 32 0z"/><path class="g" d="M-9-9h4v4h-4zM-1-9h4v4h-4z"/>',
  ghat: '<path class="s" d="M-26 0h52l-5-5h-42zM-20-5h40l-5-5h-30z"/><path class="w" d="M-12-10q0-15 6-21 6 6 6 21z"/><path class="r2" d="M2-10v-9h12v9z"/><path class="r" d="M0-19h16l-8-7z"/><path class="n k" d="M-6-31v-6"/>',
  towers: '<path class="w2" d="M-19 0v-27h11V0z"/><path class="w" d="M-7 0v-38H4V0z"/><path class="w2" d="M6 0v-22h13V0z"/><path class="g" d="M-16-23h2v3h-2zM-13-23h2v3h-2zM-16-16h2v3h-2zM-13-16h2v3h-2zM-4-33h2v4h-2zM0-33h2v4H0zM-4-25h2v4h-2zM0-25h2v4H0zM-4-17h2v4h-2zM0-17h2v4H0zM9-18h2v3H9zM14-18h2v3h-2zM9-11h2v3H9zM14-11h2v3h-2z"/>',
};
const SIGHT = {
  '': 'light boat windmill castle mill hall obs church stones gate mill dome crane house span windmill castle tall castle house span hut obs stall',
  desi: 'shikara dome gate facade castle dome ghat stupa tea span orchard stupa hall towers orchard mill temple light minars church towers temple nets palm',
  bangla: 'tea dome hall chala tea orchard chala hall hill temple chala stupa mill stupa gate palm span banana nouka crane boat palm boat tall',
};
const WILD = { '': ['house', 'cow', 'hay', 'tree', 'windmill'], desi: ['hut', 'cow', 'palm', 'flat', 'hay'], bangla: ['hut', 'cow', 'banana', 'palm', 'hay'] };
/** A coast as corners: where each stretch of the path ends, with one point on each curve. */
const coast = d => { const out = []; let x = 0, y = 0;
  for (const [, c, n] of d.matchAll(/([MCLHV])([^MCLHVZ]*)/g)) { const v = (n.match(/-?\d+/g) || []).map(Number);
    if (c === 'H') x = v[0]; else if (c === 'V') y = v[0]; else for (let i = 0; i < v.length; i += c === 'C' ? 6 : 2) { const q = c === 'C' ? v.slice(i, i + 6) : v.slice(i, i + 2); if (c === 'C') out.push([(x + 3 * q[0] + 3 * q[2] + q[4]) / 8, (y + 3 * q[1] + 3 * q[3] + q[5]) / 8]); [x, y] = q.slice(-2); if (i + 6 < v.length) out.push([x, y]); } out.push([x, y]); }
  return out; };
const within = (C, x, y) => { let on = false; for (let i = 0, j = C.length - 1; i < C.length; j = i++) if ((C[i][1] > y) !== (C[j][1] > y) && x < (C[j][0] - C[i][0]) * (y - C[i][1]) / (C[j][1] - C[i][1]) + C[i][0]) on = !on; return on; };
const AFLOAT = ['boat', 'nouka', 'light', 'span', 'nets', 'crane'];
/** What stands in the country: a sight beside every town, then farms wherever the lines leave a wide enough gap. All kept clear of tracks, towns and names. */
function sights(look, M, names) { const [farms, out] = standing(look, M, names); return farms + puts(out); }
function standing(look, M, names) {
  const P = M.pos, out = [], C = M.sea.map(coast), wet = (x, y) => C.some(c => within(c, x, y)), dry = b => ![[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].some(q => wet(...q)), boxes = P.map(([x, y], i) => { const [dx, dy, an] = SIDE[M.lab[i]], w = Math.max(6, names[i].length) * 10 + 8, l = an === 'middle' ? -w / 2 : an === 'end' ? -w : 0; return [x + dx + l - 3, y + dy - 19, x + dx + l + w, y + dy + 6]; });
  const [bx, by, bw, bh] = M.box.split(' ').map(Number);
  const free = (x0, y0, x1, y1) => x0 > bx + 8 && x1 < bx + bw - 8 && y0 > by + 8 && y1 < by + bh - 8 && boxes.every(b => x1 < b[0] || x0 > b[2] || y1 < b[1] || y0 > b[3]) && out.every(o => x1 < o[4] || x0 > o[6] || y1 < o[5] || y0 > o[7])
    && [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [(x0 + x1) / 2, (y0 + y1) / 2], [(x0 + x1) / 2, y1], [x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2]].every(([x, y]) => P.every(([a, b]) => Math.hypot(a - x, b - y) > 18) && ROUTES.every(R => beside(P[R.a], P[R.b], x, y) > (R.twin === null ? 13 : 22)));
  P.forEach(([x, y], i) => {
    const k = (SIGHT[look] || SIGHT['']).split(' ')[i];
    for (const s of [1.15, 1, 0.85, 0.7]) for (const r of [40, 52, 66, 80]) for (let t = 0; t < 20; t++) {
      const q = t * 0.314 + 3.4, cx = x + Math.cos(q) * r, cy = y + Math.sin(q) * r * 0.9 + 14, b = [cx - 23 * s, cy - 36 * s, cx + 23 * s, cy + 4];
      if (free(...b) && (AFLOAT.includes(k) || dry(b))) { out.push([k, cx, cy, s, ...b]); return; }
    }
  });
  let farms = '';
  for (let i = 0; i < 260; i++) {
    const x = bx + 40 + noise(i * 3 + 5) * (bw - 80), y = by + 50 + noise(i * 3 + 6) * (bh - 90), s = i < 130 ? 1 : 0.7, b = [x - 27 * s, y - 22 * s, x + 27 * s, y + 13 * s];
    if (!free(...b) || !dry(b) || M.art.split(',').some(t => { const [, a, c] = t.split(' ').map(Number); return Math.hypot(a - x, c - y) < 44; })) continue;
    farms += field(x, y, 48 * s, 24 * s, i, i % 2 ? 'sc-field' : 'sc-field2'); const W = WILD[look] || WILD[''];
    out.push([W[i % 5], x - 10 * s, y + 4, 0.85 * s, ...b]); if (s === 1) out.push([W[(i + 2) % 5], x + 13, y + 7, 0.75, ...b]);
  }
  return [farms, out];
}
/** The mark of each colour, so nobody has to tell colours apart: drawn on tracks, cards and in lists. */
export const MARK = {
  r: '<circle r="4.6"/>', b: '<path d="M0-6 6 0 0 6-6 0z"/>', g: '<path d="M0-5.5 5.8 4.500H-5.800z"/>', y: '<path d="m0-6.4 1.7 4.2 4.5.3-3.5 2.9 1.1 4.400L0 3 -3.8 5.400l1.1-4.4-3.5-2.9 4.5-.3z"/>',
  v: '<path d="M-2-5.600h4V-2h3.600v4H2v3.600h-4V2h-3.600v-4H-2z"/>', k: '<path d="M-4.6-4.600h9.200v9.200h-9.200z"/>',
  w: '<path d="M-1.3-6h2.600v3.600l3.1-1.8 1.3 2.300L2.6 0l3.1 1.9-1.3 2.3-3.1-1.800V6h-2.600V2.400l-3.1 1.8-1.3-2.300L-2.6 0l-3.1-1.9 1.3-2.3 3.1 1.800z"/>',
};
/* ---------- the same map on the 3D table (table.js) ---------- */
/** A place on the paper as a place on the table: x, z. */
export const onTable = (look, x, y) => { const [bx, by, bw, bh] = (LAYOUT[look] || LAYOUT['']).box.split(' ').map(Number); return [(x - bx - bw / 2) * 0.08, (y - by - bh / 2) * 0.08]; };
/** The slots of a track: the middle of each [x, y], how long one is, and the turn of the track. The same sums as in mapSVG. */
export const slotsOf = (look, R) => { const P = (LAYOUT[look] || LAYOUT['']).pos, a = P[R.a], b = P[R.b], d = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (b[0] - a[0]) / d, s = (b[1] - a[1]) / d, off = R.twin === null ? 0 : R.twin > R.id ? -9.5 : 9.5, w = (d - 34 - 4 * (R.len - 1)) / R.len;
  return { w, turn: Math.atan2(s, c), at: Array.from({ length: R.len }, (_, i) => { const x = 17 + i * (w + 4) + w / 2; return [a[0] + c * x - s * off, a[1] + s * x + c * off]; }) }; };
/** What is printed on the paper, from the bottom up: [class, path]. */
export const printOf = look => { const M = LAYOUT[look] || LAYOUT['']; return [...[...ground(M).matchAll(/class="(\w+)" d="([^"]+)"/g)].map(m => [m[1], m[2]]), ...M.river.flatMap(d => [['bank', d], ['river', d]]), ...M.sea.flatMap(d => [['beach', d], ['deep', d], ['sea', d]])]; };
/** What stands on it: [kind, x, y, size], the woods and hills, then a sight beside every town and the farms. */
export const standsOf = (look, names) => { const M = LAYOUT[look] || LAYOUT['']; return [...M.art.split(',').flatMap((t, i) => [...scenery(t, i).matchAll(/#sc-(\w+)" transform="translate\(([-\d.]+) ([-\d.]+)\)(?: scale\(([\d.]+)\))?/g)].map(m => [m[1], +m[2], +m[3], +(m[4] || 1)])), ...standing(look, M, names)[1].map(o => o.slice(0, 4))]; };
/** Where a name goes: x, y, side. */
export const nameAt = (look, i) => { const M = LAYOUT[look] || LAYOUT[''], [x, y, side] = SIDE[M.lab[i]]; return [M.pos[i][0] + x, M.pos[i][1] + y, side]; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** One piece of scenery, moved a little and sized a little differently each time so it doesn't stand in rows; some are left out. */
const scenery = (t, i) => {
  const [k, x, y] = t.split(' '), wob = n => ((i * 7919 + n * 104729) % 97) / 97; if (k !== 'boat' && wob(3) < 0.26) return '';
  const at = [+x + 30 * wob(1) - 15, +y + 34 * wob(2) - 17], z = 0.78 + 0.5 * wob(5);
  if (k === 'dune') return `<g transform="translate(${at[0].toFixed(0)} ${at[1].toFixed(0)}) scale(${z.toFixed(2)})"><g class="sh">${ART[k]}</g>${ART[k]}</g>`;
  if (k === 'boat') return put('boat', at[0], at[1] + 10, 1.2);
  return k === 'peak' ? put('peak', at[0] + 20, at[1] + 10, z * 0.75) + put('peak', at[0] - 6, at[1] + 16, z) : k === 'pine' ? put('pine', at[0] - 8, at[1] + 4, z * 0.9) + put('pine', at[0] + 9, at[1] + 7, z * 1.05) + put(wob(4) > 0.5 ? 'tree' : 'pine', at[0], at[1] + 17, z)
    : put('palm', at[0] - 7, at[1] + 10, z * 0.95) + put('palm', at[0] + 9, at[1] + 15, z);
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
    <g class="rs-land" aria-hidden="true">${keep(`rs-${o.skin || ''}`, () => ground(M) + M.river.map(d => `<path class="bank" d="${d}"/><path class="river" d="${d}"/>`).join('') + M.sea.map(d => `<path class="beach" d="${d}"/><path class="deep" d="${d}"/><path class="sea" d="${d}"/>`).join('') + M.art.split(',').map(scenery).join('') + sights(o.skin || '', M, o.city))}</g>
    <g>${ROUTES.map(track).join('')}</g><g>${CITY.map((_, i) => town(o.city[i], i)).join('')}</g></svg>`;
}
