// "Watch a round" (web/demo.js, web/games/<id>/demo.js): every script runs from start to end on the real engine in all three
// looks, says something short at every step, and taps things that the board has when it gets there.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DEMOS } from '../web/games/demos.js';

let n = 0;
for (const id of Object.keys(DEMOS)) {
  const E = await import(`../web/games/${id}/engine.js`), D = await import(`../web/games/${id}/demo.js`);
  assert.ok(fs.existsSync(new URL(`../web/games/${id}/${id}.css`, import.meta.url)));
  const lengths = [];
  for (const look of ['', 'desi', 'bangla']) {
    const sc = D.script(look), s = sc.state, said = []; let mode = null, sel = {};
    const kit = { wait: async () => {}, dead: () => false, move: (seat, m) => assert.equal(E.applyMove(s, seat, m) || null, null, `${id} ${look}: ${JSON.stringify(m)}`) };
    for (const st of sc.steps) {
      const text = typeof st.say === 'function' ? st.say(s) : st.say;
      assert.ok(text && !/undefined|NaN|\[object/.test(text), `${id} ${look}: "${text}"`);
      assert.ok(text.length <= 150, `${id} ${look}: too long to read in passing (${text.length}): ${text}`);
      if (look === 'bangla') assert.ok(!/[A-Za-z]{3,}/.test(text), `${id}: English in Bangla: ${text}`);
      said.push(text);
      if (st.sends) st.sends.forEach(m => kit.move(0, m));
      else for (const t of st.taps || []) { // the same moves the board would send
        const a = /data-a="(\w+)"/.exec(t), num = /data-(n|e|v)="(\d+)"/.exec(t), b = /data-build="(\w+)"/.exec(t);
        if (id === 'hopnight') { if (a && a[1] === 'sign') mode = 'sign'; else if (a) kit.move(0, { k: a[1] }); else { kit.move(0, { k: mode || 'pick', n: +num[2] }); mode = null; } }
        else if (id === 'farholm') { if (b) mode = b[1]; else if (num) sel = { [num[1]]: +num[2] }; else if (a[1] === 'ok') { kit.move(0, { k: mode, ...sel }); mode = null; } else if (a[1] !== 'trade') kit.move(0, { k: a[1] }); }
      }
      if (st.then) await st.then(s, kit);
    }
    assert.ok(sc.steps.length <= 10); lengths.push(said.length); n++;
    if (process.argv.includes('--show')) console.log(`\n${id} ${look || 'classic'}\n  ${said.join('\n  ')}`);
  }
  assert.equal(new Set(lengths).size, 1);
}
console.log(`demo.test: ${n} demos play to the end`);
