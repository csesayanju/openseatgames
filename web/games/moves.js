// What every board shares for movement and for "it is your turn". A board says where its things stand and what each new
// line of its log looks like when it happens; this file notes where things stood before the redraw and works out which
// lines are new. The moving itself is in motion.js; the banner and the glow for your turn are in room.js.
import { still, fly, float, bump, scraps, jolt, lay } from './motion.js?v=my93iful';

/** mover(el, { you: () => seat, keep: [selectors to remember], show(entry, kit, before, after) }) → { before, after }
 *  kit: one(sel, n) an element now · was(sel, n) where one stood before the redraw · seat(i, sel) a player's line, or for
 *  you the part of the board `sel` · fly / float / bump / scraps / jolt / lay on this board · bit(html) something
 *  small to fly. */
export function mover(el, { you, keep = [], show, most = 8 }) {
  let boxes = {};
  const one = (sel, n = 0) => { const all = el.querySelectorAll(sel); return all[n < 0 ? all.length + n : n] || null; };
  const kit = {
    one, was: (sel, n = 0) => { const all = boxes[sel] || []; return all[n < 0 ? all.length + n : n] || null; },
    seat: (i, mine) => (i === you() && mine && one(mine)) || one(`[data-seat="${i}"] :is([class$="-pln"],[class*="-tok"])`) || one(`[data-seat="${i}"]`),
    fly: (from, to, html, o) => fly(el, from, to, html, o),
    float: (from, text, o) => float(el, from, text, o),
    bit: (html, n = '') => `<span class="pf-bit">${html}${n}</span>`, // an icon on a small chip, so it shows on any board
    scraps: (from, cols, o) => scraps(el, from, cols, o), jolt, lay,
    bump, you,
  };
  return {
    before() { boxes = {}; if (!still()) for (const s of keep) boxes[s] = [...el.querySelectorAll(s)].map(x => x.getBoundingClientRect()); },
    after(a, b) {
      if (still() || !a || !b || !a.log || !b.log) return;
      const last = a.log[0] ? a.log[0].seq || 0 : 0, news = b.log.filter(e => e.seq > last).reverse();
      if (news.length && news.length <= most) news.forEach((e, n) => show(e, kit, a, b, n)); // more than that: you were away, so just show where things stand
    },
  };
}

/** The turn moment for a board: null while it isn't your turn. `word` puts the banner in the table's look. */
export const turnOf = (on, id, text, el, word) => (on ? { id: String(id), text: text && word ? word(text) : text, el } : null);
