// Illustrated How to play slides for Steamreach (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). The pictures are a made-up stretch of the Reach.
import { BUILDS, SHARE_CASH, SHARE_POINTS, INCOME_POINTS, MAX_LOCO } from './engine.js?v=my18135g';
import { PCOL, GCOL } from './view.js?v=my18135g';

// A little line: 5 places in a row, a few above.
const P = [[40, 95], [130, 60], [225, 95], [320, 60], [400, 95]];
/** o: { cities:{i:colour}, track:[[a,b,owner]], routes:[[a,b,cost,glow]], cubes:{i:[colours]}, hot:[path], labels:{i:text} } */
function map(o = {}) {
  let s = `<svg class="ht-map" viewBox="0 0 440 150" xmlns="http://www.w3.org/2000/svg"><rect width="440" height="150" rx="10" style="fill:var(--land,#E4EBDD)"/>`;
  (o.routes || []).forEach(([a, b, c, glow]) => {
    const [x1, y1] = P[a], [x2, y2] = P[b];
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${glow ? 'var(--accent)' : c === 4 ? '#4D8FC4' : c === 3 ? '#B08D57' : 'var(--muted)'}" stroke-width="${glow ? 4 : 3}" stroke-dasharray="${glow ? '10 6' : '2 7'}" stroke-linecap="round"/>
      <circle cx="${(x1 + x2) / 2}" cy="${(y1 + y2) / 2}" r="10" style="fill:var(--panel,#fff);stroke:var(--muted)" stroke-width="1.5"/><text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 + 4}" text-anchor="middle" font-size="11" font-weight="800" style="fill:var(--ink)">£${c}</text>`;
  });
  (o.track || []).forEach(([a, b, w]) => { const [x1, y1] = P[a], [x2, y2] = P[b]; s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${PCOL[w]}" stroke-width="9" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--panel,#fff)" stroke-width="3" stroke-dasharray="2 7" opacity=".8"/>`; });
  const hot = o.hot || [];
  hot.slice(1).forEach((b, i) => { const [x1, y1] = P[hot[i]], [x2, y2] = P[b]; s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--ink)" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round"/>`; });
  P.forEach(([x, y], i) => {
    const c = (o.cities || {})[i];
    s += c ? `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" rx="8" style="fill:${GCOL[c]};stroke:var(--ink)" stroke-opacity=".5" stroke-width="2"/>`
      : `<circle cx="${x}" cy="${y}" r="8" style="fill:var(--panel,#fff);stroke:var(--muted)" stroke-width="2.5"/>`;
    ((o.cubes || {})[i] || []).forEach((g, k) => { s += `<rect x="${x - 14 + k * 16}" y="${y - 38}" width="13" height="13" rx="2.5" style="fill:${GCOL[g]};stroke:var(--ink)" stroke-opacity=".5" stroke-width="1.5"/>`; });
    const l = (o.labels || {})[i]; if (l) s += `<text x="${x}" y="${y + 32}" text-anchor="middle" font-size="12" font-weight="700" style="fill:var(--ink)">${l}</text>`;
  });
  return s + '</svg>';
}
const badge = (t, c = 'var(--accent)', big = '') => `<span class="ht-badge ${big}" style="--c:${c}">${t}</span>`;

export const slides = [
  {
    page: '#how + p',
    sel: '#pf-game [data-r="status"]', up: '.sr-pane',
    title: 'Build, then haul twice',
    text: 'Every round has three phases: everyone <b>builds track</b>, then everyone makes a <b>first haul</b> and a <b>second haul</b>. The railway with the lowest income goes first.',
    art: `<div class="ht-row">${badge('Build', 'var(--accent)', 'big')}<span class="ht-op">→</span>${badge('Haul', 'var(--accent)', 'big')}<span class="ht-op">→</span>${badge('Haul', 'var(--accent)', 'big')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(1)',
    sel: '#pf-game .sr-mapwrap',
    title: 'Lay track',
    text: `Build up to <b>${BUILDS} links</b> a round. Track must start at a city or join your own track. Open country costs £2, hills £3, rivers and long climbs £4.`,
    art: map({ cities: { 0: 'r', 4: 'b' }, track: [[0, 1, 0]], routes: [[1, 2, 2, true], [2, 3, 3], [3, 4, 4]] }),
  },
  {
    page: '#how ~ ol > li:nth-child(2)',
    sel: '#pf-game [data-r="players"]', up: '.sr-pane',
    title: 'Shares pay for track',
    text: `Short of cash? Issue a <b>share</b> for £${SHARE_CASH}. Each share costs £1 every round and <b>−${SHARE_POINTS} points</b> at the end, so don't overdo it.`,
    art: `<div class="ht-row">${badge(`Share +£${SHARE_CASH}`, 'var(--accent)', 'big')}<span class="ht-op">→</span>${badge('−£1 every round', 'var(--danger,#C2412D)')}${badge(`−${SHARE_POINTS} points at the end`, 'var(--danger,#C2412D)')}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(3)',
    sel: '#pf-game .sr-mapwrap',
    title: 'Haul goods to their colour',
    text: 'Tap a cube, then a ringed city. A cube travels along <b>any built track</b> to a city of its colour, and stops at the first one it reaches. Each link used gives <b>+1 income</b> to its owner.',
    art: map({ cities: { 0: 'b', 2: 'y', 4: 'b' }, cubes: { 0: ['y', 'b'] }, track: [[0, 1, 0], [1, 2, 1]], hot: [0, 1, 2], labels: { 0: 'grain here', 2: 'grain city' } })
      + `<div class="ht-row">${badge('You +1 income', PCOL[0])}${badge('Rival +1 income', PCOL[1])}</div>`,
  },
  {
    page: '#how ~ ol > li:nth-child(4)',
    sel: '#pf-game [data-r="status"]', up: '.sr-pane',
    title: 'Bigger locomotives',
    text: `Your locomotive hauls a cube as many links as its size. Instead of a haul, you can <b>upgrade</b> it (up to ${MAX_LOCO}). Each size costs £1 a round.`,
    art: map({ cities: { 0: 'b', 4: 'y' }, cubes: { 0: ['y'] }, track: [[0, 1, 0], [1, 2, 0], [2, 3, 0], [3, 4, 0]], labels: { 0: 'grain', 4: '4 links away' } }),
  },
  {
    page: '#how ~ ol + p',
    sel: '#pf-game [data-r="players"]', up: '.sr-pane',
    title: 'Final score',
    text: `At the end of each round, collect your income, then pay £1 per share and £1 per locomotive size. After the last round, score <b>income ×${INCOME_POINTS}</b>, plus 1 per link you built, minus ${SHARE_POINTS} per share.`,
    art: `<div class="ht-row">${badge(`income ×${INCOME_POINTS}`, 'var(--gold,#B8860B)', 'big')}<span class="ht-op">+</span>${badge('links')}<span class="ht-op">−</span>${badge(`shares ×${SHARE_POINTS}`, 'var(--danger,#C2412D)')}</div>`,
  },
];

import { wantsEnglish } from '../reword.js?v=my18135g';
import { SLIDES_BN, CAPS_BN } from './bangla.js?v=my18135g';
import { SLIDES_DESI, CAPS_DESI } from './desi.js?v=my18135g';

/** The slides in a table's look ('' classic, 'desi' Rail Gaadi, 'bangla' কু ঝিক ঝিক): the look's own slides and captions,
 *  and its currency in the pictures (drawings unchanged). */
export function skinned(skin) {
  const [SL, CAPS, cur] = skin === 'desi' ? [SLIDES_DESI, CAPS_DESI, '₹'] : skin === 'bangla' && !wantsEnglish() ? [SLIDES_BN, CAPS_BN, '৳'] : [];
  if (!SL) return slides;
  const cap = s => s.replace(/>([^<>]+)</g, (m, t) => (CAPS[t.trim()] ? `>${CAPS[t.trim()]}<` : m)).replace(/£/g, cur);
  return slides.map((sl, i) => ({ ...sl, ...SL[i], art: typeof sl.art === 'string' ? cap(sl.art) : sl.art }));
}
