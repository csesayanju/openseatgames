// Preview 3, paper theatre: every cover is a stack of cut paper. The title is printed on the top sheet; each sheet
// below has a smaller opening, lit from behind, and the scene stands at the bottom of it.
import { P, L, C, E, R, G, T, rep, stars, COVERS, FRAME } from './covers-base.js?v=my93iful';
import { withStills } from './still.js?v=my93iful';

const part = (id, c) => { const s = COVERS[id](), i = s.indexOf(`<g class="${c}">`); let d = 0; const re = /<g[ >]|<\/g>/g; re.lastIndex = i; for (let m; (m = re.exec(s));) { d += m[0] === '</g>' ? -1 : 1; if (!d) return s.slice(i + `<g class="${c}">`.length, re.lastIndex - 4); } return ''; };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const tri = a => 2 / Math.PI * Math.asin(Math.sin(a));
/** Openings as r(angle), 0 to 1, by what the paper is cut into. */
const EDGE = {
  cloud: (a, k) => .9 + .13 * Math.abs(Math.sin(a * 4.500 + k)), rock: (a, k) => .93 + .1 * tri(a * 7 + k * 2) + .05 * tri(a * 13 + k), leaf: (a, k) => .9 + .13 * Math.pow(Math.abs(Math.sin(a * 6 + k * .8)), .55), wave: (a, k) => .95 + .06 * Math.sin(a * 6 + k * 1.500),
  gear: (a, k) => .9 + .1 * Math.max(-1, Math.min(1, 3.500 * Math.sin(a * 12 + k * .6))), petal: (a, k) => .84 + .18 * Math.abs(Math.cos(a * 4 + k * Math.PI / 4)), star: (a, k) => .9 + .12 * tri(a * 12 + k * Math.PI), round: () => 1, flame: (a, k) => .92 + .09 * Math.sin(a * 5 + k) + .06 * tri(a * 9 - k * 2),
  scallop: (a, k) => .93 + .08 * Math.abs(Math.sin(a * 9 + k * .5)) };
const hole = (kind, cx, cy, rx, ry, k) => { const f = EDGE[kind], n = 144; let d = ''; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, r = f(a, k); d += `${i ? 'L' : 'M'}${(cx + rx * r * Math.sin(a)).toFixed(1)} ${(cy - ry * r * Math.cos(a)).toFixed(1)}`; } return d + 'z'; };
const arch = (cx, cy, rx, ry) => `M${cx - rx} 270V${(cy - ry + rx).toFixed(1)}a${rx} ${rx} 0 0 1 ${2 * rx} 0V270z`;
const curtain = (cx, cy, rx, ry, k) => `M${cx - rx * .55} ${cy - ry}Q${cx} ${cy - ry + 14} ${cx + rx * .55} ${cy - ry}C${cx + rx * .7} ${cy} ${cx + rx} ${cy + 20} ${cx + rx * 1.050} 270H${cx - rx * 1.050}C${cx - rx} ${cy + 20} ${cx - rx * .7} ${cy} ${cx - rx * .55} ${cy - ry}z`;
const key = (cx, cy, rx) => { const r = rx * .62; return `M${cx - r * .5} ${cy - 6 + r * .7}A${r} ${r} 0 1 1 ${cx + r * .5} ${cy - 6 + r * .7}L${cx + rx * .82} 270H${cx - rx * .82}z`; };
const hills = (cx, cy, rx, ry, k) => `M-30 ${cy - ry * .2}L${cx - rx * .7} ${cy - ry * .75}L${cx - rx * .3} ${cy - ry * .45}L${cx + rx * .1} ${cy - ry}L${cx + rx * .5} ${cy - ry * .5}L${cx + rx * .8} ${cy - ry * .8}L230 ${cy - ry * .2}V270H-30z`;

/** kind of cut, colours from the top sheet to the deepest, the light, the scene's size and place, extra pieces. */
const S = {
  deedham: ['scallop', '#8E2F2B', '#F6B469', '#FFF1C9', { s: .8, y: 4, only: 'b', ink: 0 }], pollbury: ['star', '#4A2A86', '#C98BEA', '#FFF0B8', { s: .84, y: 10 }],
  farholm: ['wave', '#17505C', '#9AD6D2', '#FFF8DC', { s: .84, y: 6 }], railspan: ['cloud', '#0B4B4A', '#F0A070', '#FFF0C4', { s: .8, y: 6, only: 'b' }],
  tilewick: ['leaf', '#2E6A45', '#CDE8A0', '#FFF3D6', { s: .78, y: 2 }], marchmoor: ['flame', '#3A1C4C', '#E07A5A', '#FFE3A6', { s: .86, y: 4 }],
  glasshouse: ['leaf', '#0F4F46', '#A8DDB0', '#FFF7CF', { s: .84, y: 4, only: 'b' }], tidemark: ['wave', '#A8432A', '#FFC27A', '#FFF3C9', { s: .84, y: 4 }],
  fogbound: ['cloud', '#0C2636', '#7FB0C0', '#FFF0BA', { s: .84, y: 4 }], emberdeep: ['rock', '#2C1710', '#C8693A', '#FFD98A', { s: .84, y: 2, only: 'b' }],
  kitefall: ['cloud', '#1D5BA8', '#BFE3FA', '#FFFBEA', { s: .84, y: 4 }], ironvale: ['gear', '#4A1E1C', '#E58A52', '#FFE7B0', { s: .82, y: 4, a: 1 }],
  steamreach: ['cloud', '#1F4A3C', '#A9CFAE', '#FFF1CC', { s: .84, y: 2 }], nightfeast: ['scallop', '#1E1540', '#9A5BC0', '#FFDD9A', { s: .8, y: 4 }],
  loomhall: ['petal', '#33205E', '#E08AA0', '#FFF0CC', { s: .82, y: 2, bird: 1 }], footlight: ['curtain', '#7A1024', '#F0905A', '#FFF0BC', { s: .86, y: -2, only: 'b', a: 1 }],
  dawnchalk: ['petal', '#1C2547', '#F28A5C', '#FFF1C4', { s: .8, y: 2, flower: 1 }], floodward: ['wave', '#0D3046', '#6FB7CE', '#FFE9B0', { s: .86, y: 2 }],
  glimpse: ['key', '#3E2212', '#D09A48', '#FFE7A8', { s: .84, y: 0, eye: 1 }], hopnight: ['star', '#1D1440', '#C05AA8', '#FFE39A', { s: .82, y: 4, wheel: 1 }],
  shoalhold: ['wave', '#12505F', '#8FD3CC', '#FFF6D0', { s: .82, y: -2 }], masterhall: ['arch', '#6A3512', '#EDB860', '#FFF6D4', { s: .8, y: 2 }],
};
const FILT = `<filter id="pw" x="-30" y="-30" width="260" height="310" filterUnits="userSpaceOnUse"><feDropShadow dx="0" dy="-.700" stdDeviation="0" flood-color="#fff" flood-opacity=".4" result="e"/><feDropShadow in="e" dx="1.500" dy="4" stdDeviation="3.200" flood-color="#1a0a10" flood-opacity=".6"/></filter>
  <filter id="pp" x="-30" y="-30" width="260" height="310" filterUnits="userSpaceOnUse"><feDropShadow dx="0" dy="-.600" stdDeviation="0" flood-color="#fff" flood-opacity=".7" result="e"/><feDropShadow in="e" dx="2" dy="4" stdDeviation="2" flood-color="#1a0a10" flood-opacity=".5"/></filter>
  <filter id="pg" x="-30" y="-30" width="260" height="310" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".5 .7" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .55 0 0 0 -.2"/></filter>`;
/** A piece of paper: its own shadow and lit edge. */
const piece = (...b) => `<g filter="url(#pp)">${b.join('')}</g>`;

const EXTRA = {
  flower: () => rep(8, i => piece(T(`translate(100 154) rotate(${i * 45})`, P('M0-8C-17-24-14-46 0-60 14-46 17-24 0-8z', ['#D7304A', '#7A2E8A', '#F08A4B', '#2F8F86'][i % 4]), P('M0-16C-8-26-6-40 0-48 6-40 8-26 0-16z', '#FFE9C0')))) + piece(C(100, 154, 13, '#F6C343')) + piece(C(100, 154, 7, '#fff')),
  wheel: () => piece(`<g class="spin slow" style="transform-origin:100px 142px">${C(100, 142, 48, 'none', 'stroke="#FFF1D0" stroke-width="6"')}${rep(8, i => L('M0 0V-46', '#F6C343', 3, `transform="translate(100 142) rotate(${i * 45})"`))}${rep(8, i => C(+(100 + 49 * Math.sin(i * .7854)).toFixed(1), +(142 - 49 * Math.cos(i * .7854)).toFixed(1), 9, ['#E4572E', '#F6C343', '#2F8F86', '#D7204F'][i % 4]))}${C(100, 142, 11, '#D7204F')}</g>`) + piece(P('M96 142L76 236h10l14-70 14 70h10L104 142z', '#5B3B9C')) + piece(T('translate(58 212)', R(-20, -16, 40, 40, '#FFE3A6'), P('M-26-16l6-18h40l6 18z', '#E4572E'), P('M-13-16l3-18h8l-1 18zM6-16L5-34h8l4 18z', '#FFF6E2'))) + piece(rep(4, i => T(`translate(${124 + i * 13} ${222 + (i % 2) * 5}) scale(.7)`, P('M-4-14h8l6 40h-20z', ['#7A4FB0', '#9A6FD0'][i % 2]), C(0, -19, 8, ['#7A4FB0', '#9A6FD0'][i % 2])))),
  eye: () => piece(P('M62 122q38-38 76 0-38 38-76 0z', '#FFF6E2')) + `<g class="look">${piece(C(100, 122, 16, '#2F8F86'))}${C(100, 122, 8, '#14090F')}${C(105, 117, 3.500, '#fff')}</g>` + piece(P('M62 122q38-44 76 0-38-26-76 0z', '#C98B4A')) + piece(rep(3, r => rep(6 - r, i => E(64 + i * 15 + r * 7, 230 - r * 9, 10, 5, r % 2 ? '#F6C343' : '#E0A23A')))) + piece(P('M84 206l10-16 13 5 7 14-14 9z', '#6FD3C0'), P('M112 206l12-18 11 19z', '#F0567A')),
  bird: () => rep(7, i => piece(T(`translate(100 182) rotate(${(i - 3) * 24})`, P('M0 0C-16-34-13-62 0-78 13-62 16-34 0 0z', ['#2F8F86', '#E4572E', '#F6C343', '#B0408A'][Math.abs(i - 3)]), E(0, -58, 6, 9, '#FFF1D0'), C(0, -57, 3.500, '#33205E')))) + piece(P('M100 140c14 0 16 14 10 26 14 8 22 26 14 48H78c-6-22 0-40 14-50-6-14-4-24 8-24z', '#2C2357'), P('M91 150l-14 6 15 3z', '#F6C343'), C(97, 151, 2, '#fff'), L('M100 138l-5-11M102 138v-12M105 139l5-10', '#F6C343', 2)) + piece(rep(4, i => P(`M20 ${214 + i * 9}q40-14 80 0t80 0v9q-40 14-80 0t-80 0z`, ['#F6C343', '#E4572E', '#2F8F86', '#B0408A'][i]))),
};
const scene = (id, o) => o.flower ? EXTRA.flower() : o.wheel ? EXTRA.wheel() : o.eye ? EXTRA.eye() : o.bird ? EXTRA.bird() : (o.a ? piece(part(id, 'a')) : '') + piece(part(id, 'b')) + (o.only ? '' : piece(part(id, 'c')));
const sheet = (d, f) => `<path d="M-30-30H230V280H-30z${d}" fill="${f}" fill-rule="evenodd" filter="url(#pw)"/>`;
function build(id) {
  const [kind, top, deep, light, o] = S[id], n = 5, cx = 100, cy = 150;
  const cut = k => { const rx = 96 - k * 9, ry = 86 - k * 8.500, y = cy - 2; return kind === 'arch' ? arch(cx, y, rx - 8, ry) : kind === 'curtain' ? curtain(cx, y, rx, ry, k) : kind === 'key' ? key(cx, y - 10, rx) : hole(kind, cx, y, rx, ry, k); };
  const col = k => mix(top, deep, k / (n - 1));
  // far: the light and the two deepest sheets; middle: the scene; near: the outer sheets
  return `<defs>${FILT}<radialGradient id="pl-${id}" cy=".6"><stop stop-color="#fff"/><stop offset=".35" stop-color="${light}"/><stop offset="1" stop-color="${mix(light, deep, .8)}"/></radialGradient></defs>
    <rect x="-30" y="-30" width="260" height="310" fill="url(#pl-${id})"/>${G('a', sheet(cut(4), col(4)), sheet(cut(3), col(3)))}<g class="b"><g transform="translate(100 ${149 + (o.y || 0)}) scale(${o.s}) translate(-100 -154)">${scene(id, o)}</g></g>${G('c', sheet(cut(1.700), col(1.500)))}${sheet(cut(0), top)}<rect x="-30" y="-30" width="260" height="310" filter="url(#pg)" opacity=".55"/>`;
}
export const COVER_INK = {};
const made = {};
const live = (id, look = '', cls = '') => (S[id] ? `<svg class="pf-poster ${cls}" viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${made[id] ||= build(id)}${FRAME[look] ? FRAME[look]() : ''}</svg>` : '');
export const cover = withStills(live);
export const COVER_IDS = Object.keys(COVERS);
