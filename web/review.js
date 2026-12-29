// The game review: win chance through the game, every choice rated, what was better, and the real board at that moment.
// The table's server sends the finished game's record (server/src/record.js); all the thinking happens in this browser
// (analyse.js, in workers). Opened from the results panel in room.js.
import { analyse, story, replay, grade, accuracy, actorsOf, wins, GRADES } from './analyse.js?v=my7sltfj';
import { reviewWords } from './reviewwords.js?v=my7sltfj';

const MARK = { great: '!!', best: '★', good: '✓', slip: '?!', mistake: '?', blunder: '??' }, KEY = ['great', 'slip', 'mistake', 'blunder'];
const BUDGET = 25000, esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pc = x => `${Math.round(Math.max(0, Math.min(1, x)) * 100)}%`;

/** The analysis, shared between workers (or on the page itself where workers can't run modules). on({ curve, picks, done, sure }) */
function think({ g, id, rec, seat, on, fail }) {
  const parts = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)), got = Array(parts).fill(null), crew = []; let dead = false, lost = 0, job = null;
  const tell = () => { const have = got.filter(Boolean); if (dead || !have.length) return; on({ curve: have.flatMap(x => x.curve).sort((a, b) => a.k - b.k), picks: have.flatMap(x => x.picks).sort((a, b) => a.k - b.k), done: have.length === parts && have.every(x => x.done), sure: have.every(x => x.sure) }); };
  const here = async (budget, more) => { // no workers: a little at a time on the page
    if (!more) job = analyse(g, rec, seat, { budget, rest: () => new Promise(r => setTimeout(r, 0)) });
    for (let x = await job.next(more); !x.done && !dead; x = await job.next()) { got.length = 1; got[0] = x.value; const v = x.value; on({ curve: v.curve, picks: v.picks.slice().sort((a, b) => a.k - b.k), done: v.done, sure: v.sure }); if (v.done) return; }
  };
  const alone = () => { crew.forEach(w => w.terminate()); crew.length = 0; if (!dead) here(BUDGET).catch(fail); };
  try {
    for (let part = 0; part < parts; part++) {
      const w = new Worker(new URL('./reviewworker.js?v=my7sltfj', import.meta.url), { type: 'module' }); crew.push(w);
      w.onmessage = ({ data }) => { if (data.err) { if (!lost++) alone(); return; } got[data.part] = data; tell(); };
      w.onerror = () => { if (!lost++) alone(); };
      w.postMessage({ id, rec, seat, part, parts, budget: BUDGET });
    }
  } catch { if (!lost++) alone(); }
  return { more() { if (crew.length) { got.forEach(x => { if (x && !x.sure) x.done = false; }); crew.forEach((w, i) => { if (!got[i] || !got[i].sure) w.postMessage({ more: BUDGET }); }); } else here(0, BUDGET).catch(fail); }, stop() { dead = true; crew.forEach(w => w.terminate()); } };
}

/** The few lines under the final scores: worked out at once from the record. [[label, value]] */
export function quickStats(g, rec, { look, names, you, word }) {
  const W = reviewWords(look), t = story(g, rec), out = [], me = you >= 0 ? you : -1;
  if (t.scores && !t.team) {
    if (t.jump) out.push([W.st.haul, W.st.haulV(names[t.jump.seat], Math.round(t.jump.gain)), says(g, replay(g, rec), rec, t.jump.k, word)]);
    out.push([W.st.lead, String(t.changes)]);
    if (me >= 0) out.push([W.st.held, pc(t.held[me])]);
  }
  if (me >= 0 && t.think[me].moves > 2) out.push([W.st.think, W.st.sec(Math.round(t.think[me].median))], [W.st.long, W.st.sec(Math.round(t.think[me].longest))]);
  return out;
}
function says(g, states, rec, k, word) {
  const [seat, m] = rec.moves[k]; if (m === null) return '';
  try { const t = g.describe(states[k], seat, m) || ''; return word ? word(t) : t; } catch { return ''; }
}

let open = null;
export const closeReview = () => { if (open) open(); };

/** past: [accuracies of earlier reviews here]; onScore(accuracy) once your own game has been looked through. */
export async function openReview({ id, skin = '', english = false, name, seats, you, rec, link, past = [], onScore, toast, onClose }) {
  if (open) return;
  const look = english && skin === 'bangla' ? '' : skin, W = reviewWords(look), opener = document.activeElement;
  let shut = false; open = () => { shut = true; open = null; if (onClose) onClose(); };
  let g, V;
  try { [g, V] = await Promise.all([import(`./games/${id}/engine.js?v=my7sltfj`), import(`./games/${id}/view.js?v=my7sltfj`)]); } catch (e) { if (!shut) open(); throw e; }
  if (shut) return;
  let states, tale;
  try { states = replay(g, rec); tale = story(g, rec); } catch (e) { open(); toast(W.fail); return; }
  const N = rec.moves.length, n = seats.length, end = wins(g.ranking(states[N]), n), people = seats.map((s, i) => ({ ...s, i }));
  let seat = you >= 0 ? you : 0, res = { curve: [], picks: [] }, job = null, at = null, view = null, tab = 'chance', began = 0, scored = false, moved = false;
  const kept = new Map(); // seat -> what was found, so that going back to a player is free

  const box = document.createElement('div');
  box.className = 'pf-demo pf-review'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'pf-rv-h');
  box.innerHTML = `<div class="pf-demo-in"><div class="pf-demo-top"><h2 id="pf-rv-h">${esc(W.title(name))}</h2><button type="button" class="pf-btn" data-r="close">${W.close}</button></div>
    <div class="pf-demo-bar" aria-hidden="true"><i></i></div>
    <div class="pf-rv-body" tabindex="-1">
      <div class="pf-rv-who" role="group" aria-label="${W.whose}">${people.map(p => `<button type="button" class="pf-chip" data-seat="${p.i}">${esc(p.name)}${p.i === you ? ` (${W.you})` : ''}</button>`).join('')}</div>
      <div class="pf-rv-cols"><div class="pf-rv-left">
        <section class="pf-rv-sum"></section>
        <section class="pf-rv-graph"><div class="pf-rv-tabs" role="group"></div><div class="pf-rv-plot"></div><p class="pf-note">${W.chartHint}</p></section>
        <section class="pf-rv-stats"></section></div>
      <div class="pf-rv-right"><section class="pf-rv-moment" aria-live="polite"></section>
        <figure class="pf-rv-board"><figcaption>${W.boardAt}</figcaption><div class="pf-rv-stage" inert aria-hidden="true"><div class="pf-gamewrap"></div></div></figure></div></div>
      <details class="pf-rv-list"><summary>${W.table}</summary><div class="pf-sheet"></div></details>
      <details><summary>${W.how}</summary><p class="pf-note">${esc(W.howText)}</p></details>
      <div class="pf-row"><button type="button" class="pf-btn" data-r="share" hidden>${W.share}</button></div>
    </div></div>`;
  const q = s => box.querySelector(s);
  document.body.appendChild(box); document.documentElement.classList.add('pf-demo-on');

  /* ---- the board at a moment: the game's own view, looked at from that player's seat ---- */
  function board(k) {
    const el = q('.pf-rv-board .pf-gamewrap'), s = states[k], on = g.isOver(s) ? [] : actorsOf(g, s);
    try {
      if (view) view.destroy(); el.className = 'pf-gamewrap'; el.innerHTML = '';
      view = V.mount(el, { send() {}, command() {}, toast() {}, skin });
      view.update({ view: g.view(s, seat), ranking: null, hints: null, room: { game: id, skin, code: '', seats: people.map(p => ({ name: p.name, bot: !!p.bot, connected: true })), you: seat, status: 'playing', actors: on, actor: on.includes(seat) ? seat : on[0] ?? null, together: on.length > 1, min: n, max: n, last: null } });
      fit(); setTimeout(fit, 120);
    } catch (e) { console.error(e); q('.pf-rv-board').hidden = true; }
  }
  /** The whole board made small enough to be seen at once in the wide layout; on a phone it keeps its size. */
  function fit() {
    const el = q('.pf-rv-board .pf-gamewrap'), stage = q('.pf-rv-stage'); if (!el || shut) return;
    el.style.zoom = ''; const wide = stage.clientWidth, z = wide >= 420 && wide < 760 ? wide / 760 : 1;
    if (z < 1) el.style.zoom = z.toFixed(3);
  }
  const resized = () => { fit(); graph(); };
  const word = t => (view && view.word ? view.word(t) : t);
  const text = (base, m) => { try { return word(g.describe(states[base], seat, m) || ''); } catch { return ''; } };
  const isMe = () => seat === you, G = p => grade(p), keys = () => res.picks.filter(p => KEY.includes(G(p)));
  const chanceAt = k => { // between two worked-out points: a straight line
    const c = [...res.curve, { k: N, p: end }]; if (c.length < 2) return null;
    const j = c.findIndex(x => x.k >= k); if (j <= 0) return c[0].p; const a = c[j - 1], b = c[j], t = (k - a.k) / (b.k - a.k); return a.p.map((x, i) => x + (b.p[i] - x) * t);
  };

  /* ---- the graph: the chosen player's line strong, the others thin and named in the read-out ---- */
  const h = 210, L = 42, R = 10, T = 12, B = 24; let w = 640; const X = k => L + (w - L - R) * (k / N);
  let scaleY = null;
  function graph() {
    const pts = tab === 'points', box2 = q('.pf-rv-plot');
    q('.pf-rv-tabs').innerHTML = ['chance', ...(tale.scores && !tale.team ? ['points'] : [])].map(t => `<button type="button" class="pf-chip" data-tab="${t}" aria-pressed="${tab === t}">${t === 'chance' ? W.chart : W.points}</button>`).join('');
    w = Math.max(280, Math.round(box2.clientWidth) || 640); // drawn at its real size, so the lettering stays readable
    const rows = pts ? tale.scores.map((p, k) => ({ k, p })) : [...res.curve, { k: N, p: end }];
    if (!pts && res.curve.length < 2) { box2.innerHTML = `<div class="pf-rv-empty"></div>`; return; }
    const all = rows.flatMap(r => r.p), lo = pts ? Math.min(0, ...all) : 0, hi = pts ? Math.max(1, ...all) : 1, Y = v => T + (h - T - B) * (1 - (v - lo) / (hi - lo)); scaleY = Y;
    const line = i => rows.map((r, j) => `${j ? 'L' : 'M'}${X(r.k).toFixed(1)} ${Y(r.p[i]).toFixed(1)}`).join('');
    const step = pts ? [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find(s => (hi - lo) / s <= 5) || Math.ceil((hi - lo) / 4) : 0.25, ticks = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) ticks.push(v);
    const same = tale.team ? [] : people.map(p => p.i).filter(i => i !== seat);
    box2.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${pts ? W.points : W.chart}: ${esc(people[seat].name)}">
      ${ticks.map(v => `<line class="g" x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${pts ? v : pc(v)}</text>`).join('')}
      <text x="${L}" y="${h - 6}">${W.start}</text><text x="${w - R}" y="${h - 6}" text-anchor="end">${W.end}</text>
      ${same.map(i => `<path class="o" d="${line(i)}"/>`).join('')}
      <path class="a" d="${line(seat)}L${X(rows[rows.length - 1].k)} ${Y(lo)}L${X(rows[0].k)} ${Y(lo)}Z"/><path class="m" d="${line(seat)}"/>
      <line class="c" y1="${T}" y2="${h - B}" hidden/>
      ${pts ? '' : keys().map(p => { const c = chanceAt(p.k); return c ? `<circle class="d ${G(p)}" cx="${X(p.k).toFixed(1)}" cy="${Y(c[seat]).toFixed(1)}" r="6"/>` : ''; }).join('')}
      </svg><p class="pf-rv-read" aria-hidden="true"></p>`;
    cross(at ? at.k : null);
  }
  function cross(k) {
    const c = q('.pf-rv-plot .c'), read = q('.pf-rv-read'); if (!c) return;
    if (k === null) { c.setAttribute('hidden', ''); read.textContent = ''; return; }
    c.removeAttribute('hidden'); c.setAttribute('x1', X(k)); c.setAttribute('x2', X(k));
    const p = tab === 'points' ? tale.scores[k] : chanceAt(k); if (!p) return;
    const list = tale.team ? [people[seat]] : people.slice().sort((a, b) => (b.i === seat) - (a.i === seat) || p[b.i] - p[a.i]);
    read.innerHTML = `<b>${esc(W.move(Math.min(k + 1, N), N))}</b> ${list.map(x => `<span class="${x.i === seat ? 'on' : ''}">${esc(x.name)} ${tab === 'points' ? Math.round(p[x.i]) : pc(p[x.i])}</span>`).join('')}`;
  }
  const kAt = e => { const r = q('.pf-rv-plot svg').getBoundingClientRect(); return Math.max(0, Math.min(N, Math.round(((e.clientX - r.left) / r.width * w - L) / (w - L - R) * N))); };

  /* ---- the summary, one moment, and the story of the game ---- */
  function summary(done) {
    const acc = accuracy(res.picks), seen = res.picks.filter(p => G(p)).length, all = res.picks.length, count = Object.fromEntries(GRADES.map(x => [x, res.picks.filter(p => G(p) === x).length]));
    const prog = done ? 1 : Math.min(0.98, (performance.now() - began) / BUDGET);
    q('.pf-demo-bar i').style.width = `${Math.round(prog * 100)}%`;
    const status = !done ? W.thinking(Math.round(prog * 100)) : all && seen < all ? W.partly(seen, all) : W.checkedAll;
    q('.pf-rv-sum').innerHTML = `<div class="pf-rv-acc"><b>${acc === null ? '–' : `${acc}%`}</b><span>${done && !all ? W.accNone : W.accuracy}</span></div>
      <ul class="pf-rv-counts">${GRADES.map(x => `<li class="${count[x] ? '' : 'nil'}"><i class="${x}" aria-hidden="true">${MARK[x]}</i>${W.grades[x]} <b>${count[x]}</b></li>`).join('')}</ul>
      <p class="pf-note" role="status">${status}${done && !res.sure ? ` <button type="button" class="pf-linkbtn" data-r="more">${W.deeper}</button>` : ''}</p>${isMe() && past.length ? `<p class="pf-note">${esc(W.past(past.slice(-5).map(x => `${x}%`).join(', ')))}</p>` : ''}`;
    q('[data-r=share]').hidden = !(done && isMe() && acc !== null);
    if (done && isMe() && acc !== null && !scored) { scored = true; if (onScore) onScore(acc); }
  }
  function moment() {
    const el = q('.pf-rv-moment'); if (!at) { el.innerHTML = ''; return; }
    const now = res.picks.find(p => p.k === at.k) || at, x = G(now), list = res.picks, i = list.findIndex(p => p.k === at.k), later = keys().find(p => p.k > at.k) || keys()[0], c = chanceAt(at.k), bad = ['slip', 'mistake', 'blunder'].includes(x);
    const best = now.best && !now.top ? text(now.base, now.best) : '', gain = Math.round(now.points || 0);
    el.innerHTML = `<div class="pf-rv-mh"><span>${W.move(at.k + 1, N)}</span>${x ? `<strong class="pf-rv-badge ${x}"><i aria-hidden="true">${MARK[x]}</i>${W.grades[x]}</strong>` : ''}</div>
      <p class="pf-rv-did"><span>${isMe() ? W.youPlayed : esc(W.played(people[seat].name))}</span>${esc(text(now.base, rec.moves[at.k][1]) || '–')}</p>
      ${best && x && x !== 'best' ? `<p class="pf-rv-did better"><span>${bad || x === 'good' ? W.better : W.alsoGood}</span>${esc(best)}</p>` : ''}
      <p class="pf-rv-why">${x ? W.why[x] : W.unchecked}${bad && gain > 1 && !tale.roles ? ` ${W.more(gain)}` : ''}</p>
      <p class="pf-note">${bad && now.chance !== null ? W.chance(pc(now.chance), pc(now.bestChance)) : c ? W.now(pc(c[seat])) : ''}</p>
      <div class="pf-row"><button type="button" class="pf-btn" data-r="prev" ${i > 0 ? '' : 'disabled'}>‹ ${W.prev}</button><button type="button" class="pf-btn" data-r="next" ${i < list.length - 1 ? '' : 'disabled'}>${W.next} ›</button>${later ? `<button type="button" class="pf-btn primary" data-r="key">${W.key}</button>` : ''}</div>
      ${!later && res.done ? `<p class="pf-note">${W.noKey}</p>` : ''}`;
  }
  const go = (p, mine = true) => { if (!p) return; if (mine) moved = true; const fresh = !at || at.k !== p.k; at = p; if (fresh) board(p.base); moment(); cross(p.k); };
  function facts(done) {
    const out = [], S = W.st, t = tale.think[seat], full = [...res.curve, { k: N, p: end }];
    if (t.moves > 2 && !seats[seat].bot) out.push([S.think, S.sec(Math.round(t.median))], [S.long, S.sec(Math.round(t.longest))]);
    const badges = [];
    if (tale.scores && !tale.team) {
      if (tale.jump) out.unshift([S.haul, S.haulV(people[tale.jump.seat].name, Math.round(tale.jump.gain))]);
      out.unshift([S.lead, String(tale.changes)], [S.held, pc(tale.held[seat])]);
      if (tale.changes >= 6) badges.push(W.awards.nail); if (tale.held[seat] > 0.8 && end[seat]) badges.push(W.awards.wire);
    }
    if (done && res.curve.length > 2) {
      const p = res.curve.map(c => c.p[seat]), low = Math.min(...p), high = Math.max(...p); let turn = null;
      full.slice(1, -1).forEach((c, j) => { const d = c.p[seat] - full[j].p[seat]; if (!turn || Math.abs(d) > Math.abs(turn.d)) turn = { d, a: full[j], b: c }; });
      if (turn && Math.abs(turn.d) > 0.08) out.unshift([S.turn, S.turnV(W.move(turn.b.k + 1, N), pc(turn.a.p[seat]), pc(turn.b.p[seat]))]);
      out.push([S.low, pc(low)], [S.high, pc(high)]);
      if (res.picks.every(x => G(x))) { const lost = res.picks.reduce((a, x) => a + (['slip', 'mistake', 'blunder'].includes(G(x)) ? x.lost : 0), 0), luck = end[seat] - p[0] + lost; out.push([S.luck, Math.abs(luck) < 0.07 ? S.luckEven : luck > 0 ? S.luckUp(`+${Math.round(luck * 100)}%`) : S.luckDown(`${Math.round(-luck * 100)}%`)]); }
      if (end[seat] && low < 0.6 / n) badges.push(W.awards.comeback(pc(low))); if (!end[seat] && high > 0.7) badges.push(W.awards.heart(pc(high)));
      if (accuracy(res.picks) >= 95 && res.picks.length > 4 && !res.picks.some(z => ['mistake', 'blunder'].includes(G(z)))) badges.push(W.awards.sharp);
    }
    if (t.moves > 4 && !seats[seat].bot) { if (t.median < 4) badges.push(W.awards.quick); else if (t.median > 20) badges.push(W.awards.deep); }
    q('.pf-rv-stats').innerHTML = `<h3>${W.stats}</h3>${badges.length ? `<p class="pf-rv-badges">${badges.map(b => `<span>🏅 ${esc(b)}</span>`).join('')}</p>` : ''}<dl>${out.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
  }
  function table() {
    q('.pf-rv-list .pf-sheet').innerHTML = `<table><thead><tr><th scope="col">${W.tMove}</th><th scope="col">${W.tWhat}</th><th scope="col">${W.tBetter}</th><th scope="col">${W.tGrade}</th><th scope="col">${W.tLost}</th></tr></thead><tbody>${res.picks.map(p => { const x = G(p), bad = ['good', 'slip', 'mistake', 'blunder'].includes(x); return `<tr><td>${p.k + 1}</td><td>${esc(text(p.base, rec.moves[p.k][1]))}</td><td>${bad && p.best ? esc(text(p.base, p.best)) : '–'}</td><td>${x ? `${MARK[x]} ${W.grades[x]}` : '…'}</td><td>${bad ? pc(p.lost) : '–'}</td></tr>`; }).join('')}</tbody></table>`;
  }
  function show(r) {
    res = r; kept.set(seat, r);
    summary(r.done); graph();
    if (!moved) { const worst = keys().filter(p => G(p) !== 'great').sort((a, b) => b.lost - a.lost)[0]; go((r.done && worst) || at || r.picks[0], false); } else moment(); // until you choose a moment: the one that cost the most
    if (r.done) table(); facts(r.done);
  }
  function review(i) {
    if (job) job.stop(); job = null; seat = i; at = null; moved = false; scored = scored && i === you;
    box.querySelectorAll('[data-seat]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.seat === i)));
    board(0); began = performance.now(); res = { curve: [], picks: [] };
    const old = kept.get(i); if (old && old.done) { show({ ...old, sure: true }); return; }
    summary(false); graph(); moment(); facts(false);
    job = think({ g, id, rec, seat, on: show, fail: e => { console.error(e); close(); toast(W.fail); } });
  }

  const close = () => {
    shut = true; open = null; if (job) job.stop(); removeEventListener('resize', resized);
    document.removeEventListener('keydown', onKey, true); document.documentElement.classList.remove('pf-demo-on');
    if (view) view.destroy(); box.remove();
    if (opener && opener.focus && document.contains(opener)) opener.focus({ preventScroll: true });
    if (onClose) onClose();
  };
  open = close;
  const by = d => { const l = res.picks, i = l.findIndex(p => at && p.k === at.k); go(l[i + d]); };
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); by(e.key === 'ArrowLeft' ? -1 : 1); return; }
    if (e.key !== 'Tab') { e.stopPropagation(); return; } // (the board behind has keys of its own)
    const f = [...box.querySelectorAll('button:not([disabled]),summary')].filter(b => !b.closest('.pf-rv-stage') && b.getClientRects().length), i = f.indexOf(document.activeElement);
    e.preventDefault(); e.stopPropagation(); if (f.length) f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
  }
  document.addEventListener('keydown', onKey, true); addEventListener('resize', resized);
  box.addEventListener('pointermove', e => { if (e.target.closest('.pf-rv-plot svg')) cross(kAt(e)); });
  box.addEventListener('pointerout', e => { if (e.target.closest('.pf-rv-plot svg') && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.pf-rv-plot svg'))) cross(at ? at.k : null); });
  box.addEventListener('click', e => {
    if (e.target.closest('.pf-rv-plot svg')) { const k = kAt(e), near = l => l.slice().sort((a, b) => Math.abs(a.k - k) - Math.abs(b.k - k))[0], big = near(keys()); go(big && Math.abs(big.k - k) <= N * 0.025 ? big : near(res.picks)); return; }
    const b = e.target.closest('button'); if (!b || !box.contains(b)) return;
    if (b.dataset.seat) { if (+b.dataset.seat !== seat) review(+b.dataset.seat); return; }
    if (b.dataset.tab) { tab = b.dataset.tab; graph(); q(`[data-tab=${tab}]`).focus(); return; }
    const r = b.dataset.r;
    if (r === 'close') close();
    else if (r === 'prev' || r === 'next') { by(r === 'prev' ? -1 : 1); const f = q(`[data-r=${r}]:not([disabled])`); if (f) f.focus(); }
    else if (r === 'key') { go(keys().find(p => p.k > at.k) || keys()[0]); const f = q('[data-r=key]'); if (f) f.focus(); }
    else if (r === 'more' && job) { began = performance.now(); summary(false); job.more(); }
    else if (r === 'share') {
      const t = `${W.shareText(accuracy(res.picks), name)} ${link}`, copy = () => { try { navigator.clipboard.writeText(t).then(() => toast(W.copied), () => toast(t)); } catch { toast(t); } };
      if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share({ text: t }).catch(err => { if (!err || err.name !== 'AbortError') copy(); }); else copy();
    }
  });
  review(seat);
  q('[data-r=close]').focus({ preventScroll: true });
}
