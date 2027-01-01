// Learning a game (web/games/learn.js, web/coach.js): every game has a short guide in all three looks, every kind of
// move the coach can be asked about has a lesson, and one guided game teaches most of the slides in a sensible order.
import assert from 'node:assert/strict';
import { CARD, LESSON, kindOf } from '../web/games/learn.js';
import { nextLesson } from '../web/coach.js';
import { DEMOS } from '../web/games/demos.js';

const NONE = { deedham: ['stroll', 'ride', 'raise', 'answer', 'redeem'], farholm: ['end', 'answer', 'close', 'deal'], glasshouse: ['return', 'discard'], ironvale: ['pass'], marchmoor: ['end', 'follow', 'back'], masterhall: ['rest'], pollbury: ['end'], shoalhold: ['end'], steamreach: ['done', 'pass'] };
assert.deepEqual(Object.keys(CARD).sort(), Object.keys(DEMOS).sort()); assert.deepEqual(Object.keys(LESSON).sort(), Object.keys(CARD).sort());
let n = 0;
for (const id of Object.keys(CARD)) {
  const g = await import(`../web/games/${id}/engine.js`), h = await import(`../web/games/${id}/howto.js`), count = h.slides.length;
  for (const look of ['', 'desi', 'bangla']) {
    const c = CARD[id][look]; assert.equal(c.length, 3, `${id} ${look}`);
    c.forEach((t, i) => { assert.ok(t.length > 12 && t.length <= [75, 135, 135][i], `${id} ${look}: ${t.length} characters: ${t}`); if (look === 'bangla') assert.ok(!/[A-Za-z]{2,}/.test(t), `${id}: English in Bangla: ${t}`); });
    assert.equal((look ? h.skinned(look) : h.slides).length, count);
  }
  for (const s of Object.values(LESSON[id])) assert.ok(s > 0 && s < count, `${id}: no slide ${s}`);
  const need = Math.min(4, count - 2); let seen = [];
  for (let game = 0; game < 6 && (!game || seen.length < need); game++) { // a game can be over in a few moves (a smuggler caught at once): then another
  const seats = Math.max(2, g.meta.minPlayers), s = g.setup(Array.from({ length: seats }, () => ({})), Math.random, { quick: !!g.meta.quick }), t0 = Date.now(); seen = [];
  for (let i = 0; i < 4000 && !g.isOver(s) && Date.now() - t0 < 1500; i++) {
    const on = g.actors ? g.actors(s) : [g.actor(s)], p = on[0];
    if (p === 0 && seen.length < count - 1) {
      const hints = g.suggest(s, 0) || [], v = g.view(s, 0);
      for (const x of hints) { const k = kindOf(id, x.move, v); assert.ok(k in LESSON[id] || (NONE[id] || []).includes(k), `${id}: the coach has nothing on "${k}"`); }
      if (hints.length) { const l = nextLesson(id, count, seen, hints, v); if (l > 0) { assert.ok(!seen.includes(l)); seen.push(l); } }
    }
    const err = g.applyMove(s, p, g.botMove(s, p)); assert.ok(!err, `${id}: ${err}`);
  }
  }
  assert.ok(seen.length >= need, `${id}: only ${seen} taught`); n++;
  if (process.argv.includes('--show')) console.log(id, seen.join(' '), `of ${count - 1}`);
}
// A quick game has its own target: the short guide and the slides must name both, in every look.
for (const [id, full, quick, inCard] of [['floodward', 'KEEP', 'QUICK_KEEP', true], ['footlight', 'FAME_GOAL', 'QUICK_GOAL', true], ['glasshouse', 'WIN', 'QUICK_WIN', true], ['farholm', 'WIN', 'QUICK_WIN', true], ['dawnchalk', 'STEPS', 'QUICK_STEPS', false]]) {
  const g = await import(`../web/games/${id}/engine.js`), h = await import(`../web/games/${id}/howto.js`), both = t => [full, quick].every(k => new RegExp(`(^|\\D)${g[k]}(\\D|$)`).test(t));
  for (const look of ['', 'desi', 'bangla']) {
    if (inCard) assert.ok(both(CARD[id][look].join(' ')), `${id} ${look}: the guide names one target only`);
    const slides = look && h.skinned ? h.skinned(look) : h.slides; assert.ok(slides.some(x => both(x.text)), `${id} ${look}: the slides name one target only`);
  }
}
// Later in the same turn the coach only explains a move that is on offer.
assert.equal(nextLesson('emberdeep', 7, [1, 2, 3, 4, 5, 6].slice(0, 3), [], {}, false), -1); assert.ok(nextLesson('emberdeep', 7, [1, 2, 3], [], {}, true) > 0);
console.log(`ok   ${n} games: short guide in three looks, and a coach who knows every move`);
