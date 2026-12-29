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
/** Borders between two regions: [region, region, length] (tests compare them with map.js). */
export const BORDERS = [...EDGES.values()].filter(e => e.a >= 0 && e.b >= 0).map(e => [e.a, e.b, e.len]);
const isCrag = e => CRAGS.some(([a, b]) => (a === e.a && b === e.b) || (a === e.b && b === e.a));
const LINES = [...EDGES.values()].map(e => ({ d: path(e.pts), pts: e.pts, kind: e.a < 0 || e.b < 0 ? 'coast' : isCrag(e) ? 'crag' : REGIONS[e.a].p !== REGIONS[e.b].p ? 'prov' : 'in' }));
const all = kind => LINES.filter(l => l.kind === kind).map(l => l.d).join('');
const COAST = all('coast'), PROV = all('prov'), INNER = all('in'), CRAG = all('crag');
const ROCKS = LINES.filter(l => l.kind === 'crag').map(l => l.pts.filter((_, k) => k % 2 === 1).map(([x, y], k) => `<path d="M${(x - 11).toFixed(1)} ${(y + 7).toFixed(1)}l${k % 2 ? '8-15 5 6 4-5 6 14' : '7-10 5-6 10 16'}z"/>`).join('')).join('');
const SAIL = FERRIES.map(([a, b], k) => { // a dotted way over the water, with a little boat on it
  const [p, q] = [MID[a], MID[b]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), bow = [0, 34, 34, 14][k], c = [(p[0] + q[0]) / 2 - (q[1] - p[1]) / l * bow, (p[1] + q[1]) / 2 + (q[0] - p[0]) / l * bow];
  return { d: `M${xy(p)}Q${xy(c)} ${xy(q)}`, x: (p[0] + q[0] + 2 * c[0]) / 4, y: (p[1] + q[1] + 2 * c[1]) / 4 };
});
/** Where each province's sign stands: on the water beside it. */
const spot = (row, col, dx = 0, dy = 0) => [50 + col * 92 + (row & 1 ? 46 : 0) + dx, 50 + row * 92 + dy];
const SIGN = [spot(1, 2, -6, 8), spot(2, 5, -14, -8), spot(2, 0, 2, 0), spot(4, 2, 0, 0), spot(3, 5, -3, 16), spot(5, 0, 5, 4)];
/** A mark of its own for each seat's land, besides the colour. */
/* What stands on the moor, a small thing above each banner: standing stones, gorse, heather, a cairn. */
const THINGS = ['<path class="mm-st" d="M-9 0-8-13l4-2 2 15zM1 0l1-9 5 1v8z"/>', '<path class="mm-go" d="M-10 0q-3-7 4-8 2-6 7-2 7-2 7 4 4 4 0 6z"/><path class="mm-gb" d="M-4-6h.1M2-8h.1M5-4h.1M-6-2h.1M0-3h.1"/>', '<path class="mm-he" d="M-9 0q0-7-3-10M-5 0q0-9-1-12M0 0q0-8 1-12M5 0q0-7 4-10"/>', '<path class="mm-st" d="M-9 0h18l-2-5H-7zM-6-5H6l-2-5H-4zM-3-10h6l-1-5h-4z"/>'];
const MOOR = MID.map(([x, y], r) => `<g transform="translate(${(x + (r % 2 ? 19 : -17)).toFixed(1)} ${(y - 28).toFixed(1)})"><ellipse class="mm-sh" cx="1" cy="1" rx="13" ry="3"/>${THINGS[r * 7 % 4]}</g>`).join('');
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
    ${whole ? `<g class="mm-lines"><path class="lift" d="${COAST}${PROV}" transform="translate(1.500 3)"/><path class="in" d="${INNER}" transform="translate(1 1.500)"/><path class="in lit" d="${INNER}"/><path class="coast" d="${COAST}"/><path class="prov" d="${PROV}"/><path class="crag" d="${CRAG}"/><g class="rock">${ROCKS}</g></g><g class="mm-moorland">${MOOR}</g>${SAIL.map(f => `<path class="mm-boat" transform="translate(${f.x.toFixed(1)} ${f.y.toFixed(1)})" d="M-13 3h26l-5 8H-8zM-1-14v15H10zM-3-9v10h-7z"/>`).join('')}
    ${PROVINCES.map((p, k) => `<g class="mm-sign" transform="translate(${SIGN[k][0]} ${SIGN[k][1]})"><text class="n" y="-9">${esc(S.prov[k])}</text><text class="x" y="15">+${p.bonus}</text></g>`).join('')}` : ''}
    ${ring(only.filter(r => can.has(r) && o.sel !== r && o.to !== r))}${whole ? `<g class="mm-lines"><path class="prov" d="${PROV}"/></g>` : ''}${ring(only.filter(r => o.sel === r || o.to === r))}${men}${way}</svg>`;
}
