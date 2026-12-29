// "What happened": what the others did since your last move, played again on the real board, one move at a time, with the
// news line of each and the parts of the board it changed lit up. Nothing is asked of the server: room.js keeps the
// tables it was sent (`tape()` below), so a replay can only show what you were allowed to see then.
//
//   const t = tape();  t.keep(m, changed)   every table, as it comes · t.steps() how many moves there are to show
//   playBack({ from, steps, id, skin, name, look, onClose })
import { phoneBoard } from './phone.js?v=my8of0dn';
const WORDS = {
  '': { title: 'What happened', close: 'Close', pause: 'Pause', go: 'Play', next: 'Next', of: (a, b) => `Move ${a} of ${b}`, back: 'Back to the game', again: 'Watch again' },
  desi: { title: 'Kya hua?', close: 'Band karo', pause: 'Roko', go: 'Chalao', next: 'Aage', of: (a, b) => `${b} mein se chaal ${a}`, back: 'Game par wapas', again: 'Phir se dekho' },
  bangla: { title: 'কী হলো?', close: 'বন্ধ করো', pause: 'থামাও', go: 'চালাও', next: 'এগোও', of: (a, b) => `${bn(b)} চালের ${bn(a)}`, back: 'খেলায় ফেরো', again: 'আবার দেখো' },
};
function bn(n) { return String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]); }
const MOST = 40;
const newest = m => (m && m.view && m.view.log && m.view.log[0] && m.view.log[0].seq) || 0;

/** The moves of the others since your last one. They stay to be seen again until somebody else moves after you did. */
export function tape() {
  let base = null, steps = [], mine = null, last = null;
  // your pick was the last one in, so the round was settled in the same step: that is news. (Your own offer or building is not.)
  const settled = (was, m) => was.room.together && !m.view.oneByOne && !m.view.offer && (was.room.actors || []).length === 1 && (m.room.actors || []).length !== 1;
  const clear = m => { base = m; steps = []; mine = null; };
  return {
    keep(m) {
      const r = m.room, L = r.last, was = last; last = m;
      if (r.status !== 'playing' || r.you < 0 || !was || was.room.status !== 'playing' || newest(m) < newest(was)) { clear(m); return; } // a new game, a move taken back
      if (!L || (was.room.last && L.n === was.room.last.n)) { if (!steps.length && !mine) base = m; return; }
      const news = newest(m) > newest(was);
      if (L.undo) { clear(m); return; }
      const mineToo = L.seat === r.you;
      if (mineToo && !(news && settled(was, m))) { mine = m; return; }
      if (!news) return; // a secret pick: nothing to see yet
      if (mine || mineToo) { base = mineToo ? was : mine; steps = []; mine = null; }
      steps.push(m); while (steps.length > MOST) base = steps.shift();
    },
    steps: () => steps.length,
    get: () => ({ from: base, steps: steps.slice() }),
    clear: () => { clear(null); last = null; },
  };
}

/* ---- what a move changed: the smallest parts of the board that differ, in the panes that were drawn again */
const QUIET = /^(log|overlay|status|act|riveract|markethint|live|zoom|bid|supply)$/;
const DULL = /(label|hint)$/;
const own = n => [...n.childNodes].filter(x => x.nodeType === 3).map(x => x.nodeValue).join(' ').replace(/\s+/g, ' ').trim();
const LOOKS = ['d', 'fill', 'stroke', 'transform', 'href', 'points', 'cx', 'cy', 'x', 'y', 'src'];
function differ(a, b, say, out) {
  if (a.isEqualNode(b) || (b.dataset && QUIET.test(b.dataset.r || ''))) return;
  const A = [...a.children], B = [...b.children], svg = b instanceof SVGElement;
  if (a.tagName !== b.tagName || say(own(a)) !== say(own(b)) || LOOKS.some(k => a.getAttribute(k) !== b.getAttribute(k)) || (svg && a.getAttribute('class') !== b.getAttribute('class'))
    || (!svg && a.style.cssText !== b.style.cssText)) { out.push(b); return; }
  if (A.length === B.length) { B.forEach((x, i) => differ(A[i], x, say, out)); return; }
  const left = A.map(x => x.outerHTML), fresh = B.filter(x => { const i = left.indexOf(x.outerHTML); if (i >= 0) left.splice(i, 1); return i < 0; });
  if (fresh.length && fresh.length <= Math.max(2, Math.abs(B.length - A.length))) out.push(...fresh); else out.push(b);
}

/** How many lines at the top of the news are new (newest first; the same line can come twice). */
export function fresh(old, now) {
  for (let k = 0; k < now.length; k++) if (now.length - k <= old.length && now.slice(k).every((t, i) => t === old[i])) return k;
  return now.length;
}

let shut = null;
export const closeReplay = () => { if (shut) shut(); };

export function playBack({ from, steps, id, skin = '', look = '', mount, onClose }) {
  if (shut || !steps.length) return;
  const W = WORDS[look] || WORDS[''], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, opener = document.activeElement;
  const box = document.createElement('div');
  box.className = 'pf-demo pf-replay'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'pf-replay-h');
  box.innerHTML = `<div class="pf-demo-in"><div class="pf-demo-top"><h2 id="pf-replay-h">${W.title}</h2><button type="button" class="pf-btn" data-d="close">${W.close}</button></div>
    <div class="pf-demo-bar" aria-hidden="true"><i></i></div>
    <div class="pf-demo-stage" inert aria-hidden="true"><div class="pf-gamewrap"></div></div>
    <div class="pf-demo-say"><div class="pf-replay-t" aria-live="polite"></div><div class="pf-demo-ctl"><span class="pf-demo-n"></span><button type="button" class="pf-btn" data-d="pause">${W.pause}</button><button type="button" class="pf-btn primary" data-d="next">${W.next}</button><button type="button" class="pf-btn" data-d="again" hidden>${W.again}</button><button type="button" class="pf-btn primary" data-d="back" hidden>${W.back}</button></div></div></div>`;
  const q = s => box.querySelector(s), stage = q('.pf-demo-stage'), el = q('.pf-gamewrap');
  document.body.appendChild(box); document.documentElement.classList.add('pf-demo-on');

  let run = 0, paused = false, hurry = null, view = null, phone = null;
  const wait = (ms, mine) => new Promise(done => {
    let left = ms, last = performance.now();
    const over = () => { clearInterval(t); if (hurry === over) hurry = null; done(); };
    const t = setInterval(() => { const now = performance.now(); if (!paused) left -= now - last; last = now; if (left <= 0 || mine !== run) over(); }, 40);
    hurry = over;
  });
  const say = t => (view && view.word ? view.word(t) : t), rect = x => x.getBoundingClientRect();
  const panes = () => [...el.querySelectorAll('[data-r]')].filter(p => !QUIET.test(p.dataset.r) && !p.parentNode.closest('[data-r]'));
  const lines = () => [...el.querySelectorAll('[data-r="log"]>*')];
  const text = li => { const c = li.cloneNode(true), w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeValue = say(n.nodeValue); c.className = ''; return c.innerHTML; };
  function bring(list) {
    const s = rect(stage), r = list.map(rect).filter(x => x.height); if (!r.length) return false;
    let top = Math.min(...r.map(x => x.top)), end = Math.max(...r.map(x => x.bottom));
    if (end - top > s.height - 24) { top = r[0].top; end = r[0].bottom; } // too far apart: the first of them
    if (top >= s.top + 8 && end <= s.bottom - 8) return false;
    stage.scrollBy({ top: end - top > s.height ? top - s.top - 8 : (top + end) / 2 - (s.top + s.bottom) / 2, behavior: calm ? 'auto' : 'smooth' });
    return true;
  }
  /** Draw this move, see what it changed, go back, bring that part into view, and only then let it happen. */
  function look2(before, m) {
    const old = panes().map(p => [p, p.cloneNode(true)]), news = lines().map(text);
    view.update(m);
    const out = []; for (const [p, c] of old) if (el.contains(p)) differ(c, p, say, out);
    const now = lines().map(text), said = now.slice(0, fresh(news, now)).slice(0, 4).reverse();
    const main = out.filter(x => !DULL.test(cls(x))), all = main.length ? main : out;
    if (phone) phone.best(all); // the tab where most is to be seen
    const at = all.filter(x => rect(x).height).slice(0, 10).map(x => path(x));
    el.querySelectorAll('.pf-fly').forEach(x => x.remove()); view.update(before);
    return { at, said };
  }
  const cls = x => String(x.className.baseVal ?? x.className).split(' ')[0];
  const path = x => { const p = []; for (; x !== el; x = x.parentNode) p.unshift([...x.parentNode.children].indexOf(x)); return p; };
  const back = p => p.reduce((x, i) => x && x.children[i], el);

  async function play() {
    const mine = ++run, dead = () => mine !== run; paused = false;
    const ctl = (k, on) => { q(`[data-d=${k}]`).hidden = !on; };
    ctl('pause', true); ctl('next', true); ctl('again', false); ctl('back', false); q('[data-d=pause]').textContent = W.pause; q('[data-d=next]').focus({ preventScroll: true });
    if (view) view.destroy(); if (phone) phone.destroy(); el.className = 'pf-gamewrap'; stage.scrollTop = 0;
    view = mount(el, { send() {}, command() {}, toast() {}, skin }); phone = phoneBoard(el, id, look, null, stage);
    let before = from; view.update(before); if (phone) phone.update(); box.style.setProperty('--say', `${q('.pf-demo-say').offsetHeight}px`);
    await wait(250, mine); if (dead()) return;
    for (let i = 0; i < steps.length; i++) {
      const m = steps[i], { at, said } = look2(before, m), t = q('.pf-replay-t');
      q('.pf-demo-bar i').style.width = `${Math.round((i + 1) / steps.length * 100)}%`; q('.pf-demo-n').textContent = W.of(i + 1, steps.length);
      t.innerHTML = said.map(x => `<p>${x}</p>`).join('');
      if (bring(at.map(back).filter(Boolean))) { await wait(calm ? 50 : 450, mine); if (dead()) return; }
      view.update(m); if (phone) phone.update(); before = m;
      for (const x of at.map(back)) if (x && x.animate) x.animate([{ filter: 'none' }, { filter: 'drop-shadow(0 0 5px #FFD43B) drop-shadow(0 0 2px #FFD43B) brightness(1.2)', offset: 0.25 }, { filter: 'drop-shadow(0 0 5px #FFD43B) drop-shadow(0 0 2px #FFD43B) brightness(1.2)', offset: 0.7 }, { filter: 'none' }], { duration: 1700 });
      if (i === steps.length - 1) break;
      await wait(Math.min(5200, 1400 + t.textContent.length * 28), mine); if (dead()) return;
    }
    ctl('pause', false); ctl('next', false); ctl('again', true); ctl('back', true); q('[data-d=back]').focus({ preventScroll: true });
  }
  const close = () => {
    run++; shut = null;
    document.removeEventListener('keydown', onKey, true); document.documentElement.classList.remove('pf-demo-on');
    if (phone) phone.destroy(); if (view) view.destroy(); box.remove();
    if (opener && opener.focus && document.contains(opener)) opener.focus({ preventScroll: true });
    if (onClose) onClose();
  };
  shut = close;
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...box.querySelectorAll('button')].filter(b => !b.closest('.pf-demo-stage') && b.getClientRects().length), i = f.indexOf(document.activeElement);
    e.preventDefault(); e.stopPropagation(); if (f.length) f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
  }
  const go = () => play().catch(err => { console.error(err); if (shut === close) close(); });
  box.addEventListener('click', e => {
    const b = e.target.closest('button[data-d]'); if (!b) return;
    switch (b.dataset.d) {
      case 'close': case 'back': close(); break;
      case 'again': go(); break;
      case 'next': if (paused) { paused = false; q('[data-d=pause]').textContent = W.pause; } if (hurry) hurry(); break;
      case 'pause': paused = !paused; b.textContent = paused ? W.go : W.pause;
    }
  });
  document.addEventListener('keydown', onKey, true);
  go();
}
