// The game boxes' covers. Everywhere a box is shown it is a ready picture (boxes/<game>.webp, made by tools/boxes.mjs from
// the drawings in covers-live.js), because the paper shadows are slow to paint twenty-two at a time. The live, moving
// drawing is fetched and laid over it on the box under the mouse and on a box that stands open (class "play").
import { META } from './games/meta.js?v=mycy11ya';
const P = (d, f) => `<path d="${d}" fill="${f}"/>`, rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
/** The look's own border round a cover: truck-art scallops for Desi, alpona vines for Bangla. */
const FRAME = {
  desi: () => `<g class="cv-frame">${rep(26, i => { const s = i % 2 ? '#F6C343' : '#D7204F'; return P(`M${i * 8 - 4} 0h8a4 4 0 0 1-8 0z`, s); })}${rep(32, i => P(`M200 ${i * 8 - 4}v8a4 4 0 0 1 0-8z`, i % 2 ? '#F6C343' : '#2F9A5B') + P(`M8 ${i * 8 - 4}v8a4 4 0 0 0 0-8z`, i % 2 ? '#F6C343' : '#2F9A5B'))}</g>`,
  bangla: () => { const curl = (x, s) => rep(9, i => `<path d="M${x} ${i * 24}c${s * 10} 2 ${s * 10} 12 ${s * 3} 12M${x} ${i * 24 + 12}c${s * 6} 2 ${s * 6} 8 ${s * 2} 8"/>`); return `<g class="cv-frame" fill="none" stroke="#fff" stroke-width="1.700" stroke-linecap="round" opacity=".85">${curl(11, 1)}${curl(197, -1)}${rep(13, i => `<path d="M${16 + i * 14.500} 3q7 9 14 0"/><path d="M${23 + i * 14.500} 9v3"/>`)}</g>`; },
};
const frame = look => (FRAME[look] ? FRAME[look]() : ''), lookNow = () => document.documentElement.dataset.look || '';
const V = new URL(import.meta.url).search;
let live = null;
async function enliven(still, cls) {
  live ||= import('./covers-live.js?v=mycy11ya').catch(() => (live = null)); const m = await live;
  if (m && still.isConnected && !still.parentNode.querySelector('.pf-live')) still.insertAdjacentHTML('afterend', m.liveCover(still.dataset.cover, frame(lookNow()), 'pf-live ' + cls));
}
if (typeof document !== 'undefined') document.addEventListener('pointerover', e => {
  const box = e.pointerType === 'mouse' ? e.target.closest?.('.pf-cover') : null;
  document.querySelectorAll('.pf-cover .pf-live').forEach(s => { if (s.closest('.pf-cover') !== box) s.remove(); });
  const still = box && box.querySelector('.pf-still'); if (still && !box.querySelector('.pf-live')) enliven(still, '').then(() => { if (!box.matches(':hover')) box.querySelector('.pf-live')?.remove(); });
});
/** The cover of a game, filling its box. cls "play": the live drawing takes over once it is there. Unknown game: ''. */
export const cover = (id, look = '', cls = '') => {
  if (!META[id]) return '';
  if (/play/.test(cls)) setTimeout(() => document.querySelectorAll(`.pf-still.play[data-cover="${id}"]`).forEach(s => enliven(s, 'play')), 60);
  return `<span class="pf-poster pf-still ${cls}" data-cover="${id}" aria-hidden="true"><img src="${new URL(`./boxes/${id}.webp${V}`, import.meta.url)}" alt="" loading="lazy" decoding="async" width="200" height="250">${FRAME[look] ? `<svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice">${frame(look)}</svg>` : ''}</span>`;
};
