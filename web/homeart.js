// Art for the home page. Three kinds, so each reads at a glance: today's deal is a sunrise, the weekly challenge is a
// night arena with a trophy, and the evening with friends is a lit window. All cut from paper (class ps: a piece with a shadow). Colours come from platform.css
// (--ch-…); the ornament changes with the look: pennants, a marigold toran (Desi) or alpona (Bangla).
const ring = (n, f) => Array.from({ length: n }, (_, i) => f(Math.round(i * 3600 / n) / 10, i)).join('');
const star = (x, y, r, o = 1) => `<path d="M${x} ${y - r}l${r * .28} ${r * .72} ${r * .72} ${r * .28}-${r * .72} ${r * .28}-${r * .28} ${r * .72}-${r * .28}-${r * .72}-${r * .72}-${r * .28} ${r * .72}-${r * .28}z" fill="#FFF3CF" opacity="${o}"/>`;
const svg = (w, h, body, cls = '') => `<svg class="pf-scene ${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${body}</svg>`;

/** The sun's rays: plain beams, rangoli petals or alpona loops. */
const rays = look => (look === 'desi'
  ? ring(16, a => `<path d="M0-30q9-12 0-26q-9 14 0 26z" fill="#E4572E" transform="rotate(${a})"/>`) + ring(16, a => `<circle cy="-62" r="3.4" fill="#C2185B" transform="rotate(${a + 11.2})"/>`)
  : look === 'bangla'
    ? `<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round">${ring(12, a => `<path d="M0-31c12-8 12-24 0-32c-12 8-12 24 0 32z" transform="rotate(${a})"/>`)}</g>` + ring(12, a => `<circle cy="-70" r="2.8" fill="#fff" transform="rotate(${a + 15})"/>`)
    : ring(12, (a, i) => `<path d="M-5-34h10l${i % 2 ? 3 : 5}-${i % 2 ? 20 : 34}h-${i % 2 ? 16 : 20}z" fill="#FFE9A8" opacity="${i % 2 ? .75 : .5}" transform="rotate(${a})"/>`));

/** What hangs across the top of the arena. */
const garland = look => {
  const pts = Array.from({ length: 17 }, (_, i) => [i * 30, 8 + 13 * Math.abs(Math.sin(i * Math.PI / 4))]);
  if (look === 'desi') return pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7.5" fill="${i % 2 ? '#F6A21A' : '#E4572E'}"/><circle cx="${x}" cy="${y}" r="3.4" fill="#FFD25E"/>${i % 4 === 0 ? `<path d="M${x} ${y + 6}q8 12 0 24q-8-12 0-24z" fill="#4E9A51"/>` : ''}`).join('');
  if (look === 'bangla') return `<g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round">${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 60 - 30} 0q30 40 60 0M${i * 60 - 14} 0q14 20 28 0"/><path d="M${i * 60} 25c6 5 6 11 0 16c-6-5-6-11 0-16z" fill="#fff" stroke="none"/>`).join('')}</g>`;
  return `<path d="M0 6q60 26 120 0t120 0 120 0 120 0" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.6"/>` + Array.from({ length: 16 }, (_, i) => { const x = i * 30 + 8, y = 7 + 11 * Math.sin((i * 30 + 15) % 120 / 120 * Math.PI) * (Math.floor((i * 30 + 15) / 120) % 2 ? -.3 : 1); return `<path d="M${x} ${y}h15l-7.5 17z" fill="${['#FF7A6B', '#FFD25E', '#6FD3C0', '#A9A4FF'][i % 4]}"/>`; }).join('');
};

/** One opening cut in a sheet of paper; the sheets lie one behind the other. n bumps, k turns them. */
const cut = (cx, cy, rx, ry, n, k, bump = .09) => { let d = ''; for (let i = 0; i < 120; i++) { const a = i * Math.PI / 60, r = 1 - bump + bump * Math.abs(Math.sin(a * n / 2 + k)); d += `${i ? 'L' : 'M'}${(cx + rx * r * Math.sin(a)).toFixed(1)} ${(cy - ry * r * Math.cos(a)).toFixed(1)}`; } return d + 'z'; };
/** A pile of sheets round a light: colours from the far one to the near one, which is the tile itself. */
const pile = (cx, cy, r, ry, n, cols) => cols.map((c, i) => `<path class="ps" d="${cut(cx, cy, r * (1 + (cols.length - i) * .27), ry * (1 + (cols.length - i) * .27), n, i * .8)}" fill="${c}"/>`).join('');
const layers = (cx, cy, r, ry, n, cols, light) => `${pile(cx, cy, r, ry, n, cols)}<path class="ps in" d="${cut(cx, cy, r, ry, n, .4)}" fill="${light}"/>`;

/** Today's deal: the sun comes up behind paper hills. */
export const dailyArt = look => svg(480, 130, `
  ${layers(398, 78, 62, 56, 14, ['#F7A867', '#FBBE7E', '#FFD59A'], '#FFF0C6')}
  <g class="ps"><g transform="translate(398 78) scale(.8)">${rays(look)}<circle r="27" fill="#FFC53D"/></g></g>
  <path class="ps" d="M0 116q80-34 170-14t170-10 140 4v44H0z" fill="var(--ch-hill1)"/><path class="ps" d="M0 128q120-26 240-8t240-10v30H0z" fill="var(--ch-hill2)"/>`);

/** The weekly challenge: a trophy in the light at the bottom of a star of paper, and the look's garland. */
export const weeklyArt = look => svg(480, 200, `
  ${layers(362, 104, 62, 62, 16, ['#5A35A8', '#8A4FC0', '#C27BCB'], '#FFE9B0')}
  <path class="ps" d="M286 210v-34h46v-14h60v20h46v28z" fill="var(--ch-stand)"/>
  <g font-family="Georgia,serif" font-weight="700" fill="#fff" text-anchor="middle"><text x="362" y="186" font-size="19">1</text><text x="309" y="195" font-size="14">2</text><text x="415" y="198" font-size="13">3</text></g>
  <g class="ps"><path d="M340 78h-15c-2 22 8 32 22 34M384 78h15c2 22-8 32-22 34" fill="none" stroke="#D9921A" stroke-width="6" stroke-linecap="round"/><path d="M337 70h50c0 32-6 50-20 54v18h12v18h-34v-18h12v-18c-14-4-20-22-20-54z" fill="#F0B02E"/></g>
  <path class="ps" d="M332 62h60v10h-60zM342 148h40v14h-40z" fill="#FFD566"/>
  <path class="ps" d="M362 80l4.400 9 9.900 1.400-7.200 7 1.700 9.800-8.800-4.600-8.800 4.600 1.700-9.800-7.200-7 9.900-1.400z" fill="#FFF6DC"/>
  <g class="ps">${star(284, 70, 9)}${star(446, 60, 10)}${star(262, 128, 6, .85)}${star(228, 162, 6, .7)}</g><g class="ps">${garland(look)}</g>`);

/** An evening with friends: a lit window cut through the wall, and paper players round the table. */
export const nightArt = look => svg(480, 200, `
  ${layers(372, 92, 74, 60, 0, ['#1D5E72', '#3F8C98', '#86C3BE'], '#FFE7AE')}
  <g class="ps"><rect x="322" y="54" width="100" height="66" rx="7" fill="#143646"/></g><rect x="329" y="61" width="86" height="52" rx="3" fill="#FFF3D2"/>
  ${[[346, 78, '#D9805A'], [372, 78, '#2F8F86'], [398, 78, '#E9A63A'], [359, 97, '#7A5AA8'], [385, 97, '#D9805A']].map(([x, y, c]) => `<circle class="ps" cx="${x}" cy="${y}" r="8.500" fill="${c}"/>`).join('')}
  <ellipse class="ps" cx="372" cy="200" rx="152" ry="46" fill="#7A4B2B"/><ellipse class="ps" cx="372" cy="198" rx="140" ry="37" fill="#B5793F"/>
  ${[[278, 180, '#E4572E'], [322, 168, '#2F8F86'], [422, 168, '#F0B02E'], [464, 180, '#8A6BC0']].map(([x, y, c]) => `<path class="ps" d="M${x - 5} ${y - 14}a10 10 0 1 1 10 0l6 24h-22z" fill="${c}"/>`).join('')}
  ${[-14, 0, 14].map(a => `<rect class="ps" x="363" y="170" width="18" height="26" rx="3" fill="#FFFDF6" transform="rotate(${a} 372 206)"/>`).join('')}
  <g class="ps">${garland(look)}</g>`);

/** Small emblems beside the headings of the game groups. */
export const GROUP_ART = {
  p: '<svg class="pf-emblem" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#E4572E"/><path d="M16 6.500l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z" fill="#FFE9A8"/></svg>',
  l: '<svg class="pf-emblem" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#22897F"/><rect x="8.5" y="8.5" width="15" height="15" rx="3.5" fill="#fff" transform="rotate(12 16 16)"/><g fill="#22897F"><circle cx="12.5" cy="11.8" r="1.7"/><circle cx="16" cy="16" r="1.7"/><circle cx="19.5" cy="20.2" r="1.7"/></g></svg>',
  d: '<svg class="pf-emblem" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#4B3B8F"/><path d="M9 22l-1.5-10 5 4L16 9l3.5 7 5-4L23 22z" fill="#F6C343"/><path d="M9 23.500h14v2H9z" fill="#FFE08A"/></svg>',
};
