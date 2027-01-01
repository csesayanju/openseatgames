// Sootwater board for the Open Seat Games website. Draws the valley map and sends moves;
// the server decides what is legal.
import { panes } from '../panes.js?v=myctotmw';
import { sceneDefs, tiers, stage, grain, put, puts, scatter, beside, blob, keep, noise, engine, markOf } from '../scenery.js?v=myctotmw';
import { TYPES, TN, TILES, ROMAN, NODES, PORTS, EDGES, PORT_LINK, COAL_PRICES, IRON_PRICES, COAL_EMPTY, IRON_EMPTY, LOAN, LOAN_INCOME, MIN_INCOME, CANAL_COST, RAIL_COST, FIRST_SALE_BONUS, ERA_NAME,
  checkBuild, checkLink, sellable, buildOptions, linkOptions, nextLevel, tileAt, linkOn, linkValue, eraScore, portsFor, network } from './engine.js?v=myctotmw';
import { PROLOGUE, TYPE_LORE, ERA_LORE, NODE_LORE } from './lore.js?v=myctotmw';
import { BANGLA } from './bangla.js?v=myctotmw';
import { DESI, TOWN_DESI } from './desi.js?v=myctotmw';
import { reword, swapper, wantsEnglish } from '../reword.js?v=myctotmw';
import { keyboard } from '../keys.js?v=myctotmw';
import { mover, turnOf } from '../moves.js?v=myctotmw';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const PCOL = ['#D9480F', '#1C7ED6', '#2F9E44', '#AE3EC9'];
const ico = (g, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#iv-i-${g}"/></svg>`;
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>';

/** Icon sprite; also used by the How to play pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="iv-i-coal" viewBox="0 0 24 24"><path d="M3 19l3-7 4 2 3-6 5 4 3 7z"/><path d="M8 5h2v4H8zM14 3h2v3h-2z" opacity=".55"/></symbol>
  <symbol id="iv-i-iron" viewBox="0 0 24 24"><path d="M3 8h14c2 0 4 1 4 3H15l-1 3h-4l-1-3H3z"/><path d="M8 15h8l2 5H6z"/></symbol>
  <symbol id="iv-i-mill" viewBox="0 0 24 24"><path d="M2 21V11l5 3v-3l5 3v-3l5 3V4h4v17z"/><path d="M18 2h2v2h-2z" opacity=".5"/></symbol>
  <symbol id="iv-i-pottery" viewBox="0 0 24 24"><path d="M9 2h6v2l-1 1c3 2 5 5 5 9 0 4-3 8-7 8s-7-4-7-8c0-4 2-7 5-9L9 4z"/></symbol>
  <symbol id="iv-i-cube" viewBox="0 0 24 24"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 12l9-5M12 12v10M12 12L3 7" fill="none" style="stroke:var(--iv-facet,#fff)" stroke-width="1.2" opacity=".5"/></symbol>
  <symbol id="iv-i-port" viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 1 1 5.8V10h3v2h-3v7.9c2.6-.4 4.7-2.3 5.4-4.9H16l3.5-4 3.5 4h-2.1C20 19.6 16.4 23 12 23S4 19.6 3.1 15H1l3.5-4L8 15H5.6c.7 2.6 2.8 4.5 5.4 4.9V12H8v-2h3V7.8A3 3 0 0 1 12 2zm0 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/></symbol>
  <symbol id="iv-i-coin" viewBox="0 0 24 24"><circle cx="12" cy="13.6" r="9.2" opacity=".5"/><circle cx="12" cy="11" r="9.2"/><circle cx="12" cy="11" r="6.4" fill="none" style="stroke:var(--iv-facet,#fff)" stroke-width="1.3" stroke-dasharray="1.6 1.2"/><path d="M12 7.2 13.3 9.8 16 11 13.3 12.2 12 14.8 10.7 12.2 8 11 10.7 9.800z" style="fill:var(--iv-facet,#fff)"/></symbol>
</svg>`;

/** A tile badge for HTML panels. */
export function tileHTML(type, lvl, { owner = null, flipped = false, size = '' } = {}) {
  const col = owner === null ? 'var(--muted)' : PCOL[owner % PCOL.length];
  return `<span class="iv-tile ${size} ${flipped ? 'flip' : ''}" style="--pc:${col}" aria-label="${TN[type]} ${ROMAN[lvl]}${flipped ? ', scored' : ''}">${ico(type)}<b>${ROMAN[lvl]}</b></span>`;
}
const money = n => `£${n}`;
/** Where the towns stand on a phone: spread by hand to fill a nearly square map, so no road runs under a town. */
const TALL = [[132, 125], [117, 243], [194, 361], [192, 479], [94, 595], [281, 614], [448, 127], [315, 244], [385, 379], [356, 495], [455, 644], [611, 146], [520, 263], [575, 419], [609, 535], [296, 45], [54, 357], [607, 664]];
const HIT = 45; // a port's tap circle radius in map units: the map is about 0.5 px a unit on a phone, so 45px across
/** The tap target nearest to where a tap landed on a port's tap circle: the port, or a build spot, town, built tile
 *  or glowing link that is closer to the finger, so a port's big circle never steals a tap meant for its neighbour. */
function nearest(svg, e) {
  const m = svg.getScreenCTM(); if (!m) return null;
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  let best = null, bd = Infinity;
  svg.querySelectorAll('.iv-hit,[data-edge],[data-spot],.iv-slot[data-town],.iv-name[data-town]').forEach(h => {
    const a = k => +h.getAttribute(k);
    let d;
    if (h.classList.contains('iv-hit')) { d = Math.hypot(p.x - a('cx'), p.y - a('cy')); if (d > a('r')) return; d -= a('data-core'); }
    else if (h.tagName === 'line') { // distance to the segment
      const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map(a), dx = x2 - x1, dy = y2 - y1;
      const t = Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy || 1)));
      d = Math.hypot(p.x - x1 - t * dx, p.y - y1 - t * dy);
    } else { const b = h.getBBox(); d = Math.hypot(Math.max(b.x - p.x, 0, p.x - b.x - b.width), Math.max(b.y - p.y, 0, p.y - b.y - b.height)); }
    if (d < bd && d <= HIT) { bd = d; best = h; }
  });
  return best;
}

const RULES = `<details class="rules"><summary>How to play Sootwater</summary><ul>
  <li>Two ages, the <b>canal age</b> and the <b>rail age</b>. Each round, everyone takes <b>2 actions</b> (just 1 in the very first round). Whoever spent least this round goes first next round.</li>
  <li><b>Build</b> an industry in your network: a town with one of your industries or links. Your first build can go anywhere. Build your lowest level of each type first. In the canal age, one of your industries per town.</li>
  <li><b>Coal</b> must reach the build along built links (anyone's), or be bought from the market through a link to a port. <b>Iron</b> can come from anywhere. Using the last cube from a colliery or ironworks scores it for its owner.</li>
  <li>New collieries linked to a port, and every new ironworks, sell cubes to the market straight away for cash.</li>
  <li><b>Link</b> two towns: a canal costs £${CANAL_COST}; a railway costs £${RAIL_COST} and 1 coal.</li>
  <li><b>Sell</b> mills and potteries linked to a port that buys them. Selling scores them. The first sale at each port each age earns £${FIRST_SALE_BONUS}.</li>
  <li><b>Loan</b>: £${LOAN} now, income −${LOAN_INCOME}. Income is paid at the end of every round.</li>
  <li>Scored industries raise your income. At the end of each age, they score their points, and each link scores the link values of scored industries at both ends (ports add ${PORT_LINK}). After the canal age, canals and level I industries are removed.</li></ul></details>`;

/** The Vale at dusk: ridge behind ridge, an ember sun, works smoking behind the towns. X, Y, W, H: this shape of map; P: where the towns are. */
const vale = (look, tall, X, Y, W, H, P) => keep(`iv${look}${tall}`, () => {
  const at = NODES.map((_, i) => P(i)), free = (x, y) => at.every(([a, b]) => Math.abs(a - x) > 72 || Math.abs(b - y) > 62) && EDGES.every(([a, b]) => beside(at[a], at[b], x, y - 8) > 20) && y > 40;
  // laptops: a works behind every town. Phones: open land with a few landmarks between the towns, and nothing behind their names
  const works = tall ? [['works', 384, 178, 1.15], ['tall', 420, 186, 0.8], ['works', 512, 484, 1.1], ['windmill', 40, 176, 1], ['works', 156, 706, 1.15], ['house', 196, 712, 0.9], ['house', 118, 440, 0.9], ['hill', 520, 66, 1.05], ['hill', 60, 500, 0.8]]
    : NODES.flatMap((N, i) => (N.port ? [] : [['works', at[i][0] + (N.slots.length * 19 - 14) * (i % 2 ? -1 : 1), at[i][1] - 27, 1.12 + noise(i) * 0.3], [i % 2 ? 'house' : 'tall', at[i][0] - (N.slots.length * 19 - 14) * (i % 2 ? -1 : 1), at[i][1] - 27, 0.9]]));
  const sun = tall ? [560, 40, 46] : [690, 62, 58];
  return `<svg x="${X}" y="${Y}" width="${W}" height="${H}"><rect class="iv-sky" width="${W}" height="${H}"/><circle class="iv-sun s2" cx="${sun[0]}" cy="${sun[1]}" r="${sun[2] * 1.5}"/><circle class="iv-sun" cx="${sun[0]}" cy="${sun[1]}" r="${sun[2]}"/>
    ${tiers(W, H, tall ? 5 : 6, { amp: tall ? 13 : 20, len: tall ? 170 : 150, k: 23, from: tall ? 66 : 62, dy: -4 })}${stage(W, H, tall ? 7 : 15, 13)}</svg>${NODES.map((N, i) => (N.port ? `<path class="sc-under" d="${blob(at[i][0], at[i][1] + 5, 50, 40, i, 0.2, 9)}"/><path class="sc-beach" d="${blob(at[i][0], at[i][1], 50, 40, i, 0.2, 9)}"/><path class="sc-deep" d="${blob(at[i][0], at[i][1], 43, 33, i, 0.2, 9)}"/><path class="sc-water" d="${blob(at[i][0] + 1, at[i][1] + 3, 41, 31, i, 0.2, 9)}"/>` : '')).join('')}
    <g transform="translate(${X} ${Y})">${puts(scatter(W, H, tall ? 46 : 52, ['tree', 'bush', 'pine', 'hay'], (x, y) => x > 24 && x < W - 24 && y < H - 14 && (!tall || (noise(Math.floor(x / 95) * 7 + Math.floor(y / 95) * 31) > 0.45 && works.every(w => Math.hypot(w[1] - x, (w[2] - y) * 1.3) > 44))) && free(x + X, y + Y), 8))}</g>${puts(works)}`;
});
/** A works with its two chimneys: this game's own piece. */
const WORKS = { works: '<path class="s" d="M-10-24h6V-52h-6zM2-20h5v-24H2z"/><path class="r" d="M-11-52h8v-4h-8zM1-44h7v-3H1z"/><path class="n a" d="M-7-58q-7-5 1-10t2-10 11-4q6 4 0 8t0 10-14 6z"/><path class="w" d="M-18 0v-24l12 7v-7l12 7v-7l12 7V0z"/><path class="g" d="M-13-11h5v5h-5zM-3-11h5v5h-5zM7-11h5v5H7z"/>' };

export function mount(el, ctx) {
  el.classList.add('iv');
  // the Bangla and Desi looks: same board in their own colours and words (Bangla can be switched back to English text)
  if (ctx.skin) el.classList.add(ctx.skin);
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null;
  const fold = window.matchMedia && matchMedia('(max-width: 620px)').matches ? '' : 'open'; // phones start with the long panels folded
  el.innerHTML = `${ICONS}${sceneDefs(WORKS)}<div class="iv-board">
    <div class="iv-left"><section class="iv-pane iv-mapwrap"><div data-r="map"></div></section>${(LOOK && LOOK.rules) || RULES}</div>
    <div class="iv-right">
      <section class="iv-pane" data-r="status"></section>
      <section class="iv-pane"><h2 class="iv-label">Your industries<span class="lore-tip"> · tap one for its story</span></h2><div data-r="stacks"></div></section>
      <details class="iv-pane iv-fold" ${fold}><summary><h2 class="iv-label">Markets and ports</h2></summary><div data-r="markets"></div></details>
      <section class="iv-pane"><h2 class="iv-label">Industrialists</h2><div data-r="players"></div></section>
      <details class="iv-pane iv-fold" ${fold}><summary><h2 class="iv-label">The Sootwater gazette</h2></summary><ol class="iv-log" data-r="log"></ol></details>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el);
  let snap = null, busy = false, sheet = null, mode = null, btype = null;

  const V = () => snap.view, R = () => snap.room;
  const nameOf = i => (R().seats[i] ? R().seats[i].name : `Player ${i + 1}`);
  const you = () => R().you;
  const mine = () => { const v = V(); return v && !v.over && v.order[v.oi] === you(); };
  const canAct = () => mine() && !busy;
  const pc = i => PCOL[i % PCOL.length];
  const send = move => { busy = true; sheet = null; mode = null; btype = null; ctx.send(move); render(); };

  function logText(e) {
    const n = e.p !== undefined ? `<b>${esc(nameOf(e.p))}</b>` : '';
    const town = i => esc(NODES[i].name);
    switch (e.k) {
      case 'start': return `The canal age begins. ${n} goes first.`;
      case 'build': return `${n} built ${e.type === 'iron' ? 'an' : 'a'} ${TN[e.type].toLowerCase()} ${ROMAN[e.lvl]} in ${town(e.node)} for £${e.cost}${e.sold ? `, selling ${e.sold} ${e.type === 'iron' ? 'iron' : 'coal'} to the market for £${e.earned}` : ''}.`;
      case 'link': return `${n} built a ${e.era === 1 ? 'canal' : 'railway'} from ${town(EDGES[e.e][0])} to ${town(EDGES[e.e][1])}.`;
      case 'sell': return `${n} shipped ${e.sales.map(x => `${x.type === 'mill' ? 'cloth' : 'china'} from ${town(x.node)} to ${town(x.port)}${x.bonus ? ` (+£${x.bonus})` : ''}`).join(', ')}.`;
      case 'flip': return `${n}'s ${TN[e.type].toLowerCase()} in ${town(e.node)} scored.`;
      case 'loan': return `${n} took a £${LOAN} loan.`;
      case 'pass': return `${n} passed.`;
      case 'round': return `Round ${e.r}. ${esc(nameOf(e.first))} spent least, so goes first.`;
      case 'short': return `${n} couldn't pay and lost ${e.n} point${e.n === 1 ? '' : 's'}.`;
      case 'score': return `The ${e.era === 1 ? 'canal' : 'rail'} age is scored: ${e.pts.map(([l, i], s) => `${esc(nameOf(s))} +${l + i}`).join(', ')}.`;
      case 'rail': return 'The canals are drained and the rail age begins.';
      case 'end': return 'The age of industry is over.';
    }
    return '';
  }

  /* ---------- map ---------- */
  function mapSVG() {
    const v = V(), me = you(), act = canAct();
    const portrait = el.clientWidth > 0 && el.clientWidth < 620;
    const P = i => (portrait ? TALL[i] : [NODES[i].x + 5, NODES[i].y + 10]);
    const spots = new Set(), edges = new Set();
    if (act && mode === 'build' && btype) buildOptions(v, me).filter(o => o.type === btype).forEach(o => spots.add(`${o.node}:${o.slot}`));
    if (act && mode === 'link') linkOptions(v, me).forEach(o => edges.add(o.e));
    const net = me >= 0 ? network(v, me) : new Set();
    // portrait (phones): the map is drawn at about 0.5 px a unit, so its numbers are drawn at 22 units (11px) and the
    // built tiles are laid out to fit them: small icon top left, level bottom right, cube count on the top right corner
    const sm = portrait;
    let s = `<svg viewBox="${portrait ? '0 0 680 740' : '-10 -15 1030 630'}" class="iv-map${sm ? ' sm' : ''}" role="group" aria-label="Map of the Vale">`;
    const [X, Y, W, H] = portrait ? [0, 0, 680, 740] : [-10, -15, 1030, 630];
    s += `<g pointer-events="none" aria-hidden="true">${vale(ctx.skin || '', portrait, X, Y, W, H, P)}</g>`;
    const names = R().seats.map((_, i) => nameOf(i)), rides = [];
    EDGES.forEach(([a, b], e) => {
      const [x1, y1] = P(a), [x2, y2] = P(b), l = linkOn(v, e), t = edges.has(e);
      if (l && !sm) rides.push(engine(v.era === 2 ? 'train' : 'barge', markOf(names, l.owner), (x1 + x2) / 2 - (linkValue(v, e) ? (sm ? 38 : 27) : 0), (y1 + y2) / 2, pc(l.owner), sm ? 1.3 : 0.95));
      if (l) s += `<line class="iv-case" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line class="iv-link ${v.era === 2 ? 'rail' : 'canal'}" data-l="${e}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${pc(l.owner)}"/>${v.era === 2 ? `<line class="iv-ties" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>` : ''}`;
      else s += `<line class="iv-bed" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line class="iv-route ${t ? 'tgt' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      if (t) s += `<line class="iv-hitline" data-edge="${e}" role="button" tabindex="0" aria-label="Link ${esc(NODES[a].name)} and ${esc(NODES[b].name)}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      if (l && sm) { // on a phone a link wears one tag: its owner's letter, and what it is worth
        const lv = linkValue(v, e), w = lv ? 27 : 14, t = NODES[a].port ? 0.57 : NODES[b].port ? 0.43 : 0.5, mx = x1 + (x2 - x1) * t, my = y1 + (y2 - y1) * t;
        s += `<g class="iv-lv tag" transform="translate(${mx} ${my})"><rect class="u" x="${-w}" y="-11" width="${2 * w}" height="28" rx="7"/><rect x="${-w}" y="-14" width="${2 * w}" height="28" rx="7" style="fill:${pc(l.owner)}"/>${lv ? '<path d="M1-11.500H19a5 5 0 0 1 5 5V6.500a5 5 0 0 1-5 5H1z"/>' : ''}<text class="o" x="${lv ? -13 : 0}" y="7.500">${markOf(names, l.owner)}</text>${lv ? `<text x="13" y="8">${lv}</text>` : ''}</g>`;
      } else if (l) { const lv = linkValue(v, e); if (lv) s += `<g class="iv-lv" transform="translate(${(x1 + x2) / 2} ${(y1 + y2) / 2})"><circle r="${sm ? 15 : 11}" style="stroke:${pc(l.owner)}"/><text y="${sm ? 8 : 4.5}">${lv}</text></g>`; }
    });
    s += rides.join('');
    // touch screens: an invisible tap circle (44px across on a 360px phone) under each port; it repeats the port
    // (data-nokey: the port itself is the keyboard stop), and a tap on it goes to the nearest target (see `nearest`)
    PORTS.forEach(n => { const [x, y] = P(n); s += `<circle class="iv-hit" data-town="${n}" data-core="24" data-nokey aria-hidden="true" cx="${x}" cy="${y}" r="${HIT}"/>`; });
    NODES.forEach((N, n) => {
      const [x, y] = P(n);
      if (N.port) {
        const pi = PORTS.indexOf(n);
        s += `<g class="iv-port" data-town="${n}" role="button" tabindex="0" aria-label="${esc(N.name)}, port, buys ${N.port.map(t => (t === 'mill' ? 'cloth' : 'china')).join(' and ')}, ${v.demand[pi]} more this age">
          <circle r="24" cx="${x}" cy="${y}"/><use href="#iv-i-port" x="${x - 13}" y="${y - 13}" width="26" height="26" class="iv-anc"/>
          <text class="iv-name port" x="${x}" y="${y + 42}">${esc(N.name)}</text>
          <g transform="translate(${x - N.port.length * 13} ${y + 48})">${N.port.map((t, k) => `<use href="#iv-i-${t}" x="${k * 26}" y="0" width="22" height="22" class="iv-want"/>`).join('')}</g>
          <text class="iv-dem" x="${x + (sm ? 26 : 24)}" y="${y - (sm ? 12 : 16)}">${v.demand[pi]}</text></g>`;
        return;
      }
      const k = N.slots.length, W = 34, G = 4, w0 = k * W + (k - 1) * G, x0 = x - w0 / 2, bw = sm ? Math.max(w0 + 14, (ctx.skin === 'desi' ? TOWN_DESI[N.name].length * 11 : N.name.length * 11.8) + 12) : w0 + 14, up = sm ? 38 : 30, bh = sm ? 74 : W + 38;
      s += `<g class="iv-town ${net.has(n) ? 'net' : ''}"><rect class="iv-cast" x="${x - bw / 2}" y="${y - up + 4}" width="${bw}" height="${bh}" rx="6"/><rect class="iv-tbg" x="${x - bw / 2}" y="${y - up}" width="${bw}" height="${bh}" rx="6"/>${sm ? `<path class="iv-sign" d="M${x - bw / 2} ${y - 9}v-23a6 6 0 0 1 6-6H${x + bw / 2 - 6}a6 6 0 0 1 6 6v23z"/>` : ''}
        <text class="iv-name" data-town="${n}" x="${x}" y="${y - (sm ? 16 : 12)}">${esc(N.name)}</text>`;
      N.slots.forEach((types, i) => {
        const sx = x0 + i * (W + G), sy = y - 4, t = tileAt(v, n, i), key = `${n}:${i}`, tgt = spots.has(key);
        if (t) {
          s += `<g class="iv-slot built ${t.flipped ? 'flip' : ''}" data-at="${key}" data-town="${n}" style="--pc:${pc(t.owner)}" aria-label="${esc(nameOf(t.owner))}'s ${TN[t.type]} ${ROMAN[t.lvl]}${t.flipped ? ', scored' : ''}">
            <rect x="${sx}" y="${sy}" width="${W}" height="${W}" rx="6"/>${sm ? `<use href="#iv-i-${t.type}" x="${sx + 2}" y="${sy + 2}" width="15" height="15"/>
            <text class="iv-lvl" x="${sx + W - 3}" y="${sy + W - 3}">${ROMAN[t.lvl]}</text>
            ${t.cubes ? `<g class="iv-cubes"><circle cx="${sx + W - 2}" cy="${sy + 3}" r="11.5"/><text x="${sx + W - 2}" y="${sy + 11}">${t.cubes}</text></g>` : ''}`
    : `<use href="#iv-i-${t.type}" x="${sx + 6}" y="${sy + 3}" width="22" height="22"/>
            <text class="iv-lvl" x="${sx + W / 2}" y="${sy + W - 2}">${ROMAN[t.lvl]}</text>
            ${t.cubes ? `<g class="iv-cubes"><circle cx="${sx + W - 2}" cy="${sy + 2}" r="9"/><text x="${sx + W - 2}" y="${sy + 6}">${t.cubes}</text></g>` : ''}`}</g>`;
        } else {
          s += `<g class="iv-slot ${tgt ? 'tgt' : ''}" ${tgt ? `data-spot="${key}" role="button" tabindex="0" aria-label="Build in ${esc(N.name)}"` : `data-town="${n}" data-nokey`}>
            <rect x="${sx}" y="${sy}" width="${W}" height="${W}" rx="6"/>
            ${types.map((ty, j) => `<use href="#iv-i-${ty}" x="${sx + (types.length === 1 ? 8 : 2 + j * 15)}" y="${sy + (types.length === 1 ? 8 : 9)}" width="${types.length === 1 ? 18 : 15}" height="${types.length === 1 ? 18 : 15}" class="iv-allow"/>`).join('')}</g>`;
        }
      });
      s += '</g>';
    });
    return s + `<g transform="translate(${X} ${Y})">${grain(W, H)}</g></svg>`;
  }

  /* ---------- panels ---------- */
  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = R(), me = you(), act = canAct(), p = me >= 0 ? v.players[me] : null;
    if (!act) { mode = null; btype = null; }
    $('map').innerHTML = mapSVG();

    let status, hint, controls = '';
    const turnSeat = v.order[v.oi];
    if (v.over) {
      const w = snap.ranking ? snap.ranking[0].seat : 0;
      status = w === me ? 'You built the greatest empire' : `${nameOf(w)} built the greatest empire`;
      hint = ''; // the shared results panel above the board has the scores and the rematch
      controls = ''; // the shared results panel has the scores and the rematch
    } else if (busy) { status = 'Sending…'; hint = 'One moment.'; }
    else if (act) {
      status = `Your turn · ${v.actions} action${v.actions === 1 ? '' : 's'} left`;
      const nSell = sellable(v, me).length;
      if (mode === 'build') {
        hint = btype ? `Tap a glowing spot to build your ${TN[btype].toLowerCase()} ${ROMAN[nextLevel(p, btype)]}.` : 'Choose what to build.';
        controls = `<div class="iv-types">${TYPES.map(t => {
          const lvl = nextLevel(p, t), n = lvl >= 0 ? buildOptions(v, me).filter(o => o.type === t).length : 0;
          return `<button type="button" class="iv-tbtn ${btype === t ? 'sel' : ''}" data-bt="${t}" ${n ? '' : 'disabled'} aria-pressed="${btype === t}">${lvl >= 0 ? tileHTML(t, lvl, { owner: me }) : ico(t)}
            <span><b>${TN[t]}</b><small>${lvl < 0 ? 'none left' : `£${TILES[t][lvl].cost}${TILES[t][lvl].coal ? ` + ${TILES[t][lvl].coal} coal` : ''}${TILES[t][lvl].iron ? ` + ${TILES[t][lvl].iron} iron` : ''} · ${n ? `${n} spot${n === 1 ? '' : 's'}` : 'no spot'}`}</small></span></button>`;
        }).join('')}</div><div class="iv-actrow"><button type="button" class="iv-btn" data-a="cancel">Back</button></div>`;
      } else if (mode === 'link') {
        const n = linkOptions(v, me).length;
        hint = n ? `Tap a glowing route to build a ${v.era === 1 ? `canal (£${CANAL_COST})` : `railway (£${RAIL_COST} + 1 coal)`}.` : "There's no route you can build right now.";
        controls = `<div class="iv-actrow"><button type="button" class="iv-btn" data-a="cancel">Back</button></div>`;
      } else {
        const canB = buildOptions(v, me).length, canL = linkOptions(v, me).length;
        hint = !network(v, me).size ? 'Your first industry or link can go anywhere on the map.'
          : !canB && canL ? `Nowhere to build yet${v.era === 1 ? ' (one of your industries per town in the canal age)' : ''}. Build a ${v.era === 1 ? 'canal' : 'railway'} to reach a new town.`
          : 'Build, link, sell, borrow, or pass.';
        controls = `<div class="iv-acts">
          <button type="button" class="iv-btn primary" data-a="build" ${canB ? '' : 'disabled'}>${ico('mill')} Build</button>
          <button type="button" class="iv-btn" data-a="link" ${canL ? '' : 'disabled'}>${v.era === 1 ? 'Canal' : 'Railway'}</button>
          <button type="button" class="iv-btn" data-a="sell" ${nSell ? '' : 'disabled'}>Sell${nSell ? ` (${nSell})` : ''}</button>
          <button type="button" class="iv-btn" data-a="loan" ${p.income - LOAN_INCOME >= MIN_INCOME ? '' : 'disabled'}>Loan £${LOAN}</button>
          <button type="button" class="iv-btn" data-a="pass">Pass</button></div>`;
      }
    } else if (room.seats[turnSeat] && room.seats[turnSeat].bot) { status = `${nameOf(turnSeat)} is scheming…`; hint = `${v.actions} action${v.actions === 1 ? '' : 's'} left in their turn.`; }
    else { status = `${nameOf(turnSeat)}'s turn`; hint = me < 0 ? 'You are watching this game.' : (room.seats[turnSeat] && !room.seats[turnSeat].connected ? 'They seem to be offline. The game waits for them to come back.' : 'Their move appears as soon as they make it.'); }
    const [lp, ip] = p && !v.over ? eraScore(v, me) : [0, 0];
    $('status').innerHTML = `<h2 class="iv-label"><button type="button" class="lore-btn" data-era="${v.era}">${ERA_NAME[v.era]}</button> · round ${v.round} of ${v.rounds}</h2>
      <p class="iv-status">${esc(status)}</p><p class="iv-hint">${esc(hint)}</p>
      ${p ? `<div class="iv-purse"><span title="Money">${ico('coin')}<b>£${p.money}</b></span><span title="Income each round">income <b>${p.income >= 0 ? '+' : ''}${p.income}</b></span><span title="Points banked">points <b>${p.vp}</b></span>${!v.over ? `<span title="If the age ended now">this age <b>+${lp + ip}</b></span>` : ''}</div>` : ''}
      ${controls}`;

    $('stacks').innerHTML = p ? `<div class="iv-stacks">${TYPES.map(t => `<button type="button" class="iv-stack lore-btn" data-tl="${t}">${ico(t)}<span class="nm">${TN[t]}</span>
      <span class="lv">${TILES[t].map((r, l) => (p.stacks[t][l] ? `<span class="${l === nextLevel(p, t) ? 'next' : ''}">${ROMAN[l]}×${p.stacks[t][l]}</span>` : '')).join('') || '<span>none left</span>'}</span></button>`).join('')}</div>`
      : `<div class="iv-stacks">${TYPES.map(t => `<button type="button" class="iv-stack lore-btn" data-tl="${t}">${ico(t)}<span class="nm">${TN[t]}</span></button>`).join('')}</div>`;

    const mkt = (c, prices, empty, kind) => `<div class="iv-mkt"><span class="iv-mk">${ico(kind === 'coal' ? 'cube' : 'cube', `ico ${kind}`)} ${kind === 'coal' ? 'Coal' : 'Iron'} · buy at <b>£${c ? prices[prices.length - c] : empty}</b></span>
      <span class="iv-slots">${prices.map((pr, i) => `<i class="${i >= prices.length - c ? 'on ' + kind : ''}" title="£${pr}">${pr}</i>`).join('')}</span></div>`;
    $('markets').innerHTML = `${mkt(v.coalMkt, COAL_PRICES, COAL_EMPTY, 'coal')}${mkt(v.ironMkt, IRON_PRICES, IRON_EMPTY, 'iron')}
      <div class="iv-ports">${PORTS.map((n, i) => `<button type="button" class="iv-portrow lore-btn" data-town="${n}">${ico('port')}<span>${esc(NODES[n].name)}</span>
        <span class="iv-want2">${NODES[n].port.map(t => ico(t)).join('')}</span><span class="iv-dn">${v.demand[i]} left${v.bonus[i] ? ` · +£${FIRST_SALE_BONUS}` : ''}</span></button>`).join('')}</div>`;

    $('players').innerHTML = v.order.map((qi, pos) => {
      const q = v.players[qi], seat = room.seats[qi] || {}, cur = qi === turnSeat && !v.over;
      return `<div data-seat="${qi}" class="iv-pl ${cur ? 'cur' : ''}" style="--pc:${pc(qi)}"><div class="iv-plh"><span class="iv-dot"></span><span class="iv-pln">${esc(nameOf(qi))}</span>${qi === me ? '<span class="iv-tag">You</span>' : ''}${seat.bot ? '<span class="iv-tag">Bot</span>' : ''}${!seat.bot && seat.connected === false ? '<span class="iv-tag">Offline</span>' : ''}
        <span class="iv-plp">${q.vp}</span></div>
        <div class="iv-plf"><span>#${pos + 1}</span><span>£${q.money}</span><span>income ${q.income >= 0 ? '+' : ''}${q.income}</span>${q.loans ? `<span>${q.loans} loan${q.loans === 1 ? '' : 's'}</span>` : ''}<span>spent £${q.spent}</span></div></div>`;
    }).join('');

    $('log').innerHTML = v.log.slice(0, 16).map(e => `<li>${logText(e)}</li>`).join('');
    renderSheet();
  }

  function costLines(c) {
    const out = [];
    const from = take => take.map(([id, n]) => { const t = V().tiles.find(x => x.id === id); return `${n} from ${t.owner === you() ? 'your' : esc(nameOf(t.owner)) + "'s"} ${TN[t.type].toLowerCase()} in ${esc(NODES[t.node].name)}`; }).join(', ');
    if (c.coal && (c.coal.take.length || c.coal.market)) out.push(`Coal: ${[c.coal.take.length ? from(c.coal.take) : '', c.coal.market ? `${c.coal.market} bought from the market for £${c.coal.cost}` : ''].filter(Boolean).join('; ')}.`);
    if (c.iron && (c.iron.take.length || c.iron.market)) out.push(`Iron: ${[c.iron.take.length ? from(c.iron.take) : '', c.iron.market ? `${c.iron.market} bought from the market for £${c.iron.cost}` : ''].filter(Boolean).join('; ')}.`);
    return out.map(x => `<p class="iv-hint">${x}</p>`).join('');
  }

  function renderSheet() {
    const root = $('overlay');
    if (!sheet || !snap || !snap.view) { root.innerHTML = ''; return; }
    const v = V(), me = you();
    const close = '<button type="button" class="iv-btn" data-s="close">Close</button>';
    let body = '';
    if (sheet.kind === 'build') {
      const c = checkBuild(v, me, sheet.type, sheet.node, sheet.slot);
      if (!canAct() || !c.ok) { sheet = null; root.innerHTML = ''; return; }
      const r = TILES[sheet.type][c.level];
      body = `<div class="lore-head">${tileHTML(sheet.type, c.level, { owner: me, size: 'lg' })}<div><h2>${TN[sheet.type]} ${ROMAN[c.level]}</h2><span class="iv-hint">in ${esc(NODES[sheet.node].name)}</span></div></div>
        <p>Costs <b>£${c.total}</b>${c.total !== r.cost ? ` (£${r.cost} to build, plus £${c.total - r.cost} for market cubes)` : ''}.</p>${costLines(c)}
        <p class="iv-hint">Scores ${r.vp} point${r.vp === 1 ? '' : 's'} and +${r.inc} income once ${sheet.type === 'coal' || sheet.type === 'iron' ? `its ${r.out} cubes are used` : 'it is sold to a port'}. Each link beside it gets +${r.link}.</p>
        <div class="iv-actrow"><button type="button" class="iv-btn primary" data-s="build">Build for £${c.total}</button><button type="button" class="iv-btn" data-s="close">Cancel</button></div>`;
    } else if (sheet.kind === 'link') {
      const c = checkLink(v, me, sheet.e), [a, b] = EDGES[sheet.e];
      if (!canAct() || !c.ok) { sheet = null; root.innerHTML = ''; return; }
      const vNow = linkValue(v, sheet.e);
      body = `<h2>${v.era === 1 ? 'Canal' : 'Railway'}: ${esc(NODES[a].name)} – ${esc(NODES[b].name)}</h2>
        <p>Costs <b>£${c.total}</b>.</p>${costLines(c)}
        <p class="iv-hint">If the age ended now this link would score ${vNow} point${vNow === 1 ? '' : 's'}. It grows as industries at either end are scored.</p>
        <div class="iv-actrow"><button type="button" class="iv-btn primary" data-s="link">Build for £${c.total}</button><button type="button" class="iv-btn" data-s="close">Cancel</button></div>`;
    } else if (sheet.kind === 'sell') {
      const list = sellable(v, me);
      if (!canAct() || !list.length) { sheet = null; root.innerHTML = ''; return; }
      if (!sheet.sel) sheet.sel = list.map(t => t.id);
      body = `<h2>Ship goods to port</h2><p class="iv-hint">Selling scores each industry and raises your income. Choose which to sell:</p>
        <div class="iv-selllist">${list.map(t => { const port = portsFor(v, t.node, t.type)[0]; return `<label class="iv-check"><input type="checkbox" data-sel="${t.id}" ${sheet.sel.includes(t.id) ? 'checked' : ''}>
          ${tileHTML(t.type, t.lvl, { owner: me })}<span>${TN[t.type]} in ${esc(NODES[t.node].name)} → ${esc(NODES[port].name)}<small>+${TILES[t.type][t.lvl].vp} points at the age's end, +${TILES[t.type][t.lvl].inc} income</small></span></label>`; }).join('')}</div>
        <div class="iv-actrow"><button type="button" class="iv-btn primary" data-s="sell" ${sheet.sel.length ? '' : 'disabled'}>Sell ${sheet.sel.length}</button><button type="button" class="iv-btn" data-s="close">Cancel</button></div>`;
    } else if (sheet.kind === 'loan') {
      const p = v.players[me];
      body = `<h2>Take a loan</h2><p>Get <b>£${LOAN}</b> now. Your income drops from ${p.income} to ${p.income - LOAN_INCOME} for the rest of the game.</p>
        <div class="iv-actrow"><button type="button" class="iv-btn primary" data-s="loan">Borrow £${LOAN}</button><button type="button" class="iv-btn" data-s="close">Cancel</button></div>`;
    } else if (sheet.kind === 'town') {
      const n = sheet.n, N = NODES[n];
      const here = v.tiles.filter(t => t.node === n);
      const pi = PORTS.indexOf(n);
      body = `<h2>${esc(N.name)}</h2><div class="lore-box"><p>${esc(NODE_LORE[n] || '')}</p></div>
        ${N.port ? `<p class="lore-rule">A port. Buys ${N.port.map(t => (t === 'mill' ? 'cloth from cotton mills' : 'china from potteries')).join(' and ')}: ${v.demand[pi]} more this age${v.bonus[pi] ? `, and the first sale earns £${FIRST_SALE_BONUS}` : ''}. Links here score +${PORT_LINK}.</p>`
          : `<p class="lore-rule">Spots for: ${N.slots.map(t => t.map(x => TN[x].toLowerCase()).join(' or ')).join('; ')}.</p>
             ${here.length ? `<div class="iv-here">${here.map(t => `<span>${tileHTML(t.type, t.lvl, { owner: t.owner, flipped: t.flipped })} ${esc(nameOf(t.owner))}${t.flipped ? ' · scored' : t.cubes ? ` · ${t.cubes} left` : ' · not sold yet'}</span>`).join('')}</div>` : ''}`}
        <div class="iv-actrow">${close}</div>`;
    } else if (sheet.kind === 'type') {
      const t = sheet.t, [story, fact] = TYPE_LORE[t];
      body = `<div class="lore-head">${tileHTML(t, 0, { owner: me >= 0 ? me : null, size: 'lg' })}<h2>${TN[t]}</h2></div><p class="lore-story">${esc(story)}</p>
        <div class="lore-box"><p>${esc(fact)}</p></div>
        <table class="iv-tbl"><thead><tr><th>Level</th><th>Cost</th><th>Makes</th><th>Points</th><th>Link</th><th>Income</th></tr></thead><tbody>
        ${TILES[t].map((r, l) => `<tr><td>${ROMAN[l]}</td><td>£${r.cost}${r.coal ? `+${r.coal}c` : ''}${r.iron ? `+${r.iron}i` : ''}</td><td>${r.out ? `${r.out} ${t}` : 'sell'}</td><td>${r.vp}</td><td>${r.link}</td><td>+${r.inc}</td></tr>`).join('')}</tbody></table>
        <div class="iv-actrow">${close}</div>`;
    } else if (sheet.kind === 'era') {
      const [title, fact] = ERA_LORE[sheet.era];
      body = `<h2>${title}</h2><p class="lore-story">${esc(PROLOGUE)}</p><div class="lore-box"><p>${esc(fact)}</p></div>
        <p class="lore-rule">${sheet.era === 1 ? `Canals cost £${CANAL_COST}. When this age ends, canals and level I industries are removed.` : `Railways cost £${RAIL_COST} and 1 coal. This is the last age.`}</p><div class="iv-actrow">${close}</div>`;
    } else { root.innerHTML = ''; return; }
    root.innerHTML = `<div class="iv-overlay" data-s="backdrop"><div class="iv-sheet" role="dialog" aria-modal="true">${body}</div></div>`;
  }

  // what just happened: a new industry or link lands on the map, goods sail to their port, and money goes where it is earned
  const moves = mover(el, { you, keep: [], show(e, k, a, b) {
    const own = e.p === you(), me = own ? 'me' : '', home = e.p === undefined ? null : k.seat(e.p, '.iv-purse'), at = (v, n, ty) => { const t = v.tiles.find(x => x.node === n && x.type === ty); return t && k.one(`[data-at="${t.node}:${t.slot}"]`); };
    if (e.k === 'build') { const to = at(b, e.node, e.type); k.fly(own ? k.one(`[data-tl="${e.type}"]`) : home, to, tileHTML(e.type, e.lvl, { owner: e.p })); k.scraps(to, ['#C9BFB4', '#8E3B2B', '#FFF6E8'], { n: 8, spread: 36, up: 26, delay: 560 }); if (e.earned) k.fly(to, home, k.bit(ico('coin'), `+${e.earned}`), { delay: 700 }); }
    else if (e.k === 'link') { const t = k.one(`[data-l="${e.e}"]`); k.lay([t]); k.scraps(t, b.era === 1 ? ['#6FA3AE', '#CFEFF2', '#F6E2B8'] : ['#8A5A34', '#F6E2B8', '#5D5A70'], { n: 7, spread: 40, up: 18, delay: 260 }); k.fly(home, t, k.bit(ico('port'))); }
    else if (e.k === 'sell') e.sales.forEach((x, i) => { const from = at(b, x.node, x.type), port = k.one(`.iv-port[data-town="${x.port}"]`); k.fly(from, port, k.bit(ico(x.type)), { delay: i * 200 }); if (x.bonus) k.fly(port, home, k.bit(ico('coin'), `+${x.bonus}`), { delay: 700 + i * 200 }); });
    else if (e.k === 'flip') k.float(at(b, e.node, e.type), '✓', { delay: 600, cls: me });
    else if (e.k === 'loan') k.float(home, `+${LOAN}`, { cls: me });
    else if (e.k === 'score') e.pts.forEach((p, i) => { const n = Array.isArray(p) ? p.reduce((x, y) => x + y, 0) : p; if (Number.isFinite(n)) k.float(k.seat(i), `+${n}`, { cls: i === you() ? 'me' : '' }); });
  } });
  const TAPS = 'button,[data-s],[data-spot],[data-edge],[data-town],input[data-sel]'; // what a tap (or Enter/Space, see keys.js) acts on
  function onClick(e) {
    let t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap) return;
    if (t.classList.contains('iv-hit')) t = nearest(t.ownerSVGElement, e) || t; // a tap between targets goes to the nearest
    const d = t.dataset;
    if (d.sel !== undefined) { const id = +d.sel; sheet.sel = t.checked ? [...new Set([...sheet.sel, id])] : sheet.sel.filter(x => x !== id); renderSheet(); return; }
    if (d.s) {
      if (d.s === 'backdrop' && e.target !== t) return;
      if (d.s === 'backdrop' || d.s === 'close') { sheet = null; renderSheet(); return; }
      if (d.s === 'build') send({ k: 'build', type: sheet.type, node: sheet.node, slot: sheet.slot });
      else if (d.s === 'link') send({ k: 'link', e: sheet.e });
      else if (d.s === 'sell') send({ k: 'sell', tiles: sheet.sel });
      else if (d.s === 'loan') send({ k: 'loan' });
      return;
    }
    if (d.tl) { sheet = { kind: 'type', t: d.tl }; renderSheet(); return; }
    if (d.era) { sheet = { kind: 'era', era: +d.era }; renderSheet(); return; }
    if (d.spot && canAct()) { const [node, slot] = d.spot.split(':').map(Number); sheet = { kind: 'build', type: btype, node, slot }; renderSheet(); return; }
    if (d.edge !== undefined && canAct()) { sheet = { kind: 'link', e: +d.edge }; renderSheet(); return; }
    if (d.town !== undefined) { sheet = { kind: 'town', n: +d.town }; renderSheet(); return; }
    if (!canAct()) return;
    if (d.bt) { btype = btype === d.bt ? null : d.bt; render(); return; }
    if (d.a === 'build') { mode = 'build'; const opts = buildOptions(V(), you()); btype = TYPES.find(x => opts.some(o => o.type === x)) || null; render(); return; }
    if (d.a === 'link') { mode = 'link'; render(); return; }
    if (d.a === 'cancel') { mode = null; btype = null; render(); return; }
    if (d.a === 'sell') { sheet = { kind: 'sell' }; renderSheet(); return; }
    if (d.a === 'loan') { sheet = { kind: 'loan' }; renderSheet(); return; }
    if (d.a === 'pass') { send({ k: 'pass' }); return; }
  }
  function onKey(e) {
    if (e.key === 'Escape') { if (sheet) { sheet = null; renderSheet(); } else if (mode) { mode = null; btype = null; render(); } return; }
  }
  let lastPortrait = null;
  function onResize() { const p = el.clientWidth < 620; if (p !== lastPortrait) { lastPortrait = p; render(); } }
  el.addEventListener('click', onClick);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);

  const unword = LOOK ? reword(el, LOOK) : null;
  return {
    detail: r => V().players[r.seat].scored.map(([l, i], k) => `${k ? 'Rail' : 'Canal'} ${l + i}`).join(' · '), // one line under each name in the results panel
    note: () => 'Points from the canal age and the rail age (links + industries).',
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    update(s) {
      const k = x => (x && x.view ? JSON.stringify([x.view.oi, x.view.round, x.view.era, x.view.actions, x.view.log.length, x.view.log[0] && x.view.log[0].seq]) : '');
      const changed = k(s) !== k(snap);
      const was = snap && snap.view; moves.before();
      snap = s; busy = false;
      if (changed && sheet && ['build', 'link', 'sell', 'loan'].includes(sheet.kind)) sheet = null;
      if (changed) { mode = null; btype = null; }
      render(); moves.after(was, s.view);
    },
    turn: () => turnOf(snap && snap.view && mine(), `${V().era}:${V().round}`, 'Your turn', $('status'), LOOK && swapper(LOOK)), // the turn moment (see room.js)
    error() { busy = false; render(); },
    destroy() { unkeys(); if (unword) unword(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); el.innerHTML = ''; el.classList.remove('iv'); },
  };
}

/** Sound for a new gazette entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  switch (e.k) {
    case 'build': return e.sold ? ['sell', Math.min(5, e.sold)] : ['forge'];
    case 'link': return e.era === 1 ? ['splash'] : ['rail'];
    case 'sell': return ['register'];
    case 'flip': return ['bloom'];
    case 'loan': return ['buy'];
    case 'round': return ['bell'];
    case 'score': return ['score'];
    case 'rail': return ['whistle'];
  }
  return null;
}
