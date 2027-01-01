// Steamreach board for the Open Seat Games website. Draws the map and sends moves;
// the server decides what is legal.
import { panes } from '../panes.js?v=mycy11ya';
import { sceneDefs, contours, stage, grain, puts, scatter, field, river, curve, noise, beside, blob, sheet, keep, engine, markOf } from '../scenery.js?v=mycy11ya';
import { COLORS, CN, GOOD, NODES, EDGES, isCity, linkOn, checkLink, linkOptions, deliveries, finalScore,
  START_SHARES, SHARE_CASH, MAX_SHARES, SHARE_POINTS, BUILDS, MAX_LOCO, CITY_CAP, INCOME_POINTS } from './engine.js?v=mycy11ya';
import { PROLOGUE, GOOD_LORE, LOCO_LORE, SHARE_LORE, NODE_LORE } from './lore.js?v=mycy11ya';
import { DESI, DESI_RW } from './desi.js?v=mycy11ya';
import { BANGLA, BANGLA_RW } from './bangla.js?v=mycy11ya';
import { reword, swapper, wantsEnglish } from '../reword.js?v=mycy11ya';
import { keyboard } from '../keys.js?v=mycy11ya';
import { mover, turnOf } from '../moves.js?v=mycy11ya';

/** Every player-facing word a look can change. Desi Tadka (Rail Gaadi) lives in desi.js, Bangla (কু ঝিক ঝিক) in bangla.js; map, rules and numbers never change. */
const CLASSIC = { title: 'Steamreach', cur: '£', companies: 'Railway companies', log: 'The Reach Railway Times', goods: 'Goods', cn: CN, good: GOOD,
  land: 'the Reach', opens: 'The Reach opens for railways.', nodes: NODES, prologue: PROLOGUE, goodLore: GOOD_LORE, locoLore: LOCO_LORE, shareLore: SHARE_LORE, townLore: NODE_LORE };
const DESI_S = { ...DESI, nodes: NODES.map((N, i) => ({ ...N, name: DESI.towns[i] })), townLore: DESI.townLore };
/** The Bangla look shows the classic English words (in Bangla colours) to a player who switched their board to English. */
export const skinOf = skin => (skin === 'desi' ? DESI_S : skin === 'bangla' && !wantsEnglish() ? BANGLA : CLASSIC);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const PCOL = ['#F76707', '#1098AD', '#74B816', '#D6336C'];
export const GCOL = { r: '#C8432B', b: '#2F6FD0', y: '#E0A800', p: '#8E4FC2', k: '#2B2B2B' };
const cubeOf = (c, cls = '', good = GOOD) => `<span class="sr-cube ${cls}" style="--g:${GCOL[c]}" title="${good[c]}"></span>`;
const loco = (n, col = 'currentColor') => `<svg class="sr-loco" viewBox="0 0 32 20" aria-hidden="true" style="fill:${col}"><path d="M3 4h9v6h3V6h4v4h6l4 4v3H3z"/><path d="M5 1h4v3H5z"/><circle cx="8" cy="17.5" r="2.5" style="fill:var(--pane)"/><circle cx="17" cy="17.5" r="2.5" style="fill:var(--pane)"/><circle cx="25" cy="17.5" r="2.5" style="fill:var(--pane)"/></svg>${n !== undefined ? `<b>${n}</b>` : ''}`;
/** The Reach in winter (dunes for Desi, wet green fields for Bangla): drifts, pines, peaks where a track costs 3 and lakes where it costs 4. */
const reach = (look, tall, X, Y, W, H, P) => keep(`sr${look}${tall}`, () => {
  const at = NODES.map((_, i) => P(i)), grow = { desi: ['palm', 'bush', 'cow', 'bush'], bangla: ['palm', 'tree', 'banana', 'hay', 'hut'] }[look] || ['pine', 'pine', 'pine', 'bush'];
  const own = { desi: ['camel', 'chhatri', 'cow'], bangla: ['nouka', 'cow', 'stack2'] }[look] || ['deer', 'snowman', 'deer'];
  const edge = (x, y) => x > X + 26 && x < X + W - 26 && y > Y + 40 && y < Y + H - 16, clear = (x, y, d) => edge(x, y) && EDGES.every(([a, b]) => beside(at[a], at[b], x, y - 8) > d);
  const mid = c => EDGES.filter(e => e[2] === c).map(([a, b]) => [(at[a][0] + at[b][0]) / 2, (at[a][1] + at[b][1]) / 2]);
  // a frozen river runs down from the hills through both lakes to the edge of the map
  const [l1, l2] = mid(4), bed = tall ? [[W * 0.52, Y - 20], [W * 0.62, H * 0.24], [W * 0.5, H * 0.5], l1, l2, [W * 0.6, Y + H + 20]] : [[W * 0.52, Y - 20], [W * 0.66, H * 0.36], [W * 0.75, H * 0.2], l1, l2, [W * 0.83, Y + H + 20]];
  const lakes = river(curve(bed), 11) + [l1, l2].map(([x, y], i) => sheet(blob(x, y, 50, 33, i + 2, 0.3), 'sc-beach', 1, 2) + `<path class="sc-deep" d="${blob(x, y, 43, 27, i + 2, 0.3)}"/><path class="sc-water" d="${blob(x + 1, y + 3, 41, 24, i + 2, 0.3)}"/><path class="sc-wave" d="M${x - 26} ${y + 12}l14-5M${x + 6} ${y - 12}l16 5M${x + 10} ${y + 14}l10-6"/>`).join('');
  // a ridge of peaks wherever a track costs 3
  const peaks = mid(3).flatMap(([x, y], i) => [[-44, 4, 0.72], [-14, -13, 0.5], [30, 4, 0.8], [56, 14, 0.5]].map(([a, b, z]) => ['peak', x + a, y + b, z + (i % 3) * 0.07])).filter(([, x, y, z]) => edge(x, y) && at.every(([a, b], i) => Math.hypot(a - x, (b - y + 14) * 1.2) > (NODES[i].c ? 62 : 46)) && EDGES.every(([a, b, k]) => k === 3 || beside(at[a], at[b], x, y - 12 * z) > 22 * z + 6));
  // each city a small town of its own: its great building, houses round it, and a yard by the line
  const [big, small, tallOne] = { desi: ['dome', 'flat', 'gate'], bangla: ['chala', 'hut', 'temple'] }[look] || ['church', 'house', 'mill'];
  const homes = NODES.flatMap((N, i) => { const [x, y] = at[i], q = x > (tall ? 560 : 860) ? 1 : -1, set = i % 2 ? tallOne : big;
    return N.c ? [[set, x + q * 38, y + 6, 0.8], [small, x + q * 62, y + 12, 0.8], [small, x + q * 50, y + 26, 0.85], [small, x + q * 28, y + 33, 0.75], [small, x - q * 6, y + 38, 0.7], [small, x + q * 74, y + 28, 0.65]].filter(([, a]) => a > X + 14 && a < X + W - 14)
      : [[small, x + (i % 2 ? 20 : -20), y + 4, 0.8], [small, x + (i % 2 ? 36 : -36), y + 10, 0.65], [small, x + (i % 2 ? -21 : 21), y + 6, 0.6]]; });
  const off = (x, y, r) => at.every(([a, b], i) => Math.abs(a - x) > (NODES[i].c ? 92 : 50) + r || y - b < -34 - r || y - b > 56 + r) && peaks.every(q => Math.hypot(q[1] - x, q[2] - y) > 34 * q[3] + r) && [l1, l2].every(q => Math.hypot(q[0] - x, q[1] - y) > 54 + r) && curve(bed).every(q => Math.hypot(q[0] - x, q[1] - y) > 14 + r);
  // farms where there is room for them, then woods in stands, not one by one, and who lives there
  const farms = scatter(X + W, Y + H, 78, [0], (x, y) => clear(x, y, 34) && off(x, y, 20), 5), plots = farms.map(([, x, y], i) => field(x, y, 44, 26, i + 3, i % 2 ? 'sc-field' : 'sc-field2')).join('');
  const wild = farms.map(([, x, y], i) => [i % 3 ? own[i % own.length] : small, x + 4, y + 3, i % 3 ? 0.8 : 0.7]);
  const woods = scatter(X + W, Y + H, 25, grow, (x, y) => noise(Math.floor(x / 86) * 5 + Math.floor(y / 86) * 37 + 2) > 0.36 && clear(x, y, 17) && off(x, y, 2) && farms.every(q => Math.abs(q[1] - x) > 32 || Math.abs(q[2] - y) > 24), 12);
  return `<svg x="${X}" y="${Y}" width="${W}" height="${H}"><rect class="sc-land" width="${W}" height="${H}"/>${contours([[0.2, 0.18, 0.15], [0.62, 0.12, 0.14], [0.86, 0.36, 0.13], [0.45, 0.5, 0.16], [0.14, 0.66, 0.14], [0.72, 0.72, 0.17], [0.36, 0.88, 0.14]].map(([x, y, r]) => [x * W, y * H, r * Math.min(W, H) * 1.1]), 14)}${stage(W, H, tall ? 11 : 15, 21)}</svg>${lakes}${plots}${puts([...homes, ...peaks, ...wild, ...woods])}`;
});
/** This game's own pieces. */
const OWN = {
  deer: '<path class="t" d="M-9-8q4-4 13-3l3-7 6 1 1 3-5 2-2 7-2 1v4H3v-4h-8v4h-2v-5z"/><path class="n k" d="M7-18l-3-6M7-18l4-6M5-21l-4-1M10-21l4-1"/>',
  snowman: '<circle class="w" cy="-6" r="7"/><circle class="w" cy="-16" r="5"/><path class="d" d="M-5-19H5v2H-5zM-3-25h6v6h-6z"/><path class="r" d="M-5-13H5l3 6-3 1-2-5h-8zM1-16l6 1-6 1z"/>',
  camel: '<path class="y" d="M-13 0v-13q1-7 7-6l3-5 4 5 5 1 2-10 7 1 1 3-5 1-2 11-3 3V0H4v-8h-10v8z"/><path class="r" d="M-7-17q5-6 9 0l1 5h-10z"/>',
  chhatri: '<path class="s" d="M-12 0v-3h24v3zM-10-3v-12h2.500v12zM7.500-3v-12H10v12zM-1.200-3v-12h2.500v12z"/><path class="r2" d="M-13-15q2-11 13-12 11 1 13 12z"/><path class="n k" d="M0-27v-5"/>',
  stack2: '<path class="y" d="M-10 0v-9Q-9-19 0-21 9-19 10-9V0z"/><path class="n k" d="M-6-1-3-15M0-1v-17M6-1 3-15M0-21v-5"/>',
};
const PHASE = { build: 'Building', move1: 'First haul', move2: 'Second haul' };
/** Top-left corner of a city's i-th goods cube (14 map units square), beside the city. */
const cubeAt = (x, y, i, portrait) => [x > (portrait ? 560 : 860) ? x - 40 - (i % 3) * 17 : x + 26 + (i % 3) * 17, y - 14 + Math.floor(i / 3) * 17];
const HIT = 42; // tap circle radius in map units: the map is about 0.52 px a unit on a phone, so 44px across
/** The tap target nearest to where a tap landed on overlapping tap circles (or glowing routes): the one whose
 *  town, cube or line is closest, so a cube beside its city, or a town at the end of a route, isn't stolen. */
function nearest(svg, e) {
  const m = svg.getScreenCTM(); if (!m) return null;
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  let best = null, bd = Infinity;
  svg.querySelectorAll('.sr-hit,[data-edge]').forEach(h => {
    const a = k => +h.getAttribute(k);
    let d;
    if (h.tagName === 'line') { // distance to the segment
      const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map(a), dx = x2 - x1, dy = y2 - y1;
      const t = Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy || 1)));
      d = Math.hypot(p.x - x1 - t * dx, p.y - y1 - t * dy); if (d > HIT) return;
    } else { d = Math.hypot(p.x - a('cx'), p.y - a('cy')); if (d > a('r')) return; d -= a('data-core'); }
    if (d < bd) { bd = d; best = h; }
  });
  return best;
}
const ownedBy = (s, a, b) => { const e = EDGES.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a)); const l = linkOn(s, e); return l ? l.owner : null; };

const rules = S => `<details class="rules"><summary>How to play ${S.title}</summary><ul>
  <li>Each round has three phases: <b>building</b>, then <b>two hauls</b>. The player with the lowest income goes first.</li>
  <li><b>Building</b>: lay up to ${BUILDS} links of track. Track must start at a city or join your own track. Hills cost more (${S.cur}2, ${S.cur}3 or ${S.cur}4). Short of cash? Issue a <b>share</b> for ${S.cur}${SHARE_CASH}.</li>
  <li><b>Hauling</b>: move one goods cube along any built track (anyone's) to a city of its colour, up to as many links as your locomotive allows. It stops at the first city of its colour. Every link used raises its owner's income by 1.</li>
  <li>Instead of hauling, you can <b>upgrade your locomotive</b> to haul one link further.</li>
  <li>End of round: collect income, then pay ${S.cur}1 per share and ${S.cur}1 per locomotive size. If you can't pay, your income drops. High incomes shrink a little each round. New goods appear in the cities.</li>
  <li>At the end: income ×${INCOME_POINTS}, plus 1 per link you built, minus ${SHARE_POINTS} per share.</li></ul></details>`;

export function mount(el, ctx) {
  el.classList.add('sr');
  const S = skinOf(ctx.skin), skin = ['desi', 'bangla'].includes(ctx.skin) ? ctx.skin : ''; if (skin) el.classList.add(skin);
  // Bangla and Desi: the rest of the board (status, buttons, log, sheets) is reworded into the look's words as it redraws
  const LOOK = S === BANGLA ? BANGLA_RW : S === DESI_S ? DESI_RW : null, unword = LOOK ? reword(el, LOOK) : null;
  const NODES = S.nodes, GOOD = S.good, CN = S.cn, GOOD_LORE = S.goodLore, NODE_LORE = S.townLore, LOCO_LORE = S.locoLore, SHARE_LORE = S.shareLore, PROLOGUE = S.prologue;
  const cube = (c, cls = '') => cubeOf(c, cls, GOOD);
  const fold = window.matchMedia && matchMedia('(max-width: 620px)').matches ? '' : 'open'; // phones start with the long panels folded
  el.innerHTML = `<div class="sr-board">
    <div class="sr-left"><section class="sr-pane sr-mapwrap">${sceneDefs(OWN)}<div data-r="map"></div></section>${(LOOK && LOOK.rules) || rules(S)}</div>
    <div class="sr-right">
      <section class="sr-pane" data-r="status"></section>
      <section class="sr-pane"><h2 class="sr-label">${S.companies}</h2><div data-r="players"></div></section>
      <details class="sr-pane sr-fold" ${fold}><summary><h2 class="sr-label">${S.goods}<span class="lore-tip"> · tap a cube for its story</span></h2></summary><div data-r="goods"></div></details>
      <details class="sr-pane sr-fold" ${fold}><summary><h2 class="sr-label">${S.log}</h2></summary><ol class="sr-log" data-r="log"></ol></details>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  let snap = null, busy = false, sheet = null, pick = null; // pick: {node, color} cube chosen for hauling

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `Player ${i + 1}`);
  const you = () => R().you;
  const canAct = () => { const v = V(); return v && !v.over && v.order[v.oi] === you() && !busy; };
  const pc = i => PCOL[i % PCOL.length];
  const send = move => { busy = true; sheet = null; pick = null; ctx.send(move); render(); };
  const moving = () => V().phase !== 'build';
  const myDeliveries = () => { const v = V(), me = you(); return me >= 0 ? deliveries(v, me, v.players[me].loco).sort((a, b) => b.own - a.own || a.others - b.others) : []; };

  function logText(e) {
    const n = e.p !== undefined ? `<b>${esc(nameOf(e.p))}</b>` : '';
    const town = i => esc(NODES[i].name);
    switch (e.k) {
      case 'start': return `${S.opens} ${n} builds first.`;
      case 'link': return `${n} laid track from ${town(EDGES[e.e][0])} to ${town(EDGES[e.e][1])} for ${S.cur}${e.cost}.`;
      case 'share': return `${n} issued a share (${e.n} now).`;
      case 'nobuild': return `${n} built nothing this round.`;
      case 'deliver': { const pay = Object.entries(e.pay).map(([s, k]) => `${esc(nameOf(+s))} +${k}`).join(', '); return `${n} hauled ${GOOD[e.color]} from ${town(e.from)} to ${town(e.to)} (${e.n} link${e.n === 1 ? '' : 's'}: ${pay} income).`; }
      case 'upgrade': return `${n} upgraded to a ${e.loco}-link locomotive.`;
      case 'pass': return `${n} passed.`;
      case 'short': return `${n} couldn't pay their bills and lost ${e.n} income.`;
      case 'round': return `Round ${e.r}. ${e.got.length} new goods arrived. ${esc(nameOf(e.first))} has the lowest income, so builds first.`;
      case 'end': return 'The last train has run. Final scores are in.';
    }
    return '';
  }

  /* ---------- map ---------- */
  function mapSVG() {
    const v = V(), me = you(), act = canAct();
    const portrait = el.clientWidth > 0 && el.clientWidth < 620, names = R().seats.map((_, i) => nameOf(i)), rides = [];
    const P = i => (portrait ? [NODES[i].y + 20, 26 + NODES[i].x * 0.64] : [NODES[i].x + 20, NODES[i].y + 20]);
    const edges = new Set(), path = [], dests = new Set();
    if (act && !moving()) linkOptions(v, me).forEach(o => edges.add(o.e));
    if (act && moving() && pick) myDeliveries().filter(d => d.node === pick.node && d.color === pick.color).forEach(d => dests.add(d.path[d.path.length - 1]));
    if (sheet && sheet.kind === 'haul' && sheet.d) path.push(...sheet.d.path);
    const onPath = new Set(path.slice(1).map((n, i) => `${Math.min(n, path[i])}-${Math.max(n, path[i])}`));
    let s = `<svg viewBox="${portrait ? '0 0 640 690' : '0 -6 1000 646'}" class="sr-map" role="group" aria-label="Map of ${S.land}">`;
    const [X, Y, W, H] = portrait ? [0, 0, 640, 690] : [0, -6, 1000, 646];
    s += `<g pointer-events="none" aria-hidden="true">${reach(ctx.skin || '', portrait, X, Y, W, H, P)}</g>`;
    // a route's number (or its train) stands at the middle, or as near to it as keeps clear of every town's name, square and goods
    const w = portrait ? 56 : 42, clear = (x, y) => NODES.every((N, i) => { const [a, b] = P(i); return !N.c || ((Math.abs(x - a) > w || y < b - 56 || y > b - 12) && (Math.abs(x - a) > 32 || Math.abs(y - b) > 32) && (!(portrait ? x - a > 0 === a <= 560 : x - a > 0 === a <= 860) || Math.abs(x - a) > 72 || y < b - 24 || y > b + 14)); });
    const spot = (x1, y1, x2, y2) => { const at = q => [x1 + (x2 - x1) * q, y1 + (y2 - y1) * q], q = [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7].find(q => clear(...at(q))); return at(q || 0.5); };
    EDGES.forEach(([a, b, cost], e) => {
      const [x1, y1] = P(a), [x2, y2] = P(b), l = linkOn(v, e), t = edges.has(e), [mx, my] = spot(x1, y1, x2, y2);
      const hot = onPath.has(`${Math.min(a, b)}-${Math.max(a, b)}`);
      if (l) s += `<line class="sr-case" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line class="sr-track" data-l="${e}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${pc(l.owner)}"/><line class="sr-ties" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      else s += `<line class="sr-route c${cost} ${t ? 'tgt' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      if (l) rides.push(engine('train', markOf(names, l.owner), mx, my, pc(l.owner), portrait ? 1.35 : 1));
      if (hot) s += `<line class="sr-hot" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      if (!l) s += `<g class="sr-cost c${cost}" transform="translate(${mx} ${my})"><circle r="10"/><text y="4">${cost}</text></g>`;
      if (t) s += `<line class="sr-hitline" data-edge="${e}" role="button" tabindex="0" aria-label="Lay track from ${esc(NODES[a].name)} to ${esc(NODES[b].name)} for ${S.cur}${cost}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    });
    s += rides.join('');
    // touch screens: an invisible tap circle (44px across on a 360px phone) under every town and cube; it repeats
    // the target over it (data-nokey: the town or cube itself is the keyboard stop), and where circles overlap,
    // the nearest one wins (see `nearest`)
    NODES.forEach((N, n) => {
      const [x, y] = P(n);
      s += `<circle class="sr-hit" data-town="${n}" data-core="${N.c ? 18 : 9}" data-nokey aria-hidden="true" cx="${x}" cy="${y}" r="${HIT}"/>`;
      (v.cubes[n] || []).forEach((c, i) => { const [cx, cy] = cubeAt(x, y, i, portrait); s += `<circle class="sr-hit" data-cube="${n}:${c}" data-core="7" data-nokey aria-hidden="true" cx="${cx + 7}" cy="${cy + 7}" r="${HIT}"/>`; });
    });
    NODES.forEach((N, n) => {
      const [x, y] = P(n), dest = dests.has(n);
      if (!N.c) {
        s += `<g class="sr-town" data-town="${n}" role="button" tabindex="0" aria-label="${esc(N.name)}, a town"><circle class="sc-under" cx="${x + 1}" cy="${y + 3}" r="10"/><circle class="b" cx="${x}" cy="${y}" r="9"/><text class="sr-name small" x="${x}" y="${y + 25}">${esc(N.name)}</text></g>`;
        return;
      }
      const cubes = v.cubes[n] || [];
      s += `<g class="sr-city ${dest ? 'dest' : ''}" data-town="${n}" role="button" tabindex="0" aria-label="${esc(N.name)}, a ${CN[N.c].toLowerCase()} city that takes ${GOOD[N.c]}${cubes.length ? `, holding ${cubes.map(c => GOOD[c]).join(', ')}` : ''}">
        ${dest ? `<circle class="sr-ring" cx="${x}" cy="${y}" r="27"/>` : ''}<path class="sc-under" d="M${x - 18} ${y - 13}h38v36h-38z"/><rect x="${x - 18}" y="${y - 18}" width="36" height="36" rx="5" style="fill:${GCOL[N.c]}"/>
        <rect x="${x - 9}" y="${y - 9}" width="18" height="18" rx="3" class="sr-want"/>
        <text class="sr-name" x="${x}" y="${y - 26}">${esc(N.name)}</text></g>`;
      cubes.forEach((c, i) => {
        const [cx, cy] = cubeAt(x, y, i, portrait), sel = pick && pick.node === n && pick.color === c;
        const can = act && moving() && myDeliveries().some(d => d.node === n && d.color === c);
        s += `<rect class="sr-gcube ${sel ? 'sel' : ''} ${can ? 'can' : ''}" data-cube="${n}:${c}" role="button" tabindex="0" aria-label="${GOOD[c]} in ${esc(N.name)}" x="${cx}" y="${cy}" width="14" height="14" rx="2.5" style="fill:${GCOL[c]}"/>`;
      });
    });
    return s + `<g transform="translate(${X} ${Y})">${grain(W, H)}</g></svg>`;
  }

  /* ---------- panels ---------- */
  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), me = you(), act = canAct(), p = me >= 0 ? v.players[me] : null;
    if (!act || !moving()) pick = null;
    $('map').innerHTML = mapSVG();
    const turnSeat = v.order[v.oi];
    let status, hint, controls = '';
    if (v.over) {
      const w = snap.ranking ? snap.ranking[0].seat : 0;
      status = w === me ? `Your railway rules ${S.land}` : `${nameOf(w)}'s railway rules ${S.land}`;
      hint = ''; // the shared results panel above the board has the scores and the rematch
      controls = ''; // the shared results panel has the scores and the rematch
    } else if (busy) { status = 'Sending…'; hint = 'One moment.'; }
    else if (act && !moving()) {
      const n = linkOptions(v, me).length;
      status = `Your turn to build · ${BUILDS - p.built} link${BUILDS - p.built === 1 ? '' : 's'} left`;
      hint = n ? 'Tap a glowing route to lay track. The number on a route is its cost.' : p.money < 2 ? `You need cash. Issue a share for ${S.cur}${SHARE_CASH}, or finish.` : 'No route you can afford. Issue a share, or finish building.';
      controls = `<div class="sr-actrow"><button type="button" class="sr-btn" data-a="share" ${p.shares >= MAX_SHARES ? 'disabled' : ''}>Issue a share (+${S.cur}${SHARE_CASH})</button>
        <button type="button" class="sr-btn primary" data-a="done">${p.built ? 'Finish building' : 'Build nothing'}</button></div>`;
    } else if (act) {
      const ds = myDeliveries();
      status = `Your turn · ${v.phase === 'move1' ? 'first' : 'second'} haul`;
      hint = pick ? 'Tap a ringed city to send the cube there, or pick another cube.' : ds.length ? 'Tap a glowing cube on the map to haul it, or choose below.' : 'No cube can reach a city of its colour on built track. Upgrade your locomotive or pass.';
      controls = `<div class="sr-actrow">${ds.length ? `<button type="button" class="sr-btn primary" data-a="best">Best haul: +${ds[0].own} income</button>` : ''}
        <button type="button" class="sr-btn" data-a="upgrade" ${p.loco >= MAX_LOCO ? 'disabled' : ''}>Upgrade locomotive to ${Math.min(MAX_LOCO, p.loco + 1)}</button>
        <button type="button" class="sr-btn" data-a="pass">Pass</button></div>`;
    } else if (room.seats[turnSeat] && room.seats[turnSeat].bot) { status = `${nameOf(turnSeat)} is planning a route…`; hint = `${PHASE[v.phase]} phase.`; }
    else { status = `${nameOf(turnSeat)}'s turn`; hint = me < 0 ? 'You are watching this game.' : (room.seats[turnSeat] && !room.seats[turnSeat].connected ? 'They seem to be offline. The game waits for them to come back.' : 'Their move appears as soon as they make it.'); }
    const phases = ['build', 'move1', 'move2'].map(ph => `<span class="${v.phase === ph && !v.over ? 'on' : ''}">${PHASE[ph]}</span>`).join('');
    $('status').innerHTML = `<h2 class="sr-label"><button type="button" class="lore-btn" data-a="story">Round ${v.round} of ${v.rounds}</button></h2><div class="sr-phases">${phases}</div>
      <p class="sr-status">${esc(status)}</p><p class="sr-hint">${esc(hint)}</p>
      ${p ? `<div class="sr-purse"><span>${S.cur}<b>${p.money}</b></span><span>income <b>${p.income >= 0 ? '+' : ''}${p.income}</b></span>
        <button type="button" class="lore-btn" data-a="shares">shares <b>${p.shares}</b></button><button type="button" class="lore-btn sr-lo" data-a="loco">${loco(p.loco)}</button>
        <span title="Bills at the end of the round">bills <b>${S.cur}${p.shares + p.loco}</b></span></div>` : ''}${controls}`;

    $('players').innerHTML = v.order.map((qi, pos) => {
      const q = v.players[qi], seat = room.seats[qi] || {}, cur = qi === turnSeat && !v.over;
      return `<div data-seat="${qi}" class="sr-pl ${cur ? 'cur' : ''}" style="--pc:${pc(qi)}"><div class="sr-plh"><span class="sr-dot"></span><span class="sr-pln">${esc(nameOf(qi))}</span>${qi === me ? '<span class="sr-tag">You</span>' : ''}${seat.bot ? '<span class="sr-tag">Bot</span>' : ''}${!seat.bot && seat.connected === false ? '<span class="sr-tag">Offline</span>' : ''}
        <span class="sr-plp" title="Score if the game ended now">${finalScore(q)}</span></div>
        <div class="sr-plf"><span>#${pos + 1}</span><span>${S.cur}${q.money}</span><span>income ${q.income >= 0 ? '+' : ''}${q.income}</span><span>${q.shares} share${q.shares === 1 ? '' : 's'}</span><span class="sr-lo">${loco(q.loco)}</span><span>${q.links} link${q.links === 1 ? '' : 's'}</span></div></div>`;
    }).join('');

    $('goods').innerHTML = `<div class="sr-goods">${COLORS.map(c => `<button type="button" class="sr-good lore-btn" data-good="${c}">${cube(c)}<span><b>${GOOD_LORE[c][0]}</b><small>to ${CN[c].toLowerCase()} cities · ${v.bag[c]} still to come</small></span></button>`).join('')}</div>`;
    $('log').innerHTML = v.log.slice(0, 16).map(e => `<li>${logText(e)}</li>`).join('');
    renderSheet();
  }

  function haulText(d) {
    const v = V(), stops = d.path.map(n => esc(NODES[n].name)).join(' → ');
    const pays = {}; for (let i = 1; i < d.path.length; i++) { const o = ownedBy(v, d.path[i - 1], d.path[i]); pays[o] = (pays[o] || 0) + 1; }
    return { stops, pays: Object.entries(pays).map(([s, k]) => `${+s === you() ? 'you' : esc(nameOf(+s))} +${k}`).join(', ') };
  }

  function renderSheet() {
    const root = $('overlay');
    if (!sheet || !snap || !snap.view) { root.innerHTML = ''; return; }
    const v = V(), me = you();
    const close = '<button type="button" class="sr-btn" data-s="close">Close</button>';
    let body = '';
    if (sheet.kind === 'link') {
      const c = checkLink(v, me, sheet.e), [a, b] = EDGES[sheet.e];
      if (!canAct() || !c.ok) { sheet = null; root.innerHTML = ''; return; }
      body = `<h2>${esc(NODES[a].name)} – ${esc(NODES[b].name)}</h2><p>Lay this track for <b>${S.cur}${c.cost}</b>. You'll have ${S.cur}${v.players[me].money - c.cost} left.</p>
        <p class="sr-hint">Whenever anyone hauls goods over it, your income rises by 1. It also scores 1 point at the end.</p>
        <div class="sr-actrow"><button type="button" class="sr-btn primary" data-s="link">Lay track for ${S.cur}${c.cost}</button><button type="button" class="sr-btn" data-s="close">Cancel</button></div>`;
    } else if (sheet.kind === 'haul') {
      const list = sheet.list;
      if (!canAct() || !list.length) { sheet = null; root.innerHTML = ''; return; }
      if (!sheet.d) sheet.d = list[0];
      body = `<h2>Haul ${GOOD[sheet.d.color]}</h2><div class="sr-hauls">${list.map((d, i) => { const h = haulText(d); return `<label class="sr-check"><input type="radio" name="sr-h" data-h="${i}" ${d === sheet.d ? 'checked' : ''}>
          ${cube(d.color)}<span>${h.stops}<small>${d.path.length - 1} link${d.path.length === 2 ? '' : 's'} · income: ${h.pays}</small></span><b class="sr-own">+${d.own}</b></label>`; }).join('')}</div>
        <div class="sr-actrow"><button type="button" class="sr-btn primary" data-s="haul">Haul it (+${sheet.d.own} income for you)</button><button type="button" class="sr-btn" data-s="close">Cancel</button></div>`;
    } else if (sheet.kind === 'share') {
      const p = v.players[me];
      body = `<h2>Issue a share</h2><p>Get <b>${S.cur}${SHARE_CASH}</b> now. From now on you pay ${S.cur}1 more every round, and the share costs you ${SHARE_POINTS} points at the end.</p><p class="sr-hint">You have ${p.shares} share${p.shares === 1 ? '' : 's'}.</p>
        <div class="sr-actrow"><button type="button" class="sr-btn primary" data-s="share">Issue for ${S.cur}${SHARE_CASH}</button><button type="button" class="sr-btn" data-s="close">Cancel</button></div>`;
    } else if (sheet.kind === 'upgrade') {
      const p = v.players[me];
      body = `<h2>Upgrade your locomotive</h2><p class="lore-story">${esc(LOCO_LORE)}</p><p>Haul up to <b>${p.loco + 1} links</b> per delivery. Your bills rise by ${S.cur}1 a round. This uses your haul.</p>
        <div class="sr-actrow"><button type="button" class="sr-btn primary" data-s="upgrade">Upgrade to ${p.loco + 1}</button><button type="button" class="sr-btn" data-s="close">Cancel</button></div>`;
    } else if (sheet.kind === 'town') {
      const N = NODES[sheet.n], cubes = v.cubes[sheet.n] || [];
      body = `<h2>${esc(N.name)}</h2><div class="lore-box"><p>${esc(NODE_LORE[sheet.n] || '')}</p></div>
        <p class="lore-rule">${N.c ? `A ${CN[N.c].toLowerCase()} city: it takes deliveries of ${GOOD[N.c]}. ${cubes.length ? `Waiting here: ${cubes.map(c => cube(c)).join(' ')}` : 'No goods waiting here.'} Holds up to ${CITY_CAP}.` : 'A town: track can pass through, but it takes no deliveries, and new track can only start here if it joins your own.'}</p>
        <div class="sr-actrow">${close}</div>`;
    } else if (sheet.kind === 'good') {
      const [name, story, fact] = GOOD_LORE[sheet.c];
      body = `<div class="lore-head">${cube(sheet.c, 'lg')}<h2>${name}</h2></div><p class="lore-story">${esc(story)}</p><div class="lore-box"><p>${esc(fact)}</p></div>
        <p class="lore-rule">Deliver to a ${CN[sheet.c].toLowerCase()} city: ${NODES.filter(N => N.c === sheet.c).map(N => esc(N.name)).join(' or ')}.</p><div class="sr-actrow">${close}</div>`;
    } else if (sheet.kind === 'story') {
      body = `<h2>${esc(S.title)}</h2><p class="lore-story">${esc(PROLOGUE)}</p><div class="sr-actrow">${close}</div>`;
    } else if (sheet.kind === 'shares') {
      body = `<h2>Shares</h2><p class="lore-story">${esc(SHARE_LORE)}</p><p class="lore-rule">Each share gave ${S.cur}${SHARE_CASH}, costs ${S.cur}1 every round, and −${SHARE_POINTS} points at the end. Everyone starts with ${START_SHARES}.</p><div class="sr-actrow">${close}</div>`;
    } else if (sheet.kind === 'loco') {
      body = `<h2>Locomotives</h2><p class="lore-story">${esc(LOCO_LORE)}</p><p class="lore-rule">A locomotive of size N hauls goods up to N links. Each size costs ${S.cur}1 a round. The biggest is ${MAX_LOCO}.</p><div class="sr-actrow">${close}</div>`;
    } else { root.innerHTML = ''; return; }
    root.innerHTML = `<div class="sr-overlay" data-s="backdrop"><div class="sr-sheet" role="dialog" aria-modal="true">${body}</div></div>`;
  }

  // what just happened: new track is laid, a cube travels to its city, and everyone whose track it used earns
  const moves = mover(el, { you, show(e, k) {
    const cls = i => (i === you() ? 'me' : ''), home = i => k.seat(i, '.sr-purse');
    if (e.k === 'link') { const t = k.one(`[data-l="${e.e}"]`); k.lay([t]); k.scraps(t, ['#8A5A34', '#FFFDF6', '#9DB6C6'], { n: 7, spread: 40, up: 18, delay: 260 }); k.fly(home(e.p), t, k.bit(loco(1).replace(/<\/svg>.*/, '</svg>'))); }
    else if (e.k === 'deliver') { k.fly(k.one(`.sr-city[data-town="${e.from}"]`), k.one(`.sr-city[data-town="${e.to}"]`), cube(e.color)); Object.entries(e.pay).forEach(([i, n]) => k.float(home(+i), `+${n}`, { delay: 700, cls: cls(+i) })); }
    else if (e.k === 'share') k.float(home(e.p), `+${SHARE_CASH}`, { cls: cls(e.p) });
    else if (e.k === 'upgrade') k.bump(e.p === you() ? k.one('.sr-purse .sr-lo') : k.one(`[data-seat="${e.p}"] .sr-lo`));
  } });
  const TAPS = 'button,[data-s],[data-edge],[data-town],[data-cube],input[data-h]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    let t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    if (t.classList.contains('sr-hit')) t = nearest(t.ownerSVGElement, e) || t; // a tap between targets goes to the nearest
    const d = t.dataset;
    if (d.h !== undefined) { sheet.d = sheet.list[+d.h]; renderSheet(); $('map').innerHTML = mapSVG(); return; }
    if (d.s) {
      if (d.s === 'backdrop' && e.target !== t) return;
      if (d.s === 'backdrop' || d.s === 'close') { sheet = null; renderSheet(); $('map').innerHTML = mapSVG(); return; }
      if (d.s === 'link') send({ k: 'link', e: sheet.e });
      else if (d.s === 'haul') send({ k: 'deliver', node: sheet.d.node, color: sheet.d.color, path: sheet.d.path });
      else if (d.s === 'share') send({ k: 'share' });
      else if (d.s === 'upgrade') send({ k: 'upgrade' });
      return;
    }
    if (['story', 'shares', 'loco'].includes(d.a)) { sheet = { kind: d.a }; renderSheet(); return; }
    if (d.good) { sheet = { kind: 'good', c: d.good }; renderSheet(); return; }
    const act = canAct();
    if (d.edge !== undefined && act) { sheet = { kind: 'link', e: +d.edge }; renderSheet(); return; }
    if (d.cube) {
      const [node, color] = [+d.cube.split(':')[0], d.cube.split(':')[1]];
      if (act && moving() && myDeliveries().some(x => x.node === node && x.color === color)) { pick = pick && pick.node === node && pick.color === color ? null : { node, color }; render(); return; }
      sheet = { kind: 'good', c: color }; renderSheet(); return;
    }
    if (d.town !== undefined) {
      const n = +d.town;
      if (act && moving() && pick) {
        const list = myDeliveries().filter(x => x.node === pick.node && x.color === pick.color && x.path[x.path.length - 1] === n);
        if (list.length) { sheet = { kind: 'haul', list, d: list[0] }; renderSheet(); $('map').innerHTML = mapSVG(); return; }
      }
      sheet = { kind: 'town', n }; renderSheet(); return;
    }
    if (!act) return;
    if (d.a === 'share') { sheet = { kind: 'share' }; renderSheet(); return; }
    if (d.a === 'done') { send({ k: 'done' }); return; }
    if (d.a === 'best') { const list = myDeliveries().slice(0, 6); sheet = { kind: 'haul', list, d: list[0] }; renderSheet(); $('map').innerHTML = mapSVG(); return; }
    if (d.a === 'upgrade') { sheet = { kind: 'upgrade' }; renderSheet(); return; }
    if (d.a === 'pass') { send({ k: 'pass' }); return; }
  }
  function onKey(e) {
    if (e.key === 'Escape') { if (sheet) { sheet = null; renderSheet(); } else if (pick) { pick = null; render(); } return; }
  }
  let lastPortrait = null;
  function onResize() { const p = el.clientWidth < 620; if (p !== lastPortrait) { lastPortrait = p; render(); } }
  el.addEventListener('click', onClick);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);

  return {
    update(s) {
      const k = x => (x && x.view ? JSON.stringify([x.view.oi, x.view.round, x.view.phase, x.view.log[0] && x.view.log[0].seq]) : '');
      const changed = k(s) !== k(snap);
      const was = snap && snap.view; moves.before();
      snap = s; busy = false;
      if (changed && sheet && ['link', 'haul', 'share', 'upgrade'].includes(sheet.kind)) sheet = null;
      if (changed) pick = null;
      render(); moves.after(was, s.view);
    },
    turn: () => turnOf(snap && snap.view && canAct(), `${V().round}${V().phase}`, moving() ? `Your turn · ${V().phase === 'move1' ? 'first' : 'second'} haul` : `Your turn to build · ${BUILDS - V().players[you()].built} links left`, $('status'), LOOK && swapper(LOOK)), // the turn moment (see room.js)
    error() { busy = false; render(); },
    detail: r => { const q = V().players[r.seat]; return `Income ${q.income}×${INCOME_POINTS} + ${q.links} links − ${q.shares}×${SHARE_POINTS} shares`; }, // one line under each name in the results panel
    note: () => `Income ×${INCOME_POINTS} + links built − ${SHARE_POINTS} per share.`,
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    destroy() { unkeys(); if (unword) unword(); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); el.innerHTML = ''; el.classList.remove('sr', 'desi', 'bangla'); },
  };
}

/** Sound for a new Railway Times entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'link': return ['rail'];
    case 'share': return ['buy'];
    case 'deliver': return ['chug', e.n];
    case 'upgrade': return ['steam'];
    case 'round': return ['whistle'];
    case 'short': return ['error'];
  }
  return null;
}
