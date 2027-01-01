// Tilewick board for the Open Seat Games website. Draws the server's view and sends moves; the server decides what is
// legal. A turn: pick a place on the map, turn the tile until you like it, choose where a helper stands, then confirm.
// The map pans and zooms: drag, pinch, the wheel, the arrow keys, or the buttons on its corner.
import { panes } from '../panes.js?v=mycy11ya';
import {
  TILES, HELPERS, ROAD, TOWN, TOWN_OPEN, MARKET, MARKET_OPEN, SHRINE, FIELD,
  features, places, preview, standable, pointsOf, worthOf, holders, totals, drawsFor,
} from './engine.js?v=mycy11ya';
import { tileArt, tileSVG, helperArt, spotOf } from './draw.js?v=mycy11ya';
import { PROLOGUE, STORIES } from './lore.js?v=mycy11ya';
import { DESI } from './desi.js?v=mycy11ya';
import { BANGLA } from './bangla.js?v=mycy11ya';
import { swapper, wantsEnglish } from '../reword.js?v=mycy11ya';
import { keyboard } from '../keys.js?v=mycy11ya';
import { mover, turnOf } from '../moves.js?v=mycy11ya';

const s1 = n => (n === 1 ? '' : 's');
const pt = n => `${n} point${s1(n)}`;

/** Every word on the board. Desi Tadka (Pagdandi) lives in desi.js, Bangla (লালমাটি) in bangla.js, with the same keys;
 *  the rules never change. */
const CLASSIC = {
  title: 'Tilewick',
  kind: { r: 'road', t: 'town', s: 'shrine', f: 'field' }, Kind: { r: 'Road', t: 'Town', s: 'Shrine', f: 'Field' }, market: 'market',
  mapH: 'The map', bag: n => `${n} tile${s1(n)} left in the bag`, lastTile: 'The last tile', overH: 'The map is finished',
  playersH: 'Players', holdsH: 'Who holds what', logH: 'Travellers\' news', storiesH: 'Stories',
  yourTurn: 'Your turn', theirTurn: n => `${n}'s turn`, thinking: n => `${n} is thinking…`, sending: 'Sending your move…', watching: 'You are watching this game.',
  waitHint: 'Their tile shows on the map as soon as they place it.', offlineHint: 'They seem to be offline. The game waits for them.',
  pickHint: n => (n === 1 ? 'Your tile fits in one place. Tap the marked square.' : `Your tile fits in ${n} places. Tap a marked square on the map.`), turnHint: 'Tap the tile again to turn it.',
  prev: 'Previous place', next: 'Next place', placeOf: (i, n) => `Place ${i} of ${n}`, choose: n => `${n} place${s1(n)} to choose from`,
  turnBtn: 'Turn the tile', oneWay: 'Fits only this way', ways: n => `Fits ${n} ways`,
  helperQ: 'A helper on this tile?', noHelper: 'No helper', noneHome: 'All your helpers are on the map.', nowhere: 'Every part of this tile is taken.',
  put: 'Place it', back: 'Take back',
  part: (kind, pos) => (pos ? `${CLASSIC.Kind[kind]}, ${pos}` : CLASSIC.Kind[kind]),
  partNow: n => `${pt(n)} now`, partSize: (kind, tiles, n) => (kind === 'f' ? `${pt(n)} so far` : kind === 's' ? `${n} of ${SHRINE} so far` : `${tiles} tile${s1(tiles)} so far`),
  pos: { t: 'top', r: 'right', b: 'bottom', l: 'left', tr: 'top right', br: 'bottom right', bl: 'bottom left', tl: 'top left', m: 'middle' },
  done: (kind, n, who) => `This finishes the ${CLASSIC.kind[kind]}: ${pt(n)}${who ? ` for ${who}` : ', but nobody is on it'}.`, youTok: 'you', and: 'and',
  tileLabel: (top, right, bottom, left, extra) => `The tile: ${top} on top, ${right} on the right, ${bottom} at the bottom, ${left} on the left${extra ? `, with a ${extra}` : ''}.`,
  where: (x, y) => { const h = x ? `${Math.abs(x)} ${x > 0 ? 'right' : 'left'}` : '', v = y ? `${Math.abs(y)} ${y > 0 ? 'down' : 'up'}` : ''; return h && v ? `${h}, ${v}` : h || v || 'the first tile'; },
  spotLabel: (where, ways) => `Place the tile ${where} of the first tile. It fits ${ways === 1 ? 'one way' : `${ways} ways`}.`, spotOn: where => `Chosen: ${where} of the first tile. Press to turn the tile.`,
  mapLabel: n => `The map, ${n} tile${s1(n)}. Arrow keys move the map, plus and minus zoom, zero fits it all.`,
  zoomIn: 'Zoom in', zoomOut: 'Zoom out', fit: 'Fit the whole map',
  points: 'points', you: 'You', bot: 'Bot', offline: 'Offline', home: n => `${n} helper${s1(n)} at home`, sure: n => `${n} if it ended now`,
  by: { r: 'roads', t: 'towns', s: 'shrines', f: 'fields' }, byLabel: (r, t, s, f) => `Points from roads ${r}, towns ${t}, shrines ${s}${f === null ? '' : `, fields ${f}`}`,
  hold: (kind, tiles, open) => (kind === 'f' ? 'Field' : kind === 's' ? `Shrine, ${open} place${s1(open)} still empty` : `${CLASSIC.Kind[kind]}, ${tiles} tile${s1(tiles)}, ${open} open end${s1(open)}`), holdNow: n => `${pt(n)} now`,
  holdShow: text => `Show on the map: ${text}`, nobody: 'No helpers on the map yet.',
  close: 'Close',
  log: {
    start: n => `A blank table and one tile. ${n} goes first.`, put: (n, where, kind) => `${n} placed a tile ${where}${kind ? `, with a helper on the ${CLASSIC.kind[kind]}` : ''}.`,
    done: (kind, who, n) => `${CLASSIC.Kind[kind]} finished: ${pt(n)} for ${who}.`, swap: n => `${n}'s tile fitted nowhere and went to the bottom of the bag.`,
    end: (n, k) => `${n} got ${pt(k)} more at the end.`, over: n => `The map is finished. ${n} wins.`,
  },
  note: 'Roads, towns, shrines and fields, all counted.', detail: (r, t, s, f) => `roads ${r} · towns ${t} · shrines ${s}${f === null ? '' : ` · fields ${f}`}`,
  prologue: PROLOGUE, stories: STORIES,
};
export const skinOf = skin => (skin === 'desi' ? DESI : skin === 'bangla' ? BANGLA : CLASSIC);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = g => `<svg class="ico" aria-hidden="true"><use href="#tw-i-${g}"/></svg>`;
/** Icon sprite; also used by the How to play pictures. */
export const ICONS = `<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="tw-i-r" viewBox="0 0 24 24"><path d="M9 22C9 15 3 14 5 8 6 5 10 4 10 2h4c0 4-4 5-4.6 7.500C8.4 13 15 14 15 22z"/><path d="M18 6v6M15.5 7.500H22" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
  <symbol id="tw-i-t" viewBox="0 0 24 24"><path d="M2 21V9h3v2h2V9h3v2h4V9h3v2h2V9h3v12h-7v-4a3 3 0 0 0-6 0v4z"/><path d="M12 1v6M12 1.500l5 1.7-5 1.8" stroke="currentColor" stroke-width="1.5"/></symbol>
  <symbol id="tw-i-s" viewBox="0 0 24 24"><path d="M12 2l9 8H3zM6 11h2.500v8H6zM15.5 11H18v8h-2.500zM3 20h18v2H3z"/><circle cx="12" cy="15" r="2.3"/></symbol>
  <symbol id="tw-i-f" viewBox="0 0 24 24"><path d="M2 20c4-6 6-6 10-6s6 0 10 6zM12 13V5M12 6c-3 0-4-2-4-4 3 0 4 2 4 4zM12 9c3 0 4-2 4-4-3 0-4 2-4 4z" stroke="currentColor" stroke-width="1.3"/></symbol>
  <symbol id="tw-i-man" viewBox="0 0 24 24"><circle cx="12" cy="15" r="7.5"/><path d="M2 10.500Q12 6.5 22 10.5 18 8.5 17 7 16 2 12 2T7 7Q6 8.5 2 10.500z"/></symbol>
  <symbol id="tw-i-turn" viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.5-5.4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M20.5 2v7h-7z"/></symbol>
  <symbol id="tw-i-fit" viewBox="0 0 24 24"><path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M9 9h6v6H9z"/></symbol>
  <symbol id="tw-i-prev" viewBox="0 0 24 24"><path d="M15.5 4 7.5 12l8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="tw-i-next" viewBox="0 0 24 24"><path d="m8.5 4 8 8-8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</svg>`;

/** The mark on a player's helpers: the first letter of the name, or the seat's number when two names start alike. */
const markOf = (names, i) => { const L = names.map(n => ([...String(n).trim()][0] || '?').toUpperCase()); return esc(L.filter(x => x === L[i]).length > 1 ? String(i + 1) : L[i]); };
/** The name of a place on a tile, from its distance to the middle. */
const posOf = ([x, y]) => (y < -13 ? 't' : y > 13 ? 'b' : '') + (x > 13 ? 'r' : x < -13 ? 'l' : '') || 'm';

const RULES = `<details class="rules"><summary>How to play Tilewick</summary><ul>
  <li><b>Goal:</b> the most points when the bag is empty. Everybody builds the same map, and everybody gets the same number of tiles: ${drawsFor(2)} in all, ${drawsFor(2, true)} in a quick game (35 with 5 players).</li>
  <li><b>Your turn:</b> place the tile you drew so that it touches the map and every side matches: road to road, town to town, field to field. A tile that fits nowhere goes to the bottom of the bag, and you get another.</li>
  <li><b>Helpers:</b> you have ${HELPERS}. After placing, you may put one on the tile, on a road, a town, a shrine or a field, if nobody has a helper anywhere on that whole road, town or field.</li>
  <li><b>Road:</b> ${pt(ROAD)} for each tile. It is finished when both ends stop at a crossing, a town, a shrine or a mill, or when it runs in a ring. One road may cross another on a bridge: they do not join.</li>
  <li><b>Town:</b> ${TOWN} points for each tile and ${MARKET} more for each market when its wall is closed all round. Unfinished at the end: ${TOWN_OPEN} for each tile and ${MARKET_OPEN} for each market.</li>
  <li><b>Shrine:</b> ${SHRINE} points when all 8 places around it are filled. Unfinished at the end: 1 point for its own tile and each neighbour.</li>
  <li><b>Coming home:</b> as soon as a road, town or shrine is finished it scores, and its helpers come home. Building can join two places that both have helpers: then whoever has the most there gets all the points. A tie gives everyone tied all of them.</li>
  <li><b>Field:</b> its helper stays until the end, then scores ${FIELD} points for each finished town beside that field. Roads and towns divide fields. A quick game has no field helpers.</li>
  <li><b>A tie at the end</b> goes to the player with more points from towns.</li></ul></details>`;

const MIN = 0.12, MAX = 1.6, CLEAR = 0.34; // zoom: screen pixels for each unit (a tile is 100); CLEAR is the least on opening

export function mount(el, ctx) {
  el.classList.add('tw'); if (ctx.skin) el.classList.add(ctx.skin);
  // Bangla: the Bengali board, unless this player chose English (then the classic board in the Bangla colours)
  const LOOK = ctx.skin === 'bangla' ? (wantsEnglish() ? null : BANGLA) : ctx.skin === 'desi' ? DESI : null;
  const S = LOOK || CLASSIC, art = ctx.skin || '';
  el.innerHTML = `${ICONS}<div class="tw-board">
    <div class="tw-left">
      <section class="tw-pane tw-play">
        <div data-r="status"></div>
        <div class="tw-mapbox"><div class="tw-map" data-r="map" tabindex="0" role="group"></div>
          <div class="tw-zoom"><button type="button" data-z="in" aria-label="${S.zoomIn}" title="${S.zoomIn}">+</button><button type="button" data-z="out" aria-label="${S.zoomOut}" title="${S.zoomOut}">−</button><button type="button" data-z="fit" aria-label="${S.fit}" title="${S.fit}">${ico('fit')}</button></div></div>
        <div class="tw-act" data-r="act"></div>
      </section>
      ${S.rules || RULES}
    </div>
    <div class="tw-right">
      <section class="tw-pane"><h2 class="tw-label">${S.playersH}</h2><div data-r="players"></div></section>
      <section class="tw-pane"><h2 class="tw-label">${S.holdsH}</h2><div data-r="holds"></div></section>
      <section class="tw-pane"><h2 class="tw-label">${S.logH}</h2><ol class="tw-log" data-r="log"></ol></section>
      <section class="tw-pane"><h2 class="tw-label">${S.storiesH}</h2><div class="tw-stories">${S.stories.map((x, i) => `<button type="button" class="tw-btn" data-lore="${i}">${ico('rtsf'[i])}<span>${esc(x[0])}</span></button>`).join('')}</div></section>
    </div></div><div data-r="overlay"></div>`;
  const $ = panes(el), box = $('map');
  let snap = null, busy = false, sel = null, spots = [], F = null, lore = null, shown = null, handR = 0;
  // the camera: the middle of the view and the zoom. mode: 'auto' follows the map at a readable size, 'fit' shows it all, 'free' stays put
  let cam = { x: 0, y: 0, k: 1 }, mode = 'auto', tween = 0;

  const V = () => snap.view, Rm = () => snap.room;
  const nameOf = i => (Rm().seats[i] ? Rm().seats[i].name : `${i + 1}`);
  const names = () => V().players.map((_, i) => nameOf(i));
  const you = () => (Rm().you >= 0 ? Rm().you : -1);
  const canAct = () => { const v = V(); return !!v && !v.over && v.turn === you() && !busy; };
  const list = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${S.and} ${xs[xs.length - 1]}`);
  const token = (i, cls = '') => `<svg class="tw-tok ${cls}" viewBox="-15 -20 30 35" aria-hidden="true">${helperArt(i, markOf(names(), i))}</svg>`;
  const send = move => { busy = true; ctx.send(move); render(); };

  /* ---------- the camera ---------- */
  const size = () => [box.clientWidth || 600, box.clientHeight || 420];
  function aim() { const svg = box.querySelector('svg'); if (!svg) return; const [w, h] = size(); svg.setAttribute('viewBox', `${(cam.x - w / cam.k / 2).toFixed(1)} ${(cam.y - h / cam.k / 2).toFixed(1)} ${(w / cam.k).toFixed(1)} ${(h / cam.k).toFixed(1)}`); if (svg.style && svg.style.setProperty) svg.style.setProperty('--k', Math.max(1, Math.min(1.7, 0.55 / cam.k)).toFixed(2)); }
  /** The camera that shows the whole map, with room for the places round it on your turn. */
  function whole(least) {
    const v = V(), xs = v.tiles.map(q => q[0]), ys = v.tiles.map(q => q[1]), m = canAct() ? 1.05 : 0.6, [w, h] = size();
    if (canAct()) spots.forEach(c => { xs.push(c.x); ys.push(c.y); });
    const pad = canAct() ? 0.65 : m, x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
    const k = Math.min(w / (x1 - x0) / 100, h / (y1 - y0) / 100, 1.15), last = v.tiles[v.tiles.length - 1];
    if (k >= least) return { x: (x0 + x1) * 50, y: (y0 + y1) * 50, k };
    // too big to read at once: stay on the last tile, but never look past the edge of the map
    const hw = w / least / 200, hh = h / least / 200, clamp = (c, a, b, r) => (b - a <= 2 * r ? (a + b) / 2 : Math.max(a + r, Math.min(b - r, c)));
    return { x: clamp(last[0], x0, x1, hw) * 100, y: clamp(last[1], y0, y1, hh) * 100, k: least };
  }
  const still = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return true; } };
  function fly(to, now = false) {
    cancelAnimationFrame(tween);
    if (now || still() || typeof performance === 'undefined') { cam = to; aim(); return; }
    const from = { ...cam }, t0 = performance.now(), go = t => {
      const u = Math.max(0, Math.min(1, (t - t0) / 260)), e = 1 - (1 - u) ** 3;
      cam = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, k: from.k + (to.k - from.k) * e }; aim();
      if (u < 1) tween = requestAnimationFrame(go);
    };
    tween = requestAnimationFrame(go);
  }
  const follow = now => { if (mode !== 'free') fly(whole(mode === 'fit' ? MIN : CLEAR), now); else aim(); };
  /** Zoom by a factor, keeping the point under px, py (from the middle of the box) where it is. */
  function zoom(f, px = 0, py = 0, now = true) {
    const k = Math.max(MIN, Math.min(MAX, cam.k * f)); mode = 'free';
    fly({ x: cam.x + px / cam.k - px / k, y: cam.y + py / cam.k - py / k, k }, now);
  }
  function pan(dx, dy, now = true) { mode = 'free'; fly(keepNear({ x: cam.x + dx / cam.k, y: cam.y + dy / cam.k, k: cam.k }), now); }
  /** Never let the map be dragged out of sight. */
  function keepNear(c) { const v = V(), xs = v.tiles.map(q => q[0] * 100), ys = v.tiles.map(q => q[1] * 100); return { k: c.k, x: Math.max(Math.min(...xs) - 60, Math.min(Math.max(...xs) + 60, c.x)), y: Math.max(Math.min(...ys) - 60, Math.min(Math.max(...ys) + 60, c.y)) }; }
  /** Bring a place into view, close enough to see where helpers may stand. */
  function goTo(x, y, least = 0.8) {
    const [w, h] = size(), k = Math.max(cam.k, Math.min(least, w / 260, h / 260)), mx = Math.max(0, w / 2 / k - 105), my = Math.max(0, h / 2 / k - 105), near = (c, a, r) => Math.max(a - r, Math.min(a + r, c));
    fly({ x: near(cam.x, x * 100, mx), y: near(cam.y, y * 100, my), k });
  }

  /* ---------- drawing ---------- */
  const at = (x, y, body, cls = '', more = '') => `<g class="${cls}" transform="translate(${x * 100} ${y * 100})" ${more}>${body}</g>`;
  const manAt = (q, key, seat, cls = '', extra = '') => { const [a, b] = spotOf(q[2], q[3], key); return `<g transform="translate(${q[0] * 100 + a} ${q[1] * 100 + b})"><g class="tw-big">${helperArt(seat, markOf(names(), seat), cls)}${extra}</g></g>`; };
  function mapSVG() {
    const v = V(), act = canAct(), me = you(), last = v.last ? v.last.i : -1, lit = shown ? new Set(shown.tiles) : null;
    const ghost = sel && [sel.x, sel.y, v.tile, sel.r];
    const endBy = new Map((v.end || []).map(e => [e.k, e.n]));
    const roving = sel ? `${sel.x},${sel.y}` : spots.length ? `${spots[0].x},${spots[0].y}` : '';
    return `<svg class="tw-svg" preserveAspectRatio="xMidYMid meet">
      <g class="tw-thick" aria-hidden="true">${[[9, 15], [0, 7]].map(([a, b]) => `<path d="${v.tiles.map(q => `M${q[0] * 100 - 50 + a} ${q[1] * 100 - 50 + b}h100v100h-100z`).join('')}"/>`).join('')}</g>
      ${v.tiles.map((q, i) => at(q[0], q[1], tileArt(q[2], q[3], art) + (i === last ? '<rect class="tw-new" x="-48" y="-48" width="96" height="96" rx="3"/>' : '') + (lit && lit.has(i) ? '<rect class="tw-lit" x="-47" y="-47" width="94" height="94" rx="3"/>' : ''), 'tw-tile')).join('')}
      ${act ? spots.map(c => { const on = sel && sel.x === c.x && sel.y === c.y, id = `${c.x},${c.y}`; return at(c.x, c.y, on ? '' : '<rect class="tw-hit" x="-50" y="-50" width="100" height="100"/><rect class="tw-spot" x="-42" y="-42" width="84" height="84" rx="10"/><path class="tw-plus" d="M-12 0h24M0-12v24"/>', on ? 'tw-here' : 'tw-place', on ? '' : `data-spot="${id}" aria-label="${esc(S.spotLabel(S.where(c.x, c.y), c.turns.length))}" ${id === roving ? 'tabindex="0" role="button"' : 'data-nokey'}`); }).join('') : ''}
      ${ghost ? `<g class="tw-ghost" transform="translate(${ghost[0] * 100} ${ghost[1] * 100})" data-spot="${ghost[0]},${ghost[1]}" tabindex="0" role="button" aria-label="${esc(S.spotOn(S.where(ghost[0], ghost[1])))}">${tileArt(ghost[2], ghost[3], art)}<rect class="tw-ring" x="-50" y="-50" width="100" height="100" rx="3"/></g>` : ''}
      ${v.men.map((h, i) => manAt(v.tiles[h.i], h.on, h.p, lit && !shown.men.includes(i) ? 'dim' : '', endBy.has(i) ? `<g class="tw-got"><rect x="-14" y="10" width="28" height="17" rx="8"/><text y="23">${endBy.get(i)}</text></g>` : '')).join('')}
      ${ghost ? stand().map(q => { const [a, b] = spotOf(v.tile, sel.r, q.key), on = sel.on === q.key; return on ? manAt(ghost, q.key, me, 'fresh') : `<g data-part="${q.key}" data-nokey transform="translate(${ghost[0] * 100 + a} ${ghost[1] * 100 + b})"><circle class="tw-hit" r="19"/><circle class="tw-may" r="10"/></g>`; }).join('') : ''}
      ${!v.over && v.last ? v.last.scored.map(e => { const q = v.tiles[e.i], [a, b] = spotOf(q[2], q[3], e.on); return `<g transform="translate(${q[0] * 100 + a} ${q[1] * 100 + b})"><g class="tw-big"><g class="tw-pop c${e.p[0]}"><rect x="-19" y="-13" width="38" height="26" rx="13"/><text y="7">+${e.n}</text></g></g></g>`; }).join('') : ''}</svg>`;
  }
  let standing = null;
  const stand = () => (standing ||= sel ? standable(V(), F, sel.x, sel.y, sel.r, you()) : []);
  const sidesText = (t, r) => { const K = TILES[t], c = [...K.rot[r].sides].map(x => S.kind[x.toLowerCase()]), extra = K.segs.some(g => g.kind === 's') ? S.kind.s : K.market ? S.market : ''; return S.tileLabel(c[0], c[1], c[2], c[3], extra); };

  function logText(e) {
    const b = i => `<b>${esc(nameOf(i))}</b>`, L = S.log;
    switch (e.k) {
      case 'start': return L.start(b(e.p));
      case 'put': return L.put(b(e.p), S.where(e.x, e.y), e.on);
      case 'done': return L.done(e.f, list(e.who.map(b)), e.n);
      case 'swap': return L.swap(b(e.p));
      case 'end': return L.end(b(e.p), e.n);
      case 'over': return L.over(b(e.p));
    }
    return '';
  }

  function render() {
    if (!snap || !snap.view) return;
    const v = V(), room = Rm(), me = you(), act = canAct(), p = me >= 0 ? v.players[me] : null;
    F = features(v); standing = null;
    spots = act ? places(v) : [];
    if (!act && !busy) sel = null;
    if (sel && !busy && !spots.some(c => c.x === sel.x && c.y === sel.y)) sel = null;
    if (sel && sel.on && !stand().some(q => q.key === sel.on)) sel.on = null;
    const here = sel && spots.find(c => c.x === sel.x && c.y === sel.y);

    // status, with the tile in play
    const on = room.seats[v.turn] || {}, r = sel ? sel.r : act ? handR : 0;
    const status = v.over ? S.overH : busy ? S.sending : act ? S.yourTurn : on.bot ? S.thinking(esc(nameOf(v.turn))) : S.theirTurn(esc(nameOf(v.turn)));
    const hint = v.over || busy ? '' : act ? (sel ? (here && here.turns.length > 1 ? S.turnHint : S.oneWay) : S.pickHint(spots.length)) : me < 0 ? S.watching : !on.bot && on.connected === false ? S.offlineHint : S.waitHint;
    $('status').innerHTML = `<div class="tw-top">${v.tile !== null && !v.over ? `<span class="tw-hand" role="img" aria-label="${esc(sidesText(v.tile, r))}">${tileSVG(v.tile, r, art)}</span>` : ''}
      <div class="tw-say"><h2 class="tw-label"><button type="button" class="lore-btn" data-lore="p">${esc(S.title)}</button>${v.over ? '' : `<span> · ${v.deckCount ? S.bag(v.deckCount) : S.lastTile}</span>`}</h2>
      <p class="tw-status">${status}</p>${hint ? `<p class="tw-hint">${hint}</p>` : ''}</div>
      ${p ? `<div class="tw-mine"><b>${p.points}</b><span class="tw-pegs" role="img" aria-label="${esc(S.home(p.left))}">${ico('man')} ${p.left}</span></div>` : ''}</div>`;

    // the map
    box.innerHTML = mapSVG(); box.setAttribute('aria-label', S.mapLabel(v.tiles.length)); aim();

    // your choice: the place, the turn, the helper, then confirm
    $('act').innerHTML = !act ? '' : `<div class="tw-row tw-step"><button type="button" class="tw-btn sq" data-a="prev" aria-label="${S.prev}">${ico('prev')}</button>
        <span class="tw-count" aria-live="polite">${sel ? S.placeOf(spots.indexOf(here) + 1, spots.length) : S.choose(spots.length)}</span>
        <button type="button" class="tw-btn sq" data-a="next" aria-label="${S.next}">${ico('next')}</button>
        <button type="button" class="tw-btn" data-a="turn" ${sel && here.turns.length < 2 ? 'disabled' : ''}>${ico('turn')}<span>${S.turnBtn}</span></button></div>
      ${sel ? chooser(p) : ''}`;

    // the players
    const sure = totals(v, F);
    $('players').innerHTML = v.players.map((q, i) => {
      const seat = room.seats[i] || {}, cur = i === v.turn && !v.over, b = q.by, line = [['r', b.r], ['t', b.t], ['s', b.s], ...(v.quick ? [] : [['f', b.f]])];
      return `<div data-seat="${i}" class="tw-pl c${i} ${cur ? 'cur' : ''}">${token(i, 'big')}<div class="tw-plm"><div class="tw-plh"><span class="tw-pln">${esc(nameOf(i))}</span>${i === me ? `<span class="tw-tag">${S.you}</span>` : ''}${seat.bot ? `<span class="tw-tag">${S.bot}</span>` : ''}${!seat.bot && seat.connected === false ? `<span class="tw-tag">${S.offline}</span>` : ''}</div>
        <div class="tw-by" role="img" aria-label="${esc(S.byLabel(b.r, b.t, b.s, v.quick ? null : b.f))}">${line.map(([k, n]) => `<span title="${esc(S.by[k])}">${ico(k)}${n}</span>`).join('')}</div>
        <div class="tw-plf"><span>${S.home(q.left)}</span>${v.over || sure[i] === q.points ? '' : `<span>${S.sure(sure[i])}</span>`}</div></div><b class="tw-plb">${q.points}</b></div>`;
    }).join('');

    // who holds what
    const held = F.list.map((f, c) => ({ f, c, n: pointsOf(f, F) })).filter(q => q.f.men.length).sort((a, b) => b.n - a.n);
    $('holds').innerHTML = held.length ? `<ul class="tw-holds">${held.map(({ f, n }) => {
      const m = f.men[0], text = S.hold(f.kind, f.tiles.length, f.open), on2 = shown && shown.men.includes(m), who = holders(v, f);
      const count = v.players.map((_, i) => f.men.filter(k => v.men[k].p === i).length);
      return `<li><button type="button" class="tw-hold ${on2 ? 'on' : ''}" data-hold="${v.men[m].i},${v.men[m].on}" aria-pressed="${!!on2}" aria-label="${esc(`${S.holdShow(text)}. ${list(who.map(nameOf))}: ${S.holdNow(n)}.`)}">${ico(f.kind)}<span class="tw-ht">${text}</span><span class="tw-hw">${count.map((k, i) => (k ? `<span class="${who.includes(i) ? '' : 'less'}">${token(i).repeat(Math.min(k, 3))}</span>` : '')).join('')}</span><b>${n}</b></button></li>`;
    }).join('')}</ul>` : `<p class="tw-hint">${S.nobody}</p>`;

    $('log').innerHTML = v.log.slice(0, 24).map(e => `<li>${logText(e)}</li>`).join('');
    renderSheet();
  }
  /** Where a helper may stand on the chosen tile, and what the move does. */
  function chooser(p) {
    const v = V(), opts = stand(), many = k => TILES[v.tile].segs.filter(g => g.kind === k).length > 1;
    const groups = preview(v, F, sel.x, sel.y, sel.r), notes = [];
    const lead = (men, mine) => { const c = v.players.map(() => 0); men.forEach(k => { c[v.men[k].p]++; }); if (mine) c[you()]++; const top = Math.max(...c); return top ? c.map((k, i) => (k === top ? i : -1)).filter(i => i >= 0) : []; };
    const who = l => (l.length ? list(l.map(i => (i === you() ? S.youTok : esc(nameOf(i))))) : '');
    for (const g of groups) if (g.kind !== 'f' && !g.open) notes.push(S.done(g.kind, worthOf(g.kind, g.tiles, g.markets, 0), who(lead(g.men, g.segs.some(j => TILES[v.tile].segs[j].key === sel.on)))));
    for (const f of F.list) if (f.kind === 's' && f.open === 1 && f.men.length && v.tiles[f.tiles[0]] && Math.abs(v.tiles[f.tiles[0]][0] - sel.x) < 2 && Math.abs(v.tiles[f.tiles[0]][1] - sel.y) < 2) notes.push(S.done('s', SHRINE, who(lead(f.men, false))));
    const info = q => { const g = q.group; if (g.kind === 'f') return S.partSize('f', 0, fieldNow(g)); const n = worthOf(g.kind, g.tiles, g.markets, g.open); return g.open ? S.partSize(g.kind, g.tiles, n) : S.partNow(n); };
    return `<div class="tw-chips" role="group" aria-label="${esc(S.helperQ)}"><button type="button" class="tw-chip ${sel.on ? '' : 'on'}" data-part="" aria-pressed="${!sel.on}">${S.noHelper}</button>
      ${opts.map(q => `<button type="button" class="tw-chip ${sel.on === q.key ? 'on' : ''}" data-part="${q.key}" aria-pressed="${sel.on === q.key}">${ico(q.kind)}<span><b>${S.part(q.kind, many(q.kind) ? S.pos[posOf(spotOf(v.tile, sel.r, q.key))] : '')}</b><small>${info(q)}</small></span></button>`).join('')}</div>
      ${p.left && opts.length ? '' : `<p class="tw-hint">${p.left ? S.nowhere : S.noneHome}</p>`}
      ${notes.length ? `<p class="tw-note" aria-live="polite">${notes.join(' ')}</p>` : ''}<p class="tw-vh" aria-live="polite">${esc(sidesText(v.tile, sel.r))}</p>
      <div class="tw-row tw-go"><button type="button" class="tw-btn primary" data-a="put">${S.put}</button><button type="button" class="tw-btn" data-a="back">${S.back}</button></div>`;
  }
  /** Points a field would bring as the map stands with the tile placed. */
  function fieldNow(g) {
    const v = V(), w = { ...v, tiles: [...v.tiles, [sel.x, sel.y, v.tile, sel.r, you()]] }, G = features(w);
    return pointsOf(G.list[G.comp[v.tiles.length][g.segs[0]]], G);
  }

  function renderSheet() {
    const root = $('overlay');
    if (lore === null) { root.innerHTML = ''; return; }
    const [title, tale] = lore === 'p' ? [S.title, S.prologue] : S.stories[lore];
    root.innerHTML = `<div class="tw-overlay" data-s="backdrop"><div class="tw-sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2>
      <div class="lore-box"><p>${esc(tale)}</p></div><div class="tw-row"><button type="button" class="tw-btn" data-s="close">${S.close}</button></div></div></div>`;
  }

  /* ---------- choosing ---------- */
  function pick(x, y, focus = false) {
    const c = spots.find(q => q.x === x && q.y === y); if (!c) return;
    if (sel && sel.x === x && sel.y === y) { turn(); if (focus) focusSpot(); return; }
    const r = [0, 1, 2, 3].map(k => (handR + k) % 4).find(k => c.turns.includes(k));
    sel = { x, y, r, on: null }; shown = null; render(); goTo(x, y); if (focus) focusSpot();
  }
  /** The next way the tile fits here; with no place chosen, the tile in hand turns freely. */
  function turn() {
    if (!sel) { handR = (handR + 1) % 4; render(); return; }
    const c = spots.find(q => q.x === sel.x && q.y === sel.y); if (!c || c.turns.length < 2) return;
    sel.r = [1, 2, 3].map(k => (sel.r + k) % 4).find(k => c.turns.includes(k)); sel.on = null; handR = sel.r; render();
  }
  function step(d) { if (!spots.length) return; const i = sel ? spots.findIndex(c => c.x === sel.x && c.y === sel.y) : d > 0 ? -1 : 0, c = spots[(i + d + spots.length) % spots.length]; if (sel && spots.length === 1) return; sel = null; pick(c.x, c.y); }
  function focusSpot() { const g = box.querySelector(`[data-spot="${sel.x},${sel.y}"]`); if (g && g.focus) g.focus({ preventScroll: true }); }
  /** The nearest place in an arrow's direction. */
  function stepTo(dx, dy) {
    const from = sel || spots[0]; if (!from) return;
    let best = null; for (const c of spots) { const a = c.x - from.x, b = c.y - from.y, along = a * dx + b * dy, off = Math.abs(a * dy) + Math.abs(b * dx); if (along <= 0) continue; const cost = along + off * 2.2; if (!best || cost < best.cost) best = { c, cost }; }
    if (best) pick(best.c.x, best.c.y, true); else if (!sel) pick(from.x, from.y, true);
  }

  // what just happened: the tile drops onto the map with its helper; helpers of a finished place come home with the points
  const moves = mover(el, { you, show(e, k, a, b) {
    const dust = { '': ['#F6E8C4', '#8FA653', '#C98F35'], desi: ['#F2D23C', '#E9C46A', '#6E9A4A'], bangla: ['#C9D86A', '#D8694A', '#5FA046'] }[art] || ['#F6E8C4', '#8FA653'], mine = e.p === you();
    if (e.k === 'put') { const t = k.one('.tw-svg .tw-tile', -1); if (mine && t && t.animate) t.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(.97)', offset: 0.55 }, { transform: 'scale(1)' }], { duration: 340, easing: 'ease-out', composite: 'add' }); k.scraps(t, dust, { delay: mine ? 120 : 430, n: 8, spread: 60, up: 14, size: 7 }); }
    if (e.k === 'put' && e.p !== you()) {
      const drop = x => x && [[{ opacity: 0 }, { opacity: 1 }], [{ transform: 'translateY(-70px)' }, { transform: 'translateY(0)' }]].forEach((f, n) => x.animate(f, { duration: 520, easing: 'cubic-bezier(.3,.7,.4,1)', composite: n ? 'add' : 'replace' }));
      drop(k.one('.tw-svg .tw-tile', -1)); if (e.on && b.men.some(m => m.i === b.last.i)) drop([...el.querySelectorAll('.tw-svg .tw-big')][b.men.length - 1]);
    } else if (e.k === 'done') e.who.forEach(p => { const home = k.seat(p, '.tw-mine'), from = k.one('.tw-pop') || k.one('[data-r="map"]'); k.scraps(from, ['#FFC24A', '#FFF8E6', '#D1495B'], { n: 12, spread: 70, up: 44, delay: 300 }); k.fly(from, home, token(p), { delay: 700, ms: 900, onLand: () => k.bump(home) }); k.float(home, `+${e.n}`, { delay: 1500, cls: p === you() ? 'me' : '' }); });
  } });

  const TAPS = 'button,[data-s],[data-spot],[data-part]'; // what a tap (or Enter/Space, see keys.js) acts on
  let dragged = false;
  function onClick(e) {
    if (dragged) { dragged = false; return; }
    const t = e.target.closest(TAPS); if (!t || !el.contains(t) || !snap || !snap.view) return;
    const d = t.dataset;
    if (d.lore !== undefined) { lore = d.lore === 'p' ? 'p' : +d.lore; renderSheet(); const b = $('overlay').querySelector('button'); if (b) b.focus(); return; }
    if (d.z) { if (d.z === 'fit') { mode = 'fit'; follow(false); } else zoom(d.z === 'in' ? 1.35 : 1 / 1.35, 0, 0, false); return; }
    if (d.hold) { const [i, k] = d.hold.split(','), c = F.comp[+i][TILES[V().tiles[+i][2]].segs.findIndex(g => g.key === k)], f = F.list[c]; shown = shown && shown.men.some(m => f.men.includes(m)) ? null : { tiles: f.tiles, men: f.men }; render(); if (shown) { const q = V().tiles[+i]; goTo(q[0], q[1], 0.45); } return; }
    if (d.s) { if (d.s === 'backdrop' && e.target !== t) return; lore = null; renderSheet(); return; }
    if (!canAct()) return;
    if (d.spot) { const [x, y] = d.spot.split(',').map(Number); pick(x, y); return; }
    if (d.part !== undefined) { if (sel && (!d.part || stand().some(q => q.key === d.part))) { sel.on = d.part && sel.on !== d.part ? d.part : null; render(); } return; }
    if (d.a === 'turn') turn();
    else if (d.a === 'next') step(1);
    else if (d.a === 'prev') step(-1);
    else if (d.a === 'back') { sel = null; render(); follow(false); }
    else if (d.a === 'put' && sel) send({ k: 'put', x: sel.x, y: sel.y, r: sel.r, on: sel.on });
  }

  /* ---------- moving the map: drag, pinch, wheel, keys ---------- */
  const fingers = new Map(); let grip = null, hot = false;
  const mid = e => { const b = box.getBoundingClientRect(); return [e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2]; };
  function onDown(e) { if (e.button) return; if (!fingers.size) dragged = false; fingers.set(e.pointerId, mid(e)); hot = true; cancelAnimationFrame(tween); grip = null; }
  function onMove(e) {
    if (!fingers.has(e.pointerId) || !snap || !snap.view) return;
    const was = fingers.get(e.pointerId), now = mid(e);
    if (fingers.size === 1) {
      grip ||= { at: was }; if (!dragged && Math.hypot(now[0] - grip.at[0], now[1] - grip.at[1]) < 7) return;
      if (!dragged) { dragged = true; try { box.setPointerCapture(e.pointerId); } catch { /* gone already */ } }
      fingers.set(e.pointerId, now); pan(was[0] - now[0], was[1] - now[1]);
    } else {
      const other = [...fingers].find(([k]) => k !== e.pointerId)[1], a = Math.hypot(was[0] - other[0], was[1] - other[1]), b = Math.hypot(now[0] - other[0], now[1] - other[1]);
      dragged = true; fingers.set(e.pointerId, now);
      if (a > 10) zoom(b / a, (now[0] + other[0]) / 2, (now[1] + other[1]) / 2);
      pan((was[0] - now[0]) / 2, (was[1] - now[1]) / 2);
    }
  }
  function onUp(e) { fingers.delete(e.pointerId); grip = null; if (!fingers.size && dragged) setTimeout(() => { dragged = false; }, 60); }
  // the wheel scrolls the page until the player has touched the map; a trackpad pinch or Ctrl always zooms
  function onWheel(e) { if (!snap || !snap.view || (!hot && !e.ctrlKey && !e.metaKey)) return; e.preventDefault(); const [x, y] = mid(e); zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 20 : 1))) * (e.ctrlKey ? 0.012 : 0.004)), x, y); }
  function onLeave() { if (!fingers.size) hot = false; }
  const ARROW = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
  function onMapKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !snap || !snap.view) return;
    const a = ARROW[e.key], onSpot = e.target !== box && canAct();
    if (a) { e.preventDefault(); if (onSpot) stepTo(...a); else pan(a[0] * 90, a[1] * 90, false); }
    else if (e.key === '+' || e.key === '=') zoom(1.35, 0, 0, false);
    else if (e.key === '-') zoom(1 / 1.35, 0, 0, false);
    else if (e.key === '0') { mode = 'fit'; follow(false); }
  }
  function onKey(e) {
    if (e.key === 'Escape') { if (lore !== null) { lore = null; renderSheet(); } return; }
    const t = e.target; if ((e.key !== 'r' && e.key !== 'R') || e.ctrlKey || e.metaKey || e.altKey || lore !== null || (t && t.closest && t.closest('input,textarea,select')) || !snap || !snap.view || !canAct()) return;
    turn();
  }
  el.addEventListener('click', onClick);
  box.addEventListener('pointerdown', onDown); box.addEventListener('pointermove', onMove); box.addEventListener('pointerup', onUp); box.addEventListener('pointercancel', onUp);
  box.addEventListener('pointerleave', onLeave); box.addEventListener('wheel', onWheel, { passive: false }); box.addEventListener('keydown', onMapKey);
  const sizes = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (snap && snap.view) { if (sel) aim(); else follow(true); } }) : null;
  if (sizes) sizes.observe(box);
  const unkeys = keyboard(el, TAPS);
  document.addEventListener('keydown', onKey);

  return {
    update(s) {
      const first = !snap || !snap.view, moved = first || !s.view || snap.view.n !== s.view.n || snap.view.over !== s.view.over;
      const was = snap && snap.view;
      snap = s; busy = false;
      if (moved) { sel = null; shown = null; handR = 0; }
      render();
      if (moved && s.view) follow(first);
      moves.after(was, s.view);
    },
    turn: () => turnOf(canAct(), V().n, S.yourTurn, $('map')), // the turn moment (see room.js)
    error() { busy = false; render(); },
    detail: r => S.detail(r.roads, r.towns, r.shrines, r.quick ? null : r.fields), // one line under each name in the results panel
    note: () => S.note,
    word: LOOK ? swapper(LOOK) : null, // for error pop-ups and suggested moves, which the app draws
    destroy() { cancelAnimationFrame(tween); if (sizes) sizes.disconnect(); unkeys(); if (ctx.skin) el.classList.remove(ctx.skin); el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); el.innerHTML = ''; el.classList.remove('tw'); },
  };
}

/** Sound for a new log entry (see web/sfx.js): [name, arg] or null. */
export function sfx(e) {
  if (e.k === 'put') return [e.on ? 'work' : 'card'];
  if (e.k === 'done') return ['score'];
  if (e.k === 'swap') return ['card'];
  return null;
}
