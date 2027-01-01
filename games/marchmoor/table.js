// Marchmoor on a real table: every region is a piece of land cut to its own shape and painted in its owner's colour, and
// the troops stand on it: a soldier for one, a banner bearer for five, a tower for ten. A picked region rises.
import { REGIONS, PROVINCES, NEXT, FOLK } from './engine.js?v=myctotmw';
import { MID, W, H, SIGN, SAIL, outline, linesOf } from './draw.js?v=myctotmw';
import { SHAPES, OWN, dark, quad, stack } from '../../table/pieces.js?v=myctotmw';
import { text, fitted, plate, dieTex, colours, on } from '../../table/paint.js?v=myctotmw';
import { settle } from '../tableview.js?v=myctotmw';

const K = 0.095, TOP = 1.5, X = W * K / 2 + 1.6, Z = H * K / 2 + 1.6, P = ([x, y]) => [(x - W / 2) * K, (y - H / 2) * K];
export const placeOf = r => { const [x, z] = P(MID[r]); return [x, TOP + 1, z]; };
const RIM = REGIONS.map((_, r) => { const [x, z] = P(MID[r]); return outline(r).map(p => { const [a, b] = P(p); return [a - x, b - z]; }); });
/** Every corner a little nearer to the middle (or further away). */
const pull = (r, by, y) => RIM[r].map(([x, z]) => { const k = 1 - by / Math.hypot(x, z); return [x * k, y, z * k]; });

/* the land, cut from the same lines as the flat map */
REGIONS.forEach((_, r) => {
  SHAPES[`moor${r}`] = () => { const o = [], mid = RIM[r].map(() => [0, TOP, 0]); stack(o, [pull(r, 0.04, 0), pull(r, 0.06, TOP - 0.22)], dark(0.62), false); stack(o, [pull(r, 0.06, TOP - 0.22), pull(r, 0.3, TOP)], dark(0.86), false); stack(o, [pull(r, 0.3, TOP), mid], OWN, false); return o; };
  SHAPES[`ring${r}`] = () => { const o = []; stack(o, [pull(r, 0.26, 0), pull(r, 0.34, 0.16), pull(r, 0.8, 0.16), pull(r, 0.88, 0)], OWN, false); return o; };
});
SHAPES.shore = () => { const o = []; REGIONS.forEach((_, r) => { const [x, z] = P(MID[r]), ring = (by, y) => pull(r, by, y).map(([a, b, c]) => [a + x, b, c + z]); stack(o, [ring(-0.95, 0), ring(-0.75, 0.5), RIM[r].map(() => [x, 0.5, z])], OWN, false); }); return o; };
/** A low painted wall between two provinces. */
SHAPES.march = () => { const o = [], w = 0.2, a = TOP - 0.3, h = TOP + 0.12; for (const pts of linesOf('prov')) for (let i = 0; i + 1 < pts.length; i++) { const p = P(pts[i]), q = P(pts[i + 1]), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[0] - p[0]) / l * w * 0.5, v = (q[1] - p[1]) / l * w * 0.5, x = -(q[1] - p[1]) / l * w, z = (q[0] - p[0]) / l * w, A = [p[0] - u, p[1] - v], B = [q[0] + u, q[1] + v];
  quad(o, [A[0] + x, h, A[1] + z], [B[0] + x, h, B[1] + z], [B[0] - x, h, B[1] - z], [A[0] - x, h, A[1] - z], OWN); quad(o, [A[0] + x, a, A[1] + z], [B[0] + x, a, B[1] + z], [B[0] + x, h, B[1] + z], [A[0] + x, h, A[1] + z], dark(0.8)); quad(o, [B[0] - x, a, B[1] - z], [A[0] - x, a, A[1] - z], [A[0] - x, h, A[1] - z], [B[0] - x, h, B[1] - z], dark(0.8)); } return o; };

const THEMES = {
  '': { wood: '#A8713F', water: ['#5D93AC', '#86AFC0'], mat: '#3E6478', shore: '#EBD7A8', wall: '#FFF8E6' },
  desi: { wood: '#9A5B34', water: ['#3F8F96', '#74B0B0'], mat: '#1F6468', shore: '#F2D9A0', wall: '#FFF6DC' },
  bangla: { wood: '#8B5A36', water: ['#5B938F', '#8DB8AC'], mat: '#3D6B62', shore: '#E8DDB2', wall: '#FBF8E2' },
};
const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
/** What grows in each province: [shape, colour, size]. */
const WILD = [
  [['tree', '#C9A227', 0.62], ['tree', '#7C8F3A', 0.7], ['tree', '#D9B52F', 0.55]], [['reeds', '#6B8F3A', 1.15], ['tree', '#4E8A5B', 0.74], ['reeds', '#7FA046', 1]],
  [['turf', '#6A4632', 0.72], ['pine', '#3F6A45', 0.68], ['turf', '#7B5640', 0.62]], [['peak', '#8E8799', 0.66], ['rock', '#8E8799', 1.35], ['peak', '#A29BAC', 0.52]],
  [['rock', '#FFFDF6', 1.3], ['mill', '#B9BFC4', 0.72], ['rock', '#EEF3F4', 1]], [['tree', '#8E4C9E', 0.55], ['tree', '#A965B5', 0.48], ['hall', '#8A5A3A', 0.62]],
];
const UNITS = [['fort', 10], ['bearer', 5], ['troop', 1]];
/** How many of each stand there for n troops, and where the k-th of all of them stands. */
const muster = n => { const t = Math.min(4, Math.floor(n / 10)), f = Math.floor((n - t * 10) / 5), five = Math.min(t === 4 ? 0 : 1, f); return { fort: t, bearer: five, troop: t === 4 ? 0 : (n - t * 10 - five * 5) }; };
const stand = (k, all) => { const rows = Math.ceil(all / 4), row = Math.floor(k / 4), here = row < rows - 1 ? 4 : all - row * 4; return [(k % 4 - (here - 1) / 2) * 1.55, (row - (rows - 1) / 2) * 1.5 - 0.9]; };

const sign = (m, n, c, ink) => ({ key: `s${m}${n}${c}`, w: 176, h: 84, draw(g) {
  g.fillStyle = 'rgba(30,15,5,.45)'; g.beginPath(); g.roundRect(4, 7, 168, 76, 18); g.fill(); g.fillStyle = c; g.strokeStyle = '#FFFDF4'; g.lineWidth = 6; g.beginPath(); g.roundRect(6, 4, 164, 72, 17); g.fill(); g.stroke();
  if (m) { g.fillStyle = 'rgba(255,255,255,.24)'; g.beginPath(); g.roundRect(9, 7, 62, 66, [14, 0, 0, 14]); g.fill(); text(g, m, 41, 43, 46, ink, '800'); } text(g, String(n), m ? 118 : 88, 43, 60, ink, '800');
} });
const arrow = { key: 'way', w: 160, h: 112, draw(g) { g.beginPath(); for (const [x, y] of [[12, 38], [84, 38], [84, 10], [148, 56], [84, 102], [84, 74], [12, 74]]) g.lineTo(x, y); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#2A180A'; g.stroke(); g.fillStyle = '#FFFDF4'; g.fill(); } };
const buoy = { key: 'buoy', w: 32, h: 32, draw(g) { g.beginPath(); g.arc(16, 16, 12, 0, 7); g.fillStyle = 'rgba(255,255,255,.9)'; g.fill(); } };
const inside = (poly, x, z) => { let y = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i][1] > z) !== (poly[j][1] > z) && x < (poly[j][0] - poly[i][0]) * (z - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0]) y = !y; return y; };
const CRAGS = linesOf('crag').flatMap((pts, i) => pts.filter((_, k) => k % 2 === 1).map((p, k) => [...P(p), i * 7 + k]));

export function table(skin, el) { // -> { theme, scene(state) }
  const T = THEMES[skin] || THEMES[''], css = colours(el), colour = i => (i === FOLK ? '#F4EEDB' : css(`c${i}`, ['#B9271B', '#1F4FB8', '#F2B705', '#176B43', '#5E2A86'][i])), land = i => (i === FOLK ? css('folk', '#E6DABA') : css(`l${i}`, ['#EFA391', '#9DBCF0', '#F6DC82', '#93CDA8', '#CFABE6'][i]));
  const stores = {}; let born = 0;

  function scene({ v, names, marks, me, words, can, sel, to, light, hot, focus }, { tall, small }) {
    const things = [], flat = [], spots = [], add = o => things.push(o), n = v.players.length, first = Math.max(0, me);
    add({ id: 'top', kind: 'top', x: 0, z: 0, wood: true, fixed: true }); add({ id: 'mat', kind: 'slab', x: 0, z: 0, scale: [X + 0.7, 0.3, Z + 0.7], color: T.mat, fixed: true }); add({ id: 'sea', kind: 'slab', x: 0, y: 0.02, z: 0, scale: [X, 0.32, Z], water: true, fixed: true });
    add({ id: 'shore', kind: 'shore', x: 0, y: 0.04, z: 0, color: T.shore, fixed: true }); add({ id: 'march', kind: 'march', x: 0, z: 0, color: T.wall, fixed: true });
    CRAGS.forEach(([x, z, k]) => add({ id: `g${k}`, kind: 'rock', x, y: TOP - 0.15, z, yaw: k, scale: [0.95, 1.5 + k % 3 * 0.45, 0.85], color: ['#8B8089', '#766C78', '#9A90A0'][k % 3], fixed: true }));
    SAIL.forEach((f, i) => { const at = t => P([0, 1].map(j => f.p[j] * (1 - t) ** 2 + 2 * f.c[j] * t * (1 - t) + f.q[j] * t * t)); for (let k = 1; k < 16; k++) { const [x, z] = at(k / 16); flat.push({ x, y: 0.56, z, w: 0.6, d: 0.6, tex: buoy }); } const [x, z] = P([f.x, f.y]); add({ id: `boat${i}`, kind: 'boat', x, y: 0.3, z, yaw: Math.atan2(f.p[1] - f.q[1], f.q[0] - f.p[0]), size: 0.86, color: '#FFFFFF', fixed: true }); });

    const seat = i => { const k = (i - first + n) % n; if (tall) return k === 0 ? { x: -X + 8.6, z: Z + 3.2 } : { x: (k - 1 - (n - 2) / 2) * Math.min(20, 2 * X / Math.max(1, n - 1)), z: -Z - 2.9 }; return [{ x: -X - 9.6, z: Z - 5 }, { x: -X - 9.6, z: -Z + 3 }, { x: X + 9.6, z: -Z + 3 }, { x: X + 9.6, z: -4 }, { x: -X - 9.6, z: -4 }][k]; };
    const targets = sel >= 0 ? NEXT[sel] : [], lift = r => (r === sel ? 0.9 : r === to ? 0.55 : 0);
    REGIONS.forEach((R, r) => {
      const [x, z] = P(MID[r]), o = v.own[r], y = lift(r), dim = light && !light.includes(r), ground = dim ? mix(land(o), '#6E6670', 0.5) : land(o);
      add({ id: `r${r}`, kind: `moor${r}`, x, y, z, color: ground });
      const glow = r === sel ? '#FF7A3C' : r === to ? '#FF4B2E' : hot === r ? '#FFFFFF' : focus === r ? '#FFFFFF' : can.includes(r) ? (sel >= 0 && o !== me && targets.includes(r) ? '#FF8A4C' : '#FFD43B') : '';
      if (glow) add({ id: `o${r}`, kind: `ring${r}`, x, y: TOP + y, z, color: glow });
      WILD[R.p].forEach(([kind, c, s], k) => { const side = r % 2 ? -1 : 1; add({ id: `w${r}.${k}`, kind, x: x + [-2.5, 0.5, 2.8][(k + r) % 3] * side, y: TOP + y, z: z - [2.45, 2.75, 2.1][(k + r) % 3], yaw: kind === 'mill' || kind === 'hall' ? 0.2 : r + k * 2, size: s, color: dim ? mix(c, '#6E6670', 0.4) : c }); });
      if (can.includes(r)) spots.push({ key: r, x, y: TOP + y, z, r: 9, holds: (a, b) => inside(RIM[r], a - x, b - z) });
      flat.push({ x, y: TOP + y + 0.75, z: z + 1.55, w: small ? 5.8 : 4.7, d: small ? 2.75 : 2.25, up: 1.1, tex: sign(o === FOLK ? '' : marks[o], v.n[r], colour(o), o === FOLK ? '#3B3226' : on(colour(o))) });
      if (!small) flat.push({ x, y: TOP + y + 0.24, z: z + 2.95, w: 7.2, d: 1.5, tex: { key: `n${words.region[r]}`, w: 288, h: 60, draw(g) { let k = 42; do g.font = `700 ${k--}px "Bricolage Grotesque","Hind Siliguri","Tiro Bangla",sans-serif`; while (g.measureText(words.region[r]).width > 272 && k > 20); text(g, words.region[r], 144, 32, k, '#2A180A', '700', 'center', 'rgba(255,250,235,.8)'); } } });
    });

    // the troops: a piece that leaves one region for another walks there, new ones come from their owner's side
    for (let o = FOLK; o < n; o++) for (const [kind] of UNITS) {
      const key = `${kind}${o}`, was = stores[key] || new Map(), want = [], where = new Map();
      REGIONS.forEach((_, r) => { if (v.own[r] !== o) return; const m = muster(v.n[r]), all = m.fort + m.bearer + m.troop, skip = kind === 'fort' ? 0 : kind === 'bearer' ? m.fort : m.fort + m.bearer; for (let k = 0; k < m[kind]; k++) { const w = `${r}.${k}`, [dx, dz] = stand(skip + k, all), [x, z] = P(MID[r]); want.push(w); where.set(w, [x + dx, TOP + lift(r), z + dz]); } });
      const ids = [...was.keys()]; while (ids.length < want.length) ids.push(`${key}-${born++}`);
      const now = settle(was, ids, want); stores[key] = now; const s = o === FOLK ? null : seat(o);
      for (const [id, w] of now) { const [x, y, z] = where.get(w); add({ id, kind, x, y, z, size: 1.2, color: colour(o), from: s ? [s.x, 1, s.z] : undefined }); }
    }

    if (sel >= 0 && to >= 0) { const [a, b] = [P(MID[sel]), P(MID[to])]; flat.push({ x: (a[0] + b[0]) / 2, y: TOP + 2.4, z: (a[1] + b[1]) / 2, w: 4.6, d: 3.2, yaw: Math.atan2(a[1] - b[1], b[0] - a[0]), tex: arrow }); }
    PROVINCES.forEach((p, k) => { const [x, z] = P(SIGN[k]), t = words.prov[k]; flat.push({ x, y: 0.7, z, w: small ? 6 : 8, d: small ? 3 : 4, tex: { key: `v${t}${small}`, w: 256, h: 128, draw(g) { if (!small) fitted(g, t, 128, 34, 44, 250, '#0E2D38', '800'); text(g, `+${p.bonus}`, 128, small ? 66 : 88, small ? 108 : 62, '#0E2D38', '800'); } } }); });
    v.players.forEach((p, i) => { const s = seat(i), w = tall && n < 5 ? 17 : 14.4; flat.push({ x: s.x, y: 0.05, z: s.z, w, d: w * 0.236, tex: plate(marks[i], names[i], p.points, colour(i), !v.over && v.turn === i) }); });

    // the last roll: the attacker's dice on the left, the defender's on the right
    const f = v.fight; if (f && !v.over) {
      const key = `${f.p}${f.q}${f.to}${f.rolls}${f.a}/${f.d}`, cx = tall ? 13 : X + 9.6, cz = tall ? Z + 3.2 : Z - 6;
      [[f.p, f.a, -1], [f.q, f.d, 1]].forEach(([who, xs, side]) => {
        const c = colour(who), wide = xs.length * 2.5 + 0.8, x0 = tall ? cx + side * 0.4 + (side < 0 ? -wide / 2 : wide / 2) : cx, z0 = tall ? cz : cz + side * 2;
        flat.push({ x: x0, y: 0.04, z: z0, w: wide, d: 3.1, tex: { key: `tray${c}${xs.length}`, w: xs.length * 80 + 26, h: 100, draw(g, w, h) { g.fillStyle = c; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 20); g.fill(); g.strokeStyle = '#FFFDF4'; g.lineWidth = 5; g.stroke(); } } });
        xs.forEach((d, k) => add({ id: `die${side}${k}.${key}`, kind: 'die', x: x0 + (k - (xs.length - 1) / 2) * 2.45, y: 0, z: z0, yaw: ((k * 37 + d * 11) % 7 - 3) * 0.07, tex: dieTex(d), from: [x0 + 4, 8, Z + 16, 5] }));
      });
    }
    return { box: tall ? [X + 0.8, Z + 5.2] : [X + 17.6, Z + 1.2], things, marks: flat, spots };
  }
  return { theme: { ...T, tilt: 1.14 }, scene };
}
