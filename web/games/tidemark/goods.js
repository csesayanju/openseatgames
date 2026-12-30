// The goods of Tidemark as cut paper cargo (64 by 36): sacks, baskets, crates and bolts, packed the way of each look.
// Used on the boats, in your hand and on the goods that fly between them (view.js).
const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
const l = (d, s, w = 1.3) => `<path class="l" d="${d}" stroke="${s}" stroke-width="${w}"/>`;
const at = (list, f) => list.split(' ').map((q, i) => f(...q.split(',').map(Number), i)).join('');
const sack = (x, y, f) => p(`M${x - 9} ${y}q-3-9 2-14h14q5 5 2 14-9 2-18 0z`, f) + p(`M${x - 5} ${y - 14}l-2-4h14l-2 4z`, f) + l(`M${x - 5} ${y - 14}h10`, '#7A4A22', 1.8) + l(`M${x - 5} ${y - 8}v5M${x} ${y - 9}v6M${x + 5} ${y - 8}v5`, '#C79B52', 1);
const basket = (f = '#C98E4A') => p('M10 19h44l-6 16H16z', f) + l('M12 24q20 4 40 0M14 29q18 4 36 0M22 20l3 15M32 21v14M42 20l-3 15', '#8A5426', 1.1) + p('M8 17h48v4H8z', '#E3B06A');
const mango = (x, y, f = '#F2A02C') => p(`M${x - 6} ${y}q0-8 7-8 7 1 6 8-2 6-8 5-5-1-5-5z`, f) + l(`M${x + 1} ${y - 8}l2-3`, '#4E8A3C', 1.6) + l(`M${x - 3} ${y - 3}q1-2 3-2`, '#FFE3A0', 1.3);
const fish = (x, y, t, f = '#9FC4DC') => `<g transform="translate(${x} ${y}) rotate(${t})">${p('M-13 0Q-4-8 7-1l6-5-1 12-5-5Q-4 8-13 0z', f)}${l('M-6-3q2 3 0 6M-1-4q2 4 0 8', '#3F6E90', 1)}<circle cx="-9" cy="-1" r="1.1" fill="#1D2A36"/></g>`;
const chest = (x, y, f) => p(`M${x - 11} ${y - 15}h22v15h-22z`, f) + p(`M${x - 6} ${y - 11}h12v7h-12z`, '#F6EBD2') + p(`M${x} ${y - 10.5}q4 2 1 6-5-1-1-6z`, '#4E8A3C') + l(`M${x - 11} ${y - 12.5}h22M${x - 11} ${y - 2.5}h22`, '#5A3A1C', 1.1);
const bolt = (x, y, w, f, g) => p(`M${x - w} ${y - 9}h${2 * w}q4 4.5 0 9h-${2 * w}q-4-4.5 0-9z`, f) + `<ellipse cx="${x + w}" cy="${y - 4.5}" rx="2.8" ry="4.5" fill="#FFF3DA"/><circle cx="${x + w}" cy="${y - 4.5}" r="1.2" fill="${g}"/>` + l(`M${x - w + 3} ${y - 6.5}h${2 * w - 8}M${x - w + 3} ${y - 2.5}h${2 * w - 8}`, g, 1.2);
const sheaf = (x, y) => p(`M${x - 5} ${y}l2-9-7-12q8-6 11 0 3-6 10 0l-6 12 2 9z`, '#E3B540') + l(`M${x - 4} ${y - 9}h8`, '#8A4A22', 2.2) + l(`M${x - 5} ${y - 19}l3 8M${x + 1} ${y - 20}v9M${x + 7} ${y - 19}l-4 8`, '#B5832A', 1);
const fold = (x, y, f, g) => p(`M${x - 13} ${y - 7}h26q2 3.5 0 7h-26q-2-3.5 0-7z`, f) + p(`M${x + 4} ${y - 7}h5v7h-5z`, g);
const DRAW = {
  rice: { '': () => sack(18, 35, '#EAD3A2') + sack(46, 35, '#EAD3A2') + sack(32, 27, '#F3E2BC'), desi: () => sack(18, 35, '#D98E62') + sack(46, 35, '#D98E62') + sack(32, 27, '#E6A67C'), bangla: () => sheaf(16, 35) + sheaf(48, 35) + sheaf(32, 34) },
  mango: { '': () => at('20,15 32,13 44,15 26,19 38,19', mango2) + basket(), desi: () => at('20,15 32,12 44,15 26,19 38,19', (x, y) => mango(x, y, '#F7B52C')) + basket('#B5793A'), bangla: () => at('20,15 32,12 44,15 26,19 38,19', (x, y, i) => mango(x, y, i % 2 ? '#B9C24A' : '#F2B33C')) + basket('#A8C878') },
  fish: { '': () => fish(20, 14, -34) + fish(34, 11, -20) + fish(46, 15, -40) + p('M8 20h48v15H8z', '#B98A55') + l('M8 25h48M8 30h48', '#7A4F28', 1.3) + p('M12 20h4v15h-4zM48 20h4v15h-4z', '#8A5E34'), desi: () => fish(20, 14, -30, '#F0A08A') + fish(34, 11, -20, '#9FC4DC') + fish(46, 15, -40, '#F0A08A') + basket('#C98E4A'), bangla: () => p('M4 30Q18 20 32 22T60 28Q48 37 32 36T4 30z', '#6FA653') + fish(26, 26, 6, '#D5E2EA') + fish(40, 19, -8, '#D5E2EA') + fish(22, 16, -4, '#C3D5E0') },
  tea: { '': () => chest(20, 35, '#A8743A') + chest(45, 35, '#A8743A') + chest(32, 19, '#C08A4A'), desi: () => chest(20, 35, '#8A3A2E') + chest(45, 35, '#8A3A2E') + chest(32, 19, '#B5523E'), bangla: () => basket('#B5793A') + at('16,16 23,12 31,14 38,11 46,15 28,18 41,18', (x, y, i) => p(`M${x} ${y + 3}q-6-7 1-11 6 5-1 11z`, i % 2 ? '#7DB45A' : '#4E8A3C')) + chest(52, 35, '#8A5A2E') },
  silk: { '': () => bolt(30, 35, 20, '#A8327A', '#F2C14E') + bolt(32, 25.5, 17, '#3F6FB0', '#FFF3DA') + bolt(31, 16, 13, '#D9774A', '#FFF3DA'), desi: () => fold(32, 35, '#B0246A', '#F2C14E') + fold(32, 27.5, '#2F8A6A', '#F2C14E') + fold(32, 20, '#E8842A', '#F2C14E') + fold(32, 12.5, '#6A2E9A', '#F2C14E'), bangla: () => fold(32, 35, '#FFF6E4', '#C8263A') + fold(32, 27.5, '#C8263A', '#F2C14E') + fold(32, 20, '#F2E3C0', '#2F6FB0') + bolt(32, 12, 12, '#D9A24A', '#8A3A1E') },
};
function mango2(x, y) { return mango(x, y); }
export const goodArt = (g, look = '') => `<svg class="tm-art" viewBox="0 0 64 37" aria-hidden="true">${(DRAW[g][look] || DRAW[g][''])()}</svg>`;
