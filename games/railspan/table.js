// Railspan on a real table: the map printed on a board with its woods, hills and towns standing on it, trains in every
// player's colour on the tracks they own, the trains they have left in front of them, and the open cards beside the board.
import { ROUTES, CITY } from './engine.js?v=mycvrs1n';
import { LAYOUT, MARK, onTable, slotsOf, printOf, standsOf, nameAt } from './map.js?v=mycvrs1n';
import { text, plate, badge, colours } from '../../table/paint.js?v=mycvrs1n';

const TOP = 0.5, K = 0.08, TILT = 1.22;
const THEMES = {
  '': { wood: '#A8713F', water: ['#3E8DA3', '#5FA9BC'], edge: '#6B3F22', land: '#F3E2C2', hi1: '#EBCB9C', hi2: '#DEAC78', wood1: '#DDD9A8', wood2: '#BFC98F', sea: '#3E8DA3', deep: '#2C7189', river: '#4B9BB0', beach: '#FBF0D6', halo: '#FFF6E3', leaf: '#3F7D5E', hill: '#A8795C', roof: ['#B5492F', '#3F6E8C'] },
  desi: { wood: '#9A5B34', water: ['#2F8E92', '#52B0A4'], edge: '#7A2E3A', land: '#F7E3B4', hi1: '#F1C98E', hi2: '#E49F6B', wood1: '#DDD793', wood2: '#BCC673', sea: '#2F8E92', deep: '#1F7179', river: '#45A0A3', beach: '#FBF0D6', halo: '#FFF6DD', leaf: '#4C8A3C', hill: '#B4614A', roof: ['#D0603F', '#2F8A8A'] },
  bangla: { wood: '#8B5A36', water: ['#3C8C9A', '#6BA9A6'], edge: '#7C2420', land: '#E9E7B8', hi1: '#E2CF96', hi2: '#CFA772', wood1: '#C6D88E', wood2: '#9FC06F', sea: '#3C8C9A', deep: '#28707F', river: '#4A9BA8', beach: '#FBF0D6', halo: '#FBF9DE', leaf: '#2F7A45', hill: '#8C6E54', roof: ['#B5432E', '#B07A3E'] },
};
const CARDS = { r: '#C6382F', b: '#2D6FB5', g: '#2C8250', y: '#EDB924', v: '#7D4AB0', k: '#343B42' }, INK = c => (c === 'y' ? '#3A2C00' : c ? '#FFFFFF' : '#5C6970');
/** What a sight of the flat map is on the table; the rest are not drawn. */
const STANDS = { pine: 'pine', tree: 'tree', orchard: 'tree', palm: 'palm', banana: 'palm', peak: 'peak', hill: 'rock', stones: 'rock', house: 'hall', hut: 'hall', chala: 'hall', hall: 'hall', facade: 'hall', gate: 'hall', stall: 'hall', flat: 'blocks', towers: 'blocks', crane: 'blocks', tall: 'spire', church: 'spire', castle: 'spire', temple: 'spire', minars: 'dome', dome: 'dome', obs: 'dome', stupa: 'mound', light: 'light', windmill: 'mill', mill: 'mill', boat: 'boat', nouka: 'boat', shikara: 'boat', hay: 'sheaf' };
const SIZE = { pine: 0.62, tree: 0.72, palm: 0.6, peak: 0.86, rock: 1.4, boat: 0.62, sheaf: 0.7 };

/** The mark of a colour, drawn with the pen where it stands. */
const mark = (g, c, fill) => { g.fillStyle = fill; const d = /d="([^"]+)"/.exec(MARK[c]); if (d) g.fill(new Path2D(d[1])); else { g.beginPath(); g.arc(0, 0, 4.6, 0, 7); g.fill(); } };

/** The printed board: land, water, the empty tracks and the names. */
function paper(look, T, names, css, big) {
  const [bx, by, bw, bh] = LAYOUT[look].box.split(' ').map(Number), k = 2048 / bh;
  return { big: true, key: `board-${look}${big}`, w: Math.round(bw * k), h: 2048, draw(g) {
    g.scale(k, k); g.translate(-bx, -by); g.fillStyle = T.land; g.fillRect(bx, by, bw, bh); g.lineJoin = g.lineCap = 'round';
    const stroke = (p, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(p); };
    for (const [c, d] of printOf(look)) {
      const p = new Path2D(d); g.save();
      if (c === 'cast') { g.translate(3, 5); g.fillStyle = 'rgba(74,34,12,.2)'; g.fill(p); } else if (c === 'rim') stroke(p, 3, 'rgba(255,250,235,.75)');
      else if (c === 'bank') stroke(p, 14, T.beach); else if (c === 'river') stroke(p, 8, T.river); else if (c === 'beach') { g.fillStyle = T.beach; g.fill(p); stroke(p, 16, T.beach); }
      else { if (c === 'sea') g.translate(3, 6); g.fillStyle = { hi1: T.hi1, hi2: T.hi2, wood: T.wood1, wood2: T.wood2, deep: T.deep, sea: T.sea }[c]; g.fill(p); } g.restore();
    }
    for (const R of ROUTES) {
      const t = slotsOf(look, R), [x0, y0] = t.at[0], [x1, y1] = t.at[R.len - 1]; g.beginPath(); g.moveTo(x0, y0 + 1); g.lineTo(x1, y1 + 1); g.lineWidth = 21; g.strokeStyle = 'rgba(74,34,12,.26)'; g.stroke();
      for (const [x, y] of t.at) { g.save(); g.translate(x, y); g.rotate(t.turn); g.beginPath(); g.roundRect(-t.w / 2, -7.5, t.w, 15, 3); g.fillStyle = R.c ? css(`k${R.c}`, CARDS[R.c]) : '#FFFFFF'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#3A464D'; g.stroke(); if (R.c) { g.rotate(-t.turn); g.scale(1.05, 1.05); mark(g, R.c, INK(R.c)); } g.restore(); }
    }
    names.forEach((n, i) => { const [x, y, side] = nameAt(look, i); text(g, n, x, y - (big > 24 ? 7 : 6), big, '#24170C', '700', { middle: 'center', start: 'left', end: 'right' }[side], T.halo); });
  } };
}
const card = (c, col) => ({ key: `card${c}`, w: 132, h: 188, draw(g) {
  g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, 132, 188); g.beginPath(); g.roundRect(9, 9, 114, 170, 14);
  if (c === 'w') { const q = g.createLinearGradient(0, 0, 132, 188); ['r', 'y', 'g', 'b', 'v'].forEach((x, i) => { q.addColorStop(i / 5, col(x)); q.addColorStop((i + 0.98) / 5, col(x)); }); g.fillStyle = q; } else g.fillStyle = c === 'back' ? '#7A2E22' : col(c); g.fill();
  if (c === 'back') { g.strokeStyle = '#F2D79A'; g.lineWidth = 5; for (const x of [46, 86]) { g.beginPath(); g.moveTo(x, 26); g.lineTo(x, 162); g.stroke(); } for (let y = 34; y < 166; y += 18) { g.beginPath(); g.moveTo(34, y); g.lineTo(98, y); g.stroke(); } return; }
  g.save(); g.translate(66, 94); g.scale(6.6, 6.6); mark(g, c, INK(c)); g.restore(); for (const [x, y] of [[30, 32], [102, 156]]) { g.save(); g.translate(x, y); g.scale(2, 2); mark(g, c, INK(c)); g.restore(); }
} });
const slotRing = (key, c, wide) => ({ key, w: 160, h: 100, draw(g) { g.beginPath(); g.roundRect(14, 14, 132, 72, 16); g.strokeStyle = 'rgba(30,20,5,.75)'; g.lineWidth = wide + 7; g.stroke(); g.strokeStyle = c; g.lineWidth = wide; g.stroke(); } });
const round = (key, c) => ({ key, w: 128, h: 128, draw(g) { g.beginPath(); g.arc(64, 64, 48, 0, 7); g.lineWidth = 20; g.strokeStyle = 'rgba(30,20,5,.6)'; g.stroke(); g.lineWidth = 13; g.strokeStyle = c; g.stroke(); } });
const cardRing = { key: 'cardring', w: 152, h: 208, draw(g) { g.beginPath(); g.roundRect(8, 8, 136, 192, 14); g.lineWidth = 11; g.strokeStyle = '#FFD43B'; g.stroke(); } };
const gone = { key: 'shut', w: 128, h: 64, draw(g) { g.fillStyle = 'rgba(243,226,194,.8)'; g.beginPath(); g.roundRect(2, 2, 124, 60, 10); g.fill(); g.strokeStyle = 'rgba(90,60,40,.6)'; g.lineWidth = 6; g.beginPath(); g.moveTo(44, 16); g.lineTo(84, 48); g.moveTo(84, 16); g.lineTo(44, 48); g.stroke(); } };

export function table(skin, el) { // -> { theme, scene(state) }
  const T = THEMES[skin] || THEMES[''], css = colours(el), colour = i => css(`c${i}`, ['#0A7F8C', '#C8541A', '#A3257F', '#3B47B8', '#66720F'][i]), face = c => css(`k${c}`, CARDS[c]);
  let board = null, stands = null, was = null;

  function scene({ v, names, marks, me, look, city, can, shut, hot, fresh, act, focus }, { tall, small }) {
    const things = [], flat = [], spots = [], add = o => things.push(o), n = v.players.length, first = Math.max(0, me), at = (x, y) => onTable(look, x, y), M = LAYOUT[look], [, , bw, bh] = M.box.split(' ').map(Number), X = bw * K / 2, Z = bh * K / 2;
    const big = small ? 27 : 22; if (was !== look + big) {
      was = look + big; board = paper(look, T, city, css, big);
      const words = city.map((c, i) => { const [x, y, side] = nameAt(look, i), w = [...c].length * big * 0.62, l = side === 'middle' ? x - w / 2 : side === 'end' ? x - w : x; return [l - 14, y - 26, l + w + 14, y + 40]; });
      stands = standsOf(look, city).filter(([, x, y]) => !words.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3])); // nothing stands before a name
    }
    add({ id: 'top', kind: 'top', x: 0, z: 0, wood: true, fixed: true }); add({ id: 'edge', kind: 'slab', x: 0, z: 0, scale: [X + 0.7, 0.4, Z + 0.7], color: T.edge, fixed: true }); add({ id: 'board', kind: 'slab', x: 0, y: 0.1, z: 0, scale: [X, TOP - 0.1, Z], color: T.edge, tex: board, fixed: true });
    stands.forEach(([k, px, py, s], i) => { const kind = STANDS[k]; if (!kind) return; const [x, z] = at(px, py); if (Math.abs(x) > X - 0.8 || Math.abs(z) > Z - 0.8) return; add({ id: `w${i}`, kind, x, y: kind === 'boat' ? TOP - 0.05 : TOP, z: z - 0.4, yaw: ['hall', 'spire', 'dome', 'mill', 'blocks'].includes(kind) ? (i % 3 - 1) * 0.25 : i * 1.7, size: (SIZE[kind] || 0.92) * s, color: kind === 'pine' || kind === 'tree' || kind === 'palm' ? T.leaf : kind === 'peak' ? T.hill : kind === 'rock' ? '#9A8F80' : kind === 'sheaf' ? '#E2A92F' : T.roof[i % 2], fixed: true }); });

    // the towns, and the tracks between them
    M.pos.forEach((p, i) => { const [x, z] = at(...p), lit = hot.has(i); add({ id: `c${i}`, kind: 'stop', x, y: TOP, z, size: lit ? 1.3 : 1, color: lit ? '#E4572E' : '#2A2019' }); if (lit) flat.push({ x, y: TOP + 0.08, z, w: 5, d: 5, tex: round('lit', '#FF7A3C') }); if (focus === `c${i}`) flat.push({ x, y: TOP + 0.1, z, w: 5.4, d: 5.4, tex: round('focus', '#FFFFFF') }); spots.push({ key: `c${i}`, x, y: TOP, z, r: 1.75 }); });
    // everyone sits round the board: you in front, the others behind (or on both sides when there is room)
    const seat = i => { const k = (i - first + n) % n; if (tall) return k === 0 ? { x: small ? -X + 7.6 : -X + 7.4, z: Z + 3.4 } : { x: (k - 1 - (n - 2) / 2) * Math.min(22, 2 * X / Math.max(1, n - 1)), z: -Z - 6 }; return [{ x: -X - 9.2, z: Z - 9.5 }, { x: -X - 9.2, z: -Z + 1.8 }, { x: X + 9.2, z: -Z + 1.8 }, { x: X + 9.2, z: -7 }, { x: -X - 9.2, z: -7 }][k]; };
    for (const R of ROUTES) {
      const t = slotsOf(look, R), own = v.owner[R.id], yaw = -t.turn, len = t.w * K;
      t.at.forEach((p, k) => {
        const [x, z] = at(...p); spots.push({ key: `l${R.link}`, x, y: TOP, z, r: R.twin === null ? 1.5 : 1.15 });
        if (own !== null) { const s = seat(own), c = colour(own), head = k === R.len - 1; add({ id: `t${R.id}.${k}`, kind: head ? 'loco' : 'wagon', x, y: TOP + 0.04, z, yaw, scale: [len * 0.51, 1.12, 1.1], color: c, from: [s.x, 1, s.z + 3], badge: k === R.len - 1 >> 1 ? badge(marks[own], 0.95, small ? 2.5 : 1.75, 1.2) : undefined }); if (fresh === R.id) flat.push({ x, y: TOP + 0.05, z, w: len * 1.34, d: 2.1, yaw, tex: slotRing('fresh', '#FFFFFF', 9) }); }
        else if (can.has(R.id)) flat.push({ x, y: TOP + 0.05, z, w: len * 1.24, d: 1.95, yaw, tex: slotRing('can', '#FFC21A', 9) });
        else if (shut.has(R.id)) flat.push({ x, y: TOP + 0.05, z, w: len * 1.06, d: 1.4, yaw, tex: gone });
      });
    }

    // name plates, and the trains nobody has laid yet
    v.players.forEach((p, i) => {
      const s = seat(i), c = colour(i), turn = !v.over && (v.phase === 'start' ? p.choosing : v.turn === i);
      const wide = tall && n < 5 ? 18 : 14.6; flat.push({ x: s.x + (tall && i === first ? wide / 2 - 7.3 : 0), y: 0.05, z: s.z, w: wide, d: wide * 0.236, tex: plate(marks[i], names[i], p.res ? p.res.total : p.points, c, turn) });
      if (tall) {
        const front = (i - first + n) % n === 0, x = front ? s.x + wide - 5.4 : s.x - 2.6, z = front ? s.z - 0.1 : s.z + 3.8;
        for (let k = 0; k < Math.min(2, p.trains); k++) add({ id: `s${i}.${k}`, kind: k ? 'wagon' : 'loco', x: x + (front ? 0 : k * -2.3), y: 0, z: z + (front ? k * 1.7 - 0.8 : 0), scale: [1.05, 1.25, 1.2], color: c });
        flat.push({ x: x + (front ? 3.1 : 3.3), y: 0.05, z, w: 3.9, d: 2.3, tex: { key: `x${p.trains}`, w: 150, h: 88, draw(g) { text(g, `×${p.trains}`, 75, 46, 62, '#FFF6E2', '800', 'center', 'rgba(40,18,4,.8)'); } } });
      } else for (let k = 0; k < p.trains; k++) add({ id: `s${i}.${k}`, kind: 'wagon', x: s.x - 6.4 + (k % 6) * 2.56, y: 0, z: s.z + 3.6 + Math.floor(k / 6) * 1.6, scale: [1.05, 1.2, 1.15], color: c });
    });

    // the open row and the deck: a tap takes a card
    if (!(tall && small)) {
      const spot = k => (tall ? [X - 2.4 - (5 - k) * 5, Z + 4.6] : [X + 4.4 + (k % 3) * 4.9, Z - 12.4 + (k > 2 ? 7 : 0)]), put = (id, k, o, live) => { const [x, z] = spot(k); add({ id, kind: 'card', x, z, ...o }); if (live) { flat.push({ x, y: (o.y || 0) + 0.22 * (o.scale ? 1 : 1), z, w: 4.8, d: 6.6, tex: cardRing }); spots.push({ key: k === 5 ? 'deck' : `o${k}`, x, y: 0.2, z, r: 2.8 }); } }, [dx, dz] = spot(5);
      v.open.forEach((c, k) => put(`o${k}${c}`, k, { tex: card(c, face), from: [dx, 1, dz] }, act && !(c === 'w' && v.took)));
      if (v.deckCount) { const high = Math.min(5, Math.ceil(v.deckCount / 14)); for (let q = 0; q < high; q++) add({ id: `deck${q}`, kind: 'card', x: dx + (q % 2) * 0.1, y: q * 0.17, z: dz, tex: card('back', face), fixed: true }); if (act) { flat.push({ x: dx, y: high * 0.17 + 0.06, z: dz, w: 4.8, d: 6.6, tex: cardRing }); spots.push({ key: 'deck', x: dx, y: high * 0.17, z: dz, r: 2.8 }); } }
    }
    return { box: tall ? [X + 0.8, Z + (small ? 6.4 : 8.2)] : [X + 17.2, Z + 1.4], things, marks: flat, spots };
  }
  return { theme: { ...T, tilt: TILT }, scene };
}
