// panes(): a board part is redrawn only when its HTML changes, and is found again after its parent was redrawn.
import assert from 'node:assert/strict';
class Node { get textContent() { return this._h; } set textContent(v) { this._h = v; this.writes++; } }
class Element extends Node { constructor() { super(); this._h = ''; this.writes = 0; } get innerHTML() { return this._h; } set innerHTML(v) { this._h = v; this.writes++; } }
Object.assign(globalThis, { Node, Element });
const { panes } = await import('../web/games/panes.js');
let hand = new Element(), finds = 0;
const root = { contains: n => n === hand, querySelector: q => { finds++; return q === '[data-r="hand"]' ? hand : null; } }, $ = panes(root);
$('hand').innerHTML = '<b>1</b>'; $('hand').innerHTML = '<b>1</b>'; $('hand').innerHTML = '<b>1</b>';
assert.equal(hand.writes, 1, 'the same HTML is written once'); assert.equal(finds, 1, 'found once');
$('hand').innerHTML = '<b>2</b>'; assert.equal(hand.writes, 2, 'new HTML is written'); assert.equal($('hand').innerHTML, '<b>2</b>');
$('hand').textContent = 'x'; $('hand').innerHTML = '<b>2</b>'; assert.equal(hand._h, '<b>2</b>', 'text in between: the HTML is written again');
hand = new Element(); $('hand').innerHTML = '<b>2</b>'; assert.equal(hand._h, '<b>2</b>', 'a replaced part is found again and filled');
assert.equal($('none'), null);
console.log('ok panes');
