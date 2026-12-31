// Draws the moor of Marchmoor as one SVG: the shape of every region, worked out once from the grid in map.js, with the
// banners, ferries and crags on top. Used by the board (view.js) and the How to play pictures (howto.js).
import { REGIONS, PROVINCES, CRAGS, FERRIES, ROWS, COLS, at } from './map.js?v=my93iful';
import { FOLK } from './engine.js?v=my93iful';

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** The mark on a player's banner: the first letter of the name, or the seat's number when two start alike. */
export const markOf = (names, i) => { const L = names.map(n => ([...String(n).trim()][0] || '?').toUpperCase()); return L.filter(x => x === L[i]).length > 1 ? String(i + 1) : L[i]; };

/* ---------- the shapes: a cell round every place of the grid, with wandering edges ---------- */
export const W = 606, H = 654;
/** A small steady random number for a key, so the map looks the same every time. */
const noise = k => { let t = Math.imul(k ^ 0x5bd1e995, 0x6D2B79F5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 - 0.5; };
const SPOTS = []; // every place of the grid, with a ring of open water round it
for (let row = -1; row <= ROWS; row++) for (let col = -1; col <= COLS; col++) {
  const k = SPOTS.length + 7;
  SPOTS.push({ r: at(row, col), x: 50 + col * 92 + (row & 1 ? 46 : 0) + noise(k * 3) * 24, y: 50 + row * 92 + noise(k * 5) * 20 });
}
const CELL = {}, EDGES = new Map(); // region -> its ring of [corner, neighbour spot]; "a,b" -> the wandering line between two spots
SPOTS.forEach((s, i) => {
  if (s.r < 0) return;
  let ring = [[s.x - 80, s.y - 80], [s.x + 80, s.y - 80], [s.x + 80, s.y + 80], [s.x - 80, s.y + 80]].map(p => ({ p, side: -1 }));
  SPOTS.forEach((o, j) => { // keep what is nearer to this spot than to the other one
    if (i === j || Math.hypot(o.x - s.x, o.y - s.y) > 230) return;
    const nx = o.x - s.x, ny = o.y - s.y, c = (o.x * o.x + o.y * o.y - s.x * s.x - s.y * s.y) / 2, d = p => p[0] * nx + p[1] * ny - c, out = [];
    ring.forEach((a, k) => {
      const b = ring[(k + 1) % ring.length], da = d(a.p), db = d(b.p), cut = () => { const t = da / (da - db); return [a.p[0] + (b.p[0] - a.p[0]) * t, a.p[1] + (b.p[1] - a.p[1]) * t]; };
      if (da <= 0) { out.push(a); if (db > 0) out.push({ p: cut(), side: j }); } else if (db <= 0) out.push({ p: cut(), side: a.side });
    });
    ring = out;
  });
  CELL[s.r] = ring.map((a, k) => ({ a: a.p, b: ring[(k + 1) % ring.length].p, side: a.side, i }));
});
/** The line between two spots, bent the same way seen from either side. */
function line(e) {
  const [lo, hi] = e.i < e.side ? [e.i, e.side] : [e.side, e.i], key = `${lo},${hi}`, len = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]);
  if (!EDGES.has(key)) {
    const from = e.i === lo ? [e.a, e.b] : [e.b, e.a]; let pts = from;
    for (let step = 0, bend = SPOTS[e.side].r < 0 ? 0.3 : 0.2; step < 3 && len > 14; step++, bend *= 0.8) pts = pts.flatMap((p, k) => {
      if (!k) return [p]; const q = pts[k - 1], n = noise(lo * 7919 + hi * 104729 + step * 31 + k * 17) * bend;
      return [[(p[0] + q[0]) / 2 - (p[1] - q[1]) * n, (p[1] + q[1]) / 2 + (p[0] - q[0]) * n], p];
    });
    EDGES.set(key, { pts, a: SPOTS[lo].r, b: SPOTS[hi].r, len });
  }
  const { pts } = EDGES.get(key); return e.i === lo ? pts : pts.slice().reverse();
}
const xy = p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`, path = pts => `M${pts.map(xy).join('L')}`;
const SHAPE = REGIONS.map((_, r) => `M${CELL[r].flatMap(e => line(e).slice(0, -1)).map(xy).join('L')}z`);
/** The middle of each region, where its banner stands. */
export const MID = REGIONS.map((_, r) => { const p = CELL[r].map(e => e.a), m = k => p.reduce((a, x) => a + x[k], 0) / p.length; return [m(0), m(1)]; });
/** For the 3D table (table.js): the outline of a region as corners, and the lines between regions by kind: coast, prov, crag, in. */
export const outline = r => CELL[r].flatMap(e => line(e).slice(0, -1));
export const linesOf = kind => LINES.filter(l => l.kind === kind).map(l => l.pts);
/** Borders between two regions: [region, region, length] (tests compare them with map.js). */
export const BORDERS = [...EDGES.values()].filter(e => e.a >= 0 && e.b >= 0).map(e => [e.a, e.b, e.len]);
const isCrag = e => CRAGS.some(([a, b]) => (a === e.a && b === e.b) || (a === e.b && b === e.a));
const LINES = [...EDGES.values()].map(e => ({ d: path(e.pts), pts: e.pts, kind: e.a < 0 || e.b < 0 ? 'coast' : isCrag(e) ? 'crag' : REGIONS[e.a].p !== REGIONS[e.b].p ? 'prov' : 'in' }));
const all = kind => LINES.filter(l => l.kind === kind).map(l => l.d).join('');
const COAST = all('coast'), PROV = all('prov'), INNER = all('in'), CRAG = all('crag');
const ROCKS = LINES.filter(l => l.kind === 'crag').map(l => l.pts.filter((_, k) => k % 2 === 1).map(([x, y], k) => `<path d="M${(x - 11).toFixed(1)} ${(y + 7).toFixed(1)}l${k % 2 ? '8-15 5 6 4-5 6 14' : '7-10 5-6 10 16'}z"/>`).join('')).join('');
export const SAIL = FERRIES.map(([a, b], k) => { // a dotted way over the water, with a little boat on it
  const [p, q] = [MID[a], MID[b]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), bow = [0, 34, 34, 14][k], c = [(p[0] + q[0]) / 2 - (q[1] - p[1]) / l * bow, (p[1] + q[1]) / 2 + (q[0] - p[0]) / l * bow];
  return { p, q, c, d: `M${xy(p)}Q${xy(c)} ${xy(q)}`, x: (p[0] + q[0] + 2 * c[0]) / 4, y: (p[1] + q[1] + 2 * c[1]) / 4 };
});
/** Where each province's sign stands: on the water beside it. */
const spot = (row, col, dx = 0, dy = 0) => [50 + col * 92 + (row & 1 ? 46 : 0) + dx, 50 + row * 92 + dy];
export const SIGN = [spot(1, 2, -6, 8), spot(2, 5, -14, -8), spot(2, 0, 2, 0), spot(4, 2, 0, 0), spot(3, 5, -3, 16), spot(5, 0, 5, 4)];
/* What stands on the moor. Every province has a country of its own, so its regions belong together before a word is read:
   yellow broom on dry hills, pools and willows, dark peat with trees, grey tors, white salt flats, and heather with beehives. */
const P = (c, d) => `<path class="${c}" d="${d}"/>`;
const HILL = `${P('h1', 'M-21 0Q-14-15-3-15T21 0z')}${P('h2', 'M-13 0Q-8-9-2-9T10 0z')}`;
const TERRAIN = [
  [`${HILL}${P('go', 'M-9-4q-2-6 3-6 2-4 6-1 5-1 4 4z')}<path class="gb" d="M-5-8h.1M0-9h.1M4-7h.1M-1-6h.1"/>`, `${P('go', 'M-11 0q-3-8 4-9 2-6 8-2 8-1 7 6 3 4-1 5z')}<path class="gb" d="M-6-6h.1M0-9h.1M5-5h.1M-2-3h.1M8-3h.1"/>`, `<path class="ka" d="M-7 0q0-9-4-15M-2 0q0-11-1-18M3 0q0-10 3-16M8 0q0-7 5-11"/>`],
  [`${P('wa', 'M-19-4Q-16-11 0-11T19-4Q14 2 0 2T-19-4z')}<path class="wl" d="M-11-5q4-3 8 0M1-2q4-3 8 0"/><path class="ka" d="M13-3q0-9 3-13M9-3q0-7-1-11"/>`, `${P('tr', 'M-1.5 0v-10h3V0z')}${P('l1', 'M-12-4q-3-15 12-17 15 2 12 17-3-6-5-1-3-6-7-1-4-5-6 1-3-5-6 1z')}`, `<path class="ka" d="M-7 0q0-10-3-15M-1 0v-17M5 0q0-9 4-14"/>${P('tr', 'M-2.5-19h3v7h-3zM7-16h3v6H7z')}`],
  [`${P('tr', 'M-1.5 0v-8h3V0zM10 0v-6h2.5V0z')}${P('l1', 'M-12-6q-2-10 7-11 4-6 10-1 7 2 5 9-3 5-10 4-8 3-12-1z')}${P('l2', 'M5-5q0-7 6-8 6 1 5 7-5 4-11 1z')}`, `${P('pe', 'M-12 0h24l-3-6H-9zM-9-6H9L6-11H-6zM-5-11H5l-2-4h-6z')}`, `${P('l2', 'M-13 0q-3-7 3-8 2-5 8-3 6-2 8 3 7 1 5 8z')}`],
  [`${P('st', 'M-17 0l3-15 6-3 4 5 2 13zM-4 0l3-22 7-3 5 7 2 18zM12 0l1-9 6 2 1 7z')}${P('sl', 'M-1-22l7-3 1 25H4z')}`, `${P('st', 'M-12 0l1-16 5-1 1 17zM0 0v-13l6-1v14zM-13-17l20-3 1 4-20 4z')}`, `${P('st', 'M-11 0h22l-2-6H-9zM-8-6H8L6-12H-5zM-4-12h8l-1-6h-5z')}`],
  [`${P('sa', 'M-19 0l8-11 8 11zM-3 0L7-15 18 0z')}${P('sl', 'M7-15 18 0H9z')}`, `${P('tr', 'M-1.5 0-1-20h2L1.5 0z')}<path class="mi" d="M-9-26 9-12M9-26-9-12"/>${P('sa', 'M4 0l6-7 6 7z')}`, `<path class="wl k" d="M-14 0q5-4 10 0t10 0 8 0M-8-5q5-4 10 0t8 0"/><path class="ka" d="M-9 0q0-7-3-10M7-3q0-7 3-10"/>`],
  [`<path class="he" d="M-14 0q0-7-3-10M-9 0q0-9-1-13M-4 0q0-8 1-13M2 0q0-8 2-12M7 0q0-7 4-10M13 0q0-6 3-8"/>`, `${P('hv', 'M-10 0q-1-15 10-16 11 1 10 16z')}<path class="hl" d="M-9-5H9M-8-10H8"/>${P('dk', 'M-2 0v-4h4v4z')}`, `<path class="he" d="M-7 0q0-7-3-9M-2 0q0-8 0-12M3 0q0-7 3-10M8 0q0-5 3-8"/><path class="fl" d="M-10-10h.1M-2-13h.1M6-11h.1M11-8h.1"/>`],
];
const HOMES = { '': `${P('wa2', 'M-11 0v-8l5-6 5 6V0z')}${P('wa3', 'M-1 0v-8h12V0z')}${P('rf', 'M-6-15-1-7h14L8-15z')}${P('dk', 'M-8 0v-5h3v5zM3-5h3v3H3z')}`, desi: `${P('wa2', 'M-11 0v-12H3V0z')}${P('wa3', 'M3 0v-8h9V0z')}${P('rf', 'M-13-12H5v-3h-18zM3-8h10v-2H3z')}${P('dk', 'M-7 0v-5a2.5 2.5 0 0 1 5 0v5z')}`, bangla: `${P('wa2', 'M-10 0v-8h20V0z')}${P('rf', 'M-14-6Q0-11 14-6 8-17 0-18-8-17-14-6z')}${P('dk', 'M-2.5 0v-5h5v5z')}` };
/** Round a banner: four things of its province, at the back, both sides and before it; here and there a house. */
const PLACE = [[-27, -27, 0.95], [6, -30, 0.8], [33, -22, 0.8], [-41, 12, 0.6], [42, 14, 0.6]];
const moorOf = look => MID.map(([x, y], r) => { const T = TERRAIN[REGIONS[r].p], home = r % 5 === 2;
  return PLACE.map(([dx, dy, s], i) => { const art = home && i === 2 ? HOMES[look] || HOMES[''] : T[(r + i * (i > 2 ? 2 : 1)) % 3], n = noise(r * 13 + i) * 5;
    return `<g transform="translate(${(x + dx * (r % 2 ? -1 : 1) + n).toFixed(1)} ${(y + dy).toFixed(1)}) scale(${s})"><ellipse class="mm-sh" cx="2" cy="1" rx="17" ry="3.5"/>${art}</g>`; }).join(''); }).join('');
const MOOR = {};
/** On the water: birds and little waves. */
const LIFE = '<g class="mm-life"><path d="M238 70q5-4 10 0t10 0M190 250q5-4 10 0t10 0M150 505q5-4 10 0t10 0M556 250q5-4 10 0t10 0"/><path class="sw" d="M0 0q1 6 9 6t9-7q-4 2-7-1-1-7 4-7 0-4-4-4-6 0-5 6 1 5-6 7z" transform="translate(222 40)"/><path class="sw" d="M0 0q1 6 9 6t9-7q-4 2-7-1-1-7 4-7 0-4-4-4-6 0-5 6 1 5-6 7z" transform="translate(30 268) scale(-1 1)"/></g>';
/** A mark of its own for each seat's land, besides the colour. */
const PATTERNS = ['<path d="M-4 4 4-4M0 16 16 0M12 20 20 12"/>', '<circle cx="4" cy="4" r="2.1"/><circle cx="12" cy="12" r="2.1"/>', '<path d="M0 8h16M8 0v16"/>', '<path d="M0 5q4-5 8 0t8 0M0 13q4-5 8 0t8 0"/>', '<path d="M4 1v6M1 4h6M12 9v6M9 12h6"/>'];
export const DEFS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true"><defs>${PATTERNS.map((p, i) => `<pattern id="mm-p${i}" width="16" height="16" patternUnits="userSpaceOnUse"><g class="mm-pt">${p}</g></pattern>`).join('')}</defs></svg>`;

/** A banner with a player's mark and a number of troops. */
export const banner = (names, o, n, still = '') => `<g class="mm-flag ${o === FOLK ? 'folk' : `c${o}`}" ${still}><path class="cast" d="M-32-15h68l-8 19 8 19h-68z"/><path class="b" d="M-34-19h68l-8 19 8 19h-68z"/>${o === FOLK ? `<text x="-3" y="9.5">${n}</text>` : `<path class="m" d="M-34-19h25v38h-25z"/><text class="k" x="-21.5" y="7.5">${esc(markOf(names, o))}</text><text x="8" y="9.5">${n}</text>`}</g>`;

/**
 * The moor as an SVG. v: { own, n }. o: names (players), S (the look's words: region, prov, label), can (regions a tap can pick),
 * verb(r) (what a tap there does, for the label), sel, to (picked regions), light (regions to show up), hot (the last fight's region),
 * still (a picture: no taps or labels), box (viewBox), only (regions to draw).
 */
export function moorSVG(v, o = {}) {
  const S = o.S, names = o.names, can = new Set(o.can || []), only = o.only || REGIONS.map((_, r) => r), light = o.light && new Set(o.light);
  const land = only.map(r => {
    const w = v.own[r], pick = can.has(r), cls = `mm-reg ${w === FOLK ? 'folk' : `c${w}`} ${pick ? 'can' : ''} ${o.sel === r ? 'sel' : ''} ${o.to === r ? 'to' : ''} ${light && !light.has(r) ? 'dim' : ''} ${o.hot === r ? 'hot' : ''}`;
    const label = o.still ? '' : `${pick && o.verb ? `${o.verb(r)}. ` : ''}${S.label(S.region[r], S.prov[REGIONS[r].p], w === FOLK ? S.folk : names[w], v.n[r])}`;
    return `<g class="${cls}" ${o.still ? '' : `data-at="${r}" ${pick ? `data-g="${r}"` : 'role="img"'} aria-label="${esc(label)}"`}><path class="g" d="${SHAPE[r]}"/>${w === FOLK ? '' : `<path class="t" d="${SHAPE[r]}" fill="url(#mm-p${w})"/>`}</g>`;
  }).join('');
  const ring = rs => rs.map(r => `<path class="mm-ring ${o.sel === r ? 'sel' : ''} ${o.to === r ? 'to' : ''}" d="${SHAPE[r]}"/>`).join('');
  const men = only.map(r => `<g transform="translate(${MID[r][0].toFixed(1)} ${(MID[r][1] - (o.plain ? 0 : 7)).toFixed(1)})" class="${light && !light.has(r) ? 'dim' : ''}">${banner(names, v.own[r], v.n[r])}${o.plain ? '' : `<text class="mm-name" y="36">${esc(S.region[r])}</text>`}</g>`).join('');
  const way = o.sel >= 0 && o.to >= 0 ? (() => { const [p, q] = [MID[o.sel], MID[o.to]], dx = q[0] - p[0], dy = q[1] - p[1], a = Math.atan2(dy, dx) * 180 / Math.PI, x = p[0] + dx / 2, y = p[1] + dy / 2; return `<path class="mm-way" d="M-22-8H4v-10l22 18L4 18V8h-26z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})"/>`; })() : '';
  const whole = !o.only;
  return `<svg class="mm-svg" viewBox="${o.box || `-9 -9 ${W + 18} ${H + 18}`}" ${o.still ? 'aria-hidden="true"' : `role="group" aria-label="${esc(S.mapH)}"`}>
    ${whole ? `<path class="mm-cast" d="${COAST}" transform="translate(1 9)"/><path class="mm-surf" d="${COAST}"/><path class="mm-cast t" d="${COAST}" transform="translate(1 5)"/><path class="mm-sand" d="${COAST}"/>${SAIL.map(f => `<path class="mm-sail" d="${f.d}"/>`).join('')}` : ''}${land}
    ${whole ? `<g class="mm-lines"><path class="lift" d="${COAST}${PROV}" transform="translate(1.500 3)"/><path class="in" d="${INNER}" transform="translate(1 1.500)"/><path class="in lit" d="${INNER}"/><path class="coast" d="${COAST}"/><path class="prov" d="${PROV}"/><path class="crag" d="${CRAG}"/><g class="rock">${ROCKS}</g></g>${LIFE}<g class="mm-moorland">${MOOR[o.look || ''] || (MOOR[o.look || ''] = moorOf(o.look || ''))}</g>${SAIL.map(f => `<path class="mm-boat" transform="translate(${f.x.toFixed(1)} ${f.y.toFixed(1)})" d="M-13 3h26l-5 8H-8zM-1-14v15H10zM-3-9v10h-7z"/>`).join('')}
    ${PROVINCES.map((p, k) => `<g class="mm-sign" transform="translate(${SIGN[k][0]} ${SIGN[k][1]})"><text class="n" y="-9">${esc(S.prov[k])}</text><text class="x" y="15">+${p.bonus}</text></g>`).join('')}` : ''}
    ${ring(only.filter(r => can.has(r) && o.sel !== r && o.to !== r))}${whole ? `<g class="mm-lines"><path class="prov" d="${PROV}"/></g>` : ''}${ring(only.filter(r => o.sel === r || o.to === r))}${men}${way}</svg>`;
}
