// "Table view": the same board as a real table with standing pieces. The flat board stays in the page underneath: it still
// draws, it keeps the keyboard and screen readers, and a tap on the table does exactly what a tap on the flat board does.
// Nothing of the 3D part is loaded until somebody asks for it; the choice is remembered for every game that has a table.
//
//   const table = tableView(el, { pane: '.sh-river', skin, load: () => import('./shoalhold/table.js'), state, tap });
//   table.draw() after every redraw · table.destroy()
const KEY = 'osg-table';
const WORDS = {
  '': { on: '3D table', off: 'Flat board', top: 'From above', seat: 'From your chair', near: 'Closer', far: 'Further away', turn: 'Turn the table', tip: 'Drag to turn the table. Pinch, or use + and −, to come closer.', no: 'This device cannot show the 3D table.' },
  desi: { on: '3D table', off: 'Seedha board', top: 'Upar se', seat: 'Apni kursi se', near: 'Paas', far: 'Door', turn: 'Table ghumao', tip: 'Ungli ghumao, table ghoomegi. Paas aane ke liye pinch karo ya + dabao.', no: 'Yeh device 3D table nahi dikha sakta.' },
  bangla: { on: '3D টেবিল', off: 'সাধারণ বোর্ড', top: 'ওপর থেকে', seat: 'নিজের চেয়ার থেকে', near: 'কাছে', far: 'দূরে', turn: 'টেবিল ঘোরাও', tip: 'আঙুল টেনে টেবিল ঘোরাও। কাছে আনতে দু-আঙুলে টানো, বা + টেপো।', no: 'এই যন্ত্রে 3D টেবিল দেখানো যাচ্ছে না।' },
};
const store = { get: () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } }, set: v => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* private window */ } } };
const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON = { cube: 'M12 2.5 20.500 7v10L12 21.500 3.500 17V7zM3.500 7 12 11.500 20.500 7M12 11.500v10', flat: 'M3.500 5h17v14h-17zM3.500 12h17M12 5v14', near: 'M12 5v14M5 12h14', far: 'M5 12h14', turn: 'M4 12a8 8 0 0 1 14-5.300L20.500 9M20.500 4v5h-5M20 12a8 8 0 0 1-14 5.300', top: 'M12 3v11M7.500 9.500 12 14l4.500-4.500M4 20h16' };

export function tableView(el, { pane, skin = '', load, state, tap }) {
  const W = WORDS[skin] || WORDS[''], box = el.querySelector(pane), btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'tb-switch'; box.classList.add('tb-pane'); box.prepend(btn);
  let stage = null, bar = null, table = null, scene = null, on = false, busy = false, gone = false, tall = false, eye = null;
  const label = () => { btn.innerHTML = `${I(on ? ICON.flat : ICON.cube)}<span>${on ? W.off : W.on}</span>`; };
  const draw = () => { if (!table || !on) return; const s = state(); if (s) table.draw(scene(s, { tall, small: stage.clientWidth < 480, again: draw })); };
  const shape = () => { const t = stage.clientWidth < stage.clientHeight * 1.5, was = tall; tall = t; return was !== t; }; // a narrow window has the players' things in front and behind, not beside
  function close(why = '') {
    if (eye) eye.disconnect(); eye = null;
    if (table) table.destroy(); if (stage) stage.remove(); if (bar) bar.remove(); table = stage = bar = scene = null; on = false; box.classList.remove('tb-on'); label();
    if (why) { btn.querySelector('span').textContent = why; btn.disabled = true; }
    dispatchEvent(new Event('resize'));
  }
  async function open() {
    if (busy || on) return; busy = true; btn.disabled = true;
    try {
      const [kit, game] = await Promise.all([import('../table/table3d.js?v=my93iful'), load()]); if (gone) return;
      stage = document.createElement('div'); stage.className = 'tb-stage';
      stage.innerHTML = `<canvas aria-hidden="true"></canvas><p class="tb-tip">${W.tip}</p>`;
      bar = document.createElement('div'); bar.className = 'tb-tools'; bar.innerHTML = `${[['near', W.near], ['far', W.far], ['turn', W.turn], ['top', W.top]].map(([k, t]) => `<button type="button" data-tb="${k}" aria-label="${t}" title="${t}">${I(ICON[k])}</button>`).join('')}`; btn.after(bar);
      box.classList.add('tb-on'); (box.querySelector('[data-r]') || box.lastChild).before(stage);
      const canvas = stage.firstChild, made = game.table(skin, el);
      table = kit.table3d(canvas, { theme: made.theme, onTap: k => { tap(k); } }); if (!table) { close(W.no); return; }
      scene = made.scene; on = true; shape(); eye = new ResizeObserver(() => { if (stage && stage.clientWidth && shape()) draw(); }); eye.observe(stage); canvas.addEventListener('table-lost', () => close(), { once: true });
      stage.table = table; // for the tests
      stage.addEventListener('pointerdown', () => stage.classList.add('used'), { once: true });
      bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !table) return; e.stopPropagation(); const k = b.dataset.tb; stage.classList.add('used'); if (k === 'near') table.zoom(1.25); else if (k === 'far') table.zoom(0.8); else if (k === 'turn') table.turn(Math.PI / 3); else { const seat = table.top; table.view(seat ? 'seat' : 'top'); b.setAttribute('aria-label', b.title = seat ? W.top : W.seat); } });
      { const s = stage; setTimeout(() => s.classList.add('used'), 7000); } label(); draw(); dispatchEvent(new Event('resize'));
    } catch (e) { console.error('table view', e); close(W.no); } finally { busy = false; if (on || !btn.disabled || !table) btn.disabled = btn.textContent.includes(W.no); }
  }
  btn.addEventListener('click', e => { e.stopPropagation(); if (on) { store.set(false); close(); } else { store.set(true); open(); } });
  const again = () => { if (on) requestAnimationFrame(draw); }; box.addEventListener('focusin', again); box.addEventListener('focusout', again); // a hex picked with the keyboard is ringed on the table
  label(); if (store.get()) open();
  return { draw, get on() { return on; }, get kit() { return table; }, /** A place on the table as a box on the page, for things that fly there. */ box: (x, y, z) => { const p = on && table && table.spot(x, y, z); return p && { left: p[0] - 9, right: p[0] + 9, top: p[1] - 9, bottom: p[1] + 9, width: 18, height: 18 }; },
    destroy() { gone = true; if (eye) eye.disconnect(); if (table) table.destroy(); table = null; } };
}

/** Who goes where, so that a piece keeps being the same piece: those already standing in a wanted place stay, the others
 *  fill what is left. `was`: Map id -> place; `want`: places (strings), as many as there are ids. */
export function settle(was, ids, want) {
  const left = want.slice(), now = new Map(), rest = [];
  for (const id of ids) { const i = left.indexOf(was.get(id)); if (i >= 0) { now.set(id, left[i]); left.splice(i, 1); } else rest.push(id); }
  for (const id of rest) if (left.length) now.set(id, left.shift());
  return now;
}
