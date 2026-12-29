// Movement on the boards: things that fly from one place to another, points that float up, dice that tumble. Movement
// here only says who did what: it never blocks a tap, never holds up the game, and is off for people who ask their
// device for less motion. Boards call these after they have drawn the new state.
export const still = () => typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden;
const box = x => (x && x.getBoundingClientRect ? x.getBoundingClientRect() : x);
const seen = r => r && (r.width || r.height) && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
// a board that is enlarged as a whole (the big screen, tv.js): places on the screen, in the board's own pixels
const zoomOf = root => root.currentCSSZoom || 1;
const mid = r => [r.left + r.width / 2, r.top + r.height / 2];

/** A small copy (`html`) flies from one element or box to another inside `root` (so the game's colours apply). Nothing
 *  happens when neither end is on screen. An end that is off the screen is met at the screen's edge. */
export function fly(root, from, to, html, { delay = 0, ms = 620, onLand } = {}) {
  if (still()) return;
  const a = box(from), b = box(to);
  if (!a || !b || !(a.width || a.height) || !(b.width || b.height) || !(seen(a) || seen(b))) return;
  const z = zoomOf(root), [x0, y0] = mid(a).map(v => v / z), [x1, y1] = mid(b).map(v => v / z), n = document.createElement('span');
  n.className = 'pf-fly'; n.setAttribute('aria-hidden', 'true'); n.innerHTML = html;
  root.appendChild(n);
  const w = n.offsetWidth / 2, h = n.offsetHeight / 2, at = (x, y, s) => `translate(${(x - w).toFixed(1)}px,${(y - h).toFixed(1)}px) scale(${s})`;
  const lift = Math.min(70, 24 + Math.hypot(x1 - x0, y1 - y0) * 0.18);
  const run = n.animate([
    { transform: at(x0, y0, 0.6), opacity: 0 }, { transform: at(x0, y0 - 10, 1.15), opacity: 1, offset: 0.15 },
    { transform: at((x0 + x1) / 2, (y0 + y1) / 2 - lift, 1.1), opacity: 1, offset: 0.55 },
    { transform: at(x1, y1, 0.8), opacity: 1, offset: 0.95 }, { transform: at(x1, y1, 0.6), opacity: 0 }],
  { duration: ms, delay, easing: 'ease-in-out', fill: 'both' });
  const end = () => { n.remove(); if (onLand && root.isConnected) onLand(); };
  run.onfinish = end; run.oncancel = () => n.remove();
}

/** A word or a score that rises from a place and fades. */
export function float(root, from, text, { delay = 0, cls = '' } = {}) {
  if (still()) return;
  const a = box(from); if (!seen(a)) return;
  const n = document.createElement('span');
  n.className = `pf-fly pf-rise ${cls}`; n.setAttribute('aria-hidden', 'true'); n.textContent = text;
  root.appendChild(n);
  const z = zoomOf(root), x = mid(a)[0] / z, w = n.offsetWidth / 2, at = (dy, s) => `translate(${(x - w).toFixed(1)}px,${(a.top / z - 14 + dy).toFixed(1)}px) scale(${s})`;
  const run = n.animate([{ transform: at(12, 0.5), opacity: 0 }, { transform: at(0, 1.25), opacity: 1, offset: 0.25 }, { transform: at(-6, 1), opacity: 1, offset: 0.75 }, { transform: at(-26, 1), opacity: 0 }],
    { duration: 1300, delay, easing: 'ease-out', fill: 'both' });
  run.onfinish = run.oncancel = () => n.remove();
}

/** A small jump: this is what just changed. */
export function bump(el) {
  if (el && el.animate && !still()) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)', offset: 0.35 }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
}

/** Dice tumble, then show what was rolled. `face(n)` draws a die; the elements already show the result. */
export function tumble(dice, face, ms = 620) {
  if (still()) return;
  dice.forEach((d, k) => {
    const was = d.innerHTML; let n = 0;
    const flick = setInterval(() => { const t = document.createElement('template'); t.innerHTML = face(1 + (n++ * 5 + k * 2) % 6); d.innerHTML = t.content.firstElementChild.innerHTML; }, 85);
    setTimeout(() => { clearInterval(flick); d.innerHTML = was; }, ms - 120);
    d.animate([{ transform: `translate(${k ? 26 : -26}px,-16px) rotate(${k ? 300 : -300}deg)` }, { transform: 'translate(0,3px) rotate(0)', offset: 0.8 }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.3,.7,.4,1)' });
  });
}
