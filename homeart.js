// Art for the home page. Three kinds, so each reads at a glance: today's deal is a sunrise, the weekly challenge is a
// night arena with a trophy, and ordinary games keep their own scenes (art.js). Colours come from platform.css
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

/** Today's deal: the sun comes up behind hills, over a fan of freshly dealt cards. */
export const dailyArt = look => svg(480, 130, `
  <g transform="translate(398 78)">${rays(look)}<circle r="27" fill="#FFD25E"/><circle r="27" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.5"/></g>
  <g fill="#fff" opacity=".75"><path d="M272 58h40a8 8 0 0 0-8-10 13 13 0 0 0-24 1 7 7 0 0 0-8 9z"/><path d="M300 22h30a7 7 0 0 0-7-8 10 10 0 0 0-18 1 6 6 0 0 0-5 7z" opacity=".8"/></g>
  <path d="M0 112q80-34 170-14t170-10 140 4v38H0z" fill="var(--ch-hill1)"/><path d="M0 124q120-26 240-8t240-10v24H0z" fill="var(--ch-hill2)"/>`);

/** The weekly challenge: spotlights on a trophy, a podium, stars and the look's garland. */
export const weeklyArt = look => svg(480, 200, `
  <path d="M340 200L250 0h52zM384 200L470 0h-52z" fill="#fff" opacity=".1"/><path d="M362 200L334 0h56z" fill="#fff" opacity=".09"/>
  ${star(300, 74, 8)}${star(438, 66, 9)}${star(452, 122, 5, .8)}${star(284, 118, 5, .7)}${star(236, 150, 5, .6)}${star(206, 172, 4, .5)}${star(258, 46, 4, .5)}
  ${[[312, 100, '#FF7A6B', 20], [420, 96, '#6FD3C0', -30], [330, 58, '#A9A4FF', 60], [402, 52, '#FFD25E', 10], [262, 92, '#FFD25E', -20], [444, 146, '#FF7A6B', 45]].map(([x, y, c, a]) => `<rect x="${x}" y="${y}" width="9" height="4.5" rx="1" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join('')}
  <path d="M286 200v-26h46v-16h60v22h46v20z" fill="var(--ch-stand)"/><path d="M332 158h60v7h-60zM286 174h46v5h-46zM392 180h46v5h-46z" fill="#fff" opacity=".22"/>
  <g font-family="Georgia,serif" font-weight="700" fill="#fff" text-anchor="middle"><text x="362" y="190" font-size="21">1</text><text x="309" y="195" font-size="14">2</text><text x="415" y="197" font-size="13">3</text></g>
  <circle cx="362" cy="104" r="50" fill="#FFD25E" opacity=".16"/>
  <g><path d="M340 78h-15c-2 22 8 32 22 34M384 78h15c2 22-8 32-22 34" fill="none" stroke="#E0A21F" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M337 70h50c0 32-6 50-20 54v14h12a5 5 0 0 1 5 5v7h-44v-7a5 5 0 0 1 5-5h12v-14c-14-4-20-22-20-54z" fill="#F6C343"/><path d="M345 76h8c0 20 2 30 7 40-10-6-14-20-15-40z" fill="#FFF0B8" opacity=".85"/><path d="M335 67h54v6h-54z" fill="#FFE08A"/>
    <path d="M362 81l4.4 9 9.9 1.4-7.2 7 1.7 9.8-8.8-4.6-8.8 4.6 1.7-9.8-7.2-7 9.9-1.400z" fill="#B87A0C"/></g>
  ${garland(look)}`);

/** An evening with friends: a lit window, a string of lamps and a table with a game on it. */
export const nightArt = look => svg(480, 200, `
  <rect x="318" y="34" width="116" height="78" rx="6" fill="#0C2A3A"/><rect x="324" y="40" width="104" height="66" rx="3" fill="#FFD98A"/>
  ${[[346, 60, '#D9805A'], [370, 60, '#8CC7E8'], [394, 60, '#6DAE7A'], [358, 80, '#F2C04A'], [382, 80, '#B7A6E0'], [406, 80, '#D9805A']].map(([x, y, c]) => `<path d="M${x} ${y - 11}l10 5.500v11l-10 5.500-10-5.500v-11z" fill="${c}" stroke="#FFF6DF" stroke-width="1.5"/>`).join('')}
  <path d="M356 112h40v8h-40z" fill="#0C2A3A"/><ellipse cx="372" cy="196" rx="150" ry="42" fill="#7A4B2B"/><ellipse cx="372" cy="191" rx="143" ry="37" fill="#A8703F"/>
  ${[[286, 178, '#FF7A6B'], [324, 168, '#6FD3C0'], [420, 168, '#FFD25E'], [458, 178, '#B7A6E0']].map(([x, y, c]) => `<path d="M${x - 5} ${y - 14}h10l6 22h-22z" fill="${c}"/><circle cx="${x}" cy="${y - 20}" r="9" fill="${c}"/>`).join('')}
  <g transform="translate(372 184)">${[-14, 0, 14].map(a => `<rect x="-9" y="-16" width="18" height="26" rx="3" fill="#fff" stroke="#3B2A22" stroke-opacity=".35" transform="rotate(${a} 0 22)"/>`).join('')}</g>
  ${garland(look)}`);

/** The site's own picture: a table from above, a game in the middle, and one seat left open for you. */
export const heroArt = look => {
  const seat = (x, y, c) => `<ellipse cx="${x}" cy="${y + 5}" rx="35" ry="27" fill="#000" opacity=".12"/><ellipse cx="${x}" cy="${y}" rx="35" ry="27" fill="${c}"/><ellipse cx="${x}" cy="${y - 4}" rx="25" ry="18" fill="#fff" opacity=".18"/>`;
  const pawn = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M-4-10h8l5 18h3v7h-24v-7h3z"/><circle cy="-15" r="8"/></g>`;
  const hex = (x, y, c) => `<path d="M${x} ${y - 21}l19 10.500v21l-19 10.5-19-10.500v-21z" fill="${c}" stroke="#FFF6DF" stroke-width="2.5"/>`;
  return `<svg class="pf-hero-art" viewBox="0 0 520 300" aria-hidden="true">
    ${seat(150, 44, '#E4572E')}${seat(370, 44, '#22897F')}${seat(40, 160, '#C2418F')}
    <g><ellipse cx="478" cy="160" rx="48" ry="40" fill="var(--pf-accent)" opacity=".16"/><ellipse cx="478" cy="160" rx="35" ry="28" fill="none" stroke="var(--pf-accent)" stroke-width="3.5" stroke-dasharray="8 6"/><path d="M478 148v24M466 160h24" stroke="var(--pf-accent)" stroke-width="4.5" stroke-linecap="round"/></g>
    <ellipse cx="260" cy="172" rx="196" ry="112" fill="#000" opacity=".14"/><ellipse cx="260" cy="160" rx="196" ry="112" fill="#8A5A34"/><ellipse cx="260" cy="154" rx="188" ry="104" fill="#A8703F"/>
    ${look === 'bangla' || look === 'desi' ? `<g fill="none" stroke="${look === 'desi' ? '#FFD25E' : '#fff'}" stroke-width="2.2" opacity=".85" transform="translate(260 154) scale(1 .56)">${ring(24, a => `<path d="M0-176c8-6 8-16 0-22c-8 6-8 16 0 22z" transform="rotate(${a}) translate(0 22)"/>`)}<circle r="148"/></g>` : '<ellipse cx="260" cy="154" rx="172" ry="90" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>'}
    ${hex(241, 126, '#8CC7E8')}${hex(279, 126, '#F2C04A')}${hex(222, 158, '#6DAE7A')}${hex(260, 158, '#D9805A')}${hex(298, 158, '#B7A6E0')}${hex(241, 190, '#F2C04A')}${hex(279, 190, '#6DAE7A')}
    ${pawn(222, 162, '#3B47B8', .8)}${pawn(279, 130, '#C2272D', .8)}${pawn(279, 194, '#22897F', .8)}
    <g transform="translate(128 156)">${[[-16, '#fff'], [0, '#fff'], [16, '#fff']].map(([a, c], i) => `<g transform="rotate(${a} 0 40)"><rect x="-15" y="-22" width="30" height="42" rx="4" fill="${c}" stroke="#3B2A22" stroke-opacity=".35"/><circle cy="-1" r="7" fill="${['#E4572E', '#F2B233', '#22897F'][i]}"/></g>`).join('')}</g>
    <g transform="translate(372 128) rotate(12)"><rect x="-15" y="-15" width="30" height="30" rx="6" fill="#fff"/>${[[-7, -7], [7, 7], [0, 0], [7, -7], [-7, 7]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="#C2272D"/>`).join('')}</g><g transform="translate(398 162) rotate(-14)"><rect x="-13" y="-13" width="26" height="26" rx="5" fill="#FFE9A8"/>${[[-5, -5], [5, 5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#3B2A22"/>`).join('')}</g>
    <g>${[0, 5, 10].map(d => `<ellipse cx="352" cy="${206 - d}" rx="13" ry="6.5" fill="#E0A21F" stroke="#FFE9A8" stroke-width="1.5"/>`).join('')}${[0, 5].map(d => `<ellipse cx="176" cy="${220 - d}" rx="13" ry="6.5" fill="#C9CED8" stroke="#fff" stroke-width="1.5"/>`).join('')}</g></svg>`;
};

/** Small emblems beside the headings of the game groups. */
export const GROUP_ART = {
  p: '<svg class="pf-emblem" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#E4572E"/><path d="M16 6.500l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z" fill="#FFE9A8"/></svg>',
  l: '<svg class="pf-emblem" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#22897F"/><rect x="8.5" y="8.5" width="15" height="15" rx="3.5" fill="#fff" transform="rotate(12 16 16)"/><g fill="#22897F"><circle cx="12.5" cy="11.8" r="1.7"/><circle cx="16" cy="16" r="1.7"/><circle cx="19.5" cy="20.2" r="1.7"/></g></svg>',
  d: '<svg class="pf-emblem" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#4B3B8F"/><path d="M9 22l-1.5-10 5 4L16 9l3.5 7 5-4L23 22z" fill="#F6C343"/><path d="M9 23.500h14v2H9z" fill="#FFE08A"/></svg>',
};
