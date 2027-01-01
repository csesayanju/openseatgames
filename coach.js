// Learning a game: the short guide (one card: the goal, your turn, how it ends) and the coach, who sits above the board
// in a real game against an easy bot and explains one thing at a time, just when it comes up. The words are the game's
// own How to play slides (games/<id>/howto.js), so all three looks have them and nothing is written twice.
import { CARD, LESSON, kindOf } from './games/learn.js?v=mycvrs1n';

export const WORDS = {
  '': { h: n => `${n} in 30 seconds`, goal: 'Goal', turn: 'Your turn', end: 'The end', teach: 'Teach me as I play', play: "Let's play", watch: '▶ Watch a round', pics: 'In pictures', book: 'Full rulebook',
    coach: (a, b) => `Coach · ${a} of ${b}`, show: 'Show me where', stop: 'No more coaching', tryIt: 'Good moves right now', doneH: "That's the basics", done: 'From here the coach only suggests moves.', overH: n => `That was your first game of ${n}`, over: 'Play again without the coach, or bring some friends.', learn: 'Learn by playing', learnSub: 'First time? A short game against an easy bot, with a coach.' },
  desi: { h: n => `${n}, 30 second mein`, goal: 'Jeetna kaise', turn: 'Tumhari baari', end: 'Kab khatam', teach: 'Khelte-khelte sikhao', play: 'Chalo, khelte hain!', watch: '▶ Ek round dekho', pics: 'Tasveeron mein', book: 'Poori rulebook',
    coach: (a, b) => `Ustaad ji · ${a}/${b}`, show: 'Kahan hai, dikhao', stop: 'Bas, ab khud khelna hai', tryIt: 'Abhi ki achhi chaalein', doneH: 'Basics ho gaye', done: 'Ab ustaad ji sirf chaalein sujhayenge.', overH: n => `${n} ka pehla game poora`, over: 'Ab bina ustaad ji ke khelo, ya doston ko bulao.', learn: 'Khelte-khelte seekho', learnSub: 'Pehli baar? Aasaan bot ke saath ek chhota game, ustaad ji saath mein.' },
  bangla: { h: n => `30 সেকেন্ডে ${n}`, goal: 'জেতার উপায়', turn: 'তোমার দান', end: 'শেষ কখন', teach: 'খেলতে খেলতে শেখাও', play: 'চলো খেলি', watch: '▶ এক রাউন্ড দেখো', pics: 'ছবিতে দেখো', book: 'পুরো নিয়মকানুন',
    coach: (a, b) => `মাস্টারমশাই · ${a}/${b}`, show: 'কোথায়, দেখাও', stop: 'থাক, নিজেই খেলব', tryIt: 'এখনকার ভালো চাল', doneH: 'মোটামুটি শিখে গেলে', done: 'এবার থেকে মাস্টারমশাই শুধু চাল বাতলাবেন।', overH: n => `${n}: প্রথম খেলা শেষ`, over: 'এবার মাস্টারমশাই ছাড়াই খেলো, নয়তো বন্ধুদের ডাকো।', learn: 'খেলতে খেলতে শেখো', learnSub: 'প্রথমবার? সহজ বটের সঙ্গে একটা ছোট খেলা, পাশে মাস্টারমশাই।' },
};
export const wordsIn = look => WORDS[look] || WORDS[''];
/** The three lines of a game's short guide, as HTML. */
export function cardHTML(id, look) {
  const W = wordsIn(look), c = CARD[id][look] || CARD[id][''];
  return `<dl class="pf-guide">${[W.goal, W.turn, W.end].map((h, i) => `<div><dt>${h}</dt><dd>${c[i]}</dd></div>`).join('')}</dl>`;
}

/** Show the short guide. buttons: [{ key, primary }]; done(key) runs once, with '' when it is closed some other way. */
export function shortGuide({ id, look, name, teach, done }) {
  if (document.getElementById('pf-guide')) return;
  const W = wordsIn(look), box = document.createElement('div'), back = document.activeElement;
  const b = (k, main) => `<button type="button" class="pf-btn${main ? ' primary' : ''}" data-g="${k}">${W[k]}</button>`;
  box.id = 'pf-guide'; box.className = 'pf-ask';
  box.innerHTML = `<div class="pf-ask-card pf-guide-card" role="dialog" aria-modal="true" aria-labelledby="pf-guide-h"><h2 id="pf-guide-h"></h2>${cardHTML(id, look)}
    <div class="pf-guide-go">${teach ? b('teach', true) + b('play') : b('play', true)}</div>
    <div class="pf-guide-more">${b('watch')}${b('pics')}<a class="pf-btn" target="_blank" rel="noopener" href="rules/?game=${id}${look ? `&look=${look}` : ''}">${W.book}</a></div></div>`;
  box.querySelector('h2').textContent = W.h(name);
  const close = key => { box.remove(); document.removeEventListener('keydown', onKey, true); if (back && document.contains(back)) back.focus({ preventScroll: true }); done(key); };
  const onKey = e => {
    if (e.key === 'Escape') { e.preventDefault(); close(''); }
    if (e.key !== 'Tab') return;
    const f = [...box.querySelectorAll('button,a')], i = f.indexOf(document.activeElement);
    e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
  };
  box.addEventListener('click', e => { const t = e.target.closest('[data-g]'); if (t) close(t.dataset.g); });
  document.addEventListener('keydown', onKey, true);
  document.body.appendChild(box); box.querySelector('.primary').focus({ preventScroll: true });
}
export const closeGuide = () => { const g = document.getElementById('pf-guide'); if (g) g.remove(); };

/** What to teach now. seen: the slides taught so far. hints: the bot's advice, best first. Returns a slide number or -1.
 *  A lesson about a move comes when that move is advised; the others (`general`) only at the start of a turn. */
export function nextLesson(id, count, seen, hints, view, general = true) {
  const L = LESSON[id], own = new Set(Object.values(L));
  for (const h of hints) { const n = L[kindOf(id, h.move, view)]; if (n !== undefined && !seen.includes(n)) return n; }
  if (!general) return -1;
  const left = Array.from({ length: count - 1 }, (_, k) => k + 1).filter(n => !seen.includes(n)), free = left.filter(n => !own.has(n));
  return free.length ? free[0] : left.length ? left[0] : -1; // a move the bot never advises (a trade, a loan) is still taught, last
}

/** The coach of one table. slides: the game's How to play in the table's look. What was taught survives a reload. */
export function makeCoach({ id, code, look, name, slides }) {
  const W = wordsIn(look), KEY = 'osg-taught';
  let seen = [], now = -1, answered = true, fresh = true, some = 0; // fresh: a new turn, nothing taught in it yet; some: lessons this turn
  try { const o = JSON.parse(sessionStorage.getItem(KEY)); if (o && o.code === code && o.id === id) { seen = o.seen; now = o.now; answered = false; } } catch { /* nothing kept */ }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ code, id, seen, now })); } catch { /* private mode */ } };
  return {
    words: W,
    /** You played: the next advice may teach something new. */
    moved() { answered = true; },
    /** The others are playing: what comes next is a new turn. */
    rest() { fresh = true; some = 0; },
    html(hints, view, over, together) { // together: everyone plays at once, so every move is a turn
      if (over) return `<h2>${W.overH(name)}</h2><p class="pf-coach-text">${W.over}</p>`;
      if (answered && hints.length) {
        if (together) some = 0;
        const n = some < 3 ? nextLesson(id, slides.length, seen, hints, view, fresh || together) : -1;
        if (n > 0) { some++; now = n; seen.push(n); } else if (seen.length >= slides.length - 1) now = -1; // else the last lesson stays up
        answered = fresh = false; save();
      }
      const s = slides[now], head = s ? `<h2>${W.coach(seen.length, slides.length - 1)}</h2><b class="pf-coach-t">${s.title}</b><p class="pf-coach-text">${s.text}</p>`
        : `<h2>${W.coach(seen.length, slides.length - 1)}</h2>${seen.length >= slides.length - 1 ? `<b class="pf-coach-t">${W.doneH}</b><p class="pf-coach-text">${W.done}</p>` : ''}`;
      return `${head}<div class="pf-coach-row">${s && s.sel ? `<button type="button" class="pf-linkbtn" data-coach="show">${W.show}</button>` : ''}<button type="button" class="pf-linkbtn" data-coach="stop">${W.stop}</button></div>`;
    },
    /** Light up the part of the board the lesson is about. */
    show(open) { // open: brings its tab up on a phone
      const s = slides[now]; let el = s && s.sel ? document.querySelector(s.sel) : null; if (!el) return false;
      if (s.up) el = el.closest(s.up) || el;
      if (open) open(el);
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
      el.classList.add('pf-lit'); setTimeout(() => el.classList.remove('pf-lit'), 3500);
      return true;
    },
  };
}
