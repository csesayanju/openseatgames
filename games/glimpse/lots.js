// The lots of Glimpse as cut paper (44 by 44). The three collections grow with their worth, from a plain alarm clock to a
// grandfather clock, from a candle to a chandelier, from a scratched disc to a gramophone. Used by view.js.
const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
const l = (d, s, w = 1.4) => `<path class="l" d="${d}" stroke="${s}" stroke-width="${w}"/>`;
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const N = n => Array.from({ length: n }, (_, i) => i);
const INK = '#2B1810', GOLD = '#E9B949', WOOD = '#9A5A30', DARK = '#6E3C20', CREAM = '#FFF6E2', RED = '#C2352F';
const dial = (x, y, r, rim) => c(x, y, r, rim) + c(x, y, r * 0.76, CREAM) + l(`M${x} ${y - r * 0.5}V${y}l${r * 0.38} ${r * 0.2}`, INK, 1.7) + c(x, y, 0.9, INK);
const CLOCK = {
  2: () => l('M13 37l-3 4M31 37l3 4M22 8V5', INK, 2.4) + c(14, 11, 4.5, '#5E8FA8') + c(30, 11, 4.5, '#5E8FA8') + dial(22, 25, 14.5, '#5E8FA8'),
  3: () => dial(22, 17, 13.5, WOOD) + p('M16 30h12v5l-6 7-6-7z', DARK) + l('M22 31v4', GOLD) + c(22, 36, 2.2, GOLD),
  4: () => p('M4 40h36v-5H4zM8 35q0-26 14-26t14 26z', WOOD) + dial(22, 24, 9.5, GOLD) + l('M9 33h26', DARK),
  5: () => p('M22 3 4 16l4 4h28l4-4z', RED) + p('M8 19h28v18H8z', WOOD) + dial(22, 27, 8, CREAM) + p('M19 9h6v7h-6z', INK) + p('M21 13q2-4 5-1l3 1-3 1q-3 3-5-1z', '#5E8FA8') + l('M16 37v5M28 37v5', INK) + c(16, 42, 1.8, GOLD) + c(28, 41, 1.8, GOLD),
  6: () => l('M22 10q2-9 12-6 8 4 5 12', GOLD, 2.2) + p('M19 7h6v5h-6z', GOLD) + dial(22, 27, 15, GOLD) + l('M22 16v2M22 36v2M11 27h2M31 27h2', INK),
  7: () => p('M11 3q11-5 22 0v38H11z', WOOD) + p('M9 38h26v4H9zM9 3l4-3h18l4 3z', DARK) + dial(22, 12, 8, GOLD) + p('M16 22h12v14H16z', DARK) + l('M22 22v9', GOLD, 1.8) + c(22, 32, 3, GOLD),
};
const flame = (x, y, k = 1) => p(`M${x} ${y - 7 * k}q${4 * k} ${5 * k} 0 ${7 * k}-${4 * k}-${2 * k} 0-${7 * k}z`, '#FFB52E');
const LAMP = {
  2: () => p('M10 38h24v4H10z', GOLD) + p('M15 34h14l3 4H12z', '#C9952F') + p('M18 16h8v18h-8z', CREAM) + p('M18 16h3v6q-2 3-3 0z', '#E6D6B4') + l('M22 16v-3', INK) + flame(22, 13, 1.3),
  3: () => p('M8 38h22v4H8z', '#3F7F6C') + l('M19 38 13 22 26 11', '#3F7F6C', 3) + p('M22 6l12 10-5 6-13-6z', '#58A68E') + p('M30 22 16 17l-2 14z', '#FFE79A') + c(13, 22, 2.2, GOLD),
  4: () => p('M12 36h20v5H12zM15 28h14q5 4 1 8H14q-4-4 1-8z', '#B5603A') + p('M17 26V12q0-7 5-8 5 1 5 8v14z', '#FFF0B8') + flame(22, 23, 1.5) + p('M15 25h14v3H15z', GOLD) + c(32, 31, 2, GOLD),
  5: () => p('M13 4h18l7 18H6z', '#D9774A') + l('M18 5l-4 16M26 5l4 16', '#FFE0B0') + p('M19 22h6l4 15H15z', '#5E8FA8') + p('M12 37h20v5H12z', '#3E6478'),
  6: () => p('M22 3Q6 5 3 21h38Q38 5 22 3z', '#3F8F6C') + p('M22 3q-7 6-8 18h16Q29 9 22 3z', '#E9B949') + p('M3 21q4 5 8 0 4 5 11 0 7 5 11 0 4 5 8 0z', RED) + l('M22 24v13', GOLD, 3) + p('M12 37h20v5H12z', '#7A5426'),
  7: () => l('M22 0v14M6 23q0 8 16 8t16-8M14 22q0 6 8 6t8-6', GOLD, 2.2) + p('M18 10h8l3 6-7 5-7-5z', GOLD) + N(5).map(i => p(`M${4 + i * 8} 24v-6h4v6z`, CREAM) + flame(6 + i * 8, 18, 0.9)).join('') + N(4).map(i => c(10 + i * 8, 32 + (i % 3 ? 3 : 0), 2, '#BFE4F0')).join('') + p('M22 34l3 4-3 4-3-4z', '#BFE4F0'),
};
/** A hand lantern, one kind for each worth. */
const lantern = v => { const f = ['#B5603A', '#3F7F6C', '#3E6FA8', RED, '#7B3E8C', GOLD][v - 2], w = 8 + v * 0.7; return l(`M12 15Q22 ${-6} 32 15`, INK, 1.8) + p(`M16 8h12l3 6H13z`, f) + p(`M${22 - w} 14h${2 * w}l-2 19H${24 - w}z`, '#FFF0B8') + flame(22, 30, 1 + v * 0.13) + l(`M${22 - w} 21h${2 * w}M${23 - w} 27h${2 * w - 2}`, f, 1.6) + p(`M${20 - w} 33h${2 * w + 4}l2 8H${18 - w}z`, f) + (v > 4 ? N(v - 3).map(i => c(22 + (i - (v - 4) / 2) * 6, 37, 1.6, v === 7 ? RED : GOLD)).join('') : ''); };
/** A chandelier with more arms the more it is worth. */
const jhar = v => { const n = [2, 3, 3, 4, 5, 5][v - 2], g = v > 5 ? GOLD : v > 3 ? '#C9952F' : '#8FA3AC'; return l('M22 0v12', g, 2.2) + p('M18 9h8l3 7-7 5-7-5z', g) + N(n).map(i => { const x = 22 + (i - (n - 1) / 2) * (34 / n); return l(`M22 17Q${x} 34 ${x} 25`, g, 1.8) + p(`M${x - 2} 25v-6h4v6z`, CREAM) + flame(x, 19, 0.9) + p(`M${x} 27l2.2 4-2.2 4-2.2-4z`, '#BFE4F0'); }).join('') + p('M22 31l3.5 5-3.5 6-3.5-6z', v > 4 ? '#E58A9C' : '#BFE4F0') + (v === 7 ? c(13, 38, 1.5, '#BFE4F0') + c(31, 38, 1.5, '#BFE4F0') : ''); };
const disc = (x, y, r, f, lab) => c(x, y, r, f) + `<circle class="l" cx="${x}" cy="${y}" r="${r * 0.78}" stroke="#fff" stroke-opacity=".45" stroke-width=".8"/><circle class="l" cx="${x}" cy="${y}" r="${r * 0.58}" stroke="#fff" stroke-opacity=".45" stroke-width=".8"/>` + c(x, y, r * 0.36, lab) + c(x, y, 1.1, CREAM);
const RECORD = {
  2: () => disc(22, 23, 18, '#3A3036', '#8FA3AC') + l('M10 14l9 6M30 33l5 4M33 12l-5 6', '#fff', 1.2),
  3: () => disc(29, 22, 14, '#3A3036', GOLD) + p('M2 7h28v30H2z', '#5E8FA8') + l('M6 13h20M6 18h14', CREAM, 1.8) + c(16, 28, 5, '#FFE79A'),
  4: () => disc(29, 22, 14, '#3A3036', RED) + p('M2 7h28v30H2z', '#D9774A') + p('M2 37l14-16 14 16z', '#7B2E63') + c(22, 14, 4, '#FFE79A'),
  5: () => disc(22, 22, 19, '#7B2E63', '#FFE79A') + l('M16 20q6-4 12 0', INK) + l('M40 3v22l-10 6', '#8FA3AC', 2.4) + c(40, 4, 2.6, '#5E6E76'),
  6: () => p('M3 3h38v38H3z', WOOD) + p('M7 7h30v30H7z', '#4A2A3A') + disc(22, 21, 12.5, GOLD, RED) + p('M15 35.500h14v3.500H15z', GOLD),
  7: () => p('M20 26Q15 14 4 15 4 1 20 2q15 1 20 13-10 1-16 12z', GOLD) + p('M6 14Q8 5 20 5q11 1 16 9-8 0-14 7-6-7-16-7z', '#C9742F') + p('M6 32h32v9H6z', WOOD) + `<ellipse cx="22" cy="32" rx="14" ry="3.4" fill="#3A3036"/>` + l('M38 36h5v4', INK, 1.8) + c(22, 37, 1.6, GOLD),
};
const CURSE = () => l('M22 33v9', DARK, 5) + `<ellipse cx="22" cy="18" rx="14.5" ry="17" fill="#5B3A6E"/><ellipse cx="22" cy="18" rx="10.5" ry="13" fill="#B9C9D0"/>` + p('M15 21q0-7 7-7t7 7q-2 7-7 7t-7-7z', '#3A3036') + c(19, 20, 1.8, '#E6483C') + c(25, 20, 1.8, '#E6483C') + l('M27 5l-5 8 4 5-6 6 3 6', '#fff', 1.7) + p('M22-1l3 4-3 3-3-3z', '#E6483C');
const RING = () => `<circle class="l" cx="22" cy="29" r="11" stroke="${INK}" stroke-width="5.4"/><circle class="l" cx="22" cy="29" r="11" stroke="${GOLD}" stroke-width="3.6"/>` + p('M13 9l5-6h8l5 6-9 11z', '#D81E4B') + p('M18 3h8l-4 6zM13 9h9v11z', '#F0567A') + l('M6 6l3 2M38 6l-3 2M22-1v2M5 16h3M39 16h-3', GOLD, 1.8);
const JUNK = () => p('M8 18h16l-2 22H10z', '#9AA0A0') + p('M6 13l19-5 1 5-19 5z', '#B9BFBF') + l('M12 23v12M17 23v12', '#6E7474', 1.6) + p('M26 28l12-4 4 12-12 5z', '#B5846A') + l('M29 31l8-3M31 36l7-3', '#6E4632') + l('M14 40q12 4 24 1M31 8q6 2 3 7t4 6', '#6E7474', 1.8);
const TRINKET = {
  '': () => p('M8 38h28v4H8z', WOOD) + p('M9 26q2-14 14-13l1-3q5-4 9 0l5 2-5 3q3 18-12 20-10 1-12-9z', '#7FB2C9') + p('M9 26q7-5 13 0-2 8-9 6-3-2-4-6z', '#4E86A3') + c(30, 11, 1.2, INK) + l('M20 35v3M25 34v4', GOLD, 1.8),
  desi: () => p('M8 38h28v4H8z', GOLD) + p('M7 20q3-9 15-9 14-1 15 11v16h-6v-9H17v9h-6v-9q-3 2-3 8H4q0-10 3-17z', '#8FA3AC') + p('M17 11h13l3 13H14z', RED) + l('M15 20h17', GOLD, 1.8) + c(10, 20, 1.2, INK) + l('M14 29q-5 1-7 5', CREAM, 2),
  bangla: () => p('M13 40q-4-16 9-18 13 2 9 18z', RED) + l('M15 34h14M16 28h12', GOLD, 1.8) + c(22, 14, 9, '#F2C98F') + p('M13 13q0-11 9-11t9 11q-9-6-18 0z', INK) + c(19, 14, 1.2, INK) + c(25, 14, 1.2, INK) + l('M20 18q2 1.5 4 0', RED) + c(22, 7, 1.6, RED) + p('M10 40h24v3H10z', GOLD),
};
/** The picture of a lot. id: as in engine.js (c2 to c7, l2 to l7, r2 to r7, s1, j0, x5, g9). */
export function lotArt(id, look = '') {
  const v = +id.slice(1), k = id[0];
  const d = k === 'c' ? CLOCK[v]() : k === 'l' ? (look === 'desi' ? lantern(v) : look === 'bangla' ? jhar(v) : LAMP[v]()) : k === 'r' ? RECORD[v]() : k === 's' ? (TRINKET[look] || TRINKET[''])() : k === 'j' ? JUNK() : k === 'x' ? CURSE() : RING();
  return `<svg class="gl-art" viewBox="0 -2 44 47" aria-hidden="true">${d}</svg>`;
}
