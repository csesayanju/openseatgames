// Drawn landscape for the games whose boards are maps: small buildings, trees, boats and hills, plus roads and rivers.
// Everything is plain SVG coloured by CSS variables (--sc-…), so a game sets its palette for each look and for dark mode in its
// own stylesheet and shares the shapes. Purely decoration: always inside aria-hidden, no words, no taps.
//
// Use: put sceneDefs() once in the board, then draw with put('house', x, y, size). A piece stands on (x, y): the middle of its foot.
// curve(points) gives a smooth line as sampled points (for a road and for things that move along it).

/** A small steady random number (0 to 1) for a key, so a map looks the same every time. */
export const noise = k => { let t = Math.imul(k ^ 0x5bd1e995, 0x6D2B79F5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const f1 = n => Math.round(n * 10) / 10;

/* Classes: w wall, w2 shaded wall, r roof, r2 second roof colour, d door, g lit window, l leaf, l2 dark leaf, t trunk, s stone, n no outline. */
const PIECES = {
  house: '<path class="w" d="M-14 0v-11l6-8 6 8V0z"/><path class="w2" d="M-2 0v-11h16V0z"/><path class="r" d="M-8-19-1.5-11H15.5L10-19z"/><path class="d" d="M-10 0v-6h4v6z"/><path class="g" d="M3-7.500h3.500v3.500H3zM9-7.500h3.500v3.500H9z"/>',
  tall: '<path class="w" d="M-11 0v-20l5.5-7L0-20V0z"/><path class="w2" d="M0 0v-20h12V0z"/><path class="r" d="M-5.5-27 .5-20h13L9-27z"/><path class="d" d="M-7.5 0v-6h4v6z"/><path class="g" d="M-7.5-17h4v4h-4zM-7.5-11h4v3h-4zM2.5-16h3v4h-3zM7.5-16h3v4h-3zM2.5-9h3v4h-3zM7.5-9h3v4h-3z"/>',
  hut: '<path class="w" d="M-12 0v-9h24V0z"/><path class="d" d="M-3 0v-7h6v7z"/><path class="r2" d="M-16-8Q0-13.5 16-8L10.5-18Q0-23-10.5-18z"/><path class="n k" d="M-9-10-7-17M-3-11.5-2.5-19.500M3-11.5 2.5-19.500M9-10 7-17"/>',
  flat: '<path class="w" d="M-14 0v-15H2V0z"/><path class="w2" d="M2 0v-11h12V0z"/><path class="s" d="M-15.5-17.500H3.500v3h-19zM2-13h13.500v2.500H2z"/><path class="d" d="M-9 0v-6a3 3 0 0 1 6 0v6z"/><path class="g" d="M5-8h2.500v3.500H5zM10-8h2.500v3.500H10zM-1.5-11h2v3h-2z"/>',
  church: '<path class="w2" d="M-4 0v-15h28V0z"/><path class="r" d="M-2-25-6-14h31l-4-11z"/><path class="w" d="M-18 0v-30h13V0z"/><path class="r2" d="M-20-29-11.5-54-3-29z"/><path class="n k" d="M-11.5-54v-6M-14-57.500h5"/><path class="g" d="M-13.5-24a2 2 0 0 1 4 0v5h-4zM2-10a2 2 0 0 1 4 0v6H2zM10-10a2 2 0 0 1 4 0v6h-4zM18-10a2 2 0 0 1 4 0v6h-4z"/><path class="d" d="M-14 0v-7a2.5 2.5 0 0 1 5 0v7z"/>',
  hall: '<path class="w" d="M-23 0v-19h46V0z"/><path class="r" d="M-27-19 0-33l27 14z"/><path class="s" d="M-20-18h4V0h-4zM-10-18h4V0h-4zM6-18h4V0H6zM16-18h4V0h-4z"/><path class="d" d="M-3 0v-10a3 3 0 0 1 6 0V0z"/><circle class="g" cy="-24.5" r="3"/><path class="s" d="M-26-2h52v3h-52z"/>',
  dome: '<path class="w" d="M-20 0v-17h40V0z"/><path class="w2" d="M9 0v-17h11V0z"/><path class="r2" d="M-11-17c-5-8 3-14 11-21 8 7 16 13 11 21z"/><path class="n k" d="M0-38v-6"/><path class="w" d="M-28 0v-30h5V0zM23 0v-30h5V0z"/><path class="r2" d="M-29-30q3.5-8 7 0zM22-30q3.5-8 7 0z"/><path class="d" d="M-5 0v-9q5-6 10 0v9z"/><path class="g" d="M-15 0v-7q2.5-4 5 0v7zM11 0v-7q2.5-4 5 0v7z"/>',
  temple: '<path class="w2" d="M4 0v-13h18V0z"/><path class="r" d="M3-13 13-23l10 10z"/><path class="w" d="M-14 0v-14c1-14 5-20 8-28 3 8 7 14 8 28V0z"/><path class="n k" d="M-12.5-18H.5M-11-25H-1M-9-32h6M-6-42v-7"/><path class="r2" d="M-6-49l9 3-9 3z"/><path class="d" d="M-9.5 0v-8q3.5-4 7 0v8z"/><path class="g" d="M10 0v-7h6v7z"/>',
  chala: '<path class="w" d="M-15 0v-14h30V0z"/><path class="r" d="M-19-12Q0-19 19-12 11-22 0-24-11-22-19-12z"/><path class="w" d="M-8-23v-6H8v6z"/><path class="r" d="M-11-28Q0-32.5 11-28 6-36 0-38-6-36-11-28z"/><path class="n k" d="M0-38v-9"/><circle class="g" cy="-41" r="2"/><path class="d" d="M-4 0v-8q4-5 8 0v8z"/><path class="g" d="M-12 0v-7q2-3 4 0v7zM8 0v-7q2-3 4 0v7z"/>',
  gate: '<path class="w" d="M-22 0v-26h11V0zM11 0v-26h11V0z"/><path class="w2" d="M-11-6v-16h22v16z"/><path class="s" d="M-24-26v-6h3.500v3h3v-3h3v3h3v-3H-9v6zM9-26v-6h2.500v3h3v-3h3v3h3v-3H24v6zM-11-22v-4h4v2h5v-2h4v2h5v-2h4v4z"/><path class="d" d="M-8 0v-9q8-10 16 0V0z"/><path class="g" d="M-18-19h3v5h-3zM15-19h3v5h-3z"/>',
  mill: '<path class="s" d="M12 0v-46h6V0zM21 0v-38h5V0z"/><path class="w" d="M-24 0v-20h38V0z"/><path class="r" d="M-26-20-18-28v8l9-8v8l9-8v8l9-8v8h7v2h-42z"/><path class="g" d="M-20-14h5v4h-5zM-11-14h5v4h-5zM-2-14h5v4h-5zM7-14h5v4H7zM-20-7h5v4h-5zM-11-7h5v4h-5zM7-7h5v4H7z"/><path class="d" d="M-2 0v-7h5v7z"/><path class="n a" d="M15-49q-6-5 1-9t0-9 10-6q7 3 1 8t2 9-7 7z"/>',
  windmill: '<path class="w" d="M-9 0-6-26H6L9 0z"/><path class="r2" d="M-7-26Q0-37 7-26z"/><path class="d" d="M-3 0v-7h6v7z"/><path class="n k" d="m-17-41 34 26M-13-11 13-45" stroke-width="1.8"/><path class="s" d="m-17-41 11 8.5-2.5 3.5-11-8.500zM17-15 6-23.500l2.5-3.5 11 8.500zM-13-11l8.5-11 3.5 2.500L-9.5-8.500zM13-45 4.5-34 1-36.5 9.5-47.500z"/>',
  light: '<path class="w" d="M-7 0-4.5-32h9L7 0z"/><path class="r" d="m-6.3-9 .7-8H5.600l.7 8zM-5.1-23l.6-9h9l.6 9z"/><path class="g" d="M-4-32v-7h8v7z"/><path class="r2" d="M-6-39 0-46l6 7z"/>',
  stage: '<path class="d" d="M-19 0v-18h38V0z"/><path class="r" d="M-23-17 0-33l23 16z"/><path class="r2" d="M-19-18h9q0 11-6 18h-3zM19-18h-9q0 11 6 18h3z"/><path class="s" d="M-22-3h44v4h-44z"/><path class="n k" d="M0-33v-9"/><path class="r2" d="M0-42l9 3-9 3z"/><path class="n g" d="M-5-3v-7a2 2 0 1 1 4 0v7zM3-3v-6a2 2 0 1 1 4 0v6z"/>',
  stall: '<path class="w2" d="M-12 0v-8h24V0z"/><path class="n k" d="M-11-8v-9M11-8v-9"/><path class="r" d="M-14-15l3-7h22l3 7-3.5 3-3.5-3-3.5 3-3.5-3-3.5 3L-7-15l-3.5 3z"/><path class="r2" d="M-7-15l1.5-7h5L0-15l-3.5 3zM7-15l-1.5-7h5L14-15l-3.5 3z"/>',
  tree: '<path class="t" d="M-1.5 0v-9h3v9z"/><path class="l2" d="M0-26c6-1 10 2 10 7 4 2 3 10-3 10-4 3-10 3-14 0-6 0-7-8-3-10 0-5 5-8 10-7z"/><path class="l" d="M-1-24c4-1 7 1 7 5 3 1 2 6-2 6-3 2-7 2-9 0-4 0-5-5-2-6 0-3 3-5 6-5z"/>',
  pine: '<path class="t" d="M-1.5 0v-5h3v5z"/><path class="l2" d="M0-18 10-4Q0-1-10-4z"/><path class="l4" d="M0-24 8-11Q0-8-8-11z"/><path class="l2" d="M0-31 6-18Q0-15-6-18z"/>',
  bush: '<path class="l2" d="M-9 0c-4-3-1-9 3-8 1-4 8-4 10 0 5-1 7 5 4 8z"/><path class="l" d="M-5 0c-3-2-1-6 2-5 1-3 5-2 6 0 3 0 4 3 2 5z"/>',
  palm: '<path class="t" d="M-1.5 0Q1-14-3-25l2.5-.500Q4-14 2 0z"/><path class="l" d="M-2-25q-9-7-15 2 8-3 15-2zM-2-25q-5-11-14-8 9 1 14 8zM-2-25q4-12 13-9-8 2-13 9zM-2-25q9-6 14 3-7-4-14-3zM-2-25q-8 2-8 10 5-5 8-10zM-2-25q7 3 6 11-4-5-6-11z"/>',
  banana: '<path class="l" d="M0 0q-3-10-14-13Q-6-17 0-8q-2-12-7-17 9 2 8 15 3-9 13-10Q5-15 2 0z"/>',
  hay: '<path class="y" d="M-8 0c-1-8 3-14 8-16 5 2 9 8 8 16z"/><path class="n k" d="M-4-2-2-12M1-2V-13M5-2 3-11"/>',
  boat: '<path class="t" d="M-13-4h26l-5 7H-9z"/><path class="s" d="M-1-6v-20L-12-6zM2-6v-17q9 6 9 17z"/><path class="n k" d="M.5-4v-24"/>',
  nouka: '<path class="t" d="M-21-6Q0 3 21-6 13 5 0 5T-21-6z"/><path class="r2" d="M-8-2v-5q7-7 14 0v5z"/><path class="n k" d="M13-1 17-20"/>',
  cow: '<path class="s" d="M-8-8Q-8-10-5-10H6l3-2 3 2-1 4H8v6H6v-4h-9v4h-2v-5q-3 0-3-3z"/>',
  hill: '<path class="n h" d="M-60 0Q-42-8-28-26T4-40 34-20 60 0z"/><path class="h2" d="M-34 0Q-24-6-15-18T7-28 27-13 42 0z"/><path class="h" d="M-14 0Q-6-4-1-10T10-14 27 0z"/>',
  peak: '<path class="n h" d="M-44 0-6-48 2-42 44 0z"/><path class="n h2" d="M-6-48 2-42 44 0H8L0-16l5-12z"/><path class="snow" d="M-6-48 2-42 12-32 5-29 0-34-6-28-11-33-17-34z"/>',
};
/* Paper: the same speckle as --pp-grain on the site's own sheets. */
const GRAIN = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.55 .75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .2 0 0 0 0 .1 0 0 0 0 .05 .5 0 0 0 -.19'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E";
/** The shapes and their colours, once per board. extra: more pieces of the game's own, { name: svg }. */
export const sceneDefs = (extra = {}) => `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true"><defs>${Object.entries({ ...PIECES, ...extra }).map(([k, d]) => `<g id="sc-${k}" class="sc"><g class="sh" transform="translate(1.8 2.2)">${d.replace(/<use[^>]*>/g, '')}</g>${d}</g>`).join('')}
<pattern id="sc-grain" width="220" height="220" patternUnits="userSpaceOnUse"><image width="220" height="220" href="${GRAIN}"/></pattern></defs></svg><style>
.sc{stroke:var(--sc-edge,rgb(255 248 228 / .6));stroke-width:.7;stroke-linejoin:round;stroke-linecap:round;fill:none}
.sc .n{stroke:none}.sc .k{stroke:var(--sc-ink,#4a3b2a);fill:none}
.sc .w{fill:var(--sc-wall,#f6ead2)}.sc .w2{fill:var(--sc-wall2,#e2cfaa)}.sc .r{fill:var(--sc-roof,#b5533c)}.sc .r2{fill:var(--sc-roof2,#6c7f8d)}
.sc .y{fill:var(--sc-hay,#dcb75f)}.sc .d{fill:var(--sc-door,#6b4a33)}.sc .g{fill:var(--sc-win,#f3c95b);stroke-width:.6}.sc .s{fill:var(--sc-stone,#ddd3c0)}.sc .a{fill:var(--sc-smoke,#fff);opacity:.6}
.sc .l{fill:var(--sc-leaf,#7da05a)}.sc .l2{fill:var(--sc-leaf2,#5c8253)}.sc .l3{fill:#fff;opacity:.22}.sc .t{fill:var(--sc-trunk,#8a6242)}
.sc .l4{fill:color-mix(in srgb,var(--sc-leaf2,#5c8253) 72%,var(--sc-leaf,#7da05a))}.sc .snow{fill:var(--sc-snow,#fffaf0);opacity:.8;stroke:none}
.sc .h{fill:var(--sc-hill,#a9bd7c)}.sc .h2{fill:var(--sc-hill2,#93aa69)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--sc-edge:rgb(255 240 215 / .17);--sc-dim:.5;--sc-snow:#8fa3ae}}:root[data-theme="dark"]{--sc-edge:rgb(255 240 215 / .17);--sc-dim:.5;--sc-snow:#8fa3ae}
.sc-t0,.sc-t1,.sc-t2,.sc-t3{stroke:var(--sc-edge,rgb(255 248 228 / .6));stroke-width:.8}.sc-t0{fill:var(--t0)}.sc-t1{fill:var(--t1)}.sc-t2{fill:var(--t2)}.sc-t3{fill:var(--t3)}
.sc .sh{opacity:var(--sc-dim,.3)}.sc .sh *{fill:var(--sc-cast,#2a1608)!important;stroke:var(--sc-cast,#2a1608)!important}.sc .sh .k{fill:none!important}
.sc-under{fill:var(--sc-cast,#2a1608);opacity:var(--sc-dim,.3)}.sc-under.ln{fill:none;stroke:var(--sc-cast,#2a1608);stroke-linecap:round;stroke-linejoin:round}
.sc-far{--sc-wall:var(--sc-far1);--sc-wall2:var(--sc-far2);--sc-roof:var(--sc-far2);--sc-roof2:var(--sc-far2);--sc-stone:var(--sc-far1);--sc-leaf:var(--sc-far1);--sc-leaf2:var(--sc-far2);--sc-trunk:var(--sc-far2);--sc-door:var(--sc-far2);--sc-hay:var(--sc-far1);--sc-ink:var(--sc-far2);--sc-win:var(--sc-farwin,var(--sc-far1));--sc-dim:0;--sc-edge:rgb(255 248 228 / .16)}
.sc-c1,.sc-c2,.sc-c3{stroke:var(--sc-edge,rgb(255 248 228 / .6));stroke-width:.8}.sc-c1{fill:color-mix(in srgb,var(--sc-grass,#cfdcaa) 66%,var(--sc-hill,#a9bd7c))}.sc-c2{fill:color-mix(in srgb,var(--sc-grass,#cfdcaa) 30%,var(--sc-hill,#a9bd7c))}.sc-c3{fill:color-mix(in srgb,var(--sc-hill,#a9bd7c) 82%,var(--sc-hill2,#93aa69))}
.sc-f1,.sc-f2{stroke:var(--sc-edge,rgb(255 248 228 / .6));stroke-width:1}.sc-f1{fill:var(--sc-frame,color-mix(in srgb,var(--sc-grass,#cfdcaa) 38%,var(--sc-leaf2,#5c8253)))}.sc-f2{fill:var(--sc-frame2,color-mix(in srgb,var(--sc-frame,var(--sc-leaf2,#5c8253)) 55%,var(--sc-grass,#cfdcaa)))}
.sc-deep{fill:color-mix(in srgb,var(--sc-water,#9cc7d8) 72%,var(--sc-cast,#1b3f55))}.sc-deep.ln{fill:none;stroke:color-mix(in srgb,var(--sc-water,#9cc7d8) 72%,var(--sc-cast,#1b3f55));stroke-linecap:round;stroke-linejoin:round}.sc-glint{fill:color-mix(in srgb,var(--sc-water,#9cc7d8) 82%,#fff)}.sc-beach{fill:var(--sc-shore,#e9dcb4);stroke:var(--sc-edge,rgb(255 248 228 / .6));stroke-width:.8}
.sc-land{fill:var(--sc-grass,#cfdcaa)}.sc-water{fill:var(--sc-water,#9cc7d8)}.sc-shore{fill:none;stroke:var(--sc-shore,#e9dcb4);stroke-width:7}
.sc-river{fill:none;stroke:var(--sc-water,#9cc7d8);stroke-linecap:round;stroke-linejoin:round}.sc-bank{fill:none;stroke:var(--sc-shore,#e9dcb4);stroke-linecap:round;stroke-linejoin:round}
.sc-road{fill:none;stroke:var(--sc-road,#f1e2bd);stroke-linejoin:round;stroke-linecap:round}.sc-kerb{fill:none;stroke:var(--sc-kerb,#b99d6b);stroke-linejoin:round;stroke-linecap:round}
.sc-wave{fill:none;stroke:var(--sc-wave,#fff);stroke-width:1.6;stroke-linecap:round;opacity:.65}
.sc-field{fill:var(--sc-field,#dfd48f)}.sc-field2{fill:var(--sc-field2,#bccf87)}.sc-field,.sc-field2{stroke:var(--sc-edge,rgb(255 248 228 / .6));stroke-width:.8}.sc-rows{fill:none;stroke:var(--sc-ink,#4a3b2a);stroke-width:1;opacity:.16}
.sc-man .b{fill:var(--w);stroke:var(--sc-edge,#2a1608);stroke-width:1.8}.sc-man .z{fill:#000;opacity:.25}.sc-man text{font:800 12.5px var(--body);text-anchor:middle;fill:var(--man-ink,#fff)}
.sc-ride .b{fill:var(--w);stroke:var(--sc-edge,#2a1608);stroke-width:1.8;stroke-linejoin:round}.sc-ride .u{fill:var(--sc-cast,#2a1608);opacity:.4}.sc-ride .o{fill:#2a2230;stroke:#fff8e6;stroke-width:1.4}.sc-ride .p{fill:#fff8e6;stroke:#2a2230;stroke-width:.8}.sc-ride text{font:800 13px var(--body);text-anchor:middle;fill:#1d1626}
.sc-plank{fill:var(--sc-stone,#ddd3c0);stroke:var(--sc-ink,#4a3b2a);stroke-width:1}
</style>`;
export const SCENE_DEFS = sceneDefs();
/** One piece standing on (x, y). style: colours of its own, such as '--sc-roof:red'. */
export const put = (k, x, y, s = 1, style = '') => `<use href="#sc-${k}" transform="translate(${f1(x)} ${f1(y)})${s === 1 ? '' : ` scale(${f1(s * 10) / 10})`}"${style ? ` style="${style}"` : ''}/>`;
/** Pieces [name, x, y, size, style] drawn from the back of the map to the front. */
export const puts = list => list.slice().sort((a, b) => a[2] - b[2]).map(a => put(...a)).join('');

/** A smooth line through points, as sampled points: `step` a stretch. closed: back to the start. The k-th point is sample k * step. */
export function curve(pts, { closed = false, step = 16 } = {}) {
  const n = pts.length, at = i => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]), out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < step; k++) { const t = k / step, q = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); out.push([q(0), q(1)]); }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
export const line = (pts, closed) => `M${pts.map(p => `${f1(p[0])} ${f1(p[1])}`).join('L')}${closed ? 'z' : ''}`;
/** A road: a strip of card laid on the land, with its shadow. */
export const road = (pts, w = 9, closed = false) => { const d = line(pts, closed); return `<path class="sc-under ln" d="${d}" stroke-width="${w + 2}" transform="translate(1.6 2.6)"/><path class="sc-kerb" d="${d}" stroke-width="${w + 2}"/><path class="sc-road" d="${d}" stroke-width="${w}"/>`; };
/** A river: cut through the card, so the near bank is lit and the far one throws a shadow on the water. */
export const river = (pts, w = 14) => { const d = line(pts); return `<path class="sc-bank" d="${d}" stroke-width="${w + 7}"/><path class="sc-deep ln" d="${d}" stroke-width="${w}"/><path class="sc-river" d="${d}" stroke-width="${w * 0.8}" transform="translate(${f1(w * 0.05)} ${f1(w * 0.1)})"/>`; };
/** A closed wobbly outline round (x, y), a and b its half width and height. */
export const blob = (x, y, a, b, k = 1, wob = 0.22, n = 9) => line(curve(Array.from({ length: n }, (_, i) => { const t = i / n * 6.2832, r = 1 - wob / 2 + noise(k * 31 + i) * wob; return [x + Math.cos(t) * a * r, y + Math.sin(t) * b * r]; }), { closed: true, step: 6 }), true);
/** A sheet of card with its shadow: d its outline, cls its colour. */
export const sheet = (d, cls, dx = 2, dy = 3) => `<path class="sc-under" d="${d}" transform="translate(${dx} ${dy})"/><path class="${cls}" d="${d}"/>`;
/** Sea or lake: steps cut down through the card, sand first. */
export const sea = (x, y, a, b, k = 1) => `<path class="sc-beach" d="${blob(x, y, a + 7, b + 7, k, 0.08, 12)}"/><path class="sc-deep" d="${blob(x, y, a, b, k, 0.08, 12)}"/><path class="sc-water" d="${blob(x + 2, y + 4, a - 1, b - 1, k, 0.08, 12)}"/><path class="sc-glint" d="${blob(x + 2, y + 5, a * 0.72, b * 0.7, k + 1, 0.14, 12)}"/>`;
/** The lie of the land: heaps of cut contours, at [x, y, size]. */
export const contours = (at, k = 1) => at.map(([x, y, r], i) => sheet(blob(x, y, r * 1.5, r, k + i * 3), 'sc-c1') + sheet(blob(x + r * 0.1, y - r * 0.08, r * 1.02, r * 0.66, k + i * 3 + 1), 'sc-c2') + sheet(blob(x + r * 0.16, y - r * 0.12, r * 0.56, r * 0.34, k + i * 3 + 2), 'sc-c3')).join('');
/** The stage: two sheets with a torn opening, the board is seen through them. deep: how far they reach in. */
export function stage(W, H, deep = 16, k = 1) {
  const cut = (d, j) => { const nx = Math.max(4, Math.round(W / 70)), ny = Math.max(4, Math.round(H / 70)), p = [], q = i => d * (0.35 + noise(k * 17 + j * 101 + i) * 0.95); let i = 0;
    for (let a = 0; a < nx; a++) p.push([W * (a + 0.5) / nx, q(i++)]); for (let a = 0; a < ny; a++) p.push([W - q(i++), H * (a + 0.5) / ny]);
    for (let a = nx - 1; a >= 0; a--) p.push([W * (a + 0.5) / nx, H - q(i++)]); for (let a = ny - 1; a >= 0; a--) p.push([q(i++), H * (a + 0.5) / ny]);
    return `M-9-9H${W + 9}V${H + 9}H-9z${line(curve(p, { closed: true, step: 5 }), true)}`; };
  return [[deep * 1.35, 1, 'sc-f2'], [deep * 0.75, 2, 'sc-f1']].map(([d, j, c]) => sheet(cut(d, j), c, 1.5, 3).replaceAll('<path', '<path fill-rule="evenodd"')).join('');
}
/** Sheets standing one in front of another from the top of a picture to its foot, each with a wavy top edge. len, amp: the waves; cls: the colours, far to near. */
export function tiers(W, H, n, { amp = 8, len = 60, k = 1, cls = ['sc-t0', 'sc-t1', 'sc-t2', 'sc-t3'], from = 0, dy = -3 } = {}) {
  let out = '';
  for (let j = 0; j < n; j++) {
    const y = from + (H - from) * j / n, off = noise(k + j * 7) * len, p = [];
    for (let i = -2; i * len - off < W + len * 2; i++) p.push([i * len - off, y + (i % 2 ? amp : -amp) * (0.5 + noise(k * 5 + j * 91 + i) * 0.8)]);
    out += sheet(`${line(curve(p, { step: 6 }))}V${H + 9}H-99z`, cls[Math.min(cls.length - 1, Math.floor(j * cls.length / n))], 0, dy);
  }
  return out;
}
/** Distance from a place to a straight piece of way. */
export const beside = ([a, b], [c, d], x, y) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, y - b - v * t); };
/** The skyline: a row of pieces far away, cut from two papers (--sc-far1, --sc-far2) with their windows lit, standing on y. dy: how much they go up and down. */
export const far = (W, y, kinds, { gap = 46, s = 1.2, k = 1, dy = 8 } = {}) => `<g class="sc-far">${Array.from({ length: Math.ceil(W / gap) + 1 }, (_, i) => put(kinds[Math.floor(noise(k * 7 + i) * kinds.length)], i * gap + noise(k * 11 + i) * gap * 0.3 - gap * 0.2, y + noise(k * 13 + i) * dy, s * (0.85 + noise(k * 17 + i) * 0.4))).join('')}</g>`;
/** Keeps a drawing that never changes, so that a board drawn again at every tap does not work it out again. */
const kept = new Map();
export const keep = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); };
/** The grain of the paper over a whole picture. */
export const grain = (W, H) => `<rect width="${W}" height="${H}" fill="url(#sc-grain)" pointer-events="none"/>`;
/** Little bridges where a road crosses a river (both sampled lines). */
export function bridges(way, water, w = 9, wide = 14, closed = false) {
  let out = '';
  for (let i = 0; i < way.length - (closed ? 0 : 1); i++) for (let j = 1; j < water.length; j++) {
    const a = way[i], b = way[(i + 1) % way.length], c = water[j - 1], d = water[j];
    const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], x = r[0] * s[1] - r[1] * s[0]; if (!x) continue;
    const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / x, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / x;
    if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
    const L = wide / 2 + 7, h = w / 2 + 3;
    out += `<g transform="translate(${f1(a[0] + r[0] * t)} ${f1(a[1] + r[1] * t)}) rotate(${f1(Math.atan2(r[1], r[0]) * 180 / Math.PI)})"><path class="sc-under" d="M${-L} ${-h}h${2 * L}v${2 * h}h${-2 * L}z" transform="translate(1.500 3)"/><path class="sc-plank" d="M${-L} ${-h}h${2 * L}v${2 * h}h${-2 * L}z"/><path class="sc-rows" style="opacity:.4" d="${[-0.6, -0.2, 0.2, 0.6].map(k => `M${f1(k * L)} ${-h}v${2 * h}`).join('')}"/></g>`;
  }
  return out;
}
/** Small wave marks on water, at [x, y] places. */
export const waves = at => `<path class="sc-wave" d="${at.map(([x, y]) => `M${f1(x - 9)} ${f1(y)}q4.5-4 9 0t9 0`).join('')}"/>`;
/** A ploughed field: a wobbly four-sided patch round (x, y). */
export function field(x, y, w, h, k = 1, cls = 'sc-field') {
  const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], i) => [x + a * w / 2 * (0.8 + noise(k * 9 + i) * 0.35), y + b * h / 2 * (0.8 + noise(k * 13 + i) * 0.35)]);
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  return `${sheet(line(c, true), cls, 1.4, 2)}<path class="sc-rows" d="${[0.17, 0.33, 0.5, 0.67, 0.83].map(t => line([mix(c[0], c[1], t), mix(c[3], c[2], t)])).join('')}"/>`;
}
/** Scatter pieces over a W by H map, about one for every `gap` squared, where free(x, y) says there is room. */
export function scatter(W, H, gap, kinds, free, seed = 1) {
  const out = []; let k = seed * 1000;
  for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap) {
    k += 7; const px = x + (noise(k) - 0.5) * gap * 0.9, py = y + (noise(k + 1) - 0.5) * gap * 0.9;
    if (noise(k + 2) < 0.82 && free(px, py)) out.push([kinds[Math.floor(noise(k + 3) * kinds.length)], px, py, 0.75 + noise(k + 4) * 0.45]);
  }
  return out;
}
/** Distance from a place to a sampled line. */
export const near = (pts, x, y) => pts.reduce((m, p) => Math.min(m, Math.hypot(p[0] - x, p[1] - y)), 1e9);

/** Keyframes along a way, each leg taking its share of the time, so a piece keeps one pace. */
function frames(pts) {
  let far = 0; const at = pts.map((p, i) => (far += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
  return pts.map(([x, y], i) => ({ transform: `translate(${f1(x)}px,${f1(y)}px)`, offset: far ? at[i] / far : i / Math.max(1, pts.length - 1) }));
}
/**
 * Pieces that travel over the map (wagons, workers, visitors). A board draws every piece already standing at its new place; the
 * returned function, called after each redraw with where each piece is now ({ piece: place }), plays the way there from the last
 * place, and picks a trip up where it was when the board redraws half-way. Nothing moves with reduced motion.
 * find(piece): its elements, as [element, shape]; route(shape, from, to, piece): the points it passes, relative to where it stands now.
 */
export function traveller({ find, route, time = () => 900 }) {
  let was = null; const trips = {};
  return at => {
    const now = Date.now(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (was) for (const k in at) if (was[k] !== undefined && was[k] !== at[k]) trips[k] = { from: was[k], to: at[k], t0: now };
    was = { ...at };
    for (const [k, m] of Object.entries(trips)) {
      const ms = time(m.from, m.to);
      if (still || now - m.t0 >= ms || at[k] !== m.to) { delete trips[k]; continue; }
      for (const [g, shape] of find(k)) if (g && g.animate) g.animate(frames(route(shape, m.from, m.to, k)), { duration: ms, easing: 'ease-in-out' }).currentTime = now - m.t0;
    }
  };
}
/** The mark on a player's piece: the first letter of the name, or the seat's number when two start alike. */
export const markOf = (names, i) => { const L = names.map(n => ([...String(n).trim()][0] || '?').toUpperCase()); return L.filter(x => x === L[i]).length > 1 ? String(i + 1) : L[i]; };
/** A person on the map: a little figure in the seat's colour (--w on the class c0, c1…) with their mark. */
export const person = (seat, mark, cls = '') => `<g class="sc-man c${seat} ${cls}"><ellipse class="z" cy="0" rx="9" ry="3"/><path class="b" d="M-9.500 0Q-10-17-4-18.500h8Q10-17 9.500 0z"/><circle class="b" cy="-23" r="6"/><text y="-4">${mark}</text></g>`;
/** An owner's train or barge on their line, with the owner's mark on a cream plate, so a line is never told by colour alone. col: the owner's colour. */
const RIDE = {
  train: ['M-17-8h12v5H4v-6h7v6h3l5 6v6h-36z', '<path class="b" d="M-19-12h16v5h-16zM3-14h9v5H3z"/><circle class="o" cx="-11" cy="10" r="4"/><circle class="o" cx="1" cy="10" r="4"/><circle class="o" cx="12" cy="10" r="4"/>'],
  barge: ['M-24 0h48q-3 11-10 11h-28q-7 0-10-11z', '<path class="b" d="M10 0v-9h8v9zM-20 0v-5h9v5z"/>'],
};
export const engine = (kind, mark, x, y, col, s = 1) => `<g class="sc-ride" transform="translate(${f1(x)} ${f1(y)}) scale(${s})" style="--w:${col}" pointer-events="none" aria-hidden="true"><path class="u" d="${RIDE[kind][0]}" transform="translate(1.5 4)"/><path class="b" d="${RIDE[kind][0]}"/>${RIDE[kind][1]}<rect class="p" x="-9" y="-10" width="16" height="17" rx="3"/><text x="-1" y="3.5">${mark}</text></g>`;
