// Shoalhold board for the Open Seat Games website. Draws the server's view and sends moves; the server decides what is
// legal. The river is one SVG of 37 hexes; the forecast (what a current would do) is worked out here with the engine's
// own drift(), so what a player sees is exactly what the rules will do.
import { panes } from '../panes.js?v=my93iful';
import { HEXES, NEAR, HEX_NAME, N, STEPS, CROWD, HUT_WORTH, STEADY, STRONG, SETTLERS, HUTS, RIVER_PUSH, DIR_NAME, STRENGTH_NAME, cardDir, cardStrength,
  combine, forecast, islandsOf, scoreNow, scoringRounds, whyNot, actors } from './engine.js?v=my93iful';
import { PROLOGUE, STORIES } from './lore.js?v=my93iful';
import { DESI } from './desi.js?v=my93iful';
import { BANGLA } from './bangla.js?v=my93iful';
import { swapper, wantsEnglish } from '../reword.js?v=my93iful';
import { keyboard } from '../keys.js?v=my93iful';
import { mover, turnOf } from '../moves.js?v=my93iful';
import { tableView } from '../tableview.js?v=my93iful';

const join = (xs, and = 'and') => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${and} ${xs[xs.length - 1]}`);
const s1 = n => (n === 1 ? '' : 's'), hexes = n => `${n} hex${n === 1 ? '' : 'es'}`;

/** Every word on the board. Desi Tadka (Majuli) lives in desi.js, Bangla (চর দখল) in bangla.js, with the same keys;
 *  the rules never change. */
const CLASSIC = {
  title: 'Shoalhold', dir: DIR_NAME, strength: STRENGTH_NAME, and: 'and',
  roundOf: (r, n) => `Round ${r} of ${n}`, scoresIn: k => (k === 0 ? 'islands score after this round' : k === 1 ? 'islands score after next round' : `islands score in ${k + 1} rounds`),
  // status
  yourTurn: n => `Your turn: ${n} step${s1(n)} left`, turnOf: name => `${name} is on the islands`, turnOfHint: 'Look at the forecast below while you wait.',
  tideYou: 'Play a current card', tideYouHint: 'Everyone plays one in secret. Tap a card to see what it would do.',
  tideWait: n => `Waiting for ${n} more…`, tideWaitHint: 'Your card is in. All the cards are shown together.',
  watching: 'You are watching this game.', sending: 'Sending…', over: 'The river rests',
  points: 'points', supply: n => `${n} settler${s1(n)} to land`, hutsLeft: n => `${n} hut${s1(n)} to build`,
  // the steps
  act: { land: 'Land', move: 'Move', reeds: 'Reeds', hut: 'Hut' }, end: 'End turn',
  hint: {
    land: 'Tap a shore to land a settler from your supply.', move: 'Tap your settlers, then tap where they walk to.',
    reeds: 'Tap sand under one of your settlers: it becomes firm ground and lasts one wash longer.',
    hut: `Tap firm ground under one of your settlers. A hut counts as ${HUT_WORTH} people.`,
    to: (n, name) => `Moving ${n} from ${name}. Tap where they walk to.`,
  },
  noGo: { land: 'You have no settler to land, or no room.', move: 'Nobody of yours can walk anywhere.', reeds: 'None of your settlers stands on sand.', hut: 'You need a settler on firm ground, and a hut left to build.' },
  howMany: 'How many walk', cancel: 'Cancel',
  // the board
  boardH: 'The river', river: 'River', riverPush: d => `The river itself pushes ${d}, ${RIVER_PUSH}`,
  landName: ['open water', 'sand', 'firm ground'],
  hexLabel: (name, land, who, mode) => `${name}, ${land}${who ? `: ${who}` : ''}.${mode ? ` ${mode}` : ''}`,
  doHere: { land: 'Land here.', move: 'Move here.', from: 'Move from here.', reeds: 'Plant reeds here.', hut: 'Build a hut here.' },
  whoMen: (name, n) => `${name} ${n}`, whoHut: name => `${name}'s hut`, nobody: 'nobody here',
  hexInfo: (name, land, size, who) => `<b>${name}</b>: ${land}, on an island of ${hexes(size)}. ${who}.`,
  // the forecast
  fcH: 'Forecast', fcHint: 'Tap a direction and a strength to see what that current would do.',
  fcDir: d => `Current flowing ${d}`, fcOff: 'Clear', fcTitle: (d, s) => `${d}, ${s}`,
  fcText: (washed, worn, menGone, hutGone) => `${washed ? `${hexes(washed)} wash${washed === 1 ? 'es' : ''} away and settle${washed === 1 ? 's' : ''} on the far side.` : 'No land washes away.'}${worn ? ` ${worn} firm hex${worn === 1 ? ' turns' : 'es turn'} back to sand.` : ''}${menGone || hutGone ? ` You would lose ${[menGone ? `${menGone} settler${s1(menGone)}` : '', hutGone ? `${hutGone} hut${s1(hutGone)}` : ''].filter(Boolean).join(' and ')}.` : ''}`,
  still: 'Still water: nothing moves.', keyWash: 'washes away', keyWorn: 'turns to sand', keyGrown: 'new sand',
  // cards
  handH: 'Your current cards', cardLabel: (d, s) => `${d}, push ${s}`, cardSolo: t => `With only the river's push added: ${t}.`,
  play: 'Play this card', handHint: 'You play one when everyone has had a turn. Tap a card to see what it would do.',
  // the last tide
  tideH: r => `The tide of round ${r}`, riverRow: 'The river', ran: (d, s) => `The current ran ${d}: ${s}`, ranStill: 'The pushes cancelled out: still water',
  lost: (name, men, huts) => `${name} lost ${[men ? `${men} settler${s1(men)}` : '', huts ? `${huts} hut${s1(huts)}` : ''].filter(Boolean).join(' and ')}`, noLoss: 'Nobody lost anything.',
  scored: n => `Scoring ${n} of 3`,
  // the panes on the right
  players: 'Families', islesH: 'If it scored now', isle: (name, n) => `${name} · ${hexes(n)}`, empty: 'nobody yet',
  you: 'You', bot: 'Bot', offline: 'Offline', acting: 'on turn', picked: 'card played', picking: 'choosing a card…', stock: (m, h) => `${m} in supply · ${h} hut${s1(h)} left`,
  storiesH: 'Stories of the shoals', logH: 'River log', close: 'Close',
  // the log
  logRound: (r, d) => `Round ${r}: the river pushes ${d}.`, logLand: (n, h) => `${n} landed a settler on ${h}.`,
  logMove: (n, k, a, b) => `${n} moved ${k} from ${a} to ${b}.`, logReeds: (n, h) => `${n} planted reeds on ${h}.`, logHut: (n, h) => `${n} built a hut on ${h}.`,
  logRest: n => `${n} ended the turn early.`, logTide: (d, s, w) => `The current ran ${d}, ${s}: ${w ? `${hexes(w)} washed away` : 'the land held'}.`,
  logStill: 'Still water: nothing moved.', logScore: (n, parts) => `Scoring ${n}: ${parts}.`, logEnd: 'The river rests. The game is over.',
  note: n => `Points after ${n} rounds.`, detail: n => `${n} people on the islands at the end`,
  prologue: PROLOGUE, stories: STORIES,
};
export const skinOf = skin => (skin === 'desi' ? DESI : skin === 'bangla' ? BANGLA : CLASSIC);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (g, cls = '') => `<svg class="ico ${cls}" aria-hidden="true"><use href="#sh-i-${g}"/></svg>`;
/** An arrow the way a current flows (0 east, clockwise in sixths of a turn). */
export const arrow = (d, cls = '') => `<svg class="ico ${cls}" aria-hidden="true" viewBox="0 0 24 24"><use href="#sh-i-arrow" transform="rotate(${d * 60} 12 12)" width="24" height="24"/></svg>`;
export const waves = n => `<span class="sh-waves" aria-hidden="true">${ico('wave').repeat(n)}</span>`;

/** Icon sprite; also used by the How to play pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="sh-i-arrow" viewBox="0 0 24 24"><path d="M2 9.5h11V4.2L22.5 12 13 19.8V14.5H2z"/></symbol>
  <symbol id="sh-i-wave" viewBox="0 0 24 24"><path d="M1 14c3.7 0 3.7-5 7.3-5s3.7 5 7.4 5 3.7-5 7.3-5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></symbol>
  <symbol id="sh-i-land" viewBox="0 0 24 24"><path d="M12 1.5a3.6 3.6 0 1 1 0 7.2 3.6 3.6 0 0 1 0-7.2zM5.5 17c0-4.5 2.6-7.3 6.5-7.3s6.5 2.8 6.5 7.3z"/><path d="M2 21c3.3 0 3.3-2 6.7-2s3.3 2 6.6 2 3.4-2 6.7-2" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
  <symbol id="sh-i-move" viewBox="0 0 24 24"><circle cx="7.5" cy="5" r="3"/><path d="M2.5 19c0-6 1.9-9.5 5-9.5s5 3.5 5 9.5z"/><path d="M14 12h4V8.5l5 4.7-5 4.8v-3.5h-4z"/></symbol>
  <symbol id="sh-i-reeds" viewBox="0 0 24 24"><path d="M6 22C6 14 5 9 2.5 5M9.5 22c0-9 0-14-.5-19M13.5 22c0-8 1-13 3-17M17.5 22c0-6 1.5-9 4-12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M7.7 1.5h2.5v6H7.7zM15.5 2.5l2.3.6-1.5 5.7-2.3-.6z"/></symbol>
  <symbol id="sh-i-hut" viewBox="0 0 24 24"><path d="M12 2 1.5 12H4v9h16v-9h2.5z"/><path d="M10 21v-6h4v6z" fill="var(--sh-door,#fff)"/></symbol>
  <symbol id="sh-i-end" viewBox="0 0 24 24"><path d="M4 12.5 9.5 18 20 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</svg>`;

/** The mark in a player's round token: the first letter of the name, or the seat's number when two names start alike. */
const markOf = (names, i) => { const L = names.map(n => ([...String(n).trim()][0] || '?').toUpperCase()); return L.filter(x => x === L[i]).length > 1 ? String(i + 1) : L[i]; };

/* ---------- the river as an SVG ---------- */
const W = 86.6, HX = HEXES.map(h => W * (h.q + h.r / 2)), HY = HEXES.map(h => 75 * h.r);
const PTS = [[0, -50], [43.3, -25], [43.3, 25], [0, 50], [-43.3, 25], [-43.3, -25]];
const poly = k => PTS.map(([x, y]) => `${(x * k).toFixed(1)},${(y * k).toFixed(1)}`).join(' ');
const FULL = poly(1), INNER = poly(0.9);
/** The edges of a hex, by the direction they face: the points before and after. */
const EDGE = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 1]];
/** Where pieces stand on a hex: 1 to 4 of them. */
const SPOT = [[], [[0, 12]], [[-17, 12], [17, 12]], [[-27, 13], [0, 13], [27, 13]], [[-16, -7], [16, -7], [-16, 26], [16, 26]]];
/** Ground marks: grains on sand with what the river left there, tufts on firm ground with what grows there. */
const GRAINS = '<path class="sh-grain" d="M-24-6h.1M20-12h.1M-8 30h.1M27 14h.1M-30 16h.1M6-2h.1M12 34h.1M-14 14h.1"/>';
const LEFT = ['<path class="sh-ripple" d="M-32 24q8-5 16 0t16 0M-24 32q8-5 16 0t16 0"/><path class="k1" d="M22 24q0-8 7-9 7 1 7 9-7 4-14 0z"/><path class="kl" d="M26 24l1-7M29 25v-9M32 24l-1-7"/>', '<path class="k2" d="M-34 22l26 6-1 4-26-6zM-22 24l4-8 3 1-3 8z"/><path class="sh-ripple" d="M10 34q7-5 14 0"/>',
  '<path class="k3" d="M20 26q0-6 7-6t7 6-7 5-7-5z"/><path class="kl3" d="M20 24l-5-5M34 24l5-5M21 30l-4 3M33 30l4 3M24 20v-3M30 20v-3"/><path class="sh-ripple" d="M-30 28q7-5 14 0t14 0"/>', '<path class="k4" d="M-30 26q0-6 6-6t7 6zM-19 28q0-4 5-4t5 4z"/><path class="sh-ripple" d="M12 30q7-5 14 0"/>'];
const TUFTS = '<path class="sh-tuft" d="M-37 14q-1-8-4-11M-35 14q0-9 1-13M-33 14q1-8 5-10M33 18q-1-8-5-11M35 18q0-9 1-13M37 18q1-8 5-10M-3 42q-1-7-4-9M0 42V31M3 42q1-7 4-9"/><path class="sh-head" d="M-34 1v-6M36 5v-6M0 31v-5"/>';
const BUSH = '<path class="k5" d="M-37-14q-3-10 6-12 6-6 12 1 7 2 4 11-10 5-22 0z"/><path class="k6" d="M-33-16q-1-6 5-6 5-3 7 2 2 3-2 5z"/>';
const TREE = { '': `<path class="k2" d="M26-12h3.5v-9H26z"/>${BUSH.replaceAll('M-37-14', 'M16-20').replaceAll('M-33-16', 'M20-22')}`, desi: '<path class="kt" d="M28-10q3-14-1-24"/><path class="k5" d="M27-34q-9-7-15 1 8-3 15-1zm0 0q-5-10-13-7 9 1 13 7zm0 0q4-10 12-7-8 1-12 7zm0 0q9-5 13 3-7-4-13-3zm0 0q-8 3-7 10 3-6 7-10zm0 0q7 3 6 11-3-6-6-11z"/>', bangla: '<path class="k5" d="M28-12q-3-10-13-12-3-4 9 0-1-10-5-14 8 2 8 13 3-9 12-9-9 4-8 22z"/>' };
const BLOOM = '<path class="k7" d="M-22 32h.1M-14 36h.1M20 32h.1M28 28h.1"/>';
/** The river between the banks: one thing here and there, always the same one on the same hex. Classic is a cold river, Desi a warm backwater, Bangla a silted delta. */
const LIFE = {
  lily: '<path class="v1" d="M-22 4a10 6 0 1 1 6 5l4-6zM2 14a9 5.5 0 1 1 6 4l3-5zM4-14a8 5 0 1 1 5 4l3-4z"/><path class="v2" d="M-15-2q2-6 4 0 5 0 1 4h-7q-4-3 2-4z"/>',
  fish: '<path class="v3" d="M-24 4q9-9 20 0l6-5v10l-6-5q-11 9-20 0zM6-14q7-7 16 0l5-4v8l-5-4q-9 7-16 0z"/>',
  duck: '<path class="v2" d="M-16 4q2 7 12 7 11 0 12-9-5 2-9-1-2-9 4-9 0-6-6-6-6 1-5 8 1 7-8 10z"/><path class="v4" d="M4-9l7 2-7 2z"/><path class="sh-ripple" d="M-22 14q7-5 14 0t14 0"/>',
  rush: '<path class="v5" d="M-12 16q0-14-5-22M-6 16V-12M0 16q0-16 5-24M6 16q1-10 7-15"/><path class="v6" d="M-6-12v-7M5-8v-7M-17-6v-6"/>',
  boat: '<path class="v6" d="M-26 2Q0 16 28-2 22 14 2 15-20 14-26 2z"/><path class="v4" d="M-8 6v-7q8-9 17 0v6z"/><path class="kl" d="M16 7 27-14"/>',
  swirl: '<path class="sh-ripple" d="M-24 6q0-14 16-14 13 1 12 11-2 7-10 6-6-2-4-7M6 16q8-5 16 0t10 0"/>',
  ray: '<path class="v3" d="M-25 0Q-9-8 0-18 9-8 25 0 12 2 4 3q0 9 6 14Q-2 12-3 3-11 3-25 0z"/>',
  croc: '<path class="v3" d="M-28 6q8-8 18-7l3-3 3 3 3-3 3 3q18-2 28 3-2 5-10 5L-8 8z"/>',
};
const SWIM = { '': 'fish - rush duck - swirl boat - lily fish - rush -', desi: 'lily - boat fish - lily ray - duck lily - rush -', bangla: 'boat - fish rush - croc swirl - boat rush - fish -' };
const lifeOn = (h, look) => { const k = (SWIM[look] || SWIM['']).split(' ')[(h * 7 + (h >> 2)) % 13]; return LIFE[k] ? `<g class="sh-life">${LIFE[k]}</g>` : ''; };

/** What lies under the land: a shelf of pale water and wet sand round every bank, with its shadow. */
const shelf = v => [[1.24, 'c2', 5], [1.1, 'c1', 6]].map(([k, c, d]) => ['cast', c].map(q => `<g class="sh-shelf ${q}" ${q === c ? '' : `transform="translate(1 ${d})"`}>${HEXES.map((_, h) => (v.land[h] ? `<polygon points="${poly(k)}" transform="translate(${HX[h].toFixed(1)} ${HY[h]})"/>` : '')).join('')}</g>`).join('')).join('');
/** The heap on a bank: one more cut sheet on sand, two and a line of reeds on firm ground. */
const HEAP = ['', '<path class="sh-up" d="M-33 2Q-28-19-6-17T31-9 27 21 0 33-27 22z"/>', '<path class="sh-up" d="M-36 0Q-30-24-6-22T34-12 31 23 0 37-31 25z"/><path class="sh-up" d="M-24 6Q-22-11-4-11T23-5 20 17 0 26-20 18z"/>'];
/** The river as an SVG. `o`: names, targets (Set of hexes a tap plays on) and verb (what the tap does), from, info,
 *  fc (forecast), fresh (Set of new sand), S; still and box for a picture that takes no taps (How to play). */
export function riverSVG(v, o = {}) {
  const S = o.S || CLASSIC, names = o.names || v.players.map((_, i) => `${i + 1}`), marks = names.map((_, i) => markOf(names, i)), fc = o.fc, tg = o.targets || new Set();
  const has = (list, h) => !!(fc && fc[list].includes(h));
  const look = o.look || (S === CLASSIC ? '' : S === DESI ? 'desi' : 'bangla');
  const cell = h => {
    const land = v.land[h], ghost = has('grown', h);
    const men = v.men[h].flatMap((k, p) => Array(k).fill(p)), hut = v.huts[h];
    const items = [...(hut !== null ? ['h'] : []), ...men], spots = SPOT[Math.min(4, items.length)];
    const cls = `sh-hex l${land} ${has('washed', h) ? 'wash' : ''} ${has('worn', h) ? 'worn' : ''} ${ghost ? 'grown' : ''} ${tg.has(h) ? 'can' : ''} ${o.from === h ? 'from' : ''} ${o.info === h ? 'info' : ''} ${o.fresh && o.fresh.has(h) ? 'fresh' : ''}`;
    const shoreline = land ? EDGE.map(([a, b], d) => (NEAR[h][d] < 0 || !v.land[NEAR[h][d]] ? `M${PTS[a]}L${PTS[b]}` : '')).join('') : '';
    const who = [...v.players.map((_, p) => (v.men[h][p] ? S.whoMen(names[p], v.men[h][p]) : '')), hut !== null ? S.whoHut(names[hut]) : ''].filter(Boolean).join(', ');
    const label = land ? S.hexLabel(HEX_NAME[h], S.landName[land], who, tg.has(h) ? S.doHere[o.verb] : o.from === h ? S.doHere.from : '') : '';
    return `<g class="${cls}" transform="translate(${HX[h].toFixed(1)} ${HY[h]})" ${land && !o.still ? `data-h="${h}" aria-label="${esc(label)}"` : ''}>
      <polygon class="sh-ground" points="${FULL}"/>${land || ghost ? '' : lifeOn(h, look)}${HEAP[land] ? `<g transform="rotate(${h * 60})">${HEAP[land]}</g>` : ''}${land ? `<g class="sh-things">${land === 1 ? GRAINS + LEFT[h % 4] : TUFTS + (h % 2 ? BUSH : TREE[look]) + BLOOM}</g>` : ''}${shoreline ? `<path class="sh-foam" d="${shoreline}"/>` : ''}
      ${land ? `<text class="sh-name" y="${items.length > 3 ? -29 : -23}">${HEX_NAME[h]}</text>` : ''}
      ${items.slice(0, 4).map((p, i) => { const [x, y] = spots[i]; return p === 'h'
        ? `<g class="sh-hutp c${hut}" transform="translate(${x} ${y})"><path class="cast" d="M2-16-18 2h5V19h30V2h5z"/><path class="leg" d="M-13 10v7M13 10v7M0 12v5"/><path class="b" d="M-14 14V-4h28v18z"/><path class="rf" d="M0-25-21-3h42z"/><path class="th" d="M-12-5l8-13M12-5 4-18M0-5v-15"/><text y="12">${esc(marks[hut])}</text></g>`
        : `<g class="sh-man c${p}" transform="translate(${x} ${y})"><path class="cast" d="M-13 18Q-13-6 3-6T18 18z"/><circle cy="-14" r="7.5"/><path class="b" d="M-15 15Q-15-8 0-8T15 15z"/><text y="11">${esc(marks[p])}</text></g>`; }).join('')}
      ${tg.has(h) || o.from === h || o.info === h ? `<polygon class="sh-ring" points="${INNER}"/>` : ''}
      ${has('washed', h) ? '<g class="sh-mark"><path d="M-36-34 36 34M36-34-36 34"/></g>' : has('worn', h) ? '<g class="sh-mark dn"><path d="M-34-25l7 8 7-8M20-25l7 8 7-8"/></g>' : ghost ? '<g class="sh-mark up"><path d="M-14 0h28M0-14v28"/></g>' : ''}</g>`;
  };
  const d = o.fc && o.fc.s ? o.fc.d : null;
  const flow = d === null ? '' : `<g class="sh-flow" aria-hidden="true">${[[255, -222], [-255, 222], [255, 222]].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(${d * 60})"><path d="M-30-7h32v-15L32 0 2 22V7h-32z"/></g>`).join('')}</g>`;
  return `<svg class="sh-svg" viewBox="${o.box || '-306 -278 612 556'}" ${o.still ? 'aria-hidden="true"' : `role="group" aria-label="${esc(S.boardH)}"`}>${shelf(v)}${HEXES.map((_, h) => cell(h)).join('')}${flow}</svg>`;
}

const rules = S => `<details class="rules"><summary>How to play ${S.title}</summary><ul>
  <li><b>Goal:</b> score the most points by having the most people on the islands. They score three times, evenly spread over the game.</li>
  <li><b>Your turn: ${STEPS} steps</b>, in any mix. <b>Land</b> a settler from your supply on any shore. <b>Move</b> a group from one hex to another on the same island. Plant <b>reeds</b> on sand under one of your settlers. Build a <b>hut</b> on firm ground under one of your settlers.</li>
  <li>A hex holds ${CROWD} settlers at most, anyone's, and one hut. You have ${SETTLERS} settlers and ${HUTS} huts. A hut counts as ${HUT_WORTH} people and never moves.</li>
  <li><b>The tide:</b> after everyone's turn, all secretly play one current card: a direction and a push of 1 to 3. The river adds a push of ${RIVER_PUSH}, shown from the start of the round.</li>
  <li>Opposite pushes cancel. The strongest push left is the current: up to ${STEADY - 1} is <b>gentle</b>, ${STEADY} or ${STRONG - 1} <b>steady</b>, ${STRONG} or more <b>strong</b>. In a tie, the push nearest the river's own wins, clockwise first.</li>
  <li>Land is hit when the hex just upstream of it is water. A strong current needs no more than that; a steady one also needs water on one side next to it, a gentle one on both.</li>
  <li>Sand that is hit washes away: it slides downstream over its island and settles on the first water beyond. Past the edge it comes back at the other end of the line. Firm ground that is hit turns to sand.</li>
  <li>Settlers on washed land go back to their owner's supply. A hut there is lost.</li>
  <li><b>Scoring:</b> the most people on an island score its size in hexes; second place scores half, rounded down. Tied for most: each scores half, and there is no second place. Tied for second: each scores half.</li>
  <li>After the first round, whoever has the most points goes first. At the end a tie goes to whoever has more people on the islands.</li></ul></details>`;

export function mount(el, ctx) {
  el.classList.add('sh'); if (ctx.skin) el.classList.add(ctx.skin);
  // Bangla: the Bengali board, unless this player chose English (then the classic board in the Bangla colours)
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null;
  const S = LOOK || CLASSIC;
  el.innerHTML = `${ICONS}<div class="sh-board">
    <div class="sh-left">
      <section class="sh-pane" data-r="status"></section>
      <section class="sh-pane sh-river"><h2 class="sh-label">${S.boardH}</h2><div data-r="river"></div><div data-r="info" class="sh-info" aria-live="polite"></div><div data-r="act"></div></section>
      <section class="sh-pane" data-r="hand"></section>
      <section class="sh-pane" data-r="fc"></section>
    </div>
    <div class="sh-right">
      <section class="sh-pane" data-r="tide" hidden></section>
      <section class="sh-pane"><h2 class="sh-label">${S.players}</h2><div data-r="players"></div></section>
      <section class="sh-pane"><h2 class="sh-label">${S.islesH}</h2><div data-r="isles"></div></section>
      <section class="sh-pane"><h2 class="sh-label">${S.logH}</h2><ol class="sh-log" data-r="log"></ol></section>
      <section class="sh-pane"><h2 class="sh-label">${S.storiesH}</h2><div data-r="stories"></div></section>
      ${S.rules || rules(S)}
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  let snap = null, busy = false, mode = 'land', from = -1, num = 1, info = -1, card = -1, fd = -1, fs = 2, lore = null, seen = -1, onTable = null, table = null;

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `${i + 1}`), names = () => V().players.map((_, i) => nameOf(i));
  const you = () => (R().you >= 0 ? R().you : -1);
  const onMove = () => { const v = V(); return !!v && !v.over && you() >= 0 && actors(v).includes(you()); };
  const canAct = () => onMove() && !busy && V().phase === 'act', canCard = () => onMove() && !busy && V().phase === 'tide';
  const send = move => { busy = true; from = -1; info = -1; ctx.send(move); render(); };
  const token = (i, cls = '') => `<span class="sh-tok c${i} ${cls}" aria-hidden="true">${esc(markOf(names(), i))}</span>`;
  const dirWord = d => S.dir[d], cur = (d, s) => S.fcTitle(dirWord(d), S.strength[s]);

  /** The hexes a tap would play on in a mode: for a move, first where your settlers stand, then where they can walk. */
  function targets(k) {
    const v = V(), me = you(), out = new Set();
    for (let h = 0; h < N; h++) {
      if (!v.land[h]) continue;
      if (k !== 'move') { if (!whyNot(v, me, { k, h })) out.add(h); continue; }
      if (from >= 0) { if (!whyNot(v, me, { k, from, to: h, n: num })) out.add(h); continue; }
      if (v.men[h][me]) for (let t = 0; t < N; t++) if (!whyNot(v, me, { k, from: h, to: t, n: 1 })) { out.add(h); break; }
    }
    return out;
  }
  const lands = v => { const { label, size } = islandsOf(v.land); return h => size[label[h]]; };
  /** The forecast on show: a card from the hand with the river's push, or the direction and strength picked below. */
  function shownForecast() {
    const v = V();
    if (v.over) return null;
    let c = null;
    if (card >= 0) c = combine([card], v.river[v.round]); else if (fd >= 0) c = { d: fd, s: fs };
    return c && { ...forecast(v, c.d, c.s), d: c.d, s: c.s };
  }
  const fcWords = f => (f.s ? S.fcText(f.washed.length, f.worn.length, you() >= 0 ? f.lost[you()] : 0, you() >= 0 ? f.huts[you()] : 0) : S.still);

  function logText(e) {
    const b = i => `<b>${esc(nameOf(i))}</b>`, x = h => HEX_NAME[h];
    switch (e.k) {
      case 'round': return S.logRound(e.round + 1, dirWord(e.d));
      case 'land': return S.logLand(b(e.p), x(e.h));
      case 'move': return S.logMove(b(e.p), e.n, x(e.from), x(e.to));
      case 'reeds': return S.logReeds(b(e.p), x(e.h));
      case 'hut': return S.logHut(b(e.p), x(e.h));
      case 'rest': return S.logRest(b(e.p));
      case 'tide': return [e.s ? S.logTide(dirWord(e.d), S.strength[e.s], e.washed) : S.logStill, lostText(e.lost, e.huts, b)].filter(Boolean).join(' ');
      case 'score': return S.logScore(e.n, e.sum.map((k, i) => `${b(i)} +${k}`).join(' · '));
      case 'end': return S.logEnd;
    }
    return '';
  }
  const stop = () => (/[\u0980-\u09ff]/.test(S.close) ? '।' : '.');
  const lostText = (lost, huts, b) => lost.map((k, i) => (k || huts[i] ? S.lost(b(i), k, huts[i]) + stop() : '')).filter(Boolean).join(' ');

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), me = you(), p = me >= 0 ? v.players[me] : null, act = canAct();
    const round = Math.min(v.round, v.rounds - 1), nextScore = scoringRounds(v).find(r => r >= v.round);
    if (act && mode !== 'move' && !targets(mode).size) { const m = ['land', 'reeds', 'hut', 'move'].find(k => targets(k).size); if (m) mode = m; }
    const can = act ? targets(mode) : new Set(), fc = shownForecast();

    // status: the round, whose turn, your points and what you still have
    let status, hint;
    if (v.over) { status = S.over; hint = ''; }
    else if (busy) { status = S.sending; hint = ''; }
    else if (v.phase === 'act') { status = act ? S.yourTurn(v.steps) : S.turnOf(esc(nameOf(actors(v)[0]))); hint = act ? '' : me < 0 ? S.watching : S.turnOfHint; }
    else if (onMove()) { status = S.tideYou; hint = S.tideYouHint; }
    else { status = S.tideWait(actors(v).length); hint = me < 0 ? S.watching : S.tideWaitHint; }
    $('status').innerHTML = `<h2 class="sh-label"><button type="button" class="lore-btn" data-lore="p">${esc(S.title)}</button>${v.over ? '' : ` · ${S.roundOf(round + 1, v.rounds)} · ${S.scoresIn(nextScore - v.round)}`}</h2>
      <p class="sh-status">${status}${act ? `<span class="sh-steps" aria-hidden="true">${Array.from({ length: STEPS }, (_, i) => `<i class="${i < v.steps ? 'on' : ''}"></i>`).join('')}</span>` : ''}</p>${hint ? `<p class="sh-hint">${hint}</p>` : ''}
      ${p ? `<p class="sh-purse"><b>${p.points}</b> <span>${S.points}</span><span class="sh-stock">${ico('land')} ${S.supply(p.supply)}</span><span class="sh-stock">${ico('hut')} ${S.hutsLeft(p.huts)}</span></p>` : ''}`;

    // the river
    const fresh = v.shown && v.shown.round !== seen && v.round === v.shown.round + 1 ? new Set(v.shown.grown) : null;
    $('river').innerHTML = `<div class="sh-map">${v.over ? '' : `<span class="sh-push" role="img" aria-label="${esc(S.riverPush(dirWord(v.river[v.round])))}">${arrow(v.river[v.round])}<span>${S.river} ${RIVER_PUSH}</span></span>`}
      ${riverSVG(v, { S, names: names(), targets: can, verb: mode === 'move' && from < 0 ? 'from' : mode, from, info, fc, fresh })}</div>
      ${fc && (fc.washed.length || fc.worn.length) ? `<p class="sh-key"><span class="k-wash">× ${S.keyWash}</span>${fc.worn.length ? `<span class="k-worn">∨ ${S.keyWorn}</span>` : ''}${fc.grown.length ? `<span class="k-grown">+ ${S.keyGrown}</span>` : ''}</p>` : ''}`;
    if (v.shown) seen = v.shown.round;
    onTable = { v, names: names(), marks: names().map((_, i) => markOf(names(), i)), me, can, from, info, fc }; if (table) table.draw();
    $('info').innerHTML = info >= 0 && v.land[info] ? `<p class="sh-hint">${S.hexInfo(HEX_NAME[info], S.landName[v.land[info]], lands(v)(info), esc([...v.players.map((_, i) => (v.men[info][i] ? S.whoMen(nameOf(i), v.men[info][i]) : '')), v.huts[info] !== null ? S.whoHut(nameOf(v.huts[info])) : ''].filter(Boolean).join(', ') || S.nobody))}</p>` : '';

    // your steps
    $('act').innerHTML = me < 0 || v.over || v.phase !== 'act' ? '' : `<div class="sh-modes">${Object.keys(S.act).map(k => `<button type="button" class="sh-btn ${act && mode === k ? 'on' : ''}" data-mode="${k}" aria-pressed="${act && mode === k}" ${act ? '' : 'disabled'}>${ico(k)}<span>${S.act[k]}</span></button>`).join('')}
      <button type="button" class="sh-btn quiet" data-a="end" ${act ? '' : 'disabled'}>${ico('end')}<span>${S.end}</span></button></div>
      ${act ? `<p class="sh-hint">${mode === 'move' && from >= 0 ? S.hint.to(num, HEX_NAME[from]) : can.size ? S.hint[mode] : S.noGo[mode]}</p>` : ''}
      ${act && mode === 'move' && from >= 0 ? `<div class="sh-row" role="group" aria-label="${esc(S.howMany)}">${Array.from({ length: v.men[from][me] }, (_, i) => `<button type="button" class="sh-btn num ${num === i + 1 ? 'on' : ''}" data-num="${i + 1}" aria-pressed="${num === i + 1}">${i + 1}</button>`).join('')}<button type="button" class="sh-btn quiet" data-a="nofrom">${S.cancel}</button></div>` : ''}`;

    // your current cards
    $('hand').hidden = !p || v.over;
    if (p && !v.over) {
      const mine = v.picks[me], tide = canCard();
      if (card >= 0 && !p.hand.includes(card)) card = -1;
      const c = card >= 0 ? combine([card], v.river[v.round]) : null;
      $('hand').innerHTML = `<h2 class="sh-label">${S.handH}</h2><div class="sh-hand">${p.hand.map(k => `<button type="button" class="sh-card s${cardStrength(k)} ${card === k ? 'on' : ''} ${mine === k ? 'mine' : ''}" data-c="${k}" aria-pressed="${card === k}" aria-label="${esc(S.cardLabel(dirWord(cardDir(k)), cardStrength(k)))}">
        ${arrow(cardDir(k), 'big')}<b>${cardStrength(k)}</b><span>${dirWord(cardDir(k))}</span></button>`).join('')}</div>
        ${c ? `<p class="sh-hint">${c.s ? `${S.cardSolo(cur(c.d, c.s))} ${fcWords(fc)}` : S.cardSolo(S.still.replace(':', ',').replace(/[.।]$/, ''))}</p>` : `<p class="sh-hint">${v.phase === 'tide' && !tide ? '' : tide ? S.tideYouHint : S.handHint}</p>`}
        ${tide ? `<button type="button" class="sh-btn go" data-a="play" ${card >= 0 ? '' : 'disabled'}>${ico('wave')} ${S.play}</button>` : ''}`;
    }

    // the forecast: any direction, any strength
    $('fc').hidden = v.over;
    $('fc').innerHTML = v.over ? '' : `<h2 class="sh-label">${S.fcH}</h2>
      <div class="sh-dirs" role="group" aria-label="${esc(S.fcH)}">${[3, 4, 5, 0, 1, 2].map(d => `<button type="button" class="sh-btn dir ${card < 0 && fd === d ? 'on' : ''}" data-fd="${d}" aria-pressed="${card < 0 && fd === d}" aria-label="${esc(S.fcDir(dirWord(d)))}">${arrow(d)}</button>`).join('')}</div>
      <div class="sh-row">${[1, 2, 3].map(k => `<button type="button" class="sh-btn ${card < 0 && fd >= 0 && fs === k ? 'on' : ''}" data-fs="${k}" aria-pressed="${card < 0 && fd >= 0 && fs === k}">${waves(k)}<span>${S.strength[k]}</span></button>`).join('')}
      ${fd >= 0 && card < 0 ? `<button type="button" class="sh-btn quiet" data-a="nofc">${S.fcOff}</button>` : ''}</div>
      <p class="sh-hint" aria-live="polite">${fd >= 0 && card < 0 ? `<b>${cur(fd, fs)}.</b> ${fcWords(fc)}` : S.fcHint}</p>`;

    // the last tide: the cards, the current, what was lost, the scores
    const sh = v.shown; $('tide').hidden = !sh;
    if (sh) {
      const chip = (who, d, k) => `<li>${who}<span class="sh-chip">${arrow(d)} ${dirWord(d)} <b>${k}</b></span></li>`;
      $('tide').innerHTML = `<h2 class="sh-label">${S.tideH(sh.round + 1)}</h2>
        <ul class="sh-tide">${sh.cards.map((c, i) => chip(`<span class="sh-who">${token(i)}<span class="sh-nm">${esc(nameOf(i))}</span></span>`, cardDir(c), cardStrength(c))).join('')}${chip(`<span class="sh-who">${ico('wave')}<span class="sh-nm">${S.riverRow}</span></span>`, sh.river, RIVER_PUSH)}</ul>
        <p class="sh-ran">${sh.s ? `${arrow(sh.d)} ${S.ran(dirWord(sh.d), S.strength[sh.s])}` : S.ranStill}</p>
        <p class="sh-hint">${lostText(sh.lost, sh.huts, i => esc(nameOf(i))) || S.noLoss}</p>
        ${sh.isles ? `<h3 class="sh-label sh-sc">${S.scored(scoringRounds(v).indexOf(sh.round) + 1)}</h3>${isleRows(sh.isles)}` : ''}`;
    }

    // the families
    const moving = v.over ? [] : actors(v), order = [...v.order, ...v.players.map((_, i) => i).filter(i => !v.order.includes(i))];
    $('players').innerHTML = order.map(i => {
      const q = v.players[i], seat = room.seats[i] || {}, state = v.over ? '' : v.phase === 'act' ? (moving.includes(i) ? S.acting : '') : moving.includes(i) ? S.picking : S.picked;
      return `<div data-seat="${i}" class="sh-pl ${moving.includes(i) ? 'cur' : ''}">${token(i, 'big')}
        <div class="sh-plm"><div class="sh-plh"><span class="sh-pln">${esc(nameOf(i))}</span>${i === me ? `<span class="sh-tag">${S.you}</span>` : ''}${seat.bot ? `<span class="sh-tag">${S.bot}</span>` : ''}${!seat.bot && seat.connected === false ? `<span class="sh-tag">${S.offline}</span>` : ''}</div>
        <div class="sh-plf">${state ? `<span class="st">${state}</span>` : ''}<span>${S.stock(q.supply, q.huts)}</span></div></div>
        <b class="sh-plb">${q.points}</b></div>`;
    }).join('');
    $('isles').innerHTML = isleRows(scoreNow(v).list);
    $('stories').innerHTML = `<div class="sh-row">${S.stories.map((x, i) => `<button type="button" class="sh-btn" data-lore="${i}">${ico(['land', 'reeds', 'hut', 'wave'][i])}<span>${esc(x[0])}</span></button>`).join('')}</div>`;
    $('log').innerHTML = v.log.slice(0, 20).map(e => `<li>${logText(e)}</li>`).join('');
    renderSheet();
  }
  /** Islands with who is on them and what each would score. */
  function isleRows(list) {
    return `<ul class="sh-isles">${list.slice().sort((a, b) => b.size - a.size || a.h - b.h).map(x => {
      const ps = x.who.map((k, i) => [k, i]).filter(([k]) => k).sort((a, b) => b[0] - a[0]);
      return `<li><span class="sh-in">${S.isle(HEX_NAME[x.h], x.size)}</span><span class="sh-ip">${ps.length ? ps.map(([k, i]) => `<span class="sh-pt">${token(i)}<span class="vh">${esc(nameOf(i))}</span> ${k}${x.pts[i] ? ` <b>+${x.pts[i]}</b>` : ''}</span>`).join('') : `<span class="sh-hint">${S.empty}</span>`}</span></li>`;
    }).join('')}</ul>`;
  }

  function renderSheet() {
    const root = $('overlay');
    if (lore === null) { root.innerHTML = ''; return; }
    const [title, tale] = lore === 'p' ? [S.title, S.prologue] : S.stories[lore];
    root.innerHTML = `<div class="sh-overlay" data-s="backdrop"><div class="sh-sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2>
      <div class="lore-box"><p>${esc(tale)}</p></div><div class="sh-row"><button type="button" class="sh-btn" data-s="close">${S.close}</button></div></div></div>`;
  }

  function tapHex(h) {
    const me = you();
    if (canAct()) {
      if (mode === 'move') {
        if (from === h) { from = -1; render(); return; }
        if (from >= 0 && targets('move').has(h)) { send({ k: 'move', from, to: h, n: num }); return; }
        if (V().men[h][me]) { from = h; num = V().men[h][me]; info = -1; render(); return; }
      } else if (targets(mode).has(h)) { send({ k: mode, h }); return; }
    }
    info = info === h ? -1 : h; render();
  }
  // what just happened: settlers, reeds and huts go where they were put; the tide says who lost settlers; islands pay points
  const moves = mover(el, { you, show(e, k) {
    const cls = i => (i === you() ? 'me' : ''), home = i => k.seat(i, '.sh-purse'), hex = h => k.one(`.sh-hex[data-h="${h}"]`);
    if (table && table.on && 'land move reeds hut'.includes(e.k)) return; // the pieces on the table walk there themselves
    if (e.k === 'land') k.fly(home(e.p), hex(e.h), token(e.p), { onLand: () => { k.bump(k.one(`.sh-hex[data-h="${e.h}"] .sh-things`)); k.scraps(hex(e.h), ['#EAF6F7', '#EFD493', '#8CC3CB'], { n: 7, spread: 34, up: 18 }); } });
    else if (e.k === 'move') k.fly(hex(e.from), hex(e.to), token(e.p));
    else if (e.k === 'reeds' || e.k === 'hut') k.fly(home(e.p), hex(e.h), k.bit(ico(e.k)));
    else if (e.k === 'tide') { if (e.s) { const g = el.querySelector('.sh-svg'), [x, y] = [Math.cos(e.d * Math.PI / 3) * 9, Math.sin(e.d * Math.PI / 3) * 9]; if (g && g.animate) g.animate([{ transform: 'none' }, { transform: `translate(${x}px,${y}px)`, offset: 0.35 }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' }); if (e.washed) k.scraps(g, ['#EFD493', '#EAF6F7', '#8CC3CB'], { n: 14, spread: 150, up: 30, size: 11 }); } e.lost.forEach((n, i) => { if (n) k.float(home(i), `−${n}`, { cls: cls(i) }); }); }
    else if (e.k === 'score') e.sum.forEach((n, i) => { if (n) k.float(home(i), `+${n}`, { delay: 700, cls: cls(i) }); });
  } });
  const TAPS = 'button,[data-s],[data-h],[data-lore]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    const d = t.dataset;
    if (d.lore !== undefined) { lore = d.lore === 'p' ? 'p' : +d.lore; renderSheet(); const b = $('overlay').querySelector('button'); if (b) b.focus(); return; }
    if (d.h !== undefined) { tapHex(+d.h); return; }
    if (d.mode) { if (canAct()) { mode = d.mode; from = -1; info = -1; render(); } return; }
    if (d.num) { num = +d.num; render(); return; }
    if (d.c !== undefined) { card = card === +d.c ? -1 : +d.c; fd = -1; render(); return; }
    if (d.fd !== undefined) { fd = card < 0 && fd === +d.fd ? -1 : +d.fd; card = -1; render(); return; }
    if (d.fs) { fs = +d.fs; if (fd < 0) fd = V().river[Math.min(V().round, V().rounds - 1)]; card = -1; render(); return; }
    if (d.a === 'end') { if (canAct()) send({ k: 'end' }); return; }
    if (d.a === 'nofrom') { from = -1; render(); return; }
    if (d.a === 'nofc') { fd = -1; render(); return; }
    if (d.a === 'play') { if (canCard() && card >= 0) { const c = card; card = -1; send({ k: 'card', c }); } return; }
    if (d.s) { if (d.s === 'backdrop' && e.target !== t) return; lore = null; renderSheet(); }
  }
  function onKey(e) { if (e.key === 'Escape' && lore !== null) { lore = null; renderSheet(); } }
  el.addEventListener('click', onClick);
  if (ctx.table) table = tableView(el, { pane: '.sh-river', flat: '.sh-svg', skin: LOOK ? ctx.skin : '', load: () => import('./table.js?v=my93iful'), state: () => onTable && { ...onTable, focus: +(el.querySelector('.sh-hex:focus-visible')?.dataset.h ?? -1) }, tap: tapHex });
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    update(s) {
      const turned = !snap || !snap.view || !s.view || snap.view.round !== s.view.round || snap.view.phase !== s.view.phase;
      const was = snap && snap.view; moves.before();
      snap = s; busy = false; if (!onMove()) from = -1;
      if (from >= 0 && !(s.view.men[from][you()] >= num)) from = -1;
      if (turned) { info = -1; if (s.view && s.view.phase === 'act') { fd = -1; card = -1; } }
      render(); moves.after(was, s.view);
    },
    turn: () => turnOf(snap && snap.view && onMove(), `${V().round}${V().phase}`, V().phase === 'act' ? S.yourTurn(V().steps) : S.tideYou, $(V().phase === 'act' ? 'river' : 'hand')), // the turn moment (see room.js)
    error() { busy = false; render(); },
    detail: r => S.detail(r.people), // one line under each name in the results panel
    note: () => S.note(V().rounds),
    reveal: () => (snap && snap.view && V().shown ? { id: V().shown.round, pane: $('tide') } : null), // the tide just settled (see room.js)
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    destroy() { if (table) table.destroy(); unkeys(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('sh'); },
  };
}

/** Sound for a new log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'land': case 'move': return ['oars'];
    case 'reeds': return ['card'];
    case 'hut': return ['work'];
    case 'tide': return ['gust'];
    case 'score': return ['score'];
  }
  return null;
}
