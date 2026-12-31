// Farholm on a real table: a sea mat with the island on it, land that stands up, and villages, towns and roads as wooden
// pieces. What a player has not built yet lies in front of them. The piece you are about to place hovers over its spot.
import { HEXES, VERTS, EDGES, PIECES, HARBOUR_RATE, GOOD_RATE, count, roadsOf, points, actors, pips } from './engine.js?v=my93iful';
import { text, plate, badge, dieTex, colours } from '../../table/paint.js?v=my93iful';
import { settle } from '../tableview.js?v=my93iful';

const wx = x => (x - 3) * 4.33, wz = y => (y - 7.5) * 2.5, TOP = 1.9;
const P = VERTS.map(v => [wx(v.x), wz(v.y)]), M = EDGES.map(e => [(P[e.a][0] + P[e.b][0]) / 2, (P[e.a][1] + P[e.b][1]) / 2]), TURN = EDGES.map(e => Math.atan2(P[e.a][1] - P[e.b][1], P[e.b][0] - P[e.a][0]));
export const placeOf = key => { const n = +key.slice(1); return key[0] === 'v' ? P[n] : key[0] === 'e' ? M[n] : [wx(HEXES[n].x), wz(HEXES[n].y)]; };
const THEMES = {
  '': { wood: '#A8713F', water: ['#4F8FA8', '#6FAFC4'], mat: '#3C7690', beach: '#F3DFAE', leaf: '#3F7D5E', tree: 'pine' },
  desi: { wood: '#9A5B34', water: ['#2F9088', '#52B0A4'], mat: '#1F6E69', beach: '#F8DDA0', leaf: '#4C8A3C', tree: 'palm' },
  bangla: { wood: '#8B5A36', water: ['#5F927D', '#86B39E'], mat: '#44705F', beach: '#EBDCB0', leaf: '#2F7A45', tree: 'tree' },
};
const LAND = { wood: '#5E9A86', turf: '#B9805A', fish: '#8CC5E2', grain: '#F0C95F', stone: '#AEB3C6', bare: '#DDD2C0' };
const shade = (c, k) => '#' + [1, 3, 5].map(i => Math.round(Math.min(255, parseInt(c.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');

/** The ground of each kind of land: quiet, so that the number stands out. */
const ground = (l, c) => ({ key: `g${l}`, w: 256, h: 256, draw(g) {
  let s = 17 + l.length * 131 + l.charCodeAt(0); const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.fillStyle = c; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '30,30,10'},.07)`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 26 + r() * 44, 14 + r() * 24, r() * 3, 0, 7); g.fill(); }
  g.lineCap = 'round'; g.lineWidth = 3.5;
  if (l === 'grain') for (let y = 8; y < 256; y += 15) { g.strokeStyle = y % 2 ? 'rgba(150,100,10,.32)' : 'rgba(255,245,190,.5)'; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(128, y - 20, 256, y); g.stroke(); }
  else if (l === 'fish') for (let y = 20; y < 256; y += 24) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x / 13 + y) * 4); g.stroke(); }
  else if (l === 'turf') for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(80,40,15,.26)'; g.fillRect(r() * 230, r() * 240, 30, 12); }
  else for (let i = 0; i < 40; i++) { const x = r() * 256, y = r() * 256; g.strokeStyle = l === 'wood' ? 'rgba(20,70,50,.35)' : 'rgba(60,55,60,.22)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y - 8); g.stroke(); }
} });
const token = n => ({ key: `n${n}`, w: 128, h: 128, draw(g) { const hot = n === 6 || n === 8, c = hot ? '#B3201A' : '#1B2530', k = pips(n); g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, 128, 128); g.strokeStyle = c; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); text(g, String(n), 64, 58, 66, c, '800'); g.fillStyle = c; for (let i = 0; i < k; i++) { g.beginPath(); g.arc(64 + (i - (k - 1) / 2) * 12, 100, 4.4, 0, 7); g.fill(); } } });
const hexRing = (key, c, wide, fill) => ({ key, w: 256, h: 256, draw(g) { g.beginPath(); for (let i = 0; i < 6; i++) { const t = (i * 60 - 90) * Math.PI / 180, r = 118 - wide / 2; g.lineTo(128 + Math.cos(t) * r, 128 + Math.sin(t) * r); } g.closePath(); g.fillStyle = fill; g.fill(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(30,20,5,.6)'; g.lineWidth = wide + 6; g.stroke(); g.strokeStyle = c; g.lineWidth = wide; g.stroke(); } });
const dot = (key, c) => ({ key, w: 128, h: 128, draw(g) { g.beginPath(); g.arc(64, 64, 46, 0, 7); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); g.lineWidth = 22; g.strokeStyle = 'rgba(30,20,5,.7)'; g.stroke(); g.lineWidth = 14; g.strokeStyle = c; g.stroke(); } });
const bar = (key, c) => ({ key, w: 192, h: 64, draw(g) { g.beginPath(); g.roundRect(12, 14, 168, 36, 18); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); g.lineWidth = 15; g.strokeStyle = 'rgba(30,20,5,.7)'; g.stroke(); g.lineWidth = 9; g.strokeStyle = c; g.stroke(); } });

export function table(skin, el) { // -> { theme, scene(state) }
  const T = THEMES[skin] || THEMES[''], css = colours(el), colour = i => css(`c${i}`, ['#C2331F', '#1F4FB8', '#F2B705', '#1D7A4C'][i]), land = l => css(l, LAND[l]);
  const stores = {}, icons = {};
  /** A good's small picture: the board's own icon, ready a moment later (then the table is drawn again). */
  const icon = (k, again) => { if (icons[k]) return icons[k].complete && icons[k].naturalWidth ? icons[k] : null; const sym = el.querySelector(`#fh-i-${k}`), im = icons[k] = new Image(); if (!sym) return null; im.onload = again; im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="${sym.getAttribute('viewBox')}" color="#22323E">${sym.innerHTML.replace(/var\([^)]*\)/g, '#FFFDF6')}</svg>`)}`; return null; };

  function scene({ v, names, marks, me, tv, te, th, sel, mode, paid, focus }, { tall, tv: big, again }) {
    const things = [], flat = [], spots = [], add = o => things.push(o), n = v.players.length, first = Math.max(0, me);
    // your corner is at the front left; the others follow clockwise
    const corner = i => (n === 2 ? [[-1, 1], [1, -1]] : [[-1, 1], [-1, -1], [1, -1], [1, 1]])[(i - first + n) % n];
    add({ id: 'top', kind: 'top', x: 0, z: 0, wood: true, fixed: true }); add({ id: 'mat', kind: 'mat', x: 0, z: 0, scale: [23, 0.4, 27.6], color: T.mat, fixed: true }); add({ id: 'sea', kind: 'mat', x: 0, y: 0.05, z: 0, scale: [22.3, 0.5, 26.9], water: true, fixed: true });

    HEXES.forEach((h, i) => {
      const x = wx(h.x), z = wz(h.y), l = v.land[i], c = land(l), dim = v.num[i] && paid === v.num[i] && v.gale !== i;
      add({ id: `b${i}`, kind: 'shelf', x, y: 0.22, z, size: 1.1, color: T.beach, fixed: true }); add({ id: `h${i}`, kind: 'sand', x, y: 0.4, z, color: shade(c, 0.82), tex: ground(l, c), fixed: true });
      const put = (kind, dx, dz, size, col, yaw = 0) => add({ id: `d${i}${kind}${dx}`, kind, x: x + dx, y: TOP, z: z + dz, size, yaw, color: col, fixed: true });
      if (l === 'wood') { put(T.tree, -2, -1.6, 0.9, T.leaf, i); put(T.tree, 0.1, -2.7, 0.95, shade(T.leaf, 0.86), i * 2); put(T.tree, 2.1, -1.5, 0.8, T.leaf, i * 3); put(T.tree, -2.9, 0.6, 0.62, shade(T.leaf, 1.12), i); }
      else if (l === 'stone') put('peak', 0, -2, 1, '#8E93A6', i % 3 * 0.3); else if (l === 'grain') { put('sheaf', -1.9, -1.5, 1, '#E2A92F', i); put('sheaf', 1.2, -2.2, 0.9, '#D79A24', i * 2); }
      else if (l === 'turf') { put('turf', -1.4, -2, 1, '#6B4327', 0.3); put('turf', 1.6, -1.8, 0.8, '#7B4E2E', -0.4); } else if (l === 'fish') put('boat', 0, -2, 0.95, '#FFFFFF', 0.4); else put('rock', 0.4, -2, 1.5, '#A79C8C', 1);
      if (v.num[i]) { add({ id: `t${i}`, kind: 'chip', x, y: TOP, z: z + 0.95, size: 1.06, tex: token(v.num[i]), fixed: true }); if (dim) flat.push({ x, y: TOP + 0.07, z, w: 10, d: 10, tex: hexRing('paid', '#FFFFFF', 9, 'rgba(255,255,255,.16)') }); }
      if (th.includes(i)) { flat.push({ x, y: TOP + 0.08, z, w: 10, d: 10, tex: sel.h === i ? hexRing('pick', '#FF7A3C', 18, 'rgba(255,130,60,.25)') : hexRing('can', '#FFD43B', 11, 'rgba(255,224,90,.16)') }); spots.push({ key: `h${i}`, x, y: TOP, z, r: 4.4 }); }
    });
    { const h = sel.h !== undefined ? sel.h : v.gale; add({ id: 'gale', kind: 'storm', x: wx(HEXES[h].x) + (v.num[h] ? 2.5 : 0), y: TOP + (sel.h !== undefined ? 0.8 : 0), z: wz(HEXES[h].y) - 0.7, size: 0.86, color: '#4A4468' }); }

    // harbours: a pier from the edge, and a sign out at sea
    for (const h of v.harbours) {
      const pic = h.k === 'any' ? null : icon(h.k, again);
      const e = EDGES[h.e], o = HEXES[e.h[0]], [mx, mz] = M[h.e], dx = mx - wx(o.x), dz = mz - wz(o.y), L = Math.hypot(dx, dz), x = mx + dx / L * 2.95, z = mz + dz / L * 2.6;
      for (const q of [e.a, e.b]) { const [ax, az] = P[q], bx = x + (ax - mx) * 0.3, bz = z + (az - mz) * 0.3, len = Math.hypot(bx - ax, bz - az); add({ id: `q${h.e}.${q}`, kind: 'road', x: (ax + bx) / 2 + dx / L * 0.3, y: 0.75, z: (az + bz) / 2 + dz / L * 0.3, yaw: Math.atan2(az - bz, bx - ax), scale: [len / 5, 0.3, 0.55], color: '#8A5E37', fixed: true }); }
      flat.push({ x, y: 1.5, z, w: 4.1, d: 3.5, tex: { key: `port${h.k}${pic ? 1 : 0}`, w: 160, h: 136, draw(g) { g.fillStyle = 'rgba(30,20,5,.4)'; g.beginPath(); g.roundRect(6, 10, 148, 122, 28); g.fill(); g.fillStyle = '#FFFDF6'; g.strokeStyle = '#6B4A2C'; g.lineWidth = 7; g.beginPath(); g.roundRect(8, 6, 144, 118, 26); g.fill(); g.stroke(); if (h.k === 'any') text(g, `${HARBOUR_RATE}:1`, 80, 68, 60, '#22323E', '800'); else { if (pic) g.drawImage(pic, 48, 10, 64, 64); text(g, `${GOOD_RATE}:1`, 80, 98, 44, '#22323E', '800'); } } } });
    }

    // every player's own pieces: built, or waiting in front of them
    const drop = me >= 0 && sel.v !== undefined ? ['v', sel.v, mode === 'town' ? 'town' : 'village'] : null, lay = me >= 0 && sel.e !== undefined ? sel.e : -1;
    v.players.forEach((p, i) => {
      const [a, b] = corner(i), c = colour(i), mine = i === me, turn = !v.over && actors(v).includes(i), f = b > 0;
      const row = (kind, k) => (tall
        ? [a * { road: 20.4, village: 21.6, town: 21.4 }[kind], b * { road: 28, village: 21.9, town: 25.2 }[kind], 0]
        : kind === 'road' ? [a * (26 + (k % 8) * (big ? 1.4 : 1.62)), f ? 13.6 + (k >> 3) * 3.9 : -15.4 - (k >> 3) * 3.9, Math.PI / 2] : [a * (26.6 + k * (kind === 'town' ? (big ? 3.2 : 3.7) : big ? 2.5 : 3)), f ? (kind === 'town' ? 5.6 : 9.6) : kind === 'town' ? -27 : -23.4, 0]);
      const pieces = (kind, on, hold, at) => {
        const total = PIECES[kind], used = hold ? [...on, hold] : on, left = Math.max(0, total - used.length), key = `${kind}${i}`, ids = Array.from({ length: total }, (_, k) => `${key}-${k}`);
        const want = [...used, ...Array.from({ length: total - used.length }, (_, k) => (!tall || k === 0 ? `s${k}` : `x${k}`))], got = settle(stores[key] || new Map(), ids, want); stores[key] = got;
        for (const [id, w] of got) { if (w[0] === 'x') continue; const spare = w[0] === 's', [x, y, z, yaw] = spare ? (([rx, rz, ry]) => [rx, 0, rz, ry])(row(kind, +w.slice(1))) : at(w); add({ id, kind: kind === 'road' ? 'road' : kind === 'town' ? 'city' : 'house', x, y, z, yaw, size: kind === 'road' ? 1 : spare ? (big ? 0.74 : 0.86) : 1.06, scale: kind === 'road' ? [0.66, 1, 0.92] : undefined, color: c, badge: spare || kind === 'road' ? undefined : badge(marks[i], 0.55, 1.05, 1.5) }); }
        if (tall) { const [x, z] = row(kind, 0); flat.push({ x: x - a * 3.9, y: 0.62, z: z - 0.2, w: 3.6, d: 2.4, tex: { key: `x${left}`, w: 132, h: 88, draw(g) { text(g, `×${left}`, 66, 46, 62, '#FFF6E2', '800', 'center', 'rgba(40,18,4,.8)'); } } }); }
      };
      const home = w => { const k = +w.slice(1), up = w[0] === 'H'; return [P[k][0], TOP + (up ? 1.5 : 0), P[k][1] - (up && v.corners[k] ? 0.6 : 0), 0]; }, way = w => { const k = +w.slice(1); return [M[k][0], TOP + (w[0] === 'H' ? 1.3 : 0), M[k][1], TURN[k]]; };
      pieces('road', v.roads.flatMap((r, e) => (r === i ? [`r${e}`] : [])), mine && lay >= 0 ? `H${lay}` : '', way);
      for (const [kind, lv] of [['village', 1], ['town', 2]]) pieces(kind, v.corners.flatMap((q, k) => (q && q[0] === i && q[1] === lv ? [`c${k}`] : [])), mine && drop && drop[2] === kind ? `H${drop[1]}` : '', home);
      flat.push(tall ? { x: a * 12.4, y: 0.05, z: b * (f ? 31 : 32.4), w: 15.6, d: 3.7, tex: plate(marks[i], names[i], points(v, i), c, turn) } : { x: a * (big ? 31 : 32.6), y: 0.05, z: f ? 23.6 : -11, w: big ? 13 : 15.8, d: big ? 3.05 : 3.7, tex: plate(marks[i], names[i], points(v, i), c, turn) });
    });

    // where a tap can build
    for (const k of tv) { const [x, z] = P[k]; flat.push({ x, y: TOP + 0.12, z, w: v.corners[k] ? 4.6 : 2.7, d: v.corners[k] ? 4.6 : 2.7, tex: sel.v === k ? dot('dpick', '#FF7A3C') : dot('dcan', '#FFD43B') }); spots.push({ key: `v${k}`, x, y: TOP, z, r: 3 }); }
    for (const k of te) { const [x, z] = M[k]; flat.push({ x, y: TOP + 0.11, z, w: 4.1, d: 1.5, yaw: TURN[k], tex: sel.e === k ? bar('epick', '#FF7A3C') : bar('ecan', '#FFD43B') }); spots.push({ key: `e${k}`, x, y: TOP, z, r: 3 }); }

    if (focus) { const [x, z] = placeOf(focus), k = focus[0]; flat.push({ x, y: TOP + 0.16, z, w: k === 'h' ? 10 : 3.6, d: k === 'h' ? 10 : 3.6, tex: k === 'h' ? hexRing('focus', '#FFFFFF', 14, 'rgba(255,255,255,.2)') : dot('dfocus', '#FFFFFF') }); } // picked out with the keyboard

    if (v.dice) v.dice.forEach((d, k) => add({ id: `die${k}.${v.turns}`, kind: 'die', x: tall ? -1.5 + k * 2.9 : 31 + k * 3.2, y: 0, z: tall ? 30.6 + k * 0.6 : -5.4 + k * 0.8, yaw: 0.35 - k * 0.8, tex: dieTex(d), from: [tall ? 6 : 30, 9, 40, 5] }));
    return { box: tall ? [24.6, 33.8] : [big ? 37.7 : 40.6, 28.6], things, marks: flat, spots };
  }
  return { theme: T, scene };
}
