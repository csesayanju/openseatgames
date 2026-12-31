// The 3D tables stand on the same sums as the flat boards: the shapes are whole, and what the tables borrow from the maps is there.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const v = `?v=${/app\.js\?v=([a-z0-9]+)/.exec(fs.readFileSync(new URL('../web/index.html', import.meta.url), 'utf8'))[1]}`, get = p => import(`../web/${p}${v}`); // the same copies the tables themselves use
const { SHAPES } = await get('table/pieces.js'), { ROUTES } = await get('games/railspan/engine.js'), { LAYOUT, slotsOf, onTable, printOf, standsOf } = await get('games/railspan/map.js'), { MID, outline } = await get('games/marchmoor/draw.js');
await get('games/marchmoor/table.js');

test('every shape is made of whole triangles', () => { assert.ok(SHAPES.moor0 && SHAPES.ring33); for (const [k, f] of Object.entries(SHAPES)) { const a = f(); assert.ok(a.length && a.length % 36 === 0, k); assert.ok(a.every(Number.isFinite), k); } });
test('Railspan: every slot lies on the board, as many as the track is long', () => {
  for (const look of Object.keys(LAYOUT)) {
    const [, , w, h] = LAYOUT[look].box.split(' ').map(Number);
    for (const R of ROUTES) { const t = slotsOf(look, R); assert.equal(t.at.length, R.len); assert.ok(t.w > 8, `${look} ${R.id}`); for (const p of t.at) { const [x, z] = onTable(look, ...p); assert.ok(Math.abs(x) < w * 0.04 && Math.abs(z) < h * 0.04); } }
    assert.ok(printOf(look).length > 5 && standsOf(look, Array(24).fill('A name')).length > 40, look);
  }
});
test('Marchmoor: the land can be cut from its middle, so no region is drawn inside out', () => {
  MID.forEach(([x, y], r) => { const o = outline(r); o.forEach((p, i) => { const q = o[(i + 1) % o.length]; assert.ok((p[0] - x) * (q[1] - y) - (p[1] - y) * (q[0] - x) > 0, `region ${r}`); }); });
});
