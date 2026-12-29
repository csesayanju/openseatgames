// The live drawings of the game boxes: a paper theatre. The title is printed on the top sheet; each sheet below has a
// smaller opening, lit from behind, and the game's own scene stands at the bottom of it. 200 x 250.
// Only loaded for a box somebody points at or opens; the shelf shows ready pictures (covers.js, boxes/*.webp).
// After changing anything here run: node tools/boxes.mjs
// Layers: a is far, b middle, c near; they slide apart as the pointer moves (home.js).
// Movement (platform.css, "covers"): spin, sway, bob, glow, drift.
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const L = (d, s, w = 2, x = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const E = (x, y, a, b, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const R = (x, y, w, h, f, r = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const G = (c, ...b) => `<g class="${c}">${b.join('')}</g>`;
const T = (t, ...b) => `<g transform="${t}">${b.join('')}</g>`;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const sky = f => R(-20, -20, 240, 290, f);
const stars = (list, f = '#FFF3CF') => list.map(([x, y, r = 1.2]) => C(x, y, r, f)).join('');
/** A small house: walls, a pitched roof, a door and lit windows. */
const house = (x, y, w, h, wall, roof, lit = '#FFD98A') => R(x, y - h, w, h, wall) + P(`M${x - 3} ${y - h}L${x + w / 2} ${y - h - w * .55}L${x + w + 3} ${y - h}z`, roof)
  + R(x + w * .16, y - h * .72, w * .24, h * .26, lit, .6) + R(x + w * .6, y - h * .72, w * .24, h * .26, lit, .6) + R(x + w * .38, y - h * .34, w * .24, h * .34, roof, .6);
const pawn = (x, y, s, f, e = '') => T(`translate(${x} ${y}) scale(${s})`, P('M-4-14h8l6 26h-20z', f, e), C(0, -19, 8, f, e));

const COVERS = {
  // The town wraps round a planet of its own: walk every street and you are home again.
  deedham: () => sky('#F2A65A') + G('a', C(100, 150, 128, '#F6BD74'), C(100, 150, 100, '#FAD193'), rep(3, i => P(`M${[14, 142, 60][i]} ${[96, 84, 74][i]}h30a7 7 0 0 0-7-8 11 11 0 0 0-20 1 6 6 0 0 0-3 7z`, '#FFF1D6')))
    + G('b', `<g class="spin slow" style="transform-origin:100px 160px">${rep(12, i => { const h = [26, 36, 20, 42, 24, 32, 22, 38, 28, 20, 34, 24][i], w = [15, 14, 17, 13, 16, 14, 17, 14, 15, 17, 13, 16][i]; return T(`translate(100 160) rotate(${i * 30}) translate(${-w / 2} -46)`, house(0, 0, w, h, ['#8E2F2B', '#F7E3BE', '#2F7F86', '#C8553D', '#E9B44C', '#4C3A63'][i % 6], ['#5A1A1C', '#A9512B', '#17474D', '#6E2219', '#8A5A12', '#2A1D3B'][i % 6])); })}
      ${C(100, 160, 47, '#5E8C4A')}${C(100, 160, 39, '#E9D9B2')}${C(100, 160, 31, '#6FA257')}${rep(16, i => T(`translate(100 160) rotate(${i * 22.5})`, R(-1.6, -44.5, 3.2, 3, '#E9D9B2')))}
      ${rep(5, i => T(`translate(100 160) rotate(${i * 72 + 15})`, C(0, -22, 5.5, '#3F6F38'), R(-1, -18, 2, 5, '#5A3A22')))}${C(100, 160, 9, '#4FA3B5')}</g>`)
    + G('c', T('translate(30 214) rotate(-14)', R(-17, -17, 34, 34, '#fff', 7), [[-8, -8], [8, 8], [0, 0], [8, -8], [-8, 8]].map(([x, y]) => C(x, y, 3.2, '#8E2F2B')).join('')), T('translate(168 212) rotate(10)', R(-15, -20, 30, 38, '#FFF6E2', 3), R(-15, -20, 30, 9, '#2F7F86', 3), L('M-9-4h18M-9 2h18M-9 8h11', '#B99A6A', 2), C(8, 12, 4.5, '#C8303A'))),

  // The candidate is a duck the size of the town hall.
  pollbury: () => sky('#5B3B8C') + G('a', rep(14, i => T(`translate(100 128) rotate(${i * 360 / 14})`, P('M-11-190h22L0 0z', '#7650A8', 'opacity=".75"'))))
    + G('b', `<g class="bob">${E(100, 206, 70, 52, '#FFE9A6')}${P('M52 214c-26-4-34-24-30-42 14 12 30 14 44 12z', '#F6CF67')}${P('M148 214c26-4 34-24 30-42-14 12-30 14-44 12z', '#F6CF67')}${C(100, 128, 37, '#FFE9A6')}
      ${P('M76 136q24-13 48 0-4 17-24 18-20-1-24-18z', '#F08A24')}${L('M77 138q23 8 46 0', '#B95C0C', 2.4)}${C(85, 120, 5.5, '#2A1D3B')}${C(115, 120, 5.5, '#2A1D3B')}${C(87, 118, 1.8, '#fff')}${C(117, 118, 1.8, '#fff')}
      ${T('rotate(-7 100 96)', R(74, 90, 52, 7, '#2A1D3B', 3), R(82, 64, 36, 28, '#2A1D3B', 2), R(82, 82, 36, 6, '#D7304A'))}
      ${P('M58 172l76 66h22L66 158z', '#D7304A')}${P('M62 165l84 73h5L66 160z', '#fff', 'opacity=".55"')}${T('translate(82 192)', rep(8, i => P('M-4-6Q0-19 4-6z', '#F6C343', `transform="rotate(${i * 45})"`)), C(0, 0, 8, '#F6C343'), P('M0-5l1.500 3.200 3.500.4-2.600 2.400.7 3.500L0 2.800-3.100 4.500l.7-3.500L-5-1.400l3.500-.4z', '#fff'))}</g>`)
    + G('c', house(4, 232, 26, 26, '#F7E3E8', '#8A3B62'), house(34, 236, 22, 20, '#CFE9DF', '#2C7A63'), house(146, 236, 22, 20, '#FCE3B6', '#B5642A'), house(172, 232, 25, 27, '#DCD3F3', '#4C3A83'),
      L('M-6 78q52 26 104 4t112 2', '#fff', 1.4, 'opacity=".8"'), rep(9, i => P(`M${i * 24 - 2} ${[82, 88, 91, 89, 83, 78, 77, 80, 84][i]}h12l-6 12z`, ['#F6C343', '#6FD3C0', '#FF7A6B'][i % 3]))),

  // A windy cone of an island, its road winding up through the villages, and the gale wrapped round it.
  farholm: () => sky('#BFE0DF') + G('a', C(152, 96, 19, '#FFF4D2'), P('M-10 176q50-14 110-6t110-4v90H-10z', '#7DB9BF'))
    + G('b', P('M32 212Q58 178 74 128q6-22 22-26 18 0 26 26 14 48 46 84z', '#5D8C57'), P('M96 102q18 0 26 26 14 48 46 84h-44q-22-60-28-110z', '#466F49'), P('M84 113q6-11 12-11 10 0 17 13-8 7-14 1-7 6-15-3z', '#F4F7F2'),
      L('M46 206q56-4 104-14M54 196c30-6 66-8 84-18M64 174c20-3 44-4 62-12M66 170c0-12 34-10 52-18M78 146c14-2 26-4 36-10', '#E9D7A6', 4.5),
      house(56, 193, 13, 11, '#fff', '#C8553D'), house(106, 183, 14, 12, '#FCE3B6', '#7A3E73'), house(126, 200, 15, 13, '#fff', '#2F5F8A'), house(82, 163, 11, 9, '#F7E3BE', '#C8553D'), house(100, 147, 10, 9, '#fff', '#7A3E73'),
      [[78, 204], [92, 206], [146, 208]].map(([x, y]) => E(x, y, 5.5, 3.8, '#fff') + C(x - 5, y - 2, 2.2, '#2B3A3F')).join(''))
    + G('c', G('drift', L('M-8 126q52 20 110 4t74-12c18-5 22-26 6-28-12-1-15 14-4 16', '#fff', 5), L('M10 146q60 14 122-2t70-6', '#fff', 3.5, 'opacity=".85"'), L('M-6 106q30 10 58 4c16-4 15-20 4-20-9 0-10 10-3 12', '#fff', 3.5, 'opacity=".9"')),
      P('M-10 212q28-10 54 0t54 0 54 0 60 0v48H-10z', '#2F7C88'), P('M-10 224q28-9 54 0t54 0 54 0 60 0v40H-10z', '#205F6B'), T('translate(160 212)', P('M-14 0h28l-6 9h-16z', '#7A2E22'), P('M-1-22v20h-11zM2-26v24h13z', '#FFF6E2'))),

  // A ticket you can look through: a mountain line at dusk inside it.
  railspan: () => sky('#0B4B4A') + G('a', rep(7, i => L(`M${-30 + i * 40} 270L${60 + i * 40}-20`, '#0F5C59', 9)))
    + G('b', T('rotate(-5 100 150)', P('M22 84h156v44a11 11 0 0 0 0 22v66H22v-66a11 11 0 0 0 0-22z', '#FFF3D6'), P('M30 92h140v114H30z', '#F28C5B'), C(126, 126, 21, '#FFD98A'), C(126, 126, 28, '#FFD98A', 'opacity=".3"'),
      P('M30 162l28-36 20 24 24-32 26 34 18-18 24 28v44H30z', '#8A3F63'), P('M58 126l9 11-6 2-5-3-6 3zM102 118l10 13-7 2-5-4-7 4z', '#FFE9DA'), P('M30 174q40-18 78-6t62-6v44H30z', '#4B2A55'),
      rep(5, i => P(`M${34 + i * 28} 206v-15a11 11 0 0 1 22 0v15h6v-34h-34v34z`, '#E7B98A')), R(30, 168, 140, 6, '#C98E62'),
      G('go', R(44, 153, 25, 13, '#C2303B', 2.5), R(47, 156, 6, 5, '#FFE9A8', 1), R(56, 156, 6, 5, '#FFE9A8', 1), R(72, 153, 25, 13, '#C2303B', 2.5), R(75, 156, 6, 5, '#FFE9A8', 1), R(84, 156, 6, 5, '#FFE9A8', 1), P('M100 153h16q9 2 9 13h-25z', '#8E1D2A'), R(115, 145, 5, 9, '#4B2A55', 1), L('M48 167h74', '#2A1430', 2.6)),
      rep(4, i => C(112 - i * 13, 140 - i * 3.5, 4 + i * 1.7, '#fff', `opacity="${.85 - i * .17}"`)), L('M30 212h140', '#0B4B4A', 1.6, 'stroke-dasharray="2 5"')))
    + G('c', T('translate(170 88) rotate(16)', C(0, 0, 17, '#EDB924'), C(0, 0, 12, '#F9D667'), P('M0-8l2.400 5 5.500.6-4 3.900 1 5.500L0 4.300l-4.900 2.700 1-5.500-4-3.900 5.500-.6z', '#B97F08'))),

  // The last piece of a hill country, coming down onto the gap that fits it.
  tilewick: () => { const t = (x, y, top, l = '#8C6A46', r = '#6E5036', ...on) => T(`translate(${x} ${y})`, P('M0-19L35 0 0 19-35 0z', top), P('M-35 0L0 19v9l-35-19z', l), P('M35 0L0 19v9l35-19z', r), ...on);
    const road = L('M-17.500-9.500Q0 0 17.500 9.500', '#F3E3B8', 5), road2 = L('M17.500-9.500Q2 1-17.500 9.500', '#F3E3B8', 5), tree = (x, y) => P(`M${x} ${y - 17}l7 15h-14z`, '#2E6A45') + P(`M${x} ${y - 11}l8 14h-16z`, '#3B7F52');
    return sky('#F3C6B4') + G('a', C(46, 104, 30, '#FBE3CF'), P('M-10 150q46-34 98-12t122-14v136H-10z', '#D99FA6'), P('M-10 176q60-28 116-10t104-12v106H-10z', '#A8708F'))
      + G('b', t(100, 158, '#8FBF6A', undefined, undefined, tree(-8, 3), tree(8, 5)), t(65, 177, '#A9CF7E', undefined, undefined, road), t(135, 177, '#A9CF7E', undefined, undefined, road2), t(30, 196, '#8FBF6A', undefined, undefined, tree(0, 4)), t(170, 196, '#E7C766', undefined, undefined, L('M-12-3l14 8M-4-8l16 9', '#C79F36', 2)), P('M100 177L135 196 100 215 65 196z', '#5B3A58', 'opacity=".55"'), t(65, 215, '#E7C766', undefined, undefined, L('M-14-2l16 9M-6-7l18 10', '#C79F36', 2)), t(135, 215, '#8FBF6A', undefined, undefined, tree(-4, 3), tree(12, 2)), t(100, 234, '#A9CF7E', undefined, undefined, road))
      + G('c', `<g class="bob">${t(100, 132, '#B7DB8B', '#A67C50', '#855F3E', road, P('M-15-4v-30h5v5h5v-5h5v5h5v-5h5v30l-12.500 7z', '#EADFCB'), P('M10-4v-30h-5v5h-5v-5h-2.500v36z', '#C9B9A0'), R(-6, -14, 6, 12, '#5B3A58', 3), L('M-2-34v-17', '#5B3A58', 2), P('M-1-51l17 5-17 6z', '#C2303B'))}</g>`, [[72, 160], [100, 172], [128, 160]].map(([x, y]) => L(`M${x} ${y - 4}v11`, '#fff', 2, 'stroke-dasharray="3 4" opacity=".9"')).join('')); },

  // Whoever holds the moor holds the castle, and the castle is a die.
  marchmoor: () => sky('#3A1C4C') + G('a', C(150, 104, 24, '#F7D9A0'), C(150, 104, 34, '#F7D9A0', 'opacity=".16"'), P('M-10 158q48-30 104-10t116-20v132H-10z', '#5A2F6B'))
    + G('b', T('translate(98 160) rotate(-8)', P('M0-54L44-32 0-10-44-32z', '#FFF6E2'), P('M-44-32L0-10v54l-44-22z', '#E4D3B5'), P('M44-32L0-10v54l44-22z', '#BFA684'), E(0, -32, 9, 5, '#8E2F2B'), [[-30, -8], [-14, 24], [-22, 8]].map(([x, y]) => E(x, y, 4.5, 6.500, '#4B2A55')).join(''), [[12, 2], [32, -8], [12, 24], [32, 14]].map(([x, y]) => E(x, y, 4.5, 6.500, '#4B2A55')).join(''),
      [[-44, -32], [0, -54], [44, -32]].map(([x, y], i) => L(`M${x} ${y}v-27`, '#D9A441', 2.4) + `<g class="sway" style="transform-origin:${x}px ${y - 25}px">${P(`M${x} ${y - 27}h23l-6 6.500 6 6.500h-23z`, ['#E4572E', '#F6C343', '#4FA3B5'][i])}</g>`).join('')))
    + G('c', P('M-10 206q50-24 112-6t108-8v78H-10z', '#8B4F97'), P('M-10 222q60-16 110-4t110-6v58H-10z', '#6B3877'), rep(6, i => { const x = 14 + i * 17, y = 212 - i * 2.4; return pawn(x, y, .55, i % 2 ? '#F6C343' : '#E4572E') + (i % 2 ? L(`M${x + 6} ${y + 5}v-30`, '#F7E3BE', 1.6) : ''); }),
      T('translate(170 204)', P('M-19-13v17q19 11 38 0v-17z', '#C2303B'), E(0, -13, 19, 8, '#FFF1D6'), L('M-19-7l9.500 14L0-4l9.500 11L19-7', '#F6C343', 2), L('M-9-19L-1-13M12-22L4-14', '#F7E3BE', 2.4))),

  // Five elements round a bell jar, half its sky by day and half by night.
  glasshouse: () => sky('#17807F') + G('a', P('M100-20h120v290H100z', '#233A6B'), C(42, 112, 21, '#FFF0B8'), `<g class="spin" style="transform-origin:42px 112px">${rep(12, i => P('M-3-26h6L0-38z', '#FFF0B8', `transform="translate(42 112) rotate(${i * 30})"`))}</g>`, P('M168 92a20 20 0 1 0 10 33 25 25 0 0 1-10-33z', '#FFF3CF'), stars([[126, 88], [186, 84, 1.6], [140, 78], [190, 148], [184, 170, 1.6]]))
    + G('b', P('M48 212v-62c0-36 22-60 52-60s52 24 52 60v62z', '#fff', 'opacity=".22"'),
      L('M100 206c-2-34 3-60 0-88', '#1F5B3F', 5), [[100, 188, -1, '#2F8A5B'], [100, 174, 1, '#3FA56E'], [100, 156, -1, '#3FA56E'], [100, 142, 1, '#2F8A5B']].map(([x, y, s, f]) => P(`M${x} ${y}c${s * 10}-22 ${s * 30}-22 ${s * 42}-14c${-s * 6} 16 ${-s * 24} 22 ${-s * 42} 14z`, f) + L(`M${x} ${y}q${s * 18}-12 ${s * 34}-12`, '#BFE8C9', 1.4)).join(''),
      `<g class="sway" style="transform-origin:100px 190px">${rep(8, i => E(0, -14, 6.5, 12, i % 2 ? '#F0567A' : '#FF8CA3', `transform="translate(100 116) rotate(${i * 45})"`))}${C(100, 116, 8, '#FFD25E')}</g>`,
      L('M48 212v-62c0-36 22-60 52-60s52 24 52 60v62', '#fff', 3.4), L('M58 154c1-24 10-42 26-50', '#fff', 4, 'opacity=".7"'), C(100, 86, 6, '#fff'))
    + G('c', P('M36 208h128l-9 20H45z', '#7A4B2B'), R(32, 204, 136, 8, '#A8703F', 4), rep(3, i => P(`M${20 + i * 3} ${[158, 176, 190][i]}q-6 9 0 12 6-3 0-12z`, '#3E8FC4')), L('M172 190q8-6 14 0t14 0', '#DCE6FF', 2.4), L('M170 200q8-6 14 0t14 0', '#DCE6FF', 2.4)),

  // A boat heavy with goods, and under the water the money it is about to become.
  tidemark: () => sky('#F6A15B') + G('a', C(100, 128, 52, '#FFD98A'), C(100, 128, 66, '#FFD98A', 'opacity=".28"'), L('M22 96l6 4 6-4M38 84l5 3 5-3M160 92l6 4 6-4', '#8A3A2A', 2))
    + G('b', `<g class="bob">${L('M100 84v82', '#5A2A18', 3.4)}${P('M103 86c34 14 50 42 48 70h-48z', '#FFF6E2')}${P('M103 110c18 2 34 8 44 18l3 12c-14-8-30-12-47-13z', '#C8553D')}${P('M97 92c-24 14-38 38-40 62h40z', '#F3D9A4')}
      ${C(72, 158, 8, '#F2A03A')}${C(84, 155, 8, '#E8B53B')}${C(79, 148, 7, '#F2A03A')}${P('M110 164c-3-16 4-20 11-20s14 4 11 20z', '#E9DDBB')}${L('M116 146l5-6 5 6', '#A88A52', 2)}${R(136, 148, 16, 16, '#B0408A', 2)}${L('M136 156h16M144 148v16', '#F6C9E4', 1.6)}
      ${P('M38 162h126l-20 25H58z', '#7A2E22')}${P('M41 166h120l-3 5H45z', '#E0A23A')}${C(148, 176, 3, '#FFF6E2')}</g>`)
    + G('c', P('M-10 186q14-7 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0v80H-10z', '#1E5B77'), P('M-10 198q14-7 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0v70H-10z', '#174860'), rep(5, i => rep(5 - i, k => E(62 + i * 19, 226 - k * 6.500, 9, 3.6, k === 4 - i ? '#FFE08A' : '#E0A23A', 'stroke="#9A6512" stroke-width="1"'))), T('translate(172 214)', P('M-12 0q10-9 20 0q-10 9-20 0zM8 0l8-6v12z', '#F28C5B'))),

  // The lighthouse is an eye, and somebody is trying to row past it.
  fogbound: () => sky('#0E2A3A') + G('a', stars([[24, 86], [58, 78], [170, 82, 1.7], [186, 104], [12, 120]]), G('glow', P('M100 112L-30 214v60h150z', '#FFE9A8', 'opacity=".34"')), P('M100 112L230 76v52z', '#FFE9A8', 'opacity=".16"'))
    + G('b', P('M84 206l7-70h18l7 70z', '#E8EEF2'), P('M88.600 164h22.800l1.500 15H87zM91 138h18l1 11H90z', '#C2303B'), P('M58 112q42-42 84 0-42 42-84 0z', '#FFF6E2'), C(100, 112, 18, '#F2A93B'), C(100, 112, 9, '#14202B'), C(105, 106, 4, '#fff'), L('M58 112q42-42 84 0', '#C2303B', 5), P('M66 216q8-14 34-14t34 14v20H66z', '#091A25'))
    + G('c', G('drift', L('M-10 176h76M20 188h96', '#C9DCE4', 11, 'opacity=".55"'), L('M130 170h90M112 196h110', '#C9DCE4', 13, 'opacity=".42"')), P('M-10 208q30-7 60 0t60 0 60 0 60 0v60H-10z', '#0A1E2B'),
      `<g class="bob">${P('M26 200h48l-9 13H36z', '#5A3A22')}${P('M44 200c-1-18 3-26 9-26s9 8 9 26z', '#1C1420')}${E(54, 182, 4.5, 5, '#F2C79A')}${L('M40 194l-14 18', '#8A5A34', 2.6)}${R(62, 190, 9, 10, '#8A5A34', 1)}</g>`, L('M-4 226h50M70 230h60M150 224h48', '#23485C', 2.4)),

  // The deeper you dig, the brighter it glows.
  emberdeep: () => sky('#3B2118') + G('a', P('M-10 62h220v22l-34 6-30-5-40 6-52-6-64 5z', '#5F3A22'), rep(9, i => E([14, 40, 176, 190, 22, 182, 12, 160, 34][i], [112, 140, 118, 156, 176, 196, 214, 222, 236][i], 9, 5.500, '#4C2C1E')))
    + G('b', P('M82 84h36v52l38 34v90H44v-90l38-34z', '#1B0D0A'), G('glow', C(100, 200, 58, '#FF7A2E', 'opacity=".3"'), C(100, 200, 42, '#FFB347', 'opacity=".4"')),
      P('M100 158l27 22-8 34-19 22-19-22-8-34z', '#FF5C49'), P('M100 158l27 22-27 8z', '#FF9A73'), P('M100 158L73 180l27 8z', '#FFC7A1'), P('M73 180l27 8-19 26z', '#FF7D5E'), P('M127 180l-27 8 19 26z', '#E23C3A'), P('M81 214l19-26 19 26-19 22z', '#FF6B4E'),
      [[56, 226, '#6FD3C0'], [146, 224, '#A98BF0'], [64, 196, '#FFD25E']].map(([x, y, f]) => P(`M${x} ${y - 10}l8 7-8 12-8-12z`, f)).join(''))
    + G('c', L('M100 78v32', '#C79A63', 2), `<g class="sway" style="transform-origin:100px 78px">${P('M86 110h28l-4 16H90z', '#8A5A34')}${C(100, 101, 6, '#F2C79A')}${P('M92 99q8-12 16 0z', '#F6C343')}${C(100, 94, 2.6, '#FFF6D0')}</g>`, R(78, 82, 6, 56, '#A06A3A'), R(116, 82, 6, 56, '#A06A3A'), R(70, 76, 60, 9, '#B97E48', 2), L('M44 150l12 10-6 9 13 8M158 146l-11 13 7 7-14 11', '#FFB347', 2.2), L('M22 92l9 11-6 8', '#1B0D0A', 2.4)),

  // The card you need is up there on a string.
  kitefall: () => sky('#2F78CC') + G('a', C(24, 100, 17, '#fff', 'opacity=".9"'), C(42, 94, 21, '#fff', 'opacity=".9"'), R(6, 99, 62, 18, '#fff', 9, 'opacity=".9"'), C(172, 180, 15, '#fff', 'opacity=".75"'), R(146, 180, 60, 15, '#fff', 7.5, 'opacity=".75"'), T('translate(28 158) rotate(20) scale(.3)', P('M0-50L36 0 0 62-36 0z', '#6FD3C0')), T('translate(178 92) rotate(-16) scale(.34)', P('M0-50L36 0 0 62-36 0z', '#F6C343')))
    + G('b', L('M104 186C88 208 62 200 48 226', '#fff', 1.6), `<g class="sway" style="transform-origin:48px 226px">${T('translate(114 126) rotate(16)', P('M0-54L42 0 0 66z', '#C2303B'), P('M0-54L-42 0 0 66z', '#E4572E'), P('M0-54L42 0H0z', '#F6C343'), P('M0-54L-42 0H0z', '#FFE08A'), L('M0-54V66M-42 0H42', '#7A1E22', 2), P('M0-19c-8-13-24-4-17 9 4 8 12 12 17 19 5-7 13-11 17-19 7-13-9-22-17-9z', '#fff'), L('M0 66q-13 14 0 26t-3 24', '#7A1E22', 2.4), P('M0 78l-12-6v12zM0 78l12-6v12zM-2 98l-12-6v12zM-2 98l12-6v12z', '#6FD3C0'))}</g>`)
    + G('c', P('M-10 230h34v-14h26v10h24v-18h30v22h28v-14h36v10h42v44H-10z', '#23315E'), [[30, 222], [80, 215], [92, 215], [140, 222], [156, 222]].map(([x, y]) => R(x, y, 5, 6, '#FFD98A', 1)).join(''), pawn(48, 208, .72, '#FFF6E2'), L('M44 204l5-6', '#FFF6E2', 3)),

  // The mill is a flower: every chimney blooms with what it makes.
  ironvale: () => sky('#C9552B') + G('a', C(100, 132, 60, '#F2A24E'), `<g class="spin slow" style="transform-origin:100px 132px">${rep(12, i => R(-7, -58, 14, 16, '#F9D08A', 2, `transform="translate(100 132) rotate(${i * 30})"`))}${C(100, 132, 47, '#F9D08A')}${C(100, 132, 33, '#C9552B')}${rep(6, i => R(-3.500, -36, 7, 36, '#F9D08A', 0, `transform="translate(100 132) rotate(${i * 60})"`))}${C(100, 132, 11, '#F9D08A')}</g>`)
    + G('b', [[34, 112, 13], [62, 92, 14], [138, 100, 14], [166, 120, 12]].map(([x, y, w], i) => P(`M${x - w / 2} 200l2-${200 - y}h${w - 4}l2 ${200 - y}z`, '#5A2320') + R(x - w / 2, y - 2, w, 6, '#8E3B2C', 1) + `<g class="rise r${i}">${C(x + 2, y - 11, 8, '#FFF1DE')}${C(x + 11, y - 20, 10, '#FFF1DE')}${C(x - 5, y - 21, 7, '#FFF1DE')}</g>`).join(''), P('M8 206v-38l26-16v16l26-16v16l26-16v16h28l26-16v16l26-16v16l26-16v54z', '#3A1719'), rep(9, i => R(16 + i * 20, 178, 10, 13, i % 3 ? '#FFC05C' : '#FFE6A6', 1)))
    + G('c', R(-10, 204, 230, 60, '#1F4E5A'), R(-10, 202, 230, 5, '#8A5A34'), rep(7, i => L(`M${[20, 60, 96, 130, 150, 34, 110][i]} ${[214, 218, 212, 220, 214, 230, 234][i]}h${[14, 22, 12, 18, 26, 30, 40][i]}`, '#F2A24E', 2.4, 'opacity=".7"')), G('drift', P('M54 214h88l-9 14H64z', '#C2303B'), R(106, 202, 26, 12, '#F7E3BE', 2), P('M66 214q5-11 11 0 6-13 12 0 5-10 10 0z', '#1B0D0A'))),

  // Straight at you, its smoke turning into the hills it is crossing.
  steamreach: () => sky('#F0D9A8') + G('a', C(100, 90, 26, '#E98A4B'), C(40, 104, 30, '#fff'), C(76, 88, 24, '#fff'), C(12, 126, 28, '#E9F1EA'), C(160, 104, 30, '#fff'), C(128, 86, 23, '#fff'), C(190, 128, 26, '#E9F1EA'), P('M-10 150q34-44 72-14 38-30 76 0 40-30 74 12v110H-10z', '#5E9A7E'), P('M-10 178q40-30 84-10t136-10v102H-10z', '#3C7A63'))
    + G('c', P('M64 270l24-60h24l24 60z', '#6E5A3E'), rep(5, i => R(76 - i * 7, 214 + i * 9, 48 + i * 14, 4.5, '#3B2A1E', 1)), L('M90 208L74 262M110 208l16 54', '#D8D2C4', 3.4))
    + G('b', `<g class="bob">${P('M88 94h24l5-15H83z', '#2A2320')}${R(90, 92, 20, 18, '#2A2320')}${C(100, 150, 46, '#1F2B2A')}${C(100, 150, 39, '#2F6F5E')}${C(100, 150, 39, 'none', 'stroke="#E0B040" stroke-width="3.500"')}${rep(12, i => C(100 + 32.500 * Math.sin(i * Math.PI / 6), 150 - 32.500 * Math.cos(i * Math.PI / 6), 1.9, '#E0B040'))}
      ${C(100, 142, 16, '#FFF3C4')}${G('glow', C(100, 142, 26, '#FFF3C4', 'opacity=".35"'))}${C(100, 142, 11, '#fff')}${R(46, 180, 108, 14, '#C2303B', 3)}${C(60, 187, 5.500, '#E0B040')}${C(140, 187, 5.500, '#E0B040')}${P('M54 194h92l-15 27H69z', '#8E1D2A')}${L('M68 196l8 23M84 196l4 23M100 196v23M116 196l-4 23M132 196l-8 23', '#E0B040', 2.6)}</g>`),

  // The whole street in one bowl.
  nightfeast: () => sky('#241A45') + G('a', C(148, 100, 23, '#FFE3A0'), stars([[22, 92], [60, 80, 1.7], [110, 84], [186, 134], [12, 136]]), L('M-8 88Q50 118 104 92t112 6', '#fff', 1.4, 'opacity=".6"'), [[28, 104, '#FF6B4E'], [62, 108, '#FFC24D'], [98, 95, '#FF6B4E'], [186, 90, '#FFC24D']].map(([x, y, f], i) => `<g class="sway" style="transform-origin:${x}px ${y - 4}px">${E(x, y + 7, 9, 10, f)}${L(`M${x} ${y + 17}v6`, f, 2)}${R(x - 4, y - 4, 8, 3, '#5A1A1C', 1)}${L(`M${x} ${y - 2}v18`, '#fff', 1, 'opacity=".4"')}</g>`).join(''))
    + G('b', G('drift', L('M72 146c-10-12 8-18 0-30M100 140c-10-12 8-20 0-34M128 146c-10-12 8-18 0-30', '#fff', 3.4, 'opacity=".45"')),
      house(48, 170, 19, 20, '#C8553D', '#5A1A1C'), house(70, 166, 20, 26, '#F2C04A', '#8A3A16'), house(94, 168, 18, 21, '#2F8F86', '#17474D'), house(116, 168, 20, 25, '#E98A4B', '#7A2E22'), house(138, 170, 16, 17, '#F0567A', '#6A1E3E'),
      E(100, 172, 72, 13, '#F6D08A'), rep(6, i => L(`M${42 + i * 20} 170q8 9 16 0`, '#E3A64C', 3)), C(62, 170, 9, '#FFF6E2'), C(62, 170, 4.6, '#F28C1F'), E(138, 172, 11, 5, '#D7304A'), L('M96 168l8 7M88 172l9 5', '#4E9A51', 3))
    + G('c', P('M26 172c2 38 28 58 74 58s72-20 74-58c-10 12-40 16-74 16s-64-4-74-16z', '#C2303B'), P('M30 190c4 10 10 18 18 25 14 5 90 5 104 0 8-7 14-15 18-25-20 10-120 10-140 0z', '#fff', 'opacity=".9"'), rep(7, i => L(`M${42 + i * 18} 200l8 10 8-10`, '#1F4F9A', 2.600)), L('M186 96L118 170M196 106l-70 66', '#8A4A22', 4.500)),

  // Threads come down off the loom and turn into the country they were dyed in.
  loomhall: () => { const col = ['#F6C343', '#E4572E', '#F6E7C8', '#2F8F86', '#B0408A']; return sky('#2C2357') + G('a', rep(26, i => L(`M${4 + i * 8} 62V150`, col[i % 5], 2, 'opacity=".9"')))
    + G('b', R(8, 76, 184, 8, '#8A5A34', 4), R(8, 76, 184, 3, '#B97E48', 2), `<g class="go">${P('M58 114h64l13 7-13 7H58l-13-7z', '#C98B4A')}${R(70, 117, 40, 8, '#5A2A18', 4)}${L('M74 121h32', '#F6C343', 4)}</g>`,
      P('M2 146h196v90H2z', '#F6E7C8'), P('M2 146h196v34q-24-20-52-4-24-34-52-6-34-26-58 4-16-12-34 0z', '#F6C343'), C(136, 164, 13, '#E4572E'), P('M2 188q26-26 48-6 26-34 56-4 26-26 50 2 20-16 42 4v52H2z', '#2F8F86'), P('M2 208q50-20 98-4t98-6v38H2z', '#B0408A'),
      rep(11, i => L(`M2 ${152 + i * 8}h196`, '#2C2357', 1, 'opacity=".22"')), rep(24, i => L(`M${10 + i * 8} 146v90`, '#fff', 1, 'opacity=".2"')), rep(8, i => P(`M${14 + i * 25} 219l6-6 6 6-6 6z`, '#F6E7C8')), T('translate(62 166)', P('M0 0q9-11 18 0-9 5-18 0zM17-1l11-7-3 11z', '#C2303B'), C(5, -2, 1.4, '#fff')))
    + G('c', R(-4, 58, 12, 192, '#6E4426', 4), R(192, 58, 12, 192, '#6E4426', 4), rep(18, i => L(`M${12 + i * 10.400} 236v12`, col[(i + 2) % 5], 3))); },

  // The curtain opens, and the stage is the road itself.
  footlight: () => sky('#F6B25E') + G('a', C(100, 118, 27, '#FFE7A6'), P('M20 150q40-34 84-10t80-8v90H20z', '#C8663D'), P('M20 172q40-20 86-6t80-8v80H20z', '#8E3E3A'))
    + G('b', P('M92 162c30 4 34 14 10 22s-48 22-32 54h62c-18-26-10-34 12-44 26-12 8-30-40-32z', '#F7DFA8'), T('translate(108 160)', R(-17, -19, 32, 17, '#2F7F86', 3), P('M-19-19q18-14 36 0z', '#F6C343'), R(-11, -15, 8, 8, '#FFF3CF', 1), R(1, -15, 8, 8, '#FFF3CF', 1), C(-9, 0, 5.500, '#3A1020'), C(8, 0, 5.500, '#3A1020'), C(-9, 0, 2, '#F6C343'), C(8, 0, 2, '#F6C343'), L('M15-6h11', '#3A1020', 2), P('M25-13q9-4 13 3l-4 4-2 8h-3l-1-6h-4z', '#3A1020')))
    + G('c', P('M-10 40h62c4 60-6 112-32 150-6 30-4 44-2 80H-10z', '#A3172B', 'class="cl"'), P('M210 40h-62c-4 60 6 112 32 150 6 30 4 44 2 80h28z', '#A3172B', 'class="cr"'), L('M12 40c2 60 0 110-12 160M30 40c4 60-4 104-20 146', '#6E0C1D', 5), L('M188 40c-2 60 0 110 12 160M170 40c-4 60 4 104 20 146', '#6E0C1D', 5), P('M-10-20h220v88q-14 20-28 0-14 20-28 0-14 20-28 0-14 20-28 0-14 20-28 0-14 20-28 0-14 20-28 0-12 18-24 0z', '#C2303B'), L('M-10 68q14 20 28 0 14 20 28 0 14 20 28 0 14 20 28 0 14 20 28 0 14 20 28 0 14 20 28 0', '#F6C343', 3),
      R(-10, 222, 220, 40, '#3A1020'), rep(7, i => C(16 + i * 28, 221, 6, '#FFE7A6') + P(`M${16 + i * 28 - 9} 224h18l-3 8h-12z`, '#8A5A12'))),

  // One half is the chalk you drew in the dark; the mirror does the rest, in colour, by sunrise.
  dawnchalk: () => { const half = (f, s, w) => [P('M0-62C-14-48-14-34 0-22z', f[0], s), P('M0-22C-10-52-34-58-48-44-46-24-26-12 0-10z', f[1], s), P('M0-8C-24-24-50-20-62 0c14 16 38 18 62 8z', f[2], s), P('M0 10C-26 10-46 24-46 44c18 10 38-2 46-22z', f[1], s), P('M0 24C-12 34-14 50 0 64z', f[0], s), P('M0-13A13 13 0 0 0 0 13z', f[3], s)].join('') + [[-30, -66], [-60, -28], [-72, 4], [-60, 36], [-30, 64]].map(([x, y]) => C(x, y, w, f[4])).join('');
    return sky('#1C2547') + G('a', P('M100-20h120v290H100z', '#C6433F'), P('M100 112h120v160H100z', '#F08A4B'), P('M100 178h120v90H100z', '#FBC878'), stars([[20, 90], [44, 76], [74, 88, 1.700], [14, 200], [40, 222]]))
      + G('b', T('translate(100 150)', half(['none', 'none', 'none', 'none', '#E8EDF7'], 'stroke="#E8EDF7" stroke-width="2.400" stroke-dasharray="5 2.500" stroke-linejoin="round"', 2.6), T('scale(-1 1)', half(['#fff', '#D7304A', '#7A2E8A', '#F6C343', '#fff'], '', 3.6))), L('M100 66v176', '#fff', 3), L('M100 66v176', '#8FC7E8', 1))
      + G('c', T('translate(42 214) rotate(-32)', R(-20, -6, 40, 12, '#F7F9FF', 4), R(-20, -6, 12, 12, '#BFD0EE', 4)), stars([[62, 206, 2], [68, 214, 1.500], [58, 218, 1.600]], '#F7F9FF')); },

  // The village is safe as long as the lamp is lit.
  floodward: () => sky('#10384F') + G('a', rep(16, i => L(`M${(i * 37) % 210} ${72 + (i * 53) % 130}l-6 15`, '#5F9DB8', 1.800, 'opacity=".55"')), G('glow', C(100, 154, 84, '#FFB347', 'opacity=".17"')))
    + G('b', `<g class="sway" style="transform-origin:100px 60px">${L('M78 100c0-28 44-28 44 0', '#E9C46A', 4)}${P('M70 108h60l-8-14H78z', '#8A5A12')}${R(64, 106, 72, 8, '#E9C46A', 4)}${P('M66 114h68c10 24 10 56 0 82H66c-10-26-10-58 0-82z', '#FFD98A')}${C(112, 134, 10, '#FFF6D8')}
      ${P('M60 176q20-12 40-3t40-5q-1 15-6 28H66q-5-10-6-20z', '#6E9A4B')}${house(70, 179, 14, 14, '#C8553D', '#6E2219', '#FFF6D8')}${house(88, 176, 15, 18, '#FFF6E2', '#2F5F8A', '#F2A93B')}${house(108, 176, 13, 13, '#2F8F86', '#17474D', '#FFF6D8')}${P('M126 176l6-20 6 20z', '#3B6B38')}
      ${L('M66 114c-10 24-10 58 0 82M134 114c10 24 10 58 0 82', '#E9C46A', 3)}${L('M71 122c-5 18-5 34-2 52', '#fff', 3, 'opacity=".8"')}${R(62, 194, 76, 11, '#8A5A12', 4)}${R(62, 194, 76, 4, '#E9C46A', 2)}</g>`)
    + G('c', P('M-10 204c26-22 48-16 52-2 3 9-9 12-13 5 6 21 44 15 66 1 26-16 46-16 54-3 5 9-6 14-11 7 6 19 44 13 82-10v80H-10z', '#2C7FA6'), P('M-10 226q26-12 52-2t54 0 54 0 60-2v50H-10z', '#1B5B7C'), L('M-8 206c26-20 46-14 49-3M94 208c26-14 44-14 52-3', '#CDEBF5', 3)),

  // One corner is all you get to see.
  glimpse: () => sky('#4A2A17') + G('a', rep(6, i => L(`M${i * 40 - 4}-10V270`, '#3A2011', 3)), P('M22 86h156v170H22z', '#C08A2E'), P('M28 92h144v160H28z', '#A06F1F'), [[36, 100], [164, 100], [36, 204], [164, 204]].map(([x, y]) => C(x, y, 5, '#F0CC78') + L(`M${x - 2.500} ${y - 2.500}l5 5`, '#7A5212', 1.6)).join(''), L('M44 108c20-14 92-14 112 0M44 196c20 14 92 14 112 0', '#D9AA4C', 2))
    + G('b', '<clipPath id="cv-key"><path d="M100 88a37 37 0 0 1 21 67.500L133 226H67l12-70.500A37 37 0 0 1 100 88z"/></clipPath>' + `<g clip-path="url(#cv-key)">${R(50, 80, 100, 160, '#1A0F1E')}${G('glow', C(100, 226, 58, '#FFB347', 'opacity=".55"'))}${E(100, 226, 44, 13, '#E0A23A')}${rep(9, i => E(66 + i * 9, 212 + (i % 3) * 5, 7, 3.6, '#FFE08A', 'stroke="#9A6512" stroke-width="1"'))}${P('M84 210l10-15 12 5 6 11z', '#6FD3C0')}${P('M106 206l12-18 10 18z', '#F0567A')}
      <g class="look">${P('M66 126q34-32 68 0-34 32-68 0z', '#FFF6E2')}${C(100, 126, 14, '#2F8F86')}${C(100, 126, 6.500, '#14090F')}${C(105, 121, 3, '#fff')}</g>${L('M66 126q34-32 68 0', '#F2C79A', 6)}</g>`, L('M100 88a37 37 0 0 1 21 67.500L133 226H67l12-70.500A37 37 0 0 1 100 88z', '#F7DC94', 4.500))
    + G('c', T('translate(162 176) rotate(18)', L('M0-24q-9-12 0-22', '#F6E7C8', 1.600), P('M-15-24h30v46h-30l0-46z', '#FFF6E2'), C(0, -17, 3, '#4A2A17'), L('M-8-6h16M-8 2h16', '#C9AE7C', 2), T('translate(0 13)', C(0, 0, 6, '#C2303B')))),

  // Everybody is on the big wheel. You could have the quiet stall.
  hopnight: () => sky('#1D1440') + G('a', stars([[16, 86, 1.600], [40, 74], [176, 78], [190, 112, 1.600], [10, 140], [186, 158]]), C(118, 140, 68, '#3A2368'), `<g class="spin slow" style="transform-origin:118px 140px">${C(118, 140, 60, 'none', 'stroke="#F6C343" stroke-width="3.500"')}${C(118, 140, 48, 'none', 'stroke="#B0408A" stroke-width="2"')}${rep(10, i => L('M0 0V-60', '#7A4FB0', 2, `transform="translate(118 140) rotate(${i * 36})"`))}${rep(10, i => { const a = i * Math.PI / 5; return C(118 + 60 * Math.sin(a), 140 - 60 * Math.cos(a), 9.500, ['#FF6B4E', '#FFC24D', '#6FD3C0', '#F0567A', '#FFF1C9'][i % 5]); })}${C(118, 140, 9, '#F6C343')}</g>`)
    + G('b', L('M118 140L92 226M118 140l26 86', '#F6C343', 5), rep(2, r => rep(9 - r, i => pawn(74 + i * 15 + r * 7, 214 + r * 11, .66, ['#3E2A78', '#5B3B9C'][(i + r) % 2]))))
    + G('c', T('translate(30 216)', G('glow', C(0, -16, 32, '#FFE08A', 'opacity=".4"')), R(-20, -20, 40, 34, '#FFE3A6'), L('M-20-22V16M20-22V16', '#5A2A18', 3), P('M-25-22l6-17h38l6 17z', '#E4572E'), P('M-14-22l3-17h8l-1 17zM6-22L5-39h8l4 17z', '#FFF6E2'), R(-23, -1, 46, 18, '#8A3A62', 2), C(-9, -6, 4.500, '#C8553D'), C(1, -6, 4.500, '#F2A03A'), C(11, -6, 4.500, '#6FA86A')), pawn(58, 220, .74, '#F6C343'), R(-10, 232, 230, 40, '#120B2B')),

  // Islands that move, because they were never islands.
  shoalhold: () => sky('#1F6F86') + G('a', rep(7, i => L(`M${[10, 130, 60, 160, 0, 100, 40][i]} ${[86, 82, 104, 118, 196, 236, 224][i]}q10-6 20 0t20 0`, '#5FA9B8', 2.200, 'opacity=".7"')), E(104, 172, 84, 62, '#185A70'))
    + G('b', `<g class="bob">${P('M160 122c10-20 34-22 36-4 1 14-16 24-34 24z', '#7FB08A')}${C(184, 116, 2.600, '#123')}${P('M40 116C14 100 4 112 12 128q14 12 38 10zM30 200c-24 10-26 26-12 32 18 2 32-10 38-20zM146 206c8 20 26 28 36 18 4-14-10-28-26-34z', '#6A9C78')}${P('M32 176l-24 6 24 8z', '#6A9C78')}
      ${E(98, 162, 70, 54, '#C9A86A')}${E(98, 158, 66, 50, '#8DBB6B')}${P('M98 108l24 16v28l-24 16-24-16v-28zM74 124l-28-6M122 124l28-6M122 152l34 12M74 152l-34 12M98 168v40', 'none', 'stroke="#E9D9A6" stroke-width="5" stroke-linejoin="round"')}
      ${house(88, 146, 18, 14, '#FFF6E2', '#C8553D')}${house(52, 148, 13, 11, '#FCE3B6', '#2F5F8A')}${house(134, 146, 13, 11, '#fff', '#7A3E73')}${house(70, 190, 14, 12, '#F7E3BE', '#C8553D')}${house(112, 192, 14, 12, '#fff', '#2F5F8A')}${[[62, 122], [136, 122], [52, 176], [146, 178], [98, 196]].map(([x, y]) => P(`M${x} ${y - 15}l7 16h-14z`, '#3B7F52')).join('')}</g>`)
    + G('c', T('translate(38 222)', P('M-18 0h36l-7 9h-22z', '#7A2E22'), pawn(4, -7, .5, '#F6C343'), L('M-4-10L-14 12', '#E9D9A6', 2)), L('M118 224q12-6 24 0t24 0M150 92q9-5 18 0', '#CDEBF5', 2.400)),

  // Up the stairs you go: apprentice, journeyman, master, statue.
  masterhall: () => sky('#E7B565') + G('a', P('M30 232V130a70 70 0 0 1 140 0v102z', '#F7D99A'), `<g class="glow">${rep(11, i => P('M-6 0L-15-130h30L6 0z', '#FFF1C4', `opacity=".7" transform="translate(100 226) rotate(${i * 18 - 90})"`))}</g>`, P('M-20-20h240v290H-20zM30 236V130a70 70 0 0 1 140 0v106z', '#E7B565', 'fill-rule="evenodd"'), L('M30 236V130a70 70 0 0 1 140 0v106', '#8A4B14', 9), L('M30 236V130a70 70 0 0 1 140 0v106', '#C98B3E', 3))
    + G('b', rep(4, i => R(20 + i * 40, 214 - i * 21, 220 - i * 40, 80, ['#7A4319', '#8A4F20', '#9A5C28', '#6E3A14'][i])), rep(4, i => R(20 + i * 40, 214 - i * 21, 220 - i * 40, 4, '#E7B565')),
      pawn(39, 206, .62, '#2F7F86'), L('M46 208l8-13', '#5A3A22', 2.600), P('M50 191l9 4-2 5-9-4z', '#4C4C55'),
      pawn(79, 181, .82, '#C8553D'), P('M72 176h14v13H72z', '#F7E3BE'), L('M88 180l9-15', '#5A3A22', 3), P('M92 160l12 5-2.500 6-12-5z', '#4C4C55'),
      pawn(119, 157, 1, '#4C3A83'), P('M110 136q9 18 18 0-2 22-9 24-7-2-9-24z', '#F4F1EA'), P('M109 131q10-13 20 0z', '#C2303B'), L('M131 158l10-19', '#5A3A22', 3.400), P('M135 131l15 6-3 7-15-6z', '#4C4C55'))
    + G('c', T('translate(164 134)', R(-15, 8, 32, 12, '#C9A46A', 2), pawn(0, -8, 1.200, '#FFF6DC'), P('M-9-45l3 7 6-8 6 8 3-7v13H-9z', '#F6C343'), L('M10-16l11-19', '#E9D9B2', 3.600), P('M14-44l16 7-3 7-16-7z', '#E9D9B2'))),
};


/* ---------- the paper theatre ---------- */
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
const made = {};
/** The live drawing of a game's box, or '' for an unknown game. frame: the look's border, from covers.js. */
export const liveCover = (id, frame = '', cls = '') => (S[id] ? `<svg class="pf-poster ${cls}" viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${made[id] ||= build(id)}${frame}</svg>` : '');
export const COVER_IDS = Object.keys(S);
/** The colour of each game's top sheet (tools/ogimages.mjs). */
export const SHEET = Object.fromEntries(COVER_IDS.map(id => [id, S[id][1]]));
