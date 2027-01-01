// The rulebooks (rules/?game=<id>): the short guide, the pictures and the full rules of a game in the look on screen, to
// read at the table or print. The rules are taken from the game's own board, so a rule is written in one place only.
import { GAMES, LOOKS, TIME_BN, esc, langHTML } from './core.js?v=mycvrs1n';
import { siteLook, setSiteLook, applyLook, mountLookPicker } from './looks.js?v=mycvrs1n';
import { wantsEnglish } from './games/reword.js?v=mycvrs1n';
import { pageOf } from './games/pages.js?v=mycvrs1n';
import { DEMOS } from './games/demos.js?v=mycvrs1n';
import { cover } from './covers.js?v=mycvrs1n';
import { cardHTML, wordsIn } from './coach.js?v=mycvrs1n';
import { trackVisit } from './stats.js?v=mycvrs1n';
trackVisit('/rules/');

const T = {
  '': { h: 'Rulebooks', intro: 'Pick a game to read its rules, or print them for the table.', of: n => `${n} rulebook`, brief: 'In 30 seconds', steps: 'Step by step', all: 'All the rules', print: 'Print', bots: 'Play vs bots', more: 'All rulebooks', players: (a, b) => (a === b ? `${a} players` : `${a}–${b} players`), fail: "Couldn't load this rulebook. Check your connection and reload the page." },
  desi: { h: 'Rulebooks', intro: 'Game chuno aur rules padho, ya table ke liye print kar lo.', of: n => `${n} ki rulebook`, brief: '30 second mein', steps: 'Ek-ek karke', all: 'Saare rules', print: 'Print karo', bots: 'Bots ke saath khelo', more: 'Saari rulebooks', players: (a, b) => (a === b ? `${a} khiladi` : `${a}–${b} khiladi`), fail: 'Rulebook load nahi hui. Net check karke page dobara kholo.' },
  bangla: { h: 'নিয়মকানুন', intro: 'খেলা বেছে নিয়ম পড়ো, নয়তো টেবিলের জন্য ছাপিয়ে নাও।', of: n => `${n}: নিয়মকানুন`, brief: '30 সেকেন্ডে', steps: 'এক এক করে', all: 'সব নিয়ম', print: 'ছাপাও', bots: 'বটের সঙ্গে খেলো', more: 'সব খেলার নিয়ম', players: (a, b) => (a === b ? `${a} জন` : `${a}–${b} জন`), fail: 'নিয়মগুলো আনা গেল না। নেট দেখে পাতাটা আবার খোলো।' },
};
const q = new URLSearchParams(location.search), id = GAMES[q.get('game')] ? q.get('game') : '', book = document.getElementById('book');
let asked = ['desi', 'bangla'].includes(q.get('look')) ? q.get('look') : null; // the table's look, until another is picked here
const onScreen = () => (asked === null ? siteLook() : asked);
const words = () => { const l = onScreen(); return l === 'bangla' && wantsEnglish() ? '' : l; };
const nameOf = (g, look) => ((look && LOOKS[look].games[g]) || GAMES[g].meta.name).replace(/ \(.*\)$/, '');

function list() {
  const look = words(), t = T[look];
  document.title = `${t.h} | Open Seat Games`;
  book.innerHTML = `<h1>${t.h}</h1><p>${t.intro}</p><ul class="pf-booklist">${Object.keys(GAMES).map(g => { const m = GAMES[g].meta; return `<li><a href="?game=${g}"><b>${langHTML(nameOf(g, look))}</b></a> · ${t.players(m.minPlayers, m.maxPlayers)} · ${esc(look === 'bangla' ? TIME_BN(m.time) : m.time)}</li>`; }).join('')}</ul>`;
}
/** The rules as the board has them: the game's own view draws its demo table once, out of sight (which also brings its icons). */
async function fromBoard(look) {
  const [D, V, E] = await Promise.all([import(`./games/${id}/demo.js?v=mycvrs1n`), import(`./games/${id}/view.js?v=mycvrs1n`), import(`./games/${id}/engine.js?v=mycvrs1n`)]);
  const s = D.script(look).state, n = s.players ? s.players.length : s.n, box = document.createElement('div');
  box.className = 'pf-book-board'; box.inert = true; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<div class="pf-gamewrap"></div>'; document.querySelectorAll('.pf-book-board').forEach(x => x.remove()); document.body.appendChild(box);
  const el = box.firstChild, view = V.mount(el, { send() {}, command() {}, toast() {}, skin: onScreen() });
  const seats = Array.from({ length: n }, (_, i) => ({ name: `P${i + 1}`, bot: false, connected: true, i })), on = E.actors ? E.actors(s) : [E.actor(s)];
  view.update({ view: E.view(s, 0), room: { game: id, skin: onScreen(), seats, you: 0, status: 'playing', actors: on, actor: on[0] ?? null } });
  const r = el.querySelector('details.rules').cloneNode(true); r.querySelector('summary').remove();
  if (V.ICONS && !document.getElementById('pf-howto-icons')) { const d = document.createElement('div'); d.id = 'pf-howto-icons'; d.innerHTML = V.ICONS; document.body.appendChild(d); }
  return r.innerHTML;
}
/** Shrink a picture that is wider than its frame, so nothing is cut off. */
function fit() {
  for (const a of book.querySelectorAll('.pf-book-step .ht-art')) {
    a.style.zoom = ''; const wide = Math.max(a.scrollWidth, ...[...a.children].map(c => c.scrollWidth + 24));
    if (wide > a.clientWidth) for (const c of a.children) c.style.zoom = String(Math.max(.5, (a.clientWidth - 28) / (wide - 24)));
  }
}
let turn = 0;
async function draw() {
  if (!id) { list(); return; }
  const mine = ++turn, look = words(), t = T[look], c = wordsIn(look), m = GAMES[id].meta, name = nameOf(id, look);
  document.title = `${t.of(name)} | Open Seat Games`;
  if (!document.querySelector(`link[data-game="${id}"]`)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `../games/${id}/${id}.css?v=mycvrs1n`; l.dataset.game = id; document.head.appendChild(l); }
  try {
    const [h, rules] = await Promise.all([import(`./games/${id}/howto.js?v=mycvrs1n`), fromBoard(look)]);
    if (mine !== turn) return;
    const slides = look && h.skinned ? h.skinned(look) : h.slides;
    book.innerHTML = `<div class="pf-banner${cover(id) ? ' has-art' : ''} pf-noprint" style="background:${GAMES[id].art}">${cover(id) ? `<span class="pf-stand">${cover(id, look, 'play')}</span>` : ''}<h1>${langHTML(name)}</h1><p>${t.players(m.minPlayers, m.maxPlayers)} · ${esc(look === 'bangla' ? TIME_BN(m.time) : m.time)}</p></div>
      <div class="pf-ctarow pf-noprint"><a class="pf-btn primary" href="../?learn=${id}">🎓 ${c.learn}</a><a class="pf-btn" href="../?bots=${id}">${t.bots}</a><button type="button" class="pf-btn" id="book-print">${t.print}</button><a class="pf-btn" href="./">${t.more}</a></div>
      <p class="pf-printonly">${t.of(langHTML(name))}</p><h2>${t.brief}</h2>${cardHTML(id, look)}
      <h2>${t.steps}</h2><div>${slides.map(s => `<section class="pf-book-step"><div class="ht-art ${DEMOS[id]} ${onScreen()}" aria-hidden="true">${typeof s.art === 'string' ? s.art : ''}</div><div><h3>${s.title}</h3><p>${s.text}</p></div></section>`).join('')}</div>
      <h2>${t.all}</h2><div class="pf-book-rules">${rules}</div>`;
    fit(); if (document.fonts) document.fonts.ready.then(fit);
    document.getElementById('book-print').addEventListener('click', () => window.print());
  } catch (e) { console.error(e); if (mine === turn) book.innerHTML = `<h1>${esc(name)}</h1><p>${t.fail}</p><p><a class="pf-btn" href="../${pageOf(id)}/">${esc(GAMES[id].meta.name)}</a></p>`; }
}
applyLook(onScreen()); draw();
mountLookPicker({ current: onScreen, onPick: l => { asked = null; setSiteLook(l); applyLook(l); draw(); }, onText: () => { applyLook(onScreen()); draw(); } });
