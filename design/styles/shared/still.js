// The shelf shows each cover as a ready picture (art/<game>.webp, made by tools/stillcovers.mjs), because the effects in
// these drawings are slow to paint twenty-two at a time. The live drawing takes over on the box under the mouse and in the sheet.
import { FRAME } from './covers-base.js?v=my93iful';
export const withStills = live => {
  if (typeof document !== 'undefined') document.addEventListener('pointerover', e => {
    const box = e.pointerType === 'mouse' && e.target.closest?.('.pf-cover'); document.querySelectorAll('.pf-live').forEach(s => { if (s.closest('.pf-cover') !== box) s.remove(); });
    const still = box && box.querySelector('.pf-still'); if (!still || box.querySelector('.pf-live')) return;
    still.insertAdjacentHTML('afterend', live(still.dataset.cover, document.documentElement.dataset.look || '', 'pf-live'));
  });
  return (id, look = '', cls = '') => { const s = /play/.test(cls) ? live(id, look, cls) : live(id) && `<span class="pf-poster pf-still ${cls}" data-cover="${id}" aria-hidden="true"><img src="${new URL(`./art/${id}.webp?v=my93iful`, import.meta.url)}" alt="" loading="lazy" decoding="async" width="200" height="250">${FRAME[look] ? `<svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice">${FRAME[look]()}</svg>` : ''}</span>`; return s; };
};
