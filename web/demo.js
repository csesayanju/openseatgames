// "Watch a round": the game plays itself for about forty seconds on its real board, with a moving finger and one line of
// text a step, instead of a page of rules. Nothing is recorded: games/<id>/demo.js sets up a table and says what is
// tapped, the game's own engine makes the moves and its own view draws them. So it comes in all three looks, weighs
// next to nothing and can't go out of date. Nothing here talks to the game server.
//
//   playDemo({ id, skin, name, english, onClose, onRules, onPlay })   english: the Bangla look with English words
//
// A script is `script(look) -> { seats, state, steps }`. A step: { say (text, or a function of the state), look (what to
// bring into view), mark (what lights up), taps (what the finger taps, one after another), see (brought into view after
// the taps), sends (the moves those taps make, for tests/demo.test.mjs), then(s, kit) (moves by the others), rest (ms) }.
const WORDS = {
  '': { kicker: n => `${n}: watch a round`, skip: 'Skip', pause: 'Pause', go: 'Play', next: 'Next', of: (a, b) => `Step ${a} of ${b} · you are Mira`, endH: 'That is the game', end: 'Your turn to try it.', play: "Let's play", again: 'Watch again', rules: 'See the rules', you: 'Mira' },
  desi: { kicker: n => `${n}: ek round dekho`, skip: 'Chhodo', pause: 'Roko', go: 'Chalao', next: 'Aage', of: (a, b) => `${b} mein se ${a} · tum ho Mira`, endH: 'Bas, yahi hai game', end: 'Ab tumhari baari.', play: 'Chalo, khelte hain!', again: 'Phir se dekho', rules: 'Rules dekho', you: 'Mira' },
  bangla: { kicker: n => `${n}: এক রাউন্ড দেখো`, skip: 'থাক', pause: 'থামাও', go: 'চালাও', next: 'এগোও', of: (a, b) => `${b} ধাপের ${a} · তুমি মীরা`, endH: 'ব্যস, এই হল খেলা', end: 'এবার তোমার পালা।', play: 'চলো খেলি', again: 'আবার দেখো', rules: 'নিয়ম দেখো', you: 'মীরা' },
};
import { NAMES } from './games/demokit.js?v=my8gvhfn';
const HAND = '<svg viewBox="0 0 48 56" width="48" height="56"><path d="M17 5a5 5 0 0 1 10 0v18l1-1a5 5 0 0 1 8 2 5 5 0 0 1 8 4v11c0 9-6 15-14 15h-3c-5 0-8-2-11-6L4 34c-3-5 3-9 7-6l6 6z" fill="#fff" stroke="#14110A" stroke-width="2.5" stroke-linejoin="round"/></svg>';

let open = null;
export const closeDemo = () => { if (open) open(); };

export async function playDemo({ id, skin = '', name = '', english = false, onClose, onRules, onPlay }) {
  if (open) return;
  let shut = false; open = () => { shut = true; open = null; if (onClose) onClose(); };
  const look = english && skin === 'bangla' ? '' : skin, W = WORDS[look] || WORDS[''];
  let D, V, E;
  try {
    [D, V, E] = await Promise.all([import(`./games/${id}/demo.js?v=my8gvhfn`), import(`./games/${id}/view.js?v=my8gvhfn`), import(`./games/${id}/engine.js?v=my8gvhfn`)]);
    if (!document.querySelector(`link[data-game="${id}"]`)) await new Promise(done => {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL(`./games/${id}/${id}.css?v=my8gvhfn`, import.meta.url).href;
      l.dataset.game = id; l.onload = l.onerror = done; document.head.appendChild(l);
    });
  } catch (e) { open = null; throw e; }
  if (shut) return;

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, opener = document.activeElement;
  const box = document.createElement('div');
  box.className = 'pf-demo'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'pf-demo-h');
  box.innerHTML = `<div class="pf-demo-in"><div class="pf-demo-top"><h2 id="pf-demo-h"></h2><button type="button" class="pf-btn" data-d="skip">${W.skip}</button></div>
    <div class="pf-demo-bar" aria-hidden="true"><i></i></div>
    <div class="pf-demo-stage" inert aria-hidden="true"><div class="pf-gamewrap"></div></div>
    <div class="pf-demo-say"><p aria-live="polite"></p><div class="pf-demo-ctl"><span class="pf-demo-n"></span><button type="button" class="pf-btn" data-d="pause">${W.pause}</button><button type="button" class="pf-btn primary" data-d="next">${W.next}</button></div></div>
    <div class="pf-demo-end" hidden><h3>${W.endH}</h3><p>${W.end}</p><button type="button" class="pf-btn primary" data-d="play">${W.play}</button><div class="pf-row"><button type="button" class="pf-btn" data-d="again">${W.again}</button><button type="button" class="pf-btn" data-d="rules">${W.rules}</button></div></div>
    </div><span class="pf-demo-hand" aria-hidden="true" hidden>${HAND}</span>`;
  const q = s => box.querySelector(s), stage = q('.pf-demo-stage'), hand = q('.pf-demo-hand'), words = q('.pf-demo-say p');
  q('#pf-demo-h').textContent = W.kicker(name);
  document.body.appendChild(box); document.documentElement.classList.add('pf-demo-on');

  /* time: one wait at a time; Next ends it, Pause stops the clock */
  let run = 0, paused = false, hurry = null;
  const wait = (ms, mine, step = false) => new Promise(done => {
    let left = ms, last = performance.now();
    const over = () => { clearInterval(t); if (hurry === over) hurry = null; done(); };
    const t = setInterval(() => { const now = performance.now(); if (!paused && !(calm && step)) left -= now - last; last = now; if (left <= 0 || mine !== run) over(); }, 40);
    hurry = over;
  });

  let view = null;
  const rect = el => el && el.getBoundingClientRect();
  const find = sel => (sel ? stage.querySelector(sel) : null);
  /** Scroll the board inside the stage so this part is in the middle (or its top, when it is taller than the stage). */
  function bring(el) {
    if (!el) return;
    const r = rect(el), s = rect(stage), y = r.height > s.height ? r.top - s.top - 6 : r.top - s.top - (s.height - r.height) / 2;
    if (r.top < s.top || r.bottom > s.bottom || r.height > s.height) stage.scrollBy({ top: y, behavior: calm ? 'auto' : 'smooth' });
  }
  function point(el) {
    const r = rect(el); if (!r) return;
    if (hand.hidden) { const s = rect(stage); hand.classList.remove('tap'); hand.style.transition = 'none'; hand.style.transform = `translate(${s.left + s.width / 2}px,${s.bottom - 30}px)`; hand.hidden = false; void hand.offsetWidth; hand.style.transition = ''; }
    hand.style.transform = `translate(${r.left + r.width / 2 - 20}px,${r.top + r.height / 2 - 2}px)`;
  }

  async function play() {
    const mine = ++run, dead = () => mine !== run;
    paused = false; q('[data-d=pause]').textContent = W.pause; q('[data-d=pause]').hidden = calm;
    q('.pf-demo-say').hidden = false; q('.pf-demo-end').hidden = true; hand.hidden = true; stage.classList.remove('done');
    if (view) view.destroy();
    const el = q('.pf-gamewrap'), sc = D.script(look), s = sc.state;
    // you have a name here, because the boards' news is written about people by name
    const seats = [W.you, ...NAMES[look]].slice(0, s.players ? s.players.length : s.n).map((n, i) => ({ name: n, bot: false, connected: true, i }));
    const draw = () => {
      const on = E.actors ? E.actors(s) : [E.actor(s)];
      if (view) view.update({ view: E.view(s, 0), room: { game: id, skin, seats, you: 0, status: 'playing', actors: on, actor: on[0] ?? null, together: !!sc.together } });
      el.classList.toggle('pf-mine', on.includes(0));
    };
    const move = (seat, m) => { const err = E.applyMove(s, seat, m); if (err) throw new Error(`demo ${id}: ${err}`); draw(); };
    el.className = 'pf-gamewrap'; view = V.mount(el, { send: m => { if (!dead()) move(0, m); }, command() {}, toast() {}, skin });
    stage.scrollTop = 0; draw(); box.style.setProperty('--say', `${q('.pf-demo-say').offsetHeight}px`); // a board's pop-up sits above the text
    const kit = { move, wait: ms => wait(ms, mine), dead };
    for (let i = 0; i < sc.steps.length; i++) {
      const st = sc.steps[i], text = typeof st.say === 'function' ? st.say(s) : st.say;
      q('.pf-demo-bar i').style.width = `${Math.round((i + 1) / sc.steps.length * 100)}%`;
      q('.pf-demo-n').textContent = W.of(i + 1, sc.steps.length);
      words.textContent = text; hand.hidden = true;
      bring(find(st.look));
      if (st.mark && !calm) stage.querySelectorAll(st.mark).forEach(x => x.animate([{ filter: 'none' }, { filter: 'drop-shadow(0 0 5px #FFD43B) drop-shadow(0 0 2px #FFD43B) brightness(1.25)' }, { filter: 'none' }], { duration: 900, delay: 350, iterations: 3 }));
      await wait((st.taps ? 700 : 1200) + text.length * (st.taps ? 18 : 30), mine, !st.taps); if (dead()) return;
      for (const sel of st.taps || []) {
        const t = typeof sel === 'function' ? stage.querySelector(sel(s)) : find(sel); if (!t) throw new Error(`demo ${id}: nothing to tap (${sel})`);
        bring(t); await wait(calm ? 60 : 380, mine);
        for (let k = 0, y = null; k < 14 && !dead() && y !== (y = rect(t).top); k++) await new Promise(ok => setTimeout(ok, 70)); // the hand waits for the scrolling to stop
        if (dead()) return;
        point(t); await wait(calm ? 60 : 620, mine); if (dead()) return;
        hand.classList.remove('tap'); void hand.offsetWidth; hand.classList.add('tap');
        await wait(180, mine); if (dead()) return;
        t.dispatchEvent(new MouseEvent('click', { bubbles: true })); await wait(360, mine); if (dead()) return;
      }
      hand.hidden = true;
      if (st.see) bring(find(st.see));
      if (st.then) { await st.then(s, kit); if (dead()) return; }
      await wait(st.rest || 500, mine, !!st.taps); if (dead()) return;
    }
    hand.hidden = true; stage.classList.add('done');
    q('.pf-demo-say').hidden = true; q('.pf-demo-end').hidden = false; q('[data-d=play]').focus({ preventScroll: true });
  }

  const close = () => {
    run++; open = null;
    document.removeEventListener('keydown', onKey, true); document.documentElement.classList.remove('pf-demo-on');
    if (view) view.destroy(); box.remove();
    if (opener && opener.focus && document.contains(opener)) opener.focus({ preventScroll: true });
    if (onClose) onClose();
  };
  open = close;
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...box.querySelectorAll('button')].filter(b => !b.closest('.pf-demo-stage') && b.getClientRects().length), i = f.indexOf(document.activeElement);
    e.preventDefault(); e.stopPropagation(); if (f.length) f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
  }
  const go = () => play().catch(err => { console.error(err); if (open === close) { close(); if (onRules) onRules(); } }); // a script that no longer fits the game: the written guide instead
  box.addEventListener('click', e => {
    const b = e.target.closest('button[data-d]'); if (!b) return;
    switch (b.dataset.d) {
      case 'skip': close(); break;
      case 'play': close(); if (onPlay) onPlay(); break;
      case 'rules': close(); if (onRules) onRules(); break;
      case 'again': go(); q('[data-d=next]').focus(); break;
      case 'next': if (paused) { paused = false; q('[data-d=pause]').textContent = W.pause; } if (hurry) hurry(); break;
      case 'pause': paused = !paused; b.textContent = paused ? W.go : W.pause;
    }
  });
  document.addEventListener('keydown', onKey, true);
  q('[data-d=next]').focus({ preventScroll: true });
  go();
}
