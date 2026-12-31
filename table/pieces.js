// The things that stand on the table, made of points. Every shape is a flat list of corners, twelve numbers each:
// place (x, y, z), which way it faces (x, y, z), where its picture is (u, v; -1 = none), and colour (r, g, b, how much of the
// piece's own colour it takes). One unit is about a fifth of a hex; y is up and a shape stands on y = 0.
const OWN = [1, 1, 1, 1], hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).concat(0), dark = (k, a = 1) => [k, k, k, a];

function tri(o, a, b, c, col, n = null, uv = null) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...f) || 1;
  [a, b, c].forEach((p, i) => { const m = n ? n[i] : f.map(x => x / l); o.push(...p, ...m, ...(uv ? uv[i] : [-1, -1]), ...col); });
}
const quad = (o, a, b, c, d, col) => { tri(o, a, b, c, col); tri(o, a, c, d, col); };

/** A box with its edges taken off. */
function box(o, [x, y, z], [w, h, d], col, e = 0.08) {
  const X = w / 2, Z = d / 2, ring = (k, yy) => [[x - X + k, yy, z - Z + k], [x + X - k, yy, z - Z + k], [x + X - k, yy, z + Z - k], [x - X + k, yy, z + Z - k]];
  stack(o, [ring(0, y), ring(0, y + h - e), ring(e, y + h)], col, true);
}
/** Rings of points one above the other, joined; the last one is closed. */
function stack(o, rings, col, top, face = null) {
  for (let k = 0; k + 1 < rings.length; k++) { const a = rings[k], b = rings[k + 1], n = a.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad(o, a[j], a[i], b[i], b[j], Array.isArray(col[0]) ? col[k] : col); } }
  if (!top) return; const t = rings[rings.length - 1], c = Array.isArray(col[0]) ? col[col.length - 1] : col;
  for (let i = 1; i + 1 < t.length; i++) tri(o, t[0], t[i + 1], t[i], c, null, face && [face(t[0]), face(t[i + 1]), face(t[i])]);
}
/** Turned on a lathe: [radius, height] from the bottom up, smooth all round. */
function lathe(o, pts, col, seg = 20, [cx, cz] = [0, 0]) {
  const nr = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
  for (let k = 0; k + 1 < pts.length; k++) for (let i = 0; i < seg; i++) {
    const A = i / seg * Math.PI * 2, B = (i + 1) / seg * Math.PI * 2, P = (q, t) => [cx + Math.cos(t) * pts[q][0], pts[q][1], cz + Math.sin(t) * pts[q][0]], N = (q, t) => [Math.cos(t) * nr[q][0], nr[q][1], Math.sin(t) * nr[q][0]], c = Array.isArray(col[0]) ? col[k] : col;
    tri(o, P(k, A), P(k + 1, A), P(k + 1, B), c, [N(k, A), N(k + 1, A), N(k + 1, B)]); tri(o, P(k, A), P(k + 1, B), P(k, B), c, [N(k, A), N(k + 1, B), N(k, B)]);
  }
}
const ball = (o, [x, y, z], r, col, seg = 12) => lathe(o, Array.from({ length: 8 }, (_, i) => { const t = i / 7 * Math.PI; return [Math.sin(t) * r, y - Math.cos(t) * r]; }), col, seg, [x, z]);
/** A gable roof (or a whole little house, with walls) along x. */
function gable(o, [x, y, z], [w, wall, d], rise, walls, roof, eave = 0) {
  const X = w / 2, Z = d / 2; if (wall) box(o, [x, y, z], [w, wall, d], walls, 0.001);
  const a = y + wall - eave * 0.5, X2 = X + eave * 0.6, Z2 = Z + eave, t = a + rise + eave * 0.5;
  quad(o, [x - X2, a, z + Z2], [x + X2, a, z + Z2], [x + X2, t, z], [x - X2, t, z], roof); quad(o, [x + X2, a, z - Z2], [x - X2, a, z - Z2], [x - X2, t, z], [x + X2, t, z], roof);
  tri(o, [x + X2, a, z + Z2], [x + X2, a, z - Z2], [x + X2, t, z], roof); tri(o, [x - X2, a, z - Z2], [x - X2, a, z + Z2], [x - X2, t, z], roof);
  if (eave) quad(o, [x - X2, a, z - Z2], [x + X2, a, z - Z2], [x + X2, a, z + Z2], [x - X2, a, z + Z2], roof);
}
const hexRing = (r, y) => Array.from({ length: 6 }, (_, i) => { const t = (i * 60 - 90) * Math.PI / 180; return [Math.cos(t) * r, y, Math.sin(t) * r]; });
/** A pointed-up hex tile; the picture lies on its top. */
const hexTile = (r, h, side, lip = 0.3) => { const o = [], face = p => [p[0] / (2 * r) + 0.5, p[2] / (2 * r) + 0.5]; stack(o, [hexRing(r, 0), hexRing(r, h - lip), hexRing(r - lip, h)], side, true, face); return o; };
/** The big six-sided tray a hex board lies in, points to the left and right. */
const six = (r, y) => Array.from({ length: 6 }, (_, i) => { const t = i * Math.PI / 3; return [Math.cos(t) * r, y, Math.sin(t) * r]; });

const TRUNK = hex('#7A5233'), WALL = hex('#E6C48F'), DOOR = hex('#5A3A22');
export const SHAPES = {
  /* the table and what lies on it */
  top: () => { const o = [], R = 170; quad(o, [-R, 0, R], [R, 0, R], [R, 0, -R], [-R, 0, -R], OWN); return o; },
  frame: () => { const o = [], a = [six(37.2, -0.2), six(37.2, 1.5), six(36.6, 2), six(34.6, 2), six(34.2, 1.7), six(34.2, 0.2)]; stack(o, a, OWN, false); return o; },
  water: () => { const o = []; stack(o, [six(34.4, 0), six(34.4, 0.55)], OWN, true); return o; },
  shelf: () => hexTile(5.7, 0.68, OWN, 0.03),
  sand: () => hexTile(4.93, 1.5, OWN), ground: () => hexTile(4.93, 2.5, OWN, 0.42),
  card: () => { const o = [], x = 2.1, z = 3, h = 0.16, q = (y, k) => [[-x + k, y, -z + k], [x - k, y, -z + k], [x - k, y, z - k], [-x + k, y, z - k]]; stack(o, [q(0, 0), q(h, 0)], hex('#FFFDF6'), true, p => [p[0] / (2 * x) + 0.5, p[2] / (2 * z) + 0.5]); return o; },

  /* wooden pieces, all in their owner's colour */
  pawn: () => { const o = []; lathe(o, [[1.02, 0], [1.08, 0.16], [1.02, 0.42], [0.74, 0.6], [0.6, 1.1], [0.42, 1.85], [0.36, 2.1], [0.62, 2.22], [0.6, 2.32], [0.34, 2.4]], OWN, 22); ball(o, [0, 2.88, 0], 0.66, OWN, 18); return o; },
  house: () => { const o = []; gable(o, [0, 0, 0], [2.5, 1.25, 1.9], 1.1, OWN, dark(0.86), 0); return o; },
  city: () => { const o = []; gable(o, [0.85, 0, 0], [2.6, 1.3, 2], 1, OWN, dark(0.86), 0); gable(o, [-1.05, 0, 0], [1.6, 2.7, 2], 1.1, OWN, dark(0.86), 0); return o; },
  road: () => { const o = []; box(o, [0, 0, 0], [5, 0.72, 0.86], OWN, 0.12); return o; },
  /** A house on stilts; its painted roof is the owner's colour, seen from any chair. */
  hut: () => { const o = []; for (const x of [-1.05, 1.05]) for (const z of [-0.75, 0.75]) box(o, [x, 0, z], [0.24, 1, 0.24], TRUNK, 0.02); box(o, [0, 0.85, 0], [3, 0.2, 2.4], TRUNK, 0.03); box(o, [0, 1.05, 0], [2.5, 1.25, 1.9], WALL, 0.02); box(o, [0, 1.06, 0.93], [0.62, 0.9, 0.1], DOOR, 0.02);
    gable(o, [0, 2.3, 0], [2.6, 0, 2], 1.25, OWN, OWN, 0.42); box(o, [0, 3.62, 0], [3.1, 0.2, 0.34], dark(0.72), 0.05); return o; },

  /* boards, dice, and what else lies on a table; `slab` shows its picture on top */
  mat: () => { const o = [], q = (y, k) => [[-0.6, -1], [0.6, -1], [1, -0.55], [1, 0.55], [0.6, 1], [-0.6, 1], [-1, 0.55], [-1, -0.55]].map(([x, z]) => [x * k, y, z * k]); stack(o, [q(0, 1), q(1, 1)], OWN, true); return o; },
  slab: () => { const o = [], q = (y, k) => [[-k, y, -k], [k, y, -k], [k, y, k], [-k, y, k]]; stack(o, [q(0, 1), q(0.8, 1), q(1, 0.985)], OWN, true, p => [p[0] / 2 + 0.5, p[2] / 2 + 0.5]); return o; },
  chip: () => { const o = []; lathe(o, [[1.5, 0], [1.55, 0.08], [1.55, 0.3], [1.48, 0.38]], hex('#E9DDC0'), 26); const r = Array.from({ length: 26 }, (_, i) => { const t = i / 26 * Math.PI * 2; return [Math.cos(t) * 1.48, 0.38, Math.sin(t) * 1.48]; }); stack(o, [r], hex('#FFFDF6'), true, p => [p[0] / 2.96 + 0.5, p[2] / 2.96 + 0.5]); return o; },
  coin: () => { const o = []; lathe(o, [[1, 0], [1.04, 0.05], [1.04, 0.24], [0.98, 0.3], [0.8, 0.3], [0.76, 0.26], [0.01, 0.26]], OWN, 20); return o; },
  die: () => { const o = [], W = hex('#FFFBEF'), f = (a, b, c, d, k) => { const u = k / 3 + 0.004, w = (k + 1) / 3 - 0.004; tri(o, a, b, c, W, null, [[u, 0.99], [w, 0.99], [w, 0.01]]); tri(o, a, c, d, W, null, [[u, 0.99], [w, 0.01], [u, 0.01]]); }, P = (x, y, z) => [x * 0.9, y * 0.9 + 0.9, z * 0.9];
    f(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), 0); f(P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), 1); f(P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1), 1); f(P(1, -1, 1), P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), 2); f(P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), 2); return o; },
  storm: () => { const o = []; for (let i = 0; i < 7; i++) lathe(o, [[0.3 + i * 0.19, i * 0.52], [0.52 + i * 0.22, i * 0.52 + 0.2], [0.42 + i * 0.22, i * 0.52 + 0.5]], dark(0.72 + i * 0.05), 14, [Math.sin(i * 1.2) * 0.24, Math.cos(i * 1.2) * 0.2]); ball(o, [0, 3.7, 0], 1.55, OWN, 12); ball(o, [1.1, 3.5, 0.3], 0.95, dark(0.88), 10); ball(o, [-1.1, 3.55, -0.2], 1, dark(0.88), 10); return o; },
  peak: () => { const o = []; for (const [x, z, r, h] of [[0, 0, 1.5, 2.9], [1.25, 0.4, 1, 1.8], [-1.1, 0.5, 0.95, 1.5]]) { lathe(o, [[r, 0], [r * 0.62, h * 0.45], [r * 0.3, h * 0.76]], OWN, 6, [x, z]); lathe(o, [[r * 0.3, h * 0.76], [0.01, h]], hex('#F7F5EF'), 6, [x, z]); } return o; },
  sheaf: () => { const o = []; for (const [x, z] of [[0, 0], [1.1, 0.3], [0.45, -0.75]]) { lathe(o, [[0.42, 0], [0.2, 0.62], [0.46, 1.25], [0.3, 1.5], [0.01, 1.55]], OWN, 9, [x, z]); lathe(o, [[0.23, 0.52], [0.26, 0.62], [0.23, 0.72]], TRUNK, 9, [x, z]); } return o; },
  turf: () => { const o = []; for (const [x, y, z] of [[-0.7, 0, 0], [0.05, 0, 0.05], [0.8, 0, 0], [-0.32, 0.42, 0], [0.42, 0.42, 0.04], [0.05, 0.84, 0]]) box(o, [x, y, z], [0.68, 0.4, 1], OWN, 0.06); return o; },
  /* a town seen from above: walls in cream, the roof in the piece's colour; `floor` is one storey, put one on another */
  floor: () => { const o = []; box(o, [0, 0, 0], [1.7, 0.86, 1.5], hex('#F3E3C3'), 0.03); for (const x of [-0.45, 0.45]) for (const z of [0.74, -0.74]) box(o, [x, 0.26, z], [0.4, 0.42, 0.06], DOOR, 0.01); box(o, [0, 0.8, 0], [1.82, 0.1, 1.62], OWN, 0.02); return o; },
  roof: () => { const o = []; gable(o, [0, 0, 0], [1.7, 0, 1.5], 0.85, OWN, OWN, 0.2); return o; },
  tower: () => { const o = []; box(o, [0, 0, 0], [1.7, 4, 1.7], hex('#E7D8BC'), 0.03); box(o, [0, 2.6, 0.84], [0.8, 0.8, 0.08], hex('#FFFDF6'), 0.01); lathe(o, [[1.32, 4], [0.01, 6.6]], OWN, 4); return o; },

  /* what grows and lies about */
  pine: () => { const o = []; lathe(o, [[0.2, 0], [0.16, 0.7]], TRUNK, 7); for (const [y, r, h] of [[0.55, 0.95, 1.15], [1.25, 0.74, 1.05], [1.9, 0.5, 0.95]]) lathe(o, [[0.02, y], [r, y + 0.02], [0.01, y + h]], OWN, 9); return o; },
  tree: () => { const o = []; lathe(o, [[0.22, 0], [0.15, 1]], TRUNK, 7); ball(o, [0, 1.65, 0], 0.85, OWN, 10); ball(o, [0.5, 1.3, 0.25], 0.55, dark(0.9), 9); return o; },
  palm: () => { const o = []; for (let i = 0; i < 6; i++) lathe(o, [[0.17 - i * 0.012, i * 0.5], [0.13 - i * 0.012, i * 0.5 + 0.52]], TRUNK, 7, [i * i * 0.025, 0]); const x = 0.75; for (let i = 0; i < 7; i++) { const t = i / 7 * Math.PI * 2 + 0.3, c = Math.cos(t), s = Math.sin(t), a = [x, 3.05, 0], b = [x + c * 0.85 - s * 0.24, 3.25, s * 0.85 + c * 0.24], d = [x + c * 0.85 + s * 0.24, 3.25, s * 0.85 - c * 0.24], e = [x + c * 1.6, 2.6, s * 1.6]; for (const q of [[a, b, d], [b, e, d]]) { tri(o, ...q, OWN); tri(o, q[0], q[2], q[1], dark(0.75)); } } return o; },
  reeds: () => { const o = []; for (const [x, z, h] of [[0, 0, 1.5], [0.3, 0.2, 1.15], [-0.28, 0.16, 1.3], [0.12, -0.3, 1.1], [-0.2, -0.24, 0.9]]) { lathe(o, [[0.055, 0], [0.03, h]], OWN, 5, [x, z]); if (h > 1.12) lathe(o, [[0.02, h - 0.34], [0.1, h - 0.28], [0.1, h - 0.06], [0.01, h]], TRUNK, 6, [x, z]); } return o; },
  rock: () => { const o = []; lathe(o, [[0.7, 0], [0.62, 0.3], [0.34, 0.52], [0.01, 0.58]], OWN, 7); return o; },
  boat: () => { const o = [], q = (k, y) => [[-2 * k, y, 0], [-1 * k, y, -0.62 * k], [1 * k, y, -0.62 * k], [2 * k, y, 0], [1 * k, y, 0.62 * k], [-1 * k, y, 0.62 * k]]; stack(o, [q(0.62, 0), q(1, 0.62)], hex('#8A4B2B'), false); stack(o, [q(0.92, 0.42), q(0.9, 0.44)], hex('#D9A263'), true); box(o, [0, 0.4, 0], [0.14, 2.5, 0.14], TRUNK, 0.02); for (const f of [1, -1]) { const a = [0.1, 2.8, 0], b = [0.1, 0.95, 0], c = [1.5, 0.95, 0]; f > 0 ? tri(o, a, b, c, hex('#FFF4DC')) : tri(o, a, c, b, hex('#EBDDBE')); } return o; },
};
