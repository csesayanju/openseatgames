// What every table paints the same way: words, name plates, the letter on a piece, dice.
export const text = (g, s, x, y, size, fill, font = '700', align = 'center', line = '') => { g.font = `${font} ${size}px "Bricolage Grotesque","Hind Siliguri","Tiro Bangla",sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; if (line) { g.lineJoin = 'round'; g.lineWidth = size * 0.24; g.strokeStyle = line; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); };
/** Words that must fit a width: smaller until they do. */
export const fitted = (g, s, x, y, size, wide, fill, font = '700', align = 'center') => { let z = size; do { g.font = `${font} ${z}px "Bricolage Grotesque","Hind Siliguri","Tiro Bangla",sans-serif`; z -= 2; } while (g.measureText(s).width > wide && z > 10); text(g, s, x, y, z, fill, font, align); };
/** On yellow the letter is dark, on the others white. */
export const on = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11 > 150 ? '#241A00' : '#fff'; };
/** The round sign on a piece: whose it is, by letter, for everyone who can't go by colour. */
export const badge = (m, y, w, lift) => ({ y, w, lift, tex: { key: `b${m}`, w: 96, h: 96, draw(g) { g.fillStyle = 'rgba(30,15,5,.5)'; g.beginPath(); g.arc(48, 50, 44, 0, 7); g.fill(); g.fillStyle = '#FFFDF4'; g.beginPath(); g.arc(48, 47, 42, 0, 7); g.fill(); text(g, m, 48, 50, 60, '#24170C', '800'); } } });
/** A name plate: letter, name, and the number that matters. */
export const plate = (mark, name, n, c, turn) => ({ key: `p${mark}${name}${n}${c}${turn}`, w: 512, h: 120, draw(g) {
  g.fillStyle = turn ? '#FFF6D6' : 'rgba(255,248,232,.86)'; g.beginPath(); g.roundRect(6, 8, 500, 104, 22); g.fill(); g.lineWidth = turn ? 10 : 4; g.strokeStyle = turn ? c : 'rgba(60,30,10,.45)'; g.stroke();
  g.fillStyle = c; g.beginPath(); g.arc(62, 60, 36, 0, 7); g.fill(); text(g, mark, 62, 64, 44, on(c), '800'); text(g, String(n), 484, 64, 58, '#2A180A', '800', 'right');
  fitted(g, name, 112, 64, 50, 360 - 34 * String(n).length, '#2A180A', '700', 'left');
} });
/** A die: the number on top, and two of its neighbours on the sides (three squares side by side). */
const PIP = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
const BESIDE = [[], [2, 3], [1, 3], [1, 2], [1, 5], [1, 4], [2, 4]];
export const dieTex = n => ({ key: `die${n}`, w: 192, h: 64, draw(g) { g.fillStyle = '#FFFBEF'; g.fillRect(0, 0, 192, 64); [n, ...BESIDE[n]].forEach((k, i) => { g.fillStyle = k === 1 ? '#B3261E' : '#24170C'; for (const [x, y] of PIP[k]) { g.beginPath(); g.arc(32 + i * 64 + x * 16, 32 + y * 16, k === 1 ? 9 : 6.5, 0, 7); g.fill(); } }); } });
/** A piece's colour from the board's own style sheet, so all three looks keep theirs. */
export const colours = el => { const css = getComputedStyle(el), el2 = {}; return (name, other) => { if (el2[name]) return el2[name]; const c = css.getPropertyValue(`--${name}`).trim(); return (el2[name] = /^#[0-9a-f]{6}$/i.test(c) ? c : other); }; };
