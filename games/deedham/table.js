// Deedham on a real table: the lane as a wooden board with painted deeds, houses that grow a storey at a time, and people
// who walk it step by step. In the middle lies the town with the dice; everyone's coins stand in stacks before them.
import { SPACES, DEEDS, N, rentOf, actors } from './engine.js?v=myctotmw';
import { placeOf } from './view.js?v=myctotmw';
import { text, fitted, plate, badge, dieTex, colours, on } from '../../table/paint.js?v=myctotmw';

const THEMES = {
  '': { wood: '#A8713F', edge: '#6E4426', lane: '#D9C9A6', green: '#9DB77B', water: ['#4F8FA8', '#7DB4C6'], cell: '#FFFDF7', corner: '#F1E0B8', leaf: '#4B7A3E', tree: 'tree', roofs: ['#A9512B', '#35508F', '#8F2338', '#4B7A25', '#8B3F78'] },
  desi: { wood: '#9A5B34', edge: '#6B2B2B', lane: '#E6C592', green: '#A8B765', water: ['#2F9088', '#5FB3AC'], cell: '#FFF8EA', corner: '#F8DDA0', leaf: '#4C8A3C', tree: 'palm', roofs: ['#B23A63', '#2E7F86', '#D07F2B', '#7A2350', '#C2452D'] },
  bangla: { wood: '#8B5A36', edge: '#4B2E1E', lane: '#DCCB9F', green: '#8FB06C', water: ['#5F927D', '#86B39E'], cell: '#FFFBEE', corner: '#EBDCB0', leaf: '#2F7A45', tree: 'palm', roofs: ['#A84A35', '#1F6A50', '#9E2B22', '#B9812C', '#5B4A7A'] },
};
const FILL = ['#1F7A7D', '#A9512B', '#4B7A25', '#8B3F78', '#E3B53C', '#35508F', '#8F2338', '#5B6068'], W = 3.2, D = 2.74;
const cut = (g, s, wide, size) => { g.font = `700 ${size}px "Bricolage Grotesque","Hind Siliguri","Tiro Bangla",sans-serif`; const w = s.split(' '), out = ['']; for (const x of w) { const t = out[out.length - 1]; if (t && g.measureText(`${t} ${x}`).width > wide) out.push(x); else out[out.length - 1] = t ? `${t} ${x}` : x; } return out; };

export function table(skin, el) { // -> { theme, scene(state) }
  const T = THEMES[skin] || THEMES[''], css = colours(el), colour = i => css(`c${i}`, ['#C2331F', '#1F4FB8', '#F2B705', '#1D7A4C', '#7A2E9B', '#23323C'][i]), hue = g => css(`g${g}`, FILL[g]);
  let was = null;
  /** One space as it is painted: district colour on top, the name, and the price or the rent. */
  const face = (i, S, v) => {
    const x = SPACES[i], d = x.d, name = d === undefined ? S.space[x.t] : S.deed[d], own = d === undefined ? null : v.owner[d], out = own !== null && v.pledged[d], n = d === undefined ? '' : own === null ? DEEDS[d].price : out ? '×' : rentOf(v, d);
    return { key: `s${i}|${own}|${out}|${n}`, w: 224, h: 192, draw(g) {
      g.fillStyle = d === undefined ? T.corner : T.cell; g.fillRect(0, 0, 224, 192); if (d !== undefined) { const c = hue(DEEDS[d].g); g.fillStyle = c; g.fillRect(0, 0, 224, 52); }
      const lines = cut(g, name, 212, 34), y0 = d === undefined ? 100 : 86; lines.slice(0, 2).forEach((l, k) => fitted(g, l, 112, y0 + (k - (d === undefined ? (lines.length - 1) / 2 : 0)) * 36, d === undefined ? 40 : 34, 212, '#2A211B', '700'));
      if (d !== undefined) { if (own !== null) { g.fillStyle = colour(own); g.beginPath(); g.roundRect(6, 146, 212, 42, 12); g.fill(); text(g, String(n), 112, 169, 38, on(colour(own)), '800'); } else { g.fillStyle = '#D9A32B'; g.beginPath(); g.arc(78, 167, 15, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#8A6010'; g.stroke(); text(g, String(n), 100, 169, 38, '#2A211B', '700', 'left'); } }
      g.strokeStyle = own !== null ? colour(own) : 'rgba(60,40,20,.35)'; g.lineWidth = own !== null ? 12 : 4; g.strokeRect(2, 2, 220, 188);
    } };
  };
  const frame = (key, c, wide) => ({ key, w: 224, h: 192, draw(g) { g.strokeStyle = 'rgba(30,20,5,.65)'; g.lineWidth = wide + 8; g.strokeRect(12, 12, 200, 168); g.strokeStyle = c; g.lineWidth = wide; g.strokeRect(12, 12, 200, 168); } });

  function scene({ v, names, marks, me, deed, space, sale, ride, focus }, { tall, tv }) {
    const things = [], flat = [], spots = [], add = o => things.push(o), n = v.players.length, first = Math.max(0, me), S = { deed, space };
    add({ id: 'top', kind: 'top', x: 0, z: 0, wood: true, fixed: true }); add({ id: 'edge', kind: 'slab', x: 0, z: 0, scale: [24.6, 0.9, 27.1], color: T.edge, fixed: true }); add({ id: 'lane', kind: 'slab', x: 0, y: 0.1, z: 0, scale: [23.9, 0.9, 26.4], color: T.lane, fixed: true });
    add({ id: 'green', kind: 'slab', x: 0, y: 0.2, z: 0, scale: [16.2, 0.9, 19.7], color: T.green, fixed: true });

    // the lane: spaces, their storeys, whose they are
    SPACES.forEach((x, i) => {
      const [X, , Z] = placeOf(i), d = x.d, y = 1.2;
      add({ id: `s${i}`, kind: 'slab', x: X, y: 0.9, z: Z, scale: [W, 0.3, D], color: '#CDB98F', tex: face(i, S, v), fixed: true }); spots.push({ key: i, x: X, y, z: Z, r: 3.6 });
      const mark = d !== undefined && d === sale ? frame('sale', '#FF7A3C', 16) : ride && d !== undefined ? frame('ride', '#FFD43B', 14) : focus === i ? frame('focus', '#FFFFFF', 12) : null; if (mark) flat.push({ x: X, y: y + 0.08, z: Z, w: W * 2, d: D * 2, tex: mark });
      if (d === undefined || !v.floors[d]) return; const f = v.floors[d], c = colour(v.owner[d]);
      for (let k = 0; k < f; k++) add({ id: `f${d}.${k}`, kind: 'floor', x: X - 2.3, y: y + k * 0.72, z: Z - 1.95, size: 0.8, color: c, from: [X - 2.3, y + 8, Z - 1.95] }); add({ id: `r${d}`, kind: 'roof', x: X - 2.3, y: y + f * 0.72, z: Z - 1.95, size: 0.8, color: c });
    });

    // the town in the middle: a square, a pond, a church tower, houses and trees
    add({ id: 'pond', kind: 'mat', x: 4.4, y: 0.7, z: 7.4, scale: [6.4, 0.46, 3.6], water: true, fixed: true }); add({ id: 'boat', kind: 'boat', x: 5.6, y: 1.16, z: 7, size: 0.9, yaw: 0.5, fixed: true });
    add({ id: 'tower', kind: 'tower', x: -9.4, y: 1.1, z: -12, size: 1.15, color: T.roofs[0], fixed: true }); add({ id: 'nave', kind: 'house', x: -5.9, y: 1.1, z: -12, size: 1.5, color: '#E7D8BC', fixed: true });
    [[-0.6, -14, 2], [3.6, -13.4, 1], [7.6, -14.2, 3], [11.6, -12.6, 1], [-12.2, -5.4, 1], [-11.8, 0.4, 2], [12, -6.4, 2], [11.8, -0.6, 1], [-11.4, 13.6, 1], [-6.8, 15, 2]].forEach(([x, z, f], k) => { const yaw = Math.abs(x) > 10 && Math.abs(z) < 8 ? Math.PI / 2 : 0; for (let q = 0; q < f; q++) add({ id: `w${k}.${q}`, kind: 'floor', x, y: 1.1 + q * 1.15, z, size: 1.35, yaw, color: '#C9A978', fixed: true }); add({ id: `w${k}`, kind: 'roof', x, y: 1.1 + f * 1.15, z, size: 1.35, yaw, color: T.roofs[k % T.roofs.length], fixed: true }); });
    [[-13, -9], [13.4, -10], [-13.2, 6], [13.6, 3.4], [-3, 15.6], [0.4, 12.8], [12.6, 13.6], [9.4, 14.6], [-13.6, 17], [1.6, -17], [-2.8, -17.2]].forEach(([x, z], k) => add({ id: `t${k}`, kind: k % 3 === 1 ? 'tree' : T.tree, x, y: 1.1, z, size: 0.95 + (k % 3) * 0.18, yaw: k, color: T.leaf, fixed: true }));
    if (v.dice) v.dice.forEach((q, k) => add({ id: `die${k}.${v.turns}`, kind: 'die', x: -4.6 + k * 5, y: 1.1, z: -2.6 + k * 1.2, yaw: 0.4 - k * 0.9, size: 1.7, tex: dieTex(q), from: [16, 14, 30, 6] }));

    // people: who shares a space stands side by side; a walk goes from space to space
    v.players.forEach((p, i) => {
      const here = v.players.flatMap((q, k) => (q.at === p.at ? [k] : [])), at = here.indexOf(i), stand = (s, k = 0, m = 1) => { const [X, , Z] = placeOf(s); return m < 2 ? [X + 1.2, Z + 0.5] : [X - 2 + (k % 3) * (m === 2 ? 3 : 2), Z + (k > 2 ? 1.9 : 0.3)]; }, [x, z] = stand(p.at, at, here.length);
      let via = []; if (was && was[i] !== undefined && was[i] !== p.at) { const far = (p.at - was[i] + N) % N; if (far <= 12) via = Array.from({ length: far - 1 }, (_, k) => stand((was[i] + k + 1) % N)); }
      add({ id: `p${i}`, kind: 'pawn', x, y: 1.2, z, size: 1.05, color: colour(i), via, badge: badge(marks[i], 1.28, 1.25, 1.2) });
    });
    was = v.players.map(p => p.at);

    // purses: a name plate with the coins, and the coins themselves in stacks of ten
    v.players.forEach((p, i) => {
      const s = (i - first + n) % n, c = colour(i), turn = !v.over && actors(v).includes(i), big = Math.min(tall ? 6 : 24, Math.floor(p.coins / 10)), high = tall ? 6 : 6;
      const front = Math.ceil(n / 2), [x, z] = tall ? (s < front ? [(s - (front - 1) / 2) * 16.2, 30.4] : [((s - front) - (n - front - 1) / 2) * -16.2, -30.6]) : s < front ? [tv ? -31.9 : -34.4, 21 - s * 17] : [tv ? 31.9 : 34.4, 21 - (n - 1 - s) * 17];
      flat.push({ x, y: 0.05, z, w: tv && !tall ? 13 : 15.4, d: tv && !tall ? 3.05 : 3.6, tex: plate(marks[i], names[i], p.coins, c, turn) }); if (tall) return;
      for (let k = 0; k < big; k++) add({ id: `m${i}.${k}`, kind: 'coin', x: x - 5.4 + (k / high | 0) * 2.9, y: (k % high) * 0.31, z: z - 4.4, size: 1.2, yaw: k, color: '#E0AE3A' });
      const mine = v.owner.flatMap((o, d) => (o === i ? [d] : [])); mine.slice(0, 14).forEach((d, k) => add({ id: `c${d}`, kind: 'slab', x: x - (tv ? 5.9 : 6.6) + (k % 7) * (tv ? 2.05 : 2.2), y: 0.02, z: z - 7.7 - (k > 6 ? 2.9 : 0), scale: [0.95, 0.12, 1.25], color: hue(DEEDS[d].g), from: [placeOf(DEEDS[d].at)[0], 1.4, placeOf(DEEDS[d].at)[2]] }));
    });
    return { box: tall ? [25, 32.6] : [tv ? 38.6 : 42.8, 27.8], things, marks: flat, spots };
  }
  return { theme: T, scene };
}
