// Little botanical drawings for Glasshouse: one shape per kind of plant (daisy, tulip, cactus,
// fern, water lily…), coloured by the element the plant gives (the SVG's `color`) with green
// leaves (--leaf). Also simple portraits of the visiting naturalists.
// Everything is drawn here as SVG, so there are no image files to download.

const LEAF = 'style="fill:var(--leaf,#3F8A55)"', STEM = 'fill="none" style="stroke:var(--leaf,#3F8A55)" stroke-linecap="round"';
const BLOOM = 'fill="currentColor"', HEART = 'style="fill:var(--honey,#C99312)"', WOOD = 'style="fill:var(--trunk,#7A5232)"';
const petals = (cx, cy, n, len, w, off = 0, attr = BLOOM) => Array.from({ length: n }, (_, i) =>
  `<ellipse cx="${cx}" cy="${cy - len}" rx="${w}" ry="${len}" transform="rotate(${off + (360 / n) * i} ${cx} ${cy})" ${attr}/>`).join('');
const leaf = (x, y, dx, dy, bulge = 0.45) => { // a leaf from (x,y) to (x+dx,y+dy)
  const nx = -dy * bulge, ny = dx * bulge;
  return `<path d="M${x} ${y}q${dx / 2 + nx} ${dy / 2 + ny} ${dx} ${dy}q${-dx / 2 - nx} ${-dy / 2 - ny} ${-dx} ${-dy}z" ${LEAF}/>`;
};

/** Plant shapes, viewBox 0 0 48 56 (ground at the bottom). */
const SHAPES = {
  daisy: `<path d="M24 56V22" ${STEM} stroke-width="2.4"/>${leaf(24, 46, -13, -8)}${leaf(24, 38, 12, -7)}${petals(24, 16, 12, 8, 2.7)}<circle cx="24" cy="16" r="5" ${HEART}/>`,
  cup: `<path d="M24 56V24" ${STEM} stroke-width="2.4"/>${leaf(24, 56, -10, -26, 0.3)}${leaf(24, 56, 11, -22, 0.3)}<path d="M14 9c0 12 4 17 10 17s10-5 10-17l-5 5-5-8-5 8z" ${BLOOM}/>`,
  trumpet: `<path d="M8 56C8 34 18 14 42 8" ${STEM} stroke-width="2.2"/>${leaf(10, 40, -9, -7)}${leaf(14, 28, 10, -3)}${leaf(26, 14, -2, -10)}
    ${[[20, 19, 1], [36, 10, 1.15]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0v4" ${STEM} stroke-width="1.6"/><path d="M-1.6 4L-6.5 18Q-3.5 16 -2 19Q0 16.5 2 19Q3.5 16 6.5 18L1.6 4z" ${BLOOM}/></g>`).join('')}`,
  cactus: `<path d="M19 56V15a5 5 0 0 1 10 0v41z" ${LEAF}/><path d="M19 38h-5a3.5 3.5 0 0 1-3.5-3.5V24a3 3 0 0 1 6 0v8h2.5zM29 30h5a3 3 0 0 0 3-3v-9a3 3 0 0 0-6 0v6h-2z" ${LEAF}/>
    <path d="M24 14v38M21.5 18v34M26.5 18v34" style="stroke:var(--panel,#fff)" stroke-width=".7" opacity=".45"/>${petals(24, 9, 7, 4, 2)}<circle cx="24" cy="9" r="2" ${HEART}/>`,
  rosette: `${[-75, -50, -25, 0, 25, 50, 75].map(a => `<path d="M24 54l-3.5-4 3.5-${a % 50 === 0 ? 34 : 28} 3.5 ${a % 50 === 0 ? 34 : 28}z" transform="rotate(${a} 24 54)" ${LEAF}/>`).join('')}
    ${petals(24, 30, 6, 4, 2.2)}<circle cx="24" cy="30" r="2" ${HEART}/>`,
  tree: `<path d="M21 56l1-18-6-6 2-1 5 4 1-9h2l1 10 5-5 2 1-6 7 1 17z" ${WOOD}/><circle cx="15" cy="22" r="10" ${LEAF}/><circle cx="33" cy="22" r="10" ${LEAF}/><circle cx="24" cy="13" r="11" ${LEAF}/>
    ${[[14, 18], [28, 10], [34, 24], [20, 24], [24, 6], [38, 17]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" ${BLOOM}/>`).join('')}`,
  conifer: `<rect x="22" y="44" width="4" height="12" ${WOOD}/><path d="M24 2l9 14h-5l10 13h-6l11 16H5l11-16h-6l10-13h-5z" ${LEAF}/>${[[18, 33], [30, 26], [22, 20], [32, 39]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.4" ${BLOOM}/>`).join('')}`,
  fern: `${[-38, -12, 14, 38].map(a => `<g transform="rotate(${a} 24 56)"><path d="M24 56C24 40 24 22 25 8" ${STEM} stroke-width="1.6"/>${Array.from({ length: 7 }, (_, i) => { const y = 48 - i * 6, s = 6 - i * 0.7; return `<ellipse cx="${24 - s}" cy="${y}" rx="${s}" ry="1.7" ${LEAF}/><ellipse cx="${24 + s}" cy="${y}" rx="${s}" ry="1.7" ${LEAF}/>`; }).join('')}</g>`).join('')}
    <path d="M24 56c0-8 0-14 2-18a3.5 3.5 0 1 0-3.5-3" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"/>`,
  lily: `<path d="M4 50c0-5 9-8 20-8s20 3 20 8-9 6-20 6-20-1-20-6z" ${LEAF}/><path d="M24 50l-3-8h6z" style="fill:var(--pane,#fff)"/>
    ${[-62, -31, 0, 31, 62].map(a => `<ellipse cx="24" cy="33" rx="3.6" ry="10" transform="rotate(${a} 24 43)" ${BLOOM}/>`).join('')}${[-45, 0, 45].map(a => `<ellipse cx="24" cy="36" rx="2.6" ry="7" transform="rotate(${a} 24 43)" ${BLOOM} opacity=".75"/>`).join('')}<circle cx="24" cy="41" r="2.4" ${HEART}/>`,
  grass: `${[[6, -16], [12, -6], [18, -12], [24, 0], [30, 10], [36, 6], [42, 16]].map(([x, b]) => `<path d="M24 56Q${x} 34 ${x + b * 0.4} ${10 + Math.abs(b) * 0.8}" ${STEM} stroke-width="1.8"/><ellipse cx="${x + b * 0.4}" cy="${8 + Math.abs(b) * 0.8}" rx="1.8" ry="4.5" transform="rotate(${b} ${x + b * 0.4} ${8 + Math.abs(b) * 0.8})" ${BLOOM}/>`).join('')}`,
  bamboo: `${[[13, 8], [24, 2], [35, 12]].map(([x, y]) => `<rect x="${x - 2.5}" y="${y}" width="5" height="${56 - y}" rx="2" ${LEAF}/>${[0, 1, 2, 3, 4].filter(k => y + 10 + k * 11 < 54).map(k => `<rect x="${x - 3}" y="${y + 10 + k * 11}" width="6" height="2" rx="1" ${BLOOM}/>`).join('')}`).join('')}
    ${leaf(13, 14, -11, -4)}${leaf(24, 9, 12, -5)}${leaf(35, 20, 11, -2)}${leaf(24, 22, -11, 3)}`,
  root: `<path d="M2 30h44" style="stroke:var(--trunk,#7A5232)" stroke-width="1.5" stroke-dasharray="2 3"/>${leaf(24, 28, -12, -18, 0.3)}${leaf(24, 28, 0, -24, 0.25)}${leaf(24, 28, 12, -18, 0.3)}
    <path d="M24 28c-8 0-10 7-8 13 1.5 4.5 5 8 7 14 1-6 6-9 8-14 2-6 0-13-7-13z" ${BLOOM}/><path d="M23.5 55l.5 1" ${STEM}/>`,
  spike: `<path d="M24 56V8" ${STEM} stroke-width="2"/>${leaf(24, 56, -9, -22, 0.22)}${leaf(24, 56, 9, -20, 0.22)}
    ${Array.from({ length: 8 }, (_, i) => `<ellipse cx="${24 + (i % 2 ? 3.5 : -3.5)}" cy="${8 + i * 4}" rx="${2.4 + i * 0.25}" ry="2.2" ${BLOOM}/>`).join('')}<ellipse cx="24" cy="6" rx="2" ry="3" ${BLOOM}/>`,
  vine: `<path d="M4 56C6 30 20 14 44 10" ${STEM} stroke-width="2.2"/>${leaf(8, 40, 9, -4)}${leaf(16, 25, -8, -6)}${leaf(28, 16, 4, 9)}${leaf(38, 11, 6, -8)}
    ${[[10, 30], [22, 18], [34, 12], [44, 14], [16, 42]].map(([x, y]) => `${petals(x, y, 5, 3.3, 2.3)}<circle cx="${x}" cy="${y}" r="1.4" ${HEART}/>`).join('')}`,
  bigbloom: `<path d="M24 56V30" ${STEM} stroke-width="2.6"/>${leaf(24, 50, -16, -6)}${leaf(24, 44, 15, -6)}${petals(24, 22, 5, 11, 7.5, 0)}${petals(24, 22, 5, 6, 4, 36, `${BLOOM} opacity=".7"`)}<circle cx="24" cy="22" r="4" ${HEART}/>`,
  orchid: `<path d="M10 56c0-20 8-36 26-44" ${STEM} stroke-width="2"/>${leaf(10, 54, -8, -10, 0.35)}${leaf(10, 54, 12, -6, 0.35)}
    ${[[34, 13, 1], [22, 26, .85]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${petals(0, 0, 3, 7, 3, 0)}${petals(0, 0, 2, 7, 4, 120)}<path d="M-3 1q3 9 6 0z" ${HEART}/></g>`).join('')}`,
  pitcher: `<path d="M6 56c4-6 10-8 16-6" ${STEM} stroke-width="2"/>${leaf(6, 56, 14, -14)}<path d="M20 52c-4-6-3-24 1-34h12c4 10 5 28 1 34z" ${BLOOM}/><ellipse cx="27" cy="18" rx="7" ry="2.5" style="fill:var(--ink,#222)" opacity=".5"/><path d="M33 17c4-4 9-5 11-3-3 0-6 2-9 5z" ${BLOOM}/>`,
  spathe: `${leaf(24, 56, -18, -16)}${leaf(24, 56, 18, -16)}<path d="M24 54c-12-4-14-20-6-40 4 10 12 14 12 26 0 6-2 11-6 14z" ${BLOOM}/><path d="M24 50c-2-10-1-24 1-42 2 18 2 32-1 42z" ${HEART}/>`,
  herb: `<path d="M24 56V14M24 40l-8-8M24 30l8-8" ${STEM} stroke-width="2"/>${[[24, 46, -1], [24, 46, 1], [24, 34, -1], [24, 34, 1], [24, 22, -1], [24, 22, 1], [16, 32, -1], [32, 22, 1]].map(([x, y, s]) => leaf(x, y, s * 11, -5, 0.5)).join('')}
    ${[[24, 11], [20, 13], [28, 13], [32, 19], [16, 29]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" ${BLOOM}/>`).join('')}`,
};

const KIND = {
  daisy: ['Marigold', 'Zinnia', 'Calendula', 'Cosmos', 'Gazania', 'Sunflower', 'Dandelion', 'Yarrow', 'Red Clover'],
  cup: ['Poppy', 'Blue Flag Iris', 'Marsh Violet', 'Crocus', 'Tulip', 'Saffron Crocus', 'Evening Primrose'],
  trumpet: ["Four O'Clock", 'Nicotiana', 'Moonflower', 'Datura', "Angel's Trumpet"],
  cactus: ['Saguaro', 'Night-blooming Cereus'],
  rosette: ['Agave', 'Portulaca', 'Welwitschia'],
  tree: ['Dragon Blood Tree', 'Baobab', 'Truffle Oak', 'Ancient Ginkgo', 'Sugar Maple', 'Olive', 'Kapok Tree', 'Red Mangrove'],
  conifer: ['Wollemi Pine', 'Giant Sequoia', 'Bristlecone Pine', 'Cedar of Lebanon'],
  fern: ['Maidenhair Fern', 'Tree Fern', 'Moonwort'],
  lily: ['Duckweed', 'Water Lily', 'Sacred Lotus', 'Giant Water Lily'],
  grass: ['Sedge', 'Papyrus', 'Foxtail', 'Blue Fescue', 'Pampas Grass', 'Horsetail'],
  bamboo: ['Giant Bamboo'],
  root: ['Radish', 'Wild Garlic', 'Beetroot', 'Turnip', 'Shallot', 'Ginseng', 'Wasabi', 'Ginger', 'Turmeric', 'Mandrake', 'Taro'],
  spike: ['Lavender', 'Thistle', 'Night Stock', "Dame's Rocket", 'Tuberose', 'Night Gladiolus'],
  vine: ['Bougainvillea', 'Lantana', 'Clematis', 'Wisteria', 'Night Jasmine', 'Night Phlox', 'Milkweed'],
  bigbloom: ['Hibiscus', 'King Protea', 'Tree Peony', 'Rafflesia'],
  orchid: ['Ghost Orchid', 'Kadupul', 'Black Bat Flower'],
  pitcher: ['Pitcher Plant'],
  spathe: ['Corpse Flower', 'Bird of Paradise'],
  herb: ['Spearmint', 'Watercress', 'Silver Sage', 'Cotton'],
};
const BY_NAME = {};
Object.entries(KIND).forEach(([k, names]) => names.forEach(n => { BY_NAME[n] = k; }));
/** Which shape a plant is drawn with. */
export const plantKind = name => BY_NAME[name] || 'daisy';

/** Sprite of every plant shape (put it on the page once, then use plantSVG). */
export const PLANT_SPRITES = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">${Object.entries(SHAPES)
  .map(([k, s]) => `<symbol id="gh-p-${k}" viewBox="0 0 48 56">${s}</symbol>`).join('')}</svg>`;
/** A plant drawing; its blooms take the CSS `color` of the element around it. */
export const plantSVG = (name, cls = 'plant') => `<svg class="${cls}" aria-hidden="true" width="48" height="56" viewBox="0 0 48 56"><use href="#gh-p-${plantKind(name)}"/></svg>`;

/* ---------- naturalist portraits ---------- */
const SKIN = ['#8D5524', '#F1C27D', '#E0AC69', '#C68642', '#FFDBAC', '#A0673A', '#D9A066', '#F5CBA7', '#B77B4B', '#EAC086'];
const HAIR = ['#1E140D', '#6B4A2B', '#D8C9A3', '#2B1B12', '#1A1A1A', '#8B5A2B', '#3A2618', '#B85C2E', '#2E1F14', '#9AA0A6'];
// [hat or hair style, prop] per naturalist, in the engine's order
const LOOK = [['wide', 'fern'], ['cap', 'seed'], ['beanie', 'flower'], ['wide', 'orchid'], ['bob', 'moss'], ['bun', 'root'], ['turban', 'crocus'], ['short', 'book'], ['wide', 'fern'], ['bun', 'moon']];
function hatHTML(style, hair) {
  switch (style) {
    case 'wide': return `<path d="M5 17c4-2 9-3 15-3s11 1 15 3c-3 1-8 1.5-15 1.5S8 18 5 17z" fill="#8A6A3B"/><path d="M12 15c0-6 3-9 8-9s8 3 8 9z" fill="#A8834A"/><path d="M12 14h16v1.6H12z" fill="#5B3F1E"/>`;
    case 'cap': return `<path d="M11 15c0-6 4-9 9-9s9 3 9 9z" fill="#2E6B48"/><path d="M26 15h9c0 1.5-2 2-5 2h-4z" fill="#245639"/>`;
    case 'beanie': return `<path d="M11 16c0-7 4-10 9-10s9 3 9 10z" fill="#C2412D"/><rect x="10.5" y="14" width="19" height="3.5" rx="1.5" fill="#9E3222"/><circle cx="20" cy="5.5" r="2.2" fill="#EAD8C0"/>`;
    case 'turban': return `<path d="M10.5 17c-1-8 4-12 9.5-12s10.5 4 9.5 12c-2-2-6-3-9.5-3s-7.5 1-9.5 3z" fill="#D39A1A"/><path d="M13 9c4 2 10 2 14 0" stroke="#A8770F" stroke-width="1.2" fill="none"/>`;
    case 'bun': return `<path d="M11.5 19c-1-8 3-12 8.5-12s9.5 4 8.5 12c-1-4-4-6-8.5-6s-7.5 2-8.5 6z" fill="${hair}"/><circle cx="20" cy="6" r="4" fill="${hair}"/>`;
    case 'bob': return `<path d="M10.5 24c-2-10 2-17 9.5-17s11.5 7 9.5 17c-1-3-1-7-2-9-2 1-6 1-8 1s-6 0-8-1c-1 2-1 6-2 9z" fill="${hair}"/>`;
    default: return `<path d="M11.5 18c-1-7 3-11 8.5-11s9.5 4 8.5 11c-1-3-4-5-8.5-5s-7.5 2-8.5 5z" fill="${hair}"/>`;
  }
}
const PROP = {
  fern: `<path d="M33 38c0-6 1-11 3-15" style="stroke:var(--leaf,#3F8A55)" stroke-width="1.4" fill="none"/>${[0, 1, 2, 3].map(i => `<ellipse cx="${33.5 + i * .5 - 2}" cy="${35 - i * 3.5}" rx="2" ry=".9" style="fill:var(--leaf,#3F8A55)"/><ellipse cx="${34.5 + i * .5 + 1.5}" cy="${35 - i * 3.5}" rx="2" ry=".9" style="fill:var(--leaf,#3F8A55)"/>`).join('')}`,
  seed: '<rect x="30" y="29" width="8" height="10" rx="1.5" fill="#D9C59A"/><path d="M30 32h8" stroke="#A8834A"/><circle cx="34" cy="35.5" r="1.4" fill="#86532F"/>',
  flower: `<path d="M34 39v-9" style="stroke:var(--leaf,#3F8A55)" stroke-width="1.3"/>${petals(34, 28, 5, 2.2, 1.5, 0, 'fill="#6E8FD8"')}<circle cx="34" cy="28" r="1.2" fill="#F2C04A"/>`,
  orchid: `<path d="M33 39c0-4 1-7 3-9" style="stroke:var(--leaf,#3F8A55)" stroke-width="1.3" fill="none"/>${petals(36, 28, 3, 2.6, 1.4, 0, 'fill="#E8D8F0"')}<circle cx="36" cy="28.5" r="1.1" fill="#C2412D"/>`,
  moss: '<ellipse cx="34" cy="36" rx="5" ry="3" style="fill:var(--leaf,#3F8A55)"/><path d="M30 33l1.5-2 1.5 2 1.5-2.5 1.5 2.5 1.5-2" style="stroke:var(--leaf,#3F8A55)" stroke-width="1" fill="none"/>',
  root: '<path d="M34 28c-3 0-4 3-3 6s2 4 3 7c1-3 2-4 3-7s0-6-3-6z" fill="#D9A066"/><path d="M33 28l-2-4M35 28l2-4" style="stroke:var(--leaf,#3F8A55)" stroke-width="1.3"/>',
  crocus: `<path d="M34 39v-7" style="stroke:var(--leaf,#3F8A55)" stroke-width="1.3"/><path d="M31 26c0 5 1.5 6.5 3 6.5s3-1.5 3-6.5l-1.5 1.5-1.5-2.5-1.5 2.5z" fill="#8E5BC2"/><path d="M34 31v-3" stroke="#D9441C" stroke-width="1"/>`,
  book: '<rect x="29" y="29" width="10" height="9" rx="1" fill="#2E6B48"/><path d="M34 29v9" stroke="#1E4A31"/><path d="M31 32l2 1M35 32l2 1" stroke="#9CC3A8" stroke-width=".8"/>',
  moon: '<path d="M36 26a5 5 0 1 0 3.2 8.6A4.3 4.3 0 0 1 36 26z" fill="#E8D8A0"/>',
};
/** A portrait of naturalist n (index into the engine's NATS). */
export function natPortrait(n) {
  const [style, prop] = LOOK[n % LOOK.length], skin = SKIN[n % SKIN.length], hair = HAIR[n % HAIR.length];
  return `<svg class="nat-pic" width="30" height="30" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" style="fill:color-mix(in srgb,var(--leaf,#3F8A55) 18%,var(--panel,#fff))"/>
    <path d="M6 40c1-8 7-12 14-12s13 4 14 12z" fill="${['#5B7F67', '#8A6A3B', '#4A6FA5', '#7A4E8C', '#6B8F3C', '#A8543A', '#3F7F7A', '#5E5A8F', '#7F6A3B', '#3A4D7A'][n % 10]}"/>
    <rect x="17" y="24" width="6" height="5" fill="${skin}"/><circle cx="20" cy="18" r="7.5" fill="${skin}"/>
    <circle cx="17.3" cy="18.6" r=".9" fill="#2B1B12"/><circle cx="22.7" cy="18.6" r=".9" fill="#2B1B12"/><path d="M18 22.2q2 1.4 4 0" stroke="#7A3E22" stroke-width=".9" fill="none" stroke-linecap="round"/>
    ${hatHTML(style, hair)}${PROP[prop]}</svg>`;
}
