// A table on a phone (web/phone.js) and "What happened" (web/replay.js): every game's board is shared out over tabs that
// name real parts of it, its stylesheet has the small sizes, and the tape keeps exactly the others' moves since yours.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { phoneGames, phoneParts } from '../web/phone.js';
import { tape, fresh } from '../web/replay.js';
import { DEMOS } from '../web/games/demos.js';

const web = new URL('../web/', import.meta.url), read = f => fs.readFileSync(new URL(f, web), 'utf8');
assert.deepEqual(phoneGames.slice().sort(), Object.keys(DEMOS).sort());
for (const id of phoneGames) {
  const view = read(`games/${id}/view.js`), css = read(`games/${id}/${id}.css`);
  for (const q of phoneParts(id)) assert.ok(/^[.#]/.test(q) ? view.includes(q.slice(1)) : view.includes(`data-r="${q}"`), `${id}: no part "${q}" on the board`);
  assert.ok(css.includes('[data-ptab'), `${id}: no small sizes in its stylesheet`);
}
const platform = read('platform.css');
for (const t of new Set(phoneGames.flatMap(id => phoneParts(id, true)).concat('more'))) assert.ok(platform.includes(`[data-pt~="${t}"]`), `platform.css does not know the tab "${t}"`);

// the tape: m(n, seat, seq, more) is the table after move n by this seat, with the news up to seq
const m = (n, seat, seq, room = {}, view = {}) => ({ room: { status: 'playing', you: 0, actors: [0], last: n ? { n, seat, ...(room.undo ? { undo: true } : {}) } : null, ...room }, view: { log: seq ? [{ seq }] : [], ...view } });
const play = list => { const t = tape(); list.forEach(x => t.keep(x)); const g = t.get(); return [g.from && g.from.room.last && g.from.room.last.n, g.steps.map(x => x.room.last.n)]; };
const start = m(0, 0, 1);
assert.deepEqual(play([start, m(1, 0, 2), m(2, 1, 3), m(3, 2, 4)]), [1, [2, 3]], 'the others, from the table you left');
assert.deepEqual(play([start, m(1, 0, 2), m(2, 1, 3), m(3, 0, 4)]), [1, [2]], 'still there after your first action');
assert.deepEqual(play([start, m(1, 0, 2), m(2, 1, 3), m(3, 0, 4), m(4, 0, 5), m(5, 1, 6)]), [4, [5]], 'and replaced when somebody else moves');
assert.deepEqual(play([start, m(1, 1, 2), m(2, 2, 3)]), [null, [1, 2]], 'others who begin the game');
assert.deepEqual(play([start, m(1, 0, 2), m(2, 1, 3), m(3, 1, 2, { undo: true })])[1], [], 'nothing left of a move taken back');
assert.deepEqual(play([start, m(1, 0, 2), m(2, 1, 3), m(0, 0, 1)])[1], [], 'nothing left after a rematch');
assert.deepEqual(play([m(0, 0, 1, { you: -1 }), m(1, 1, 2, { you: -1 })])[1], [], 'nothing for somebody who only watches');
const tg = { together: true };
assert.deepEqual(play([m(0, 0, 1, { ...tg, actors: [0, 1, 2] }), m(1, 1, 1, { ...tg, actors: [0, 2] }), m(2, 2, 1, { ...tg, actors: [0] }), m(3, 0, 2, { ...tg, actors: [0, 1, 2] })]), [2, [3]], 'your pick was the last: the round is news');
assert.deepEqual(play([m(0, 0, 1, { ...tg, actors: [0, 1] }), m(1, 0, 1, { ...tg, actors: [1] }), m(2, 1, 2, { ...tg, actors: [0, 1] })]), [1, [2]], 'their pick was the last');
assert.deepEqual(play([m(0, 0, 1, tg), m(1, 0, 2, { ...tg, actors: [1, 2] }, { offer: {} })])[1], [], 'your own offer is not news');
assert.equal(play([start, ...Array.from({ length: 60 }, (_, i) => m(i + 1, 1, i + 2))])[1].length, 40, 'a long wait keeps the newest');
for (const [old, now, n] of [['ba', 'cba', 1], ['ba', 'bba', 1], ['ba', 'ba', 0], ['', 'ba', 2], ['cba', 'edc', 2], ['aaa', 'aaaa', 1], ['ba', 'dcba', 2]]) assert.equal(fresh([...old], [...now]), n, `news ${old} > ${now}`);
console.log(`ok   ${phoneGames.length} games fit the phone's tabs; the replay keeps the right moves`);
