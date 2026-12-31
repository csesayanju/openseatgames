// Shoalhold on a real table: the river in a wooden tray, islands that stand out of the water, settlers and huts as wooden
// pieces. What a family has not landed yet waits in its corner of the table, next to its name and the card it played.
import { HEXES, HEX_NAME, N, SETTLERS, HUTS, cardDir, cardStrength, actors } from './engine.js?v=my93iful';
import { settle } from '../tableview.js?v=my93iful';

const X = HEXES.map(h => 8.66 * (h.q + h.r / 2)), Z = HEXES.map(h => 7.5 * h.r), TOP = [0.55, 1.8, 2.8];
const THEMES = {
  '': { wood: '#A8713F', tray: '#7A4A26', water: ['#2F7F98', '#4B9DB3'], shelf: '#A9D9DA', sand: '#EFDDB0', ground: '#8DB866', leaf: '#3F7D4E', tree: 'pine', ink: '#3A2410', side: '#DDB976', soil: '#A67B45', back: '#1F5D70' },
  desi: { wood: '#9A5B34', tray: '#6B2B2B', water: ['#2B8C82', '#46A898'], shelf: '#B4DFC9', sand: '#F3D08B', ground: '#A3B955', leaf: '#4C8A3C', tree: 'palm', ink: '#40200C', side: '#DEAE66', soil: '#A9743C', back: '#7A2350' },
  bangla: { wood: '#8B5A36', tray: '#4B2E1E', water: ['#6F7F63', '#8C9A76'], shelf: '#D7D3A8', sand: '#EBD6A0', ground: '#7DAE5B', leaf: '#2F7A45', tree: 'tree', ink: '#33200F', side: '#D3B276', soil: '#94703F', back: '#9E2B22' },
};
/** Which corner a family sits at: you at the front left, the others clockwise round the table. */
const CORNER = [[-1, 1], [-1, -1], [1, -1], [1, 1]];
const SPOTS = [[], [[0, 0.5]], [[-1.9, 0.6], [1.9, 0.6]], [[-2.5, 0.9], [0, -0.7], [2.5, 0.9]]], FRONT = [[], [[0, 2]], [[-1.7, 1.9], [1.7, 1.9]], [[-2.5, 1.5], [0, 2.5], [2.5, 1.5]]];

const text = (g, s, x, y, size, fill, font = '700', align = 'center', line = '') => { g.font = `${font} ${size}px "Bricolage Grotesque","Hind Siliguri","Tiro Bangla",sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; if (line) { g.lineJoin = 'round'; g.lineWidth = size * 0.24; g.strokeStyle = line; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); };
const hexPath = (g, r, c = 128) => { g.beginPath(); for (let i = 0; i < 6; i++) { const t = (i * 60 - 90) * Math.PI / 180; g.lineTo(c + Math.cos(t) * r, c + Math.sin(t) * r); } g.closePath(); };
const arrowPath = (g, k) => { g.beginPath(); for (const [x, y] of [[-30, -8], [4, -8], [4, -22], [34, 0], [4, 22], [4, 8], [-30, 8]]) g.lineTo(x * k, y * k); g.closePath(); };

/** The tops of the islands, painted: ripples on sand, tufts on firm ground. */
const topPicture = (T, land, turn) => ({ key: `top${land}${turn}`, w: 256, h: 256, draw(g) {
  g.fillStyle = land === 1 ? T.sand : T.ground; g.fillRect(0, 0, 256, 256); let s = 11 + turn * 97 + land * 31; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,235' : '70,60,10'},.07)`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 26 + r() * 40, 16 + r() * 24, r() * 3, 0, 7); g.fill(); }
  if (land === 1) { g.strokeStyle = 'rgba(150,105,40,.34)'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { const x = 40 + r() * 150, y = 40 + r() * 176; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 11, y - 8, x + 22, y); g.quadraticCurveTo(x + 33, y + 8, x + 44, y); g.stroke(); } g.fillStyle = 'rgba(140,95,35,.4)'; for (let i = 0; i < 46; i++) g.fillRect(r() * 256, r() * 256, 2.6, 2.6); }
  else { g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 34; i++) { const x = r() * 256, y = r() * 256; g.strokeStyle = i % 2 ? 'rgba(40,90,40,.42)' : 'rgba(225,245,160,.4)'; for (const d of [-5, 0, 5]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + d, y - 10); g.stroke(); } } }
} });
const ring = (key, colour, wide, fill = '') => ({ key, w: 256, h: 256, draw(g) { hexPath(g, 121 - wide / 2); if (fill) { g.fillStyle = fill; g.fill(); } g.lineJoin = 'round'; g.strokeStyle = 'rgba(30,20,5,.55)'; g.lineWidth = wide + 6; g.stroke(); g.strokeStyle = colour; g.lineWidth = wide; g.stroke(); } });
const sign = (key, colour, strokes) => ({ key, w: 128, h: 128, draw(g) { g.lineCap = g.lineJoin = 'round'; for (const [c, w] of [['#fff', 34], [colour, 20]]) { g.strokeStyle = c; g.lineWidth = w; for (const l of strokes) { g.beginPath(); l.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); } } } });

export function table(skin, el) { // -> { theme, scene(state) }
  const T = THEMES[skin] || THEMES[''], css = getComputedStyle(el), colour = i => { const c = css.getPropertyValue(`--c${i}`).trim(); return /^#[0-9a-f]{6}$/i.test(c) ? c : ['#C8372D', '#2356C5', '#F0B400', '#7B2F9B'][i]; };
  let tiles = new Map(), men = [], huts = [], made = 0;
  const badge = (m, i) => ({ y: 1.28, w: 1.22, lift: 1.1, tex: { key: `b${m}${i}`, w: 96, h: 96, draw(g) { g.fillStyle = 'rgba(30,15,5,.5)'; g.beginPath(); g.arc(48, 50, 44, 0, 7); g.fill(); g.fillStyle = '#FFFDF4'; g.beginPath(); g.arc(48, 47, 42, 0, 7); g.fill(); text(g, m, 48, 50, 60, '#24170C', '800'); } } });

  function scene({ v, names, marks, me, points, can, from, info, fc, focus }) {
    const things = [], flat = [], spots = [], add = o => things.push(o), n = v.players.length, seat = i => CORNER[(i - Math.max(0, me) + n) % n === 1 && n === 2 ? 2 : (i - Math.max(0, me) + n) % n];
    add({ id: 'top', kind: 'top', x: 0, z: 0, wood: true, fixed: true }); add({ id: 'frame', kind: 'frame', x: 0, z: 0, color: T.tray, fixed: true }); add({ id: 'water', kind: 'water', x: 0, z: 0, water: true, fixed: true });

    // the islands: a bank that is washed away slides over to where it settles
    const here = HEXES.map((_, h) => h).filter(h => v.land[h]), ids = [...tiles.keys()]; while (ids.length < here.length) ids.push(`t${made++}`);
    tiles = settle(tiles, ids, here);
    for (const [id, h] of tiles) {
      const k = v.land[h], x = X[h], z = Z[h], y = 0.3;
      add({ id: `s${id}`, kind: 'shelf', x, z, color: T.shelf, glide: true });
      add({ id, kind: k === 1 ? 'sand' : 'ground', x, y, z, color: k === 1 ? T.side : T.soil, tex: topPicture(T, k, +id.slice(1) % 3), glide: true });
      if (k === 2) { const a = h % 2 ? 1 : -1; add({ id: `a${id}`, kind: T.tree, x: x + a * 2.7, y: TOP[2], z: z - 2.4, size: T.tree === 'palm' ? 0.85 : 1.05, yaw: h, color: T.leaf, glide: true }); add({ id: `c${id}`, kind: 'reeds', x: x - a * 3.3, y: TOP[2], z: z - 1.5, size: 1.1, yaw: h * 2, color: T.leaf, glide: true }); }
      else if (h % 3 === 0) add({ id: `a${id}`, kind: 'rock', x: x + 3.1, y: TOP[1], z: z - 1.9, size: 0.7, yaw: h, color: '#B9AFA0', glide: true });
      flat.push({ x, y: TOP[k] + 0.06, z: z + 3.7, w: 3.5, d: 1.75, tex: { key: `n${HEX_NAME[h]}`, w: 128, h: 64, draw(g) { text(g, HEX_NAME[h], 64, 35, 50, T.ink, '800', 'center', 'rgba(255,250,225,.8)'); } } });
      const put = (tex, up = 0.09) => flat.push({ x, y: TOP[k] + up, z, w: 10, d: 10, tex });
      if (can.has(h)) put(ring('can', '#FFD43B', 13, 'rgba(255,224,90,.24)')); if (from === h) put(ring('from', '#FF7A3C', 18, 'rgba(255,130,60,.22)')); else if (info === h || focus === h) put(ring('info', '#FFFFFF', 9));
      spots.push({ key: h, x, y: TOP[k], z, r: 4.5, tall: v.men[h].some(Boolean) || v.huts[h] !== null ? 2.4 : 0 });
    }

    // the settlers: on the islands, or waiting in their family's corner
    const at = new Map(), side = i => { const [a, b] = seat(i); return { a, b, man: k => (k < 5 ? [a * (25 + k * 2.75), b > 0 ? 28 : -33.4] : [a * (28.6 + (k - 5) * 2.75), b > 0 ? 24.2 : -30]), hut: k => [a * (31.4 + k * 3.5), b * 19.6] }; };
    for (let h = 0; h < N; h++) { const all = v.men[h].flatMap((k, p) => Array.from({ length: k }, (_, i) => `${p}/${h}/${i}`)), P = (v.huts[h] === null ? SPOTS : FRONT)[Math.min(3, all.length)]; all.forEach((k, i) => { const [x, z] = P[Math.min(i, 2)]; at.set(k, [X[h] + x, TOP[v.land[h]] || TOP[0], Z[h] + z]); }); }
    v.players.forEach((p, i) => {
      const c = colour(i), S = side(i), pieces = (store, total, kind, on, spare, spot) => {
        const list = Array.from({ length: total }, (_, k) => `${kind}${i}-${k}`), want = [...on, ...Array.from({ length: Math.max(0, total - on.length) }, (_, k) => (k < spare ? `spare${k}` : 'out'))];
        const got = settle(store[i] || new Map(), list, want); store[i] = got; return [...got].filter(([, w]) => w !== 'out').map(([id, w]) => { if (!w.startsWith('spare')) return [id, spot(w), w]; const [x, z] = (kind === 'm' ? S.man : S.hut)(+w.slice(5)); return [id, [x, 0, z], w]; });
      };
      for (const [id, [x, y, z]] of pieces(men, SETTLERS, 'm', v.men.flatMap((q, h) => Array.from({ length: q[i] }, (_, k) => `${i}/${h}/${k}`)), p.supply, w => at.get(w))) add({ id, kind: 'pawn', x, y, z, size: 1.12, color: c, badge: badge(marks[i], i) });
      for (const [id, [x, y, z], w] of pieces(huts, HUTS, 'h', v.huts.flatMap((q, h) => (q === i ? [`hut${h}`] : [])), p.huts, w => { const h = +w.slice(3); return [X[h], TOP[v.land[h]] || TOP[0], Z[h] - 1.7]; })) add({ id, kind: 'hut', x, y, z, size: w.startsWith('spare') ? 0.82 : 1.05, color: c });
      const [a, b] = [S.a, S.b], nm = names[i], turn = !v.over && actors(v).includes(i);
      flat.push({ x: a * 30.6, y: 0.05, z: b > 0 ? 33 : -26, w: 16, d: 3.75, tex: { key: `p${i}${nm}${p.points}${turn}${marks[i]}`, w: 512, h: 120, draw(g) {
        g.fillStyle = turn ? '#FFF6D6' : 'rgba(255,248,232,.86)'; g.beginPath(); g.roundRect(6, 8, 500, 104, 22); g.fill(); g.lineWidth = turn ? 10 : 4; g.strokeStyle = turn ? c : 'rgba(60,30,10,.45)'; g.stroke();
        g.fillStyle = c; g.beginPath(); g.arc(62, 60, 36, 0, 7); g.fill(); text(g, marks[i], 62, 64, 44, i === 2 ? '#241A00' : '#fff', '800'); text(g, String(p.points), 480, 64, 62, '#2A180A', '800', 'right');
        let s = 50; do { g.font = `700 ${s}px "Bricolage Grotesque","Hind Siliguri","Tiro Bangla",sans-serif`; s -= 3; } while (g.measureText(nm).width > 300 && s > 22); text(g, nm, 112, 64, s, '#2A180A', '700', 'left');
      } } });
      // the current card: face down when it has been played, turned over with the tide
      const shown = v.shown && v.phase === 'act' ? v.shown.cards[i] : null, hidden = !v.over && v.phase === 'tide' && !actors(v).includes(i);
      if (shown !== null || hidden) add({ id: `k${i}`, kind: 'card', x: a * 36.6, y: 0.02, z: b * 11.6, size: 0.95, from: [a * 36.6, 0, b * 44], tex: hidden ? { key: 'back', w: 176, h: 252, draw(g) { g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, 176, 252); g.fillStyle = T.back; g.beginPath(); g.roundRect(12, 12, 152, 228, 14); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 6; for (let y = 50; y < 230; y += 38) { g.beginPath(); for (let x = 24; x <= 152; x += 4) g.lineTo(x, y + Math.sin(x / 12) * 7); g.stroke(); } } }
        : { key: `card${shown}`, w: 176, h: 252, draw(g) { g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, 176, 252); g.strokeStyle = T.back; g.lineWidth = 8; g.beginPath(); g.roundRect(10, 10, 156, 232, 14); g.stroke(); text(g, String(cardStrength(shown)), 88, 72, 92, '#24170C', '800'); g.save(); g.translate(88, 172); g.rotate(cardDir(shown) * Math.PI / 3); g.fillStyle = T.back; arrowPath(g, 1.75); g.fill(); g.restore(); } } });
    });

    // the forecast lies on the board
    if (fc) {
      const put = (list, tex, y) => { for (const h of list) flat.push({ x: X[h], y: y(h), z: Z[h], w: 6, d: 6, tex }); };
      put(fc.washed, sign('wash', '#C62828', [[[28, 28], [100, 100]], [[100, 28], [28, 100]]]), h => TOP[v.land[h]] + 0.14);
      put(fc.worn, sign('worn', '#B4640A', [[[28, 48], [64, 88], [100, 48]]]), h => TOP[v.land[h]] + 0.14); put(fc.grown, sign('grown', '#1E7A3C', [[[64, 24], [64, 104]], [[24, 64], [104, 64]]]), () => 0.75);
      if (fc.s) for (const [x, z] of [[-30, 0], [30, 0], [0, -29.3], [0, 29.3]]) flat.push({ x, y: 0.72, z, w: 7, d: 7, yaw: -fc.d * Math.PI / 3, tex: { key: 'flow', w: 128, h: 128, draw(g) { g.translate(64, 64); arrowPath(g, 1.6); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#12323C'; g.stroke(); g.fillStyle = '#FFF'; g.fill(); } } });
    }
    return { box: [39.5, 35.4], things, marks: flat, spots };
  }
  return { theme: T, scene };
}
