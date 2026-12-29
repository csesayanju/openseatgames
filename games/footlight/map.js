// The circuit of Footlight as a drawn map: eight towns on a ring road, in the order the wagons drive them. The land is drawn once
// for each of two shapes of board (wide, and tall for phones) and for each look: a Victorian vale, the Parsi theatre's cities
// and rural Bengal. The signs with the plays are HTML on top (view.js), so their print stays readable at any size.
import { NTOWNS } from './engine.js?v=my93iful';
import { put, puts, curve, road, river, bridges, waves, field, scatter, near, sea, contours, stage, grain } from '../scenery.js?v=my93iful';

/** Two shapes of the same ring. town: where each town meets the road; sign: the top middle of its sign; art: where its houses stand. */
export const SHAPES = {
  wide: { W: 800, H: 636, sw: 164, sh: 112, k: 1.15, w: 11,
    town: [[150, 196], [400, 178], [650, 196], [592, 314], [650, 452], [400, 470], [150, 452], [208, 314]],
    sign: [[96, 8], [400, 8], [704, 8], [710, 296], [704, 482], [400, 494], [96, 482], [90, 296]],
    art: [[92, 180], [400, 164], [712, 180], [708, 288], [712, 438], [400, 454], [92, 438], [92, 288]] },
  tall: { W: 336, H: 598, sw: 106, sh: 108, k: 0.8, w: 9,
    town: [[54, 170], [168, 164], [282, 170], [204, 224], [282, 416], [168, 426], [54, 416], [132, 224]],
    sign: [[56, 5], [168, 5], [280, 5], [280, 244], [280, 441], [168, 447], [56, 441], [56, 244]],
    art: [[50, 156], [168, 150], [286, 156], [288, 238], [286, 402], [168, 412], [50, 402], [48, 238]] },
};
for (const s of Object.values(SHAPES)) s.way = curve(s.town, { closed: true, step: 16 });
/** The points a wagon passes from one town to another, the shorter way round. */
export function drive(shape, a, b) {
  const { way } = SHAPES[shape], n = way.length, d = (b - a + NTOWNS) % NTOWNS, dir = d <= NTOWNS / 2 ? 1 : -1, len = (dir > 0 ? d : NTOWNS - d) * 16;
  return Array.from({ length: len / 4 + 1 }, (_, i) => way[(a * 16 + dir * i * 4 + n) % n]);
}

/* What stands in each town, round the middle of its houses: [piece, dx, dy, size]. In the order of the ring. */
const TOWNS = {
  classic: [
    [['hall', 0, 0, 1], ['house', -42, 2, 1], ['tall', 38, 1, 1]], // a market town and its corn exchange
    [['church', 0, 0, 1], ['house', -40, 3, 1], ['house', 44, 3, 0.9]], // a cathedral town
    [['house', -34, 2, 0.9], ['tall', -8, 0, 0.9], ['light', 16, 4, 1], ['boat', 44, 10, 0.9]], // a fishing port
    [['tall', -6, 0, 1.1], ['house', -34, 3, 0.9], ['house', 26, 3, 1], ['tree', 46, 2, 1]], // the inn at the crossroads
    [['mill', 0, 0, 1], ['house', -44, 3, 0.8], ['house', 42, 3, 0.8]], // a mill town
    [['dome', 0, 0, 1, '--sc-roof2:#7fa69a'], ['tree', -40, 2, 1], ['tree', 42, 2, 1]], // a spa
    [['house', -14, 0, 1], ['stage', 26, 2, 0.8], ['boat', -48, 10, 0.8]], // the lake and its bandstand
    [['hill', 4, 6, 1], ['windmill', 8, -20, 0.8], ['house', -24, 1, 0.8], ['house', 34, 2, 0.8]], // a hill town
  ],
  desi: [
    [['hall', 4, 0, 1], ['tall', -32, 2, 1], ['boat', -56, 12, 0.8], ['tall', 42, 2, 0.9]], // Bombay: the theatre by the sea
    [['gate', 0, 0, 0.9], ['flat', -40, 3, 1], ['flat', 40, 3, 0.9]], // Surat
    [['temple', 0, 0, 0.95], ['flat', -38, 2, 0.9], ['flat', 38, 3, 1]], // Ahmedabad
    [['gate', 0, 0, 1.05, '--sc-wall:#e79a86;--sc-wall2:#cf7c69;--sc-stone:#f3c4b0'], ['flat', -42, 3, 0.9, '--sc-wall:#eba793;--sc-wall2:#d58975'], ['flat', 42, 3, 0.9, '--sc-wall:#eba793;--sc-wall2:#d58975']], // Jaipur, the pink city
    [['dome', 0, 0, 1.15, '--sc-wall:#fbf7ee;--sc-wall2:#e6dfd0;--sc-roof2:#f6f1e6'], ['pine', -44, 2, 0.8], ['pine', 44, 2, 0.8]], // Agra
    [['mill', 0, 0, 0.95], ['flat', -42, 3, 0.8], ['flat', 42, 3, 0.8]], // Kanpur's mills
    [['dome', -4, 0, 1, '--sc-roof2:#d8a93a'], ['flat', 38, 3, 0.9], ['gate', -46, 2, 0.6]], // Lucknow
    [['tall', -10, 0, 1.2], ['tall', 14, 0, 1.2], ['flat', 42, 3, 0.8], ['temple', -38, 2, 0.6]], // Indore's palace
  ],
  bangla: [
    [['tall', -22, 1, 1.05], ['hall', 8, 0, 0.8], ['tall', 42, 2, 0.95], ['tall', -44, 3, 0.85]], // চিৎপুর, in the city
    [['chala', 0, 0, 1], ['hut', -38, 3, 0.9], ['hut', 38, 3, 0.9]], // কৃষ্ণনগর
    [['gate', 0, 0, 0.95], ['flat', -40, 3, 0.8], ['palm', 40, 3, 1.1]], // বর্ধমান
    [['chala', -4, 0, 1.1, '--sc-wall:#d98a5f;--sc-roof:#b9562f'], ['hut', 36, 3, 0.9], ['palm', -36, 2, 1.1]], // বাঁকুড়া, terracotta
    [['hut', -26, 1, 1], ['hut', 10, 3, 1.1], ['hay', 38, 3, 0.9], ['palm', -48, 2, 1]], // মেদিনীপুর
    [['temple', 0, 0, 0.9], ['hut', -36, 3, 0.9], ['nouka', 44, 8, 0.8]], // তমলুক, the old port
    [['light', 20, 0, 1], ['hut', -8, 2, 1], ['nouka', -44, 10, 0.9]], // ডায়মন্ড হারবার
    [['hut', 0, 2, 1], ['tree', -28, 0, 1.2], ['tree', 28, 1, 1.1], ['banana', 46, 3, 1]], // বারুইপুর and its orchards
  ],
};
/* The land of each look: water in the corners ([x, y, rx, ry] as shares of the map), a river, what grows there. */
const LAND = {
  classic: { sea: [[1.02, 0.2, 0.17, 0.19], [-0.02, 0.8, 0.19, 0.13]], river: [[0.44, 0.52], [0.52, 0.42], [0.62, 0.38], [0.69, 0.3], [0.8, 0.22], [0.94, 0.2]], grow: ['tree', 'tree', 'pine', 'bush', 'tree', 'cow'], hills: 'hill' },
  desi: { sea: [[-0.02, 0.2, 0.18, 0.2]], river: [[0.46, 0.5], [0.52, 0.6], [0.6, 0.66], [0.68, 0.72], [0.7, 0.84], [0.72, 1.02]], grow: ['bush', 'tree', 'bush', 'palm', 'hay', 'cow'], hills: 'peak' },
  bangla: { sea: [[-0.04, 0.84, 0.24, 0.17], [0.44, 0.44, 0.05, 0.03], [0.62, 0.6, 0.045, 0.025]], river: [[0.7, -0.02], [0.68, 0.16], [0.6, 0.34], [0.5, 0.52], [0.42, 0.62], [0.3, 0.7], [0.1, 0.84]], grow: ['palm', 'tree', 'palm', 'banana', 'hay', 'bush', 'cow'], hills: null },
};

/* The theatre the vale is played in: a swagged pelmet along the top, a row of lit footlights along the bottom. */
function house(W, H, k) {
  const n = Math.round(W / (58 * k)), w = W / n, swag = (d, o) => `M-2-2H${W + 2}V${f(d * 0.45)}${Array.from({ length: n }, (_, i) => `Q${f(W - (i + 0.5) * w)} ${f(d + o)} ${f(W - (i + 1) * w)} ${f(d * 0.45)}`).join('')}z`, f = v => v.toFixed(1);
  const folds = Array.from({ length: n * 4 + 1 }, (_, i) => `M${f(i * w / 4)} 0v${f((i % 4 ? 17 : 9) * k)}`).join('');
  const lamps = Array.from({ length: n }, (_, i) => `<g transform="translate(${f((i + 0.5) * w)} ${f(H - 3 * k)}) scale(${k})"><ellipse class="fl-glow" rx="25" ry="19"/><path class="fl-shell" d="M-10 4a10 10 0 0 1 20 0z"/><circle class="fl-lamp" cy="-6" r="2.600"/></g>`).join('');
  return `<path class="sc-under" d="${swag(30 * k, 12 * k)}" transform="translate(0 4)"/><path class="fl-swag" d="${swag(30 * k, 12 * k)}"/><path class="fl-fold" d="${folds}"/>${lamps}`;
}
/** The land of one shape in one look, as an SVG picture. */
export function landSVG(name, look) {
  const s = SHAPES[name], { W, H, k, w, way } = s, L = LAND[look], seas = L.sea.map(([x, y, a, b]) => [x * W, y * H, a * W, b * H]);
  const flow = curve(L.river.map(([x, y]) => [x * W, y * H])), rw = name === 'wide' ? 17 : 11;
  const inSea = (x, y, by = 0) => seas.some(([a, b, c, d]) => ((x - a) / (c + by)) ** 2 + ((y - b) / (d + by)) ** 2 < 1);
  const free = (x, y) => y > 30 * k && y < H - 6 && x > 16 && x < W - 16 && !inSea(x, y, 16) && near(way, x, y - 4) > w + 10 && near(flow, x, y - 3) > rw + 5
    && !s.sign.some(([a, b]) => Math.abs(x - a) < s.sw / 2 + 4 && y > b - 2 && y < b + s.sh + 14)
    && !s.art.some(([a, b]) => Math.abs(x - a) < 62 * k && y > b - 40 * k && y < b + 14)
    && !(Math.abs(x - W / 2) < (name === 'wide' ? 84 : 46) && Math.abs(y - H * 0.53) < (name === 'wide' ? 44 : 50));
  const hills = L.hills ? [[0.34, 0.45, 0.9], [0.42, 0.4, 1.15], [0.68, 0.64, 0.7]].map(([x, y, z]) => put(L.hills, x * W, y * H, z * (name === 'wide' ? 1 : 0.55))).join('') : '';
  const fields = [[0.36, 0.68, 0.13, 0.1, 1], [0.6, 0.5, 0.12, 0.1, 0], [0.27, 0.32, 0.11, 0.08, 0], [0.55, 0.72, 0.1, 0.07, 1], [0.86, 0.46, 0.12, 0.09, 1], [0.14, 0.46, 0.12, 0.09, 1], [0.32, 0.86, 0.1, 0.1, 0], [0.76, 0.9, 0.1, 0.1, 1], [0.3, 0.08, 0.1, 0.1, 1]]
    .map(([x, y, a, b, c], i) => field(x * W, y * H, a * W, b * H, i + 2, c ? 'sc-field2' : 'sc-field')).join('');
  const water = seas.map((s, i) => sea(...s, i + 4)).join(''), heaps = contours([[0.14, 0.12, 0.13], [0.86, 0.72, 0.15], [0.3, 0.6, 0.11], [0.62, 0.12, 0.1], [0.5, 0.9, 0.13]].map(([x, y, r]) => [x * W, y * H, r * Math.min(W * 1.2, H)]), 5);
  const ripples = []; for (let y = 12; y < H; y += 17) for (let x = 14; x < W; x += 34) if (inSea(x + (y % 2) * 14, y, -14)) ripples.push([x + (y % 2) * 14, y]);
  const list = [...scatter(W, H, name === 'wide' ? 44 : 27, L.grow, free, 3).map(p => [p[0], p[1], p[2], p[3] * (name === 'wide' ? 1 : 0.7)]),
    ...TOWNS[look].flatMap((t, i) => t.map(([p, dx, dy, z, st]) => [p, s.art[i][0] + dx * k, s.art[i][1] + dy * k, z * k, st]))];
  return `<svg class="fl-land ${name}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect class="sc-land" width="${W}" height="${H}"/>${heaps}${fields}${hills}${river(flow, rw)}${water}${ripples.length ? waves(ripples) : ''}
    ${road(way, w, true)}${bridges(way, flow, w, rw, true)}${s.town.map(([x, y]) => `<circle class="fl-node" cx="${x}" cy="${y}" r="${w * 0.75}"/>`).join('')}${stage(W, H, name === 'wide' ? 17 : 9, 3)}${house(W, H, name === 'wide' ? 1 : 0.62)}${puts(list)}${grain(W, H)}</svg>`;
}

/** A company's wagon, its colour and first letter on the cover. */
export const wagonSVG = (seat, mark) => `<g class="fl-cart s${seat}"><path class="b" d="M-13-6h26v4h-26z"/><path class="c" d="M-14-6q-1-17 5-18H9q6 1 5 18z"/><path class="h" d="M13-6l9-2v2l-9 3z"/><circle class="o" cx="-8" cy="0" r="4.500"/><circle class="o" cx="8" cy="0" r="4.500"/><circle class="p" cx="-8" cy="0" r="1.200"/><circle class="p" cx="8" cy="0" r="1.200"/><text y="-10">${mark}</text></g>`;
